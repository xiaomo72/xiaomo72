// ==================== 《鲸渊行动》大厅整备、仓库、商店与 HUD 控制器 ====================
const App = (() => {
  const HUD_BTNS = {
    fire:     { id: 'fireBtn',     label: '🔥 开火',       short: '🔥开火', required: true },
    skill:    { id: 'skillBtn',    label: '🐳 技能 E',     short: '🐳技能', required: false },
    dash:     { id: 'dashBtn',     label: '💨 闪避',       short: '💨闪避', required: false },
    reload:   { id: 'reloadBtn',   label: '🔄 换弹',       short: '🔄换弹', required: false },
    heal:     { id: 'healBtn',     label: '🍪 吃药 Q',     short: '🍪吃药', required: false },
    interact: { id: 'interactBtn', label: '📦 搜刮',       short: '📦搜刮', required: true },
    dose:     { id: 'doseStrip',   label: '💊 快捷药品条', short: '💊药品', required: false },
    bag:      { id: 'bagBtn',      label: '🎒 背包',       short: '🎒背包', required: true },
    armor:    { id: 'quickArmor',  label: '🛡️ 修甲',       short: '🛡️修甲', required: false },
  };

  function defaultHudLayout() {
    return { v: 2, mirror: false, swapStick: false, opacity: 0.92, portrait: {}, landscape: {} };
  }

  function normalizeHudLayout(raw) {
    const base = defaultHudLayout();
    if (!raw || typeof raw !== 'object') return base;
    const clampNum = (v, lo, hi, def) => (typeof v === 'number' && Number.isFinite(v)) ? Math.max(lo, Math.min(hi, v)) : def;
    const legacyScale = !(raw.v >= 2) && typeof raw.scale === 'number' && Number.isFinite(raw.scale) && Math.abs(raw.scale - 1) > 0.001
      ? clampNum(raw.scale, 0.75, 1.35, 1)
      : 1;
    const out = {
      v: 2,
      mirror: Boolean(raw.mirror),
      swapStick: Boolean(raw.swapStick),
      opacity: Math.round(clampNum(raw.opacity, 0.35, 1, 0.92) * 20) / 20,
      portrait: {},
      landscape: {},
    };
    for (const orient of ['portrait', 'landscape']) {
      const src = raw[orient] && typeof raw[orient] === 'object' ? raw[orient] : {};
      for (const [key, meta] of Object.entries(HUD_BTNS)) {
        const c = src[key] && typeof src[key] === 'object' ? src[key] : null;
        if (!c && legacyScale === 1) continue;
        const dx = c ? Math.round(clampNum(c.dx, -1200, 1200, 0)) : 0;
        const dy = c ? Math.round(clampNum(c.dy, -1200, 1200, 0)) : 0;
        const rawS = (c ? clampNum(c.s, 0.65, 1.6, 1) : 1) * legacyScale;
        const s = Math.round(clampNum(rawS, 0.65, 1.6, 1) * 20) / 20;
        const hidden = meta.required ? false : Boolean(c && c.hidden);
        if (dx !== 0 || dy !== 0 || s !== 1 || hidden) {
          out[orient][key] = { dx, dy, s, hidden };
        }
      }
    }
    return out;
  }

  function defaultSave() {
    return {
      money: 15000,
      stash: [],
      ownedWeapons: ['bubble_smg'],
      ownedArmors: ['cloth'],
      ownedBackpacks: ['pouch'],
      ownedSafeboxes: ['safe2'],
      ownedHeroes: ['whale'],
      ownedSkins: ['azure'],
      weaponDurability: { bubble_smg: 100 },
      armorDurability: { cloth: 100 },
      medicines: {gel:1,foam:1,rush:1},
      repairKits: { rk_t2: 1 },
      heroPicked: false,
      warnings:false,
      cornCharmOwned:false,
      cornCashClaimedAt:0,
      hudLayout: defaultHudLayout(),
      equipped: {
        heroId: 'whale',
        weaponId: 'bubble_smg',
        armorId: 'cloth',
        backpackId: 'pouch',
        safeboxId: 'safe2',
        skinId: 'azure',
        cornCharm:false,
      },
      selectedMapId: 'shallow_station',
      selectedDifficultyId: 'normal',
      discovered: [], // 已图鉴解锁的物品 id
      stats: {
        raids: 0,
        extracts: 0,
        kills: 0,
        bestRun: 0,
      },
    };
  }

  // 防丢档:本机档按账号分开存;旧全局键只迁移给第一个登录账号一次,不串号。
  function localSaveKey(username){
    const user=username!==undefined?username:(typeof Cloud!=='undefined'?Cloud.getSession().username:'');
    return user?SAVE_KEY+':'+encodeURIComponent(user):SAVE_KEY;
  }
  function migrateLegacyLocalSave(){
    try{
      const user=typeof Cloud!=='undefined'?Cloud.getSession().username:'';
      if(!user||localStorage.getItem(SAVE_KEY+'_migrated_to'))return;
      const legacy=localStorage.getItem(SAVE_KEY);
      if(legacy&&!localStorage.getItem(localSaveKey(user))){
        localStorage.setItem(localSaveKey(user),legacy);
        localStorage.setItem(SAVE_KEY+'_migrated_to',user);
        localStorage.removeItem(SAVE_KEY);
      }
    }catch{}
  }
  migrateLegacyLocalSave();
  const readLocalDisk=()=>localStorage.getItem(localSaveKey());
  let localDiskVersion;
  try{localDiskVersion=readLocalDisk();}catch{}
  let localSyncDirty=false,localSyncConflict=false,localConflictCopy=null;
  let save = loadSave();
  const currentForge43=()=>typeof TideActors!=='undefined'&&TideActors?.forge43?TideActors.forge43.grade(save.feiStoreV1?.rank):Math.max(0,Math.min(7,Math.floor(Number(save.feiStoreV1?.rank)||0)));
  globalThis.readFeiForge43=currentForge43;
  const FORGE_FALLBACK_TAGS=['初坯','潮纹','赤樱','霜锋','月魄','汐鸣','流火','绯华'];
  function forgeName43(rank){
    const tags=typeof TideActors!=='undefined'&&TideActors?.forge43?.tags?TideActors.forge43.tags:FORGE_FALLBACK_TAGS;
    return (rank?['','一','二','三','四','五','六','七'][rank]+'阶':'未锻')+' · '+(tags[rank]||'初坯');
  }
  if(typeof customElements!=='undefined'&&typeof HTMLElement!=='undefined'&&!customElements.get('feiyue-steel')){
    customElements.define('feiyue-steel',class extends HTMLElement{
      connectedCallback(){
        const r=currentForge43(),sea=save.equipped.skinId==='feiyue_summer';
        const note=document.createElement('p');
        const detail=typeof TideActors!=='undefined'&&TideActors?.forge43?.detail?TideActors.forge43.detail[r]:'';
        note.textContent=forgeName43(r)+(detail?'　'+detail:'');
        this.style.display='block';
        if(typeof TideActors==='undefined'||!TideActors?.forge43?.paint){this.replaceChildren(note);return;}
        const cv=document.createElement('canvas');cv.width=1080;cv.height=254;
        cv.style.cssText='display:block;width:100%;border-radius:12px;margin-top:10px';
        const ctx=cv.getContext('2d');const g=ctx.createLinearGradient(0,0,1080,260);
        g.addColorStop(0,sea?'#16374d':'#442837');g.addColorStop(1,'#0a1e32');
        ctx.fillStyle=g;ctx.fillRect(0,0,1080,254);
        ctx.translate(240,140);ctx.scale(18.15,18.15);
        TideActors.forge43.paint(ctx,sea,r,false,0,false);
        cv.setAttribute('aria-label','绯樱 · '+forgeName43(r));
        this.replaceChildren(cv,note)
      }
    });
  }
  let activeTab = 'deploy', shopPage='med', ownedOnly=false, lobbyPreviewSkinId=null;
  function getDisplaySkinId(){
    if(activeTab==='skins'&&lobbyPreviewSkinId&&SKIN_BY_ID[lobbyPreviewSkinId])return lobbyPreviewSkinId;
    return save.equipped.skinId;
  }
  function trySkinOnStage(skinId){
    const s=SKIN_BY_ID[skinId];
    if(!s)return;
    SFX.uiClick();
    lobbyPreviewSkinId=(skinId===save.equipped.skinId?null:skinId);
    if(s.heroId)skinViewHeroId=s.heroId;
    const h=HERO_BY_ID[s.heroId];
    mascotLine=(s.heroId===save.equipped.heroId&&skinId===save.equipped.skinId)
      ?((h?.lines&&h.lines[0])||WHALE_LINES.lobby[0])
      :`✨ 正在试穿【${s.name.split('（')[0]}】 · 轻触舞台可互动`;
    renderLobby();
    const scroller=document.querySelector('#lobbyView .lobby-body');
    if(scroller&&scroller.scrollTop>40){
      try{scroller.scrollTo({top:0,behavior:'smooth'});}catch{scroller.scrollTop=0;}
    }
  }
  function clearLobbyPreview(){
    if(!lobbyPreviewSkinId)return;
    SFX.uiClick();
    lobbyPreviewSkinId=null;
    const h=getCurrentHero();
    mascotLine=(h?.lines&&h.lines[0])||WHALE_LINES.lobby[0];
    renderLobby();
  }
  let mascotMood = 'default';
  let mascotLine = WHALE_LINES.lobby[0];
  let bagModalOpen = false;
  let currentContainer = null;
  let skinViewHeroId = (save.equipped && save.equipped.heroId) || 'whale';
  let registerHeroId = (save.equipped && save.equipped.heroId) || 'whale';

  function getCurrentHero() {
    const sk = Art.getSkin(save.equipped.skinId);
    return sk.id==='diva'?{...HERO_BY_ID.gemini,skillName:'深海总谱',skillIcon:'♫'}:HERO_BY_ID[sk.heroId] || HEROES[0];
  }

  function normalizeStashRelics(stash) {
    if (!Array.isArray(stash)) return [];
    return stash.map(it => {
      const def = it && LOOT_BY_ID[it.id];
      if(it?.id==='songfish')return {...it,value:1000};
      if (!def || !def.relic) return it;
      const nextVal = it.value === 18880000 ? def.value : it.value;
      return (it.rarity === def.rarity && it.value === nextVal) ? it : { ...it, rarity: def.rarity, value: nextVal };
    });
  }

  function hydrateSave(parsed, fallbackHudLayout) {
    const base = defaultSave();
    if (!parsed || typeof parsed !== 'object') return base;
    const merged = {
      ...base,
      ...parsed,
      stash: normalizeStashRelics(parsed.stash),
      hudLayout: normalizeHudLayout(parsed.hudLayout || fallbackHudLayout),
      equipped: { ...base.equipped, ...(parsed.equipped || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}) },
      weaponDurability: { ...base.weaponDurability, ...(parsed.weaponDurability || {}) },
      armorDurability: { ...base.armorDurability, ...(parsed.armorDurability || {}) },
      repairKits: { ...base.repairKits, ...(parsed.repairKits || {}) },
      medicines: { ...base.medicines, ...(parsed.medicines || {}) },
    };
    if (!Array.isArray(merged.ownedHeroes) || merged.ownedHeroes.length === 0) {
      merged.ownedHeroes = ['whale'];
    }
    const sk = SKIN_BY_ID[merged.equipped.skinId] || SKINS[0];
    merged.equipped.heroId = sk.heroId || 'whale';
    if (!merged.ownedHeroes.includes(merged.equipped.heroId)) {
      merged.ownedHeroes.push(merged.equipped.heroId);
    }
    guardGear(merged);return merged;
  }

  function isFreshLocalSave(s) {
    if (!s || typeof s !== 'object') return true;
    const money = Math.max(0, Math.floor(Number(s.money) || 0));
    const stashLen = Array.isArray(s.stash) ? s.stash.length : 0;
    const raids = Number(s.stats?.raids) || 0;
    const extracts = Number(s.stats?.extracts) || 0;
    const kills = Number(s.stats?.kills) || 0;
    const bestRun = Number(s.stats?.bestRun) || 0;
    const discLen = Array.isArray(s.discovered) ? s.discovered.length : 0;
    const extraWeapons = Array.isArray(s.ownedWeapons) && s.ownedWeapons.some(id => id !== 'bubble_smg');
    const extraArmors = Array.isArray(s.ownedArmors) && s.ownedArmors.some(id => id !== 'cloth');
    const extraSkins = Array.isArray(s.ownedSkins) && s.ownedSkins.length > 1;
    const extraHeroes = Array.isArray(s.ownedHeroes) && s.ownedHeroes.length > 1;
    return money <= 15000 && stashLen === 0 && raids === 0 && extracts === 0 && kills === 0 && bestRun === 0 &&
      discLen === 0 && !s.nickname && !s.cornCharmOwned && !extraWeapons && !extraArmors && !extraSkins && !extraHeroes;
  }

  function localSaveSummary(s) {
    const cur = s || defaultSave();
    const stashVal = Array.isArray(cur.stash)
      ? cur.stash.reduce((sum, it) => sum + Math.max(0, Math.floor(Number(it?.value) || 0)), 0)
      : 0;
    const money = Math.max(0, Math.floor(Number(cur.money) || 0));
    return {
      totalWealth: money + stashVal,
      extracts: Math.max(0, Math.floor(Number(cur.stats?.extracts) || 0)),
      discovered: Array.isArray(cur.discovered) ? cur.discovered.length : 0,
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(localSaveKey());
      if (!raw) return defaultSave();
      return hydrateSave(JSON.parse(raw));
    } catch {
      return defaultSave();
    }
  }

  function getItemDurability(kind, id) {
    const def = kind === 'weapon'
      ? (WEAPONS.find(x => x.id === id) || WEAPONS[0])
      : (ARMORS.find(x => x.id === id) || ARMORS[0]);
    const max = def.maxDurability || 100;
    const map = kind === 'weapon' ? save.weaponDurability : save.armorDurability;
    const cur = map[id] !== undefined ? Math.max(0, Math.min(max, Math.round(map[id]))) : max;
    const pct = Math.round((cur / max) * 100);
    return { cur, max, pct, tier: def.tier || 1, def };
  }

  function currentReadiness() {
    const w=getItemDurability('weapon',save.equipped.weaponId);
    const a=getItemDurability('armor',save.equipped.armorId);
    return gearScore(w.tier,a.tier,w.cur,a.cur);
  }

  function gearTotal() {
    return getItemDurability('weapon',save.equipped.weaponId).tier + getItemDurability('armor',save.equipped.armorId).tier;
  }
  function gearBand(id) {
    return (READINESS[id] ? READINESS[id]+'–' : '≤') + GEAR_CAP[id]+' 分';
  }
  function readinessPanel(diff) {
    const score=currentReadiness(),total=gearTotal(),issue=gearIssue(diff.id,score,total);
    return `<div class="readiness ${issue?'below':''}">
      <strong>战备 ${score} 分${total!==score?'（原阶 '+total+'）':''} · ${diff.name} ${gearBand(diff.id)}</strong>
      ${issue?'<button class="btn btn-sm" onclick="App.fitGear()">一键适配</button>':''}
      <span>${issue?issue+'，可调整装备或难度':'主武器 + 护甲，损坏装备只计入上限'}</span>
    </div>`;
  }
  function fitGear() {
    if (DuoQueue.busy() || RaidEngine.isRunning()) return;
    const id=save.selectedDifficultyId;
    let best;
    for (const wid of save.ownedWeapons) for (const aid of save.ownedArmors) {
      if(!canUse(save,wid))continue;
      const w=getItemDurability('weapon',wid),a=getItemDurability('armor',aid);
      const total=w.tier+a.tier;
      if (!w.cur || !a.cur || gearIssue(id,total,total)) continue;
      const rank=total*1000+(wid===save.equipped.weaponId?300:0)+(aid===save.equipped.armorId?250:0)+w.pct+a.pct;
      if (!best || rank>best.rank) best={rank,w,a};
    }
    if (!best) return showToast('没有符合要求的完好组合，请修理装备或切换难度','warn');
    save.equipped.weaponId=best.w.def.id;
    save.equipped.armorId=best.a.def.id;
    persist();
    Net.sendHello(true);
    renderLobby();
    showToast('已换装 · '+best.w.def.name+' + '+best.a.def.name,'good');
  }

  function checkEntry(diffId, checkTeam=true) {
    const issue=gearIssue(diffId,currentReadiness(),gearTotal());
    if (issue) {
      showToast(issue+'，请调整装备或难度','warn');
      return false;
    }
    if (checkTeam) for (const peer of Net.getStatus().peers) {
      const why=peer.readiness==null || peer.gearTotal==null ? '请刷新至最新版本' :
        gearIssue(diffId,peer.readiness,peer.gearTotal);
      if (why) {
        showToast(peer.name+' '+why,'warn');
        return false;
      }
    }
    return true;
  }

  function findUsableRepairKit(tier) {
    return REPAIR_KITS.find(k => k.maxTier >= tier && (save.repairKits[k.id] || 0) > 0) || null;
  }

  function findMinRequiredKit(tier) {
    return REPAIR_KITS.find(k => k.maxTier >= tier) || REPAIR_KITS[REPAIR_KITS.length - 1];
  }

  let cloudSyncTimer = null, cornRedeeming=false;
  const LB_TOP_LIMIT = 20;
  let lbSortBy = 'wealth';
  let lbRows = null, lbMe = null, lbTotalCount = null, lbRequest = 0;
  let lbLoading = false;
  let lbError = '';
  let cloudHistoryRows = null;
  function renderCloudHistoryMarkup(rows) {
    if (!rows) return '';
    return rows.length
      ? `<div style="margin-top:8px;font-size:12px;line-height:1.6"><b>云端历史版本（最近${rows.length}份）</b><br>` +
        rows.map(r => `${new Date(r.created_at).toLocaleString('zh-CN', { hour12: false })} · ¥${Number(r.total_wealth).toLocaleString()} · 撤离${r.extracts}次 <button class="btn btn-sm" onclick="App.cloudRestore(${r.id})">恢复这份</button>`).join('<br>') + '</div>'
      : '<div style="margin-top:8px;font-size:12px">暂无历史版本，保存几次后这里会出现。</div>';
  }

  function canUse(s,id){
    const w=WEAPONS.find(w=>w.id===id);
    return !!w && s.ownedWeapons.includes(id) && (!w.requires || (s.equipped.heroId==='gemini'&&s.equipped.skinId==='diva'&&s.ownedSkins.includes('diva')&&s.ownedHeroes.includes('gemini')));
  }
  function guardGear(s){if(!canUse(s,s.equipped.weaponId))s.equipped.weaponId=WEAPONS[0].id}
  function showDiva(n=0){
    Diva.open(n,save,(i,method)=>{
      if(method==='hero'){document.getElementById('diva').close();skinViewHeroId='gemini';setTab('skins');return}
      const item=[SKIN_BY_ID.diva,...DIVA_GEAR][i],owned=i?save.ownedWeapons:save.ownedSkins;
      if(!item||!save.ownedHeroes.includes('gemini')||RaidEngine.isRunning())return;
      if(i && save.equipped.skinId!=='diva')return;
      if(!owned.includes(item.id)){
        if(!divaActive())return showToast(divaStatus(),'info');
        if(method==='fish'){
          const take=save.stash.filter(it=>!it.exhibited&&it.id==='songfish').slice(0,item.fish);
          if(take.length!==item.fish)return;
          const spent=new Set(take);save.stash=save.stash.filter(it=>!spent.has(it));
        }else if(method==='cash' && save.money>=item.price)save.money-=item.price;
        else return;
        owned.push(item.id);
        if(i)save.weaponDurability[item.id]=item.maxDurability;
      }
      if(i)save.equipped.weaponId=item.id;
      else {save.equipped.heroId=skinViewHeroId='gemini';save.equipped.skinId='diva';lobbyPreviewSkinId=null}
      mascotLine='耳返调好了。第一首，唱给你听。';
      persist();renderLobby();SFX.uiClick();
    });
    const dv=document.getElementById('diva');
    if(dv&&!dv._wakeBound44){
      dv._wakeBound44=true;
      dv.addEventListener('close',()=>{window.WhaleLobbyMotion?.wake?.($('mascotStage'));});
    }
  }
  function backupKey(){
    const cs=Cloud.getSession();
    return SAVE_KEY+'_cloud_recovery_'+encodeURIComponent((cs.apiUrl||'')+'|'+(cs.username||'guest'));
  }
  function localBackups(){
    try{const rows=JSON.parse(localStorage.getItem(backupKey())||'[]');return Array.isArray(rows)?rows:[];}
    catch{return [];}
  }
  function stashRecovery(raw,reason){
    if(!raw)return;
    const rows=localBackups();
    if(rows.some(x=>x.raw===raw))return;
    localStorage.setItem(backupKey(),JSON.stringify([{raw,reason,at:Date.now()},...rows].slice(0,3)));
  }
  function writeLocal(raw,username){
    localStorage.setItem(localSaveKey(username),raw);
    localDiskVersion=raw;
  }
  function markLocalConflict(raw){
    localSyncConflict=true;localSyncDirty=true;
    clearTimeout(cloudSyncTimer);
    localConflictCopy=raw;
    try{
      stashRecovery(raw,'另一标签页保存前的本页进度');
      showToast('另一标签页已保存。此页进度已单独备份，未覆盖或上传。','warn',4800);
    }catch{
      showToast('另一标签页已保存，本地备份写入失败。请保留当前页面。','warn',5500);
    }
  }
  function checkLocalBeforeUpload(){
    if(localSyncConflict||Cloud.sessionChanged?.()||readLocalDisk()!==localDiskVersion){
      markLocalConflict(JSON.stringify(save));
      throw Error('检测到本机不同页面的存档，请先核对两份进度。');
    }
  }
  async function uploadLocalSave(requireRevision=false){
    checkLocalBeforeUpload();
    const sent=JSON.stringify(save);
    const result=await Cloud.pushSave(save,requireRevision);
    if(JSON.stringify(save)===sent&&!localSyncConflict){
      localSyncDirty=false;
    }else if(requireRevision){
      throw Error('确认上传时本机进度又变化了，活动操作未发送，请重试。');
    }else if(!localSyncConflict){
      // 上一份上传期间有新编辑时，待确认后再提交最新一份。
      localSyncDirty=true;
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer=setTimeout(retryDirtyCloud,650);
    }
    paintSyncLine();
    if(window===window.top)void CourtAccount.retry();
    return result;
  }
  async function retryDirtyCloud(){
    if(!localSyncDirty||localSyncConflict||!Cloud.getSession().loggedIn||Cloud.getSession().conflict||Cloud.getSession().syncing)return;
    try{await uploadLocalSave();}
    catch(err){
      if(err.code==='save_too_weak'){
        try{await Cloud.pullSave(prepareCloudAdoption({backup:true}));
          showToast('本机接近空档，已自动拉取云端大档，未覆盖。','good',4200);renderLobby();return;
        }catch{}
      }
      if(!Cloud.getSession().syncing&&!localSyncConflict)
        showToast('云同步未完成，本机仍保留：'+err.message,'warn',4200);
    }
    paintSyncLine();
  }
  function prepareCloudAdoption({ask=false,backup=false}={}){
    const original=JSON.stringify(save),diskAtStart=readLocalDisk();
    return res=>{
      const current=JSON.stringify(save),disk=readLocalDisk();
      if(current!==original||disk!==diskAtStart){
        stashRecovery(current,'请求期间变化的本机进度');
        throw Error('请求期间本机或另一页面又保存了进度，未替换，请重新核对。');
      }
      const hydrated=hydrateSave(res.saveData,save.hudLayout), incoming=JSON.stringify(hydrated);
      if(ask&&incoming!==original&&!isFreshLocalSave(save)){
        const mine=localSaveSummary(save),cloud=localSaveSummary(hydrated);
        const profileChange=res.otherProfile&&res.otherProfile===Cloud.getSession().username;
        const title=profileChange?'从「'+res.otherProfile+'」切换至「'+res.username+'」？\n两份云档分别保留。\n\n':'';
        if(!confirm(title+'本机：'+formatMoney(mine.totalWealth)+' · 撤离 '+mine.extracts+' 次 · 图鉴 '+mine.discovered+' 件\n'
          +'云端：'+formatMoney(cloud.totalWealth)+' · 撤离 '+cloud.extracts+' 次 · 图鉴 '+cloud.discovered+' 件\n\n'
          +'拉取会替换本页进度；会先保留本机备份，不会合并两份进度。继续吗？'))
          throw Object.assign(Error(profileChange&&res.migrated?'旧账号已找回，当前仍在原档案。可在账号中心切换。':'已取消拉取，两份进度均保留。'),{cancelled:true});
        if(profileChange&&(Cloud.sessionChanged()||readLocalDisk()!==diskAtStart))
          throw Error('另一页面更新了账号或进度，请刷新后再切换。');
      }
      if(backup&&incoming!==original){
        if(disk&&disk!==original&&disk!==incoming)stashRecovery(disk,'拉取前同浏览器存档');
        stashRecovery(original,'拉取前本页存档');
      }
      writeLocal(incoming,res.username);
      save=hydrated;
      localSyncDirty=false;localSyncConflict=false;localConflictCopy=null;
    };
  }
  function saveRecoveryFile(index){
    const row=index===-1&&localConflictCopy?{raw:localConflictCopy,at:Date.now(),reason:'本页冲突进度'}:localBackups()[index];
    if(!row)return showToast('未找到这份本机备份。','warn');
    try{
      const blob=new Blob([JSON.stringify({savedAt:row.at,reason:row.reason,saveData:JSON.parse(row.raw)},null,2)],{type:'application/json'});
      const u=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=u;a.download='鲸渊行动_云档恢复备份_'+row.at+'.json';
      a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);
    }catch{showToast('保存备份失败，请保留这个页面。','warn');}
  }
  function persist(skipCloud = false) {
    guardGear(save);
    const raw=JSON.stringify(save),cs=typeof Cloud!=='undefined'?Cloud.getSession():{};
    try {
      if(cs.loggedIn&&(localSyncConflict||Cloud.sessionChanged?.()||readLocalDisk()!==localDiskVersion)){
        markLocalConflict(raw);return false;
      }
      writeLocal(raw);
    } catch {
      if(cs.loggedIn){
        localSyncConflict=true;localConflictCopy=raw;
        showToast('本地存档未写入，请保留当前页面并保存恢复备份。','warn',4600);
      }
      return false;
    }
    if (!skipCloud && !cornRedeeming && cs.loggedIn) {
      localSyncDirty=true;
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer=setTimeout(retryDirtyCloud,650);
      paintSyncLine();
    }
    return true;
  }
  function syncLineText(){
    const cs=Cloud.getSession();
    return localSyncConflict?'本机有不同版本 · 已暂停上传':cs.conflict?'云档冲突 · 已暂停上传':
      cs.syncing?'云档处理中…':localSyncDirty?'本机进度待上传':
      cs.lastSyncAt?'最近确认：'+new Date(cs.lastSyncAt).toLocaleString('zh-CN',{hour12:false}):'尚未同步';
  }
  function paintSyncLine(){
    const el=$('cloudSyncLine');if(el)setText(el,syncLineText());
  }

  function $(id) { return document.getElementById(id); }

  // Measure actual HUD rails, including wrapped buttons and the rotated mobile view.
  // ResizeObserver runs after layout changes, not on every combat frame.
  let raidNoticeObserver, raidNoticeFrame=0;
  function measureRaidNoticeLane() {
    const raid=$('raidView'), lane=$('raid-notice-lane'), top=raid?.querySelector('.hud-top');
    if (!lane || !top || raid.classList.contains('hidden')) return;
    const rotated=document.body.classList.contains('virtual-landscape');
    const frame=raid.getBoundingClientRect();
    const blockStart=r=>rotated?frame.right-r.right:r.top-frame.top;
    const blockEnd=r=>rotated?frame.right-r.left:r.bottom-frame.top;
    const visibleRect=el=>{
      if (!el || !el.getClientRects().length || getComputedStyle(el).visibility==='hidden') return null;
      return el.getBoundingClientRect();
    };
    let start=blockEnd(top.getBoundingClientRect());
    for(const el of raid.querySelectorAll('#courtQuickPanel > button,#courtFocusHUD:not([hidden]),#echoPanel:not(.quiet),#courtExitHint:not(.hidden)')){
      const r=visibleRect(el);
      if(r)start=Math.max(start,blockEnd(r));
    }
    let end=rotated?frame.width:frame.height;
    for(const el of raid.querySelectorAll('#hudBottom [data-hud-btn],#weaponHud')){
      const r=visibleRect(el);
      // Custom buttons placed in the top HUD are not part of the bottom controls.
      if(r&&blockStart(r)>=start)end=Math.min(end,blockStart(r));
    }
    lane.style.setProperty('--raid-notice-top',Math.ceil(start+8)+'px');
    const shortSide=rotated?frame.width:frame.height,wideSide=rotated?frame.height:frame.width;
    lane.classList.toggle('edge37',wideSide>shortSide&&start+72>shortSide*.5-39);
    const goal=$('mapEventHUD'), entry=$('raid-entry-toast');
    const span=el=>{const r=el.getBoundingClientRect();return rotated?r.width:r.height;};
    const entryToast=entry?.firstElementChild;
    const gap=goal?.hidden?0:span(goal)+5;
    if(entryToast)entry.classList.toggle('tight',start+8+gap+span(entryToast)>end-5);
  }

  function queueRaidNotices() {
    if (!raidNoticeFrame) raidNoticeFrame=requestAnimationFrame(()=>{
      raidNoticeFrame=0;
      measureRaidNoticeLane();
    });
  }

  function ensureRaidNotices() {
    if (!raidNoticeObserver && typeof ResizeObserver!=='undefined') {
      raidNoticeObserver=new ResizeObserver(queueRaidNotices);
      for(const id of ['raidView','raid-notice-lane','mapEventHUD','raid-entry-toast','courtQuickPanel','hudBottom']){
        const e=$(id);if(e)raidNoticeObserver.observe(e);
      }
      const top=$('raidView')?.querySelector('.hud-top');if(top)raidNoticeObserver.observe(top);
    }
    queueRaidNotices();
  }

  function showToast(text, kind = 'info', duration = 2600, location = '') {
    const entry=location==='entry';
    const wrap = $(entry?'raid-entry-toast':'toastWrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.textContent = text;
    if(entry){wrap.classList.remove('tight');wrap.replaceChildren(el);ensureRaidNotices();}
    else wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  // 游客试玩只绑定本机浏览器，不放进可恢复的存档或云端快照。
  let trial;
  let trialSecond=1201, trialWithdrawal=false, accountIntent='';
  function refreshTrialStrip(status) {
    const strip=$('trialStrip');
    const visible=!Cloud.getSession().loggedIn && ['deploy','coop'].includes(activeTab);
    strip.classList.toggle('hidden',!visible);
    if (!visible) return;
    const t=status || trial.read();
    strip.classList.toggle('urgent',t.expired || t.failed || t.seconds<=300);
    setText($('trialTitle'),t.failed?'无法保存试玩时间':t.expired?'20 分钟试玩已结束':'游客试玩 · 剩 '+t.text);
    setText($('trialHint'),t.failed?'请允许本地存储或登录':t.expired?'注册或登录后继续出击':t.seconds<=300?'到时自动撤退，仅保留安全箱':'仅计对局时间，注册后不限时');
  }

  function showTrialGate(t,settled=false) {
    const gate=$('trialGate');
    if (gate.open || Cloud.getSession().loggedIn) return;
    for(const id of ['createRoomDialog','roomPassDialog']) if($(id)?.open) $(id).close();
    if (DuoQueue.busy()) DuoQueue.cancel();
    if (!RaidEngine.isRunning() && Net.getStatus().inRoom) Net.leaveRoom();
    const recap=!$('resultModal').classList.contains('hidden');
    setText($('trialGateTitle'),t.failed?'无法保存试玩时间':'20 分钟试玩已结束');
    setText($('trialGateNote'), (settled?'已紧急撤退，安全箱物品已保留。':'') +
      (t.failed?'请允许浏览器使用本地存储后再试，或登录已有账号。':'注册或登录后即可继续出击，游玩不限时。'));
    setText($('trialClose'),recap?'先看本局结算':'返回大厅');
    gate.showModal();
  }

  function allowGuestEntry() {
    if (cloudAuthBusy) {showToast('正在登录或注册，请稍候。','info');return false;}
    if (Cloud.getSession().loggedIn) return true;
    const t=trial.check();
    if (!t.failed && !t.expired) return true;
    refreshTrialStrip(t);
    showTrialGate(t);
    return false;
  }

  function platformRegistration() {
    return window===window.top&&(location.origin==='https://xiaomo72.cc.cd'||location.hostname==='127.0.0.1');
  }

  function openAccount(mode) {
    if (RaidEngine.isRunning() || RaidEngine.isSettling() || cloudAuthBusy) return;
    if (platformRegistration()) {
      if (canReturnToHub()) location.assign('/hub/');
      return;
    }
    if ($('trialGate').open) $('trialGate').close();
    $('heroPickModal').classList.add('hidden');
    if (!$('resultModal').classList.contains('hidden')) returnLobby();
    accountIntent = 'login';
    setTab('cloud');
  }

  function safeDiscordAvatarUrl(raw) {
    return typeof Cloud !== 'undefined' && Cloud.allowedDiscordAvatarUrl ? Cloud.allowedDiscordAvatarUrl(raw) : '';
  }

  function currentDiscordProfile() {
    return typeof Cloud !== 'undefined' && Cloud.getDiscordProfile ? Cloud.getDiscordProfile() : null;
  }

  function myDiscordLabel() {
    const dc = currentDiscordProfile();
    return (dc && dc.discordName) || Net.myName;
  }

  function renderAvatarHtml(dcUrl, fallbackHtml, cls = 'dc-list-avatar') {
    const safe = safeDiscordAvatarUrl(dcUrl);
    if (!safe) return fallbackHtml;
    return `<img class="${cls}" src="${safe}" alt="" referrerpolicy="no-referrer" decoding="async" />`;
  }

  function checkTrialFrame(t=trial.tick()) {
    if (!t.running) return true;
    if (t.expired || t.failed) {
      trialWithdrawal=true;
      RaidEngine.endTrial(t.failed?'无法保存试玩时间：紧急撤退，保留安全箱物品。':'游客试玩到时：紧急撤退，保留安全箱物品。');
      return false;
    }
    if (document.hidden) return false;
    if (trialSecond!==t.seconds) {
      const clock=$('trialClock');
      setText(clock,'试玩 '+t.text);
      clock.classList.toggle('urgent',t.seconds<=300);
      if (t.seconds<=15 && trialSecond>15) showToast('试玩只剩 '+t.seconds+' 秒！到时紧急撤退，请先收好安全箱。','warn',4200);
      else if (t.seconds<=60 && trialSecond>60) showToast('试玩还剩 '+t.text+'，到时紧急撤退，仅保留安全箱。','warn',4000);
      else if (t.seconds<=300 && trialSecond>300) showToast('试玩还剩 '+t.text+'，回大厅注册或登录后不限时。','info',4000);
      trialSecond=t.seconds;
    }
    return true;
  }

  function bindTrial() {
    // visibilitychange 在手机浏览器通常早于页面卸载；pagehide 兼容返回缓存。
    function visible(v) {
      if(trial.status().running) checkTrialFrame(trial.visibility(v));
      else if(v) refreshTrialStrip();
    }
    document.addEventListener('visibilitychange',()=>visible(!document.hidden));
    window.addEventListener('pagehide',()=>visible(false));
    window.addEventListener('pageshow',()=>visible(!document.hidden));
    window.addEventListener('storage',event=>{
      if (event.key!==trial.key || Cloud.getSession().loggedIn) return;
      const t=trial.read();
      if (t.running) checkTrialFrame(t);
      else {
        refreshTrialStrip(t);
        if (t.expired && DuoQueue.busy()) showTrialGate(t);
      }
    });
    // 帧间点击也须过期检查，不能借背包、快捷键继续操作。
    const guard=e=>{
      if(trial.status().running && !checkTrialFrame()) {
        e.preventDefault();e.stopImmediatePropagation();
      }
    };
    for (const name of ['click','keydown','pointerdown','touchstart'])
      window.addEventListener(name,guard,{capture:true,passive:false});
  }

  function renderBulletin() {
    const board = $('lobbyBulletin');
    if (!board) return;
    const config = LOBBY_BULLETIN;
    if (!config.headline) return;
    setText($('bulletinHeadline'), config.headline);
    $('bulletinNotes').innerHTML = config.notes.map(n =>
      '<li><strong>'+nameText(n.title)+'</strong><p>'+nameText(n.body)+'</p></li>'
    ).join('');
    board.hidden = false;
  }

  // ==================== 大厅渲染 ====================
  const MOTION_CARD_SKINS = new Set(['azure', 'gpt_lotus', 'gem_star', 'claude_amber', 'feiyue_court', 'feiyue_summer', 'butler', 'sakura', 'aurora', 'royal', 'gpt_eclipse', 'gem_candy', 'claude_crimson', 'noel_whale', 'noel_dragon', 'noel_cat', 'noel_scribe']);
  function renderMotionCard(skinId) {
    if(skinId==='diva')return Diva.portrait();
    if(typeof Folio38!=='undefined'&&Array.isArray(Folio38?.ids)&&Folio38.ids.includes(skinId))
      return '<whale-portrait class="motion-card-cel" data-skin-id="'+skinId+'"></whale-portrait>';
    return Art.renderWhalePortraitSVG(skinId, 'default');
  }

  function renderLobbyMascot(curHero) {
    const stage=$('mascotStage'), card=stage.parentElement;
    const id=getDisplaySkinId();
    const isPreviewing=activeTab==='skins'&&!!lobbyPreviewSkinId&&id!==save.equipped.skinId;
    const displaySkin=SKIN_BY_ID[id];
    const displayHero=HERO_BY_ID[displaySkin?.heroId||curHero.id]||curHero;
    const portraitKey=id+'/'+mascotMood+'/'+WinterWardrobe.enabled;
    card?.classList.toggle('singerHome',id==='diva');
    card?.classList.toggle('fei-home',displayHero.id==='feiyue');
    card?.classList.toggle('large-idle',MOTION_CARD_SKINS.has(id));
    card?.classList.toggle('is-previewing',isPreviewing);
    stage.title='点一点和'+displayHero.name+'互动';
    stage.setAttribute('aria-label','和'+displayHero.name+'互动');
    const previewBar=$('mascotPreviewBar');
    if(previewBar){
      previewBar.hidden=!isPreviewing;
      if(isPreviewing){
        const mainName=(displaySkin?.name||id).split('（')[0];
        previewBar.innerHTML=`<span>✨ 试穿 · ${mainName}</span><button type="button" onclick="App.clearLobbyPreview()">恢复出战</button>`;
      }
    }
    if (MOTION_CARD_SKINS.has(id)) {
      // Expressions and dialogue must not replace or restart the updated sprite.
      if (stage.dataset.lobbyMotionSkin!==id) {
        window.WhaleLobbyReact?.cancel(stage);
        stage.innerHTML=renderMotionCard(id);
        window.WhaleLobbyMotion?.mount(stage,id,'default');
        stage.dataset.lobbyMotionSkin=id;
      } else {
        window.WhaleLobbyMotion?.wake?.(stage);
      }
    } else if (stage.dataset.portrait!==portraitKey || stage.dataset.lobbyMotionSkin) {
      window.WhaleLobbyReact?.cancel(stage);
      delete stage.dataset.lobbyMotionSkin;
      stage.innerHTML=id==='diva'?Diva.portrait():Art.renderWhalePortraitSVG(id,mascotMood);
      if(id!=='diva')window.WhaleLobbyMotion?.mount(stage,id,mascotMood);
    }
    if(card&&!card.dataset.gaze45Bound){
      card.dataset.gaze45Bound='1';
      card.addEventListener('pointermove',e=>{
        if(card.classList.contains('singerHome'))return;
        const cv=stage.querySelector('canvas.whale-motion-cel');if(!cv)return;
        const r=card.getBoundingClientRect();if(!r.width||!r.height)return;
        cv.lookTX45=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2));
        cv.lookTY45=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.5)*2));
      });
      card.addEventListener('pointerleave',()=>{
        const cv=stage.querySelector('canvas.whale-motion-cel');if(!cv)return;
        cv.lookTX45=0;cv.lookTY45=0;
      });
    }
    const previous=stage.dataset.weapon41,chosen=save.equipped.weaponId;
    if(previous&&chosen!==previous&&stage.dataset.lobbyMotionSkin===id&&typeof TideActors!=='undefined'&&TideActors?.supports?.(id)){
      const actor=stage.querySelector('canvas.whale-motion-cel');if(actor)actor.equip41=chosen
    }
    stage.dataset.weapon41=chosen;
    stage.dataset.portrait=portraitKey;
  }

  function renderLobby() {
    // A background presence/account refresh must not repaint the hall under the palace.
    // The close handler rebuilds it from the latest save when it is visible again.
    if(feiFrame?.open)return;
    if(window===window.top)void CourtAccount.refresh();
    guardGear(save);
    $('lobbyView').classList.remove('hidden');
    $('raidView').classList.add('hidden');
    if($('raidView')?.classList.contains('courtComfort')||$('courtQuickSettings')?.open)courtControls(false);
    $('resultModal').classList.add('hidden');
    $('bagModal').classList.add('hidden');

    const stashVal = save.stash.reduce((s, i) => s + i.value, 0);
    $('topMoney').textContent = formatMoney(save.money);
    $('topStashVal').textContent = formatMoney(stashVal);
    $('topExtracts').textContent = `${save.stats.extracts}/${save.stats.raids}`;
    syncAudioSettings();

    // 当前英雄立绘与整备概要
    const curHero = getCurrentHero();
    const displaySkin = SKIN_BY_ID[getDisplaySkinId()];
    const displayHero = HERO_BY_ID[displaySkin?.heroId||curHero.id]||curHero;
    renderLobbyMascot(curHero);
    syncMascotSpeech();
    $('heroTopName').textContent=displayHero.name;

    const w = WEAPONS.find(x => x.id === save.equipped.weaponId) || WEAPONS[0];
    const a = ARMORS.find(x => x.id === save.equipped.armorId) || ARMORS[0];
    const b = BACKPACKS.find(x => x.id === save.equipped.backpackId) || BACKPACKS[0];
    const sb = SAFEBOXES.find(x => x.id === save.equipped.safeboxId) || SAFEBOXES[0];
    const wDur = getItemDurability('weapon', w.id);
    const aDur = getItemDurability('armor', a.id);

    const wCls = wDur.pct <= 30 ? 'bad' : wDur.pct <= 65 ? 'warn' : '';
    const aCls = aDur.pct <= 30 ? 'bad' : aDur.pct <= 65 ? 'warn' : '';
    $('loadoutSummary').innerHTML = `
      <div class="loadout-head">
        <strong>${nameText(Net.myName)}</strong>
        <button class="btn btn-sm" onclick="App.openRename()">改名 · ${formatMoney(RENAME_FEE)}</button>
      </div>
      <div class="loadout-grid">
        <div class="loadout-cell">
          <small>特工 · 技能</small>
          <strong title="${curHero.name} · ${curHero.skillName}">${curHero.name} · ${curHero.skillName}</strong>
        </div>
        <div class="loadout-cell">
          <small>主武器</small>
          <strong style="color:${wDur.pct <= 30 ? '#ef4444' : ''}" title="${w.name}">${w.name}</strong>
          <div class="mini-dur-row"><div class="mini-dur-track"><div class="mini-dur-fill ${wCls}" style="width:${wDur.pct}%"></div></div><span class="mini-dur-pct">${wDur.pct}%</span></div>
        </div>
        <div class="loadout-cell">
          <small>防具护盾</small>
          <strong style="color:${aDur.pct <= 30 ? '#ef4444' : ''}">+${a.maxShield} 护盾</strong>
          <div class="mini-dur-row"><div class="mini-dur-track"><div class="mini-dur-fill ${aCls}" style="width:${aDur.pct}%"></div></div><span class="mini-dur-pct">${aDur.pct}%</span></div>
        </div>
        <div class="loadout-cell">
          <small>携行容量</small>
          <strong>包 ${b.slots} 格 · 险 ${sb.slots} 格</strong>
        </div>
      </div>
    `;

    reflectFeiTheme();
    if(!feiProbed)void refreshFeiAvailability();
    const cloudSt = typeof Cloud !== 'undefined' ? Cloud.getSession() : { loggedIn: false };
    refreshTrialStrip();
    if (cloudSt.loggedIn || activeTab!=='cloud') accountIntent='';
    const cloudTop = $('cloudTopBtn');
    if (cloudTop) {
      if (cloudSt.loggedIn) {
        const dc = currentDiscordProfile();
        const label = myDiscordLabel();
        const dcUrl = safeDiscordAvatarUrl(dc?.discordAvatarUrl || '');
        cloudTop.classList.add('btn-green');
        cloudTop.classList.toggle('has-dc-avatar', !!dcUrl);
        cloudTop.innerHTML = dcUrl
          ? `<img class="dc-top-avatar" src="${dcUrl}" alt="" referrerpolicy="no-referrer" decoding="async" /><span>${nameText(label)}</span>`
          : `☁️ ${nameText(label)}`;
      } else {
        cloudTop.classList.remove('btn-green', 'has-dc-avatar');
        cloudTop.textContent = 'Discord 登录';
      }
    }

    // 页签按钮状态 & 联机人数/房间数角标
    const netSt = typeof Net !== 'undefined' ? Net.getStatus() : { inRoom: false, peers: [], hallCount: 0 };
    const coopBtn = $('coopTabBtn');
    if (coopBtn) {
      const coopText = $('coopTabText');
      const label = netSt.inRoom ? `联机·${netSt.peers.length+1}人` : '联机厅';
      if (coopText) coopText.textContent = label;
      else coopBtn.textContent = label;
      coopBtn.dataset.rooms=netSt.inRoom?'':netSt.hallCount>0?String(Math.min(netSt.hallCount,99)):'';
    }
    $('moreNavBtn').classList.toggle('active',['museum','honors','cloud'].includes(activeTab));
    document.querySelectorAll('.tab-btn[data-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
      btn.setAttribute?.('aria-pressed',String(btn.dataset.tab === activeTab));
    });

    if(activeTab!=='museum'&&typeof Museum!=='undefined')Museum.hide();
    const panel = $('tabPanel');
    const keepWarningOpen=panel.dataset.page===activeTab&&$('lobbyWarningDetails')?.open;
    panel.dataset.page=activeTab;
    if (activeTab === 'deploy') renderDeployTab(panel);
    else if (activeTab === 'coop') renderCoopTab(panel);
    else if (activeTab === 'stash') renderStashTab(panel);
    else if (activeTab === 'shop') renderShopTab(panel);
    else if (activeTab === 'skins') renderSkinsTab(panel);
    else if (activeTab === 'honors') renderHonors(panel);
    else if (activeTab === 'museum') renderMuseumTab(panel);
    else if (activeTab === 'cloud') renderCloudTab(panel);
    if(keepWarningOpen&&$('lobbyWarningDetails'))$('lobbyWarningDetails').open=true;
    if(activeTab==='deploy'){
      const banner=`<button type="button" class="eclipse-banner" id="eclipseBanner" onclick="App.openEclipse()" hidden><picture><source media="(min-width: 900px) and (min-height: 560px) and (hover: hover) and (pointer: fine)"><img alt=""></picture><span><small>限时武器外观</small><strong>深海日蚀</strong><em>开池即送 30 抽</em></span></button>`;
      const action=panel.querySelector?.('.tide-launch');
      if(action)action.insertAdjacentHTML('beforebegin',banner);
      else panel.insertAdjacentHTML?.('afterbegin',banner);
    }
    if(activeTab==='stash'&&save.eclipseSupplies){
      const stacks=[['lamp','夜光鱼灯'],['flare','探潮灯']];
      panel.insertAdjacentHTML?.('afterbegin',`<details class="eclipse-weapon"><summary>深海日蚀补给 · 不可售</summary><ul>${stacks.map(([id,name])=>`<li>${name} ×${Number(save.eclipseSupplies[id])||0}</li>`).join('')}</ul><button type="button" class="btn btn-sm" onclick="App.redeemEclipseLamp()" ${(save.eclipseSupplies.lamp||0)<3?'disabled':''}>3 盏夜光鱼灯换 1 枚探潮灯</button><p>探潮灯持续 6 秒，只显示附近未开箱中最高估值物品的品阶色，不透墙。</p></details>`);
    }
    if(activeTab==='deploy'){const img=$('tideSigil');if(img)CourtArt.portraitInto(img,'queen');}
    refreshEclipse();
  }

  let hallFilter = 'all';
  let roomFormMode = 'create';
  let roomFormCap = 4;
  let hostPlainPassword = '';
  let pendingPassRoomId = '';
  let pendingUrlJoinRoom = '';
