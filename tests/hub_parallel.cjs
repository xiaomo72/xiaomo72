const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),http=require('node:http');
const assert=require('node:assert/strict'),{DatabaseSync}=require('node:sqlite'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
const db=new DatabaseSync(':memory:');
for(const sql of ['schema.sql','guard.sql'])db.exec(read('cloudflare/'+sql));
const query=(sql,args=[])=>({bind:(...a)=>query(sql,a),first:async()=>db.prepare(sql).get(...args)||null,
 run:async()=>({meta:{changes:db.prepare(sql).run(...args).changes}}),all:async()=>({results:db.prepare(sql).all(...args)})});
const limiter={limit:async()=>({success:true})};
const env={DB:{prepare:query},GAME_GUARD:'true',AUTH_LIMIT:limiter,READ_LIMIT:limiter,WRITE_LIMIT:limiter};
const worker=vm.runInNewContext(read('cloudflare/worker.js').replace('export default {','globalThis.worker={')+';worker',
 {Request,Response,URL,URLSearchParams,AbortSignal,TextEncoder,TextDecoder,crypto,console,atob,btoa});
const service=/https:\/\/whale-cloud\.[^/]+\.workers\.dev/;
const diskKey='whale_extract_save_v1',cfgKey='whale_cloud_cfg_v1';
const exact=()=>db.prepare("SELECT username,save_json,updated_at FROM players WHERE username='old-agent'").get();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 const rel=p==='/'?'index.html':p==='/hub/'?'hub/index.html':p.slice(1);
 const f=path.resolve(root,'public',rel);
 if(!f.startsWith(path.join(root,'public')+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));
});
(async()=>{
 const seeded=await worker.fetch(new Request('https://fixture.invalid/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'register',username:'old-agent',password:'a123'})}),env);
 assert.equal(seeded.status,200);
 const original=(await seeded.json()).saveData;
 const oldItem={id:'azure_teardrop',itemId:'azure_teardrop',uid:'legacy-red',value:1000000};
 const oldSave={...original,money:4900000,nickname:'旧档保留',stash:[oldItem],ownedSkins:[...new Set([...original.ownedSkins,'gem_star','diva'])],
  discovered:['azure_teardrop','songfish'],stats:{...original.stats,extracts:28,raids:40}};
 db.prepare('UPDATE players SET save_json=?,updated_at=? WHERE username=?').run(JSON.stringify(oldSave),1797570000000,'old-agent');
 const snapshot=exact();
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const site='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||path.resolve(root,'../lobby-tide-review/qa-cache/chromium'),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height,deep] of [[393,852,true],[844,390,false],[1440,900,false]]){
   const context=await browser.newContext({viewport:{width,height},hasTouch:width<900,isMobile:width<500,reducedMotion:'reduce'});
   const observed=[];
   await context.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin===site){return route.continue();}
    if(service.test(u.origin)){
     const method=req.method(),body=req.postData()||undefined; observed.push([u.pathname,method,body&&JSON.parse(body)]);
     const result=await worker.fetch(new Request(u.href,{method,body,headers:req.headers()}),env);
     return route.fulfill({status:result.status,headers:{...Object.fromEntries(result.headers),'Access-Control-Allow-Origin':'*'},body:await result.text()});
    }
    return route.abort();
   });
   if(context.routeWebSocket)await context.routeWebSocket('**/*',ws=>ws.close());
   const page=await context.newPage(),issues=[];
   page.on('pageerror',e=>issues.push(e.message));
   let dialogs='accept';
   page.on('dialog',d=>d[dialogs]());
   await page.goto(site+'/hub/');
   await page.waitForFunction(()=>!document.querySelector('#auth-submit').disabled);
   const form=async pass=>{
    await page.locator('#auth-name').fill('old-agent');
    await page.locator('#auth-password').fill(pass);
    await page.locator('#auth-submit').click();
   };
   if(deep){
    await form('nope');await page.waitForFunction(()=>document.querySelector('#auth-message').textContent.includes('密码错误'));
    const local={...original,money:777777,stats:{...original.stats,raids:2}};
    await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[diskKey,local]);
    await page.reload();await page.waitForFunction(()=>!document.querySelector('#auth-submit').disabled);
    const before=observed.filter(x=>x[0]==='/api/auth').length;
    dialogs='dismiss';await form('a123');
    await page.waitForFunction(()=>document.querySelector('#auth-message').textContent.includes('未登录'));
    assert.equal(observed.filter(x=>x[0]==='/api/auth').length,before);
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).money,diskKey),777777);
    const frame=page.frames().find(f=>f.url().endsWith('account-bridge.html'));
    dialogs='accept';
    await frame.evaluate(()=>{
     const write=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){if(k.endsWith('_before_register'))throw Error('test quota');return write.call(this,k,v);};
    });
    await form('a123');await page.waitForFunction(()=>document.querySelector('#auth-message').textContent.includes('备份失败'));
    assert.deepEqual(exact(),snapshot);
    await page.reload();await page.waitForFunction(()=>!document.querySelector('#auth-submit').disabled);
   }
   await form('a123');
   await page.locator('#library-title').waitFor();
   const data=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),diskKey);
   assert.equal(data.money,4900000);assert.ok(data.ownedSkins.includes('diva'));assert.equal(data.stats.extracts,28);
   assert.ok(data.stash.some(x=>x.uid==='legacy-red'));
   if(deep)assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k+'_before_register')).money,diskKey),777777);
   await page.locator('#action').click();
   await page.waitForURL(site+'/');
   await page.waitForFunction(()=>document.querySelector('#topMoney').textContent.includes('4,900,000'));
   await page.goto(site+'/hub/');
   await page.locator('#resume-account').waitFor();
   await page.locator('#resume-account').click();await page.locator('#library-title').waitFor();
   await page.locator('#account-open').click();await page.locator('#signOut').click();
   await page.waitForFunction(()=>document.querySelector('#auth-message').textContent.includes('已退出'));
   assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).token,cfgKey),'');
   assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).money,diskKey),4900000);
   assert.deepEqual(exact(),snapshot);
   assert.ok(observed.some(x=>x[0]==='/api/auth'));
   for(const [endpoint,method,body] of observed){
    if(endpoint==='/api/auth')assert.ok(body.mode==='login'&&!('saveData' in body));
    if(endpoint==='/api/save')assert.equal(method,'GET','Never upload a save through hub navigation');
   }
   assert.deepEqual(issues,[]);
   console.log(width+'×'+height+': original login, legacy assets and server revision, original lobby, verified resume and logout');
   await context.close();
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
