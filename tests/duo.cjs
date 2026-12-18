// node tests/duo.cjs — 独立客户端，不使用 BroadcastChannel，通过内存 MQTT 转发测试组队与分流。
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const js=['net','duo'].map(name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n');
const sockets=[], jobs=new Map(), incoming=[];
let ms=0, seq=0;
function timer(fn,delay,repeat=false) {
  jobs.set(++seq,{fn,delay,due:ms+delay,repeat});
  return seq;
}
function run(duration) {
  for(let i=0;i<duration;i+=50){
    ms+=50;
    for(const [id,j] of [...jobs]) if(j.due<=ms && jobs.has(id)) {
      if(j.repeat) j.due+=j.delay; else jobs.delete(id);
      j.fn();
    }
    while(incoming.length) incoming.shift()();
  }
}
class Socket {
  constructor(){
    sockets.push(this);
    this.topics=new Set();this.readyState=1;this.bufferedAmount=0;
    incoming.push(()=>this.onopen());
  }
  send(b) {
    if (b[0]===16) return incoming.push(()=>this.onmessage({data:Uint8Array.from([32,2,0,0]).buffer}));
    let i=1;while(b[i++]&128){}
    if (b[0]!==48) i+=2;
    const topic=new TextDecoder().decode(b.slice(i+2,i+2+b[i]*256+b[i+1]));
    if(b[0]===130) this.topics.add(topic);
    if(b[0]===162) this.topics.delete(topic);
    if(b[0]===48) for(const s of sockets) if(s.topics.has(topic))
      incoming.push(()=>s.onmessage({data:b.buffer}));
  }
  close(){this.topics.clear();this.readyState=3;}
}
function client(room,host,legacy=false) {
  const code=legacy?js.replace('      safePurpleV1:true,','').replace('safePurpleV1:st.peers.every(p=>p.safePurpleV1===true)','safePurpleV1:undefined'):js;
  const state={matches:[],hits:[]};
  const context={WebSocket:Socket,TextEncoder,TextDecoder,ArrayBuffer,Uint8Array,
    performance:{now:()=>ms},Date:{now:()=>1700000000000+ms},
    document:{addEventListener(){},getElementById:()=>({classList:{add(){},remove(){}}})},window:{addEventListener(){}},
    setInterval:(f,t)=>timer(f,t,true),clearInterval:id=>jobs.delete(id),
    setTimeout:timer,clearTimeout:id=>jobs.delete(id),
    MAPS:[{id:'m'}],DIFFICULTIES:[{id:'d'}],RaidEngine:{isRunning:()=>false,isSettling:()=>false},
    App:{launchRaid:msg=>state.matches.push(msg)}};
  const {Net,DuoQueue}=vm.runInNewContext(code+'\n;({Net,DuoQueue})',context);
  Net.setListeners({onParty:DuoQueue.party,onPool:DuoQueue.receive,onArena:m=>state.hits.push(m)});
  Net.joinRoom(room,host);
  return {...state,Net,DuoQueue};
}
function test(teams,legacy=[]) {
  const players=teams.flatMap((size,i)=>Array.from({length:size},(_,j)=>client('100'+i,j===0,legacy.includes(i+'_'+j))));
  run(200);
  players.forEach(c=>assert(c.Net.setReady(true)));run(150);
  const hosts=players.filter(c=>c.Net.getStatus().isHost);
  hosts.forEach(c=>c.DuoQueue.start('m','d',assert.fail));
  run(players.length===8?3500:16500);
  const {roster,raidSeed}=players[0].matches[0];
  assert.equal(new Set(roster).size,8);
  assert.equal(roster.filter(id=>id.startsWith('bot_')).length,8-players.length);
  for(const c of players){
    assert.equal(c.matches.length,1);
    assert.equal(c.matches[0].raidSeed,raidSeed);
    assert.equal(c.matches[0].safePurpleV1,legacy.length===0);
    assert(roster.includes(c.Net.myId));
    const partner=c.Net.getStatus().peers[0];
    if(partner) assert.equal(roster[roster.indexOf(c.Net.myId)^1],partner.id);
  }
  players[0].Net.sendGame({t:'pos',x:17});run(150);
  players.slice(1).forEach(c=>assert.equal(c.hits[0].x,17));
  players.forEach(c=>{c.DuoQueue.finish();c.Net.leaveRoom()});
  run(800);
}
test([2,2,2,2]);test([2,1,1,1]);test([1]);test([2,1],['0_1']);test([1,2],['0_0']);
console.log('duo MQTT simulation passed');
