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
 for(const enabled of ['true','false']){
  for(const route of ['leaderboard?by=wealth','auth','save','load','presence','corn/redeem','gallery','arrivals','health']){
   const method=['auth','save','presence','corn/redeem'].includes(route)?'POST':'GET';
   const res=await cx.worker.fetch(new Request(origin+'/api/'+route,{method:'OPTIONS',headers:{
     Origin:'https://xiaomo72.cc.cd','Access-Control-Request-Method':method,
     'Access-Control-Request-Headers':'authorization,content-type'
   }}),{GAME_GUARD:enabled});
   assert.equal(res.status,204,route);
   assert.equal(await res.text(),'');
   assert.equal(res.headers.get('access-control-allow-origin'),'*');
   assert(res.headers.get('access-control-allow-methods').includes(method));
   assert.match(res.headers.get('access-control-allow-headers'),/Content-Type, Authorization/i);
  }
 }
 assert.equal((await call('/admin/ops')).status,404);
 const register=username=>call('/api/auth',{mode:'register',username,password:'local-fixture',saveData:{money:99}});
 assert.equal((await register('222')).status,409);
 mem.prepare("INSERT INTO players(username,pass_salt,pass_hash,token,save_json,updated_at) VALUES('222','','','fixture','{}',1)").run();
 const a=await ok(register('local_demo'));assert.equal(a.saveData.money,15000);
 assert.equal((await call(path,null,a.token)).status,404);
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
 const board=async(token)=>(await ok(call('/api/leaderboard',null,token)));
 assert.equal((await board(a.token)).me.username,'local_demo');
 assert.equal((await board()).me,null);
 const data=await ok(call('/api/load',null,a.token));
 await ok(save({...data.saveData,stats:{...raid.stats,raids:2,kills:530}},data.updatedAt));
 assert.equal(mem.prepare("SELECT review FROM guard_state WHERE username=?").get("local_demo").review,1);assert.equal((await board(a.token)).me.unranked,true);
 assert.equal(mem.prepare('SELECT count(*) n FROM guard_history').get().n,3);
 assert.equal(mem.prepare('SELECT count(*) n FROM guard_backup').get().n,1);
 const latest=await ok(call('/api/load',null,a.token));
 const fish=Array.from({length:66},(_,i)=>({uid:'cat_100_cat_cnt_1_'+i,id:'songfish',value:1000}));
 const cat={...latest.saveData,stash:fish};
 const reward=await ok(save(cat,latest.updatedAt));
 const spent=await ok(save(latest.saveData,reward.updatedAt));
 assert.equal((await save(cat,spent.updatedAt)).status,409);
 const legacy={...latest.saveData,stash:[drop,drop]};
 assert(cx.validSave(legacy,legacy));
 assert(cx.validSave({...legacy,stash:[drop],money:legacy.money+drop.value},legacy));
 assert(!cx.validSave({...legacy,stash:[drop,drop,drop]},legacy));
 env.AUTH_LIMIT={limit:async()=>({success:false})};assert.equal((await register('limited')).status,429);
 console.log('Guard: local D1, admin gate, revision, ledger, legacy inventory, receipts, leaderboard and limits passed');
})().catch(e=>{console.error(e);process.exitCode=1});
