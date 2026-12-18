(() => {
 const $=id=>document.getElementById(id), frame=$('legacy-auth');
 const form=$('account-form'), resume=$('resume-account'), message=$('auth-message');
 const account=$('account-center'), action=$('action'), submit=$('auth-submit');
 let api, readyAccount='',busy=false,mode='login';
 const nameInput=$('auth-name'),passInput=$('auth-password'), login=$('login'), library=$('library');
 const confirmInput=$('auth-confirm'), starter=$('auth-starter'), loginTab=$('auth-tab-login'),registerTab=$('auth-tab-register');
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
 }
 const initialTimeout=setTimeout(()=>{if(!api)message.textContent='暂时打不开账号服务，可先用原入口。';},12000);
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
  action.disabled=busy||!s.available||s.username!==readyAccount||!readyAccount;
  $('session-label').textContent=found?'已识别 '+s.username:'';
 }
 function flip(inGameHall){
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
  finally{busy=false;update(api.status());}
 }
 function load(){
  try{api=frame.contentWindow.whaleHubBridge;}catch{}
  if(!api)return;
  clearTimeout(initialTimeout);
  if(!api.status().available)message.textContent='此页面未连接正式账号，或账号连接已变化。请使用原入口。';
  if(api.status().username && mode==='register')setMode('login');
  update(api.status());
 }
 loginTab.addEventListener('click',()=>setMode('login'));
 registerTab.addEventListener('click',()=>setMode('register'));
 setMode(new URLSearchParams(location.search).get('mode'));
 frame.addEventListener('load',load);
 load();
 form.addEventListener('submit',e=>{e.preventDefault();if(!submit.disabled)void apply(mode);});
 resume.addEventListener('click',()=>void apply('resume'));
 $('account-open').addEventListener('click',()=>account.showModal());
 $('account-close').addEventListener('click',()=>account.close());
 $('signOut').addEventListener('click',()=>void apply('logout'));
 $('resume-logout').addEventListener('click',()=>{update(api.status());account.showModal();});
 action.addEventListener('click',()=>{
  const s=api?.status();
  if(!s?.available || s.username!==readyAccount || !readyAccount){
   flip(false);message.textContent='账号已变化，请刷新后重新核对。';return;
  }
  location.assign('/');
 });
 window.addEventListener('storage',e=>{
  if(e.key!=='whale_cloud_cfg_v1'||!api||busy)return;
  const s=api.status();if(!s.available){if(account.open)account.close();flip(false);message.textContent='账号已在其他页面变化，请刷新后重试。';}
  update(s);
 });
})();
