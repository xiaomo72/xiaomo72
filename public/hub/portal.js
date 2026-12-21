(() => {
 const $=id=>document.getElementById(id), frame=$('legacy-auth');
 const resume=$('resume-account'), resumeLogout=$('resume-logout'), message=$('auth-message');
 const account=$('account-center'), action=$('action'), login=$('login'), library=$('library');
 const dlogin=$('discord-login'), entry=$('discord-entry'), tip=$('discord-entry-tip');
 const migrateForm=$('discord-migrate-form'), migrateBtn=$('discord-migrate'), migrateName=$('migrate-name'), migratePass=$('migrate-password');
 const hubAvatar=$('hub-avatar'), accAvatar=$('account-avatar');
 const hallKey='whale_hub_ready_v1', pendingKey='whale_hub_discord_pending_v1';
 let api, readyAccount='', busy=false, picker=false;
 let discordStatusSequence=0, discordEnabled=false, currentProfile=null;

 const plainVisit=!location.search && (!location.hash||location.hash==='#games');
 const fromGame=plainVisit && (location.hash==='#games'||[location.origin+'/',location.origin+'/fighter/',location.origin+'/chaota/',location.origin+'/idle/'].includes(document.referrer.split('?')[0]));

 function remember(name){
  try{if(name)sessionStorage.setItem(hallKey,name);else sessionStorage.removeItem(hallKey);}catch{}
 }
 function lastHall(){try{return sessionStorage.getItem(hallKey)||'';}catch{return '';}}

 const originalQuery=new URLSearchParams(location.search);
 let callback=null;
 if(originalQuery.has('state')&&(originalQuery.has('code')||originalQuery.has('error'))){
  callback={state:originalQuery.get('state'),code:originalQuery.get('code'),error:originalQuery.has('error')};
  history.replaceState(null,'','/hub/');
 }

 function paintProfile(profile, fallbackUsername=''){
  const p=profile||null;
  currentProfile=p;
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
  $('account-open').textContent=shown?shown:'用 Discord 登录';
  $('account-name').textContent=p?.username||fallbackUsername||'—';
  $('account-dc-name').textContent=dcName||fallbackUsername||'Discord 用户';
  $('account-dc-handle').textContent=dcHandle&&dcHandle!=='@'+dcName?dcHandle:(dcHandle||'');
 }

 async function loadProfile(owner,sequence){
  const cached=window.WhaleDC?WhaleDC.getCached():null;
  if(cached&&cached.username===owner)paintProfile(cached,owner);
  try{
   const x=await api.discord('profile',{});
   if(sequence!==discordStatusSequence||api.status().username!==owner)return;
   const saved=window.WhaleDC?WhaleDC.save(x):x;
   paintProfile(saved||x,owner);
  }catch{
   if(sequence===discordStatusSequence&&cached&&cached.username===owner)paintProfile(cached,owner);
  }
 }

 function paintDiscord(s){
  const loggedIn=!!s.username;
  entry.hidden=loggedIn;
  dlogin.hidden=loggedIn;
  dlogin.disabled=busy||!s.available||!discordEnabled;
  if(migrateBtn)migrateBtn.disabled=busy||!s.available||!discordEnabled;
  if(migrateName)migrateName.disabled=busy||!s.available||loggedIn;
  if(migratePass)migratePass.disabled=busy||!s.available||loggedIn;
  if(!loggedIn&&s.available&&!discordEnabled){
   tip.textContent='正在连接 Discord 登录服务…';
  }else if(!loggedIn){
   tip.textContent='首次使用 Discord 登录将自动创建鲸渊账号（¥15,000 起步）；已绑定账号直接恢复原云档。';
  }
 }

 async function refreshDiscord(){
  const n=++discordStatusSequence, old=api?.status();
  if(!old?.available)return;
  try{
   const info=await api.discord('status',{});
   if(n!==discordStatusSequence||api.status().username!==old.username)return;
   discordEnabled=!!info.enabled;
   paintDiscord(api.status());
   if(old.username){
    void loadProfile(old.username,n);
   }else{
    paintProfile(null,'');
   }
  }catch{
   if(n!==discordStatusSequence)return;
   discordEnabled=false;
   paintDiscord(api.status());
   if(!old.username)tip.textContent='Discord 登录服务暂不可用，请稍后重试。';
  }
 }

 async function beginDiscord(action='login'){
  if(busy||!api?.status().available||!discordEnabled)return;
  busy=true;update(api.status());paintDiscord(api.status());
  message.textContent='';
  try{
   const bytes=crypto.getRandomValues(new Uint8Array(32));
   const b64=a=>btoa(String.fromCharCode(...a)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
   const verifier=b64(bytes),challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
   sessionStorage.setItem(pendingKey,'{}');
   const payload={action,challenge};
   if(action==='migrate'){
    const u=(migrateName?.value||'').trim(), p=migratePass?.value||'';
    if(!u||!p)throw Error('请先输入旧账号名和密码，再点击迁入 Discord。');
    payload.username=u;
    payload.password=p;
    if(migratePass)migratePass.value='';
   }
   const r=await api.discord('start',payload);
   const u=new URL(r.authorize), current=api.status();
   if(u.origin!=='https://discord.com'||u.pathname!=='/oauth2/authorize'||u.searchParams.get('state')!==r.state||u.searchParams.get('redirect_uri')!==location.origin+'/hub/'||
      !/^[a-f0-9]{64}$/.test(r.state)||u.searchParams.get('scope')!=='identify'||u.searchParams.get('code_challenge')!==challenge||!!current.username)
    throw Error('授权链接或当前账号已变化。');
   sessionStorage.setItem(pendingKey,JSON.stringify({state:r.state,verifier,username:'',action,until:Date.now()+300000}));
   location.assign(u.href);return;
  }catch(e){
   try{sessionStorage.removeItem(pendingKey);}catch{}
   message.textContent=e.message||'无法开始 Discord 授权。';
  }finally{
   busy=false;update(api.status());paintDiscord(api.status());
  }
 }

 async function finishDiscord(){
  if(!callback||busy||!api?.status().available)return;
  const c=callback;callback=null;
  try{
   const pending=JSON.parse(sessionStorage.getItem(pendingKey)||'null');
   sessionStorage.removeItem(pendingKey);
   if(c.error){message.textContent='Discord 授权已取消，本机进度未更改。';return;}
   if(!pending||pending.state!==c.state||Date.now()>pending.until||api.status().username!==pending.username)
    throw Error('这次授权不在原页面或已过期，请重新点击 Discord 登录。');
   busy=true;update(api.status());paintDiscord(api.status());
   const r=await api.discord('finish',{action:pending.action||'login',code:c.code,state:c.state,verifier:pending.verifier});
   if(r.mode==='login'){
    const s=api.status();
    if(r.discord&&window.WhaleDC){
     const saved=WhaleDC.save({
      username:s.username,
      discordId:r.discord.id,
      discordName:r.discord.name,
      discordUsername:r.discord.username,
      discordGlobalName:r.discord.globalName,
      discordAvatarUrl:r.discord.avatarUrl,
     });
     paintProfile(saved,s.username);
    }
    picker=false;
    readyAccount=s.username;
    flip(true);
   }
  }catch(e){
   message.textContent=e.message||'Discord 授权未完成。';
  }finally{
   busy=false;update(api.status());void refreshDiscord();
  }
 }

 dlogin.addEventListener('click',()=>void beginDiscord('login'));
 if(migrateForm)migrateForm.addEventListener('submit',e=>{e.preventDefault();void beginDiscord('migrate');});

 const initialTimeout=setTimeout(()=>{
  if(!api&&picker){picker=false;flip(false);}
  if(!api)message.textContent='暂时打不开账号服务，请刷新页面重试。';
 },12000);

 function update(s){
  const found=!!s.username;
  resume.hidden=!found;
  resume.disabled=busy||!s.available;
  resumeLogout.hidden=!found;
  resumeLogout.disabled=busy||!s.available;
  $('signOut').disabled=busy||!s.available;
  $('account-open').disabled=busy||!s.available;
  paintDiscord(s);
  const shown=currentProfile?.discordName||s.username;
  if(picker){
   action.disabled=busy;
   $('account-open').disabled=busy;
   if(!found)paintProfile(null,'');
   return;
  }
  action.disabled=busy||!s.available||s.username!==readyAccount||!readyAccount;
  $('session-label').textContent=found?'已识别 Discord 账号：'+shown:'';
  if(found&&!currentProfile)paintProfile(window.WhaleDC?.getCached(),s.username);
 }

 function flip(inGameHall){
  if(!picker)remember(inGameHall?readyAccount:'');
  login.hidden=inGameHall; library.hidden=!inGameHall;
  if(!inGameHall)readyAccount='';
  (inGameHall?$('library-title'):$('login-title')).focus({preventScroll:true});
  scrollTo(0,0);
 }

 async function apply(which){
  if(!api||busy)return;
  busy=true;update(api.status());
  message.textContent='';
  $('account-status').textContent='';
  try{
   const s=await api.run(which);
   if(which==='logout'){
    if(window.WhaleDC)WhaleDC.clear();
    paintProfile(null,'');
    account.close();flip(false);
    message.textContent='已退出 Discord 账号，本机进度仍保留。';
   }else{
    readyAccount=s.username;
    flip(true);
   }
  }catch(e){
   (account.open?$('account-status'):message).textContent=e.message;
  }finally{
   busy=false;update(api.status());void refreshDiscord();
  }
 }

 function load(){
  try{api=frame.contentWindow.whaleHubBridge;}catch{}
  if(!api)return;
  clearTimeout(initialTimeout);
  if(!api.status().available)message.textContent='此页面未连接正式账号，或账号连接已变化，请刷新重试。';
  const s=api.status();
  if(!callback&&plainVisit&&!busy&&!readyAccount){
   if(s.available&&s.username&&s.username===lastHall()){
    picker=false;readyAccount=s.username;flip(true);
   }else{
    if(!s.username||s.username!==lastHall())remember('');
    if(fromGame){picker=true;flip(true);}else if(picker){picker=false;flip(false);}
   }
  }
  update(s);void refreshDiscord();void finishDiscord();
 }

 if(fromGame||(plainVisit&&lastHall())){
  picker=true;flip(true);action.disabled=true;$('account-open').disabled=true;
 }
 frame.addEventListener('load',load);
 load();
 resume.addEventListener('click',()=>void apply('resume'));
 function showLogin(){picker=false;flip(false);update(api.status());}
 $('account-open').addEventListener('click',()=>{
  if(picker&&!api?.status().username)return showLogin();
  if(!api?.status().username)return showLogin();
  account.showModal();void refreshDiscord();
 });
 $('account-close').addEventListener('click',()=>account.close());
 $('signOut').addEventListener('click',()=>void apply('logout'));
 resumeLogout.addEventListener('click',()=>{update(api.status());account.showModal();});
 action.addEventListener('click',()=>{
  if(picker){
   const s=api?.status();
   if(s?.available&&s.username){readyAccount=s.username;picker=false;remember(readyAccount);}
   else return showLogin();
  }
  const s=api?.status();
  if(!s?.available || s.username!==readyAccount || !readyAccount){
   flip(false);message.textContent='请先使用 Discord 登录。';return;
  }
  location.assign('/');
 });
 window.addEventListener('pageshow',e=>{
  if(e.persisted&&api&&readyAccount){
   const s=api.status();
   if(!s.available||s.username!==readyAccount){account.close();flip(false);update(s);}
  }
 });
 window.addEventListener('storage',e=>{
  if(e.key!=='whale_cloud_cfg_v1'||!api||busy)return;
  const s=api.status();
  if(!s.available){picker=false;if(account.open)account.close();flip(false);message.textContent='账号已在其他页面变化，请刷新后重试。';}
  update(s);
 });
})();
