(() => {
 const $=id=>document.getElementById(id);
 let frame=$('legacy-auth');
 const resume=$('resume-account'), resumeLogout=$('resume-logout'), message=$('auth-message');
 const account=$('account-center'), action=$('action'), login=$('login'), library=$('library');
 const dlogin=$('discord-login'), entry=$('discord-entry');
 const migrateForm=$('discord-migrate-form'), migrateBtn=$('discord-migrate'), migrateName=$('migrate-name'), migratePass=$('migrate-password');
 const migrateBox=$('discord-migrate-box'), migrateTitle=migrateBox.querySelector('summary'), migrateNote=migrateForm.querySelector('p');
 const guestText=[migrateTitle.textContent,migrateNote.textContent,migrateBtn.textContent];
 const switchBtn=$('switch-profile'), accountStatus=$('account-status');
 const hubAvatar=$('hub-avatar'), accAvatar=$('account-avatar');
 const sync=$('sync-account'), label=$('session-label'), accountOpen=$('account-open');
 const pendingKey='whale_hub_discord_pending_v1';
 let api,readyAccount='',busy=false,picker=false,discordEnabled=false,needsSync=false;
 let generation=0,redirecting=false,canRecover=false,otherProfile='';
 const plainVisit=!location.search && (!location.hash||location.hash==='#games');
 const fromGame=plainVisit && (location.hash==='#games'||[location.origin+'/',location.origin+'/fighter/',location.origin+'/chaota/',location.origin+'/idle/',location.origin+'/survival/'].includes(document.referrer.split('?')[0]));

 const originalQuery=new URLSearchParams(location.search);
 let callback=null;
 if(originalQuery.has('state')&&(originalQuery.has('code')||originalQuery.has('error'))){
  callback={state:originalQuery.get('state'),code:originalQuery.get('code'),error:originalQuery.has('error')};
  history.replaceState(null,'','/hub/');
 }

 function paintProfile(profile, fallbackUsername=''){
  const p=profile||null;
  const url=window.WhaleDC?WhaleDC.allowedAvatarUrl(p?.discordAvatarUrl||''):'';
  const dcName=p?.discordName||p?.discordGlobalName||p?.discordUsername||'';
  const dcHandle=p?.discordUsername?'@'+p.discordUsername:'';
  const shown=dcName||fallbackUsername||'';
  const fallback=(shown||'DC').slice(0,2);
  if(window.WhaleDC){
   WhaleDC.paintAvatarNode(hubAvatar,url,fallback);
   WhaleDC.paintAvatarNode(accAvatar,url,fallback);
  }
  hubAvatar.dataset.avatar='discord';
  otherProfile=p?.otherProfile||'';
  canRecover=!!p?.canRecover&&!otherProfile;
  accountOpen.textContent=otherProfile?p.username+' · '+shown:shown||'用 Discord 登录';
  $('profile-note').textContent=otherProfile?'切换后，各游戏将使用所选档案。两份进度分别保留。':'所有游戏共用此 Discord 账号。';
  switchBtn.hidden=!otherProfile;
  switchBtn.textContent=otherProfile?'切换到「'+otherProfile+'」':'切换档案';
  migrateBox.open=false;
  migrateForm.reset();
  (canRecover?$('account-recovery'):entry).append(migrateBox);
  [migrateTitle.textContent,migrateNote.textContent,migrateBtn.textContent]=canRecover?[
    '找回旧账号','可找回一个未绑定的旧账号。用当前 Discord 授权后进入旧号，两份进度都会保留，随时可以切回。','验证旧账号并找回'
  ]:guestText;
  $('account-name').textContent=p?.username||fallbackUsername||'—';
  $('account-dc-name').textContent=dcName||fallbackUsername||'Discord 用户';
  $('account-dc-handle').textContent=dcHandle;
 }

 function flip(inHall){
  const changed=library.hidden===inHall;
  login.hidden=inHall;library.hidden=!inHall;
  if(changed){
   (inHall?$('library-title'):$('login-title')).focus({preventScroll:true});
   scrollTo(0,0);
  }
 }

 function update(){
  const s=api?.status();
  const verified=!!readyAccount&&s?.available&&s.username===readyAccount;
  const enabled=!busy&&s?.available;
  const guest=enabled&&!s.username;
  library.inert=busy||!(verified||picker);
  library.setAttribute('aria-busy',String(busy));
  accountOpen.disabled=action.disabled=library.inert;
  accountOpen.classList.toggle('has-sync',!!(verified&&needsSync));
  const syncDot=$('hub-sync-dot');
  if(syncDot)syncDot.hidden=!(verified&&needsSync);
  $('account-close').disabled=busy;
  $('signOut').disabled=sync.disabled=!enabled||!verified;
  entry.hidden=!guest||!discordEnabled;
  dlogin.disabled=entry.hidden;
  switchBtn.disabled=!enabled||!verified||!otherProfile;
  migrateBtn.disabled=migrateName.disabled=migratePass.disabled=canRecover?(!enabled||!verified):entry.hidden;
  resumeLogout.hidden=!enabled||!s.username||verified;
  resume.hidden=busy||verified||discordEnabled;
 }

 // A newly created frame reads the latest account. Do not reuse a bridge after
 // another tab changes credentials, even when the display name is unchanged.
 function connect(full){
  const next=frame.cloneNode(false);
  return new Promise((resolve,reject)=>{
   const fail=()=>reject(Error('账号服务连接失败，请重试。'));
   const timer=setTimeout(fail,full?30000:12000);
   next.addEventListener('load',()=>{
    clearTimeout(timer);
    try{
     const bridge=next.contentWindow.whaleHubBridge;
     if(!bridge?.status().available)return fail();
     resolve(bridge);
    }catch{fail();}
   },{once:true});
   next.src=full?next.dataset.syncSrc:next.dataset.sessionSrc;
   frame.replaceWith(next);
   frame=next;
  });
 }

 function enter(profile){
  const s=api.status();
  if(!s.available||!s.username||s.username!==profile.username)throw Error('账号已变化，请重新连接。');
  picker=false;
  readyAccount=s.username;
  paintProfile(profile,s.username);
  message.textContent=label.textContent='';
  flip(true);
 }

 async function finishDiscord(){
  const c=callback;callback=null;
  const pending=JSON.parse(sessionStorage.getItem(pendingKey)||'null');
  sessionStorage.removeItem(pendingKey);
  if(c.error)throw Error('Discord 授权已取消，本机进度未更改。');
  if(!pending||pending.state!==c.state||!pending.verifier||!Number.isFinite(pending.until)||
     Date.now()>pending.until||pending.username!==api.status().username||
     !!pending.username!==['recover','switch'].includes(pending.action))
   throw Error('这次授权不在原页面或已过期，请重新点击 Discord 登录。');
  const r=await api.discord('finish',{action:pending.action||'login',code:c.code,state:c.state,verifier:pending.verifier});
  if(r.mode!=='login'||!r.username)throw Error('Discord 授权未完成。');
  return {username:r.username,canRecover:r.canRecover,otherProfile:r.otherProfile,
    discordName:r.discord?.name,discordUsername:r.discord?.username,
    discordGlobalName:r.discord?.globalName,discordAvatarUrl:r.discord?.avatarUrl};
 }

 async function start(allowPicker=false,notice=''){
  const id=++generation;
  // A stored account is a hint for the loading screen only. The game shelf is
  // inert until the server confirms the same linked account through the bridge.
  const returning=!callback&&(allowPicker||window.WhaleDC?.getSession().loggedIn);
  api=null;busy=true;picker=false;readyAccount='';discordEnabled=false;needsSync=false;redirecting=false;
  if(account.open)account.close();
  $('account-status').textContent='';
  message.textContent=notice;
  label.textContent=callback?'正在完成 Discord 登录…':'正在进入游戏厅…';
  paintProfile(null);
  if(returning)accountOpen.textContent='正在进入…';
  update();flip(!!returning);
  $('hub-loading')?.remove();
  try{
   const bridge=await connect(!!callback);
   if(id!==generation)return;
   api=bridge;
   let callbackError='';
   if(callback){
    try{
     const identity=await finishDiscord();
     if(id===generation)enter(identity);
     return;
    }catch(err){
     if(id!==generation)return;
     callbackError=err.message||'Discord 授权未完成。';
     message.textContent=callbackError;
    }
   }
   const s=api.status();
   if(!s.available)throw Error('账号已变化，请重新连接。');
   if(!s.username){
    const info=await api.discord('status',{});
    if(id!==generation)return;
    if(!info.enabled||!api.status().available)throw Error('登录服务暂不可用。');
    discordEnabled=true;
    picker=allowPicker;
    paintProfile(null);
    label.textContent='';
    flip(picker);
    return;
   }
   const profile=await api.discord('profile',{});
   if(id!==generation)return;
   if(profile.ok!==true||profile.linked!==true||profile.username!==s.username){
    throw Object.assign(Error('当前登录已失效，请重新使用 Discord 登录。'),{status:401});
   }
   // Only compare revisions. Pulling (and adopting) a snapshot always requires
   // an explicit action in the account dialog and the existing backup checks.
   needsSync=Number.isSafeInteger(profile.saveUpdatedAt)&&profile.saveUpdatedAt>0&&
     (profile.saveUpdatedAt>s.lastSyncAt||!(localStorage.getItem('whale_extract_save_v1:'+encodeURIComponent(s.username))||localStorage.getItem('whale_extract_save_v1')));
   enter(profile);
   if(callbackError){showAccount();accountStatus.textContent=callbackError;}
  }catch(err){
   if(id!==generation)return;
   picker=false;flip(false);label.textContent='';
   const expired=err.status===401||err.status===403;
   resume.toggleAttribute('data-expired',expired);
   resumeLogout.textContent=expired?'返回 Discord 登录':'退出 / 切换账号';
   message.textContent=expired?'当前登录已失效，请重新使用 Discord 登录。':
    (err.status===429?'连接过于频繁，请稍后重试。':'暂时无法连接账号服务，请检查网络后重试。');
  }finally{
   if(id===generation){busy=false;update();}
  }
 }


 async function beginDiscord(action='login'){
  const signed=action==='recover'||action==='switch';
  const source=api?.status();
  if(busy||!source?.available)return;
  if(signed){
   if(!readyAccount||readyAccount!==source.username||!account.open||
      (action==='recover'?!canRecover:!otherProfile))return;
  }else if(source.username||!discordEnabled)return;
  if(signed)accountStatus.textContent='正在前往 Discord…';
  const id=generation, bridge=api;
  busy=true;update();label.textContent='正在前往 Discord…';
  message.textContent='';
  try{
   const bytes=crypto.getRandomValues(new Uint8Array(32));
   const b64=a=>btoa(String.fromCharCode(...a)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
   const verifier=b64(bytes),challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
   if(id!==generation)return;
   sessionStorage.setItem(pendingKey,'{}');
   const payload={action,challenge};
   if(action==='migrate'||action==='recover'){
    const u=(migrateName?.value||'').trim(), p=migratePass?.value||'';
    if(!u||!p)throw Error('请先输入旧账号名和密码。');
    payload.username=u;
    payload.password=p;
    if(migratePass)migratePass.value='';
   }
   const r=await bridge.discord('start',payload);
   if(id!==generation)return;
   const u=new URL(r.authorize), current=api.status();
   if(!current.available||u.origin!=='https://discord.com'||u.pathname!=='/oauth2/authorize'||u.searchParams.get('state')!==r.state||u.searchParams.get('redirect_uri')!==location.origin+'/hub/'||
      !/^[a-f0-9]{64}$/.test(r.state)||u.searchParams.get('scope')!=='identify'||u.searchParams.get('code_challenge')!==challenge||current.username!==source.username)
    throw Error('授权链接或当前账号已变化。');
   sessionStorage.setItem(pendingKey,JSON.stringify({state:r.state,verifier,username:source.username,action,until:Date.now()+300000}));
   location.assign(u.href);
   redirecting=true;
  }catch(e){
   if(id!==generation)return;
   try{sessionStorage.removeItem(pendingKey);}catch{}
   (signed?accountStatus:message).textContent=e.message||'无法开始 Discord 授权。';
  }finally{
   if(id===generation&&!redirecting){busy=false;label.textContent='';update();}
  }
 }

 function showAccount(){
  $('account-status').textContent=needsSync?'《鲸渊行动》的本机进度与云档版本不同，进入前请先核对。':'';
  account.showModal();
 }

 async function apply(which){
  if(!api||busy)return;
  const id=generation;
  const owner=api.status().username;
  if(!owner||!api.status().available)return void start();
  busy=true;update();
  message.textContent='';
  $('account-status').textContent=which==='resume'?'正在核对《鲸渊行动》云档…':'';
  try{
   if(which==='resume'){
    if(owner!==readyAccount)throw Error('请先核对账号。');
    // Open a fresh full bridge only for explicit sync, with the latest local save.
    api=null;
    const bridge=await connect(true);
    if(id!==generation)return;
    api=bridge;
    if(!api.status().available||api.status().username!==owner)return void start();
   }
   const result=await api.run(which);
   if(id!==generation)return;
   if(which==='logout'){
    // Reloading a game-return link after explicit logout must stay on login.
    history.replaceState(null,'','/hub/#login');
    return void start(false,'已退出账号，本机进度仍保留。');
   }
   if(!result.available||result.username!==owner)return void start();
   needsSync=false;
   $('account-status').textContent='《鲸渊行动》云档已同步。';
  }catch(err){
   if(id!==generation)return;
   if(!api?.status().available)return void start();
   (account.open?$('account-status'):message).textContent=err.message||'操作未完成，请重试。';
  }finally{
   if(id===generation){busy=false;update();}
  }
 }

 dlogin.addEventListener('click',()=>void beginDiscord('login'));
 migrateForm.addEventListener('submit',e=>{e.preventDefault();void beginDiscord(canRecover?'recover':'migrate');});
 switchBtn.addEventListener('click',()=>void beginDiscord('switch'));
 account.addEventListener('close',()=>{migratePass.value='';migrateBox.open=false;});
 account.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 resume.addEventListener('click',()=>void start());
 $('account-close').addEventListener('click',()=>account.close());
 $('signOut').addEventListener('click',()=>void apply('logout'));
 resumeLogout.addEventListener('click',()=>void apply('logout'));
 sync.addEventListener('click',()=>void apply('resume'));
 function requireAccount(){
  if(busy)return false;
  const s=api?.status();
  if(!s?.available||s.username!==readyAccount){void start();return false;}
  if(!readyAccount){picker=false;flip(false);update();return false;}
  return true;
 }
 accountOpen.addEventListener('click',()=>{if(requireAccount())showAccount();});
 action.addEventListener('click',()=>{
  if(!requireAccount())return;
  if(needsSync)return showAccount();
  location.assign('/');
 });
 window.addEventListener('pageshow',e=>{
  if(e.persisted&&(redirecting||!busy||!api?.status().available))void start(picker);
 });
 window.addEventListener('storage',e=>{
  if(e.key!==null&&e.key!=='whale_cloud_cfg_v1')return;
  if((api&&!api.status().available)||(!api&&readyAccount))void start();
 });
 void start(fromGame);
})();

