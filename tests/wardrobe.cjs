const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync(__dirname+'/../src/'+id+'.js','utf8');
const sent=[];
const {engine,skins,heroes,weapons}=vm.runInNewContext(read('data')+read('art')+
  read('engine').replace('    startRaid,','    set:s=>state=s,openContainer,spawnWeaponBullets,checkSecretBossTrigger,startRaid,')+
  '\n;({engine:RaidEngine,skins:SKINS,heroes:HEROES,weapons:WEAPONS})',
  {SFX:{secretBossSpawn(){},uiClick(){},openBox(){}},Net:{sendGame:m=>sent.push(m)}});
const coreSkins=skins.filter(s=>!s.holiday&&s.heroId!=='feiyue');
assert.equal(coreSkins.length,12);
assert.equal(new Set(coreSkins.map(s=>s.frame)).size,12);
assert.equal(new Set(coreSkins.map(s=>s.fxName)).size,12);
for(const s of skins){
  const expectedPrice=s.id==='diva'?200000000:s.holiday?3060000:s.id==='feiyue_summer'?20000000:heroes.some(h=>h.defaultSkin===s.id)?0:1280000;
  assert.equal(s.price,expectedPrice,s.id);
  for(const w of weapons){
    const raid={bullets:[],skinId:s.id};
    engine.set(raid);
    engine.spawnWeaponBullets(0,0,0,w);
    assert.equal(raid.bullets.length,w.pellets);
    assert.equal(raid.bullets.filter(b=>b.motif).length,1);
    assert(raid.bullets.every(b=>b.costume===s && b.damage===Math.max(4,Math.round(w.damage))));
  }
}
for(const hasBoss of [false,true]){
  const raid={kills:12,mapDef:{hasBoss},searchedBoxes:20,searchedSafes:0,searchedSafeRooms:new Set(),
    bag:[{value:450000}],safe:[{value:50000}],ownBoss:true,ownDoubao:false,
    doubaoKilled:true,bossKilled:true,player:{x:500,y:500},
    map:{W:1800,H:1600,walls:[],rooms:[0,400,800].map(x=>({x,y:0,w:300,h:300}))},
    enemies:[],shockwaves:[],camera:{}};
  engine.set(raid);
  for(const x of [50,200,450,850]){
    const safe={id:'s'+x,type:'safe',x,y:100};
    engine.openContainer(safe);engine.openContainer(safe);
  }
  assert.equal(raid.searchedSafes,4);
  assert.equal(raid.searchedSafeRooms.size,3);
  assert.equal(raid.enemies.length,0); // local elite kill required even if boss is dead
  raid.ownDoubao=true;
  raid.ownBoss=false;
  if(hasBoss){
    engine.checkSecretBossTrigger();assert.equal(raid.enemies.length,0);
    raid.ownBoss=true;
  }
  for(const [key,val] of [['kills',11],['searchedSafes',3]]){
    raid[key]--;assert.equal(raid[key],val);
    engine.checkSecretBossTrigger();assert.equal(raid.enemies.length,0);raid[key]++;
  }
  raid.searchedSafeRooms.delete(2);
  engine.checkSecretBossTrigger();assert.equal(raid.enemies.length,0);
  raid.searchedSafeRooms.add(2);
  raid.safe[0].value--;
  engine.checkSecretBossTrigger();assert.equal(raid.enemies.length,0);
  raid.safe[0].value++;
  raid.arena={owns:()=>false};
  engine.checkSecretBossTrigger();
  assert.equal(sent.at(-1).t,'secret_request');
  const {progress}=sent.at(-1);
  assert.equal(progress.safeRooms,3);
  raid.arena.owns=()=>true;
  engine.checkSecretBossTrigger({request:true});
  for(const safeRooms of [undefined,2,3.5,5,'3']){
    engine.checkSecretBossTrigger({request:true,progress:{...progress,safeRooms}});
  }
  assert.equal(raid.enemies.length,0);
  engine.checkSecretBossTrigger({request:true,progress});
  engine.checkSecretBossTrigger();
  assert.equal(raid.enemies.length,1);
  assert.equal(sent.at(-1).t,'secret_spawn');
  assert.equal(sent.at(-1).progress.safeRooms,3);
}
console.log('Outfit prices, projectile effects and secret boss gates passed');
