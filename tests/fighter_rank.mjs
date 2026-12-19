import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
db.exec("CREATE TABLE players(username TEXT PRIMARY KEY,save_json TEXT,token TEXT);INSERT INTO players VALUES('a','{\"nickname\":\"甲\"}','aaa'),('b','{\"nickname\":\"乙\"}','bbb'),('c','丙','ccc');");
db.exec('CREATE TABLE guard_state(username TEXT,hidden INTEGER,review INTEGER,frozen INTEGER);');
const env={GAME_GUARD:'true',DUEL_LIMIT:{limit:()=>({success:true})},DB:{batch:async a=>a.map(x=>x.bind().run()),prepare(sql){return {bind(...args){let s=db.prepare(sql);return {first:()=>s.get(...args),run:()=>s.run(...args),all:()=>({results:s.all(...args)})}}}}}};
const src=readFileSync('fighter-worker.mjs','utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(src+'\nexport {fighterRank}').toString('base64'));
let t=Date.now();Date.now=()=>t;
async function req(token,op,side,winner,n=1,mode='online'){
 const r=await worker.fetch(new Request('https://xiaomo72.cc.cd/api/fighter/rank',{headers:token?{Origin:"https://xiaomo72.cc.cd",Authorization:'Bearer '+token}:{},method:op?'POST':'GET',body:op?JSON.stringify({id:String(n).padStart(32,'0'),mode,side,op,winner}):undefined}),env);
 return await r.json()
}
for(const mode of ['cpu','local','training'])assert.equal((await req('aaa','join',0,0,1,mode)).ok,false)
assert.equal((await req('wrong','join',0)).ok,false)
for(let n=1;n<=4;n++){
 await req('aaa','join',0,0,n);assert(!(await req('aaa','join',1,0,n)).ok);
 await req('bbb','join',1,0,n);t+=3000;await req('aaa','active',0,0,n);await req('bbb','active',1,0,n);t+=17000;
 assert(!(await req('ccc','finish',1,0,n)).ok);
 await req('aaa','finish',0,n%3,n);
 if(n!==4)await req('bbb','finish',1,n===3?1:n%3,n);
 await req('aaa','finish',0,n%3,n)
}
let a=await req('aaa'),b=await req('bbb');
assert.deepEqual([a.mine.games,a.mine.points,a.mine.losses,a.mine.draws,b.mine.wins,b.mine.pos,b.mine.points],[2,1,1,1,1,1,4]);
assert.equal((await req('')).rows.length,2);
console.log('PASS',a.rows)
async function play(n,reverse=false,ms=15000,missing=false){
 const x=reverse?'bbb':'aaa',y=reverse?'aaa':'bbb';
 await req(x,'join',0,0,n);await req(y,'join',1,0,n);t+=2500;
 await req(x,'active',0,0,n);if(!missing)await req(y,'active',1,0,n);
 t+=ms;await req(x,'finish',0,0,n);
 return req(y,'finish',1,0,n)
}
assert((await play(5,false,3000)).rejected);
assert((await play(6,false,15000,true)).rejected);
for(let i=7;i<=9;i++)assert((await play(i,true)).counted);
assert((await play(10)).rejected);
assert.equal((await req('aaa')).mine.games,5);
t+=86400001;
assert((await play(11)).counted);
db.exec("INSERT INTO guard_state VALUES ('a',0,0,1)");
assert.equal((await req('aaa')).mine,null);
assert(!(await req('aaa','join',0,0,12)).ok);
console.log('PASS: short, idle, swapped seats, cap, reset, frozen')
db.exec('DELETE FROM guard_state');
t+=86400001;
for(const n of [100,101]){
 await req('aaa','join',0,0,n);await req('bbb','join',1,0,n);
 t+=3000;await req('aaa','active',0,0,n);await req('bbb','active',1,0,n)
}
t+=11000;
for(const n of [101,100]){
 await req('aaa','finish',0,0,n);
 assert.equal(!!(await req('bbb','finish',1,0,n)).counted,n===101)
}
for(let i=0;i<29;i++)db.prepare('INSERT INTO fighter_games(id,started,p0,p1,v0,v1,credited,ended) VALUES (?,?,?,?,0,0,1,?)').run('g'+i,t-190000,'a','u'+i,t-120000);
t+=3000;assert((await play(102)).rejected);
console.log('PASS overlap and hourly limit')
