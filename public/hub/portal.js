(() => {
 const $=id=>document.getElementById(id), frame=$('legacy-auth');
 const form=$('account-form'), resume=$('resume-account'), message=$('auth-message');
 const account=$('account-center'), action=$('action'), submit=$('auth-submit');
 let api, readyAccount='',busy=false,mode='login';
 const nameInput=$('auth-name'),passInput=$('auth-password'), login=$('login'), library=$('library');
 const confirmInput=$('auth-confirm'), starter=$('auth-starter'), loginTab=$('auth-tab-login'),registerTab=$('auth-tab-register');
 const hallKey='whale_hub_ready_v1';
 let picker=false;
 const plainVisit=!location.search && (!location.hash||location.hash==='#games');
 const fromGame=plainVisit && (location.hash==='#games'||[location.origin+'/',location.origin+'/fighter/',location.origin+'/chaota/'].includes(document.referrer.split('?')[0]));
 function remember(name){
  try{if(name)sessionStorage.setItem(hallKey,name);else sessionStorage.removeItem(hallKey);}catch{}
 }
 function lastHall(){try{return sessionStorage.getItem(hallKey)||'';}catch{return '';}}
 const pendingKey='whale_hub_discord_pending_v1';
 const originalQuery=new URLSearchParams(location.search);
 let callback=null;
 if(originalQuery.has('state')&&(originalQuery.has('code')||originalQuery.has('error'))){
  callback={state:originalQuery.get('state'),code:originalQuery.get('code'),error:originalQuery.has('error')};
  history.replaceState(null,'','/hub/');
 }
 let discordStatusSequence=0,discordEnabled=false,canSignup=false,profileBusy=false;
 const dregister=$('discord-register'), entry=$('discord-entry'), tip=$('discord-entry-tip'),profilePanel=$('profile-panel');
 const avatars={whale:'鲸',coral:'✿',star:'✧',moon:'☽'};
 let avatarViewRevision=0;
 function allowedDiscordAvatar(raw){
  try{const u=new URL(raw);
   return u.origin==='https://cdn.discordapp.com'&&!u.username&&!u.password&&!u.hash&&u.search==='?size=64'&&
     /^\/avatars\/\d{17,20}\/(?:a_)?[a-f0-9]{32}\.png$/.test(u.pathname)?u.href:'';
  }catch{return '';}
 }
 function avatarImage(node,url,fallback){
  if(node.firstElementChild?.getAttribute('src')===url&&url)return;
  node.textContent=fallback;
  if(!url)return;
  const img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';img.decoding='async';
  img.addEventListener('error',()=>{if(img.parentElement===node)node.textContent=fallback;},{once:true});
  img.src=url;node.replaceChildren(img);
 }
 function paintAvatar(profile){
  const x=typeof profile==='string'?{avatar:profile}:profile, url=allowedDiscordAvatar(x.discordAvatarUrl||'');
  const preset=Object.hasOwn(avatars,x.presetAvatar)?x.presetAvatar:'whale';
  const id=x.avatar==='discord'&&url?'discord':Object.hasOwn(avatars,x.avatar)?x.avatar:preset;
  const face=$('hub-avatar');face.dataset.avatar=id;avatarImage(face,id==='discord'?url:'',avatars[id]||avatars[preset]);
  $('avatar-discord').hidden=!url;
  avatarImage($('avatar-discord-thumb'),url,'DC');
  for(const el of profilePanel.querySelectorAll('.avatar-option'))el.setAttribute('aria-pressed',String(el.dataset.avatar===id));
 }
 async function loadAvatar(owner,sequence){
  const revision=avatarViewRevision;
  try{const x=await api.discord('profile',{});if(sequence!==discordStatusSequence||api.status().username!==owner||revision!==avatarViewRevision)return;profilePanel.hidden=false;paintAvatar(x);}
  catch{if(sequence===discordStatusSequence&&revision===avatarViewRevision)profilePanel.hidden=true;}
 }
 profilePanel.addEventListener('click',async e=>{
  const choice=e.target.closest('.avatar-option'),owner=api?.status().username;
  if(!choice||!owner||busy||profileBusy)return;
  profileBusy=true;++avatarViewRevision;
  const btns=Array.from(profilePanel.querySelectorAll('.avatar-option'));btns.forEach(b=>b.disabled=true);
  try{const x=await api.discord('profile',{avatar:choice.dataset.avatar});if(api.status().username===owner){paintAvatar(x);$('account-status').textContent='头像已保存。';}}
  catch(err){$('account-status').textContent=err.message||'头像暂未保存。';}
  finally{profileBusy=false;btns.forEach(b=>b.disabled=false);}
 });
 const dlogin=$('discord-login'), dbind=$('discord-bind'), dpass=$('discord-password');
 function paintDiscord(s){
  entry.hidden=!discordEnabled||!!s.username||(mode==='register'&&!canSignup);
  dlogin.hidden=entry.hidden||mode==='register';
  dregister.hidden=entry.hidden||mode!=='register';
  dlogin.disabled=dregister.disabled=busy||!s.available;
  tip.textContent=mode==='register'?'填写上方账号名即可，不必设置密码。':'旧账号请先用密码登录，在账号中心绑定。';
  dbind.disabled=busy||!s.available;
 }
 async function refreshDiscord(){
  const n=++discordStatusSequence, old=api?.status();
  if(!old?.available)return;
  try{
    const info=await api.discord('status',{});
    if(n!==discordStatusSequence||api.status().username!==old.username)return;
    discordEnabled=!!info.enabled;canSignup=!!info.signup;paintDiscord(api.status());
    if(old.username&&info.profiles)void loadAvatar(old.username,n);else{profilePanel.hidden=true;paintAvatar('whale');}
    $('discord-account-area').hidden=!discordEnabled||!old.username;
    $('discord-link-state').textContent=info.linked?'已绑定 Discord':info.bindAllowed===false?'当前账号不支持绑定':'尚未绑定 Discord';
    dbind.hidden=!!info.linked||info.bindAllowed===false;
    dpass.closest('label').hidden=dbind.hidden;
    $('discord-avatar-notice').hidden=dbind.hidden||!info.discordAvatarDefault;
  }catch{
    if(n!==discordStatusSequence)return;
    discordEnabled=false;canSignup=false;paintDiscord(api.status());$('discord-account-area').hidden=true;profilePanel.hidden=true;
  }
 }
 async function beginDiscord(action){
  if(busy||!api?.status().available)return;
  busy=true;update(api.status());paintDiscord(api.status());
  const target=action==='bind'?$('account-status'):message;
  try{
    const bytes=crypto.getRandomValues(new Uint8Array(32));
    const b64=a=>btoa(String.fromCharCode(...a)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
    const verifier=b64(bytes),challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
    // Fail before calling remote auth if private-mode storage prevents proof recovery.
    sessionStorage.setItem(pendingKey,'{}');
    const password=action==='bind'?dpass.value:undefined;dpass.value='';
    const username=action==='register'?nameInput.value.trim():undefined;
    if(action==='register'&&(!username||username.length<2)){nameInput.focus();throw Error('先填一个新账号名，至少两个字符。');}
    const r=await api.discord('start',{action,challenge,password,username});
    const u=new URL(r.authorize), current=api.status();
    if(u.origin!=='https://discord.com'||u.pathname!=='/oauth2/authorize'||u.searchParams.get('state')!==r.state||u.searchParams.get('redirect_uri')!==location.origin+'/hub/'||
       !/^[a-f0-9]{64}$/.test(r.state)||u.searchParams.get('scope')!=='identify'||u.searchParams.get('code_challenge')!==challenge||
       (action==='bind'?!current.username:!!current.username))throw Error('授权链接或当前账号已变化。');
    sessionStorage.setItem(pendingKey,JSON.stringify({state:r.state,verifier,username:current.username,action,until:Date.now()+300000}));
    location.assign(u.href);return;
  }catch(e){try{sessionStorage.removeItem(pendingKey);}catch{}target.textContent=e.message||'无法开始 Discord 授权。';}
  finally{busy=false;update(api.status());paintDiscord(api.status());}
 }
 async function finishDiscord(){
  if(!callback||busy||!api?.status().available)return;
  const c=callback;callback=null;
  try{
    const pending=JSON.parse(sessionStorage.getItem(pendingKey)||'null');
    sessionStorage.removeItem(pendingKey);
    if(c.error){message.textContent='Discord 授权已取消，账号和本机进度未更改。';return;}
    if(!pending||pending.state!==c.state||Date.now()>pending.until||api.status().username!==pending.username)
      throw Error('这次授权不在原页面或已过期。请重新开始，原账号未更改。');
    busy=true;update(api.status());paintDiscord(api.status());
    const r=await api.discord('finish',{action:pending.action,code:c.code,state:c.state,verifier:pending.verifier});
    if(r.mode==='login'){readyAccount=api.status().username;flip(true);}
    else {message.textContent='Discord 已绑定到原账号，云档未更改。';}
  }catch(e){message.textContent=e.message||'Discord 授权未完成。';}
  finally{busy=false;update(api.status());void refreshDiscord();}
 }
 dlogin.addEventListener('click',()=>void beginDiscord('login'));
 dregister.addEventListener('click',()=>void beginDiscord('register'));
 dbind.addEventListener('click',()=>void beginDiscord('bind'));

 function setMode(next){
  if(busy)return;
  mode=next==='register'?'register':'login';
  const registering=mode==='register';
  loginTab.setAttribute('aria-pressed',String(!registering));
  registerTab.setAttribute('aria-pressed',String(registering));
  $('auth-extra').hidden=!registering;
  $('auth-submit-label').textContent=registering?'注册并进入':'登录';
  passInput.autocomplete=registering?'new-password':'current-password';
  passInput.placeholder=registering?'输入密码（4–32 位）':'输入原账号密码';
  passInput.value=confirmInput.value='';
  message.textContent='';
  paintDiscord(api?.status()||{username:'',available:false});
 }
 const initialTimeout=setTimeout(()=>{if(!api&&picker){picker=false;flip(false);}if(!api)message.textContent='暂时打不开账号服务，可先用原入口。';},12000);
 submit.disabled=true;
 function update(s){
  const found=!!s.username;
  submit.disabled=busy||!s.available||found;
  nameInput.disabled=passInput.disabled=confirmInput.disabled=starter.disabled=busy||!s.available||found;
  loginTab.disabled=registerTab.disabled=busy||found;
  resume.hidden=!found;
  resume.disabled=busy||!s.available;
  $('resume-logout').hidden=!found;
  $('resume-logout').disabled=busy||!s.available;
  $('signOut').disabled=busy||!s.available;
  $('account-open').disabled=busy||!s.available;
  $('account-name').textContent=s.username;
  paintDiscord(s);
  if(picker){action.disabled=busy;$('account-open').disabled=busy;return;}
  action.disabled=busy||!s.available||s.username!==readyAccount||!readyAccount;
  $('session-label').textContent=found?'已识别 '+s.username:'';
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
   let promise;
   if(which==='login'||which==='register'){
    const name=nameInput.value.trim(), password=passInput.value;
    if(!name||!password)throw Error('请输入账号和密码。');
    if(which==='register'){
     if(name.length<2||name.length>16)throw Error('账号需为 2–16 个字符。');
     if(password.length<4||password.length>32)throw Error('密码需为 4–32 个字符。');
     if(password!==confirmInput.value)throw Error('两次输入的密码不一致。');
    }
    promise=api.run(which,name,password,starter.value);
    passInput.value=confirmInput.value='';
   }else promise=api.run(which);
   const s=await promise;
   if(which==='logout'){account.close();flip(false);message.textContent='已退出账号，本机进度仍保留。';}
   else {readyAccount=s.username;flip(true);}
  }catch(e){(account.open?$('account-status'):message).textContent=e.message;}
  finally{busy=false;update(api.status());void refreshDiscord();}
 }
 function load(){
  try{api=frame.contentWindow.whaleHubBridge;}catch{}
  if(!api)return;
  clearTimeout(initialTimeout);
  if(!api.status().available)message.textContent='此页面未连接正式账号，或账号连接已变化。请使用原入口。';
  if(api.status().username && mode==='register')setMode('login');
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
 loginTab.addEventListener('click',()=>setMode('login'));
 registerTab.addEventListener('click',()=>setMode('register'));
 setMode(new URLSearchParams(location.search).get('mode'));
 if(fromGame||(plainVisit&&lastHall())){
  picker=true;flip(true);action.disabled=true;$('account-open').disabled=true;
 }
 frame.addEventListener('load',load);
 load();
 form.addEventListener('submit',e=>{e.preventDefault();if(!submit.disabled)void apply(mode);});
 resume.addEventListener('click',()=>void apply('resume'));
 function showLogin(){picker=false;flip(false);update(api.status());}
 $('account-open').addEventListener('click',()=>{if(picker)return showLogin();account.showModal();void refreshDiscord();});
 $('account-close').addEventListener('click',()=>account.close());
 $('signOut').addEventListener('click',()=>void apply('logout'));
 $('resume-logout').addEventListener('click',()=>{update(api.status());account.showModal();});
 action.addEventListener('click',()=>{
  if(picker)return showLogin();
  const s=api?.status();
  if(!s?.available || s.username!==readyAccount || !readyAccount){
   flip(false);message.textContent='账号已变化，请刷新后重新核对。';return;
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
  const s=api.status();if(!s.available){picker=false;if(account.open)account.close();flip(false);message.textContent='账号已在其他页面变化，请刷新后重试。';}
  update(s);
 });
})();