const warningsOn=()=>save.warnings===true;
  function warningOptions(){
    const on=save.warnings===true;
    const pct=Math.round(WARNING_DROP_RATE*100);
    return `<section class="warning-options">
      <header><strong>怪物攻击预警</strong><small>仅自己 · 开局锁定</small></header>
      <div role="group" aria-label="怪物攻击预警">
        <button aria-pressed="${!on}" onclick="App.setWarnings(false)">关闭 · 正常爆率</button>
        <button aria-pressed="${on}" onclick="App.setWarnings(true)">开启 · 爆率 ×${WARNING_DROP_RATE}</button>
      </div>
      <p>${on?`显示攻击范围和倒计时。随机掉落含至宝各保留 ${pct}%，普通箱可能为空。`:'不显示攻击范围和倒计时，保留当前难度的全部掉落。'}利维坦和开源肌肉战神各保底一件基础价大金。</p>
    </section>`;
  }
  function warningDisclosure(){
    return `<details class="launch-extra" id="lobbyWarningDetails"><summary>预警设置 <small style="float:right">${save.warnings===true?'已开启':'已关闭'}</small></summary>${warningOptions()}</details>`;
  }
  function setWarnings(on){
    if(RaidEngine.isRunning()||save.warnings===on)return;
    save.warnings=on===true;
    SFX.uiClick();
    persist();
    const panel=$('tabPanel'),scroll=panel.scrollTop,open=$('lobbyWarningDetails')?.open;
    renderLobby();
    if(open&&$('lobbyWarningDetails'))$('lobbyWarningDetails').open=true;
    panel.scrollTop=scroll;
  }

  function hudLayoutSummary() {
    const h = normalizeHudLayout(save.hudLayout);
    const orient = currentHudOrientation();
    const customCount = Object.keys(h[orient] || {}).length;
    const parts = [
      h.mirror ? '左手镜像' : '惯用右手',
      `透明 ${Math.round(h.opacity * 100)}%`,
      customCount ? `已独立调整 ${customCount} 键` : '默认布局',
    ];
    if (h.swapStick) parts.push('摇杆互换');
    return parts.join(' · ');
  }

  const normalMap=()=>MAPS.find(m=>m.id===save.selectedMapId&&!m.cornOnly)||MAPS[0];
  function cornExchangeMarkup(){
    const open=CornValley.exchangeAt().open;
    return '<div class="corn-daily" role="status"><strong data-corn-status="'+(open?'open':'closed')+'">'+
      (open?'开放中':'未开放')+'</strong><span data-corn-window-label>'+CornValley.exchangeWindowLabel+'</span></div>';
  }
  const PERF_KEY = 'whale.perf.v1';
  const FPS_KEY = 'whale.fps.v1';
  let perfMode = 'balanced';
  let showFps = false;
  try {
    const pm = localStorage.getItem(PERF_KEY);
    if (pm && ['low', 'balanced', 'high'].includes(pm)) perfMode = pm;
    showFps = localStorage.getItem(FPS_KEY) === '1';
  } catch {}

  function applyPerfUI() {
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('perf-low', perfMode === 'low');
    }
    if (typeof RaidEngine !== 'undefined' && RaidEngine.setPerfMode) {
      RaidEngine.setPerfMode(perfMode);
    }
    if (typeof document !== 'undefined' && document.querySelectorAll) {
      for (const btn of document.querySelectorAll('[data-perf]')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.perf === perfMode));
      }
    }
    const label = $('perfCurrent');
    if (label) setText(label, {low:'流畅',balanced:'均衡',high:'高清'}[perfMode]);
    const hb = $('settingsFpsBtn');
    if (hb) {
      hb.textContent = showFps ? '帧率：开' : '帧率：关';
      hb.setAttribute('aria-pressed',String(showFps));
      hb.classList.toggle('btn-primary', showFps);
    }
    const fp = $('fpsPill');
    if (fp && !showFps) fp.classList.add('hidden');
    updateEventRail();
  }

  function setPerfMode(mode) {
    if (!['low', 'balanced', 'high'].includes(mode)) return;
    SFX.uiClick();
    perfMode = mode;
    try { localStorage.setItem(PERF_KEY, perfMode); } catch {}
    applyPerfUI();
    const label = mode === 'low' ? '🚀 流畅模式（省电防卡）' : mode === 'high' ? '💎 高清模式' : '✨ 均衡模式';
    showToast('⚡ 已切换为 ' + label, 'good', 1600);
  }

  function toggleShowFps() {
    SFX.uiClick();
    showFps = !showFps;
    try { localStorage.setItem(FPS_KEY, showFps ? '1' : '0'); } catch {}
    applyPerfUI();
    showToast(showFps ? '📊 局内实时 FPS 显示已开启' : '📊 已关闭 FPS 显示', 'info', 1400);
  }


  // 只从各活动本身的规则读取开放状态。这里的轮播不是另外一套运营时钟。
  const eventReducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
  const eventHoverAvailable=window.matchMedia?.('(hover: hover)')||{matches:false};
  const eventDwellMs=8500;
  let eventCurrent='',eventSignature='',eventNextAt=0,eventManualPause=false,eventResumedAtPause=false,eventFade;

  function eventTimeInChina(ms) {
    const d=new Date(ms+8*3600000);
    const pad=n=>String(n).padStart(2,'0');
    return {date:(d.getUTCMonth()+1)+'/'+d.getUTCDate(),time:pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())};
  }

  const eclipsePool='deep-sea-eclipse-01';
  let eclipseState={},eclipseWho='',eclipseBusy=false,eclipseRead=0,eclipseFetched=0;
  const eclipseAccount=()=>Cloud.getSession().username||'';
  const eclipseLocalOpen=()=>eclipseState.open&&Date.now()-eclipseFetched<Math.max(0,eclipseState.end-eclipseState.serverNow);
  const eclipseFrame=()=>$('eclipseFrame');
  const eclipsePublic=(s)=>({
    poolId:s.poolId,serverNow:s.serverNow,start:s.start,end:s.end,open:!!s.open,
    authenticated:s.authenticated===true,mail:s.mail,tickets:s.tickets,copies:s.copies,pity:s.pity,equipped:s.equipped
  });
  function eclipsePost(message){
    if($('eclipseDialog').open)eclipseFrame()?.contentWindow?.postMessage(message,'*');
  }
  function paintEclipse(){
    const state=eclipseWho===eclipseAccount()?eclipseState:{};
    const opened=eclipseLocalOpen();
    const mailLabel=$('eclipseMailLabel'),mail=$('eclipseMailButton');
    const mailText=state.authenticated&&opened&&state.mail==='unclaimed'?'邮箱 · 1':'邮箱';
    if(mailLabel)mailLabel.textContent=mailText;else if(mail)mail.textContent=mailText;
    const d=$('eclipseMail');
    if(d.open){
      const label=$('eclipseMailText'),claim=$('eclipseClaim');
      label.textContent=!eclipseAccount()?'登录游戏账号后，可领取活动邮件。':eclipseBusy?'正在处理…':!opened?'没有可领取的活动邮件。':state.mail==='claimed'?'已领取。剩余 '+state.tickets+' 张，仅限深海日蚀池。':'深海日蚀开池礼 · 专用抽奖券 ×30';
      if(opened&&state.authenticated){
        const end=eventTimeInChina(state.end);
        label.textContent+=' 截止 '+end.date+' '+end.time+'（北京时间）。';
      }
      claim.hidden=!opened||state.mail!=='unclaimed'||!state.authenticated;
      claim.disabled=eclipseBusy;
    }
    const button=$('eclipseWear');
    if(button){button.disabled=eclipseBusy||!state.copies;button.textContent=state.equipped?'脱下':state.copies?'穿戴':'未获得';button.setAttribute('aria-pressed',String(!!state.equipped));}
    const banner=$('eclipseBanner');
    if(banner){
      banner.hidden=!opened;
      if(opened&&!banner.querySelector('img').hasAttribute('src')){
        banner.querySelector('source').srcset='/eclipse-poster-wide.webp';
        banner.querySelector('img').src='/eclipse-poster.webp';
      }
    }
    eclipsePost({type:'official-eclipse-state',state:{...state,open:opened}});
    eclipsePost({type:'eclipse-wear-state',owned:state.copies||0,equipped:state.equipped===true});
  }
  // The hub embeds a hidden account bridge. It has no event panel or news feed.
  const bridgeOnly = typeof location!=='undefined' && location.pathname === '/hub/account-bridge.html' && window.parent!==window;
  async function refreshEclipse(force=false){
    if(bridgeOnly)return;
    if(!Cloud.eclipseStatus||!$('eclipseMailButton'))return;
    const who=eclipseAccount();
    if(eclipseWho!==who){
      eclipseWho=who;eclipseState={};eclipseFetched=0;
    }
    if(!force&&Date.now()-eclipseFetched<30000){paintEclipse();return;}
    eclipseFetched=Date.now();
    const seq=++eclipseRead;
    try{
      const state=await Cloud.eclipseStatus();
      if(eclipseAccount()!==who||seq!==eclipseRead||eclipseBusy)return;
      const first=!eclipseState.open&&state.open;
      eclipseState=eclipsePublic(state);eclipseFetched=Date.now();paintEclipse();
      if(first)eventCurrent='eclipse';
      updateEventRail(0,true);
    }catch(e){if(force&&$('eclipseMail').open)$('eclipseMailText').textContent=e.message;}
  }
  function eclipseApply(state){
    eclipseRead++;eclipseState=eclipsePublic(state);eclipseFetched=Date.now();eclipseWho=eclipseAccount();
  }
  async function openEclipseMail(){
    if(RaidEngine.isRunning()||eclipseBusy)return;
    if(!$('eclipseMail').open)$('eclipseMail').showModal();
    paintEclipse();await refreshEclipse(true);
  }
  async function claimEclipse(){
    if(eclipseBusy||!eclipseAccount())return;
    eclipseBusy=true;paintEclipse();
    try{eclipseApply(await Cloud.eclipseAction('claim'));showToast('深海日蚀专用券 ×30 已领取','good');}
    catch(e){showToast(e.message,'warn');}
    finally{eclipseBusy=false;paintEclipse();}
  }
  async function openEclipse(){
    if(RaidEngine.isRunning()||eclipseBusy)return;
    if(!$('eclipseDialog').open)$('eclipseDialog').showModal();
    const frame=eclipseFrame();
    if(!frame.hasAttribute('src'))frame.src='/deep-sea-eclipse.html?v=100-r1';
    else eclipsePost({type:'eclipse-panel-visible',visible:true});
    paintEclipse();await refreshEclipse(true);
  }
  function closeEclipse(){
    if(eclipseBusy)return;
    eclipsePost({type:'eclipse-panel-visible',visible:false});
    $('eclipseDialog').close();
  }
  async function wearEclipse(){
    if(eclipseBusy||RaidEngine.isRunning()||!eclipseState.copies||eclipseWho!==eclipseAccount())return;
    eclipseBusy=true;
    try{eclipseApply(await Cloud.eclipseAction('wear',{poolId:eclipsePool,equipped:!eclipseState.equipped}));renderLobby();}
    catch(e){showToast(e.message,'warn');}
    finally{eclipseBusy=false;paintEclipse();}
  }
  async function redeemEclipseLamp(){
    if(eclipseBusy||RaidEngine.isRunning()||!eclipseAccount())return;
    eclipseBusy=true;
    try{
      clearTimeout(cloudSyncTimer);
      await uploadLocalSave(true);
      const r=await Cloud.eclipseAction('redeem',{poolId:eclipsePool,expectedUpdatedAt:Cloud.getSession().lastSyncAt},prepareCloudAdoption());
      if(!r.saveData)throw Error('兑换暂不可用。');
      eclipseApply(r);renderLobby();
      showToast('已兑换探潮灯 ×1','good');
    }catch(e){showToast(e.message,'warn');}finally{eclipseBusy=false;paintEclipse();}
  }
  function eclipseTier(){
    return eclipseWho===eclipseAccount()&&eclipseAccount()&&eclipseState.equipped&&[1,2,3,4].includes(eclipseState.copies)?eclipseState.copies:0;
  }
  const eclipseCoinConfirmations=new Set();
  function confirmEclipseCoins(account,missing,count,tickets){
    if(count===100){
      return confirm('深海日蚀 · 百连抽\n优先使用最多 '+tickets+' 张专用券，最多花费 '+formatMoney(missing*100000)+' 游戏金币。\n抽到外观或余额不足时停止，只扣实际抽数。确认抽取？');
    }
    if(!missing)return true;
    const key='whale.eclipse.coin-confirm.v1.'+eclipsePool+'.'+encodeURIComponent(account);
    if(eclipseCoinConfirmations.has(key))return true;
    try{if(localStorage.getItem(key)==='1')return true;}catch{}
    if(!confirm('专用券不足时会使用游戏金币：单抽最多 10 万，十连最多 100 万。本次最多花费 '+formatMoney(missing*100000)+'，抽到外观会提前停止。确认后，本账号在此设备上抽这个池不再弹出此提示。继续？'))return false;
    eclipseCoinConfirmations.add(key);
    try{localStorage.setItem(key,'1');}catch{}
    return true;
  }
  async function drawEclipse(count){
    if(eclipseBusy||!eclipseAccount()||![1,10,100].includes(count)||RaidEngine.isRunning()){
      eclipsePost({type:'official-eclipse-receipt',error:'抽取暂不可用。'});return;
    }
    eclipseBusy=true;
    const account=eclipseAccount(),key='whale.eclipse.pending.'+account;
    const draw={results:[],spentCoins:0,spentTickets:0};
    const finish=notice=>{
      renderLobby();
      eclipsePost({type:'official-eclipse-receipt',state:eclipsePublic(eclipseState),draw,notice});
    };
    let unresolved=false;
    try{
      const cached=sessionStorage.getItem(key);
      let pending=cached&&JSON.parse(cached);
      const recovering=!!pending;
      if(pending&&(pending.batchSize||pending.count)!==count){
        eclipsePost({type:'official-eclipse-receipt',error:'上次 '+(pending.batchSize||pending.count)+' 抽尚未确认，请点同一档位核对结果。'});
        return;
      }
      const limit=Math.min(count,400-(eclipseState.pity||0));
      const tickets=Math.min(limit,eclipseState.tickets||0);
      const missing=limit-tickets;
      if(!recovering){
        if(!eclipseLocalOpen()||!confirmEclipseCoins(account,missing,count,tickets)){
          eclipsePost({type:'official-eclipse-receipt',error:'已取消，未扣券或金币。'});return;
        }
        clearTimeout(cloudSyncTimer);
        await uploadLocalSave(true);
      }
      // Use the live server's ten-pull transaction. Only retry the outstanding
      // request ID, never resume spending on the rest of an interrupted batch.
      const size=Math.min(count,10);
      for(let group=0;group<count/size;group++){
        if(account!==eclipseAccount())throw Error('云档账号已切换。');
        if(!pending){
          const groupLimit=Math.min(size,400-(eclipseState.pity||0));
          const needed=Math.max(0,groupLimit-(eclipseState.tickets||0));
          if(draw.spentCoins+needed*100000>missing*100000)throw Error('费用变化，已停止抽取。');
          pending={poolId:eclipsePool,count:size,requestId:crypto.randomUUID(),expectedUpdatedAt:Cloud.getSession().lastSyncAt,allowCoins:needed>0};
          sessionStorage.setItem(key,JSON.stringify({...pending,batchSize:count}));
        }
        unresolved=true;
        const {batchSize,...request}=pending;
        const receipt=await Cloud.eclipseAction('draw',request,prepareCloudAdoption({backup:recovering}));
        if(!receipt.draw?.results?.length||!receipt.saveData)throw Error('未收到完整回执。');
        eclipseApply(receipt);
        sessionStorage.removeItem(key);pending=null;unresolved=false;
        const part=receipt.draw;
        draw.results.push(...part.results);
        draw.spentTickets+=part.spentTickets;draw.spentCoins+=part.spentCoins;
        if(recovering||receipt.replayed||part.results.length<size||part.results.some(r=>r.type==='skin')||
           !receipt.open||receipt.copies>=4||(!receipt.tickets&&save.money<100000))break;
        if(count===100&&group<9)eclipsePost({type:'official-eclipse-progress',done:draw.results.length});
      }
      finish(recovering?'已核对上次请求，未继续连抽。':'');
    }catch(e){
      if([400,401,403,409,429].includes(e.status)){sessionStorage.removeItem(key);unresolved=false;}
      const notice=unresolved?'本组待核对，请再次点击同一档位查询。':e.message;
      if(draw.results.length)finish('连抽已停止。'+notice);
      else eclipsePost({type:'official-eclipse-receipt',error:notice});
    }finally{eclipseBusy=false;paintEclipse();}
  }
  function bindEclipse(){
    if(!$('eclipseDialog')?.addEventListener)return;
    $('eclipseDialog').addEventListener('cancel',e=>{e.preventDefault();closeEclipse();});
    $('eclipseMail').addEventListener('cancel',e=>{if(eclipseBusy)e.preventDefault();});
    eclipseFrame().addEventListener('load',()=>{
      paintEclipse();
      eclipseFrame().contentWindow?.postMessage({type:'eclipse-panel-visible',visible:!!$('eclipseDialog').open},'*');
    });
    window.addEventListener('message',ev=>{
      if(!$('eclipseDialog').open||ev.source!==eclipseFrame().contentWindow||ev.origin!=='null')return;
      if(ev.data?.type==='official-eclipse-draw')drawEclipse(ev.data.count);
      else if(ev.data?.type==='eclipse-wear-toggle')wearEclipse();
      else if(ev.data?.type==='eclipse-wear-ready')paintEclipse();
    });
    setInterval(()=>{if(!document.hidden&&!RaidEngine.isRunning())refreshEclipse();},12000);
  }

  function featuredEventRows() {
    const rows=[];
    if(divaActive()){
      const end=eventTimeInChina(DIVA_END);
      rows.push({id:'diva',name:SKIN_BY_ID.diva.name,status:'限时皮肤',time:end.date+' '+end.time+' 截止',action:'查看兑换'});
    }
    if(eclipseLocalOpen()){
      const cut=eventTimeInChina(eclipseState.end);
      rows.unshift({id:'eclipse',name:'深海日蚀',status:'开池即送 30 抽',time:cut.date+' '+cut.time+' 截止',action:'查看卡池'});
    }
    return rows;
  }

  function ensureEventCurrent(rows){
    if(!rows.some(r=>r.id===eventCurrent)){
      eventCurrent=rows[0]?.id||'';
      eventNextAt=0;
    }
    return rows.findIndex(r=>r.id===eventCurrent);
  }

  function updateEventRail(shift=0,manual=false){
    const rail=document.querySelector?.('#eventRail');
    if(!rail || (!manual&&(document.hidden||RaidEngine.isRunning())))return;
    const rows=featuredEventRows();
    if(!rows.length){rail.hidden=true;return;}
    rail.hidden=false;
    let index=ensureEventCurrent(rows);
    const pause=$('eventRailPause'),active=document.activeElement,then=performance.now();
    if(active!==pause)eventResumedAtPause=false;
    const focus=rail.contains(active)&&active?.matches(':focus-visible')&&!(active===pause&&eventResumedAtPause);
    const motionBlocked=perfMode==='low'||eventReducedMotion.matches;
    if(motionBlocked)eventFade?.cancel();
    const held=eventManualPause||motionBlocked||focus||(eventHoverAvailable.matches&&rail.matches(':hover'))||!!document.querySelector('dialog[open]')||$('heroPickModal')?.classList.contains('hidden')===false;
    if(shift){
      index=(index+shift+rows.length)%rows.length;
      eventNextAt=then+eventDwellMs;
    }else if(held||rows.length<2||eventNextAt===0){
      eventNextAt=then+eventDwellMs;
    }else if(then>=eventNextAt){
      index=(index+1)%rows.length;
      eventNextAt=then+eventDwellMs;
    }
    const row=rows[index],changed=eventCurrent!==row.id;
    eventCurrent=row.id;
    const sig=[row.id,row.time,row.status].join('|');
    const open=$('eventRailOpen'),controls=$('eventRailControls');
    if(sig!==eventSignature){
      eventSignature=sig;
      rail.dataset.event=row.id;
      setText($('eventRailName'),row.name);
      setText($('eventRailStatus'),row.status);
      setText($('eventRailTime'),row.time);
      setText($('eventRailAction'),row.action);
      open.setAttribute('aria-label',row.name+'，'+row.status+'，'+row.time+'（北京时间），'+row.action);
      open.title=row.name+' · '+row.time+'（北京时间） · '+row.action;
      if(changed&&!motionBlocked&&open.animate){
        eventFade?.cancel();
        eventFade=open.animate([{opacity:.68},{opacity:1}],{duration:200,easing:'ease-out'});
      }
      if(manual&&shift)setText($('eventRailAnnouncement'),row.name+'，第 '+(index+1)+' 条，共 '+rows.length+' 条');
    }
    if(rows.length<2&&controls.contains(document.activeElement))open.focus();
    controls.hidden=rows.length<2;
    const paused=motionBlocked||eventManualPause;
    if(motionBlocked&&document.activeElement===pause)open.focus();
    pause.disabled=motionBlocked;
    pause.dataset.paused=String(paused);
    const label=motionBlocked?'按画质或减少动态效果设置暂停轮播':paused?'恢复活动轮播':'暂停活动轮播';
    pause.title=label;pause.setAttribute('aria-label',label);
  }

  function moveFeaturedEvent(shift){SFX.uiClick();updateEventRail(shift===-1?-1:1,true);}

  function toggleFeaturedEvent(){
    if(perfMode==='low'||eventReducedMotion.matches)return;
    SFX.uiClick();
    eventManualPause=!eventManualPause;
    eventResumedAtPause=!eventManualPause;
    eventNextAt=0;
    updateEventRail(0,true);
  }

  function openFeaturedEvent(){
    // Recheck at the exact click boundary; never open expired promo copy from a stale slide.
    const row=featuredEventRows().find(r=>r.id===eventCurrent);
    if(!row){updateEventRail(0,true);return;}
    if(row.id==='eclipse'){openEclipse();return;}
    if(row.id==='diva'){
      SFX.uiClick();
      showDiva();
    }else{
      setTab('deploy');
      const corn=$('cornEventEntry');
      if(corn){
        const group=corn.closest('details');if(group)group.open=true;
        corn.scrollIntoView({block:'center',behavior:'instant'});
        corn.focus({preventScroll:true});
      }
    }
  }

  function updateCornGate(){
    if(RaidEngine.isRunning()||document.hidden)return;
    updateEventRail();
    const open=CornValley.exchangeAt().open, text=open?'开放中':'未开放';
    for(const el of document.querySelectorAll('[data-corn-status]')){
      if(el.textContent!==text){el.textContent=text;el.dataset.cornStatus=open?'open':'closed';}
    }
    for(const el of document.querySelectorAll('[data-corn-window-label]'))setText(el,CornValley.exchangeWindowLabel);
    for(const el of document.querySelectorAll('[data-corn-enter]')){
      const locked=!cornEquipped();if(el.disabled!==locked)el.disabled=locked;
    }
    const close=$('cornCashDialog')?.querySelector('.corn-cash-title button');if(close)close.disabled=cornRedeeming;
    const b=$('cornCashButton'),status=$('cornCashAvailability');
    if(b||status){
      const claimed=CornValley.claimedThisWeek(save.cornCashClaimedAt),count=CornValley.cobIndices(save.stash).length,account=canCashIn();
      if(b)b.disabled=!open||cornRedeeming||claimed||!account||count<CORN_COST;
      if(status)setText(status,claimed?'本周已兑换 · 下周一重置':!account?'请登录云档账号后兑换':'本周未兑换 · 可用：'+count+' / 100 根');
    }
  }

  function cornEntrySection(duo=false){
    const st=Net.getStatus();
    const lock=st.inRoom&&!st.isHost;
    return '<section class="corn-event-card"'+(duo?'':' id="cornEventEntry" aria-label="糯玉米空降谷" tabindex="-1"')+'><div><b>🌽 糯玉米空降谷</b><small>全天开放 · 常驻 '+CornValley.patrolCount+' 只 · 首入空降坪再来 '+CornValley.waveCount+' 只</small></div>'+
      '<p>'+(cornEquipped()?'已佩戴玉米棒饰品。':'请先佩戴仓库里的玉米棒饰品。')+' 本副本其他掉落减半，玉米棒不变。</p>'+
      '<div class="corn-event-actions"><button type="button" class="btn btn-gold" '+
      (lock?'disabled':'data-corn-enter ')+(!cornEquipped()?' disabled':'')+' onclick="App.enterCornValley('+duo+')">'+
      (lock?'等房主发起':duo?'匹配糯玉米副本':'进入副本')+'</button>'+
      '<button type="button" class="btn btn-sm" onclick="App.setTab(\'stash\')">前往仓库</button></div></section>';
  }
  function renderDeployTab(panel) {
    const selectedMap = normalMap();
    const selectedDiff = DIFFICULTIES.find(d => d.id === save.selectedDifficultyId) || DIFFICULTIES[1];
    const combinedLootMult = +(selectedMap.lootMult * selectedDiff.valueMult).toFixed(2);
    const netSt = typeof Net !== 'undefined' ? Net.getStatus() : { inRoom: false, peers: [] };
    const cobCount = save.stash.filter(i=>!i.exhibited&&i.id==='corn_cob').length;
    panel.innerHTML = `
${feiVisible()?`<button type="button" class="fei-palace-entry" onclick="App.enterFeiPalace()"><img alt="" src="/feiyue/media/palace-entryart.webp"><strong>沉都朱汐宫</strong></button>`:''}
<button type="button" id="royalBanner" onclick="PearlEcho.deck()">
 <span class="tideSeal"><img id="tideSigil" alt="" draggable="false"></span>
 <span class="royalTitle"><small>深海远征　·　超难</small><b>珊瑚王廷</b></span>
 <span class="royalEnter">前往王廷 <b>›</b></span></button>
      <div class="deploy-bar tide-launch">
        <div>
          <div class="tide-summary">
            <small class="launch-kicker">${netSt.inRoom?'好友组队':'单人行动'}</small>
            ${selectedMap.name} · <span class="launch-difficulty">${selectedDiff.icon}${selectedDiff.name}</span>
            <span class="tide-return">估值 x${combinedLootMult} · 爆率 ×${selectedDiff.rarityMult}${save.warnings===true?` · 预警 ×${WARNING_DROP_RATE}`:''}${selectedDiff.safeBonus > 0 ? ` · 保险柜+${selectedDiff.safeBonus}` : ''}</span>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-deploy" ${netSt.inRoom&&!netSt.isHost?'disabled':''} onclick="App.launchRaid()">
          ${netSt.inRoom ? (netSt.isHost ? `小队出击 (${netSt.peers.length + 1}人)` : '等待房主出击') : '立即出击'}
        </button>
      </div>
      ${readinessPanel(selectedDiff)}
      <section class="expedition-picker"><div class="expedition-maps">
      <div class="section-h">
        <span>海域</span>
        <span style="font-size:12px;color:#475569;">单局最高 ${formatMoney(save.stats.bestRun)}</span>
      </div>
      <div class="map-grid">
        ${MAPS.filter(m=>!m.cornOnly).map(m => `
          <button type="button" aria-pressed="${m.id===selectedMap.id}" class="map-card ${m.id === selectedMap.id ? 'selected' : ''}" onclick="App.selectMap('${m.id}')">
            <span class="tide-map-head">
              <strong>${m.name}</strong>
              <span class="map-tag" style="background:${m.tagColor}">${m.tag}</span>
            </span><span class="deckMapMark deckOnly" aria-hidden="true"><svg viewBox="-23 -16 52 60"><use href="#deck-${m.id==='frost_dock'?'fir':m.id==='abyss_ruins'?'bell':'gift'}"/></svg></span>
            <span class="map-meta">
              <span>⏱️ ${Math.floor(m.duration/60)}分${m.duration%60 ? (m.duration%60)+'秒' : ''}</span>
              <span>估值 ×${m.lootMult}</span>
              <span>${m.hasBoss || netSt.inRoom ? '利维坦' : '巡逻小队'} · 2 处撤离</span>
            </span>
          </button>
        `).join('')}
      </div>

      </div><div class="expedition-diff"><div class="section-h">
        <span>难度</span>
      </div>
      <div class="diff-grid">
        ${DIFFICULTIES.map(d => {
          const sel = d.id === selectedDiff.id;
          return `
            <button type="button" aria-pressed="${sel}" class="diff-card ${sel ? 'selected' : ''}" style="--diff-color:${d.color};background:${sel ? d.bg : '#ffffff'};border-color:${sel ? d.color : 'var(--ink)'};" onclick="App.selectDifficulty('${d.id}')">
              <span class="tide-tier"><strong>${d.icon} ${d.name}</strong><b>${gearBand(d.id)}</b></span>
              <span class="tide-strength">${d.enemyBadge}${d.safeBonus?' · 保险柜 +'+d.safeBonus:''}</span>
              <span class="tide-reward">爆率 ×${d.rarityMult} · 估值 ×${d.valueMult}</span>
              <span class="tide-route">${d.mapDesc}</span>
            </button>
          `;
        }).join('')}
      </div>

      </div></section>
      ${warningDisclosure()}
      <details class="launch-extra" id="dailyDungeon"><summary>糯玉米空降谷 <small>全天开放</small></summary>
      ${cornEntrySection()}
      <div class="event-shortcuts">
        <button class="corn-cash-link" onclick="App.showCornCash()"><span>🪙 限时兑换</span><small>100 根换 100 万 ›</small></button>
        <button class="corn-link" onclick="App.setTab('stash')"><span>🌽 玉米棒饰品</span><small>${save.cornCharmOwned?(cornEquipped()?'已佩戴 · 50%免伤':'已拥有 · 去佩戴'):cobCount+' / 100 去兑换'} ›</small></button>
      </div></details>

    `;
  }

  // Rows follow the painted sheets, independent of inventory sorting and legacy emoji.
  const artSheets=[
    'dried_fish shell_btn sea_bolt bubble_soda tape_blue drift_bottle whale_cookie coral_shard',
    'compass_mini battery_pack maid_ribbon sonar_chip pearl_orb whale_plush crystal_lens dive_watch',
    'starfish_brooch data_disk aurora_prism whale_musicbox spade_charm abyss_core pearl_tiara gold_whale',
    'whale_figure leviathan_eye gold_compass heart_of_whale star_crown eternal_pocket azure_teardrop open_weights',
    'whale_tiara whale_song'
  ];
  const artCells=new Map();
  artSheets.forEach((row,sheet)=>row.split(' ').forEach((id,n)=>{
    const cols=sheet===4?2:4;
    artCells.set(id,{sheet,x:100*(n%cols)/(cols-1),y:n>=cols?100:0});
  }));
  const legacyMaterialArt={"songfish":"<svg viewBox=\"0 0 80 80\" width=\"100%\" height=\"100%\"><path d=\"M9 25L26 9H70V68H9Z\" fill=\"#337be0\" stroke=\"#90ebff\" stroke-width=\"2\"/><path d=\"M15 29H65M15 62H65\" stroke=\"#addfff\" stroke-width=\"3\"/><g transform=\"rotate(-22 40 45)\"><path d=\"M17 45Q34 23 51 44L64 36L61 46L65 56L51 49Q34 66 17 45\" fill=\"#fdd18b\" stroke=\"#fff8d9\" stroke-width=\"2\"/><circle cx=\"27\" cy=\"44\" r=\"3\" fill=\"#072859\"/><path d=\"M36 39L40 46L36 53M43 40L47 46L43 52\" fill=\"none\" stroke=\"#cb733f\" stroke-width=\"2\"/></g><path d=\"M31 25V14H48V23\" fill=\"none\" stroke=\"#afffee\" stroke-width=\"3\"/><circle cx=\"28\" cy=\"24\" r=\"4\" fill=\"#afffee\"/><circle cx=\"45\" cy=\"23\" r=\"4\" fill=\"#afffee\"/></svg>","corn_cob":"<svg viewBox=\"0 0 80 80\" width=\"100%\" height=\"100%\"><rect x=\"2\" y=\"2\" width=\"76\" height=\"76\" rx=\"18\" fill=\"#fffae8\" stroke=\"#dec688\" stroke-width=\"3\"/>\n        <g transform=\"rotate(29 40 40)\" stroke-width=\"2.5\" stroke-linejoin=\"round\">\n        <path d=\"M26 49Q21 10 40 9Q58 10 54 49L40 70Z\" fill=\"#ffcf4e\" stroke=\"#945822\"/>\n        <path d=\"M34 13L34 51M45 13V51M27 24H53M26 33H54M26 42H54\" stroke=\"#e49524\"/>\n        <path d=\"M40 71Q13 62 17 34Q41 45 40 71Z\" fill=\"#69b454\" stroke=\"#295845\"/>\n        <path d=\"M38 71Q38 43 62 32Q67 58 38 71Z\" fill=\"#abda65\" stroke=\"#295845\"/>\n        <path d=\"M30 21L34 16M29 28V33\" stroke=\"#fff9df\" stroke-linecap=\"round\" stroke-width=\"4\"/></g></svg>"};
  Object.assign(legacyMaterialArt,{
    tide_glass:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#0b3850"/><circle cx="40" cy="41" r="25" fill="#cab078" stroke="#ffe0a2" stroke-width="3"/><circle cx="40" cy="41" r="17" fill="#34657c"/><path d="M30 43q10-16 20 0M22 28l16 14" fill="none" stroke="#c4edf1" stroke-width="3"/></svg>',
    silt_ring:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#27233f"/><path d="M17 53c-4-10 5-22 14-26 10-13 30-10 32 6 2 9-6 15-19 16L32 60z" fill="#dab8bd" stroke="#ffedce" stroke-width="3"/><path d="M34 29q18-6 17 7-2 7-12 4l-5 7 2 6-7 5" fill="none" stroke="#7b5772" stroke-width="3"/></svg>',
    shell_stub:'<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#173951"/><path d="m14 34 47-13 7 25-47 13z" fill="#efcf8b" stroke="#f9ece0" stroke-width="3"/><path d="m51 24 7 25m-33-9 18-5m-16 12 15-4" stroke="#836456" stroke-width="3" stroke-dasharray="3 2"/></svg>'
  });
  function lootPicture(item,mode='thumb') {
if(isDusk(item))return CourtAdornment.picture(mode);
if(QueenEdition.is(item))return QueenEdition.picture(item,mode);
    const cell=artCells.get(item.id), legacy=Object.hasOwn(legacyMaterialArt,item.id)?legacyMaterialArt[item.id]:null, def=LOOT_BY_ID[item.id];
    if(!cell&&!legacy) return '<span>◇</span>';
    const locked=mode==='locked';
    const kind=cell?'sheet-'+cell.sheet:'legacy-material';
    const paint=cell?`background-position:${cell.x}% ${cell.y}%`:item.id==='songfish'?
      'display:inline-grid;place-items:center;background:#164c9b;border-radius:22%;vertical-align:middle':'background-color:#103358';
    const attrs=`class="loot-pic ${kind} pic-${mode}" data-loot-id="${def.id}" data-loot-rarity="${def.rarity}" style="${paint}"`;
    if (['inspect','showcase'].includes(mode)) {
      return `<button type="button" ${attrs} aria-label="放大查看${def.name}" onclick="App.inspectArt('${def.id}',${Number(item.value)||0})">${legacy||''}</button>`;
    }
    return `<span ${attrs} role="img" aria-label="${locked?'未发现':def.name}">${legacy||''}</span>`;
  }

  function itemRarity(it) {
    return (it && (LOOT_BY_ID[it.id]?.rarity || it.rarity)) || 'common';
  }

  function lootStyle(it) {
    return RARITIES[itemRarity(it)] || RARITIES.common;
  }
