// node tests/rename.cjs — 用模拟本地存档验证改名付款与失败回滚。
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const source=['data','ui'].map(id=>fs.readFileSync(__dirname+'/../src/'+id+'.js','utf8')).join('\n');
function client(money) {
  let stored={money,heroPicked:true},writes=0;
  const fields={renameDialog:{open:true,close(){this.open=false;}}};
  const net={myName:'蓝鲸',setName(name){this.myName=name;}};
  const storage={getItem:()=>JSON.stringify(stored),setItem(k,v){
    if(storage.fail) throw Error('full');
    stored=JSON.parse(v);
    writes++;
  }};
  const app=vm.runInNewContext(source+'\nApp',{
    window:{addEventListener(){}},localStorage:storage,Net:net,
    document:{getElementById:id=>id==='toastWrap'?null:(fields[id]??={})},
    SFX:{uiClick(){}},RaidEngine:{isRunning:()=>false},DuoQueue:{busy:()=>false}
  });
  return {fields,storage,net,save:()=>stored,writes:()=>writes,
    rename(value){fields.playerNameInput={value};app.changePlayerName();}};
}
const poor=client(87999);
poor.rename('白鲸');
assert.equal(poor.writes(),0);
const c=client(88000);
for (const value of ['  ','蓝鲸 ','1234567890123','\u200b','<>']) c.rename(value);
assert.equal(c.writes(),0);
c.storage.fail=true;
c.rename('白鲸');
assert.equal(c.net.myName,'蓝鲸');
assert.equal(c.save().money,88000);
c.storage.fail=false;
c.rename(' 白鲸🐳 ');
c.rename('第二次');
assert.equal(c.writes(),1);
assert.equal(c.net.myName,'白鲸🐳');
assert.equal(c.save().nickname,c.net.myName);
assert.equal(c.save().money,0);
const rich=client(200000);
rich.rename('星海');
rich.rename('波浪');
assert.equal(rich.save().money,112000);
assert.equal(rich.fields.renamePay.textContent,'确认支付 ¥88,000 改名');
const uiText=fs.readFileSync(__dirname+'/../src/ui.js','utf8');
assert(!/改名\s*·\s*5万|支付\s*5\s*万|扣除\s*5\s*万/.test(uiText),'ui.js 不得残存写死的 5 万改名文案');
console.log('rename tests passed');
