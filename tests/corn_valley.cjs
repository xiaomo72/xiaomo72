// Run from the project: node tests/corn_valley.cjs
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8');
const make=()=>{
  let clock=Date.UTC(2026,11,16,14), net={inRoom:false,peers:[]};
  const noop=()=>{};
  const mockCanvas={setTransform:noop};
  const ui={width:200,height:120,style:{},addEventListener:noop,getContext:()=>mockCanvas,
    classList:{contains:()=>false}};
  const ctx={matchMedia:()=>({matches:false,addEventListener:noop}),window:{addEventListener:noop,innerWidth:800,innerHeight:600},performance:{now:()=>1000},
    document:{addEventListener:noop,getElementById:()=>({...ui}),body:ui},
    requestAnimationFrame:()=>1,cancelAnimationFrame:noop,
    SFX:new Proxy({},{get:()=>noop}),Music:{play:noop},Art:{getSkin:()=>({id:'azure',heroId:'whale'})},
    Diva:{},CornArt:{},CourtVisuals:{software:()=>false},TideCourt:{type:()=>false}, Net:{myId:'wh_a',getStatus:()=>net,sendGame:noop},
    Presence:{nowSynced:()=>clock}};
  const engine=read('engine').replace('    startRaid,',
    '    startRaid, _state:()=>state, respawnCorn, damageEnemy, checkSecretBossTrigger, catEncounter, circleHitsWalls, checkCornPlazaWave, advanceCast, onNetMessage, applyCornValleyDrops,');
  const res=vm.runInNewContext(read('data')+'\n'+read('arena')+'\n'+engine+
    '\n;({e:RaidEngine, CornValley, maps:MAPS})',ctx);
  return {...res,setClock:t=>{clock=t;},setNet:info=>{net=info;}};
};
const {e,CornValley,maps,setClock,setNet}=make();
const open=Date.UTC(2026,11,17,14),close=open+3600000;
const launch=Date.UTC(2026,11,15,16),launchClose=Date.UTC(2026,11,16,15);
assert.equal(CornValley.exchangeAt(launch-1).open,false);
assert.equal(CornValley.exchangeAt(Date.UTC(2026,11,16,8)).open,true);
assert.equal(CornValley.exchangeAt(launchClose-1).open,true);
assert.equal(CornValley.exchangeAt(launchClose).open,false);
assert.equal(CornValley.exchangeAt(Date.UTC(2026,11,17,8)).open,false);
assert.match(CornValley.exchangeHoursLabel(Date.UTC(2026,11,16,8)),/今日上线开放至 23:00/);
assert.equal(CornValley.exchangeAt(open-1).open,false);assert.equal(CornValley.exchangeAt(open).open,true);
assert.equal(CornValley.exchangeAt(close-1).open,true);assert.equal(CornValley.exchangeAt(close).open,false);
assert.equal(CornValley.exchangeAt(open+86400000).open,true);
const weekRollover=Date.UTC(2026,11,20,16);
assert.equal(CornValley.claimedThisWeek(open,weekRollover-1),true);
assert.equal(CornValley.claimedThisWeek(open,weekRollover),false);
assert.equal(CornValley.weekStart(weekRollover),weekRollover);
assert.equal(CornValley.exchangeAt(weekRollover).open,false);
assert.equal(CornValley.claimedThisWeek(0,weekRollover),false);
const config={mapId:'corn_valley',difficultyId:'normal',cornCharm:true};
assert.equal(CornValley.charmEquipped({cornCharmOwned:true,equipped:{cornCharm:false}}),false);
assert.equal(CornValley.charmEquipped({cornCharmOwned:false,equipped:{cornCharm:true}}),false);
assert.equal(CornValley.charmEquipped({cornCharmOwned:true,equipped:{cornCharm:true}}),true);
assert.equal(e.startRaid({...config,cornCharm:false,raidSeed:'solo_'+open}),false);
assert.equal(e.startRaid({...config,raidSeed:'solo_'+(open-1)}),true);
assert.equal(e.startRaid({...config,raidSeed:'solo_'+close}),true);
for(const opts of [{},{online:true},{online:true,roster:['wh_a','wh_b','bot_2_0','bot_3_0','bot_4_0','bot_5_0','bot_6_0','bot_7_0']}]){
  const seed=opts.roster?'duo_wh_a_'+(open-1):opts.online?'coop_1234_'+close+'_wh_a':'solo_'+weekRollover;
  assert.equal(e.startRaid({...config,...opts,raidSeed:seed}),true);
  const st=e._state();
  assert.equal(st.cornClosesAt,undefined);
  assert.equal(st.enemies.length,20);
  assert(st.enemies.every(m=>m.typeId==='corn'&&m.home&&!e.circleHitsWalls(m.x,m.y,m.radius,st.map.walls)));
  assert(st.enemies.every(m=>Math.hypot(m.x-st.map.spawn.x,m.y-st.map.spawn.y)>190));
  assert.equal(st.map.rooms.length,5);assert.equal(st.map.extractZones.length,2);
  assert(st.map.containers.length>=18);
  e.checkSecretBossTrigger({x:700,y:200});
  const chest={};e.catEncounter(chest,{id:'songfish'});
  assert.equal(st.enemies.length,20);assert.equal(chest.catChecked,undefined);
}
setClock(open+1000);
e.startRaid({...config,raidSeed:'solo_'+open});
let st=e._state(), first=st.enemies[0];
e.damageEnemy(first,99999,true);
assert(st.map.containers.find(c=>c.id==='death_'+first.id)?.items.some(i=>i.id==='corn_cob'&&i.rarity==='common'));
assert.equal(st.cornRespawns.length,1);assert.equal(st.cornRespawns[0].at,30);
st.time=29.99;e.respawnCorn();assert.equal(st.cornRespawns.length,1);
st.time=30;e.respawnCorn();assert.equal(st.cornRespawns.length,0);assert(st.enemies.some(m=>m.id==='en_corn_0_1'));
const other=st.enemies[1];
e.damageEnemy(other,99999,true);assert.equal(st.cornRespawns.length,1);
setClock(close);st.time=60;e.respawnCorn();
assert.equal(st.cornRespawns.length,0);assert(st.enemies.some(m=>m.id==='en_corn_1_1'));assert.equal(st.ended,false);
for(const m of maps.filter(m=>!m.cornOnly)){
 assert(e.startRaid({...config,mapId:m.id,raidSeed:'solo_'+close}));
 st=e._state();
 assert(st.enemies.some(e=>e.typeId!=='corn'));assert.equal(st.enemies.filter(e=>e.typeId==='corn').length,5);
}
setClock(open+2000);
e.startRaid({...config,raidSeed:'solo_'+open});
st=e._state();
const center=st.map.cornPlaza,alive=()=>st.enemies.filter(a=>a.hp>0);
assert.equal(alive().length,20);
e.checkCornPlazaWave();assert.equal(alive().length,20);
st.player.x=center.x;st.player.y=center.y+center.ry+.1;
e.checkCornPlazaWave();assert.equal(alive().length,20);
st.player.y=center.y+center.ry-.1;
e.checkCornPlazaWave();
assert.equal(alive().length,28);
assert.equal(e.getHUDState().corn.patrols,20);
assert.equal(e.getHUDState().corn.reinforcements,8);
const wave=alive().filter(m=>m.plazaReinforcement);
assert(wave.every(m=>!m.home&&m.cast?.air&&m.cast.remaining>1&&m.cast.remaining<1.6));
assert(wave.every(m=>!e.circleHitsWalls(m.x,m.y,m.radius,st.map.walls)));
e.checkCornPlazaWave();e.checkCornPlazaWave();
assert.equal(alive().length,28);
e.advanceCast(wave[0],wave[0].cast.remaining+.01);
e.damageEnemy(wave[0],99999,true);
assert.equal(st.cornRespawns.length,0);
assert(st.map.containers.find(c=>c.id==='death_'+wave[0].id).items.some(i=>i.id==='corn_cob'));
const patrol=st.enemies[0];e.damageEnemy(patrol,99999,true);
st.cornRespawns.push({...st.cornRespawns[0]});
st.time=30;e.respawnCorn();
assert.equal(e.getHUDState().corn.patrols,20);
assert.equal(e.getHUDState().corn.reinforcements,7);

