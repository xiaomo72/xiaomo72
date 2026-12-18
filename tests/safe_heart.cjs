// node tests/safe_heart.cjs · 核对真实引擎抽样边界、其他掉落、同种子地图和单柜概率。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8');
const instrument=source=>source.replace('    startRaid,','    startRaid, resetSeq:()=>{itemSeq=0;}, rollLootItem, buildMap, setSeed,')
 .replace('  function rnd() {','  function rnd() { if (testSeq) return testSeq.shift();');
const read=instrument(src('engine'));
function load(code) {
  return vm.runInNewContext("let testSeq;"+src('data')+'\n'+src('arena')+'\n'+code+
    '\n;({e:RaidEngine,maps:MAPS,diffs:DIFFICULTIES,red:LOOT_ITEMS.filter(i=>i.rarity==="mythic"&&!i.relic&&i.id!=="open_weights"),types:CONTAINER_TYPES,song:SONGFISH_RATE,warn:WARNING_DROP_RATE,corn:CornValley.otherDropKeep,seq:x=>{testSeq=x;}})');
}
const {e,maps,diffs,red,types,song,warn,corn,seq}=load(read);
// 允许与导出的上版原引擎并排验证；独立测试时用无容器加成的参照组。
const oldSource=process.env.BASE_ENGINE?fs.readFileSync(process.env.BASE_ENGINE,'utf8'):null;
const ref=load(oldSource?instrument(oldSource):read.replace('diffDef, null, false, type, safePurpleV1)','diffDef, null, false, null, safePurpleV1)'));
assert.ok(oldSource||read.includes('diffDef, null, false, type, safePurpleV1)'));
const target='heart_of_whale';
assert.equal(red.filter(i=>i.id===target).length,1);
assert.equal(types.safe.items.join(','),'3,4');
function result(m,d,x,y,t,monster=false) {
  const r=[x,y,.5,.5];seq(r);
  const it=e.rollLootItem(m,types.safe.tierBoost,false,d,null,monster,t);
  assert.equal(r.length,0,'unchanged 4 draws');seq(null);return it;
}
const fmt=p=>(100*p).toFixed(6)+'%';
let checked=0,unchanged=0,samples=0,safes=0,boosted=0;
for (const m of maps) for (const d of diffs) {
  const b=m.rarityBias,u=types.safe.tierBoost+d.tierBoost,a=d.rarityMult;
  const W=[Math.max(12,b.common-u*4.5),Math.max(10,b.uncommon-u*1.4),Math.max(6,b.rare+u*2.5),
    Math.max(1.8,(b.epic+u*1.9)*(.88+.12*a)),Math.max(.22,(b.legend+u*.72)*a)*.65,Math.max(.03,(b.mythic+u*.16)*a)*.45];
  const total=W.reduce((s,x)=>s+x,0),p=W[5]/total/red.length,bonus=p*.15;
  const gap=1e-12;
  assert.equal(result(m,d,bonus-gap,.75,'safe').id,target);
  assert.equal(result(m,d,bonus+gap,.75,'safe').rarity,'common');
  for(const t of ['crate','medbox','gunbox','deathbox','secretbox','bossbox','elitebox',null])assert.equal(result(m,d,bonus/2,.1,t).rarity,'common');
  assert.equal(result(m,d,bonus/2,.1,'safe',true).rarity,'common');
  for(let i=0;i<red.length;i++){
    const x=1-p*red.length+gap;
    assert.equal(result(m,d,x,(i+.5)/red.length,'safe').id,red[i].id);
    assert.equal(result(m,d,x-2*gap,(i+.5)/red.length,'safe').rarity,'legend');
  }
  // 精确分层质检：白区、额外槽边界、每个原始品质段与四个红色候选。
  const edges=[0,bonus,...W.map((v,j)=>W.slice(0,j+1).reduce((s,x)=>s+x,0)/total)];
  let p0=0,p1=0;
  for(let k=0;k<edges.length-1;k++)for(let j=0;j<red.length;j++){
    const q=(edges[k+1]-edges[k])/red.length,x=(edges[k]+edges[k+1])/2,y=(j+.5)/red.length;
    const old=result(m,d,x,y,null),next=result(m,d,x,y,'safe');
    if(next.id!==old.id){assert.equal(old.rarity,'common');assert.equal(next.id,target);}
    if(old.id===target)p0+=q;if(next.id===target)p1+=q;
  }
  assert(Math.abs(p0-p)<1e-13 && Math.abs(p1/p0-1.15)<1e-10);checked++;
  // 3 或 4 个基础格等概率，再以难度对应的概率多 1 格；按格独立筛选。
  const single=(q,event,warning)=>{
    const keep=(event?1-song:1)*(warning?warn:1)*(m.cornOnly?corn:1);
    const no=1-q*keep;
    return 1-(no**3+no**4)/2*(1-d.extraItemChance*q*keep);
  };
  console.log(m.name,d.name,'格: '+fmt(p0)+'→'+fmt(p1),...[[true,false],[true,true],[false,false],[false,true]].map(([f,h])=>(f?'鱼干期':'活动后')+(h?'有预警':'无预警')+'·柜: '+fmt(single(p0,f,h))+'→'+fmt(single(p1,f,h))));
  for(let j=0;j<32;j++){
    const id='tide-proof-'+m.id+'-'+d.id+'-'+j;
    e.resetSeq();ref.e.resetSeq();e.setSeed(id);ref.e.setSeed(id);const a=e.buildMap(m,d),b=ref.e.buildMap(m,d);
    // Only ticket differences in safes are permissible; compare every other property.
    for(const [n,c] of a.containers.entries()){
      const old=b.containers[n];assert.equal(c.items.length,old.items.length);samples++;
      if(c.type==='safe')safes++;
      c.items.forEach((it,k)=>{
        const prev=old.items[k];
        if(it.id!==prev.id){
          assert.equal(c.type,'safe');assert.equal(prev.rarity,'common');assert.equal(it.id,target);
          assert.equal(it.uid,prev.uid);c.items[k]=prev;boosted++;
        }else unchanged++;
      });
    }
    assert.equal(JSON.stringify(a),JSON.stringify(b));
  }
}
assert.ok(boosted>0 && unchanged>50000 && safes>3000);
console.log('PASS', {checked,samples,safes,unchanged,boosted});
