// node tests/secret_boss.cjs — local game sessions and simulated arena messages only.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync(__dirname+'/../src/'+id+'.js','utf8');
const noop=()=>{}, messages=[];
let clock=1000;
const canvas={style:{},classList:{contains:id=>id==='hidden'},addEventListener:noop,
  removeEventListener:noop,getContext:()=>({setTransform:noop})};
const ctx={document:{body:canvas,getElementById:()=>canvas,addEventListener:noop},
  window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},
  requestAnimationFrame:()=>1,cancelAnimationFrame:noop,performance:{now:()=>clock},
  SFX:new Proxy({},{get:()=>noop}),Music:{play:noop},Art:{getSkin:()=>({id:'azure',heroId:'whale'})},
  Net:{myId:'wh_a',getStatus:()=>({inRoom:false,peers:[]}),sendGame:m=>messages.push(m)},
  Date:class extends Date{static now(){return Date.UTC(2026,11,16,9)}}};
const source=read('engine').replace('    startRaid,',
  '    startRaid, state:()=>state, update, damageEnemy, catEncounter, openContainer, checkSecretBossTrigger,');
const {e,maps,diffs}=vm.runInNewContext(read('data')+'\n'+read('arena')+'\n'+source+
  '\n;({e:RaidEngine,maps:MAPS,diffs:DIFFICULTIES})',ctx);
function start(mapId,options={}){
  assert.equal(e.startRaid({mapId,difficultyId:'normal',raidSeed:'solo_1797411600000',...options}),true);
  return e.state();
}
const count=s=>s.enemies.filter(m=>m.typeId==='muscle_liang').length;
const safes=s=>s.map.containers.filter(c=>c.type==='safe');
function unlock(s,c){
  s.player.x=c.x;s.player.y=c.y;
  e.update(.01);assert.equal(s.nearestContainer,c);
  e.triggerInteract('test');clock+=2999;e.update(.01);
  assert(!c.searched);clock++;e.update(.01);assert(c.searched);
  e.closeOpenContainer();
}
for(const m of maps.filter(m=>!m.cornOnly))for(const d of diffs)for(const online of [false,true]){
  const s=start(m.id,{difficultyId:d.id,online});
  assert(!s.secretBossSpawned && s.searchedSafeRooms.size===0 && s.searchedSafes===0);
  const targets=s.enemies.filter(a=>a.typeId==='doubao'||a.typeId==='boss');
  assert(targets.some(a=>a.typeId==='doubao'));
  assert.equal(targets.some(a=>a.typeId==='boss'),s.mapDef.hasBoss);
  const kills=[...targets,...s.enemies.filter(a=>!targets.includes(a))].slice(0,12);
  kills.forEach(a=>e.damageEnemy(a,99999,true));
  assert.equal(s.kills,12);assert(s.ownDoubao);
  assert.equal(!!s.ownBoss,s.mapDef.hasBoss);
  for(const c of safes(s)){
    e.openContainer(c);e.closeOpenContainer();
    if(s.searchedSafes>=4 && s.searchedSafeRooms.size>=3)break;
  }
  assert(s.searchedSafes>=4 && s.searchedSafeRooms.size>=3);
  assert.equal(count(s),0);
  const box=s.map.containers.find(c=>c.type==='crate');
  box.items=[{id:'whale_plush',uid:'test',revealed:true,value:1,rarity:'rare'}];
  s.bag=[{value:350000}];s.safe=[{value:149999}];
  e.checkSecretBossTrigger();assert.equal(count(s),0);
  if(online)e.lootAllRevealed(box.id);
  else assert(e.lootItemFromContainer(box.id,'test'));
  assert.equal(count(s),1);assert.equal(e.getHUDState().totalValue,500000);
  e.checkSecretBossTrigger();assert.equal(count(s),1);
}
// Hold for the full three seconds; four safes in the central vault are only one room.
let s=start('abyss_ruins',{difficultyId:'extreme'});
s.enemies=[]; // isolate the interaction; no enemy AI while exercising long-press timing
s.kills=12;s.ownBoss=true;s.ownDoubao=true;s.safe=[{value:500000}];
const list=safes(s);
s.player.x=list[0].x;s.player.y=list[0].y;e.update(.01);e.triggerInteract('test');
clock+=2850;e.update(.01);e.closeOpenContainer();clock+=1000;e.update(.01);
assert.equal(s.searchedSafes,0);
for(const c of list.slice(0,5))unlock(s,c);
assert.equal(s.searchedSafeRooms.size,1);assert.equal(count(s),0);
e.openContainer(list[0]);e.closeOpenContainer();assert.equal(s.searchedSafes,5);
unlock(s,list[5]);assert.equal(count(s),0);
list[6].items=[];list[6].emptySafe=true;
unlock(s,list[6]);assert.equal(s.searchedSafeRooms.size,3);assert.equal(count(s),1);
// A teammate's finishing blow cannot supply one's own elite or boss.
s=start('abyss_ruins');
s.kills=12;s.safe=[{value:500000}];s.searchedSafes=4;s.searchedSafeRooms=new Set([0,1,2]);
for(const type of ['boss','doubao'])e.damageEnemy(s.enemies.find(a=>a.typeId===type),99999,true,true);
assert(!s.ownBoss && !s.ownDoubao && s.kills===12 && count(s)===0);
// A valid request relayed by the leader is accepted once. Old, incomplete or split progress is not.
const roster=['wh_a','wh_b','bot_2_0','bot_3_0','bot_4_0','bot_5_0','bot_6_0','bot_7_0'];
const progress={kills:12,safes:4,safeRooms:3,ownDoubao:true,ownBoss:true,value:500000};
s=start('shallow_station',{roster});
const req={t:'secret_request',sid:'wh_b',raidSeed:s.raidSeed,progress};
for(const partial of [{kills:10,safes:3,value:250000,ownBoss:true},
  {...progress,ownBoss:false},{...progress,ownDoubao:false},{...progress,safeRooms:2}]){
  e.onNetMessage({...req,progress:partial});assert.equal(count(s),0);
}
e.onNetMessage(req);e.onNetMessage(req);assert.equal(count(s),1);
const msg={...messages.at(-1),raidSeed:s.raidSeed,sid:'wh_a'};
assert.equal(msg.t,'secret_spawn');
ctx.Net.myId='wh_b';s=start('shallow_station',{roster});
e.onNetMessage({...msg,progress:undefined});e.onNetMessage({...msg,sid:'wh_b'});
assert.equal(count(s),0);
e.onNetMessage(msg);e.onNetMessage(msg);assert.equal(count(s),1);
ctx.Net.myId='wh_a';
// The fish encounter remains independent and keeps its one-roll-per-container rule.
s=start('shallow_station');
for(let i=0;i<1500 && !s.enemies.some(e=>e.typeId==='catgod');i++){
  const box={id:'test-cat-'+i,x:s.map.spawn.x,y:s.map.spawn.y};
  e.catEncounter(box,{id:'songfish'});assert(box.catChecked);
  e.catEncounter(box,{id:'songfish'});
}
assert.equal(s.enemies.filter(a=>a.typeId==='catgod').length,1);assert.equal(count(s),0);
s=start('corn_valley',{cornCharm:true,raidSeed:'solo_'+Date.UTC(2026,11,16,9)});
e.checkSecretBossTrigger({request:true,progress});assert.equal(count(s),0);
console.log('Secret boss: 24 map/mode/difficulty sessions, 3-second safes, room spread, own kills, exact threshold, both pickup modes, co-op packets, cat & corn exclusions passed.');
