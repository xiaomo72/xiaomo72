const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const mem=new DatabaseSync(':memory:');
mem.exec(read('cloudflare/schema.sql'));mem.exec(read('cloudflare/guard.sql'));mem.exec(read('cloudflare/guard.sql'));
function wrapper(sql,args=[]){
 const stmt=()=>mem.prepare(sql);
 return {bind:(...a)=>wrapper(sql,a),all:async()=>({results:stmt().all(...args)}),
 first:async()=>stmt().get(...args)||null,run:async()=>{const r=stmt().run(...args);return {meta:{changes:r.changes}}}};
}
const origin='https://guard.invalid',allowed={limit:async()=>({success:true})};
const env={DB:{prepare:wrapper},GAME_GUARD:'true',ADMIN_ORIGIN:origin,ADMIN_ISSUER:'https://example.cloudflareaccess.com',
 ADMIN_SUB:'owner_fixture',ADMIN_USERNAME:'222',ADMIN_AUD:'a'.repeat(64),AUTH_LIMIT:allowed,WRITE_LIMIT:allowed,READ_LIMIT:allowed};
const cx={URLSearchParams,AbortSignal,URL,Request,Response,TextEncoder,TextDecoder,crypto:globalThis.crypto,console,atob,btoa};
vm.runInNewContext(read('cloudflare/worker.js').replace('export default {','globalThis.worker={')+';globalThis.identity=SelfGrants;globalThis.prices=basePrices',cx);
const catalog=vm.runInNewContext(read('src/data.js')+';LOOT_ITEMS');
assert.deepEqual({...cx.prices},Object.fromEntries(catalog.map(it=>[it.id,it.value])));
const call=(path,body,token)=>cx.worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body&&JSON.stringify(body)}),env);
const path='/admin/ops/data';
async function ok(response){const r=await response,data=await r.json();assert.equal(r.status,200,JSON.stringify(data));return data}
(async()=>{
 assert.equal((await call('/admin/ops')).status,403);
 const register=username=>call('/api/auth',{mode:'register',username,password:'local-fixture',saveData:{money:99}});
 assert.equal((await register('222')).status,409);
 mem.prepare("INSERT INTO players(username,pass_salt,pass_hash,token,save_json,updated_at) VALUES('222','','','fixture','{}',1)").run();
 const a=await ok(register('local_demo'));assert.equal(a.saveData.money,15000);
 assert.equal((await call(path,null,a.token)).status,403);
 // Local test double only. The deployed Worker verifies Cloudflare Access.
 cx.identity.verifyAccess=async()=>env.ADMIN_SUB;
 assert.equal((await call('/admin/ops')).status,200);
 const info=async()=>(await ok(call(path+'?user=local_demo'))).row;
 const op=async(kind,amount=0)=>{const {version,updated_at}=await info();return {id:crypto.randomUUID(),username:'local_demo',version,updated_at,kind,amount,reason:'local QA'}};
 const save=(saveData,expectedUpdatedAt=a.updatedAt)=>call('/api/save',{saveData,expectedUpdatedAt},a.token);
 const s=a.saveData;
 assert.equal((await save({...s,money:17000})).status,422);
 assert.equal((await save({...s,offlineOnly:true})).status,422);
 const drop={uid:'stash_demo',id:'gold_whale',value:185000};
 const raid={...s,stats:{raids:1,extracts:1,kills:10,bestRun:185000},stash:[drop]};
 assert.equal((await save({...raid,stash:[drop,drop]})).status,422);
 const one=await ok(save(raid));assert.equal((await save(raid)).status,409);
 const sold={...raid,stash:[],money:200000};
 await ok(save(sold,one.updatedAt));
 const pay=await op('credit',30000);
 await ok(call(path,pay));assert.equal((await call(path,pay)).status,409);
 assert.equal((await info()).money,230000);
 assert.equal((await call(path,{...pay,username:'222'})).status,400);
 assert.equal((await call(path,await op('credit',10000001))).status,400);
 const board=async(token)=>(await ok(call('/api/leaderboard',null,token)));
 assert.equal((await board(a.token)).me.username,'local_demo');
 assert.equal((await board()).me,null);
 await ok(call(path,await op('freeze')));
 assert.equal((await save(sold)).status,423);
 assert.equal((await board()).list.length,1);
 await ok(call(path,await op('unfreeze')));
 await ok(call(path,await op('hide')));assert.equal((await board(a.token)).me.unranked,true);
 await ok(call(path,await op('show')));assert.equal((await board()).list.length,2);
 const data=await ok(call('/api/load',null,a.token));
 await ok(save({...data.saveData,stats:{...raid.stats,raids:2,kills:530}},data.updatedAt));
 assert.equal((await info()).review,1);assert.equal((await board(a.token)).me.unranked,true);
 await ok(call(path,await op('clear')));assert.equal((await info()).review,0);
 assert.equal(mem.prepare('SELECT count(*) n FROM guard_history').get().n,4);
 assert.equal(mem.prepare('SELECT count(*) n FROM guard_backup').get().n,1);
 assert.equal(mem.prepare('SELECT count(*) n FROM guard_ops').get().n,6);
 env.ADMIN_USERNAME='other';assert.equal((await call(path)).status,403);
 env.TURNSTILE_SECRET='fixture';env.TURNSTILE_HOST='guard.invalid';env.TURNSTILE_SITE_KEY='fixture';
 assert.equal((await register('needs_proof')).status,403);
 cx.fetch=async()=>Response.json({action:'register',success:true,hostname:'guard.invalid'});
 await ok(call('/api/auth',{mode:'register',username:'proof_ok',password:'fixture',proof:'fixture'}));
 env.AUTH_LIMIT={limit:async()=>({success:false})};assert.equal((await register('limited')).status,429);
 console.log('Guard: local D1, admin gate, revision, ledger, compensation, freeze, leaderboard and limits passed');
})().catch(e=>{console.error(e);process.exitCode=1});
