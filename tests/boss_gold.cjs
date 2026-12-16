// Run with node tests/boss_gold.cjs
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
const {e,maps,diffs,loot}=vm.runInNewContext(read('data')+'\n'+read('arena')+'\n'+source+
  '\n;({e:RaidEngine,maps:MAPS,diffs:DIFFICULTIES,loot:LOOT_BY_ID})',ctx);
function start(mapId,options={}){
  assert.equal(e.startRaid({mapId,difficultyId:'normal',raidSeed:'solo_1797411600000',...options}),true);
  return e.state();
}
for (const d of diffs) for(const warnings of [false,true]){
 const s=start('abyss_ruins',{difficultyId:d.id,warnings});
 const boss=s.enemies.find(x=>x.typeId==='boss'), initial=s.map.containers.length;
 for(const hidden of [false,true]){
  const n=d.id==='extreme'?5000:100;
  const mob=hidden?{...boss,typeId:'muscle_liang',isSecretBoss:true,id:'en_secret_liang'}:boss;
  let red=0,value=0;
  for(let i=0;i<n;i++){
   s.raidSeed='solo_'+(1797411600000+i*186157);
   s.map.containers.length=initial;s.particles=[];s.floatTexts=[];
   e.damageEnemy({...mob},999999,true,i%2===0);
   const c=s.map.containers.at(-1);
   assert.equal(c.id,'death_'+mob.id);
   {
    assert.equal(c.items[0].rarity,'legend');
    assert.equal(c.items[0].value,loot[c.items[0].id].value);
    assert.equal(c.items[0].uid,c.id+'_0');
    assert.equal(new Set(c.items.map(x=>x.uid)).size,c.items.length);
   }
   red+=c.items.some(it=>it.rarity==='mythic');
   value+=c.items.reduce((a,it)=>a+it.value,0);
  }
  if(n===5000)assert(red>0 && red/n < (warnings?.05:.12));
  if(n===5000)console.log(mob.typeId,warnings,red/n,Math.round(value/n));
 }
}
