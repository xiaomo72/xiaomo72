const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const mem=new DatabaseSync(':memory:');
const schema=fs.readFileSync(__dirname+'/../cloudflare/schema.sql','utf8');
const old=schema.replace(',\n  corn_cash_claimed_at INTEGER NOT NULL DEFAULT 0','');
mem.exec(old);
function wrapper(sql,args=[]){
 const run=()=>mem.prepare(sql).run(...args);
 return {bind:(...a)=>wrapper(sql,a),all:async()=>({results:mem.prepare(sql).all(...args)}),
   first:async()=>mem.prepare(sql).get(...args)||null,run:async()=>{const r=run();return {meta:{changes:r.changes}}}};
}
const env={DB:{prepare:wrapper}};
const at=Date.UTC(2026,11,17,14),end=at+3600000;
const monday=Date.UTC(2026,11,20,16), nextOpen=Date.UTC(2026,11,21,14);
let time=at-1;
class Clock extends Date{static now(){return time}}
const src=fs.readFileSync(__dirname+'/../cloudflare/worker.js','utf8').replace('export default {','globalThis.worker = {');
const cx={Date:Clock,URL,Request,Response,TextEncoder,crypto:globalThis.crypto,console};
vm.runInNewContext(src,cx);
const call=(path,user,body)=>cx.worker.fetch(new Request('https://test.invalid'+path,{
 method:'POST',headers:user?{'Authorization':'Bearer token_'+user}:{},
 body:body===undefined?undefined:JSON.stringify(body)
}),env,undefined);
function items(n){return Array.from({length:n},(_,i)=>({id:'corn_cob',uid:'cob_'+i,value:1000,rarity:'common'}))}
const one=items(200).concat({id:'corn_cob',uid:'exhibition',value:1000,exhibited:true},{id:'songfish',uid:'fish',value:1000});
const dup=items(99).concat({id:'corn_cob',uid:'cob_0',value:1000},{id:'corn_cob',uid:'exhibition',value:1000,exhibited:true});
const initial={money:400,stash:one,stats:{},equipped:{skinId:'azure',cornCharm:true}};
function setup(who,save){mem.prepare('INSERT INTO players(username,pass_salt,pass_hash,token,save_json,money,updated_at) VALUES(?,?,?,?,?,?,?)').run(who,'salt-test','hash-test','token_'+who,JSON.stringify(save),save.money,at-50)}
function get(who){return mem.prepare('SELECT save_json,money,updated_at,corn_cash_claimed_at FROM players WHERE username=?').get(who)}
(async()=>{
setup('simulated_a',initial);setup('simulated_b',{...initial,stash:dup});setup('simulated_c',initial);
setup('simulated_launch',initial);setup('simulated_post_launch',initial);
const path='/api/corn/redeem';
time=Date.UTC(2026,11,16,8);
assert.equal((await call(path,'simulated_launch')).status,200);
time=Date.UTC(2026,11,16,15);
assert.equal((await call(path,'simulated_post_launch')).status,403);
time=at-1;
assert.equal((await call(path,null)).status,401);
assert.equal((await call(path,'simulated_a')).status,403);
assert.equal(get('simulated_a').money,400);
time=at;
assert.equal((await call(path,'simulated_b')).status,409);
const a=await Promise.all([call(path,'simulated_a'),call(path,'simulated_a')]);
for(const r of a)assert.equal(r.status,200);
const receipts=await Promise.all(a.map(x=>x.json()));
assert.equal(receipts.filter(x=>!x.alreadyClaimed).length,1);
assert.equal(receipts.filter(x=>x.alreadyClaimed).length,1);
let row=get('simulated_a');
assert.equal(row.money,1000400);
assert.equal(row.corn_cash_claimed_at,at);
const save=JSON.parse(row.save_json);
assert.equal(save.stash.length,102);
assert.equal(save.stash.filter(i=>i.id==='corn_cob'&&!i.exhibited).length,100);
assert.equal(save.stash.some(i=>i.uid==='exhibition'),true);
assert.equal(save.stash.some(i=>i.uid==='fish'),true);
assert.equal((await call('/api/save','simulated_a',{saveData:initial,expectedUpdatedAt:at-50})).status,409);
assert.equal(get('simulated_a').money,1000400);
assert.equal((await call('/api/save','simulated_a',{saveData:{...save,cornCashClaimedAt:0},expectedUpdatedAt:row.updated_at,requireRevision:true})).status,200);
assert.equal(JSON.parse(get('simulated_a').save_json).cornCashClaimedAt,at);
time=end;assert.equal((await call(path,'simulated_c')).status,403);
assert.equal(get('simulated_c').money,400);
time=at+86400000;const replay=await (await call(path,'simulated_a')).json();
assert.equal(replay.alreadyClaimed,true);assert.equal(replay.saveData.money,1000400);
time=monday-1;assert.equal((await (await call(path,'simulated_a')).json()).alreadyClaimed,true);
time=monday;assert.equal((await call(path,'simulated_a')).status,403);
assert.equal(get('simulated_a').money,1000400,'reset renews eligibility, not a free grant');
time=nextOpen-1;assert.equal((await call(path,'simulated_a')).status,403);
time=nextOpen;
const b=await Promise.all([call(path,'simulated_a'),call(path,'simulated_a')]);
for(const r of b)assert.equal(r.status,200);
const again=await Promise.all(b.map(x=>x.json()));
assert.equal(again.filter(x=>!x.alreadyClaimed).length,1);
let newRow=get('simulated_a');
assert.equal(newRow.money,2000400);
assert.equal(newRow.corn_cash_claimed_at,nextOpen);
assert.equal(JSON.parse(newRow.save_json).stash.filter(i=>i.id==='corn_cob'&&!i.exhibited).length,0);
assert.equal((await call('/api/save','simulated_a',{saveData:save,expectedUpdatedAt:row.updated_at})).status,409);
assert.equal(get('simulated_a').corn_cash_claimed_at,nextOpen);
console.log('Corn cash: local SQLite legacy migration, auth, 22/23 boundaries, 100 distinct materials, atomic +1M, same-week replay, Monday UTC+8 rollover, concurrent next-week claim and stale save protected');
})().catch(e=>{console.error(e);process.exitCode=1});
