const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),http=require('node:http');
const a=require('node:assert/strict'),{DatabaseSync}=require('node:sqlite'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sqlite=new DatabaseSync(':memory:');for(const sql of ['schema.sql','guard.sql','discord-review.sql'])sqlite.exec(read('cloudflare/'+sql));
const query=(sql,args=[])=>({sql,args,bind:(...x)=>query(sql,x),first:async()=>sqlite.prepare(sql).get(...args)||null,
 run:async()=>({meta:{changes:sqlite.prepare(sql).run(...args).changes}}),all:async()=>({results:sqlite.prepare(sql).all(...args)})});
const db={prepare:query,batch:async q=>{sqlite.exec('BEGIN');try{const out=[];for(const s of q)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
const limiter={limit:async()=>({success:true})};
const env={DB:db,GAME_GUARD:'true',AUTH_LIMIT:limiter,READ_LIMIT:limiter,WRITE_LIMIT:limiter,DISCORD_OAUTH_ENABLED:'true',DISCORD_CLIENT_ID:'1582594398300938362',DISCORD_CLIENT_SECRET:crypto.randomUUID()};
let providerCalls=0,availableId='100000000000000011',site='',pendingCodes=new Map(),revoked=false;
const mock=async(url,options)=>{
 providerCalls++;
 a.equal(options.redirect,'manual'); a.ok(options.signal instanceof AbortSignal);
 if(url==='https://discord.com/api/oauth2/token'){
  const params=new URLSearchParams(options.body),code=params.get('code'), expected=pendingCodes.get(code);pendingCodes.delete(code);
  const digest=require('node:crypto').createHash('sha256').update(params.get('code_verifier')||'').digest('base64url');
  if(!expected||params.get('client_id')!==env.DISCORD_CLIENT_ID||params.get('client_secret')!==env.DISCORD_CLIENT_SECRET||params.get('redirect_uri')!==env.DISCORD_REDIRECT_URI||expected.challenge!==digest)return Response.json({error:'mock provider rejected'},{status:401});
  return Response.json({access_token:expected.identity,scope:'identify'});
 }
 if(url==='https://discord.com/api/v10/users/@me'){
  if(revoked)return Response.json({error:'mock revoked'},{status:401});
  const auth=options.headers.Authorization?.split(' ')[1];
  return Response.json({id:auth,username:'Names may change'});
 }
 throw Error('Unexpected outbound fetch denied');
};
const worker=vm.runInNewContext(read('cloudflare/worker.js').replace('export default {','globalThis.worker={')+';worker',
 {Request,Response,URL,URLSearchParams,AbortController,AbortSignal,setTimeout,clearTimeout,TextEncoder,TextDecoder,crypto,console,atob,btoa,fetch:mock});
const api='https://whale-cloud.2441736283bb.workers.dev', key='whale_extract_save_v1';
const snapshot=()=>sqlite.prepare('SELECT username,pass_hash,token,save_json,updated_at FROM players ORDER BY username').all();
async function post(path,data,{token='',origin=site}={}){
 const r=await worker.fetch(new Request(api+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)}),env);
 return {status:r.status,body:await r.json()};
}
const tokenFor=async(name,password)=>(await post('/api/auth',{mode:'register',username:name,password})).body;
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname, rel=p==='/'?'index.html':p==='/hub/'?'hub/index.html':p.slice(1);
 const f=path.resolve(root,'public',rel), t={'.html':'text/html; charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
 if(!f.startsWith(path.join(root,'public')+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':t[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 site='http://127.0.0.1:'+server.address().port;env.DISCORD_REDIRECT_URI=site+'/hub/';
 const password=crypto.randomUUID().slice(0,16), names=['review-one','review-two'];
 const first=await tokenFor(names[0],password), second=await tokenFor(names[1],password);
 a.ok(first.token&&second.token);
 const old={...first.saveData,money:4850000,nickname:'原档测试',stats:{...first.saveData.stats,raids:37,extracts:24},ownedSkins:[...first.saveData.ownedSkins,'gem_star']};
 sqlite.prepare('UPDATE players SET save_json=? WHERE username=?').run(JSON.stringify(old),names[0]);
 // Synthetic 222 fixture uses no production account, data or credentials.
 const admin=crypto.randomBytes?crypto.randomBytes(24).toString('hex'):require('node:crypto').randomBytes(24).toString('hex');
 sqlite.prepare('INSERT INTO players(username,pass_hash,pass_salt,token,save_json,updated_at) SELECT ?,pass_hash,pass_salt,?,save_json,updated_at FROM players WHERE username=?').run('222',admin,names[0]);
 const before=snapshot();
 const verifier='a'.repeat(43), challenge=require('node:crypto').createHash('sha256').update(verifier).digest('base64url');
 const start=(action,token='',p=password)=>post('/api/discord/start',{action,challenge,...(action==='bind'?{password:p}:{})},{token});
 const finish=(state,code,token='',proof=verifier)=>post('/api/discord/finish',{state,code,verifier:proof},{token});
 a.equal((await post('/api/discord/status',{}, {origin:'https://not-whale.invalid'})).status,403);
 a.equal((await start('bind')).status,401);
 a.equal((await post('/api/discord/status',{}, {token:admin})).body.bindAllowed,false);
 const preAdmin=providerCalls;
 a.equal((await start('bind',admin)).status,401);
 a.equal(providerCalls,preAdmin);
 a.equal((await start('bind',first.token,'wrong-password')).status,401);
 const fresh=(await start('login')).body;
 const c1=crypto.randomUUID();pendingCodes.set(c1,{challenge,identity:availableId});
 const calls=providerCalls;
 a.equal((await finish(fresh.state,c1,'','z'.repeat(43))).status,409);
 a.equal(providerCalls,calls);
 a.equal((await finish(fresh.state,c1)).status,404); // No registration or guessing
 a.equal((await finish(fresh.state,c1)).status,409); // One use
 const soon=(await start('login')).body;
 sqlite.prepare('UPDATE discord_oauth_intent SET expires_at=0').run();a.equal((await finish(soon.state,c1)).status,409);
 const bind=(await start('bind',first.token)).body;
 const code=crypto.randomUUID();pendingCodes.set(code,{challenge,identity:availableId});
 a.equal((await finish(bind.state,code,second.token)).status,409);
 a.equal((await finish(bind.state,code,first.token)).body.mode,'bind');
 // Reset the staged link for the end-to-end browser test, not any fixture save.
 sqlite.prepare('DELETE FROM discord_identity_link').run();
 const browser=await chromium.launch({executablePath:path.resolve(root,'../lobby-tide-review/qa-cache/chromium'),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const ctx=await browser.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const seen=[];
 await ctx.route('**/*',async route=>{
  const q=route.request(),u=new URL(q.url());
  if(u.origin===site)return route.continue();
  if(u.origin===api){const method=q.method(),r=await worker.fetch(new Request(u.href,{method,body:q.postData()||undefined,headers:await q.allHeaders()}),env);seen.push([method,u.pathname]);return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()});}
  if(u.origin==='https://discord.com'&&u.pathname==='/oauth2/authorize'){
   a.equal(u.searchParams.get('scope'),'identify');a.equal(u.searchParams.get('redirect_uri'),site+'/hub/');
   a.equal(u.searchParams.get('client_id'),env.DISCORD_CLIENT_ID);
   const code=crypto.randomUUID();pendingCodes.set(code,{challenge:u.searchParams.get('code_challenge'),identity:availableId});
   return route.fulfill({status:302,headers:{location:site+'/hub/?code='+code+'&state='+u.searchParams.get('state')}});
  }
  return route.abort();
 });
 if(ctx.routeWebSocket)await ctx.routeWebSocket('**/*',ws=>ws.close());
 const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('dialog',d=>d.accept());p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site+'/hub/');await p.locator('#discord-login').waitFor();
 await p.locator('#auth-name').fill(names[0]);await p.locator('#auth-password').fill(password);await p.locator('#auth-submit').click();await p.locator('#library-title').waitFor();
 await p.locator('#account-open').click();await p.locator('#discord-bind').waitFor();await p.locator('#discord-password').fill(password);await p.locator('#discord-bind').click();
 await p.waitForFunction(()=>document.querySelector('#auth-message').textContent.includes('已绑定'));
 a.equal(new URL(p.url()).search,'');
 await p.locator('#resume-account').click();await p.locator('#library-title').waitFor();await p.locator('#account-open').click();await p.locator('#signOut').click();
 await p.locator('#discord-login').waitFor();await p.locator('#discord-login').click();await p.locator('#library-title').waitFor();
 const restored=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 a.equal(restored.money,4850000);a.equal(restored.stats.extracts,24);a.ok(restored.ownedSkins.includes('gem_star'));a.equal(new URL(p.url()).search,'');
 a.ok(!seen.some(([m,path])=>m==='POST'&&path==='/api/save'));a.deepEqual(errors,[]);
 await ctx.close();
 }finally{await browser.close();}
 const duplicate=(await start('bind',second.token)).body,newCode=crypto.randomUUID();pendingCodes.set(newCode,{challenge,identity:availableId});
 a.equal((await finish(duplicate.state,newCode,second.token)).status,409);
 const linked=sqlite.prepare('SELECT username,discord_id FROM discord_identity_link').all();a.equal(linked.length,1);a.equal(linked[0].username,names[0]);
 a.deepEqual(snapshot(),before);console.log('Discord mock and Android-size browser: existing password login, bind, logout, Discord login, same 4,850,000/24/skin, no writes to players; admin binding, replay, wrong proof/account, expiry, unlinked and duplicate blocked');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
