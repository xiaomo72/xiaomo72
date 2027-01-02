// Check the same ID-to-art mapping used by legacy saves and public galleries.
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const read=path=>fs.readFileSync(__dirname+'/../'+path);
const source=['data','diva','honors','ui'].map(id=>read('src/'+id+'.js').toString()).join('\n')
  .replace('    inspectArt,exhibit,','    artCells,legacyMaterialArt,lootPicture,inspectArt,exhibit,');
const {app,items}=vm.runInNewContext(source+'\n;({app:App,items:LOOT_ITEMS})',{
  Image:class {},window:{addEventListener(){}},localStorage:{getItem(){return null}},
  QueenEdition:{id:'tide_queen_memento',is:()=>false,picture:()=>'',forDisplay:()=>null,owned:()=>null,numberName:x=>x?.name||'',serialBadge:()=>'',stopMotion(){},replay(){},limit:99}
});
const cells=new Set();
for(const item of items){
  const legacyMaterial=Object.hasOwn(app.legacyMaterialArt,item.id);
  const cell=legacyMaterial ? {svg:app.lootPicture(item,'thumb').match(/<svg[\s\S]*<\/svg>/)[0]} : app.artCells.get(item.id);
  assert.ok(cell,item.id);
  cells.add(JSON.stringify(cell));
  const legacy={...item,icon:'old-icon'};
  for(const mode of ['slot','thumb','lost','locked','large']){
    const html=app.lootPicture(legacy,mode);
    assert.match(html,/^<span /);
    assert.doesNotMatch(html,/old-icon|onclick/);
  }
  for(const mode of ['showcase','inspect']){
    assert.ok(app.lootPicture(legacy,mode).includes("App.inspectArt('"+item.id+"'"));
  }
}
assert.equal(cells.size,items.length);
assert.equal(app.artCells.size+Object.keys(app.legacyMaterialArt).length,items.length);
for(const id of ['songfish','corn_cob','tide_glass','silt_ring','shell_stub'])assert.ok(Object.hasOwn(app.legacyMaterialArt,id),id);
const html=read('index.html').toString();
for(const sheet of new Set([...app.artCells.values()].map(cell=>cell.sheet))){
  const bytes=read('src/loot/atlas-'+sheet+'.webp');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.equal(html.split('data:image/webp;base64,'+bytes.toString('base64')).length,2);
}
console.log('Distinct collectible illustrations:',cells.size);
