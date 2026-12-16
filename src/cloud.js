// ==================== 《鲸渊搜打撤》云端存档 & 全服排行榜客户端 ====================
const Cloud = (() => {
  const CLOUD_CFG_KEY = 'whale_cloud_cfg_v1';
  const DEFAULT_API_URL = 'https://whale-cloud.2441736283bb.workers.dev';
  const OLD_DEFAULT_URL = 'https://shrill-grass-d0c7.2441736283bb.workers.dev';

  let cfg = loadCfg();
  let syncing = false;
  let lastError = '';

  function loadCfg() {
    try {
      const raw = localStorage.getItem(CLOUD_CFG_KEY);
      if (!raw) return { apiUrl: DEFAULT_API_URL, username: '', token: '', lastSyncAt: 0 };
      const parsed = JSON.parse(raw);
      let apiUrl = String(parsed.apiUrl || DEFAULT_API_URL).replace(/\/+$/, '');
      if (!apiUrl || apiUrl === OLD_DEFAULT_URL) apiUrl = DEFAULT_API_URL;
      return {
        apiUrl,
        username: String(parsed.username || ''),
        token: String(parsed.token || ''),
        lastSyncAt: Number(parsed.lastSyncAt) || 0,
      };
    } catch {
      return { apiUrl: DEFAULT_API_URL, username: '', token: '', lastSyncAt: 0 };
    }
  }

  function persistCfg() {
    try { localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg)); } catch {}
  }

  function cleanUrl(u) {
    let s = String(u || '').trim().replace(/\/+$/, '');
    if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s;
    return s;
  }

  async function req(path, opts = {}) {
    const base = cleanUrl(cfg.apiUrl || DEFAULT_API_URL);
    if (!base) throw new Error('请先填写 Cloudflare Worker 网址');
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (cfg.token && !opts.public) headers['Authorization'] = 'Bearer ' + cfg.token;

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(base + path, {
        method: opts.method || 'GET',
        headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || data.ok === false) {
        const err = new Error((data && data.error) || `请求失败 (${res.status})`);
        err.status = res.status;
        throw err;
      }
      lastError = '';
      return data;
    } catch (err) {
      if (err.name === 'AbortError') throw new Error('连接云端超时，请检查 Worker 地址或网络');
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async function checkHealth(customUrl) {
    if (customUrl) {
      cfg.apiUrl = cleanUrl(customUrl);
      persistCfg();
    }
    return await req('/api/health');
  }

  async function registrationProof() {
    const {sitekey}=await req('/api/registration',{public:true});
    if(!sitekey)return '';
    return new Promise((resolve,reject)=>{
      const dialog=document.createElement('dialog'),slot=document.createElement('div'),close=document.createElement('button');
      dialog.style.cssText='padding:12px;border:none;border-radius:16px;max-width:96vw';
      dialog.append('请先完成人机验证',slot,close);close.textContent='取消';
      document.body.append(dialog);dialog.showModal();
      let id,finished=false;
      function finish(value){
        if(finished)return;
        finished=true;clearTimeout(timeout);
        if(id!=null)window.turnstile?.remove(id);
        dialog.remove();
        if(value)resolve(value);else reject(Error('验证未完成，注册已取消'));
      }
      const timeout=setTimeout(()=>finish(),120000);
      close.onclick=dialog.oncancel=()=>finish();
      function render(){
        if(finished)return;
        try{id=window.turnstile.render(slot,{sitekey,action:'register',size:'compact',callback:finish,
          'error-callback':()=>finish(),'expired-callback':()=>finish()})}catch{finish()}
      }
      if(window.turnstile)return render();
      const script=document.createElement('script');
      script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload=render;script.onerror=()=>finish();document.head.append(script);
    });
  }
  async function auth(mode, username, password, localSaveData) {
    const proof=mode==='register'?await registrationProof():undefined;
    const res = await req('/api/auth', {
      method: 'POST',
      body: { mode, username, password, proof, saveData: mode==='register'?{equipped:{heroId:localSaveData?.equipped?.heroId}}:undefined },
    });
    cfg.username = res.username;
    cfg.token = res.token;
    cfg.lastSyncAt = res.updatedAt || Date.now();
    persistCfg();
    return res;
  }

  // 串行写入，防止快速上架再取回时旧快照覆盖新快照。
  let writing=Promise.resolve();
  function pushSave(saveData,requireRevision=false) {
    const account=cfg.username, api=cfg.apiUrl;
    const task=writing.then(()=>{
      if(!cfg.token || account!==cfg.username || api!==cfg.apiUrl) throw Error('云档账户已切换');
      return writeSave(saveData,requireRevision);
    });
    writing=task.catch(()=>{});
    return task;
  }

  async function writeSave(saveData,requireRevision) {
    if (!cfg.token) return null;
    syncing = true;
    try {
      const res = await req('/api/save', {
        method: 'POST',
        body: { saveData,expectedUpdatedAt:cfg.lastSyncAt,requireRevision:requireRevision===true },
      });
      cfg.lastSyncAt = res.updatedAt || Date.now();
      persistCfg();
      return res;
    } catch (err) {
      lastError = err.message || '同步失败';
      throw err;
    } finally {
      syncing = false;
    }
  }

  function redeemCornCash(){
    const account=cfg.username, api=cfg.apiUrl, token=cfg.token;
    const task=writing.then(async()=>{
      if(!token||cfg.token!==token||cfg.username!==account||cfg.apiUrl!==api)throw Error('云档账户已切换');
      const receipt=await req('/api/corn/redeem',{method:'POST'});
      if(cfg.token!==token||cfg.username!==account||cfg.apiUrl!==api)throw Error('云档账户已切换，请重新拉取原账号确认');
      cfg.lastSyncAt=receipt.updatedAt;persistCfg();return receipt;
    });
    writing=task.catch(()=>{});
    return task;
  }
  async function pullSave() {
    if (!cfg.token) throw new Error('请先登录云端账号');
    const res = await req('/api/load');
    cfg.lastSyncAt = res.updatedAt || Date.now();
    persistCfg();
    return res;
  }

  let lastServerNow = 0;
  let lastOnlineCount = null;

  async function fetchLeaderboardPage(by = 'wealth') {
    const res = await req('/api/leaderboard?by=' + encodeURIComponent(by));
    if (Number.isFinite(res.serverNow)) lastServerNow = res.serverNow;
    if (Number.isFinite(res.onlineCount)) lastOnlineCount = res.onlineCount;
    return {
      list: Array.isArray(res.list) ? res.list : [],
      me: res.me || null,
      totalCount: Number.isFinite(res.totalCount) ? res.totalCount : null,
      limit: Number.isFinite(res.limit) ? res.limit : 20,
      by: res.by || by,
    };
  }

  async function fetchLeaderboard(by = 'wealth') {
    const page = await fetchLeaderboardPage(by);
    return page.list.slice(0, 20);
  }

  async function pingPresence(payload) {
    const res = await req('/api/presence', {
      method: 'POST',
      body: payload,
    });
    if (Number.isFinite(res.serverNow)) lastServerNow = res.serverNow;
    if (Number.isFinite(res.onlineCount)) lastOnlineCount = res.onlineCount;
    return res;
  }

  async function fetchPresence() {
    const res = await req('/api/presence', { public: true });
    if (Number.isFinite(res.serverNow)) lastServerNow = res.serverNow;
    if (Number.isFinite(res.onlineCount)) lastOnlineCount = res.onlineCount;
    return res;
  }

  function leavePresence(clientId) {
    const base = cleanUrl(cfg.apiUrl || DEFAULT_API_URL);
    if (!base || !clientId) return;
    const body = JSON.stringify({ clientId });
    try {
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon(base + '/api/presence/leave', body);
        return;
      }
    } catch {}
    try {
      fetch(base + '/api/presence/leave', { method: 'POST', body, keepalive: true }).catch(() => {});
    } catch {}
  }

  function setApiUrl(u) {
    cfg.apiUrl = cleanUrl(u) || DEFAULT_API_URL;
    persistCfg();
  }

  function logout() {
    cfg.username = '';
    cfg.token = '';
    cfg.lastSyncAt = 0;
    lastError = '';
    persistCfg();
  }

  function getSession() {
    return {
      apiUrl: cfg.apiUrl,
      username: cfg.username,
      loggedIn: !!(cfg.token && cfg.username),
      lastSyncAt: cfg.lastSyncAt,
      syncing,
      lastError,
    };
  }

  return {
    DEFAULT_API_URL,
    getSession,
    setApiUrl,
    checkHealth,
    auth,
    pushSave,
    redeemCornCash,
    pullSave,
    fetchLeaderboard,
    fetchLeaderboardPage,
    pingPresence,
    fetchPresence,
    leavePresence,
    getLastMeta: () => ({ serverNow: lastServerNow, onlineCount: lastOnlineCount }),
    gallery:user=>req('/api/gallery?user='+encodeURIComponent(user),{public:true}),
    arrivals:()=>req('/api/arrivals',{public:true}),
    announce:()=>req('/api/arrivals',{method:'POST'}),
    logout,
  };
})();
