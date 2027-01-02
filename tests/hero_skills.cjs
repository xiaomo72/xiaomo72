// node tests/hero_skills.cjs — 验证四位英雄差异化主动技能与专属被动机制（汐鲸/星龙/星猫/绯语）。
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const read = id => fs.readFileSync(__dirname + '/../src/' + id + '.js', 'utf8');

function createHarness() {
  const els = {};
  const makeEl = id => ({
    id, width: 132, height: 100, style: {},
    classList: { contains: () => true, add() {}, remove() {}, toggle() {} },
    getContext: () => new Proxy({}, { get: () => () => {} }),
    addEventListener() {}, removeEventListener() {}, setPointerCapture() {},
  });
  const ctx = {
    window: { addEventListener() {}, removeEventListener() {}, innerWidth: 800, innerHeight: 600 },
    document: {
      body: { classList: { contains: () => false } },
      getElementById: id => (els[id] ??= makeEl(id)),
      createElement: () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {} }) }),
      addEventListener() {},
    },
    performance: { now: () => 1000 },
    setTimeout, clearTimeout,
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    SFX: new Proxy({}, { get: () => () => {} }),
    Music: { play() {} },
    Net: { myId: 'wh_self', getStatus: () => ({ inRoom: false, peers: [] }), sendGame() {} },
    Art: {
      getSkin(id) {
        const list = {
          azure: { id: 'azure', heroId: 'whale', skillColor: '#38bdf8' },
          gpt_lotus: { id: 'gpt_lotus', heroId: 'gpt', skillColor: '#a5b4fc' },
          gem_star: { id: 'gem_star', heroId: 'gemini', skillColor: '#c084fc' },
          claude_amber: { id: 'claude_amber', heroId: 'claude', skillColor: '#f97316' },
        };
        return list[id] || list.azure;
      },
    },
    Diva: {}, CornArt: {},
  };
  const patched = read('engine').replace(
    '    startRaid,',
    '    _get:()=>state, update, openContainer, triggerDash, triggerReload, triggerWhaleSkill, firePlayerWeapon, damageEnemy, startRaid,'
  );
  return vm.runInNewContext(read('data') + '\n' + read('arena') + '\n' + patched + '\n;({RaidEngine, HEROES, MAPS})', ctx);
}

const { RaidEngine, HEROES, MAPS } = createHarness();
assert.equal(HEROES.length, 5);
assert(HEROES.every(h => h.passiveName && h.passiveDesc), '每位英雄均应拥有独立被动');
assert.equal(new Set(HEROES.map(h => h.skillName)).size, HEROES.length, '每位英雄主动技能名称应各不相同');

function startHero(skinId) {
  RaidEngine.startRaid({
    mapId: MAPS[0].id, difficultyId: 'normal', raidSeed: 'hero_' + skinId,
    weaponId: 'bubble_smg', armorId: 'cloth', backpackId: 'pouch', safeboxId: 'safe2', skinId,
  }, {});
  const st = RaidEngine._get();
  st.player.x = 600; st.player.y = 600; st.player.angle = 0;
  st.map.walls = [];
  st.map.bushes = [];
  return st;
}

// 1. 汐鲸：保持原版鲸歌冲击波（击退 + 长晕 + 回盾回血）+ 潮汐庇护
{
  const st = startHero('azure');
  st.player.hp = 80; st.player.shield = 5;
  const e = st.enemies[0];
  e.x = 700; e.y = 600; e.hp = 200; e.isBoss = false;
  RaidEngine.triggerWhaleSkill();
  assert(e.x > 740, '汐鲸应击退附近敌人');
  assert(e.stunTimer >= 2.5, '汐鲸应晕眩敌人 2.6 秒');
  assert.equal(st.player.hp, 90);
  assert.equal(st.player.shield, 40); // cloth maxShield=Math.round(35*1.15)=40
}

// 2. 星龙 (gpt)：召唤霜龙御境自律冰炮 + 领域内敌弹减速 45% + 被动普攻减速
{
  const st = startHero('gpt_lotus');
  st.player.shield = 10;
  const e = st.enemies[0];
  e.x = 750; e.y = 600; e.hp = 200; e.slowTimer = 0;
  RaidEngine.firePlayerWeapon();
  const pb = st.bullets.find(b => b.fromPlayer);
  assert(pb.slowDur >= 1.2, '星龙被动应使普通子弹自带冰霜减速');

  st.bullets.length = 0;
  RaidEngine.triggerWhaleSkill();
  const core = st.skillEntities.find(se => se.kind === 'dragon_core');
  assert(core, '星龙技能应召唤寒渊霜龙核');
  assert.equal(core.r, 190);

  // 注入一颗领域内的敌方子弹，验证其每帧仅移动 55% 距离
  st.bullets.push({ fromPlayer: false, x: 650, y: 600, vx: 200, vy: 0, damage: 10, radius: 5, distLeft: 300 });
  RaidEngine.update(0.1);
  const eb = st.bullets.find(b => !b.fromPlayer);
  assert(eb && Math.abs(eb.x - 661) < 1.5, `领域内敌弹应减速 45% (实测 x=${eb?.x})`);

  // 等待 0.25s 确认霜龙核自动发射冰弹追踪敌人
  const hpBeforeBolt = e.hp;
  for (let i = 0; i < 4; i++) RaidEngine.update(0.05);
  assert(st.bullets.some(b => b.fromPlayer && b.type === 'FROST'), '霜龙核应自动发射冰霜星弹');
  for (let i = 0; i < 6; i++) RaidEngine.update(0.05);
  assert(e.hp < hpBeforeBolt && e.slowTimer > 1.5, '霜龙核冰弹应命中并减速目标');
  assert(st.player.shield > 28, '站在霜龙领域内应持续回盾');
}

