const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs'),assert=require('node:assert/strict');
const db=new DatabaseSync(':memory:');
const DB={prepare(sql){
  const s=db.prepare(sql);
  const bind=(...params)=>({
    run:()=>({meta:s.run(...params)}),first:()=>s.get(...params),all:()=>({results:s.all(...params)}),bind
  });
  return bind();
}};
(async()=>{
  const worker=(await import('data:text/javascript;base64,'+fs.readFileSync(__dirname+'/../cloudflare/worker.js').toString('base64'))).default;
  async function call(path,method='GET',user=''){
    const res=await worker.fetch(new Request('https://test.invalid/api/'+path,{method,headers:user?{Authorization:'Bearer '+user}:{}}),{DB});
    assert.equal(res.status,200);
    return res.json();
  }
  await call('health');
  const save={nickname:'蓝鲸',stats:{kills:30000},discovered:['whale_song'],stash:[{uid:'x',id:'whale_song',value:1},{uid:'y',id:'private',value:2}]};
  const write=()=>db.prepare("UPDATE players SET save_json=? WHERE username='demo'").run(JSON.stringify(save));
  db.prepare("INSERT INTO players(username,pass_salt,pass_hash,token,save_json,updated_at) VALUES('demo','','','demo','{}',0)").run();
  assert.equal((await call('arrivals','POST','demo')).sent,false);
  write();
  const gallery=()=>call('gallery?user=demo');
  assert.deepEqual((await gallery()).items,[]);
  save.stash[0].exhibited=true;write();
  assert.deepEqual(await gallery(),{ok:true,nickname:'蓝鲸',items:[{id:'whale_song',value:1}]});
  save.stash.shift();write();
  assert.deepEqual((await gallery()).items,[]);
  assert.equal((await call('arrivals','POST','demo')).sent,true);
  assert.equal((await call('arrivals','POST','demo')).sent,false);
  const news=(await call('arrivals')).list;
  assert.equal(news.length,1);assert.equal(news[0].title,'abyss');
  assert.deepEqual(Object.keys(news[0]).sort(),['at','nickname','title']);
  console.log('public gallery and arrivals tests passed');
})().catch(err=>{console.error(err.message);process.exitCode=1});
