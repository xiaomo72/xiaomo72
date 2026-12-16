// node 22.13+ tests/leaderboard.cjs — 用 SQLite 运行实际 Worker 排行榜查询（含 Top 20 限制与本人排名）。
const {DatabaseSync}=require('node:sqlite');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const db=new DatabaseSync(':memory:');
const env={DB:{prepare(sql){
  const s=db.prepare(sql);
  const wrap=(params=[])=>({
    run:()=>s.run(...params),
    all:()=>({results:s.all(...params)}),
    first:()=>s.get(...params)||null,
    bind:(...p)=>wrap(p),
  });
  return wrap();
}}};
(async()=>{
  const src=fs.readFileSync(__dirname+'/../cloudflare/worker.js','utf8');
  const worker=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
  const get=async (path,token='')=>{
    const headers=token?{Authorization:'Bearer '+token}:{};
    return (await worker.fetch(new Request('https://test.invalid/api/'+path,{headers}),env)).json();
  };
  assert((await get('health')).dbReady);
  const insert=db.prepare(`INSERT INTO players
    (username,pass_salt,pass_hash,token,save_json,total_wealth,best_run,discovered_count,updated_at,last_seen_at)
    VALUES (?,'','',?,?,?,?,?,?,?)`);
  insert.run('alpha','tok_alpha',JSON.stringify({nickname:'灯塔🐳',stash:['private']}),30000,4000,10,1000,1000);
  insert.run('beta','tok_beta',JSON.stringify({nickname:'灯塔🐳'}),20000,8000,20,2000,2000);
  insert.run('old','tok_old','{}',10000,0,30,3000,3000);
  insert.run('broken','tok_broken','invalid',10,1,1,500,500);
  for (const [by,first] of [['wealth','alpha'],['bestRun','beta'],['discovered','old'],['active','old']]) {
    const res=await get('leaderboard?by='+by);
    const {list}=res;
    assert.equal(res.limit,20);
    assert.equal(res.totalCount,4);
    assert.equal(res.me,null);
    assert.equal(list[0].username,first);
    assert.equal(list.filter(r=>r.nickname==='灯塔🐳').length,2);
    assert.equal(list.find(r=>r.username==='old').nickname,'old');
    assert.equal(list.find(r=>r.username==='broken').nickname,'broken');
    assert(!JSON.stringify(list).includes('private'));
  }
  db.prepare("UPDATE players SET save_json=? WHERE username='alpha'").run('{"nickname":"新名字"}');
  assert.equal((await get('leaderboard')).list[0].nickname,'新名字');

  // 写入更多玩家至 26 人，验证四大榜均限制前 20 名且返回本人精确排名
  for (let i=1;i<=22;i++) {
    const u='p'+String(i).padStart(2,'0');
    insert.run(u,'tok_'+u,JSON.stringify({nickname:'特工'+i}), 1000+i*100, 100+i*50, i%25, 4000+i*10, 4000+i*10);
  }
  for (const by of ['wealth','bestRun','discovered','active']) {
    const anon=await get('leaderboard?by='+by);
    assert.equal(anon.list.length,20,`${by} 榜必须限制为前 20 名`);
    assert.equal(anon.totalCount,26);
    assert.equal(anon.me,null);
  }

  // alpha 在总资产榜排第 1（前 20 内）
  const topRes=await get('leaderboard?by=wealth','tok_alpha');
  assert.equal(topRes.list.length,20);
  assert.equal(topRes.me.username,'alpha');
  assert.equal(topRes.me.rank,1);

  // broken 在总资产榜排第 26（前 20 外），不在 list 里但 me 返回精确名次 26
  const outRes=await get('leaderboard?by=wealth','tok_broken');
  assert.equal(outRes.list.length,20);
  assert(!outRes.list.some(r=>r.username==='broken'));
  assert.equal(outRes.me.username,'broken');
  assert.equal(outRes.me.rank,26);

  // p01 在总资产榜排第 25（前 20 外）
  const p01Res=await get('leaderboard?by=wealth','tok_p01');
  assert.equal(p01Res.me.username,'p01');
  assert.equal(p01Res.me.rank,25);

  // broken 在 active 榜也是第 26 名
  const activeOut=await get('leaderboard?by=active','tok_broken');
  assert.equal(activeOut.list.length,20);
  assert.equal(activeOut.me.username,'broken');
  assert.equal(activeOut.me.rank,26);

  console.log('leaderboard nickname, top-20 & self-rank tests passed');
})().catch(err=>{console.error(err.message);process.exitCode=1});
