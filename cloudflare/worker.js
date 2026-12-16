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
      last_seen_at INTEGER DEFAULT 0
    )`
  ).run();
  try {
    const cols = await db.prepare(`PRAGMA table_info(players)`).all();
    const hasLastSeen = (cols.results || []).some(c => c && c.name === 'last_seen_at');
    if (!hasLastSeen) {
      await db.prepare(`ALTER TABLE players ADD COLUMN last_seen_at INTEGER DEFAULT 0`).run();
    }
  } catch {}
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

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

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
          const recentRes = await env.DB.prepare(
            `SELECT username, skin_id, updated_at, COALESCE(last_seen_at, 0) AS last_seen_at,
                    CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname
             FROM players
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
          if (existing) {
            return jsonRes({ ok: false, error: '该特工账号已存在，请直接登录或更换账号名' }, 409);
          }
          const salt = randomHex(12);
          const passHash = await hashPassword(password, salt);
          const token = randomHex(24);
          const saveObj = body.saveData && typeof body.saveData === 'object' ? body.saveData : { money: 15000 };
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

      // 2. 上传同步云端存档接口
      if (request.method === 'POST' && path === '/api/save') {
        const authHeader = request.headers.get('Authorization') || '';
        const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        const body = await request.json().catch(() => null);
        if (!body) return jsonRes({ ok: false, error: '请求格式错误' }, 400);

        const token = bearerToken || String(body.token || '').trim();
        if (!token) return jsonRes({ ok: false, error: '未登录或登录凭证缺失' }, 401);

        const player = await env.DB.prepare(`SELECT username FROM players WHERE token = ?`).bind(token).first();
        if (!player) return jsonRes({ ok: false, error: '登录凭证无效或已过期，请重新登录' }, 401);

        if (!body.saveData || typeof body.saveData !== 'object') {
          return jsonRes({ ok: false, error: '缺少存档数据' }, 400);
        }
        const saveJson = JSON.stringify(body.saveData);
        if (saveJson.length > 300000) {
          return jsonRes({ ok: false, error: '存档体积超出限制' }, 413);
        }

        const st = extractStats(body.saveData);
        const now = Date.now();
        await env.DB.prepare(
          `UPDATE players SET
            save_json = ?, skin_id = ?, money = ?, stash_value = ?,
            total_wealth = ?, best_run = ?, extracts = ?, kills = ?,
            discovered_count = ?, updated_at = ?, last_seen_at = ?
          WHERE username = ?`
        ).bind(
          saveJson, st.skinId, st.money, st.stashValue,
          st.totalWealth, st.bestRun, st.extracts, st.kills,
          st.discoveredCount, now, now, player.username
        ).run();

        return jsonRes({ ok: true, username: player.username, updatedAt: now, lastSeenAt: now, stats: st });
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

      // 4. 全服排行榜接口（支持 wealth / bestRun / discovered / active）
      if (request.method === 'GET' && path === '/api/leaderboard') {
        const now = Date.now();
        const by = url.searchParams.get('by') || 'wealth';
        const orderCol = by === 'bestRun'
          ? 'best_run DESC, total_wealth DESC'
          : by === 'discovered'
            ? 'discovered_count DESC, total_wealth DESC'
            : by === 'active'
              ? 'MAX(COALESCE(updated_at, 0), COALESCE(last_seen_at, 0)) DESC, total_wealth DESC'
              : 'total_wealth DESC, best_run DESC';

        const snap = await queryOnlineSnapshot(env.DB, now);
        const res = await env.DB.prepare(
          `SELECT username, skin_id, money, stash_value, total_wealth, best_run, extracts, kills, discovered_count,
                  updated_at, COALESCE(last_seen_at, 0) AS last_seen_at,
                  CASE WHEN json_valid(save_json) THEN json_extract(save_json, '$.nickname') END AS nickname
           FROM players
           ORDER BY ${orderCol}
           LIMIT 25`
        ).all();

        const list = (res.results || []).map((row, idx) => {
          const live = snap.byUser.get(row.username);
          const lastSeenAt = Math.max(Number(row.updated_at) || 0, Number(row.last_seen_at) || 0, live ? live.lastSeen : 0);
          const online = !!live;
          return {
            rank: idx + 1,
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
        });

        return jsonRes({ ok: true, by, serverNow: now, onlineCount: snap.onlineCount, list });
      }

      return jsonRes({ ok: false, error: 'Not Found' }, 404);
    } catch (err) {
      return jsonRes({ ok: false, error: '服务器异常: ' + String(err?.message || err) }, 500);
    }
  },
};
