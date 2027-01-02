// node tests/perf.cjs — 验证 Path2D 缓存、空降谷离屏底图缓存、按需 BFS、视口剔除与流畅度切换。
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const read = id => fs.readFileSync(__dirname + '/../src/' + id + '.js', 'utf8');
const css = fs.readFileSync(__dirname + '/../src/styles.css', 'utf8');
const tpl = fs.readFileSync(__dirname + '/../src/template.html', 'utf8');

// 1. 确认已移除移动端卡顿的弹窗大面积 backdrop-filter 模糊，且新增了性能选项和 FPS 胶囊
assert(!/\.modal-backdrop[\s\S]{0,220}backdrop-filter\s*:\s*blur/i.test(css), '.modal-backdrop 不应使用 backdrop-filter: blur');
assert(!/#diva::backdrop[^\n}]*backdrop-filter\s*:\s*blur/i.test(css), '#diva::backdrop 不应使用 backdrop-filter: blur');
assert(tpl.includes('id="fpsPill"'), 'template.html 应包含 fpsPill');
assert(tpl.includes('data-perf="low"'), 'template.html 应包含流畅模式开关');

// 2. 验证 CornArt 的 Path2D 缓存：绘制 20 帧只初始化一次静态路径，不再每帧重复 new Path2D
let pathCount = 0;
class FakePath2D { constructor() { pathCount++; } roundRect() {} }
const noopCtx = () => new Proxy({}, {
  get(t, p) {
    if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop() {} });
    if (p === 'measureText') return () => ({ width: 40 });
    return () => {};
  },
});
const cornCtx = { Path2D: FakePath2D };
const CornArt = vm.runInNewContext(read('corn') + '\nCornArt', cornCtx);
const g = noopCtx();
CornArt.draw(g, 0, 0, 'idle', 62, 1, 0.5, 0, 1);
CornArt.draw(g, 0, 0, 'fall', 62, 1, 0.6, 0.5, 1);
CornArt.draw(g, 0, 0, 'land', 62, 1, 0.6, 0.5, 1);
CornArt.charm(g, { x: 0, y: 0 }, 0.5);
const afterFirst = pathCount;
assert(afterFirst > 0, '首次绘制应缓存路径');
for (let i = 0; i < 20; i++) {
  CornArt.draw(g, 10, 10, 'idle', 62, 1, i * 0.1, 0, 1);
  CornArt.draw(g, 10, 10, 'fall', 62, 1, i * 0.1, 0.5, 1);
  CornArt.draw(g, 10, 10, 'land', 62, 1, i * 0.1, 0.5, 1);
  CornArt.charm(g, { x: 10, y: 10 }, i * 0.1);
}
assert.equal(pathCount, afterFirst, '重复绘制糯玉米不应再新建任何 Path2D 对象');

// 3. 验证 Art.drawCornValleyFloor 离屏底图缓存：画 10 帧只建 1 个离屏 canvas 并用 drawImage 复用
let offCreated = 0, drawImageCalls = 0;
const artCtx = {
  Path2D: FakePath2D,
  Image: class {},
  document: {
    createElement(tag) {
      assert.equal(tag, 'canvas');
      offCreated++;
      return { width: 0, height: 0, getContext: () => noopCtx() };
    },
  },
};
const Art = vm.runInNewContext(read('data') + '\n' + read('diva') + '\n' + read('corn') + '\n' + read('art') + '\nArt', artCtx);
const mainCtx = new Proxy({}, {
  get(t, p) {
    if (p === 'drawImage') return () => { drawImageCalls++; };
    if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop() {} });
    return () => {};
  },
});
for (let i = 0; i < 10; i++) Art.drawCornValleyFloor(mainCtx, 2000, 1500, i * 0.1, false);
assert.equal(offCreated, 1, '同状态应只生成 1 张空降谷离屏底图');
assert.equal(drawImageCalls, 10, '每帧应通过 drawImage 复用离屏底图');
Art.drawCornValleyFloor(mainCtx, 2000, 1500, 1.5, true);
assert.equal(offCreated, 2, '空降触发状态变化后应刷新一次离屏底图');

