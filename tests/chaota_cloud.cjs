const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');

const read = (f) => fs.readFileSync(__dirname + '/../' + f, 'utf8');

const mem = new DatabaseSync(':memory:');
mem.exec(read('cloudflare/schema.sql'));
mem.exec(read('cloudflare/guard.sql'));
mem.exec(read('cloudflare/chaota-save.sql'));
// Ensure migration is idempotent
mem.exec(read('cloudflare/chaota-save.sql'));

function wrapper(sql, args = []) {
  const stmt = () => mem.prepare(sql);
  return {
    bind: (...a) => wrapper(sql, a),
    all: async () => ({ results: stmt().all(...args) }),
    first: async () => stmt().get(...args) || null,
    run: async () => {
      const r = stmt().run(...args);
      return { meta: { changes: r.changes } };
    },
  };
}

const origin = 'https://chaota-cloud.invalid';
const allowed = { limit: async () => ({ success: true }) };
const env = {
  DB: { prepare: wrapper },
  GAME_GUARD: 'true',
  AUTH_LIMIT: allowed,
  WRITE_LIMIT: allowed,
  READ_LIMIT: allowed,
};

const cx = {
  URLSearchParams,
  AbortSignal,
  URL,
  Request,
  Response,
  TextEncoder,
  TextDecoder,
  crypto: globalThis.crypto,
  console,
  atob,
  btoa,
};
vm.runInNewContext(
  read('cloudflare/worker.js').replace('export default {', 'globalThis.worker={'),
  cx
);

const call = (path, body, token, customEnv = env) =>
  cx.worker.fetch(
    new Request(origin + path, {
      method: body !== null ? 'POST' : 'GET',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body !== null ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    }),
    customEnv
  );

