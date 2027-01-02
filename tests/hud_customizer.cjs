// node tests/hud_customizer.cjs — 验证自定义局内战斗按键的布局规范化、预设、横竖屏独立保存、拖拽边界与左右摇杆互换。
const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');

const tpl = fs.readFileSync(__dirname + '/../src/template.html', 'utf8');
const dataSrc = fs.readFileSync(__dirname + '/../src/data.js', 'utf8');
const engineSrc = fs.readFileSync(__dirname + '/../src/engine.js', 'utf8');
const uiSrc = fs.readFileSync(__dirname + '/../src/trial.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/../src/ui.js', 'utf8');

// 1) 模板完整性检查：所有 9 个自定义按键和编辑浮层控件都在 template.html 中存在
const expectedButtons = [
  ['fire', 'fireBtn'],
  ['skill', 'skillBtn'],
  ['dash', 'dashBtn'],
  ['reload', 'reloadBtn'],
  ['heal', 'healBtn'],
  ['interact', 'interactBtn'],
  ['dose', 'doseStrip'],
  ['bag', 'bagBtn'],
  ['armor', 'quickArmor'],
];
for (const [key, id] of expectedButtons) {
  assert(tpl.includes(`id="${id}"`), `template.html 缺少 id="${id}"`);
  assert(tpl.includes(`data-hud-btn="${key}"`), `template.html 缺少 data-hud-btn="${key}"`);
}
assert(tpl.includes('id="hudEditOverlay"'), '缺少自定义浮层');
assert(tpl.includes('id="hudEditRaidBtn"'), '缺少局内入口按钮');
assert(tpl.includes('id="hudBtnPicker"'), '缺少单键快速选择栏');
assert(!tpl.includes('id="hudGlobalScale"'), '不应保留统一大小滑块');

