// Map mechanics use the same session/authority as the existing room. No server or save changes.
const MapSync=(()=>{
 const ver=1, stale=1.85, wait=5.5, probe=0.61;
 function create(f,id,authority,memberIds,link){
  if(!f||!id||!authority)return null;
  return {f,id,authority,host:id===authority,expected:new Set(memberIds.filter(s=>s!==id)),seen:new Set(),
   link,born:link.now(),epoch:null,next:0,serial:0,lastSerial:0,received:-1e5,lastAge:0,targetAge:0,
   safeAt:0,hello:0,pings:new Map(),charges:new Map(),localCharge:'',mounted:false,valid:true};
 }
 const ageOf=(t,now)=>t.host?(t.epoch===null?0:Math.max(0,now-t.epoch)):Math.max(t.lastAge,t.targetAge+Math.max(0,now-t.received));
 function view(t){
  const n=t.link.now(),ok=t.valid&&t.link.authority()===t.authority;
  const active=ok&&(t.host?t.epoch!==null:n-t.received<stale);
  return {active,t:active?ageOf(t,n):0,hit:active&&n>=t.safeAt,
   waiting:active?'':ok&&n-t.born<wait?'地图机关 · 等待同步':'地图机关未同步 · 原路线可用'};
 }
 function send(t,op,d={}){t.link.send({t:'map_sync',v:ver,op,...d});}
 function status(t,to,echo){
  if(t.epoch===null||!t.valid)return;
  const age=ageOf(t,t.link.now());
  for(const [id,c] of t.charges)if(c.done<=age)t.charges.delete(id);
  send(t,'snapshot',{to,echo,n:++t.serial,age,
   valves:t.f.type==='pump'?t.f.items.map(o=>[o.until,o.ready]):[],
   charges:t.f.type==='gate'?[...t.charges.values()].map(v=>[v.i,v.index,v.done]):[]});
 }
 function refreshCharges(t){
  if(t.host&&t.f.type==='gate')t.f.remoteChannels=[...t.charges].filter(([id])=>id!==t.id).map(([,v])=>v);
 }
 function tick(t){
  if(!t)return;
  const n=t.link.now();
  if(t.link.authority()!==t.authority){t.valid=false;t.f.channel=null;t.f.remoteChannels=[];return;}
  if(!t.valid)return;
  if(t.host){
   if(t.epoch===null&&[...t.expected].every(x=>t.seen.has(x))){t.epoch=n;t.next=0;}
   if(t.epoch!==null&&n>=t.next){t.next=n+.42;status(t);}
   refreshCharges(t);
  }else if(n>=t.next){
   const echo=++t.hello;
   t.next=n+probe;t.pings.set(echo,n);
   if(t.pings.size>24)t.pings.delete(t.pings.keys().next().value);
   send(t,'hello',{to:t.authority,echo});
  }
  const v=view(t);
  if(v.active)t.lastAge=v.t;
  else if(t.mounted){t.f.channel=null;t.f.remoteChannels=[];t.localCharge='';}
  t.mounted=v.active;
 }
 function validIndex(v,n){return Number.isInteger(v)&&v>=0&&v<n;}
 function locate(t,sid,p){
  const a=sid===t.id?t.link.player():t.link.remote(sid);
  return !!a&&a.hp>0&&[a.x,a.y].every(Number.isFinite)&&Math.hypot(a.x-p.x,a.y-p.y)<83;
 }
 function act(t,sid,m){
  const f=t.f,v=view(t);
  if(!v.active)return;
  if(m.what==='pump'&&f.type==='pump'&&validIndex(m.i,f.items.length)){
   const x=f.items[m.i];if(!locate(t,sid,x.port)||v.t<x.ready)return;
   x.until=v.t+14;x.ready=v.t+23;status(t);return;
  }
  if(f.type!=='gate')return;
  if(m.what==='gate_clear'){if(t.charges.delete(sid)){refreshCharges(t);status(t);}return;}
  if(m.what==='gate'&&validIndex(m.i,f.items.length)&&validIndex(m.k,2)&&locate(t,sid,f.items[m.i].ports[m.k])){
   t.charges.set(sid,{i:m.i,index:m.k,done:v.t+1.8});refreshCharges(t);status(t);
  }
 }
 function receive(t,m){
  if(!t||!m||m.t!=='map_sync')return false;
  if(m.v!==ver||!t.valid||t.link.authority()!==t.authority||m.sid===t.id||(m.to&&m.to!==t.id))return true;
  if(t.host){
   if(!t.expected.has(m.sid))return true;
   if(m.op==='hello'&&Number.isInteger(m.echo)&&m.echo>0){
    t.seen.add(m.sid);
    if(t.epoch===null&&[...t.expected].every(x=>t.seen.has(x)))t.epoch=t.link.now();
    status(t,m.sid,m.echo);
   }else if(m.op==='act'&&t.seen.has(m.sid))act(t,m.sid,m);
   return true;
  }
  if(m.sid!==t.authority||m.op!=='snapshot'||!Number.isSafeInteger(m.n)||m.n<=t.lastSerial||!Number.isFinite(m.age)||m.age<0||m.age>3600)return true;
  const n=t.link.now(),old=view(t);
  if(m.echo&&t.pings.has(m.echo)){t.rtt=Math.min(.35,Math.max(0,n-t.pings.get(m.echo)));t.pings.delete(m.echo);}
  const expected=m.age+(t.rtt||0)/2;
  if(m.age+0.37<t.targetAge&&old.active)return true;
  t.lastSerial=m.n;
  if(!old.active||Math.abs(expected-old.t)>.58)t.safeAt=n+.63;
  // Change playback speed slightly to retire jitter, instead of jumping backwards across a train.
  t.targetAge=old.active&&Math.abs(expected-old.t)<.58?old.t+(expected-old.t)*.55:expected;
  t.received=n;
  if(!old.active)t.lastAge=expected;
  if(t.f.type==='pump'&&Array.isArray(m.valves)&&m.valves.length===t.f.items.length){
   for(const [i,row] of m.valves.entries()){
    if(!Array.isArray(row)||row.length!==2||!row.every(u=>Number.isFinite(u)&&u>=0&&u<=m.age+24))continue;
    const p=t.f.items[i];p.until=row[0];p.ready=row[1];
   }
  }
  if(t.f.type==='gate'&&Array.isArray(m.charges)){
   t.f.remoteChannels=m.charges.slice(0,8).filter(row=>Array.isArray(row)&&row.length===3&&validIndex(row[0],t.f.items.length)&&validIndex(row[1],2)&&Number.isFinite(row[2])&&row[2]>=m.age&&row[2]<m.age+2)
    .map(([i,index,done])=>({i,index,done}));
  }
  return true;
 }
 function requestPump(t,i){
  if(!view(t).active)return false;
  if(t.host){act(t,t.id,{what:'pump',i});return true;}
  if(!validIndex(i,t.f.items.length))return false;
  const now=t.link.now();if(t.requested&&now-t.requested<.38)return false;
  t.requested=now;send(t,'act',{to:t.authority,what:'pump',i});return true;
 }
 function gateVisual(t){
  if(!t||t.f.type!=='gate'||!view(t).active)return;
  const c=t.f.channel,key=c?c.i+':'+c.k+':'+c.done:'';
  if(t.localCharge===key)return;t.localCharge=key;
  const m=c?{what:'gate',i:c.i,k:c.k}:{what:'gate_clear'};
  if(t.host)act(t,t.id,m);else send(t,'act',{to:t.authority,...m});
 }
 return {create,tick,view,receive,requestPump,gateVisual};
})();
