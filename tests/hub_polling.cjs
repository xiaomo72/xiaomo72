const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-gpu']});
 try{
 for(const [entry,redirect] of [['/hub/',true],['/hub/',false],['/',false]]){
 const p=await b.newPage({viewport:{width:390,height:844}});
 const calls=[],errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.pathname.startsWith('/api/')){
    calls.push(url.pathname);
    return route.fulfill({json:{ok:true,enabled:true,onlineCount:1,list:[],recent:[],open:false},headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}});
   }
   if(url.hostname!=='127.0.0.1')return route.abort();
   if(redirect&&url.pathname==='/hub/'){
     const body=fs.readFileSync(path.join(__dirname,'../public/hub/index.html'),'utf8').replace('/hub/session-bridge.html','/hub/session-bridge');
     return route.fulfill({contentType:'text/html',body});
   }
   if(url.pathname==='/hub/session-bridge')url.pathname+='.html';
   const file=path.join(__dirname,'../public',url.pathname+(url.pathname.endsWith('/')?'index.html':''));
   return fs.existsSync(file)?route.fulfill({path:file}):route.abort()
 });
 await p.goto('http://127.0.0.1:8100'+entry);
 if(entry==='/hub/'){
   await p.waitForFunction(()=>document.querySelector('#discord-login:enabled'),null,{timeout:6000});
   assert(p.frames().some(f=>f.url().endsWith(redirect?'/hub/session-bridge':'/hub/session-bridge.html')));
   assert(await p.locator('#discord-migrate').isEnabled());
   assert(calls.includes('/api/discord/status'));
 }
 await p.waitForTimeout(500);
 console.log(entry,calls);
 assert(calls.includes('/api/presence'));
 for(const api of ['/api/arrivals','/api/eclipse/status'])assert.equal(calls.includes(api),entry==='/');
 assert.deepEqual(errors,[]);
 await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
