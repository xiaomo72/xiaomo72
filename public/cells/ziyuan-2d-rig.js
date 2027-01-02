/* ============================================================================
 * 血月轮回 · 紫苑（Ziyuan）双形态无兵器龙躯淬炼渲染引擎 (2d-r52)
 * - 100% 独立于绯月刀弧体系的东方龙裔体术与毁灭紫渊真龙威压 VFX
 * - 真龙威严体格 (scale 0.595 ≈ 175px 屏高) + 活体动态星渊龙翼虚影 + 古龙八芒符文阵
 * - 人形态定期自然眨眼、掌心龙气微旋、4 帧丝滑疾跑、朱汐宫纯净夜景压光
 * - 双套 4×4（16 帧）高精度去白边透明图集，全程零 ctx.shadowBlur，稳定 60FPS
 * ========================================================================== */
(function (global) {
  'use strict';

  const HUMAN  = { cols: 4, cw: 360, ch: 340, footX: 180, footY: 326, scale: 0.56 };
  const DRAGON = { cols: 4, cw: 420, ch: 380, footX: 210, footY: 362, scale: 0.595 };

  // 4×4 统一帧位映射（全部 3/4 朝右视角）：
  // Row 0: 0 idle0, 1 idle1, 2 jump, 3 fall
  // Row 1: 4 run0, 5 run1, 6 run2, 7 run3
  // Row 2: 8 dash, 9 atk1, 10 atk2, 11 atk3
  // Row 3: 12 airAtk, 13 ult, 14 parry, 15 hurt
  const F = {
    idle0: 0, idle1: 1, jump: 2, fall: 3,
    run0: 4, run1: 5, run2: 6, run3: 7,
    dash: 8, atk1: 9, atk2: 10, atk3: 11,
    airAtk: 12, ult: 13, parry: 14, hurt: 15,
  };

  // 4 种纯身体强化共鸣部位配色（底层复用槽位 ID：katana/dual/scythe/spear）
  const ASPECT_PALETTES = {
    katana: {
      id: 'katana', ch: '爪', name: '龙爪·裂魂',
      core: '#b83df2', edge: '#f5beff', glow: '#b44cff', accent: '#ffd466',
      ink1: 'rgba(34, 6, 58, 0.86)', ink2: 'rgba(148, 42, 214, 0.94)',
      afterimage: '#a03ce8', slashCol: '#c452ff', slashAccent: '#ffd878',
    },
    dual: {
      id: 'dual', ch: '尾', name: '龙尾·碎岳',
      core: '#e89020', edge: '#fff0a8', glow: '#ffaa38', accent: '#d878ff',
      ink1: 'rgba(52, 22, 6, 0.86)', ink2: 'rgba(196, 104, 22, 0.94)',
      afterimage: '#d48224', slashCol: '#ffb444', slashAccent: '#e288ff',
    },
    scythe: {
      id: 'scythe', ch: '翼', name: '龙翼·御空',
      core: '#6c52f5', edge: '#b8f0ff', glow: '#7c88ff', accent: '#ffd88a',
      ink1: 'rgba(16, 12, 54, 0.86)', ink2: 'rgba(84, 62, 218, 0.94)',
      afterimage: '#6454f5', slashCol: '#8ca0ff', slashAccent: '#b8f4ff',
    },
    spear: {
      id: 'spear', ch: '鳞', name: '逆鳞·焚渊',
      core: '#d42670', edge: '#ffadc8', glow: '#ff3c88', accent: '#ffe078',
      ink1: 'rgba(52, 6, 32, 0.86)', ink2: 'rgba(188, 32, 94, 0.94)',
      afterimage: '#d43276', slashCol: '#ff4e94', slashAccent: '#ffe280',
    },
  };

  const VFX_THEMES = {
    crimson: { id: 'crimson', afterimage: '#a83ce8', slashCol: '#c452ff', slashAccent: '#ffd878', core: '#b43df2', edge: '#f5beff', glow: '#c452ff' },
    violet:  { id: 'violet',  afterimage: '#8f34e8', slashCol: '#a64dff', slashAccent: '#7cf5ff', core: '#8f34e8', edge: '#c688ff', glow: '#7cf5ff' },
    solar:   { id: 'solar',   afterimage: '#d98a1e', slashCol: '#ffb838', slashAccent: '#fff0a0', core: '#e89624', edge: '#ffe888', glow: '#ffae38' },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  class Ziyuan2DRig {
    constructor() {
      // 扩大离屏缓冲以完整容纳 0.595 威严体格真龙展翼/甩尾/龙息
      this.W = 264;
      this.H = 240;
      this.AX = 132;
      this.AY = 222;
      this.DPR = 2;

      this.buf = document.createElement('canvas');
      this.buf.width = this.W * this.DPR;
      this.buf.height = this.H * this.DPR;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = 'high';

      this.pixW = 112;
      this.pixH = 102;
      this.pixCanvas = document.createElement('canvas');
      this.pixCanvas.width = this.pixW;
      this.pixCanvas.height = this.pixH;
      this.pctx = this.pixCanvas.getContext('2d', { willReadFrequently: true });

      this.renderStyle = 'hd2d';
      this.vfxTheme = 'crimson';
      this.weaponStyle = 'katana';
      this.dragonForm = false;
      this.transformBurstT = 0;
      this.sealFlash = { t: 0, ch: '爪', col: '#c452ff' };
      this.gliding = false;
      this.breathing = false;
      this.t = 0;

      // 真龙周身浮升火星种子（纯计算无 GC）
      this.embers = Array.from({ length: 7 }, (_, i) => ({
        phase: i * 0.93,
        rx: 22 + (i % 3) * 14,
        spd: 0.72 + (i % 4) * 0.14,
        sz: 1.9 + (i % 2) * 1.1,
      }));

      this.humanAtlas = new Image();
      this.humanAtlas.decoding = 'async';
      this.humanReady = false;
      this.humanAtlas.onload = () => { this.humanReady = true; };
      this.humanAtlas.src = './assets/ziyuan-human-atlas.png?v=2d52';

      this.dragonAtlas = new Image();
      this.dragonAtlas.decoding = 'async';
      this.dragonReady = false;
      this.dragonAtlas.onload = () => { this.dragonReady = true; };
      this.dragonAtlas.src = './assets/ziyuan-dragon-atlas.png?v=2d52';

      this.curState = { frame: F.idle0, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1, action: 'idle', u: 0 };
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
      if (next !== this.dragonForm && withBurst) this.transformBurstT = 0.50;
      this.dragonForm = next;
    }
    getVfxPalette() {
      const asp = ASPECT_PALETTES[this.weaponStyle] || ASPECT_PALETTES.katana;
      if (this.dragonForm) return { ...asp, slashAccent: '#ffe278', afterimage: '#9c36f0' };
      return asp;
    }
    _getWeaponPalette() { return this.getVfxPalette(); }
    resetPhysics() { this.transformBurstT = 0; }

    updatePhysics(x, y, facing, vx, vy, action, u, dt, time, opts = {}) {
      this.t = time || (this.t + dt);
      if (this.transformBurstT > 0) this.transformBurstT = Math.max(0, this.transformBurstT - dt);
      if (this.sealFlash.t > 0) this.sealFlash.t = Math.max(0, this.sealFlash.t - dt);
      this.gliding = !!(this.dragonForm && opts.gliding);
      this.breathing = !!(action === 'iai' && this.dragonForm);
    }

    _evalFrame(action, u, opts = {}) {
      const dragon = this.dragonForm;
      let frame = F.idle0;
      let ox = 0, oy = 0, rot = opts.slopeAng || 0, sx = 1, sy = 1;
      const breathe = Math.sin(this.t * (dragon ? 2.5 : 2.2));
      const uC = clamp(u || 0, 0, 1);

      if (action === 'run') {
        const ph = (uC * 4) % 4;
        const idx = Math.floor(ph);
        frame = idx === 0 ? F.run0 : idx === 1 ? F.run1 : idx === 2 ? F.run2 : F.run3;
        oy = -Math.abs(Math.sin(ph * Math.PI * 0.5)) * (dragon ? 6.0 : 3.8);
        rot += dragon ? 0.065 : 0.035;
      } else if (action === 'jump') {
        if (this.gliding) {
          frame = F.fall;
          oy = Math.sin(this.t * 6.2) * 4.0;
          rot = 0.08;
          sx = 1.04; sy = 0.98;
        } else if ((opts.vy || 0) > 60) {
          frame = F.fall;
          rot = dragon ? 0.05 : 0;
        } else {
          frame = F.jump;
          if ((opts.vy || 0) < -260) { sx = 0.96; sy = 1.05; }
        }
      } else if (action === 'wall') {
        frame = F.fall; rot = -0.08;
      } else if (action === 'roll') {
        frame = F.dash; oy = 2; sx = 1.10; sy = 0.91;
      } else if (action === 'slash1') {
        frame = F.atk1; ox = Math.sin(uC * Math.PI) * (dragon ? 12 : 9);
      } else if (action === 'slash2') {
        frame = F.atk2; ox = Math.sin(uC * Math.PI) * (dragon ? 14 : 8);
      } else if (action === 'slash3') {
        frame = F.atk3; ox = Math.sin(uC * Math.PI) * (dragon ? 16 : 11); sx = 1.05; sy = 0.96;
      } else if (action === 'airSlash') {
        frame = F.airAtk; rot = dragon ? 0.10 : 0.05;
      } else if (action === 'slam') {
        frame = F.airAtk; oy = -3; rot = dragon ? 0.22 : 0.15; sx = 0.93; sy = 1.08;
      } else if (action === 'iai') {
        frame = F.ult; ox = dragon ? 5 : 6; sx = 1.05; sy = 0.98;
      } else if (action === 'parry') {
        frame = F.parry; ox = 2;
      } else if (action === 'hurt') {
        frame = F.hurt; ox = -7; rot = -0.06;
      } else if (action === 'flask') {
        frame = F.idle1; sy = 1 + breathe * 0.014;
      } else {
        frame = breathe > 0.22 ? F.idle1 : F.idle0;
        sy = 1 + breathe * (dragon ? 0.016 : 0.012);
        sx = 1 - breathe * (dragon ? 0.008 : 0.006);
      }

      if ((opts.landT || 0) > 0) {
        const lp = clamp(opts.landT / 0.12, 0, 1);
        sx *= 1 + lp * 0.07; sy *= 1 - lp * 0.08;
      }
      if ((opts.turnT || 0) > 0) sx *= 1 - clamp(opts.turnT / 0.12, 0, 1) * 0.08;
      if ((opts.startT || 0) > 0) rot += clamp(opts.startT / 0.10, 0, 1) * 0.08;
      if ((opts.stopT || 0) > 0) rot -= clamp(opts.stopT / 0.11, 0, 1) * 0.07;
      return { frame, ox, oy, rot, sx, sy };
    }

    // 真龙活体星渊双翼虚影（随呼吸、奔跑、跳跃、滑翔实时扇动收拢，零 shadowBlur！）
    _drawLivingDragonWings(ctx, action, pal) {
      const t = this.t;
      let spread = 1.0, flap = Math.sin(t * 2.8) * 0.08, sweepBack = 0.0, alpha = 0.34;
      if (this.gliding) { spread = 1.28; flap = Math.sin(t * 5.2) * 0.06; sweepBack = -0.14; alpha = 0.50; }
      else if (action === 'jump') { spread = 1.18; flap = Math.sin(t * 14.0) * 0.24; alpha = 0.44; }
      else if (action === 'run' || action === 'roll') { spread = 0.90; sweepBack = -0.34; flap = Math.sin(t * 11.0) * 0.10; alpha = 0.30; }
      else if (action === 'iai') { spread = 1.32; flap = Math.sin(t * 16.0) * 0.08; alpha = 0.56; }
      else if (action === 'slash1' || action === 'slash2' || action === 'slash3') { spread = 1.16; flap = 0.14; alpha = 0.46; }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(-12, -104);
      for (const side of [-1, 1]) {
        ctx.save();
        const isBack = side === 1;
        ctx.globalAlpha = isBack ? alpha * 0.65 : alpha;
        ctx.rotate((side < 0 ? (-0.28 + sweepBack - flap) : (0.18 + sweepBack * 0.6 + flap * 0.7)));
        const ws = (isBack ? 0.86 : 1.0) * spread;
        ctx.scale(side < 0 ? ws : -ws * 0.82, ws);

        // 渐变紫金能量膜翼
        const wg = ctx.createLinearGradient(0, 0, -96, -34);
        wg.addColorStop(0, 'rgba(210, 108, 255, 0.75)');
        wg.addColorStop(0.55, 'rgba(132, 52, 232, 0.42)');
        wg.addColorStop(1, 'rgba(255, 224, 128, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.quadraticCurveTo(-34, -56, -98, -46);
        ctx.quadraticCurveTo(-74, -18, -86, 12);
        ctx.quadraticCurveTo(-56, 2, -52, 28);
        ctx.quadraticCurveTo(-28, 12, -18, 34);
        ctx.quadraticCurveTo(-6, 18, 0, 4);
        ctx.closePath();
        ctx.fill();

        // 鎏金能量翼骨脉络
        ctx.strokeStyle = pal.slashAccent || '#ffe278';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 4); ctx.quadraticCurveTo(-34, -52, -94, -44);
        ctx.moveTo(-28, -22); ctx.lineTo(-82, 8);
        ctx.moveTo(-22, -10); ctx.lineTo(-50, 24);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // 古龙八芒星符文地阵（真龙脚底低透视旋转）
    _drawDragonGroundRune(ctx, pal) {
      const t = this.t;
      ctx.save();
      ctx.translate(0, -3);
      ctx.scale(1, 0.28);
      ctx.globalCompositeOperation = 'screen';

      // 外环呼吸光晕
      const rg = ctx.createRadialGradient(0, 0, 6, 0, 0, 68);
      rg.addColorStop(0, 'rgba(208, 92, 255, 0.36)');
      rg.addColorStop(0.55, 'rgba(255, 206, 92, 0.16)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill();

      // 旋转古龙八芒星符印
      ctx.rotate(t * 0.72);
      ctx.strokeStyle = 'rgba(220, 128, 255, 0.62)';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 224, 128, 0.56)';
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 4);
        ctx.strokeRect(-33, -33, 66, 66);
        ctx.restore();
      }
      ctx.restore();
    }

    // 锯齿紫金龙雷电弧辅助绘制（纯 Canvas 折线，零 shadowBlur）
    _drawLightningArc(ctx, x1, y1, x2, y2, segs, amp, col, w) {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        const j = Math.sin(this.t * 46 + i * 7.3) * amp;
        ctx.lineTo(x1 + dx * f + nx * j, y1 + dy * f + ny * j);
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    // 旋转六边形龙鳞八卦盾
    _drawHexShield(ctx, cx, cy, r, rot, col, accent, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        if (i === 0) ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
        else ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      }
      ctx.closePath(); ctx.stroke();
      ctx.restore();
    }

    // 100% 独立于绯月的无兵器体术 / 毁灭真龙威压特效
    _drawBodyVfx(ctx, action, u, pal) {
      const dragon = this.dragonForm;
      const uc = clamp(u || 0, 0, 1);

      // 化龙爆发瞬间紫金古龙阵冲击
      if (this.transformBurstT > 0) {
        const bp = 1 - this.transformBurstT / 0.50;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = (1 - bp) * 0.94;
        ctx.strokeStyle = '#d858ff';
        ctx.lineWidth = 8 * (1 - bp) + 1.5;
        ctx.beginPath(); ctx.arc(0, -76, 30 + bp * 175, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe078';
        ctx.lineWidth = 4 * (1 - bp) + 1;
        ctx.beginPath(); ctx.arc(0, -76, 18 + bp * 118, 0, Math.PI * 2); ctx.stroke();
        this._drawHexShield(ctx, 0, -76, 32 + bp * 110, bp * 2.2, '#e280ff', '#fff0a8', (1 - bp) * 0.85);
        ctx.restore();
      }

      // 真龙高速奔跑翼风气流丝线
      if (dragon && (action === 'run' || action === 'roll')) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const ly = -38 - k * 34;
          const off = ((this.t * 280 + k * 44) % 48);
          ctx.globalAlpha = 0.42;
          ctx.strokeStyle = k === 1 ? '#ffe278' : '#c858ff';
          ctx.lineWidth = k === 1 ? 2.2 : 1.5;
          ctx.beginPath(); ctx.moveTo(-24 - off, ly); ctx.lineTo(-78 - off, ly); ctx.stroke();
        }
        ctx.restore();
      }

      // 人形态掌心淡淡紫金龙气旋（待机/行走细节）
      if (!dragon && (action === 'idle' || action === 'flask')) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.55 + Math.sin(this.t * 5) * 0.2;
        const px = 28, py = -74;
        const pg = ctx.createRadialGradient(px, py, 1, px, py, 14);
        pg.addColorStop(0, '#fff2bc'); pg.addColorStop(0.45, '#c458ff'); pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (action === 'slash1' && uc >= 0.14 && uc <= 0.74) {
        const p = (uc - 0.14) / 0.60;
        const a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙一击：4 道非对称大幅度紫黑空间爪裂 + 亮金爪尖
          ctx.save(); ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) {
            const ox = 20 + p * 28 + (i % 2) * 8;
            const oy = -112 + i * 20;
            const len = 72 + (i === 1 || i === 2 ? 24 : 0);
            ctx.globalAlpha = a * 0.88;
            ctx.strokeStyle = pal.ink1; ctx.lineWidth = 9.5;
            ctx.beginPath(); ctx.moveTo(ox - 6, oy + 12); ctx.quadraticCurveTo(ox + len * 0.48, oy - 22, ox + len, oy + 6); ctx.stroke();
            ctx.globalCompositeOperation = 'screen';
            ctx.strokeStyle = i % 2 === 0 ? pal.slashCol : pal.slashAccent; ctx.lineWidth = 4.4;
            ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          }
          ctx.restore();
        } else {
          // 人形态一击：掌心喷涌紫金龙气冲击锥 + 旋转八角气环
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.90;
          const cg = ctx.createLinearGradient(22, -80, 96 + p * 38, -80);
          cg.addColorStop(0, '#fff4c8'); cg.addColorStop(0.35, pal.slashCol); cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.moveTo(22, -88); ctx.lineTo(96 + p * 38, -110); ctx.lineTo(96 + p * 38, -50); ctx.lineTo(22, -72); ctx.closePath(); ctx.fill();
          this._drawHexShield(ctx, 42 + p * 18, -80, 18 + p * 16, p * 2.4, pal.slashCol, pal.slashAccent, a * 0.85);
          ctx.restore();
        }
      } else if (action === 'slash2' && uc >= 0.14 && uc <= 0.74) {
        const p = (uc - 0.14) / 0.60;
        const a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙二击：超宽厚重紫金雷纹巨尾横扫波 + 锯齿紫电弧
          ctx.save(); ctx.globalAlpha = a * 0.92;
          ctx.strokeStyle = pal.ink1; ctx.lineWidth = 22 * a + 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(4, -56, 86 + p * 26, -1.18 + p * 0.35, 0.82 + p * 0.2); ctx.stroke();
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = pal.slashCol; ctx.lineWidth = 12 * a + 2; ctx.stroke();
          ctx.strokeStyle = pal.slashAccent; ctx.lineWidth = 4.5 * a + 1; ctx.stroke();
          this._drawLightningArc(ctx, 20, -108, 98 + p * 24, -22, 6, 12, '#ffe888', 2.4 * a + 0.6);
          ctx.restore();
        } else {
          // 人形态二击：赤紫双股旋风腿风气带
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.88; ctx.lineCap = 'round';
          for (let k = 0; k < 2; k++) {
            ctx.strokeStyle = k === 0 ? pal.slashCol : '#ff68a8';
            ctx.lineWidth = (8.5 - k * 2.5) * a + 1.5;
            ctx.beginPath();
            ctx.moveTo(8, -42 + k * 12);
            ctx.bezierCurveTo(36, -104, 78 + p * 22, -138, 108 + p * 28, -98 - k * 16);
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (action === 'slash3' && uc >= 0.18 && uc <= 0.82) {
        const p = (uc - 0.18) / 0.64;
        const a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙三击：巨大 X 形双爪交叉裂空 + 爆裂紫雷环
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.94; ctx.lineCap = 'round';
          for (const dir of [-1, 1]) {
            ctx.strokeStyle = pal.ink1; ctx.lineWidth = 12;
            ctx.beginPath(); ctx.moveTo(10, -78 - dir * 54); ctx.lineTo(118 + p * 24, -78 + dir * 54); ctx.stroke();
            ctx.strokeStyle = dir < 0 ? pal.slashCol : pal.slashAccent; ctx.lineWidth = 5.4; ctx.stroke();
          }
          this._drawLightningArc(ctx, 20, -120, 118, -32, 7, 14, '#e898ff', 2.8 * a + 0.6);
          ctx.strokeStyle = '#ffe078'; ctx.lineWidth = 3.2 * a + 1;
          ctx.beginPath(); ctx.arc(62, -78, 22 + p * 68, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else {
          // 人形态三击：双层紫金龙莲爆气冲击环 + 碎空紫电丝
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.92;
          this._drawHexShield(ctx, 48 + p * 24, -78, 26 + p * 54, p * 1.8, pal.slashCol, pal.slashAccent, a);
          this._drawLightningArc(ctx, 24, -78, 108 + p * 28, -56, 6, 10, '#ffe278', 2.2 * a + 0.5);
          this._drawLightningArc(ctx, 24, -78, 102 + p * 24, -104, 6, 10, pal.slashCol, 2.2 * a + 0.5);
          ctx.restore();
        }
      } else if ((action === 'airSlash' || action === 'slam') && uc >= 0.12 && uc <= 0.80) {
        const p = (uc - 0.12) / 0.68;
        const a = Math.sin(p * Math.PI);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.90;
        const g = ctx.createLinearGradient(-10, -135, 58, -14);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, pal.slashCol); g.addColorStop(1, '#fff4c8');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(46, -18); ctx.lineTo(14, -118); ctx.lineTo(66, -118); ctx.closePath(); ctx.fill();
        this._drawLightningArc(ctx, 4, -124, 52, -16, 5, 8, '#ffe278', 2.2);
        ctx.restore();
      } else if (action === 'parry') {
        const a = 0.78 + Math.sin(this.t * 22) * 0.14;
        this._drawHexShield(ctx, 18, -82, dragon ? 64 : 46, this.t * 1.8, pal.slashCol, '#ffe078', a);
        this._drawHexShield(ctx, 18, -82, dragon ? 50 : 34, -this.t * 2.4, '#ffe078', '#fff8e0', a * 0.75);
      } else if (action === 'iai' && uc >= 0.14 && uc <= 0.90) {
        const p = clamp((uc - 0.14) / 0.76, 0, 1);
        const a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙终结技：龙口旋转聚能环 + 三层贯穿紫金吐息光柱 + 螺旋雷弧
          const len = 220 + p * 180;
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.94;
          this._drawHexShield(ctx, 36, -104, 24 + Math.sin(p * Math.PI) * 20, this.t * 6.5, '#d858ff', '#fff4b8', a);
          const g = ctx.createLinearGradient(32, -104, 32 + len, -104);
          g.addColorStop(0, '#fffce0'); g.addColorStop(0.24, '#e276ff'); g.addColorStop(1, 'rgba(130, 32, 230, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(32, -118); ctx.lineTo(32 + len, -142); ctx.lineTo(32 + len, -66); ctx.lineTo(32, -90); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff9df';
          ctx.beginPath(); ctx.moveTo(32, -108); ctx.lineTo(32 + len * 0.85, -112); ctx.lineTo(32 + len * 0.85, -96); ctx.lineTo(32, -100); ctx.closePath(); ctx.fill();
          this._drawLightningArc(ctx, 36, -104, 32 + len * 0.9, -104, 8, 18, '#ffe278', 2.6);
          ctx.restore();
        } else {
          // 人形态万龙朝宗：古龙紫霄法阵 + 紫金龙魂流
          this._drawHexShield(ctx, 20, -82, 28 + p * 74, p * 3.0, pal.slashCol, '#ffe280', a * 0.92);
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.82;
          ctx.strokeStyle = '#ffe078'; ctx.lineWidth = 3.0;
          ctx.beginPath(); ctx.arc(20, -82, 18 + p * 54, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      }
    }

    draw(ctx, x, y, facing, action, u, opts = {}) {
      const dragon = this.dragonForm;
      const spec = dragon ? DRAGON : HUMAN;
      const atlas = dragon ? this.dragonAtlas : this.humanAtlas;
      const isReady = dragon ? this.dragonReady : this.humanReady;
      const pal = this.getVfxPalette();
      const st = this._evalFrame(action, u, opts);
      this.curState = { ...st, action, u };

      // 离屏绘制本体（兼容 addAfterimage）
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
        const dw = spec.cw * spec.scale, dh = spec.ch * spec.scale;
        const dx = -spec.footX * spec.scale, dy = -spec.footY * spec.scale;
        bc.imageSmoothingEnabled = true;
        bc.imageSmoothingQuality = 'high';
        bc.drawImage(atlas, col * spec.cw, row * spec.ch, spec.cw, spec.ch, dx, dy, dw, dh);
      } else {
        bc.fillStyle = dragon ? '#7834c8' : '#3d3078';
        bc.beginPath(); bc.ellipse(0, -68, 26, 62, 0, 0, Math.PI * 2); bc.fill();
      }
      bc.restore();

      // 纯净夜景下半身接地 AO（保持宝蓝/皇家紫与瓷白肤色清透）
      if (opts.palaceLighting && isReady) {
        const warm = opts.lanternWarmth || 0;
        bc.save(); bc.scale(this.DPR, this.DPR);
        bc.globalCompositeOperation = 'source-atop';
        const lg = bc.createLinearGradient(0, 26, 0, this.AY);
        lg.addColorStop(0,    'rgba(255, 168, 186, ' + (0.04 + warm * 0.03) + ')');
        lg.addColorStop(0.55, 'rgba(20, 10, 34, 0.00)');
        lg.addColorStop(0.84, 'rgba(18, 8, 30, 0.12)');
        lg.addColorStop(1,    'rgba(10, 4, 18, 0.26)');
        bc.fillStyle = lg; bc.fillRect(0, 0, this.W, this.H);
        if (warm > 0.08) {
          const wg = bc.createRadialGradient(this.AX + 14, this.AY - 90, 8, this.AX, this.AY - 74, 134);
          wg.addColorStop(0, 'rgba(255, 198, 122, ' + (warm * 0.13) + ')');
          wg.addColorStop(1, 'rgba(255, 140, 68, 0)');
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

      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(facing, 1);

      // 真龙专属：脚底旋转古龙八芒符文阵 + 后方活体动态星渊龙翼虚影
      if (dragon) {
        this._drawDragonGroundRune(ctx, pal);
        this._drawLivingDragonWings(ctx, action, pal);
      }

      if (this.renderStyle === 'deadcells') {
        this.pctx.clearRect(0, 0, this.pixW, this.pixH);
        this.pctx.imageSmoothingEnabled = false;
        this.pctx.drawImage(this.buf, 0, 0, this.pixW, this.pixH);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.pixCanvas, -this.AX, -this.AY, this.W, this.H);
        ctx.imageSmoothingEnabled = true;
      } else {
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      }

      // 真龙周身缓缓升腾的细微紫金龙息火星
      if (dragon) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < this.embers.length; i++) {
          const e = this.embers[i];
          const prog = (this.t * e.spd + e.phase) % 1;
          const ex = Math.sin(this.t * 2.2 + e.phase * 4) * e.rx;
          const ey = -16 - prog * 155;
          ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.72;
          ctx.fillStyle = i % 2 === 0 ? '#e078ff' : '#ffe278';
          ctx.beginPath(); ctx.arc(ex, ey, e.sz, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 叠加 100% 独立的体术 / 毁灭真龙特效
      this._drawBodyVfx(ctx, action, u, pal);

      // 部位强化切换的书法龙印微闪（保持文字正向不镜像）
      if (this.sealFlash.t > 0.01) {
        const sf = clamp(this.sealFlash.t / 0.44, 0, 1);
        const sc = 0.80 + (1 - sf) * 0.46;
        ctx.save();
        ctx.scale(facing, 1);
        ctx.translate(facing * -44, -118 - (1 - sf) * 14);
        ctx.scale(sc, sc);
        ctx.globalAlpha = Math.sin(sf * Math.PI * 0.85);
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = this.sealFlash.col; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = this.sealFlash.col;
        ctx.font = '900 24px "Noto Serif SC", Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.sealFlash.ch, 0, 1);
        ctx.restore();
      }
      ctx.restore();
    }

    drawFloorReflection(ctx, x, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 155) return;
      const alpha = (1 - dist / 155) * (this.dragonForm ? 0.24 : 0.16);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 155, floorY, 310, 66);
      ctx.clip();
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
