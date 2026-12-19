const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');

const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

const sqlite = new DatabaseSync(':memory:');
for (const sql of ['schema.sql', 'guard.sql', 'discord-review.sql']) {
  sqlite.exec(read('cloudflare/' + sql));
}
const query = (sql, args = []) => ({
  sql, args,
  bind: (...x) => query(sql, x),
  first: async () => sqlite.prepare(sql).get(...args) || null,
  run: async () => ({ meta: { changes: sqlite.prepare(sql).run(...args).changes } }),
  all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
});
const db = {
  prepare: query,
  batch: async q => {
    sqlite.exec('BEGIN');
    try {
      const out = [];
      for (const s of q) out.push(await s.run());
      sqlite.exec('COMMIT');
      return out;
    } catch (e) {
      sqlite.exec('ROLLBACK');
      throw e;
    }
  },
};

const limiter = { limit: async () => ({ success: true }) };
const site = 'http://127.0.0.1:8788';
const env = {
  DB: db,
  GAME_GUARD: 'true',
  AUTH_LIMIT: limiter,
  READ_LIMIT: limiter,
  WRITE_LIMIT: limiter,
  DISCORD_OAUTH_ENABLED: 'true',
  DISCORD_CLIENT_ID: '1582594398300938362',
  DISCORD_CLIENT_SECRET: crypto.randomUUID(),
  DISCORD_REDIRECT_URI: site + '/hub/',
};

const pendingCodes = new Map();
const mockUsers = new Map();
const mockFetch = async (url, options) => {
  if (url === 'https://discord.com/api/oauth2/token') {
    const params = new URLSearchParams(options.body);
    const code = params.get('code');
    const expected = pendingCodes.get(code);
    pendingCodes.delete(code);
    const digest = crypto.createHash('sha256').update(params.get('code_verifier') || '').digest('base64url');
    if (!expected || params.get('client_id') !== env.DISCORD_CLIENT_ID ||
        params.get('client_secret') !== env.DISCORD_CLIENT_SECRET ||
        params.get('redirect_uri') !== env.DISCORD_REDIRECT_URI ||
        expected.challenge !== digest) {
      return Response.json({ error: 'rejected' }, { status: 401 });
    }
    return Response.json({ access_token: expected.dcId, scope: 'identify' });
  }
  if (url === 'https://discord.com/api/v10/users/@me') {
    const dcId = options.headers.Authorization?.split(' ')[1];
    const u = mockUsers.get(dcId);
    if (!u) return Response.json({ error: 'not found' }, { status: 401 });
    return Response.json(u);
  }
  throw new Error('Unexpected fetch: ' + url);
};

const worker = vm.runInNewContext(
  read('cloudflare/worker.js').replace('export default {', 'globalThis.worker={') + ';worker',
  { Request, Response, URL, URLSearchParams, AbortController, AbortSignal, setTimeout, clearTimeout, TextEncoder, TextDecoder, crypto, console, atob, btoa, fetch: mockFetch }
);

const api = 'https://whale-cloud.2441736283bb.workers.dev';
async function req(p, { method = 'POST', body = {}, token = '', origin = site } = {}) {
  const headers = { Origin: origin };
  if (method === 'POST') headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await worker.fetch(new Request(api + p, {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  }), env);
  return { status: r.status, body: await r.json() };
}