setNet({inRoom:true,isHost:false,hostId:'wh_x',peers:[]});
e.startRaid({...config,online:true,raidSeed:'solo_'+open});
st=e._state();st.player.x=st.map.cornPlaza.x;st.player.y=st.map.cornPlaza.y;
e.checkCornPlazaWave();assert.equal(alive().length,20);
const packet={t:'corn_plaza_wave',raidSeed:st.raidSeed,cornWaveAge:0};
e.onNetMessage({...packet,sid:'wh_guest'});assert.equal(alive().length,20);
e.onNetMessage({...packet,sid:'wh_x'});assert.equal(alive().length,28);
e.onNetMessage({...packet,sid:'wh_x'});assert.equal(alive().length,28);

let survived=0,med=0;
const corn=maps.find(m=>m.cornOnly), ordinary=maps[0];
for(let i=0;i<512;i++){
 const c={id:'container_'+i,type:'medbox',medBonus:true,items:[{uid:'uid1',id:'corn_cob'},{uid:'uid2',id:'songfish'},{uid:'uid3',id:'dried_fish'}]};
 const previous=JSON.stringify(c);
 e.applyCornValleyDrops(c,ordinary,'seed');assert.equal(JSON.stringify(c),previous);
 e.applyCornValleyDrops(c,corn,'seed');assert(c.items.some(it=>it.id==='corn_cob'));
 survived+=c.items.length-1;med+=+c.medBonus;
}
assert(survived>452&&survived<572,'roughly half of 1024 non-cob retained: '+survived);
assert(med>205&&med<305,'roughly half of 512 medical bonuses retained: '+med);
console.log('Corn Valley: all-day admission and distinct daily/weekly exchange boundaries, 20 patrols, once-only 8 air drops, co-op packet idempotence, refill limit, guaranteed cobs, survived drops half and ordinary maps unchanged');
