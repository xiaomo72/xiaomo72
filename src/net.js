// ==================== 《鲸渊搜打撤》零后端实时联机引擎（MQTT-over-WSS + 多节点容灾） ====================
const Net = (() => {
  const BROKERS = [
    { name: 'EMQX 节点', url: 'wss://broker.emqx.io:8084/mqtt' },
    { name: 'HiveMQ 节点', url: 'wss://broker.hivemq.com:8884/mqtt' },
  ];

  const enc = new TextEncoder();
  const dec = new TextDecoder();

  // 复制标签页会复制 sessionStorage，每个页面使用独立的联机身份。
  const myId = 'wh_' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-5);
  let sequence = 0, retryTimer, lastRx = 0, retryCount = 0;
  const received = new Set();
  const lastPos = new Map();
  let myName = '汐鲸特工' + myId.slice(-3).toUpperCase();
  try {
    const savedName = localStorage.getItem('whale_player_name');
    if (savedName && savedName.trim()) myName = Array.from(savedName.trim()).slice(0,12).join('');
    else localStorage.setItem('whale_player_name',myName);
  } catch {}

  let ws = null;
  let bc = null;
  let brokerIdx = 0;
  let connected = false;
  let connecting = false;
  let manualClose = false;
  let roomCode = '';
  let isHost = false;
  let hostId = '';
  let rxBuf = new Uint8Array(0);
  let pingTimer = null;
  let heartbeatTimer = null;
  let pruneTimer = null;
  let packetId = 1;

  // 当前房间成员状态表 { [peerId]: { id, name, skinId, weaponId, isHost, ready, lastSeen } }
  const peers = new Map();
  let roomConfig = { mapId: 'shallow_station', difficultyId: 'normal' };

  const listeners = {
    onRoomChange: null,
    onGameMsg: null,
    onChat: null,
    onToast: null,
  };

  // ==================== MQTT 3.1.1 二进制编码/解码 ====================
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

  function pktConnect(clientId) {
    const proto = encodeStr('MQTT');
    const flags = new Uint8Array([0x04, 0x02, 0x00, 30]); // v3.1.1, CleanSession, KeepAlive 30s
    const payload = encodeStr(clientId);
    const body = concatBytes(proto, flags, payload);
    return concatBytes(new Uint8Array([0x10]), encodeVarLen(body.length), body);
  }

  function pktSubscribe(topic) {
    const pid = (packetId = (packetId % 65000) + 1);
    const body = concatBytes(new Uint8Array(u16(pid)), encodeStr(topic), new Uint8Array([0x00]));
    return concatBytes(new Uint8Array([0x82]), encodeVarLen(body.length), body);
  }

  function pktPublish(topic, text) {
    const tBytes = encodeStr(topic);
    const pBytes = enc.encode(text);
    const body = concatBytes(tBytes, pBytes);
    return concatBytes(new Uint8Array([0x30]), encodeVarLen(body.length), body);
  }

  function pktPing() { return new Uint8Array([0xc0, 0x00]); }
  function pktDisconnect() { return new Uint8Array([0xe0, 0x00]); }

  function roomTopic(code) { return `whale_extract_v1/room/${code}`; }

  function emitRoomChange() {
    if (listeners.onRoomChange) listeners.onRoomChange(getStatus());
  }

  // 保留好友房的心跳，匹配大厅与每场对局使用独立主题。
  let extra = '', arenaSeed = '';
  function switchChannel(code = '', seed = '') {
    if (ws && connected && extra && extra !== code) {
      const body = concatBytes(new Uint8Array(u16(2)), encodeStr(roomTopic(extra)));
      try { ws.send(concatBytes(new Uint8Array([0xa2]), encodeVarLen(body.length), body)); } catch {}
    }
    extra = code;
    arenaSeed = seed;
    if (ws && connected && extra) {
      try { ws.send(pktSubscribe(roomTopic(extra))); } catch {}
    }
  }

  function sendRawJson(obj, channel = roomCode) {
    if (!roomCode) return;
    const msg = { ...obj, seq: ++sequence, sid: myId, sname: myName, ts: Date.now() };
    const json = JSON.stringify(msg);
    if (ws && ws.readyState === 1 && connected) {
      // 拥塞时只省略过期的位置帧，仍通过同机通道发送。
      if (msg.t !== 'pos' || ws.bufferedAmount < 32768) {
        try { ws.send(pktPublish(roomTopic(channel), json)); } catch {}
      }
    }
    if (bc) {
      try { bc.postMessage({ room: channel, json }); } catch {}
    }
  }

  function handleIncomingJson(json, channel) {
    let msg;
    try { msg = JSON.parse(json); } catch { return; }
    if (!msg || !msg.sid || msg.sid === myId) return;

    if (channel !== roomCode && (!extra || channel !== extra)) return;
    // 同机广播与 MQTT 可能投递同一个包。
    if (Number.isSafeInteger(msg.seq)) {
      const key = msg.sid + ':' + msg.seq;
      if (received.has(key)) return;
      received.add(key);
      if (received.size > 2048) received.delete(received.values().next().value);
      if (msg.t === 'pos') {
        if (msg.seq <= (lastPos.get(msg.sid) || 0)) return;
        lastPos.set(msg.sid, msg.seq);
      }
    }
    if (channel === extra) {
      if (!arenaSeed) listeners.onPool?.(msg);
      else if (msg.raidSeed === arenaSeed && msg.t !== 'raid_start') listeners.onArena?.(msg);
      return;
    }
    if (msg.t === 'duo_party') {
      if (msg.sid === hostId || (isHost && peers.has(msg.sid))) listeners.onParty?.(msg);
      return;
    }
    if ((msg.t === 'raid_start' || msg.t === 'cfg') && msg.sid !== hostId) return;
    // 房间成员心跳与房主协调
    if (msg.t === 'hello') {
      const prev = peers.get(msg.sid);
      const beforeHost = hostId;
      const beforeConfig = roomConfig;
      peers.set(msg.sid, {
        id: msg.sid,
        name: msg.sname || '特工',
        skinId: msg.skinId || 'azure',
        weaponId: msg.weaponId || 'bubble_smg',
        gearTotal: Number.isInteger(msg.gearTotal) ? msg.gearTotal : null,
        cornCharm: msg.cornCharm === true,
        readiness: Number.isInteger(msg.readiness) ? msg.readiness : null,
        isHost: !!msg.isHost,
        inRaid: !!msg.inRaid,
        lastSeen: Date.now(),
      });
      // 若两个都自称房主（极少数并发），按 sid 字典序裁决
      if (msg.isHost && (!hostId || msg.sid <= hostId)) {
        hostId = msg.sid;
        if (isHost && msg.sid < myId) {
          isHost = false;
        }
      }
      if (!prev) {
        sendHello(true);
        if (listeners.onToast) listeners.onToast(`🐳 队友【${msg.sname}】加入了联机房间！`, 'good', 2200);
      }
      if (msg.sid === hostId && msg.isHost && msg.cfg && !isHost) {
        roomConfig = { ...roomConfig, ...msg.cfg };
      }
      const next = peers.get(msg.sid);
      if (beforeHost !== hostId || beforeConfig.mapId !== roomConfig.mapId ||
          beforeConfig.difficultyId !== roomConfig.difficultyId || !prev ||
          ['name','skinId','weaponId','isHost','inRaid','readiness','gearTotal','cornCharm'].some(k => prev[k] !== next[k])) {
        emitRoomChange();
      }
      return;
    }

    if (msg.t === 'bye') {
      const left = peers.get(msg.sid);
      peers.delete(msg.sid);
      lastPos.delete(msg.sid);
      if (msg.sid === hostId) {
        // 原房主退出，选举剩余最小 ID 为新房主
        const ids = [myId, ...peers.keys()].sort();
        hostId = ids[0];
        isHost = (hostId === myId);
        if (isHost && listeners.onToast) {
          listeners.onToast('👑 原房主已离开，你已成为新房主！', 'info', 2200);
        }
      } else if (left && listeners.onToast) {
        listeners.onToast(`👋 队友【${left.name}】离开了房间`, 'info', 1800);
      }
      emitRoomChange();
      return;
    }

    if (msg.t === 'cfg' && !isHost) {
      roomConfig = { ...roomConfig, ...msg.cfg };
      emitRoomChange();
      return;
    }

    if (msg.t === 'chat') {
      if (listeners.onChat) listeners.onChat(msg);
      return;
    }

    // 刷新队友在线时间戳
    const peer = peers.get(msg.sid);
    if (peer) peer.lastSeen = Date.now();

    if (listeners.onGameMsg) listeners.onGameMsg(msg);
  }

  function processMqttRx(chunk) {
    rxBuf = concatBytes(rxBuf, chunk);
    while (rxBuf.length >= 2) {
      const firstByte = rxBuf[0];
      const type = firstByte >> 4;
      const flags = firstByte & 0x0f;
      let mult = 1, remLen = 0, idx = 1, byte = 0;
      let completeHeader = false;
      while (idx < rxBuf.length) {
        byte = rxBuf[idx++];
        remLen += (byte & 0x7f) * mult;
        if ((byte & 0x80) === 0) { completeHeader = true; break; }
        mult *= 128;
        if (idx > 5) { rxBuf = new Uint8Array(0); return; }
      }
      if (!completeHeader || rxBuf.length < idx + remLen) break;

      const body = rxBuf.slice(idx, idx + remLen);
      rxBuf = rxBuf.slice(idx + remLen);

      if (type === 2) {
        // CONNACK
        if (body.length >= 2 && body[1] === 0) {
          retryCount = 0;
          connected = true;
          connecting = false;
          try { ws.send(pktSubscribe(roomTopic(roomCode))); } catch {}
          if (extra) switchChannel(extra, arenaSeed);
          sendHello(true);
          emitRoomChange();
          if (listeners.onToast) {
            listeners.onToast(`🌐 联机频道已连通（房间 ${roomCode}）！`, 'good', 2200);
          }
        }
      } else if (type === 3) {
        // PUBLISH
        if (body.length >= 2) {
          const qos = (flags >> 1) & 0x03;
          const tLen = (body[0] << 8) | body[1];
          let pStart = 2 + tLen;
          if (qos > 0) pStart += 2;
          if (pStart <= body.length) {
            const text = dec.decode(body.slice(pStart));
            const topic = dec.decode(body.subarray(2, 2 + tLen));
            if (topic === roomTopic(roomCode)) handleIncomingJson(text, roomCode);
            else if (extra && topic === roomTopic(extra)) handleIncomingJson(text, extra);
          }
        }
      }
    }
  }

  function startSocket() {
    if (!roomCode || manualClose) return;
    if (ws) { try { ws.close(); } catch {} ws = null; }
    connected = false;
    connecting = true;
    rxBuf = new Uint8Array(0);
    emitRoomChange();

    const broker = BROKERS[brokerIdx % BROKERS.length];
    clearTimeout(retryTimer);
    try {
      ws = new WebSocket(broker.url, 'mqtt');
      ws.binaryType = 'arraybuffer';
    } catch {
      scheduleNextBroker();
      return;
    }

    const socket = ws;
    const connectGuard = setTimeout(() => {
      if (socket === ws && !connected && !manualClose) {
        try { ws.close(); } catch {}
      }
    }, 5500);

    ws.onopen = () => {
      if (ws !== socket) return;
      try { ws.send(pktConnect(myId)); } catch {}
    };

    ws.onmessage = (ev) => {
      if (ws !== socket) return;
      lastRx = Date.now();
      if (ev.data instanceof ArrayBuffer) {
        processMqttRx(new Uint8Array(ev.data));
      }
    };

    ws.onerror = () => {};

    ws.onclose = () => {
      clearTimeout(connectGuard);
      if (ws !== socket) return;
      ws = null;
      connected = false;
      connecting = false;
      emitRoomChange();
      if (!manualClose && roomCode) {
        scheduleNextBroker();
      }
    };
  }

  function scheduleNextBroker() {
    if (manualClose || !roomCode) return;
    connecting = false;
    clearTimeout(retryTimer);
    brokerIdx = (brokerIdx + 1) % BROKERS.length;
    retryTimer = setTimeout(() => {
      if (!manualClose && roomCode && !connected && !connecting) {
        startSocket();
      }
    }, Math.min(10000, 800 * 2 ** Math.min(4, retryCount++)));
  }

  let localProfileGetter = () => ({ skinId: 'azure', weaponId: 'bubble_smg', inRaid: false });

  function sendHello(immediate = false) {
    if (!roomCode) return;
    const prof = localProfileGetter();
    sendRawJson({
      t: 'hello',
      skinId: prof.skinId,
      weaponId: prof.weaponId,
      readiness: prof.readiness, gearTotal: prof.gearTotal,
      cornCharm:prof.cornCharm===true,
      inRaid: !!prof.inRaid,
      isHost,
      cfg: isHost ? roomConfig : undefined,
      imm: immediate,
    });
  }

  function joinRoom(code, asHost = false, initialCfg = null) {
    const clean = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (!clean) return false;

    leaveRoom(true);
    retryCount = brokerIdx = 0;
    manualClose = false;
    roomCode = clean;
    isHost = !!asHost;
    hostId = asHost ? myId : '';
    if (initialCfg) roomConfig = { ...roomConfig, ...initialCfg };
    peers.clear();

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('whale_extract_coop');
        bc.onmessage = (e) => {
          if (e.data && (e.data.room === roomCode || e.data.room === extra) && e.data.json) {
            handleIncomingJson(e.data.json, e.data.room);
          }
        };
      }
    } catch {}

    startSocket();
    sendHello(true);

    clearInterval(pingTimer);
    pingTimer = setInterval(() => {
      if (ws && ws.readyState === 1 && connected) {
        if (Date.now() - lastRx > 40000) ws.close();
        else try { ws.send(pktPing()); } catch { ws.close(); }
      }
    }, 18000);

    clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => {
      if (roomCode) sendHello(false);
    }, 3200);

    clearInterval(pruneTimer);
    pruneTimer = setInterval(() => {
      const now = Date.now();
      let changed = false;
      for (const [id, p] of peers.entries()) {
        if (now - p.lastSeen > 12000) {
          peers.delete(id);
          lastPos.delete(id);
          changed = true;
          if (id === hostId) {
            const ids = [myId, ...peers.keys()].sort();
            hostId = ids[0];
            isHost = (hostId === myId);
          }
        }
      }
      if (changed) emitRoomChange();
    }, 3500);

    emitRoomChange();
    return true;
  }

  function createRoom(initialCfg = null) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    joinRoom(code, true, initialCfg);
    return code;
  }

  function leaveRoom(silent = false) {
    clearTimeout(retryTimer);
    received.clear();
    lastPos.clear();
    if (roomCode) {
      sendRawJson({ t: 'bye' });
    }
    extra = arenaSeed = '';
    manualClose = true;
    roomCode = '';
    isHost = false;
    hostId = '';
    peers.clear();
    clearInterval(pingTimer);
    clearInterval(heartbeatTimer);
    clearInterval(pruneTimer);
    if (ws) {
      try {
        if (ws.readyState === 1 && connected) ws.send(pktDisconnect());
        ws.close();
      } catch {}
      ws = null;
    }
    if (bc) { try { bc.close(); } catch {} bc = null; }
    connected = false;
    connecting = false;
    if (!silent) emitRoomChange();
  }

  function resumeConnection() {
    if (!roomCode || manualClose || connecting) return;
    if (!connected || Date.now() - lastRx > 40000) startSocket();
    else sendHello(true);
  }
  window.addEventListener('online', resumeConnection);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resumeConnection();
  });

  function setConfig(cfg) {
    if (roomCode && !isHost) return;
    roomConfig = { ...roomConfig, ...cfg };
    if (roomCode && isHost) {
      sendRawJson({ t: 'cfg', cfg: roomConfig });
    }
    emitRoomChange();
  }

  function setName(name) {
    const clean = Array.from(String(name || '').trim()).slice(0,12).join('');
    if (!clean) return;
    myName = clean;
    try { localStorage.setItem('whale_player_name', myName); } catch {}
    if (roomCode) sendHello(true);
    emitRoomChange();
  }

  function getStatus() {
    return {
      inRoom: !!roomCode,
      roomCode,
      isHost,
      hostId,
      connected,
      connecting,
      brokerName: BROKERS[brokerIdx % BROKERS.length].name,
      myId,
      myName,
      roomConfig,
      peers: [...peers.values()],
    };
  }

  return {
    myId,
    get myName() { return myName; },
    setName,
    createRoom,
    joinRoom,
    leaveRoom,
    setConfig,
    sendHello,
    switchChannel,
    sendParty(data) { sendRawJson({ ...data, t: 'duo_party' }); },
    sendPool(data, channel = extra) { if (channel) sendRawJson(data, channel); },
    sendGame(msg) {
      if (arenaSeed) return sendRawJson({ ...msg, raidSeed: arenaSeed }, extra);
      if (roomCode) sendRawJson({ ...msg, raidSeed: msg.raidSeed || localProfileGetter().raidSeed });
    },
    sendChat(text) { sendRawJson({ t: 'chat', text: String(text || '').slice(0, 60) }); },
    getStatus,
    setProfileGetter(fn) { localProfileGetter = fn; },
    setListeners(cbs) { Object.assign(listeners, cbs || {}); },
  };
})();
