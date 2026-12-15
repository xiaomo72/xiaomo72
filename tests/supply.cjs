// node tests/supply.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {weapons,armors,meds,gearScore,gearIssue}=vm.runInNewContext(
  fs.readFileSync(__dirname+'/../src/data.js','utf8')+
  '\n;({weapons:WEAPONS,armors:ARMORS,meds:MEDICINES,gearScore,gearIssue})');
const all=[...weapons,...armors,...meds];
assert.equal(new Set(all.map(x=>x.id)).size,all.length);
for(const m of meds) assert(m.price>0 && (m.hp||m.shield||m.seconds)>0);
let cases=0;
for (const w of weapons) for (const a of armors) {
  assert(w.fireRate>0 && w.magSize>0 && w.damage>0 && w.maxDurability>0);
  assert(a.speedMod>0 && a.maxDurability>0 && a.dmgReduce<1);
  for (const [id,min,max] of [['easy',0,4],['normal',0,8],['hard',6,12],['extreme',10,14]]) {
    for (const dw of [0,1]) for (const da of [0,1]) {
      const score=gearScore(w.tier,a.tier,dw,da);
      const ok=(w.tier*dw+a.tier*da>=min && w.tier+a.tier<=max);
      assert.equal(!gearIssue(id,score,w.tier+a.tier),ok);
      cases++;
    }
  }
}
console.log(cases,'gear checks passed');