(async () => {
  // 1. Password auth must be blocked in Discord-only mode
  const pwReg = await req('/api/auth', { body: { mode: 'register', username: 'pwuser', password: 'password123' } });
  assert.equal(pwReg.status, 403);
  assert.match(pwReg.body.error, /Discord/);

  const pwLogin = await req('/api/auth', { body: { mode: 'login', username: 'pwuser', password: 'password123' } });
  assert.equal(pwLogin.status, 403);

  // 2. Discord status reports discordOnly & forcedDiscordAvatar
  const st = await req('/api/discord/status', { body: {} });
  assert.equal(st.status, 200);
  assert.equal(st.body.enabled, true);
  assert.equal(st.body.discordOnly, true);
  assert.equal(st.body.forcedDiscordAvatar, true);

  // 3. First-time Discord user auto-registers + saves Discord avatar & Discord display name
  const verifier1 = 'a'.repeat(43);
  const challenge1 = crypto.createHash('sha256').update(verifier1).digest('base64url');
  const start1 = await req('/api/discord/start', { body: { action: 'login', challenge: challenge1 } });
  assert.equal(start1.status, 200);
  const dcId1 = '100000000000000099';
  const hash1 = '0123456789abcdef0123456789abcdef';
  mockUsers.set(dcId1, { id: dcId1, username: 'xiaomo_dc', global_name: '深海小莫', avatar: hash1, discriminator: '0' });
  const code1 = crypto.randomUUID();
  pendingCodes.set(code1, { challenge: challenge1, dcId: dcId1 });

  // Wrong verifier rejected
  const badFin = await req('/api/discord/finish', { body: { state: start1.body.state, code: code1, verifier: 'z'.repeat(43) } });
  assert.equal(badFin.status, 409);

  // Valid finish creates account & records DC name + forced DC avatar
  const fin1 = await req('/api/discord/finish', { body: { state: start1.body.state, code: code1, verifier: verifier1 } });
  assert.equal(fin1.status, 200);
  assert.equal(fin1.body.created, true);
  assert.equal(fin1.body.username, '深海小莫');
  assert.equal(fin1.body.saveData.nickname, '深海小莫');
  assert.equal(fin1.body.discord.name, '深海小莫');
  assert.equal(fin1.body.discord.username, 'xiaomo_dc');
  assert.equal(fin1.body.discord.globalName, '深海小莫');
  assert.equal(fin1.body.discord.avatarUrl, `https://cdn.discordapp.com/avatars/${dcId1}/${hash1}.png?size=64`);

  // One-time state replay blocked
  const replay = await req('/api/discord/finish', { body: { state: start1.body.state, code: code1, verifier: verifier1 } });
  assert.equal(replay.status, 409);

  // 4. Profile endpoint forces Discord avatar and rejects preset switch
  const prof1 = await req('/api/discord/profile', { body: {}, token: fin1.body.token });
  assert.equal(prof1.status, 200);
  assert.equal(prof1.body.avatar, 'discord');
  assert.equal(prof1.body.forced, true);
  assert.equal(prof1.body.discordName, '深海小莫');
  assert.equal(prof1.body.discordUsername, 'xiaomo_dc');
  assert.equal(prof1.body.discordAvatarUrl, `https://cdn.discordapp.com/avatars/${dcId1}/${hash1}.png?size=64`);

  const switchPreset = await req('/api/discord/profile', { body: { avatar: 'whale' }, token: fin1.body.token });
  assert.equal(switchPreset.status, 400);

  // 5. Re-login updates Discord avatar & Discord name while preserving cloud save
  const customSave = { ...fin1.body.saveData, money: 987654, stats: { ...fin1.body.saveData.stats, extracts: 12 } };
  sqlite.prepare('UPDATE players SET save_json=?, money=987654, total_wealth=987654 WHERE username=?').run(JSON.stringify(customSave), fin1.body.username);
  const hash2 = 'a_fedcba9876543210fedcba9876543210';
  mockUsers.set(dcId1, { id: dcId1, username: 'xiaomo_new', global_name: '鲸渊船长', avatar: hash2, discriminator: '0' });
  const start2 = await req('/api/discord/start', { body: { action: 'login', challenge: challenge1 } });
  const code2 = crypto.randomUUID();
  pendingCodes.set(code2, { challenge: challenge1, dcId: dcId1 });
  const fin2 = await req('/api/discord/finish', { body: { state: start2.body.state, code: code2, verifier: verifier1 } });
  assert.equal(fin2.status, 200);
  assert.equal(fin2.body.created, false);
  assert.equal(fin2.body.saveData.money, 987654);
  assert.equal(fin2.body.discord.name, '鲸渊船长');
  assert.equal(fin2.body.discord.username, 'xiaomo_new');
  assert.equal(fin2.body.discord.avatarUrl, `https://cdn.discordapp.com/avatars/${dcId1}/${hash2}.png?size=64`);

  // 6. Discord user with NO custom avatar gets official Discord embed avatar URL
  const dcId2 = '200000000000000088';
  mockUsers.set(dcId2, { id: dcId2, username: 'noavatar_user', global_name: null, avatar: null, discriminator: '0' });
  const start3 = await req('/api/discord/start', { body: { action: 'login', challenge: challenge1 } });
  const code3 = crypto.randomUUID();
  pendingCodes.set(code3, { challenge: challenge1, dcId: dcId2 });
  const fin3 = await req('/api/discord/finish', { body: { state: start3.body.state, code: code3, verifier: verifier1 } });
  assert.equal(fin3.status, 200);
  assert.equal(fin3.body.created, true);
  assert.equal(fin3.body.discord.name, 'noavatar_user');
  assert.match(fin3.body.discord.avatarUrl, /^https:\/\/cdn\.discordapp\.com\/embed\/avatars\/[0-5]\.png$/);

  // 7. Leaderboard and Presence include discordAvatarUrl & discordName
  const lb = await req('/api/leaderboard?by=wealth', { method: 'GET', token: fin2.body.token });
  assert.equal(lb.status, 200);
  const top = lb.body.list.find(x => x.username === fin2.body.username);
  assert.ok(top);
  assert.equal(top.discordName, '鲸渊船长');
  assert.equal(top.discordAvatarUrl, `https://cdn.discordapp.com/avatars/${dcId1}/${hash2}.png?size=64`);

  const pres = await req('/api/presence', { body: { clientId: 'test_client_01', status: 'lobby', skinId: 'azure' }, token: fin2.body.token });
  assert.equal(pres.status, 200);
  const liveMe = pres.body.list.find(x => x.username === fin2.body.username);
  assert.ok(liveMe);
  assert.equal(liveMe.discordName, '鲸渊船长');
  assert.equal(liveMe.discordAvatarUrl, `https://cdn.discordapp.com/avatars/${dcId1}/${hash2}.png?size=64`);

  // 8. Verify all 4 frontend surfaces have Discord-only login + forced Discord avatar & CSP integrity
  const hubHtml = read('public/hub/index.html');
  assert.ok(!hubHtml.includes('id="auth-password"'), 'Hub must not contain password input');
  assert.ok(!hubHtml.includes('id="auth-name"'), 'Hub must not contain legacy username input');
  assert.ok(!hubHtml.includes('data-avatar="coral"'), 'Hub must not contain preset avatar buttons');
  assert.ok(hubHtml.includes('id="discord-login"'), 'Hub must have Discord login button');
  assert.ok(hubHtml.includes('/hub/dc-profile.js'), 'Hub must load dc-profile.js');

  const actionHtml = read('public/index.html');
  assert.ok(!actionHtml.includes('id="cloudPassInput"'), 'Whale Action must not render password input');
  assert.ok(actionHtml.includes('discordOnlyGoBtn'), 'Whale Action must render Discord-only login button');
  assert.ok(actionHtml.includes('dc-top-avatar'), 'Whale Action must render topbar Discord avatar');

  const fighterHtml = read('public/fighter/index.html');
  assert.ok(fighterHtml.includes('id="wfDcBadge"'), 'Whale Fighter must render Discord avatar badge');
  assert.ok(fighterHtml.includes('/hub/dc-profile.js'), 'Whale Fighter must load dc-profile.js');
  const cspMatch = fighterHtml.match(/Content-Security-Policy" content="([^"]+)"/);
  assert.ok(cspMatch, 'Whale Fighter CSP present');
  assert.ok(cspMatch[1].includes("script-src 'self'"), 'Whale Fighter CSP allows self scripts');
  assert.ok(cspMatch[1].includes('https://cdn.discordapp.com'), 'Whale Fighter CSP allows Discord CDN avatars');
  assert.ok(cspMatch[1].includes('https://whale-cloud.2441736283bb.workers.dev'), 'Whale Fighter CSP allows cloud profile fetch');
  // Verify all 3 inline script hashes in Fighter still match CSP!
  const inlineScripts = [...fighterHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.equal(inlineScripts.length, 3);
  for (const sc of inlineScripts) {
    const h = "'sha256-" + crypto.createHash('sha256').update(sc).digest('base64') + "'";
    assert.ok(cspMatch[1].includes(h), 'Fighter inline script hash mismatch: ' + h);
  }

  const chaotaHtml = read('public/chaota/index.html');
  assert.ok(chaotaHtml.includes('function dcPill()'), 'Chaota must render Discord avatar pill');
  assert.ok(chaotaHtml.includes('/hub/dc-profile.js'), 'Chaota must load dc-profile.js');

  // 9. Verify dc-profile.js URL validator rejects spoofing & accepts custom/embed Discord CDN avatars
  const sandbox = { window: {}, URL, localStorage: new Map(), CustomEvent: class {} };
  sandbox.window.dispatchEvent = () => {};
  sandbox.window.addEventListener = () => {};
  vm.runInNewContext(read('public/hub/dc-profile.js'), sandbox);
  const WhaleDC = sandbox.window.WhaleDC;
  assert.equal(WhaleDC.allowedAvatarUrl(`https://cdn.discordapp.com/avatars/${dcId1}/${hash1}.png?size=64`), `https://cdn.discordapp.com/avatars/${dcId1}/${hash1}.png?size=64`);
  assert.equal(WhaleDC.allowedAvatarUrl('https://cdn.discordapp.com/embed/avatars/3.png'), 'https://cdn.discordapp.com/embed/avatars/3.png');
  assert.equal(WhaleDC.allowedAvatarUrl('https://evil.example/avatar.png'), '');
  assert.equal(WhaleDC.allowedAvatarUrl('javascript:alert(1)'), '');

  console.log('PASS Discord-only auth, forced DC avatar, DC name recording, leaderboard/presence enrichment, and all 4 games verified!');
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
