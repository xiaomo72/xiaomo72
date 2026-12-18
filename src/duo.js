// 好友房保留原有房号。仅队长进入海域匹配池，一张报名票代表整组。
const DuoQueue = (() => {
  let q = null, timer, soloRoom = false;
  const tickets = new Map();
  const el = id => document.getElementById(id);
  const validId = id => typeof id === 'string' && /^wh_[a-z0-9]{5,22}$/.test(id);
  function validTicket(t) {
    return t && validId(t.sid) && Number.isSafeInteger(t.at) &&
      Array.isArray(t.ids) && t.ids.length >= 1 && t.ids.length <= 2 &&
      t.ids[0] === t.sid && t.ids.every(validId) && new Set(t.ids).size === t.ids.length;
  }
  function lineup() {
    const accepted = [], ids = new Set();
    const sorted = [...tickets.values()].sort((a,b) => a.at-b.at || a.sid.localeCompare(b.sid));
    for (const t of sorted) {
      if (ids.size + t.ids.length > 8 || t.ids.some(id => ids.has(id))) continue;
      accepted.push(t);
      t.ids.forEach(id => ids.add(id));
    }
    return accepted;
  }
  function makeRoster(group) {
    // 优先保留预组队，再合并单排玩家。
    const humans = [...group].sort((a,b) => b.ids.length-a.ids.length).flatMap(t => t.ids);
    return Array.from({length:8}, (_,i) => humans[i] || 'bot_' + i + '_' + Math.floor(Math.random()*3));
  }
  function start(mapId, difficultyId, toast, cornWorn=false) {
    if (q || RaidEngine.isRunning() || RaidEngine.isSettling()) return;
    const cornMap=typeof CornValley!=='undefined'&&mapId===CornValley.id;
    if(cornMap&&(!cornWorn||Net.getStatus().peers.some(p=>p.cornCharm!==true)))return toast('所有真人队员都需要佩戴玉米棒饰品','warn');
    soloRoom = !Net.getStatus().inRoom;
    if(!soloRoom&&typeof Net.canStart==='function'&&!Net.canStart())return toast('全员准备后才能匹配','warn');
    if (soloRoom) Net.createRoom({mapId,difficultyId,hidden:true});
    const st = Net.getStatus();
    if (!st.isHost || st.peers.length > 1 || st.peers.some(p => p.inRaid)) {
      toast('请由房主发起，队伍限 1～2 名在大厅的玩家','warn');
      return;
    }
    const ticket = {sid:Net.myId, at:Date.now(), ids:[Net.myId,...st.peers.map(p=>p.id)],cornWorn:cornMap&&cornWorn,safePurpleV1:st.peers.every(p=>p.safePurpleV1===true)};
    begin(ticket,mapId,difficultyId);
  }
  function begin(ticket,mapId,difficultyId) {
    const channel = '@queue4_' + mapId + '_' + difficultyId;
    q = {ticket,mapId,difficultyId,channel,host:ticket.sid===Net.myId,prepRequired:!soloRoom&&typeof Net.canStart==='function',started:performance.now(),count:ticket.ids.length};
    el('matchModal').classList.remove('hidden');
    if (q.host) Net.switchChannel(channel);
    timer = setInterval(tick,500);
    tick();
  }
  function readyForQueue(st){return !q?.prepRequired||(q.host?Net.canStart():st.selfReady);}
  function tick() {
    if (!q) return;
    const {ticket,host,started} = q;
    const elapsed = (performance.now()-started)/1000;
    const st = Net.getStatus();
    if (!readyForQueue(st) || !st.inRoom || st.isHost !== host || elapsed > 32 ||
        (host && ticket.ids.slice(1).some(id=>!st.peers.some(p=>p.id===id)))) return cancel();
    if(host&&typeof CornValley!=="undefined"&&q.mapId===CornValley.id&&ticket.ids.slice(1).some(id=>!st.peers.some(p=>p.id===id&&p.cornCharm===true)))return cancel();
    if (host) {
      for (const [id,t] of tickets) if (performance.now()-t.seen>2600) tickets.delete(id);
      tickets.set(ticket.sid,{...ticket,seen:performance.now()});
      Net.sendPool({t:'queue',at:ticket.at,ids:ticket.ids,cornWorn:ticket.cornWorn,safePurpleV1:ticket.safePurpleV1});
      const group = lineup();
      q.count = group.reduce((n,t)=>n+t.ids.length,0);
      if (ticket.ids.length===2) Net.sendParty({op:'wait',ticket,mapId:q.mapId,difficultyId:q.difficultyId,count:q.count});
      if (group[0]?.sid===Net.myId && (elapsed>=15 || (q.count===8 && elapsed>=2))) {
        const msg = {t:'match',leader:Net.myId,roster:makeRoster(group),
          safePurpleV1:group.every(t=>t.safePurpleV1===true),
          stamps:group.map(t=>t.at),raidSeed:'duo_'+Net.myId+'_'+Math.trunc(typeof CornValley==='undefined'?Date.now():CornValley.now())};
        const pool=q.channel;
        Net.sendPool(msg);
        for (const delay of [250,650]) setTimeout(()=>Net.sendPool(msg,pool),delay);
        accept(msg);
        return;
      }
    }
    el('queueTime').textContent = q.count + ' / 8 人 · ' + Math.max(0, Math.ceil(15-elapsed)) + ' 秒';
    el('queueNote').textContent = (st.connected ? '正在匹配同海域、同难度的小队' : '公网连接中，当前可匹配同机玩家') + '。缺位由人机补齐。';
  }
  function receive(m) {
    if (!q?.host) return;
    if (m.t==='queue' && validTicket(m) && (typeof CornValley==='undefined'||q.mapId!==CornValley.id||m.cornWorn===true)) tickets.set(m.sid,{...m,seen:performance.now()});
    if (m.t==='withdraw' && tickets.get(m.sid)?.at===m.at) tickets.delete(m.sid);
    if (m.t==='match' && m.leader===m.sid && Array.isArray(m.stamps) && Array.isArray(m.roster)) {
      if (m.stamps.includes(q.ticket.at) && m.roster.includes(Net.myId)) accept(m);
      else for (const id of m.roster) tickets.delete(id);
    }
  }
  let lastTicket = 0;
  function party(m) {
    if (m.op==='wait' && !RaidEngine.isRunning() && !RaidEngine.isSettling() &&
        validTicket(m.ticket) && (typeof CornValley==='undefined'||m.mapId!==CornValley.id||m.ticket.cornWorn===true) && m.ticket.sid===m.sid && m.ticket.ids[1]===Net.myId &&
        MAPS.some(x=>x.id===m.mapId) && DIFFICULTIES.some(d=>d.id===m.difficultyId)) {
      if (!q && m.ticket.at>lastTicket) begin(m.ticket,m.mapId,m.difficultyId);
      if (q && q.ticket.at===m.ticket.at) q.count=m.count;
    }
    if (!q || q.ticket.at!==m.at || !q.ticket.ids.includes(m.sid)) return;
    if (m.op==='cancel') cancel(false);
    if (m.op==='play' && !q.host && m.sid===q.ticket.sid) accept(m);
  }
  function clearQueue() {
    clearInterval(timer);
    tickets.clear();
    lastTicket=q.ticket.at;
    q=null;
    el('matchModal').classList.add('hidden');
  }
  function accept({roster,raidSeed,safePurpleV1=false}) {
    if (!q || !Array.isArray(roster) || roster.length!==8 || new Set(roster).size!==8 ||
        !roster.every((id,i)=>validId(id) || (typeof id==='string' && new RegExp('^bot_'+i+'_[012]$').test(id))) ||
        !/^duo_wh_[a-z0-9]+_[0-9]+$/.test(raidSeed)) return;
    if(!readyForQueue(Net.getStatus()))return cancel();
    const {ticket,host,mapId,difficultyId}=q;
    const index=roster.indexOf(ticket.sid);
    if (index<0 || (ticket.ids.length===2 && (index%2 || roster[index+1]!==ticket.ids[1]))) return;
    if (host && ticket.ids.length===2) {
      const play={op:'play',at:ticket.at,roster,raidSeed,safePurpleV1};
      Net.sendParty(play);
      setTimeout(()=>Net.sendParty(play),300);
    }
    clearQueue();
    Net.switchChannel('@'+raidSeed,raidSeed);
    App.launchRaid({mapId,difficultyId,roster,raidSeed,safePurpleV1:safePurpleV1===true&&ticket.safePurpleV1===true});
  }
  function finish() {
    Net.switchChannel();
    if (soloRoom) { soloRoom=false; Net.leaveRoom(); }
  }
  function cancel(notify=true) {
    if (!q) return;
    if (notify) Net.sendParty({op:'cancel',at:q.ticket.at});
    if (q.host) Net.sendPool({t:'withdraw',at:q.ticket.at});
    clearQueue();
    finish();
  }
  return {start,receive,party,cancel,finish,busy:()=>!!q};
})();
