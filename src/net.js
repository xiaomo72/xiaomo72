// ==================== 《鲸渊搜打撤》零后端实时联机引擎（联机厅 + 密码房 + MQTT-over-WSS 多节点容灾） ====================
const Net = (() => {
  const BROKERS = [
    { name: 'EMQX 节点', url: 'wss://broker.emqx.io:8084/mqtt' },
    { name: 'HiveMQ 节点', url: 'wss://broker.hivemq.com:8884/mqtt' },
  ];
  const HALL_TOPIC = 'whale_extract_v1/lobby_hall/v1';
  const WORLD_TOPIC = 'whale_extract_v1/world_chat/v1';
  const HALL_ROOM_TTL = 11500;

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
    if (savedName && savedName.trim()) myName = Array.from(savedName.trim()).slice(0, 12).join('');
    else localStorage.setItem('whale_player_name', myName);
  } catch {}

  let ws = null;
  let bc = null;
  let brokerIdx = 0;
  let connected = false;
  let roomBroker=null,roomReconnectAt=0;
  const ROOM_SLOW_MS=7900,ROOM_HELD_MS=24000;
  let connecting = false;
  let manualClose = false;
  let hallActive = false;
  let roomCode = '';
  let isHost = false;
  let hostId = '';
  let myJoinPassHash = '';
  let rxBuf = new Uint8Array(0);
  let pingTimer = null;
  let heartbeatTimer = null;
  let pruneTimer = null;
  let hallQueryReplyTimer = null;
  let packetId = 1;

  function defaultRoomMeta() {
    return {
      name: '',
      hasPassword: false,
      passHash: '',
      maxMembers: 4,
      hidden: false,
      createdAt: 0,
    };
  }

  let roomMeta = defaultRoomMeta();

  // 当前房间成员状态表 { [peerId]: { id, name, skinId, weaponId, isHost, ready, lastSeen } }
  const peers = new Map();
  let prepEpoch='', prepSeq=0, prepRoster=[], selfReady=false, readyKit='';
  let chatAt=-Infinity;
  const ejected=new Set(), recentChat=new Map();
  const isMemberId=id=>typeof id==='string'&&/^wh_[a-z0-9]{5,22}$/.test(id);
  const ownRoster=()=>[myId,...peers.keys()].sort();
  const kitKey=p=>JSON.stringify([p.weaponId,p.skinId,p.readiness,p.gearTotal,p.cornCharm,p.kit]);
  function resetPrep(){
    selfReady=false;readyKit='';
    if(isHost){prepEpoch=myId+'_'+(++prepSeq);prepRoster=ownRoster();}
    else{prepEpoch='';prepRoster=[];}
  }
  function resetRoomFeatures(){
    resetPrep();chatAt=-Infinity;ejected.clear();recentChat.clear();
  }
  function canStart(){
    if(!roomCode||roomReconnectAt||!isHost||!prepEpoch||!selfReady||kitKey(localProfileGetter())!==readyKit||localProfileGetter().inRaid)return false;
    return [...peers.values()].every(p=>p.prepEpoch===prepEpoch&&p.roomReady&&!p.inRaid&&Date.now()-p.helloAt<=8000);
  }
  function setReady(yes) {
    if(!roomCode||roomReconnectAt||!prepEpoch||!prepRoster.includes(myId)||localProfileGetter().inRaid)return false;
    selfReady=yes===true;readyKit=selfReady?kitKey(localProfileGetter()):'';
    sendHello(true);emitRoomChange();return true;
  }
  function clearReady(){
    resetPrep();sendHello(true);
  }
  function sendRoomStart(data){
    if(!canStart())return false;
    sendRawJson({...data,t:'raid_start',prepEpoch,roomRoster:ownRoster()});
    resetPrep();
    return true;
  }
  const chatText=s=>typeof s==='string'?Array.from(s.replace(/[\p{C}\p{Zl}\p{Zp}]/gu,' ').trim()).slice(0,100).join(''):'';
  function sendChat(text) {
    const clean=chatText(text),now=Date.now();
    if(!roomCode||!prepEpoch||!prepRoster.includes(myId)||localProfileGetter().inRaid||!clean||now-chatAt<900)return false;
    chatAt=now;sendRawJson({t:'chat',text:clean,prepEpoch});listeners.onChat?.({sid:myId,sname:myName,text:clean});return true;
  }
  // 联机厅在线房间表 { [roomId]: { roomId, name, hostId, hostName, hostSkinId, mapId, difficultyId, memberCount, maxMembers, inRaid, hasPassword, passHash, createdAt, lastSeen } }
  const hallRooms = new Map();
  let roomConfig = { mapId: 'shallow_station', difficultyId: 'normal' };

  const listeners = {
    onRoomChange: null,
    onHallChange: null,
    onJoinDenied: null,
    onGameMsg: null,
    onChat: null,
    onWorldChat: null,
    onToast: null,
  };

  // ==================== 房间密码同步哈希（兼容离线 file:// 与 HTTP） ====================
  function hashPassword(roomId, password) {
    const raw = String(password || '');
    if (!raw) return '';
    const str = 'wh_room_v2:' + String(roomId || '').toUpperCase() + ':' + raw;
    let h1 = 0x811c9dc5 >>> 0;
    let h2 = 0x9e3779b9 >>> 0;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + ((i + 1) * 31));
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
      h2 ^= h2 >>> 13;
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 0x85ebca6b) >>> 0;
    h1 = Math.imul(h1 ^ (h1 >>> 13), 0xc2b2ae35) >>> 0;
    h1 = (h1 ^ (h1 >>> 16)) >>> 0;
    h2 = Math.imul(h2 ^ (h2 >>> 16), 0xc2b2ae35) >>> 0;
    h2 = (h2 ^ (h2 >>> 15)) >>> 0;
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function cleanRoomName(raw, fallbackHostName) {
    const s = String(raw || '').trim().replace(/[<>\r\n\t]/g, '');
    const trimmed = Array.from(s).slice(0, 16).join('');
    if (trimmed) return trimmed;
    const base = Array.from(String(fallbackHostName || myName || '特工')).slice(0, 12).join('');
    return base + '的小队';
  }

  function clampMaxMembers(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return 4;
    return Math.max(2, Math.min(4, Math.floor(v)));
  }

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

  function pktUnsubscribe(topic) {
    const pid = (packetId = (packetId % 65000) + 1);
    const body = concatBytes(new Uint8Array(u16(pid)), encodeStr(topic));
    return concatBytes(new Uint8Array([0xa2]), encodeVarLen(body.length), body);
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

  function shouldStayConnected() {
    return !manualClose && (!!roomCode || hallActive);
  }

  function emitRoomChange() {
    if (listeners.onRoomChange) listeners.onRoomChange(getStatus());
  }

  function emitHallChange() {
    if (listeners.onHallChange) listeners.onHallChange(getHallRooms());
  }

  function ensureBroadcastChannel() {
    if (bc) return;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('whale_extract_coop');
        bc.onmessage = (e) => {
          if (!e.data || !e.data.json) return;
          if(e.data.room==='@world-chat'){receiveWorld(e.data.json);}
          else if (e.data.room === '@hall') {
            handleHallJson(e.data.json);
          } else if (roomCode && (e.data.room === roomCode || (extra && e.data.room === extra))) {
            handleIncomingJson(e.data.json, e.data.room);
          }
        };
      }
    } catch {}
  }

  function ensureTimers() {
    if (!pingTimer) {
      pingTimer = setInterval(() => {
        if (ws && ws.readyState === 1 && connected) {
          if (Date.now() - lastRx > 40000) ws.close();
          else try { ws.send(pktPing()); } catch { ws.close(); }
        }
      }, 18000);
    }
    if (!pruneTimer) {
      pruneTimer = setInterval(() => {
        const now = Date.now();
        let roomChanged = false;
        let hallChanged = false;
        if (roomCode&&!roomReconnectAt) {
          for (const [id, p] of peers.entries()) {
            const lag=now-p.lastSeen;
            if(lag>ROOM_SLOW_MS&&lag<=ROOM_HELD_MS&&!p.delayed){
              p.delayed=true;roomChanged=true;
            }
            if (lag > ROOM_HELD_MS) {
              peers.delete(id);
              lastPos.delete(id);
              roomChanged = true;
              if (id === hostId) {
                const ids = [myId, ...peers.keys()].sort();
                hostId = ids[0];
                isHost = (hostId === myId);
                if (isHost && !roomMeta.hidden) {
                  announceHall();
                }
              }
            }
          }
        }
        for (const [rid, rm] of hallRooms.entries()) {
          if (rid === roomCode && isHost && !roomMeta.hidden) continue;
          if (now - rm.lastSeen > HALL_ROOM_TTL) {
            hallRooms.delete(rid);
            hallChanged = true;
          }
        }
        if (roomChanged) {
          resetPrep();sendHello(true);
          if (isHost && !roomMeta.hidden) announceHall();
          emitRoomChange();
        }
        if (hallChanged) emitHallChange();
      }, 3200);
    }
  }

  // 保留好友房的心跳，匹配大厅与每场对局使用独立主题。
  let extra = '', arenaSeed = '';
  function switchChannel(code = '', seed = '') {
    if (ws && connected && extra && extra !== code) {
      try { ws.send(pktUnsubscribe(roomTopic(extra))); } catch {}
    }
    extra = code;
    arenaSeed = seed;
    if (ws && connected && extra) {
      try { ws.send(pktSubscribe(roomTopic(extra))); } catch {}
    }
  }

  // World chat is a separate transient lobby stream, never a room packet.
  let worldSent=-Infinity, worldSequence=0, worldWindow=-Infinity, worldCount=0;
  const worldRecent=new Map();
  function receiveWorld(raw){
    if(!hallActive||localProfileGetter().inRaid||typeof raw!=='string'||raw.length>1800)return;
    let m;try{m=JSON.parse(raw);}catch{return;}
    if(!m||m.type!=='world_chat'||!isMemberId(m.sid)||m.sid===myId||!Number.isSafeInteger(m.seq)||m.seq<1||!Number.isSafeInteger(m.ts))return;
    const now=Date.now(),prev=worldRecent.get(m.sid),text=chatText(m.text);
    if(!text||Math.abs(now-m.ts)>45000||(prev&&(m.seq<=prev.seq||now-prev.at<2200)))return;
    if(now-worldWindow>=5000){worldWindow=now;worldCount=0;}
    if(worldCount>=24)return;
    worldCount++;worldRecent.set(m.sid,{seq:m.seq,at:now});
    if(worldRecent.size>256)worldRecent.delete(worldRecent.keys().next().value);
    listeners.onWorldChat?.({sid:m.sid,sname:Array.from(chatText(m.sname)).slice(0,12).join('')||'特工',text});
  }
  function sendWorldChat(value){
    const text=chatText(value), now=Date.now();
    if(!hallActive||localProfileGetter().inRaid||!text||now-worldSent<2600)return false;
    const message={type:'world_chat',sid:myId,sname:myName,seq:++worldSequence,ts:now,text};
    const json=JSON.stringify(message);
    let sent=false;
    if(ws&&connected&&ws.readyState===1&&ws.bufferedAmount<32768){
      try{ws.send(pktPublish(WORLD_TOPIC,json));sent=true;}catch{}
    }
    if(bc){try{bc.postMessage({room:'@world-chat',json});sent=true;}catch{}}
    if(!sent)return false;
    worldSent=now;listeners.onWorldChat?.(message);return true;
  }
  function sendHallRaw(obj) {
    const msg = { ...obj, sid: myId, ts: Date.now() };
    const json = JSON.stringify(msg);
    if (ws && ws.readyState === 1 && connected) {
      try { ws.send(pktPublish(HALL_TOPIC, json)); } catch {}
    }
    if (bc) {
      try { bc.postMessage({ room: '@hall', json }); } catch {}
    }
  }

  function sendHallQuery() {
    if (!hallActive) return;
    sendHallRaw({ t: 'hall_query' });
  }

  function buildMyHallEntry() {
    const prof = localProfileGetter();
    return {
      roomId: roomCode,
      name: cleanRoomName(roomMeta.name, myName),
      hostId: myId,
      hostName: myName,
      hostSkinId: prof.skinId || 'azure',
      mapId: roomConfig.mapId || 'shallow_station',
      difficultyId: roomConfig.difficultyId || 'normal',
      memberCount: peers.size + 1,
      maxMembers: clampMaxMembers(roomMeta.maxMembers),
      inRaid: !!prof.inRaid,
      hasPassword: !!roomMeta.hasPassword,
      passHash: roomMeta.hasPassword ? roomMeta.passHash : '',
      createdAt: roomMeta.createdAt || Date.now(),
      lastSeen: Date.now(),
    };
  }

  function announceHall() {
    if (!roomCode || !isHost || roomMeta.hidden) return;
    const entry = buildMyHallEntry();
    hallRooms.set(roomCode, entry);
    sendHallRaw({
      t: 'hall_room',
      roomId: entry.roomId,
      name: entry.name,
      hostId: entry.hostId,
      hostName: entry.hostName,
      hostSkinId: entry.hostSkinId,
      mapId: entry.mapId,
      difficultyId: entry.difficultyId,
      memberCount: entry.memberCount,
      maxMembers: entry.maxMembers,
      inRaid: entry.inRaid,
      hasPassword: entry.hasPassword,
      passHash: entry.passHash,
      createdAt: entry.createdAt,
    });
    if (hallActive) emitHallChange();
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

  function handleHallJson(json) {
    let msg;
    try { msg = JSON.parse(json); } catch { return; }
    if (!msg || !msg.sid || msg.sid === myId) return;

    if (msg.t === 'hall_query') {
      if (roomCode && isHost && !roomMeta.hidden && !hallQueryReplyTimer) {
        const delay = 50 + Math.floor(Math.random() * 140);
        hallQueryReplyTimer = setTimeout(() => {
          hallQueryReplyTimer = null;
          if (roomCode && isHost && !roomMeta.hidden) announceHall();
        }, delay);
      }
      return;
    }

    if (msg.t === 'hall_close') {
      const rid = String(msg.roomId || '').trim().toUpperCase();
      if (!rid) return;
      const existing = hallRooms.get(rid);
      if (existing && (!existing.hostId || existing.hostId === msg.sid)) {
        hallRooms.delete(rid);
        emitHallChange();
      }
      return;
    }

    if (msg.t === 'hall_room') {
      const rid = String(msg.roomId || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
      if (!rid) return;
      if (rid === roomCode && isHost) return;
      const prev = hallRooms.get(rid);
      const next = {
        roomId: rid,
        name: cleanRoomName(msg.name, msg.hostName || '特工'),
        hostId: String(msg.hostId || msg.sid),
        hostName: Array.from(String(msg.hostName || '特工')).slice(0, 12).join(''),
        hostSkinId: String(msg.hostSkinId || 'azure').slice(0, 24),
        mapId: String(msg.mapId || 'shallow_station').slice(0, 32),
        difficultyId: String(msg.difficultyId || 'normal').slice(0, 16),
        memberCount: Math.max(1, Math.min(8, Math.floor(Number(msg.memberCount) || 1))),
        maxMembers: clampMaxMembers(msg.maxMembers),
        inRaid: !!msg.inRaid,
        hasPassword: !!msg.hasPassword,
        passHash: msg.hasPassword ? String(msg.passHash || '').slice(0, 32) : '',
        createdAt: Number(msg.createdAt) || (prev ? prev.createdAt : Date.now()),
        lastSeen: Date.now(),
      };
      hallRooms.set(rid, next);
      const changed = !prev ||
        prev.name !== next.name ||
        prev.hostName !== next.hostName ||
        prev.hostSkinId !== next.hostSkinId ||
        prev.mapId !== next.mapId ||
        prev.difficultyId !== next.difficultyId ||
        prev.memberCount !== next.memberCount ||
        prev.maxMembers !== next.maxMembers ||
        prev.inRaid !== next.inRaid ||
        prev.hasPassword !== next.hasPassword ||
        prev.passHash !== next.passHash;
      if (changed) emitHallChange();
    }
  }

  function handleIncomingJson(json, channel) {
    let msg;
    try { msg = JSON.parse(json); } catch { return; }
    if (!msg || !isMemberId(msg.sid) || msg.sid === myId) return;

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

    if (msg.t === 'join_denied' || msg.t === 'kicked') {
      const authority=hostId||(!isHost?hallRooms.get(roomCode)?.hostId:'');
      if (msg.target === myId && !isHost &&
          (msg.sid===authority || (!authority&&msg.t==='join_denied'&&msg.isHost===true))) {
        const reason = String(msg.reason || (msg.t === 'kicked' ? '你已被房主请出房间' : '密码错误或房间已满'));
        leaveRoom(false);
        if (listeners.onJoinDenied) listeners.onJoinDenied(reason);
        else if (listeners.onToast) listeners.onToast('🔒 ' + reason, 'warn', 2600);
      } else if (msg.t==='kicked'&&msg.sid===hostId&&isMemberId(msg.target)&&msg.target!==hostId){
        ejected.add(msg.target);peers.delete(msg.target);lastPos.delete(msg.target);
        resetPrep();emitRoomChange();
      }
      return;
    }

    if(ejected.has(msg.sid)){
      if(isHost&&msg.t==='hello'&&msg.imm===true){
        sendHello(true);sendRawJson({t:'join_denied',target:msg.sid,isHost:true,reason:'你已被该房间的房主移出'});
      }
      return;
    }
    if ((msg.t === 'raid_start' || msg.t === 'cfg') && msg.sid !== hostId) return;
    if(msg.t==='raid_start'){
      if(!selfReady||!prepEpoch||msg.prepEpoch!==prepEpoch||kitKey(localProfileGetter())!==readyKit||
         !Array.isArray(msg.roomRoster)||msg.roomRoster.length!==prepRoster.length||msg.roomRoster.some((id,i)=>id!==prepRoster[i]))return;
      selfReady=false;readyKit='';listeners.onGameMsg?.(msg);return;
    }
    // 房间成员心跳与房主协调
    if (msg.t === 'hello') {
      const prev = peers.get(msg.sid);
      if(prev&&Number.isSafeInteger(msg.seq)&&msg.seq<=(prev.helloSeq||0))return;
      if(msg.prepVersion!==1){
        const reason='联机版本不同，请双方刷新页面后再组队。';
        if(isHost&&!msg.isHost){
          if(msg.imm!==false)sendRawJson({t:'join_denied',target:msg.sid,isHost:true,reason});
        }else if(!isHost&&msg.isHost&&(!hostId||hostId===msg.sid)){
          leaveRoom(false);listeners.onJoinDenied?.(reason);
        }
        return;
      }
      // 房主对新加入成员进行密码和满员二次校验
      if (isHost && !prev && !msg.isHost) {
        if (roomMeta.hasPassword && String(msg.passHash || '') !== roomMeta.passHash) {
          sendRawJson({ t: 'join_denied', target: msg.sid, isHost: true, reason: '房间密码错误，请重新输入' });
          return;
        }
        if (peers.size + 1 >= clampMaxMembers(roomMeta.maxMembers)) {
          sendRawJson({ t: 'join_denied', target: msg.sid, isHost: true, reason: '该房间人数已满' });
          return;
        }
      }

      const beforeHost = hostId;
      const beforeConfig = roomConfig;
      const beforeMetaName = roomMeta.name;
      const beforeHasPass = roomMeta.hasPassword;
      const beforeMax = roomMeta.maxMembers;

      peers.set(msg.sid, {
        id: msg.sid,
        name: msg.sname || '特工',
        skinId: msg.skinId || 'azure',
        weaponId: msg.weaponId || 'bubble_smg',
        gearTotal: Number.isInteger(msg.gearTotal) ? msg.gearTotal : null,
        cornCharm: msg.cornCharm === true,
        safePurpleV1: msg.safePurpleV1 === true,
        readiness: Number.isInteger(msg.readiness) ? msg.readiness : null,
        prepEpoch: typeof msg.prepEpoch==='string'?msg.prepEpoch:'',
        roomReady: msg.roomReady===true,
        helloAt:Date.now(),helloSeq:Number.isSafeInteger(msg.seq)?msg.seq:0,
        isHost: !!msg.isHost,
        inRaid: !!msg.inRaid,
        lastSeen: Date.now(),delayed:false,
      });
      // 若两个都自称房主（极少数并发），按 sid 字典序裁决
      if (msg.isHost && (!hostId || msg.sid <= hostId)) {
        hostId = msg.sid;
        if (isHost && msg.sid < myId) {
          isHost = false;
        }
      }
      if(beforeHost!==hostId||(!prev&&isHost))resetPrep();
      const beforeEpoch=prepEpoch;
      if (msg.sid===hostId&&!isHost&&typeof msg.prepEpoch==='string'&&msg.prepEpoch.startsWith(hostId+'_')&&
          Array.isArray(msg.roomRoster)&&msg.roomRoster.length<=8&&msg.roomRoster.includes(hostId)&&msg.roomRoster.every(isMemberId)){
        if(prepEpoch!==msg.prepEpoch){selfReady=false;readyKit='';}
        prepEpoch=msg.prepEpoch;prepRoster=[...msg.roomRoster];
      }
      if (!prev) {
        sendHello(true);
        if (isHost && !roomMeta.hidden) announceHall();
        if (listeners.onToast) listeners.onToast(`🐳 队友【${msg.sname}】加入了房间！`, 'good', 2200);
      }
      if (msg.sid === hostId && msg.isHost && !isHost) {
        if (msg.cfg) roomConfig = { ...roomConfig, ...msg.cfg };
        if (msg.meta && typeof msg.meta === 'object') {
          roomMeta = {
            ...roomMeta,
            name: cleanRoomName(msg.meta.name, msg.sname),
            hasPassword: !!msg.meta.hasPassword,
            passHash: msg.meta.hasPassword ? String(msg.meta.passHash || '') : '',
            maxMembers: clampMaxMembers(msg.meta.maxMembers),
            hidden: !!msg.meta.hidden,
            createdAt: Number(msg.meta.createdAt) || roomMeta.createdAt || Date.now(),
          };
        }
      }
      const next = peers.get(msg.sid);
      if (beforeHost !== hostId || beforeConfig.mapId !== roomConfig.mapId ||
          beforeConfig.difficultyId !== roomConfig.difficultyId ||
          beforeMetaName !== roomMeta.name || beforeHasPass !== roomMeta.hasPassword ||
          beforeMax !== roomMeta.maxMembers || beforeEpoch!==prepEpoch || !prev ||
          ['name', 'skinId', 'weaponId', 'isHost', 'inRaid', 'readiness', 'gearTotal', 'cornCharm','roomReady','prepEpoch','delayed'].some(k => prev[k] !== next[k])) {
        emitRoomChange();
      }
      return;
    }

    if (msg.t === 'bye') {
      const departedHost=msg.sid===hostId?hostId:null;
      const left = peers.get(msg.sid);
      peers.delete(msg.sid);
      lastPos.delete(msg.sid);recentChat.delete(msg.sid);
      if (msg.sid === hostId) {
        // 原房主退出，选举剩余最小 ID 为新房主并继承房间元数据
        const ids = [myId, ...peers.keys()].sort();
        hostId = ids[0];
        isHost = (hostId === myId);
        if (isHost) {
          if (!roomMeta.hidden) {
            if (ws && connected) {
              try { ws.send(pktSubscribe(HALL_TOPIC)); } catch {}
            }
            announceHall();
          }
          if (listeners.onToast) {
            listeners.onToast('👑 原房主已离开，你已成为新房主！', 'info', 2200);
          }
        }
      } else {
        if (isHost && !roomMeta.hidden) announceHall();
        if (left && listeners.onToast) {
          listeners.onToast(`👋 队友【${left.name}】离开了房间`, 'info', 1800);
        }
      }
      if(isHost||prepRoster.includes(msg.sid)||msg.sid===departedHost) {resetPrep();sendHello(true);}
      emitRoomChange();
      return;
    }

    if (msg.t === 'cfg' && !isHost) {
      if (msg.cfg) roomConfig = { ...roomConfig, ...msg.cfg };
      if (msg.meta && typeof msg.meta === 'object') {
        roomMeta = {
          ...roomMeta,
          name: cleanRoomName(msg.meta.name, msg.sname),
          hasPassword: !!msg.meta.hasPassword,
          passHash: msg.meta.hasPassword ? String(msg.meta.passHash || '') : '',
          maxMembers: clampMaxMembers(msg.meta.maxMembers),
          hidden: !!msg.meta.hidden,
        };
      }
      emitRoomChange();
      return;
    }

    if (msg.t === 'chat') {
      const who=peers.get(msg.sid), text=chatText(msg.text),now=Date.now();
      if(who&&text&&!who.inRaid&&prepEpoch&&msg.prepEpoch===prepEpoch&&prepRoster.includes(myId)&&
          prepRoster.includes(msg.sid)&&now-(recentChat.get(msg.sid)??-Infinity)>=750){
        recentChat.set(msg.sid,now);listeners.onChat?.({sid:msg.sid,sname:who.name,text});
      }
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
          if(roomCode){roomBroker=brokerIdx;roomReconnectAt=0;}
          if (hallActive || (roomCode && isHost && !roomMeta.hidden)) {
            try { ws.send(pktSubscribe(HALL_TOPIC)); } catch {}
          }
          if (roomCode) {
            try { ws.send(pktSubscribe(roomTopic(roomCode))); } catch {}
            if (extra) switchChannel(extra, arenaSeed);
            sendHello(true);
            if (isHost && !roomMeta.hidden) announceHall();
          }
          if (hallActive) {
            try{ws.send(pktSubscribe(WORLD_TOPIC));}catch{}
            sendHallQuery();
          }
          emitRoomChange();
          if (hallActive) emitHallChange();
          if (roomCode && listeners.onToast) {
            const label = roomMeta.name ? `「${roomMeta.name}」` : '联机房间';
            listeners.onToast(`🌐 联机频道已连通（${label}）！`, 'good', 2000);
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
            if(topic===WORLD_TOPIC)receiveWorld(text);
            else if (topic === HALL_TOPIC) handleHallJson(text);
            else if (roomCode && topic === roomTopic(roomCode)) handleIncomingJson(text, roomCode);
            else if (extra && topic === roomTopic(extra)) handleIncomingJson(text, extra);
          }
        }
      }
    }
  }

  function startSocket() {
    if (!shouldStayConnected()) return;
    if(connected&&roomCode){roomReconnectAt=Date.now();resetPrep();}
    if (ws) { try { ws.close(); } catch {} ws = null; }
    connected = false;
    connecting = true;
    rxBuf = new Uint8Array(0);
    emitRoomChange();

    if(roomCode&&roomBroker!==null)brokerIdx=roomBroker;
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
      if (socket === ws && !connected && shouldStayConnected()) {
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
      if(connected&&roomCode){roomReconnectAt=Date.now()||1;resetPrep();sendHello(true);}
      connected = false;
      connecting = false;
      emitRoomChange();
      if (hallActive) emitHallChange();
      if (shouldStayConnected()) {
        scheduleNextBroker();
      }
    };
  }

  function scheduleNextBroker() {
    if (!shouldStayConnected()) return;
    connecting = false;
    clearTimeout(retryTimer);
    if(!roomCode||roomBroker===null)brokerIdx=(brokerIdx+1)%BROKERS.length;
    retryTimer = setTimeout(() => {
      if (shouldStayConnected() && !connected && !connecting) {
        startSocket();
      }
    }, Math.min(10000, 800 * 2 ** Math.min(4, retryCount++)));
  }

  let localProfileGetter = () => ({ skinId: 'azure', weaponId: 'bubble_smg', inRaid: false });

  function sendHello(immediate = false) {
    if (!roomCode) return;
    const prof = localProfileGetter();
    if(selfReady&&(prof.inRaid||kitKey(prof)!==readyKit)){selfReady=false;readyKit='';}
    sendRawJson({
      t: 'hello',
      prepVersion:1,
      safePurpleV1:true,
      prepEpoch,
      roomReady:selfReady,
      roomRoster:isHost?prepRoster:undefined,
      skinId: prof.skinId,
      weaponId: prof.weaponId,
      readiness: prof.readiness,
      gearTotal: prof.gearTotal,
      cornCharm: prof.cornCharm === true,
      inRaid: !!prof.inRaid,
      isHost,
      passHash: isHost ? roomMeta.passHash : myJoinPassHash,
      cfg: isHost ? roomConfig : undefined,
      meta: isHost ? {
        name: roomMeta.name,
        hasPassword: roomMeta.hasPassword,
        passHash: roomMeta.passHash,
        maxMembers: roomMeta.maxMembers,
        hidden: roomMeta.hidden,
        createdAt: roomMeta.createdAt,
      } : undefined,
      imm: immediate,
    });
  }

  function startHall() {
    hallActive = true;
    manualClose = false;
    ensureBroadcastChannel();
    ensureTimers();
    if (ws && ws.readyState === 1 && connected) {
      try { ws.send(pktSubscribe(HALL_TOPIC));ws.send(pktSubscribe(WORLD_TOPIC)); } catch {}
      sendHallQuery();
      if (roomCode && isHost && !roomMeta.hidden) announceHall();
      emitHallChange();
    } else if (!connecting && !ws) {
      retryCount = brokerIdx = 0;
      startSocket();
    }
    sendHallQuery();
  }

  function stopHall() {
    hallActive = false;
    if(ws&&connected){try{ws.send(pktUnsubscribe(WORLD_TOPIC));}catch{}}
    if (!roomCode) {
      manualClose = true;
      clearTimeout(retryTimer);
      clearInterval(pingTimer); pingTimer = null;
      clearInterval(pruneTimer); pruneTimer = null;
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
    } else if (ws && ws.readyState === 1 && connected && !isHost) {
      try { ws.send(pktUnsubscribe(HALL_TOPIC)); } catch {}
    }
  }

  function refreshHall() {
    if (!hallActive) startHall();
    else {
      if (ws && ws.readyState === 1 && connected) {
        sendHallQuery();
      } else if (!connecting) {
        startSocket();
      }
      if (roomCode && isHost && !roomMeta.hidden) announceHall();
      emitHallChange();
    }
  }

  function getHallRooms() {
    const now = Date.now();
    const out = [];
    for (const [rid, r] of hallRooms.entries()) {
      if (rid === roomCode && isHost && !roomMeta.hidden) {
        out.push(buildMyHallEntry());
      } else if (now - r.lastSeen <= HALL_ROOM_TTL) {
        out.push({ ...r });
      }
    }
    return out.sort((a, b) => {
      const aFull = a.memberCount >= a.maxMembers ? 1 : 0;
      const bFull = b.memberCount >= b.maxMembers ? 1 : 0;
      if (a.inRaid !== b.inRaid) return a.inRaid ? 1 : -1;
      if (aFull !== bFull) return aFull - bFull;
      if (a.hasPassword !== b.hasPassword) return a.hasPassword ? 1 : -1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function verifyRoomPassword(roomId, password) {
    const clean = String(roomId || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    const room = hallRooms.get(clean);
    if (!room || !room.hasPassword) return true;
    return hashPassword(clean, password) === room.passHash;
  }

  function joinRoom(code, asHost = false, initialCfg = null, options = null) {
    const clean = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    if (!clean) return false;

    const wasInRoom = !!roomCode;
    const reuseSocket = !wasInRoom && hallActive && ws && ws.readyState === 1 && connected;

    if (wasInRoom) {
      leaveRoom(true, false);
    }

    retryCount=0;if(!reuseSocket)brokerIdx=0;
    roomBroker=reuseSocket?brokerIdx:null;roomReconnectAt=0;
    manualClose = false;
    roomCode = clean;
    isHost = !!asHost;
    hostId = asHost ? myId : '';
    if (initialCfg) {
      roomConfig = {
        ...roomConfig,
        ...(initialCfg.mapId ? { mapId: initialCfg.mapId } : {}),
        ...(initialCfg.difficultyId ? { difficultyId: initialCfg.difficultyId } : {}),
      };
    }

    const opts = options || {};
    const hallEntry = hallRooms.get(clean);
    if(!asHost&&isMemberId(hallEntry?.hostId))hostId=hallEntry.hostId;
    if (asHost) {
      const rawPass = String(opts.password || '').trim();
      const passHash = rawPass ? hashPassword(clean, rawPass) : '';
      roomMeta = {
        name: cleanRoomName(opts.name, myName),
        hasPassword: !!passHash,
        passHash,
        maxMembers: clampMaxMembers(opts.maxMembers),
        hidden: !!opts.hidden,
        createdAt: Date.now(),
      };
      myJoinPassHash = passHash;
    } else {
      const rawPass = String(opts.password || '').trim();
      myJoinPassHash = opts.passHash || (rawPass ? hashPassword(clean, rawPass) : '');
      roomMeta = {
        name: cleanRoomName(opts.name || hallEntry?.name, hallEntry?.hostName || '好友'),
        hasPassword: !!(opts.hasPassword ?? hallEntry?.hasPassword ?? myJoinPassHash),
        passHash: hallEntry?.passHash || myJoinPassHash || '',
        maxMembers: clampMaxMembers(opts.maxMembers || hallEntry?.maxMembers || 4),
        hidden: !!opts.hidden,
        createdAt: hallEntry?.createdAt || Date.now(),
      };
    }

    peers.clear();resetRoomFeatures();
    ensureBroadcastChannel();
    ensureTimers();

    if (reuseSocket) {
      try {
        if (isHost && !roomMeta.hidden) ws.send(pktSubscribe(HALL_TOPIC));
        ws.send(pktSubscribe(roomTopic(roomCode)));
      } catch {}
    } else {
      startSocket();
    }

    sendHello(true);
    if (isHost && !roomMeta.hidden) announceHall();

    clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => {
      if (roomCode) {
        sendHello(false);
        if (isHost && !roomMeta.hidden) announceHall();
      }
    }, 3200);

    emitRoomChange();
    return true;
  }

  function createRoom(initialCfg = null) {
    const cfg = initialCfg && typeof initialCfg === 'object' ? initialCfg : {};
    const code = ('R' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3))
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 12);
    joinRoom(
      code,
      true,
      { mapId: cfg.mapId, difficultyId: cfg.difficultyId },
      { name: cfg.name, password: cfg.password, maxMembers: cfg.maxMembers, hidden: !!cfg.hidden }
    );
    return code;
  }

  function updateRoomMeta(patch = {}) {
    if (!roomCode || !isHost) return false;
    if (patch.name !== undefined) {
      roomMeta.name = cleanRoomName(patch.name, myName);
    }
    if (patch.maxMembers !== undefined) {
      roomMeta.maxMembers = Math.max(peers.size + 1, clampMaxMembers(patch.maxMembers));
    }
    if (patch.clearPassword) {
      roomMeta.hasPassword = false;
      roomMeta.passHash = '';
      myJoinPassHash = '';
    } else if (patch.password !== undefined) {
      const rawPass = String(patch.password || '').trim();
      if (rawPass) {
        roomMeta.hasPassword = true;
        roomMeta.passHash = hashPassword(roomCode, rawPass);
        myJoinPassHash = roomMeta.passHash;
      } else {
        roomMeta.hasPassword = false;
        roomMeta.passHash = '';
        myJoinPassHash = '';
      }
    }
    sendRawJson({
      t: 'cfg',
      cfg: roomConfig,
      meta: {
        name: roomMeta.name,
        hasPassword: roomMeta.hasPassword,
        passHash: roomMeta.passHash,
        maxMembers: roomMeta.maxMembers,
        hidden: roomMeta.hidden,
        createdAt: roomMeta.createdAt,
      },
    });
    if (!roomMeta.hidden) announceHall();
    emitRoomChange();
    return true;
  }

  function kickPeer(peerId) {
    if (!roomCode || !isHost || !isMemberId(peerId) || !peers.has(peerId) || localProfileGetter().inRaid) return false;
    ejected.add(peerId);
    sendRawJson({ t: 'kicked', target: peerId, isHost: true, reason: '房主已将你请出房间' });
    peers.delete(peerId);
    lastPos.delete(peerId);recentChat.delete(peerId);resetPrep();sendHello(true);
    if (!roomMeta.hidden) announceHall();
    emitRoomChange();
    return true;
  }

  function leaveRoom(silent = false, keepHall = true) {
    clearTimeout(retryTimer);
    clearTimeout(hallQueryReplyTimer);
    hallQueryReplyTimer = null;
    received.clear();
    lastPos.clear();
    const prevRoom = roomCode;
    const prevExtra = extra;
    const wasHost = isHost;
    const wasHidden = roomMeta.hidden;
    const hadPeers = peers.size > 0;

    if (prevRoom) {
      sendRawJson({ t: 'bye' });
      if (wasHost && !wasHidden) {
        sendHallRaw({ t: 'hall_close', roomId: prevRoom });
        hallRooms.delete(prevRoom);
      }
    }
    extra = arenaSeed = '';
    roomCode = '';
    roomBroker=null;roomReconnectAt=0;
    isHost = false;
    hostId = '';
    myJoinPassHash = '';
    roomMeta = defaultRoomMeta();
    peers.clear();resetRoomFeatures();
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;

    if (keepHall && hallActive) {
      manualClose = false;
      if (ws && ws.readyState === 1 && connected) {
        if (prevRoom) { try { ws.send(pktUnsubscribe(roomTopic(prevRoom))); } catch {} }
        if (prevExtra) { try { ws.send(pktUnsubscribe(roomTopic(prevExtra))); } catch {} }
        sendHallQuery();
      }
      if (!silent) {
        emitRoomChange();
        emitHallChange();
      }
      return;
    }

    manualClose = true;
    clearInterval(pingTimer); pingTimer = null;
    clearInterval(pruneTimer); pruneTimer = null;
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
    if (!silent) {
      emitRoomChange();
      if (hallActive) emitHallChange();
    }
  }

  function resumeConnection() {
    if (!shouldStayConnected() || connecting) return;
    if (!connected || Date.now() - lastRx > 40000) startSocket();
    else {
      if (roomCode) {
        sendHello(true);
        if (isHost && !roomMeta.hidden) announceHall();
      }
      if (hallActive) sendHallQuery();
    }
  }
  window.addEventListener('online', resumeConnection);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resumeConnection();
  });
  window.addEventListener('pagehide', () => {
    if (roomCode) {
      sendRawJson({ t: 'bye' });
      if (isHost && !roomMeta.hidden && peers.size === 0) {
        sendHallRaw({ t: 'hall_close', roomId: roomCode });
      }
    }
  });

  function setConfig(cfg) {
    if (roomCode && !isHost) return;
    const altered=Object.keys(cfg).some(k=>roomConfig[k]!==cfg[k]);
    roomConfig = { ...roomConfig, ...cfg };
    if (roomCode && isHost) {
      if(altered){resetPrep();sendHello(true);}
      sendRawJson({ t: 'cfg', cfg: roomConfig });
      if (!roomMeta.hidden) announceHall();
    }
    emitRoomChange();
  }

  function setName(name) {
    const clean = Array.from(String(name || '').trim()).slice(0, 12).join('');
    if (!clean) return;
    myName = clean;
    try { localStorage.setItem('whale_player_name', myName); } catch {}
    if (roomCode) {
      sendHello(true);
      if (isHost && !roomMeta.hidden) announceHall();
    }
    emitRoomChange();
  }

  function getStatus() {
    return {
      inRoom: !!roomCode,
      roomCode,
      roomName: roomMeta.name,
      hasPassword: !!roomMeta.hasPassword,
      maxMembers: clampMaxMembers(roomMeta.maxMembers),
      hidden: !!roomMeta.hidden,
      isHost,
      hostId,
      connected,
      connecting,
      reconnecting:!!roomCode&&!!roomReconnectAt,
      hallActive,
      hallCount: getHallRooms().length,
      brokerName: BROKERS[brokerIdx % BROKERS.length].name,
      myId,
      myName,
      roomConfig,
      admitted:!!prepEpoch&&prepRoster.includes(myId),
      selfReady:selfReady&&kitKey(localProfileGetter())===readyKit,
      canStart:canStart(),
      peers: [...peers.values()].map(p=>({...p,reconnecting:Date.now()-p.lastSeen>ROOM_SLOW_MS,roomReady:!!prepEpoch&&p.prepEpoch===prepEpoch&&p.roomReady&&!p.inRaid&&Date.now()-p.helloAt<=8000})),
    };
  }

  return {
    myId,
    get myName() { return myName; },
    roomAuthority: () => hostId,
    setName,
    hashPassword,
    verifyRoomPassword,
    startHall,
    stopHall,
    refreshHall,
    getHallRooms,
    createRoom,
    joinRoom,
    updateRoomMeta,
    kickPeer,
    leaveRoom,
    setConfig,
    sendHello,
    announceHall,
    switchChannel,
    sendParty(data) { sendRawJson({ ...data, t: 'duo_party' }); },
    sendPool(data, channel = extra) { if (channel) sendRawJson(data, channel); },
    sendGame(msg) {
      if(msg.t==='raid_start')return false;
      if (arenaSeed) return sendRawJson({ ...msg, raidSeed: arenaSeed }, extra);
      if (roomCode) sendRawJson({ ...msg, raidSeed: msg.raidSeed || localProfileGetter().raidSeed });
    },
    setReady,clearReady,canStart,sendRoomStart,sendChat,sendWorldChat,
    getStatus,
    setProfileGetter(fn) { localProfileGetter = fn; },
    setListeners(cbs) { Object.assign(listeners, cbs || {}); },
  };
})();
