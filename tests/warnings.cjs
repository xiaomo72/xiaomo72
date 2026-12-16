const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8');
const {r,searchable,types,dropRate}=vm.runInNewContext(read('data')+read('engine').replace('    startRaid,',
  '    applyWarningDrops,startRaid,')+'\n;({r:RaidEngine,searchable,types:ENEMY_TYPES,dropRate:WARNING_DROP_RATE})');
assert.equal(dropRate,0.5);
assert.equal(types.diver.hp,127);
assert.equal(types.boss.damage,22);
assert.equal(types.muscle_liang.hp,2322);
const items=['dried_fish','gold_whale','open_weights','whale_tiara','whale_song'].map((id,i)=>({id,uid:'u'+i,value:500+i}));
const make=()=>({id:'cnt_1',items:items.slice(),medBonus:true});
const raw=make();
r.applyWarningDrops(raw,'normal',false);
assert.deepEqual(raw,make());
const counts=Array(6).fill(0);
for(let i=0;i<40000;i++){
  const chest=make();
  r.applyWarningDrops(chest,'seed'+i,true);
  if(i<100){
    const repeat=make();
    r.applyWarningDrops(repeat,'seed'+i,true);
    assert.deepEqual(chest,repeat);
  }
  for(const it of chest.items){
    const index=items.indexOf(it);
    assert(index>=0);
    counts[index]++;
  }
  if(chest.medBonus)counts[5]++;
}
const rates=counts.map(n=>n/40000);
for(const rate of rates)assert(Math.abs(rate-.5)<.012);
let empty;
for(let i=0;i<100;i++){
  const c={type:'safe',items:[items[0]],id:'cnt_0'};
  r.applyWarningDrops(c,'test'+i,true);
  if(!c.items.length){empty=c;break;}
}
assert(searchable(empty));empty.searched=true;assert(!searchable(empty));
assert(searchable({items:[],medBonus:true}));
assert(!searchable({items:[]}));
console.log('Drop rates by slot and medical bonus',rates);
