// ==================== 《鲸渊搜打撤》实时在线人数 & 玩家最后在线感知模块 ====================
const Presence = (() => {
  const CACHE_KEY = 'whale_last_seen_cache_v1';
  const TOPIC = 'whale_extract_v1/presence/v1';
  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
  ];
  const ONLINE_WINDOW_MS = 75000;
  const RELAY_TIMEOUT_MS = 40000;

  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const clientId = 'pr_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-5);

  let started = false;
  let profileGetter = () => ({ username: '', nickname: '特工', skinId: 'azure', status: 'lobby' });
  let onChange = null;

  // 'cloud' = 服务端 Worker /api/presence 权威模式；'relay' = MQTT/BC 实时兜底模式
  let mode = 'pending';
  let cloudSupported = true;
  let clockOffset = 0;
  let cloudOnlineCount = null;
  let cloudList = [];
  let recentAccounts = [];
  let lastUpdatedAt = 0;

  // MQTT / BroadcastChannel 实时在线成员表
  const relayPeers = new Map();
  let ws = null;
  let bc = null;
  let brokerIdx = 0;
  let wsConnected = false;
  let wsConnecting = false;
  let rxBuf = new Uint8Array(0);
  let lastRx = 0;
  let packetId = 1;
  let retryCount = 0;
  let retryTimer = null;
  let cloudTimer = null;
  let relayTimer = null;
  let pingTimer = null;
  let pruneTimer = null;

  // 本机缓存每个账号最近一次被观测到的在线时间戳（毫秒）
  let seenCache = loadSeenCache();

  function loadSeenCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveSeenCache() {
    try {
      const entries = Object.entries(seenCache)
        .filter(([, ts]) => Number.isFinite(ts) && ts > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 120);
      seenCache = Object.fromEntries(entries);
      localStorage.setItem(CACHE_KEY, JSON.stringify(seenCache));
    } catch {}
  }

  function recordSeen(username, ts) {
    if (!username || !Number.isFinite(ts) || ts <= 0) return;
    if ((seenCache[username] || 0) < ts) {
      seenCache[username] = ts;
    }
  }

  function nowSynced() {
    return Date.now() + clockOffset;
  }

  // ---------- 轻量 MQTT 3.1.1 编码/解码（供旧版 Worker 兜底实时在线人数） ----------
  function u16(n) { return [(n >> 8) & 0xff, n & 0xff]; }
  function encodeStr(str) {
    const b = enc.encode(str);
    return new Uint8Array([...u16(b.length), ...b]);
  }
  function encodeVarLen(len) {
    const out = [];
    do {
      let d = len % 128;
      len = Math.floor(len / 128);
      if (len > 0) d |= 0x80;
      out.push(d);
    } while (len > 0);
    return new Uint8Array(out);
  }
  function concatBytes(...arrs) {
    const total = arrs.reduce((s, a) => s + a.length, 0);
    const out = new Uint8Array(total);
    let off = 0;
    for (const a of arrs) { out.set(a, off); off += a.length; }
    return out;
  }
  function pktConnect(cid) {
    const body = concatBytes(encodeStr('MQTT'), new Uint8Array([0x04, 0x02, 0x00, 35]), encodeStr(cid));
    return concatBytes(new Uint8Array([0x10]), encodeVarLen(body.length), body);
  }
  function pktSubscribe(topic) {
    const pid = (packetId = (packetId % 65000) + 1);
    const body = concatBytes(new Uint8Array(u16(pid)), encodeStr(topic), new Uint8Array([0x00]));
    return concatBytes(new Uint8Array([0x82]), encodeVarLen(body.length), body);
  }
  function pktPublish(topic, text) {
    const body = concatBytes(encodeStr(topic), enc.encode(text));
    return concatBytes(new Uint8Array([0x30]), encodeVarLen(body.length), body);
  }

  function handleRelayMsg(json) {
    let msg;
    try { msg = JSON.parse(json); } catch { return; }
    if (!msg || typeof msg.id !== 'string' || msg.id === clientId) return;
    const now = nowSynced();
    if (msg.t === 'bye') {
      const prev = relayPeers.get(msg.id);
      if (prev && prev.username) {
        recordSeen(prev.username, now);
        saveSeenCache();
      }
      if (relayPeers.delete(msg.id)) emitUpdate();
      return;
    }
    if (msg.t !== 'p') return;
    const username = typeof msg.u === 'string' ? msg.u.slice(0, 24) : '';
    const nickname = typeof msg.n === 'string' && msg.n.trim() ? msg.n.trim().slice(0, 16) : (username || '游客特工');
    const skinId = typeof msg.s === 'string' && msg.s ? msg.s.slice(0, 24) : 'azure';
    const status = msg.st === 'raid' ? 'raid' : 'lobby';
    relayPeers.set(msg.id, { clientId: msg.id, username, nickname, skinId, status, lastSeen: now });
    if (username) recordSeen(username, now);
    lastUpdatedAt = now;
    emitUpdate();
  }

  function processMqttRx(chunk) {
    rxBuf = concatBytes(rxBuf, chunk);
    while (rxBuf.length >= 2) {
      const type = rxBuf[0] >> 4;
      const flags = rxBuf[0] & 0x0f;
      let mult = 1, remLen = 0, idx = 1, done = false;
      while (idx < rxBuf.length) {
        const b = rxBuf[idx++];
        remLen += (b & 0x7f) * mult;
        if ((b & 0x80) === 0) { done = true; break; }
        mult *= 128;
        if (idx > 5) { rxBuf = new Uint8Array(0); return; }
      }
      if (!done || rxBuf.length < idx + remLen) return;
      const payload = rxBuf.subarray(idx, idx + remLen);
      rxBuf = rxBuf.subarray(idx + remLen);

      if (type === 2) {
        wsConnected = true;
        wsConnecting = false;
        retryCount = 0;
        try { ws.send(pktSubscribe(TOPIC)); } catch {}
        broadcastRelay('p');
        emitUpdate();
      } else if (type === 3) {
        if (payload.length < 2) continue;
        const tLen = (payload[0] << 8) | payload[1];
        const qos = (flags >> 1) & 0x03;
        const pStart = 2 + tLen + (qos > 0 ? 2 : 0);
        if (pStart <= payload.length) {
          handleRelayMsg(dec.decode(payload.subarray(pStart)));
        }
      }
    }
  }

  function startRelay() {
    if (typeof BroadcastChannel !== 'undefined' && !bc) {
      try {
        bc = new BroadcastChannel('whale_extract_presence_v1');
        bc.onmessage = (e) => {
          if (e.data && typeof e.data === 'string') handleRelayMsg(e.data);
        };
      } catch {}
    }
    connectRelaySocket();
    if (!relayTimer) {
      relayTimer = setInterval(() => {
        if (!document.hidden) broadcastRelay('p');
      }, 15000);
    }
    if (!pingTimer) {
      pingTimer = setInterval(() => {
        if (ws && ws.readyState === 1 && wsConnected) {
          if (Date.now() - lastRx > 45000) ws.close();
          else try { ws.send(new Uint8Array([0xc0, 0x00])); } catch { ws.close(); }
        }
      }, 20000);
    }
    if (!pruneTimer) {
      pruneTimer = setInterval(() => {
        const now = nowSynced();
        let changed = false;
        for (const [id, peer] of relayPeers.entries()) {
          if (now - peer.lastSeen > RELAY_TIMEOUT_MS) {
            if (peer.username) recordSeen(peer.username, peer.lastSeen);
            relayPeers.delete(id);
            changed = true;
          }
        }
        if (changed) {
          saveSeenCache();
          emitUpdate();
        }
      }, 8000);
    }
  }

  function connectRelaySocket() {
    if (!started || wsConnecting || wsConnected || typeof WebSocket === 'undefined') return;
    wsConnecting = true;
    rxBuf = new Uint8Array(0);
    const url = BROKERS[brokerIdx % BROKERS.length];
    let socket;
    try {
      socket = new WebSocket(url, ['mqtt']);
      socket.binaryType = 'arraybuffer';
    } catch {
      wsConnecting = false;
      scheduleRelayRetry();
      return;
    }
    ws = socket;
    const guard = setTimeout(() => {
      if (ws === socket && !wsConnected) {
        try { socket.close(); } catch {}
      }
    }, 6500);
    socket.onopen = () => {
      if (ws !== socket) return;
      lastRx = Date.now();
      try { socket.send(pktConnect('whp_' + clientId + '_' + Math.floor(Math.random() * 999))); } catch {}
    };
    socket.onmessage = (ev) => {
      if (ws !== socket) return;
      lastRx = Date.now();
      if (ev.data instanceof ArrayBuffer) processMqttRx(new Uint8Array(ev.data));
    };
    socket.onerror = () => {};
    socket.onclose = () => {
      clearTimeout(guard);
      if (ws !== socket) return;
      ws = null;
      wsConnected = false;
      wsConnecting = false;
      if (started && !cloudSupported) scheduleRelayRetry();
    };
  }

  function scheduleRelayRetry() {
    if (!started || cloudSupported) return;
    clearTimeout(retryTimer);
    brokerIdx = (brokerIdx + 1) % BROKERS.length;
    retryTimer = setTimeout(() => {
      if (started && !cloudSupported && !wsConnected && !wsConnecting) connectRelaySocket();
    }, Math.min(12000, 1200 * (2 ** Math.min(4, retryCount++))));
  }

  function broadcastRelay(type = 'p') {
    const prof = profileGetter() || {};
    const payload = type === 'bye'
      ? JSON.stringify({ t: 'bye', id: clientId })
      : JSON.stringify({
          t: 'p',
          id: clientId,
          u: prof.username || '',
          n: (prof.nickname || prof.username || '特工').slice(0, 12),
          s: prof.skinId || 'azure',
          st: prof.status === 'raid' ? 'raid' : 'lobby',
        });
    if (ws && ws.readyState === 1 && wsConnected) {
      try { ws.send(pktPublish(TOPIC, payload)); } catch {}
    }
    if (bc) {
      try { bc.postMessage(payload); } catch {}
    }
  }

  function buildRelayList() {
    const now = nowSynced();
    const prof = profileGetter() || {};
    const byKey = new Map();
    const selfItem = {
      clientId,
      username: prof.username || '',
      nickname: prof.nickname || prof.username || '特工',
      skinId: prof.skinId || 'azure',
      status: prof.status === 'raid' ? 'raid' : 'lobby',
      lastSeen: now,
      isSelf: true,
    };
    byKey.set(selfItem.username ? 'u:' + selfItem.username : 'c:' + clientId, selfItem);
    for (const p of relayPeers.values()) {
      if (now - p.lastSeen > RELAY_TIMEOUT_MS) continue;
      const key = p.username ? 'u:' + p.username : 'c:' + p.clientId;
      const prev = byKey.get(key);
      if (!prev) {
        byKey.set(key, { ...p });
      } else {
        if (p.status === 'raid') prev.status = 'raid';
        if (p.lastSeen > prev.lastSeen) prev.lastSeen = p.lastSeen;
      }
    }
    return [...byKey.values()].sort((a, b) => (b.isSelf ? 1 : 0) - (a.isSelf ? 1 : 0) || (b.lastSeen - a.lastSeen));
  }

  // ---------- 云端权威心跳 ----------
  async function pingCloud(includeRecent = false) {
    if (typeof Cloud === 'undefined' || !Cloud.pingPresence) {
      cloudSupported = false;
      mode = 'relay';
      startRelay();
      emitUpdate();
      return;
    }
    const prof = profileGetter() || {};
    try {
      const res = await Cloud.pingPresence({
        clientId,
        nickname: prof.nickname || prof.username || '特工',
        skinId: prof.skinId || 'azure',
        status: prof.status === 'raid' ? 'raid' : 'lobby',
      });
      cloudSupported = true;
      mode = 'cloud';
      if (Number.isFinite(res.serverNow)) {
        clockOffset = res.serverNow - Date.now();
      }
      cloudOnlineCount = Number.isFinite(res.onlineCount) ? res.onlineCount : (Array.isArray(res.list) ? res.list.length : 1);
      cloudList = Array.isArray(res.list) ? res.list : [];
      for (const item of cloudList) {
        if (item.username) recordSeen(item.username, item.lastSeen || nowSynced());
      }
      if (prof.username) recordSeen(prof.username, nowSynced());
      saveSeenCache();
      lastUpdatedAt = nowSynced();
      if (includeRecent && Cloud.fetchPresence) {
        try {
          const full = await Cloud.fetchPresence();
          if (Array.isArray(full.recent)) {
            recentAccounts = full.recent;
            for (const r of recentAccounts) recordSeen(r.username, r.lastSeenAt);
            saveSeenCache();
          }
          if (Array.isArray(full.list)) cloudList = full.list;
          if (Number.isFinite(full.onlineCount)) cloudOnlineCount = full.onlineCount;
        } catch {}
      }
      emitUpdate();
    } catch (err) {
      if (err && (err.status === 404 || err.status === 405)) {
        // 线上 Cloudflare Worker 尚未升级到新版，无缝启用实时 MQTT 在线通道
        cloudSupported = false;
        mode = 'relay';
        startRelay();
        broadcastRelay('p');
        emitUpdate();
      } else if (mode === 'pending') {
        // 首次连接超时或离线时同样先启用本地/MQTT 实时统计，稍后仍可重试云端
        mode = 'relay';
        startRelay();
        emitUpdate();
      }
    }
  }

  function emitUpdate() {
    if (onChange) onChange(getSnapshot());
  }

  function getSnapshot() {
    const prof = profileGetter() || {};
    const list = mode === 'cloud' ? cloudList : buildRelayList();
    const onlineCount = mode === 'cloud'
      ? Math.max(1, Number.isFinite(cloudOnlineCount) ? cloudOnlineCount : list.length)
      : Math.max(1, list.length);
    const raidCount = list.filter(x => x.status === 'raid').length;
    const lobbyCount = Math.max(0, onlineCount - raidCount);
    const myUsername = prof.username || '';
    const decorated = list.map(x => ({
      ...x,
      isSelf: x.isSelf || (!!myUsername && x.username === myUsername) || x.clientId === clientId,
    }));
    return {
      mode,
      cloudSupported,
      onlineCount,
      raidCount,
      lobbyCount,
      list: decorated,
      recent: recentAccounts,
      serverNow: nowSynced(),
      updatedAt: lastUpdatedAt,
    };
  }

  function getUserPresence(username, fallbackTs = 0, serverOnline = false, serverStatus = 'offline') {
    const now = nowSynced();
    const prof = profileGetter() || {};
    if (username && prof.username && username === prof.username) {
      return { online: true, status: prof.status === 'raid' ? 'raid' : 'lobby', lastSeenAt: now };
    }
    const snap = getSnapshot();
    const live = username ? snap.list.find(x => x.username === username) : null;
    if (live) {
      return { online: true, status: live.status || 'lobby', lastSeenAt: Math.max(live.lastSeen || now, fallbackTs || 0) };
    }
    const cached = username ? (seenCache[username] || 0) : 0;
    const lastSeenAt = Math.max(Number(fallbackTs) || 0, cached);
    const online = !!serverOnline;
    return {
      online,
      status: online ? (serverStatus === 'raid' ? 'raid' : 'lobby') : 'offline',
      lastSeenAt,
    };
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function formatExactTime(ts) {
    if (!Number.isFinite(ts) || ts <= 0) return '暂无记录';
    const d = new Date(ts);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }

  function formatLastSeen(ts, online = false, status = 'offline', nowMs = nowSynced()) {
    if (online) {
      return status === 'raid' ? '在线 · 战斗中' : '在线 · 大厅中';
    }
    if (!Number.isFinite(ts) || ts <= 0) return '暂无在线记录';
    const diff = Math.max(0, nowMs - ts);
    if (diff < 60000) return '刚刚离线';
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} 分钟前`;
    const hours = Math.floor(diff / 3600000);
    if (hours < 24) return `${hours} 小时前`;
    const d = new Date(ts);
    const nowDate = new Date(nowMs);
    const startOfToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
    const startOfYesterday = startOfToday - 86400000;
    const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    if (ts >= startOfYesterday && ts < startOfToday) return `昨天 ${hm}`;
    if (d.getFullYear() === nowDate.getFullYear()) return `${d.getMonth() + 1}月${d.getDate()}日 ${hm}`;
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hm}`;
  }

  function onVisibility() {
    if (!started || document.hidden) return;
    pulse(false);
  }

  function onLeave() {
    if (!started) return;
    if (cloudSupported && typeof Cloud !== 'undefined' && Cloud.leavePresence) {
      Cloud.leavePresence(clientId);
    }
    broadcastRelay('bye');
  }

  function start(getProfileFn, onUpdateFn) {
    if (typeof getProfileFn === 'function') profileGetter = getProfileFn;
    if (typeof onUpdateFn === 'function') onChange = onUpdateFn;
    if (started) {
      pulse(false);
      return;
    }
    started = true;
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onLeave);
    window.addEventListener('beforeunload', onLeave);
    window.addEventListener('online', onVisibility);

    pingCloud(false);
    cloudTimer = setInterval(() => {
      if (document.hidden) return;
      if (cloudSupported) pingCloud(false);
      else broadcastRelay('p');
    }, 30000);
  }

  function pulse(includeRecent = false) {
    if (!started) return;
    if (cloudSupported) {
      pingCloud(includeRecent);
    } else {
      broadcastRelay('p');
      emitUpdate();
    }
  }

  async function refreshRecent() {
    if (cloudSupported && typeof Cloud !== 'undefined' && Cloud.fetchPresence) {
      try {
        const res = await Cloud.fetchPresence();
        if (Number.isFinite(res.serverNow)) clockOffset = res.serverNow - Date.now();
        if (Number.isFinite(res.onlineCount)) cloudOnlineCount = res.onlineCount;
        if (Array.isArray(res.list)) cloudList = res.list;
        if (Array.isArray(res.recent)) {
          recentAccounts = res.recent;
          for (const r of recentAccounts) recordSeen(r.username, r.lastSeenAt);
          saveSeenCache();
        }
        lastUpdatedAt = nowSynced();
        emitUpdate();
        return getSnapshot();
      } catch (err) {
        if (err && (err.status === 404 || err.status === 405)) {
          cloudSupported = false;
          mode = 'relay';
          startRelay();
        }
      }
    }
    broadcastRelay('p');
    emitUpdate();
    return getSnapshot();
  }

  function stop() {
    started = false;
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('online', onVisibility);
    window.removeEventListener('pagehide', onLeave);
    window.removeEventListener('beforeunload', onLeave);
    clearInterval(cloudTimer); cloudTimer = null;
    clearInterval(relayTimer); relayTimer = null;
    clearInterval(pingTimer); pingTimer = null;
    clearInterval(pruneTimer); pruneTimer = null;
    clearTimeout(retryTimer); retryTimer = null;
    if (ws) { try { ws.close(); } catch {} ws = null; }
    if (bc) { try { bc.close(); } catch {} bc = null; }
    wsConnected = false;
    wsConnecting = false;
  }

  return {
    clientId,
    start,
    stop,
    pulse,
    refreshRecent,
    getSnapshot,
    nowSynced,
    getUserPresence,
    formatLastSeen,
    formatExactTime,
  };
})();
