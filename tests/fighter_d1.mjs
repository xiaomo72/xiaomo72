import {Miniflare} from 'miniflare';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const mf=new Miniflare({modules:true,script:readFileSync('fighter-worker.mjs','utf8'),compatibilityDate:'2026-01-01',bindings:{GAME_GUARD:'true'},d1Databases:['DB'],ratelimits:{DUEL_LIMIT:{namespace_id:'7216',simple:{limit:120,period:60}}}});
try{
const db=await mf.getD1Database('DB');
for(const q of [
 'CREATE TABLE players(username TEXT PRIMARY KEY,save_json TEXT,token TEXT)',
 "INSERT INTO players VALUES('a','{}','a'),('b','{}','b')",
 'CREATE TABLE guard_state(username TEXT PRIMARY KEY,hidden INTEGER,frozen INTEGER,review INTEGER)',
 'CREATE TABLE fighter_games(id TEXT PRIMARY KEY,started INTEGER,paired INTEGER,a0 INTEGER,a1 INTEGER,firstVote INTEGER,ended INTEGER,credited INTEGER,p0 TEXT,p1 TEXT,v0 INTEGER,v1 INTEGER)',
 "INSERT INTO fighter_games(id,started,ended,p0,p1,v0,v1,credited) VALUES('old',1,2,'a','b',2,2,1)"
])await db.prepare(q).run();
const origin='https://xiaomo72.cc.cd',url=origin+'/api/fighter/rank';
const get=async()=>{let r=await mf.dispatchFetch(url);let j=await r.json();assert.equal(r.headers.get('X-Duel-Read'),'totals-v1');assert(r.ok);return j.rows};
const id='a'.repeat(32);
async function send(op,side){
 const r=await mf.dispatchFetch(url,{method:'POST',headers:{Origin:origin,Authorization:'Bearer '+(side?'b':'a'),'Content-Type':'application/json'},body:JSON.stringify({id,op,side,mode:'online',winner:0})});
 const j=await r.json();assert(j.ok,JSON.stringify(j));return j;
}
const snapshots=await Promise.all([get(),get(),get()]);
for(const list of snapshots)assert.deepEqual(list.map(x=>x.points),[1,1]);
const both=op=>Promise.all([send(op,0),send(op,1)]);
await both('join');
await new Promise(r=>setTimeout(r,2200));await both('active');
await new Promise(r=>setTimeout(r,8500));
await Promise.all([both('finish'),both('finish')]);
assert.deepEqual((await get()).map(r=>[r.games,r.points]),[[2,4],[2,1]]);
await db.prepare('UPDATE fighter_games SET credited=0 WHERE id=?').bind(id).run();
assert.deepEqual((await get()).map(x=>x.points),[1,1]);
console.log('PASS D1 concurrent migration, simultaneous seats, duplicate finish, rollback');
}finally{await mf.dispose()}
