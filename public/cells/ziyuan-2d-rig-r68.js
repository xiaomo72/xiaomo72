/* ============================================================================
 * 血月轮回 · 紫苑（Ziyuan）60FPS 活态动态骨架双形态引擎 (2d-r62 · 对标绯月)
 * - 人态全面升级至绯月同画风 5.2 头身厚发赛璐璐 4×4 原画（v3），4 帧原生大步幅奔跑
 * - 真龙保留成人比例 4×3 双母版并完成发束形态学闭运算厚实赛璐璐化
 * - 100% 严守零切腿、零矢量火柴腿、零僵直横杆：非待机全部为完整单 Pass 手绘整图
 * - 60FPS 零裂痕羽化 Live2D 待机：人态双段羽化 S 弯高马尾；真龙双翼呼吸 + 龙尾摆动
 * - 60FPS 世界空间 Verlet 物理链（全部置于角色图层之后，自然垂坠 ~60° 轻摆）：
 *     * 人态：绯红金线腰带 ×2 + 赛璐璐尖尾紫发锁 ×2
 *     * 真龙：赛璐璐尖尾紫发锁 ×2
 * - 零正值 shadowBlur
 * ========================================================================== */
(function (global) {
  'use strict';

  const HUMAN  = { cols: 4, cw: 420, ch: 380, footX: 210, footY: 358, scale: 0.535 };
  const DRAGON = { cols: 4, cw: 520, ch: 440, footX: 260, footY: 412, scale: 0.535 };

  const F = {
    idle0: 0, idle1: 1, jump: 2, fall: 3,
    run0: 4, run1: 5, run2: 6, run3: 7,
    dash: 8, atk1: 9, atk2: 10, atk3: 11,
    airAtk: 12, ult: 13, parry: 14, hurt: 15,
  };

  const RUN_SEQ_HUMAN  = [F.run0, F.run1, F.run2, F.run3];
  const RUN_SEQ_DRAGON = [F.run0, F.run1, F.run3, F.run2];

  // r66 网格实测精确双眼相对脚底坐标（scale=0.535，双形态 100% 对齐 5.2 头身赛璐璐）
  const EYES = {
    human:  { x: 8.6,  y: -130.5, skin: '#fce2d8', w: 12.0 },
    dragon: { x: 10.7, y: -127.3, skin: '#f7d8de', w: 12.0 },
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
      this.W = 312;
      this.H = 276;
      this.AX = 156;
      this.AY = 248;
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

      this.pixW = 132;
      this.pixH = 116;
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

      // 4 条 60FPS 世界空间 Verlet 物理链（全部渲染在角色图层之后，自然垂坠轻摆）
      this.ribbonMain   = Array.from({ length: 7 }, () => ({ x: 0, y: 0, init: false }));
      this.ribbonSub    = Array.from({ length: 5 }, () => ({ x: 0, y: 0, init: false }));
      this.hairLockMain = Array.from({ length: 6 }, () => ({ x: 0, y: 0, init: false }));
      this.hairLockSub  = Array.from({ length: 5 }, () => ({ x: 0, y: 0, init: false }));
      this._needChainSnap = false;
      this._lastFacing = 1;
      this._turnDampT = 0;

      // 60FPS 零裂痕羽化 Live2D 待机分层缓存
      this.humanIdleParts = null;
      this.dragonIdleParts = null;

      this.embers = Array.from({ length: 5 }, (_, i) => ({
        phase: i * 1.26,
        rx: 24 + (i % 3) * 14,
        spd: 0.56 + (i % 3) * 0.14,
        sz: 1.5 + (i % 2) * 0.7,
      }));

      this.humanAtlas = new Image();
      this.humanAtlas.decoding = 'async';
      this.humanReady = false;
      this.humanAtlas.onload = () => {
        this.humanReady = true;
        this.humanIdleParts = this._bakeHumanIdleParts(this.humanAtlas);
      };
      this.humanAtlas.src = './assets/ziyuan-human-atlas.png?v=2d68';

      this.dragonAtlas = new Image();
      this.dragonAtlas.decoding = 'async';
      this.dragonReady = false;
      this.dragonAtlas.onload = () => {
        this.dragonReady = true;
        this.dragonIdleParts = this._bakeDragonIdleParts(this.dragonAtlas);
      };
      this.dragonAtlas.src = './assets/ziyuan-dragon-atlas.png?v=2d68';

      this.curState = this._emptyState(F.idle0);
    }

    // ==================== 60FPS 零裂痕羽化 Live2D 待机分层提取 ====================
    _makePolyClip(img, cw, ch, pts) {
      const c = document.createElement('canvas');
      c.width = cw; c.height = ch;
      const g = c.getContext('2d');
      g.beginPath();
      pts.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
      g.closePath();
      g.clip();
      g.drawImage(img, 0, 0, cw, ch, 0, 0, cw, ch);
      return c;
    }

    // 人态待机：羽化双段 S 弯高马尾（严格基于 grid_human_idle0.png 实测坐标）
    _bakeHumanIdleParts(img) {
      const cw = HUMAN.cw, ch = HUMAN.ch;
      const pTailEx  = [[118, 66], [202, 66], [204, 108], [188, 148], [180, 182], [166, 224], [118, 224]];
      const pTailCut = [[118, 66], [190, 66], [186, 118], [176, 152], [170, 186], [160, 220], [118, 220]];

      const fullTail = this._makePolyClip(img, cw, ch, pTailEx);

      // 上段发根 tailRoot（y=130..162 平滑羽化过渡到透明）
      const tailRoot = document.createElement('canvas');
      tailRoot.width = cw; tailRoot.height = ch;
      const gtr = tailRoot.getContext('2d');
      gtr.drawImage(fullTail, 0, 0);
      gtr.globalCompositeOperation = 'destination-in';
      const grRoot = gtr.createLinearGradient(0, 130, 0, 162);
      grRoot.addColorStop(0, 'rgba(0,0,0,1)');
      grRoot.addColorStop(1, 'rgba(0,0,0,0)');
      gtr.fillStyle = grRoot;
      gtr.fillRect(0, 0, cw, ch);
      gtr.globalCompositeOperation = 'source-over';

      // 下段飘尾 tailTip（y=130..162 平滑羽化显现）
      const tailTip = document.createElement('canvas');
      tailTip.width = cw; tailTip.height = ch;
      const gtt = tailTip.getContext('2d');
      gtt.drawImage(fullTail, 0, 0);
      gtt.globalCompositeOperation = 'destination-in';
      const grTip = gtt.createLinearGradient(0, 130, 0, 162);
      grTip.addColorStop(0, 'rgba(0,0,0,0)');
      grTip.addColorStop(1, 'rgba(0,0,0,1)');
      gtt.fillStyle = grTip;
      gtt.fillRect(0, 0, cw, ch);
      gtt.globalCompositeOperation = 'source-over';

      const core = document.createElement('canvas');
      core.width = cw; core.height = ch;
      const gc = core.getContext('2d');
      gc.drawImage(img, 0, 0, cw, ch, 0, 0, cw, ch);
      gc.globalCompositeOperation = 'destination-out';
      gc.fillStyle = '#000';
      gc.beginPath();
      pTailCut.forEach(([x, y], i) => { if (i === 0) gc.moveTo(x, y); else gc.lineTo(x, y); });
      gc.closePath();
      gc.fill();
      gc.globalCompositeOperation = 'source-over';

      return { core, tailRoot, tailTip };
    }

    // 真龙待机：呼吸双翼 + 轻柔摆尾（基于 r66 新赛璐璐图集精确网格坐标，充足重叠零裂痕！）
    _bakeDragonIdleParts(img) {
      const cw = DRAGON.cw, ch = DRAGON.ch;
      const pWingLEx  = [[128, 138], [244, 138], [244, 304], [128, 304]];
      const pWingREx  = [[286, 136], [386, 136], [386, 294], [286, 294]];
      const pTailEx   = [[132, 304], [234, 304], [234, 384], [132, 384]];

      const pWingLCut = [[128, 138], [220, 138], [216, 196], [208, 250], [208, 304], [128, 304]];
      const pWingRCut = [[308, 136], [386, 136], [386, 294], [308, 294]];
      const pTailCut  = [[132, 312], [202, 312], [202, 384], [132, 384]];

      const wingL = this._makePolyClip(img, cw, ch, pWingLEx);
      const wingR = this._makePolyClip(img, cw, ch, pWingREx);
      const tail  = this._makePolyClip(img, cw, ch, pTailEx);

      const core = document.createElement('canvas');
      core.width = cw; core.height = ch;
      const gc = core.getContext('2d');
      gc.drawImage(img, 0, 0, cw, ch, 0, 0, cw, ch);
      gc.globalCompositeOperation = 'destination-out';
      gc.fillStyle = '#000';
      for (const poly of [pWingLCut, pWingRCut, pTailCut]) {
        gc.beginPath();
        poly.forEach(([x, y], i) => { if (i === 0) gc.moveTo(x, y); else gc.lineTo(x, y); });
        gc.closePath();
        gc.fill();
      }
      gc.globalCompositeOperation = 'source-over';

      return { core, wingL, wingR, tail };
    }

    _emptyState(frame) {
      return {
        frame, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        dragonStep: 0, dashLines: 0, fallWind: 0, flaskAura: 0,
        glint: 0, sheathGlint: 0, parryWard: 0, slamAura: 0,
        slashKind: null, slashP: 0, action: 'idle', u: 0,
        landT: 0, stopT: 0,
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
        this._needChainSnap = true;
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
      }
      this.dragonForm = next;
    }

    getVfxPalette() {
      const asp = ASPECT_PALETTES[this.weaponStyle] || ASPECT_PALETTES.katana;
      if (this.dragonForm) return { ...asp, slashAccent: '#ffe278', afterimage: '#9632e8' };
      return asp;
    }
    _getWeaponPalette() { return this.getVfxPalette(); }

    // ==================== 60FPS 世界空间自然垂坠 Verlet 物理链 ====================
    resetPhysics(worldX = 0, worldY = 0, facing = 1) {
      this.transformBurstT = 0;
      this.morphT = 0;
      const f = facing >= 0 ? 1 : -1;
      const snap = (nodes, sx, sy, segLen, dxF, dyF) => {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = sx - f * i * segLen * dxF;
          nodes[i].y = sy + i * segLen * dyF;
          nodes[i].init = true;
        }
      };
      // 自然 ~60° 垂坠初始化，避免横伸
      snap(this.ribbonMain,   worldX - f * 10, worldY - 76, 10.0, 0.52, 0.85);
      snap(this.ribbonSub,    worldX - f * 13, worldY - 72, 8.6,  0.48, 0.88);
      if (this.dragonForm) {
        snap(this.hairLockMain, worldX - f * 18, worldY - 104, 9.4, 0.50, 0.87);
        snap(this.hairLockSub,  worldX - f * 14, worldY - 100, 8.0, 0.46, 0.89);
      } else {
        snap(this.hairLockMain, worldX - f * 24, worldY - 114, 9.4, 0.52, 0.85);
        snap(this.hairLockSub,  worldX - f * 20, worldY - 110, 8.0, 0.48, 0.88);
      }
    }

    _stepSilkChain(nodes, ax, ay, facing, vx, vy, dt, time, segLen, phaseOff) {
      if (!nodes[0].init || Math.hypot(nodes[0].x - ax, nodes[0].y - ay) > 135) {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = ax - facing * i * segLen * 0.50;
          nodes[i].y = ay + i * segLen * 0.86;
          nodes[i].init = true;
        }
        return;
      }
      nodes[0].x = ax;
      nodes[0].y = ay;
      const spd = Math.hypot(vx, vy);
      // 静态微风 44 + 奔跑风力（静态重力 92 -> 优雅 ~60° 自然垂坠轻摆；转身期间阻尼 0.45→1.0）
      const turnDamp = this._turnDampT > 0 ? lerp(1.0, 0.45, clamp(this._turnDampT / 0.14, 0, 1)) : 1.0;
      const windX = -facing * (44 + Math.min(275, Math.abs(vx) * 0.64)) * turnDamp;
      const grav = 92;
      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i], prev = nodes[i - 1];
        const flutter = Math.sin(time * (4.8 + Math.min(7.5, spd * 0.015)) - i * 0.82 + phaseOff) * (18 + Math.min(72, spd * 0.14));
        const swayX   = Math.cos(time * (3.6 + Math.min(5.0, spd * 0.010)) - i * 0.65 + phaseOff) * (12 + Math.min(28, spd * 0.06));
        n.x += (windX + swayX) * dt * 0.85;
        n.y += (grav + flutter - vy * 0.20) * dt;
        const dx = n.x - prev.x, dy = n.y - prev.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        n.x = prev.x + (dx / dist) * segLen;
        n.y = prev.y + (dy / dist) * segLen;
      }
    }

    // 绘制角色背后的绯红金线腰带 + 赛璐璐宽根尖尾紫发锁
    _drawWorldBackChains(ctx) {
      const drawTaperedRibbon = (nodes, wBase, c0, c1, c2, strokeCol, midCol, midAlpha) => {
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
          const halfW = wBase * (1 - f * 0.78) * (i === nodes.length - 1 ? 0.18 : 1);
          left.push([p.x + nx * halfW, p.y + ny * halfW]);
          right.push([p.x - nx * halfW, p.y - ny * halfW]);
        }
        ctx.save();
        const g = ctx.createLinearGradient(nodes[0].x, nodes[0].y, nodes[nodes.length - 1].x, nodes[nodes.length - 1].y);
        g.addColorStop(0, c0); g.addColorStop(0.58, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.25;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(left[0][0], left[0][1]);
        for (let i = 1; i < left.length; i++) {
          const prev = left[i - 1], cur = left[i];
          ctx.quadraticCurveTo(prev[0], prev[1], (prev[0] + cur[0]) * 0.5, (prev[1] + cur[1]) * 0.5);
        }
        const tip = nodes[nodes.length - 1];
        ctx.lineTo(tip.x, tip.y);
        for (let i = right.length - 1; i >= 0; i--) {
          const cur = right[i];
          if (i === right.length - 1) ctx.lineTo(cur[0], cur[1]);
          else {
            const nxt = right[i + 1];
            ctx.quadraticCurveTo(nxt[0], nxt[1], (nxt[0] + cur[0]) * 0.5, (nxt[1] + cur[1]) * 0.5);
          }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 精细丝绣中线 / 赛璐璐淡紫高光丝线
        if (midCol) {
          ctx.strokeStyle = midCol;
          ctx.globalAlpha = midAlpha;
          ctx.lineWidth = 0.95;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(nodes[0].x, nodes[0].y);
          for (let i = 1; i < nodes.length - 1; i++) {
            const p = nodes[i], n = nodes[i + 1];
            ctx.quadraticCurveTo(p.x, p.y, (p.x + n.x) * 0.5, (p.y + n.y) * 0.5);
          }
          ctx.stroke();
        }
        ctx.restore();
      };

      // 人态额外绘制 2 条绯红金线腰带飘带（严格在人物图层后）
      if (!this.dragonForm) {
        drawTaperedRibbon(this.ribbonSub,  4.0, '#780e24', '#b81c3e', '#4c0716', '#190922', '#f0c468', 0.58);
        drawTaperedRibbon(this.ribbonMain, 5.2, '#8e1028', '#d8284c', '#540818', '#190922', '#f0c468', 0.70);
      }

      // 人态 & 真龙双形态：宽根→贝塞尔平滑收尖的赛璐璐紫发锁（严格在人物/龙翼图层后）
      drawTaperedRibbon(this.hairLockSub,  4.4, '#240c3c', '#522084', '#8a48cc', '#190922', '#caa0ff', 0.48);
      drawTaperedRibbon(this.hairLockMain, 5.6, '#260d3f', '#5c2490', '#9652d8', '#190922', '#d2a6ff', 0.60);
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      const dtC = Math.min(0.035, Math.max(0.004, dt || 0.016));
      this.t = time || (this.t + dtC);
      if (this.morphT > 0) this.morphT = Math.max(0, this.morphT - dtC);
      if (this.transformBurstT > 0) this.transformBurstT = Math.max(0, this.transformBurstT - dtC);
      if (this.sealFlash.t > 0) this.sealFlash.t = Math.max(0, this.sealFlash.t - dtC);
      this.gliding = !!(this.dragonForm && opts.gliding);
      this.breathing = !!(action === 'iai' && this.dragonForm);
      this.curState = this._evalFrame(action, u, Object.assign({ vx, vy }, opts));

      const f = facing >= 0 ? 1 : -1;
      if (this._needChainSnap) {
        this._needChainSnap = false;
        const mT = this.morphT, bT = this.transformBurstT;
        this.resetPhysics(worldX, worldY, f);
        this.morphT = mT; this.transformBurstT = bT;
        this._lastFacing = f;
        this._turnDampT = 0;
      } else {
        if (f !== this._lastFacing) {
          this._lastFacing = f;
          this._turnDampT = 0.14;
        } else if (this._turnDampT > 0) {
          this._turnDampT = Math.max(0, this._turnDampT - dtC);
        }
      }
      const ox = (this.curState.ox || 0) * f;
      const oy = this.curState.oy || 0;
      // 步进世界空间 Verlet 链（隐藏于身体/发结/龙翼背后）
      if (!this.dragonForm) {
        const rx = worldX - f * 10 + ox, ry = worldY - 76 + oy;
        this._stepSilkChain(this.ribbonMain,   rx,         ry,     f, vx, vy, dtC, this.t, 10.0, 0.0);
        this._stepSilkChain(this.ribbonSub,    rx - f * 3, ry + 4, f, vx, vy, dtC, this.t, 8.6,  1.8);
        const hx = worldX - f * 24 + ox, hy = worldY - 114 + oy;
        this._stepSilkChain(this.hairLockMain, hx,         hy,     f, vx, vy, dtC, this.t, 9.4,  2.7);
        this._stepSilkChain(this.hairLockSub,  hx + f * 4, hy + 4, f, vx, vy, dtC, this.t, 8.0,  4.1);
      } else {
        const hx = worldX - f * 18 + ox, hy = worldY - 104 + oy;
        this._stepSilkChain(this.hairLockMain, hx,         hy,     f, vx, vy, dtC, this.t, 9.4,  2.4);
        this._stepSilkChain(this.hairLockSub,  hx + f * 4, hy + 4, f, vx, vy, dtC, this.t, 8.0,  3.8);
      }
    }

    _evalFrame(action, u, opts = {}) {
      const dragon = this.dragonForm;
      const t = clamp(u || 0, 0, 1);
      const vx = opts.vx || 0, vy = opts.vy || 0;
      const landT = opts.landT || 0, stopT = opts.stopT || 0, turnT = opts.turnT || 0;
      const parryFlash = opts.parryFlash || 0;
      const st = this._emptyState(F.idle0);
      st.action = action; st.u = t;
      st.landT = landT; st.stopT = stopT;

      if (action === 'idle') {
        st.frame = F.idle0;
        const b = Math.sin(this.t * (dragon ? 2.1 : 2.3));
        st.sy = 1 + b * 0.008;
        st.sx = 1 - b * 0.003;
        if (stopT > 0.01) {
          const sk = clamp(stopT / 0.11, 0, 1);
          st.rot = -0.05 * sk; st.ox = 3.2 * sk; st.sx *= 1 + sk * 0.04; st.sy *= 1 - sk * 0.04;
        }
        if (landT > 0.01) {
          const lk = clamp(landT / 0.12, 0, 1);
          st.sx *= 1 + lk * 0.09; st.sy *= 1 - lk * 0.08; st.oy += lk * 4.2;
        }
      } else if (action === 'run') {
        // 100% 完整手绘 4 帧大步幅连贯迈步循环（零切腿、零矢量腿、零拼接！）
        const seq = dragon ? RUN_SEQ_DRAGON : RUN_SEQ_HUMAN;
        const ph = (t * 4) % 4;
        st.frame = seq[Math.floor(ph) % 4];
        const spdFrac = opts.preview ? 1.0 : clamp(Math.abs(vx) / 340, 0.35, 1.0);
        const startRamp = opts.preview ? 1.0 : clamp(1 - (opts.startT || 0) / 0.10, 0.30, 1.0);
        const bounce = Math.abs(Math.sin(ph * Math.PI * 0.5));
        const slopeTilt = clamp((opts.slopeAng || 0) * 0.50, -0.16, 0.16);
        st.oy = -bounce * (dragon ? 4.2 : 3.4) * spdFrac;
        st.rot = (dragon ? 0.04 : 0.03) * spdFrac * startRamp + slopeTilt;
        if (dragon) {
          // 真龙跑动微幅振翅呼吸弹性（整帧安全缩放，绝不切分身体）
          const wingBeat = Math.sin(ph * Math.PI);
          st.sx = 1 + wingBeat * 0.016 * spdFrac;
          st.sy = 1 - wingBeat * 0.012 * spdFrac;
        }
        if (turnT > 0.01) {
          const tk = clamp(turnT / 0.10, 0, 1);
          st.rot = -0.07 * tk; st.sx = 1 - 0.05 * tk; st.sy = 1 + 0.04 * tk;
        }
        if (landT > 0.01) {
          const lk = clamp(landT / 0.11, 0, 1);
          st.sx *= 1 + lk * 0.07; st.sy *= 1 - lk * 0.06; st.oy += lk * 3.0;
        }
      } else if (action === 'jump') {
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.36 && t < 0.70);
        if (this.gliding) {
          st.frame = F.fall;
          const hover = Math.sin(this.t * 5.6);
          st.oy = hover * 3.5; st.rot = 0.06;
          st.sx = 1 + hover * 0.02; st.sy = 1 - hover * 0.015;
          st.fallWind = 0.42;
        } else if (lotus) {
          const p = opts.preview ? clamp((t - 0.36) / 0.34, 0, 1) : clamp(1 - opts.doubleJumpSpin, 0, 1);
          const arc = Math.sin(p * Math.PI);
          st.frame = p < 0.5 ? F.jump : F.fall;
          st.oy = -6 - arc * 5; st.rot = lerp(-0.10, 0.03, easeOutCubic(p));
          st.dragonStep = 1 - p;
        } else {
          const effVy = opts.preview ? lerp(-560, 600, t) : vy;
          const rise = clamp(-effVy / 620, 0, 1), drop = clamp(effVy / 680, 0, 1);
          st.frame = effVy > 70 ? F.fall : F.jump;
          st.sx = 1 - rise * 0.04 - drop * 0.03;
          st.sy = 1 + rise * 0.06 + drop * 0.045;
          st.rot = (-0.035 * rise + 0.055 * drop) + clamp(vx / 360, -1, 1) * 0.04;
          st.fallWind = drop > 0.50 ? (drop - 0.50) / 0.50 : 0;
        }
      } else if (action === 'wall') {
        st.frame = F.fall; st.ox = 4; st.rot = -0.05;
      } else if (action === 'roll') {
        if (t < 0.78) {
          const k = Math.sin((t / 0.78) * Math.PI);
          st.frame = F.dash; st.ox = k * 10; st.oy = k * 2.0; st.rot = 0.07 * k;
          st.sx = 1 + k * 0.06; st.sy = 1 - k * 0.05; st.dashLines = k;
        } else {
          const bk = (t - 0.78) / 0.22;
          st.frame = F.idle0; st.ox = lerp(7, 0, easeOut(bk));
          st.rot = lerp(-0.05, 0, easeOut(bk));
        }
      } else if (action === 'slash1') {
        if (t < 0.14) {
          const k = easeOut(t / 0.14);
          st.frame = F.idle0; st.ox = -5 * k; st.oy = 2 * k; st.rot = -0.04 * k;
        } else {
          const p = (t - 0.14) / 0.86, s = easeOutCubic(p);
          st.frame = F.atk1; st.ox = lerp(dragon ? 16 : 14, 2, s); st.rot = lerp(0.05, 0, s);
          if (t < 0.74) { st.slashKind = 'slash1'; st.slashP = (t - 0.14) / 0.60; }
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'slash2') {
        if (t < 0.14) {
          const k = easeOut(t / 0.14);
          st.frame = F.atk1; st.ox = -4 * k; st.oy = 3 * k;
        } else {
          const p = (t - 0.14) / 0.86, s = easeOutCubic(p);
          st.frame = F.atk2; st.ox = lerp(dragon ? 15 : 12, 2, s);
          st.oy = -Math.sin(Math.pow(p, 0.72) * Math.PI) * (dragon ? 6 : 9);
          if (t < 0.74) { st.slashKind = 'slash2'; st.slashP = (t - 0.14) / 0.60; }
        }
      } else if (action === 'slash3') {
        if (t < 0.24) {
          const k = easeOut(t / 0.24);
          st.frame = F.atk2; st.ox = -6 * k; st.oy = -6 * k; st.rot = -0.07 * k; st.glint = Math.sin(k * Math.PI);
        } else {
          const p = (t - 0.24) / 0.76, s = easeOutCubic(p);
          st.frame = F.atk3; st.ox = lerp(dragon ? 20 : 16, 3, s); st.rot = lerp(0.06, 0, s);
          if (t < 0.82) { st.slashKind = 'slash3'; st.slashP = (t - 0.24) / 0.58; }
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'airSlash') {
        if (t < 0.12) { st.frame = F.jump; st.oy = -6; st.rot = -0.07; }
        else if (t < 0.82) {
          const p = (t - 0.12) / 0.70;
          st.frame = F.airAtk; st.oy = -5; st.rot = lerp(dragon ? 0.12 : 0.07, 0, easeOutCubic(p));
          if (t < 0.78) { st.slashKind = 'airSlash'; st.slashP = p; }
        } else { st.frame = F.fall; st.oy = -4; }
      } else if (action === 'slam') {
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          st.frame = F.airAtk; st.oy = -6; st.rot = dragon ? 0.22 : 0.15;
          st.slamAura = 1; st.slashKind = 'slam'; st.slashP = t;
        } else {
          const k = clamp((t - 0.42) / 0.58, 0, 1);
          st.frame = k < 0.72 ? F.atk3 : F.idle0;
          st.sy = lerp(0.90, 1.0, easeOutCubic(k)); st.sx = lerp(1.08, 1.0, easeOutCubic(k));
          st.oy = lerp(4, 0, easeOut(k)); st.slamAura = Math.max(0, 1 - k * 2.4);
        }
      } else if (action === 'parry') {
        st.frame = F.parry;
        const k = t < 0.14 ? easeOut(t / 0.14) : 1 - clamp((t - 0.64) / 0.36, 0, 1);
        const rec = parryFlash > 0.05 ? parryFlash : 0;
        st.ox = 2 - rec * 7; st.rot = -rec * 0.05;
        st.parryWard = clamp(k + rec * 0.95, 0, 1.5);
      } else if (action === 'iai') {
        if (t < 0.16) {
          const k = easeOut(t / 0.16);
          st.frame = dragon ? F.ult : F.idle0;
          st.ox = -6 * k; st.oy = 2 * k; st.glint = k;
        } else if (t < 0.88) {
          st.frame = F.ult; st.ox = dragon ? 5 : 6;
          st.slashKind = 'iai'; st.slashP = (t - 0.16) / 0.72;
          if (dragon) st.dashLines = 0.48;
        } else {
          const k = (t - 0.88) / 0.12;
          st.frame = F.idle0; st.ox = lerp(5, 0, easeOut(k)); st.sheathGlint = Math.sin(k * Math.PI);
        }
      } else if (action === 'flask') {
        const sip = Math.sin(clamp((t - 0.12) / 0.70, 0, 1) * Math.PI);
        st.frame = F.idle0; st.rot = -0.04 * sip; st.sy = 1 + 0.015 * sip; st.flaskAura = sip;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        st.frame = F.hurt; st.ox = -9 * k; st.rot = -0.09 * k;
      }
      return st;
    }

    _drawPivotedAtlasPart(bc, part, spec, pxAtlas, pyAtlas, rot, sx = 1, sy = 1) {
      const s = spec.scale;
      const dx = -spec.footX * s, dy = -spec.footY * s;
      const dw = spec.cw * s, dh = spec.ch * s;
      const px = dx + pxAtlas * s, py = dy + pyAtlas * s;
      bc.save();
      bc.translate(px, py);
      if (rot) bc.rotate(rot);
      if (sx !== 1 || sy !== 1) bc.scale(sx, sy);
      bc.drawImage(part, -px + dx, -py + dy, dw, dh);
      bc.restore();
    }

    _renderDeadCellsPixelPass() {
      const pw = this.pixW, ph = this.pixH, pc = this.pctx;
      pc.clearRect(0, 0, pw, ph); pc.imageSmoothingEnabled = true; pc.drawImage(this.buf, 0, 0, pw, ph);
      const img = pc.getImageData(0, 0, pw, ph), d = img.data, alphaSnap = new Uint8Array(pw * ph);
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        if (d[i + 3] < 95) { d[i + 3] = 0; alphaSnap[p] = 0; }
        else {
          d[i] = Math.min(255, Math.round(d[i] / 26) * 26);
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
      bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0); bc.clearRect(0, 0, this.W, this.H);
      bc.imageSmoothingEnabled = false; bc.drawImage(this.pixCanvas, 0, 0, this.W, this.H); bc.imageSmoothingEnabled = true;
    }

    // ==================== 变宽弧刃 / 有机爪裂 / 星芒 / 雷弧 / 地阵 / 曲面护盾 ====================
    _drawTaperedRibbonArc(ctx, cx, cy, r, a0, a1, maxW, pal, alpha, flipBulge = 1) {
      const segs = 18, outer = [], inner = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, a = a0 + (a1 - a0) * f;
        const env = Math.pow(Math.sin(f * Math.PI), 0.78) * (0.72 + 0.28 * Math.sin(f * Math.PI * 0.7)), w = maxW * env;
        outer.push([cx + Math.cos(a) * (r + w * (flipBulge > 0 ? 0.72 : 0.28)), cy + Math.sin(a) * (r + w * (flipBulge > 0 ? 0.72 : 0.28))]);
        inner.push([cx + Math.cos(a) * (r - w * (flipBulge > 0 ? 0.28 : 0.72)), cy + Math.sin(a) * (r - w * (flipBulge > 0 ? 0.28 : 0.72))]);
      }
      const trace = (po, pi) => {
        ctx.beginPath(); ctx.moveTo(po[0][0], po[0][1]);
        for (let i = 1; i < po.length; i++) ctx.lineTo(po[i][0], po[i][1]);
        for (let i = pi.length - 1; i >= 0; i--) ctx.lineTo(pi[i][0], pi[i][1]); ctx.closePath();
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
        const f = i / segs, a = a0 + (a1 - a0) * f, env = Math.pow(Math.sin(f * Math.PI), 0.95), w = maxW * 0.24 * env;
        const ro = r + maxW * (flipBulge > 0 ? 0.62 : 0.18) * env;
        eo.push([cx + Math.cos(a) * (ro + w * 0.4), cy + Math.sin(a) * (ro + w * 0.4)]);
        ei.push([cx + Math.cos(a) * (ro - w * 0.8), cy + Math.sin(a) * (ro - w * 0.8)]);
      }
      ctx.fillStyle = pal.slashAccent; trace(eo, ei); ctx.fill();
      const midA = a0 + (a1 - a0) * 0.62;
      ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, r + maxW * 0.85, midA - 0.22, midA + 0.16); ctx.stroke(); ctx.restore();
    }

    _drawOrganicClawSlash(ctx, x1, y1, x2, y2, curveOff, maxW, col, accent, ink, alpha) {
      const segs = 14, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      const pO = [], pI = [], cO = [], cI = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, arch = Math.sin(f * Math.PI) * curveOff + Math.sin(f * Math.PI * 2) * (curveOff * 0.18);
        const bx = x1 + dx * f + nx * arch, by = y1 + dy * f + ny * arch;
        const w = maxW * Math.pow(Math.sin(f * Math.PI), 0.72), cw = w * 0.40;
        pO.push([bx + nx * w, by + ny * w]); pI.push([bx - nx * w, by - ny * w]);
        cO.push([bx + nx * cw, by + ny * cw]); cI.push([bx - nx * cw, by - ny * cw]);
      }
      const fill = (a, b) => {
        ctx.beginPath(); ctx.moveTo(a[0][0], a[0][1]);
        for (let i = 1; i < a.length; i++) ctx.lineTo(a[i][0], a[i][1]);
        for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]); ctx.closePath(); ctx.fill();
      };
      ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = ink; fill(pO, pI);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = col; fill(pO.map((p, i) => [(p[0] + cO[i][0]) * 0.5, (p[1] + cO[i][1]) * 0.5]), pI.map((p, i) => [(p[0] + cI[i][0]) * 0.5, (p[1] + cI[i][1]) * 0.5]));
      ctx.fillStyle = accent; fill(cO, cI); ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol, alpha = 1) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha * 0.42, 0, 1); ctx.fillStyle = haloCol;
      ctx.beginPath(); ctx.arc(x, y, size * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = clamp(alpha, 0, 1); ctx.fillStyle = coreCol;
      ctx.beginPath(); ctx.moveTo(x - size, y); ctx.lineTo(x - 1.6, y - 1.6); ctx.lineTo(x, y - size * 0.72);
      ctx.lineTo(x + 1.6, y - 1.6); ctx.lineTo(x + size, y); ctx.lineTo(x + 1.6, y + 1.6);
      ctx.lineTo(x, y + size * 0.72); ctx.lineTo(x - 1.6, y + 1.6); ctx.closePath(); ctx.fill(); ctx.restore();
    }

    _drawLightningArc(ctx, x1, y1, x2, y2, segs, amp, col, w) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const f = i / segs, j = Math.sin(this.t * 48 + i * 7.1) * amp;
        ctx.lineTo(x1 + dx * f + nx * j, y1 + dy * f + ny * j);
      }
      ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    }

    _drawDragonGroundRune(ctx) {
      ctx.save(); ctx.translate(0, -2); ctx.scale(1, 0.25); ctx.globalCompositeOperation = 'screen';
      const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
      rg.addColorStop(0, 'rgba(196, 86, 255, 0.26)'); rg.addColorStop(0.6, 'rgba(255, 206, 92, 0.10)'); rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(this.t * 0.6); ctx.strokeStyle = 'rgba(216, 128, 255, 0.42)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 224, 128, 0.38)'; ctx.lineWidth = 1.2;
      for (let k = 0; k < 2; k++) { ctx.save(); ctx.rotate((k * Math.PI) / 4); ctx.strokeRect(-30, -30, 60, 60); ctx.restore(); }
      ctx.restore();
    }

    _drawCurvedDragonWard(ctx, x, y, rx, ry, pal, flash, alpha) {
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(alpha, 0, 1);
      const pulse = 1 + Math.sin(this.t * 22) * 0.04 + flash * 0.22;
      const g = ctx.createLinearGradient(x - 10, y - ry, x + 22, y + ry);
      g.addColorStop(0, 'rgba(255, 232, 156, 0)');
      g.addColorStop(0.28, flash > 0.2 ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 218, 128, 0.56)');
      g.addColorStop(0.58, pal.slashCol); g.addColorStop(1, 'rgba(128, 28, 224, 0)');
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
      if (this.transformBurstT > 0) {
        const bp = 1 - this.transformBurstT / 0.48;
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = (1 - bp) * 0.92;
        ctx.strokeStyle = '#d858ff'; ctx.lineWidth = 8 * (1 - bp) + 1.4;
        ctx.beginPath(); ctx.arc(0, -82, 28 + bp * 176, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe280'; ctx.lineWidth = 3.8 * (1 - bp) + 0.8;
        ctx.beginPath(); ctx.arc(0, -82, 16 + bp * 118, 0, Math.PI * 2); ctx.stroke();
        this._drawGlintStar(ctx, 0, -84, 36 * (1 - bp) + 10, '#fffce8', '#d858ff', 1 - bp);
        ctx.restore();
      }
      if (st.dashLines > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const ly = -38 - k * 34, off = ((this.t * 290 + k * 46) % 48);
          ctx.globalAlpha = st.dashLines * 0.42; ctx.strokeStyle = k === 1 ? '#ffe278' : pal.slashCol;
          ctx.lineWidth = k === 1 ? 2.0 : 1.3;
          ctx.beginPath(); ctx.moveTo(-26 - off, ly); ctx.lineTo(-82 - off, ly); ctx.stroke();
        }
        ctx.restore();
      }
      if (st.fallWind > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.fallWind * 0.42;
        ctx.strokeStyle = dragon ? 'rgba(220, 168, 255, 0.78)' : 'rgba(246, 224, 255, 0.68)'; ctx.lineWidth = 1.4;
        for (const [fx, fy, fl] of [[-30, -120, 40], [30, -104, 46], [-12, -150, 34]]) {
          const sh = ((this.t * 360 + fx * 3) % 40) - 20;
          ctx.beginPath(); ctx.moveTo(fx, fy + sh); ctx.lineTo(fx, fy + sh - fl); ctx.stroke();
        }
        ctx.restore();
      }
      if (st.flaskAura > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.flaskAura * 0.76;
        const hg = ctx.createRadialGradient(0, -82, 8, 0, -82, 56);
        hg.addColorStop(0, 'rgba(130, 255, 208, 0.34)'); hg.addColorStop(1, 'rgba(184, 76, 255, 0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -82, 56, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 6; k++) {
          const mx = Math.sin(this.t * 5 + k * 1.9) * 26, my = -18 - ((this.t * 88 + k * 23) % 126);
          ctx.fillStyle = k % 2 === 0 ? '#a4ffd8' : '#ffe38a'; ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (st.slamAura > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.slamAura * 0.78;
        ctx.strokeStyle = pal.slashAccent; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-38, -128); ctx.lineTo(0, -14); ctx.lineTo(38, -128); ctx.stroke(); ctx.restore();
      }
      if (st.parryWard > 0.05) {
        this._drawCurvedDragonWard(ctx, dragon ? 48 : 36, -90, dragon ? 36 : 28, dragon ? 68 : 52, pal, opts.parryFlash || 0, Math.min(1, st.parryWard));
      }
      if (st.glint > 0.05) this._drawGlintStar(ctx, -8 + st.ox, -90 + st.oy, 10 + st.glint * 22, '#fffbe6', pal.slashCol);
      if (st.sheathGlint > 0.05) this._drawGlintStar(ctx, 10 + st.ox, -79 + st.oy, 9 + st.sheathGlint * 18, '#ffffff', '#ffe48f');

      if (!st.slashKind) return;
      const p = clamp(st.slashP, 0, 1), a = Math.sin(p * Math.PI);
      if (st.slashKind === 'slash1') {
        if (dragon) {
          this._drawOrganicClawSlash(ctx, 20 + p * 18, -110, 118 + p * 26, -82, -18, 6.4 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 24 + p * 20, -92,  128 + p * 30, -68, -14, 7.8 * a + 1.5, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 22 + p * 18, -70,  120 + p * 26, -50, -12, 7.0 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 18 + p * 16, -52,  104 + p * 22, -34, -10, 5.4 * a + 1.0, pal.slashCol, pal.slashAccent, pal.ink1, a * 0.9);
          this._drawGlintStar(ctx, 78 + p * 22, -77, 16 * a + 6, '#fffdf0', pal.slashAccent, a);
        } else {
          this._drawTaperedRibbonArc(ctx, 24, -84, 56 + p * 18, -0.92, 0.72, 11 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 38 + p * 16, -84, 30 + p * 12, -1.18, 1.18, 5.8 * a + 1, { ...pal, slashCol: pal.slashAccent }, a * 0.85, 1);
          this._drawGlintStar(ctx, 50 + p * 14, -86, 14 * a + 4, '#ffffff', pal.slashAccent, a);
        }
      } else if (st.slashKind === 'slash2') {
        if (dragon) {
          this._drawTaperedRibbonArc(ctx, 6, -58, 84 + p * 24, -1.65 + p * 0.4, 0.92 + p * 0.25, 19 * a + 3, pal, a * 0.95, 1);
          this._drawLightningArc(ctx, 26, -120, 108 + p * 26, -26, 6, 12, '#ffe888', 2.4 * a + 0.5);
        } else {
          this._drawTaperedRibbonArc(ctx, 20, -76, 62 + p * 14, -1.25, 0.36, 11.5 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 24, -72, 48 + p * 12, -1.05, 0.48, 6.8 * a + 1.2, { ...pal, slashCol: '#ff68a8' }, a * 0.82, -1);
        }
      } else if (st.slashKind === 'slash3') {
        if (dragon) {
          this._drawOrganicClawSlash(ctx, 16, -136, 134 + p * 24, -28, -16, 11 * a + 2, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 16, -30,  134 + p * 24, -134, 16, 11 * a + 2, pal.slashAccent, '#fffef0', pal.ink1, a);
          this._drawGlintStar(ctx, 72 + p * 12, -82, 27 * a + 8, '#ffffff', '#ffe078', a);
        } else {
          this._drawTaperedRibbonArc(ctx, 26, -84, 68 + p * 20, -1.25, 1.15, 13.5 * a + 2, pal, a * 0.94, 1);
          this._drawLightningArc(ctx, 26, -84, 114 + p * 28, -60, 6, 10, '#ffe278', 2.2 * a + 0.4);
          this._drawLightningArc(ctx, 26, -84, 108 + p * 24, -110, 6, 10, pal.slashCol, 2.0 * a + 0.4);
          this._drawGlintStar(ctx, 60 + p * 16, -84, 22 * a + 6, '#ffffff', pal.slashAccent, a);
        }
      } else if (st.slashKind === 'airSlash' || st.slashKind === 'slam') {
        this._drawTaperedRibbonArc(ctx, 14, -58, (dragon ? 72 : 58) + p * 14, -0.42, 1.48, (dragon ? 12.5 : 10) * a + 2, pal, a * 0.92, 1);
      } else if (st.slashKind === 'iai') {
        if (dragon) {
          const len = 256 + p * 192;
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.94;
          const baseX = 36, baseY = -107;
          const g = ctx.createLinearGradient(baseX, baseY, baseX + len, baseY);
          g.addColorStop(0, '#fffce0'); g.addColorStop(0.24, '#e072ff'); g.addColorStop(1, 'rgba(130, 32, 230, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          const steps = 16;
          for (let i = 0; i <= steps; i++) {
            const f = i / steps, w = (10 + f * 33) + Math.sin(this.t * 42 + i * 1.9) * (3 + f * 6);
            if (i === 0) ctx.moveTo(baseX, baseY - w); else ctx.lineTo(baseX + len * f, baseY - w);
          }
          for (let i = steps; i >= 0; i--) {
            const f = i / steps, w = (10 + f * 33) + Math.cos(this.t * 40 + i * 2.1) * (3 + f * 6);
            ctx.lineTo(baseX + len * f, baseY + w);
          }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff9df';
          ctx.beginPath(); ctx.moveTo(baseX, baseY - 5.5); ctx.lineTo(baseX + len * 0.85, baseY - 10.5); ctx.lineTo(baseX + len * 0.85, baseY + 10.5); ctx.lineTo(baseX, baseY + 5.5); ctx.closePath(); ctx.fill();
          for (const ph of [0, Math.PI]) {
            ctx.strokeStyle = ph === 0 ? '#ffe688' : '#e898ff'; ctx.lineWidth = ph === 0 ? 2.5 : 2.1;
            ctx.beginPath();
            for (let i = 0; i <= 22; i++) {
              const f = i / 22, yOff = Math.sin(f * Math.PI * 5 - this.t * 32 + ph) * (10 + f * 23);
              if (i === 0) ctx.moveTo(baseX + 2, baseY + yOff); else ctx.lineTo(baseX + 2 + len * f * 0.92, baseY + yOff);
            }
            ctx.stroke();
          }
          ctx.strokeStyle = '#ffe89a'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(baseX + 4, baseY, 9.5, 25 + p * 12, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else {
          this._drawTaperedRibbonArc(ctx, 22, -86, 46 + p * 46, -Math.PI, Math.PI * 0.9, 11 * a + 2, pal, a * 0.92, 1);
          this._drawGlintStar(ctx, 22, -86, 27 * a + 8, '#ffffff', '#ffe280', a);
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
      const time = opts.time || this.t;

      // 0) 在角色图层之前绘制世界空间 Verlet 绯红腰带与赛璐璐尖尾紫发锁（严格隐藏锚点，零穿帮压翼！）
      if (!opts.preview && isReady) {
        this._drawWorldBackChains(ctx);
      }

      const bc = this.bctx;
      bc.setTransform(1, 0, 0, 1, 0, 0);
      bc.clearRect(0, 0, this.buf.width, this.buf.height);
      bc.save();
      bc.scale(this.DPR, this.DPR);
      bc.translate(this.AX + st.ox, this.AY + st.oy);
      if (st.rot) bc.rotate(st.rot);
      bc.scale(st.sx * (opts.squashX || 1), st.sy * (opts.squashY || 1));

      if (isReady) {
        bc.imageSmoothingEnabled = true;
        bc.imageSmoothingQuality = 'high';
        const useLiveIdle = (action === 'idle' && st.frame === F.idle0 && (st.stopT || 0) <= 0.01 && (st.landT || 0) <= 0.01);

        if (useLiveIdle && !dragon && this.humanIdleParts) {
          // 人态 60FPS 零裂痕羽化双段 S 弯高马尾待机！
          const hp = this.humanIdleParts;
          const r1 = Math.sin(time * 2.5) * 0.052;
          const r2 = Math.sin(time * 2.5 - 1.1) * 0.072;
          const s = spec.scale, dx = -spec.footX * s, dy = -spec.footY * s;
          const dw = spec.cw * s, dh = spec.ch * s;
          const kx = dx + 198 * s, ky = dy + 92 * s;
          const mx = (176 - 198) * s, my = (146 - 92) * s;

          bc.save();
          bc.translate(kx, ky);
          bc.rotate(r1);
          bc.drawImage(hp.tailRoot, -kx + dx, -ky + dy, dw, dh);
          bc.translate(mx, my);
          bc.rotate(r2);
          bc.drawImage(hp.tailTip, -kx - mx + dx, -ky - my + dy, dw, dh);
          bc.restore();

          bc.drawImage(hp.core, dx, dy, dw, dh);
        } else if (useLiveIdle && dragon && this.dragonIdleParts) {
          // 真龙 60FPS 零裂痕呼吸双翼 + 轻柔摆尾待机！
          const dp = this.dragonIdleParts;
          const br = Math.sin(time * 2.1);
          const wingRot = br * 0.055;
          const wingSc  = 1 + br * 0.025;
          const tailRot = Math.sin(time * 1.9 - 0.8) * 0.065;

          this._drawPivotedAtlasPart(bc, dp.wingL, spec, 236, 186, -wingRot, wingSc, wingSc);
          this._drawPivotedAtlasPart(bc, dp.wingR, spec, 296, 184,  wingRot, wingSc, wingSc);
          this._drawPivotedAtlasPart(bc, dp.tail,  spec, 226, 314,  tailRot, 1, 1);

          const s = spec.scale;
          bc.drawImage(dp.core, -spec.footX * s, -spec.footY * s, spec.cw * s, spec.ch * s);
        } else {
          // 非待机动作：100% 完整单 Pass 手绘整图（绝不切腿、绝无拼接痕迹！）
          const col = st.frame % spec.cols, row = Math.floor(st.frame / spec.cols);
          bc.drawImage(atlas, col * spec.cw, row * spec.ch, spec.cw, spec.ch, -spec.footX * spec.scale, -spec.footY * spec.scale, spec.cw * spec.scale, spec.ch * spec.scale);
        }

        // 自然周期弧形眨眼（告别粗糙矩形 fillRect，贴合肤色软遮罩 + 柔和微翘闭眼弯睫！）
        if (st.frame === F.idle0) {
          const cyc = time % 4.1;
          if (cyc > 3.98) {
            const ep = dragon ? EYES.dragon : EYES.human;
            const lw = ep.w * 0.5;
            bc.save();
            bc.fillStyle = ep.skin;
            bc.beginPath();
            bc.ellipse(ep.x - lw * 0.48, ep.y, lw * 0.54, 2.35, 0, 0, Math.PI * 2);
            bc.ellipse(ep.x + lw * 0.46, ep.y - 0.25, lw * 0.46, 2.25, 0, 0, Math.PI * 2);
            bc.fill();
            bc.strokeStyle = '#240c1e';
            bc.lineWidth = 1.25;
            bc.lineCap = 'round';
            bc.beginPath();
            bc.moveTo(ep.x - lw * 0.92, ep.y - 0.35);
            bc.quadraticCurveTo(ep.x - lw * 0.48, ep.y + 1.35, ep.x - lw * 0.06, ep.y + 0.10);
            bc.moveTo(ep.x + lw * 0.10, ep.y - 0.10);
            bc.quadraticCurveTo(ep.x + lw * 0.46, ep.y + 1.15, ep.x + lw * 0.84, ep.y - 0.45);
            bc.stroke();
            bc.restore();
          }
        }
      } else {
        bc.fillStyle = '#5a2ca0'; bc.beginPath(); bc.ellipse(0, -72, 28, 66, 0, 0, Math.PI * 2); bc.fill();
      }
      bc.restore();

      // 红月顶缘高光 + 暖灯笼渐变 + 脚底接地 AO
      if (opts.palaceLighting && isReady) {
        const warm = opts.lanternWarmth || 0;
        bc.save(); bc.scale(this.DPR, this.DPR); bc.globalCompositeOperation = 'source-atop';
        const lg = bc.createLinearGradient(0, 22, 0, this.AY);
        lg.addColorStop(0,    'rgba(255, 146, 192, ' + (0.09 + warm * 0.05) + ')');
        lg.addColorStop(0.50, 'rgba(30, 12, 36, 0.00)');
        lg.addColorStop(0.84, 'rgba(18, 8, 28, 0.11)');
        lg.addColorStop(1,    'rgba(10, 4, 18, 0.24)');
        bc.fillStyle = lg; bc.fillRect(0, 0, this.W, this.H);
        if (warm > 0.06) {
          const wg = bc.createRadialGradient(this.AX + 14, this.AY - 96, 8, this.AX, this.AY - 80, 142);
          wg.addColorStop(0, 'rgba(255, 200, 118, ' + (warm * 0.15) + ')'); wg.addColorStop(1, 'rgba(255, 132, 56, 0)');
          bc.fillStyle = wg; bc.fillRect(0, 0, this.W, this.H);
        }
        bc.restore();
      }

      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.save(); bc.scale(this.DPR, this.DPR); bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.54) + ')' : 'rgba(255, 92, 118, ' + (hf * 0.58) + ')';
        bc.fillRect(0, 0, this.W, this.H); bc.restore();
      }

      if (this.renderStyle === 'deadcells' && isReady) this._renderDeadCellsPixelPass();

      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(facing, 1);

      if (dragon) this._drawDragonGroundRune(ctx);

      if (st.dragonStep > 0.04) {
        const lp = st.dragonStep, rad = 24 + (1 - lp) * 34;
        ctx.save(); ctx.translate(0, -6); ctx.scale(1, 0.34); ctx.rotate((1 - lp) * 1.5);
        ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = lp * 0.88;
        for (let k = 0; k < 8; k++) {
          ctx.save(); ctx.rotate((k / 8) * Math.PI * 2);
          ctx.fillStyle = k % 2 === 0 ? '#b84cff' : '#ffe38a';
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(6, -rad * 0.65, 0, -rad); ctx.quadraticCurveTo(-6, -rad * 0.65, 0, -4); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      const mp = this.morphT / 0.30;
      if (mp > 0.01) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = mp * 0.85;
        const sc = 1 + (1 - mp) * 0.14; ctx.scale(sc, sc);
        ctx.drawImage(this.prevBuf, -this.AX, -this.AY, this.W, this.H); ctx.restore();
      }

      if (this.renderStyle === 'deadcells') ctx.imageSmoothingEnabled = false;
      if (mp > 0.01) {
        ctx.save(); ctx.globalAlpha = 1 - mp * 0.55;
        const scIn = 0.94 + (1 - mp) * 0.06; ctx.scale(scIn, scIn);
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H); ctx.restore();
      } else {
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      }
      ctx.imageSmoothingEnabled = true;

      if (dragon) {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < this.embers.length; i++) {
          const e = this.embers[i], prog = (time * e.spd + e.phase) % 1;
          ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.55; ctx.fillStyle = i % 2 === 0 ? '#e078ff' : '#ffe278';
          ctx.beginPath(); ctx.arc(Math.sin(time * 2.1 + e.phase * 4) * e.rx, -18 - prog * 150, e.sz, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      this._drawBodyVfx(ctx, st, pal, opts);

      if (this.sealFlash.t > 0.01) {
        const sf = clamp(this.sealFlash.t / 0.44, 0, 1), sc = 0.80 + (1 - sf) * 0.46;
        ctx.save(); ctx.scale(facing, 1); ctx.translate(facing * -44, -120 - (1 - sf) * 14); ctx.scale(sc, sc);
        ctx.globalAlpha = Math.sin(sf * Math.PI * 0.85); ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = this.sealFlash.col; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = this.sealFlash.col; ctx.font = '900 25px "Noto Serif SC", Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(this.sealFlash.ch, 0, 1);
        ctx.restore();
      }
      ctx.restore();
      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    drawFloorReflection(ctx, x, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 165) return;
      const alpha = (1 - dist / 165) * (this.dragonForm ? 0.24 : 0.17);
      ctx.save(); ctx.beginPath(); ctx.rect(x - 175, floorY, 350, 72); ctx.clip();
      ctx.translate(x, floorY + 2); ctx.scale(facing < 0 ? -1 : 1, -0.32);
      ctx.globalAlpha = alpha; ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.restore();
    }
  }

  global.ZiyuanRig = Ziyuan2DRig;
  global.Ziyuan2DRig = Ziyuan2DRig;
})(window);