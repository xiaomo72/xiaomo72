// ==================== 《鲸渊搜打撤》Cloudflare Worker + D1 云存档 & 排行榜后端 ====================
// 部署方式：复制本文件全部内容粘贴到 Cloudflare Worker 代码编辑器中，
// 并在 Worker 的「设置 -> 绑定」中添加一个变量名为 DB 的 D1 数据库即可！

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

let schemaInitialized = false;
const ONLINE_WINDOW_MS = 75000;
const PRESENCE_TTL_MS = 300000;

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

async function ensureSchema(db) {
  if (schemaInitialized) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS players (
      username TEXT PRIMARY KEY,
      pass_salt TEXT NOT NULL,
      pass_hash TEXT NOT NULL,
      token TEXT NOT NULL,
      save_json TEXT NOT NULL,
      skin_id TEXT DEFAULT 'azure',
      money INTEGER DEFAULT 0,
      stash_value INTEGER DEFAULT 0,
      total_wealth INTEGER DEFAULT 0,
      best_run INTEGER DEFAULT 0,
      extracts INTEGER DEFAULT 0,
      kills INTEGER DEFAULT 0,
      discovered_count INTEGER DEFAULT 0,
      updated_at INTEGER NOT NULL,
      last_seen_at INTEGER DEFAULT 0,
      corn_cash_claimed_at INTEGER NOT NULL DEFAULT 0
    )`
  ).run();
  try {
    const cols = await db.prepare(`PRAGMA table_info(players)`).all();
    const hasLastSeen = (cols.results || []).some(c => c && c.name === 'last_seen_at');
    if (!hasLastSeen) {
      await db.prepare(`ALTER TABLE players ADD COLUMN last_seen_at INTEGER DEFAULT 0`).run();
    }
  } catch {}
  const currentCols=await db.prepare(`PRAGMA table_info(players)`).all();
  if(!(currentCols.results||[]).some(c=>c?.name==='corn_cash_claimed_at')){
    try {await db.prepare(`ALTER TABLE players ADD COLUMN corn_cash_claimed_at INTEGER NOT NULL DEFAULT 0`).run();}
    catch(err){
      const latest=await db.prepare(`PRAGMA table_info(players)`).all();
      if(!(latest.results||[]).some(c=>c?.name==='corn_cash_claimed_at'))throw err;
    }
  }
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_players_token ON players(token)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_players_wealth ON players(total_wealth DESC)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_players_best_run ON players(best_run DESC)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_players_discovered ON players(discovered_count DESC)`).run();
  try {
    await db.prepare(`CREATE INDEX IF NOT EXISTS idx_players_last_seen ON players(last_seen_at DESC)`).run();
  } catch {}
  await db.prepare('CREATE TABLE IF NOT EXISTS arrivals(username TEXT PRIMARY KEY,nickname TEXT,title TEXT,at INTEGER)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_arrival_time ON arrivals(at)').run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS presence (
      client_id TEXT PRIMARY KEY,
      username TEXT DEFAULT '',
      nickname TEXT DEFAULT '',
      skin_id TEXT DEFAULT 'azure',
      status TEXT DEFAULT 'lobby',
      last_seen INTEGER NOT NULL
    )`
  ).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_presence_last_seen ON presence(last_seen DESC)').run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS chaota_saves (
      username TEXT PRIMARY KEY,
      save_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      best_score INTEGER NOT NULL DEFAULT 0,
      won_count INTEGER NOT NULL DEFAULT 0,
      max_abyss INTEGER NOT NULL DEFAULT 0,
      best_floor INTEGER NOT NULL DEFAULT 0,
      bank_pearls INTEGER NOT NULL DEFAULT 0,
      ach_count INTEGER NOT NULL DEFAULT 0,
      best_hero INTEGER NOT NULL DEFAULT 0,
      daily_key INTEGER NOT NULL DEFAULT 0,
      daily_score INTEGER NOT NULL DEFAULT 0,
      daily_hero INTEGER NOT NULL DEFAULT 0,
      daily_floor INTEGER NOT NULL DEFAULT 0,
      daily_result TEXT NOT NULL DEFAULT ''
    )`
  ).run();
  try {
    const cCols = await db.prepare(`PRAGMA table_info(chaota_saves)`).all();
    const existing = new Set((cCols.results || []).map(c => c?.name));
    const extras = [
      ['best_score', 'INTEGER NOT NULL DEFAULT 0'],
      ['won_count', 'INTEGER NOT NULL DEFAULT 0'],
      ['max_abyss', 'INTEGER NOT NULL DEFAULT 0'],
      ['best_floor', 'INTEGER NOT NULL DEFAULT 0'],
      ['bank_pearls', 'INTEGER NOT NULL DEFAULT 0'],
      ['ach_count', 'INTEGER NOT NULL DEFAULT 0'],
      ['best_hero', 'INTEGER NOT NULL DEFAULT 0'],
      ['daily_key', 'INTEGER NOT NULL DEFAULT 0'],
      ['daily_score', 'INTEGER NOT NULL DEFAULT 0'],
      ['daily_hero', 'INTEGER NOT NULL DEFAULT 0'],
      ['daily_floor', 'INTEGER NOT NULL DEFAULT 0'],
      ['daily_result', "TEXT NOT NULL DEFAULT ''"],
    ];
    for (const [col, def] of extras) {
      if (!existing.has(col)) {
        try { await db.prepare(`ALTER TABLE chaota_saves ADD COLUMN ${col} ${def}`).run(); } catch {}
      }
    }
  } catch {}
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_chaota_saves_updated ON chaota_saves(updated_at DESC)').run();
  try {
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chaota_score ON chaota_saves(best_score DESC, won_count DESC, best_floor DESC, username ASC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chaota_abyss ON chaota_saves(max_abyss DESC, won_count DESC, best_score DESC, username ASC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_chaota_daily ON chaota_saves(daily_key, daily_score DESC, daily_floor DESC, updated_at ASC)').run();
  } catch {}
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS survival_scores (
      username TEXT PRIMARY KEY,
      best_score INTEGER NOT NULL DEFAULT 0,
      best_hard_score INTEGER NOT NULL DEFAULT 0,
      best_heat INTEGER NOT NULL DEFAULT 0,
      best_pressure INTEGER NOT NULL DEFAULT 0,
      best_hero INTEGER NOT NULL DEFAULT 0,
      best_build TEXT NOT NULL DEFAULT '',
      rush_best_ms INTEGER NOT NULL DEFAULT 0,
      rush_hero INTEGER NOT NULL DEFAULT 0,
      daily_key INTEGER NOT NULL DEFAULT 0,
      daily_score INTEGER NOT NULL DEFAULT 0,
      daily_hero INTEGER NOT NULL DEFAULT 0,
      daily_win INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      runs INTEGER NOT NULL DEFAULT 0,
      total_kills INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL DEFAULT 0
    )`
  ).run();
  try {
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_survival_score ON survival_scores(best_score DESC, best_heat DESC, best_pressure DESC, username ASC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_survival_heat ON survival_scores(best_heat DESC, best_pressure DESC, best_score DESC, username ASC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_survival_rush ON survival_scores(rush_best_ms ASC, best_score DESC, username ASC)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS idx_survival_daily ON survival_scores(daily_key, daily_score DESC, daily_win DESC, updated_at ASC)').run();
  } catch {}
  schemaInitialized = true;
}

function cleanClientId(raw) {
  const s = String(raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return s.length >= 4 ? s : '';
}

function cleanStatus(raw) {
  return raw === 'raid' ? 'raid' : 'lobby';
}

function dedupePresenceRows(rows, now) {
  const byKey = new Map();
  for (const r of rows || []) {
    const lastSeen = Number(r.last_seen) || 0;
    if (now - lastSeen > ONLINE_WINDOW_MS) continue;
    const username = String(r.username || '');
    const key = username ? 'u:' + username : 'c:' + String(r.client_id || '');
    const prev = byKey.get(key);
    const status = cleanStatus(r.status);
    if (!prev) {
      byKey.set(key, {
        clientId: username ? '' : String(r.client_id || ''),
        username,
        nickname: displayNickname(r.nickname, username || '游客特工'),
        skinId: String(r.skin_id || 'azure').slice(0, 24),
        status,
        lastSeen,
      });
    } else {
      if (status === 'raid') prev.status = 'raid';
      if (lastSeen > prev.lastSeen) {
        prev.lastSeen = lastSeen;
        prev.nickname = displayNickname(r.nickname, username || prev.nickname);
        prev.skinId = String(r.skin_id || prev.skinId).slice(0, 24);
      }
    }
  }
  return [...byKey.values()].sort((a, b) => (b.lastSeen - a.lastSeen));
}

async function queryOnlineSnapshot(db, now) {
  const cutoff = Math.floor(now - ONLINE_WINDOW_MS);
  const res = await db.prepare(
    `SELECT client_id, username, nickname, skin_id, status, last_seen
     FROM presence
     WHERE last_seen >= ${cutoff}
     ORDER BY last_seen DESC
     LIMIT 200`
  ).all();
  const list = dedupePresenceRows(res.results || [], now);
  const byUser = new Map();
  for (const item of list) {
    if (item.username) byUser.set(item.username, item);
  }
  return { list, byUser, onlineCount: list.length };
}

function toHex(buf) {
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return toHex(arr);
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}:whale_extract_v1`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

function normalizeUsername(raw) {
  const name = String(raw || '').trim();
  if (name.length < 2 || name.length > 16) return null;
  if (!/^[\u4e00-\u9fa5a-zA-Z0-9_-]+$/.test(name)) return null;
  return name;
}

// 旧存档没有昵称时沿用联机默认显示名。账号仍用于登录和识别榜单上的本人。
function displayNickname(nickname,username) {
  const n=typeof nickname==='string' ? nickname.trim().normalize('NFC') : '';
  const valid=n && !/[<>\p{C}\p{Zl}\p{Zp}]/u.test(n) && /[\p{L}\p{N}\p{S}]/u.test(n);
  return Array.from(valid?n:(username||'特工')).slice(0,12).join('');
}

function extractStats(saveObj) {
  const s = saveObj && typeof saveObj === 'object' ? saveObj : {};
  const money = Math.max(0, Math.floor(Number(s.money) || 0));
  const stash = Array.isArray(s.stash) ? s.stash : [];
  const stashValue = stash.reduce((sum, it) => sum + Math.max(0, Math.floor(Number(it?.value) || 0)), 0);
  const stats = s.stats && typeof s.stats === 'object' ? s.stats : {};
  const bestRun = Math.max(0, Math.floor(Number(stats.bestRun) || 0));
  const extracts = Math.max(0, Math.floor(Number(stats.extracts) || 0));
  const kills = Math.max(0, Math.floor(Number(stats.kills) || 0));
  const discoveredCount = Array.isArray(s.discovered) ? s.discovered.length : 0;
  const skinId = String(s.equipped?.skinId || 'azure').slice(0, 24);
  return {
    money,
    stashValue,
    totalWealth: money + stashValue,
    bestRun,
    extracts,
    kills,
    discoveredCount,
    skinId,
  };
}


// 防丢档:只拦“近乎空档盖大档”和带战绩倒退的极端财富跌幅,不误伤正常花钱。
function saveTooWeak(incoming, cloud) {
  if (!incoming || !cloud) return false;
  const cloudProgress = cloud.extracts > 0 || cloud.discoveredCount > 0 || cloud.totalWealth > 100000;
  if (!cloudProgress) return false;
  const nearEmpty = incoming.money <= 15000 && incoming.stashValue === 0 &&
    incoming.extracts === 0 && incoming.discoveredCount === 0 && incoming.kills === 0 && incoming.bestRun === 0;
  if (nearEmpty) return true;
  const regressed = incoming.extracts < cloud.extracts || incoming.discoveredCount < cloud.discoveredCount;
  return regressed && cloud.totalWealth >= 500000 && incoming.totalWealth < cloud.totalWealth * 0.05;
}
let saveHistorySchemaReady = false;
async function ensureSaveHistorySchema(db) {
  if (saveHistorySchemaReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS save_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    revision INTEGER NOT NULL,
    save_json TEXT NOT NULL,
    money INTEGER NOT NULL DEFAULT 0,
    total_wealth INTEGER NOT NULL DEFAULT 0,
    extracts INTEGER NOT NULL DEFAULT 0,
    discovered_count INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_save_history_user ON save_history(username, id DESC)').run();
  saveHistorySchemaReady = true;
}
async function recordSaveHistory(db, username, revision, saveJson, force) {
  await ensureSaveHistorySchema(db);
  if (!force) {
    const last = await db.prepare('SELECT created_at,total_wealth,save_json FROM save_history WHERE username=? ORDER BY id DESC LIMIT 1').bind(username).first();
    if (last && last.save_json === saveJson) return;
    if (last && Date.now() - last.created_at < 600000) {
      let st0 = { totalWealth: 0 }; try { st0 = extractStats(JSON.parse(saveJson)); } catch {}
      const base = Math.max(1, last.total_wealth || 0);
      if (Math.abs(st0.totalWealth - last.total_wealth) / base < 0.2) return;
    }
  }
  let st = { money: 0, totalWealth: 0, extracts: 0, discoveredCount: 0 };
  try { st = extractStats(JSON.parse(saveJson)); } catch {}
  await db.prepare(`INSERT INTO save_history(username,revision,save_json,money,total_wealth,extracts,discovered_count,created_at)
    VALUES (?,?,?,?,?,?,?,?)`).bind(username, revision || 0, saveJson, st.money, st.totalWealth, st.extracts, st.discoveredCount, Date.now()).run();
  await db.prepare(`DELETE FROM save_history WHERE username=? AND id NOT IN
    (SELECT id FROM save_history WHERE username=? ORDER BY id DESC LIMIT 5)`).bind(username, username).run();
}
async function resetSaveHistoryBaseline(db, username, revision, saveJson) {
  await ensureSaveHistorySchema(db);
  await db.prepare('DELETE FROM save_history WHERE username=?').bind(username).run();
  if (saveJson) await recordSaveHistory(db, username, revision, saveJson, true);
}
function sameServerEntitlements(restored, currentSave) {
  const normSupplies = s => {
    const src = s?.eclipseSupplies;
    if (!src || typeof src !== 'object' || Array.isArray(src)) return {};
    return Object.fromEntries(Object.keys(src).sort().filter(k => Number(src[k]) > 0).map(k => [k, Number(src[k])]));
  };
  return JSON.stringify(feiStoreRecord(restored)) === JSON.stringify(feiStoreRecord(currentSave)) &&
    JSON.stringify(roomLedger(restored)) === JSON.stringify(roomLedger(currentSave)) &&
    JSON.stringify(feiPalaceCatalogue(restored)) === JSON.stringify(feiPalaceCatalogue(currentSave)) &&
    JSON.stringify(normSupplies(restored)) === JSON.stringify(normSupplies(currentSave));
}

const SelfGrants=(()=>{
// Cloudflare Access + out-of-band D1 role. No public game session can grant this role.
const PAGE = '/admin/self-grants';
const WRITE = PAGE + '/apply';
const MAX_COINS = 100000000;
const MAX_BALANCE = 1000000000000;
const MAX_SAVE = 300000;
const ALPHABET = /^[A-Za-z0-9_-]+$/;
const UUID4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SUBJECT = /^[A-Za-z0-9_-]{8,128}$/;

const CATALOG = Object.freeze([
  {id:'songfish',name:'歌姬鱼干',value:1000,rarity:'rare',icon:'🐟',desc:'星猫签名的蓝色藏品。',limit:1000},
  {id:'whale_musicbox',name:'鲸歌八音盒',value:74000,rarity:'epic',icon:'🎵',desc:'上紧发条后会奏响空灵治愈的深海摇篮曲。',limit:50},
  {id:'heart_of_whale',name:'传说·鲸渊之心',value:580000,rarity:'mythic',icon:'❤️‍🔥',desc:'跳动着蔚蓝星海光辉的奇迹结晶。',limit:25},
  {id:'azure_teardrop',name:'神泪·沧海明珠',value:980000,rarity:'mythic',icon:'🔮',desc:'万中无一的深海神迹。',limit:25},
  {id:'open_weights',name:'算力圣碑·MoE核',value:1280000,rarity:'mythic',icon:'⚡',desc:'蕴含澎湃开源算力与极限重力的传奇核心。',limit:25},
].map(Object.freeze));
const BY_ID = new Map(CATALOG.map(item=>[item.id,item]));
const noStore = {
  'Cache-Control':'private, no-store',
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Cross-Origin-Resource-Policy':'same-origin',
};

function isSelfGrantRoute(pathname) {
  return pathname === PAGE || pathname.startsWith(PAGE + '/');
}

function json(data,status=200) {
  return new Response(JSON.stringify(data),{status,headers:{
    ...noStore,'Content-Type':'application/json; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
  }});
}
const error = (status,message) => json({ok:false,error:message},status);
const view = (text) => String(text).replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
}[c]));
function config(env) {
  if (env.SELF_GRANTS_ENABLED !== 'true' || env.SELF_GRANTS_SCHEMA_READY !== 'true') return null;
  const iss = env.SELF_GRANTS_ACCESS_ISSUER;
  const aud = env.SELF_GRANTS_ACCESS_AUD;
  const origin = env.SELF_GRANTS_ORIGIN;
  if (!/^https:\/\/[a-z0-9][a-z0-9-]*\.cloudflareaccess\.com$/.test(iss || '') ||
      !/^[a-f0-9]{64}$/.test(aud || '') || typeof origin !== 'string') return null;
  const u = new URL(origin);
  if (u.protocol !== 'https:' || u.origin !== origin) return null;
  return {iss,aud,origin};
}

function decode(part) {
  if (!ALPHABET.test(part)) throw Error('invalid base64url');
  return Uint8Array.from(atob(part.replace(/-/g,'+').replace(/_/g,'/')), char=>char.charCodeAt(0));
}
function parse(part) { return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(part))); }

let jwkCache;
async function getKeys(issuer) {
  const now=Date.now();
  if (jwkCache?.issuer === issuer && now < jwkCache.expires) return jwkCache.promise;
  const promise = fetch(issuer + '/cdn-cgi/access/certs',{
    redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(4000),
  }).then(async r=>{
    if (!r.ok) throw Error('Access key request failed');
    const body=await r.json();
    if (!Array.isArray(body.keys) || body.keys.length < 1 || body.keys.length > 20) {
      throw Error('invalid JWK set');
    }
    return body.keys;
  });
  // Failed requests have a brief backoff; successful sets expire to pick up rotation.
  const entry={issuer,expires:now+60000,promise};
  jwkCache=entry;
  promise.catch(()=>{ if (jwkCache===entry) entry.expires=Date.now()+5000; });
  return promise;
}

async function verifyAccess(request,cfg) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || token.length > 8192) return null;
  try {
    const parts=token.split('.');
    if (parts.length!==3) return null;
    const h=parse(parts[0]); const p=parse(parts[1]);
    const now=Math.floor(Date.now()/1000);
    if (h.alg !== 'RS256' || typeof h.kid !== 'string' || !ALPHABET.test(h.kid) ||
        typeof p.sub !== 'string' || !SUBJECT.test(p.sub) ||
        typeof p.email !== 'string' || !p.email.includes('@') ||
        p.iss !== cfg.iss || p.type !== 'app' || !Array.isArray(p.aud) || !p.aud.includes(cfg.aud) ||
        !Number.isSafeInteger(p.exp) || p.exp<=now ||
        !Number.isSafeInteger(p.iat) || p.iat>now+30 || p.iat>=p.exp ||
        (p.nbf!==undefined && (!Number.isSafeInteger(p.nbf) || p.nbf>now))) return null;
    const keys=await getKeys(cfg.iss);
    const jwk=keys.find(key=>key.kid===h.kid && key.kty==='RSA' &&
      (!key.alg || key.alg==='RS256') && (!key.use || key.use==='sig'));
    if (!jwk) return null;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    const good=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),
      new TextEncoder().encode(parts[0]+'.'+parts[1]));
    return good ? p.sub : null;
  } catch {
    return null;
  }
}

async function readShortJSON(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||'') ||
      Number(request.headers.get('content-length')||0)>1024 || !request.body) return null;
  const reader=request.body.getReader();
  const chunks=[];
  let size=0;
  try {
    for (;;) {
      const r=await reader.read();
      if (r.done) break;
      size+=r.value.length;
      if (size>1024) { await reader.cancel(); return null; }
      chunks.push(r.value);
    }
    const bytes=new Uint8Array(size);
    let off=0;
    for (const c of chunks) { bytes.set(c,off); off+=c.length; }
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  } catch { return null; } finally { reader.releaseLock(); }
}

function validate(body) {
  if (!body || typeof body!=='object' || Array.isArray(body) ||
      Object.keys(body).some(key=>!['requestId','kind','amount','itemId'].includes(key)) ||
      typeof body.requestId!=='string' || !UUID4.test(body.requestId) ||
      !Number.isSafeInteger(body.amount) || body.amount<1) return null;
  if (body.kind==='coins' && body.itemId===undefined && body.amount<=MAX_COINS) {
    return {requestId:body.requestId,kind:'coins',amount:body.amount,itemId:''};
  }
  const entry=body.kind==='item' && typeof body.itemId==='string' && BY_ID.get(body.itemId);
  if (entry && body.amount<=entry.limit) {
    return {requestId:body.requestId,kind:'item',amount:body.amount,itemId:entry.id};
  }
  return null;
}

