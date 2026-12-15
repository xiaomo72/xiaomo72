// node 22.13+ tests/leaderboard.cjs — 用 SQLite 运行实际 Worker 排行榜查询。
const {DatabaseSync}=require('node:sqlite');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const db=new DatabaseSync(':memory:');
const env={DB:{prepare(sql){
  const s=db.prepare(sql);
  return {run:()=>s.run(),all:()=>({results:s.all()})};
}}};
(async()=>{
  const src=fs.readFileSync(__dirname+'/../cloudflare/worker.js','utf8');
  const worker=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
  const get=async path=>(await worker.fetch(new Request('https://test.invalid/api/'+path),env)).json();
  assert((await get('health')).dbReady);
  const insert=db.prepare(`INSERT INTO players
    (username,pass_salt,pass_hash,token,save_json,total_wealth,best_run,discovered_count,updated_at)
    VALUES (?,'','','',?,?,?,?,0)`);
  insert.run('alpha',JSON.stringify({nickname:'灯塔🐳',stash:['private']}),300,40,10);
  insert.run('beta',JSON.stringify({nickname:'灯塔🐳'}),200,80,20);
  insert.run('old','{}',100,0,30);
  insert.run('broken','invalid',10,1,1);
  for (const [by,first] of [['wealth','alpha'],['bestRun','beta'],['discovered','old']]) {
    const {list}=await get('leaderboard?by='+by);
    assert.equal(list[0].username,first);
    assert.equal(list.filter(r=>r.nickname==='灯塔🐳').length,2);
    assert.equal(list.find(r=>r.username==='old').nickname,'old');
    assert.equal(list.find(r=>r.username==='broken').nickname,'broken');
    assert(!JSON.stringify(list).includes('private'));
  }
  db.prepare("UPDATE players SET save_json=? WHERE username='alpha'").run('{"nickname":"新名字"}');
  assert.equal((await get('leaderboard')).list[0].nickname,'新名字');
  console.log('leaderboard nickname tests passed');
})().catch(err=>{console.error(err.message);process.exitCode=1});
