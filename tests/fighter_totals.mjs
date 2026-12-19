// node tests/fighter_totals.mjs [path/to/baseline/fighter-worker.mjs]
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
db.exec(`CREATE TABLE players(username TEXT PRIMARY KEY,save_json TEXT,token TEXT);
CREATE TABLE guard_state(username TEXT PRIMARY KEY,hidden INTEGER,review INTEGER,frozen INTEGER);
CREATE TABLE fighter_games(id TEXT PRIMARY KEY, started INTEGER NOT NULL, paired INTEGER,a0 INTEGER,a1 INTEGER,firstVote INTEGER,ended INTEGER,credited INTEGER,p0 TEXT,p1 TEXT,v0 INTEGER,v1 INTEGER);
CREATE INDEX fighter_games_end ON fighter_games(ended);
CREATE INDEX fighter_games_started ON fighter_games(started);
INSERT INTO guard_state VALUES('u7',1,0,0),('u9',0,1,0),('u11',0,0,1);`);
const users=200;
for(let i=0;i<users;i++)db.prepare('INSERT INTO players VALUES(?,?,?)').run('u'+i,JSON.stringify({nickname:'玩家'+i,stash:'x'.repeat(512)}),'token'+i);
const add=db.prepare('INSERT INTO fighter_games(id,started,p0,p1,v0,v1,ended,credited) VALUES(?,0,?,?,?,?,1,?)');
db.exec('BEGIN');
for(let i=0;i<50000;i++)add.run(String(i),'u'+i%users,'u'+(i+17)%users,i%3,i%3,i%11?1:0);
db.exec('COMMIT');
const prepare=(sql,args=[])=>({bind:(...a)=>prepare(sql,a),first:()=>db.prepare(sql).get(...args),run:()=>db.prepare(sql).run(...args),all:()=>({results:db.prepare(sql).all(...args)})});
const env={GAME_GUARD:'true',DUEL_LIMIT:{limit:()=>({success:true})},DB:{prepare,batch:async a=>{
 db.exec('BEGIN');try{const out=a.map(x=>x.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}
}}};
const load=(path,suffix='')=>import('data:text/javascript;base64,'+Buffer.from(readFileSync(path,'utf8')+'\n//'+suffix).toString('base64')).then(m=>m.default);
const get=async(w,t=199)=>{
 const r=await w.fetch(new Request('https://xiaomo72.cc.cd/api/fighter/rank',{headers:{authorization:'Bearer token'+t}}),env);
 assert.equal(r.status,200);return r.json()
};
const prior=process.argv[2]?await load(process.argv[2]):null;
const expected=prior?await get(prior):null;
// Fail midway, verify rollback and serve historical results without losing scores.
const normal=env.DB.batch;
let attempts=0;
env.DB.batch=statements=>{attempts++;return normal([...statements,prepare('SELECT * FROM invalid_test_table')])};
const fallback=await load('fighter-worker.mjs','failure');
const backup=await get(fallback);
assert.deepEqual(await get(fallback),backup);
assert.equal(attempts,1);
assert.equal(db.prepare("SELECT 1 FROM sqlite_master WHERE name='fighter_meta'").get(),undefined);
env.DB.batch=normal;
const w=await load('fighter-worker.mjs');
const concurrent=await Promise.all([get(w),get(await load('fighter-worker.mjs','second'))]);
const live=concurrent[0];
assert.deepEqual(live,concurrent[1]);
assert.deepEqual(backup,live);
if(expected)assert.deepEqual(live,expected);
assert.equal(live.rows.length,50);
assert.equal((await get(w,7)).mine,null);
assert.deepEqual(await get(await load('fighter-worker.mjs','cold')),live);
const verify=()=>assert.deepEqual(db.prepare('SELECT * FROM fighter_totals_v1 ORDER BY username').all(),db.prepare(`WITH played AS (
 SELECT p0 AS username,v0 AS r FROM fighter_games WHERE credited=1 UNION ALL SELECT p1,CASE v1 WHEN 2 THEN 2 ELSE 1-v1 END FROM fighter_games WHERE credited=1)
 SELECT username,count(*) games,sum(r=0) wins,sum(r=1) losses,sum(r=2) draws,sum(CASE r WHEN 0 THEN 3 WHEN 2 THEN 1 ELSE 0 END) points FROM played GROUP BY username ORDER BY username`).all());
verify();
add.run('new','u1','u2',2,2,null);
for(const q of ['UPDATE fighter_games SET credited=1','UPDATE fighter_games SET credited=1','UPDATE fighter_games SET credited=0','UPDATE fighter_games SET credited=1','DELETE FROM fighter_games']){
 db.exec(q+" WHERE id='new'");verify()
}
if(prior)for(const worker of [prior,w]){
 const start=performance.now();
 for(let i=0;i<10;i++)assert.deepEqual(await get(worker),live);
 console.log(worker===prior?'before':'after', ((performance.now()-start)/10).toFixed(2),'ms/request');
}
console.log('PASS backfill, hidden users, replay, reversal, cold restart, 50000 games');