// 3. 星猫 (gemini)：星跃幻闪瞬移 + 0.4s无敌 + 幻影诱饵吸引怪物仇恨与吸收子弹 + 缩短闪避CD & 加快开箱
{
  const st = startHero('gem_star');
  RaidEngine.triggerDash();
  assert(st.player.dashCd < 1.8, `星猫被动应缩短闪避冷却 (实测 ${st.player.dashCd})`);
  st.player.dashTimer = 0; st.player.dashCd = 0;
  st.player.x = 600; st.player.y = 600; st.player.angle = 0;

  const e = st.enemies[0];
  e.x = 850; e.y = 600; e.state = 'patrol';
  RaidEngine.triggerWhaleSkill();
  assert(st.player.x > 750, `星猫主动应向前闪烁约 175px (实测 x=${st.player.x})`);
  assert(st.player.invulnTimer > 0.3, '星猫闪烁落地应获得无敌帧');
  const decoy = st.skillEntities.find(se => se.kind === 'cat_decoy');
  assert(decoy && Math.abs(decoy.x - 600) < 2, '应在原地留下星穹幻影诱饵分身');
  assert(st.bullets.filter(b => b.fromPlayer).length === 5, '星猫应散射 5 枚追踪星刃');

  // 注入子弹打向诱饵分身，分身应拦截吸收伤害
  st.bullets.push({ fromPlayer: false, x: decoy.x - 10, y: decoy.y, vx: 200, vy: 0, damage: 25, radius: 5, distLeft: 200 });
  RaidEngine.update(0.05);
  assert.equal(decoy.hp, 55, '幻影诱饵应拦截并承受敌方子弹伤害');

  // 验证被动加快开箱速度 25%
  const chest = { id: 'c_fast', type: 'crate', x: st.player.x, y: st.player.y, searched: false, items: [{ id: 'dried_fish', uid: 'u1', rarity: 'common', value: 1000, revealed: false, revealProgress: 0 }] };
  st.map.containers.push(chest);
  RaidEngine.openContainer(chest);
  RaidEngine.update(0.29); // common 0.35s / 1.25 = 0.28s 即可鉴定完成
  assert.equal(chest.items[0].revealed, true, '星猫被动应加快 25% 开箱鉴定速度');
}

// 4. 绯语 (claude)：真理星象穹顶拦截敌弹转护盾 + 阵内射速+22% + 破防+25% + 被动快换弹&开箱回血回盾
{
  const st = startHero('claude_amber');
  const expectedReload = +(st.player.weapon.reloadTime * 0.78).toFixed(2);
  st.player.ammo = 10;
  RaidEngine.triggerReload();
  assert.equal(st.player.reloadTimer, expectedReload, '绯语被动应缩短换弹时间 22%');
  st.player.reloadTimer = 0;

  // 被动：首次开箱自动回血回盾
  st.player.hp = 80; st.player.shield = 10;
  const chest = { id: 'c_heal', type: 'crate', x: 600, y: 600, searched: false, items: [{ id: 'dried_fish', uid: 'u2', rarity: 'common', value: 1000, revealed: true }] };
  RaidEngine.openContainer(chest);
  assert.equal(st.player.hp, 86);
  assert.equal(st.player.shield, 18);
  st.openContainerId = null;

  // 主动：真理穹顶拦截敌弹并挂破防印记
  const e = st.enemies[0];
  e.x = 740; e.y = 600; e.hp = 500; e.armorReduce = 0;
  RaidEngine.triggerWhaleSkill();
  const dome = st.skillEntities.find(se => se.kind === 'truth_dome');
  assert(dome, '绯语应展开真理星象穹顶');
  assert(e.vulnTimer > 4.0, '穹顶应为范围内敌人挂上破防印记');

  // 验证射速 +22%
  RaidEngine.firePlayerWeapon();
  const expectedFireCd = st.player.weapon.fireRate * 0.82;
  assert(Math.abs(st.player.fireCd - expectedFireCd) < 1e-4, '绯语站在真理穹顶内应提升射速');

  // 验证破防伤害 +25%
  const hpBefore = e.hp;
  RaidEngine.damageEnemy(e, 100, true, false);
  assert.equal(hpBefore - e.hp, 125, '破防印记期间受到技能伤害应精准提升 25%');

  // 验证穹顶实时拦截敌方子弹并转化为护盾
  st.player.shield = 10;
  st.bullets.push({ fromPlayer: false, x: 750, y: 600, vx: -200, vy: 0, damage: 20, radius: 5, distLeft: 400 });
  RaidEngine.update(0.05);
  assert.equal(st.bullets.filter(b => !b.fromPlayer).length, 0, '真理穹顶应拦截并消除进入结界的敌弹');
  assert(st.player.shield >= 12, '拦截敌弹后应转化为护盾回复');
}

console.log('Hero skills & passives (whale / gpt / gemini / claude) all verified!');
