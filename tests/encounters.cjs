const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8');
const events=[],cues=[];
const r=vm.runInNewContext(source('data')+source('engine').replace('    startRaid,',
  '    set:s=>{state=s;running=true},moves,patterns,cast,castHits,advanceCast,soundscape,onNetMessage,startRaid,')+'\nRaidEngine',{
    Net:{sendGame:m=>events.push(m)},Music:{play:id=>cues.push(id)},SFX:{resonance(){},playerHurt(){}}
  });
const p={x:240,y:100,hp:200,armorDurability:0,armorMaxDurability:100},e={id:'a',typeId:'boss',x:100,y:100,hp:100,sight:500,damage:10,isBoss:true};
const s={time:10,raidSeed:'test',timeLeft:80,player:p,enemies:[e],mapDef:{id:'frost_dock'},map:{walls:[]},camera:{shake:0},floatTexts:[],impacts:[],threat:0,musicUntil:0};
r.set(s);
assert.equal(Object.keys(r.patterns).length,10);
assert.deepEqual(Array.from(r.patterns.catgod),['cards','paw','shot','fortune']);
for(const key of Object.keys(r.moves)){
  for(const hard of [true,false]){
    r.cast(e,key,p.x,p.y,hard);
    if(key==='cornFast')assert.equal(e.cast.duration,.38);
    else assert(e.cast.duration>.54,key);
    assert(e.cast.zones.length);
    for(const z of e.cast.zones)for(const v of Object.values(z))if(typeof v==='number')assert(Number.isFinite(v));
  }
}
r.cast(e,'tide',p.x,p.y);
assert(!r.castHits(e.cast,p));
assert(r.castHits(e.cast,{x:370,y:100}));
assert(!r.castHits(e.cast,{x:501,y:100}));
r.cast(e,'sweep',p.x,p.y);
assert(r.castHits(e.cast,p));
assert(!r.castHits(e.cast,{x:90,y:110}));
r.cast(e,'arc',p.x,p.y);
assert(r.castHits(e.cast,p));assert(!r.castHits(e.cast,{x:240,y:125}));
r.cast(e,'cross',p.x,p.y);
r.advanceCast(e,.2);assert.equal(p.hp,200);
r.advanceCast(e,1);r.advanceCast(e,1);assert.equal(p.hp,188); // four arms, one hit
r.cast(e,'vortex',p.x,p.y);
p.y=340;r.advanceCast(e,2);assert.equal(p.hp,188);p.y=100;
r.cast(e,'arc',p.x,p.y);e.stunTimer=.2;r.advanceCast(e,2);assert.equal(e.cast,null);e.stunTimer=0;
r.cast(e,'arc',p.x,p.y);p.dashTimer=.1;r.advanceCast(e,2);p.dashTimer=0;
assert.equal(p.hp,188);
s.map.walls=[{x:180,y:0,w:15,h:210}];
r.cast(e,'arc',p.x,p.y);assert(e.cast.zones[0].len<=80);
r.advanceCast(e,2);assert.equal(p.hp,188);
const music=(id,dt=1)=>{s.time+=dt;r.soundscape(dt);assert.equal(cues.at(-1),id)};
music('frost_dock');s.map.walls=[];
e.isBoss=false;e.isElite=true;music('elite');e.isBoss=true;music('boss');
e.isSecretBoss=true;music('secret');e.hp=0;music('secret');music('frost_dock',3.1);
s.activeExtractZone={};music('extract');
e.hp=100;s.arena={owns:()=>true,receive:()=>false,isLeader:id=>id==='chief',hazard(){}};
r.cast(e,'bubble',p.x,p.y);const msg={...events.at(-1),raidSeed:s.raidSeed};
e.cast=null;s.arena.owns=()=>false;
r.onNetMessage({...msg,sid:'peer'});assert(!e.cast);
r.onNetMessage({...msg,sid:'chief'});assert.equal(e.cast.key,'bubble');
r.onNetMessage({...msg,key:'cancel',sid:'chief'});assert(!e.cast);
console.log(Object.keys(r.moves).length,'moves, collision, cast interruption, network and music transitions passed');
