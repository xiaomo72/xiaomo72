// Same-origin adapter. Discord-only login bridge; never exposes session tokens or submits saves.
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
  const light=typeof App==='undefined';
  let busy=false;
  const ok = () => !Cloud.sessionChanged() && Cloud.getSession().apiUrl === Cloud.DEFAULT_API_URL;
  const status = () => {
    const s=Cloud.getSession();
    if(!ok()) return {available:false,username:''};
    return {available:true, username:s.loggedIn?s.username:'', lastSyncAt:s.lastSyncAt};
  };
  async function run(action) {
    if(busy) throw Error('正在核对账号，请稍候。');
    if(!ok()) throw Error('账号或连接已在其他页面更改。请刷新后重试。');
    const initial=status().username;
    if(light){
      if(action!=='logout')throw Error('请先加载云档服务。');
      if(!Cloud.logout() || !ok())throw Error('退出失败，请刷新后重试。');
      Presence.pulse(false);
      return status();
    }
    const toast=$('toastWrap');
    const before=new Set(toast.children);
    const message=()=>[...toast.children].filter(n=>!before.has(n)).at(-1)?.textContent;
    const fail=fallback=>{throw Error(message()||fallback);};
    busy=true;
    try {
      if(action==='resume'){
        if(!initial) throw Error('请先使用 Discord 登录。');
        await App.cloudPullNow();
        if(status().username!==initial || !message()?.startsWith('已拉取云档'))
          fail('未确认云档，不进入游戏。');
      } else if(action==='logout'){
        App.cloudLogout();
        if(status().username || !status().available) fail('未能退出，刷新后再试。');
      } else {
        throw Error('鲸渊现已仅支持 Discord 登录。');
      }
      return status();
    } finally {
      busy=false;
    }
  }
  async function discord(action,data){
    if(!ok()||busy)throw Error('账号已变化，请重开鲸渊游戏厅。');
    if(light&&action==='finish')throw Error('请先加载云档服务。');
    if(action==='status'||action==='profile')return Cloud.discord(action,data);
    busy=true;
    try{return action==='finish'?await App.finishDiscordAccount(data):await Cloud.discord(action,data);}
    finally{busy=false;}
  }
  Object.defineProperty(window,'whaleHubBridge',{value:Object.freeze({status,run,discord})});
  if(light&&ok()){
    let skinId='azure', nickname='';
    try {
      const save=JSON.parse(localStorage.getItem('whale_extract_save_v1')||'null');
      skinId=save?.equipped?.skinId||skinId;
      nickname=save?.nickname||'';
    } catch {}
    Presence.start(()=>{
      const user=status().username;
      return {username:user,nickname:Cloud.getDiscordProfile()?.discordName||nickname||user||'特工',skinId,status:'lobby'};
    });
  }
})();