// 4. 验证 RaidEngine 流畅度档位切换、按需 BFS 跳过、以及视野外敌人视口剔除
let enemyDrawCalls = 0;
const els = {};
const makeEl = id => ({
  id, width: 132, height: 100, style: {},
  classList: { contains: () => true, add() {}, remove() {}, toggle() {} },
  getContext: () => noopCtx(),
  addEventListener() {}, removeEventListener() {}, setPointerCapture() {},
});
const engCtx = {
  window: { addEventListener() {}, removeEventListener() {}, innerWidth: 400, innerHeight: 700, devicePixelRatio: 3 },
  document: {
    body: { classList: { contains: () => false } },
    getElementById: id => (els[id] ??= makeEl(id)),
    createElement: () => ({ width: 0, height: 0, getContext: () => noopCtx() }),
    addEventListener() {},
  },
  performance: { now: () => 1000 },
  setTimeout, clearTimeout,
  requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  SFX: new Proxy({}, { get: () => () => {} }),
  Music: { play() {} },
  Net: { myId: 'wh_self', getStatus: () => ({ inRoom: false, peers: [] }), sendGame() {} },
  Art: {
    getSkin: () => ({ id: 'azure', heroId: 'whale', skillColor: '#38bdf8' }),
    drawExtractZone() {}, drawContainer() {}, drawBushBase() {}, drawBushCanopy() {},
    drawChibiWhalePlayer() {}, drawTrail() {}, drawMotif() {}, roundRect() {},
    drawEnemy() { enemyDrawCalls++; },
  },
  Diva: {}, CornArt: { charm() {} },
  WinterWardrobe: { enabled: false, winterMap() {} },
  WinterCombat: { enabled: () => false, draw() {}, canopy() {}, cornVest() {}, corn() {}, withActor(c, e, t, fn) { fn(c, e, t); } },
  PearlEcho: { floor() {} },
  CourtVisuals: { software: () => false, throttled: () => false, reset() {}, cadence() {} },
  TideCourt: { type: () => null },
};
const patched = read('engine').replace('    startRaid,', '    _get:()=>state, update, render, startRaid,');
const { RaidEngine, MAPS } = vm.runInNewContext(read('data') + '\n' + read('arena') + '\n' + patched + '\n;({RaidEngine, MAPS})', engCtx);

assert.equal(RaidEngine.setPerfMode('low'), 'low');
assert.equal(RaidEngine.getPerfMode(), 'low');
RaidEngine.startRaid({
  mapId: MAPS[0].id, difficultyId: 'normal', raidSeed: 'perf_check',
  weaponId: 'bubble_smg', armorId: 'cloth', backpackId: 'pouch', safeboxId: 'safe2', skinId: 'azure',
}, {});
// DPR 3 在流畅模式下应被限制为 1.15 -> width = Math.floor(400 * 1.15) = 460
assert.equal(els.gameCanvas.width, 460, '流畅模式应限制 DPR 为 1.15');
assert.equal(RaidEngine.setPerfMode('high'), 'high');
assert.equal(els.gameCanvas.width, 800, '高清模式 DPR 上限应为 2');

const st = RaidEngine._get();
// 所有怪都在巡逻（非 chase）时，updateNavFields 不应浪费 CPU 重算 BFS
const vBefore = st.navVersion;
st.enemies.forEach(e => { e.state = 'patrol'; e.x = 2000; e.y = 1500; });
st.player.x = 200; st.player.y = 200; st.camera.x = 200; st.camera.y = 200;
st.navTimer = 0;
RaidEngine.update(0.05);
assert.equal(st.navVersion, vBefore, '无追击怪物时不应触发全图 BFS 流场计算');

// 视口剔除验证：所有怪物都放在屏幕外 (2000,1500)，render() 不应绘制任何敌人
enemyDrawCalls = 0;
RaidEngine.render();
assert.equal(enemyDrawCalls, 0, '视野外怪物应被视口剔除，零绘制');
// 把 1 只怪放到玩家旁边视野内，只画这 1 只
st.enemies[0].x = 260; st.enemies[0].y = 240;
RaidEngine.render();
assert.equal(enemyDrawCalls, 1, '视野内仅 1 只怪时只绘制 1 次');

console.log('Performance optimizations (Path2D cache, corn floor cache, lazy BFS, frustum culling, perf modes) passed');
