/* ============================================================================
 * 血月轮回 · 紫苑（Ziyuan）AAA 级双形态无兵器龙躯淬炼渲染引擎 (2d-r57)
 * 对标绯月 feiyue-2d-rig.js 全套工业管线：
 * - 赛璐璐保边精修 4×3 双形态成年 6 头身母版（零白边/零白洞/零 JPG 颗粒）
 * - 修复 updatePhysics → curState 管线：landT/turnT/startT/stopT/slopeAng 全量生效
 * - 60FPS 世界空间 Verlet 物理双丝绸飘带 + 长马尾/龙发尾链（人态绯金丝带 / 真龙紫金薄纱）
 * - 三段式动作打击编排 + 紫金八瓣踏空龙莲 + 急坠风切 + 周期性二次元自然眨眼
 * - 四相无冷兵器常驻视觉显现（1 灵爪 / 2 尾焰 / 3 星羽 / 4 逆鳞 3D 前后环绕）
 * - 绯月同款红月暖灯夜景光影 + Dead Cells 像素量化描边模式（零 shadowBlur）
 * ========================================================================== */
(function (global) {
  'use strict';

  const HUMAN  = { cols: 4, cw: 420, ch: 380, footX: 210, footY: 358, scale: 0.50 };
  const DRAGON = { cols: 4, cw: 520, ch: 440, footX: 260, footY: 412, scale: 0.50 };

  const FH = {
    idle: 0, run0: 1, run1: 2, jump: 3,
    fall: 4, dash: 5, atk1: 6, atk2: 7,
    atk3: 8, airAtk: 9, ult: 8, parry: 10, hurt: 11,
  };
  const FD = {
    idle: 0, run0: 1, run1: 2, jump: 3, fall: 3,
    airAtk: 4, dash: 5, atk1: 6, atk2: 7,
    atk3: 8, ult: 9, parry: 10, hurt: 11,
  };

  // 像素实测双眼中心相对脚底坐标 (scale=0.50)
  const EYES = {
    human:  { x: 9.1, y: -126.8, skin: '#f7dad0', w: 12 },
    dragon: { x: 6.9, y: -124.3, skin: '#f3d4d8', w: 11 },
  };

  const ASPECT_PALETTES = {
    katana: {
      id: 'katana', ch: '爪', name: '龙爪·裂魂',
      core: '#a834ea', edge: '#f2bcff', glow: '#b44cff', accent: '#ffe078',
      ink1: 'rgba(28, 4, 48, 0.88)', afterimage: '#9c32e4', slashCol: '#c452ff', slashAccent: '#ffe078',
    },
    dual: {
      id: 'dual', ch: '尾', name: '龙尾·碎岳',
      core: '#e08218', edge: '#ffefa0', glow: '#ffaa38', accent: '#d878ff',
      ink1: 'rgba(46, 18, 4, 0.88)', afterimage: '#cc7a1c', slashCol: '#ffb444', slashAccent: '#e898ff',
    },
    scythe: {
      id: 'scythe', ch: '翼', name: '龙翼·御空',
      core: '#6448ee', edge: '#b8f0ff', glow: '#7c88ff', accent: '#ffe090',
      ink1: 'rgba(14, 10, 48, 0.88)', afterimage: '#5e4aee', slashCol: '#88a0ff', slashAccent: '#c4f4ff',
    },
    spear: {
      id: 'spear', ch: '鳞', name: '逆鳞·焚渊',
      core: '#cc2068', edge: '#ffacc8', glow: '#ff3c88', accent: '#ffe280',
      ink1: 'rgba(46, 4, 28, 0.88)', afterimage: '#cc2e70', slashCol: '#ff4e94', slashAccent: '#ffe688',
    },
  };

  const VFX_THEMES = {
    crimson: { id: 'crimson', afterimage: '#9c32e4', slashCol: '#c452ff', slashAccent: '#ffe078' },
    violet:  { id: 'violet',  afterimage: '#8f34e8', slashCol: '#a64dff', slashAccent: '#7cf5ff' },
    solar:   { id: 'solar',   afterimage: '#d98a1e', slashCol: '#ffb838', slashAccent: '#fff0a0' },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }

  class Ziyuan2DRig {
    constructor() {
      this.W = 292;
      this.H = 256;
      this.AX = 146;
      this.AY = 232;
      this.DPR = 2;

      this.buf = document.createElement('canvas');
      this.buf.width = this.W * this.DPR;
      this.buf.height = this.H * this.DPR;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = 'high';

      this.prevBuf = document.createElement('canvas');
      this.prevBuf.width = this.W * this.DPR;
      this.prevBuf.height = this.H * this.DPR;
      this.pBctx = this.prevBuf.getContext('2d');

      this.pixW = 124;
      this.pixH = 108;
      this.pixCanvas = document.createElement('canvas');
      this.pixCanvas.width = this.pixW;
      this.pixCanvas.height = this.pixH;
      this.pctx = this.pixCanvas.getContext('2d', { willReadFrequently: true });

      this.renderStyle = 'hd2d';
      this.vfxTheme = 'crimson';
      this.weaponStyle = 'katana';
      this.dragonForm = false;
      this.morphT = 0;
      this.transformBurstT = 0;
      this.sealFlash = { t: 0, ch: '爪', col: '#c452ff' };
      this.gliding = false;
      this.breathing = false;
      this.t = 0;
      this.lastWorld = { x: 0, y: 0, facing: 1 };

      // 60FPS 世界空间 Verlet 物理双飘带 + 长发飘梢
      this.ribbonMain = Array.from({ length: 7 }, () => ({ x: 0, y: 0, init: false }));
      this.ribbonSub  = Array.from({ length: 5 }, () => ({ x: 0, y: 0, init: false }));
      this.hairTail   = Array.from({ length: 6 }, () => ({ x: 0, y: 0, init: false }));

      this.embers = Array.from({ length: 7 }, (_, i) => ({
        phase: i * 0.94,
        rx: 22 + (i % 3) * 14,
        spd: 0.62 + (i % 3) * 0.14,
        sz: 1.7 + (i % 2) * 0.9,
      }));

      this.humanAtlas = new Image();
      this.humanAtlas.decoding = 'async';
      this.humanReady = false;
      this.humanAtlas.onload = () => { this.humanReady = true; };
      this.humanAtlas.src = './assets/ziyuan-human-atlas.png?v=2d57';

      this.dragonAtlas = new Image();
      this.dragonAtlas.decoding = 'async';
      this.dragonReady = false;
      this.dragonAtlas.onload = () => { this.dragonReady = true; };
      this.dragonAtlas.src = './assets/ziyuan-dragon-atlas.png?v=2d57';

      this.curState = this._emptyState(FH.idle);
    }

    _emptyState(frame) {
      return {
        frame, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        dragonStep: 0, dashLines: 0, fallWind: 0, flaskAura: 0,
        glint: 0, sheathGlint: 0, parryWard: 0, slamAura: 0,
        slashKind: null, slashP: 0, action: 'idle', u: 0,
      };
    }

    setRenderStyle(style) { this.renderStyle = style === 'deadcells' ? 'deadcells' : 'hd2d'; }
    setVfxTheme(id) { this.vfxTheme = VFX_THEMES[id] ? id : 'crimson'; }
    setWeaponStyle(id) {
      const next = ASPECT_PALETTES[id] ? id : 'katana';
      if (this.weaponStyle !== next) {
        const p = ASPECT_PALETTES[next];
        this.sealFlash = { t: 0.44, ch: p.ch, col: p.slashCol };
      }
      this.weaponStyle = next;
    }

    setDragonForm(on, withBurst = false) {
      const next = !!on;
      if (next !== this.dragonForm) {
        if (withBurst) {
          this.pBctx.clearRect(0, 0, this.prevBuf.width, this.prevBuf.height);
          this.pBctx.drawImage(this.buf, 0, 0);
          this.pBctx.globalCompositeOperation = 'source-atop';
          this.pBctx.fillStyle = next ? 'rgba(220, 128, 255, 0.85)' : 'rgba(255, 224, 148, 0.85)';
          this.pBctx.fillRect(0, 0, this.prevBuf.width, this.prevBuf.height);
          this.pBctx.globalCompositeOperation = 'source-over';
          this.morphT = 0.30;
          this.transformBurstT = 0.48;
        }
        // 切换形态时瞬时贴合飘带锚点，避免形态跳变拉丝
        this.resetPhysics(this.lastWorld.x, this.lastWorld.y, this.lastWorld.facing);
      }
      this.dragonForm = next;
    }

    getVfxPalette() {
      const asp = ASPECT_PALETTES[this.weaponStyle] || ASPECT_PALETTES.katana;
      if (this.dragonForm) return { ...asp, slashAccent: '#ffe278', afterimage: '#9632e8' };
      return asp;
    }
    _getWeaponPalette() { return this.getVfxPalette(); }

    resetPhysics(worldX, worldY, facing = 1) {
      const f = facing >= 0 ? 1 : -1;
      const wx = worldX || this.lastWorld.x || 0;
      const wy = worldY || this.lastWorld.y || 0;
      this.lastWorld = { x: wx, y: wy, facing: f };
      const snap = (nodes, sx, sy, segLen) => {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = sx - f * i * segLen * 0.82;
          nodes[i].y = sy + i * segLen * 0.44;
          nodes[i].init = true;
        }
      };
      snap(this.ribbonMain, wx - f * 12, wy - 76, 10.5);
      snap(this.ribbonSub,  wx - f * 9,  wy - 72, 9.0);
      snap(this.hairTail,   wx - f * 16, wy - 122, 8.8);
      this.transformBurstT = 0;
      this.morphT = 0;
    }

    _stepSilkChain(nodes, ax, ay, facing, vx, vy, dt, time, segLen, phaseOff) {
      if (!nodes[0].init || Math.hypot(nodes[0].x - ax, nodes[0].y - ay) > 135) {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = ax - facing * i * segLen * 0.82;
          nodes[i].y = ay + i * segLen * 0.44;
          nodes[i].init = true;
        }
        return;
      }
      nodes[0].x = ax;
      nodes[0].y = ay;
      const spd = Math.hypot(vx, vy);
      const windX = -facing * (58 + Math.min(270, Math.abs(vx) * 0.64));
      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i], prev = nodes[i - 1];
        const flutter = Math.sin(time * (5.8 + Math.min(7.5, spd * 0.015)) - i * 0.78 + phaseOff) * (30 + Math.min(82, spd * 0.16));
        n.x += windX * dt * 0.84;
        n.y += (80 + flutter - vy * 0.22) * dt;
        const dx = n.x - prev.x, dy = n.y - prev.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        n.x = prev.x + (dx / dist) * segLen;
        n.y = prev.y + (dy / dist) * segLen;
      }
    }

    // 对标绯月：在 updatePhysics 中统一驱动 _evalFrame(action, u, opts)，确保全部物理信号生效！
    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      const dtC = Math.min(0.035, Math.max(0.004, dt || 0.016));
      this.t = time || (this.t + dtC);
      this.lastWorld = { x: worldX, y: worldY, facing: facing >= 0 ? 1 : -1 };
      if (this.morphT > 0) this.morphT = Math.max(0, this.morphT - dtC);
      if (this.transformBurstT > 0) this.transformBurstT = Math.max(0, this.transformBurstT - dtC);
      if (this.sealFlash.t > 0) this.sealFlash.t = Math.max(0, this.sealFlash.t - dtC);
      this.gliding = !!(this.dragonForm && opts.gliding);
      this.breathing = !!(action === 'iai' && this.dragonForm);

      const st = this._evalFrame(action, u, Object.assign({ vx, vy }, opts));
      this.curState = st;

      // 60FPS Verlet 物理锚点深藏于腰后/发后，零漂浮断层
      const f = facing >= 0 ? 1 : -1;
      const offX = (st.ox || 0) * f;
      const offY = st.oy || 0;
      const ax = worldX - f * (this.dragonForm ? 11 : 12) + offX;
      const ay = worldY - (this.dragonForm ? 80 : 76) + offY;
      this._stepSilkChain(this.ribbonMain, ax, ay, f, vx, vy, dtC, this.t, 10.6, 0);
      this._stepSilkChain(this.ribbonSub,  ax + f * 3, ay + 4, f, vx, vy, dtC, this.t, 9.2, 1.8);
      const hx = worldX - f * (this.dragonForm ? 14 : 16) + offX;
      const hy = worldY - (this.dragonForm ? 124 : 122) + offY;
      this._stepSilkChain(this.hairTail,   hx, hy, f, vx, vy, dtC, this.t, 8.8, 3.0);
    }

    _evalFrame(action, u, opts = {}) {
      const dragon = this.dragonForm;
      const FM = dragon ? FD : FH;
      const t = clamp(u || 0, 0, 1);
      const vx = opts.vx || 0;
      const vy = opts.vy || 0;
      const landT = opts.landT || 0;
      const stopT = opts.stopT || 0;
      const turnT = opts.turnT || 0;
      const parryFlash = opts.parryFlash || 0;
      const st = this._emptyState(FM.idle);
      st.action = action; st.u = t;

      if (action === 'idle') {
        st.frame = FM.idle;
        const b = Math.sin(this.t * (dragon ? 2.1 : 2.3));
        // 沉稳细腻呼吸，彻底消除橡胶果冻感
        st.sy = 1 + b * 0.008;
        st.sx = 1 - b * 0.003;
        if (dragon) st.oy = -b * 1.1;
        if (stopT > 0.01) {
          const sk = clamp(stopT / 0.11, 0, 1);
          st.rot = -0.055 * sk;
          st.ox = 3.5 * sk;
          st.sx *= 1 + sk * 0.04;
          st.sy *= 1 - sk * 0.04;
        }
        if (landT > 0.01) {
          const lk = clamp(landT / 0.12, 0, 1);
          st.sx *= 1 + lk * 0.10;
          st.sy *= 1 - lk * 0.09;
          st.oy += lk * 4.5;
        }
      } else if (action === 'run') {
        // 速度驱动双步跨幅 + 4 相位弹性跃动 + 斜坡倾角 + 急转收身
        const ph = (t * 2) % 2;
        st.frame = ph < 1 ? FM.run0 : FM.run1;
        const spdFrac = opts.preview ? 1.0 : clamp(Math.abs(vx) / 340, 0.30, 1.0);
        const startRamp = opts.preview ? 1.0 : clamp(1 - (opts.startT || 0) / 0.11, 0.28, 1.0);
        const stride = Math.sin(ph * Math.PI);
        const bounce = Math.abs(stride);
        const slopeTilt = clamp((opts.slopeAng || 0) * 0.55, -0.18, 0.18);
        st.oy = -bounce * (dragon ? 5.6 : 4.4) * spdFrac + 0.8;
        st.rot = ((dragon ? 0.056 : 0.040) + Math.cos(ph * Math.PI * 2) * 0.018) * spdFrac * startRamp + slopeTilt;
        st.sx = 1 + bounce * 0.028 * spdFrac;
        st.sy = 1 - bounce * 0.022 * spdFrac;
        if (turnT > 0.01) {
          const tk = clamp(turnT / 0.11, 0, 1);
          st.rot = -0.08 * tk;
          st.sx = 1 - 0.06 * tk;
          st.sy = 1 + 0.05 * tk;
        }
        if (landT > 0.01) {
          const lk = clamp(landT / 0.11, 0, 1);
          st.sx *= 1 + lk * 0.08; st.sy *= 1 - lk * 0.07; st.oy += lk * 3.5;
        }
      } else if (action === 'jump') {
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.36 && t < 0.70);
        if (this.gliding) {
          st.frame = FM.fall;
          const hover = Math.sin(this.t * 5.8);
          st.oy = hover * 3.8;
          st.rot = 0.07;
          st.sx = 1.03 - hover * 0.015;
          st.sy = 1 + hover * 0.025;
          st.fallWind = 0.45;
        } else if (lotus) {
          const p = opts.preview ? clamp((t - 0.36) / 0.34, 0, 1) : clamp(1 - opts.doubleJumpSpin, 0, 1);
          const arc = Math.sin(p * Math.PI);
          st.frame = p < 0.5 ? FM.jump : FM.fall;
          st.oy = -7 - arc * 6;
          st.rot = lerp(-0.12, 0.04, easeOutCubic(p));
          st.sx = 1 - arc * 0.05;
          st.sy = 1 + arc * 0.07;
          st.dragonStep = 1 - p;
        } else {
          const effVy = opts.preview ? lerp(-560, 600, t) : vy;
          const rise = clamp(-effVy / 620, 0, 1);
          const drop = clamp(effVy / 680, 0, 1);
          st.frame = effVy > 70 ? FM.fall : FM.jump;
          st.sx = 1 - rise * 0.05 - drop * 0.035;
          st.sy = 1 + rise * 0.07 + drop * 0.05;
          st.rot = (-0.04 * rise + 0.065 * drop) + clamp(vx / 360, -1, 1) * 0.05;
          st.fallWind = drop > 0.48 ? (drop - 0.48) / 0.52 : 0;
        }
      } else if (action === 'wall') {
        st.frame = FM.fall; st.ox = 4; st.rot = -0.05; st.sx = 0.98; st.sy = 1.02;
      } else if (action === 'roll') {
        if (t < 0.78) {
          const k = Math.sin((t / 0.78) * Math.PI);
          st.frame = FM.dash;
          st.ox = k * 11; st.oy = k * 2.5; st.rot = 0.09 * k;
          st.sx = 1 + k * 0.08; st.sy = 1 - k * 0.06;
          st.dashLines = k;
        } else {
          const bk = (t - 0.78) / 0.22;
          st.frame = FM.idle;
          st.ox = lerp(8, 0, easeOut(bk));
          st.rot = lerp(-0.06, 0, easeOut(bk));
          st.sx = lerp(1.06, 1.0, easeOut(bk));
          st.sy = lerp(0.95, 1.0, easeOut(bk));
        }
      } else if (action === 'slash1') {
        // 三段式：蓄势 → 疾突裂爪/掌风 → 残心收势
        if (t < 0.14) {
          const k = easeOut(t / 0.14);
          st.frame = FM.idle; st.ox = -6 * k; st.oy = 2 * k; st.rot = -0.05 * k;
          st.sx = 1 + 0.04 * k; st.sy = 1 - 0.04 * k;
        } else {
          const p = (t - 0.14) / 0.86;
          const s = easeOutCubic(p);
          st.frame = FM.atk1;
          st.ox = lerp(dragon ? 17 : 14, 2, s);
          st.rot = lerp(0.06, 0, s);
          st.sx = p < 0.25 ? lerp(1.08, 1.0, p / 0.25) : 1.0;
          st.sy = p < 0.25 ? lerp(0.95, 1.0, p / 0.25) : 1.0;
          if (t < 0.74) { st.slashKind = 'slash1'; st.slashP = (t - 0.14) / 0.60; }
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'slash2') {
        if (t < 0.14) {
          const k = easeOut(t / 0.14);
          st.frame = FM.atk1; st.ox = -4 * k; st.oy = 3 * k; st.rot = 0.05 * k;
        } else {
          const p = (t - 0.14) / 0.86;
          const s = easeOutCubic(p);
          st.frame = FM.atk2;
          st.ox = lerp(dragon ? 16 : 12, 2, s);
          st.oy = -Math.sin(Math.pow(p, 0.72) * Math.PI) * (dragon ? 6 : 10);
          st.rot = lerp(-0.06, 0, s);
          st.sx = p < 0.26 ? lerp(0.96, 1.0, p / 0.26) : 1.0;
          st.sy = p < 0.26 ? lerp(1.06, 1.0, p / 0.26) : 1.0;
          if (t < 0.74) { st.slashKind = 'slash2'; st.slashP = (t - 0.14) / 0.60; }
        }
      } else if (action === 'slash3') {
        if (t < 0.24) {
          const k = easeOut(t / 0.24);
          st.frame = FM.atk2; st.ox = -7 * k; st.oy = -7 * k; st.rot = -0.08 * k;
          st.glint = Math.sin(k * Math.PI);
        } else {
          const p = (t - 0.24) / 0.76;
          const s = easeOutCubic(p);
          st.frame = FM.atk3;
          st.ox = lerp(dragon ? 22 : 17, 3, s);
          st.rot = lerp(0.08, 0, s);
          st.sx = p < 0.24 ? lerp(1.09, 1.0, p / 0.24) : 1.0;
          st.sy = p < 0.24 ? lerp(0.93, 1.0, p / 0.24) : 1.0;
          if (t < 0.82) { st.slashKind = 'slash3'; st.slashP = (t - 0.24) / 0.58; }
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'airSlash') {
        if (t < 0.12) { st.frame = FM.jump; st.oy = -6; st.rot = -0.08; }
        else if (t < 0.82) {
          const p = (t - 0.12) / 0.70;
          st.frame = FM.airAtk; st.oy = -5;
          st.rot = lerp(dragon ? 0.14 : 0.08, 0, easeOutCubic(p));
          if (t < 0.78) { st.slashKind = 'airSlash'; st.slashP = p; }
        } else { st.frame = FM.fall; st.oy = -4; }
      } else if (action === 'slam') {
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          st.frame = FM.airAtk; st.oy = -6; st.rot = dragon ? 0.24 : 0.16;
          st.sx = 0.94; st.sy = 1.08; st.slamAura = 1;
          st.slashKind = 'slam'; st.slashP = t;
        } else {
          const k = clamp((t - 0.42) / 0.58, 0, 1);
          st.frame = k < 0.72 ? FM.atk3 : FM.idle;
          st.sy = lerp(0.88, 1.0, easeOutCubic(k));
          st.sx = lerp(1.10, 1.0, easeOutCubic(k));
          st.oy = lerp(5, 0, easeOut(k));
          st.slamAura = Math.max(0, 1 - k * 2.4);
        }
      } else if (action === 'parry') {
        st.frame = FM.parry;
        const k = t < 0.14 ? easeOut(t / 0.14) : 1 - clamp((t - 0.64) / 0.36, 0, 1);
        const rec = parryFlash > 0.05 ? parryFlash : 0;
        st.ox = 2 - rec * 8;
        st.rot = -rec * 0.06;
        st.sx = 0.98 + rec * 0.05; st.sy = 1.02 - rec * 0.04;
        st.parryWard = clamp(k + rec * 0.95, 0, 1.5);
      } else if (action === 'iai') {
        if (t < 0.16) {
          const k = easeOut(t / 0.16);
          st.frame = dragon ? FM.ult : FM.idle;
          st.ox = -7 * k; st.oy = 3 * k; st.sx = 1 + 0.05 * k; st.sy = 1 - 0.05 * k;
          st.glint = k;
        } else if (t < 0.88) {
          st.frame = FM.ult;
          st.ox = dragon ? 5 : 6; st.sx = 1.04; st.sy = 0.99;
          st.slashKind = 'iai'; st.slashP = (t - 0.16) / 0.72;
          if (dragon) st.dashLines = 0.55;
        } else {
          const k = (t - 0.88) / 0.12;
          st.frame = FM.idle; st.ox = lerp(5, 0, easeOut(k));
          st.sheathGlint = Math.sin(k * Math.PI);
        }
      } else if (action === 'flask') {
        const sip = Math.sin(clamp((t - 0.12) / 0.70, 0, 1) * Math.PI);
        st.frame = FM.idle; st.rot = -0.04 * sip; st.sy = 1 + 0.015 * sip;
        st.flaskAura = sip;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        st.frame = FM.hurt; st.ox = -10 * k; st.rot = -0.10 * k;
        st.sx = 1 + 0.05 * k; st.sy = 1 - 0.05 * k;
      }
      return st;
    }

    // ==================== 60FPS 世界空间 Verlet 丝绸腰带与飘发 ====================
    _drawWorldSilkRibbons(ctx) {
      const dragon = this.dragonForm;
      const asp = this.weaponStyle || 'katana';
      const trimCol = asp === 'dual' ? '#ffe078' : (asp === 'scythe' ? '#a8e4ff' : (asp === 'spear' ? '#ff96c0' : '#f2c870'));

      const drawRibbon = (nodes, wBase, c0, c1, c2, strokeCol, alpha = 1) => {
        if (!nodes[0].init) return;
        const left = [], right = [];
        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i];
          const nxt = nodes[Math.min(nodes.length - 1, i + 1)];
          const prv = nodes[Math.max(0, i - 1)];
          const tx = nxt.x - prv.x, ty = nxt.y - prv.y;
          const l = Math.hypot(tx, ty) || 1;
          const nx = -ty / l, ny = tx / l;
          const f = i / (nodes.length - 1);
          const halfW = wBase * (1 - f * 0.72) * (i === nodes.length - 1 ? 0.35 : 1);
          left.push([p.x + nx * halfW, p.y + ny * halfW]);
          right.push([p.x - nx * halfW, p.y - ny * halfW]);
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        const g = ctx.createLinearGradient(nodes[0].x, nodes[0].y, nodes[nodes.length - 1].x, nodes[nodes.length - 1].y);
        g.addColorStop(0, c0); g.addColorStop(0.6, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.25;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(left[0][0], left[0][1]);
        for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
        for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = trimCol; ctx.globalAlpha = alpha * 0.68; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
        ctx.stroke();
        ctx.restore();
      };

      if (dragon) {
        drawRibbon(this.ribbonSub,  4.4, 'rgba(130, 62, 212, 0.78)', 'rgba(176, 108, 248, 0.65)', 'rgba(102, 34, 168, 0.42)', '#240b38', 0.88);
        drawRibbon(this.ribbonMain, 5.8, 'rgba(156, 76, 232, 0.82)', 'rgba(210, 140, 255, 0.68)', 'rgba(116, 38, 182, 0.45)', '#1e0830', 0.92);
      } else {
        drawRibbon(this.ribbonSub,  4.2, '#7d102c', '#b61c40', '#580a22', '#1b0b24', 0.94);
        drawRibbon(this.ribbonMain, 5.5, '#a8183c', '#e2325c', '#6a0e2c', '#1b0b24', 0.96);
      }

      // 飘动皇紫长发尾梢
      const hn = this.hairTail;
      if (hn[0].init) {
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const layers = dragon
          ? [[0, 6.2, '#1d0930'], [3, 3.6, '#7a2ec8'], [-2, 2.2, '#c068ff']]
          : [[0, 6.0, '#190a2b'], [3, 3.4, '#5a2ca4'], [-2, 2.0, '#9a62ec']];
        for (const [offY, w0, col] of layers) {
          const g = ctx.createLinearGradient(hn[0].x, hn[0].y, hn[hn.length - 1].x, hn[hn.length - 1].y);
          g.addColorStop(0, '#1e0c34'); g.addColorStop(0.55, col); g.addColorStop(1, dragon ? '#d682ff' : '#a868f2');
          ctx.strokeStyle = g; ctx.lineWidth = w0;
          ctx.beginPath(); ctx.moveTo(hn[0].x, hn[0].y + offY);
          for (let i = 1; i < hn.length; i++) {
            const p = hn[i - 1], c = hn[i];
            ctx.quadraticCurveTo(p.x, p.y + offY, (p.x + c.x) * 0.5, (p.y + c.y) * 0.5 + offY);
          }
          ctx.lineTo(hn[hn.length - 1].x, hn[hn.length - 1].y + offY);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // ==================== 四相无兵器常驻躯体视觉显现（对标绯月背负武器） ====================
    _drawBodyAspectBack(ctx, st, time) {
      const asp = this.weaponStyle || 'katana';
      if (asp === 'scythe') {
        // 3 龙翼：人态肩后半透星靛金纹虚影龙羽 / 真龙翼尖星芒光羽
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const flap = Math.sin(time * 4.2) * 0.08;
        if (!this.dragonForm) {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(-4 + side * 6, -94);
            ctx.scale(side, 1);
            ctx.rotate(-0.34 + flap);
            const wg = ctx.createLinearGradient(0, 0, -48, -28);
            wg.addColorStop(0, 'rgba(130, 148, 255, 0.58)');
            wg.addColorStop(0.6, 'rgba(100, 72, 238, 0.34)');
            wg.addColorStop(1, 'rgba(100, 72, 238, 0)');
            ctx.fillStyle = wg;
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, -34, -56, -24);
            ctx.quadraticCurveTo(-36, -6, -42, 8); ctx.quadraticCurveTo(-18, 2, 0, 14);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(200, 240, 255, 0.62)'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, -34, -56, -24); ctx.stroke();
            ctx.restore();
          }
        } else {
          // 真龙翼尖柔和星芒
          for (const [wx, wy] of [[-58, -148], [38, -150]]) {
            const pulse = 0.55 + Math.sin(time * 5 + wx) * 0.25;
            this._drawGlintStar(ctx, wx, wy, 10 * pulse + 4, '#fffef0', '#88b4ff', pulse);
          }
        }
        ctx.restore();
      } else if (asp === 'dual') {
        // 2 龙尾：脚踝与尾后低空盘旋鎏金紫焰龙尾流光带
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(255, 186, 68, 0.62)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath();
        const sway = Math.sin(time * 4.5) * 9;
        ctx.moveTo(-10, -48);
        ctx.bezierCurveTo(-48, -42 + sway, -68, -22 - sway, -44, -8 + sway * 0.4);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(220, 128, 255, 0.55)'; ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      } else if (asp === 'spear') {
        // 4 逆鳞：背面 3D 轨道半层（Z < 0 经过紫苑身后）
        this._drawOrbitingScales(ctx, time, true);
      }
    }

    _drawBodyAspectFront(ctx, st, time) {
      const asp = this.weaponStyle || 'katana';
      if (asp === 'katana') {
        // 1 龙爪：掌腕微盈紫金灵爪光环
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const px = this.dragonForm ? 26 : 22, py = this.dragonForm ? -74 : -70;
        const p = 0.45 + Math.sin(time * 5.2) * 0.20;
        const g = ctx.createRadialGradient(px, py, 1, px, py, 13);
        g.addColorStop(0, 'rgba(255, 240, 180, ' + (p * 0.72) + ')');
        g.addColorStop(0.5, 'rgba(196, 82, 255, ' + (p * 0.42) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (asp === 'spear') {
        // 4 逆鳞：正面 3D 轨道半层（Z >= 0 掠过紫苑身前）
        this._drawOrbitingScales(ctx, time, false);
      }
    }

    _drawOrbitingScales(ctx, time, backPass) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const ang = time * 2.2 + (i * Math.PI * 2) / 3;
        const z = Math.sin(ang);
        if (backPass ? z >= 0 : z < 0) continue;
        const ox = Math.cos(ang) * (this.dragonForm ? 44 : 38);
        const oy = -76 + z * 11 + Math.sin(time * 3.8 + i) * 4;
        const sc = 0.78 + (z + 1) * 0.16;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(sc, sc);
        ctx.rotate(Math.sin(time * 3 + i) * 0.14);
        // 暗金轮廓菱形逆鳞
        ctx.fillStyle = '#d9286e';
        ctx.strokeStyle = '#ffe288';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -8.5); ctx.lineTo(5.2, 0); ctx.lineTo(0, 8.5); ctx.lineTo(-5.2, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff5cc';
        ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.lineTo(2.2, 0); ctx.lineTo(0, 4.5); ctx.lineTo(-2.2, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // ==================== Dead Cells 像素量化描边模式 ====================
    _renderDeadCellsPixelPass() {
      const pw = this.pixW, ph = this.pixH;
      const pc = this.pctx;
      pc.clearRect(0, 0, pw, ph);
      pc.imageSmoothingEnabled = true;
      pc.drawImage(this.buf, 0, 0, pw, ph);
      const img = pc.getImageData(0, 0, pw, ph);
      const d = img.data;
      const alphaSnap = new Uint8Array(pw * ph);
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        if (d[i + 3] < 95) { d[i + 3] = 0; alphaSnap[p] = 0; }
        else {
          d[i]     = Math.min(255, Math.round(d[i] / 26) * 26);
          d[i + 1] = Math.min(255, Math.round(d[i + 1] / 26) * 26);
          d[i + 2] = Math.min(255, Math.round(d[i + 2] / 26) * 26);
          d[i + 3] = 255; alphaSnap[p] = 1;
        }
      }
      for (let y = 1; y < ph - 1; y++) {
        for (let x = 1; x < pw - 1; x++) {
          const p = y * pw + x;
          if (alphaSnap[p] === 0 && (alphaSnap[p - 1] || alphaSnap[p + 1] || alphaSnap[p - pw] || alphaSnap[p + pw])) {
            const i = p * 4; d[i] = 27; d[i + 1] = 11; d[i + 2] = 36; d[i + 3] = 255;
          }
        }
      }
      pc.putImageData(img, 0, 0);
      const bc = this.bctx;
      bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
      bc.clearRect(0, 0, this.W, this.H);
      bc.imageSmoothingEnabled = false;
      bc.drawImage(this.pixCanvas, 0, 0, this.W, this.H);
      bc.imageSmoothingEnabled = true;
    }

    // ==================== 变宽弧刃 / 有机爪裂 / 星芒 / 雷弧 / 地阵 / 曲面护盾 ====================
    _drawTaperedRibbonArc(ctx, cx, cy, r, a0, a1, maxW, pal, alpha, flipBulge = 1) {
      const segs = 18;
      const outer = [], inner = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, a = a0 + (a1 - a0) * f;
        const env = Math.pow(Math.sin(f * Math.PI), 0.78) * (0.72 + 0.28 * Math.sin(f * Math.PI * 0.7));
        const w = maxW * env;
        outer.push([cx + Math.cos(a) * (r + w * (flipBulge > 0 ? 0.72 : 0.28)), cy + Math.sin(a) * (r + w * (flipBulge > 0 ? 0.72 : 0.28))]);
        inner.push([cx + Math.cos(a) * (r - w * (flipBulge > 0 ? 0.28 : 0.72)), cy + Math.sin(a) * (r - w * (flipBulge > 0 ? 0.28 : 0.72))]);
      }
      const trace = (po, pi) => {
        ctx.beginPath(); ctx.moveTo(po[0][0], po[0][1]);
        for (let i = 1; i < po.length; i++) ctx.lineTo(po[i][0], po[i][1]);
        for (let i = pi.length - 1; i >= 0; i--) ctx.lineTo(pi[i][0], pi[i][1]);
        ctx.closePath();
      };
      ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = pal.ink1; trace(outer, inner); ctx.fill();
      ctx.globalCompositeOperation = 'screen';
      const inner2 = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, a = a0 + (a1 - a0) * f;
        inner2.push([cx + Math.cos(a) * (r - maxW * 0.42 * Math.pow(Math.sin(f * Math.PI), 0.85)), cy + Math.sin(a) * (r - maxW * 0.42 * Math.pow(Math.sin(f * Math.PI), 0.85))]);
      }
      ctx.fillStyle = pal.slashCol; trace(outer, inner2); ctx.fill();
      const eo = [], ei = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, a = a0 + (a1 - a0) * f;
        const env = Math.pow(Math.sin(f * Math.PI), 0.95), w = maxW * 0.24 * env;
        const ro = r + maxW * (flipBulge > 0 ? 0.62 : 0.18) * env;
        eo.push([cx + Math.cos(a) * (ro + w * 0.4), cy + Math.sin(a) * (ro + w * 0.4)]);
        ei.push([cx + Math.cos(a) * (ro - w * 0.8), cy + Math.sin(a) * (ro - w * 0.8)]);
      }
      ctx.fillStyle = pal.slashAccent; trace(eo, ei); ctx.fill();
      const midA = a0 + (a1 - a0) * 0.62;
      ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, r + maxW * 0.85, midA - 0.22, midA + 0.16); ctx.stroke();
      ctx.restore();
    }

    _drawOrganicClawSlash(ctx, x1, y1, x2, y2, curveOff, maxW, col, accent, ink, alpha) {
      const segs = 14, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const pO = [], pI = [], cO = [], cI = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const arch = Math.sin(f * Math.PI) * curveOff + Math.sin(f * Math.PI * 2) * (curveOff * 0.18);
        const bx = x1 + dx * f + nx * arch, by = y1 + dy * f + ny * arch;
        const w = maxW * Math.pow(Math.sin(f * Math.PI), 0.72), cw = w * 0.40;
        pO.push([bx + nx * w, by + ny * w]); pI.push([bx - nx * w, by - ny * w]);
        cO.push([bx + nx * cw, by + ny * cw]); cI.push([bx - nx * cw, by - ny * cw]);
      }
      const fill = (a, b) => {
        ctx.beginPath(); ctx.moveTo(a[0][0], a[0][1]);
        for (let i = 1; i < a.length; i++) ctx.lineTo(a[i][0], a[i][1]);
        for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]);
        ctx.closePath(); ctx.fill();
      };
      ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = ink; fill(pO, pI);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = col; fill(pO.map((p, i) => [(p[0] + cO[i][0]) * 0.5, (p[1] + cO[i][1]) * 0.5]), pI.map((p, i) => [(p[0] + cI[i][0]) * 0.5, (p[1] + cI[i][1]) * 0.5]));
      ctx.fillStyle = accent; fill(cO, cI);
      ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol, alpha = 1) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha * 0.42, 0, 1);
      ctx.fillStyle = haloCol; ctx.beginPath(); ctx.arc(x, y, size * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = coreCol;
      ctx.beginPath();
      ctx.moveTo(x - size, y); ctx.lineTo(x - 1.6, y - 1.6); ctx.lineTo(x, y - size * 0.72);
      ctx.lineTo(x + 1.6, y - 1.6); ctx.lineTo(x + size, y); ctx.lineTo(x + 1.6, y + 1.6);
      ctx.lineTo(x, y + size * 0.72); ctx.lineTo(x - 1.6, y + 1.6);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }

    _drawLightningArc(ctx, x1, y1, x2, y2, segs, amp, col, w) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const f = i / segs, j = Math.sin(this.t * 48 + i * 7.1) * amp;
        ctx.lineTo(x1 + dx * f + nx * j, y1 + dy * f + ny * j);
      }
      ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    }

    _drawDragonGroundRune(ctx) {
      ctx.save(); ctx.translate(0, -2); ctx.scale(1, 0.25);
      ctx.globalCompositeOperation = 'screen';
      const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
      rg.addColorStop(0, 'rgba(196, 86, 255, 0.30)');
      rg.addColorStop(0.6, 'rgba(255, 206, 92, 0.12)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(this.t * 0.65);
      ctx.strokeStyle = 'rgba(216, 128, 255, 0.48)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 224, 128, 0.44)'; ctx.lineWidth = 1.3;
      for (let k = 0; k < 2; k++) { ctx.save(); ctx.rotate((k * Math.PI) / 4); ctx.strokeRect(-30, -30, 60, 60); ctx.restore(); }
      ctx.restore();
    }

    _drawCurvedDragonWard(ctx, x, y, rx, ry, pal, flash, alpha) {
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(alpha, 0, 1);
      const pulse = 1 + Math.sin(this.t * 22) * 0.04 + flash * 0.22;
      const g = ctx.createLinearGradient(x - 10, y - ry, x + 22, y + ry);
      g.addColorStop(0, 'rgba(255, 232, 156, 0)');
      g.addColorStop(0.28, flash > 0.2 ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 218, 128, 0.56)');
      g.addColorStop(0.58, pal.slashCol);
      g.addColorStop(1, 'rgba(128, 28, 224, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x - 16, y, rx * pulse, ry * pulse, 0.18, -1.06, 1.06);
      ctx.ellipse(x - 26, y, (rx - 10) * pulse, (ry - 10) * pulse, 0.18, 1.06, -1.06, true);
      ctx.closePath(); ctx.fill();
      this._drawGlintStar(ctx, x + 8, y - 4, (flash > 0.2 ? 26 : 12) * pulse, '#fffdf0', flash > 0.2 ? '#ffe38a' : pal.slashCol, alpha);
      ctx.restore();
    }

    _drawBodyVfx(ctx, st, pal, opts = {}) {
      const dragon = this.dragonForm;

      // 化龙爆发紫金双环冲击
      if (this.transformBurstT > 0) {
        const bp = 1 - this.transformBurstT / 0.48;
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = (1 - bp) * 0.92;
        ctx.strokeStyle = '#d858ff'; ctx.lineWidth = 8 * (1 - bp) + 1.4;
        ctx.beginPath(); ctx.arc(0, -76, 28 + bp * 168, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe280'; ctx.lineWidth = 3.8 * (1 - bp) + 0.8;
        ctx.beginPath(); ctx.arc(0, -76, 16 + bp * 112, 0, Math.PI * 2); ctx.stroke();
        this._drawGlintStar(ctx, 0, -78, 34 * (1 - bp) + 10, '#fffce8', '#d858ff', 1 - bp);
        ctx.restore();
      }

      // 冲刺 / 龙息疾风速度线
      if (st.dashLines > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
        for (let k = 0; k < 4; k++) {
          const ly = -28 - k * 28, off = ((this.t * 290 + k * 46) % 48);
          ctx.globalAlpha = st.dashLines * 0.46;
          ctx.strokeStyle = k % 2 === 0 ? pal.slashCol : '#ffe278';
          ctx.lineWidth = k === 1 ? 2.2 : 1.4;
          ctx.beginPath(); ctx.moveTo(-20 - off, ly); ctx.lineTo(-82 - off, ly); ctx.stroke();
        }
        ctx.restore();
      }

      // 急坠 / 滑翔风切流线
      if (st.fallWind > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = st.fallWind * 0.46;
        ctx.strokeStyle = dragon ? 'rgba(220, 168, 255, 0.82)' : 'rgba(246, 224, 255, 0.72)';
        ctx.lineWidth = 1.4;
        for (const [fx, fy, fl] of [[-28, -112, 40], [28, -98, 46], [-10, -142, 34]]) {
          const sh = ((this.t * 360 + fx * 3) % 40) - 20;
          ctx.beginPath(); ctx.moveTo(fx, fy + sh); ctx.lineTo(fx, fy + sh - fl); ctx.stroke();
        }
        ctx.restore();
      }

      // 饮药紫翠龙髓灵尘
      if (st.flaskAura > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.flaskAura * 0.78;
        const hg = ctx.createRadialGradient(0, -76, 8, 0, -76, 54);
        hg.addColorStop(0, 'rgba(130, 255, 208, 0.34)'); hg.addColorStop(1, 'rgba(184, 76, 255, 0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -76, 54, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 7; k++) {
          const mx = Math.sin(this.t * 5 + k * 1.9) * 24;
          const my = -18 - ((this.t * 88 + k * 23) % 118);
          ctx.fillStyle = k % 2 === 0 ? '#a4ffd8' : '#ffe38a';
          ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 下砸风切锥
      if (st.slamAura > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.slamAura * 0.78;
        ctx.strokeStyle = pal.slashAccent; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-36, -120); ctx.lineTo(0, -14); ctx.lineTo(36, -120); ctx.stroke();
        ctx.restore();
      }

      // 弹反曲面紫金龙鳞护盾
      if (st.parryWard > 0.05) {
        this._drawCurvedDragonWard(ctx, dragon ? 44 : 34, -84, dragon ? 34 : 26, dragon ? 64 : 48, pal, opts.parryFlash || 0, Math.min(1, st.parryWard));
      }

      // 蓄势 / 残心四芒星闪
      if (st.glint > 0.05) this._drawGlintStar(ctx, -8 + st.ox, -84 + st.oy, 10 + st.glint * 22, '#fffbe6', pal.slashCol);
      if (st.sheathGlint > 0.05) this._drawGlintStar(ctx, 10 + st.ox, -74 + st.oy, 9 + st.sheathGlint * 18, '#ffffff', '#ffe48f');

      // 三段式战斗弧刃 / 爪裂 / 螺旋龙息
      if (!st.slashKind) return;
      const p = clamp(st.slashP, 0, 1), a = Math.sin(p * Math.PI);
      if (st.slashKind === 'slash1') {
        if (dragon) {
          this._drawOrganicClawSlash(ctx, 18 + p * 18, -104, 110 + p * 26, -78, -18, 6.2 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 22 + p * 20, -86,  120 + p * 30, -64, -14, 7.6 * a + 1.5, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 20 + p * 18, -66,  112 + p * 26, -46, -12, 6.8 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 16 + p * 16, -48,   98 + p * 22, -32, -10, 5.2 * a + 1.0, pal.slashCol, pal.slashAccent, pal.ink1, a * 0.9);
          this._drawGlintStar(ctx, 74 + p * 22, -72, 16 * a + 6, '#fffdf0', pal.slashAccent, a);
        } else {
          this._drawTaperedRibbonArc(ctx, 22, -78, 52 + p * 18, -0.92, 0.72, 10.5 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 36 + p * 16, -78, 28 + p * 12, -1.18, 1.18, 5.5 * a + 1, { ...pal, slashCol: pal.slashAccent }, a * 0.85, 1);
          this._drawGlintStar(ctx, 48 + p * 14, -80, 14 * a + 4, '#ffffff', pal.slashAccent, a);
        }
      } else if (st.slashKind === 'slash2') {
        if (dragon) {
          this._drawTaperedRibbonArc(ctx, 6, -54, 78 + p * 24, -1.65 + p * 0.4, 0.92 + p * 0.25, 18 * a + 3, pal, a * 0.95, 1);
          this._drawLightningArc(ctx, 24, -112, 102 + p * 26, -24, 6, 12, '#ffe888', 2.4 * a + 0.5);
        } else {
          this._drawTaperedRibbonArc(ctx, 18, -72, 58 + p * 14, -1.25, 0.36, 11 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 22, -68, 46 + p * 12, -1.05, 0.48, 6.5 * a + 1.2, { ...pal, slashCol: '#ff68a8' }, a * 0.82, -1);
        }
      } else if (st.slashKind === 'slash3') {
        if (dragon) {
          this._drawOrganicClawSlash(ctx, 14, -128, 126 + p * 24, -26, -16, 10.5 * a + 2, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 14, -28,  126 + p * 24, -126, 16, 10.5 * a + 2, pal.slashAccent, '#fffef0', pal.ink1, a);
          this._drawGlintStar(ctx, 68 + p * 12, -77, 26 * a + 8, '#ffffff', '#ffe078', a);
        } else {
          this._drawTaperedRibbonArc(ctx, 24, -78, 64 + p * 20, -1.25, 1.15, 13 * a + 2, pal, a * 0.94, 1);
          this._drawLightningArc(ctx, 24, -78, 108 + p * 28, -56, 6, 10, '#ffe278', 2.2 * a + 0.4);
          this._drawLightningArc(ctx, 24, -78, 102 + p * 24, -104, 6, 10, pal.slashCol, 2.0 * a + 0.4);
          this._drawGlintStar(ctx, 56 + p * 16, -78, 22 * a + 6, '#ffffff', pal.slashAccent, a);
        }
      } else if (st.slashKind === 'airSlash' || st.slashKind === 'slam') {
        this._drawTaperedRibbonArc(ctx, 12, -54, (dragon ? 68 : 54) + p * 14, -0.42, 1.48, (dragon ? 12 : 9.5) * a + 2, pal, a * 0.92, 1);
      } else if (st.slashKind === 'iai') {
        if (dragon) {
          const len = 248 + p * 188;
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.94;
          const baseX = 34, baseY = -100;
          const g = ctx.createLinearGradient(baseX, baseY, baseX + len, baseY);
          g.addColorStop(0, '#fffce0'); g.addColorStop(0.24, '#e072ff'); g.addColorStop(1, 'rgba(130, 32, 230, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          const steps = 16;
          for (let i = 0; i <= steps; i++) {
            const f = i / steps, w = (10 + f * 32) + Math.sin(this.t * 42 + i * 1.9) * (3 + f * 6);
            if (i === 0) ctx.moveTo(baseX, baseY - w); else ctx.lineTo(baseX + len * f, baseY - w);
          }
          for (let i = steps; i >= 0; i--) {
            const f = i / steps, w = (10 + f * 32) + Math.cos(this.t * 40 + i * 2.1) * (3 + f * 6);
            ctx.lineTo(baseX + len * f, baseY + w);
          }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff9df';
          ctx.beginPath(); ctx.moveTo(baseX, baseY - 5); ctx.lineTo(baseX + len * 0.85, baseY - 10); ctx.lineTo(baseX + len * 0.85, baseY + 10); ctx.lineTo(baseX, baseY + 5); ctx.closePath(); ctx.fill();
          for (const ph of [0, Math.PI]) {
            ctx.strokeStyle = ph === 0 ? '#ffe688' : '#e898ff'; ctx.lineWidth = ph === 0 ? 2.4 : 2.0;
            ctx.beginPath();
            for (let i = 0; i <= 22; i++) {
              const f = i / 22, yOff = Math.sin(f * Math.PI * 5 - this.t * 32 + ph) * (10 + f * 22);
              if (i === 0) ctx.moveTo(baseX + 2, baseY + yOff); else ctx.lineTo(baseX + 2 + len * f * 0.92, baseY + yOff);
            }
            ctx.stroke();
          }
          ctx.strokeStyle = '#ffe89a'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(baseX + 4, baseY, 9, 24 + p * 11, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else {
          this._drawTaperedRibbonArc(ctx, 20, -80, 42 + p * 44, -Math.PI, Math.PI * 0.9, 10 * a + 2, pal, a * 0.92, 1);
          this._drawGlintStar(ctx, 20, -80, 26 * a + 8, '#ffffff', '#ffe280', a);
        }
      }
    }

    draw(ctx, x, y, facing, action, u, opts = {}) {
      const dragon = this.dragonForm;
      const spec = dragon ? DRAGON : HUMAN;
      const atlas = dragon ? this.dragonAtlas : this.humanAtlas;
      const isReady = dragon ? this.dragonReady : this.humanReady;
      const pal = this.getVfxPalette();
      const st = this.curState && this.curState.action === action ? this.curState : this._evalFrame(action, u, opts);
      this.curState = st;

      // 离屏高清绘制本体
      const bc = this.bctx;
      bc.setTransform(1, 0, 0, 1, 0, 0);
      bc.clearRect(0, 0, this.buf.width, this.buf.height);
      bc.save();
      bc.scale(this.DPR, this.DPR);
      bc.translate(this.AX + st.ox, this.AY + st.oy);
      if (st.rot) bc.rotate(st.rot);
      bc.scale(st.sx * (opts.squashX || 1), st.sy * (opts.squashY || 1));
      if (isReady) {
        const col = st.frame % spec.cols;
        const row = Math.floor(st.frame / spec.cols);
        bc.imageSmoothingEnabled = true;
        bc.imageSmoothingQuality = 'high';
        bc.drawImage(atlas, col * spec.cw, row * spec.ch, spec.cw, spec.ch, -spec.footX * spec.scale, -spec.footY * spec.scale, spec.cw * spec.scale, spec.ch * spec.scale);

        // 周期性二次元自然眨眼（约每 4.1s，仅在待机帧触发，精确贴合实测双眼坐标！）
        if (st.frame === (dragon ? FD.idle : FH.idle)) {
          const cyc = (opts.time || this.t) % 4.1;
          if (cyc > 3.98) {
            const ep = dragon ? EYES.dragon : EYES.human;
            bc.fillStyle = ep.skin;
            bc.fillRect(ep.x - ep.w * 0.5, ep.y - 2.0, ep.w, 3.8);
            bc.strokeStyle = '#1b0b24'; bc.lineWidth = 1.25;
            bc.beginPath();
            bc.moveTo(ep.x - ep.w * 0.45, ep.y - 0.2);
            bc.quadraticCurveTo(ep.x, ep.y + 1.8, ep.x + ep.w * 0.45, ep.y - 0.3);
            bc.stroke();
          }
        }
      } else {
        bc.fillStyle = '#5a2ca0';
        bc.beginPath(); bc.ellipse(0, -68, 26, 62, 0, 0, Math.PI * 2); bc.fill();
      }
      bc.restore();

      // 绯月同款红月顶缘高光 + 暖灯笼渐变 + 脚底接地 AO
      if (opts.palaceLighting && isReady) {
        const warm = opts.lanternWarmth || 0;
        bc.save(); bc.scale(this.DPR, this.DPR);
        bc.globalCompositeOperation = 'source-atop';
        const lg = bc.createLinearGradient(0, 22, 0, this.AY);
        lg.addColorStop(0,    'rgba(255, 134, 178, ' + (0.09 + warm * 0.05) + ')');
        lg.addColorStop(0.50, 'rgba(30, 12, 36, '    + (0.04 - warm * 0.02) + ')');
        lg.addColorStop(0.84, 'rgba(18, 8, 28, 0.13)');
        lg.addColorStop(1,    'rgba(10, 4, 18, 0.26)');
        bc.fillStyle = lg; bc.fillRect(0, 0, this.W, this.H);
        if (warm > 0.06) {
          const wg = bc.createRadialGradient(this.AX + 14, this.AY - 90, 8, this.AX, this.AY - 74, 134);
          wg.addColorStop(0, 'rgba(255, 196, 112, ' + (warm * 0.16) + ')');
          wg.addColorStop(1, 'rgba(255, 132, 56, 0)');
          bc.fillStyle = wg; bc.fillRect(0, 0, this.W, this.H);
        }
        bc.restore();
      }

      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.save(); bc.scale(this.DPR, this.DPR);
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.54) + ')' : 'rgba(255, 92, 118, ' + (hf * 0.58) + ')';
        bc.fillRect(0, 0, this.W, this.H);
        bc.restore();
      }

      if (this.renderStyle === 'deadcells' && isReady) {
        this._renderDeadCellsPixelPass();
      }

      // 0) 60FPS 世界空间 Verlet 双飘带与飘发（位于角色身后，非 preview 模式）
      if (!opts.preview) this._drawWorldSilkRibbons(ctx);

      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(facing, 1);

      // 1) 真龙贴地古龙八芒星符文阵
      if (dragon) this._drawDragonGroundRune(ctx);

      // 2) 四相龙躯背面层（星羽/尾焰/3D 逆鳞后环）
      this._drawBodyAspectBack(ctx, st, this.t);

      // 3) 紫金八瓣龙鳞踏空莲纹（二段/三段跳脚底绽放！）
      if (st.dragonStep > 0.04) {
        const lp = st.dragonStep, rad = 22 + (1 - lp) * 34;
        ctx.save();
        ctx.translate(0, -6); ctx.scale(1, 0.34); ctx.rotate((1 - lp) * 1.5);
        ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = lp * 0.90;
        for (let k = 0; k < 8; k++) {
          ctx.save(); ctx.rotate((k / 8) * Math.PI * 2);
          ctx.fillStyle = k % 2 === 0 ? '#b84cff' : '#ffe38a';
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(6, -rad * 0.65, 0, -rad); ctx.quadraticCurveTo(-6, -rad * 0.65, 0, -4); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // 4) 0.30s 电影级龙魂蜕变淡出剪影
      const mp = this.morphT / 0.30;
      if (mp > 0.01) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = mp * 0.85;
        const sc = 1 + (1 - mp) * 0.14; ctx.scale(sc, sc);
        ctx.drawImage(this.prevBuf, -this.AX, -this.AY, this.W, this.H);
        ctx.restore();
      }

      // 5) 主角色本体绘制
      if (this.renderStyle === 'deadcells') ctx.imageSmoothingEnabled = false;
      if (mp > 0.01) {
        ctx.save(); ctx.globalAlpha = 1 - mp * 0.55;
        const scIn = 0.94 + (1 - mp) * 0.06; ctx.scale(scIn, scIn);
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
        ctx.restore();
      } else {
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      }
      ctx.imageSmoothingEnabled = true;

      // 6) 四相龙躯正面层（灵爪掌光 / 3D 逆鳞前环）
      this._drawBodyAspectFront(ctx, st, this.t);

      // 7) 真龙周身紫金龙火星
      if (dragon) {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < this.embers.length; i++) {
          const e = this.embers[i], prog = (this.t * e.spd + e.phase) % 1;
          ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.65;
          ctx.fillStyle = i % 2 === 0 ? '#e078ff' : '#ffe278';
          ctx.beginPath(); ctx.arc(Math.sin(this.t * 2.1 + e.phase * 4) * e.rx, -16 - prog * 144, e.sz, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 8) 全套战斗与状态特效
      this._drawBodyVfx(ctx, st, pal, opts);

      // 9) 切换四相印记（爪 / 尾 / 翼 / 鳞）
      if (this.sealFlash.t > 0.01) {
        const sf = clamp(this.sealFlash.t / 0.44, 0, 1);
        const sc = 0.80 + (1 - sf) * 0.46;
        ctx.save();
        ctx.scale(facing, 1);
        ctx.translate(facing * -42, -112 - (1 - sf) * 14);
        ctx.scale(sc, sc);
        ctx.globalAlpha = Math.sin(sf * Math.PI * 0.85);
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = this.sealFlash.col; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = this.sealFlash.col;
        ctx.font = '900 24px "Noto Serif SC", Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.sealFlash.ch, 0, 1);
        ctx.restore();
      }

      ctx.restore();
      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    drawFloorReflection(ctx, x, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 155) return;
      const alpha = (1 - dist / 155) * (this.dragonForm ? 0.22 : 0.16);
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 165, floorY, 330, 68); ctx.clip();
      ctx.translate(x, floorY + 2);
      ctx.scale(facing < 0 ? -1 : 1, -0.32);
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.restore();
    }
  }

  global.ZiyuanRig = Ziyuan2DRig;
  global.Ziyuan2DRig = Ziyuan2DRig;
})(window);
