// node tests/bushes.cjs — 验证战术草丛分布、玩家与怪物双向隐匿、怪物不索敌、开火破隐与脱离追击。
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const read = id => fs.readFileSync(__dirname + '/../src/' + id + '.js', 'utf8');

function createEngine() {
  const ctx = {
    window: { addEventListener() {}, innerWidth: 800, innerHeight: 600 },
    document: {
      body: { classList: { contains: () => false } },
      getElementById: () => ({ width: 132, height: 100, style: {}, getContext: () => new Proxy({}, { get: () => () => {} }), classList: { contains: () => true, add() {}, remove() {}, toggle() {} }, addEventListener() {}, removeEventListener() {} }),
      addEventListener() {},
    },
    performance: { now: () => 1000 },
    setTimeout, clearTimeout,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    SFX: {
      unlock() {}, shoot() {}, hit() {}, heal() {}, dash() {}, reload() {},
      heroSkill() {}, bushRustle() {}, doubaoPing() {}, victory() {}, defeat() {},
      openBox() {}, secretBossSpawn() {}, resonance() {}, playerHurt() {},
    },
    Music: { play() {} },
    Net: { myId: 'wh_self', getStatus: () => ({ inRoom: false, peers: [] }), sendGame() {} },
    Art: { getSkin: () => ({ id: 'azure', heroId: 'whale', skillColor: '#38bdf8' }) },
    Diva: {},
    CornArt: {},
  };
  const patchedEngine = read('engine').replace(
    '    startRaid,',
    '    _bind:(s,cb)=>{state=s;callbacks=cb||{};running=true;}, _get:()=>state, _damagePlayer:damagePlayer, buildMap, buildNavField, update, firePlayerWeapon, damageEnemy, startRaid,'
  );
  return vm.runInNewContext(
    read('data') + '\n' + read('arena') + '\n' + patchedEngine + '\n;({RaidEngine, MAPS, DIFFICULTIES, createArena})',
    ctx
  );
}

const { RaidEngine, MAPS, DIFFICULTIES, createArena } = createEngine();

// 1. 地图生成草丛：三张图（含联机扩展）均生成草丛，且同种子一致、不压墙/出生点/撤离点
for (const m of MAPS) {
  const mapA = RaidEngine.buildMap(m, DIFFICULTIES[1]);
  assert(Array.isArray(mapA.bushes) && mapA.bushes.length >= 12, `${m.id} 应生成足够草丛`);
  for (const b of mapA.bushes) {
    assert(Math.hypot(b.x - mapA.spawn.x, b.y - mapA.spawn.y) >= b.r + 90, '草丛不应压住出生点');
    assert(mapA.extractZones.every(z => Math.hypot(b.x - z.x, b.y - z.y) >= z.radius + b.r + 20), '草丛不应压住撤离点');
  }
  const onlineMap = RaidEngine.buildMap({ ...m, online: true, worldW: Math.round(m.worldW * 1.3), worldH: Math.round(m.worldH * 1.3) }, DIFFICULTIES[1]);
  assert(onlineMap.bushes.length >= 18, `${m.id} 联机地图应生成更多草丛`);
}