const gradeName=(it,r=lootStyle(it))=>isDusk(it)?'女王饰品':QueenEdition.is(it)?'限定红':r.name;
function inspectArt(id,value,edition=0) {
if((id!=='songfish'&&id!=='corn_cob'&&id!==QueenEdition.id&&!artCells.has(id)) || RaidEngine.isRunning()) return;
    const def=LOOT_BY_ID[id], rar=itemRarity(def), r=lootStyle(def);
    const dlg=$('artDialog');
    dlg.dataset.rarity=rar;
QueenEdition.stopMotion(dlg);
    // A visitor may own a different serial. Keep this preview tied to the
    // selected exhibit, without changing the visitor's own court profile.
    const displayed=QueenEdition.is(def)
      ? (QueenEdition.forDisplay(edition)||QueenEdition.owned()||def) : def;
    $('artImage').innerHTML=MuseumFX.art(lootPicture(displayed,'large'),id);
    const replay=$('artReplay'),fx=MuseumFX.names[id];
    replay.hidden=!fx;replay.textContent=fx?'重看 · '+fx:'';
    replay.onclick=fx?()=>MuseumFX.show(dlg,id,true):null;
    $('artGrade').textContent=def.relic ? '🌈 幻彩·鲸渊至宝' : gradeName(def,r);
    $('artGrade').className='loot-badge ' + rar;
    $('artGrade').style.background=r.color;
    $('artValue').textContent='估值 '+formatMoney(value||displayed.value);
$('artName').textContent=QueenEdition.numberName(displayed);
    $('artLore').textContent=def.desc;
dlg.onclose=()=>QueenEdition.stopMotion(dlg);
    dlg.showModal();
if(QueenEdition.is(def))QueenEdition.replay(dlg);else 
    MuseumFX.show(dlg,id,true);
  }
