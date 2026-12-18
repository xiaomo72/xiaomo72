// Same-origin adapter. It never implements a second login, stores a password,
// returns a session token, changes an endpoint, or submits a save.
(() => {
  if (window === parent) { location.replace('/hub/'); return; }
  try {
    if (parent.location.origin !== location.origin || parent.location.pathname.replace(/\/$/,'') !== '/hub') return;
    if(location.origin!=='https://xiaomo72.cc.cd'&&location.hostname!=='127.0.0.1'){
      Object.defineProperty(window,'whaleHubBridge',{value:Object.freeze({status:()=>({available:false,username:''})})});
      return;
    }
  } catch { return; }
  const $ = id => document.getElementById(id);
  let busy=false;
  const ok = () => !Cloud.sessionChanged() && Cloud.getSession().apiUrl === Cloud.DEFAULT_API_URL;
  const status = () => {
    const s=Cloud.getSession();
    if(!ok()) return {available:false,username:''};
    return {available:true, username:s.loggedIn?s.username:''};
  };
  async function run(action, name, password, starter) {
    if(busy) throw Error('正在核对账号，请稍候。');
    if(!ok()) throw Error('账号或连接已在其他页面更改。请刷新后重试，或使用原入口。');
    const initial=status().username;
    const toast=$('toastWrap');
    const before=new Set(toast.children);
    const message=()=>[...toast.children].filter(n=>!before.has(n)).at(-1)?.textContent;
    const fail=fallback=>{throw Error(message()||fallback);};
    busy=true;
    let u,p;
    try {
      if(action==='login'||action==='register'){
        if(initial) throw Error('已有账号登录。可继续当前账号，或先退出再换号。');
        App.openAccount(action);
        if(action==='register'){
          if(!['whale','gpt','gemini','claude'].includes(starter))throw Error('请选择初始特工。');
          App.pickRegisterHero(starter);
        }
        u=$('cloudUserInput');p=$('cloudPassInput');
        if(!u||!p) throw Error('还没载入登录表单，请重试。');
        u.value=name;p.value=password;
        const result=action==='register'?App.cloudRegister():App.cloudLogin();
        p.value='';password=undefined;
        await result;
        if(!status().username) fail(action==='register'?'未完成注册，原有进度没有被替换。':'未登录，原有进度没有被替换。');
      } else if(action==='resume'){
        if(!initial) throw Error('请先登录。');
        App.openAccount('login');
        await App.cloudPullNow();
        if(status().username!==initial || !message()?.startsWith('已拉取云档'))
          fail('未确认云档，不进入游戏。');
      } else if(action==='logout'){
        App.cloudLogout();
        if(status().username || !status().available) fail('未能退出，刷新后再试。');
      } else throw Error('未识别的账号操作。');
      return status();
    } finally {
      if(u)u.value='';
      if(p)p.value='';
      busy=false;
    }
  }
  async function discord(action,data){
    if(!ok()||busy)throw Error('账号已变化，请重开鲸渊游戏厅。');
    if(action==='status')return Cloud.discord(action,data);
    busy=true;
    try{return action==='finish'?await App.finishDiscordAccount(data):await Cloud.discord(action,data);}
    finally{busy=false;}
  }
  Object.defineProperty(window,'whaleHubBridge',{value:Object.freeze({status,run,discord})});
})();
