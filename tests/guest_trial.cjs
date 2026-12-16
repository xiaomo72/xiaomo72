// node tests/guest_trial.cjs — 用可控单调时钟测真实 20 分钟，不可配置生产时长。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=fs.readFileSync(__dirname+'/../src/trial.js','utf8');
let now=0,blocked=false;
const db=new Map();
const localStorage={
  getItem:k=>db.get(k)??null,
  setItem:(k,v)=>{if(blocked) throw Error('storage unavailable');db.set(k,String(v));},
};
const create=()=>vm.runInNewContext(js+'\ncreateGuestTrial()', {localStorage,performance:{now:()=>now}});
let t=create();
assert.equal(t.read().text,'20:00');
now+=24*60*60*1000;
assert.equal(t.read().remaining,1200000); // lobby
assert.equal(t.check().failed,false);
t.start(true);now+=19900;t.stop();now+=350;
assert.equal(t.status().remaining,1180100); // no result screen or settlement charge
const second=create();
assert.equal(second.read().remaining,1180100); // reload
second.start(true);now+=100;second.visibility(false);now+=900000;
assert.equal(second.tick().remaining,1180000);
second.visibility(true);now+=880000;
assert.equal(second.tick().text,'05:00');
now+=240000;assert.equal(second.tick().text,'01:00');
const later=create();later.check();later.start(true);
now+=45000;later.tick();second.read();
assert.equal(second.status().text,'00:15');
assert.equal(later.status().remaining,15000); // simultaneous tabs share time
now+=14999;
assert.equal(second.tick().remaining,1);
assert.equal(second.status().text,'00:01');
assert.equal(second.status().expired,false);
now+=1;
assert.equal(second.tick().expired,true);
assert.equal(second.status().text,'00:00');
assert.equal(later.read().expired,true);
later.stop();second.stop();
now+=86400000;
assert.equal(create().check().expired,true);
assert.equal(t.check().expired,true);
assert.equal(db.get(t.key),'1200000');
assert.deepEqual([...db.keys()],[t.key]);
db.clear();blocked=true;
assert.equal(create().check().failed,true);
blocked=false;
let x=create();x.check();x.start(true);now+=670;
assert.equal(x.visibility(false).remaining,1199330);
assert.equal(create().read().remaining,1199330);
x.visibility(true);blocked=true;now+=1100;
assert.equal(x.tick().failed,true);
blocked=false;x.stop();
assert.equal(create().read().remaining,1198230);
db.set(x.key,'corrupt');
assert.equal(create().read().failed,true);
console.log('Guest trial: 20:00 boundary, reminders, lobby/background, reload, parallel tabs, day rollover, failed storage OK');
