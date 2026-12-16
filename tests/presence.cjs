// node tests/presence.cjs — 验证服务端实时在线人数/最后在线 API（含旧表迁移）与前端 Presence 双轨降级逻辑。
const { DatabaseSync } = require('node:sqlite');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function testWorker() {
  const db = new DatabaseSync(':memory:');
  // 模拟线上已存在的旧版 players 表（不含 last_seen_at 列）
  db.exec(`
    CREATE TABLE players (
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
      updated_at INTEGER NOT NULL
    )
  `);
  const oldTs = Date.now() - 3 * 3600 * 1000;
  db.prepare(`INSERT INTO players(username,pass_salt,pass_hash,token,save_json,total_wealth,updated_at)
    VALUES('alice','s','h','tok_alice','{"nickname":"星海汐鲸"}',500000,?)`).run(oldTs);
  db.prepare(`INSERT INTO players(username,pass_salt,pass_hash,token,save_json,total_wealth,updated_at)
    VALUES('bob','s','h','tok_bob','{"nickname":"冰港星猫"}',900000,?)`).run(oldTs - 7200 * 1000);

  const DB = {
    prepare(sql) {
      const s = db.prepare(sql);
      const bind = (...params) => ({
        run: () => ({ meta: s.run(...params) }),
        first: () => s.get(...params),
        all: () => ({ results: s.all(...params) }),
        bind,
      });
      return bind();
    },
  };

  const workerSrc = fs.readFileSync(__dirname + '/../cloudflare/worker.js', 'utf8');
  const worker = (await import('data:text/javascript;base64,' + Buffer.from(workerSrc).toString('base64'))).default;

  async function call(path, method = 'GET', body = null, token = '') {
    const headers = {};
    if (body !== null) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const res = await worker.fetch(new Request('https://test.invalid/api/' + path, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    }), { DB });
    assert.equal(res.status, 200, `${method} ${path} failed with ${res.status}`);
    return res.json();
  }

  // 1) 健康检查触发旧表平滑迁移 last_seen_at 与创建 presence 表
  assert((await call('health')).dbReady);

  // 2) alice 开两个标签页（一个 lobby，一个 raid）+ 一名未登录游客，应去重为 2 人且 alice 状态为 raid
  await call('presence', 'POST', { clientId: 'tab_a1', nickname: '星海汐鲸', skinId: 'azure', status: 'lobby' }, 'tok_alice');
  await call('presence', 'POST', { clientId: 'tab_a2', nickname: '星海汐鲸', skinId: 'sakura', status: 'raid' }, 'tok_alice');
  const p3 = await call('presence', 'POST', { clientId: 'guest_01', nickname: '路过游客', skinId: 'gem_star', status: 'lobby' });
  assert.equal(p3.onlineCount, 2, '同账号双标签页应去重，总在线人数应为 2');
  const aliceLive = p3.list.find(x => x.username === 'alice');
  assert(aliceLive);
  assert.equal(aliceLive.status, 'raid', '同账号有战斗标签页时应显示战斗中');

  // 3) GET /api/presence 返回在线名单与最近活跃账号
  const snap = await call('presence');
  assert.equal(snap.onlineCount, 2);
  assert.equal(snap.recent.length, 2);
  assert.equal(snap.recent[0].username, 'alice');
  assert.equal(snap.recent[0].online, true);
  assert.equal(snap.recent[1].username, 'bob');
  assert.equal(snap.recent[1].online, false);
  assert.equal(snap.recent[1].lastSeenAt, oldTs - 7200 * 1000);

  // 4) 排行榜按最近在线排序并带在线状态与最后在线时间
  const lb = await call('leaderboard?by=active');
  assert.equal(lb.onlineCount, 2);
  assert.equal(lb.list[0].username, 'alice');
  assert.equal(lb.list[0].online, true);
  assert.equal(lb.list[0].status, 'raid');
  assert.equal(lb.list[1].username, 'bob');
  assert.equal(lb.list[1].online, false);

  // 5) 游客与 alice 两个标签页离开后人数归零，且 alice 留下最新 last_seen_at
  await call('presence/leave', 'POST', { clientId: 'guest_01' });
  assert.equal((await call('presence')).onlineCount, 1);
  await call('presence/leave', 'POST', { clientId: 'tab_a1' });
  await call('presence/leave', 'POST', { clientId: 'tab_a2' });
  const afterLeave = await call('presence');
  assert.equal(afterLeave.onlineCount, 0);
  const aliceAfter = afterLeave.recent.find(x => x.username === 'alice');
  assert.equal(aliceAfter.online, false, '主动离开后应立即显示为离线');
  assert(aliceAfter.lastSeenAt > oldTs);
}

