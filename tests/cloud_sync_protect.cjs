// Real frontend Cloud module against isolated deterministic network and storage.
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/../src/cloud.js','utf8');
const diskKey='whale_cloud_cfg_v1', dbData=(money,stash=[])=>({money,stash,stats:{raids:2,extracts:1},ownedSkins:['azure'],discovered:[]});
const defer=()=>{let go;const promise=new Promise(r=>{go=r});return {go,promise};};
function setup(){
 const store=new Map(),requests=[],api='https://sandbox.invalid';
 const local={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 const db={updatedAt:100,username:'sandbox',saveData:dbData(2000)};
 const cfg=(last=100,user='sandbox')=>local.setItem(diskKey,JSON.stringify({apiUrl:api,lastSyncAt:last,username:user,token:user}));
 cfg();
 let hook=null;
 const client=()=>vm.runInNewContext(code+'\nCloud',{localStorage:local,setTimeout,clearTimeout,AbortController,
  fetch:async(url,opts)=>{
   const path=new URL(url).pathname,body=JSON.parse(opts.body||'{}');requests.push({path,body,token:opts.headers.Authorization});
   await hook?.(path,body,'before');
   const send=(status,data)=>({ok:status<400,status,json:async()=>data});
   const snapshot=()=>JSON.parse(JSON.stringify(db));
   if(path==='/api/load')return send(200,snapshot());
   if(path==='/api/save'){
    if(body.expectedUpdatedAt!==db.updatedAt)return send(409,{error:'旧版本'});
    a.equal(body.requireRevision,true);db.updatedAt++;db.saveData=body.saveData;
    await hook?.(path,body,'committed');
    return send(200,snapshot());
   }
   if(path.startsWith('/api/eclipse/')||path.includes('collection-room')||path.includes('/corn/')){
    db.updatedAt++;db.saveData={...db.saveData,money:db.saveData.money+1};return send(200,snapshot());
   }
   if(path==='/api/auth')return send(200,{...snapshot(),token:db.username});
   return send(200,{dbReady:true});
  }});
 return {db,requests,client,cfg,hook:f=>{hook=f;}};
}
(async()=>{
 // Normal pending pushes share a lineage and monotonically advance its revision.
 {const t=setup(),c=t.client(),s=dbData(3000);
  const p=c.pushSave(s);s.money=5555;await p;a.equal(t.db.saveData.money,3000);
  await Promise.all([c.pushSave(dbData(4000)),c.pushSave(dbData(5000))]);a.equal(t.db.saveData.money,5000);}
 // Prior reproduction: blocked network + queued stale snapshot + new cloud + pull.
 {const t=setup(),c=t.client(),beg=defer(),resume=defer();
  t.hook(async(path,body,phase)=>{if(path==='/api/save'&&phase==='before'){beg.go();await resume.promise;}});
  const p=c.pushSave(dbData(1000)).catch(e=>e);await beg.promise;
  const q=c.pushSave(dbData(999)).catch(e=>e);
  t.db.updatedAt=200;t.db.saveData=dbData(9000,[{id:'keep'}]);
  const pull=c.pullSave(r=>a.equal(r.saveData.money,9000));
  await a.rejects(c.pushSave(dbData(10)),/读取/);
  resume.go();a.equal((await p).status,409);a.match((await q).message,/冲突|取消/);
  await pull;a.equal(t.requests.filter(r=>r.path==='/api/save').length,1);a.equal(t.db.saveData.stash[0].id,'keep');a.equal(c.getSession().lastSyncAt,200);}
 // Lost write receipt: never blindly rebase or report success; next write sees 409.
 {const t=setup(),c=t.client();let loss=true;
  t.hook(async(path,b,phase)=>{if(path==='/api/save'&&phase==='committed'&&loss){loss=false;throw Error('offline');}});
  await a.rejects(c.pushSave(dbData(5432)),/offline/);
  await a.rejects(c.pushSave(dbData(1001)),/旧版本/);
  a.equal(t.db.saveData.money,5432);a.equal(c.getSession().conflict,true);
  await a.rejects(c.pushSave(dbData(1)),/冲突/);
  await c.pullSave(r=>a.equal(r.saveData.money,5432));a.equal(c.getSession().conflict,false);}
 // Cancelling a pull or a full/blocked local backup does not adopt the newer revision.
 {const t=setup(),c=t.client();t.db.updatedAt=200;
  for(const msg of ['用户取消','备份空间不足']){
   await a.rejects(c.pullSave(()=>{throw Error(msg);}),new RegExp(msg));
   a.equal(c.getSession().lastSyncAt,100);
  }
  t.db.saveData=null;await a.rejects(c.pullSave(),/完整/);a.equal(c.getSession().lastSyncAt,100);}
 // Shared-tab writes and account switches.
 {const t=setup(),a1=t.client(),a2=t.client();await a1.pushSave(dbData(8080));
  await a.rejects(a2.pushSave(dbData(1)),/冲突/);
  a.equal(t.requests.filter(r=>r.path==='/api/save').length,1);
  t.cfg(101,'new-account');
  await a.rejects(a1.pullSave(),/另一页面/);
  a.equal(a1.logout(),false);}
 // A server-side activity can replace the base, but cannot rebase a previously queued generic write.
 for(const action of [(c,fn)=>c.eclipseAction('draw',{},fn),(c,fn)=>c.redeemCornCash(fn),(c,fn)=>c.expandCollection({},fn)]){
  const t=setup(),c=t.client();
  let adopted=false;
  const r=action(c,x=>{adopted=x.saveData.money===2001;});
  const q=c.pushSave(dbData(1)).catch(e=>e);
  await r;a.ok(adopted);a.match((await q).message,/取消/);a.equal(t.db.saveData.money,2001);
 }
 // Auth overwrite must only be accepted after valid response and successful local adoption.
 {const t=setup(),c=t.client();
  t.db.username='new-account';t.db.updatedAt=220;
  await a.rejects(c.auth('login','new-account','fixture',undefined,()=>{throw Error('拒绝覆盖');}),/拒绝覆盖/);
  a.equal(c.getSession().username,'sandbox');a.equal(c.getSession().lastSyncAt,100);
  await c.auth('login','new-account','fixture',undefined,()=>{});
  a.equal(c.getSession().username,'new-account');a.equal(c.getSession().lastSyncAt,220);}
 console.log('Cloud sync protection: normal queues, stale pull race, lost receipt/retry, backup/cancel, multi-tab, account switch, draw/exchange/expansion passed');
})().catch(e=>{console.error(e);process.exitCode=1});
