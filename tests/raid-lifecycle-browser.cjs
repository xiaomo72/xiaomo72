// Browser integration on a loopback-only game server and isolated, synthetic API. Nothing is uploaded.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.env.PUBLIC_DIR||'public');
const server=http.createServer((req,res)=>{let p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+path.sep)&&p!==root){res.writeHead(403).end();return}if(p===root)p+='/index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.webp':'image/webp','.mp3':'audio/mpeg'})[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});
const uuid='bb15e809-c38d-4506-a580-b91a3b62c10e';
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try{
for(const [size,touch,mode] of [[{width:390,height:844},true,'low'],[{width:844,height:390},true,'balanced'],[{width:1280,height:720},false,'high']]){
const context=await browser.newContext({viewport:size,isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1});
let begins=0,finished=0;const errors=[];const log=(...a)=>console.log(size.width,...a);
const role=mode==='low'?0:mode==='balanced'?2:3;
const model=['azure','gpt_lotus','gem_star','claude_amber'][role];
async function watchCurrentModel(pg){
 await pg.evaluate(()=>{
  window.__battleModels=[];window.__battleShots=[];
  const m=window.WhaleBattleMotion;
  const body=m.draw,shot=m.noteShot;
  m.draw=function(ctx,p,id,t,travel,look){
   const drawn=body(ctx,p,id,t,travel,look);
   if(look?.local){
    const route=new URL(ctx.canvas.ownerDocument.URL).pathname;
    if(window.__battleModels.length>=180)window.__battleModels.shift();
    window.__battleModels.push({route,id,drawn,moving:Math.hypot(p.vx,p.vy)>15,fire:p.muzzleFlash>0,aim:look.aim,low:look.lowFx});
   }
   return drawn;
  };
  m.noteShot=function(b,p,t,id){window.__battleShots.push({t,id});return shot(b,p,t,id);};
 });
}
await context.route('**/*',async route=>{const u=new URL(route.request().url());
 if(u.pathname.startsWith('/api/')){
   let v={ok:true};let status=200;
   if(u.pathname==='/api/feiyue/status')v={ok:true,available:true};
   else if(u.pathname==='/api/feiyue/palace/begin'){begins++;v={ok:true,run:uuid,seed:'local-test-17'};}
   else if(u.pathname==='/api/feiyue/palace/finish'){const b=route.request().postDataJSON();assert.equal(b.run,uuid);assert.equal(b.success,false);finished++;v={ok:true,run:uuid};}
   else {status=503;v={error:'local fixture: unavailable'};}
   return route.fulfill({status,json:v,headers:{'Access-Control-Allow-Origin':'*'}});
 }
 if(u.origin===origin)return route.continue();return route.abort();
});
await context.addInitScript(()=>{if(location.origin==='null')return;window.__paint={};const orig=window.requestAnimationFrame;window.requestAnimationFrame=function(fn){const name=fn.name;return orig.call(this,t=>{if(name)window.__paint[name]=(window.__paint[name]||0)+1;fn(t)});};});
const pg=await context.newPage();pg.on('pageerror',e=>errors.push(String(e)));pg.setDefaultTimeout(18000);
await pg.goto(origin,{waitUntil:'domcontentloaded'});const pick=pg.locator('#heroPickModal .hero-pick-card button').nth(role);await pick.click();await watchCurrentModel(pg);
await pg.locator('.btn-deploy').first().click();await pg.waitForFunction(()=>RaidEngine.isRunning());await pg.waitForFunction(id=>__battleModels.some(m=>m.route==='/'&&m.id===id&&m.drawn),model);

assert(await pg.locator('#lobbyView').isHidden());assert((await pg.locator('#raidTimer').innerText()).includes(':'));log('guest deployment OK');
await pg.goto(origin,{waitUntil:'domcontentloaded'});await pg.evaluate((origin)=>localStorage.setItem('whale_cloud_cfg_v1',JSON.stringify({username:'local-fixture',token:'test-only-not-a-real-account',apiUrl:origin,lastSyncAt:0})),origin);
await pg.reload({waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>document.querySelector('.fei-palace-entry'));await watchCurrentModel(pg);
await pg.evaluate(m=>App.setPerfMode(m),mode);await pg.locator('.fei-palace-entry').first().click();
const frame=pg.frameLocator('iframe[title="沉都朱汐宫"]');await frame.locator('#start:not([disabled])').waitFor({timeout:40000});
assert(await pg.locator('#lobbyView').isHidden());
await frame.locator('#pal-go-warning').click();await pg.locator('#lobbyWarningDetails[open]').waitFor();assert.equal(begins,0);
await pg.locator('.fei-palace-entry').first().click();await frame.locator('#start:not([disabled])').waitFor({timeout:40000});
const c=pg.frames().find(f=>f.url().includes('/feiyue/palace'));assert.equal(await c.evaluate(()=>RaidEngine.getPerfMode()),mode);
const gear=await frame.locator('#pal-loadout-lines').innerText();assert(!gear.includes('undefined'));assert.match(gear,/未佩戴/);
await frame.locator('#start').click();await c.waitForFunction(()=>RaidEngine.isRunning());
await pg.waitForFunction(({id,low})=>__battleModels.some(m=>m.route==='/feiyue/palace.html'&&m.id===id&&m.drawn&&m.low===low),{id:model,low:mode==='low'});
await c.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{key:'d',code:'KeyD',bubbles:true}));RaidEngine.setTouchFire(true);});
await pg.waitForFunction(id=>__battleModels.some(m=>m.route==='/feiyue/palace.html'&&m.id===id&&m.drawn&&m.moving&&m.fire)&&__battleShots.some(m=>m.id===id),model);
await c.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keyup',{key:'d',code:'KeyD',bubbles:true}));RaidEngine.setTouchFire(false);});
if(process.env.WHALE_CHEKC_IMAGE&&mode==='low')await pg.screenshot({path:process.env.WHALE_CHEKC_IMAGE});
log('same current model in ordinary map and palace, including running fire',model);
await c.evaluate(()=>document.getElementById('reset').click());await frame.locator('#field-pause[open]').waitFor();
const before=await c.evaluate(()=>RaidEngine.inputTape().t);await pg.waitForTimeout(300);assert.equal(await c.evaluate(()=>RaidEngine.inputTape().t),before);
await frame.locator('#pause-keep').click();await c.waitForFunction(start=>RaidEngine.inputTape().t>start,before);
pg.once('dialog',d=>d.dismiss());await pg.locator('.fei-palace-controls button').first().click();assert.equal(finished,0);assert.equal(await c.evaluate(()=>RaidEngine.isRunning()),true);
pg.once('dialog',d=>d.accept());await pg.locator('.fei-palace-controls button').first().click();await pg.locator('.fei-palace-shell').waitFor({state:'detached'});assert(await pg.locator('#lobbyView').isVisible());assert.equal(begins,1);assert.equal(finished,1);log('palace enter/pause/resume/cancel abandonment/confirmed exit OK',mode);
await pg.evaluate(()=>App.openEclipse());await pg.waitForFunction(()=>document.querySelector('#eclipseFrame').getAttribute('src'));
const ef=pg.frames().find(f=>f.url().includes('/deep-sea-eclipse'))||await pg.waitForEvent('framenavigated',{predicate:f=>f.url().includes('/deep-sea-eclipse')});
await ef.waitForFunction(()=>window.__paint?.arenaLoop>=2);await pg.evaluate(()=>App.closeEclipse());await ef.waitForFunction(()=>eclipseHidden);
const held=await ef.evaluate(()=>[window.__paint.loop,window.__paint.arenaLoop,phase]);await pg.waitForTimeout(450);assert.deepEqual(await ef.evaluate(()=>[window.__paint.loop,window.__paint.arenaLoop,phase]),held);
await pg.evaluate(()=>App.openEclipse());await ef.waitForFunction(n=>window.__paint.arenaLoop>n,held[1]);await pg.evaluate(()=>App.closeEclipse());log('both hidden render loops stopped and resumed once',held);
assert.deepEqual(errors,[]);await context.close();
}
}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
