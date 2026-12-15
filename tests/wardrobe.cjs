const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync(__dirname+'/../src/'+id+'.js','utf8');
const sent=[];
const {engine,skins,heroes,weapons}=vm.runInNewContext(read('data')+read('art')+
  read('engine').replace('    startRaid,','    set:s=>state=s,openContainer,spawnWeaponBullets,checkSecretBossTrigger,startRaid,')+
  '\n;({engine:RaidEngine,skins:SKINS,heroes:HEROES,weapons:WEAPONS})',
  {SFX:{secretBossSpawn(){},uiClick(){},openBox(){}},Net:{sendGame:m=>sent.push(m)}});
assert.equal(skins.length,11);
assert.equal(new Set(skins.map(s=>s.frame)).size,11);
assert.equal(new Set(skins.map(s=>s.fxName)).size,11);
for(const s of skins){
  assert.equal(s.price,heroes.some(h=>h.defaultSkin===s.id)?0:1280000);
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
  const raid={kills:10,mapDef:{hasBoss},searchedBoxes:20,searchedSafes:2,
    bag:[{value:200000}],safe:[{value:50000}],ownBoss:!hasBoss,ownDoubao:hasBoss,
    doubaoKilled:true,bossKilled:true,player:{x:500,y:500},map:{W:1800,H:1600,walls:[]},
    enemies:[],shockwaves:[],camera:{}};
  engine.set(raid);
  const safe={id:'s',type:'safe'};
  engine.openContainer(safe);engine.openContainer(safe);
  assert.equal(raid.searchedSafes,3);
  assert.equal(raid.enemies.length,0);
  raid.ownBoss=raid.ownDoubao=true;
  for(const [key,val] of [['kills',9],['searchedSafes',2]]){
    raid[key]--;assert.equal(raid[key],val);
    engine.checkSecretBossTrigger();assert.equal(raid.enemies.length,0);raid[key]++;
  }
  raid.safe[0].value--;
  engine.checkSecretBossTrigger();assert.equal(raid.enemies.length,0);
  raid.safe[0].value++;
  raid.arena={owns:()=>false};
  engine.checkSecretBossTrigger();
  assert.equal(sent.at(-1).t,'secret_request');
  raid.arena.owns=()=>true;
  engine.checkSecretBossTrigger({request:true});
  assert.equal(raid.enemies.length,0);
  engine.checkSecretBossTrigger({request:true,progress:sent.at(-1).progress});
  engine.checkSecretBossTrigger();
  assert.equal(raid.enemies.length,1);
  assert.equal(sent.at(-1).t,'secret_spawn');
}
console.log('Outfit prices, projectile effects and secret boss gates passed');