(async () => {
  // 1. CORS OPTIONS preflight must return 204 under both GAME_GUARD=true and false
  for (const enabled of ['true', 'false']) {
    for (const [route, method] of [
      ['/api/chaota/load', 'GET'],
      ['/api/chaota/save', 'POST'],
    ]) {
      const res = await cx.worker.fetch(
        new Request(origin + route, {
          method: 'OPTIONS',
          headers: {
            Origin: 'https://xiaomo72.cc.cd',
            'Access-Control-Request-Method': method,
            'Access-Control-Request-Headers': 'authorization,content-type',
          },
        }),
        { GAME_GUARD: enabled }
      );
      assert.equal(res.status, 204, `OPTIONS ${route} guard=${enabled}`);
      assert.equal(res.headers.get('access-control-allow-origin'), '*');
      assert.ok(res.headers.get('access-control-allow-methods').includes(method));
    }
  }

  // 2. Health endpoint advertises chaotaCloud: true
  const healthRes = await call('/api/health', null);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.chaotaCloud, true);

  // Seed a regular player in players table (representing unified Discord-logged-in user)
  const mainSaveJson = JSON.stringify({ money: 123456, stash: [{ uid: 'u1', id: 'gold_whale', value: 185000 }], stats: { raids: 3, extracts: 2, kills: 12, bestRun: 185000 }, discovered: ['gold_whale'] });
  mem.prepare(
    `INSERT INTO players(username, pass_salt, pass_hash, token, save_json, updated_at)
     VALUES('dc_player_1', '', '', 'tok_valid_1', ?, 9999)`
  ).run(mainSaveJson);

  // 3. Unauthenticated & invalid token checks
  assert.equal((await call('/api/chaota/load', null)).status, 401);
  assert.equal((await call('/api/chaota/load', null, 'tok_bad')).status, 401);
  assert.equal((await call('/api/chaota/save', { saveData: { meta: { bank: 1 }, g: null }, expectedUpdatedAt: 0 })).status, 401);
  assert.equal((await call('/api/chaota/save', { saveData: { meta: { bank: 1 }, g: null }, expectedUpdatedAt: 0 }, 'tok_bad')).status, 401);

  // 4. Initial GET returns exists:false without error
  const emptyRes = await call('/api/chaota/load', null, 'tok_valid_1');
  assert.equal(emptyRes.status, 200);
  const emptyData = await emptyRes.json();
  assert.equal(emptyData.ok, true);
  assert.equal(emptyData.exists, false);
  assert.equal(emptyData.saveData, null);
  assert.equal(emptyData.updatedAt, 0);

  // 5. Validation checks: malformed payload -> 400; oversized payload -> 413
  assert.equal((await call('/api/chaota/save', { saveData: null, expectedUpdatedAt: 0 }, 'tok_valid_1')).status, 400);
  assert.equal((await call('/api/chaota/save', { saveData: { meta: { bank: -5 }, g: null }, expectedUpdatedAt: 0 }, 'tok_valid_1')).status, 400);
  assert.equal((await call('/api/chaota/save', { saveData: { meta: { bank: 10 }, g: 'not-object' }, expectedUpdatedAt: 0 }, 'tok_valid_1')).status, 400);
  const bigStr = 'x'.repeat(260000);
  assert.equal((await call('/api/chaota/save', { saveData: { meta: { bank: 1, pad: bigStr }, g: null }, expectedUpdatedAt: 0 }, 'tok_valid_1')).status, 413);

  // 6. First save succeeds and does NOT touch players.save_json / players.updated_at
  const saveV1 = {
    meta: { bank: 42, won: 1, best: 21, starter: 1, bestScore: 3420, heroWins: [1, 0, 0, 0], dailyBest: 0, seen: { c: [0, 1, 2], r: [0], f: [0, 6] }, ach: ['firstWin'], stats: { runs: 2, echoes: 18, duals: 1 }, abyssWins: [], winStreak: 1 },
    g: { hero: 2, hard: 1, hp: 64, max: 76, floor: 8, gold: 45, pearl: 7, mode: 'map', deck: [64, 65, 69] },
  };
  const firstSaveRes = await call('/api/chaota/save', { saveData: saveV1, expectedUpdatedAt: 0 }, 'tok_valid_1');
  assert.equal(firstSaveRes.status, 200);
  const firstSave = await firstSaveRes.json();
  assert.equal(firstSave.ok, true);
  assert.ok(firstSave.updatedAt > 0);
  assert.equal(firstSave.summary.bank, 42);
  assert.equal(firstSave.summary.inRun, true);
  assert.equal(firstSave.summary.runFloor, 8);

  // Verify main game players row is completely untouched
  const playerAfter = mem.prepare('SELECT save_json, updated_at FROM players WHERE username=?').get('dc_player_1');
  assert.equal(playerAfter.save_json, mainSaveJson);
  assert.equal(playerAfter.updated_at, 9999);

  // 7. Subsequent GET returns exact saved snapshot
  const loadedRes = await call('/api/chaota/load', null, 'tok_valid_1');
  assert.equal(loadedRes.status, 200);
  const loaded = await loadedRes.json();
  assert.equal(loaded.exists, true);
  assert.equal(loaded.updatedAt, firstSave.updatedAt);
  assert.deepEqual(loaded.saveData, saveV1);

  // 8. Normal update with matching expectedUpdatedAt advances revision
  const saveV2 = { ...saveV1, meta: { ...saveV1.meta, bank: 58, won: 2 }, g: { ...saveV1.g, floor: 14, pearl: 11 } };
  const secondSaveRes = await call('/api/chaota/save', { saveData: saveV2, expectedUpdatedAt: firstSave.updatedAt }, 'tok_valid_1');
  assert.equal(secondSaveRes.status, 200);
  const secondSave = await secondSaveRes.json();
  assert.ok(secondSave.updatedAt > firstSave.updatedAt);

  // 9. Stale expectedUpdatedAt (or missing) MUST return 409 with latest cloud snapshot and NEVER overwrite
  const staleSave = { ...saveV1, meta: { ...saveV1.meta, bank: 9 }, g: null };
  const conflictRes = await call('/api/chaota/save', { saveData: staleSave, expectedUpdatedAt: firstSave.updatedAt }, 'tok_valid_1');
  assert.equal(conflictRes.status, 409);
  const conflict = await conflictRes.json();
  assert.equal(conflict.ok, false);
  assert.equal(conflict.code, 'CONFLICT');
  assert.equal(conflict.cloudUpdatedAt, secondSave.updatedAt);
  assert.deepEqual(conflict.cloudSaveData, saveV2);

  // Missing expectedUpdatedAt also returns 409
  const missingRevRes = await call('/api/chaota/save', { saveData: staleSave }, 'tok_valid_1');
  assert.equal(missingRevRes.status, 409);

  // Confirm cloud data was NOT overwritten by stale write
  const verifyRes = await (await call('/api/chaota/load', null, 'tok_valid_1')).json();
  assert.equal(verifyRes.saveData.meta.bank, 58);

  // 10. Explicit conflict resolution passing latest cloudUpdatedAt succeeds
  const resolvedSave = { ...staleSave, meta: { ...staleSave.meta, bank: 77 } };
  const resolveRes = await call('/api/chaota/save', { saveData: resolvedSave, expectedUpdatedAt: conflict.cloudUpdatedAt }, 'tok_valid_1');
  assert.equal(resolveRes.status, 200);
  const resolved = await resolveRes.json();
  assert.ok(resolved.updatedAt > conflict.cloudUpdatedAt);

  // 11. Frozen account check (423) when guarded
  mem.prepare("INSERT INTO guard_state(username, frozen) VALUES('dc_player_1', 1)").run();
  const frozenRes = await call('/api/chaota/save', { saveData: resolvedSave, expectedUpdatedAt: resolved.updatedAt }, 'tok_valid_1');
  assert.equal(frozenRes.status, 423);
  mem.prepare("UPDATE guard_state SET frozen = 0 WHERE username = 'dc_player_1'").run();

  // 12. Rate-limit WRITE_LIMIT check (429)
  const limitedEnv = { ...env, WRITE_LIMIT: { limit: async () => ({ success: false }) } };
  const rateRes = await call('/api/chaota/save', { saveData: resolvedSave, expectedUpdatedAt: resolved.updatedAt }, 'tok_valid_1', limitedEnv);
  assert.equal(rateRes.status, 429);

  // 13. Frontend HTML static & JS syntax check
  const chaotaHtml = read('public/chaota/index.html');
  assert.ok(chaotaHtml.includes('content="tower-cloud-sync-r1"'), 'build tag updated');
  assert.ok(chaotaHtml.includes("key='whale.spire.story.02'"), 'local save key preserved');
  assert.ok(chaotaHtml.includes('function dcPill()'), 'Discord pill preserved');
  assert.ok(chaotaHtml.includes('/api/chaota/load') && chaotaHtml.includes('/api/chaota/save'), 'cloud endpoints wired');
  const scripts = [...chaotaHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length >= 2);
  for (const sc of scripts) {
    new vm.Script(sc);
  }

  console.log('Chaota cloud tests passed: OPTIONS 204, auth 401, validation/413, isolated D1 table, 409 conflict guard, frozen 423, rate-limit 429, and frontend JS syntax');
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