// 2. 构造最小可控战斗场景测试隐匿逻辑
const bush = { id: 'bush_0', x: 400, y: 400, r: 56, phase: 0, rustle: 0, clumps: [], blades: [] };
function makeEnemy(id, x, y, extra = {}) {
  return {
    id, typeId: 'diver', name: '发条泡泡兵', isBoss: false, isElite: false, isSecretBoss: false,
    x, y, vx: 0, vy: 0, radius: 20, hp: 120, maxHp: 120, speed: 145, damage: 12,
    fireRate: 0.9, burstCount: 1, burstLeft: 0, burstTick: 0, pellets: 1, spread: 0.05,
    bulletSpeed: 300, range: 400, sight: 540, armorReduce: 0, canLunge: false,
    lungeCd: 5, lungeTimer: 0, lungeDx: 0, lungeDy: 0, enraged: false, summoned: false,
    sayText: '', sayTimer: 0, sayCd: 5, angle: 0, fireCd: 0, bushRevealTimer: 0,
    state: 'patrol', patrolTarget: { x, y }, patrolWait: 3, alertBubble: 0, alertMem: 0,
    stuckTimer: 0, navLock: 0, flowTimer: 0, flowCell: -1, flowVer: -1, flowHas: false, flowDx: 0, flowDy: 0,
    seed: 1, cast: null, ...extra,
  };
}
function makeState(playerPos, enemies) {
  const walls = [];
  const nav = RaidEngine.buildNavField(1600, 1200, walls, 22);
  return {
    mapDef: MAPS[0], diffDef: DIFFICULTIES[1], raidSeed: 'bush_test',
    map: { W: 1600, H: 1200, walls, rooms: [], decors: [], containers: [], extractZones: [], spawn: { x: 200, y: 200 }, bushes: [bush] },
    navSmall: nav, navMid: nav, navBig: nav,
    enemies, bullets: [], particles: [], floatTexts: [], shockwaves: [], lightningArcs: [], impacts: [], cornRespawns: [],
    bag: [], safe: [], backpackSlots: 10, safeboxSlots: 2,
    time: 10, timeLeft: 200, kills: 0, killCombo: 0, killComboTimer: 0,
    camera: { x: 400, y: 400, shake: 0 },
    ended: false, remotePlayers: new Map(), pendingLoot: new Set(),
    netSyncAccum: 0, uiSyncAccum: 0, calloutText: '', calloutTimer: 0,
    navTimer: 1, navVersion: 0, musicTick: 1, threat: 0, musicUntil: 0,
    player: {
      x: playerPos.x, y: playerPos.y, vx: 0, vy: 0, radius: 19, angle: 0,
      hp: 100, maxHp: 100, shield: 35, maxShield: 35,
      armor: { id: 'cloth', tier: 1, maxShield: 35, dmgReduce: 0.05, speedMod: 1 },
      weapon: { id: 'bubble_smg', name: 'w', type: 'SMG', tier: 1, damage: 18, fireRate: 0.11, magSize: 28, reloadTime: 1.2, spread: 0.05, pellets: 1, bulletSpeed: 640, range: 460, color: '#38bdf8' },
      weaponDurability: 100, weaponMaxDurability: 100, armorDurability: 100, armorMaxDurability: 100,
      ammo: 28, fireCd: 0, reloadTimer: 0, dashTimer: 0, dashCd: 0, dashDx: 0, dashDy: 0,
      speedBoostTimer: 0, inBush: false, bushId: null, bushRevealTimer: 0,
      medkits: 2, medicines: {}, medicineCd: 0, skillCd: 0, skillMaxCd: 10,
      recoil: 0, muzzleFlash: 0, hurtFlash: 0, joyFlash: 0,
    },
  };
}

// 3. 玩家躲进草丛中，距怪物 95px（在 sight 540 与 nearSense 150 内）且无墙体，怪物仍看不到、不索敌、不开火
const outerMob = makeEnemy('m1', 495, 400, { patrolTarget: { x: 495, y: 480 }, patrolWait: 99 });
const st = makeState({ x: 400, y: 400 }, [outerMob]);
RaidEngine._bind(st, {});
for (let k = 0; k < 15; k++) RaidEngine.update(0.05);
assert.equal(st.player.inBush, true, '玩家在草丛中应标记 inBush=true');
assert.equal(RaidEngine.isConcealedFrom(outerMob, st.player, [bush]), true, '草外怪物看不到草内玩家');
assert.equal(outerMob.state, 'patrol', '草外怪物不应进入追击状态');
assert.equal(st.bullets.length, 0, '草外怪物不应朝隐匿玩家开火');
assert.equal(RaidEngine.getHUDState().concealed, true);

// 4. 玩家在草丛内开火后会短暂暴露，怪物立即察觉并追击；停火离开/重新隐匿后若不再被看见则脱战
RaidEngine.firePlayerWeapon();
assert(st.player.bushRevealTimer > 1.0, '开火后应触发短暂暴露');
assert.equal(RaidEngine.isConcealedFrom(outerMob, st.player, [bush]), false, '开火瞬间草外怪物可看见玩家');
assert.equal(RaidEngine.getHUDState().concealed, false);
RaidEngine.update(0.05);
assert.equal(outerMob.state, 'chase', '暴露开火后附近怪物应开始追击');

// 停火并等待暴露时间衰减完毕 -> 怪物不会盲目追进草内，待当前动作结束后很快丢失仇恨回巡逻
st.player.bushRevealTimer = 0;
outerMob.x = 520;
outerMob.y = 400;
for (let k = 0; k < 35; k++) RaidEngine.update(0.05);
assert.equal(outerMob.state, 'patrol', '玩家静默躲在草中后怪物应脱战回巡逻');

