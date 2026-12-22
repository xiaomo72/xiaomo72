// Run after node build.js. Uses only synthetic players, the actual Worker in
// memory, local page assets, and an intercepted Discord authorization screen.
const {sqlite,req,mockUsers,pendingCodes,site,env}=require('./discord_only_avatars.cjs');
const assert=require('node:assert/strict');
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const hub=site+'/hub/', dc='100000000000001101', wrong='100000000000001102', unused='100000000000001103';
const old='old_dive', current='new_cards', pass='Fixture77!';
const cfg='whale_cloud_cfg_v1', local='whale_extract_save_v1', story='whale.spire.story.02';
const digest=s=>crypto.createHash('sha256').update(s);
const act=(action,body={},token='')=>req('/api/discord/'+action,{body,token});
const start=(action,token='',options={})=>act('start',{action,challenge,...options},token);
const verifier='q'.repeat(43), challenge=digest(verifier).digest('base64url');
const oldLogin={username:old,password:pass};
const codeFor=(dcId,challenge)=>{
 const code=crypto.randomUUID();
 pendingCodes.set(code,{dcId,challenge});
 return code;
};
const finish=(r,id,token='',extra={})=>act('finish',{state:r.body.state,verifier,code:codeFor(id,challenge),...extra},token);
const freeze=(user,on)=>sqlite.prepare('INSERT OR REPLACE INTO guard_state(username,frozen) VALUES(?,?)').run(user,Number(on));
const expectStatus=async(promise,status)=>{
 const r=await promise;
 assert.equal(r.status,status,r.body.error||'Unexpected HTTP status');
 if(status>=400)assert(!r.body.token&&!r.body.saveData);
 return r;
};
const count=table=>sqlite.prepare('SELECT COUNT(*) AS n FROM '+table).get().n;
const archives=()=>[sqlite.prepare('SELECT username,save_json,updated_at FROM players ORDER BY username').all(),
 sqlite.prepare('SELECT * FROM chaota_saves ORDER BY username').all()];