function isDusk(it){return typeof CourtAdornment!=='undefined'&&CourtAdornment.is(it);}
const adornmentValue=it=>isDusk(it)?'撤离登记':formatMoney(it.value);
const wornAdornment=()=>cornEquipped()?CourtAdornment.corn:save.equipped?.accessoryId===CourtAdornment.queen&&CourtAccount.status().charm?CourtAdornment.queen:null;
function adornmentName(id){return id===CourtAdornment.queen?CourtAdornment.name:id===CourtAdornment.corn?'玉米棒饰品':'未佩戴';}
function adornmentArt(id){return id===CourtAdornment.queen?CourtAdornment.picture('thumb'):id===CourtAdornment.corn?lootPicture(LOOT_BY_ID.corn_cob,'thumb'):'<span class="adornment-empty" aria-hidden="true">◇</span>';}
function openAdornments(){
if(RaidEngine.isRunning()||RaidEngine.isSettling()||DuoQueue.busy())return;
const d=$('adornmentDialog');if(!d)return;
renderAdornments();CourtAccount.refresh(true).then(()=>{if(d.open)renderAdornments()});
if(!d.open)d.showModal();
}
function renderAdornments(){
const worn=wornAdornment(),A=CourtAdornment,cobs=save.stash.filter(i=>i.id==='corn_cob'&&!i.exhibited).length;
const rows=[
{id:A.queen,owned:CourtAccount.status().charm,desc:A.effect,need:'从潮冠王匣带出 · 每个账号限一件'},
{id:A.corn,owned:save.cornCharmOwned,desc:'糯玉米空降命中有 50% 概率免伤并回血。',need:'玉米棒 '+Math.min(cobs,CORN_COST)+' / '+CORN_COST}
].map(o=>{
const active=worn===o.id,redeem=!o.owned&&o.id===A.corn&&cobs>=CORN_COST;
const action=o.owned?"App.wearAdornment('"+o.id+"')":redeem?"App.cornAction('redeem')":'';
return '<article class="adornment-row'+(active?' active':'')+'">'+adornmentArt(o.id)+
'<div><b>'+adornmentName(o.id)+'</b><p>'+o.desc+'</p>'+
(o.owned?'<small>'+(active?'已佩戴':'已拥有')+'</small>':'<small>'+o.need+'</small>')+'</div>'+
'<button type="button" data-wear="'+o.id+'" aria-pressed="'+active+'" '+(!action?'disabled':'onclick="'+action+'"')+'>'+(active?'卸下':o.owned?(worn?'换上':'佩戴'):redeem?'兑换并戴上':'未获得')+'</button></article>';
}).join('');
$('adornmentRows').innerHTML=rows;const target=$('adornmentFoldRows');if(target){target.innerHTML=rows;$('adornmentFoldName').textContent=adornmentName(worn);}
$('adornmentStatus').textContent='当前：'+adornmentName(worn);
$('adornmentLocal').textContent='每次只能佩戴一件饰品，换上时会自动卸下原有饰品。';
}
function wearAdornment(id){
if(RaidEngine.isRunning()||RaidEngine.isSettling()||DuoQueue.busy()||cornRedeeming)return;
if(id===CourtAdornment.corn){if(save.cornCharmOwned)cornAction('toggle');return;}
if(id!==CourtAdornment.queen||!CourtAccount.status().charm)return;
const old=save,worn=wornAdornment()===id?null:id;
save=CourtAdornment.apply({...save},worn);
if(!persist()){save=old;return showToast('保存失败，未切换饰品','warn');}
Net.sendHello(true);SFX.uiClick();renderLobby();
if($('adornmentDialog')?.open){renderAdornments();$('adornmentRows').querySelector('[data-wear="'+id+'"]')?.focus({preventScroll:true});}
}
function duskDrop(it){
return '<button type="button" class="btn btn-sm btn-pink dusk-drop" aria-label="长按丢弃暮潮回响" onpointerdown="CourtAdornment.beginHold(event,\''+it.uid+'\')" onpointermove="CourtAdornment.moveHold(event)" onpointerup="CourtAdornment.endHold(event)" onpointercancel="CourtAdornment.endHold(event)" onlostpointercapture="CourtAdornment.endHold(event)" oncontextmenu="event.preventDefault()" onclick="CourtAdornment.keyDrop(event,\''+it.uid+'\')">长按丢弃</button>';
}
  const isMaterial=it=>it.id==='songfish'||it.id==='corn_cob';
  const cornEquipped=()=>CornValley.charmEquipped(save);
  const canCashIn=()=>Cloud.getSession().loggedIn===true;
  function cornAction(action){
    if(cornRedeeming||RaidEngine.isRunning()||RaidEngine.isSettling())return;
    if(DuoQueue.busy())return showToast("先退出匹配，再调整玉米棒饰品。","info");
    const old=save;
    if(action==='redeem'){
      if(save.cornCharmOwned)return;
      const take=new Set(save.stash.filter(i=>i.id==='corn_cob'&&!i.exhibited).slice(0,CORN_COST));
      if(take.size!==CORN_COST)return showToast('未展出的玉米棒不足 100 根','warn');
      save={...save,stash:save.stash.filter(i=>!take.has(i)),cornCharmOwned:true,equipped:{...save.equipped,cornCharm:true}};
    }else if(save.cornCharmOwned && action==='toggle'){
      save={...save,equipped:{...save.equipped,cornCharm:!cornEquipped()}};
    }else return;
CourtAdornment.apply(save,save.equipped.cornCharm?CourtAdornment.corn:null);
    if(!persist()){save=old;return showToast('保存失败，未扣除材料','warn')}
Net.sendHello(true);SFX.pickup();renderLobby();if($('adornmentDialog')?.open){renderAdornments();$('adornmentRows')?.querySelector('[data-wear=corn_charm]')?.focus({preventScroll:true});}
    showToast(action==='redeem'?'已兑换并佩戴玉米棒饰品':cornEquipped()?'已佩戴玉米棒饰品':'已摘下玉米棒饰品','good');
  }

  function showCornCash(){
    if(RaidEngine.isRunning()||RaidEngine.isSettling())return;
    const dlg=$('cornCashDialog');
    dlg.innerHTML='<form method="dialog" class="corn-event-card"><div class="corn-cash-title"><b>🪙 限时金币兑换</b>'+
      '<button class="btn btn-sm" aria-label="关闭" value="close">关闭</button></div>'+
      cornExchangeMarkup()+'<div class="corn-cash-price">100 根玉米棒 <span>→</span> 1,000,000 金币</div>'+
      '<p>只扣未展出的玉米棒，不扣饰品。每个账号每个自然周可兑一次，周一 00:00（UTC+8）重置。</p>'+
      '<div id="cornCashAvailability" role="status"></div>'+
      '<button type="button" class="btn btn-gold" id="cornCashButton" onclick="App.redeemCornCash()">确认兑换</button></form>';
    dlg.oncancel=ev=>{if(cornRedeeming)ev.preventDefault();};
    if(!dlg.open)dlg.showModal();
    updateCornGate();
  }

  async function redeemCornCash(){
    if(cornRedeeming||RaidEngine.isRunning()||RaidEngine.isSettling())return;
    if(CornValley.claimedThisWeek(save.cornCashClaimedAt))return showToast('这个账号本周已兑换，下周一重置。','info');
    if(!CornValley.exchangeAt().open)return showToast('兑换时段：'+CornValley.exchangeWindowLabel,'info');
    if(!canCashIn())return showToast('请先登录云档账号','info');
    if(CornValley.cobIndices(save.stash).length<CORN_COST)return showToast('未展出的玉米棒不足 100 根','warn');
    cornRedeeming=true;updateCornGate();clearTimeout(cloudSyncTimer);
    try {
      await uploadLocalSave(true);
      const receipt=await Cloud.redeemCornCash(prepareCloudAdoption({backup:true}));
      showToast(receipt.alreadyClaimed?'该账号本周已兑换，本次未再次发放':'兑换成功 · +1,000,000 金币','good');
      SFX.pickup();renderLobby();
    }catch(err){showToast(err?.message||'兑换未确认，请拉取云档核对后重试','warn',4500);}
    finally {cornRedeeming=false;if($('cornCashDialog')?.open)showCornCash();}
  }

  function tideEmpty(label, mood='wink') {
    return `<div class="tide-empty">
      <div class="tide-pool" aria-hidden="true"><div class="tide-peek">${Art.renderWhalePortraitSVG('azure',mood)}</div>
        <i></i><i></i><i></i></div>
      <span>${label}</span></div>`;
  }

  // Keep inventory filters out of the password manager's unowned login fields.
  // A sale or repair rebuilds the panel. Only edits of the focused field may
  // replace the stored query, including IME, paste and the native clear button.
  const searchAttrs='type="search" autocomplete="off" inputmode="search" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore';
  function bindInventorySearch(input,read,edit){
    const restore=()=>{
      if(input.isConnected&&input.value!==read())input.value=read();
    };
    input.form.addEventListener('submit',e=>e.preventDefault());
    input.addEventListener('input',e=>{
      const implicit=!e.inputType||e.inputType==='insertReplacementText';
      const account=implicit&&input.value&&input.value===Cloud.getSession().username;
      if(document.activeElement!==input||account||input.matches(':is(:autofill, :-webkit-autofill)')){
        restore();
        return;
      }
      if(input.value!==read())edit(input.value);
    });
    // Some mobile browsers restore a saved field without dispatching input.
    for(const name of ['focus','blur','change'])input.addEventListener(name,restore);
    restore();
    requestAnimationFrame(restore);
  }

  let stashQuery='',stashRarity='all';
  function filterStashView(){
    const input=$('stashSearch'), select=$('stashRarity');
    if(!input||!select)return;
    if(input.value!==stashQuery)input.value=stashQuery;
    stashRarity=select.value;
    const term=stashQuery.trim().toLocaleLowerCase();
    let shown=0,count=0;
    for(const t of document.querySelectorAll('#stashItems .loot-tile')){
      count++;
      t.hidden=(stashRarity!=='all'&&!t.classList.contains(stashRarity))||!(t.querySelector('.loot-name')?.textContent||'').toLocaleLowerCase().includes(term);
      if(!t.hidden)shown++;
    }
    $('stashFilterCount').textContent=shown+' / '+count+' 项';
    $('stashNoMatches').hidden=shown!==0||count===0;
  }
  function renderStashTab(panel) {
    const sorted = save.stash.filter(it=>!it.exhibited).sort((a, b) => ((RARITY_ORDER[itemRarity(b)] || 0) - (RARITY_ORDER[itemRarity(a)] || 0)) || (b.value - a.value));
    const total = sorted.reduce((s, i) => s + i.value, 0);
    const cobs=sorted.filter(it=>it.id==='corn_cob').length;
    const owned=save.cornCharmOwned===true;

    panel.innerHTML = `
      <div class="base-page-head"><div><small>后勤中心</small><h2>仓库</h2></div>
        <div class="stash-totals"><strong>${formatMoney(total)}</strong><small>仓库估值 · ${sorted.length} 件</small></div>
      </div>
      <form class="stash-searchbar" role="search" autocomplete="off">
        <input id="stashSearch" name="loot-filter" ${searchAttrs} placeholder="搜索藏品" aria-label="按名称搜索库存">
        <select id="stashRarity" aria-label="按品阶筛选" onchange="App.filterStashView()">
          <option value="all">全部品阶</option><option value="common">白</option><option value="uncommon">绿</option><option value="rare">蓝</option><option value="epic">紫</option><option value="legend">大金</option><option value="mythic">大红</option><option value="prismatic">幻彩</option>
        </select>
        <span id="stashFilterCount" aria-live="polite"></span>
      </form>
      <div class="stash-tools">
        <button class="btn btn-sm" onclick="App.setTab('museum')">收藏室 · ${Cabinet.placed(save).length} 件</button>
        <details><summary>批量出售</summary><div class="stash-bulk">
          <small>作用于整个库存，不受当前筛选限制。</small>
          <button class="btn btn-sm" onclick="App.sellTrash()" ${sorted.length?'':'disabled'}>出售白绿蓝</button>
          <button class="btn btn-sm" onclick="App.sellAllStash()" ${sorted.length?'':'disabled'}>出售未展出物品</button>
        </div></details>
      </div>
<button type="button" class="btn btn-sm" id="stashAdorn" onclick="App.openAdornments()">饰品栏 · ${adornmentName(wornAdornment())}　›</button>
      <div id="stashNoMatches" class="filter-empty" hidden>没找到符合条件的藏品</div>
      ${sorted.length === 0 ? `
        ${tideEmpty('仓库空空，撤离后再来看看吧。')}
      ` : `
        <div id="stashItems" class="item-grid">
          ${sorted.filter(it=>!isMaterial(it)||it===sorted.find(x=>x.id===it.id)).map(it => {
            const rar = itemRarity(it), r = lootStyle(it);
            return `
              <div class="loot-tile ${rar}" style="background:${r.bg};border-color:${r.border || r.color};">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  ${lootPicture(it,'inspect')}
                  <span class="loot-badge ${rar}" style="background:${r.color}">${r.name}</span>
                </div>
                <strong class="loot-name" style="font-size:13px;">${it.name}${isMaterial(it)?' ×'+sorted.filter(x=>x.id===it.id).length:''}</strong>
                <div class="loot-val" style="font-size:12px;font-weight:900;">${formatMoney(it.value)}</div>
                <button class="btn btn-sm btn-primary" onclick="App.exhibit('${it.uid}',true)">放入展柜</button>
                <button class="btn btn-sm" style="margin-top:4px;" onclick="App.sellItem('${it.uid}')">出售</button>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
    bindInventorySearch($('stashSearch'),()=>stashQuery,value=>{stashQuery=value;filterStashView();});
    $('stashRarity').value=stashRarity;filterStashView();
  }

  function buyMedicine(id) {
    const med=MEDICINES.find(m=>m.id===id);
    if (!med || save.money<med.price || RaidEngine.isRunning()) return;
    save.money-=med.price;
    save.medicines[id]=(save.medicines[id]||0)+1;
    persist();
    SFX.pickup();
    renderLobby();
    showToast(med.name+' +1','good',950);
  }
  const gearTypeLabel={SMG:'冲锋枪',DUAL:'双枪',AR:'步枪',SG:'霰弹',SR:'狙击',MG:'机枪',FROST:'冰冻喷射',CHAIN:'电弧',SPLASH:'星光炮',BOOMERANG:'回旋',BEAM:'光束',NOVA:'榴弹炮',TRIDENT:'近战',OMEGA:'终极武器'};
  const gearBrowseState={
    weapon:{text:'',tier:'',type:'',owned:false,sort:'owned'},
    armor:{text:'',tier:'',owned:false,sort:'owned'}
  };
  function gearBrowseTools(kind,list){
    const tiers=[...new Set(list.map(x=>x.tier||0))].sort((a,b)=>b-a);
    return `<form class="gear-browse-tools" role="search" autocomplete="off" aria-label="${kind==='weapon'?'查找武器':'查找防具'}">
      <div class="gear-search-row">
        <input ${searchAttrs} name="${kind}-filter" data-gear-query aria-label="搜索名称" placeholder="${kind==='weapon'?'搜索武器名称或类型':'搜索防具名称'}">
        ${kind==='weapon'?'<select data-gear-type aria-label="武器类型"><option value="">全部类型</option>'+[...new Set(list.map(w=>w.type))].map(k=>'<option value="'+k+'">'+(gearTypeLabel[k]||k)+'</option>').join('')+'</select>':''}
      </div>
      <div class="gear-filter-row">
        <button type="button" class="btn btn-sm" data-gear-owned aria-pressed="false">仅看已拥有</button>
        <select data-gear-tier aria-label="筛选阶级"><option value="">全部阶级</option>${tiers.map(t=>'<option value="'+t+'">'+t+' 阶</option>').join('')}</select>
        <select data-gear-sort aria-label="装备排序"><option value="owned">已拥有优先</option><option value="tier">阶级从高到低</option><option value="price">价格从低到高</option></select>
      </div>
    </form>`;
  }
  function bindGearBrowse(panel,kind){
    const mode=gearBrowseState[kind];
    if(!mode)return;
    const query=panel.querySelector('[data-gear-query]'), tier=panel.querySelector('[data-gear-tier]'), owned=panel.querySelector('[data-gear-owned]'), order=panel.querySelector('[data-gear-sort]');
    const list=panel.querySelector('[data-gear-list]'), count=panel.querySelector('[data-gear-count]'), empty=panel.querySelector('[data-gear-empty]');
    if(!list||!query||!count||!empty)return;
    const all=[...list.children],type=panel.querySelector('[data-gear-type]');
    const byId=new Map((kind==='weapon'?WEAPONS:ARMORS).map(x=>[x.id,x]));
    const clean=x=>String(x).toLowerCase().replace(/\s+/g,'');
    function update(filterOnly=false){
      const q=clean(mode.text);
      const cmp=(a,b)=>{
        const da=byId.get(a.dataset.gearItem),db=byId.get(b.dataset.gearItem);
        const equipped=Number(b.dataset.eq)-Number(a.dataset.eq), owns=Number(b.dataset.owned)-Number(a.dataset.owned);
        if(mode.sort==='tier')return db.tier-da.tier||equipped||owns;
        if(mode.sort==='price')return da.price-db.price||da.tier-db.tier;
        return equipped||owns||da.tier-db.tier||da.price-db.price;
      };
      if(!filterOnly)for(const card of [...all].sort(cmp))list.append(card);
      let n=0;
      for(const card of all){
        const d=byId.get(card.dataset.gearItem);
        const found=!q||clean([d.name,d.tag??'',gearTypeLabel[d.type]??'',d.type??'',d.id,d.tier+'阶',d.id==='celestial_rail'?'深海日蚀':''].join(' ')).includes(q);
        const visible=found&&(!mode.owned||card.dataset.owned==='1')&&(!mode.tier||String(d.tier)===mode.tier)&&(!type||!mode.type||d.type===mode.type);
        card.hidden=!visible;
        if(visible)n++;
      }
      owned.setAttribute('aria-pressed',String(mode.owned));count.textContent=n+' / '+all.length+' 件';empty.hidden=n!==0;
    }
    tier.value=mode.tier;order.value=mode.sort;if(type)type.value=mode.type;
    bindInventorySearch(query,()=>mode.text,value=>{mode.text=value;update(true);});
    tier.addEventListener('change',()=>{mode.tier=tier.value;update(true);});
    type?.addEventListener('change',()=>{mode.type=type.value;update(true);});
    owned.addEventListener('click',()=>{mode.owned=!mode.owned;update(true);});
    order.addEventListener('change',()=>{mode.sort=order.value;update();});
    panel.querySelector('[data-gear-clear]').addEventListener('click',()=>{
      mode.text='';mode.tier='';mode.owned=false;mode.type='';mode.sort='owned';query.value='';tier.value='';order.value='owned';if(type)type.value='';update();query.focus({preventScroll:true});
    });
    update();
  }

  function renderShopTab(panel) {
    const categories={med:'药品',repair:'维修',weapon:'武器',armor:'护甲',bags:'背包箱子'};
    const meds=()=>`<div class="section-h">随身药盒</div>
      <p class="supply-info">每种自动携带最多 2 份，用后扣库存。三种药共用 5 秒冷却，曲奇医疗包单独使用。</p>
      <div class="shop-grid">${MEDICINES.map((m,i)=>`<div class="shop-card supply-card">
        <strong>${i+1} · ${m.name} <small>库存 ×${save.medicines[m.id]||0}</small></strong>
        <div>${m.desc}</div>
        <div><b>${formatMoney(m.price)}</b><button class="btn btn-sm btn-gold" ${save.money<m.price?'disabled':''} onclick="App.buyMedicine('${m.id}')">购买 +1</button></div>
      </div>`).join('')}</div>`;
    const renderRepairSection = () => `
      <div class="section-h">
        <span>🔧 修理包补给（对应品阶修理武器与防具）</span>
      </div>
      <div class="shop-grid">
        ${REPAIR_KITS.map(k => {
          const cnt = save.repairKits[k.id] || 0;
          return `
            <div class="shop-card">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:14px;">${k.icon} ${k.name}</strong>
                  <span class="loot-badge" style="background:${k.color};">持有 ${cnt}</span>
                </div>
                <div style="font-size:11.5px;color:#475569;margin-top:4px;line-height:1.4;">${k.desc}</div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                <strong style="font-size:13px;color:#b45309;">${formatMoney(k.price)}</strong>
                <button class="btn btn-sm btn-gold" ${save.money < k.price ? 'disabled' : ''} onclick="App.buyRepairKit('${k.id}')">购买 +1</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    function gearPreview(kind,item,owned) {
      const diff=save.selectedDifficultyId, isWeapon=kind==='weapon';
      const other=isWeapon ? getItemDurability('armor',save.equipped.armorId) : getItemDurability('weapon',save.equipped.weaponId);
      const total=item.tier+other.tier;
      const score=gearScore(item.tier,other.tier,owned?getItemDurability(kind,item.id).cur:1,other.cur);
      const issue=gearIssue(diff,score,total);
      return `<div class="gear-preview ${issue?'over':''}">换装后 ${score} 分 · ${issue||'可出击'}</div>`;
    }
    const renderGroup = (title, list, ownedArr, equippedId, kind, extraFn, hasDurability = false) => `
      <div class="section-h"><span>${title}</span>
        ${hasDurability?`<small class="gear-browse-count" data-gear-count aria-live="polite"></small>`:''}
      </div>
      ${hasDurability?gearBrowseTools(kind,list):''}
      <div class="shop-grid${hasDurability?' gear-browse-grid':''}" ${hasDurability?'data-gear-list':''}>
        ${[...list].sort((a,b)=>(a.tier||0)-(b.tier||0)).map(item => {
          const owned = ownedArr.includes(item.id);
          const eq = equippedId === item.id;
          let durHtml = '';
          let repairBtn = '';
          if (hasDurability && owned) {
            const d = getItemDurability(kind, item.id);
            const cls = d.pct <= 30 ? 'bad' : d.pct <= 65 ? 'warn' : '';
            durHtml = `
              <div class="dur-bar-wrap">
                <span style="color:${d.pct <= 30 ? '#ef4444' : '#475569'};">${d.tier}阶 · 耐久 ${d.cur}/${d.max}</span>
                <div class="dur-track"><div class="dur-fill ${cls}" style="width:${d.pct}%"></div></div>
              </div>
            `;
            if (d.cur < d.max) {
              const kit = findUsableRepairKit(d.tier);
              const minKit = findMinRequiredKit(d.tier);
              if (kit) {
                repairBtn = `<button class="btn btn-sm btn-green" onclick="App.repairEquipment('${kind}','${item.id}')">🔧 修理(${kit.icon})</button>`;
              } else {
                repairBtn = `<button class="btn btn-sm btn-gold" ${save.money < minKit.price ? 'disabled' : ''} title="需${minKit.name}" onclick="App.buyAndRepair('${kind}','${item.id}','${minKit.id}')">🔧 ${formatMoney(minKit.price)}</button>`;
              }
            }
          }
          if(hasDurability){
            const primary=item.requires?`<button class="btn btn-sm btn-primary" onclick="App.showDiva(${item.solo+1})">限定专柜</button>`:owned
              ? `<button class="btn btn-sm ${eq?'':'btn-primary'}" ${eq?'disabled':''} onclick="App.equipItem('${kind}','${item.id}')">${eq?'装备中':'装备'}</button>`
              : `<button class="btn btn-sm btn-gold" ${save.money<item.price?'disabled':''} onclick="App.buyItem('${kind}','${item.id}')">购买</button>`;
            const key=kind==='weapon'?'伤害 '+item.damage+(item.pellets>1?'×'+item.pellets:'')+' · 弹匣 '+item.magSize:
              '护盾 +'+item.maxShield+' · 减伤 '+Math.round(item.dmgReduce*100)+'%';
            const dur=owned?getItemDurability(kind,item.id):null;
            const wear=item.id==='celestial_rail'?`<div class="gear-skin-row"><span>外观 · 深海日蚀${eclipseTier()||eclipseState.copies?' · C'+(eclipseTier()||eclipseState.copies):''}</span><button type="button" id="eclipseWear" class="btn btn-sm" onclick="App.wearEclipse()">未获得</button></div>`:'';
            return `<article class="shop-card gear-browse-card ${eq?'equipped':''}" data-gear-item="${item.id}" data-owned="${owned?1:0}" data-eq="${eq?1:0}">
              <div class="gear-title-row"><strong>${item.icon?item.icon+' ':''}${item.name}</strong><span class="gear-chip">${item.tier} 阶${eq?' · 已装备':''}</span></div>
              <div class="gear-keyline">${key}${dur?' · 耐久 '+dur.pct+'%':''}</div>
              <div class="gear-card-actions"><strong>${owned?'已拥有':formatMoney(item.price)}</strong><div>${repairBtn} ${primary}</div></div>
              ${wear}
              <details class="gear-item-info"><summary>详情</summary><p>${item.desc}</p><p>${extraFn(item)}</p>${eq?'':gearPreview(kind,item,owned)}${durHtml}</details>
            </article>`;
          }
          return `
            <div class="shop-card ${eq ? 'equipped' : ''}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:14px;">${item.icon ? item.icon + ' ' : ''}${item.name}</strong>
                  ${eq ? '<span class="loot-badge" style="background:#0ea5e9;">装备中</span>' : ''}
                </div>
                <div style="font-size:11.5px;color:#475569;margin-top:4px;line-height:1.4;">${item.desc}</div>
                <div style="font-size:11.5px;font-weight:800;color:#1d4ed8;margin-top:5px;">${extraFn(item)}</div>
                ${hasDurability && !eq ? gearPreview(kind,item,owned) : ''}
                ${durHtml}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;gap:6px;flex-wrap:wrap;">
                <strong style="font-size:13px;color:#b45309;">${owned ? '已拥有' : formatMoney(item.price)}</strong>
                <div style="display:flex;gap:5px;">
                  ${repairBtn}
                  ${item.requires?`<button class="btn btn-sm btn-primary" onclick="App.showDiva(${item.solo+1})">限定专柜</button>`:owned
                    ? `<button class="btn btn-sm ${eq ? '' : 'btn-primary'}" ${eq ? 'disabled' : ''} onclick="App.equipItem('${kind}','${item.id}')">${eq ? '已装备' : '装备'}</button>`
                    : `<button class="btn btn-sm btn-gold" ${save.money < item.price ? 'disabled' : ''} onclick="App.buyItem('${kind}','${item.id}')">购买</button>`
                  }
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      ${hasDurability?`<div class="gear-empty" data-gear-empty hidden>没找到符合条件的装备 <button class="btn btn-sm" type="button" data-gear-clear>清除筛选</button></div>`:''}
    `;

    panel.innerHTML = `
      <div class="base-page-head"><div><small>战备整备</small><h2>补给</h2></div></div><div class="supply-nav">${Object.entries(categories).map(([id,label])=>
      `<button class="btn btn-sm ${id===shopPage?'btn-primary':''}" onclick="App.shopCategory('${id}')">${label}</button>`).join('')}</div>` +
      (['weapon','armor'].includes(shopPage) ? '<details class="gear-limit-info"><summary>战备说明</summary>'+readinessPanel(DIFFICULTIES.find(d=>d.id===save.selectedDifficultyId)||DIFFICULTIES[1])+'</details>' : '') +
      (shopPage==='weapon'&&feiVisible()&&save.feiStoreV1?.hero===true?feiForgeCard():'')+
      (shopPage==='med' ? meds() : shopPage==='repair' ? renderRepairSection() : shopPage==='weapon' ?
      renderGroup('武器库', WEAPONS, save.ownedWeapons, save.equipped.weaponId, 'weapon',
        w => {
          const spd = w.speedMod && w.speedMod !== 1 ? ` · 移速${w.speedMod > 1 ? '+' : '−'}${Math.abs(Math.round((w.speedMod - 1) * 100))}%` : '';
          return `伤害 ${w.damage}${w.pellets > 1 ? '×' + w.pellets : ''} · 弹匣 ${w.magSize}${spd} · ${w.tag || w.type}`;
        }, true) : shopPage==='armor' ?
      renderGroup('防具库', ARMORS, save.ownedArmors, save.equipped.armorId, 'armor',
        a => {
          const spd = a.speedMod && a.speedMod !== 1 ? ` · 移速${a.speedMod > 1 ? '+' : '−'}${Math.abs(Math.round((a.speedMod - 1) * 100))}%` : '';
          return `${a.tier}阶 · 护盾 +${a.maxShield}${a.hpBonus ? ' · 生命+' + a.hpBonus : ''} · 减伤 ${Math.round(a.dmgReduce * 100)}%${spd}${a.tier >= 4 ? ' · 自动回盾' : ''}`;
        }, true) :
      renderGroup(`🎒 扩容背包（${BACKPACKS.length}款）`, BACKPACKS, save.ownedBackpacks, save.equipped.backpackId, 'backpack',
        b => `局内可携带 ${b.slots} 件战利品`) +
      renderGroup(`🔒 安全箱升级（${SAFEBOXES.length}款）`, SAFEBOXES, save.ownedSafeboxes, save.equipped.safeboxId, 'safebox',
        s => `安全保护 ${s.slots} 格`));
    bindGearBrowse(panel,shopPage);
  }

  function openHolidayGallery(){
    const start=FESTIVE_SKIN_IDS.find(id=>SKIN_BY_ID[id].heroId===save.equipped.heroId)||FESTIVE_SKIN_IDS[0];
    skinViewHeroId=SKIN_BY_ID[start].heroId;feiWardrobe='looks';wardrobePane='looks';setTab('skins');previewSkin(start)
  }
  function previewSkin(id){
    if(RaidEngine.isRunning())return;
    if(!id)id=skinViewHeroId===save.equipped.heroId?save.equipped.skinId:SKINS.find(s=>s.heroId===skinViewHeroId&&!s.holiday)?.id;
    if(id==='diva')return showDiva();
    if(typeof Folio38==='undefined'||!Array.isArray(Folio38?.ids)||typeof TideActors==='undefined'||!TideActors?.portrait41){
      showToast('高清立绘资源尚未就绪，可先在左侧舞台试穿查看。','info',2600);
      return;
    }
    const d=$('lookbook41'),c=d?.querySelector('canvas'),ctx=c?.getContext('2d');
    if(!d||!c||!ctx)return;
    const rawIds=Folio38.ids;
    const ids=feiVisible()?rawIds:rawIds.filter(x=>x!=='feiyue_court'&&x!=='feiyue_summer');
    if(!ids.length)return;
    const [exit,prev,next]=d.querySelectorAll('button'),name=d.querySelector('strong'),meta=d.querySelector('small'),caption=d.querySelector('output');
    const linesById={
     azure:['欢迎回来，指挥官。','要和我一起潜下去吗？','下一颗，送给你！'],
     butler:['怀表刚好慢了一秒。','茶还热着，先歇一歇。','好，按你的时间出发。'],
     sakura:['看，头发上落了片樱花。','再近些，我帮你摘。','别动，好像又落了一片。'],
     aurora:['北边的海亮起来了。','把眼睛闭上，数到三。','你看，极光追上我们了。'],
     royal:['今天的舞会缺一位领舞。','借我一只手，可以吗？','这一步跳得不错。'],
     gpt_lotus:['别碰角尖，痒。','云缝里藏着一颗星。','牵好我的袖口，我们上去看看。'],
     gpt_eclipse:['龙纹醒了，你看。','墨迹还湿，小心衣袖。','这枚印记，算我们的约定。'],
     gem_star:['左爪，还是右爪？','猜对啦，星星归你。','再来一局，喵？'],
     gem_candy:['想尝尝这颗糖吗？','是海盐味的。','还有一颗，藏在蝴蝶结里！'],
     claude_amber:['刚好读到你喜欢的那段。','嘘，故事里的灯还亮着。','下一页由你来翻吧。'],
     claude_crimson:['印泥调好了。','手伸过来，盖个小小的章。','好啦，你也是守卷人了。'],
     noel_whale:['这一声铃是为你摇的。','围巾分你一半。','走吧，趁雪还没停。'],
     noel_dragon:['雪花落在角上了？','吹一口气试试。','呀，变成星星了。'],
     noel_cat:['我把铃铛藏好啦。','喵？还是被听见了。','礼物当然是你的。'],
     noel_scribe:['你的信，刚从海对岸寄来。','拆开看看吧。','嗯，最后一笔是我写的。'],
     feiyue_court:['退后半步，看清绯樱的刀尖。','刀已归鞘，陪我走走吧。','下次别一个人走夜路。'],
     feiyue_summer:['这一刀，借的是潮头的力。','你听，浪声像不像刀鸣？','这一程，换我护着你。'],
    };
    let i=Math.max(0,ids.indexOf(id)),down=null,raf=0,last=0,time=0,count=0,placed=false;
    d.stop41?.();
    const stop=()=>{cancelAnimationFrame(raf);raf=0;down=null};
    d.stop41=stop;
    const isFeiSkin=sid=>sid==='feiyue_court'||sid==='feiyue_summer';
    function select(n){
      i=(n+ids.length)%ids.length;id=ids[i];const skin=SKIN_BY_ID[id];
      count=0;c.tap40=false;c.skin41=null;placed=false;
      const full=skin?.name||id;
      name.textContent=full.split('（')[0].replace(/^.+? · /,'');
      const hero=HERO_BY_ID[skin?.heroId||'whale']?.name;
      meta.textContent=[hero,full.split('（')[1]?.replace('）','')||skin?.fxName].filter(Boolean).join('　·　');
      if(isFeiSkin(id))meta.textContent='绯月　·　'+forgeName43(currentForge43());
      caption.textContent=isFeiSkin(id)?'轻触绯月看挥斩　·　再次轻触看持刀礼':'轻触角色互动　·　左右滑动切换';caption.dataset.hint='';
      c.setAttribute('aria-label','和'+name.textContent+'互动');d.dataset.skin=id;last=0
    }
    function tap(){
      delete caption.dataset.hint;
      if(id==='diva')caption.textContent=Diva.react();
      else {const pool=linesById[id]||linesById.azure;caption.textContent=pool[count++%pool.length];c.tap40=true}
      SFX.uiClick();last=0
    }
    function frame(ms){
      if(!d.open)return;
      raf=requestAnimationFrame(frame);
      if(document.hidden||last&&ms-last<30)return;
      time+=last?Math.min(.08,(ms-last)/1000):.016;last=ms;
      const dp=Math.min(3,Math.max(1.75,devicePixelRatio)),w=Math.round(c.clientWidth*dp),h=Math.round(c.clientHeight*dp);
      if(!w||!h)return;
      if(c.width!==w||c.height!==h){c.width=w;c.height=h}
      if(isFeiSkin(id)){
        const label='绯月　·　'+forgeName43(currentForge43());
        if(meta.textContent!==label)meta.textContent=label
      }
      ctx.clearRect(0,0,w,h);
      // 左右翻页也使用歌姬原版模型，与专柜共用点击表情和时钟。
      if(id==='diva'){
        const scale=Math.min(w/400,h/400);
        ctx.save();ctx.translate(w/2,h/2-162*scale);ctx.scale(scale,scale);
        Diva.rig(ctx,ms/1000,-1,10,10);
        ctx.restore();return;
      }
      placed=TideActors.portrait41(ctx,id,time,w,h,true)
    }
    exit.onclick=()=>d.close();prev.onclick=()=>select(i-1);next.onclick=()=>select(i+1);
    d.onclose=()=>{if(!d.open){stop();window.WhaleLobbyMotion?.wake?.($('mascotStage'));}};
    d.onclick=e=>{if(e.target===d&&e.clientX!==0){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
    c.onpointerdown=e=>{if(e.isPrimary){down=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)}};
    c.onpointercancel=()=>down=null;
    c.onpointermove=e=>{
      if(id==='diva')return;
      const r=c.getBoundingClientRect();if(!r.width||!r.height)return;
      c.lookTX45=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2));
      c.lookTY45=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.5)*2));
    };
    c.onpointerleave=()=>{if(id==='diva')return;c.lookTX45=0;c.lookTY45=0};
    c.onpointerup=e=>{if(!down||!e.isPrimary)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy))select(i+(dx>0?-1:1));else if(Math.hypot(dx,dy)<26)tap()};
    c.onclick=e=>{if(e.detail===0)tap()};
    d.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(i+(e.key==='ArrowLeft'?-1:1))}else if(e.target===c&&['Enter',' '].includes(e.key)){e.preventDefault();tap()}};
    select(i);if(!d.open)d.showModal();raf=requestAnimationFrame(frame)
  }

  let wardrobePane='profile';
  function renderSkinsTab(panel) {
    const oldRoster=panel.querySelector('.wardrobe-roster');
    const prevScroll=oldRoster?.scrollLeft??0;
    const previousHero=oldRoster?.querySelector('[aria-pressed="true"]')?.dataset.heroNoel;
    if(feiVisible()&&feiWardrobe==='theme'){panel.innerHTML=feiThemeShop();return;}
    const viewHero = (skinViewHeroId!=='feiyue'||feiVisible())&&HERO_BY_ID[skinViewHeroId] || HEROES[0];
    const heroSkins = SKINS.filter(s => (s.heroId || 'whale') === viewHero.id).sort((a,b)=>Number(!!b.holiday)-Number(!!a.holiday));
    const heroPrice = viewHero.unlockPrice||HERO_UNLOCK_PRICE;
    const isHeroOwned = save.ownedHeroes.includes(viewHero.id);

    panel.innerHTML = `
      <div class="base-page-head"><div><small>特工档案</small><h2>换装</h2></div><button class="btn btn-sm" type="button" onclick="App.previewSkin()">高清立绘</button></div>${feiVisible()?feiWardrobeTabs():''}
      <div class="section-h"><span>🌟 选择特工</span><small class="wardrobe-scroll-hint">左右滑动查看</small></div>
      <div class="hero-mini-row wardrobe-roster" role="group" aria-label="选择查看的特工">
        ${HEROES.filter(h=>h.id!=='feiyue'||feiVisible()).map(h => {
          const owned = save.ownedHeroes.includes(h.id);
          const active = h.id === viewHero.id;
          const isCur = save.equipped.heroId === h.id;
          return `
            <button type="button" class="hero-pick-card ${active ? 'selected' : ''}" style="--hero-accent:${h.accent};padding:8px;" data-hero-noel="${h.id}" aria-pressed="${active}" aria-controls="wardrobeHeroProfile wardrobeLooksPane" onclick="App.focusHeroTab('${h.id}',event.detail===0)">
              <span class="hero-card-figure">${renderMotionCard(h.defaultSkin)}</span>
              <strong style="font-size:12.5px;">${h.badge} ${h.name}</strong>
              <span class="map-tag" style="background:${isCur ? '#10b981' : owned ? '#3b82f6' : '#64748b'};font-size:9.5px;padding:1.5px 6px;">
                ${isCur ? '出战中' : owned ? '已解锁' : formatMoney(h.unlockPrice||HERO_UNLOCK_PRICE)}
              </span>
            </button>
          `;
        }).join('')}
      </div>

      <nav class="wardrobe-panes" aria-label="特工详情">
        <button type="button" class="btn btn-sm" data-wardrobe-pane="profile" aria-controls="wardrobeProfileInfo" aria-pressed="${wardrobePane==='profile'}" onclick="App.setWardrobePane('profile')">档案</button>
        <button type="button" class="btn btn-sm" data-wardrobe-pane="looks" aria-controls="wardrobeLooksPane" aria-pressed="${wardrobePane==='looks'}" onclick="App.setWardrobePane('looks')">外观 <small>${heroSkins.length} 套</small></button>
      </nav>
      <section class="wardrobe-profile" id="wardrobeHeroProfile" aria-labelledby="wardrobeProfileName">
        <div class="wardrobe-profile-head">
          <div><h3 id="wardrobeProfileName">${viewHero.badge} ${viewHero.name}</h3><span class="wardrobe-profile-title">${viewHero.title}</span></div>
          ${!isHeroOwned
            ? `<button class="btn btn-sm btn-gold" ${save.money < heroPrice ? 'disabled' : ''} onclick="App.unlockHero('${viewHero.id}')">解锁 ${viewHero.name} · ${formatMoney(heroPrice)}</button>`
            : (save.equipped.heroId !== viewHero.id
                ? `<button class="btn btn-sm btn-green" onclick="App.switchHero('${viewHero.id}')">切换出战</button>`
                : `<span class="loot-badge" style="background:#087f62;">出战中</span>`)
          }
        </div>
        <div id="wardrobeProfileInfo" class="wardrobe-pane" ${wardrobePane!=='profile'?'hidden':''}>
        ${viewHero.bio ? `<p class="wardrobe-profile-bio">${viewHero.bio}</p>` : ''}
        ${viewHero.deploymentNote ? `<p class="wardrobe-profile-note"><strong>出战须知</strong> ${viewHero.deploymentNote}</p>` : ''}
        <div class="wardrobe-profile-skills">
          <div><strong>${viewHero.skillIcon} ${viewHero.skillName}</strong><small>主动 · 冷却 ${viewHero.skillCd} 秒</small><p>${viewHero.skillDesc}</p></div>
          ${viewHero.passiveDesc ? `<div><strong>${viewHero.passiveName}</strong><small>被动</small><p>${viewHero.passiveDesc}</p></div>` : ''}
        </div>
        </div>
      </section>
      <section id="wardrobeLooksPane" class="wardrobe-pane" aria-label="可用外观" ${wardrobePane!=='looks'?'hidden':''}>
      <div class="shop-grid">
        ${heroSkins.map(s => {
          const owned = save.ownedSkins.includes(s.id);
          const eq = save.equipped.skinId === s.id;
          const previewing = getDisplaySkinId() === s.id && lobbyPreviewSkinId === s.id;
          const [mainName, subRaw] = s.name.split('（');
          const subName = subRaw ? subRaw.replace(/）$/, '') : '';
          const tagHtml = s.id==='diva'
            ? '<span class="skin-badge diva">♪ 典藏限定</span>'
            : (s.holiday ? '<span class="noel-label">🎄 圣诞限定</span>' : '');
          return `
            <div class="shop-card skin-showcase-card ${eq ? 'equipped' : ''}${previewing ? ' previewing' : ''}${s.holiday?' festive-skin':''}${s.id==='diva'?' is-diva':''}" data-skin-card="${s.id}">
              <div class="skin-card-body">
                <button type="button" class="try-skin" onclick="App.previewSkin('${s.id}')" aria-label="预览${s.name}">
                  ${renderMotionCard(s.id)}
                  <b>${s.id==='diva'?'限定专柜':'高清立绘'}</b>
                </button>
                <div class="skin-card-info">
                  <div class="skin-card-tags">${tagHtml}${subName ? `<span class="skin-sub-tag">${subName}</span>` : ''}</div>
                  <strong class="skin-card-title">${mainName}</strong>
                  <div class="skin-card-desc">${s.desc}</div>
                  <div class="fx-label">✦ ${s.fxName}</div>
                </div>
              </div>
              <div class="skin-card-foot">
                <strong class="skin-card-price">${owned ? '已解锁' : formatMoney(s.price)}</strong>
                <div class="skin-card-btns">
                  ${!eq ? `<button type="button" class="btn btn-sm skin-try-btn ${previewing ? 'active' : ''}" onclick="App.trySkinOnStage('${s.id}')">${previewing ? '试穿中' : '试穿'}</button>` : ''}
                  ${s.id==='diva'?'<button type="button" class="btn btn-sm btn-primary" onclick="App.showDiva()">限定专柜</button>':!isHeroOwned
                    ? `<button type="button" class="btn btn-sm" disabled>先解锁特工</button>`
                    : owned
                      ? `<button type="button" class="btn btn-sm ${eq ? '' : 'btn-primary'}" ${eq ? 'disabled' : ''} onclick="App.equipItem('skin','${s.id}')">${eq ? '穿戴中' : '换上'}</button>`
                      : `<button type="button" class="btn btn-sm btn-gold" ${save.money < s.price ? 'disabled' : ''} onclick="App.buyItem('skin','${s.id}')">解锁</button>`
                  }
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      </section>
    `;
    const roster=panel.querySelector('.wardrobe-roster');
    if(roster){
      roster.scrollLeft=prevScroll;
      if(previousHero!==viewHero.id&&roster.scrollWidth>roster.clientWidth){
        const card=roster.querySelector('[aria-pressed="true"]');
        if(card){
          const bounds=roster.getBoundingClientRect(),box=card.getBoundingClientRect();
          if(box.left<bounds.left+4)roster.scrollLeft+=box.left-bounds.left-4;
          else if(box.right>bounds.right-4)roster.scrollLeft+=box.right-bounds.right+4;
        }
      }
    }
  }

  function setWardrobePane(pane) {
    if(pane!=='profile'&&pane!=='looks')return;
    const panel=$('tabPanel'),profile=panel.querySelector('#wardrobeProfileInfo'),looks=panel.querySelector('#wardrobeLooksPane');
    if(!profile||!looks)return;
    wardrobePane=pane;
    profile.hidden=pane!=='profile';
    looks.hidden=pane!=='looks';
    for(const button of panel.querySelectorAll('[data-wardrobe-pane]')){
      button.setAttribute('aria-pressed',String(button.dataset.wardrobePane===pane));
    }
    SFX.uiClick();
  }

  function renderHallListInnerHTML(rooms, st) {

    const allRooms = Array.isArray(rooms) ? rooms : [];
    const openCount = allRooms.filter(r => !r.hasPassword).length;
    const waitCount = allRooms.filter(r => !r.inRaid && r.memberCount < r.maxMembers).length;
    const filtered = allRooms.filter(r => {
      if (hallFilter === 'open') return !r.hasPassword;
      if (hallFilter === 'waiting') return !r.inRaid && r.memberCount < r.maxMembers;
      return true;
    });

    const filterHtml = `
      <div class="hall-toolbar">
        <div class="hall-filters">
          <button type="button" class="hall-chip ${hallFilter === 'all' ? 'active' : ''}" onclick="App.setHallFilter('all')">全部 (${allRooms.length})</button>
          <button type="button" class="hall-chip ${hallFilter === 'open' ? 'active' : ''}" onclick="App.setHallFilter('open')">🔓 公开 (${openCount})</button>
          <button type="button" class="hall-chip ${hallFilter === 'waiting' ? 'active' : ''}" onclick="App.setHallFilter('waiting')">⏳ 可加入 (${waitCount})</button>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="pill" style="background:#ffffff;font-size:11px;">${st.connected ? '已连接' : st.reconnecting ? '重新连接中' : '连接中…'}</span>
          <button type="button" class="btn btn-sm" onclick="App.refreshHallRooms()">🔄 刷新</button>
        </div>
      </div>
    `;

    if (!filtered.length) {
      const emptyTip = allRooms.length
        ? '暂无匹配的房间，试试「全部」。'
        : (st.connected ? '还没有房间，创建一个约好友。' : '尚未连上联机服务。');
      return `
        ${filterHtml}
        <div class="hall-empty"><span class="fei-normal-mascot">${tideEmpty(emptyTip, 'happy')}</span><span class="fei-reception"><span class="fei-hall-stage" aria-hidden="true"><i></i></span><strong>绯月 · 宫门接待</strong><small>${emptyTip}</small></span></div>
      `;
    }

    const cardsHtml = filtered.map(r => {
      const m = MAPS.find(x => x.id === r.mapId) || MAPS[0];
      const d = DIFFICULTIES.find(x => x.id === r.difficultyId) || DIFFICULTIES[1];
      const s = SKINS.find(x => x.id === r.hostSkinId) || SKINS[0];
      const full = r.memberCount >= r.maxMembers;
      const btnText = full
        ? '已满员'
        : r.hasPassword
          ? (r.inRaid ? '🔒 输密候场' : '🔒 输密加入')
          : (r.inRaid ? '🚀 加入候场' : '🚀 直接加入');
      const btnCls = full ? 'btn btn-sm' : (r.hasPassword ? 'btn btn-sm btn-gold' : 'btn btn-sm btn-primary');
      return `
        <div class="hall-room-card ${r.hasPassword ? 'is-locked' : ''} ${r.inRaid ? 'is-raid' : ''}">
          <div class="hall-room-avatar">${Art.renderWhalePortraitSVG(s.id, 'happy')}</div>
          <div class="hall-room-body">
            <div class="hall-room-top">
              <span class="hall-badge ${r.hasPassword ? 'locked' : 'open'}">${r.hasPassword ? '🔒 加密' : '🔓 公开'}</span>
              <span class="hall-badge ${r.inRaid ? 'raid' : 'wait'}">${r.inRaid ? '⚔️ 战斗中' : '⏳ 等待中'}</span>
              <strong class="hall-room-name" title="${nameText(r.name)}">${nameText(r.name)}</strong>
            </div>
            <div class="hall-room-meta">
              <span>👑 ${nameText(r.hostName)}</span>
              <span>🗺️ ${m.name}</span>
              <span>${d.icon}${d.name}</span>
            </div>
            <div class="hall-room-foot">
              <span class="hall-slots ${full ? 'full' : ''}">👥 ${r.memberCount} / ${r.maxMembers} 人</span>
              <button type="button" class="${btnCls}" ${full ? 'disabled' : ''} onclick="App.tryJoinHallRoom('${r.roomId}')">${btnText}</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `${filterHtml}<div class="hall-room-grid">${cardsHtml}</div>`;
  }

  function refreshHallListDOM(rooms) {
    if (typeof Net === 'undefined') return;
    const st = Net.getStatus();
    const list = Array.isArray(rooms) ? rooms : (Net.getHallRooms ? Net.getHallRooms() : []);
    const coopBtn = $('coopTabBtn');
    if (coopBtn) {
      coopBtn.textContent = st.inRoom
        ? `🏛️ 联机(${st.peers.length + 1}人)`
        : (list.length > 0 ? `🏛️ 联机厅(${list.length})` : '🏛️ 联机厅');
    }
    const box = $('hallListContainer');
    if (box && !st.inRoom && activeTab === 'coop') {
      box.innerHTML = renderHallListInnerHTML(list, st);
    }
    if (pendingUrlJoinRoom && !st.inRoom) {
      const target = list.find(r => r.roomId === pendingUrlJoinRoom);
      if (target) {
        const rid = pendingUrlJoinRoom;
        pendingUrlJoinRoom = '';
        tryJoinHallRoom(rid);
      }
    }
  }

  let chatRoom='', chatDraft='';
  const roomChat=[];
  function syncRoomChat(code){
    if(chatRoom!==code){chatRoom=code;chatDraft='';roomChat.length=0;}
  }
  function paintRoomChat(scroll=false){
    const log=$('roomChatLog');if(!log)return;
    const near=scroll||log.scrollHeight-log.scrollTop-log.clientHeight<28;
    const frag=document.createDocumentFragment();
    if(!roomChat.length){const empty=document.createElement('div');empty.className='room-chat-empty';empty.textContent='还没有消息';frag.append(empty);}
    for(const m of roomChat){
      const row=document.createElement('div'),name=document.createElement('strong'),text=document.createElement('span');
      name.textContent=m.sname+'：';text.textContent=m.text;row.append(name,text);frag.append(row);
    }
    log.replaceChildren(frag);
    if(near)log.scrollTop=log.scrollHeight;
  }
  function appendWorldChat(m){
    const log=$('worldChatLog'),preview=$('worldChatPreview');
    if(!log||!preview)return;
    const panel=$('worldChatBar'),near=!panel.open||log.scrollHeight-log.scrollTop-log.clientHeight<30;
    $('worldChatEmpty')?.remove();
    const row=document.createElement('div'),name=document.createElement('strong'),text=document.createElement('span');
    name.textContent=m.sname+'：';text.textContent=m.text;
    row.append(name,text);log.append(row);
    while(log.children.length>40)log.firstElementChild.remove();
    preview.textContent='有新消息 · 点开查看';
    if(near)log.scrollTop=log.scrollHeight;
  }
  function submitWorldChat(event){
    event.preventDefault();
    const input=$('worldChatInput');if(!input?.value.trim())return;
    if(!Net.sendWorldChat(input.value)){showToast('发送太快或尚未连上公屏','warn',1600);return;}
    input.value='';
  }
  function submitRoomChat(event){
    event.preventDefault();
    const input=$('roomChatInput');if(!input?.value.trim())return;
    if(!Net.sendChat(input.value)){showToast('发送太快或房间正在同步','warn',1300);return;}
    input.value='';chatDraft='';
  }
  function toggleRoomReady(){
    const st=Net.getStatus();
    if(!st.selfReady&&(!allowGuestEntry()||!checkEntry(save.selectedDifficultyId,false)))return;
    if(!Net.setReady(!st.selfReady))showToast('房间正在同步，请稍候','warn',1500);
  }
  function renderCoopTab(panel) {
    const st = typeof Net !== 'undefined' ? Net.getStatus() : { inRoom: false, peers: [], myName: '汐鲸特工', maxMembers: 4 };
    const mapObj = normalMap();
    const diffObj = DIFFICULTIES.find(d => d.id === save.selectedDifficultyId) || DIFFICULTIES[1];
    const myW = WEAPONS.find(w => w.id === save.equipped.weaponId) || WEAPONS[0];
    const myS = SKINS.find(s => s.id === save.equipped.skinId) || SKINS[0];
    const rooms = typeof Net !== 'undefined' && Net.getHallRooms ? Net.getHallRooms() : [];
    const regularMaps = MAPS.filter(m => !m.cornOnly);
    syncRoomChat(st.roomCode||'');
    const readyCount=Number(!!st.selfReady)+st.peers.filter(p=>p.roomReady).length;

    const allMembers = [
      { id: st.myId, name: st.myName + ' (我)', isSelf: true, reconnecting:st.reconnecting, roomReady:st.selfReady, readiness: currentReadiness(), gearTotal: gearTotal(), skinId: save.equipped.skinId, weaponId: save.equipped.weaponId, isHost: st.isHost, inRaid: RaidEngine.isRunning() },
      ...st.peers,
    ];

    panel.innerHTML = `
      <div class="section-h" style="flex-wrap:wrap;">
        <span>好友组队</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <span id="coopOnlineBadge" class="pill pill-online" role="button" tabindex="0" onclick="App.openOnlineModal()"><span class="online-dot"></span>全服在线 ${presenceSnap().onlineCount} 人</span>
          <button class="btn btn-sm" onclick="App.openRename()">改名 · ${formatMoney(RENAME_FEE)}</button>
        </div>
      </div>

      ${!st.inRoom ? `
        <section class="hall-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:15px;">房间列表</strong>
              <div class="hall-hint">公开房直接加入，密码房需输入密码。</div>
            </div>
            <button type="button" class="btn btn-green" onclick="App.openCreateRoomModal(false)">创建房间</button>
          </div>
          <div id="hallListContainer">${renderHallListInnerHTML(rooms, st)}</div>
        </section>
      ` : `
        <div style="padding:14px;border-radius:16px;border:2.5px solid #0284c7;background:linear-gradient(135deg,#e0f2fe,#ecfdf5);display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0;">
              ${st.connected ? '<span class="status-dot"></span>' : '<span class="status-dot wait"></span>'}
              <strong style="font-size:16.5px;color:#0369a1;">${nameText(st.roomName || (st.myName + '的小队'))}</strong>
              <span class="hall-badge ${st.hasPassword ? 'locked' : 'open'}">${st.hasPassword ? '🔒 密码房' : '🔓 公开房'}</span>
              <span class="pill" style="background:#ffffff;">${st.connected ? '已连接' : st.reconnecting ? '重新连接中' : '连接中…'}</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${st.isHost ? `<button type="button" class="btn btn-sm btn-primary" onclick="App.openCreateRoomModal(true)">⚙️ 房间设置</button>` : ''}
              <button type="button" class="btn btn-sm btn-gold" onclick="App.copyRoomInvite()">🔗 邀请好友</button>
              <button type="button" class="btn btn-sm btn-pink" onclick="App.leaveCoopRoom()">🚪 退出房间</button>
            </div>
          </div>

          <div class="room-quick-cfg">
            <div class="room-cfg-row">
              <span class="room-cfg-label">🗺️ 海域</span>
              ${regularMaps.map(m => `
                <button type="button" class="room-cfg-chip ${m.id === mapObj.id ? 'active' : ''}" ${!st.isHost ? 'disabled' : ''} onclick="App.selectMap('${m.id}')">${m.name}</button>
              `).join('')}
            </div>
            <div class="room-cfg-row">
              <span class="room-cfg-label">⚔️ 难度</span>
              ${DIFFICULTIES.map(d => `
                <button type="button" class="room-cfg-chip ${d.id === diffObj.id ? 'active' : ''}" ${!st.isHost ? 'disabled' : ''} onclick="App.selectDifficulty('${d.id}')">${d.icon}${d.name}</button>
              `).join('')}
            </div>
          </div>

          <div class="section-h" style="margin-top:2px;">
            <span>👥 队员（${allMembers.length} / ${st.maxMembers} 人）</span>
          </div>
          <div class="peer-grid">
            ${allMembers.map(m => {
              const w = WEAPONS.find(x => x.id === m.weaponId) || myW;
              const s = SKINS.find(x => x.id === m.skinId) || myS;
              return `
                <div class="peer-card">
                  <div style="width:62px;height:64px;flex-shrink:0;">
                    ${Art.renderWhalePortraitSVG(s.id, 'happy')}
                  </div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:13.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${m.isHost ? '👑 ' : '🐳 '}${nameText(m.name)}
                    </div>
                    <div style="font-size:11.5px;color:#475569;margin-top:2px;">战备 ${m.readiness ?? '待同步'}${m.gearTotal!=null && m.gearTotal!==m.readiness?'（原阶 '+m.gearTotal+'）':''} · ${m.reconnecting ? '<span class="peer-reconnecting">重连中</span>' : m.inRaid ? '战斗中' : m.roomReady ? '<span class="peer-ready">已准备</span>' : '未准备'}</div>
                    <div style="font-size:11.5px;color:#0369a1;font-weight:800;margin-top:2px;">${w.icon} ${w.name} · 🎀 ${s.name.split('（')[0]}</div>
                    ${st.isHost && !m.isSelf ? `<div style="margin-top:5px;"><button type="button" class="btn btn-sm btn-pink" style="padding:2px 8px;font-size:11px;" onclick="App.kickCoopPeer('${m.id}')">请离</button></div>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="deploy-bar room-ready-bar">
            <div><strong id="roomReadyCount">${readyCount} / ${allMembers.length} 已准备</strong>
            <small>${st.canStart?'全员就绪':st.isHost?'全员准备后才能开始':'准备后等待房主开局'}</small></div>
            <div class="room-ready-actions">
              <button id="roomReadyBtn" type="button" class="btn ${st.selfReady?'':'btn-green'}" ${st.admitted&&!st.reconnecting?'':'disabled'} aria-pressed="${!!st.selfReady}" onclick="App.toggleRoomReady()">${st.selfReady?'取消准备':'准备就绪'}</button>
              ${st.isHost?`<button id="roomStartBtn" type="button" class="btn btn-primary" ${st.canStart?'':'disabled'} onclick="App.launchRaid()">开始游戏</button>`:''}
            </div>
          </div>
          <section class="room-chat" aria-label="房间公屏">
            <div class="room-chat-heading"><strong>房间公屏</strong><small>仅本房间 · 不保留历史</small></div>
            <div id="roomChatLog" role="log" aria-label="房间消息" aria-live="polite"></div>
            <form class="room-chat-form" onsubmit="App.submitRoomChat(event)">
              <input type="text" id="roomChatInput" maxlength="200" autocomplete="off" placeholder="发条消息给队友" aria-label="房间消息内容" ${st.admitted?'':'disabled'}>
              <button type="submit" class="btn btn-sm btn-primary" ${st.admitted?'':'disabled'}>发送</button>
            </form>
          </section>
        </div>
      `}

      <section class="duo-card">
        <div class="duo-title">八人双排 <small>4 队 × 2 人</small></div>
        <div>${mapObj.name} · ${diffObj.name} · ${mapObj.duration/60} 分 · 2 处撤离</div>
        <p>单人或双人匹配，15 秒后由人机补位。带回战利品仍需撤离。</p>
        <button class="btn btn-gold" onclick="App.matchDuo()" ${st.inRoom && (!st.canStart || st.peers.length > 1) ? 'disabled' : ''}>${st.peers.length > 1 ? '双排最多两人' : st.inRoom && !st.isHost ? '等待房主匹配' : st.peers.length ? '双人组队匹配' : '单人匹配队友'}</button>
      </section>
      ${warningDisclosure()}
      ${readinessPanel(diffObj)}
    `;
    const chat=$('roomChatInput');
    if(chat){
      chat.value=chatDraft;
      chat.addEventListener('input',()=>{chatDraft=chat.value;});
      chat.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement?.id!=='roomChatInput'&&activeTab==='coop'&&!RaidEngine.isRunning()&&!DuoQueue.busy()&&chatRoom!==Net.getStatus().roomCode)renderLobby();},0));
      paintRoomChat(true);
    }
  }

  function renderMyRankCard(cs) {
    const stashVal = (save.stash || []).reduce((sum, it) => sum + Math.max(0, Math.floor(Number(it?.value) || 0)), 0);
    const localTotalWealth = Math.max(0, Math.floor(Number(save.money) || 0)) + stashVal;
    const localBestRun = Math.max(0, Math.floor(Number(save.stats?.bestRun) || 0));
    const localExtracts = Math.max(0, Math.floor(Number(save.stats?.extracts) || 0));
    const localKills = Math.max(0, Math.floor(Number(save.stats?.kills) || 0));
    const localDiscovered = Array.isArray(save.discovered) ? save.discovered.length : 0;

    if (!cs.loggedIn) {
      const mainStat = lbSortBy === 'bestRun'
        ? `单局最高 ${formatMoney(localBestRun)}`
        : lbSortBy === 'discovered'
          ? `图鉴 ${localDiscovered} / ${LOOT_ITEMS.length}`
          : `总资产 ${formatMoney(localTotalWealth)}`;
      return `
        <div class="lb-my-card">
          <div class="lb-my-head">
            <span>我的排名</span>
            <span style="color:#64748b;">登录并同步后参与排名</span>
          </div>
          <div class="lb-row me">
            <div class="lb-rank" style="font-size:12px;color:#64748b;">未上榜</div>
            <div style="width:44px;height:46px;flex-shrink:0;">${Art.renderWhalePortraitSVG(save.equipped.skinId || 'azure', 'happy')}</div>
            <div style="flex:1;min-width:0;">
              <div class="lb-name">${nameText(Net.myName)} (我 · 本地)</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">撤离 ${localExtracts} 次 · 击杀 ${localKills}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:13.5px;font-weight:900;color:#b45309;">${mainStat}</div>
              <div style="font-size:11px;color:#64748b;">最高 ${formatMoney(localBestRun)}</div>
            </div>
          </div>
        </div>
      `;
    }

    const row = lbMe || (lbRows || []).find(r => r.username === cs.username) || {
      rank: null,
      username: cs.username,
      nickname: Net.myName,
      skinId: save.equipped.skinId || 'azure',
      totalWealth: localTotalWealth,
      bestRun: localBestRun,
      extracts: localExtracts,
      kills: localKills,
      discoveredCount: localDiscovered,
      lastSeenAt: Date.now(),
      online: true,
      status: 'lobby',
    };

    const hasExactRank = Number.isInteger(row.rank) && row.rank > 0;
    const rankBadge = row.unranked
      ? '未入榜'
      : hasExactRank
        ? (row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`)
        : `${LB_TOP_LIMIT}+`;
    const statusNote = row.unranked
      ? '当前账号不计入公开榜'
      : hasExactRank
        ? (row.rank <= LB_TOP_LIMIT
          ? `✨ 已上榜第 ${row.rank} 名${lbTotalCount ? ` / 共 ${lbTotalCount} 人` : ''}`
          : `🎯 全服第 ${row.rank} 名${lbTotalCount ? ` / 共 ${lbTotalCount} 人` : ''}（榜单仅展前 ${LB_TOP_LIMIT}）`)
        : `暂列前 ${LB_TOP_LIMIT} 名以外`;
    const mainStat = lbSortBy === 'bestRun'
      ? `单局最高 ${formatMoney(row.bestRun)}`
      : lbSortBy === 'discovered'
        ? `图鉴 ${row.discoveredCount} / ${LOOT_ITEMS.length}`
        : `总资产 ${formatMoney(row.totalWealth)}`;

    const myDc = currentDiscordProfile();
    const myDcUrl = safeDiscordAvatarUrl(row.discordAvatarUrl || myDc?.discordAvatarUrl || '');
    const myDisplay = (myDc && myDc.discordName) || Net.myName;
    return `
      <div class="lb-my-card">
        <div class="lb-my-head">
          <span>我的排名</span>
          <span>${statusNote}</span>
        </div>
        <div class="lb-row me">
          <div class="lb-rank">${rankBadge}</div>
          <div style="width:44px;height:46px;flex-shrink:0;display:grid;place-items:center;">${renderAvatarHtml(myDcUrl, Art.renderWhalePortraitSVG(row.skinId || save.equipped.skinId || 'azure', 'happy'))}</div>
          <div style="flex:1;min-width:0;">
            <div class="lb-name">${nameText(myDisplay)} (我)</div>
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:2px 0;">
              ${renderPresenceBadge(cs.username, row.lastSeenAt || row.updatedAt || Date.now(), true, RaidEngine.isRunning() ? 'raid' : 'lobby')}
              <button class="visit-btn" onclick="App.setTab('museum')">我的展柜 ›</button>
            </div>
            <div style="font-size:11px;color:#64748b;">撤离 ${row.extracts} 次 · 击杀 ${row.kills}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:13.5px;font-weight:900;color:#b45309;">${mainStat}</div>
            <div style="font-size:11px;color:#64748b;">最高 ${formatMoney(row.bestRun)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCloudTab(panel) {
    const cs = typeof Cloud !== 'undefined' ? Cloud.getSession() : { apiUrl: '', loggedIn: false };
    const syncTimeText=syncLineText(),recovery=localBackups();
    const dc = cs.loggedIn ? currentDiscordProfile() : null;
    const dcUrl = safeDiscordAvatarUrl(dc?.discordAvatarUrl || '');
    const dcLabel = (dc && dc.discordName) || Net.myName;
    const dcSub = dc?.discordUsername ? `Discord: @${dc.discordUsername} · 档案 ${cs.username}` : `档案 ${cs.username}`;
    const retainedConnection = $('cloudOptions');
    panel.innerHTML = `
      <div class="cloud-box" data-intent="discord-only">
        <div class="tide-cloud-head"><strong>Discord 云端账号</strong>
          <button class="btn btn-sm" onclick="App.testCloudApi()">检查连接</button>
        </div>
        ${!cs.loggedIn ? `
          <div class="dc-login-only">
            <div style="font-size:13px;font-weight:900;">鲸渊现已统一仅支持 Discord 登录</div>
            <div style="font-size:12px;line-height:1.55;">首次登录自动创建云端档案（¥15,000 起步），强制同步你的 Discord 头像与名称，全平台游戏共用。</div>
            <div>
              <button id="discordOnlyGoBtn" type="button" class="btn btn-sm dc-login-cta" onclick="App.openAccount('login')">前往鲸渊大厅 · 用 Discord 登录</button>
            </div>
          </div>
        ` : `
          <div class="dc-cloud-card">
            <div class="dc-cloud-user">
              ${dcUrl
                ? `<img class="dc-cloud-avatar" src="${dcUrl}" alt="" referrerpolicy="no-referrer" decoding="async" />`
                : `<span class="dc-cloud-avatar-fb" aria-hidden="true">${nameText(dcLabel.slice(0,2))}</span>`}
              <div style="min-width:0;">
                <div style="font-size:13px;font-weight:900;color:#065f46;">
                  ${nameText(dcLabel)} · <span id="cloudSyncLine" role="status">${syncTimeText}</span>
                </div>
                <div class="dc-name-sub">${nameText(dcSub)}（头像锁定使用 Discord）</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-sm btn-green" onclick="App.cloudPushNow()">☁️ 立即上传</button>
              <button class="btn btn-sm btn-primary" onclick="App.cloudPullNow()">⬇️ 拉取云档</button>
              <button class="btn btn-sm" onclick="App.cloudHistory()">🕘 历史版本</button>
              <button class="btn btn-sm btn-pink" onclick="App.cloudLogout()">退出</button>
            </div>
            <div id="cloudHistoryBox">${renderCloudHistoryMarkup(cloudHistoryRows)}</div>
          </div>
        `}

        <div class="tide-backup">
          <button class="btn btn-sm" onclick="App.restoreLocalBackup()">恢复注册前备份</button>
          ${recovery.length||localConflictCopy?`<details><summary>本机云档恢复备份</summary>
            <small>只下载用于核对，不会写入云端。</small>
            ${localConflictCopy?'<button class="btn btn-sm" onclick="App.saveRecoveryFile(-1)">保存此页未同步进度</button>':''}
            ${recovery.map((r,i)=>`<button class="btn btn-sm" onclick="App.saveRecoveryFile(${i})">备份 · ${new Date(r.at).toLocaleString('zh-CN',{hour12:false})}</button>`).join('')}</details>`:''}
        </div>
        <details id="cloudOptions" class="tide-connection">
          <summary>连接设置</summary>
          <div>
            <input id="cloudApiInput" class="cloud-input" aria-label="存档服务地址" autocomplete="off" value="${cs.apiUrl===Cloud.DEFAULT_API_URL?'':nameText(cs.apiUrl||'').replaceAll('"','&quot;')}" placeholder="留空使用默认服务器" />
            <button class="btn btn-sm" onclick="App.testCloudApi()">检查连接</button>
          </div>
        </details>
      </div>

      <div class="server-live-bar" style="margin-top:10px;">
        <span id="cloudOnlineBadge" style="display:inline-flex;align-items:center;gap:6px;">
          <span class="online-dot"></span>
          <span>在线 <strong>${presenceSnap().onlineCount}</strong> 人（大厅 ${presenceSnap().lobbyCount} · 战斗 ${presenceSnap().raidCount}）</span>
        </span>
        <button class="btn btn-sm btn-green" onclick="App.openOnlineModal()">👥 在线名单</button>
      </div>

      <div class="section-h tide-ranking">
        <span>全服排行 <small style="font-size:11.5px;font-weight:800;color:#64748b;">前 ${LB_TOP_LIMIT} 名${lbTotalCount ? ` · 共 ${lbTotalCount} 人` : ''}</small></span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm ${lbSortBy === 'wealth' ? 'btn-gold' : ''}" onclick="App.loadLeaderboard('wealth')">总资产</button>
          <button class="btn btn-sm ${lbSortBy === 'bestRun' ? 'btn-gold' : ''}" onclick="App.loadLeaderboard('bestRun')">最高撤离</button>
          <button class="btn btn-sm ${lbSortBy === 'discovered' ? 'btn-gold' : ''}" onclick="App.loadLeaderboard('discovered')">图鉴</button>
          <button class="btn btn-sm ${lbSortBy === 'active' ? 'btn-gold' : ''}" onclick="App.loadLeaderboard('active')">最近在线</button>
          <button class="btn btn-sm btn-primary" onclick="App.loadLeaderboard('${lbSortBy}')">刷新</button>
        </div>
      </div>

      ${lbLoading ? `<div style="text-align:center;padding:24px;color:#0284c7;font-weight:800;">🌐 榜单加载中…</div>`
        : lbError ? `<div style="padding:14px;border-radius:14px;background:#fff1f2;border:1.8px solid #fecdd3;color:#be123c;font-size:12.5px;font-weight:800;">⚠️ ${nameText(lbError)}</div>`
        : !lbRows ? `<div style="text-align:center;padding:20px;color:#64748b;font-size:12.5px;font-weight:800;">选择榜单或刷新查看排名</div>`
        : `${renderMyRankCard(cs)}
          ${lbRows.length === 0 ? `<div style="text-align:center;padding:20px;color:#64748b;font-weight:800;">暂无上榜玩家</div>`
          : `<div class="lb-list">
              ${lbRows.slice(0, LB_TOP_LIMIT).map((r,index) => {
                const rankNum = Number.isFinite(r.rank) ? r.rank : (index + 1);
                const medal = rankNum === 1 ? '🥇' : rankNum === 2 ? '🥈' : rankNum === 3 ? '🥉' : `#${rankNum}`;
                const isMe = cs.loggedIn && cs.username === r.username;
                const displayName = isMe ? myDiscordLabel() : (r.discordName || displayNickname(r.nickname,r.username));
                const rowAvatarUrl = safeDiscordAvatarUrl(r.discordAvatarUrl || (isMe ? dc?.discordAvatarUrl : ''));
                const mainStat = lbSortBy === 'bestRun'
                  ? `单局最高 ${formatMoney(r.bestRun)}`
                  : lbSortBy === 'discovered'
                    ? `图鉴 ${r.discoveredCount} / ${LOOT_ITEMS.length}`
                    : `总资产 ${formatMoney(r.totalWealth)}`;
                return `
                  <div class="lb-row ${isMe ? 'me' : ''}">
                    <div class="lb-rank">${medal}</div>
                    <div style="width:44px;height:46px;flex-shrink:0;display:grid;place-items:center;">
                      ${renderAvatarHtml(rowAvatarUrl, Art.renderWhalePortraitSVG(r.skinId || 'azure', 'happy'))}
                    </div>
                    <div style="flex:1;min-width:0;">
                      <div class="lb-name">${nameText(displayName)}${isMe ? ' (我)' : ''}</div>
                      <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:2px 0;">
                        ${renderPresenceBadge(r.username, r.lastSeenAt || r.updatedAt || 0, !!r.online, r.status)}
                        <button class="visit-btn" onclick="App.visitRank(${index})">看展柜 ›</button>
                      </div>
                      <div style="font-size:11px;color:#64748b;">撤离 ${r.extracts} 次 · 击杀 ${r.kills}</div>
                    </div>
                    <div style="text-align:right;">
                      <div style="font-size:13.5px;font-weight:900;color:#b45309;">${mainStat}</div>
                      <div style="font-size:11px;color:#64748b;">最高 ${formatMoney(r.bestRun)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`}`
      }
    `;
    if (retainedConnection) {
      $('cloudOptions').replaceWith(retainedConnection);
    }
  }

  function renderHonors(panel) {
    const unlocked=Honors.earned(save);
    panel.innerHTML=`<section class="ocean-panel"><small>航海勋章</small><h2>成就 · ${unlocked.length} / ${Honors.goals.length}</h2>
      顶级称号进入游戏或出击时会向全服在线玩家公告。需登录云档，同账号每两分钟最多一次。</section>
      <div class="honor-grid">${[...Honors.goals].reverse().map(g=>{
        const n=Honors.progress(save,g), done=n>=g.need;
        return `<div class="medal-card ${g.top?'supreme':''}">
          <div><b>${g.top?'👑':'🏅'} ${g.name}</b><small>${done?'已达成':g.top?'顶级':'挑战'}</small></div>
          <p>${g.text}</p><progress max="${g.need}" value="${Math.min(n,g.need)}"></progress>
          <small>${n.toLocaleString()} / ${g.need.toLocaleString()}</small></div>`;
      }).join('')}</div>`;
  }

  function publicMemorial(edition) {
    const item=QueenEdition.forDisplay(edition);
    if(!item)return '';
    const serial=QueenEdition.serialFor(item);
    return `<button type="button" class="gallery-crown" aria-label="放大查看${QueenEdition.numberName(item)}"
        onclick="App.inspectArt('${item.id}',${item.value},${item.edition})">
      ${lootPicture(item,'museum')}
      <span class="crown-copy"><small>珊瑚王廷</small><b>${item.name}</b><span>全服限量 ${QueenEdition.limit} 件</span></span>
      <span class="crown-serial">编号 <b>${serial}</b></span>
    </button>`;
  }
  function displaySlots(items,mine) {
    return `<div class="display-grid">${Array.from({length:Math.min(16,Math.max(6,items?.length||0))},(_,i)=>{
      const it=items[i],def=it && LOOT_BY_ID[it.id];
      if(!def||QueenEdition.is(it)) return '<div class="display-case empty">◇<small>空展位</small></div>';
      const rar=itemRarity(def), r=lootStyle(def);
      return `<div class="display-case ${rar}${def.relic?' relic':''}">
        <span class="loot-badge ${rar}" style="background:${r.color};font-size:9.5px;padding:1.5px 6px;">${r.name}</span>
        ${lootPicture(it,'showcase')}<b>${def.name}</b><small class="loot-val">${formatMoney(it.value)}</small>
        ${mine?`<button class="btn btn-sm" onclick="App.exhibit('${it.uid}',false)">取回仓库</button>`:''}</div>`;
    }).join('')}</div>`;
  }

  function exhibit(uid,on) {
    const slots=RoomSlots.resolve(save),item=RoomSlots.known(save).find(it=>it.uid===uid);
    if(!item||!!item.exhibited===on)return false;
    const n=on?slots.findIndex((x,i)=>!x&&RoomSlots.fits(item,i,save)):slots.indexOf(item);
    if(n<0){showToast('对应展区没有空位，请进收藏室选择展位。','warn');return false;}
    const issue=editMuseumSlot(n,on?uid:null);
    if(issue){showToast(issue,'warn');return false;}
    return true;
  }
  async function shareCabinet() {
    const cs=Cloud.getSession();
    if(!cs.loggedIn) return showToast('请先登录云档','warn');
    const url='https://xiaomo72.cc.cd/#gallery='+encodeURIComponent(cs.username);
    try {
      await uploadLocalSave();
    } catch { return showToast('云档同步失败，请稍后重试','warn'); }
    try {
      await navigator.clipboard.writeText(url);
      showToast('展柜链接已复制，可发给好友','good');
    } catch { window.prompt('复制展柜链接',url); }
  }
  let galleryRequest=0;
  async function viewCabinet(user) {
    if (!user || RaidEngine.isRunning()) return;
    const seq=++galleryRequest,dialog=$('galleryDialog');
    $('galleryOwner').textContent='公开收藏柜';
    $('galleryBody').textContent='正在参观…';
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    try {
      const profile=await Cloud.gallery(user);
      if(seq!==galleryRequest) return;
      $('galleryOwner').textContent=profile.nickname+' 的展柜';
      $('galleryBody').innerHTML=publicMemorial(profile.queenEdition)+displaySlots(profile.slots||profile.items,false);
    } catch {
      if(seq===galleryRequest) $('galleryBody').textContent='暂时无法打开这个展柜，请稍后重试。';
    }
  }
  function visitLink() {
    if(!location.hash.startsWith('#gallery=')) return;
    try { viewCabinet(decodeURIComponent(location.hash.slice(9))); } catch {}
  }

  let readingNews=false;
  const notices=new Map();
  async function readNews() {
    if(bridgeOnly || document.hidden || readingNews) return;
    readingNews=true;
    try {
      const {list}=await Cloud.arrivals();
      const live=new Set();
      const incoming=[];
      for (const e of list) {
        const g=Honors.goals.find(g=>g.top && g.id===e.title);
        if(!g) continue;
        const id=JSON.stringify([e.at,e.nickname,g.id]);
        live.add(id);
        if(!notices.has(id)) incoming.push('👑 【'+g.name+'】'+e.nickname+' 进入鲸渊');
        notices.set(id,true);
      }
      for(const id of notices.keys()) if(!live.has(id)) notices.delete(id);
      if(incoming.length) showToast(incoming.join(' · '),'mythic',4800);
    } catch {} finally { readingNews=false; }
  }
  function announceEntry() {
    if(Cloud.getSession().loggedIn && Honors.earned(save).some(g=>g.top))
      Cloud.announce().then(readNews).catch(()=>{});
  }

  function editMuseumSlot(slot,uid){
    const plan=RoomSlots.move(save,slot,uid);
    if(plan.issue)return plan.issue;
    const previous=save.roomLayout,before=save.stash.map(it=>it.exhibited);
    const ids=new Set(plan.slots.filter(Boolean).map(it=>it.uid));
    save.roomLayout=plan.slots.map(x=>x?.uid??null);
    for(const it of save.stash){if(ids.has(it.uid))it.exhibited=true;else delete it.exhibited;}
    if(!persist(true)){
      save.roomLayout=previous;
      save.stash.forEach((it,i)=>{if(before[i]===undefined)delete it.exhibited;else it.exhibited=before[i];});
      return '本地保存失败，展位未更改。';
    }
    renderLobby();
    if(Cloud.getSession().loggedIn){
      clearTimeout(cloudSyncTimer);
      uploadLocalSave(true).catch(()=>showToast('陈列已在本机修改，云档未同步。','warn'));
    }
    showToast(uid?'已摆进展厅':'已取回仓库','good',1200);
    return '';
  }
  const roomPending=new Map();
  const roomKey=user=>'whale.collection.pending.v1.'+encodeURIComponent(user);
  function pendingRoomExpansion(user){
    if(!user)return null;
    if(roomPending.has(user))return roomPending.get(user);
    try{
      const s=JSON.parse(sessionStorage.getItem(roomKey(user))||'null');
      if(s)roomPending.set(user,s);
      return s;
    }catch{return null;}
  }
  function rememberRoomExpansion(user,pending){
    if(pending)roomPending.set(user,pending);else roomPending.delete(user);
    try{if(pending)sessionStorage.setItem(roomKey(user),JSON.stringify(pending));else sessionStorage.removeItem(roomKey(user));}catch{}
  }
  async function expandMuseumSlot(wing){
    const session=Cloud.getSession();
    if(!session.loggedIn||RaidEngine.isRunning())return {issue:'请在大厅登录后扩建。'};
    const user=session.username;
    let pending=pendingRoomExpansion(user);
    const pendingRecovery=!!pending;
    if(pending&&wing!==pending.wing)return {issue:'上一笔扩建结果待确认，请再点一次原来的展区。'};
    try{
      if(!pending){
        const plan=RoomSlots.extension(save,wing);
        if(plan.issue)return plan;
        clearTimeout(cloudSyncTimer);
        const pushed=await uploadLocalSave(true);
        if(!pushed||Cloud.getSession().username!==user)return {issue:'登录状态已变化，没有扣费。'};
        pending={wing,requestId:crypto.randomUUID(),expectedUpdatedAt:pushed.updatedAt};
        rememberRoomExpansion(user,pending);
      }
      const receipt=await Cloud.expandCollection(pending,prepareCloudAdoption({backup:!!pendingRecovery}));
      if(!receipt?.saveData||!Number.isInteger(receipt.slot))throw Error('扩建结果待确认，请重试同一个展区。');
      rememberRoomExpansion(user,null);
      renderLobby();
      showToast(receipt.replayed?'已核对扩建，无重复扣费':'已开放 1 个新展位','good',1400);
      return {slot:receipt.slot};
    }catch(e){
      if([400,401,409,423].includes(e.status))rememberRoomExpansion(user,null);
      return {issue:e.message||'扩建结果待确认，请重试同一个展区。'};
    }
  }
  // The palace wardrobe/workshop can reuse the same cloud adoption path as paid expansions.
  // Keep one pending receipt per account across a refresh; never re-roll a timed-out request.
  const feiStorePending=new Map();
  const feiStoreKey=user=>'whale.feiyue.pending.v1.'+encodeURIComponent(user);
  function getFeiStorePending(user){
    if(feiStorePending.has(user))return feiStorePending.get(user);
    try{
      const value=JSON.parse(sessionStorage.getItem(feiStoreKey(user))||'null');
      if(value?.requestId&&Number.isSafeInteger(value.expectedUpdatedAt)){
        feiStorePending.set(user,value);return value;
      }
    }catch{}
    return null;
  }
  function keepFeiStorePending(user,body){
    if(body)feiStorePending.set(user,body);else feiStorePending.delete(user);
    try{
      if(body)sessionStorage.setItem(feiStoreKey(user),JSON.stringify(body));
      else sessionStorage.removeItem(feiStoreKey(user));
    }catch{}
  }
  let feiStoreBusy=false;
  async function submitFeiyueStore(kind,count=1){
    const session=Cloud.getSession(),user=session.username;
    if(!session.loggedIn||!user||RaidEngine.isRunning()||RaidEngine.isSettling())throw Error('请在大厅登录后操作。');
    if(feiStoreBusy)throw Error('上一笔操作还在确认。');
    let body=getFeiStorePending(user);
    const recovering=!!body;
    if(body&&(body.kind!==kind||body.count!==count))throw Error('上一笔结果待确认，请重试原来的操作。');
    feiStoreBusy=true;
    try{
      if(!body){
        clearTimeout(cloudSyncTimer);
        const pushed=await uploadLocalSave(true);
        if(!pushed||Cloud.getSession().username!==user)throw Error('账号已变化，没有发送操作。');
        body={kind,count,expectedUpdatedAt:pushed.updatedAt,requestId:crypto.randomUUID()};
        keepFeiStorePending(user,body);
      }
      const response=await Cloud.feiyueStore(body,prepareCloudAdoption({backup:recovering}));
      if(!response?.saveData||!Number.isSafeInteger(response.receipt?.paid))throw Error('结果待确认，请重试原来的操作。');
      keepFeiStorePending(user,null);
      return response;
    }catch(err){
      if([400,401,404,409,423].includes(err.status))keepFeiStorePending(user,null);
      throw err;
    }finally{feiStoreBusy=false;}
  }

  let feiProbed=false,feiAvailable=false,feiWardrobe='looks',feiLastForge=null;
  const feiVisible=()=>feiAvailable&&Cloud.getSession().loggedIn;
  async function refreshFeiAvailability(){
    feiProbed=true;
    try{feiAvailable=(await Cloud.feiyueAvailability()).available===true;}catch{feiAvailable=false;}
    if(feiVisible()&&!RaidEngine.isRunning()&&!RaidEngine.isSettling())renderLobby();
  }
  function feiWardrobeTabs(){
    return `<nav class="supply-nav" aria-label="换装分类"><button class="btn btn-sm" aria-pressed="${feiWardrobe==='looks'}" onclick="App.openFeiWardrobe('looks')">特工与外观</button><button class="btn btn-sm" aria-pressed="${feiWardrobe==='theme'}" onclick="App.openFeiWardrobe('theme')">主题</button></nav>`;
  }
  function openFeiWardrobe(pane){
    if(!feiVisible()||!['looks','theme'].includes(pane))return;
    feiWardrobe=pane;setTab('skins');
  }
  function openFeiForge(){if(!feiVisible()||save.feiStoreV1?.hero!==true)return;shopPage='weapon';setTab('shop');}
  function reflectFeiTheme(){
    const user=Cloud.getSession().username;
    let enabled=false;
    if(feiVisible()&&save.feiStoreV1?.theme===true){
      try{enabled=localStorage.getItem('whale.feiyue.theme.v1:'+user)==='1';}catch{}
    }
    document.documentElement.classList.toggle('fei-live',feiVisible());
    const notice=()=>{const d=$('feiBulletin');if(feiVisible()&&!d.open)d.showModal()};
    $('feiNews').onclick=notice;$('feiKeyArt').onclick=notice;
    const root=document.documentElement;
    const lane=$('seaFaunaLane'),wire=$('courtWire');
    if(lane&&wire){
      if(enabled&&lane.parentElement===wire)wire.after(lane);
      if(!enabled&&lane.parentElement!==wire)wire.prepend(lane);
    }
    const feature=$('feiKeyArt'),mascot=$('mascotStage')?.parentElement;
    if(enabled&&feature&&mascot&&feature.previousElementSibling!==mascot)mascot.after(feature);
    root.classList.toggle('fei-active',enabled);
    if(enabled){
      root.dataset.whaleTheme='feiyue';
      WinterWardrobe.setEnabled(false,false);
    }else if(root.dataset.whaleTheme==='feiyue'){
      delete root.dataset.whaleTheme;
      WinterWardrobe.init();
    }
  }
  function setFeiTheme(enabled){
    if(!feiVisible()||enabled&&save.feiStoreV1?.theme!==true)return;
    try{
      const user=Cloud.getSession().username;
      if(enabled)localStorage.setItem('whale.feiyue.theme.v1:'+user,'1');
      else localStorage.removeItem('whale.feiyue.theme.v1:'+user);
    }catch{}
    reflectFeiTheme();
    if(!$('lobbyView').classList.contains('hidden')&&!RaidEngine.isRunning()&&!RaidEngine.isSettling())renderLobby();
  }
  function toggleActionTheme(){
    if(document.documentElement.dataset.whaleTheme==='feiyue')setFeiTheme(false);
    else WinterWardrobe.toggle();
  }
  function feiThemeShop(){
    const owned=save.feiStoreV1?.theme===true;
    return feiWardrobeTabs()+`<section class="shop-card fei-workshop fei-theme-item">
      <span class="fei-theme-picker-pose" aria-hidden="true"></span><h2>绯月 · 红月归宫</h2><p>更换基地、联机厅与行动界面的主题外观。不改变战斗属性。</p>
      ${owned?`<button class="btn btn-sm" onclick="App.setFeiTheme(true)">启用</button> <button class="btn btn-sm" onclick="App.setFeiTheme(false)">恢复原设定</button>`:`<button class="btn btn-gold" ${save.money<31660000?'disabled':''} onclick="App.operateFei('theme')">购买主题 · ${formatMoney(31660000)}</button>`}</section>`;
  }
  function feiForgeCard(){
    const rank=currentForge43(),isMax=rank===7;
    const r=feiLastForge?.user===Cloud.getSession().username?feiLastForge?.receipt:null;
    return `<section class="shop-card fei-workshop"><h3>绯樱 · 锻刀工坊</h3><img loading="lazy" decoding="async" width="720" height="480" style="display:block;width:100%;max-height:26rem;height:auto;object-fit:contain;border-radius:1rem" src="/feiyue/media/smith-art-${rank}.webp" alt="绯月在工坊鉴看${rank}阶绯樱" onerror="this.hidden=true"><feiyue-steel></feiyue-steel><p>当前 ${rank} 阶 · ${isMax?'已达最高阶':'本阶成功率 '+10/2**rank+'%'} · 三阶解锁刀铠。</p>
      <p>每次 100,000 游戏币。满阶或余额不足时自动停止，只按实际次数扣费。</p>
      <div class="supply-nav">${[1,10,100].map(n=>`<button class="btn btn-sm btn-gold" onclick="App.operateFei('forge',${n})" ${isMax||save.money<100000?'disabled':''}>${n===1?'锻刀':n===10?'十连锻':'百连锻'}</button>`).join('')}</div>
      ${r?`<div role="status">实锻 ${r.attempted} 次 · 扣除 ${formatMoney(r.paid)} · 成功 ${r.entries.filter(x=>x.ok).length} 次</div><details><summary>查看每次结果</summary><ol>${r.entries.map(x=>`<li>${x.ok?'锻成':'未成'} · ${x.rank} 阶</li>`).join('')}</ol></details>`:''}</section>`;
  }
  function feiUnlockFilm(kind){
    const d=document.createElement('dialog');d.className='fei-unlock-film';
    const h=document.createElement('h2');h.textContent=kind==='hero'?'已解锁绯月':'已解锁绯蝶逐浪';
    const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.src='/feiyue/media/unlock-'+kind+'.mp4';
    const b=document.createElement('button');b.type='button';b.className='btn btn-sm';b.textContent='关闭';
    b.onclick=()=>d.close();d.onclose=()=>{v.pause();d.remove();};
    d.append(h,v,b);document.body.append(d);d.showModal();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){v.muted=true;void v.play().catch(()=>{});}
    b.focus();
  }
  async function operateFei(kind,count=1){
    if(!feiVisible()||!['hero','skin','theme','forge'].includes(kind))return;
    const user=Cloud.getSession().username;
    try{
      const response=await submitFeiyueStore(kind,count);
      if(user!==Cloud.getSession().username)return;
      if(kind==='forge')feiLastForge={user,receipt:response.receipt};
      if(kind==='hero'||kind==='skin')skinViewHeroId='feiyue';
      renderLobby();
      if(kind==='hero'||kind==='skin')feiUnlockFilm(kind);
      else showToast(kind==='forge'?'锻刀结果已入档。':'绯月主题已解锁。','good');
    }catch(err){showToast(err.message||'操作未确认。','warn');}
  }

  let feiFrame=null;
  function palaceLoadout(){
    const e=save.equipped,w=getItemDurability('weapon',e.weaponId),a=getItemDurability('armor',e.armorId);
    const b=BACKPACKS.find(x=>x.id===e.backpackId),z=SAFEBOXES.find(x=>x.id===e.safeboxId);
    const equippedAccessory=wornAdornment(),medicines=Object.fromEntries(MEDICINES.map(m=>[m.id,Math.min(2,save.medicines?.[m.id]||0)]));
    return {valid:!!(WEAPONS.some(x=>x.id===e.weaponId)&&ARMORS.some(x=>x.id===e.armorId)&&b&&z&&
      save.ownedWeapons.includes(e.weaponId)&&save.ownedArmors.includes(e.armorId)&&w.cur>0&&a.cur>0),
      skinId:e.skinId,weaponId:e.weaponId,armorId:e.armorId,backpackId:e.backpackId,safeboxId:e.safeboxId,
      weaponName:w.def?.name,armorName:a.def?.name,backpackName:b?.name,safeboxName:z?.name,
      weaponDurability:w.cur,weaponMax:w.max,armorDurability:a.cur,armorMax:a.max,
      accessoryId:equippedAccessory,accessoryName:adornmentName(equippedAccessory),
      medicines,medLabel:MEDICINES.filter(m=>medicines[m.id]>0).map(m=>m.label+' ×'+medicines[m.id]).join('、')||'未携带'};
  }
  async function enterFeiPalace(){
    if(!feiVisible()||feiFrame||RaidEngine.isRunning()||RaidEngine.isSettling())return;
    if(Net.getStatus().inRoom)return showToast('朱汐宫只支持单人挑战。','warn');
    const session=Cloud.getSession();
    const sameAccount=()=>Cloud.getSession().loggedIn&&Cloud.getSession().username===session.username&&Cloud.getSession().apiUrl===session.apiUrl&&!Cloud.sessionChanged();
    const adopt=()=>prepareCloudAdoption();
    try{
      if(Cloud.palacePending()){
        await Cloud.palaceFinish(null,adopt());
        renderLobby();showToast('上一局奖励已核对。','good');
      }
    }catch(e){
      if(e.code!=='PALACE_RUN_CLOSED'||!sameAccount()||Cloud.palacePending())return showToast(e.message||'上一局尚待结算。','warn');
      showToast('上一局已退出或过期，未发放奖励。','warn');
    }
    if(!sameAccount()||feiFrame)return;
    const isFei=save.equipped.heroId==='feiyue';
    if(isFei&&save.feiStoreV1?.hero!==true)return showToast('请先解锁绯月。','warn');
    const gear=isFei?null:palaceLoadout();
    if(gear&&!gear.valid)return showToast('请在补给检查武器与护甲，再出击。','warn');
    if(gear)window.WhaleBattleMotion?.prepare(gear.skinId);
    const record=save.feiStoreV1||{}, profile={hero:record.hero===true,skin:record.skin===true,
      activeHero:save.equipped.heroId,activeName:getCurrentHero().name,gear,activeWeapon:save.equipped.weaponId,
      selected:save.equipped.skinId==='feiyue_summer'?'summer':'court',rank:Math.trunc(record.rank||0),gold:save.money};
    const dlg=document.createElement('dialog');dlg.className='fei-palace-shell';
    const frame=document.createElement('iframe');frame.title='沉都朱汐宫';frame.src='/feiyue/palace.html?v=shared-raid-actor-1';
    const close=document.createElement('button');close.type='button';close.className='btn btn-sm';close.textContent='返回整备';
    const controls=document.createElement('div');controls.className='fei-palace-controls';
    const recover=document.createElement('button');recover.type='button';recover.className='btn btn-sm btn-danger';
    recover.textContent='放弃上局（无奖励）';recover.title='其他设备正在玩的上一局也会结束';recover.hidden=true;
    controls.append(close,recover);
    let beginId=null,active=null,blockedRun=null,busy=false,openWarningsOnReturn=false;const accountValid=()=>dlg.open&&sameAccount();
    let raidMedicine=Object.create(null);
    recover.onclick=async()=>{
      if(!accountValid()||busy||active||!blockedRun)return;
      if(Cloud.palacePending())return showToast('上一局有待结算的奖励，请返回后重新核对。','warn');
      busy=true;recover.disabled=true;close.disabled=true;
      try{
        await Cloud.palaceFinish({run:blockedRun,success:false});
        blockedRun=null;beginId=null;recover.hidden=true;
        showToast('已放弃上一局，没有发放奖励。可重新出击。','info');
      }catch(e){
        if(e.status===404){
          blockedRun=null;beginId=null;recover.hidden=true;
          showToast('上一局已经结束，可重新出击。','info');
        }else showToast(e.message||'未能结束上一局，请重试。','warn');
      }finally{busy=false;recover.disabled=false;close.disabled=false;}
    };
    const quit=async()=>{
      if(busy)return;
      if(active&&!Cloud.palacePending()){
        if(!window.confirm('放弃这次朱汐宫行动并返回整备？本次不会获得通关奖励。'))return;
        busy=true;close.disabled=true;
        try{await Cloud.palaceFinish({run:active,success:false});}
        catch(e){showToast(e.message||'上局尚未退出，请重试。','warn');return;}
        finally{busy=false;close.disabled=false;}
      }
      dlg.close();
    };
    dlg.addEventListener('cancel',event=>{event.preventDefault();void quit();});
    dlg.addEventListener('close',()=>{if(feiFrame!==dlg)return;delete window.PalaceNativeHost;feiFrame=null;dlg.remove();
      if(!openWarningsOnReturn){renderLobby();return;}
      setTab('deploy');const details=$('lobbyWarningDetails');
      if(details){details.open=true;details.querySelector('summary')?.focus();details.scrollIntoView({block:'center'});}
    });
    close.onclick=()=>void quit();
    window.PalaceNativeHost=Object.freeze({
      palaceProfile:()=>accountValid()?structuredClone(profile):null,
      displayQuality:()=>RaidEngine.getPerfMode(),
      paintRaidActor,
      noteBattleShot:(...args)=>window.WhaleBattleMotion?.noteShot?.(...args),
      warmBattleActor:(id)=>window.WhaleBattleMotion?.warmActor?.(id),
      goWarnings:()=>{
        if(!accountValid()||active||busy)return;
        openWarningsOnReturn=true;dlg.close();
      },
      warningsOn:()=>accountValid()&&warningsOn(),
      media:id=>{
        if(!accountValid()||typeof id!=='string')return null;
        if(/^(?:cg|movie)-(?:landfall|winch|tea|dock|ledger|entry|gate|boss|after)$/.test(id))return '/feiyue/media/'+id+(id.startsWith('movie-')?'.mp4':'.webp');
        return id==='palace-floor'?'/feiyue/media/palace-floor.webp':null;
      },
      collectibles:()=>accountValid()?{...(save.feiPalaceV1?.catalogue||{})}:{},
      consumeMedicine:(run,id)=>{if(!accountValid()||active!==run||!['gel','foam','rush'].includes(id)||!(raidMedicine[id]>0))return false;raidMedicine[id]--;return true;},
      beginRaid:async()=>{
        if(!accountValid()||busy||active)return {ok:false};
        busy=true;
        try{
          if(!beginId){if(localSyncDirty){clearTimeout(cloudSyncTimer);await uploadLocalSave(true);}beginId=crypto.randomUUID();}
          if(!accountValid())return {ok:false};
          const t=await Cloud.palaceBegin(beginId,warningsOn());
          blockedRun=null;recover.hidden=true;
          active=t.run;raidMedicine={...(t.config?.medicines||profile.gear?.medicines||{})};return t;
        }catch(e){
          if(e.code==='PALACE_ACTIVE_RUN'&&accountValid()){
            blockedRun=e.activeRun;recover.hidden=false;
          }
          throw e;
        }finally{busy=false;}
      },
      abandonRaid:async(run)=>{
        if(!accountValid()||busy||run!==active)return {ok:false};
        busy=true;
        try{const receipt=await Cloud.palaceFinish({run,success:false});active=null;beginId=null;return receipt;}
        finally{busy=false;}
      },
      finishRaid:async(result)=>{
        if(!accountValid()||busy||result?.run!==active)return {ok:false};
        busy=true;
        try{
          const receipt=await Cloud.palaceFinish({run:active,success:result.success===true,evidence:result.evidence},adopt());
          active=null;beginId=null;return receipt;
        }finally{busy=false;}
      }
    });
    feiFrame=dlg;dlg.append(controls,frame);document.body.append(dlg);dlg.showModal();
    $('lobbyView').classList.add('hidden');
  }

  function renderMuseumTab() {
    Museum.show(save,{art:lootPicture,place:editMuseumSlot,expand:expandMuseumSlot,
      isLoggedIn:()=>Cloud.getSession().loggedIn,hasPending:()=>!!pendingRoomExpansion(Cloud.getSession().username),
      share:shareCabinet,back:()=>setTab('deploy'),toStash:()=>setTab('stash')});
  }

  // ==================== 大厅交互方法 ====================
  function toggleMoreNav(force){
    const menu=$('moreNav');
    menu.hidden=typeof force==='boolean'?!force:!menu.hidden;
    $('moreNavBtn').setAttribute('aria-expanded',String(!menu.hidden));
  }
  function setTab(t) {
    PearlEcho.menu();
    SFX.uiClick();
    if(t!=='skins'&&lobbyPreviewSkinId){
      lobbyPreviewSkinId=null;
      const curH=getCurrentHero();
      mascotLine=(curH?.lines&&curH.lines[0])||WHALE_LINES.lobby[0];
    }
    activeTab = t;
    toggleMoreNav(false);
    renderLobby();
    $('tabPanel').scrollTop=0;
    // 顶栏固定在滚动容器之外。以容器而非视口为基准，避免切页签后仍停在旧页中间。
    const scroller=document.querySelector('#lobbyView .lobby-body');
    if(scroller){
      scroller.scrollTop=0;
      const nav=scroller.querySelector('.base-nav-shell');
      // On phones, land on the wardrobe controls rather than repeating the lobby cards.
      if(t==='skins'&&nav&&getComputedStyle(nav).position==='sticky'){
        const panel=$('tabPanel');
        const offset=panel.getBoundingClientRect().top-scroller.getBoundingClientRect().top-nav.offsetHeight-6;
        scroller.scrollTop=Math.max(0,offset);
      }
    }
    if (t === 'coop' && typeof Net !== 'undefined' && Net.refreshHall) {
      Net.refreshHall();
    }
    if (t === 'cloud' && !lbLoading) {
      loadLeaderboard(lbSortBy, true);
    }
  }

  function selectMap(id) {
    if (waitingForHost()) return;
    SFX.uiClick();
    save.selectedMapId = id;
    if (typeof Net !== 'undefined') {
      Net.setConfig({ mapId: save.selectedMapId, difficultyId: save.selectedDifficultyId || 'normal' });
    }
    persist();
    renderLobby();
  }

  function selectDifficulty(id) {
    if (waitingForHost()) return;
    SFX.uiClick();
    save.selectedDifficultyId = id;
    if (typeof Net !== 'undefined') {
      Net.setConfig({ mapId: save.selectedMapId, difficultyId: save.selectedDifficultyId || 'normal' });
    }
    const d = DIFFICULTIES.find(x => x.id === id) || DIFFICULTIES[1];
    if (id === 'extreme') {
      mascotMood = 'combat';
      mascotLine = `哇！是【💀高难】挑战！怪物会超级凶猛，高阶藏品更容易出现，汐鲸全力掩护你！🐳🔥`;
    } else if (id === 'hard') {
      mascotMood = 'sparkle';
      mascotLine = `【🔥困难】模式大金大红爆率很高呢，中心金库还多刷了蓝鲸保险柜！✨`;
    } else if (id === 'easy') {
      mascotMood = 'happy';
      mascotLine = `【🌱简单】模式很适合悠闲摸箱子练手，一起愉快去海滩散步吧～🐳`;
    } else {
      mascotMood = 'happy';
      mascotLine = WHALE_LINES.lobby[0];
    }
    persist();
    renderLobby();
  }

  function syncMascotSpeech(){
    const speech=$('mascotSpeech');
    if(speech.textContent!==mascotLine)speech.textContent=mascotLine;
    speech.title=mascotLine;
  }
  function pokeMascot() {
    const id=getDisplaySkinId();
    const reaction=window.WhaleLobbyReact?.play($('mascotStage'),id);
    if(reaction){
      if(reaction.accepted){SFX.uiClick();mascotLine=reaction.line;syncMascotSpeech();}
      return;
    }
    SFX.uiClick();
    if(id==='diva'){
      mascotLine=Diva.react();syncMascotSpeech();return
    }
    const displaySkin=SKIN_BY_ID[id];
    const curHero = HERO_BY_ID[displaySkin?.heroId||save.equipped.heroId]||getCurrentHero();
    const moods = ['default', 'cheer', 'sparkle'];
    mascotMood = moods[Math.floor(Math.random() * moods.length)];
    const pool = id==='diva'?['嘘，海底也有回声。','下一拍，跟紧我。','这一首，只给你留了前排。']:curHero.lines || WHALE_LINES.lobby;
    mascotLine = pool[Math.floor(Math.random() * pool.length)];
    renderLobby();
  }

  function focusHeroTab(heroId, restoreFocus=false) {
    SFX.uiClick();
    skinViewHeroId = heroId;
    if(activeTab==='skins'){
      if(heroId===save.equipped.heroId){
        const cur=SKIN_BY_ID[lobbyPreviewSkinId];
        if(!cur||cur.heroId!==heroId)lobbyPreviewSkinId=null;
      }else{
        const def=HERO_BY_ID[heroId]?.defaultSkin||SKINS.find(s=>s.heroId===heroId)?.id;
        if(def)lobbyPreviewSkinId=def;
      }
    }
    renderLobby();
    if (restoreFocus) $('tabPanel').querySelector('.hero-pick-card[aria-pressed="true"]')?.focus({preventScroll:true});
  }

  function pickRegisterHero(heroId) {
    if(HERO_BY_ID[heroId]?.starter===false)return;
    SFX.uiClick();
    registerHeroId = heroId;
    renderLobby();
  }

  function applyStarterHero(heroId) {
    if(HERO_BY_ID[heroId]?.starter===false)return;
    const h = HERO_BY_ID[heroId] || HEROES[0];
    if (!save.ownedHeroes.includes(h.id)) save.ownedHeroes.push(h.id);
    if (!save.ownedSkins.includes(h.defaultSkin)) save.ownedSkins.push(h.defaultSkin);
    save.equipped.heroId = h.id;
    save.equipped.skinId = h.defaultSkin;
    save.heroPicked = true;
    skinViewHeroId = h.id;
    registerHeroId = h.id;
    mascotMood = 'default';
    mascotLine = (h.lines && h.lines[0]) || WHALE_LINES.lobby[0];
    if (typeof Net !== 'undefined') Net.sendHello(true);
    persist();
  }

  function switchHero(heroId) {
    if(heroId==='feiyue'&&(!feiVisible()||save.feiStoreV1?.hero!==true))return;
    const h = HERO_BY_ID[heroId];
    if (!h || !save.ownedHeroes.includes(heroId)) return;
    SFX.uiClick();
    save.equipped.heroId = h.id;
    const ownedHeroSkins = SKINS.filter(s => s.heroId === h.id && save.ownedSkins.includes(s.id));
    save.equipped.skinId = ownedHeroSkins.length ? ownedHeroSkins[0].id : h.defaultSkin;
    if (!save.ownedSkins.includes(save.equipped.skinId)) save.ownedSkins.push(save.equipped.skinId);
    lobbyPreviewSkinId = null;
    mascotMood = 'default';
    mascotLine = (h.lines && h.lines[0]) || WHALE_LINES.lobby[0];
    if (typeof Net !== 'undefined') Net.sendHello(true);
    persist();
    showToast(`✨ ${h.name} 已出战`, 'good', 1800);
    renderLobby();
  }

  function unlockHero(heroId) {
    if(heroId==='feiyue'){if(feiVisible())void operateFei('hero');return;}
    const h = HERO_BY_ID[heroId];
    const price = HERO_UNLOCK_PRICE;
    if (!h || save.ownedHeroes.includes(heroId) || save.money < price) return;
    save.money -= price;
    applyStarterHero(heroId);
    SFX.lootReveal('epic');
    showToast(`🎉 已解锁 ${h.name}，现已出战！`, 'good', 2400);
    renderLobby();
  }

  function openHeroPicker(allowClose = false) {
    const modal = $('heroPickModal');
    const body = $('heroPickBody');
    if (!modal || !body) return;
    body.innerHTML = `
      ${!allowClose && !Cloud.getSession().loggedIn ? `<div class="trial-intro">
        <span>试玩 20 分钟，仅对局计时。</span>
        <button class="trial-secondary" onclick="App.openAccount('login')">用 Discord 登录</button></div>` : ''}
      <div class="hero-pick-grid">
        ${HEROES.filter(h=>h.starter!==false).map(h => {
          const isCur = save.equipped.heroId === h.id;
          return `
            <div class="hero-pick-card ${isCur ? 'selected' : ''}" style="--hero-accent:${h.accent};" onclick="App.confirmInitialHero('${h.id}')">
              <div style="width:110px;height:114px;">${renderMotionCard(h.defaultSkin)}</div>
              <strong style="font-size:15px;">${h.badge} ${h.name}</strong>
              <span class="map-tag" style="background:${h.accent};font-size:10px;">${h.title}</span>
              <div style="font-size:11.5px;font-weight:900;color:#0369a1;">${h.skillIcon} ${h.skillName} · ${h.skillCd} 秒冷却</div>
              <details class="tide-skills" onclick="event.stopPropagation()">
                <summary>技能与被动</summary>
                <span>${h.skillDesc}</span>${h.passiveDesc ? `<br><span style="color:#0369a1;">${h.passiveName || '被动'}：${h.passiveDesc}</span>` : ''}
              </details>
              <button class="btn btn-sm btn-primary" style="width:100%;margin-top:4px;">选择 ${h.name}</button>
            </div>
          `;
        }).join('')}
      </div>
      ${allowClose ? `<div style="text-align:right;margin-top:10px;"><button class="btn btn-sm" onclick="document.getElementById('heroPickModal').classList.add('hidden')">关闭</button></div>` : ''}
    `;
    modal.classList.remove('hidden');
  }

  function confirmInitialHero(heroId) {
    if(HERO_BY_ID[heroId]?.starter===false)return;
    SFX.lootReveal('epic');
    if (!save.heroPicked) {
      // 首次选择初始英雄：设为唯一初始免费英雄
      const h = HERO_BY_ID[heroId] || HEROES[0];
      save.ownedHeroes = [h.id];
      if (!save.ownedSkins.includes(h.defaultSkin)) save.ownedSkins.push(h.defaultSkin);
      applyStarterHero(h.id);
    } else if (save.ownedHeroes.includes(heroId)) {
      switchHero(heroId);
    } else {
      skinViewHeroId = heroId;
      activeTab = 'skins';
    }
    $('heroPickModal').classList.add('hidden');
    renderLobby();
  }

  function sellItem(uid) {
    const idx = save.stash.findIndex(x => x.uid === uid);
    if (idx === -1 || save.stash[idx].exhibited) return;
    const it = save.stash.splice(idx, 1)[0];
    save.money += it.value;
    SFX.pickup();
    persist();
    showToast(`售出【${it.name}】获得 ${formatMoney(it.value)}`, 'good', 1800);
    renderLobby();
  }

  function sellTrash() {
    const trash = ['common', 'uncommon', 'rare'];
    let earned = 0, count = 0;
    save.stash = save.stash.filter(it => {
      if (!it.exhibited && !isMaterial(it) && trash.includes(it.rarity)) { earned += it.value; count++; return false; }
      return true;
    });
    if (count === 0) { showToast('仓库里已经没有白/绿/蓝杂物啦～', 'info'); return; }
    save.money += earned;
    SFX.lootReveal('legend');
    persist();
    showToast(`🧹 清理 ${count} 件杂物，入账 ${formatMoney(earned)}！`, 'good');
    renderLobby();
  }

  function sellAllStash() {
    const sale=save.stash.filter(i=>!i.exhibited&&!isMaterial(i));
    if (!sale.length) return;
    const earned=sale.reduce((s,i)=>s+i.value,0);
    const count=sale.length;
    save.stash=save.stash.filter(it=>it.exhibited||isMaterial(it));
    save.money += earned;
    SFX.lootReveal('legend');
    persist();
    showToast(`💰 全部 ${count} 件战利品变现 ${formatMoney(earned)}！`, 'good');
    renderLobby();
  }

  function buyItem(kind, id) {
    if(kind==='skin'&&id==='feiyue_court')return;
    if(kind==='skin'&&id==='feiyue_summer'){if(feiVisible())void operateFei('skin');return;}
    const mapCfg = {
      weapon:   { list: WEAPONS,   owned: 'ownedWeapons',   eq: 'weaponId' },
      armor:    { list: ARMORS,    owned: 'ownedArmors',    eq: 'armorId' },
      backpack: { list: BACKPACKS, owned: 'ownedBackpacks', eq: 'backpackId' },
      safebox:  { list: SAFEBOXES, owned: 'ownedSafeboxes', eq: 'safeboxId' },
      skin:     { list: SKINS,     owned: 'ownedSkins',     eq: 'skinId' },
    }[kind];
    if (!mapCfg) return;
    const item = mapCfg.list.find(x => x.id === id);
    if(item?.requires||id==='diva')return showDiva(item?.requires?item.solo+1:0);
    if (!item || save.money < item.price || save[mapCfg.owned].includes(id)) return;
    if(kind==='skin' && !save.ownedHeroes.includes(item.heroId)) return;
    save.money -= item.price;
    if (!save[mapCfg.owned].includes(id)) save[mapCfg.owned].push(id);
    if (kind === 'weapon') save.weaponDurability[id] = item.maxDurability || 100;
    if (kind === 'armor') save.armorDurability[id] = item.maxDurability || 100;
    save.equipped[mapCfg.eq] = id;
    if (kind==='weapon'||kind==='armor') Net.sendHello(true);
    if (kind === 'skin') {
      const sk = SKIN_BY_ID[id];
      if (sk && sk.heroId) save.equipped.heroId = sk.heroId;
      lobbyPreviewSkinId = null;
      mascotMood = 'default';
    }
    if(kind==='skin' && typeof Net!=='undefined') Net.sendHello(true);
    SFX.lootReveal('epic');
    mascotMood = 'cheer';
    mascotLine = `太棒啦！已解锁并装备【${item.name}】，快去实战试试吧～🐳✨`;
    persist();
    showToast(`✨ 购买并装备【${item.name}】！`, 'good');
    renderLobby();
  }

  function buyRepairKit(kitId) {
    const k = REPAIR_KITS.find(x => x.id === kitId);
    if (!k || save.money < k.price) return;
    save.money -= k.price;
    save.repairKits[k.id] = (save.repairKits[k.id] || 0) + 1;
    SFX.pickup();
    persist();
    showToast(`${k.icon} 购入 1 个【${k.name}】`, 'good', 2000);
    renderLobby();
  }

  function repairEquipment(kind, id) {
    const d = getItemDurability(kind, id);
    if (d.cur >= d.max) return;
    const kit = findUsableRepairKit(d.tier);
    if (!kit) {
      showToast(`缺少能修理 ${d.tier} 阶装备的修理包，请到维修页购买！`, 'warn', 2400);
      return;
    }
    save.repairKits[kit.id]--;
    const newDur = Math.min(d.max, d.cur + kit.repairAmount);
    if (kind === 'weapon') save.weaponDurability[id] = newDur;
    else save.armorDurability[id] = newDur;
    SFX.reload();
    Net.sendHello(true);
    persist();
    showToast(`🔧 已使用【${kit.name}】修复【${d.def.name}】至 ${newDur}/${d.max}`, 'good', 2200);
    renderLobby();
  }

  function buyAndRepair(kind, id, kitId) {
    const kit = REPAIR_KITS.find(x => x.id === kitId);
    const d = getItemDurability(kind, id);
    if (!kit || save.money < kit.price || d.cur >= d.max) return;
    save.money -= kit.price;
    const newDur = Math.min(d.max, d.cur + kit.repairAmount);
    if (kind === 'weapon') save.weaponDurability[id] = newDur;
    else save.armorDurability[id] = newDur;
    SFX.reload();
    Net.sendHello(true);
    persist();
    showToast(`🔧 花费 ${formatMoney(kit.price)} 修理【${d.def.name}】至 ${newDur}/${d.max}`, 'good', 2200);
    renderLobby();
  }

  function equipItem(kind, id) {
    if(kind==='skin'&&SKIN_BY_ID[id]?.heroId==='feiyue'&&(!feiVisible()||save.feiStoreV1?.hero!==true||id==='feiyue_summer'&&save.feiStoreV1?.skin!==true))return;
    const eqKey = { weapon: 'weaponId', armor: 'armorId', backpack: 'backpackId', safebox: 'safeboxId', skin: 'skinId' }[kind];
    if (!eqKey) return;
    if(kind==='weapon'&&!canUse(save,id))return showToast('请先穿戴潮频歌姬并解锁专属装备','warn');
    if(kind==='skin' && (!save.ownedSkins.includes(id)||!save.ownedHeroes.includes(SKIN_BY_ID[id]?.heroId))) return;
    save.equipped[eqKey] = id;
    if (kind === 'skin') {
      const sk = SKIN_BY_ID[id];
      if (sk && sk.heroId) save.equipped.heroId = sk.heroId;
      lobbyPreviewSkinId = null;
      mascotMood = 'default';
    }
    SFX.uiClick();
    if (typeof Net !== 'undefined') Net.sendHello(true);
    if (kind === 'skin' && typeof Presence !== 'undefined' && Presence.pulse) Presence.pulse(false);
    persist();
    renderLobby();
  }

  function setHallFilter(filter) {
    SFX.uiClick();
    hallFilter = ['all', 'open', 'waiting'].includes(filter) ? filter : 'all';
    refreshHallListDOM();
  }

  function refreshHallRooms() {
    SFX.uiClick();
    if (typeof Net !== 'undefined' && Net.refreshHall) {
      Net.refreshHall();
      showToast('🔄 正在刷新联机厅房间列表...', 'info', 1200);
    }
  }

  function pickRoomCap(cap) {
    SFX.uiClick();
    const st = typeof Net !== 'undefined' ? Net.getStatus() : { peers: [] };
    const minCap = roomFormMode === 'edit' ? Math.max(2, (st.peers?.length || 0) + 1) : 2;
    roomFormCap = Math.max(minCap, Math.min(4, Number(cap) || 4));
    const group = $('roomCapGroup');
    if (group) {
      group.querySelectorAll('button[data-cap]').forEach(btn => {
        const v = Number(btn.dataset.cap);
        btn.classList.toggle('btn-primary', v === roomFormCap);
        btn.disabled = v < minCap;
      });
    }
  }

  function previewRoomForm() {
    const passEl = $('roomPassInput');
    const hintEl = $('roomPassModeHint');
    if (!passEl || !hintEl) return;
    const hasPass = passEl.value.trim().length > 0;
    hintEl.className = 'room-mode-hint ' + (hasPass ? 'is-locked' : 'is-open');
    hintEl.textContent = hasPass
      ? '密码房：加入时需输入密码'
      : '公开房：任何人可直接加入';
  }

  function openCreateRoomModal(editMode = false) {
    if (!editMode && !allowGuestEntry()) return;
    SFX.uiClick();
    if (typeof Net === 'undefined') return;
    if (RaidEngine.isRunning() || DuoQueue.busy()) {
      showToast('请先结束当前对局或取消匹配', 'warn');
      return;
    }
    const dlg = $('createRoomDialog');
    if (!dlg) return;
    const st = Net.getStatus();
    roomFormMode = (editMode && st.inRoom && st.isHost) ? 'edit' : 'create';
    const titleEl = $('createRoomTitle');
    const submitEl = $('createRoomSubmitBtn');
    const nameEl = $('roomNameInput');
    const passEl = $('roomPassInput');

    if (roomFormMode === 'edit') {
      if (titleEl) titleEl.textContent = '⚙️ 修改房间设置';
      if (submitEl) submitEl.textContent = '💾 保存设置';
      if (nameEl) nameEl.value = st.roomName || '';
      if (passEl) {
        passEl.value = st.hasPassword ? hostPlainPassword : '';
        passEl.placeholder = st.hasPassword ? '清空可改为公开房，或输入新密码' : '不填 = 公开房（谁都可以直接进）';
      }
      roomFormCap = st.maxMembers || 4;
    } else {
      if (titleEl) titleEl.textContent = '➕ 创建联机房间';
      if (submitEl) submitEl.textContent = '🚀 创建并进入';
      if (nameEl) nameEl.value = '';
      if (passEl) {
        passEl.value = '';
        passEl.placeholder = '不填 = 公开房（谁都可以直接进）';
      }
      roomFormCap = 4;
    }
    pickRoomCap(roomFormCap);
    previewRoomForm();
    if (!dlg.open) dlg.showModal();
    if (nameEl) nameEl.focus();
  }

  function submitRoomForm() {
    if (roomFormMode!=='edit' && !allowGuestEntry()) return;
    SFX.uiClick();
    if (typeof Net === 'undefined') return;
    const nameRaw = ($('roomNameInput')?.value || '').trim();
    const passRaw = ($('roomPassInput')?.value || '').trim();
    const dlg = $('createRoomDialog');

    if (roomFormMode === 'edit') {
      const st = Net.getStatus();
      if (!st.inRoom || !st.isHost) {
        if (dlg?.open) dlg.close();
        return;
      }
      const keepOldPass = st.hasPassword && !hostPlainPassword && !passRaw;
      const patch = {
        name: nameRaw || st.roomName,
        maxMembers: roomFormCap,
      };
      if (!keepOldPass) {
        patch.password = passRaw;
        hostPlainPassword = passRaw;
      }
      Net.updateRoomMeta(patch);
      if (dlg?.open) dlg.close();
      showToast(passRaw ? '🔒 房间设置已更新（密码房）' : '🔓 房间设置已更新（公开房）', 'good', 2200);
      renderLobby();
      return;
    }

    hostPlainPassword = passRaw;
    Net.createRoom({
      mapId: save.selectedMapId,
      difficultyId: save.selectedDifficultyId || 'normal',
      name: nameRaw,
      password: passRaw,
      maxMembers: roomFormCap,
    });
    if (dlg?.open) dlg.close();
    const st = Net.getStatus();
    activeTab = 'coop';
    mascotMood = 'cheer';
    mascotLine = st.hasPassword
      ? `私密房间「${st.roomName}」已创建！把密码告诉好友就能一起搜打撤啦～🔒🐳`
      : `公开房间「${st.roomName}」已挂上联机厅！谁都可以直接进来并肩作战啦～🔓✨`;
    showToast(
      st.hasPassword
        ? `🔒 已创建密码房间「${st.roomName}」，已展示在联机厅！`
        : `🔓 已创建公开房间「${st.roomName}」，所有玩家均可一键加入！`,
      'good',
      2800
    );
    renderLobby();
  }

  function tryJoinHallRoom(roomId) {
    if (!allowGuestEntry()) return;
    SFX.uiClick();
    if (typeof Net === 'undefined') return;
    const clean = String(roomId || '').trim().toUpperCase();
    if (!clean) return;
    const rooms = Net.getHallRooms ? Net.getHallRooms() : [];
    const room = rooms.find(r => r.roomId === clean);
    if (!room) {
      showToast('该房间已关闭或离线，已为你刷新联机厅', 'warn', 2200);
      if (Net.refreshHall) Net.refreshHall();
      return;
    }
    if (room.memberCount >= room.maxMembers) {
      showToast('该房间人数已满，换个房间试试吧～', 'warn', 2200);
      return;
    }
    if (room.hasPassword) {
      pendingPassRoomId = room.roomId;
      const m = MAPS.find(x => x.id === room.mapId) || MAPS[0];
      const d = DIFFICULTIES.find(x => x.id === room.difficultyId) || DIFFICULTIES[1];
      const infoEl = $('roomPassTargetInfo');
      if (infoEl) {
        infoEl.innerHTML = `
          <div><strong>🔒 ${nameText(room.name)}</strong></div>
          <div>👑 房主：${nameText(room.hostName)} · 🗺️ ${m.name} · ${d.icon}${d.name} · 👥 ${room.memberCount}/${room.maxMembers}人</div>
        `;
      }
      const errEl = $('joinPassError');
      if (errEl) errEl.textContent = '';
      const passEl = $('joinPassInput');
      if (passEl) passEl.value = '';
      const dlg = $('roomPassDialog');
      if (dlg && !dlg.open) dlg.showModal();
      if (passEl) passEl.focus();
      return;
    }

    hostPlainPassword = '';
    Net.joinRoom(room.roomId, false, {
      mapId: room.mapId || save.selectedMapId,
      difficultyId: room.difficultyId || save.selectedDifficultyId || 'normal',
    }, {
      name: room.name,
      hasPassword: false,
      maxMembers: room.maxMembers,
    });
    activeTab = 'coop';
    mascotMood = 'sparkle';
    mascotLine = `已加入公开房间「${room.name}」！正在和队友建立深海声呐连接～🐳`;
    showToast(`🚀 正在进入「${room.name}」...`, 'good', 2000);
    renderLobby();
  }

  function submitJoinPassword() {
    if (!allowGuestEntry()) return;
    SFX.uiClick();
    if (typeof Net === 'undefined' || !pendingPassRoomId) return;
    const passEl = $('joinPassInput');
    const errEl = $('joinPassError');
    const pass = (passEl?.value || '').trim();
    if (!pass) {
      if (errEl) errEl.textContent = '请先输入房间密码';
      if (passEl) passEl.focus();
      return;
    }
    const rooms = Net.getHallRooms ? Net.getHallRooms() : [];
    const room = rooms.find(r => r.roomId === pendingPassRoomId);
    if (room && Net.verifyRoomPassword && !Net.verifyRoomPassword(pendingPassRoomId, pass)) {
      if (errEl) errEl.textContent = '❌ 密码错误，请核对后重新输入';
      if (passEl) { passEl.select(); passEl.focus(); }
      return;
    }
    const dlg = $('roomPassDialog');
    if (dlg?.open) dlg.close();
    hostPlainPassword = '';
    const targetId = pendingPassRoomId;
    pendingPassRoomId = '';
    Net.joinRoom(targetId, false, {
      mapId: room?.mapId || save.selectedMapId,
      difficultyId: room?.difficultyId || save.selectedDifficultyId || 'normal',
    }, {
      password: pass,
      name: room?.name,
      hasPassword: true,
      maxMembers: room?.maxMembers || 4,
    });
    activeTab = 'coop';
    mascotMood = 'sparkle';
    mascotLine = `密码验证通过，已加入房间「${room?.name || '好友小队'}」！🐳✨`;
    showToast(`🔓 验证通过，正在进入「${room?.name || '好友房间'}」...`, 'good', 2200);
    renderLobby();
  }

  function kickCoopPeer(peerId) {
    SFX.uiClick();
    if (typeof Net === 'undefined' || !Net.kickPeer) return;
    const st=Net.getStatus(),m=st.peers.find(p=>p.id===peerId);
    if(!st.isHost||!m||DuoQueue.busy()||!confirm('确定将「'+m.name+'」移出房间？'))return;
    if (Net.kickPeer(peerId)) {
      showToast('已将该队员请出房间', 'info', 1800);
      renderLobby();
    }
  }

  function createCoopRoom() {
    openCreateRoomModal(false);
  }

  function leaveCoopRoom() {
    SFX.uiClick();
    if (typeof Net === 'undefined') return;
    hostPlainPassword = '';
    Net.leaveRoom(false);
    showToast('🚪 已退出联机房间，返回联机厅', 'info', 1800);
    renderLobby();
  }

  function copyRoomInvite() {
    SFX.uiClick();
    if (typeof Net === 'undefined') return;
    const st = Net.getStatus();
    if (!st.inRoom) return;
    const modeLabel = st.hasPassword ? '🔒 密码房（需向房主获取密码）' : '🔓 公开房（点链接直接进）';
    let inviteText = `🐳 来《鲸渊行动》和我组队摸大红！联机厅房间「${st.roomName || (st.myName + '的小队')}」· ${modeLabel}`;
    try {
      if (location.protocol.startsWith('http')) {
        const u = new URL(location.href);
        u.searchParams.delete('room');
        u.searchParams.set('join', st.roomCode);
        inviteText += `  直达链接：${u.toString()}`;
      }
    } catch {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inviteText).then(() => {
        showToast(`🔗 已复制房间「${st.roomName || '小队'}」邀请链接，快发给朋友吧！`, 'good', 2600);
      }).catch(() => {
        showToast(`请让朋友在「联机厅」找到「${st.roomName || '你的小队'}」直接进入！`, 'good', 2600);
      });
    } else {
      showToast(`请让朋友在「联机厅」找到「${st.roomName || '你的小队'}」直接进入！`, 'good', 2600);
    }
  }

  function displayNickname(nickname,username) {
    const n=typeof nickname==='string' ? nickname.trim().normalize('NFC') : '';
    const valid=n && !/[<>\p{C}\p{Zl}\p{Zp}]/u.test(n) && /[\p{L}\p{N}\p{S}]/u.test(n);
    return Array.from(valid?n:(username||'特工')).slice(0,12).join('');
  }

  function nameText(name) {
    return String(name).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  }

  function openRename() {
    if (RaidEngine.isRunning() || DuoQueue.busy()) return;
    const input=$('playerNameInput');
    input.value='';
    previewRename();
    $('renameDialog').showModal();
    if (save.money>=RENAME_FEE) input.focus();
  }

  function previewRename() {
    const name=$('playerNameInput').value.normalize('NFC').trim();
    const length=Array.from(name).length;
    const remaining=save.money-RENAME_FEE;
    let issue='';
    if (!Number.isFinite(remaining) || remaining<0) issue='还差 '+formatMoney(-remaining)+' 游戏币';
    else if (!length) issue='请输入新昵称';
    else if (length>12) issue='昵称最多 12 个字符';
    else if (/[<>\p{C}\p{Zl}\p{Zp}]/u.test(name) || !/[\p{L}\p{N}\p{S}]/u.test(name)) issue='请使用文字、数字或可见符号';
    else if (name===Net.myName.normalize('NFC')) issue='昵称没有变化';
    $('nameCount').textContent=length+' / 12';
    $('namePreview').textContent='当前昵称 · '+Net.myName;
    $('nameMoney').textContent=formatMoney(save.money);
    $('nameFee').textContent='−'+formatMoney(RENAME_FEE);
    $('nameAfter').textContent=remaining>=0 ? formatMoney(remaining) : '余额不足';
    $('nameHint').textContent=issue;
    $('renamePay').disabled=!!issue;
    $('renamePay').textContent='确认支付 ' + formatMoney(RENAME_FEE) + ' 改名';
    return issue ? null : name;
  }

  function changePlayerName() {
    const dialog=$('renameDialog');
    if (!dialog.open || RaidEngine.isRunning() || DuoQueue.busy()) return;
    const name=previewRename();
    if (!name) return;
    const before=save;
    save={...before, nickname:name, money:before.money-RENAME_FEE};
    // 昵称和余额随同一份存档写入，成功后再通知房间。
    if (!persist(true)) {
      save=before;
      $('nameHint').textContent='无法保存，未扣费。请检查浏览器存储空间';
      return;
    }
    dialog.close();
    Net.setName(name); // 房间变化回调统一刷新大厅
    if (typeof Cloud!=='undefined' && Cloud.getSession().loggedIn) {
      clearTimeout(cloudSyncTimer);
      uploadLocalSave().then(()=>{
        if (activeTab==='cloud') loadLeaderboard(lbSortBy,true);
      }).catch(()=>showToast('昵称已在本地保存，排行榜同步失败，请到云档页上传','warn'));
    }
    SFX.uiClick();
    if (typeof Presence !== 'undefined' && Presence.pulse) Presence.pulse(false);
    showToast('已改名为【'+name+'】 · 扣除 ' + formatMoney(RENAME_FEE) + ' 游戏币','good',2000);
  }

  let currentCoopSeed = '';
  function waitingForHost() {
    const st = Net.getStatus();
    if (!st.inRoom || st.isHost) return false;
    showToast('地图和出击时间由房主统一选择', 'info');
    return true;
  }

  // ==================== 启动局内搜打撤 ====================
  function cornAdmission(mapId,checkPeers=false){
    if(mapId!==CornValley.id)return true;
    if(!cornEquipped()){showToast('要佩戴玉米棒饰品才能进入糯玉米空降谷。','warn');return false;}
    const missing=checkPeers&&Net.getStatus().peers.find(p=>p.cornCharm!==true);
    if(missing){showToast(missing.name+' 还没有佩戴玉米棒饰品。','warn');return false;}
    return true;
  }

  function enterCornValley(duo=false){
    if(!allowGuestEntry())return;
    if(!cornAdmission(CornValley.id,true)||waitingForHost())return;
    if(duo){SFX.unlock();if(checkEntry(save.selectedDifficultyId))DuoQueue.start(CornValley.id,save.selectedDifficultyId||'normal',showToast,cornEquipped());}
    else launchRaid(null,CornValley.id);
  }
function enterDeepTide(){
if(Net.getStatus().inRoom)return showToast('珊瑚王廷只支持单人，请先退出房间。','info');
launchRaid(null,'deep_tide');
}
  let activeAttempt=null,retryPlan=null;
  const replayKitKeys=['heroId','skinId','weaponId','armorId','backpackId','safeboxId'];
  const readyKitSnapshot=()=>Object.fromEntries(replayKitKeys.map(k=>[k,save.equipped[k]]));
  const readyLook=()=>[cornEquipped(),save.equipped.weaponId==='celestial_rail'?eclipseTier():0].join(':');
  const readyMeds=()=>Object.fromEntries(MEDICINES.map(m=>[m.id,Math.min(2,Math.max(0,save.medicines[m.id]||0))]));
  function retryProvision(plan){
    const note=[],moved=replayKitKeys.some(k=>save.equipped[k]!==plan.kit[k])||(save.warnings===true)!==plan.warnings||readyLook()!==plan.look;
    if(moved)return {blocked:'战备或预警已变更，请核对后再出击。',note};
    if(Net.getStatus().inRoom)return {blocked:'联机出击需要回房全员准备。',note};
    if(plan.mapId===CornValley.id&&!cornEquipped())return {blocked:'尚未佩戴玉米棒饰品。',note};
    const issue=gearIssue(plan.difficultyId,currentReadiness(),gearTotal());
    if(issue)return {blocked:issue+'，请先整备。',note};
    for(const [k,label,id] of [['weapon','武器',plan.kit.weaponId],['armor','护甲',plan.kit.armorId]]){
      const d=getItemDurability(k,id);if(d.pct<=30)note.push(label+'耐久 '+d.pct+'%');
    }
    const meds=readyMeds();
    const fewer=MEDICINES.filter(m=>meds[m.id]<plan.meds[m.id]);
    if(fewer.length)note.push(fewer.map(m=>m.name+' ×'+meds[m.id]).join('、'));
    return {blocked:'',note};
  }
  function retryLastRaid(){
    if(!retryPlan||$('resultModal').classList.contains('hidden')||RaidEngine.isRunning()||RaidEngine.isSettling())return;
    const plan=retryPlan,status=retryProvision(plan);
    if(status.blocked){showToast(status.blocked,'warn',2600);return;}
    if(status.note.length&&!confirm(status.note.join('；')+'。沿用当前库存出击？不会自动购买或维修。'))return;
    launchRaid(null,plan.mapId,plan.difficultyId);
  }
  function leaveResult(tab){
    returnLobby();if(tab)setTab(tab);
  }
  let courtStarting=false;
  async function launchRaid(remoteRaidCfg = null,specialMapId=null,retryDifficulty=null) {
    if(save.equipped.heroId==='feiyue'){if(!remoteRaidCfg)showToast('绯月只出战沉都朱汐宫，不能使用普通配装。','warn');return;}
    if(cornRedeeming)return;
    guardGear(save);
    if (DuoQueue.busy() || RaidEngine.isRunning() || RaidEngine.isSettling() || (!remoteRaidCfg && waitingForHost())) return;
    const netSt = typeof Net !== 'undefined' ? Net.getStatus() : { inRoom: false };
    if(!remoteRaidCfg&&netSt.inRoom&&!Net.canStart()){showToast('全员准备后才能开始','warn',1800);return;}
    if (!allowGuestEntry()) {if(remoteRaidCfg?.roster) DuoQueue.finish();return;}
    const entryMap=remoteRaidCfg?.mapId||specialMapId||normalMap().id;
    const isCourtDive=entryMap==='deep_tide';
    if(courtStarting)return;
    if(isCourtDive&&(remoteRaidCfg||netSt.inRoom)){showToast('王廷只支持单人挑战','warn');return;}
    if(isCourtDive&&!Cloud.getSession().loggedIn){PearlEcho.menu();openAccount('login');return;}
    const entryDifficulty=isCourtDive?'extreme':(remoteRaidCfg?.difficultyId||retryDifficulty||save.selectedDifficultyId||'normal');
    if(!cornAdmission(entryMap,!remoteRaidCfg)){if(remoteRaidCfg?.roster)DuoQueue.finish();return;}
    const startedAt=Math.trunc(entryMap===CornValley.id?CornValley.matchStart(remoteRaidCfg?.raidSeed):Date.now());
    if (!checkEntry(entryDifficulty,!remoteRaidCfg)) {
      if(isCourtDive&&!$('echoHome').classList.contains('hidden'))$('courtSaveHint').textContent='当前战备 '+currentReadiness()+' · 需要 10–14 分';
      if (remoteRaidCfg?.roster) DuoQueue.finish();
      return;
    }
    if(isCourtDive){
      const btn=$('deepTideEntryBtn'),onDeck=!$('echoHome').classList.contains('hidden');
      const attempt=retryPlan;
      courtStarting=true;btn.disabled=true;btn.textContent='正在下潜…';SFX.unlock();Music.unlock();
      try{
        checkLocalBeforeUpload();
        if(localSyncDirty){clearTimeout(cloudSyncTimer);await uploadLocalSave(true);}
        if(Cloud.getSession().conflict||Cloud.getSession().syncing)throw Error('请先完成云档同步');
        await CourtAccount.begin(save.stats.raids);
        if(Net.getStatus().inRoom||DuoQueue.busy()||RaidEngine.isRunning()||retryPlan!==attempt||
          (onDeck&&$('echoHome').classList.contains('hidden'))||(!onDeck&&$('resultModal').classList.contains('hidden'))||!checkEntry('extreme',false))return;
      }catch(e){showToast(e.name==='AbortError'?'王廷连接超时，请重试':e.message,'warn',3800);return}
      finally{btn.disabled=false;btn.textContent='开始下潜　›';courtStarting=false;}
    }
    const safePurpleV1=remoteRaidCfg?remoteRaidCfg.safePurpleV1===true:netSt.peers.every(p=>p.safePurpleV1===true);
    let roomRaidSeed='';
    if(!remoteRaidCfg&&netSt.inRoom){
      roomRaidSeed='coop_'+netSt.roomCode+'_'+startedAt+'_'+netSt.myId;
      if(!Net.sendRoomStart({mapId:entryMap,difficultyId:save.selectedDifficultyId||'normal',raidSeed:roomRaidSeed,safePurpleV1}))return;
    }
    SFX.unlock();
if(isCourtDive)Music.unlock?.();
    SFX.uiClick();
    if ($('renameDialog').open) $('renameDialog').close();
    if ($('settingsDialog')?.open) $('settingsDialog').close();
    $('lobbyView').classList.add('hidden');
    $('raidView').classList.remove('hidden');
    ensureRaidNotices();
courtControls(isCourtDive);
$('raidView').classList.toggle('courtComfort',isCourtDive);
$('courtQuickSettings').open=false;
$('courtQuickSettings').dataset.exitHint='';
$('echoPanel').classList.add('hidden');
$('dashBtn').classList.remove('goldFlash');
$('cfDetails').hidden=true;$('cfToggle').setAttribute('aria-expanded','false');
$('courtFocusHUD').hidden=true;

    $('resultModal').classList.add('hidden');
    $('helpModal').classList.add('hidden');
    $('lootDrawer').classList.add('hidden');
    bagModalOpen = false;
    $('bagModal').classList.add('hidden');
    currentContainer = null;

    let raidSeed = 'solo_' + startedAt;
    const calloutBar = $('coopCalloutBar');
    if (calloutBar) calloutBar.classList.toggle('hidden', !netSt.inRoom);

    if (remoteRaidCfg && remoteRaidCfg.raidSeed) {
      if(entryMap!==CornValley.id)save.selectedMapId = remoteRaidCfg.mapId || save.selectedMapId;
      save.selectedDifficultyId = remoteRaidCfg.difficultyId || save.selectedDifficultyId;
      raidSeed = remoteRaidCfg.raidSeed;
      currentCoopSeed = raidSeed;
    } else if (netSt.inRoom) {
      raidSeed = roomRaidSeed;
      currentCoopSeed = raidSeed;
    }

    const wDurInfo = getItemDurability('weapon', save.equipped.weaponId);
    const aDurInfo = getItemDurability('armor', save.equipped.armorId);

    if($('artDialog').open) $('artDialog').close();
    if($('galleryDialog').open) $('galleryDialog').close();
    Museum.hide();
    if($('onlineDialog')?.open) $('onlineDialog').close();
    if($('createRoomDialog')?.open) $('createRoomDialog').close();
    if($('roomPassDialog')?.open) $('roomPassDialog').close();
    if (!netSt.inRoom && typeof Net !== 'undefined' && Net.stopHall) Net.stopHall();
    if (hudEditing) closeHudCustomizer(false);
    applyHudLayout();
    announceEntry();
    const guest=!Cloud.getSession().loggedIn;
    trialWithdrawal=false;
    if(save.equipped.skinId!=='diva')window.WhaleBattleMotion?.prepare(save.equipped.skinId); // 冷启动进局先解码所选皮肤八方向起始集(idle+run1-2+reload0+dash0),不一次预加载全库
    const started=RaidEngine.startRaid({
      mapId: entryMap,
      difficultyId: entryDifficulty,
      raidSeed,
      roster: remoteRaidCfg?.roster,
      online: netSt.inRoom,
      safePurpleV1,
      warnings:save.warnings===true,
      cornCharm:cornEquipped(),accessoryId:wornAdornment(),
      weaponId: save.equipped.weaponId,
      armorId: save.equipped.armorId,
      eclipseFlare:!netSt.inRoom&&Cloud.getSession().loggedIn&&(save.eclipseSupplies?.flare||0)>0,
      eclipseTier:save.equipped.weaponId==='celestial_rail'?eclipseTier():0,
      weaponDurability: wDurInfo.cur,
      armorDurability: aDurInfo.cur,
      backpackId: save.equipped.backpackId,
      safeboxId: save.equipped.safeboxId,
      skinId: save.equipped.skinId,
      medkits: 2,
      medicines:Object.fromEntries(MEDICINES.map(m=>[m.id,Math.min(2,save.medicines[m.id]||0)])),
    }, {
      beforeRaidFrame: guest ? checkTrialFrame : undefined,
      onRaidStop: guest ? ()=>{trial.stop();$('trialClock').classList.add('hidden');} : undefined,
      onHUDUpdate: updateHUD,
      consumeEclipseFlare(){
        if(!Cloud.getSession().loggedIn||!(save.eclipseSupplies?.flare>0))return false;
        save.eclipseSupplies.flare--;persist();return true;
      },
      consumeMedicine(id) {
        if (!(save.medicines[id]>0)) return false;
        save.medicines[id]--;
        persist();
        return true;
      },
      onContainerChange: renderLootDrawer,
      onContainerProgress: updateLootDrawerProgress,
      onRareDrop(item) {
        const rar = itemRarity(item);
if (item.courtFirstRed) {
 showToast('首胜保底 · '+item.name+'，记得带走','mythic',4200);
} else if (QueenEdition.is(item)) {
showToast('限定红 · '+QueenEdition.numberName(item)+' · 须成功撤离才登记','mythic',4200);
} else if (rar === 'prismatic') {
          showToast(`🌈✨ 奇迹降临！摸出幻彩至宝【${item.name}】(${formatMoney(item.value)})！！立刻锁进安全箱！！`, 'prismatic', 6000);
        } else if (rar === 'mythic') {
          showToast(`🔥 欧皇降临！摸出大红【${item.name}】(${formatMoney(item.value)})！快塞安全箱！`, 'mythic', 4400);
        } else {
          showToast(`✦ 出大金啦！【${item.name}】(${formatMoney(item.value)})`, 'legend', 2800);
        }
      },
      onToast: showToast,
      onToggleBag: toggleBagModal,
      onRepairArmor: quickArmor,
      onCatReward(id){
        const prefix='cat_'+Date.now()+'_'+id+'_';
        for(let j=0;j<66;j++) save.stash.push({...LOOT_BY_ID.songfish,uid:prefix+j});
        if(!save.discovered.includes('songfish'))save.discovered.push('songfish');
        persist();
      },
      onRaidEnd: handleRaidEnd,
    });
    if (!started) {
      if (remoteRaidCfg?.roster) DuoQueue.finish();
      returnLobby();
      return;
    }
    retryPlan=null;
    activeAttempt={raidSeed,mapId:entryMap,difficultyId:entryDifficulty,kit:readyKitSnapshot(),look:readyLook(),meds:readyMeds(),warnings:save.warnings===true,online:!!netSt.inRoom||!!remoteRaidCfg?.roster};
    if(netSt.inRoom)Net.clearReady();
    paintRaidReconnect(netSt);
    $('trialClock').classList.toggle('hidden',!guest);
    if (guest) {
      trialSecond=1201;
      checkTrialFrame(trial.start(!document.hidden));
    }
    if (typeof Presence !== 'undefined' && Presence.pulse) Presence.pulse(false);
    if (netSt.inRoom && typeof Net !== 'undefined' && Net.announceHall) Net.announceHall();
  }

  function setText(el, val) {
    if (el && el.textContent !== val) el.textContent = val;
  }

  // ==================== 局内 HUD 同步 ====================
  function updateHUD(h) {
    const flareButton=$('raidEclipseFlare');
    if(flareButton){
      flareButton.hidden=!h.eclipseFlareReady&&!h.eclipseFlareLeft;
      flareButton.disabled=!h.eclipseFlareReady;
      setText(flareButton,h.eclipseFlareLeft?'探潮 '+h.eclipseFlareLeft+'s':'探潮灯 ×1');
    }
    if (!h) return;
    const feature=h.mapFeature,mapStatus=$('mapEventHUD'),mapBtn=$('mapActionBtn');
    if(mapStatus){
      const status=feature?.line||'';
      if(mapStatus.textContent!==status)setText(mapStatus,status);
      mapStatus.hidden=!status;
      if(mapStatus.dataset.warn!==String(!!feature?.warn))mapStatus.dataset.warn=String(!!feature?.warn);
    }
    if(mapBtn){
      const label=feature?.button||'';
      if(mapBtn.textContent!==label)setText(mapBtn,label);
      mapBtn.hidden=!label;
    }
    $('hpBar').style.width = `${Math.max(0, (h.hp / h.maxHp) * 100)}%`;
    setText($('hpText'), `${h.hp}/${h.maxHp}`);
    $('shBar').style.width = `${h.maxShield ? Math.max(0, (h.shield / h.maxShield) * 100) : 0}%`;
    setText($('shText'), `${h.shield}/${h.maxShield}`);

    const mm = String(Math.floor(h.timeLeft / 60)).padStart(2, '0');
    const ss = String(h.timeLeft % 60).padStart(2, '0');
    const timerEl = $('raidTimer');
    const timer = `${mm}:${ss}`;
    if (timerEl.dataset.clock !== timer || timerEl.dataset.level !== h.diffDef.id) {
      timerEl.dataset.clock = timer;
      timerEl.dataset.level = h.diffDef.id;
      timerEl.innerHTML = `<span>${h.diffDef.icon}${h.diffDef.name} · </span>${timer}`;
    }
    timerEl.classList.toggle('urgent', h.timeLeft <= 45);

    const raidValue = `估值 ${formatMoney(h.totalValue)} · 包 ${h.bagCount}/${h.bagSlots} · 险 ${h.safeCount}/${h.safeSlots}`;
    setText($('raidValText'), raidValue);
    setText($('weaponHudText'), `${h.weaponIcon} ${h.weaponName}`);
    setText($('ammoText'), h.reloading ? '换弹中...' : `${h.ammo} / ${h.magSize}`);
    const wDurEl = $('weaponDurHud');
    if (wDurEl && h.weaponMaxDurability) {
      const wp = Math.round((h.weaponDurability / h.weaponMaxDurability) * 100);
      setText(wDurEl, `枪耐 ${h.weaponDurability}/${h.weaponMaxDurability}`);
      const wc = wp <= 0 ? '#ef4444' : wp <= 30 ? '#fbbf24' : '#93c5fd';
      if (wDurEl.style.color !== wc) wDurEl.style.color = wc;
    }
    const aDurEl = $('armorDurHud');
    if (aDurEl && h.armorMaxDurability) {
      const ap = Math.round((h.armorDurability / h.armorMaxDurability) * 100);
      setText(aDurEl, `甲耐 ${h.armorDurability}/${h.armorMaxDurability}`);
      const ac = ap <= 0 ? '#ef4444' : ap <= 30 ? '#fbbf24' : '#cbd5e1';
      if (aDurEl.style.color !== ac) aDurEl.style.color = ac;
    }
    MEDICINES.forEach((m,i)=>{
      const btn=$('dose'+i), count=h.medicines[m.id]||0;
      const cd=m.seconds && h.boostLeft>0 ? h.boostLeft : h.medicineCd;
      const label=m.label+(cd && count ? ' '+cd+'s' : '×'+count);
      setText(btn, label);
      const disabled=!count || cd>0;
      if (btn.disabled!==disabled) btn.disabled=disabled;
    });
    setText($('medBadge'), `药×${h.medkits}`);
    const kit = findUsableRepairKit(h.armorTier);
    setText($('quickArmor'), '修甲' + (kit ? '×' + save.repairKits[kit.id] : '×0'));
    $('squadHud').classList.toggle('hidden', !h.duo);
    if (h.duo) setText($('squadHud'), h.duo);
    if (h.heroDef) {
      setText($('skillBtnIcon'), h.heroDef.skillIcon || '🐳');
      setText($('skillBtnLabel'), (h.heroDef.skillName || '技能').slice(0, 2));
    }

    // 撤离读条横幅
    const exEl = $('extractBanner');
    if (h.extracting) {
      exEl.classList.remove('hidden');
      setText($('extractBannerText'), `🐳 正在撤离：${h.extractZoneName}（${h.extractLeft}s）`);
      $('extractBarFill').style.width = `${Math.min(100, h.extractPct * 100)}%`;
    } else {
      exEl.classList.add('hidden');
    }

    // 保险柜 3 秒长按开启读条横幅（屏幕上方中央，避免手指遮挡按钮看不到进度）
    const ulEl = $('unlockBanner');
    if (ulEl) {
      if (h.unlocking) {
        ulEl.classList.remove('hidden');
        const pct = Math.round(Math.min(100, Math.max(0, h.unlockRatio * 100)));
        setText($('unlockBannerText'), `🔐 正在开启${h.unlockName || '蓝鲸保险柜'} · ${h.unlockLeft}s（${pct}%）`);
        $('unlockBarFill').style.width = `${Math.max(4, pct)}%`;
      } else {
        ulEl.classList.add('hidden');
      }
    }
if(h.tide?.echo){PearlEcho.present(h.tide.echo);CourtFocusHUD.sync(h.tide.echo);}
const hint=$('courtExitHint');
hint.classList.toggle('hidden',!h.tide?.defeated||h.extracting||h.unlocking);
const tide=$('deepTideHud');
const ct=$('courtStatus'),mb=$('courtMusicRaid');
const co=$('courtOrder'),aid=h.tide?.aid;if(co){co.classList.toggle('hidden',!h.tide);if(h.tide)setText(co,(!aid?'':!aid.total?'四角未响应':aid.coming||aid.arrived?'援令 '+aid.total+' · 在途 '+aid.coming+' · 到场 '+aid.arrived:'援军已拦截')+(h.warnings?' · 预警开':' · 预警关'));}
if(mb)mb.classList.toggle('hidden',!h.tide);
if(ct){const q=h.tide?.shieldLock>0?'碎盾 · 暂停自然回盾 '+h.tide.shieldLock.toFixed(1)+'s':h.tide?.crown?'王珠潮膜':h.tide?.venom>0?'中毒':'';ct.classList.toggle('hidden',!q);if(q)setText(ct,q);}
if(tide){
const b=h.tide?.boss;tide.classList.toggle('hidden',!b);
if(b){setText($('deepTideHudName'),'潮冠人鱼女王 · '+b.phase);$('deepTideFill').style.width=(Math.max(0,b.hp/b.max)*100).toFixed(2)+'%';}
}
    const waveEl=$('cornWaveHud');
    if(waveEl){
      waveEl.classList.toggle('hidden',!h.corn);
      if(h.corn)setText(waveEl,'糯玉米 '+h.corn.patrols+'/'+CornValley.patrolCount+(h.corn.triggered?' · 增援 '+h.corn.reinforcements:' · 空降坪待触发'));
    }

    // 草丛隐匿状态提示胶囊
    const stEl = $('stealthPill');
    if (stEl) {
      if (h.inBush) {
        stEl.classList.remove('hidden');
        stEl.classList.toggle('exposed', !h.concealed);
setText(stEl, h.concealed ? (h.tide?'🫧 海草隐匿 · 怪物不可见':'🌿 草丛隐匿 · 怪物不可见') : `👁️ 动作暴露 · ${h.bushRevealLeft.toFixed(1)}s`);
      } else {
        stEl.classList.add('hidden');
      }
    }

    // 实时 FPS 监控胶囊（仅开启时更新）
    const fpEl = $('fpsPill');
    if (fpEl) {
      if (showFps) {
        fpEl.classList.remove('hidden');
        const fps = Number.isFinite(h.fps) ? h.fps : 60;
        setText(fpEl, fps + ' FPS');
        fpEl.classList.toggle('warn', fps >= 30 && fps < 50);
        fpEl.classList.toggle('bad', fps < 30);
      } else {
        fpEl.classList.add('hidden');
      }
    }

    // 技能冷却扇形遮罩
    const dashCdEl = $('dashCdOverlay');
    if (h.dashCd > 0) {
      const dashMax = 2.3 * (h.heroDef?.dashCdMult || 1);
      dashCdEl.style.setProperty('--cd-deg', (Math.min(1, h.dashCd / dashMax) * 360).toFixed(1) + 'deg');
      dashCdEl.classList.remove('hidden'); setText(dashCdEl, h.dashCd.toFixed(1));
    } else dashCdEl.classList.add('hidden');

    const skillCdEl = $('skillCdOverlay');
    if (h.skillCd > 0) {
      const skillMax = h.heroDef?.skillCd || 11;
      skillCdEl.style.setProperty('--cd-deg', (Math.min(1, h.skillCd / skillMax) * 360).toFixed(1) + 'deg');
      skillCdEl.classList.remove('hidden'); setText(skillCdEl, String(Math.ceil(h.skillCd)));
    } else skillCdEl.classList.add('hidden');

    // 附近有箱子时高亮搜刮按钮
    const interBtn = $('interactBtn');
    interBtn.classList.toggle('interact', (h.canInteract||h.canWingTouch||h.annexTouch||h.wreckTouch) && !h.unlocking);
    interBtn.classList.toggle('unlocking', !!h.unlocking);
    interBtn.style.setProperty('--unlock', (h.unlockRatio * 360) + 'deg');
    setText($('interactBtnLabel'), h.unlocking ? `${h.unlockLeft}s` : h.wreckTouch ? '绞盘' : h.locked ? '按住3s' : h.canInteract ? (h.courtShell?'拾取':'搜刮!') : (h.canWingTouch||h.annexTouch) ? '触碰' : '搜刮');
    setText($('autoAimBtn'), h.autoAim ? '锁敌：开' : '锁敌：关');

    if (bagModalOpen) renderBagModal(h);
  }

  // ==================== 搜刮容器抽屉 ====================
  function renderLootDrawer(c) {
    currentContainer = c;
    const drawer = $('lootDrawer');
    if (!c || c.items.length === 0) {
      drawer.classList.add('hidden');
      $('lootSlots').replaceChildren();
      return;
    }
    drawer.classList.remove('hidden');
const def = (c.courtVault&&CourtVault.meta(c)) || CONTAINER_TYPES[c.type] || CONTAINER_TYPES.crate;
    drawer.style.borderColor = def.accent || '';
    $('lootDrawerTitle').textContent = `${def.badge || '📦'} ${def.name} (${c.items.length})`;

    const allRevealedCount = c.items.filter(x => x.revealed).length;
    $('lootAllBtn').disabled = allRevealedCount === 0;
    $('lootAllBtn').onclick = () => RaidEngine.lootAllRevealed(c.id);

    const slots = $('lootSlots');
    const existing = new Map([...slots.children].map(el => [el.dataset.uid, el]));
    for (const it of c.items) {
      const prev = existing.get(it.uid);
      existing.delete(it.uid);
      if (prev && prev.dataset.ready === String(!!it.revealed)) continue;
      const tpl = document.createElement('template');
      tpl.innerHTML = lootSlotHTML(it);
      const card = tpl.content.firstElementChild;
      card.dataset.uid = it.uid;
      card.dataset.ready = !!it.revealed;
      if (prev) prev.replaceWith(card);
      else slots.append(card);
    }
    existing.forEach(el => el.remove());

    function lootSlotHTML(it) {
      if (!it.revealed) {
        return `
          <div class="loot-slot-card" id="slot_${it.uid}">
            <div class="spinner-box">
              <span class="spin-icon">🔎</span>
              <span>检索中</span>
              <div class="bar-track" style="width:88%;height:4.5px;background:#e2e8f0;">
                <div class="bar-fill bar-sh" id="prog_${it.uid}" style="width:${Math.round(it.revealProgress * 100)}%"></div>
              </div>
            </div>
          </div>
        `;
      }
      const rar = itemRarity(it), r = lootStyle(it);
      return `
        <div class="loot-slot-card ${rar}" style="background:${r.bg};border-color:${r.border || r.color};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:2px;">
            ${lootPicture(it,'slot')}
            <span class="loot-badge ${rar}" style="background:${r.color};font-size:9px;padding:1px 5px;">${gradeName(it,r)}</span>
          </div>
          <strong class="loot-name" style="font-size:10.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${QueenEdition.numberName(it)}">${it.name||""}</strong>${QueenEdition.serialBadge(it)}
          <div class="loot-val" style="font-size:10px;font-weight:900;">${adornmentValue(it)}</div>
          <div style="display:flex;gap:3px;margin-top:2px;">
            <button class="btn btn-sm btn-primary" style="flex:1;padding:2px 3px;font-size:10px;border-radius:7px;" onclick="RaidEngine.lootItemFromContainer('${c.id}','${it.uid}',false)">拿</button>
            <button class="btn btn-sm btn-gold" style="padding:2px 5px;font-size:10px;border-radius:7px;" title="存入安全箱" onclick="RaidEngine.lootItemFromContainer('${c.id}','${it.uid}',true)">🔒</button>
          </div>
        </div>
      `;
    }
  }

  function updateLootDrawerProgress(c) {
    if (!c) return;
    for (const it of c.items) {
      if (!it.revealed) {
        const bar = document.getElementById('prog_' + it.uid);
        if (bar) bar.style.width = `${Math.round(it.revealProgress * 100)}%`;
        break;
      }
    }
  }

  // ==================== 局内背包 & 安全箱管理 ====================
  function toggleBagModal() {
    bagModalOpen = !bagModalOpen;
    $('bagModal').classList.toggle('hidden', !bagModalOpen);
    if (bagModalOpen) {
      inventoryKey = equipmentKey = null;
      RaidEngine.closeOpenContainer();
      renderBagModal(RaidEngine.getHUDState());
    }
  }

  function quickArmor() {
    if (!RaidEngine.isRunning()) return;
    const h = RaidEngine.getHUDState();
    if (h.armorDurability >= h.armorMaxDurability) return showToast('护甲耐久已满', 'info', 1000);
    const kit = findUsableRepairKit(h.armorTier);
    if (!kit) return showToast('没有适用的修理包，请在商店补充', 'warn', 1400);
    repairInRaid('armor', kit.id);
    showToast('已修甲 · 消耗' + kit.name, 'good', 1200);
  }

  function repairInRaid(kind, kitId) {
    const kit = REPAIR_KITS.find(x => x.id === kitId);
    if (!kit || (save.repairKits[kitId] || 0) <= 0) return;
    const h = RaidEngine.getHUDState();
    if (!h) return;
    const tier = kind === 'weapon' ? h.weaponTier : h.armorTier;
    if (kit.maxTier < tier) {
      showToast(`该修理包最高修 ${kit.maxTier} 阶，当前装备为 ${tier} 阶！`, 'warn');
      return;
    }
    save.repairKits[kitId]--;
    RaidEngine.applyFieldRepair(kind, kit.repairAmount);
    persist();
    if (bagModalOpen) renderBagModal(RaidEngine.getHUDState());
  }

  let equipmentKey, inventoryKey;
  function renderBagModal(h) {
    if (!h) return;
    const wKit = findUsableRepairKit(h.weaponTier || 1);
    const aKit = findUsableRepairKit(h.armorTier || 1);
const gear = [h.weaponDurability, h.armorDurability, wKit?.id, aKit?.id,h.accessoryId,h.adornmentSpent].join('/');
    if (gear !== equipmentKey) {
      equipmentKey = gear;
$('bagEquipment').innerHTML = `${typeof CourtAdornment!=='undefined'&&h.accessoryId?'<p id="adornmentReadout">饰品 · '+adornmentName(h.accessoryId)+(h.accessoryId===CourtAdornment.queen?(h.adornmentSpent?' · 本局已触发':' · 就绪'):'')+'</p>':''}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px;">
        <div style="padding:8px 10px;border-radius:12px;border:2px solid var(--ink);background:#f8fafc;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;">
            <span>${h.weaponIcon} ${h.weaponName} (${h.weaponTier}阶)</span>
            <span>${h.weaponDurability}/${h.weaponMaxDurability}</span>
          </div>
          ${wKit && h.weaponDurability < h.weaponMaxDurability
            ? `<button class="btn btn-sm btn-green" style="width:100%;margin-top:5px;" onclick="App.repairInRaid('weapon','${wKit.id}')">🔧 用${wKit.name}(+${wKit.repairAmount})</button>`
            : `<div style="font-size:11px;color:#64748b;margin-top:4px;">${h.weaponDurability >= h.weaponMaxDurability ? '耐久满格' : '无可用同阶修理包'}</div>`}
        </div>
        <div style="padding:8px 10px;border-radius:12px;border:2px solid var(--ink);background:#f8fafc;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;">
            <span>🛡️ ${h.armorName} (${h.armorTier}阶)</span>
            <span>${h.armorDurability}/${h.armorMaxDurability}</span>
          </div>
          ${aKit && h.armorDurability < h.armorMaxDurability
            ? `<button class="btn btn-sm btn-green" style="width:100%;margin-top:5px;" onclick="App.repairInRaid('armor','${aKit.id}')">🔧 用${aKit.name}(+${aKit.repairAmount})</button>`
            : `<div style="font-size:11px;color:#64748b;margin-top:4px;">${h.armorDurability >= h.armorMaxDurability ? '耐久满格' : '无可用同阶修理包'}</div>`}
        </div>
      </div>

      `;
    }
    // 战斗 HUD 和装备会独立刷新，保持按下的物品按钮直到触摸结束。
    const key = h.safe.map(i => i.uid).join(',') + '/' + h.bag.map(i => i.uid).join(',');
    if (key === inventoryKey) return;
    inventoryKey = key;
    $('bagModalBody').innerHTML = `
      <div class="section-h">
        <span>🔒 安全箱（${h.safeCount}/${h.safeSlots} · ${h.safe.some(it=>QueenEdition.is(it)||isDusk(it))?'专属物须撤离':'阵亡绝不掉落'} · ${formatMoney(h.safeValue)}）</span>
      </div>
      ${h.safe.length === 0 ? '<div style="font-size:12px;color:#64748b;padding:8px 0;">还没有放入安全箱的宝贝，快把最贵的大金大红锁进来！</div>' : `
        <div class="item-grid">
          ${h.safe.map(it => {
            const rar = itemRarity(it), r = lootStyle(it);
            return `
              <div class="loot-tile ${rar}" style="background:${r.bg};border-color:${r.border || r.color};">
                <div style="display:flex;justify-content:space-between;">${lootPicture(it)}<span class="loot-badge ${rar}" style="background:${r.color}">${gradeName(it,r)}</span></div>
                <strong class="loot-name" style="font-size:12px;">${it.name||""}</strong>${QueenEdition.serialBadge(it)}
                <div class="loot-val" style="font-size:11.5px;font-weight:900;">${adornmentValue(it)}</div>
                <button class="btn btn-sm" onclick="RaidEngine.moveBagSafe('${it.uid}',true)">移回背包</button>
              </div>
            `;
          }).join('')}
        </div>
      `}

      <div class="section-h" style="margin-top:14px;">
        <span>🎒 普通背包（${h.bagCount}/${h.bagSlots} · 撤离成功带回）</span>
      </div>
      ${h.bag.length === 0 ? '<div style="font-size:12px;color:#64748b;padding:8px 0;">背包空空如也～</div>' : `
        <div class="item-grid">
          ${h.bag.map(it => {
            const rar = itemRarity(it), r = lootStyle(it);
            return `
              <div class="loot-tile ${rar}" style="background:${r.bg};border-color:${r.border || r.color};">
                <div style="display:flex;justify-content:space-between;">${lootPicture(it)}<span class="loot-badge ${rar}" style="background:${r.color}">${gradeName(it,r)}</span></div>
                <strong class="loot-name" style="font-size:12px;">${it.name||""}</strong>${QueenEdition.serialBadge(it)}
                <div class="loot-val" style="font-size:11.5px;font-weight:900;">${adornmentValue(it)}</div>
                <div style="display:flex;gap:4px;">
                  <button class="btn btn-sm btn-gold" style="flex:1;" onclick="RaidEngine.moveBagSafe('${it.uid}',false)">存入安全箱</button>
                  ${isDusk(it)?duskDrop(it):`<button class="btn btn-sm btn-pink" onclick="RaidEngine.dropItem('${it.uid}',false)">丢弃</button>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  // ==================== 撤离结算 ====================
  function handleRaidEnd(res) {
    const attempt=activeAttempt?.raidSeed===res.raidSeed?activeAttempt:null;
    retryPlan=attempt&&!attempt.online&&!res.duo?attempt:null;
    activeAttempt=null;
    paintRaidReconnect({inRoom:false});
    const freshIds=new Set(res.keptItems.filter(it=>!save.discovered.includes(it.id)).map(it=>it.id));
    const highlights=[...res.keptItems].sort((a,b)=>b.value-a.value).slice(0,3);
    const lootCards=(items,showFirst=true)=>{
      const badgeIds=new Set();
      return items.map(it=>{
      const rar=itemRarity(it),r=lootStyle(it);
      const fresh=showFirst&&freshIds.has(it.id)&&!badgeIds.has(it.id);
      if(fresh)badgeIds.add(it.id);
      return `<div class="loot-tile ${rar}" style="background:${r.bg};border-color:${r.border||r.color};">
        <div class="result-loot-art">${lootPicture(it)}<span class="loot-badge ${rar}" style="background:${r.color}">${gradeName(it,r)}</span></div>
        <strong class="loot-name">${nameText(QueenEdition.numberName(it))}</strong>
        <small>${formatMoney(it.value)}${fresh?' <b class="result-new">首次带回</b>':''}</small>
      </div>`;
      }).join('');
    };
    $('toastWrap')?.replaceChildren();
    $('raid-entry-toast')?.replaceChildren();

    if (hudEditing) closeHudCustomizer(false);
    bagModalOpen = false;
    $('bagModal').classList.add('hidden');
const court=res.mapDef?.id==='deep_tide';
    if (res.duo) DuoQueue.finish();
    const previous=Honors.earned(save);
    Honors.record(save,res);
    save.stats.raids++;
    save.stats.kills += res.kills;
    if (res.success) save.stats.extracts++;
    if (res.totalValue > save.stats.bestRun) save.stats.bestRun = res.totalValue;

    // 同步局内武器与防具损耗后的剩余耐久度
    if (res.weaponId && typeof res.weaponDurability === 'number') {
      save.weaponDurability[res.weaponId] = Math.max(0, res.weaponDurability);
    }
    if (res.armorId && typeof res.armorDurability === 'number') {
      save.armorDurability[res.armorId] = Math.max(0, res.armorDurability);
    }

    Net.sendHello(true);
    // 带回的物品全部入库并点亮图鉴
    let hasMythic = false;
    let hasPrismatic = false;
    res.keptItems.forEach(it => {
      const rar = itemRarity(it);
      save.stash.push({ ...it, rarity: rar, uid: "stash_" + Date.now() + "_" + save.stash.length });
      if (rar === 'prismatic') hasPrismatic = true;
      else if (rar === 'mythic') hasMythic = true;
      if (!save.discovered.includes(it.id)) save.discovered.push(it.id);
    });

    // 若失败且资金见底，发放鲸鱼娘低保安慰金
    let reliefBonus = 0;
    if (!res.success && save.money < 5000 && res.totalValue < 5000) {
      reliefBonus = 6000;
      save.money += reliefBonus;
    }

    mascotMood = res.success ? (hasPrismatic || hasMythic || res.totalValue >= 500000 ? 'sparkle' : 'cheer') : 'worried';
    mascotLine = res.success
      ? WHALE_LINES.victory[Math.floor(Math.random() * WHALE_LINES.victory.length)]
      : WHALE_LINES.defeat[Math.floor(Math.random() * WHALE_LINES.defeat.length)];

    persist();

    const receipt=court?CourtAccount.finish(res):null;
    const awards=Honors.earned(save).filter(g=>!previous.includes(g));
    if((receipt||awards.some(g=>g.top)) && Cloud.getSession().loggedIn){
      clearTimeout(cloudSyncTimer);
      uploadLocalSave().then(()=>{if(awards.some(g=>g.top))announceEntry()}).catch(()=>showToast(receipt?'请同步云档后确认王廷奖励':'请同步云档以启用全服公告','warn'));
    }
    // 显示结算弹窗
    const isMillion = res.totalValue >= 1000000;
    const resultKit=retryPlan?retryProvision(retryPlan):null;
    const voluntaryRetreat=res.outcome==='retreated';
    $('resultModalBody').innerHTML = `
      ${awards.length?`<div class="ocean-panel">🏆 新成就 · ${awards.map(g=>g.name).join('、')}</div>`:''}
      <div class="result-header ${res.success ? 'win' : voluntaryRetreat ? 'retreated' : 'lose'}">
        <div class="result-portrait" data-skin="${save.equipped.skinId}" data-mood="${mascotMood}">${Art.renderWhalePortraitSVG(save.equipped.skinId, mascotMood)}</div>
        <div style="flex:1;">
          <div id="resultTitle" class="result-title">
            ${res.success ? '撤离成功' : voluntaryRetreat ? '已主动撤退' : '撤离失败'}
          </div>
          <div class="result-reason">${res.reason}</div>
          <div class="result-value">
            带回总值：${formatMoney(res.totalValue)}
          </div>
          ${isMillion ? '<span class="million-stamp">🏆 百万撤离达成！</span>' : ''}
          ${hasMythic ? '<span class="million-stamp mythic-stamp" style="margin-left:6px;">🔥 大红秘宝入库！</span>' : ''}
          ${hasPrismatic ? '<span class="million-stamp prismatic-stamp" style="margin-left:6px;">🌈 幻彩至宝入库！</span>' : ''}
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <span class="pill">🗺️ ${res.mapDef.name}</span>
        <span class="pill">${res.warnings?`预警开启 · 爆率 ×${WARNING_DROP_RATE}`:'预警关闭 · 正常爆率'}</span>
        ${res.diffDef ? `<span class="pill" style="background:${res.diffDef.bg};color:${res.diffDef.color};border-color:${res.diffDef.color};">${res.diffDef.icon} ${court?res.diffDef.name:res.diffDef.name+"难度"}</span>` : ''}
        <span class="pill">🎯 击败怪物：${res.kills}</span>
        ${res.duo ? `<span class="pill">${res.duo}</span>` : ''}
        <span class="pill">⏱️ 用时：${res.timeUsed}秒</span>
        ${res.bossKilled ? '<span class="pill" style="background:#fef2f2;color:#b91c1c;">👑 '+(court?'击败人鱼女王':'击破利维坦')+'</span>' : ''}
${court?'<span class="pill">破域 '+res.courtCleared+'/4</span>':''}
${receipt?'<span id="courtReceipt" class="pill" data-run="'+receipt+'">正在确认王廷奖励…</span>':''}
        ${reliefBonus ? `<span class="pill" style="background:#ecfdf5;color:#047857;">🐳 汐鲸低保 +${formatMoney(reliefBonus)}</span>` : ''}
      </div>

      <section class="raid-highlights">
        <div class="section-h"><span>本局亮点</span><small>已入库 ${res.keptItems.length} 件</small></div>
        ${highlights.length?`<div class="result-loot-grid">${lootCards(highlights)}</div>`:'<p>本次未带回战利品。</p>'}
        ${res.keptItems.length>0?`<details class="result-stash-list"><summary>查看全部入库战利品</summary><div class="item-grid">${lootCards(res.keptItems)}</div></details>`:''}
      </section>

      ${res.lostItems.length > 0 ? `
        <details class="result-lost-list">
          <summary>遗失 ${res.lostItems.length} 件 · ${formatMoney(res.lostValue)}</summary>
          <div class="item-grid">${lootCards(res.lostItems,false)}</div>
        </details>
      ` : ''}
    `;
    $('resultModalBody').scrollTop=0;
    $('resultModalActions').innerHTML = `
      <div class="result-next">
        ${resultKit?`<p class="result-prep${resultKit.blocked?' blocked':''}">${resultKit.blocked||resultKit.note.join('；')||'沿用本局海域、难度与配装。'}</p>`:''}
        <div class="result-next-actions">
          <button class="btn" onclick="App.returnLobby()">返回基地</button>
          ${res.keptItems.length?`<button class="btn" onclick="App.leaveResult('museum')">去收藏室</button>`:''}
          ${resultKit?`<button class="btn btn-primary" id="retryLastRaidBtn" onclick="${resultKit.blocked?"App.leaveResult('shop')":"App.retryLastRaid()"}">${resultKit.blocked?'去整备':'一键再战'}</button>`:
          `<button class="btn btn-primary" onclick="App.leaveResult('coop')">返回联机厅</button>`}
        </div>
      </div>
    `;
    $('resultModal').classList.remove('hidden');
    if (!Cloud.getSession().loggedIn) {
      const t=trial.read();
      if (trialWithdrawal || t.expired || t.failed) showTrialGate(t,trialWithdrawal);
    }
  }
function openQueenEdition(dest){
if(RaidEngine.isRunning()||RaidEngine.isSettling())return;

returnLobby();PearlEcho.menu();setTab(dest==='stash'?'stash':'museum');
}
  function courtControls(on){
    const box=$('courtQuickSettings'),buttons=$('courtQuickPanel');
    if(!box)return;
    box.open=false;box.hidden=false;
    if(buttons&&buttons.parentNode!==box)box.append(buttons);
    if($('hudEditRaidBtn'))$('hudEditRaidBtn').textContent='按键';
  }
  let lobbyResultIdleTimer;
  function returnLobby() {
    const fromResult = !$('resultModal').classList.contains('hidden');
    const resultMood = mascotMood;
    const resultSkin = save.equipped.skinId;
    if (fromResult) {
      clearTimeout(lobbyResultIdleTimer);
      lobbyResultIdleTimer = setTimeout(() => {
        if (mascotMood !== resultMood || save.equipped.skinId !== resultSkin ||
            !$('resultModal').classList.contains('hidden')) return;
        mascotMood = 'default';
        if (!$('lobbyView').classList.contains('hidden')) renderLobbyMascot(getCurrentHero());
      }, 1900);
    }
    courtControls(false);
    Music.play("harbor");
    SFX.uiClick();
    if (typeof Presence !== 'undefined' && Presence.pulse) Presence.pulse(false);
    if (typeof Net !== 'undefined') {
      if (Net.startHall) Net.startHall();
      if (Net.getStatus().inRoom) {
        Net.sendHello(true);
        if (Net.announceHall) Net.announceHall();
      }
    }
PearlEcho.menu();$('courtQuickSettings').open=false;CourtFocusHUD.sync(null);
$('raidView').classList.remove('courtComfort','court-focus-on');
    renderLobby();
  }

  function paintRaidReconnect(st){
    const el=$('raidReconnectStatus');if(!el)return;
    const peers=(st.peers||[]).filter(p=>p.reconnecting);
    const show=st.inRoom&&RaidEngine.isRunning()&&(st.reconnecting||peers.length>0);
    el.hidden=!show;
    if(show)setText(el,st.reconnecting?'联机重连中 · 对局计时继续':peers.length+' 名队友正在重连 · 对局继续');
  }
  function toggleRaidView(){
    const wide=RaidEngine.toggleWideView(),btn=$('raidViewBtn');
    btn.textContent=wide?'视野：宽':'视野：标准';
    btn.setAttribute('aria-pressed',String(wide));
  }

  let landscapeWanted = false;

  function syncViewportLayout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const nativeLandscape = w > h;
    const useVirtual = landscapeWanted && !nativeLandscape;
    const isCompactLandscape = useVirtual || (nativeLandscape && h <= 560);

    document.body.classList.toggle('virtual-landscape', useVirtual);
    document.body.classList.toggle('compact-landscape', isCompactLandscape);

    if (useVirtual) {
      document.documentElement.style.setProperty('--app-w', h + 'px');
      document.documentElement.style.setProperty('--app-h', w + 'px');
    } else {
      document.documentElement.style.removeProperty('--app-w');
      document.documentElement.style.removeProperty('--app-h');
    }

    const activeLandscape = useVirtual || (landscapeWanted && nativeLandscape);
    const lb = $('landscapeLobbyBtn');
    const rb = $('landscapeRaidBtn');
    if (lb) {
      lb.textContent = activeLandscape ? '📱 退出横屏' : '📱 横屏';
      lb.setAttribute('aria-pressed',String(activeLandscape));
    }
    if (rb) rb.textContent = activeLandscape ? '竖屏' : '横屏';

    if (typeof RaidEngine !== 'undefined' && RaidEngine.resize) {
      RaidEngine.resize();
    }
    applyHudLayout(hudEditing && hudDraft ? hudDraft : save.hudLayout);
    if (hudEditing) refreshHudEditUI();
  }

  let hudEditing = false;
  let hudDraft = null;
  let hudSelectedKey = null;
  let hudOpenedFromLobby = false;
  let hudPanelCollapsed = false;
  let hudDrag = null;

  function currentHudOrientation() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return 'portrait';
    const compactLand = document.body?.classList.contains('compact-landscape');
    return (compactLand || window.innerWidth > window.innerHeight) ? 'landscape' : 'portrait';
  }

  function toAppPoint(clientX, clientY) {
    if (document.body?.classList.contains('virtual-landscape')) {
      return { x: clientY, y: window.innerWidth - clientX };
    }
    return { x: clientX, y: clientY };
  }

  function getAppBox() {
    if (document.body?.classList.contains('virtual-landscape')) {
      return { w: window.innerHeight, h: window.innerWidth };
    }
    return { w: window.innerWidth, h: window.innerHeight };
  }

  function getBtnBoundsInApp(el) {
    const r = el.getBoundingClientRect();
    if (document.body?.classList.contains('virtual-landscape')) {
      return {
        left: r.top,
        top: window.innerWidth - r.right,
        right: r.bottom,
        bottom: window.innerWidth - r.left,
      };
    }
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }

  function applyHudLayout(rawLayout = save.hudLayout) {
    const h = normalizeHudLayout(rawLayout);
    const bottom = $('hudBottom');
    if (bottom) {
      bottom.style.setProperty('--hud-alpha', String(h.opacity));
      bottom.classList.toggle('hud-mirror', !!h.mirror);
    }
    if (typeof RaidEngine !== 'undefined' && RaidEngine.setSwapStick) {
      RaidEngine.setSwapStick(!!h.swapStick);
    }
    const orientMap = h[currentHudOrientation()] || {};
    for (const [key, meta] of Object.entries(HUD_BTNS)) {
      const el = $(meta.id);
      if (!el) continue;
      const c = orientMap[key] || { dx: 0, dy: 0, s: 1, hidden: false };
      el.style.setProperty('--bx', (c.dx || 0) + 'px');
      el.style.setProperty('--by', (c.dy || 0) + 'px');
      el.style.setProperty('--bs', String(c.s || 1));
      if (c.hidden && !meta.required) el.setAttribute('data-hud-hidden', '1');
      else el.removeAttribute('data-hud-hidden');
      el.classList.toggle('hud-selected', hudEditing && hudSelectedKey === key);
    }
  }

  function ensureDraftEntry(key) {
    const orient = currentHudOrientation();
    if (!hudDraft[orient][key]) {
      hudDraft[orient][key] = { dx: 0, dy: 0, s: 1, hidden: false };
    }
    return hudDraft[orient][key];
  }

  function refreshHudEditUI() {
    if (!hudEditing || !hudDraft) return;
    const orient = currentHudOrientation();
    const title = $('hudEditTitle');
    if (title) title.textContent = `🎛️ 自定义战斗按键（${orient === 'landscape' ? '横屏' : '竖屏'}）`;

    const mirrorBtn = $('hudMirrorBtn');
    if (mirrorBtn) {
      mirrorBtn.textContent = `左右镜像：${hudDraft.mirror ? '开' : '关'}`;
      mirrorBtn.classList.toggle('btn-primary', !!hudDraft.mirror);
    }
    const swapBtn = $('hudSwapStickBtn');
    if (swapBtn) {
      swapBtn.textContent = hudDraft.swapStick ? '摇杆：右移左瞄' : '摇杆：左移右瞄';
      swapBtn.classList.toggle('btn-primary', !!hudDraft.swapStick);
    }
    const zL = $('hudZoneLeft'), zR = $('hudZoneRight');
    if (zL && zR) {
      zL.textContent = hudDraft.swapStick ? '🎯 左半屏：瞄准摇杆区' : '🕹️ 左半屏：移动摇杆区';
      zR.textContent = hudDraft.swapStick ? '🕹️ 右半屏：移动摇杆区' : '🎯 右半屏：瞄准摇杆区';
    }

    const go = $('hudGlobalOpacity'), gov = $('hudGlobalOpacityVal');
    if (go && gov) {
      const pct = Math.round(hudDraft.opacity * 100);
      go.value = String(pct);
      gov.textContent = pct + '%';
    }

    const picker = $('hudBtnPicker');
    if (picker) {
      picker.innerHTML = Object.entries(HUD_BTNS).map(([key, meta]) => {
        const c = hudDraft[orient][key] || { dx: 0, dy: 0, s: 1, hidden: false };
        const pct = Math.round((c.s || 1) * 100);
        const badge = c.hidden ? '<small>隐</small>' : (pct !== 100 ? `<small>${pct}%</small>` : '');
        const cls = `hud-pick-chip${hudSelectedKey === key ? ' active' : ''}${c.hidden ? ' is-hidden' : ''}`;
        return `<button type="button" class="${cls}" onclick="App.selectHudBtn('${key}')">${meta.short}${badge}</button>`;
      }).join('');
    }

    const hasHidden = Object.values(hudDraft[orient] || {}).some(v => v && v.hidden);
    const showAllBtn = $('hudShowAllBtn');
    if (showAllBtn) showAllBtn.classList.toggle('hidden', !hasHidden);

    const selName = $('hudSelName');
    const selCtrl = $('hudSelControls');
    if (!hudSelectedKey || !HUD_BTNS[hudSelectedKey]) {
      if (selName) selName.textContent = '拖动按键改位置，轻点按键调大小';
      if (selCtrl) selCtrl.classList.add('hidden');
      return;
    }
    const meta = HUD_BTNS[hudSelectedKey];
    const cfg = hudDraft[orient][hudSelectedKey] || { dx: 0, dy: 0, s: 1, hidden: false };
    const pct = Math.round((cfg.s || 1) * 100);
    const posNote = (cfg.dx || cfg.dy) ? ` · 偏移(${cfg.dx || 0},${cfg.dy || 0})` : '';
    if (selName) selName.textContent = `已选中：${meta.label} · ${pct}%${posNote}${meta.required ? ' · 核心必留' : (cfg.hidden ? ' · 已隐藏' : '')}`;
    if (selCtrl) selCtrl.classList.remove('hidden');
    const bs = $('hudBtnScale'), bsv = $('hudBtnScaleVal');
    if (bs && bsv) {
      bs.value = String(pct);
      bsv.textContent = pct + '%';
    }
    const hideBtn = $('hudBtnHideToggle');
    if (hideBtn) {
      hideBtn.disabled = !!meta.required;
      hideBtn.textContent = meta.required ? '不可隐藏' : (cfg.hidden ? '👁️ 显示' : '🙈 隐藏');
      hideBtn.classList.toggle('btn-gold', !!cfg.hidden);
    }
  }

  function openHudCustomizer() {
    SFX.uiClick();
    if (hudEditing) return;
    hudEditing = true;
    hudDraft = normalizeHudLayout(save.hudLayout);
    hudSelectedKey = 'fire';
    hudPanelCollapsed = false;
    hudOpenedFromLobby = !RaidEngine.isRunning();
    if (typeof RaidEngine !== 'undefined') {
      RaidEngine.setTouchFire?.(false);
      RaidEngine.closeOpenContainer?.();
    }
    if (bagModalOpen) {
      bagModalOpen = false;
      $('bagModal')?.classList.add('hidden');
    }

    const rv = $('raidView');
    if (hudOpenedFromLobby) {
      $('lobbyView')?.classList.add('hidden');
      rv?.classList.remove('hidden');
      rv?.classList.add('preview-bg');
    }
    rv?.classList.add('hud-editing');
    $('hudEditOverlay')?.classList.remove('hidden');
    $('hudEditPanel')?.classList.remove('collapsed');
    const colBtn = $('hudEditCollapseBtn');
    if (colBtn) colBtn.textContent = '收起';

    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function closeHudCustomizer(commit) {
    if (!hudEditing) return;
    SFX.uiClick();
    if (commit && hudDraft) {
      save.hudLayout = normalizeHudLayout(hudDraft);
      persist();
      showToast('✅ 战斗按键布局已保存！', 'good', 1800);
    }
    hudEditing = false;
    hudDraft = null;
    hudSelectedKey = null;
    hudDrag = null;

    const rv = $('raidView');
    rv?.classList.remove('hud-editing', 'preview-bg');
    $('hudEditOverlay')?.classList.add('hidden');
    applyHudLayout(save.hudLayout);

    if (hudOpenedFromLobby && !RaidEngine.isRunning()) {
      rv?.classList.add('hidden');
      $('lobbyView')?.classList.remove('hidden');
      renderLobby();
    }
    hudOpenedFromLobby = false;
  }

  function toggleHudPanelCollapse() {
    hudPanelCollapsed = !hudPanelCollapsed;
    $('hudEditPanel')?.classList.toggle('collapsed', hudPanelCollapsed);
    const btn = $('hudEditCollapseBtn');
    if (btn) btn.textContent = hudPanelCollapsed ? '展开面板' : '收起';
  }

  function selectHudBtn(key) {
    if (!hudEditing || !hudDraft || !HUD_BTNS[key]) return;
    SFX.uiClick();
    hudSelectedKey = key;
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function resetHudLayout() {
    if (!hudEditing || !hudDraft) return;
    SFX.uiClick();
    const orient = currentHudOrientation();
    hudDraft[orient] = {};
    hudDraft.mirror = false;
    hudDraft.swapStick = false;
    hudDraft.opacity = 0.92;
    applyHudLayout(hudDraft);
    refreshHudEditUI();
    showToast(`↺ 已重置${orient === 'landscape' ? '横屏' : '竖屏'}按键布局`, 'info', 1400);
  }

  function applyHudPreset(name) {
    if (!hudEditing || !hudDraft) return;
    SFX.uiClick();
    const orient = currentHudOrientation();
    hudDraft[orient] = {};
    if (name === 'default') {
      hudDraft.mirror = false;
      hudDraft.swapStick = false;
      hudDraft.opacity = 0.92;
    } else if (name === 'mirror') {
      hudDraft.mirror = true;
      hudDraft.swapStick = true;
      hudDraft.opacity = 0.92;
    } else if (name === 'large') {
      hudDraft.opacity = 0.95;
      const presetSizes = {
        fire: 1.25, skill: 1.15, dash: 1.15, interact: 1.15,
        heal: 1.1, reload: 1.05, dose: 1.05, bag: 1.05, armor: 1.05,
      };
      for (const [k, s] of Object.entries(presetSizes)) {
        hudDraft[orient][k] = { dx: 0, dy: 0, s, hidden: false };
      }
    }
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function toggleHudFlag(flag) {
    if (!hudEditing || !hudDraft) return;
    SFX.uiClick();
    hudDraft[flag] = !hudDraft[flag];
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function setHudGlobal(key, val) {
    if (!hudEditing || !hudDraft) return;
    if (key !== 'opacity') return;
    hudDraft[key] = Number(val);
    hudDraft = normalizeHudLayout(hudDraft);
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function setSelectedHudScale(val) {
    if (!hudEditing || !hudDraft || !hudSelectedKey) return;
    const c = ensureDraftEntry(hudSelectedKey);
    c.s = Math.max(0.65, Math.min(1.6, Math.round(Number(val) * 20) / 20));
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function stepSelectedHudScale(delta) {
    if (!hudEditing || !hudDraft || !hudSelectedKey) return;
    SFX.uiClick();
    const c = ensureDraftEntry(hudSelectedKey);
    const next = Math.max(0.65, Math.min(1.6, Math.round(((c.s || 1) + Number(delta)) * 20) / 20));
    c.s = next;
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function toggleSelectedHudHidden() {
    if (!hudEditing || !hudDraft || !hudSelectedKey) return;
    const meta = HUD_BTNS[hudSelectedKey];
    if (!meta || meta.required) return;
    SFX.uiClick();
    const c = ensureDraftEntry(hudSelectedKey);
    c.hidden = !c.hidden;
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function showAllHudButtons() {
    if (!hudEditing || !hudDraft) return;
    SFX.uiClick();
    const orient = currentHudOrientation();
    for (const c of Object.values(hudDraft[orient] || {})) {
      if (c) c.hidden = false;
    }
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function resetSelectedHudBtn() {
    if (!hudEditing || !hudDraft || !hudSelectedKey) return;
    SFX.uiClick();
    delete hudDraft[currentHudOrientation()][hudSelectedKey];
    applyHudLayout(hudDraft);
    refreshHudEditUI();
  }

  function bindHudEditorDrag() {
    const bottom = $('hudBottom');
    if (!bottom) return;

    const blockInEdit = (e) => {
      if (!hudEditing) return;
      if (e.target.closest('[data-hud-btn]')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    bottom.addEventListener('touchstart', blockInEdit, { capture: true, passive: false });
    bottom.addEventListener('mousedown', blockInEdit, true);
    bottom.addEventListener('click', blockInEdit, true);

    bottom.addEventListener('pointerdown', (e) => {
      if (!hudEditing) return;
      const btnEl = e.target.closest('[data-hud-btn]');
      if (!btnEl) return;
      const key = btnEl.dataset.hudBtn;
      if (!HUD_BTNS[key]) return;
      e.preventDefault();
      e.stopPropagation();

      hudSelectedKey = key;
      const c = ensureDraftEntry(key);
      const origDx = c.dx || 0;
      const origDy = c.dy || 0;
      const bounds = getBtnBoundsInApp(btnEl);
      const box = getAppBox();
      const margin = 6;
      hudDrag = {
        pointerId: e.pointerId,
        key,
        el: btnEl,
        start: toAppPoint(e.clientX, e.clientY),
        origDx,
        origDy,
        minDx: Math.round(origDx + (margin - bounds.left)),
        maxDx: Math.round(origDx + (box.w - margin - bounds.right)),
        minDy: Math.round(origDy + (margin - bounds.top)),
        maxDy: Math.round(origDy + (box.h - margin - bounds.bottom)),
      };
      btnEl.classList.add('hud-dragging');
      try { btnEl.setPointerCapture(e.pointerId); } catch {}
      applyHudLayout(hudDraft);
      refreshHudEditUI();
    }, true);

    const onMove = (e) => {
      if (!hudEditing || !hudDrag || e.pointerId !== hudDrag.pointerId) return;
      e.preventDefault();
      const pt = toAppPoint(e.clientX, e.clientY);
      const rawDx = Math.round(hudDrag.origDx + (pt.x - hudDrag.start.x));
      const rawDy = Math.round(hudDrag.origDy + (pt.y - hudDrag.start.y));
      const c = ensureDraftEntry(hudDrag.key);
      c.dx = Math.max(hudDrag.minDx, Math.min(hudDrag.maxDx, rawDx));
      c.dy = Math.max(hudDrag.minDy, Math.min(hudDrag.maxDy, rawDy));
      hudDrag.el.style.setProperty('--bx', c.dx + 'px');
      hudDrag.el.style.setProperty('--by', c.dy + 'px');
    };
    const onEnd = (e) => {
      if (!hudDrag || e.pointerId !== hudDrag.pointerId) return;
      hudDrag.el.classList.remove('hud-dragging');
      try { hudDrag.el.releasePointerCapture(e.pointerId); } catch {}
      hudDrag = null;
      refreshHudEditUI();
    };
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('keydown', (e) => {
      if (hudEditing && e.key === 'Escape') closeHudCustomizer(false);
    });
  }

  async function toggleLandscape() {
    SFX.uiClick();
    landscapeWanted = !landscapeWanted;

    if (landscapeWanted) {
      // 优先尝试系统全屏 + 原生横屏锁定；若手机开了竖屏锁或浏览器不支持，自动回退为 90° 虚拟横屏
      try {
        const el = document.documentElement;
        if (!document.fullscreenElement && el.requestFullscreen) {
          await el.requestFullscreen().catch(() => {});
        }
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape').catch(() => {});
        }
      } catch {}
      syncViewportLayout();
      setTimeout(syncViewportLayout, 180);
      showToast('📱 已开启横屏模式！左右双摇杆视野更开阔～', 'info', 2000);
    } else {
      try {
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen().catch(() => {});
        }
      } catch {}
      syncViewportLayout();
      setTimeout(syncViewportLayout, 180);
      showToast('📱 已切回默认方向', 'info', 1600);
    }
  }

  function syncAudioSettings() {
    const m = SFX.isMuted(), btn = $('muteLobbyBtn');
    if (btn) {
      setText(btn, m ? '🔇 已静音' : '🔊 声音开启');
      btn.setAttribute('aria-pressed',String(m));
    }
    const rm = $('muteRaidBtn');
    if (rm) setText(rm, m ? '已静音' : '静音');
  }

  function toggleMute() {
    const m = SFX.toggleMute();
    if (!m) SFX.uiClick();
    syncAudioSettings();
  }

  function openLobbySettings() {
    const dlg = $('settingsDialog');
    if (!dlg || dlg.open || RaidEngine.isRunning()) return;
    SFX.uiClick();
    applyPerfUI();
    syncAudioSettings();
    setText($('settingsHudSummary'),hudLayoutSummary());
    dlg.showModal();
  }

  function canReturnToHub() {
    if (localCloudBusy() || Cloud.getSession().syncing) {
      showToast('正在处理存档或结算，请稍候再返回。','info');return false;
    }
    if (DuoQueue.busy() || Net.getStatus().inRoom) {
      showToast('请先退出联机房间或取消匹配，再返回鲸渊。','info');return false;
    }
    if (localSyncConflict || localSyncDirty)
      return confirm('本机还有未同步的进度。返回不会上传或替换云档；下次进入前请先核对两份进度。现在返回吗？');
    return true;
  }

  function init() {
    const hubReturn=$('hubReturnLink');
    if(hubReturn && window===window.top &&
      (location.origin==='https://xiaomo72.cc.cd'||location.hostname==='127.0.0.1'))hubReturn.hidden=false;
    bindEclipse();
    Music.init();
    if(window===window.top)void CourtAccount.retry();
    trial=createGuestTrial();
    bindTrial();
    window.addEventListener('online',retryDirtyCloud);
    window.addEventListener('storage',e=>{
      if(Cloud.getSession().loggedIn&&((e.key===localSaveKey()&&e.newValue!==localDiskVersion)||(e.key==='whale_cloud_cfg_v1'&&Cloud.sessionChanged?.()))){
        markLocalConflict(JSON.stringify(save));
        paintSyncLine();
      }
    });
    syncAudioSettings();
    renderBulletin();
    const account=Cloud.getSession();
    const initialDc=currentDiscordProfile();
    const initialName=displayNickname((initialDc&&initialDc.discordName)||save.nickname,account.loggedIn?account.username:Net.myName);
    if (initialName!==Net.myName) Net.setName(initialName);
    if (account.loggedIn && window === window.top && Cloud.refreshDiscordProfile) {
      Cloud.refreshDiscordProfile().then(dc => {
        if (!dc) return;
        const dcName = dc.discordName ? displayNickname(dc.discordName, account.username) : '';
        if (dcName && dcName !== Net.myName && !save.nickname) Net.setName(dcName);
        if (!RaidEngine.isRunning()) renderLobby();
      }).catch(() => {});
    }
    // A secondary touch during a joystick drag usually has no synthetic click.
    // Cancel only this button's native tap and reuse its keyboard/mouse handler.
    for(const id of ['dose0','dose1','dose2','healBtn','dashBtn','skillBtn','reloadBtn','quickArmor']){
      const btn=$(id);
      btn?.addEventListener('touchstart',e=>{
        if(hudEditing || !RaidEngine.isRunning() || btn.disabled)return;
        e.preventDefault();
        if(e.targetTouches.length===1)btn.click();
      },{passive:false});
    }
    // 绑定手机开火按钮按住/松开事件
    const fireBtn = $('fireBtn');
    if (fireBtn) {
const down=e=>{
 if(hudEditing||!RaidEngine.isRunning()||fireBtn.disabled)return;
 e.preventDefault();SFX.unlock();
 if(e.type!=='touchstart'||!RaidEngine.courtFireContact(e))RaidEngine.setTouchFire(true);
};
const up=e=>{if(e.cancelable)e.preventDefault();if(!RaidEngine.courtFireContact(e))RaidEngine.setTouchFire(false);};
fireBtn.addEventListener('touchstart',down,{passive:false});
fireBtn.addEventListener('touchmove',e=>{
 if(!hudEditing&&RaidEngine.courtFireContact(e)&&e.cancelable)e.preventDefault();
},{passive:false});
fireBtn.addEventListener('touchend',up,{passive:false});
fireBtn.addEventListener('touchcancel',up,{passive:false});

      fireBtn.addEventListener('mousedown', down);
      window.addEventListener('mouseup', () => RaidEngine.setTouchFire(false));
    }

    // 绑定零后端联机模块
    if (typeof Net !== 'undefined') {
      Net.setProfileGetter(() => ({
        skinId: save.equipped.skinId,
        weaponId: save.equipped.weaponId,
        inRaid: RaidEngine.isRunning(),
        readiness: currentReadiness(), gearTotal:gearTotal(), cornCharm:cornEquipped(),
        raidSeed: currentCoopSeed,
        kit: JSON.stringify(save.equipped),
      }));
      Net.setListeners({
        onToast: showToast,
        onWorldChat:appendWorldChat,
        onChat(msg){
          syncRoomChat(Net.getStatus().roomCode);roomChat.push(msg);
          if(roomChat.length>40)roomChat.shift();
          paintRoomChat();
        },
        onPool: DuoQueue.receive,
        onParty(m) {
          if (m.op==='wait' && !DuoQueue.busy() && (!Net.getStatus().selfReady||(!RaidEngine.isRunning()&&!RaidEngine.isSettling()&&!allowGuestEntry()))) return;
          DuoQueue.party(m);
        },
        onArena: RaidEngine.onNetMessage,
        onHallChange(rooms) {
          if (!RaidEngine.isRunning() && !RaidEngine.isSettling() && $('resultModal').classList.contains('hidden')) {
            refreshHallListDOM(rooms);
          }
        },
        onJoinDenied(reason) {
          hostPlainPassword = '';
          showToast('🔒 ' + (reason || '无法加入该房间'), 'warn', 2800);
          if (!RaidEngine.isRunning() && !RaidEngine.isSettling() && $('resultModal').classList.contains('hidden')) {
            renderLobby();
          }
        },
        onRoomChange(st) {
          paintRaidReconnect(st);
          const changedChatRoom=chatRoom!==(st.roomCode||'');syncRoomChat(st.roomCode||'');
          const field=$('roomChatInput');
          const focusChat=document.activeElement===field&&!!field&&!changedChatRoom;
          const draft=field?.value;const caret=field?.selectionStart;
          if (!st.isHost && st.roomConfig) {
            if (st.roomConfig.mapId) save.selectedMapId = st.roomConfig.mapId;
            if (st.roomConfig.difficultyId) save.selectedDifficultyId = st.roomConfig.difficultyId;
          }
          if (!RaidEngine.isRunning() && !RaidEngine.isSettling() && $('resultModal').classList.contains('hidden')) {
            const activeEl = document.activeElement;
            const modalOpen = $('createRoomDialog')?.open || $('roomPassDialog')?.open || $('renameDialog')?.open;
            if (!modalOpen && (focusChat||changedChatRoom||!activeEl||activeEl.tagName!=='INPUT')) {
              if(focusChat)chatDraft=draft||'';
              renderLobby();
              if(focusChat){const fieldNow=$('roomChatInput');fieldNow?.focus({preventScroll:true});fieldNow?.setSelectionRange(caret,caret);}
            }
          }
        },
        onGameMsg(msg) {
          if (msg.t === 'raid_start' && !msg.roster) {
            if (!msg.raidSeed || currentCoopSeed === msg.raidSeed || RaidEngine.isRunning()) return;
            if (!RaidEngine.isSettling()) {
              showToast(`🐳 房主【${msg.sname || '队友'}】发起了小队空降，正在同步进入海域！`, 'good', 2600);
              launchRaid(msg);
            }
            return;
          }
          RaidEngine.onNetMessage(msg);
        },
      });

      const world=$('worldChatBar');
      world?.addEventListener('toggle',()=>{if(world.open){const log=$('worldChatLog');log.scrollTop=log.scrollHeight;}});
      // 启动联机厅实时房间发现
      if (Net.startHall) Net.startHall();

      // 检测邀请链接 ?join=...（兼容旧 ?room=...）
      try {
        const params = new URLSearchParams(location.search);
        const inviteId = (params.get('join') || params.get('room') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
        if (inviteId) {
          pendingUrlJoinRoom = inviteId;
          activeTab = 'coop';
          showToast('🏛️ 正在联机厅定位受邀房间...', 'info', 2200);
        }
      } catch {}
    }

    window.addEventListener('resize', syncViewportLayout);
    window.addEventListener('orientationchange', () => setTimeout(syncViewportLayout, 160));
    document.addEventListener('fullscreenchange', () => setTimeout(syncViewportLayout, 120));
    bindHudEditorDrag();
    syncViewportLayout();
    applyHudLayout();
    applyPerfUI();
    const curH = getCurrentHero();
    mascotLine = (curH.lines && curH.lines[0]) || WHALE_LINES.lobby[0];
    renderLobby();
    if (typeof Presence !== 'undefined' && Presence.start) {
      Presence.start(() => {
        const cs = typeof Cloud !== 'undefined' ? Cloud.getSession() : { loggedIn: false, username: '' };
        return {
          username: cs.loggedIn ? cs.username : '',
          nickname: Net.myName,
          skinId: save.equipped.skinId,
          status: RaidEngine.isRunning() ? 'raid' : 'lobby',
        };
      }, syncOnlineUI);
    }
    readNews();
    setInterval(readNews,25000);
    setInterval(updateCornGate,1000);
    document.addEventListener('visibilitychange',updateCornGate);
    eventReducedMotion.addEventListener?.('change',()=>updateEventRail(0,true));
    document.addEventListener('visibilitychange',readNews);
    announceEntry();
    window.addEventListener('hashchange',visitLink);
    visitLink();
    // 首次进入尚未挑选初始特工时弹出 4 选 1 英雄选择框
    if (!save.heroPicked && (!Cloud || !Cloud.getSession().loggedIn)) {
      const t=trial.read();
      if (t.expired || t.failed) showTrialGate(t);
      else openHeroPicker(false);
    }
  }

  function presenceSnap() {
    if (typeof Presence !== 'undefined' && Presence.getSnapshot) {
      return Presence.getSnapshot();
    }
    return { onlineCount: 1, raidCount: 0, lobbyCount: 1, list: [], recent: [], mode: 'pending', cloudSupported: false, serverNow: Date.now() };
  }

  function renderPresenceBadge(username, fallbackTs, serverOnline = false, serverStatus = 'offline') {
    const info = typeof Presence !== 'undefined' && Presence.getUserPresence
      ? Presence.getUserPresence(username, fallbackTs, serverOnline, serverStatus)
      : { online: !!serverOnline, status: serverStatus, lastSeenAt: Number(fallbackTs) || 0 };
    const text = typeof Presence !== 'undefined' && Presence.formatLastSeen
      ? Presence.formatLastSeen(info.lastSeenAt, info.online, info.status)
      : (info.online ? '当前在线' : '离线');
    const exact = typeof Presence !== 'undefined' && Presence.formatExactTime
      ? Presence.formatExactTime(info.lastSeenAt)
      : '';
    if (info.online) {
      const cls = info.status === 'raid' ? 'presence-tag is-raid' : 'presence-tag is-online';
      const dot = info.status === 'raid' ? '⚔️' : '🟢';
      return `<span class="${cls}" title="${exact ? '活跃时间：' + exact : '当前在线'}">${dot} ${text}</span>`;
    }
    return `<span class="presence-tag" title="${exact ? '最后在线：' + exact : '暂无记录'}">🕒 最后在线：${text}</span>`;
  }

  function syncOnlineUI(snap = presenceSnap()) {
    const topEl = $('topOnlineText');
    if (topEl) topEl.textContent = `在线 ${snap.onlineCount}人`;
    const coopBadge = $('coopOnlineBadge');
    if (coopBadge) {
      coopBadge.innerHTML = `<span class="online-dot"></span>全服在线 ${snap.onlineCount} 人`;
    }
    const cloudBadge = $('cloudOnlineBadge');
    if (cloudBadge) {
      cloudBadge.innerHTML = `<span class="online-dot"></span><span>在线 <strong>${snap.onlineCount}</strong> 人（大厅 ${snap.lobbyCount} · 战斗 ${snap.raidCount}）</span>`;
    }
    const dlg = $('onlineDialog');
    if (dlg && dlg.open) renderOnlineModal(snap);
  }

  function renderOnlineModal(snap = presenceSnap()) {
    const body = $('onlineDialogBody');
    if (!body) return;
    const cs = typeof Cloud !== 'undefined' ? Cloud.getSession() : { loggedIn: false, username: '' };
    const liveList = Array.isArray(snap.list) ? snap.list : [];
    const recentMap = new Map();
    const pushRecent = (row) => {
      if (!row || !row.username) return;
      const info = typeof Presence !== 'undefined' && Presence.getUserPresence
        ? Presence.getUserPresence(row.username, row.lastSeenAt || row.updatedAt || 0, !!row.online, row.status)
        : { online: !!row.online, status: row.status || 'offline', lastSeenAt: Number(row.lastSeenAt || row.updatedAt) || 0 };
      const prev = recentMap.get(row.username);
      if (!prev || info.lastSeenAt > prev.lastSeenAt || (info.online && !prev.online)) {
        recentMap.set(row.username, {
          username: row.username,
          nickname: displayNickname(row.nickname, row.username),
          skinId: row.skinId || 'azure',
          lastSeenAt: info.lastSeenAt,
          online: info.online,
          status: info.status,
        });
      }
    };
    (snap.recent || []).forEach(pushRecent);
    (lbRows || []).forEach(pushRecent);
    liveList.forEach(item => {
      if (item.username) pushRecent({ ...item, lastSeenAt: item.lastSeen, online: true });
    });
    const recentList = [...recentMap.values()]
      .sort((a, b) => (b.online ? 1 : 0) - (a.online ? 1 : 0) || (b.lastSeenAt - a.lastSeenAt))
      .slice(0, 25);

    const modeTip = snap.mode === 'cloud'
      ? '每 20 秒更新'
      : '最近活跃时间仅供参考';

    body.innerHTML = `
      <div class="online-hero">
        <div>
          <div class="online-hero-meta">当前在线</div>
          <div class="online-hero-num">${snap.onlineCount} <span style="font-size:14px;color:#e0f2fe;">人</span></div>
        </div>
        <div style="text-align:right;">
          <div class="online-hero-meta">🏠 大厅中 ${snap.lobbyCount} 人 · ⚔️ 战斗中 ${snap.raidCount} 人</div>
          <div style="font-size:11px;color:#a5f3fc;margin-top:3px;">${modeTip}</div>
        </div>
      </div>

      <div class="section-h"><span>🟢 当前在线特工（${liveList.length}）</span></div>
      ${liveList.length === 0 ? `<div style="font-size:12px;color:#64748b;padding:8px 0;">正在同步在线名单…</div>` : `
        <div class="online-list">
          ${liveList.map(u => {
            const isMe = u.isSelf || (cs.loggedIn && u.username && cs.username === u.username);
            const showName = isMe ? myDiscordLabel() : (u.discordName || displayNickname(u.nickname, u.username || '游客特工'));
            const uAvatar = safeDiscordAvatarUrl(u.discordAvatarUrl || (isMe ? currentDiscordProfile()?.discordAvatarUrl : ''));
            const badge = u.status === 'raid'
              ? '<span class="presence-tag is-raid">⚔️ 战斗中</span>'
              : '<span class="presence-tag is-online">🟢 大厅中</span>';
            return `
              <div class="online-item ${isMe ? 'is-me' : ''}">
                <div class="online-avatar">${renderAvatarHtml(uAvatar, Art.renderWhalePortraitSVG(u.skinId || 'azure', 'happy'), 'dc-online-avatar-img')}</div>
                <div class="online-info">
                  <div class="online-name">${nameText(showName)}${isMe ? ' (我)' : ''}${!u.username ? ' <small style="color:#64748b;font-weight:700;">游客</small>' : ''}</div>
                  ${badge}
                </div>
                ${u.username ? `<button class="visit-btn" onclick="App.visitUser('${nameText(u.username)}')">看展柜 ›</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `}

      <div class="section-h"><span>🕒 玩家最后在线记录（${recentList.length}）</span></div>
      ${recentList.length === 0 ? `<div style="font-size:12px;color:#64748b;padding:8px 0;">暂无历史记录，点「🔄 刷新」或去「☁️ 云档排行」拉取全服特工名单。</div>` : `
        <div class="online-list">
          ${recentList.map(u => {
            const isMe = cs.loggedIn && cs.username === u.username;
            const showName = isMe ? myDiscordLabel() : (u.discordName || u.nickname);
            const uAvatar = safeDiscordAvatarUrl(u.discordAvatarUrl || (isMe ? currentDiscordProfile()?.discordAvatarUrl : ''));
            const exact = typeof Presence !== 'undefined' && Presence.formatExactTime ? Presence.formatExactTime(u.lastSeenAt) : '';
            return `
              <div class="online-item ${isMe ? 'is-me' : ''}">
                <div class="online-avatar">${renderAvatarHtml(uAvatar, Art.renderWhalePortraitSVG(u.skinId || 'azure', 'default'), 'dc-online-avatar-img')}</div>
                <div class="online-info">
                  <div class="online-name">${nameText(showName)}${isMe ? ' (我)' : ''}</div>
                  <div>${renderPresenceBadge(u.username, u.lastSeenAt, u.online, u.status)}</div>
                  ${!u.online && u.lastSeenAt ? `<div class="online-sub">${exact}</div>` : ''}
                </div>
                <button class="visit-btn" onclick="App.visitUser('${nameText(u.username)}')">看展柜 ›</button>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function openOnlineModal() {
    if (RaidEngine.isRunning()) return;
    SFX.uiClick();
    const dlg = $('onlineDialog');
    if (!dlg) return;
    renderOnlineModal();
    if (!dlg.open) dlg.showModal();
    refreshOnlineModal(true);
  }

  async function refreshOnlineModal(silent = false) {
    if (!silent) SFX.uiClick();
    if (typeof Presence !== 'undefined' && Presence.refreshRecent) {
      await Presence.refreshRecent();
    }
    const snap = presenceSnap();
    if ((!snap.recent || snap.recent.length === 0) && typeof Cloud !== 'undefined') {
      try {
        const rows = await Cloud.fetchLeaderboard('active');
        if (Array.isArray(rows) && rows.length) {
          if (!lbRows) lbRows = rows;
          else if (lbSortBy === 'active') lbRows = rows;
          renderOnlineModal(presenceSnap());
          return;
        }
      } catch {}
    }
    renderOnlineModal(presenceSnap());
  }

  function toggleHelpModal() {
    SFX.uiClick();
    const el = $('helpModal');
    if (el) el.classList.toggle('hidden');
  }

  // ==================== 云端存档与排行榜操作 ====================
  function syncApiUrlFromInput() {
    const inp = $('cloudApiInput');
    if (inp && typeof Cloud !== 'undefined') Cloud.setApiUrl(inp.value);
  }

  async function testCloudApi() {
    SFX.uiClick();
    syncApiUrlFromInput();
    try {
      const res = await Cloud.checkHealth();
      if (res.dbReady) {
        showToast('存档服务连接正常', 'good', 2800);
        loadLeaderboard(lbSortBy, true);
      } else {
        showToast(`服务器已连接，存档服务尚未就绪，请联系管理员`, 'warn', 3500);
      }
    } catch (err) {
      showToast('❌ 连接失败：' + err.message, 'warn', 3200);
    }
  }

  let cloudAuthBusy = false;

  async function cloudRegister() {
    SFX.uiClick();
    showToast('鲸渊现已仅支持 Discord 登录，请前往鲸渊大厅登录。', 'info', 2600);
    openAccount('login');
  }

  async function cloudLogin() {
    SFX.uiClick();
    showToast('鲸渊现已仅支持 Discord 登录，请前往鲸渊大厅登录。', 'info', 2600);
    openAccount('login');
  }

  async function finishDiscordAccount(data){
    if(cloudAuthBusy||RaidEngine.isRunning()||RaidEngine.isSettling()||DuoQueue.busy()) throw Error('请先回到游戏厅再完成授权。');
    cloudAuthBusy=true;
    try{
      clearTimeout(cloudSyncTimer);
      const r=await Cloud.discord('finish',data,prepareCloudAdoption({ask:true,backup:true}));
      migrateLegacyLocalSave();
      if(r.mode==='login'){
        skinViewHeroId=save.equipped.heroId||'whale';registerHeroId=skinViewHeroId;applyHudLayout();
        const dcName=r.discord?.name||'';
        Net.setName(displayNickname(dcName||save.nickname,Cloud.getSession().username));renderLobby();
      }
      return r;
    }finally{cloudAuthBusy=false;}
  }
  let manualCloudBusy=false;
  const localCloudBusy=()=>manualCloudBusy||cloudAuthBusy||RaidEngine.isRunning()||RaidEngine.isSettling()||eclipseBusy||cornRedeeming;
  async function cloudPushNow() {
    if(localCloudBusy())return;
    SFX.uiClick();syncApiUrlFromInput();manualCloudBusy=true;
    try {
      clearTimeout(cloudSyncTimer);
      await uploadLocalSave();
      showToast('存档已上传','good',2200);
      loadLeaderboard(lbSortBy,true);
    }catch(err){
      if(err.code==='save_too_weak'){
        try{
          await Cloud.pullSave(prepareCloudAdoption({backup:true}));
          applyHudLayout();
          Net.setName(displayNickname(save.nickname,Cloud.getSession().username));
          showToast('本机接近空档，已自动拉取云端大档，未覆盖。','good',4200);
          return;
        }catch(pullErr){
          showToast('已阻止空档覆盖云端：'+(pullErr?.message||err.message),'warn',4200);
          return;
        }
      }
      showToast('上传失败：'+err.message,'warn',4200);
    }finally{manualCloudBusy=false;renderLobby();}
  }
  async function cloudPullNow() {
    if(localCloudBusy())return;
    SFX.uiClick();syncApiUrlFromInput();manualCloudBusy=true;
    try {
      clearTimeout(cloudSyncTimer);
      await Cloud.pullSave(prepareCloudAdoption({ask:true,backup:true}));
      cloudHistoryRows=null;
      applyHudLayout();
      Net.setName(displayNickname(save.nickname,Cloud.getSession().username));
      showToast('已拉取云档，本机旧进度保留在恢复备份。','good',2600);
    }catch(err){
      showToast(err.cancelled?err.message:'拉取失败：'+err.message,err.cancelled?'info':'warn',4200);
    }finally{manualCloudBusy=false;renderLobby();}
  }
  async function cloudHistory(){
    if(localCloudBusy())return;
    SFX.uiClick();manualCloudBusy=true;
    try{
      const rows=await Cloud.saveHistory();
      cloudHistoryRows=Array.isArray(rows)?rows:[];
      const box=$('cloudHistoryBox');
      if(box)box.innerHTML=renderCloudHistoryMarkup(cloudHistoryRows);
    }catch(err){showToast('读取历史失败：'+err.message,'warn',4200);}
    finally{manualCloudBusy=false;}
  }
  async function cloudRestore(id){
    if(localCloudBusy())return;
    if(!confirm('恢复这份历史存档？当前进度会先存入历史版本，可以再恢复回来。'))return;
    SFX.uiClick();manualCloudBusy=true;
    try{
      clearTimeout(cloudSyncTimer);
      await Cloud.restoreSave(id,prepareCloudAdoption({backup:true}));
      cloudHistoryRows=null;
      applyHudLayout();renderLobby();
      showToast('已恢复历史版本，恢复前的进度已存入历史。','good',3200);
    }catch(err){showToast('恢复失败：'+err.message,'warn',4200);}
    finally{manualCloudBusy=false;renderLobby();}
  }
  function cloudLogout() {
    if(localCloudBusy())return;
    SFX.uiClick();
    clearTimeout(cloudSyncTimer);
    if(Cloud.logout()===false)return showToast('账号状态已在另一页面变化，请先保留进度再重开本页。','warn');
    cloudHistoryRows = null;
    localSyncDirty = false;
    localSyncConflict = false;
    localConflictCopy = null;
    lobbyPreviewSkinId = null;
    try { localDiskVersion = readLocalDisk(); } catch { localDiskVersion = null; }
    save = loadSave();
    skinViewHeroId = save.equipped.heroId || 'whale';
    registerHeroId = skinViewHeroId;
    applyHudLayout();
    Net.setName(displayNickname(save.nickname, ''));
    lbRows = null;
    lbMe = null;
    lbTotalCount = null;
    if (typeof Presence !== 'undefined' && Presence.pulse) Presence.pulse(false);
    showToast('已退出云端账号，已切回本机游客档（账号存档仍保留）', 'info', 2400);
    renderLobby();
  }

  async function loadLeaderboard(by = 'wealth', silent = false) {
    const request=++lbRequest;
    lbSortBy = by;
    lbLoading = true;
    lbError = '';
    if (activeTab === 'cloud') renderLobby();
    try {
      const page = Cloud.fetchLeaderboardPage
        ? await Cloud.fetchLeaderboardPage(by)
        : { list: await Cloud.fetchLeaderboard(by), me: null, totalCount: null };
      if (request===lbRequest) {
        const rawList = Array.isArray(page.list) ? page.list : [];
        const cs = typeof Cloud !== 'undefined' ? Cloud.getSession() : { loggedIn: false, username: '' };
        let sortedList = rawList;
        if (by === 'active' && rawList.length) {
          // 兼容尚未更新的旧版 Worker：前端再次按在线状态与最后活跃时间排序
          sortedList = [...rawList].sort((a, b) => {
            const pa = typeof Presence !== 'undefined' ? Presence.getUserPresence(a.username, a.lastSeenAt || a.updatedAt || 0, !!a.online, a.status) : { online: !!a.online, lastSeenAt: a.lastSeenAt || a.updatedAt || 0 };
            const pb = typeof Presence !== 'undefined' ? Presence.getUserPresence(b.username, b.lastSeenAt || b.updatedAt || 0, !!b.online, b.status) : { online: !!b.online, lastSeenAt: b.lastSeenAt || b.updatedAt || 0 };
            return (pb.online ? 1 : 0) - (pa.online ? 1 : 0) || (pb.lastSeenAt - pa.lastSeenAt);
          }).map((r, i) => ({ ...r, rank: i + 1 }));
        }
        const matchedInList = cs.loggedIn ? sortedList.find(r => r.username === cs.username) : null;
        lbMe = cs.loggedIn ? (matchedInList || page.me || null) : null;
        lbTotalCount = Number.isFinite(page.totalCount) ? page.totalCount : null;
        lbRows = sortedList.slice(0, LB_TOP_LIMIT);
      }
    } catch (err) {
      if (request!==lbRequest) return;
      lbError = err.message || '拉取排行榜失败';
      if (!silent) showToast('⚠️ ' + lbError, 'warn', 2600);
    } finally {
      if (request===lbRequest) {
        lbLoading=false;
        if (activeTab==='cloud') renderLobby();
      }
    }
  }

  function exportSaveCode() {
    SFX.uiClick();
    const json = JSON.stringify(save);
    const code = btoa(unescape(encodeURIComponent(json)));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        showToast('📋 存档码已复制到剪贴板！可发到微信保存备份', 'good', 2600);
      }).catch(() => prompt('请全选复制下方存档码：', code));
    } else {
      prompt('请全选复制下方存档码：', code);
    }
  }

  function restoreLocalBackup(){
    if(Cloud.getSession().loggedIn)return showToast('退出云档后可恢复离线备份。','warn');
    const old=save;
    try{
      const raw=localStorage.getItem(SAVE_KEY+'_before_register');
      if(!raw)return showToast('没有找到注册前备份。','info');
      if(!confirm('恢复最近一次注册前的离线进度？会替换当前本地进度。'))return;
      save=hydrateSave(JSON.parse(raw),save.hudLayout);
      save.offlineOnly=true;
      if(!persist(true))throw Error();
      applyHudLayout();renderLobby();
    }catch{save=old;showToast('备份恢复失败。','warn')}
  }
  function importSaveCode() {
    if(Cloud.getSession().loggedIn)return showToast('存档码仅供离线使用，请先退出云档。','warn');
    SFX.uiClick();
    const code = prompt('请粘贴之前导出的存档码：');
    if (!code) return;
    try {
      const json = decodeURIComponent(escape(atob(code.trim())));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || typeof parsed.money !== 'number') {
        throw new Error('无效存档格式');
      }
      const used=save.cornCashClaimedAt;
      save = hydrateSave(parsed, save.hudLayout);
      save.offlineOnly=true;
      save.cornCashClaimedAt=Math.max(Number.isSafeInteger(used)?used:0,Number.isSafeInteger(save.cornCashClaimedAt)?save.cornCashClaimedAt:0);
      persist();
      applyHudLayout();
      Net.setName(displayNickname(save.nickname,Cloud.getSession().username || Net.myName));
      showToast('🎉 存档码导入成功！进度已恢复', 'good', 2600);
      renderLobby();
    } catch {
      showToast('❌ 存档码无效或已损坏，请检查是否完整复制', 'warn', 2800);
    }
  }

  return {
    operateFei,openFeiWardrobe,openFeiForge,setFeiTheme,toggleActionTheme,enterFeiPalace,
    init,refreshSeason(){const lobby=$('lobbyView');if(lobby&&!lobby.classList.contains('hidden')&&!RaidEngine.isRunning()&&!RaidEngine.isSettling())renderLobby();},toggleRaidView,retryLastRaid,leaveResult,redeemEclipseLamp,openEclipseMail,claimEclipse,openEclipse,closeEclipse,wearEclipse,
    setTab,
    toggleMoreNav,filterStashView,selectMap,
    selectDifficulty,
setWarnings,warningsOn,enterDeepTide,
    pokeMascot, trySkinOnStage, clearLobbyPreview,
    focusHeroTab, setWardrobePane,openHolidayGallery,
    pickRegisterHero,
    switchHero,
    unlockHero,
    openHeroPicker,
    confirmInitialHero,
    sellItem,
    sellTrash,
    sellAllStash,
    cornAction,showCornCash,redeemCornCash,enterCornValley,showDiva,buyItem,
    fitGear,
    buyMedicine,
    toggleOwned() { ownedOnly=!ownedOnly; renderLobby(); },
    shopCategory(id) { shopPage=id; renderLobby(); },
    buyRepairKit,
    repairEquipment,
    buyAndRepair,
    quickArmor,
    repairInRaid,
    equipItem,
    matchDuo() {
      if(save.equipped.heroId==='feiyue')return showToast('请切换至支持组队的特工。','warn');
      if(Net.getStatus().inRoom&&!Net.canStart()){showToast('全员准备后才能匹配','warn',1800);return;}
      if (!allowGuestEntry()) return;
      SFX.unlock();
      if (!checkEntry(save.selectedDifficultyId)) return;
      DuoQueue.start(normalMap().id, save.selectedDifficultyId || 'normal', showToast);
    },
    createCoopRoom,
    openCreateRoomModal,
    previewRoomForm,
    pickRoomCap,
    submitRoomForm,
    setHallFilter,
    refreshHallRooms,
    tryJoinHallRoom,
    submitJoinPassword,
    kickCoopPeer,toggleRoomReady,submitRoomChat,submitWorldChat,
    leaveCoopRoom,
    copyRoomInvite,
    inspectArt,exhibit,previewSkin,shareCabinet,
    collectiblePicture:lootPicture,
    visitRank(index){viewCabinet(lbRows?.[index]?.username);},
    visitUser(username){if($('onlineDialog')?.open)$('onlineDialog').close();viewCabinet(username);},
    openOnlineModal,
    refreshOnlineModal,
    openRename, previewRename, changePlayerName,
    launchRaid,
    toggleBagModal,
    toggleHelpModal,
    openLobbySettings,
    openFeaturedEvent,moveFeaturedEvent,toggleFeaturedEvent,
    setPerfMode,
    toggleShowFps,
    openHudCustomizer,
    closeHudCustomizer,
    toggleHudPanelCollapse,
    selectHudBtn,
    resetHudLayout,
    applyHudPreset,
    toggleHudFlag,
    setHudGlobal,
    setSelectedHudScale,
    stepSelectedHudScale,
    toggleSelectedHudHidden,
    showAllHudButtons,
    resetSelectedHudBtn,
    normalizeHudLayout,
    testCloudApi,
    canReturnToHub,
    openAccount,
    cloudRegister,
    cloudLogin,finishDiscordAccount,
    cloudPushNow,saveRecoveryFile,
    cloudPullNow,cloudHistory,cloudRestore,
    cloudLogout,
    loadLeaderboard,
    exportSaveCode,
    restoreLocalBackup,importSaveCode,
    returnLobby,
    toggleMute,
    openQueenEdition,openAdornments,wearAdornment,
    toggleLandscape,
  };
})();

window.addEventListener('DOMContentLoaded', () => App.init());
window.addEventListener('DOMContentLoaded', () => {
  if(window!==window.top)return;
  document.body.classList.add('holiday-ui');
  const card=document.querySelector('.mascot-card');
  if(card){
   const atmosphere=document.createElement('div');atmosphere.className='xmasAtmo';atmosphere.setAttribute('aria-hidden','true');
   const colors=['#ffe4a2','#edaaa8','#b4e4ce'];
   for(let i=0;i<17;i++){const node=document.createElement('i');node.style.cssText='--x:'+((13+i*23)%100)+'%;--y:'+((9+i*13)%100)+'%;--p:'+(2+i%3)+'px;--c:'+colors[i%3]+';--t:'+(7+i%4)+'s;--d:-'+i*.56+'s';atmosphere.append(node)}
   for(let i=0;i<12;i++){const node=document.createElement('b');node.style.cssText='--x:'+(5+i*8)+'%;--y:'+Math.round(16-Math.abs(i-5.5)*1.8)+'px;--c:'+colors[i%3]+';--t:'+(2+i%3)+'s;--d:-'+i*.41+'s';atmosphere.append(node)}
   card.prepend(atmosphere);
  }

  WindowSeasonRefresh();
  window.addEventListener('season-change',WindowSeasonRefresh);
  function WindowSeasonRefresh(){
   WinterWardrobe.init();App.refreshSeason();
   const result=document.querySelector('.result-portrait');
   if(result?.dataset.skin)result.innerHTML=Art.renderWhalePortraitSVG(result.dataset.skin,result.dataset.mood||'default');
  }
});
