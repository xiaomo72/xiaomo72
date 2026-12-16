// node tests/reef.cjs — 仅在测试沙箱中读取引擎内部的地图与抽取函数。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const source=file=>fs.readFileSync(__dirname+'/../src/'+file+'.js','utf8');
const {engine, maps, diffs, raidMap, gearScore, types}=vm.runInNewContext(
  source('data')+'\n'+source('engine').replace('    startRaid,',
    '    buildMap,buildNavField,computeFlowField,hasLineOfSight,setSeed,rollLootItem,startRaid,')+
  '\n;({engine:RaidEngine,maps:MAPS,diffs:DIFFICULTIES,raidMap,gearScore,types:ENEMY_TYPES})');
assert.equal(gearScore(3,3,100,1),6);
assert.equal(gearScore(5,5,0,100),5);
assert.equal(gearScore(6,4,1,1),10);
let checked=0;
for(const base of maps) for(const d of diffs) for(const online of [false,true]) {
  const m=raidMap(base,online);
  for(let seed=0;seed<5;seed++){
    engine.setSeed('reef'+seed);
    const map=engine.buildMap(m,d);
    assert.equal(map.extractZones.length,2);
    assert.equal(map.W,Math.round(base.worldW*(online?1.3:1)));
    assert.equal(map.H,Math.round(base.worldH*(online?1.3:1)));
    if (online) assert.equal(map.rooms.length,engine.buildMap(base,d).rooms.length+(base.cornOnly?0:4));
    const f=engine.buildNavField(map.W,map.H,map.walls,22);
    engine.computeFlowField(f,map.spawn.x,map.spawn.y,map.walls);
    const goals=[...map.extractZones,...map.containers,...map.rooms.map(r=>({x:r.x+r.w/2,y:r.y+r.h/2}))];
    if (online) for(const x of [92,map.W-92]) for(const y of [map.H*.3,map.H*.7])
      for(const dy of [-32,32]) goals.push({x,y:y+dy});
    for(const g of goals){
      let ok=false;
      const col=Math.floor(g.x/20),row=Math.floor(g.y/20);
      for(let i=col-3;i<=col+3&&!ok;i++)for(let j=row-3;j<=row+3;j++){
        const x=i*20+10,y=j*20+10;
        if(f.dist[j*f.cols+i]>=0 && Math.hypot(x-g.x,y-g.y)<(g.radius||72) &&
           (g.radius||engine.hasLineOfSight(x,y,g.x,g.y,map.walls))){ok=true;break;}
      }
      assert(ok,[m.id,d.id,online,seed,g.id,g.x,g.y].join(' '));
    }
    checked++;
  }
}
function sample(monster){
  engine.setSeed('rates');
  let gold=0,red=0;
  for(let i=0;i<60000;i++){
    const it=engine.rollLootItem(maps[2],.3,false,diffs[3],null,monster);
    if(it.rarity==='mythic')red++;
    if(it.rarity==='legend')gold++;
  }
  return {gold,red};
}
const ref=sample(false),lower=sample(true);
assert(lower.red<ref.red*.65 && lower.gold<ref.gold*.8);
assert.equal(types.boss.bossMythicChance,.04);
assert.equal(types.muscle_liang.bossMythicChance,.08);
for(const boss of [types.boss,types.muscle_liang])assert.equal(boss.guaranteedGold,true);
console.log({checked,ref,lower});
