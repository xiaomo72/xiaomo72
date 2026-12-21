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
  // The court ledger is created on first visit to the court. The gallery also
  // works before that, and only a real award may populate its separate case.
  db.exec("CREATE TABLE court_awards_v1(username TEXT PRIMARY KEY, first_win TEXT NOT NULL, charm INTEGER, edition INTEGER UNIQUE)");
  db.exec("INSERT INTO court_awards_v1 VALUES('other','private-run',1,8)");
  const ordinary=await gallery();
  assert.deepEqual(ordinary,{ok:true,nickname:'蓝鲸',items:[{id:'whale_song',value:1}]});
  db.exec("INSERT INTO court_awards_v1 VALUES('demo','private-run',1,NULL)");
  assert.deepEqual(await gallery(),ordinary);
  const setEdition=n=>db.prepare("UPDATE court_awards_v1 SET edition=? WHERE username='demo'").run(n);
  setEdition(2);
  assert.deepEqual(await gallery(),{...ordinary,queenEdition:2});
  save.roomLayout=[null,'x'];
  save.stash.unshift({id:'tide_queen_memento',uid:'forged',edition:9,value:10000,exhibited:true});
  write();
  const layout={...ordinary,slots:[null,ordinary.items[0],null,null,null,null]};
  assert.deepEqual(await gallery(),{...layout,queenEdition:2});
  setEdition(11);
  assert.deepEqual(await gallery(),layout);
  setEdition(10);
  save.stash.shift();delete save.roomLayout;
  save.stash.shift();write();
  assert.deepEqual(await gallery(),{ok:true,nickname:'蓝鲸',items:[],queenEdition:10});
  assert.equal((await call('arrivals','POST','demo')).sent,true);
  assert.equal((await call('arrivals','POST','demo')).sent,false);
  const news=(await call('arrivals')).list;
  assert.equal(news.length,1);assert.equal(news[0].title,'abyss');
  assert.deepEqual(Object.keys(news[0]).sort(),['at','nickname','title']);
  console.log('public gallery and arrivals tests passed');
})().catch(err=>{console.error(err.message);process.exitCode=1});