function replay(log,op,subject) {
  if (!log) return null;
  if (log.access_sub!==subject || log.kind!==op.kind || log.item_id!==op.itemId || log.amount!==op.amount) {
    return error(409,'这笔编号已用于其他操作。请不要重复发放。');
  }
  return json({ok:true,replayed:true,requestId:op.requestId,balance:log.balance_after,revision:log.new_revision});
}

const AUDIT_QUERY = 'SELECT access_sub,kind,item_id,amount,balance_after,new_revision FROM self_grant_log WHERE username=? AND request_id=?';

async function runGrant(db,subject,username,op,extractStats) {
  const old=await db.prepare(AUDIT_QUERY).bind(username,op.requestId).first();
  if (old) return replay(old,op,subject);
  const row=await db.prepare('SELECT save_json,updated_at FROM players WHERE username=?').bind(username).first();
  if (!row) return error(409,'未找到绑定的存档，没有发放。');
  let save;
  try { save=JSON.parse(row.save_json); } catch { return error(409,'存档格式异常，没有发放。'); }
  if (!save || typeof save!=='object' || Array.isArray(save) ||
      !Number.isSafeInteger(save.money) || save.money<0 ||
      (save.stash!==undefined && !Array.isArray(save.stash))) {
    return error(409,'存档格式异常，没有发放。');
  }
  if (op.kind==='coins') {
    if (save.money+op.amount>MAX_BALANCE) return error(400,'将超过余额上限，没有发放。');
    save.money+=op.amount;
  } else {
    const {limit:_,...item}=BY_ID.get(op.itemId);
    if (!save.stash) save.stash=[];
    for (let i=0;i<op.amount;i+=1) {
      save.stash.push({...item,uid:'admin_'+crypto.randomUUID()});
    }
  }
  const next=JSON.stringify(save);
  if (next.length>MAX_SAVE || new TextEncoder().encode(next).length>1000000) {
    return error(413,'仓库存档太大，没有发放。');
  }
  const stats=extractStats(save);
  if (![stats.money,stats.stashValue,stats.totalWealth].every(Number.isSafeInteger) ||
      !Number.isSafeInteger(row.updated_at) || row.updated_at>=Number.MAX_SAFE_INTEGER) {
    return error(409,'存档数值异常，没有发放。');
  }
  const now=Date.now();
  const revision=Math.max(now,row.updated_at+1);
  const attempt=crypto.randomUUID();

  // D1 batches are single transactions. Insertion rechecks the current role
  // and exact save snapshot; only this invocation's insertion admits the update.
  const inserted=db.prepare('INSERT INTO self_grant_log '+
    '(username,request_id,access_sub,kind,item_id,amount,applied_at,new_revision,balance_after,attempt_id) '+
    'SELECT p.username,?,?,?,?,?,?,?,?,? FROM players p JOIN self_grant_role r ON r.username=p.username '+
    'WHERE r.access_sub=? AND r.revoked_at IS NULL AND r.granted_at<=? AND r.expires_at>? '+
    'AND p.username=? AND p.updated_at=? AND p.save_json=? '+
    'ON CONFLICT(username,request_id) DO NOTHING')
    .bind(op.requestId,subject,op.kind,op.itemId,op.amount,now,revision,stats.money,attempt,
      subject,now,now,username,row.updated_at,row.save_json);
  const applied=db.prepare('UPDATE players SET save_json=?,money=?,stash_value=?,total_wealth=?,updated_at=? '+
    'WHERE username=? AND updated_at=? AND save_json=? AND EXISTS ('+
    'SELECT 1 FROM self_grant_log al WHERE al.username=players.username AND al.request_id=? AND al.attempt_id=?)')
    .bind(next,stats.money,stats.stashValue,stats.totalWealth,revision,username,row.updated_at,row.save_json,
      op.requestId,attempt);
  const results=await db.batch([inserted,applied]);
  if (results[0]?.meta?.changes===1 && results[1]?.meta?.changes===1) {
    return json({ok:true,replayed:false,requestId:op.requestId,balance:stats.money,revision});
  }
  if (results[0]?.meta?.changes===0 && results[1]?.meta?.changes===0) {
    const duplicate=await db.prepare(AUDIT_QUERY).bind(username,op.requestId).first();
    if (duplicate) return replay(duplicate,op,subject);
    return error(409,'存档刚同步或权限有变化，没有发放。请刷新后台再试。');
  }
  // Do not instruct a new operation number if the outcome is uncertain.
  return error(503,'发放结果未确认。请保留并用同一笔编号重试。');
}

function page(username) {
  const nonce=crypto.randomUUID().replace(/-/g,'');
  const options=CATALOG.map(item=>'<option value="'+view(item.id)+'" data-limit="'+item.limit+'">'+view(item.name)+'</option>').join('');
  const markup=[
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>特工测试发放</title>',
    '<style nonce="'+nonce+'">:root{color-scheme:dark;font:16px system-ui;background:#0b1827;color:#e9fff8}main{box-sizing:border-box;max-width:34rem;margin:8vh auto;padding:1.4rem 1.2rem;background:#102737;border:1px solid #395966;border-radius:1.2rem}h1{font-size:1.55rem}p{line-height:1.55}small{color:#b7d5d8}label{display:grid;gap:.25rem;margin:.8rem 0}select,input,button{font:inherit;padding:.6rem .8rem;min-height:2.65rem;border:1px solid #60818b;border-radius:.55rem;margin:0}button{background:#adefd7;color:#142d2b;font-weight:700;min-width:9rem}button:disabled{opacity:.6}output{display:block;margin-top:.8rem;white-space:pre-wrap}</style>',
    '<main><h1>自己的存档 · 测试发放</h1><p>已绑定账号：<strong>'+view(username)+'</strong></p>',
    '<p><small>发放后该账号不再进入公开排行榜，撤销权限也不会自动恢复上榜。发放后请在游戏内先拉取云档。</small></p>',
    '<form id="grant"><label>发放内容<select id="kind"><option value="coins" data-limit="'+MAX_COINS+'">金币</option>'+options+'</select></label>',
    '<label>数量<input id="amount" type="number" min="1" max="'+MAX_COINS+'" step="1" required inputmode="numeric"></label>',
    '<label><span><input type="checkbox" id="consent" required> 我确认只发放到自己的测试存档，并接受退出公开排行榜</span></label>',
    '<button id="send" type="submit">发放</button><output id="result" role="status"></output></form></main>',
    '<script nonce="'+nonce+'">',
    "(function(){'use strict';const f=document.getElementById('grant'),k=document.getElementById('kind'),q=document.getElementById('amount'),a=document.getElementById('send'),out=document.getElementById('result'),c=document.getElementById('consent');",
    'const storageKey="whale_self_grant_pending_"+'+JSON.stringify(username).replace(/</g,'\\u003c')+';',
    'let pending=null;try{pending=JSON.parse(sessionStorage.getItem(storageKey)||"null");}catch{}',
    'function refresh(){q.max=k.options[k.selectedIndex].dataset.limit;k.disabled=q.disabled=!!pending;a.textContent=pending?"重试这一笔":"发放";}',
    'if(pending){k.value=pending.kind==="coins"?"coins":pending.itemId;q.value=pending.amount;out.textContent="有一笔发放结果待确认，请用同一编号重试。";}refresh();k.addEventListener("change",refresh);',
    'f.addEventListener("submit",async function(event){event.preventDefault();if(a.disabled||!c.checked)return;',
    'if(!pending){const amount=q.valueAsNumber;const coins=k.value==="coins";pending={requestId:crypto.randomUUID(),kind:coins?"coins":"item",amount:amount};if(!coins)pending.itemId=k.value;try{sessionStorage.setItem(storageKey,JSON.stringify(pending));}catch{out.textContent="浏览器未能保存重试编号，没有发放。";pending=null;return;}}',
    'refresh();a.disabled=true;out.textContent="正在确认发放结果…";try{const r=await fetch('+JSON.stringify(WRITE)+',{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify(pending)});',
    'const j=await r.json();if(j.ok&&j.requestId===pending.requestId){out.textContent=(j.replayed?"已核实，这笔发放没有重复。":"发放成功。")+" 请到游戏云档页先拉取。";pending=null;sessionStorage.removeItem(storageKey);q.value="";c.checked=false;}',
    'else if([400,413].includes(r.status)&&typeof j.error==="string"){out.textContent=j.error;pending=null;sessionStorage.removeItem(storageKey);}else{out.textContent=(j.error||"结果未确认。")+" 请使用同一编号，不要另开一笔。";}}',
    'catch{out.textContent="网络或登录中断，结果未确认。可登录后重试同一笔。";}finally{a.disabled=false;refresh();}});})();',
    '</script></html>',
  ].join('\n');
  return new Response(markup,{headers:{
    ...noStore,'Content-Type':'text/html; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; connect-src 'self'; style-src 'nonce-"+nonce+"'; script-src 'nonce-"+nonce+"'",
  }});
}

async function handleSelfGrants(request,env,ensureBaseSchema,extractStats) {
  try {
    const cfg=config(env);
    const url=new URL(request.url);
    const isRead=request.method==='GET' && url.pathname===PAGE;
    const isWrite=request.method==='POST' && url.pathname===WRITE;
    if (!cfg || url.origin!==cfg.origin || (!isRead && !isWrite)) return error(404,'未找到此页。');
    if (isWrite && request.headers.get('Origin')!==cfg.origin) return error(403,'请在已授权的发放页面操作。');
    const subject=await verifyAccess(request,cfg);
    if (!subject) return error(401,'请使用已授权的 Cloudflare Access 账号登录。');
    if (!env.DB) return error(503,'测试存档后台未配置。');
    await ensureBaseSchema(env.DB);
    const at=Date.now();
    const role=await env.DB.prepare('SELECT username FROM self_grant_role WHERE access_sub=? '+
      'AND revoked_at IS NULL AND granted_at<=? AND expires_at>?').bind(subject,at,at).first();
    if (!role) return error(403,'此身份没有有效的自助发放角色。');
    if (isRead) return page(role.username);
    const op=validate(await readShortJSON(request));
    if (!op) return error(400,'数量、物品或发放编号无效，没有发放。');
    return await runGrant(env.DB,subject,role.username,op,extractStats);
  } catch {
    return error(503,'发放结果未确认。请保留同一笔编号。');
  }
}

return {isSelfGrantRoute,handleSelfGrants,verifyAccess,readShortJSON};
})();

// 云档外挂检测 v1：只分析成功保存的快照；不判定作弊、不影响同步。
const SAVE_WATCH = Object.freeze({ windowMs: 60_000, changedLimit: 60, maxAccounts: 256 });
const saveWatchAccounts = new Map();
const saveWatchEncoder = new TextEncoder();

