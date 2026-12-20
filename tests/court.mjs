// Isolated fixtures only. No production tokens, records or HTTP requests.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../fighter-worker.mjs';
const db=new DatabaseSync(':memory:');
for(const file of ['schema','guard'])db.exec(readFileSync(new URL('../cloudflare/'+file+'.sql',import.meta.url),'utf8'));
const prepare=(sql,args=[])=>({
  bind:(...params)=>prepare(sql,params),
  first:()=>db.prepare(sql).get(...args)||null,
  run:()=>({meta:db.prepare(sql).run(...args)})
});
const env={GAME_GUARD:'true',DB:{prepare,batch(stmts){
  db.exec('BEGIN');
  try{const results=stmts.map(q=>q.run());db.exec('COMMIT');return results;}
  catch(e){db.exec('ROLLBACK');console.error(e);throw e}
}},DUEL_LIMIT:{limit:()=>({success:true})}};
const origin='https://xiaomo72.cc.cd';
async function call(u,action,body={},status=200,source=origin){
 const result=await worker.fetch(new Request(origin+'/api/court',{method:'POST',
  headers:{Origin:source,'Content-Type':'application/json',Authorization:'Bearer t-'+u},
  body:JSON.stringify({action,...body})}),env);
 const data=await result.json();assert.equal(result.status,status,JSON.stringify(data));return data;
}
const fixture=(user)=>db.prepare("INSERT INTO players(username,pass_salt,pass_hash,token,save_json,updated_at) VALUES (?,'test','test',?,'{}',1)").run(user,'t-'+user);
const start=(u,revision=1,raids=0)=>call(u,'start',{revision,raids});
const advance=(u,out=true)=>db.prepare('UPDATE players SET updated_at=updated_at+1,kills=kills+1,extracts=extracts+?,save_json=json_set(save_json,\'$.stats.raids\',coalesce(json_extract(save_json,\'$.stats.raids\'),0)+1) WHERE username=?').run(+out,u);
const age=(u)=>db.prepare('UPDATE court_runs_v1 SET started=started-60000 WHERE username=?').run(u);
const claim=run=>({run,charm:true,memorial:true,seconds:50});
await call('visitor','status',{},401);
fixture('frozen');db.prepare('INSERT INTO guard_state(username,frozen) VALUES (?,1)').run('frozen');
await call('frozen','status',{},423);
fixture('solo');
await call('solo','status',{},403,'https://example.invalid');
await call('solo','start',{revision:0,raids:0},409);
const first=await start('solo');assert.equal(first.remaining,10);
const next=await start('solo');assert.notEqual(first.run,next.run);
await call('solo','defeat',{run:first.run},410);
age('solo');
await call('solo','finish',claim(next.run),409);
await call('solo','defeat',{run:next.run});advance('solo',false);
await call('solo','finish',claim(next.run),409);
const retry=await start('solo',2,1);
assert(retry.red&&!retry.charm&&!retry.edition);
age('solo');await call('solo','defeat',{run:retry.run});advance('solo');
const onlyCharm=await call('solo','finish',{...claim(retry.run),memorial:false});
assert(onlyCharm.charm&&!onlyCharm.edition);
assert.deepEqual(await call('solo','finish',claim(retry.run)),onlyCharm);
const contenders=[];
for(let i=1;i<=13;i++){
 const u='r'+i;fixture(u);const {run}=await start(u);age(u);
 await call('solo','defeat',{run},410);
 await call(u,'defeat',{run});advance(u);
 contenders.push([u,claim(run)]);
}
const results=await Promise.all(contenders.map(([u,c])=>call(u,'finish',c)));
assert.deepEqual(results.map(r=>r.edition).filter(Boolean).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10]);
assert(results.every(r=>r.charm&&r.red));
assert.equal((await call('solo','status')).remaining,0);
const owner=results.findIndex(r=>!!r.edition),u=contenders[owner][0],edition=results[owner].edition;
const last=await start(u,2,1);age(u);await call(u,'defeat',{run:last.run});advance(u);
assert.equal((await call(u,'finish',claim(last.run))).edition,edition);
assert.equal(db.prepare('SELECT count(*) AS n FROM court_awards_v1 WHERE edition IS NOT NULL').get().n,10);
console.log('PASS court sessions, frozen/guest, failed extraction, retries, partial pickup, 13 concurrent finishes, 10 serials, account limits.');
db.close();
