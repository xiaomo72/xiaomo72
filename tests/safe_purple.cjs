// Engine boundaries and same-seed comparisons before the existing independent filters.
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const src=n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8');
const old=process.env.BASE_ENGINE?fs.readFileSync(process.env.BASE_ENGINE,'utf8'):null;
const inst=s=>s.replace('    startRaid,','    startRaid, reset:()=>{itemSeq=0;}, rollLootItem, buildMap, setSeed,')
 .replace('  function rnd() {','  function rnd() { if (testSeq) return testSeq.shift();');
const load=code=>vm.runInNewContext('let testSeq;'+src('data')+'\n'+src('arena')+'\n'+inst(code)+'\n;({e:RaidEngine,maps:MAPS,diffs:DIFFICULTIES,s:CONTAINER_TYPES.safe.tierBoost,m:raidMap,es:LOOT_ITEMS.filter(x=>x.rarity==="epic"&&!x.eventOnly&&!x.relic),r:LOOT_ITEMS.filter(x=>x.rarity==="mythic"&&!x.eventOnly&&!x.relic&&x.id!=="open_weights").length,seq:v=>{testSeq=v;}})');
const x=load(src('engine')), y=old?load(old):x;
function roll(ctx,m,d,t,pick,enable,box='safe',monster=false){
 const tape=[t,pick,.47,.61];ctx.seq(tape);ctx.e.reset();
 const v=ctx.e.rollLootItem(m,ctx.s,null,d,null,monster,box,enable);
 a.equal(tape.length,0);ctx.seq(null);return v;
}
let cases=0,tickets=0,maps=0;
for(const m of x.maps)for(const d of x.diffs){
 const b=m.rarityBias,u=x.s+d.tierBoost,k=d.rarityMult;
 const weights=[Math.max(12,b.common-u*4.5),Math.max(10,b.uncommon-u*1.4),Math.max(6,b.rare+u*2.5),Math.max(1.8,(b.epic+u*1.9)*(.88+.12*k)),Math.max(.22,(b.legend+u*.72)*k)*.65,Math.max(.03,(b.mythic+u*.16)*k)*.45];
 const sum=weights.reduce((a,b)=>a+b),h=weights.at(-1)*.15/x.r/sum,end=h+.03;
 const eps=1e-12;
 a.equal(roll(x,m,d,h-eps,.5,true).id,'heart_of_whale');
 a.equal(roll(x,m,d,h+eps,.5,true).rarity,'epic');
 a.equal(roll(x,m,d,end-eps,.5,true).rarity,'epic');
 a.equal(roll(x,m,d,end+eps,.5,true).rarity,'common');
 for(const [i,item] of x.es.entries())a.equal(roll(x,m,d,h+.01,(i+.5)/x.es.length,true).id,item.id);
 for(const t of ['crate','medbox','gunbox','deathbox','bossbox','elitebox','secretbox',null])
   a.equal(JSON.stringify(roll(x,m,d,h+.01,.5,true,t)),JSON.stringify(roll(y,m,d,h+.01,.5,false,t)));
 a.equal(roll(x,m,d,h+.01,.5,true,'safe',true).rarity,'common');
 const cuts=[0,h,end,...weights.map((_,i)=>weights.slice(0,i+1).reduce((a,b)=>a+b)/sum)];
 const delta={};
 for(let i=1;i<cuts.length;i++) {
   const left=cuts[i-1],right=cuts[i],tick=(left+right)/2;
   const a0=roll(y,m,d,tick,.28,false),a1=roll(x,m,d,tick,.28,true);
   delta[a0.rarity]=(delta[a0.rarity]||0)-(right-left);
   delta[a1.rarity]=(delta[a1.rarity]||0)+(right-left);
 }
 for(const [r,p] of Object.entries(delta))a.ok(Math.abs(p-({common:-.03,epic:.03}[r]||0))<eps,[m.id,d.id,r,p]);
 cases++;
 for(const online of [false,true]) for(let i=0;i<12;i++){
   const id=m.id+d.id+i;x.e.reset();x.e.setSeed(id);
   const patched=x.e.buildMap(x.m(m,online),d,true);
   y.e.reset();y.e.setSeed(id);const base=y.e.buildMap(y.m(m,online),d,false);
   if(old){
     x.e.reset();x.e.setSeed(id);
     a.equal(JSON.stringify(x.e.buildMap(x.m(m,online),d,false)),JSON.stringify(base));
   }
   for(const [j,c] of patched.containers.entries()){
     const before=base.containers[j];a.equal(c.items.length,before.items.length);
     for(const [k,it] of c.items.entries()) {
       const it0=before.items[k];if(it.id===it0.id)continue;
       a.equal(c.type,'safe');a.equal(it0.rarity,'common');a.equal(it.rarity,'epic');a.equal(it.uid,it0.uid);
       c.items[k]=it0;tickets++;
     }
   }
   a.equal(JSON.stringify(patched),JSON.stringify(base));maps++;
 }
}
a.ok(tickets>100);
console.log('Verified',cases,'map/difficulty probability distributions,',maps,'same-seed maps,',tickets,'white-to-purple substitutions and zero other changes');