function saveWatchRecord(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function saveWatchCount(v) {
  // 老存档可能用十进制字符串。比较的是类型与可表示性，不比较金额大小或增幅。
  if (typeof v === 'string' && /^\d+$/.test(v.trim())) v = Number(v);
  return Number.isSafeInteger(v) && v >= 0;
}

function cloudSaveShapeSignals(save) {
  if (!saveWatchRecord(save)) return ['save_shape'];
  const signals = new Set();
  if (save.money !== undefined && !saveWatchCount(save.money)) signals.add('money_format');
  if (save.stats !== undefined) {
    if (!saveWatchRecord(save.stats)) signals.add('stats_shape');
    else if (['kills', 'extracts', 'bestRun'].some(k => save.stats[k] !== undefined && !saveWatchCount(save.stats[k]))) {
      signals.add('stats_count_format');
    }
  }
  if (save.discovered !== undefined && !Array.isArray(save.discovered)) signals.add('discovery_shape');
  if (save.stash !== undefined) {
    if (!Array.isArray(save.stash)) signals.add('stash_shape');
    else {
      const uids = new Set();
      for (const item of save.stash) {
        if (!saveWatchRecord(item)) { signals.add('stash_entry_shape'); continue; }
        if (item.value !== undefined && !saveWatchCount(item.value)) signals.add('stash_value_format');
        // 同款藏品可有多个；只检查同一仓库内明确重复的非空实例 ID。
        if (typeof item.uid === 'string' && item.uid.trim()) {
          if (uids.has(item.uid)) signals.add('duplicate_stash_instance');
          uids.add(item.uid);
        }
      }
    }
  }
  return [...signals];
}

function cloudSaveWatchWindow(username, now) {
  const window = Math.floor(now / SAVE_WATCH.windowMs);
  let entry = saveWatchAccounts.get(username);
  if (entry && entry.window > window) return null;
  if (!entry || entry.window !== window) {
    entry = { window, digests: new Set(), shaped: false, burst: false };
  }
  saveWatchAccounts.delete(username);
  saveWatchAccounts.set(username, entry);
  if (saveWatchAccounts.size > SAVE_WATCH.maxAccounts) {
    saveWatchAccounts.delete(saveWatchAccounts.keys().next().value);
  }
  return entry;
}

async function cloudSaveReviewTag(key, username, now) {
  if (typeof key !== 'string' || key.length < 32) return null;
  try {
    const cryptoKey = await crypto.subtle.importKey(
      'raw', saveWatchEncoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const utcDay = new Date(now).toISOString().slice(0, 10);
    const signed = await crypto.subtle.sign('HMAC', cryptoKey, saveWatchEncoder.encode('save-watch:v1:' + utcDay + ':' + username));
    return toHex(signed).slice(0, 24);
  } catch {
    return null;
  }
}

async function observeSuccessfulCloudSave(env, username, save, saveJson, now) {
  const entry = cloudSaveWatchWindow(username, now);
  if (!entry) return;

  const signals = entry.shaped ? [] : cloudSaveShapeSignals(save);
  if (signals.length) entry.shaped = true;

  if (!entry.burst) {
    try {
      const digest = await crypto.subtle.digest('SHA-256', saveWatchEncoder.encode(saveJson));
      // 最多保留到阈值，重复快照（包括非连续的重试）只算一次。
      if (!entry.burst) {
        entry.digests.add(toHex(digest));
        if (entry.digests.size > SAVE_WATCH.changedLimit) {
          entry.burst = true;
          entry.digests.clear();
          signals.push('save_burst_single_isolate');
        }
      }
    } catch { /* 频率统计不可用时，仍可记录已观察到的结构信号。 */ }
  }
  if (!signals.length) return;

  const reviewTag = await cloudSaveReviewTag(env.ANTI_CHEAT_LOG_KEY, username, now);
  const event = { event: 'cloud_save_observation_v1', disposition: 'review_only', signals };
  if (reviewTag) event.review_tag = reviewTag;
  // 只输出枚举，不输出玩家名、令牌、地址、金额、物品明细、快照或其摘要。
  console.warn(event);
}

async function scheduleCloudSaveObservation(ctx, env, username, save, saveJson, now) {
  if (env.ANTI_CHEAT_MODE !== 'observe') return;
  const task = Promise.resolve().then(() => observeSuccessfulCloudSave(env, username, save, saveJson, now)).catch(() => {});
  if (ctx && typeof ctx.waitUntil === 'function') {
    try { ctx.waitUntil(task); return; } catch { /* 不影响已完成的同步。 */ }
  }
  await task;
}

// QR/leaderboard and other saves remain unchanged; this is an authenticated
// exchange of the cost from the stored snapshot, not a client-side grant.
const CORN_COST=100, CORN_CASH=1000000;
const CORN_FIRST_DAY=Date.UTC(2026,11,15,16); // 2026-12-16 UTC+8; first deployment day only
function cornExchangeWindow(ms) {
  const hour=3600000, day=Math.floor((ms+8*hour)/(24*hour))*24*hour-8*hour;
  const firstDay=day===CORN_FIRST_DAY,start=firstDay?day:day+22*hour,end=day+23*hour;
  return {open:ms>=start&&ms<end,start,end,firstDay};
}
function cornExchangeOpen(ms){return cornExchangeWindow(ms).open;}
function cornExchangeWeekStart(ms){
  const dayMs=86400000, utc8=28800000, day=Math.floor((ms+utc8)/dayMs);
  const dow=((day+3)%7+7)%7;
  return (day-dow)*dayMs-utc8;
}
function cornExchangeItems(stash){
  if(!Array.isArray(stash))return [];
  const counts=new Map();
  for(const i of stash)if(typeof i?.uid==='string'&&i.uid)counts.set(i.uid,(counts.get(i.uid)||0)+1);
  return stash.flatMap((i,k)=>i?.id==='corn_cob'&&!i.exhibited&&counts.get(i.uid)===1?[k]:[]);
}
async function redeemCornCash(request,db){
  const auth=request.headers.get('Authorization')||'';
  const token=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
  if(!token)return jsonRes({ok:false,error:'请先登录云档账号。'},401);
  const query=db.prepare('SELECT username,save_json,updated_at,corn_cash_claimed_at FROM players WHERE token=?').bind(token);
  const row=await query.first();
  if(!row)return jsonRes({ok:false,error:'登录凭证无效，请重新登录。'},401);
  let save;
  try{save=JSON.parse(row.save_json)}catch{return jsonRes({ok:false,error:'云档格式异常，未扣费。'},409)}
  if(!save||Array.isArray(save)||!Number.isSafeInteger(save.money)||save.money<0||!Array.isArray(save.stash)||
      !Number.isSafeInteger(row.updated_at)||row.updated_at>=Number.MAX_SAFE_INTEGER){
    return jsonRes({ok:false,error:'云档格式异常，未扣费。'},409);
  }
  const replay=r=>jsonRes({ok:true,alreadyClaimed:true,saveData:{...JSON.parse(r.save_json),cornCashClaimedAt:r.corn_cash_claimed_at},updatedAt:r.updated_at});
  const at=Date.now(),weekStart=cornExchangeWeekStart(at);
  if(row.corn_cash_claimed_at>=weekStart)return replay(row);
  if(!cornExchangeOpen(at))return jsonRes({ok:false,error:'兑换在每天 22:00–23:00（UTC+8）开放。'},403);
  const selected=new Set(cornExchangeItems(save.stash).slice(0,CORN_COST));
  if(selected.size<CORN_COST)return jsonRes({ok:false,error:'仓库未展出的玉米棒不足 100 根。'},409);
  if(save.money+CORN_CASH>1000000000000)return jsonRes({ok:false,error:'金币将超过上限，未扣费。'},409);
  const next={...save,money:save.money+CORN_CASH,stash:save.stash.filter((_,i)=>!selected.has(i)),cornCashClaimedAt:at};
  const payload=JSON.stringify(next), stats=extractStats(next), rev=Math.max(at,row.updated_at+1);
  if(payload.length>300000||!Number.isSafeInteger(stats.totalWealth))return jsonRes({ok:false,error:'云档超过容量或数值范围，未扣费。'},409);
  // One conditional SQL write: spend inventory, credit money, record the account
  // marker, and advance the save revision together. Concurrent claims can only win once.
  const changed=await db.prepare(
    'UPDATE players SET save_json=?,money=?,stash_value=?,total_wealth=?,corn_cash_claimed_at=?,updated_at=? '+
    'WHERE username=? AND token=? AND corn_cash_claimed_at<? AND updated_at=? AND save_json=? RETURNING updated_at'
  ).bind(payload,stats.money,stats.stashValue,stats.totalWealth,at,rev,row.username,token,weekStart,row.updated_at,row.save_json).first();
  if(!changed){
    const latest=await db.prepare('SELECT save_json,updated_at,corn_cash_claimed_at FROM players WHERE token=?').bind(token).first();
    if(latest?.corn_cash_claimed_at>=weekStart)return replay(latest);
    return jsonRes({ok:false,error:'云档刚刚同步，没有扣费。请先拉取云档再试。'},409);
  }
  try{await resetSaveHistoryBaseline(db,row.username,changed.updated_at,payload);}catch{}
  boardCache.clear();
  return jsonRes({ok:true,alreadyClaimed:false,saveData:next,updatedAt:changed.updated_at});
}

// Admin authority is never derived from game data or a client-supplied name.
// A release is inactive unless its start is explicitly configured on the cloud Worker.
const ECLIPSE_POOL_ID='deep-sea-eclipse-01';
const ECLIPSE_DURATION=72*60*60*1000;
const ECLIPSE_TICKET_GRANT=30;
const ECLIPSE_PRICE=100000;
function eclipseSchedule(env,now=Date.now()){
  const raw=env.ECLIPSE_START_UTC;
  const start=typeof raw==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(raw)?Date.parse(raw):NaN;
  const configured=Number.isFinite(start);
  return {poolId:ECLIPSE_POOL_ID,serverNow:now,start:configured?start:null,end:configured?start+ECLIPSE_DURATION:null,
    open:configured&&now>=start&&now<start+ECLIPSE_DURATION};
}
let eclipseSchema;
function ensureEclipse(db){
  return eclipseSchema??=(async()=>{
    const has=async()=>((await db.prepare('PRAGMA table_info(players)').all()).results||[]).some(c=>c.name==='eclipse_ledger');
    if(!await has()){
      try{await db.prepare('ALTER TABLE players ADD COLUMN eclipse_ledger TEXT').run();}
      catch(e){if(!await has())throw e;}
    }
  })().catch(e=>{eclipseSchema=null;throw e;});
}
function eclipseLedger(raw){
  if(raw===null)return {claimed:false,tickets:0,copies:0,pity:0,equipped:false,receipts:{}};
  const l=JSON.parse(raw);
  if(l.id!==ECLIPSE_POOL_ID)throw Error('Invalid Eclipse ledger');
  return l;
}
const eclipseRand=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
const ECLIPSE_WHITE=[
  {id:'tide_glass',name:'磨花的潜水徽章',icon:'🫧',value:160,rarity:'common'},
  {id:'silt_ring',name:'裂纹寄居蟹壳',icon:'⭕',value:220,rarity:'common'},
  {id:'shell_stub',name:'褪色船票',icon:'🐚',value:120,rarity:'common'}
];
function eclipseRoll(l,save,count,allowCoins){
  const results=[];
  let spentTickets=0,spentCoins=0;
  for(let i=0;i<count&&l.copies<4;i++){
    if(l.tickets>0){l.tickets--;spentTickets++;}
    else if(allowCoins&&save.money>=ECLIPSE_PRICE){save.money-=ECLIPSE_PRICE;spentCoins+=ECLIPSE_PRICE;}
    else break;
    l.pity++;
    if(l.pity>=400||eclipseRand()<.004){
      results.push({type:'skin',copies:++l.copies,guaranteed:l.pity>=400});
      l.pity=0;break;
    }
    const r=eclipseRand();
    if(r<.64){
      const loot=ECLIPSE_WHITE[Math.floor(eclipseRand()*ECLIPSE_WHITE.length)];
      save.stash.push({...loot,uid:'eclipse_'+randomHex(16)});
      results.push({type:'collectible',id:loot.id});
    } else {
      const key=r>=.94?'lamp':eclipseRand()<.5?'gel':'foam';
      if(key==='lamp')save.eclipseSupplies.lamp=(save.eclipseSupplies.lamp||0)+1;
      else{save.medicines={...save.medicines};save.medicines[key]=(save.medicines[key]||0)+1;}
      results.push({type:'supply',id:key});
    }
  }
  return {results,spentTickets,spentCoins};
}
async function eclipseRequest(request,env,action){
  const at=Date.now(),schedule=eclipseSchedule(env,at);
  const token=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
  const noStore=(data,status=200)=>{const res=jsonRes(data,status);res.headers.set('Cache-Control','private, no-store');return res;};
  if(action==='status'&&!token)return noStore({ok:true,...schedule,authenticated:false});
  if(!token)return noStore({ok:false,error:'请先登录游戏账号。'},401);
  if(schedule.start===null)return noStore({ok:true,...schedule,authenticated:true});
  await ensureEclipse(env.DB);
  const get=()=>env.DB.prepare('SELECT username, updated_at, save_json, eclipse_ledger FROM players WHERE token=?').bind(token).first();
  const row=await get();if(!row)return noStore({ok:false,error:'登录已失效，请重新登录。'},401);
  const ledger=eclipseLedger(row.eclipse_ledger);
  const state=(l,clock=schedule)=>({...clock,authenticated:true,
    mail:clock.open&&!l.claimed?'unclaimed':l.claimed?'claimed':'unavailable',
    tickets:clock.open?l.tickets:0,copies:l.copies,pity:clock.open?l.pity:0,equipped:l.equipped});
  if(action==='status')return noStore({ok:true,...state(ledger)});
  if(guardActive(env)&&await frozen(env.DB,row.username))return blocked();
  const body=action==='claim'?{}:await request.json().catch(()=>null);
  if(!body||body.poolId!==ECLIPSE_POOL_ID&&action!=='claim')return noStore({ok:false,error:'抽奖池不匹配。'},400);
  if(action==='draw'&&(!/^[0-9a-f-]{36}$/.test(body.requestId)||![1,10].includes(body.count)))return noStore({ok:false,error:'抽取请求无效。'},400);
  if(action==='wear'&&typeof body.equipped!=='boolean')return noStore({ok:false,error:'外观状态无效。'},400);
  const replayKey=action==='draw'?body.requestId:null;
  if(replayKey&&Object.hasOwn(ledger.receipts,replayKey)){
    return noStore({ok:true,...state(ledger),draw:ledger.receipts[replayKey],replayed:true,saveData:JSON.parse(row.save_json),updatedAt:row.updated_at});
  }
  if(!schedule.open&&action!=='wear'&&action!=='redeem')return noStore({ok:false,error:'活动尚未开启或已经结束。'},403);
  if(action==='claim'&&ledger.claimed)return noStore({ok:true,...state(ledger),replayed:true});
  const base=JSON.parse(row.save_json);
  const l={...ledger,id:ECLIPSE_POOL_ID};
  let changed,draw;
  if(action==='claim'){
    l.claimed=true;l.tickets=ECLIPSE_TICKET_GRANT;
  }else if(action==='wear'){
    if(body.equipped&&!l.copies)return noStore({ok:false,error:'尚未获得深海日蚀。'},409);
    l.equipped=body.equipped;
  }else{
    if(body.expectedUpdatedAt!==row.updated_at)return noStore({ok:false,error:'云档刚刚更新，请重新同步。'},409);
    if(!Number.isSafeInteger(base.money)||base.money<0||!Array.isArray(base.stash))return noStore({ok:false,error:'云档格式异常，未扣券。'},409);
    base.eclipseSupplies={...(base.eclipseSupplies||{})};
    if(action==='redeem'){
      if((base.eclipseSupplies.lamp||0)<3)return noStore({ok:false,error:'夜光鱼灯不足三盏。'},409);
      base.eclipseSupplies.lamp-=3;base.eclipseSupplies.flare=(base.eclipseSupplies.flare||0)+1;
    }else draw=eclipseRoll(l,base,body.count,body.allowCoins===true);
    if(action==='draw'&&!draw.results.length)return noStore({ok:false,error:l.copies===4?'外观已满命。':'专用券和金币不足。'},409);
    l.receipts[replayKey]=draw;
    // At most 1,600 draws per account (400 pity × 4); receipts stay replayable for the entire event.
    const save=JSON.stringify(base),st=extractStats(base);
    if(save.length>300000)return noStore({ok:false,error:'仓库容量不足，未扣券。'},409);
    if(action==='draw'&&!eclipseSchedule(env).open)return noStore({ok:false,error:'活动已经结束。'},403);
    const txRev=Math.max(Date.now(),(row.updated_at||0)+1);
    l.lastSpendRev=txRev;
    changed=await env.DB.prepare('UPDATE players SET eclipse_ledger=?,save_json=?,money=?,stash_value=?,total_wealth=?,updated_at=MAX(?,updated_at+1) WHERE token=? AND updated_at=? AND eclipse_ledger IS ? RETURNING updated_at').bind(JSON.stringify(l),save,st.money,st.stashValue,st.totalWealth,txRev,token,row.updated_at,row.eclipse_ledger).first();
    if(!changed)return noStore({ok:false,error:'云档刚刚更新，未重复扣券。'},409);
    try{await resetSaveHistoryBaseline(env.DB,row.username,changed.updated_at,save);}catch{}
    boardCache.clear();
    return noStore({ok:true,...state(l,eclipseSchedule(env)),draw,saveData:base,updatedAt:changed.updated_at});
  }
  if(action==='claim'&&!eclipseSchedule(env).open)return noStore({ok:false,error:'活动已经结束。'},403);
  changed=await env.DB.prepare('UPDATE players SET eclipse_ledger=? WHERE token=? AND eclipse_ledger IS ? RETURNING username').bind(JSON.stringify(l),token,row.eclipse_ledger).first();
  if(!changed){
    const latest=await get(), saved=latest&&eclipseLedger(latest.eclipse_ledger);
    if(action==='claim'&&saved?.claimed)return noStore({ok:true,...state(saved,eclipseSchedule(env)),replayed:true});
    return noStore({ok:false,error:'资料刚刚更新，请重试。'},409);
  }
  return noStore({ok:true,...state(l,eclipseSchedule(env))});
}

// Collection room: paid entitlements are recorded by the server, never by the save uploader.
const COLLECTION_REVISION='room-r20261218-1';
const ROOM_BASE=6, ROOM_MAX=16, ROOM_PRICE=1000000;
function roomLedger(save){
  const src=save?.roomExpandLedger;
  if(!Array.isArray(src))return [];
  const seen=new Set();
  return src.filter(r=>{
    if(!r||typeof r.id!=='string'||!/^[-a-f0-9]{36}$/.test(r.id)||seen.has(r.id)||![0,1,2].includes(r.wing))return false;
    seen.add(r.id);return true;
  }).slice(0,ROOM_MAX-ROOM_BASE);
}
function normalizeRoomSave(incoming,prior){
  const ledger=roomLedger(prior);
  if(ledger.length||Object.hasOwn(prior,'roomExpandLedger')){
    incoming.roomExpandLedger=ledger;
    incoming.roomExtraWings=ledger.map(r=>r.wing);
  }else{delete incoming.roomExpandLedger;delete incoming.roomExtraWings;}
  if(!Array.isArray(incoming.stash))return;
  const limit=ROOM_BASE+ledger.length;
  const placed=new Map();
  for(const it of incoming.stash){
    if(!it||it.exhibited!==true)continue;
    if(typeof it.uid!=='string'||placed.has(it.uid)||placed.size>=limit){delete it.exhibited;continue;}
    placed.set(it.uid,it);
  }
  if(Array.isArray(incoming.roomLayout)){
    const used=new Set();
    incoming.roomLayout=Array.from({length:limit},(_,slot)=>{
      const x=incoming.roomLayout[slot];
      if(typeof x!=='string'||!placed.has(x)||used.has(x))return null;
      used.add(x);return x;
    });
  }else delete incoming.roomLayout;
}
async function galleryOwner(db,user){
  try{
    // Only a numbered memorial is public. The award ledger owns the serial,
    // independently of the player's editable stash and room layout.
    return await db.prepare(
      'SELECT p.username,p.save_json,a.edition FROM players p '+
      'LEFT JOIN court_awards_v1 a ON a.username=p.username WHERE p.username=?'
    ).bind(user).first();
  }catch(error){
    // Court creates its own tables on first use, including on new installations.
    if(!/no such table:\s*(?:main\.)?court_awards_v1\b/i.test(error.message))throw error;
    return db.prepare('SELECT username,save_json FROM players WHERE username=?').bind(user).first();
  }
}
function publicCollectionItems(s){
  const limit=ROOM_BASE+roomLedger(s).length;
  const stash=Array.isArray(s?.stash)?s.stash:[];
  const items=new Map();
  for(const it of stash){
    if(it?.id==='tide_queen_memento')continue;
    if(it?.exhibited===true&&typeof it.id==='string'&&typeof it.uid==='string'&&!items.has(it.uid)&&items.size<limit)items.set(it.uid,it);
  }
  const layout=Array.isArray(s?.roomLayout)?s.roomLayout:[];
  const ordered=Array.from({length:limit},(_,i)=>{
    const uid=layout[i],it=items.get(uid);if(it)items.delete(uid);return it??null;
  });
  for(const it of items.values()){const pos=ordered.indexOf(null);if(pos>=0)ordered[pos]=it;}
  return ordered.map(it=>it?{id:it.id,value:Math.max(0,Math.floor(Number(it.value)||0))}:null);
}
async function expandCollectionRoom(request,env){
  const token=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if(!token)return jsonRes({ok:false,error:'登录后才可扩建。'},401);
  const body=await request.json().catch(()=>null);
  if(!body||![0,1,2].includes(body.wing)||typeof body.requestId!=='string'||!/^[-a-f0-9]{36}$/.test(body.requestId)){
    return jsonRes({ok:false,error:'扩建请求无效。'},400);
  }
  const get=()=>env.DB.prepare('SELECT username,save_json,updated_at FROM players WHERE token=?').bind(token).first();
  const row=await get();
  if(!row)return jsonRes({ok:false,error:'登录已失效，请重新登录。'},401);
  if(guardActive(env)&&await frozen(env.DB,row.username))return blocked();
  const base=JSON.parse(row.save_json);
  const ledger=roomLedger(base),saved=ledger.findIndex(r=>r.id===body.requestId);
  const receipt=(r,s,slot,replayed)=>{const res=jsonRes({ok:true,saveData:s,updatedAt:r.updated_at,slot,replayed});res.headers.set('Cache-Control','private, no-store');return res;};
  if(saved>=0){
    if(ledger[saved].wing!==body.wing)return jsonRes({ok:false,error:'此请求已用于其他展区。'},409);
    return receipt(row,base,ROOM_BASE+saved,true);
  }
  if(ledger.length>=ROOM_MAX-ROOM_BASE)return jsonRes({ok:false,error:'已达到 16 个展位的上限。'},409);
  if(body.expectedUpdatedAt!==row.updated_at)return jsonRes({ok:false,error:'云档刚更新，未扣金币，请先拉取。'},409);
  if(!Number.isSafeInteger(base?.money)||base.money<ROOM_PRICE)return jsonRes({ok:false,error:'金币不足 100 万。'},409);
  const next={...base,money:base.money-ROOM_PRICE};
  const paid={roomExpandLedger:[...ledger,{id:body.requestId,wing:body.wing}]};
  normalizeRoomSave(next,paid);
  const saveJson=JSON.stringify(next), st=extractStats(next);
  if(saveJson.length>300000||!Number.isSafeInteger(st.totalWealth))return jsonRes({ok:false,error:'存档过大或金额异常，未扣费。'},409);
  const change=await env.DB.prepare('UPDATE players SET save_json=?,money=?,total_wealth=?,stash_value=?,updated_at=MAX(?,updated_at+1) WHERE token=? AND updated_at=? AND save_json=? RETURNING updated_at')
    .bind(saveJson,st.money,st.totalWealth,st.stashValue,Date.now(),token,row.updated_at,row.save_json).first();
  if(change){try{await resetSaveHistoryBaseline(env.DB,row.username,change.updated_at,saveJson);}catch{}boardCache.clear();return receipt(change,next,ROOM_BASE+ledger.length,false);}
  const latest=await get();
  if(latest){
    const current=JSON.parse(latest.save_json),list=roomLedger(current);
    const i=list.findIndex(x=>x.id===body.requestId&&x.wing===body.wing);
    if(i>=0)return receipt(latest,current,ROOM_BASE+i,true);
  }
  return jsonRes({ok:false,error:'云档刚更新，未重复扣金币。'},409);
}

// Feiyue release candidate: ownership, balance and forging rolls live on the Worker.
// Keep disabled until the production client and instance settlement are ready.
const FEI_STORE_PRICES=Object.freeze({hero:10000000,skin:20000000,theme:31660000});
const FEI_FORGE_FEE=100000, FEI_RECEIPT_LIMIT=12;
const FEI_SKINS=new Set(['feiyue_court','feiyue_summer']);
const validFeiRequestId=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
function feiStoreRecord(save){
  const raw=save?.feiStoreV1;
  const hero=raw?.hero===true;
  return {hero,skin:hero&&raw?.skin===true,theme:raw?.theme===true,
    rank:hero&&Number.isInteger(raw?.rank)&&raw.rank>=0&&raw.rank<=7?raw.rank:0,
    history:Array.isArray(raw?.history)?raw.history.filter(x=>x&&validFeiRequestId(x.id)).slice(-FEI_RECEIPT_LIMIT):[]};
}
function preserveFeiEntitlements(incoming,previous){
  const hasStore=Object.hasOwn(previous||{},'feiStoreV1');
  const fei=feiStoreRecord(previous);
  // The editable client save is never an authority for purchased entitlements.
  if (hasStore) incoming.feiStoreV1=fei;
  else delete incoming.feiStoreV1;
  if (Array.isArray(incoming.ownedHeroes)||fei.hero) {
    incoming.ownedHeroes=(Array.isArray(incoming.ownedHeroes)?incoming.ownedHeroes:[]).filter(id=>id!=='feiyue');
    if(fei.hero)incoming.ownedHeroes.push('feiyue');
  }
  if (Array.isArray(incoming.ownedSkins)||fei.hero) {
    incoming.ownedSkins=(Array.isArray(incoming.ownedSkins)?incoming.ownedSkins:[]).filter(id=>!FEI_SKINS.has(id));
    if(fei.hero)incoming.ownedSkins.push('feiyue_court');
    if(fei.skin)incoming.ownedSkins.push('feiyue_summer');
  }
  if (Array.isArray(incoming.ownedThemes)||fei.theme) {
    incoming.ownedThemes=(Array.isArray(incoming.ownedThemes)?incoming.ownedThemes:[]).filter(id=>id!=='feiyue');
    if(fei.theme)incoming.ownedThemes.push('feiyue');
  }
  if(hasStore)incoming.feiyueRank=fei.rank;else delete incoming.feiyueRank;
  const eq=incoming?.equipped;
  if(eq&&typeof eq==='object'&&!Array.isArray(eq)){
    if(eq.heroId==='feiyue'&&!fei.hero){eq.heroId='whale';eq.skinId='azure';}
    else if(eq.heroId==='feiyue'&&(!FEI_SKINS.has(eq.skinId)||eq.skinId==='feiyue_summer'&&!fei.skin))eq.skinId='feiyue_court';
    else if(eq.heroId!=='feiyue'&&FEI_SKINS.has(eq.skinId)){
      const defaults={whale:'azure',gpt:'gpt_lotus',gemini:'gem_star',claude:'claude_amber'};
      eq.skinId=defaults[eq.heroId]||'azure';
    }
  }
}
function feiStoreTransition(base,kind,count,random){
  const record=feiStoreRecord(base),next={...base};
  if(!Number.isSafeInteger(base.money)||base.money<0)return {error:'金币数据异常，未操作。'};
  let paid,entries=[];
  if(kind==='forge'){
    if(!record.hero||record.rank>=7)return {error:'需要先解锁绯月，且刀阶未满。'};
    let attempts=Math.min(count,Math.floor(base.money/FEI_FORGE_FEE));
    if(!attempts)return {error:'游戏金币不足。'};
    while(attempts--&&record.rank<7){
      const probability=.1/2**record.rank,ok=random()<probability;
      if(ok)record.rank++;
      entries.push({ok,rank:record.rank,prob:probability});
    }
    paid=entries.length*FEI_FORGE_FEE;
  }else{
    if(record[kind])return {error:'已拥有，无需再次购买。'};
    if(kind==='skin'&&!record.hero)return {error:'请先解锁绯月。'};
    paid=FEI_STORE_PRICES[kind];
    if(base.money<paid)return {error:'游戏金币不足。'};
    record[kind]=true;
  }
  next.money=base.money-paid;
  next.feiStoreV1=record;
  if(kind==='hero'||kind==='skin')next.equipped={...base.equipped,heroId:'feiyue',skinId:kind==='skin'?'feiyue_summer':'feiyue_court'};
  preserveFeiEntitlements(next,next);
  return {next,receipt:{paid,rank:record.rank,attempted:entries.length,entries}};
}
async function feiStoreRequest(request,env){
  if(env.FEIYUE_STORE_ENABLED!=='true')return jsonRes({ok:false,error:'绯月尚未开放。'},404);
  const token=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if(!token)return jsonRes({ok:false,error:'请先登录。'},401);
  const body=await request.json().catch(()=>null);
  const kind=body?.kind,count=body?.count??1,id=body?.requestId;
  if(!validFeiRequestId(id)||!Object.hasOwn(FEI_STORE_PRICES,kind)&&kind!=='forge'||
     (kind==='forge'?![1,10,100].includes(count):count!==1)||!Number.isSafeInteger(body.expectedUpdatedAt))return jsonRes({ok:false,error:'请求格式有误。'},400);
  const get=()=>env.DB.prepare('SELECT username,save_json,updated_at FROM players WHERE token=?').bind(token).first();
  const row=await get();
  if(!row)return jsonRes({ok:false,error:'登录已失效。'},401);
  const guarded=guardActive(env);
  if(guarded&&await frozen(env.DB,row.username))return blocked();
  const reply=(saveData,updatedAt,receipt,replayed)=>{
    const res=jsonRes({ok:true,saveData,updatedAt,receipt,replayed});res.headers.set('Cache-Control','private, no-store');return res;
  };
  const replay=(rec,rev)=>{
    const saved=feiStoreRecord(rec).history.find(x=>x.id===id);
    return saved?(saved.kind===kind&&saved.count===count?reply(rec,rev,saved.receipt,true):jsonRes({ok:false,error:'操作标识已用于其他请求。'},409)):null;
  };
  const base=JSON.parse(row.save_json),known=replay(base,row.updated_at);
  if(known)return known;
  if(row.updated_at!==body.expectedUpdatedAt)return jsonRes({ok:false,error:'云档已经更新，未扣款。请先同步。'},409);
  const tx=feiStoreTransition(base,kind,count,()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296);
  if(tx.error)return jsonRes({ok:false,error:tx.error,code:'FEI_STORE_REJECTED'},409);
  const {next,receipt}=tx;
  next.feiStoreV1.history=[...next.feiStoreV1.history,{id,kind,count,receipt}].slice(-FEI_RECEIPT_LIMIT);
  const saveJson=JSON.stringify(next),st=extractStats(next);
  if(saveJson.length>300000||!Number.isSafeInteger(st.totalWealth))return jsonRes({ok:false,error:'存档或金额超限，未扣款。'},409);
  const frozenCheck=guarded?' AND NOT EXISTS(SELECT 1 FROM guard_state g WHERE g.username=players.username AND g.frozen=1)':'';
  const changed=await env.DB.prepare('UPDATE players SET save_json=?,skin_id=?,money=?,total_wealth=?,stash_value=?,updated_at=MAX(?,updated_at+1) WHERE token=? AND updated_at=? AND save_json=?'+frozenCheck+' RETURNING updated_at')
    .bind(saveJson,st.skinId,st.money,st.totalWealth,st.stashValue,Date.now(),token,row.updated_at,row.save_json).first();
  if(changed){try{await resetSaveHistoryBaseline(env.DB,row.username,changed.updated_at,saveJson);}catch{}boardCache.clear();return reply(next,changed.updated_at,receipt,false);}
  const latest=await get();
  if(guarded&&latest&&await frozen(env.DB,latest.username))return blocked();
  return latest&&replay(JSON.parse(latest.save_json),latest.updated_at)||jsonRes({ok:false,error:'云档已经更新，未重复扣款。'},409);
}

// One pending palace run per authenticated account. The release gate stays off
// until the host can prove victory and settle it against the production save.
async function ensureFeiPalaceRuns(db){
  await db.prepare(`CREATE TABLE IF NOT EXISTS feiyue_palace_run (
    username TEXT PRIMARY KEY, start_id TEXT NOT NULL, run_id TEXT NOT NULL,
    seed TEXT NOT NULL, expires_at INTEGER NOT NULL, replay_context TEXT,
    status TEXT NOT NULL CHECK(status IN ('active','abandoned'))
  )`).run();
}
// Production introduction: this run table was never enabled before the replay schema.
function feiReplayContext(save,seed,warnings){
 const e=save.equipped||{},f=feiStoreRecord(save),arm=e.heroId!=='feiyue';
 const id=(x,d)=>typeof x==='string'&&x.length>0&&x.length<100?x:d;
 const num=(x,cap)=>Number.isSafeInteger(x)?Math.min(cap,Math.max(0,x)):undefined;
 const skinId=arm?id(e.skinId,'azure'):'azure',weaponId=arm?id(e.weaponId,'bubble_smg'):'bubble_smg';
 const armorId=arm?id(e.armorId,'cloth'):'cloth',medicines=arm?Object.fromEntries(['gel','foam','rush'].map(k=>[k,num(save.medicines?.[k],2)||0])):{};
 const accessoryId=arm&&['dusk_tide_echo','corn_charm'].includes(e.accessoryId)?e.accessoryId:null;
 return {profile:{hero:f.hero,skin:f.skin,rank:f.rank,activeHero:e.heroId,selected:e.skinId==='feiyue_summer'&&f.skin?'summer':'court'},
  config:{mapId:'moon_palace',difficultyId:'normal',raidSeed:seed,skinId,weaponId,palaceArmory:arm,palacePeak:'',armorId,
   backpackId:arm?e.backpackId:undefined,safeboxId:arm?e.safeboxId:undefined,
   weaponDurability:arm?num(save.weaponDurability?.[weaponId],100000):undefined,armorDurability:arm?num(save.armorDurability?.[armorId],100000):undefined,
   accessoryId,cornCharm:accessoryId==='corn_charm',eclipseTier:0,medkits:3,medicines,palaceCheckpoint:false,warnings:warnings===true,online:false}};
}
async function feiPalaceLifecycle(request,env,action){
  if(env.FEIYUE_PALACE_ENABLED!=='true')return jsonRes({ok:false,error:'朱汐宫尚未开放。'},404);
  const token=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if(!token)return jsonRes({ok:false,error:'请先登录。'},401);
  const body=await request.json().catch(()=>null);
  const key=action==='begin'?body?.requestId:body?.run;
  if(!validFeiRequestId(key))return jsonRes({ok:false,error:'对局请求格式有误。'},400);
  const row=await env.DB.prepare('SELECT username,save_json FROM players WHERE token=?').bind(token).first();
  if(!row)return jsonRes({ok:false,error:'登录已失效。'},401);
  const guarded=guardActive(env);
  if(guarded&&await frozen(env.DB,row.username))return blocked();
  const reply=data=>{
    const r=jsonRes({ok:true,...data});r.headers.set('Cache-Control','private, no-store');return r;
  };
  const now=Date.now();
  await ensureFeiPalaceRuns(env.DB);
  const get=()=>env.DB.prepare('SELECT * FROM feiyue_palace_run WHERE username=?').bind(row.username).first();
  if(action==='abandon'){
    const done=await env.DB.prepare(`UPDATE feiyue_palace_run SET status='abandoned'
      WHERE username=? AND run_id=? AND status='active'
      AND EXISTS (SELECT 1 FROM players WHERE username=? AND token=?) RETURNING run_id`)
      .bind(row.username,key,row.username,token).first();
    if(done)return reply({run:key});
    const previous=await get();
    if(previous?.run_id===key&&previous.status==='abandoned')return reply({run:key,replayed:true});
    return jsonRes({ok:false,error:'没有该对局。'},404);
  }
  const base=JSON.parse(row.save_json), hero=base?.equipped?.heroId;
  if(!['whale','gpt','claude','gemini','feiyue'].includes(hero)||hero==='feiyue'&&!feiStoreRecord(base).hero)
    return jsonRes({ok:false,error:'当前特工不可出击。'},409);
  const seed=crypto.randomUUID(),context=feiReplayContext(base,seed,body.warnings);
  const changed=await env.DB.prepare(`INSERT INTO feiyue_palace_run
    (username,start_id,run_id,seed,expires_at,replay_context,status)
    SELECT ?,?,?,?,?,?,'active' WHERE EXISTS (SELECT 1 FROM players
      WHERE username=? AND token=? AND save_json=?${guarded?' AND NOT EXISTS(SELECT 1 FROM guard_state g WHERE g.username=players.username AND g.frozen=1)':''})
    ON CONFLICT(username) DO UPDATE SET start_id=excluded.start_id,run_id=excluded.run_id,
      seed=excluded.seed,expires_at=excluded.expires_at,replay_context=excluded.replay_context,status='active'
    WHERE feiyue_palace_run.start_id<>excluded.start_id AND
      (feiyue_palace_run.status='abandoned' OR feiyue_palace_run.expires_at<=?)
    RETURNING run_id,seed,expires_at`)
    .bind(row.username,key,crypto.randomUUID(),seed,now+15*60*1000,JSON.stringify(context),
      row.username,token,row.save_json,now).first();
  if(changed)return reply({run:changed.run_id,seed:changed.seed,config:context.config,expiresAt:changed.expires_at});
  const previous=await get();
  if(previous?.status==='active'&&previous.expires_at>now){
    const owner=await env.DB.prepare('SELECT username FROM players WHERE token=?').bind(token).first();
    if(owner?.username!==row.username)return jsonRes({ok:false,error:'登录已失效。'},401);
    if(guarded&&await frozen(env.DB,row.username))return blocked();
    if(previous.start_id===key)
      return reply({run:previous.run_id,seed:previous.seed,config:JSON.parse(previous.replay_context).config,expiresAt:previous.expires_at,replayed:true});
    const response=jsonRes({ok:false,code:'PALACE_ACTIVE_RUN',activeRun:previous.run_id,error:'上一局尚未结束。确认不再继续后，可选择放弃上一局。'},409);
    response.headers.set('Cache-Control','private, no-store');return response;
  }
  return jsonRes({ok:false,error:'整备状态已更新，请先同步。'},409);
}

// Palace rewards are separate from normal inventory and absent from client-authoritative saves.
const FEI_PALACE_LOOT=Object.freeze({palace_buckle:390,palace_bowl:440,palace_spoon:500,
  palace_brick:1320,palace_sachet:1440,palace_ruler:4350,palace_bell:4900,palace_echo:11900,
  palace_lacquer:13200,palace_manual:38500,palace_goldBell:42600,palace_writ:113000,palace_jade:121000});
function feiPalaceCatalogue(save){
  const source=save?.feiPalaceV1?.catalogue;
  return Object.fromEntries(Object.keys(FEI_PALACE_LOOT).flatMap(id=>
    Number.isSafeInteger(source?.[id])&&source[id]>0?[[id,source[id]]]:[]));
}
function feiPalaceReward(base,loot){
  if(!Array.isArray(loot)||loot.length>40||!Number.isSafeInteger(base.money)||base.money<0)return null;
  const catalogue=feiPalaceCatalogue(base),uids=new Set(),verified=[];
  for(const item of loot){
    if(!item||typeof item.id!=='string'||!Object.hasOwn(FEI_PALACE_LOOT,item.id)||
      typeof item.uid!=='string'||!item.uid||item.uid.length>100||uids.has(item.uid))return null;
    uids.add(item.uid);
    if(!Number.isSafeInteger((catalogue[item.id]||0)+1))return null;
    catalogue[item.id]=(catalogue[item.id]||0)+1;verified.push(item.id);
  }
  const gold=3000+Math.min(60000,Math.floor(verified.reduce((v,id)=>v+FEI_PALACE_LOOT[id],0)*.04));
  if(!Number.isSafeInteger(base.money+gold))return null;
  return {next:{...base,money:base.money+gold,feiPalaceV1:{catalogue}},receipt:{gold,kept:verified.length,catalogue}};
}

async function feiPalaceFinish(request,env){
  if(env.FEIYUE_PALACE_ENABLED!=='true')return jsonRes({ok:false,error:'朱汐宫尚未开放。'},404);
  const token=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if(!token)return jsonRes({ok:false,error:'请先登录。'},401);
  const text=await request.text();
  if(text.length>2100000)return jsonRes({ok:false,error:'结算凭据超限。'},413);
  let body;try{body=JSON.parse(text);}catch{}
  if(!validFeiRequestId(body?.run)||typeof body.success!=='boolean')
    return jsonRes({ok:false,error:'对局请求格式有误。'},400);
  if(!body.success){
    const delegated=new Request(request.url,{method:'POST',headers:request.headers,body:JSON.stringify({run:body.run})});
    return feiPalaceLifecycle(delegated,env,'abandon');
  }
  const db=env.DB,guarded=guardActive(env);
  const readPlayer=()=>db.prepare('SELECT username,save_json,updated_at FROM players WHERE token=?').bind(token).first();
  const first=await readPlayer();
  if(!first)return jsonRes({ok:false,error:'登录已失效。'},401);
  if(guarded&&await frozen(db,first.username))return blocked();
  await db.prepare(`CREATE TABLE IF NOT EXISTS feiyue_palace_receipt (
    username TEXT NOT NULL, run_id TEXT NOT NULL, receipt_json TEXT NOT NULL,
    PRIMARY KEY(username,run_id)
  )`).run();
  const reply=(row,receipt,replayed)=>{
    const r=jsonRes({ok:true,run:body.run,...receipt,saveData:JSON.parse(row.save_json),updatedAt:row.updated_at,replayed});
    r.headers.set('Cache-Control','private, no-store');return r;
  };
  const readReceipt=()=>db.prepare('SELECT receipt_json FROM feiyue_palace_receipt WHERE username=? AND run_id=?')
    .bind(first.username,body.run).first();
  const previous=await readReceipt();
  if(previous){
    const row=await readPlayer();
    return row&&row.username===first.username?reply(row,JSON.parse(previous.receipt_json),true):
      jsonRes({ok:false,error:'登录已失效。'},401);
  }
  await ensureFeiPalaceRuns(db);
  const run=await db.prepare('SELECT * FROM feiyue_palace_run WHERE username=? AND run_id=? AND status=\'active\'')
    .bind(first.username,body.run).first();
  if(!run||run.expires_at<Date.now()){
    const race=await readReceipt(),player=race?await readPlayer():null;
    if(race&&player?.username===first.username)return reply(player,JSON.parse(race.receipt_json),true);
    return jsonRes({ok:false,error:'该对局已退出或过期。',code:'PALACE_RUN_CLOSED'},422);
  }
  if(!env.PALACE_VERIFIER?.fetch)return jsonRes({ok:false,error:'无法核验对局结果，奖励尚未发放。'},503);
  if(typeof body.evidence!=='string'||body.evidence.length<1||body.evidence.length>1800000)
    return jsonRes({ok:false,error:'缺少有效对局凭据。'},422);
  let verdict;
  try{
    const proof=await env.PALACE_VERIFIER.fetch(new Request('https://palace.internal/verify',{method:'POST',
      headers:{'Content-Type':'application/json','x-palace-run':run.run_id},body:JSON.stringify({account:first.username,run:run.run_id,
        seed:run.seed,context:JSON.parse(run.replay_context),elapsed:Math.max(0,Date.now()-(run.expires_at-900000)),evidence:body.evidence})}));
    if(!proof.ok)return jsonRes({ok:false,error:'服务端暂未确认通关。'},proof.status>=500?503:422);
    verdict=await proof.json();
  }catch{return jsonRes({ok:false,error:'对局核验暂不可用，请重试结算。'},503);}
  if(verdict?.account!==first.username||verdict?.run!==run.run_id||verdict?.seed!==run.seed||
    verdict?.extracted!==true||verdict?.bossDefeated!==true)
    return jsonRes({ok:false,error:'未核验首领击败并成功撤离。'},422);
  for(let attempt=0;attempt<4;attempt++){
    const player=await readPlayer();
    if(!player||player.username!==first.username)return jsonRes({ok:false,error:'登录已失效。'},401);
    if(guarded&&await frozen(db,player.username))return blocked();
    const existing=await readReceipt();
    if(existing){
      const latest=await readPlayer();
      return latest&&latest.username===first.username?reply(latest,JSON.parse(existing.receipt_json),true):
        jsonRes({ok:false,error:'登录已失效。'},401);
    }
    const reward=feiPalaceReward(JSON.parse(player.save_json),verdict.kept);
    if(!reward)return jsonRes({ok:false,error:'奖励数据未通过核对。'},422);
    const {next,receipt}=reward,now=Date.now();
    const cfg=JSON.parse(run.replay_context||'{}').config||{};
    if(cfg.palaceArmory){
      for(const key of ['weapon','armor']){
        const field=key+'Durability',max=verdict[key+'MaxDurability'],end=verdict[field],id=cfg[key+'Id'];
        if(!id||!Number.isSafeInteger(max)||max<=0||max>100000||!Number.isSafeInteger(end)||end<0||end>max)continue;
        const start=Math.max(0,Math.min(max,cfg[field]??max)),wear=Math.max(0,start-end);
        if(!wear)continue;
        const current=next[field]?.[id]??max;
        next[field]={...(next[field]||{}),[id]:Math.max(0,Math.min(max,current)-wear)};
      }
      for(const id of ['gel','foam','rush']){
        const used=verdict.medicineUsed?.[id];
        if(!Number.isSafeInteger(used)||used<1||used>(cfg.medicines?.[id]||0))continue;
        next.medicines={...(next.medicines||{}),[id]:Math.max(0,(next.medicines?.[id]||0)-used)};
      }
    }
    const tag=crypto.randomUUID();next.feiPalaceV1.tx=tag;
    const saveJson=JSON.stringify(next),st=extractStats(next);
    if(saveJson.length>300000||!Number.isSafeInteger(st.totalWealth))
      return jsonRes({ok:false,error:'存档或金额超限，未发放奖励。'},422);
    const notFrozen=guarded?' AND NOT EXISTS (SELECT 1 FROM guard_state g WHERE g.username=players.username AND g.frozen=1)':'';
    const result=await db.batch([
      db.prepare(`UPDATE players SET save_json=?,money=?,total_wealth=?,updated_at=MAX(?,updated_at+1)
        WHERE token=? AND username=? AND updated_at=? AND save_json=?${notFrozen}
        AND EXISTS(SELECT 1 FROM feiyue_palace_run WHERE username=? AND run_id=? AND status='active' AND expires_at>=?)
        AND NOT EXISTS(SELECT 1 FROM feiyue_palace_receipt WHERE username=? AND run_id=?)
        RETURNING updated_at`).bind(saveJson,st.money,st.totalWealth,now,token,first.username,
        player.updated_at,player.save_json,first.username,body.run,now,first.username,body.run),
      db.prepare(`INSERT INTO feiyue_palace_receipt(username,run_id,receipt_json)
        SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM players WHERE username=? AND token=?
          AND json_extract(save_json,'$.feiPalaceV1.tx')=?)`)
        .bind(first.username,body.run,JSON.stringify(receipt),first.username,token,tag),
      db.prepare(`UPDATE feiyue_palace_run SET status='abandoned' WHERE username=? AND run_id=? AND status='active'
        AND EXISTS(SELECT 1 FROM feiyue_palace_receipt WHERE username=? AND run_id=?)`)
        .bind(first.username,body.run,first.username,body.run)
    ]);
    const updatedAt=result[0].results?.[0]?.updated_at;
    if(Number.isSafeInteger(updatedAt)){
      try{await resetSaveHistoryBaseline(db,first.username,updatedAt,saveJson);}catch{}
      boardCache.clear();return reply({save_json:saveJson,updated_at:updatedAt},receipt,false);
    }
  }
  return jsonRes({ok:false,error:'云档正忙或该对局已结束，未重复发放。'},409);
}

const OWNER='222';
const basePrices=Object.freeze({tide_glass:160,silt_ring:220,shell_stub:120,"whale_tiara":28320000,"whale_song":28320000,"dried_fish":1600,"shell_btn":2100,"sea_bolt":2400,"bubble_soda":2800,"tape_blue":3200,"drift_bottle":2600,"whale_cookie":5800,"coral_shard":7200,"compass_mini":8400,"battery_pack":9200,"maid_ribbon":7800,"sonar_chip":10500,"pearl_orb":19500,"whale_plush":24000,"crystal_lens":27500,"dive_watch":31000,"starfish_brooch":22500,"data_disk":34000,"aurora_prism":62000,"whale_musicbox":74000,"spade_charm":82000,"abyss_core":95000,"pearl_tiara":88000,"gold_whale":185000,"whale_figure":230000,"leviathan_eye":268000,"gold_compass":215000,"heart_of_whale":580000,"star_crown":660000,"eternal_pocket":790000,"azure_teardrop":980000,"open_weights":1280000,"corn_cob":1000,"songfish":1000});
const boardCache=new Map();
const guardActive=env=>env.GAME_GUARD==='true';
const blocked=()=>jsonRes({ok:false,error:'账号云端写入已冻结，请联系管理员。'},423);
const hiddenScope="NOT EXISTS (SELECT 1 FROM guard_state g WHERE g.username=players.username AND (g.hidden=1 OR g.frozen=1 OR g.review=1))";
function scope(env){
  const conditions=["players.username NOT IN ('222','xiao','xiao无版本')"];
  if(env.SELF_GRANTS_SCHEMA_READY==='true')conditions.push('NOT EXISTS (SELECT 1 FROM self_grant_log a WHERE a.username = players.username)');
  if(guardActive(env))conditions.push(hiddenScope);
  return conditions.length?'WHERE '+conditions.join(' AND '):'';
}
async function frozen(db,user){
  return !!(await db.prepare('SELECT frozen FROM guard_state WHERE username=?').bind(user).first())?.frozen;
}
async function throttle(request,env,path){
  const ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const bucket=path==='/api/auth'?'AUTH_LIMIT':path==='/api/save'||path==='/api/save/restore'||path==='/api/chaota/save'||path==='/api/survival/submit'||path==='/api/corn/redeem'||path==='/api/collection-room/expand'||path.startsWith('/api/feiyue/')&&request.method==='POST'||path.startsWith('/api/eclipse/')&&request.method==='POST'?'WRITE_LIMIT':'READ_LIMIT';
  const limit=env[bucket];
  if(!limit)return jsonRes({ok:false,error:'请求保护尚未就绪'},503);
  const check=await limit.limit({key:ip});
  if(!check.success){
    console.warn('guard.rate',bucket);
    const res=jsonRes({ok:false,error:'请求频繁，请稍后再试。'},429);
    res.headers.set('Retry-After','60');
    return res;
  }
}
function validSave(save,previous){
  const count=x=>Number.isSafeInteger(x)&&x>=0&&x<=1e12;
  if(typeof save?.stats!=='object'||Array.isArray(save.stats)||!save.stats)return false;
  if(!save||save.offlineOnly||!count(save.money)||!Array.isArray(save.stash))return false;
  const stats=save.stats||{};
  for(const k of ['kills','raids','extracts','bestRun']){
    if(!count(stats[k]??0)||(stats[k]??0)<(previous?.stats?.[k]??0))return false;
  }
  if((stats.extracts||0)>(stats.raids||0))return false;
  if(!Array.isArray(save.discovered||[]) || new Set(save.discovered||[]).size!==(save.discovered||[]).length ||
     (save.discovered||[]).some(id=>typeof id!=='string'||!Object.hasOwn(basePrices,id)))return false;
  if(!previous)return false;
  const previousById=new Map();
  for(const it of previous.stash||[]){
    if(!previousById.has(it.uid))previousById.set(it.uid,[]);
    previousById.get(it.uid).push(it);
  }
  // Existing duplicate IDs may stay or be sold. Never admit a new duplicate.
  const seen=new Set(), added=[];
  for(const it of save.stash){
    if(!it||typeof it.uid!=='string'||!it.uid||typeof it.id!=='string'||!Object.hasOwn(basePrices,it.id)||!count(it.value))return false;
    const list=previousById.get(it.uid);
    if(list){
      const index=list.findIndex(prev=>prev.id===it.id&&prev.value===it.value);
      if(index<0)return false;
      list.splice(index,1);
    }else{
      if(seen.has(it.uid))return false;
      added.push(it);
    }
    seen.add(it.uid);
    const base=basePrices[it.id];
    if(['corn_cob','songfish','whale_song','whale_tiara'].includes(it.id)?it.value!==base:it.value>Math.round(base*1.90*1.65*1.08/100)*100)return false;
  }
  const raids=(stats.raids||0)-(previous.stats?.raids||0);
  const wealth=extractStats(save).totalWealth,old=extractStats(previous);
  let fish=0;
  if(added.some(it=>ECLIPSE_WHITE.some(item=>item.id===it.id)))return false;
  if(!raids){
    if(added.some(it=>it.id!=='songfish'||!it.uid.startsWith('cat_')))return false;
    fish=added.length;
    if(fish%66!==0)return false;
  }
  if(!count(wealth)||wealth-old.totalWealth>raids*200000000+fish*1000)return false;
  if((stats.extracts||0)-old.extracts>raids || (!raids&&((stats.kills||0)>old.kills||(stats.bestRun||0)>old.bestRun)))return false;
  // Sales and emergency relief are the only client-side sources of cash.
  const removed=[...previousById.values()].flat().reduce((sum,it)=>sum+it.value,0);
  return save.money<=old.money+removed+raids*6000;
}
function newPlayer(input){
  const heroes={whale:'azure',gpt:'gpt_lotus',gemini:'gem_star',claude:'claude_amber'};
  const chosen=input?.equipped?.heroId;
  const heroId=typeof chosen==='string'&&Object.hasOwn(heroes,chosen)?chosen:'whale';
  const skinId=heroes[heroId];
  return {money:15000,stash:[],discovered:[],stats:{raids:0,extracts:0,kills:0,bestRun:0},
    ownedHeroes:[...new Set(['whale',heroId])],ownedSkins:[...new Set(['azure',skinId])],
    heroPicked:true,equipped:{heroId,skinId},cornCashClaimedAt:0};
}

let discordProfileSchemaReady = false;
function validDiscordAvatarHash(h) {
  return typeof h === 'string' && /^(?:a_)?[a-f0-9]{32}$/.test(h);
}
function cleanDiscordName(raw, maxLen = 32) {
  const s = typeof raw === 'string' ? raw.trim().normalize('NFC') : '';
  if (!s) return '';
  return Array.from(s.replace(/[<>\p{C}\p{Zl}\p{Zp}]/gu, '')).slice(0, maxLen).join('').trim();
}
function buildDiscordAvatarUrl(discordId, avatarHash, discriminator) {
  if (typeof discordId !== 'string' || !/^[0-9]{17,20}$/.test(discordId)) return null;
  if (validDiscordAvatarHash(avatarHash)) {
    return `https://cdn.discordapp.com/avatars/${discordId}/${avatarHash}.png?size=64`;
  }
  let idx = 0;
  try {
    if (discriminator && discriminator !== '0' && /^\d+$/.test(String(discriminator))) {
      idx = Number(discriminator) % 5;
    } else {
      idx = Number((BigInt(discordId) >> 22n) % 6n);
    }
  } catch {}
  return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
}
async function ensureDiscordProfileSchema(db) {
  if (discordProfileSchemaReady) return;
  try {
    await db.prepare(
      `CREATE TABLE IF NOT EXISTS discord_legacy_profile (
        discord_id TEXT PRIMARY KEY NOT NULL REFERENCES discord_identity_link(discord_id) ON DELETE CASCADE,
        username TEXT NOT NULL UNIQUE REFERENCES players(username) ON DELETE CASCADE,
        linked_at INTEGER NOT NULL
      )`
    ).run();
    await db.prepare(
      `CREATE TABLE IF NOT EXISTS hub_discord_avatar (
        username TEXT PRIMARY KEY NOT NULL REFERENCES discord_identity_link(username) ON DELETE CASCADE,
        avatar_hash TEXT,
        follow_discord INTEGER NOT NULL DEFAULT 1 CHECK (follow_discord IN (0,1)),
        discord_username TEXT NOT NULL DEFAULT '',
        discord_global_name TEXT NOT NULL DEFAULT '',
        updated_at INTEGER NOT NULL DEFAULT 0
      )`
    ).run();
    const cols = await db.prepare(`PRAGMA table_info(hub_discord_avatar)`).all();
    const names = new Set((cols.results || []).map(c => c?.name));
    if (!names.has('discord_username')) {
      try { await db.prepare(`ALTER TABLE hub_discord_avatar ADD COLUMN discord_username TEXT NOT NULL DEFAULT ''`).run(); } catch {}
    }
    if (!names.has('discord_global_name')) {
      try { await db.prepare(`ALTER TABLE hub_discord_avatar ADD COLUMN discord_global_name TEXT NOT NULL DEFAULT ''`).run(); } catch {}
    }
    if (!names.has('updated_at')) {
      try { await db.prepare(`ALTER TABLE hub_discord_avatar ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0`).run(); } catch {}
    }
    discordProfileSchemaReady = true;
  } catch {}
}
// A recovered player shares the primary Discord avatar, never the primary save.
const discordProfiles=`(
  SELECT username,discord_id,username AS primary_name FROM discord_identity_link
  UNION ALL
  SELECT l.username,l.discord_id,p.username FROM discord_legacy_profile l
  JOIN discord_identity_link p ON p.discord_id=l.discord_id
)`;
async function attachDiscordProfiles(db, rows) {
  if (!Array.isArray(rows) || rows.length === 0) return;
  const names = [...new Set(rows.map(r => r && r.username).filter(Boolean))];
  if (!names.length) return;
  try {
    const placeholders = names.map(() => '?').join(',');
    let res;
    try {
      res = await db.prepare(
        `SELECT i.username, i.discord_id, a.avatar_hash, a.discord_username, a.discord_global_name
         FROM ${discordProfiles} i
         LEFT JOIN hub_discord_avatar a ON a.username = i.primary_name
         WHERE i.username IN (${placeholders})`
      ).bind(...names).all();
    } catch {
      res = await db.prepare(
        `SELECT i.username, i.discord_id, a.avatar_hash
         FROM discord_identity_link i
         LEFT JOIN hub_discord_avatar a ON a.username = i.username
         WHERE i.username IN (${placeholders})`
      ).bind(...names).all();
    }
    const map = new Map();
    for (const r of (res.results || [])) {
      const dcGlobal = cleanDiscordName(r.discord_global_name, 32);
      const dcUser = cleanDiscordName(r.discord_username, 32);
      map.set(r.username, {
        discordAvatarUrl: buildDiscordAvatarUrl(r.discord_id, r.avatar_hash),
        discordName: dcGlobal || dcUser || '',
        discordUsername: dcUser,
        discordGlobalName: dcGlobal,
      });
    }
    for (const row of rows) {
      if (!row || !row.username) continue;
      const info = map.get(row.username);
      if (info) {
        row.discordAvatarUrl = info.discordAvatarUrl;
        if (info.discordName) row.discordName = info.discordName;
      }
    }
  } catch {}
}
function deriveBaseUsername(dcGlobal, dcUser, discordId) {
  const tryClean = (raw) => {
    const cleaned = String(raw || '').normalize('NFKC').replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]/g, '');
    return cleaned.slice(0, 14);
  };
  let base = tryClean(dcGlobal) || tryClean(dcUser);
  if (base.length < 2 || base === OWNER) base = 'dc_' + String(discordId || '').slice(-8);
  return base.slice(0, 16);
}

