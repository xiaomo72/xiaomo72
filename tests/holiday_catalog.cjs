const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const db=vm.runInNewContext(fs.readFileSync(__dirname+'/../src/data.js','utf8')+'\n;({skins:SKINS,byId:SKIN_BY_ID,heroes:HEROES})');
const holiday=db.skins.filter(s=>s.holiday),original=db.skins.filter(s=>!s.holiday);
assert.equal(holiday.length,4);
assert.equal(new Set(holiday.map(s=>s.heroId)).size,4);
assert.equal(new Set(db.skins.map(s=>s.id)).size,db.skins.length);
for(const s of holiday){
  const base=db.byId[s.baseSkinId];
  assert(base && base.heroId===s.heroId && !base.holiday);
  assert.equal(s.frame,base.frame);
  assert.equal(s.price,3060000);
}
for(const s of original)assert.equal(s.price,s.id==='diva'?200000000:db.heroes.some(h=>h.defaultSkin===s.id)?0:1280000);
console.log('Four Christmas skins: exact 3,060,000 price, original hero, existing prices unchanged');
