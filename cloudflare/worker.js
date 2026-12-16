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
  return jsonRes({ok:true,alreadyClaimed:false,saveData:next,updatedAt:changed.updated_at});
}

// Admin authority is never derived from game data or a client-supplied name.
const OWNER='222';
const basePrices=Object.freeze({"whale_tiara":28320000,"whale_song":28320000,"dried_fish":1600,"shell_btn":2100,"sea_bolt":2400,"bubble_soda":2800,"tape_blue":3200,"drift_bottle":2600,"whale_cookie":5800,"coral_shard":7200,"compass_mini":8400,"battery_pack":9200,"maid_ribbon":7800,"sonar_chip":10500,"pearl_orb":19500,"whale_plush":24000,"crystal_lens":27500,"dive_watch":31000,"starfish_brooch":22500,"data_disk":34000,"aurora_prism":62000,"whale_musicbox":74000,"spade_charm":82000,"abyss_core":95000,"pearl_tiara":88000,"gold_whale":185000,"whale_figure":230000,"leviathan_eye":268000,"gold_compass":215000,"heart_of_whale":580000,"star_crown":660000,"eternal_pocket":790000,"azure_teardrop":980000,"open_weights":1280000,"corn_cob":1000,"songfish":1000});
const boardCache=new Map();
const guardActive=env=>env.GAME_GUARD==='true';
const blocked=()=>jsonRes({ok:false,error:'账号云端写入已冻结，请联系管理员。'},423);
const hiddenScope="NOT EXISTS (SELECT 1 FROM guard_state g WHERE g.username=players.username AND (g.hidden=1 OR g.frozen=1 OR g.review=1))";
function scope(env){
  const conditions=[];
  if(env.SELF_GRANTS_SCHEMA_READY==='true')conditions.push('NOT EXISTS (SELECT 1 FROM self_grant_log a WHERE a.username = players.username)');
  if(guardActive(env))conditions.push(hiddenScope);
  return conditions.length?'WHERE '+conditions.join(' AND '):'';
}
async function frozen(db,user){
  return !!(await db.prepare('SELECT frozen FROM guard_state WHERE username=?').bind(user).first())?.frozen;
}
async function throttle(request,env,path){
  const ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const bucket=path==='/api/auth'?'AUTH_LIMIT':path==='/api/save'||path==='/api/corn/redeem'?'WRITE_LIMIT':'READ_LIMIT';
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
  const seen=new Set();
  for(const it of save.stash){
    if(!it||typeof it.uid!=='string'||!it.uid||seen.has(it.uid)||typeof it.id!=='string'||!Object.hasOwn(basePrices,it.id)||!count(it.value))return false;
    seen.add(it.uid);
    const base=basePrices[it.id];
    if(['corn_cob','songfish','whale_song','whale_tiara'].includes(it.id)?it.value!==base:it.value>Math.round(base*1.90*1.65*1.08/100)*100)return false;
  }
  if(!previous)return false;
  const raids=(stats.raids||0)-(previous.stats?.raids||0);
  const wealth=extractStats(save).totalWealth,old=extractStats(previous);
  const before=new Map((previous.stash||[]).map(it=>[it.uid,it]));
  let fish=0;
  for(const it of save.stash){
    const prior=before.get(it.uid);
    if(prior){
      if(it.id!==prior.id||it.value!==prior.value)return false;
    }else if(!raids){
      if(it.id!=='songfish'||!it.uid.startsWith('cat_'))return false;
      fish++;
    }
  }
  if(fish!==0&&fish!==66)return false;
  if(!count(wealth)||wealth-old.totalWealth>raids*200000000+fish*1000)return false;
  if((stats.extracts||0)-old.extracts>raids || (!raids&&((stats.kills||0)>old.kills||(stats.bestRun||0)>old.bestRun)))return false;
  // Sales and emergency relief are the only client-side sources of cash.
  const removed=(previous.stash||[]).reduce((sum,it)=>sum+(seen.has(it.uid)?0:it.value),0);
  return save.money<=old.money+removed+raids*6000;
}
const adminFields='p.username,p.money,p.stash_value,p.total_wealth,p.best_run,p.kills,p.extracts,p.updated_at,COALESCE(g.version,0) AS version,COALESCE(g.frozen,0) AS frozen,COALESCE(g.hidden,0) AS hidden,COALESCE(g.review,0) AS review';
const adminFrom=' FROM players p LEFT JOIN guard_state g ON g.username=p.username ';
async function admin(request,env,url){
  const out=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  const deny=()=>out({error:'管理入口未启用或身份未获授权'},403);
  if(!guardActive(env)||url.origin!==env.ADMIN_ORIGIN||url.protocol!=='https:'||
     !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.ADMIN_ISSUER||'')||
     !/^[a-f0-9]{64}$/.test(env.ADMIN_AUD||'')||!env.ADMIN_SUB||env.ADMIN_USERNAME!==OWNER)return deny();
  const subject=await SelfGrants.verifyAccess(request,{iss:env.ADMIN_ISSUER,aud:env.ADMIN_AUD});
  if(!subject||subject!==env.ADMIN_SUB)return deny();
  const db=env.DB;
  if(!await db.prepare('SELECT 1 FROM players WHERE username=?').bind(OWNER).first())return deny();
  if(request.method==='GET'&&url.pathname==='/admin/ops')return new Response(ADMIN_HTML,{headers:{
    'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
  if(url.pathname!=='/admin/ops/data')return deny();
  if(request.method==='GET'){
    const username=normalizeUsername(url.searchParams.get('user'));
    if(!username)return out({list:(await db.prepare('SELECT '+adminFields+adminFrom+'ORDER BY review DESC,p.total_wealth DESC LIMIT 100').all()).results});
    const row=await db.prepare('SELECT '+adminFields+adminFrom+'WHERE p.username=?').bind(username).first();
    if(!row)return out({error:'账号不存在'},404);
    const history=(await db.prepare('SELECT revision,cash,warehouse,delta,raids,kills FROM guard_history WHERE username=? ORDER BY revision DESC LIMIT 30').bind(username).all()).results;
    const ops=(await db.prepare('SELECT actor,kind,reason,amount,at FROM guard_ops WHERE username=? ORDER BY at DESC LIMIT 30').bind(username).all()).results;
    return out({row,history,ops});
  }
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin)return deny();
  const b=await SelfGrants.readShortJSON(request);
  const user=normalizeUsername(b?.username),reason=typeof b?.reason==='string'?b.reason.trim():'';
  if(!user||user===OWNER||!reason||reason.length>100||!['freeze','unfreeze','hide','show','credit','clear'].includes(b.kind)||
     !Number.isSafeInteger(b.version)||!Number.isSafeInteger(b.updated_at)||!/^[-a-f0-9]{36}$/.test(b.id||'')||
     (b.kind==='credit'&&(!Number.isSafeInteger(b.amount)||b.amount<1||b.amount>10000000)))return out({error:'请核对操作、账号、金额和原因，不能操作自己'},400);
  const amount=b.kind==='credit'?b.amount:0;
  // D1 triggers apply the action, version increment and audit in one statement.
  const res=await db.prepare('INSERT INTO guard_ops(id,actor,username,kind,amount,reason,at) SELECT ?,?,p.username,?,?,?,?'+adminFrom+
    'WHERE p.username=? AND p.updated_at=? AND COALESCE(g.version,0)=? AND (?=0 OR (COALESCE(g.frozen,0)=0 AND p.money+?<=1000000000000 AND length(p.save_json)<299980)) ON CONFLICT(id) DO NOTHING RETURNING id')
    .bind(b.id,OWNER,b.kind,amount,reason,Date.now(),user,b.updated_at,b.version,amount,amount).first();
  if(!res)return out({error:'操作重复、账号冻结或存档已更新，请刷新核对'},409);
  boardCache.clear();
  return out({ok:true});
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

const ADMIN_HTML="<!doctype html><html lang=\"zh-CN\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>鲸渊 · 运营台</title>\n<style>\n*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 90% 0,#12434c,transparent 42%),#081723;color:#edf8fa;font:15px/1.55 system-ui;min-height:100vh}main{max-width:980px;margin:auto;padding:22px 16px}header,.line,nav{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\nh1{font-size:24px;letter-spacing:2px;margin:0}h2{font-size:18px;margin:0 0 12px}small,label{color:#9bbbc8;font-size:13px}strong{font-size:21px;display:block;font-variant-numeric:tabular-nums}\nsection,aside,dialog{padding:17px;border:1px solid #284453;border-radius:18px;background:#102736;color:inherit}section,aside{margin-top:14px}\n.grid{display:grid;grid-template-columns:300px minmax(0,1fr);gap:14px}\ninput,button{font:inherit;border:1px solid #385865;border-radius:10px;padding:10px 12px;background:#0b202f;color:inherit;min-width:0}\nbutton{cursor:pointer}button:hover,button.active{border-color:#6de2d2;background:#19434a}\n.primary{background:#75e4cb;color:#08272b;font-weight:700}.primary:hover{background:#a3f2dd}\n.warn{color:#ffca7b}#users button{width:100%;text-align:left;margin-top:6px}#users{overflow:auto;max-height:65vh}\n.row{padding:10px 0;border-bottom:1px solid #284152;overflow-wrap:anywhere}\n#hint{color:#ffce87}#find{flex:1;width:110px}#status{color:#84e9d1;font-size:13px}p{margin:10px 0}\nnav{justify-content:flex-start;margin-top:15px}dialog{width:min(400px,94%);color:#eefbff}dialog::backdrop{background:#020b14bd}dialog input{display:block;margin:6px 0 14px;width:100%}\n@media(max-width:680px){.grid{grid-template-columns:minmax(0,1fr);gap:0}#users{max-height:145px}main{padding:16px 12px}section,aside{padding:13px}strong{font-size:18px}}\n</style><main>\n<header><h1>鲸渊 <span style=\"color:#6de2d2\">/</span> 运营台</h1><small>管理员　222</small></header>\n<p id=\"status\"></p><div id=\"hint\" role=\"status\"></div>\n<div class=\"grid\"><aside><h2>玩家管理</h2><div class=\"line\"><input id=\"find\" placeholder=\"完整登录账号\" aria-label=\"登录账号\"><button id=\"search\" class=\"primary\">查询</button><button id=\"refresh\">刷新</button></div><p><small>待复核优先 · 最多展示 100 人</small></p><div id=\"users\"></div></aside>\n<div><section id=\"profile\">选择玩家查看详情</section><section><h2>资产变动</h2><small>仅记录启用保护后的云档变化 · 最近 30 条</small><div id=\"flow\"></div></section>\n<section><h2>操作记录</h2><div id=\"audit\"></div></section></div></div>\n<dialog id=\"modal\"><h2 id=\"title\"></h2><label id=\"cashLabel\">补偿金币（1 至 1000 万）<input type=\"number\" id=\"amount\" inputmode=\"numeric\"></label><label>操作原因<input maxlength=\"100\" id=\"reason\" placeholder=\"必填，将记入操作记录\"></label><p class=\"warn\" id=\"msg\"></p><div class=\"line\"><button id=\"cancel\">取消</button><button id=\"yes\" class=\"primary\">确认操作</button></div></dialog>\n</main><script>\nconst $=id=>document.getElementById(id),fmt=n=>Number(n).toLocaleString('zh-CN'),date=n=>new Date(n).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false});\nconst labels={credit:'发放补偿',freeze:'冻结云档',unfreeze:'解除冻结',hide:'移出榜单',show:'恢复上榜',clear:'通过复核'};\nconst tag=r=>[r.frozen?'已冻结':'',r.review?'待复核':'',r.hidden?'已隐藏':''].filter(Boolean).join(' · ')||'正常';\nconst add=(el,type,text,cls='')=>{const n=document.createElement(type);n.textContent=text;n.className=cls;el.append(n);return n};\nlet chosen='',serial=0,current,pending;\nasync function api(user='',op){\n const r=await fetch('/admin/ops/data'+(user?'?user='+encodeURIComponent(user):''),op?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(op)}:{cache:'no-store'});\n const data=await r.json();if(!r.ok)throw Error(data.error||'请求未完成');return data\n}\n$('status').textContent='受保护的管理入口　·　北京时间';\n/*DEMO*/\nasync function load(user=''){\n const seq=++serial;$('hint').textContent='';current=null;\n try{\n const {list}=await api();if(seq!==serial)return;\n $('users').replaceChildren();\n chosen=user||list[0]?.username;\n for(const r of list){const b=add($('users'),'button',r.username+'　'+tag(r),chosen===r.username?'active':'');add(b,'small','　¥'+fmt(r.total_wealth));b.onclick=()=>load(r.username)}\n for(const id of ['profile','flow','audit'])$(id).replaceChildren();\n if(!chosen)return;\n const {row:r,history,ops}=await api(chosen);if(seq!==serial)return;current=r;\n const p=$('profile');add(p,'h2',r.username+'　·　'+tag(r),tag(r)==='正常'?'':'warn');\n const metrics=add(p,'div','','line');\n for(const [k,v] of [['总资产',r.total_wealth],['金币',r.money],['仓库',r.stash_value]])add(add(metrics,'div',k),'strong',fmt(v));\n add(p,'p','撤离 '+r.extracts+' 次　击杀 '+r.kills+'　单局最高 '+fmt(r.best_run));\n add(p,'small','云档更新于 '+date(r.updated_at));\n if(r.username!=='222'){\n const bar=add(p,'nav','');\n for(const k of [r.frozen?'unfreeze':'freeze',r.hidden?'show':'hide',...(r.review?['clear']:[]),...(r.frozen?[]:['credit'])]){\n const b=add(bar,'button',labels[k],k==='credit'?'primary':k==='freeze'?'warn':'');b.onclick=()=>edit(k,r)}\n }else add(p,'p','管理员账号仅供查看');\n if(r.review)add(p,'p','待复核期间暂停排名。请先核对记录，异常提示不等于作弊。','warn');\n for(const h of history){let n=add($('flow'),'div',(h.delta>0?'+':'')+fmt(h.delta)+'　余额 '+fmt(h.cash)+'　仓库 '+fmt(h.warehouse),'row');add(n,'div',date(h.revision)+'　累计对局 '+(h.raids||0)+'　击杀 '+h.kills)}\n for(const o of ops)add($('audit'),'div',date(o.at)+'　'+o.actor+' · '+labels[o.kind]+(o.amount?' '+fmt(o.amount):'')+'　'+o.reason,'row');\n if(!history.length)add($('flow'),'p','暂无资产记录');if(!ops.length)add($('audit'),'p','暂无操作记录')\n }catch(e){$('hint').textContent=e.message}\n}\nfunction edit(kind,r){\n if(current!==r)return;\n pending={username:r.username,kind,version:r.version,updated_at:r.updated_at,id:crypto.randomUUID()};\n $('title').textContent=labels[kind]+' · '+r.username;$('cashLabel').hidden=kind!=='credit';\n $('amount').value=$('reason').value=$('msg').textContent='';$('modal').showModal()\n}\n$('cancel').onclick=()=>$('modal').close();\n$('yes').onclick=async()=>{\n const op={...pending,reason:$('reason').value.trim(),amount:pending.kind==='credit'?Number($('amount').value):0};\n if(!op.reason||op.kind==='credit'&&(!Number.isSafeInteger(op.amount)||op.amount<1||op.amount>10000000)){$('msg').textContent='请填写原因并核对金额';return}\n $('yes').disabled=true;\n try{await api('',op);$('modal').close();await load(op.username)}\n catch(e){$('msg').textContent=e.message+'。如结果不明，请先刷新记录。'}\n finally{$('yes').disabled=false}\n};\n$('search').onclick=()=>load($('find').value.trim());$('refresh').onclick=()=>load(chosen);$('find').onkeydown=e=>{if(e.key==='Enter')$('search').click()};load();\n</script></html>\n";
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const guarded=guardActive(env);
    if(request.method!=='OPTIONS'&&guarded){
      try{
        const limited=await throttle(request,env,path);
        if(limited)return limited;
        if(path.startsWith('/admin/ops'))return await admin(request,env,url);
        if(request.method==='POST'&&request.body){
          const cap=path==='/api/auth'||path==='/api/save'?1250000:16384;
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
    if(path.startsWith('/admin/ops'))return jsonRes({ok:false},404);
    if(path==='/api/registration'&&request.method==='GET'){
      return jsonRes({ok:true,sitekey:guarded?env.TURNSTILE_SITE_KEY||'':''});
    }
    if (SelfGrants.isSelfGrantRoute(path)) return SelfGrants.handleSelfGrants(request, env, ensureSchema, extractStats);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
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
        release: 'cloud-save-r20261216-3-corn-weekly',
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

      // 只公开仓库中明确上架的实物，不公开仓库其余内容和图鉴。
      if (request.method==='GET' && path==='/api/gallery') {
        const user=normalizeUsername(url.searchParams.get('user'));
        if (!user) return jsonRes({ok:false,error:'无效藏家'},400);
        const row=await env.DB.prepare('SELECT username, save_json FROM players WHERE username=?').bind(user).first();
        if (!row) return jsonRes({ok:false,error:'未找到藏家'},404);
        const s=JSON.parse(row.save_json);
        const items=(Array.isArray(s.stash)?s.stash:[]).filter(it=>it?.exhibited===true && it.uid && typeof it.id==='string')
          .slice(0,6).map(it=>({id:it.id,value:Math.max(0,Math.floor(Number(it.value)||0))}));
        return jsonRes({ok:true,nickname:displayNickname(s.nickname,row.username),items});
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
            const row = await env.DB.prepare(`SELECT username, save_json FROM players WHERE token = ?`).bind(token).first();
            if (row) {
              username = row.username;
              let savedNick = '';
              try { savedNick = JSON.parse(row.save_json)?.nickname || ''; } catch {}
              nickname = displayNickname(body?.nickname || savedNick, row.username);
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
          return jsonRes({ ok: true, serverNow: now, onlineCount: snap.onlineCount, list: snap.list });
        }

        if (request.method === 'GET') {
          const snap = await queryOnlineSnapshot(env.DB, now);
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

      // 1. 注册 / 登录接口
      if (request.method === 'POST' && path === '/api/auth') {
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
          if(guarded&&(env.TURNSTILE_SECRET||env.TURNSTILE_SITE_KEY||env.TURNSTILE_HOST)){
            if(!env.TURNSTILE_SECRET||!env.TURNSTILE_SITE_KEY||!env.TURNSTILE_HOST)return jsonRes({ok:false,error:'注册验证配置未完成'},503);
            if(typeof body.proof!=='string'||!body.proof||body.proof.length>2048)return jsonRes({ok:false,error:'请先完成人机验证'},403);
            const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
              method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:body.proof}),
              redirect:'error',signal:AbortSignal.timeout(5000)});
            const proof=check.ok?await check.json():null;
            if(!proof?.success||proof.hostname!==env.TURNSTILE_HOST||proof.action!=='register')return jsonRes({ok:false,error:'验证未通过，请重新注册'},403);
          }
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
        if(guarded){
          if(await frozen(env.DB,player.username))return blocked();
          if(body.expectedUpdatedAt!==player.updated_at)return jsonRes({ok:false,error:'云档已更新，请先拉取'},409);
          if(!validSave(incoming,JSON.parse(player.save_json))){console.warn('guard.save.rejected');return jsonRes({ok:false,error:'资产或战绩未通过核对，云档未覆盖。请保留本地备份。'},422);}
        }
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
        if(guarded && st.totalWealth-extractStats(JSON.parse(player.save_json)).totalWealth>50000000)boardCache.clear();
        await scheduleCloudSaveObservation(ctx, env, player.username, body.saveData, saveJson, now);
        return jsonRes({ok:true,username:player.username,updatedAt:saved.updated_at,lastSeenAt:now,stats:st});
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

        const data={ok:true,by,limit:LB_LIMIT,totalCount,serverNow:now,onlineCount:snap.onlineCount,list,me};
        if(cacheable)boardCache.set(by,{data,expires:now+10000});
        return jsonRes(data);
      }

      return jsonRes({ ok: false, error: 'Not Found' }, 404);
    } catch (err) {
      if(String(err?.message).includes('GUARD_FROZEN'))return blocked();
      return jsonRes({ok:false,error:'服务暂时不可用'},500);
    }
  },
};
