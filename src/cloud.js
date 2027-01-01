// ==================== 《鲸渊搜打撤》云端存档 & 全服排行榜客户端 ====================
const Cloud = (() => {
  const CLOUD_CFG_KEY = 'whale_cloud_cfg_v1';
  const DC_PROFILE_KEY = 'whale_dc_profile_v1';
  const DEFAULT_API_URL = 'https://whale-cloud.2441736283bb.workers.dev';
  const OLD_DEFAULT_URL = 'https://shrill-grass-d0c7.2441736283bb.workers.dev';

  function allowedDiscordAvatarUrl(raw) {
    if (typeof raw !== 'string' || !raw) return '';
    try {
      const u = new URL(raw);
      if (u.origin !== 'https://cdn.discordapp.com' || u.username || u.password || u.hash) return '';
      if (/^\/avatars\/\d{17,20}\/(?:a_)?[a-f0-9]{32}\.png$/.test(u.pathname) && (u.search === '' || u.search === '?size=64' || u.search === '?size=128')) return u.href;
      if (/^\/embed\/avatars\/[0-5]\.png$/.test(u.pathname) && u.search === '') return u.href;
      return '';
    } catch { return ''; }
  }

  function saveDiscordProfileCache(raw, fallbackUser) {
    if (!raw || typeof raw !== 'object') return null;
    const username = String(raw.username || fallbackUser || cfg.username || '');
    if (!username) return null;
    const discordGlobalName = String(raw.discordGlobalName || raw.globalName || '').trim();
    const discordUsername = String(raw.discordUsername || '').trim();
    const discordName = String(raw.discordName || raw.name || discordGlobalName || discordUsername || '').trim();
    const discordAvatarUrl = allowedDiscordAvatarUrl(raw.discordAvatarUrl || raw.avatarUrl || '');
    const discordId = /^\d{17,20}$/.test(String(raw.discordId || raw.id || '')) ? String(raw.discordId || raw.id) : '';
    const profile = { username, discordId, discordUsername, discordGlobalName, discordName, discordAvatarUrl, forced: true, updatedAt: Date.now() };
    try { localStorage.setItem(DC_PROFILE_KEY, JSON.stringify(profile)); } catch {}
    return profile;
  }

  function getDiscordProfile() {
    if (!cfg.username || !cfg.token) return null;
    try {
      const raw = localStorage.getItem(DC_PROFILE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || p.username !== cfg.username) return null;
      return {
        username: p.username,
        discordId: String(p.discordId || ''),
        discordUsername: String(p.discordUsername || ''),
        discordGlobalName: String(p.discordGlobalName || ''),
        discordName: String(p.discordName || p.discordGlobalName || p.discordUsername || ''),
        discordAvatarUrl: allowedDiscordAvatarUrl(p.discordAvatarUrl || ''),
        forced: true,
        updatedAt: Number(p.updatedAt) || 0,
      };
    } catch { return null; }
  }

  function clearDiscordProfileCache() {
    try { localStorage.removeItem(DC_PROFILE_KEY); } catch {}
  }

  let cfg = loadCfg();
  let syncing = false;
  let lastError = '';
  let lineage=0, barrier=false, conflict=false;
  let writing=Promise.resolve();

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
    if (!base) throw new Error('请在连接设置中填写存档服务地址');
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
        const msg = String(data?.error || '');
        const err = new Error(/\b(?:Cloudflare|Workers?|D1|CF)\b/i.test(msg)
          ? `云存档暂不可用（${res.status}），请稍后重试或联系管理员`
          : (msg || `请求失败 (${res.status})`));
        err.status = res.status;
        if(data?.code)err.code=data.code;
        if(data?.cloud)err.cloud=data.cloud;
        if(path==='/api/feiyue/palace/begin'&&res.status===409&&data?.code==='PALACE_ACTIVE_RUN'&&palaceRunId(data.activeRun)){
          err.code=data.code;err.activeRun=data.activeRun;
        }
        if(path==='/api/feiyue/store'&&res.status===409&&data?.code==='FEI_STORE_REJECTED')err.code=data.code;
        if(path==='/api/feiyue/palace/finish'&&res.status===422&&data?.code==='PALACE_RUN_CLOSED')err.code=data.code;
        throw err;
      }
      return data;
    } catch (err) {
      if (err.name === 'AbortError') throw new Error('连接超时，请检查网络或存档服务地址');
      if (err instanceof TypeError && /fetch|network/i.test(err.message)) throw new Error('无法连接云端，请检查网络后重试');
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async function checkHealth(customUrl) {
    if (customUrl) {
      setApiUrl(customUrl);
    }
    return await req('/api/health');
  }

  const holdMsg='云档版本有冲突，未覆盖本机。请先核对两份进度，再选择拉取。';
  function hold(message=holdMsg){
    conflict=true;lineage++;lastError=message;
  }
  function isSame(id){return id.username===cfg.username&&id.token===cfg.token&&id.apiUrl===cfg.apiUrl;}
  function assertSame(id,checkRevision=true){
    if(!isSame(id))throw Error('云档账户或连接已切换，本次未替换本机存档。');
    const shared=loadCfg();
    if(!isSame(shared))throw Error('另一页面已切换云档账号，请先核对并重开本页。');
    if(checkRevision&&shared.lastSyncAt!==cfg.lastSyncAt){
      hold();throw Error(holdMsg);
    }
  }
  const validRevision=n=>Number.isSafeInteger(n)&&n>0;
  function validSnapshot(r){
    return validRevision(r?.updatedAt)&&r.saveData&&typeof r.saveData==='object'&&!Array.isArray(r.saveData)&&
      Number.isSafeInteger(r.saveData.money)&&r.saveData.money>=0&&Array.isArray(r.saveData.stash)&&
      Array.isArray(r.saveData.ownedSkins)&&Array.isArray(r.saveData.discovered)&&
      r.saveData.stats&&typeof r.saveData.stats==='object'&&!Array.isArray(r.saveData.stats);
  }
  function rememberRevision(n,min=0){
    if(!validRevision(n)||n<min)throw Error('未取得有效的云档版本，本机进度未覆盖。');
    cfg.lastSyncAt=n;persistCfg();
  }
  function enqueue(task){
    const p=writing.then(task);
    writing=p.catch(()=>{});
    return p;
  }
  async function exclusive(task){
    if(barrier)throw Error('已在处理云档，请稍候。');
    barrier=true;lineage++;
    try{return await enqueue(task);}
    finally{barrier=false;}
  }
  async function auth(mode, username, password, localSaveData, adopt){
    const id={...cfg};
    return exclusive(async()=>{
      assertSame(id,false);
      const res=await req('/api/auth',{
        public:true,method:'POST',
        body:{mode,username,password,saveData:mode==='register'?{equipped:{heroId:localSaveData?.equipped?.heroId}}:undefined}
      });
      assertSame(id,false);
      if(!validSnapshot(res)||!res.token||!res.username)throw Error('未拿到完整云档，本机进度未覆盖。');
      adopt?.(res);
      cfg.username=res.username;cfg.token=res.token;
      rememberRevision(res.updatedAt);
      conflict=false;lastError='';
      return res;
    });
  }

  async function discord(action, data, adopt){
    if(!['status','start','finish','profile'].includes(action))throw Error('未知的 Discord 操作。');
    const id={...cfg};
    const request=async()=>{
      assertSame(id,false);
      if(id.apiUrl!==DEFAULT_API_URL)throw Error('请使用鲸渊官方账号服务。');
      const res=await req('/api/discord/'+action,{method:'POST',body:data||{}});
      assertSame(id,false);
      if(action==='finish'){
        const paired=data.action==='recover'||data.action==='switch';
        const expected=paired
          ?id.username&&res.otherProfile===id.username&&res.username!==id.username&&!res.created&&
            res.migrated===(data.action==='recover')
          :!id.username&&['login','register','migrate'].includes(data.action);
        if(!expected||res.mode!=='login'||!res.username||!/^[a-f0-9]{48}$/.test(res.token||'')||!validSnapshot(res))
          throw Error('未收到完整原账号云档，未替换本机。');
        // Older offline card saves may predate cloud metadata. Tag their
        // original account before a profile change, without copying any data.
        if(paired&&localStorage.getItem('whale.spire.story.02')&&!localStorage.getItem('whale.spire.story.02.owner')&&
            !localStorage.getItem('whale.spire.cloud.v1')){
          localStorage.setItem('whale.spire.story.02.owner',id.username);
        }
        adopt(res);cfg.username=res.username;cfg.token=res.token;rememberRevision(res.updatedAt);conflict=false;lastError='';
        if(res.discord){
          saveDiscordProfileCache({
            username:res.username,
            discordId:res.discord.id,
            discordName:res.discord.name,
            discordUsername:res.discord.username,
            discordGlobalName:res.discord.globalName,
            discordAvatarUrl:res.discord.avatarUrl,
          },res.username);
        }
        return {ok:true,mode:'login',username:res.username,created:!!res.created,migrated:!!res.migrated,
          canRecover:!!res.canRecover,otherProfile:res.otherProfile||'',discord:res.discord||null};
      }
      if(action==='profile'&&res.ok&&res.username===id.username&&res.linked===true){
        saveDiscordProfileCache(res,cfg.username);
      }
      return res;
    };
    return action==='finish'?exclusive(request):request();
  }

  async function refreshDiscordProfile() {
    if (!cfg.token || !cfg.username || cfg.apiUrl !== DEFAULT_API_URL) return getDiscordProfile();
    try {
      await discord('profile', {});
      return getDiscordProfile();
    } catch {
      return getDiscordProfile();
    }
  }
  // 同一条本机存档分支内允许连续上传；拉取、切账号、活动账本改档会终止旧分支。
  function pushSave(saveData,requireRevision=false) {
    if(barrier||conflict)return Promise.reject(Error(barrier?'云档正在读取，未上传。':lastError||holdMsg));
    const id={...cfg}, born=lineage;
    let payload;
    try{payload=JSON.parse(JSON.stringify(saveData));}catch{return Promise.reject(Error('无法读取本机存档，未上传。'));}
    return enqueue(async()=>{
      if(born!==lineage||conflict)throw Error(lastError||'已取消旧版本的排队上传。');
      assertSame(id);
      if(!cfg.token||!validRevision(cfg.lastSyncAt))throw Error('请先登录并核对云档版本。');
      syncing=true;
      try{
        const rev=cfg.lastSyncAt;
        const res=await req('/api/save',{method:'POST',body:{saveData:payload,expectedUpdatedAt:rev,requireRevision:true}});
        assertSame(id);
        rememberRevision(res.updatedAt,rev+1);
        lastError='';
        return res;
      }catch(err){
        if(err.status===409)hold();
        else lastError=err.message||'同步失败';
        throw err;
      }finally{syncing=false;}
    });
  }

  function accountAction(path,body,adopt){
    if(barrier)return Promise.reject(Error('云档正在读取，操作未发送。'));
    const id={...cfg},born=lineage;
    return enqueue(async()=>{
      if(born!==lineage)throw Error('云档已切换，操作未发送。');
      assertSame(id);
      const rev=cfg.lastSyncAt;
      try{
        const res=await req(path,{method:'POST',body});
        assertSame(id);
        if(res.saveData){
          if(!validSnapshot(res)||res.updatedAt<rev){hold();throw Error('活动回执状态异常，请核对云端，不要重复扣费。');}
          try{adopt?.(res);}catch(err){hold(err.message);throw err;}
          lineage++;
          conflict=false;
        }
        if(res.updatedAt){
          if(!res.saveData&&res.updatedAt!==rev){hold();throw Error(holdMsg);}
          rememberRevision(res.updatedAt,rev);
        }
        lastError='';
        return res;
      }catch(err){
        if(err.status===409&&!['PALACE_ACTIVE_RUN','FEI_STORE_REJECTED'].includes(err.code))hold();
        throw err;
      }
    });
  }

  function redeemCornCash(adopt){return accountAction('/api/corn/redeem',undefined,adopt);}
  function eclipseAction(action,body={},adopt){return accountAction('/api/eclipse/'+action,body,adopt);}
  function expandCollection(body,adopt){return accountAction('/api/collection-room/expand',body,adopt);}
  function feiyueAvailability(){return req('/api/feiyue/status');}
  function feiyueStore(body,adopt){return accountAction('/api/feiyue/store',body,adopt);}

  // Keep the exact server-issued run and evidence across a lost receipt/reload.
  // This outbox does not modify the gameplay save or carry credentials.
  const palaceRunId=v=>typeof v==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
  const palaceOutboxKey=()=>cfg.token&&cfg.username
    ?'whale_palace_pending_v1:'+encodeURIComponent(cfg.apiUrl+':'+cfg.username):'';
  function palacePending(key=palaceOutboxKey()){
    if(!key)return null;
    const value=localStorage.getItem(key);
    if(!value)return null;
    const pending=JSON.parse(value);
    if(!pending||!palaceRunId(pending.run)||pending.success!==true||
      typeof pending.evidence!=='string'||!pending.evidence||pending.evidence.length>1800000)
      throw Error('朱汐宫待结算记录不完整，请勿重复出击。');
    return pending;
  }
  function palaceBegin(requestId,warnings=false){
    if(!palaceRunId(requestId))return Promise.reject(Error('对局编号无效。'));
    if(palacePending())return Promise.reject(Error('请先核对上一局奖励。'));
    return accountAction('/api/feiyue/palace/begin',{requestId,warnings:warnings===true});
  }
  async function palaceFinish(result,adopt){
    const key=palaceOutboxKey();
    if(!key)throw Error('请先登录。');
    const existing=palacePending(key);
    if(existing&&result&&(result.run!==existing.run||result.success!==true||result.evidence!==existing.evidence))
      throw Error('已有一局等待结算，不能覆盖。');
    const data=existing||result;
    if(!data||!palaceRunId(data.run)||typeof data.success!=='boolean')throw Error('没有待结算的对局。');
    if(data.success&&typeof adopt!=='function')throw Error('未连接正式存档。');
    const payload=data.success?{run:data.run,success:true,evidence:data.evidence}:{run:data.run,success:false};
    if(data.success){
      if(typeof data.evidence!=='string'||!data.evidence||data.evidence.length>1800000)throw Error('缺少有效对局凭据。');
      if(!existing)localStorage.setItem(key,JSON.stringify(payload));
    }
    let receipt;
    try{
      receipt=await accountAction('/api/feiyue/palace/finish',payload,r=>{
        if(r.ok!==true||r.run!==payload.run)throw Error('结算回执不匹配。');
        adopt?.(r);
      });
    }catch(err){
      // Discard only a matching, terminally closed run. Network/replay errors remain retryable.
      if(err.code==='PALACE_RUN_CLOSED'&&payload.success&&palaceOutboxKey()===key&&
         localStorage.getItem(key)===JSON.stringify(payload))localStorage.removeItem(key);
      throw err;
    }
    if(receipt.ok!==true||receipt.run!==payload.run||payload.success&&!validSnapshot(receipt))
      throw Error('结算回执不完整，请重试。');
    if(payload.success&&palaceOutboxKey()===key&&localStorage.getItem(key)===JSON.stringify(payload))
      localStorage.removeItem(key);
    return receipt;
  }

  async function pullSave(adopt) {
    if(!cfg.token)throw Error('请先登录云端账号');
    const id={...cfg};
    return exclusive(async()=>{
      assertSame(id,false);
      const res=await req('/api/load');
      assertSame(id,false);
      // 某个标签可能在 GET 等待时同步成功；不采纳更早的响应。
      const min=Math.max(cfg.lastSyncAt,loadCfg().lastSyncAt);
      if(res.username!==cfg.username||!validSnapshot(res)||res.updatedAt<min)
        throw Error('云端未返回完整或最新的进度，本机未覆盖。');
      adopt?.(res);
      rememberRevision(res.updatedAt,min);
      conflict=false;lastError='';
      return res;
    });
  }

  async function saveHistory(){
    if(!cfg.token)throw Error('请先登录云端账号');
    const id={...cfg};
    const res=await req('/api/save/history');
    assertSame(id,false);
    return res.history||[];
  }
  async function restoreSave(historyId,adopt){
    if(!cfg.token)throw Error('请先登录云端账号');
    const id={...cfg};
    return exclusive(async()=>{
      assertSame(id,false);
      const res=await req('/api/save/restore',{method:'POST',body:{historyId,expectedUpdatedAt:cfg.lastSyncAt}});
      assertSame(id,false);
      if(res.username!==cfg.username||!validSnapshot(res))throw Error('恢复未返回完整进度，本机未覆盖。');
      adopt?.(res);
      rememberRevision(res.updatedAt,cfg.lastSyncAt);
      conflict=false;lastError='';
      return res;
    });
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
    const next=cleanUrl(u)||DEFAULT_API_URL;
    if(next===cfg.apiUrl)return;
    // 凭证永远跟原服务地址绑定；不将现有账号凭证发给新的服务。
    if(cfg.token){hold('请先退出云档再更换连接地址。');return;}
    cfg.apiUrl=next;lineage++;
    persistCfg();
  }

  function logout() {
    if(barrier)return false;
    if(!isSame(loadCfg()))return false;
    lineage++;conflict=false;
    cfg.username = '';
    cfg.token = '';
    cfg.lastSyncAt = 0;
    lastError = '';
    persistCfg();
    clearDiscordProfileCache();
    return true;
  }

  async function court(action,body={}) {
    const id={...cfg};
    assertSame(id,false);
    if(!id.token||id.apiUrl!==DEFAULT_API_URL||location.origin!=='https://xiaomo72.cc.cd')throw Error('请从鲸渊游戏厅登录后进入');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),9000);
    try {
      const response=await fetch('/api/court',{method:'POST',cache:'no-store',redirect:'error',credentials:'omit',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+id.token},
        body:JSON.stringify({...body,action}),signal:controller.signal});
      const data=await response.json().catch(()=>null);
      assertSame(id,false);
      if(!response.ok||data?.ok!==true)throw Object.assign(Error(data?.error||'王廷暂时无法连接'),{status:response.status});
      return data;
    } finally{clearTimeout(timer)}
  }
  function getSession() {
    return {
      apiUrl: cfg.apiUrl,
      username: cfg.username,
      loggedIn: !!(cfg.token && cfg.username),
      lastSyncAt: cfg.lastSyncAt,
      syncing:syncing||barrier,
      conflict,
      lastError,
    };
  }

  return {
    DEFAULT_API_URL,
    getSession,court,sessionChanged:()=>!isSame(loadCfg()),
    setApiUrl,
    checkHealth,
    auth,discord,getDiscordProfile,refreshDiscordProfile,allowedDiscordAvatarUrl,
    pushSave,
    redeemCornCash,eclipseAction,eclipseStatus:()=>req('/api/eclipse/status'),
    pullSave,saveHistory,restoreSave,expandCollection,feiyueAvailability,feiyueStore,palaceBegin,palacePending,palaceFinish,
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
