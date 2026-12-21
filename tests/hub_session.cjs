// Run after node build.js. All accounts, APIs and Discord redirects are local fixtures.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const origin='http://127.0.0.1:8100',hub=origin+'/hub/';
const cfg='whale_cloud_cfg_v1',save='whale_extract_save_v1';
const alice={username:'alice',token:'a'.repeat(48),lastSyncAt:123};
const bob={username:'bob',token:'b'.repeat(48),lastSyncAt:234};
const snapshot={money:23456,stats:{},ownedSkins:[],stash:[],discovered:[]};
const wait=(p,selector)=>p.locator(selector).waitFor({state:'visible',timeout:5000});
const done=(p,name)=>wait(p,'#account-open:enabled:text-is("'+name+' DC")');
const guest=p=>wait(p,'#discord-login:enabled');
const serial=p=>p.evaluate(([c,k])=>[localStorage.getItem(c),localStorage.getItem(k)],[cfg,save]);
const seed=(p,user)=>p.evaluate(([key,user])=>user?localStorage.setItem(key,JSON.stringify(user)):localStorage.removeItem(key),[cfg,user]);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-gpu']});
 try {
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const calls=[],errors=[],downloads=[];
  let mode='',gate,updatedAt=123,oauthState='c'.repeat(64);
  ctx.on('page',p=>{
   p.setDefaultTimeout(6000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(/content security policy/i.test(m.text()))errors.push(m.text())});
  });
  await ctx.routeWebSocket('**/*',s=>s.close());
  await ctx.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),name=url.pathname;
   const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'POST, GET, OPTIONS'};
   const json=(json,status=200)=>route.fulfill({status,json,headers});
   if(name.startsWith('/api/')){
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
    calls.push(name);
    if(name==='/api/discord/profile'){
     const user=req.headers().authorization==='Bearer '+bob.token?bob:alice;
     if(mode==='slow')await gate;
     if(mode==='offline')return route.abort();
     if(mode==='expired')return json({ok:false,error:'请先登录'},401);
     if(mode==='busy')return json({ok:false,error:'稍后重试'},429);
     return json({ok:true,linked:mode!=='unlinked',username:mode==='wrong'?'other':user.username,
      discordName:user.username+' DC',saveUpdatedAt:user===bob?234:updatedAt});
    }
    if(name==='/api/discord/start'){
     const u=new URL('https://discord.com/oauth2/authorize');
     u.search=new URLSearchParams({state:oauthState,redirect_uri:hub,scope:'identify',code_challenge:req.postDataJSON().challenge});
     return json({ok:true,state:oauthState,authorize:u.href});
    }
    if(name==='/api/discord/finish'){
     const body=req.postDataJSON();
     if(body.state!==oauthState||!body.verifier||body.code!=='mock')return json({ok:false},400);
     return json({ok:true,mode:'login',...alice,updatedAt,saveData:snapshot,discord:{name:'alice DC',id:'123456789012345678'}});
    }
    if(name==='/api/load')return json({ok:true,saveData:{...snapshot,money:45678},updatedAt,username:'alice'});
    return json({ok:true,enabled:true,onlineCount:1,list:[],recent:[],open:false});
   }
   if(url.origin==='https://discord.com'){
    calls.push('Discord');
    return route.fulfill({contentType:'text/html',body:'<a href="'+hub+'?code=mock&state='+oauthState+'">Mock authorize</a>'});
   }
   if(url.origin!==origin)return route.abort();
   if(name==='/blank'||name==='/idle/')return route.fulfill({contentType:'text/html',body:'<a href="/hub/#games">返回大厅</a>'});
   if(name==='/badge')return route.fulfill({contentType:'text/html',body:'<a data-whale-dc-badge><span data-dc-name></span></a><script src="/hub/dc-profile.js"></script>'});
   if(name.includes('bridge'))downloads.push(name);
   const file=path.join(__dirname,'../public',name+(name.endsWith('/')?'index.html':''));
   return fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  });
  const p=await ctx.newPage();
  await p.goto(origin+'/blank');
  await seed(p,alice);
  await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({money:34567,heroPicked:true})),save);
  const original=await serial(p);
  const fits=async page=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const authCalls=()=>calls.filter(s=>!s.startsWith('/api/presence'));
  await p.goto(hub);
  try{await done(p,'alice')}catch(e){
   console.log('Cold open:',authCalls(),await p.locator('#session-label').textContent(),await p.locator('#library').isVisible());throw e;
  }
  await p.locator('#account-open').click();
  await fits(p);
  await p.locator('#account-close').click();
  await p.reload();await done(p,'alice');
  await p.goto(hub+'?source=home');await done(p,'alice');
  await p.goto(origin+'/idle/');await p.locator('a').click();await done(p,'alice');
  const other=await ctx.newPage();await other.goto(hub);await done(other,'alice');
  await other.close();
  assert.deepEqual(await serial(p),original);
  assert.deepEqual(authCalls(),Array(5).fill('/api/discord/profile'));
  assert.equal(downloads.some(s=>s.includes('account-bridge')),false);
  console.log('PASS cold start, reload, link, game return, new tab, 1 profile each, no OAuth or save I/O');

  await p.goto(origin+'/idle/');await p.goBack();await done(p,'alice');
  assert(!calls.includes('Discord'));
  assert.deepEqual(await serial(p),original);
  for(const failure of ['offline','busy','expired','unlinked','wrong']){
   mode=failure;
   await p.goto(origin+'/idle/');await p.locator('a').click();
   await wait(p,'#resume-account');
   assert.equal(await p.locator('#library').isVisible(),false);
   assert(await p.locator('#resume-logout').isVisible());
   assert.deepEqual(await serial(p),original);
   mode='';await p.locator('#resume-account').click();await done(p,'alice');
  }
  assert(!authCalls().some(s=>s!=='/api/discord/profile'));
  console.log('PASS offline, rate limit, expired, unlinked, mismatched account, retry without overwriting progress');
  const editor=await ctx.newPage();
  await editor.goto(origin+'/blank');
  let release;
  mode='slow';gate=new Promise(r=>{release=r});
  const sent=p.waitForRequest(r=>r.method()==='POST'&&r.url().endsWith('/api/discord/profile'));
  await p.reload();await sent;
  assert(await p.locator('#action').isDisabled());
  assert.equal(await p.locator('#library').getAttribute('inert'),'');
  mode='';
  await seed(editor,bob);await done(p,'bob');
  release();
  await p.waitForTimeout(100);
  assert.equal(await p.locator('#account-open').textContent(),'bob DC');
  await seed(editor,null);await guest(p);
  assert(!(await p.locator('#library').isVisible()));
  await seed(editor,alice);await done(p,'alice');
  const count=authCalls().length;
  await seed(editor,{...alice,lastSyncAt:125});
  await p.waitForTimeout(100);
  assert.equal(authCalls().length,count,'same account revision must not cause more auth requests');
  await seed(editor,alice);
  await editor.close();
  console.log('PASS switching accounts and logging out across tabs during slow network');
  updatedAt=456;
  await p.reload();await done(p,'alice');
  assert(!calls.includes('/api/load'));
  await p.locator('#action').click();
  await wait(p,'#account-center[open]');
  assert.match(await p.locator('#account-status').textContent(),/云档版本/);
  assert(!calls.includes('/api/load'));
  p.once('dialog',d=>d.dismiss());
  await p.locator('#sync-account').click();
  await wait(p,'#sync-account:enabled');
  assert.match(await p.locator('#account-status').textContent(),/取消/);
  assert.deepEqual(await serial(p),original);
  p.once('dialog',d=>d.accept());
  await p.locator('#sync-account').click();
  await wait(p,'#sync-account:enabled');
  assert.match(await p.locator('#account-status').textContent(),/已同步/);
  const synced=await serial(p);
  assert.equal(JSON.parse(synced[0]).lastSyncAt,456);
  assert.equal(JSON.parse(synced[1]).money,45678);
  assert.equal(calls.filter(s=>s==='/api/load').length,2);
  assert(!calls.includes('/api/save'));
  console.log('PASS changed cloud revision, manual cancel, explicit sync');
  await p.locator('#signOut').click();await guest(p);
  assert.equal((await serial(p))[1],synced[1]);
  await p.reload();await guest(p);await fits(p);
  await p.goto(origin+'/idle/');await p.locator('a').click();await wait(p,'#account-open:enabled');
  await p.locator('#account-open').click();await guest(p);
  await p.goto(hub+'?code=mock&state=stale');await guest(p);
  assert(!calls.includes('/api/discord/finish'));
  assert(!calls.includes('/api/discord/start'));
  assert.equal(p.url(),hub);
  await p.evaluate(k=>localStorage.removeItem(k),save);
  await p.locator('#discord-login').click();
  await p.getByText('Mock authorize').click();
  await done(p,'alice');
  await p.setViewportSize({width:1280,height:800});
  await p.reload();await done(p,'alice');await fits(p);
  assert.equal(calls.filter(s=>s==='/api/discord/start').length,1);
  assert.equal(calls.filter(s=>s==='Discord').length,1);
  assert.equal(calls.filter(s=>s==='/api/discord/finish').length,1);
  assert.equal(JSON.parse((await serial(p))[1]).money,23456);
  assert.equal(p.url(),hub);
  console.log('PASS logout persistence, guest return, stale callback, explicit mock login, reload');
  await p.goto(origin+'/badge');
  await wait(p,'[data-dc-name]:text-is("alice DC")');
  const badge=await ctx.newPage();
  const before=authCalls().length;
  await badge.goto(origin+'/badge');
  await wait(badge,'[data-dc-name]:text-is("alice DC")');
  await badge.waitForTimeout(450);
  assert.equal(authCalls().length,before+1);
  assert.deepEqual(errors,[]);
  console.log('PASS two game tabs do not ping-pong avatar requests; no page errors or CSP violations');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