function makeEl(id, dataset = {}) {
  const classes = new Set();
  const props = {};
  const attrs = {};
  const listeners = {};
  const el = {
    id,
    dataset: { ...dataset },
    value: '',
    textContent: '',
    innerHTML: '',
    disabled: false,
    open: false,
    style: {
      setProperty(k, v) { props[k] = String(v); },
      removeProperty(k) { delete props[k]; },
      getPropertyValue(k) { return props[k] || ''; },
      _props: props,
    },
    classList: {
      add(...xs) { xs.forEach(x => classes.add(x)); },
      remove(...xs) { xs.forEach(x => classes.delete(x)); },
      toggle(x, f) {
        if (f === undefined) { if (classes.has(x)) classes.delete(x); else classes.add(x); }
        else if (f) classes.add(x); else classes.delete(x);
      },
      contains(x) { return classes.has(x); },
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    removeAttribute(k) { delete attrs[k]; },
    getAttribute(k) { return attrs[k]; },
    addEventListener(type, fn) { (listeners[type] ??= []).push(fn); },
    removeEventListener() {},
    prepend() {},
    append() {},
    after() {},
    before() {},
    setPointerCapture() {},
    releasePointerCapture() {},
    getBoundingClientRect() { return { left: 260, top: 640, right: 320, bottom: 700, width: 60, height: 60 }; },
    closest(sel) {
      if (sel === '[data-hud-btn]' && el.dataset.hudBtn) return el;
      return null;
    },
    _listeners: listeners,
    _attrs: attrs,
  };
  return el;
}

function createAppEnv(initialSave = { money: 20000, heroPicked: true }) {
  let stored = JSON.parse(JSON.stringify(initialSave));
  let swapStickState = false;
  let touchFireState = false;
  let runningRaid = false;
  const els = {};
  const bodyEl = makeEl('body');
  const docEl = makeEl('html');
  const winListeners = {};
  for (const [key, id] of expectedButtons) {
    els[id] = makeEl(id, { hudBtn: key });
  }
  const win = {
    innerWidth: 390,
    innerHeight: 844,
    addEventListener(t, fn) { (winListeners[t] ??= []).push(fn); },
    removeEventListener() {},
  };
  const doc = {
    body: bodyEl,
    documentElement: docEl,
    hidden: false,
    addEventListener() {},
    querySelectorAll: () => [],
    getElementById(id) {
      if (id === 'toastWrap') return null;
      return (els[id] ??= makeEl(id));
    },
  };
  const ctx = {
    window: win,
    document: doc,
    location: { hash: '', search: '' },
    URLSearchParams,
    localStorage: {
      getItem: () => JSON.stringify(stored),
      setItem: (k, v) => { stored = JSON.parse(v); },
    },
    screen: {},
    navigator: {},
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval() {},
    SFX: { uiClick() {}, isMuted: () => false, unlock() {}, toggleMute: () => false },
    Music: { init() {}, play() {}, sync() {} },
    WinterWardrobe: { enabled: false, init() {}, toggle() {}, setEnabled() {} },
    CourtAccount: { refresh: () => Promise.resolve(), retry: () => Promise.resolve(), ready: () => false },
    QueenEdition: { id: 'tide_queen_memento', is: () => false, picture: () => '', forDisplay: () => null, owned: () => null, numberName: x => x?.name || '', serialBadge: () => '', stopMotion() {}, replay() {}, limit: 99 },
    Diva: { portrait: () => '<svg></svg>', open() {} },
    PearlEcho: { menu() {} },
    CourtArt: { portraitInto() {} },
    Art: {
      getSkin: () => ({ id: 'azure', heroId: 'whale', name: '汐鲸', skillColor: '#38bdf8' }),
      renderWhalePortraitSVG: () => '<svg></svg>',
    },
    Cloud: { getSession: () => ({ loggedIn: false }), pushSave: () => Promise.resolve() },
    Net: {
      myName: '蓝鲸',
      setName() {},
      setProfileGetter() {},
      setListeners() {},
      getStatus: () => ({ inRoom: false, peers: [] }),
      sendHello() {},
    },
    DuoQueue: { busy: () => false, receive() {}, party() {} },
    Honors: { earned: () => [], record() {} },
    RaidEngine: {
      isRunning: () => runningRaid,
      isSettling: () => false,
      resize() {},
      setTouchFire(v) { touchFireState = !!v; },
      closeOpenContainer() {},
      setSwapStick(v) { swapStickState = !!v; },
      getSwapStick: () => swapStickState,
    },
  };
  const app = vm.runInNewContext(dataSrc + '\n' + uiSrc + '\nApp', ctx);
  return {
    app,
    els,
    win,
    bodyEl,
    winListeners,
    getSave: () => stored,
    getSwapStick: () => swapStickState,
    getTouchFire: () => touchFireState,
    setRunning: (v) => { runningRaid = v; },
  };
}

// 2) normalizeHudLayout 边界值、核心键保护与旧版全局 scale 自动迁移
const env = createAppEnv();
const norm = env.app.normalizeHudLayout({
  v: 2,
  mirror: 1,
  swapStick: true,
  opacity: 0.1,
  portrait: {
    fire: { dx: 5000, dy: -2000, s: 2.5, hidden: true },
    reload: { dx: -40, dy: -60, s: 0.85, hidden: true },
    dash: { dx: 0, dy: 0, s: 1, hidden: false },
    unknownBtn: { dx: 10, dy: 10, s: 1, hidden: true },
  },
});
assert.equal(norm.v, 2);
assert.equal(norm.mirror, true);
assert.equal(norm.swapStick, true);
assert.equal(norm.scale, undefined, '新版布局不再使用统一缩放字段');
assert.equal(norm.opacity, 0.35);
assert.equal(norm.portrait.fire.dx, 1200);
assert.equal(norm.portrait.fire.dy, -1200);
assert.equal(norm.portrait.fire.s, 1.6);
assert.equal(norm.portrait.fire.hidden, false, '核心开火键不可隐藏');
assert.equal(norm.portrait.reload.hidden, true, '非核心换弹键可隐藏');
assert.equal(norm.portrait.dash, undefined, '未改动默认值的按键不冗余存储');
assert.equal(norm.portrait.unknownBtn, undefined, '未知键名应被忽略');

// 旧版全局 scale 自动展开为各键独立大小
const migrated = env.app.normalizeHudLayout({
  scale: 1.2,
  portrait: { fire: { dx: 0, dy: 0, s: 1.1, hidden: false } },
});
assert.equal(migrated.v, 2);
assert.equal(migrated.portrait.fire.s, 1.3);
assert.equal(migrated.portrait.dash.s, 1.2);
assert.equal(migrated.landscape.fire.s, 1.2);

// 3) 交互编辑流程：预设、单键独立大小、隐藏/恢复、取消不落盘、保存落盘
env.app.init();
env.app.openHudCustomizer();
assert(env.els.raidView.classList.contains('hud-editing'));
assert(env.els.raidView.classList.contains('preview-bg'));
assert(!env.els.hudEditOverlay.classList.contains('hidden'));
assert(env.els.hudBtnPicker.innerHTML.includes('🔥开火'));

env.app.applyHudPreset('mirror');
assert(env.els.hudBottom.classList.contains('hud-mirror'));
assert.equal(env.getSwapStick(), true);

// 取消不应保存到存档
env.app.closeHudCustomizer(false);
assert.equal(env.getSave().hudLayout, undefined, '取消时不应写入 localStorage');
assert.equal(env.getSwapStick(), false);
assert(!env.els.raidView.classList.contains('hud-editing'));

// 再次打开，测试大号舒适预设（各键独立大小）、拖拽、步进缩放、独立保存
env.app.openHudCustomizer();
env.app.applyHudPreset('large');
assert.equal(env.els.fireBtn.style.getPropertyValue('--bs'), '1.25');
assert.equal(env.els.dashBtn.style.getPropertyValue('--bs'), '1.15');
assert.equal(env.els.reloadBtn.style.getPropertyValue('--bs'), '1.05');

env.app.setHudGlobal('opacity', 0.7);
const pd = env.els.hudBottom._listeners.pointerdown[0];
const pm = env.winListeners.pointermove[0];
const pu = env.winListeners.pointerup[0];

// 选中并拖动 reloadBtn（非核心键），单独缩小不影响 fireBtn
pd({ pointerId: 1, target: env.els.reloadBtn, clientX: 300, clientY: 660, preventDefault() {}, stopPropagation() {} });
pm({ pointerId: 1, clientX: 250, clientY: 610, preventDefault() {} });
pu({ pointerId: 1 });
assert.equal(env.els.reloadBtn.style.getPropertyValue('--bx'), '-50px');
assert.equal(env.els.reloadBtn.style.getPropertyValue('--by'), '-50px');

env.app.setSelectedHudScale(0.75);
env.app.stepSelectedHudScale(0.05);
assert.equal(env.els.reloadBtn.style.getPropertyValue('--bs'), '0.8');
assert.equal(env.els.fireBtn.style.getPropertyValue('--bs'), '1.25', '修改单键大小不得影响其他按键');
env.app.toggleSelectedHudHidden();
assert.equal(env.els.reloadBtn.getAttribute('data-hud-hidden'), '1');

// 切换到横屏用面板芯片选中 fireBtn 单独调大，验证横竖屏分开存储
env.win.innerWidth = 844;
env.win.innerHeight = 390;
env.bodyEl.classList.add('compact-landscape');
env.app.selectHudBtn('fire');
env.app.setSelectedHudScale(1.45);
env.app.toggleSelectedHudHidden(); // fire 为核心键，不可隐藏
assert.equal(env.els.fireBtn.getAttribute('data-hud-hidden'), undefined);

env.app.closeHudCustomizer(true);
const saved = env.getSave().hudLayout;
assert.equal(saved.opacity, 0.7);
assert.equal(saved.portrait.reload.dx, -50);
assert.equal(saved.portrait.reload.dy, -50);
assert.equal(saved.portrait.reload.s, 0.8);
assert.equal(saved.portrait.reload.hidden, true);
assert.equal(saved.portrait.fire.s, 1.25);
assert.equal(saved.landscape.fire.s, 1.45);
assert.equal(saved.landscape.fire.hidden, false);

// 4) 验证 RaidEngine 左右摇杆互换逻辑
const fakeCanvas = { width: 800, height: 400 };
const engineCtx = {
  window: { innerWidth: 800, innerHeight: 400 },
  document: { body: makeEl('body') },
  SFX: { unlock() {} },
  Net: { sendGame() {} },
  Music: { play() {} },
};
const eng = vm.runInNewContext(
  dataSrc + '\n' + engineSrc.replace(
    '    startRaid,',
    '    _bindState: (c, s) => { canvas = c; state = s; running = true; }, _getInput: () => input, startRaid,'
  ) + '\nRaidEngine',
  engineCtx
);
eng._bindState(fakeCanvas, { ended: false });

// 默认：左半屏移动，右半屏瞄准
eng.setSwapStick(false);
eng.onTouchStart({
  target: fakeCanvas,
  changedTouches: [
    { identifier: 10, clientX: 150, clientY: 200 },
    { identifier: 11, clientX: 650, clientY: 200 },
  ],
});
assert.equal(eng._getInput().joyMove.id, 10);
assert.equal(eng._getInput().joyAim.id, 11);

// 互换后：右半屏移动，左半屏瞄准
eng._getInput().joyMove.active = false;
eng._getInput().joyAim.active = false;
eng.setSwapStick(true);
eng.onTouchStart({
  target: fakeCanvas,
  changedTouches: [
    { identifier: 20, clientX: 150, clientY: 200 },
    { identifier: 21, clientX: 650, clientY: 200 },
  ],
});
assert.equal(eng._getInput().joyMove.id, 21);
assert.equal(eng._getInput().joyAim.id, 20);

console.log('HUD customizer layout, persistence, presets and stick-swap tests passed');