/* Discord-only OAuth2 routes with forced Discord avatar and Discord display name recording. */
async function discordReadJSON(request){
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||'')||!request.body||Number(request.headers.get('Content-Length')||0)>1024)return null;
  const r=request.body.getReader(),buf=new Uint8Array(1024);let used=0;
  try{for(;;){const step=await r.read();if(step.done)break;
    if(used+step.value.length>buf.length){await r.cancel();return null;}
    buf.set(step.value,used);used+=step.value.length;
  }return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,used)));}
  catch{return null;}finally{r.releaseLock();}
}
async function discordHash(value){
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
  return btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}
async function discordFetch(url,options){
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000);
  try{
    const response=await fetch(url,{...options,headers:{...options.headers,'User-Agent':'DiscordBot (https://xiaomo72.cc.cd/, 1.0)'},redirect:'manual',signal:ac.signal});
    const data=response.ok?await response.json():null;
    return {ok:response.ok,json:async()=>data};
  }finally{clearTimeout(timer);}
}
async function discordRoute(request,env,path){
  const client=String(env.DISCORD_CLIENT_ID||''), secret=env.DISCORD_CLIENT_SECRET;
  let redirect;
  try{redirect=new URL(env.DISCORD_REDIRECT_URI||'https://xiaomo72.cc.cd/hub/');}catch{}
  const stage=redirect?.hostname==='127.0.0.1'&&redirect?.protocol==='http:';
  const enabled=env.DISCORD_OAUTH_ENABLED==='true'&&typeof secret==='string'&&secret.length>=20&&/^[0-9]{17,20}$/.test(client)&&redirect?.pathname==='/hub/'&&
    (redirect?.protocol==='https:'||stage)&&!redirect.username&&!redirect.password&&!redirect.search&&!redirect.hash;
  const origin=request.headers.get('Origin')||'';
  const allowed=enabled&&origin===redirect.origin;
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','Referrer-Policy':'no-referrer'};
  if(allowed)Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization'});
  const answer=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
  const fail=(error,status=400)=>answer({ok:false,error},status);
  if(!enabled)return fail('Discord 登录尚未开放。',503);
  if(!allowed)return fail('请从鲸渊游戏厅进入。',403);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(request.method!=='POST')return fail('请求方法无效。',405);
  if(!['/api/discord/status','/api/discord/start','/api/discord/finish','/api/discord/profile'].includes(path))return fail('入口不存在。',404);
  if(!stage){
    if(!env.AUTH_LIMIT||!env.DB)return fail('Discord 登录保护未就绪。',503);
    const limit=await env.AUTH_LIMIT.limit({key:'discord:'+String(request.headers.get('CF-Connecting-IP')||'unknown')}).catch(()=>null);
    if(!limit?.success)return fail('请求太频繁，请稍后重试。',limit?429:503);
  }
  const body=await discordReadJSON(request);
  if(!body||Array.isArray(body)||typeof body!=='object')return fail('请求无效。');
  const db=env.DB, now=Date.now(), token=(request.headers.get('Authorization')||'').match(/^Bearer ([a-f0-9]{48})$/)?.[1]||'';
  const ownerDiscordId=/^[0-9]{17,20}$/.test(env.OWNER_DISCORD_ID||'')?env.OWNER_DISCORD_ID:'';
  const deny=async(p,discordId='')=>!p||(p.username===OWNER&&discordId!==ownerDiscordId)||(guardActive(env)&&await frozen(db,p.username));
  const player=()=>token?db.prepare('SELECT username,pass_salt,pass_hash,updated_at FROM players WHERE token=?').bind(token).first():null;
  const validName=name=>typeof name==='string'&&/^[\u4e00-\u9fa5a-zA-Z0-9_-]{2,16}$/.test(name)&&name!==OWNER;
  const discordOnly=env.ALLOW_PASSWORD_AUTH!=='true';
  await ensureDiscordProfileSchema(db);
  const avatarLinkFor=username=>db.prepare(
    `SELECT i.discord_id, i.primary_name,
       CASE WHEN i.username=i.primary_name THEN l.username ELSE i.primary_name END AS other_profile,
       a.avatar_hash, a.follow_discord, a.discord_username, a.discord_global_name
     FROM ${discordProfiles} i
     LEFT JOIN discord_legacy_profile l ON l.discord_id=i.discord_id
     LEFT JOIN hub_discord_avatar a ON a.username=i.primary_name
     WHERE i.username=?`
  ).bind(username).first();
  const allowedPair=(p,link)=>!!link && p.username!==OWNER && link.primary_name!==OWNER &&
    link.other_profile!==OWNER && link.discord_id!==ownerDiscordId;
  const profileOptions=(p,link)=>({
    canRecover:allowedPair(p,link)&&!link.other_profile,
    otherProfile:allowedPair(p,link)?link.other_profile||'':'',
  });
  const avatarUpsert=(username,avatarHash,dcUser,dcGlobal)=>db.prepare(
    `INSERT INTO hub_discord_avatar(username,avatar_hash,follow_discord,discord_username,discord_global_name,updated_at)
     VALUES (?,?,1,?,?,?)
     ON CONFLICT(username) DO UPDATE SET
       avatar_hash=excluded.avatar_hash,
       follow_discord=1,
       discord_username=excluded.discord_username,
       discord_global_name=excluded.discord_global_name,
       updated_at=excluded.updated_at`
  ).bind(username,avatarHash,dcUser,dcGlobal,now);
  const profilePayload=(username,link)=>{
    const dcId=link?.discord_id||'';
    const dcUser=cleanDiscordName(link?.discord_username,32);
    const dcGlobal=cleanDiscordName(link?.discord_global_name,32);
    const dcName=dcGlobal||dcUser||'';
    const dcAvatarUrl=buildDiscordAvatarUrl(dcId,link?.avatar_hash);
    return {
      ok:true,
      avatar:'discord',
      forced:true,
      linked:!!dcId,
      username,
      discordId:dcId,
      discordUsername:dcUser,
      discordGlobalName:dcGlobal,
      discordName:dcName,
      discordAvatarUrl:dcAvatarUrl,
    };
  };
  try{
    if(path==='/api/discord/profile'){
      const p=await player();
      if(!p||(guardActive(env)&&await frozen(db,p.username)))return fail('请先使用 Discord 登录。',401);
      if(body.avatar!==undefined&&body.avatar!=='discord')return fail('已锁定使用 Discord 头像，无法切换其他头像。',400);
      const link=await avatarLinkFor(p.username);
      if(p.username===OWNER&&(!ownerDiscordId||link?.discord_id!==ownerDiscordId))return fail('请重新确认 Discord 账号。',403);
      return answer({...profilePayload(p.username,link),...profileOptions(p,link),saveUpdatedAt:p.updated_at});
    }
    if(path==='/api/discord/status'){
      if(!token){
        await db.prepare('SELECT discord_id FROM discord_identity_link LIMIT 0').all();
        return answer({ok:true,enabled:true,linked:false,discordOnly,signup:true,migrateAllowed:true,profiles:true,discordAvatarDefault:true,forcedDiscordAvatar:true});
      }
      const p=await player();
      if(p?.username===OWNER){
        const ownerLink=await avatarLinkFor(p.username);
        if(!ownerDiscordId||ownerLink?.discord_id!==ownerDiscordId)return answer({ok:true,enabled:true,linked:false,bindAllowed:false,discordOnly,migrateAllowed:true,profiles:true,forcedDiscordAvatar:true});
      }else if(await deny(p))return answer({ok:true,enabled:true,linked:false,bindAllowed:false,discordOnly,migrateAllowed:true,profiles:true,forcedDiscordAvatar:true});
      const link=await avatarLinkFor(p.username);
      return answer({
        ok:true,enabled:true,linked:!!link,bindAllowed:false,discordOnly,signup:true,migrateAllowed:true,profiles:true,
        discordAvatarDefault:true,forcedDiscordAvatar:true,
        discordName:cleanDiscordName(link?.discord_global_name,32)||cleanDiscordName(link?.discord_username,32)||'',
        discordAvatarUrl:buildDiscordAvatarUrl(link?.discord_id||'',link?.avatar_hash),
      });
    }
    if(path==='/api/discord/start'){
      const action=body.action;
      const signed=action==='recover'||action==='switch';
      if((!signed&&!['login','register','migrate'].includes(action))||typeof body.challenge!=='string'||!/^[-_A-Za-z0-9]{43}$/.test(body.challenge))return fail('请求无效。');
      if(!signed&&token)return fail('请先退出当前账号。',409);
      let username='';
      let intentAction='login';
      if(signed){
        const actor=await player();
        if(!actor)return fail('请先用原来的 Discord 登录新号。',401);
        const link=await avatarLinkFor(actor.username);
        if(!allowedPair(actor,link)||await deny(actor))return fail('当前档案暂不支持找回或切换。',403);
        if(action==='switch'){
          if(!link.other_profile)return fail('还没有可以切换的档案。',409);
          username=link.other_profile;
        }else if(link.other_profile)return fail('已找回过旧账号，请在账号中心切换档案。',409);
      }
      if(action==='migrate'||action==='recover'){
        const legacyName=normalizeUsername(body.username);
        const legacyPass=typeof body.password==='string'?body.password:'';
        if(!legacyName)return fail('请输入有效的旧账号名（2–16 位）。');
        if(legacyPass.length<4||legacyPass.length>32)return fail('请输入旧账号密码（4–32 位）。');
        const oldPlayer=await db.prepare('SELECT username,pass_salt,pass_hash FROM players WHERE username=?').bind(legacyName).first();
        if(!oldPlayer)return fail('未找到该旧账号，请检查账号名拼写。',404);
        if((signed&&oldPlayer.username===OWNER)||await deny(oldPlayer,ownerDiscordId))return fail('这个旧账号暂不支持迁入 Discord。',403);
        if(await hashPassword(legacyPass,oldPlayer.pass_salt)!==oldPlayer.pass_hash)return fail('旧账号密码不正确，请重试。',401);
        if(await avatarLinkFor(oldPlayer.username))return fail('旧账号已绑定，请用原来的 Discord 登录，在账号中心查看或切换档案。',409);
        username=oldPlayer.username;
        intentAction='bind';
      }else if(action==='register'&&typeof body.username==='string'&&body.username.trim()){
        username=body.username.trim().normalize('NFKC');
        if(!validName(username))return fail('新账号需为 2–16 位中文、字母、数字、下划线或短横线。');
        if(await db.prepare('SELECT 1 AS taken FROM players WHERE username=?').bind(username).first())return fail('账号名已被使用，请换一个。',409);
      }
      const state=randomHex(32);
      await db.batch([
        db.prepare('DELETE FROM discord_oauth_intent WHERE expires_at<=?').bind(now),
        db.prepare('INSERT INTO discord_oauth_intent(state_hash,action,username,token_hash,challenge,expires_at) VALUES(?,?,?,?,?,?)')
          .bind(await discordHash(state),intentAction,username,signed?await discordHash(token):'',body.challenge,now+300000)
      ]);
      const u=new URL('https://discord.com/oauth2/authorize');
      u.search=new URLSearchParams({client_id:client,redirect_uri:redirect.href,response_type:'code',scope:'identify',prompt:'consent',state,code_challenge:body.challenge,code_challenge_method:'S256'});
      return answer({ok:true,authorize:u.href,state});
    }
    if(typeof body.state!=='string'||!(/^[a-f0-9]{64}$/).test(body.state) ||
       typeof body.verifier!=='string'||!(/^[-_A-Za-z0-9]{43,96}$/).test(body.verifier) ||
       typeof body.code!=='string'||!body.code||body.code.length>260)return fail('授权请求不完整，请重新开始。');
    const intent=await db.prepare(
      'DELETE FROM discord_oauth_intent WHERE state_hash=? AND expires_at>? AND challenge=? AND token_hash=? RETURNING action,username'
    ).bind(await discordHash(body.state),now,await discordHash(body.verifier),token?await discordHash(token):'').first();
    if(!intent)return fail('授权已过期、已使用，或不是在原页面发起。请重新开始。',409);
    const tr=await discordFetch('https://discord.com/api/oauth2/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({grant_type:'authorization_code',code:body.code,redirect_uri:redirect.href,client_id:client,client_secret:secret,code_verifier:body.verifier})});
    if(!tr.ok)return fail('Discord 授权未通过，请重新开始。',401);
    const tokenData=await tr.json();
    if(typeof tokenData?.access_token!=='string'||!tokenData.access_token||String(tokenData.scope||'').trim()!=='identify')return fail('未取得所需的 Discord 身份授权。',401);
    const ur=await discordFetch('https://discord.com/api/v10/users/@me',{headers:{Authorization:'Bearer '+tokenData.access_token}});
    if(!ur.ok)return fail('未能读取 Discord 身份，请重新授权。',502);
    const identity=await ur.json();
    if(typeof identity?.id!=='string'||!/^[0-9]{17,20}$/.test(identity.id))return fail('Discord 身份无效。',502);
    const avatarHash=validDiscordAvatarHash(identity.avatar)?identity.avatar:null;
    const dcUser=cleanDiscordName(identity.username,32);
    const dcGlobal=cleanDiscordName(identity.global_name,32);
    const dcName=dcGlobal||dcUser||'';
    const dcAvatarUrl=buildDiscordAvatarUrl(identity.id,avatarHash,identity.discriminator);
    // Only a one-use intent bound to the current session can access a second
    // profile. Neither the target nor the action comes from the callback body.
    if(token||intent.action==='bind'){
      if(!intent.username)return fail('请重新发起授权。',400);
      const binding=intent.action==='bind';
      let actor,link;
      if(token){
        actor=await player();
        if(!actor||await deny(actor))return fail('当前档案不可用，请重新登录。',403);
        link=await avatarLinkFor(actor.username);
        if(!allowedPair(actor,link)||link.discord_id!==identity.id||intent.username===OWNER)
          return fail('请使用当前登录的同一个 Discord 授权。原档案已保留。',403);
        if(binding?!!link.other_profile:link.other_profile!==intent.username)
          return fail('档案关联已变化，请重新打开账号中心。',409);
      }else{
        const existing=await db.prepare('SELECT username FROM discord_identity_link WHERE discord_id=?').bind(identity.id).first();
        if(existing&&existing.username!==intent.username)
          return fail('这个 Discord 已有新号。请先用 Discord 登录，再点右上角的名字 → 找回旧账号。两份进度都能保留。',409);
      }
      const target=await db.prepare('SELECT username,token,save_json,updated_at FROM players WHERE username=?').bind(intent.username).first();
      if(!target||await deny(target,identity.id))return fail('目标档案不存在或暂不可用。',403);
      let saveData;try{saveData=JSON.parse(target.save_json);}catch{return fail('原云档目前不可读取，未替换本机进度。',503);}
      // The client requires a complete snapshot. An invalid one must not
      // consume the one recovery slot before it can be restored.
      if(!/^[a-f0-9]{48}$/.test(target.token)||!Number.isSafeInteger(target.updated_at)||target.updated_at<=0||
        !Number.isSafeInteger(saveData?.money)||saveData.money<0||!Array.isArray(saveData.stash)||
        !Array.isArray(saveData.ownedSkins)||!Array.isArray(saveData.discovered)||!saveData.stats||
        typeof saveData.stats!=='object'||Array.isArray(saveData.stats))
        return fail('原云档不完整，未切换档案。请联系管理员。',503);
      if(binding){
        // The cross-table exclusion and the insert are one statement even if
        // another Discord completed authorization while the user was away.
        const made=token
          ?await db.prepare(`INSERT OR IGNORE INTO discord_legacy_profile(discord_id,username,linked_at)
             SELECT discord_id,?,? FROM discord_identity_link WHERE discord_id=? AND username=?
             AND NOT EXISTS (SELECT 1 FROM discord_identity_link WHERE username=?)`)
            .bind(target.username,now,identity.id,actor.username,target.username).run()
          :await db.prepare(`INSERT OR IGNORE INTO discord_identity_link(discord_id,username,linked_at)
             SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM discord_legacy_profile WHERE username=?)`)
            .bind(identity.id,target.username,now,target.username).run();
        if(!made.meta?.changes)return fail('旧账号或 Discord 已关联其他档案。请重新登录查看，原存档已保留。',409);
      }
      const current=await avatarLinkFor(target.username);
      if(current?.discord_id!==identity.id||(token&&current.other_profile!==actor.username))
        return fail('档案关联已变化，请重新登录。',409);
      await db.batch([
        avatarUpsert(current.primary_name,avatarHash,dcUser,dcGlobal),
        db.prepare('UPDATE players SET last_seen_at=? WHERE username=?').bind(now,target.username),
      ]);
      return answer({
        ok:true,mode:'login',migrated:binding,username:target.username,token:target.token,saveData,updatedAt:target.updated_at,created:false,
        ...profileOptions(target,current),
        discord:{id:identity.id,name:dcName,username:dcUser,globalName:dcGlobal,avatarUrl:dcAvatarUrl},
      });
    }
    let row=await db.prepare(`SELECT p.username,p.token,p.save_json,p.updated_at FROM players p
      JOIN discord_identity_link d ON d.username=p.username WHERE d.discord_id=?`).bind(identity.id).first();
    let created=false, autoClaimed=false;
    if(!row){
      // 防丢档:Discord username 与未绑定旧号完全一致且旧号有进度时,直接认领旧号,不再生成带后缀空号。只认 username,不认可随意改的显示名。
      const claimNames=[...new Set([dcUser].filter(n=>n&&validName(n)&&n!==OWNER))];
      for(const claimName of claimNames){
        const legacy=await db.prepare(`SELECT p.username,p.token,p.save_json,p.updated_at FROM players p
          WHERE lower(p.username)=lower(?) AND (p.total_wealth>15000 OR p.extracts>0 OR p.discovered_count>0)
          AND NOT EXISTS (SELECT 1 FROM discord_identity_link d WHERE d.username=p.username)
          AND NOT EXISTS (SELECT 1 FROM discord_legacy_profile l WHERE l.username=p.username)`).bind(claimName).first();
        if(!legacy||await deny(legacy,identity.id))continue;
        const made=await db.prepare(`INSERT OR IGNORE INTO discord_identity_link(discord_id,username,linked_at)
          SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM discord_legacy_profile WHERE username=?)`)
          .bind(identity.id,legacy.username,now,legacy.username).run();
        if(made.meta?.changes){row=legacy;autoClaimed=true;break;}
      }
    }
    if(!row){
      const candidates=[];
      if(intent.username&&validName(intent.username))candidates.push(intent.username);
      const base=deriveBaseUsername(dcGlobal,dcUser,identity.id);
      candidates.push(base);
      for(let i=1;i<=6;i++){
        const suffix='_'+identity.id.slice(-3-Math.min(i,3));
        candidates.push((base.slice(0,16-suffix.length)+suffix).slice(0,16));
      }
      candidates.push('dc_'+randomHex(4));
      let chosenName='';
      for(const c of candidates){
        if(!validName(c))continue;
        const exists=await db.prepare('SELECT 1 AS taken FROM players WHERE username=?').bind(c).first();
        if(!exists){chosenName=c;break;}
      }
      if(!chosenName)return fail('无法分配新账号名，请重试。',409);
      const init=newPlayer({});
      if(dcName)init.nickname=displayNickname(dcName,chosenName);
      const blob=JSON.stringify(init), st=extractStats(init), salt=randomHex(12), gameToken=randomHex(24);
      const passHash=await hashPassword(randomHex(16),salt);
      try{
        await db.batch([
          db.prepare('INSERT INTO players(username,pass_salt,pass_hash,token,save_json,skin_id,money,stash_value,total_wealth,best_run,extracts,kills,discovered_count,updated_at,last_seen_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
            .bind(chosenName,salt,passHash,gameToken,blob,st.skinId,st.money,st.stashValue,st.totalWealth,st.bestRun,st.extracts,st.kills,st.discoveredCount,now,now),
          db.prepare('INSERT INTO discord_identity_link(discord_id,username,linked_at) VALUES (?,?,?)').bind(identity.id,chosenName,now),
          avatarUpsert(chosenName,avatarHash,dcUser,dcGlobal),
        ]);
        row={username:chosenName,token:gameToken,save_json:blob,updated_at:now};
        created=true;
      }catch(e){
        if(!String(e?.message).includes('UNIQUE constraint'))throw e;
        row=await db.prepare(`SELECT p.username,p.token,p.save_json,p.updated_at FROM players p
          JOIN discord_identity_link d ON d.username=p.username WHERE d.discord_id=?`).bind(identity.id).first();
        if(!row)return fail('账号创建冲突，请重新点击 Discord 登录。',409);
      }
    }
    if(await deny(row,identity.id))return fail('这个账号暂不能用 Discord 登录。',403);
    if(!created){
      await avatarUpsert(row.username,avatarHash,dcUser,dcGlobal).run();
      await db.prepare('UPDATE players SET last_seen_at=? WHERE username=?').bind(now,row.username).run();
    }
    let saveData;try{saveData=JSON.parse(row.save_json);}catch{return fail('原云档目前不可读取，未替换本机进度。',503);}
    return answer({
      ok:true,mode:'login',username:row.username,token:row.token,saveData,updatedAt:row.updated_at,created,autoClaimed,
      ...profileOptions(row,await avatarLinkFor(row.username)),
      discord:{id:identity.id,name:dcName,username:dcUser,globalName:dcGlobal,avatarUrl:dcAvatarUrl},
    });
  }catch{
    return fail('Discord 登录服务暂不可用，原账号和云档未改动。',503);
  }
}

function isPlainObj(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function normalizeChaotaSave(raw) {
  if (!isPlainObj(raw) || !isPlainObj(raw.meta)) return null;
  if (raw.g !== null && raw.g !== undefined && !isPlainObj(raw.g)) return null;
  const meta = raw.meta;
  if (meta.bank !== undefined && (!Number.isFinite(Number(meta.bank)) || Number(meta.bank) < 0)) return null;
  return { meta, g: raw.g ?? null };
}

function chaotaSummary(save) {
  const m = isPlainObj(save?.meta) ? save.meta : {};
  const g = isPlainObj(save?.g) ? save.g : null;
  const seen = isPlainObj(m.seen) ? m.seen : {};
  return {
    bank: Math.max(0, Math.floor(Number(m.bank) || 0)),
    won: Math.max(0, Math.floor(Number(m.won) || 0)),
    best: Math.max(0, Math.floor(Number(m.best) || 0)),
    bestScore: Math.max(0, Math.floor(Number(m.bestScore) || 0)),
    achCount: Array.isArray(m.ach) ? m.ach.length : 0,
    cardCount: Array.isArray(seen.c) ? seen.c.length : 0,
    relicCount: Array.isArray(seen.r) ? seen.r.length : 0,
    foeCount: Array.isArray(seen.f) ? seen.f.length : 0,
    inRun: !!(g && g.mode && g.mode !== 'end'),
    runFloor: g ? Math.max(0, Math.floor(Number(g.floor) || 0)) : 0,
    runHero: g ? Math.max(0, Math.floor(Number(g.hero) || 0)) : 0,
    runHard: g ? (g.hard === true ? 2 : Math.max(0, Math.floor(Number(g.hard) || 0))) : 0,
  };
}

const chaotaBoardCache = new Map();
const survivalBoardCache = new Map();

function chaotaTodayKey(nowMs = Date.now()) {
  const d = new Date(nowMs + 8 * 3600 * 1000);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

function clampInt(v, min, max) {
  const n = Math.floor(Number(v) || 0);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function chaotaRankStats(save) {
  const m = isPlainObj(save?.meta) ? save.meta : {};
  const g = isPlainObj(save?.g) ? save.g : null;
  const abyssList = Array.isArray(m.abyssWins) ? m.abyssWins.map(x => clampInt(x, 0, 5)) : [];
  const maxAbyss = abyssList.length ? Math.max(...abyssList) : 0;
  let bestHero = clampInt(m.bestHero, 0, 3);
  if (m.bestHero === undefined) {
    const hw = Array.isArray(m.heroWins) ? m.heroWins.map(x => Number(x) || 0) : [];
    const maxW = hw.length ? Math.max(...hw) : 0;
    if (maxW > 0) bestHero = clampInt(hw.indexOf(maxW), 0, 3);
    else if (g) bestHero = clampInt(g.hero, 0, 3);
  }
  const rawDailyKey = clampInt(m.dailyDate, 0, 29991231);
  const dailyKey = rawDailyKey >= 20240101 && rawDailyKey <= 20991231 ? rawDailyKey : 0;
  const dailyScore = dailyKey ? clampInt(m.dailyTodayBest, 0, 15000) : 0;
  const dailyHero = dailyKey ? clampInt(m.dailyTodayHero, 0, 3) : 0;
  const dailyFloor = dailyKey ? clampInt(m.dailyTodayFloor, 0, 22) : 0;
  const rawRes = String(m.dailyTodayResult || '');
  const dailyResult = ['登顶', '撤离', '战败'].includes(rawRes) ? rawRes : '';
  return {
    bestScore: clampInt(m.bestScore, 0, 15000),
    wonCount: clampInt(m.won, 0, 99999),
    maxAbyss,
    bestFloor: clampInt(m.best, 0, 22),
    bankPearls: clampInt(m.bank, 0, 999999),
    achCount: clampInt(Array.isArray(m.ach) ? m.ach.length : 0, 0, 40),
    bestHero,
    dailyKey,
    dailyScore,
    dailyHero,
    dailyFloor,
    dailyResult,
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if(path.startsWith('/api/discord/'))return discordRoute(request,env,path);
    const guarded=guardActive(env);
    if(path.startsWith('/admin/'))return jsonRes({ok:false},404);
    // Browser preflights must succeed before the actual request reaches rate limits or D1.
    if(request.method==='OPTIONS'){
      return new Response(null,{status:204,headers:CORS_HEADERS});
    }
    if(guarded){
      try{
        const limited=await throttle(request,env,path);
        if(limited)return limited;

        if(request.method==='POST'&&request.body){
          // Settlement input carries the full replay; use the endpoint's existing
          // envelope instead of the ordinary 16 KiB request limit.
          const cap=path==='/api/feiyue/palace/finish'?2100000:path==='/api/auth'||path==='/api/save'?1250000:path==='/api/chaota/save'?300000:16384;
          const reader=request.body.getReader(),parts=[];
          let n=0;
          for(;;){
            const {done,value}=await reader.read();
            if(done)break;
            if((n+=value.byteLength)>cap){await reader.cancel();return jsonRes({ok:false,error:'内容过大'},413)}
            parts.push(value);
          }
          const buf=new Uint8Array(n);let pos=0;
          for(const part of parts){buf.set(part,pos);pos+=part.byteLength}
          request=new Request(request.url,{method:'POST',headers:request.headers,body:buf});
        }
      }catch{return jsonRes({ok:false,error:'保护服务暂时不可用'},503)}
    }
    // 根路径健康检查（方便在手机浏览器直接打开测试 Worker 与 D1 是否绑定成功）
    if (request.method === 'GET' && (path === '/' || path === '/api/health')) {
      let dbOk = false;
      let dbError = null;
      if (env.DB) {
        try {
          await ensureSchema(env.DB);
          dbOk = true;
        } catch (err) {
          dbError = String(err?.message || err);
        }
      }
      return jsonRes({
        ok: true,
        service: '鲸渊搜打撤 Cloud API',
        protection:guarded?'phase1':'off',
        release: 'cloud-save-r20261219-chaota-lb',
        chaotaCloud: true,
        chaotaLeaderboard: true,
        eclipse: eclipseSchedule(env),
        collectionRoom: COLLECTION_REVISION,
        serverNow: Date.now(),
        cornEvent: cornExchangeWindow(Date.now()),
        dbBound: !!env.DB,
        dbReady: dbOk,
        dbError,
        tip: env.DB ? 'D1 数据库已就绪，可以在游戏内登录云存档！' : '请在 Cloudflare Worker「设置 -> 绑定」添加变量名为 DB 的 D1 数据库。',
      });
    }

    if (!env.DB) {
      return jsonRes({ ok: false, error: '后端尚未绑定 D1 数据库（变量名需为 DB）' }, 500);
    }

    try {
      await ensureSchema(env.DB);

      if(request.method==='GET'&&path==='/api/eclipse/status')return await eclipseRequest(request,env,'status');
      if(request.method==='POST'&&path==='/api/eclipse/claim')return await eclipseRequest(request,env,'claim');
      if(request.method==='POST'&&path==='/api/eclipse/draw')return await eclipseRequest(request,env,'draw');
      if(request.method==='POST'&&path==='/api/eclipse/redeem')return await eclipseRequest(request,env,'redeem');
      if(request.method==='POST'&&path==='/api/eclipse/wear')return await eclipseRequest(request,env,'wear');

      if(request.method==='POST'&&path==='/api/collection-room/expand')return await expandCollectionRoom(request,env);
      if(request.method==='GET'&&path==='/api/feiyue/status'){
        const available=env.FEIYUE_PALACE_ENABLED==='true'&&env.FEIYUE_STORE_ENABLED==='true'&&
          env.FEIYUE_RELEASE_ENABLED==='true'&&!!env.PALACE_VERIFIER?.fetch;
        const r=jsonRes({ok:true,available});r.headers.set('Cache-Control','no-store');r.headers.set('X-Palace-Recovery','1');r.headers.set('X-Palace-Replay-Budget','2100000');return r;
      }
      if(request.method==='POST'&&path==='/api/feiyue/store')return await feiStoreRequest(request,env);
      if(request.method==='POST'&&path==='/api/feiyue/palace/begin')return await feiPalaceLifecycle(request,env,'begin');
      if(request.method==='POST'&&path==='/api/feiyue/palace/abandon')return await feiPalaceLifecycle(request,env,'abandon');
      if(request.method==='POST'&&path==='/api/feiyue/palace/finish')return await feiPalaceFinish(request,env);

      // 《潮塔回响》独立云存档读取接口（与主游戏 players.save_json 完全隔离）
      if (request.method === 'GET' && path === '/api/chaota/load') {
        const authHeader = request.headers.get('Authorization') || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : (url.searchParams.get('token') || '').trim();
        if (!token) return jsonRes({ ok: false, error: '未登录，请先在大厅使用 Discord 登录' }, 401);

        const player = await env.DB.prepare('SELECT username FROM players WHERE token = ?').bind(token).first();
        if (!player) return jsonRes({ ok: false, error: '登录凭证无效或已过期，请重新登录' }, 401);

        const row = await env.DB.prepare(
          'SELECT save_json, updated_at, created_at FROM chaota_saves WHERE username = ?'
        ).bind(player.username).first();
        if (!row) {
          return jsonRes({
            ok: true,
            username: player.username,
            exists: false,
            saveData: null,
            updatedAt: 0,
            createdAt: 0,
            summary: null,
          });
        }
        let parsed = null;
        try { parsed = JSON.parse(row.save_json); } catch {}
        if (!normalizeChaotaSave(parsed)) {
          return jsonRes({ ok: false, error: '云端潮塔存档格式异常，暂未替换本机存档' }, 500);
        }
        return jsonRes({
          ok: true,
          username: player.username,
          exists: true,
          saveData: parsed,
          updatedAt: row.updated_at,
          createdAt: row.created_at,
          summary: chaotaSummary(parsed),
        });
      }

      // 《潮塔回响》独立云存档保存接口（乐观锁版本校验，遇冲突返回 409 与云端快照，绝不静默覆盖）
      if (request.method === 'POST' && path === '/api/chaota/save') {
        const authHeader = request.headers.get('Authorization') || '';
        const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        const body = await request.json().catch(() => null);
        if (!isPlainObj(body)) return jsonRes({ ok: false, error: '请求格式错误' }, 400);

        const token = bearerToken || String(body.token || '').trim();
        if (!token) return jsonRes({ ok: false, error: '未登录或登录凭证缺失' }, 401);

        const player = await env.DB.prepare('SELECT username FROM players WHERE token = ?').bind(token).first();
        if (!player) return jsonRes({ ok: false, error: '登录凭证无效或已过期，请重新登录' }, 401);

        if (guarded && await frozen(env.DB, player.username)) return blocked();

        const normalized = normalizeChaotaSave(body.saveData);
        if (!normalized) return jsonRes({ ok: false, error: '潮塔存档结构无效' }, 400);

        const saveJson = JSON.stringify(normalized);
        if (saveJson.length > 250000) {
          return jsonRes({ ok: false, error: '潮塔存档体积超出限制' }, 413);
        }

        const expected = Number.isSafeInteger(body.expectedUpdatedAt) && body.expectedUpdatedAt >= 0
          ? body.expectedUpdatedAt
          : -1;
        const now = Date.now();

        const conflictRes = async () => {
          const latest = await env.DB.prepare(
            'SELECT save_json, updated_at, created_at FROM chaota_saves WHERE username = ?'
          ).bind(player.username).first();
          let cloudSaveData = null;
          try { cloudSaveData = latest ? JSON.parse(latest.save_json) : null; } catch {}
          return jsonRes({
            ok: false,
            code: 'CONFLICT',
            error: '云端已有更新的潮塔存档，请先拉取对比，未覆盖云端进度。',
            cloudUpdatedAt: latest?.updated_at || 0,
            cloudSaveData,
            cloudSummary: cloudSaveData ? chaotaSummary(cloudSaveData) : null,
          }, 409);
        };

        const existing = await env.DB.prepare(
          'SELECT updated_at FROM chaota_saves WHERE username = ?'
        ).bind(player.username).first();

        const rk = chaotaRankStats(normalized);

        if (!existing) {
          if (expected > 0) return await conflictRes();
          const ins = await env.DB.prepare(
            `INSERT OR IGNORE INTO chaota_saves (
               username, save_json, updated_at, created_at,
               best_score, won_count, max_abyss, best_floor, bank_pearls, ach_count, best_hero,
               daily_key, daily_score, daily_hero, daily_floor, daily_result
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            player.username, saveJson, now, now,
            rk.bestScore, rk.wonCount, rk.maxAbyss, rk.bestFloor, rk.bankPearls, rk.achCount, rk.bestHero,
            rk.dailyKey, rk.dailyScore, rk.dailyHero, rk.dailyFloor, rk.dailyResult
          ).run();
          if (!ins?.meta?.changes) return await conflictRes();
          chaotaBoardCache.clear();
          return jsonRes({
            ok: true,
            username: player.username,
            updatedAt: now,
            summary: chaotaSummary(normalized),
          });
        }

        if (expected !== existing.updated_at) {
          return await conflictRes();
        }

        const saved = await env.DB.prepare(
          `UPDATE chaota_saves
           SET save_json = ?, updated_at = MAX(?, updated_at + 1),
               best_score = ?, won_count = ?, max_abyss = ?, best_floor = ?, bank_pearls = ?, ach_count = ?, best_hero = ?,
               daily_key = ?, daily_score = ?, daily_hero = ?, daily_floor = ?, daily_result = ?
           WHERE username = ? AND updated_at = ?
           RETURNING updated_at`
        ).bind(
          saveJson, now,
          rk.bestScore, rk.wonCount, rk.maxAbyss, rk.bestFloor, rk.bankPearls, rk.achCount, rk.bestHero,
          rk.dailyKey, rk.dailyScore, rk.dailyHero, rk.dailyFloor, rk.dailyResult,
          player.username, expected
        ).first();

        if (!saved) return await conflictRes();
        chaotaBoardCache.clear();

        return jsonRes({
          ok: true,
          username: player.username,
          updatedAt: saved.updated_at,
          summary: chaotaSummary(normalized),
        });
      }

      // 《潮塔回响》全服排行榜接口（支持 score 最高评分 / abyss 深渊登顶 / daily 每日挑战今日榜，限前 20 名 + 返回本人排名）
      if (request.method === 'GET' && path === '/api/chaota/leaderboard') {
        const now = Date.now();
        const LB_LIMIT = 20;
        const reqBy = url.searchParams.get('by');
        const by = ['score', 'abyss', 'daily'].includes(reqBy) ? reqBy : 'score';
        const reqDay = clampInt(url.searchParams.get('day'), 0, 29991231);
        const todayKey = reqDay >= 20240101 && reqDay <= 20991231 ? reqDay : chaotaTodayKey(now);
        const cacheKey = by === 'daily' ? `${by}:${todayKey}` : by;
        const cacheable = !request.headers.has('Authorization');
        const cached = cacheable && chaotaBoardCache.get(cacheKey);
        if (cached && cached.expires > now) return jsonRes(cached.data);

        const guardCond = "AND cs.username NOT IN ('222','xiao','xiao无版本')" + (guarded
          ? ' AND NOT EXISTS (SELECT 1 FROM guard_state gs WHERE gs.username = cs.username AND (gs.hidden = 1 OR gs.frozen = 1 OR gs.review = 1))'
          : '');
        const whereSql = by === 'daily'
          ? `WHERE cs.daily_key = ? AND cs.daily_score > 0 ${guardCond}`
          : by === 'abyss'
            ? `WHERE cs.won_count > 0 ${guardCond}`
            : `WHERE cs.best_score > 0 ${guardCond}`;
        const orderSql = by === 'daily'
          ? 'cs.daily_score DESC, cs.daily_floor DESC, cs.updated_at ASC, cs.username ASC'
          : by === 'abyss'
            ? 'cs.max_abyss DESC, cs.won_count DESC, cs.best_score DESC, cs.username ASC'
            : 'cs.best_score DESC, cs.won_count DESC, cs.best_floor DESC, cs.username ASC';
        const bindArgs = by === 'daily' ? [todayKey] : [];

        const formatRow = (row, rank) => ({
          rank,
          username: row.username,
          nickname: displayNickname(row.nickname, row.username),
          bestScore: Number(row.best_score) || 0,
          wonCount: Number(row.won_count) || 0,
          maxAbyss: Number(row.max_abyss) || 0,
          bestFloor: Number(row.best_floor) || 0,
          bankPearls: Number(row.bank_pearls) || 0,
          achCount: Number(row.ach_count) || 0,
          bestHero: clampInt(row.best_hero, 0, 3),
          dailyKey: Number(row.daily_key) || 0,
          dailyScore: Number(row.daily_score) || 0,
          dailyHero: clampInt(row.daily_hero, 0, 3),
          dailyFloor: Number(row.daily_floor) || 0,
          dailyResult: String(row.daily_result || ''),
          updatedAt: Number(row.updated_at) || 0,
        });

        const baseSelect = `
          SELECT cs.username, cs.best_score, cs.won_count, cs.max_abyss, cs.best_floor,
                 cs.bank_pearls, cs.ach_count, cs.best_hero,
                 cs.daily_key, cs.daily_score, cs.daily_hero, cs.daily_floor, cs.daily_result, cs.updated_at,
                 CASE WHEN json_valid(p.save_json) THEN json_extract(p.save_json, '$.nickname') END AS nickname
          FROM chaota_saves cs
          LEFT JOIN players p ON p.username = cs.username`;

        const listStmt = env.DB.prepare(`${baseSelect} ${whereSql} ORDER BY ${orderSql} LIMIT ${LB_LIMIT}`);
        const listRes = bindArgs.length ? await listStmt.bind(...bindArgs).all() : await listStmt.all();
        const list = (listRes.results || []).map((row, idx) => formatRow(row, idx + 1));

        const countStmt = env.DB.prepare(`SELECT COUNT(*) AS cnt FROM chaota_saves cs ${whereSql}`);
        const countRes = bindArgs.length ? await countStmt.bind(...bindArgs).first() : await countStmt.first();
        const totalCount = Number(countRes?.cnt) || list.length;

        let me = null;
        const authHeader = request.headers.get('Authorization') || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (token) {
          const selfAcc = await env.DB.prepare(
            `SELECT username, CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname FROM players WHERE token = ?`
          ).bind(token).first();
          if (selfAcc) {
            const inTop = list.find(r => r.username === selfAcc.username);
            if (inTop) {
              me = inTop;
            } else {
              const rankStmt = env.DB.prepare(
                `SELECT * FROM (
                   SELECT ROW_NUMBER() OVER (ORDER BY ${orderSql}) AS rank,
                          cs.username, cs.best_score, cs.won_count, cs.max_abyss, cs.best_floor,
                          cs.bank_pearls, cs.ach_count, cs.best_hero,
                          cs.daily_key, cs.daily_score, cs.daily_hero, cs.daily_floor, cs.daily_result, cs.updated_at,
                          CASE WHEN json_valid(p.save_json) THEN json_extract(p.save_json, '$.nickname') END AS nickname
                   FROM chaota_saves cs
                   LEFT JOIN players p ON p.username = cs.username
                   ${whereSql}
                 ) ranked
                 WHERE username = ?`
              );
              const rankedRow = await rankStmt.bind(...bindArgs, selfAcc.username).first();
              if (rankedRow) {
                me = formatRow(rankedRow, Number(rankedRow.rank) || null);
              } else {
                const rawSelf = await env.DB.prepare(
                  `${baseSelect} WHERE cs.username = ?`
                ).bind(selfAcc.username).first();
                me = rawSelf
                  ? { ...formatRow(rawSelf, null), unranked: true }
                  : { ...formatRow({ username: selfAcc.username, nickname: selfAcc.nickname }, null), unranked: true };
              }
            }
          }
        }

        await attachDiscordProfiles(env.DB, me ? [...list, me] : list);
        const data = { ok: true, by, todayKey, limit: LB_LIMIT, totalCount, serverNow: now, list, me };
        if (cacheable) chaotaBoardCache.set(cacheKey, { data, expires: now + 10000 });
        return jsonRes(data);
      }

      // 《逆潮警报｜霜鲸港失压泵站》全服战绩提交接口（需游戏厅登录凭证，防篡改边界校验）
      if (request.method === 'POST' && path === '/api/survival/submit') {
        const authHeader = request.headers.get('Authorization') || '';
        const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        const body = await request.json().catch(() => null);
        if (!isPlainObj(body)) return jsonRes({ ok: false, error: '请求格式错误' }, 400);

        const token = bearerToken || String(body.token || '').trim();
        if (!token) return jsonRes({ ok: false, error: '未登录，请先在鲸渊游戏厅使用 Discord 登录' }, 401);

        const player = await env.DB.prepare('SELECT username FROM players WHERE token = ?').bind(token).first();
        if (!player) return jsonRes({ ok: false, error: '登录凭证无效或已过期，请重新登录' }, 401);
        if (guarded && await frozen(env.DB, player.username)) return blocked();

        const now = Date.now();
        const todayKey = chaotaTodayKey(now);
        const score = clampInt(body.score, 0, 2000000);
        const hard = !!body.hard;
        const win = !!body.win;
        const isRush = !!body.isRush;
        const isDaily = !!body.isDaily;
        const syncOnly = !!body.syncOnly;
        const heat = clampInt(body.heat, 0, 10);
        const pressure = clampInt(body.pressure, 0, 30);
        const hero = clampInt(body.hero, 0, 3);
        const kills = clampInt(body.kills, 0, 5000);
        const rawRushMs = Math.floor(Number(body.rushMs) || 0);
        const rushMs = (isRush && win && rawRushMs >= 25000 && rawRushMs <= 3600000) ? rawRushMs : 0;
        const build = String(body.build || '').replace(/[\r\n\t<>]/g, '').trim().slice(0, 24);
        const reqDailyKey = clampInt(body.dailyKey, 0, 29991231);
        const validDaily = isDaily && score > 0 && (reqDailyKey === todayKey || !reqDailyKey);

        const existing = await env.DB.prepare(
          'SELECT * FROM survival_scores WHERE username = ?'
        ).bind(player.username).first();

        if (!existing) {
          await env.DB.prepare(
            `INSERT INTO survival_scores (
              username, best_score, best_hard_score, best_heat, best_pressure, best_hero, best_build,
              rush_best_ms, rush_hero, daily_key, daily_score, daily_hero, daily_win,
              wins, runs, total_kills, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            player.username,
            score,
            hard ? score : 0,
            win ? heat : 0,
            win ? pressure : 0,
            hero,
            build,
            rushMs,
            rushMs > 0 ? hero : 0,
            validDaily ? todayKey : 0,
            validDaily ? score : 0,
            validDaily ? hero : 0,
            validDaily && win ? 1 : 0,
            syncOnly ? clampInt(body.wins, 0, 100000) : (win ? 1 : 0),
            syncOnly ? clampInt(body.runs, 0, 100000) : 1,
            syncOnly ? clampInt(body.totalKills, 0, 10000000) : kills,
            now
          ).run();
        } else {
          const nextBestScore = Math.max(Number(existing.best_score) || 0, score);
          const beatScore = score >= (Number(existing.best_score) || 0) && score > 0;
          const nextBestHard = Math.max(Number(existing.best_hard_score) || 0, hard ? score : 0);
          const nextBestHeat = Math.max(Number(existing.best_heat) || 0, win ? heat : 0);
          const nextBestPressure = Math.max(Number(existing.best_pressure) || 0, win ? pressure : 0);
          const nextBestHero = beatScore ? hero : clampInt(existing.best_hero, 0, 3);
          const nextBestBuild = beatScore && build ? build : String(existing.best_build || '');
          const prevRush = Number(existing.rush_best_ms) || 0;
          const beatRush = rushMs > 0 && (prevRush <= 0 || rushMs < prevRush);
          const nextRushMs = beatRush ? rushMs : prevRush;
          const nextRushHero = beatRush ? hero : clampInt(existing.rush_hero, 0, 3);

          let nextDailyKey = Number(existing.daily_key) || 0;
          let nextDailyScore = Number(existing.daily_score) || 0;
          let nextDailyHero = clampInt(existing.daily_hero, 0, 3);
          let nextDailyWin = Number(existing.daily_win) || 0;
          if (validDaily) {
            if (nextDailyKey !== todayKey || score > nextDailyScore || (score === nextDailyScore && win && !nextDailyWin)) {
              nextDailyKey = todayKey;
              nextDailyScore = score;
              nextDailyHero = hero;
              nextDailyWin = win ? 1 : 0;
            }
          }

          const nextWins = syncOnly
            ? Math.max(Number(existing.wins) || 0, clampInt(body.wins, 0, 100000))
            : (Number(existing.wins) || 0) + (win ? 1 : 0);
          const nextRuns = syncOnly
            ? Math.max(Number(existing.runs) || 0, clampInt(body.runs, 0, 100000))
            : (Number(existing.runs) || 0) + 1;
          const nextTotalKills = syncOnly
            ? Math.max(Number(existing.total_kills) || 0, clampInt(body.totalKills, 0, 10000000))
            : (Number(existing.total_kills) || 0) + kills;

          await env.DB.prepare(
            `UPDATE survival_scores
             SET best_score = ?, best_hard_score = ?, best_heat = ?, best_pressure = ?, best_hero = ?, best_build = ?,
                 rush_best_ms = ?, rush_hero = ?, daily_key = ?, daily_score = ?, daily_hero = ?, daily_win = ?,
                 wins = ?, runs = ?, total_kills = ?, updated_at = ?
             WHERE username = ?`
          ).bind(
            nextBestScore, nextBestHard, nextBestHeat, nextBestPressure, nextBestHero, nextBestBuild,
            nextRushMs, nextRushHero, nextDailyKey, nextDailyScore, nextDailyHero, nextDailyWin,
            nextWins, nextRuns, nextTotalKills, now, player.username
          ).run();
        }

        survivalBoardCache.clear();
        return jsonRes({ ok: true, username: player.username, todayKey, updatedAt: now });
      }

      // 《逆潮警报｜霜鲸港失压泵站》全服排行榜接口（score 综合高分 / heat 满热度与高压征服 / rush 首领巡检速通 / daily 每日险潮今日榜）
      if (request.method === 'GET' && path === '/api/survival/leaderboard') {
        const now = Date.now();
        const LB_LIMIT = 20;
        const reqBy = url.searchParams.get('by');
        const by = ['score', 'heat', 'rush', 'daily'].includes(reqBy) ? reqBy : 'score';
        const reqDay = clampInt(url.searchParams.get('day'), 0, 29991231);
        const todayKey = reqDay >= 20240101 && reqDay <= 20991231 ? reqDay : chaotaTodayKey(now);
        const cacheKey = by === 'daily' ? `${by}:${todayKey}` : by;
        const cacheable = !request.headers.has('Authorization');
        const cached = cacheable && survivalBoardCache.get(cacheKey);
        if (cached && cached.expires > now) return jsonRes(cached.data);

        const guardCond = "AND ss.username NOT IN ('222','xiao','xiao无版本')" + (guarded
          ? ' AND NOT EXISTS (SELECT 1 FROM guard_state gs WHERE gs.username = ss.username AND (gs.hidden = 1 OR gs.frozen = 1 OR gs.review = 1))'
          : '');
        const whereSql = by === 'daily'
          ? `WHERE ss.daily_key = ? AND ss.daily_score > 0 ${guardCond}`
          : by === 'rush'
            ? `WHERE ss.rush_best_ms > 0 ${guardCond}`
            : by === 'heat'
              ? `WHERE (ss.best_heat > 0 OR ss.best_pressure > 0) ${guardCond}`
              : `WHERE ss.best_score > 0 ${guardCond}`;
        const orderSql = by === 'daily'
          ? 'ss.daily_score DESC, ss.daily_win DESC, ss.updated_at ASC, ss.username ASC'
          : by === 'rush'
            ? 'ss.rush_best_ms ASC, ss.best_score DESC, ss.username ASC'
            : by === 'heat'
              ? 'ss.best_heat DESC, ss.best_pressure DESC, ss.best_score DESC, ss.username ASC'
              : 'ss.best_score DESC, ss.best_heat DESC, ss.best_pressure DESC, ss.username ASC';
        const bindArgs = by === 'daily' ? [todayKey] : [];

        const formatRow = (row, rank) => ({
          rank,
          username: row.username,
          nickname: displayNickname(row.nickname, row.username),
          bestScore: Number(row.best_score) || 0,
          bestHardScore: Number(row.best_hard_score) || 0,
          bestHeat: Number(row.best_heat) || 0,
          bestPressure: Number(row.best_pressure) || 0,
          bestHero: clampInt(row.best_hero, 0, 3),
          bestBuild: String(row.best_build || ''),
          rushBestMs: Number(row.rush_best_ms) || 0,
          rushHero: clampInt(row.rush_hero, 0, 3),
          dailyKey: Number(row.daily_key) || 0,
          dailyScore: Number(row.daily_score) || 0,
          dailyHero: clampInt(row.daily_hero, 0, 3),
          dailyWin: Number(row.daily_win) || 0,
          wins: Number(row.wins) || 0,
          runs: Number(row.runs) || 0,
          totalKills: Number(row.total_kills) || 0,
          updatedAt: Number(row.updated_at) || 0,
        });

        const baseSelect = `
          SELECT ss.username, ss.best_score, ss.best_hard_score, ss.best_heat, ss.best_pressure,
                 ss.best_hero, ss.best_build, ss.rush_best_ms, ss.rush_hero,
                 ss.daily_key, ss.daily_score, ss.daily_hero, ss.daily_win,
                 ss.wins, ss.runs, ss.total_kills, ss.updated_at,
                 CASE WHEN json_valid(p.save_json) THEN json_extract(p.save_json, '$.nickname') END AS nickname
          FROM survival_scores ss
          LEFT JOIN players p ON p.username = ss.username`;

        const listStmt = env.DB.prepare(`${baseSelect} ${whereSql} ORDER BY ${orderSql} LIMIT ${LB_LIMIT}`);
        const listRes = bindArgs.length ? await listStmt.bind(...bindArgs).all() : await listStmt.all();
        const list = (listRes.results || []).map((row, idx) => formatRow(row, idx + 1));

        const countStmt = env.DB.prepare(`SELECT COUNT(*) AS cnt FROM survival_scores ss ${whereSql}`);
        const countRes = bindArgs.length ? await countStmt.bind(...bindArgs).first() : await countStmt.first();
        const totalCount = Number(countRes?.cnt) || list.length;

        let me = null;
        const authHeader = request.headers.get('Authorization') || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (token) {
          const selfAcc = await env.DB.prepare(
            `SELECT username, CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname FROM players WHERE token = ?`
          ).bind(token).first();
          if (selfAcc) {
            const inTop = list.find(r => r.username === selfAcc.username);
            if (inTop) {
              me = inTop;
            } else {
              const rankStmt = env.DB.prepare(
                `SELECT * FROM (
                   SELECT ROW_NUMBER() OVER (ORDER BY ${orderSql}) AS rank,
                          ss.username, ss.best_score, ss.best_hard_score, ss.best_heat, ss.best_pressure,
                          ss.best_hero, ss.best_build, ss.rush_best_ms, ss.rush_hero,
                          ss.daily_key, ss.daily_score, ss.daily_hero, ss.daily_win,
                          ss.wins, ss.runs, ss.total_kills, ss.updated_at,
                          CASE WHEN json_valid(p.save_json) THEN json_extract(p.save_json, '$.nickname') END AS nickname
                   FROM survival_scores ss
                   LEFT JOIN players p ON p.username = ss.username
                   ${whereSql}
                 ) ranked
                 WHERE username = ?`
              );
              const rankedRow = await rankStmt.bind(...bindArgs, selfAcc.username).first();
              if (rankedRow) {
                me = formatRow(rankedRow, Number(rankedRow.rank) || null);
              } else {
                const rawSelf = await env.DB.prepare(`${baseSelect} WHERE ss.username = ?`).bind(selfAcc.username).first();
                me = rawSelf
                  ? { ...formatRow(rawSelf, null), unranked: true }
                  : { ...formatRow({ username: selfAcc.username, nickname: selfAcc.nickname }, null), unranked: true };
              }
            }
          }
        }

        await attachDiscordProfiles(env.DB, me ? [...list, me] : list);
        const data = { ok: true, by, todayKey, limit: LB_LIMIT, totalCount, serverNow: now, list, me };
        if (cacheable) survivalBoardCache.set(cacheKey, { data, expires: now + 10000 });
        return jsonRes(data);
      }

      // 普通展位仅公开已上架的实物。王廷专柜单独展示已登记的编号。
      if (request.method==='GET' && path==='/api/gallery') {
        const user=normalizeUsername(url.searchParams.get('user'));
        if (!user) return jsonRes({ok:false,error:'无效藏家'},400);
        const row=await galleryOwner(env.DB,user);
        if (!row) return jsonRes({ok:false,error:'未找到藏家'},404);
        const s=JSON.parse(row.save_json);
        const items=publicCollectionItems(s);
        const profile={ok:true,nickname:displayNickname(s.nickname,row.username),items:items.filter(Boolean)};
        if(items.length>6||Array.isArray(s.roomLayout))profile.slots=items;
        if(Number.isInteger(row.edition)&&row.edition>=1&&row.edition<=10)profile.queenEdition=row.edition;
        const response=jsonRes(profile);
        response.headers.set('Cache-Control','no-store');
        return response;
      }
      if (path==='/api/arrivals') {
        const now=Date.now();
        if (request.method==='GET') {
          const rows=await env.DB.prepare('SELECT nickname,title,at FROM arrivals WHERE at>? ORDER BY at ASC').bind(now-90000).all();
          return jsonRes({ok:true,list:rows.results||[]});
        }
        if (request.method==='POST') {
          const auth=request.headers.get('Authorization')||'';
          if (!auth.startsWith('Bearer ') || !auth.slice(7).trim()) return jsonRes({ok:false,error:'请登录'},401);
          const row=await env.DB.prepare('SELECT username,save_json FROM players WHERE token=?').bind(auth.slice(7).trim()).first();
          if (!row) return jsonRes({ok:false,error:'请重新登录'},401);
          const s=JSON.parse(row.save_json), st=s.stats||{};
          const title=st.doubleRuns>=100?'crown':st.kills>=30000?'abyss':st.extracts>=1000?'tide':'';
          if (!title) return jsonRes({ok:true,sent:false});
          const r=await env.DB.prepare(`INSERT INTO arrivals(username,nickname,title,at) VALUES(?,?,?,?)
            ON CONFLICT(username) DO UPDATE SET nickname=excluded.nickname,title=excluded.title,at=excluded.at
            WHERE arrivals.at<=excluded.at-120000`).bind(row.username,displayNickname(s.nickname,row.username),title,now).run();
          return jsonRes({ok:true,sent:r.meta.changes>0});
        }
      }

      // 0. 服务器实时在线人数 & 玩家最后在线心跳接口
      if (path === '/api/presence') {
        const now = Date.now();
        if (request.method === 'POST') {
          const body = await request.json().catch(() => null);
          const clientId = cleanClientId(body?.clientId);
          if (!clientId) return jsonRes({ ok: false, error: '无效会话标识' }, 400);

          let username = '';
          let nickname = displayNickname(body?.nickname, '游客特工');
          const skinId = String(body?.skinId || 'azure').slice(0, 24);
          const status = cleanStatus(body?.status);

          const authHeader = request.headers.get('Authorization') || '';
          const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
          if (token) {
            // Presence only needs identity. Avoid transferring the inventory on every heartbeat.
            const lookup=body?.nickname ? 'SELECT username FROM players WHERE token=?' :
              `SELECT username,CASE WHEN json_valid(save_json) THEN json_extract(save_json,'$.nickname') END AS nick FROM players WHERE token=?`;
            const row = await env.DB.prepare(lookup).bind(token).first();
            if (row) {
              username = row.username;
              nickname = displayNickname(body?.nickname || row.nick, row.username);
              await env.DB.prepare(`UPDATE players SET last_seen_at = ? WHERE username = ?`).bind(now, row.username).run();
            }
          }

          await env.DB.prepare(
            `INSERT INTO presence(client_id, username, nickname, skin_id, status, last_seen)
             VALUES(?, ?, ?, ?, ?, ?)
             ON CONFLICT(client_id) DO UPDATE SET
               username = excluded.username,
               nickname = excluded.nickname,
               skin_id = excluded.skin_id,
               status = excluded.status,
               last_seen = excluded.last_seen`
          ).bind(clientId, username, nickname, skinId, status, now).run();

          const expireBefore = Math.floor(now - PRESENCE_TTL_MS);
          await env.DB.prepare(`DELETE FROM presence WHERE last_seen < ${expireBefore}`).run();

          const snap = await queryOnlineSnapshot(env.DB, now);
          await attachDiscordProfiles(env.DB, snap.list);
          return jsonRes({ ok: true, serverNow: now, onlineCount: snap.onlineCount, list: snap.list });
        }

        if (request.method === 'GET') {
          const snap = await queryOnlineSnapshot(env.DB, now);
          await attachDiscordProfiles(env.DB, snap.list);
          const publicScope=scope(env);
          const recentRes = await env.DB.prepare(
            `SELECT username, skin_id, updated_at, COALESCE(last_seen_at, 0) AS last_seen_at,
                    CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname
             FROM players
             ${publicScope}
             ORDER BY MAX(COALESCE(updated_at, 0), COALESCE(last_seen_at, 0)) DESC
             LIMIT 30`
          ).all();
          const recent = (recentRes.results || []).map(row => {
            const live = snap.byUser.get(row.username);
            const lastSeenAt = Math.max(Number(row.updated_at) || 0, Number(row.last_seen_at) || 0, live ? live.lastSeen : 0);
            const online = !!live;
            return {
              username: row.username,
              nickname: displayNickname(live?.nickname || row.nickname, row.username),
              skinId: live?.skinId || row.skin_id || 'azure',
              lastSeenAt,
              online,
              status: live ? live.status : 'offline',
            };
          });
          await attachDiscordProfiles(env.DB, recent);
          return jsonRes({ ok: true, serverNow: now, onlineCount: snap.onlineCount, list: snap.list, recent });
        }
      }

      if (request.method === 'POST' && path === '/api/presence/leave') {
        const now = Date.now();
        let body = null;
        try {
          const raw = await request.text();
          if (raw) body = JSON.parse(raw);
        } catch {}
        const clientId = cleanClientId(body?.clientId);
        if (clientId) {
          const existingP = await env.DB.prepare(`SELECT username FROM presence WHERE client_id = ?`).bind(clientId).first();
          if (existingP && existingP.username) {
            await env.DB.prepare(`UPDATE players SET last_seen_at = ? WHERE username = ?`).bind(now, existingP.username).run();
          }
          await env.DB.prepare(`DELETE FROM presence WHERE client_id = ?`).bind(clientId).run();
        }
        return jsonRes({ ok: true, serverNow: now });
      }

      // 1. 注册 / 登录接口（启用 Discord 登录后默认仅允许 Discord 登录）
      if (request.method === 'POST' && path === '/api/auth') {
        if (env.DISCORD_OAUTH_ENABLED === 'true' && env.ALLOW_PASSWORD_AUTH !== 'true') {
          return jsonRes({ ok: false, error: '鲸渊现已仅支持 Discord 登录，请前往鲸渊大厅使用 Discord 登录。' }, 403);
        }
        const body = await request.json().catch(() => null);
        if (!body) return jsonRes({ ok: false, error: '请求格式错误' }, 400);

        const username = normalizeUsername(body.username);
        const password = String(body.password || '');
        const mode = body.mode === 'register' ? 'register' : 'login';

        if (!username) {
          return jsonRes({ ok: false, error: '账号名需为 2~16 位中英文、数字、下划线或短横线' }, 400);
        }
        if (password.length < 4 || password.length > 32) {
          return jsonRes({ ok: false, error: '密码长度需在 4~32 位之间' }, 400);
        }

        const existing = await env.DB.prepare(
          `SELECT username, pass_salt, pass_hash, token, save_json, updated_at FROM players WHERE username = ?`
        ).bind(username).first();

        if (mode === 'register') {
          if (guarded && username===OWNER) return jsonRes({ok:false,error:'此账号不可注册'},409);
          if (existing) {
            return jsonRes({ ok: false, error: '该特工账号已存在，请直接登录或更换账号名' }, 409);
          }
          const salt = randomHex(12);
          const passHash = await hashPassword(password, salt);
          const token = randomHex(24);
          const saveObj = guarded ? newPlayer(body.saveData) : body.saveData && typeof body.saveData === 'object' ? {...body.saveData,cornCashClaimedAt:0} : { money: 15000 };
          const saveJson = JSON.stringify(saveObj);
          if (saveJson.length > 300000) {
            return jsonRes({ ok: false, error: '存档体积过大' }, 413);
          }
          const st = extractStats(saveObj);
          const now = Date.now();

          await env.DB.prepare(
            `INSERT INTO players (
              username, pass_salt, pass_hash, token, save_json,
              skin_id, money, stash_value, total_wealth, best_run, extracts, kills, discovered_count, updated_at, last_seen_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            username, salt, passHash, token, saveJson,
            st.skinId, st.money, st.stashValue, st.totalWealth, st.bestRun, st.extracts, st.kills, st.discoveredCount, now, now
          ).run();

          return jsonRes({ ok: true, mode: 'register', username, token, saveData: saveObj, updatedAt: now, lastSeenAt: now });
        }

        // mode === 'login'
        if (!existing) {
          return jsonRes({ ok: false, error: '账号不存在，请先注册或检查拼写' }, 404);
        }
        const checkHash = await hashPassword(password, existing.pass_salt);
        if (checkHash !== existing.pass_hash) {
          return jsonRes({ ok: false, error: '密码错误，请重试' }, 401);
        }

        if(guarded && await frozen(env.DB,existing.username))return blocked();
        const now = Date.now();
        await env.DB.prepare(`UPDATE players SET last_seen_at = ? WHERE username = ?`).bind(now, existing.username).run();

        let parsedSave = null;
        try { parsedSave = JSON.parse(existing.save_json); } catch {}
        return jsonRes({
          ok: true,
          mode: 'login',
          username: existing.username,
          token: existing.token,
          saveData: parsedSave,
          updatedAt: existing.updated_at,
          lastSeenAt: now,
        });
      }

      if(request.method==='POST'&&path==='/api/corn/redeem')return await redeemCornCash(request,env.DB);

      // 2. 上传同步云端存档接口
      if (request.method === 'POST' && path === '/api/save') {
        const authHeader = request.headers.get('Authorization') || '';
        const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        const body = await request.json().catch(() => null);
        if (!body) return jsonRes({ ok: false, error: '请求格式错误' }, 400);

        const token = bearerToken || String(body.token || '').trim();
        if (!token) return jsonRes({ ok: false, error: '未登录或登录凭证缺失' }, 401);

        const player = await env.DB.prepare(`SELECT username, corn_cash_claimed_at,save_json,updated_at FROM players WHERE token = ?`).bind(token).first();
        if (!player) return jsonRes({ ok: false, error: '登录凭证无效或已过期，请重新登录' }, 401);

        if (!body.saveData || typeof body.saveData !== 'object') {
          return jsonRes({ ok: false, error: '缺少存档数据' }, 400);
        }
        const incoming={...body.saveData,cornCashClaimedAt:player.corn_cash_claimed_at||0};
        const previousSave=JSON.parse(player.save_json);
        if(Object.hasOwn(previousSave,'feiPalaceV1'))incoming.feiPalaceV1=previousSave.feiPalaceV1;
        else delete incoming.feiPalaceV1;
        if(env.FEIYUE_STORE_ENABLED==='true'||Object.hasOwn(previousSave,'feiStoreV1'))preserveFeiEntitlements(incoming,previousSave);
        if(guarded){
          if(await frozen(env.DB,player.username))return blocked();
          if(body.expectedUpdatedAt!==player.updated_at)return jsonRes({ok:false,error:'云档已更新，请先拉取'},409);
          if(!validSave(incoming,previousSave)){console.warn('guard.save.rejected');return jsonRes({ok:false,error:'资产或战绩未通过核对，云档未覆盖。请保留本地备份。'},422);}
        }
        if(saveTooWeak(extractStats(incoming),extractStats(previousSave))){
          const cloud=extractStats(previousSave);
          return jsonRes({ok:false,code:'save_too_weak',error:'本机进度接近空档,已阻止覆盖云端大档。请先拉取云档。',
            cloud:{money:cloud.money,totalWealth:cloud.totalWealth,extracts:cloud.extracts,discoveredCount:cloud.discoveredCount,updatedAt:player.updated_at}},409);
        }
        // Eclipse mail/copies/tickets live in eclipse_ledger, never in a save upload.
        delete incoming.eclipseTickets;
        delete incoming.eclipseCopies;
        delete incoming.eclipseEquipped;
        if(Object.hasOwn(JSON.parse(player.save_json),'eclipseSupplies')){
          const stock=JSON.parse(player.save_json).eclipseSupplies;
          const flare=incoming.eclipseSupplies?.flare;
          incoming.eclipseSupplies={...stock};
          if(Number.isSafeInteger(flare)&&flare>=0&&flare<=(stock.flare||0))incoming.eclipseSupplies.flare=flare;
        }else delete incoming.eclipseSupplies;
        normalizeRoomSave(incoming,JSON.parse(player.save_json));
        const saveJson = JSON.stringify(incoming);
        if (saveJson.length > 300000) {
          return jsonRes({ ok: false, error: '存档体积超出限制' }, 413);
        }

        const st = extractStats(incoming);
        const now = Date.now();
        const revision = Number.isSafeInteger(body.expectedUpdatedAt) && body.expectedUpdatedAt >= 0
          ? body.expectedUpdatedAt : -1;
        const strictRevision=guarded||body.requireRevision===true?1:0;
        // After an operator grant, a pre-grant client snapshot cannot overwrite it.
        let saved;
        if (env.SELF_GRANTS_SCHEMA_READY === 'true') {
          saved = await env.DB.prepare(
            `UPDATE players SET
              save_json = json_set(?, '$.cornCashClaimedAt', corn_cash_claimed_at), skin_id = ?, money = ?, stash_value = ?,
              total_wealth = ?, best_run = ?, extracts = ?, kills = ?,
              discovered_count = ?, updated_at = MAX(?, updated_at + 1), last_seen_at = ?
            WHERE username = ? AND (updated_at = ? OR (corn_cash_claimed_at=0 AND ?=0))
              AND (updated_at = ? OR NOT EXISTS (
              SELECT 1 FROM self_grant_log a WHERE a.username = players.username
            ))
            RETURNING updated_at`
          ).bind(
            saveJson, st.skinId, st.money, st.stashValue,
            st.totalWealth, st.bestRun, st.extracts, st.kills, st.discoveredCount, now, now, player.username, revision, strictRevision, revision
          ).first();
          if (!saved) return jsonRes({ok:false,error:'已有新的云档。请先拉取云档，再继续游戏。'},409);
        } else {
          saved=await env.DB.prepare(
            `UPDATE players SET
              save_json = json_set(?, '$.cornCashClaimedAt', corn_cash_claimed_at), skin_id = ?, money = ?, stash_value = ?,
              total_wealth = ?, best_run = ?, extracts = ?, kills = ?,
              discovered_count = ?, updated_at = MAX(?, updated_at + 1), last_seen_at = ?
            WHERE username = ? AND (updated_at = ? OR (corn_cash_claimed_at=0 AND ?=0))
            RETURNING updated_at`
          ).bind(
            saveJson, st.skinId, st.money, st.stashValue,
            st.totalWealth, st.bestRun, st.extracts, st.kills, st.discoveredCount, now, now, player.username, revision, strictRevision
          ).first();
          if(!saved)return jsonRes({ok:false,error:'已有新的云档。请先拉取云档，再继续游戏。'},409);
        }
        try{await recordSaveHistory(env.DB,player.username,player.updated_at,player.save_json);}catch{}
        if(guarded)boardCache.clear();
        await scheduleCloudSaveObservation(ctx, env, player.username, body.saveData, saveJson, now);
        return jsonRes({ok:true,username:player.username,updatedAt:saved.updated_at,lastSeenAt:now,stats:st});
      }

      if ((request.method === 'GET' && path === '/api/save/history') ||
          (request.method === 'POST' && path === '/api/save/restore')) {
        const authHeader = request.headers.get('Authorization') || '';
        const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        const body = request.method === 'POST' ? await request.json().catch(() => null) : null;
        const token = bearerToken || String(body?.token || '').trim();
        if (!token) return jsonRes({ ok: false, error: '未登录或登录凭证缺失' }, 401);
        const player = await env.DB.prepare(`SELECT username,corn_cash_claimed_at,save_json,updated_at FROM players WHERE token = ?`).bind(token).first();
        if (!player) return jsonRes({ ok: false, error: '登录凭证无效或已过期，请重新登录' }, 401);
        await ensureSaveHistorySchema(env.DB);
        if (request.method === 'GET') {
          const rows = await env.DB.prepare(`SELECT id,revision,money,total_wealth,extracts,discovered_count,created_at
            FROM save_history WHERE username=? ORDER BY id DESC LIMIT 5`).bind(player.username).all();
          return jsonRes({ ok: true, username: player.username, history: rows.results || [] });
        }
        if (guarded && await frozen(env.DB, player.username)) return blocked();
        const historyId = Number(body?.historyId ?? body?.id);
        if (!Number.isSafeInteger(historyId) || historyId <= 0) return jsonRes({ ok: false, error: '缺少要恢复的版本' }, 400);
        const target = await env.DB.prepare(`SELECT id,revision,save_json FROM save_history WHERE id=? AND username=?`)
          .bind(historyId, player.username).first();
        if (!target) return jsonRes({ ok: false, error: '未找到该历史版本' }, 404);
        if (body.expectedUpdatedAt !== undefined && body.expectedUpdatedAt !== player.updated_at)
          return jsonRes({ ok: false, error: '云档已更新，请先拉取再恢复。' }, 409);
        let restored; try { restored = JSON.parse(target.save_json); } catch { return jsonRes({ ok: false, error: '历史版本不可读取' }, 503); }
        // 恢复不能复活已领取/已消耗的服务端权益，也不能回滚到不可逆的服务端付费/活动消费之前。
        const currentSave = JSON.parse(player.save_json);
        let eclipseSpendRev = 0;
        try {
          const ec = await env.DB.prepare(`SELECT eclipse_ledger FROM players WHERE username=?`).bind(player.username).first();
          eclipseSpendRev = Number(eclipseLedger(ec?.eclipse_ledger)?.lastSpendRev || 0);
        } catch {}
        const claimedCorn = Number(player.corn_cash_claimed_at || 0);
        const restoredCorn = Number(restored.cornCashClaimedAt || 0);
        if (!sameServerEntitlements(restored, currentSave) ||
            (eclipseSpendRev > 0 && (target.revision || 0) < eclipseSpendRev) ||
            (claimedCorn > 0 && restoredCorn < claimedCorn)) {
          return jsonRes({ ok: false, error: '该历史版本早于近期的商店购买、锻造、扩建或活动消费，无法恢复。' }, 409);
        }
        restored.cornCashClaimedAt = player.corn_cash_claimed_at || 0;
        if (Object.hasOwn(currentSave, 'feiPalaceV1')) restored.feiPalaceV1 = currentSave.feiPalaceV1; else delete restored.feiPalaceV1;
        if (env.FEIYUE_STORE_ENABLED === 'true' || Object.hasOwn(currentSave, 'feiStoreV1')) preserveFeiEntitlements(restored, currentSave);
        delete restored.eclipseTickets; delete restored.eclipseCopies; delete restored.eclipseEquipped;
        if (Object.hasOwn(currentSave, 'eclipseSupplies')) restored.eclipseSupplies = { ...currentSave.eclipseSupplies }; else delete restored.eclipseSupplies;
        normalizeRoomSave(restored, currentSave);
        try { await recordSaveHistory(env.DB, player.username, player.updated_at, player.save_json, true); } catch {}
        const st = extractStats(restored), now = Date.now();
        const saved = await env.DB.prepare(`UPDATE players SET save_json=?,skin_id=?,money=?,stash_value=?,
          total_wealth=?,best_run=?,extracts=?,kills=?,discovered_count=?,updated_at=MAX(?,updated_at+1),last_seen_at=?
          WHERE username=? AND updated_at=? RETURNING updated_at`)
          .bind(JSON.stringify(restored), st.skinId, st.money, st.stashValue, st.totalWealth, st.bestRun, st.extracts, st.kills, st.discoveredCount, now, now, player.username, player.updated_at).first();
        if (!saved) return jsonRes({ ok: false, error: '恢复失败，请重试' }, 409);
        boardCache.clear();
        return jsonRes({ ok: true, username: player.username, saveData: restored, updatedAt: saved.updated_at, restoredFrom: target.id });
      }

      // 3. 拉取当前云端最新存档接口
      if (request.method === 'GET' && path === '/api/load') {
        const authHeader = request.headers.get('Authorization') || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : (url.searchParams.get('token') || '');
        if (!token) return jsonRes({ ok: false, error: '未登录' }, 401);

        const player = await env.DB.prepare(
          `SELECT username, save_json, updated_at FROM players WHERE token = ?`
        ).bind(token).first();
        if (!player) return jsonRes({ ok: false, error: '登录凭证无效' }, 401);

        const now = Date.now();
        await env.DB.prepare(`UPDATE players SET last_seen_at = ? WHERE username = ?`).bind(now, player.username).run();

        let parsedSave = null;
        try { parsedSave = JSON.parse(player.save_json); } catch {}
        return jsonRes({ ok: true, username: player.username, saveData: parsedSave, updatedAt: player.updated_at, lastSeenAt: now });
      }

      // 4. 全服排行榜接口（支持 wealth / bestRun / discovered / active，限前 20 名 + 返回本人排名）
      if (request.method === 'GET' && path === '/api/leaderboard') {
        const now = Date.now();
        const LB_LIMIT = 20;
        const requested=url.searchParams.get('by');
        const by=['bestRun','discovered','active'].includes(requested)?requested:'wealth';
        const cacheable=guarded&&!request.headers.has('Authorization');
        const cached=cacheable&&boardCache.get(by);
        if(cached&&cached.expires>now)return jsonRes(cached.data);
        const publicScope=scope(env);
        const orderCol = by === 'bestRun'
          ? 'best_run DESC, total_wealth DESC, username ASC'
          : by === 'discovered'
            ? 'discovered_count DESC, total_wealth DESC, username ASC'
            : by === 'active'
              ? 'MAX(COALESCE(updated_at, 0), COALESCE(last_seen_at, 0)) DESC, total_wealth DESC, username ASC'
              : 'total_wealth DESC, best_run DESC, username ASC';

        const snap = await queryOnlineSnapshot(env.DB, now);
        const formatRow = (row, rank) => {
          const live = snap.byUser.get(row.username);
          const lastSeenAt = Math.max(Number(row.updated_at) || 0, Number(row.last_seen_at) || 0, live ? live.lastSeen : 0);
          const online = !!live;
          return {
            rank,
            username: row.username,
            nickname: displayNickname(live?.nickname || row.nickname, row.username),
            skinId: live?.skinId || row.skin_id || 'azure',
            money: row.money || 0,
            stashValue: row.stash_value || 0,
            totalWealth: row.total_wealth || 0,
            bestRun: row.best_run || 0,
            extracts: row.extracts || 0,
            kills: row.kills || 0,
            discoveredCount: row.discovered_count || 0,
            updatedAt: row.updated_at || 0,
            lastSeenAt,
            online,
            status: live ? live.status : 'offline',
          };
        };

        const res = await env.DB.prepare(
          `SELECT username, skin_id, money, stash_value, total_wealth, best_run, extracts, kills, discovered_count,
                  updated_at, COALESCE(last_seen_at, 0) AS last_seen_at,
                  CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname
           FROM players
           ${publicScope}
           ORDER BY ${orderCol}
           LIMIT ${LB_LIMIT}`
        ).all();

        const list = (res.results || []).map((row, idx) => formatRow(row, idx + 1));
        const countRes = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM players ${publicScope}`).all();
        const totalCount = Number(countRes.results?.[0]?.cnt) || list.length;

        let me = null;
        const authHeader = request.headers.get('Authorization') || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (token) {
          const selfAccount = await env.DB.prepare(
            `SELECT username, skin_id, money, stash_value, total_wealth, best_run, extracts, kills, discovered_count,
                    updated_at, COALESCE(last_seen_at, 0) AS last_seen_at,
                    CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname
             FROM players WHERE token = ?`
          ).bind(token).first();
          if (selfAccount) {
            const inTop = list.find(r => r.username === selfAccount.username);
            if (inTop) {
              me = inTop;
            } else {
              const rankedRow = await env.DB.prepare(
                `SELECT * FROM (
                   SELECT ROW_NUMBER() OVER (ORDER BY ${orderCol}) AS rank,
                          username, skin_id, money, stash_value, total_wealth, best_run, extracts, kills, discovered_count,
                          updated_at, COALESCE(last_seen_at, 0) AS last_seen_at,
                          CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname
                   FROM players
                   ${publicScope}
                 ) ranked
                 WHERE username = ?`
              ).bind(selfAccount.username).first();
              if (rankedRow) {
                me = formatRow(rankedRow, Number(rankedRow.rank) || null);
              } else {
                me = { ...formatRow(selfAccount, null), unranked: true };
              }
            }
          }
        }

        await attachDiscordProfiles(env.DB, me ? [...list, me] : list);
        const data={ok:true,by,limit:LB_LIMIT,totalCount,serverNow:now,onlineCount:snap.onlineCount,list,me};
        if(cacheable)boardCache.set(by,{data,expires:now+10000});
        return jsonRes(data);
      }

      return jsonRes({ ok: false, error: 'Not Found' }, 404);
    } catch (err) {
      if(String(err?.message).includes('guard_cat_claim'))return jsonRes({ok:false,error:'此奖励已入账，请拉取云档核对。'},409);
      if(String(err?.message).includes('GUARD_FROZEN'))return blocked();
      return jsonRes({ok:false,error:'服务暂时不可用'},500);
    }
  },
};
