const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync(__dirname+'/../src/'+id+'.js','utf8');
const {Honors:H,Cabinet:C,relicHit,engine,m,d,defs}=vm.runInNewContext(read('data')+read('honors')+
  read('engine').replace('    startRaid,','    setSeed,rollLootItem,addRelics,startRaid,')+
  '\n;({Honors,Cabinet,relicHit,engine:RaidEngine,m:MAPS[0],d:DIFFICULTIES[3],defs:WHALE_RELICS})');
const s={stats:{kills:30000,extracts:1000},discovered:['azure_teardrop'],stash:[]};
assert(C.move(s,'unknown',true));
s.stash=Array.from({length:7},(_,i)=>({id:'azure_teardrop',uid:'u'+i}));
for(let i=0;i<6;i++) assert.equal(C.move(s,'u'+i,true),'');
assert(C.move(s,'u6',true));
assert.equal(C.placed(s).length,6);
assert.equal(C.move(s,'u0',false),'');
assert.equal(C.placed(s).length,5);
const raid={success:true,ownBoss:true,ownSecret:true,kills:22,diffDef:d,totalValue:2500000,duo:true,frags:3,searchedSafes:4};
H.record(s,{...raid,success:false});
H.record(s,{...raid,ownBoss:false});
assert(!s.stats.doubleRuns);
for(let i=0;i<100;i++)H.record(s,raid);
assert.equal(H.earned(s).filter(g=>g.top).length,3);
assert.equal(s.stats.locks,404);
assert.equal(s.stats.duoRuns,101);
assert.equal(defs.length,2);
for(const relic of defs){
  assert.equal(relic.rarity,'prismatic');
  assert.equal(relic.value,28320000);
}
const word=x=>x/4294967296;
let seq=[4294967295,1000000];
assert(relicHit(()=>word(seq.shift())));
assert(!relicHit(()=>word(4293999999)));
let hits=0;
for(let i=0;i<1000000;i++) if(relicHit(()=>word(i)))hits++;
assert.equal(hits,1);
engine.setSeed('test');
for(let i=0;i<3000;i++){
 const it=engine.rollLootItem(m,2,i%2?'mythic':false,d,null,true);
 assert(!defs.some(t=>t.id===it.id));
}
console.log('honors, physical cabinet, relic probability and loot pool tests passed');