// 4b. 玩家在草丛内即便意外受到流弹伤害，也不会暴露位置引来全图索敌
st.player.bushRevealTimer = 0;
const farMob = makeEnemy('m_far', 640, 400, { patrolTarget: { x: 640, y: 460 }, patrolWait: 99 });
st.enemies.push(farMob);
RaidEngine.update(0.05);
st.player.hp = 100;
// 触发一次受击
const prevHp = st.player.hp;
RaidEngine._damagePlayer(10);
assert(st.player.hp < prevHp || st.player.shield < 35);
assert.equal(st.player.bushRevealTimer, 0, '草丛内受击不应触发暴露计时');
RaidEngine.update(0.05);
assert.equal(farMob.state, 'patrol', '草内受击不应让草外怪物看到并索敌');

// 5. 怪物进入同一片草丛（且近身 120px 内）会相互破隐可见
const bushMob = makeEnemy('m2', 410, 410);
assert.equal(RaidEngine.isConcealedFrom(null, bushMob, [bush]), true, '单独检查怪物自身处于草丛隐匿态');
assert.equal(RaidEngine.isConcealedFrom({ x: 600, y: 400, radius: 19 }, bushMob, [bush]), true, '草外玩家看不到草丛里的怪物');
assert.equal(RaidEngine.isConcealedFrom({ x: 400, y: 400, radius: 19 }, bushMob, [bush]), false, '同处一片草丛近距离可互相发现');

// 6. 击中草丛里隐藏的怪物会让其暴露出来
bushMob.bushRevealTimer = 0;
RaidEngine.damageEnemy(bushMob, 20, false, false);
assert(bushMob.bushRevealTimer > 1.0, '草中怪物受击后应短暂显形');
assert.equal(RaidEngine.isConcealedFrom({ x: 600, y: 400, radius: 19 }, bushMob, [bush]), false);

// 7. 八人双排人机 AI 也遵守草丛隐匿（草外人机看不到草内玩家）
const botState = makeState({ x: 400, y: 400 }, []);
botState.player.inBush = true;
const arena = createArena(botState, ['wh_self', 'bot_a0', 'bot_b2', 'bot_c2'], {
  damagePlayer() {}, damageEnemy() {}, moveWithSlide() {},
  getFlowStep: () => null, computeFlowField() {},
  hasLineOfSight: () => true,
  isConcealedFrom: RaidEngine.isConcealedFrom,
  spawnFloatText() {}, onToast() {},
});
const enemyBot = botState.remotePlayers.get('bot_b2');
enemyBot.x = 520; enemyBot.y = 400;
botState.arena = arena;
for (let k = 0; k < 10; k++) arena.step(0.05);
assert.notEqual(enemyBot.goal, botState.player, '草外敌方人机不应锁定草丛隐匿玩家');

// 8. 全真实地图 + 高难 startRaid 实测：玩家进草静默躲避，所有怪物（含 Boss/豆包/糯玉米）0 索敌、0 开火、0 受伤
for (const m of MAPS) {
  RaidEngine.startRaid({
    mapId: m.id, difficultyId: 'extreme', raidSeed: 'full_verify_' + m.id,
    weaponId: 'bubble_smg', armorId: 'cloth', backpackId: 'pouch', safeboxId: 'safe2', skinId: 'azure',
  }, {});
  const full = RaidEngine._get();
  const tb = full.map.bushes[0];
  full.player.x = tb.x; full.player.y = tb.y;
  const mobs = full.enemies.slice(0, 3);
  mobs[0].x = tb.x + tb.r + 45; mobs[0].y = tb.y;
  mobs[1].x = tb.x - tb.r - 55; mobs[1].y = tb.y;
  mobs[2].x = tb.x; mobs[2].y = tb.y + tb.r + 65;
  const hp0 = full.player.hp, sh0 = full.player.shield;
  for (let step = 0; step < 200; step++) {
    RaidEngine.update(0.05);
    assert.equal(full.bullets.length, 0, `${m.id} 草外怪物不应朝隐匿玩家开火`);
    assert(full.enemies.every(e => e.state !== 'chase'), `${m.id} 怪物不应追击草内静默玩家`);
  }
  assert.equal(full.player.hp, hp0);
  assert.equal(full.player.shield, sh0);
}

console.log('Bush stealth, aggro suppression, break-stealth & arena bot tests passed');