(async()=>{
 // Simulate an existing production database without the additive migration.
 sqlite.exec('PRAGMA foreign_keys=ON;DROP TABLE discord_legacy_profile;');
 sqlite.exec(fs.readFileSync(path.join(__dirname,'../cloudflare/chaota-save.sql'),'utf8'));
 sqlite.exec(fs.readFileSync(path.join(__dirname,'../cloudflare/chaota-leaderboard.sql'),'utf8'));
 for(const [id,username] of [[dc,current],[wrong,'another'],[unused,'unbound']])
  mockUsers.set(id,{id,username,global_name:null,avatar:null,discriminator:'0'});
 const primary=(await expectStatus(finish(await start('login'),dc),200)).body;
 const alt=(await expectStatus(finish(await start('login'),wrong),200)).body;
 assert(primary.canRecover&&!primary.otherProfile);
 const oldSave={...primary.saveData,nickname:'回归玩家',money:4732567,stats:{...primary.saveData.stats,raids:28,extracts:13}};
 const cardSave=JSON.stringify({meta:{bank:346,won:4},g:null});
 sqlite.prepare('INSERT INTO chaota_saves(username,save_json,updated_at,created_at) VALUES(?,?,?,?)').run(current,cardSave,544,144);
 for(const name of [old,'222','spare','linked_old']){
  const salt=crypto.randomBytes(12).toString('hex');
  sqlite.prepare('INSERT INTO players(username,pass_salt,pass_hash,token,save_json,updated_at) VALUES(?,?,?,?,?,?)')
    .run(name,salt,digest(salt+':'+pass+':whale_extract_v1').digest('hex'),crypto.randomBytes(24).toString('hex'),JSON.stringify(oldSave),45000);
 }
 sqlite.prepare('INSERT INTO discord_identity_link(discord_id,username,linked_at) VALUES(?,?,1)').run('100000000000001104','linked_old');
 sqlite.prepare("UPDATE players SET save_json='{}' WHERE username='spare'").run();
 const badArchive=await start('recover',primary.token,{username:'spare',password:pass});
 await expectStatus(finish(badArchive,dc,primary.token),503);
 assert.equal(count('discord_legacy_profile'),0);
 sqlite.prepare("UPDATE players SET save_json=? WHERE username='spare'").run(JSON.stringify(oldSave));
 const initial=archives();
 const token=primary.token;
 const recover=(params={})=>start('recover',token,{...oldLogin,...params});
 await expectStatus(start('recover','',oldLogin),401);
 await expectStatus(start('switch',token,{username:old}),409);
 await expectStatus(recover({password:'wrong'}),401);
 await expectStatus(recover({username:'222'}),403);
 await expectStatus(recover({username:'linked_old'}),409);
 env.OWNER_DISCORD_ID=dc;
 await expectStatus(recover(),403);
 delete env.OWNER_DISCORD_ID;
 freeze(current,true);await expectStatus(recover(),403);freeze(current,false);
 freeze(old,true);await expectStatus(recover(),403);freeze(old,false);
 const session=await expectStatus(recover(),200);
 await expectStatus(finish(session,dc),409);
 await expectStatus(finish(session,dc,alt.token),409);
 await expectStatus(finish(session,dc,token,{verifier:'r'.repeat(43)}),409);
 await expectStatus(finish(session,wrong,token),403);
 await expectStatus(finish(session,dc,token),409);
 const stale=await recover();
 freeze(old,true);
 await expectStatus(finish(stale,dc,token),403);
 freeze(old,false);
 const expiring=await recover();
 sqlite.exec('UPDATE discord_oauth_intent SET expires_at=1');
 await expectStatus(finish(expiring,dc,token),409);
 const noConsent=await expectStatus(finish(await start('migrate','',oldLogin),dc),409);
 assert.match(noConsent.body.error,/找回旧账号/);
 assert.equal(count('discord_legacy_profile'),0);
 assert.deepEqual(archives(),initial);
 const race=await start('migrate','',oldLogin);
 const compete=await start('recover',alt.token,oldLogin);
 const third=await recover({username:'spare'});
 console.log('PASS session binding, old password, wrong Discord, freeze, owner, expiry, replay and existing links');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-gpu']});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true});
  let nextDiscord=dc,authCount=0,saveCount=0;
  const errors=[];
  ctx.on('page',page=>{
   page.setDefaultTimeout(6500);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(/content security policy/i.test(m.text()))errors.push(m.text())});
  });
  await ctx.routeWebSocket('**/*',s=>s.close());
  await ctx.route('**/*',async route=>{
   const q=route.request(),u=new URL(q.url()),name=u.pathname;
   const headers={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'POST, GET, OPTIONS'};
   if(name.startsWith('/api/')){
    if(q.method()==='OPTIONS')return route.fulfill({status:204,headers});
    if(name.endsWith('/save'))saveCount++;
    if(name.startsWith('/api/discord/')||name==='/api/chaota/load'||name==='/api/load'){
     const result=await req(name,{method:q.method(),body:q.postDataJSON()||{},token:(q.headers().authorization||'').slice(7)});
     return route.fulfill({status:result.status,json:result.body,headers});
    }
    return route.fulfill({json:{ok:true,enabled:true,onlineCount:1,list:[],recent:[],open:false},headers});
   }
   if(u.origin==='https://discord.com'){
    authCount++;
    const code=codeFor(nextDiscord,u.searchParams.get('code_challenge'));
    const state=u.searchParams.get('state');
    return route.fulfill({contentType:'text/html',body:'<a href="'+hub+'?code='+code+'&state='+state+'">Allow</a> <a href="'+hub+'?error=cancel&state='+state+'">Cancel</a>'});
   }
   if(u.origin!==site)return route.abort();
   if(name==='/blank')return route.fulfill({contentType:'text/html',body:'<p>ready</p>'});
   const file=path.join(__dirname,'../public',name+(name.endsWith('/')?'index.html':''));
   return fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  });
  const p=await ctx.newPage();
  const $=selector=>p.locator(selector);
  const open=async()=>{
   await $('#account-open:enabled').click();
   await $('#account-center[open]').waitFor();
  };
  const read=()=>p.evaluate(([cfg,local,story])=>[
   JSON.parse(localStorage.getItem(cfg))?.username,JSON.parse(localStorage.getItem(local))?.money,localStorage.getItem(story)
  ],[cfg,local,story]);
  const form=async(password=pass)=>{
   if(!await $('#discord-migrate-box').evaluate(e=>e.open))await $('#discord-migrate-box summary').click();
   await $('#migrate-name').fill(old);
   await $('#migrate-password').fill(password);
   await $('#discord-migrate').click();
  };
  const authorize=async(button='Allow')=>{
   await p.getByRole('link',{name:button}).waitFor();
   await p.getByRole('link',{name:button}).click();
   await $('#account-open:enabled').waitFor();
  };
  const fits=()=>p.evaluate(()=>[document.documentElement,document.querySelector('dialog')].every(e=>e.scrollWidth<=e.clientWidth+1));
  await p.goto(site+'/blank');
  await p.evaluate(({cfg,local,story,primary,cardSave})=>{
   localStorage.setItem(cfg,JSON.stringify({username:primary.username,token:primary.token,lastSyncAt:primary.updatedAt}));
   localStorage.setItem(local,JSON.stringify(primary.saveData));
   localStorage.setItem(story,cardSave);
  },{cfg,local,story,primary,cardSave});
  await p.goto(hub);
  await open();
  assert.match(await $('#discord-migrate-box summary').textContent(),/找回旧账号/);
  await form('incorrect');
  await $('#account-status:text-matches("密码不正确")').waitFor();
  assert.equal(await $('#migrate-password').inputValue(),'');
  assert(await fits());assert.equal(authCount,0);
  await form();await authorize('Cancel');
  await $('#account-status:text-matches("取消")').waitFor();
  assert.equal(count('discord_legacy_profile'),0);
  nextDiscord=wrong;await form();await authorize();
  await $('#account-status:text-matches("同一个 Discord")').waitFor();
  assert.deepEqual(await read(),[current,primary.saveData.money,cardSave]);
  assert.equal(count('discord_legacy_profile'),0);
  const tower=await ctx.newPage();
  await tower.goto(site+'/chaota/',{waitUntil:'domcontentloaded'});
  await tower.waitForFunction(()=>cloudState.status==='synced');
  assert.equal(await tower.evaluate(()=>meta.bank),346);
  nextDiscord=dc;
  let cancelLocal=false;
  p.on('dialog',d=>cancelLocal?d.dismiss():d.accept());
  await form();await authorize();
  await open();
  assert.equal(await $('#account-name').textContent(),old);
  assert.match(await $('#switch-profile').textContent(),/new_cards/);
  assert.deepEqual(await read(),[old,oldSave.money,cardSave]);
  assert(await fits());
  const pending=await p.evaluate(()=>sessionStorage.getItem('whale_hub_discord_pending_v1'));
  assert.equal(pending,null);
  await tower.waitForFunction(()=>stale===true);
  assert.equal(await tower.evaluate(()=>cloudPush({manual:true})),false);
  await tower.reload({waitUntil:'domcontentloaded'});
  await tower.waitForFunction(()=>cloudState.status==='synced');
  assert.equal(await tower.evaluate(()=>meta.bank),0);
  assert.equal(saveCount,0);
  await $('#account-close').click();
  await $('#action').click();
  await p.waitForURL(site+'/');
  await $('#lobbyView').waitFor();
  assert.equal(Number((await $('#topMoney').textContent()).replace(/\D/g,'')),oldSave.money);
  assert.equal(await p.evaluate(()=>Cloud.getSession().username),old);
  await p.goto(hub);await open();
  assert.equal(await $('#account-name').textContent(),old);
  await p.reload();await open();
  assert.equal(await $('#account-name').textContent(),old);
  assert.equal(authCount,3);
  assert.equal(count('discord_legacy_profile'),1);
  await expectStatus(finish(compete,wrong,alt.token),409);
  await expectStatus(finish(race,unused),409);
  await expectStatus(finish(third,dc,token),409);
  await expectStatus(start('migrate','',oldLogin),409);
  await expectStatus(recover({username:'spare'}),409);
  const profile=await act('profile',{},token);
  assert.equal(profile.body.otherProfile,old);
  assert(!profile.body.token&&!profile.body.saveData);
  const freezeSwitch=await start('switch',token);
  freeze(old,true);await expectStatus(finish(freezeSwitch,dc,token),403);freeze(old,false);
  const blocked=await start('switch',token);
  await expectStatus(finish(blocked,wrong,token),403);
  const strict=await finish(await start('switch',token,{username:'spare'}),dc,token,{username:'spare',action:'recover'});
  assert.equal(strict.body.username,old);
  assert.equal(strict.body.saveData.money,oldSave.money);
  const leaderboard=await req('/api/leaderboard?by=wealth',{method:'GET',token:strict.body.token});
  const item=leaderboard.body.list.find(r=>r.username===old);
  assert.equal(item.discordName,current);
  assert(!('otherProfile' in item));
  const duel=(await import('../fighter-worker.mjs')).default;
  const rank=()=>duel.fetch(new Request('https://xiaomo72.cc.cd/api/fighter/rank',{headers:{Authorization:'Bearer '+strict.body.token}}),{...env,DUEL_LIMIT:env.READ_LIMIT});
  assert.equal((await rank()).status,200);
  sqlite.prepare('INSERT INTO fighter_totals_v1 VALUES(?,1,1,0,0,3)').run(old);
  const result=await (await rank()).json();
  assert.equal(result.mine.name,current);
  assert.equal(result.mine.discordAvatarUrl,item.discordAvatarUrl);
  console.log('PASS mobile recovery, cancelled/wrong consent, independent saves, reload, competing binds and frozen target');
  cancelLocal=true;
  await $('#switch-profile').click();await authorize();
  await $('#account-status:text-matches("取消")').waitFor();
  assert.deepEqual(await read(),[old,oldSave.money,cardSave]);
  cancelLocal=false;
  await p.setViewportSize({width:740,height:360});
  assert(await fits());
  await $('#switch-profile').click();await authorize();await open();
  assert.equal(await $('#account-name').textContent(),current);
  assert.deepEqual(await read(),[current,primary.saveData.money,cardSave]);
  await tower.reload({waitUntil:'domcontentloaded'});
  await tower.waitForFunction(()=>cloudState.status==='synced');
  assert.equal(await tower.evaluate(()=>meta.bank),346);
  await tower.close();
  await p.setViewportSize({width:1280,height:800});
  await $('#switch-profile').click();await authorize();await open();
  assert.equal(await $('#account-name').textContent(),old);
  assert.deepEqual(await read(),[old,oldSave.money,cardSave]);
  await $('#signOut').click();await $('#discord-login:enabled').click();
  await authorize();await open();
  assert.equal(await $('#account-name').textContent(),current);
  assert.match(await $('#switch-profile').textContent(),/old_dive/);
  assert.equal(saveCount,0);
  assert.deepEqual(archives(),initial);
  assert.deepEqual(errors,[]);
  console.log('PASS landscape and desktop switch, returning Discord login, Chaota isolation and zero cloud save writes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