async function testClientPresence() {
  const src = fs.readFileSync(__dirname + '/../src/presence.js', 'utf8');
  const tpl = fs.readFileSync(__dirname + '/../src/template.html', 'utf8');
  assert(tpl.includes('id="onlinePill"'));
  assert(tpl.includes('id="topOnlineText"'));
  assert(tpl.includes('id="onlineDialog"'));

  // 场景 A：旧版 Worker 返回 404 时无缝降级到 MQTT/BC 实时频道并记住最后在线时间
  let bcInstance = null;
  let stored = {};
  const ctx = {
    window: { addEventListener() {}, removeEventListener() {} },
    document: { hidden: false, addEventListener() {}, removeEventListener() {} },
    localStorage: {
      getItem: k => stored[k] ?? null,
      setItem: (k, v) => { stored[k] = v; },
    },
    BroadcastChannel: class {
      constructor() { bcInstance = this; }
      postMessage() {}
      close() {}
    },
    TextEncoder,
    TextDecoder,
    Uint8Array,
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    Cloud: {
      pingPresence: () => Promise.reject(Object.assign(new Error('Not Found'), { status: 404 })),
      fetchPresence: () => Promise.reject(Object.assign(new Error('Not Found'), { status: 404 })),
      leavePresence() {},
    },
  };
  const Presence = vm.runInNewContext(src + '\nPresence', ctx);
  let lastSnap = null;
  Presence.start(() => ({ username: 'me', nickname: '我', skinId: 'azure', status: 'lobby' }), s => { lastSnap = s; });
  await new Promise(r => setImmediate(r));
  assert.equal(lastSnap.mode, 'relay');
  assert.equal(lastSnap.onlineCount, 1);

  // 模拟远端玩家通过通道上线
  bcInstance.onmessage({ data: JSON.stringify({ t: 'p', id: 'other_1', u: 'charlie', n: '深海查理', s: 'sakura', st: 'raid' }) });
  assert.equal(lastSnap.onlineCount, 2);
  assert.equal(lastSnap.raidCount, 1);
  assert.equal(Presence.getUserPresence('charlie', 0).online, true);
  assert.equal(Presence.getUserPresence('charlie', 0).status, 'raid');

  // 远端玩家离线后人数回落为 1，且缓存了最后在线时间
  bcInstance.onmessage({ data: JSON.stringify({ t: 'bye', id: 'other_1' }) });
  assert.equal(lastSnap.onlineCount, 1);
  const charlieAfter = Presence.getUserPresence('charlie', 0);
  assert.equal(charlieAfter.online, false);
  assert(charlieAfter.lastSeenAt > 0);

  // 校验中文时间格式化
  const baseNow = new Date('2026-12-16T13:30:00+08:00').getTime();
  assert.equal(Presence.formatLastSeen(baseNow, true, 'raid', baseNow), '在线 · 战斗中');
  assert.equal(Presence.formatLastSeen(baseNow, true, 'lobby', baseNow), '在线 · 大厅中');
  assert.equal(Presence.formatLastSeen(baseNow - 20 * 1000, false, 'offline', baseNow), '刚刚离线');
  assert.equal(Presence.formatLastSeen(baseNow - 12 * 60 * 1000, false, 'offline', baseNow), '12 分钟前');
  assert.equal(Presence.formatLastSeen(baseNow - 5 * 3600 * 1000, false, 'offline', baseNow), '5 小时前');
  assert.equal(Presence.formatLastSeen(0, false, 'offline', baseNow), '暂无在线记录');
  Presence.stop();
}

(async () => {
  await testWorker();
  await testClientPresence();
  console.log('presence worker & client fallback tests passed');
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
