/* ============================================================================
 * 血月轮回 · 紫苑（Ziyuan）双形态无兵器龙躯淬炼渲染引擎 (2d-r54)
 * - 切回同源高精度 4×3 成年 6 头身母版，彻底告别旧版 Q 版大头真龙与畸形动作
 * - 双形态同比例同色温暗紫墨线（人屏高 148px / 真龙净高 152px，翼展恢宏达 184px）
 * - 0.30s 电影级「龙魂蜕变」平滑过渡（紫金龙魂剪影交叠淡入）
 * - 真龙薄纱去白底透光还原 + 口前无静态残火，60FPS 螺旋龙息从嘴唇无缝喷发
 * - 全套变宽填充贝塞尔弧刃 & 有机 S 形龙爪裂痕（零 shadowBlur）
 * ========================================================================== */
(function (global) {
  'use strict';

  const HUMAN  = { cols: 4, cw: 420, ch: 380, footX: 210, footY: 358, scale: 0.50 };
  const DRAGON = { cols: 4, cw: 520, ch: 440, footX: 260, footY: 412, scale: 0.50 };

  // 人形态与真龙 4×3 独立帧表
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

      // 用于 0.30s 龙魂蜕变过渡的前一帧快照缓冲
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

      this.embers = Array.from({ length: 6 }, (_, i) => ({
        phase: i * 1.07,
        rx: 20 + (i % 3) * 12,
        spd: 0.66 + (i % 3) * 0.14,
        sz: 1.7 + (i % 2) * 0.9,
      }));

      this.humanAtlas = new Image();
      this.humanAtlas.decoding = 'async';
      this.humanReady = false;
      this.humanAtlas.onload = () => { this.humanReady = true; };
      this.humanAtlas.src = './assets/ziyuan-human-atlas.png?v=2d54';

      this.dragonAtlas = new Image();
      this.dragonAtlas.decoding = 'async';
      this.dragonReady = false;
      this.dragonAtlas.onload = () => { this.dragonReady = true; };
      this.dragonAtlas.src = './assets/ziyuan-dragon-atlas.png?v=2d54';

      this.curState = { frame: FH.idle, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1, action: 'idle', u: 0 };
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
          // 捕获切换前的画面，用于 0.30s 电影级龙魂蜕变淡出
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
    resetPhysics() { this.transformBurstT = 0; this.morphT = 0; }

    updatePhysics(x, y, facing, vx, vy, action, u, dt, time, opts = {}) {
      this.t = time || (this.t + dt);
      if (this.morphT > 0) this.morphT = Math.max(0, this.morphT - dt);
      if (this.transformBurstT > 0) this.transformBurstT = Math.max(0, this.transformBurstT - dt);
      if (this.sealFlash.t > 0) this.sealFlash.t = Math.max(0, this.sealFlash.t - dt);
      this.gliding = !!(this.dragonForm && opts.gliding);
      this.breathing = !!(action === 'iai' && this.dragonForm);
    }

    _evalFrame(action, u, opts = {}) {
      const dragon = this.dragonForm;
      const FM = dragon ? FD : FH;
      let frame = FM.idle;
      let ox = 0, oy = 0, rot = opts.slopeAng || 0, sx = 1, sy = 1;
      const breathe = Math.sin(this.t * (dragon ? 2.1 : 2.3));
      const uC = clamp(u || 0, 0, 1);

      if (action === 'run') {
        // 2 帧大步幅跨步 + 平滑正弦腾空跃动与落地压缩，跑动舒展有重量感
        const ph = (uC * 2) % 2;
        frame = ph < 1 ? FM.run0 : FM.run1;
        const stride = Math.sin(ph * Math.PI);
        oy = -Math.abs(stride) * (dragon ? 5.5 : 4.2);
        rot += (dragon ? 0.06 : 0.04) + Math.cos(ph * Math.PI * 2) * 0.015;
        sx = 1 + Math.abs(stride) * 0.025;
        sy = 1 - Math.abs(stride) * 0.02;
      } else if (action === 'jump') {
        if (this.gliding) {
          // 真龙展翼滑翔（帧 3），优雅俯倾微浮
          frame = FM.fall;
          const hover = Math.sin(this.t * 5.8);
          oy = hover * 3.8;
          rot = 0.07;
          sx = 1.03 - hover * 0.015;
          sy = 1 + hover * 0.025;
        } else if ((opts.vy || 0) > 60) {
          frame = FM.fall;
          rot = dragon ? 0.05 : 0.02;
        } else {
          frame = FM.jump;
          rot = dragon ? -0.04 : -0.02;
          if ((opts.vy || 0) < -260) { sx = 0.96; sy = 1.05; }
        }
      } else if (action === 'wall') { frame = FM.fall; rot = -0.08; }
      else if (action === 'roll') { frame = FM.dash; oy = 2; sx = 1.08; sy = 0.93; }
      else if (action === 'slash1') { frame = FM.atk1; ox = Math.sin(uC * Math.PI) * (dragon ? 12 : 9); }
      else if (action === 'slash2') { frame = FM.atk2; ox = Math.sin(uC * Math.PI) * (dragon ? 13 : 9); }
      else if (action === 'slash3') { frame = FM.atk3; ox = Math.sin(uC * Math.PI) * (dragon ? 15 : 12); sx = 1.05; sy = 0.96; }
      else if (action === 'airSlash') { frame = FM.airAtk; rot = dragon ? 0.12 : 0.06; }
      else if (action === 'slam') { frame = FM.airAtk; oy = -4; rot = dragon ? 0.24 : 0.15; sx = 0.95; sy = 1.06; }
      else if (action === 'iai') { frame = FM.ult; ox = dragon ? 5 : 6; sx = 1.04; sy = 0.99; }
      else if (action === 'parry') { frame = FM.parry; ox = 2; }
      else if (action === 'hurt') { frame = FM.hurt; ox = -7; rot = -0.05; }
      else if (action === 'flask') { frame = FM.idle; sy = 1 + breathe * 0.014; sx = 1 - breathe * 0.006; }
      else {
        // 单帧高精度待机配合柔滑呼吸伸缩与真龙轻微威压起伏，彻底告别双帧硬跳
        frame = FM.idle;
        sy = 1 + breathe * (dragon ? 0.016 : 0.015);
        sx = 1 - breathe * (dragon ? 0.007 : 0.007);
        if (dragon) oy = -breathe * 1.4;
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

    // ==================== 核心高级绘制原语（零 shadowBlur，60FPS） ====================

    // 1. 变宽填充贝塞尔月牙流光带（针尖起笔 → 饱满弧腹 → 飞白尖尾）
    _drawTaperedRibbonArc(ctx, cx, cy, r, a0, a1, maxW, pal, alpha, flipBulge = 1) {
      const segs = 18;
      const outer = [], inner = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const a = a0 + (a1 - a0) * f;
        // 针尖起笔、前中段最饱满、末尾干笔细收
        const env = Math.pow(Math.sin(f * Math.PI), 0.78) * (0.72 + 0.28 * Math.sin(f * Math.PI * 0.7));
        const w = maxW * env;
        const ro = r + w * (flipBulge > 0 ? 0.72 : 0.28);
        const ri = r - w * (flipBulge > 0 ? 0.28 : 0.72);
        outer.push([cx + Math.cos(a) * ro, cy + Math.sin(a) * ro]);
        inner.push([cx + Math.cos(a) * ri, cy + Math.sin(a) * ri]);
      }
      const tracePath = (ptsOut, ptsIn) => {
        ctx.beginPath();
        ctx.moveTo(ptsOut[0][0], ptsOut[0][1]);
        for (let i = 1; i < ptsOut.length; i++) ctx.lineTo(ptsOut[i][0], ptsOut[i][1]);
        for (let i = ptsIn.length - 1; i >= 0; i--) ctx.lineTo(ptsIn[i][0], ptsIn[i][1]);
        ctx.closePath();
      };

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      // 层 1：深紫黑墨底衬托轮廓锋锐度
      ctx.fillStyle = pal.ink1;
      tracePath(outer, inner);
      ctx.fill();

      // 层 2：高饱和紫渊主弧焰
      ctx.globalCompositeOperation = 'screen';
      const inner2 = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const a = a0 + (a1 - a0) * f;
        const env = Math.pow(Math.sin(f * Math.PI), 0.85);
        const ri = r - maxW * 0.42 * env;
        inner2.push([cx + Math.cos(a) * ri, cy + Math.sin(a) * ri]);
      }
      ctx.fillStyle = pal.slashCol;
      tracePath(outer, inner2);
      ctx.fill();

      // 层 3：炽白鎏金锋缘高光丝带
      const edgeOut = [], edgeIn = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const a = a0 + (a1 - a0) * f;
        const env = Math.pow(Math.sin(f * Math.PI), 0.95);
        const w = maxW * 0.24 * env;
        const ro = r + maxW * (flipBulge > 0 ? 0.62 : 0.18) * env;
        edgeOut.push([cx + Math.cos(a) * (ro + w * 0.4), cy + Math.sin(a) * (ro + w * 0.4)]);
        edgeIn.push([cx + Math.cos(a) * (ro - w * 0.8), cy + Math.sin(a) * (ro - w * 0.8)]);
      }
      ctx.fillStyle = pal.slashAccent;
      tracePath(edgeOut, edgeIn);
      ctx.fill();

      // 层 4：外缘飞白星芒细丝
      const midA = a0 + (a1 - a0) * 0.62;
      ctx.strokeStyle = '#fff9df';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r + maxW * 0.85, midA - 0.22, midA + 0.16);
      ctx.stroke();
      ctx.restore();
    }

    // 2. 有机 S 形变宽龙爪撕裂（两端针尖，中段撕开空间裂口）
    _drawOrganicClawSlash(ctx, x1, y1, x2, y2, curveOff, maxW, col, accent, ink, alpha) {
      const segs = 14;
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const pO = [], pI = [], cO = [], cI = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const arch = Math.sin(f * Math.PI) * curveOff + Math.sin(f * Math.PI * 2) * (curveOff * 0.18);
        const bx = x1 + dx * f + nx * arch;
        const by = y1 + dy * f + ny * arch;
        const env = Math.pow(Math.sin(f * Math.PI), 0.72);
        const w = maxW * env;
        pO.push([bx + nx * w, by + ny * w]);
        pI.push([bx - nx * w, by - ny * w]);
        const cw = w * 0.40;
        cO.push([bx + nx * cw, by + ny * cw]);
        cI.push([bx - nx * cw, by - ny * cw]);
      }
      const fillPoly = (a, b) => {
        ctx.beginPath();
        ctx.moveTo(a[0][0], a[0][1]);
        for (let i = 1; i < a.length; i++) ctx.lineTo(a[i][0], a[i][1]);
        for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]);
        ctx.closePath(); ctx.fill();
      };
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = ink; fillPoly(pO, pI);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = col; fillPoly(pO.map((p, idx) => [(p[0] + cO[idx][0]) * 0.5, (p[1] + cO[idx][1]) * 0.5]), pI.map((p, idx) => [(p[0] + cI[idx][0]) * 0.5, (p[1] + cI[idx][1]) * 0.5]));
      ctx.fillStyle = accent; fillPoly(cO, cI);
      ctx.restore();
    }

    // 3. 锐利四芒星闪高光（对齐绯月锋利质感）
    _drawGlintStar(ctx, x, y, size, coreCol, haloCol, alpha = 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha * 0.42, 0, 1);
      ctx.fillStyle = haloCol;
      ctx.beginPath(); ctx.arc(x, y, size * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = coreCol;
      ctx.beginPath();
      ctx.moveTo(x - size, y); ctx.lineTo(x - 1.6, y - 1.6); ctx.lineTo(x, y - size * 0.72);
      ctx.lineTo(x + 1.6, y - 1.6); ctx.lineTo(x + size, y); ctx.lineTo(x + 1.6, y + 1.6);
      ctx.lineTo(x, y + size * 0.72); ctx.lineTo(x - 1.6, y + 1.6);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 4. 锯齿细雷弧
    _drawLightningArc(ctx, x1, y1, x2, y2, segs, amp, col, w) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        const j = Math.sin(this.t * 48 + i * 7.1) * amp;
        ctx.lineTo(x1 + dx * f + nx * j, y1 + dy * f + ny * j);
      }
      ctx.lineTo(x2, y2); ctx.stroke();
      ctx.restore();
    }

    // 5. 低调古龙八芒星地阵（真龙脚底贴地旋转）
    _drawDragonGroundRune(ctx) {
      const t = this.t;
      ctx.save();
      ctx.translate(0, -2);
      ctx.scale(1, 0.25);
      ctx.globalCompositeOperation = 'screen';
      const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
      rg.addColorStop(0, 'rgba(196, 86, 255, 0.30)');
      rg.addColorStop(0.6, 'rgba(255, 206, 92, 0.12)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(t * 0.65);
      ctx.strokeStyle = 'rgba(216, 128, 255, 0.48)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 224, 128, 0.44)'; ctx.lineWidth = 1.3;
      for (let k = 0; k < 2; k++) {
        ctx.save(); ctx.rotate((k * Math.PI) / 4);
        ctx.strokeRect(-30, -30, 60, 60);
        ctx.restore();
      }
      ctx.restore();
    }

    // 6. 贴合动作的曲面紫金新月龙鳞护盾（对标绯月曲面护盾，告别生硬正六边形！）
    _drawCurvedDragonWard(ctx, x, y, rx, ry, pal, flash, alpha) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha, 0, 1);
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

    // 100% 独特无兵器体术 / 真龙威压特效
    _drawBodyVfx(ctx, action, u, pal, opts = {}) {
      const dragon = this.dragonForm;
      const uc = clamp(u || 0, 0, 1);

      // 化龙爆发紫金双环冲击
      if (this.transformBurstT > 0) {
        const bp = 1 - this.transformBurstT / 0.48;
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = (1 - bp) * 0.92;
        ctx.strokeStyle = '#d858ff'; ctx.lineWidth = 8 * (1 - bp) + 1.4;
        ctx.beginPath(); ctx.arc(0, -76, 28 + bp * 168, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe280'; ctx.lineWidth = 3.8 * (1 - bp) + 0.8;
        ctx.beginPath(); ctx.arc(0, -76, 16 + bp * 112, 0, Math.PI * 2); ctx.stroke();
        this._drawGlintStar(ctx, 0, -78, 34 * (1 - bp) + 10, '#fffce8', '#d858ff', 1 - bp);
        ctx.restore();
      }

      if (dragon && (action === 'run' || action === 'roll')) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const ly = -34 - k * 32, off = ((this.t * 270 + k * 42) % 44);
          ctx.globalAlpha = 0.36;
          ctx.strokeStyle = k === 1 ? '#ffe278' : '#c858ff';
          ctx.lineWidth = k === 1 ? 2.0 : 1.4;
          ctx.beginPath(); ctx.moveTo(-22 - off, ly); ctx.lineTo(-74 - off, ly); ctx.stroke();
        }
        ctx.restore();
      }

      if (!dragon && (action === 'idle' || action === 'flask')) {
        // 人形态待机改为腰间龙玉印记柔和微光（不再悬空在旧帧抬手处）
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.34 + Math.sin(this.t * 3.8) * 0.12;
        const pg = ctx.createRadialGradient(4, -76, 1, 4, -76, 18);
        pg.addColorStop(0, '#ffeec2'); pg.addColorStop(0.45, '#b850ff'); pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(4, -76, 18, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (action === 'slash1' && uc >= 0.14 && uc <= 0.74) {
        const p = (uc - 0.14) / 0.60, a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙一击：4 道错落有机 S 形变宽紫渊爪裂 + 金白星闪
          this._drawOrganicClawSlash(ctx, 18 + p * 18, -104, 108 + p * 26, -78, -18, 6.2 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 22 + p * 20, -86,  118 + p * 30, -64, -14, 7.6 * a + 1.5, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 20 + p * 18, -66,  112 + p * 26, -46, -12, 6.8 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 16 + p * 16, -48,   98 + p * 22, -32, -10, 5.2 * a + 1.0, pal.slashCol, pal.slashAccent, pal.ink1, a * 0.9);
          this._drawGlintStar(ctx, 74 + p * 22, -72, 16 * a + 6, '#fffdf0', pal.slashAccent, a);
        } else {
          // 人形态一击：双层曲面掌风弧带 + 掌心星闪
          this._drawTaperedRibbonArc(ctx, 22, -78, 52 + p * 18, -0.92, 0.72, 10.5 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 36 + p * 16, -78, 28 + p * 12, -1.18, 1.18, 5.5 * a + 1, { ...pal, slashCol: pal.slashAccent }, a * 0.85, 1);
          this._drawGlintStar(ctx, 48 + p * 14, -80, 14 * a + 4, '#ffffff', pal.slashAccent, a);
        }
      } else if (action === 'slash2' && uc >= 0.14 && uc <= 0.74) {
        const p = (uc - 0.14) / 0.60, a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙二击：240° 超宽变宽紫金巨尾横扫弧波 + 鎏金细雷弧
          this._drawTaperedRibbonArc(ctx, 6, -54, 78 + p * 24, -1.65 + p * 0.4, 0.92 + p * 0.25, 18 * a + 3, pal, a * 0.95, 1);
          this._drawLightningArc(ctx, 24, -112, 102 + p * 26, -24, 6, 12, '#ffe888', 2.4 * a + 0.5);
        } else {
          // 人形态二击：交错双股变宽赤紫旋风腿风丝带
          this._drawTaperedRibbonArc(ctx, 18, -72, 58 + p * 14, -1.25, 0.36, 11 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 22, -68, 46 + p * 12, -1.05, 0.48, 6.5 * a + 1.2, { ...pal, slashCol: '#ff68a8' }, a * 0.82, -1);
        }
      } else if (action === 'slash3' && uc >= 0.18 && uc <= 0.82) {
        const p = (uc - 0.18) / 0.64, a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙三击：巨大交叉 X 形变宽双爪裂空 + 四芒金白爆闪
          this._drawOrganicClawSlash(ctx, 14, -128, 126 + p * 24, -26, -16, 10.5 * a + 2, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 14, -28,  126 + p * 24, -126, 16, 10.5 * a + 2, pal.slashAccent, '#fffef0', pal.ink1, a);
          this._drawGlintStar(ctx, 68 + p * 12, -77, 26 * a + 8, '#ffffff', '#ffe078', a);
        } else {
          // 人形态三击：双翼对称展开变宽紫金爆气弧 + 碎空细电
          this._drawTaperedRibbonArc(ctx, 24, -78, 64 + p * 20, -1.25, 1.15, 13 * a + 2, pal, a * 0.94, 1);
          this._drawLightningArc(ctx, 24, -78, 108 + p * 28, -56, 6, 10, '#ffe278', 2.2 * a + 0.4);
          this._drawLightningArc(ctx, 24, -78, 102 + p * 24, -104, 6, 10, pal.slashCol, 2.0 * a + 0.4);
          this._drawGlintStar(ctx, 56 + p * 16, -78, 22 * a + 6, '#ffffff', pal.slashAccent, a);
        }
      } else if ((action === 'airSlash' || action === 'slam') && uc >= 0.12 && uc <= 0.80) {
        const p = (uc - 0.12) / 0.68, a = Math.sin(p * Math.PI);
        // 流畅抛物线音爆冲击弧 + 向上飞掠的空气剪力流线
        this._drawTaperedRibbonArc(ctx, 12, -54, (dragon ? 68 : 54) + p * 14, -0.42, 1.48, (dragon ? 12 : 9.5) * a + 2, pal, a * 0.92, 1);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.68; ctx.lineCap = 'round';
        for (const [sx, sy, len] of [[-24, -110, 56], [28, -96, 64], [8, -132, 48]]) {
          const sh = ((this.t * 360 + sx * 3) % 44) - 22;
          ctx.strokeStyle = sx > 0 ? pal.slashAccent : pal.slashCol;
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(sx, sy + sh + len); ctx.lineTo(sx, sy + sh); ctx.stroke();
        }
        ctx.restore();
      } else if (action === 'parry') {
        const a = 0.82 + Math.sin(this.t * 20) * 0.12;
        this._drawCurvedDragonWard(ctx, dragon ? 44 : 34, -84, dragon ? 34 : 26, dragon ? 64 : 48, pal, opts.parryFlash || 0, a);
      } else if (action === 'iai' && uc >= 0.14 && uc <= 0.90) {
        const p = clamp((uc - 0.14) / 0.76, 0, 1), a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙终结技：从实测张口坐标 (33, -100) 无缝喷发波动火焰边缘等离子龙息洪流 + 双股正弦螺旋龙雷
          const len = 246 + p * 188;
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.94;
          const baseX = 33, baseY = -100;
          const g = ctx.createLinearGradient(baseX, baseY, baseX + len, baseY);
          g.addColorStop(0, '#fffce0'); g.addColorStop(0.24, '#e072ff'); g.addColorStop(1, 'rgba(130, 32, 230, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          const steps = 16;
          for (let i = 0; i <= steps; i++) {
            const f = i / steps;
            const w = (10 + f * 32) + Math.sin(this.t * 42 + i * 1.9) * (3 + f * 6);
            if (i === 0) ctx.moveTo(baseX, baseY - w);
            else ctx.lineTo(baseX + len * f, baseY - w);
          }
          for (let i = steps; i >= 0; i--) {
            const f = i / steps;
            const w = (10 + f * 32) + Math.cos(this.t * 40 + i * 2.1) * (3 + f * 6);
            ctx.lineTo(baseX + len * f, baseY + w);
          }
          ctx.closePath(); ctx.fill();
          // 白金高能内芯
          ctx.fillStyle = '#fff9df';
          ctx.beginPath(); ctx.moveTo(baseX, baseY - 5); ctx.lineTo(baseX + len * 0.85, baseY - 10); ctx.lineTo(baseX + len * 0.85, baseY + 10); ctx.lineTo(baseX, baseY + 5); ctx.closePath(); ctx.fill();
          // 双股正弦螺旋缠绕龙雷光带
          for (const ph of [0, Math.PI]) {
            ctx.strokeStyle = ph === 0 ? '#ffe688' : '#e898ff';
            ctx.lineWidth = ph === 0 ? 2.4 : 2.0;
            ctx.beginPath();
            for (let i = 0; i <= 22; i++) {
              const f = i / 22;
              const yOff = Math.sin(f * Math.PI * 5 - this.t * 32 + ph) * (10 + f * 22);
              if (i === 0) ctx.moveTo(baseX + 2, baseY + yOff);
              else ctx.lineTo(baseX + 2 + len * f * 0.92, baseY + yOff);
            }
            ctx.stroke();
          }
          // 龙口曲面脉冲环
          ctx.strokeStyle = '#ffe89a'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(baseX + 4, baseY, 9, 24 + p * 11, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else {
          // 人形态万龙朝宗：双层变宽紫霄旋环 + 星闪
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
      const st = this._evalFrame(action, u, opts);
      this.curState = { ...st, action, u };

      // 离屏绘制本体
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
      } else {
        bc.fillStyle = '#5a2ca0';
        bc.beginPath(); bc.ellipse(0, -68, 26, 62, 0, 0, Math.PI * 2); bc.fill();
      }
      bc.restore();

      // 纯净夜景下半身接地 AO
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

      // 真龙贴地古龙八芒星符文阵（手绘双翼作为绝对视觉主角，不再叠加突兀矢量翅膀！）
      if (dragon) this._drawDragonGroundRune(ctx);

      // 0.30s 电影级龙魂蜕变过渡：旧形态紫金龙魂剪影在背后消散，新形态柔和放大凝实
      const mp = this.morphT / 0.30;
      if (mp > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = mp * 0.85;
        const sc = 1 + (1 - mp) * 0.14;
        ctx.scale(sc, sc);
        ctx.drawImage(this.prevBuf, -this.AX, -this.AY, this.W, this.H);
        ctx.restore();
      }

      if (this.renderStyle === 'deadcells') {
        this.pctx.clearRect(0, 0, this.pixW, this.pixH);
        this.pctx.imageSmoothingEnabled = false;
        this.pctx.drawImage(this.buf, 0, 0, this.pixW, this.pixH);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.pixCanvas, -this.AX, -this.AY, this.W, this.H);
        ctx.imageSmoothingEnabled = true;
      } else {
        if (mp > 0.01) {
          ctx.save();
          ctx.globalAlpha = 1 - mp * 0.55;
          const scIn = 0.94 + (1 - mp) * 0.06;
          ctx.scale(scIn, scIn);
          ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
          ctx.restore();
        } else {
          ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
        }
      }

      // 真龙周身细腻紫金龙火星
      if (dragon) {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < this.embers.length; i++) {
          const e = this.embers[i];
          const prog = (this.t * e.spd + e.phase) % 1;
          ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.65;
          ctx.fillStyle = i % 2 === 0 ? '#e078ff' : '#ffe278';
          ctx.beginPath(); ctx.arc(Math.sin(this.t * 2.1 + e.phase * 4) * e.rx, -16 - prog * 140, e.sz, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      this._drawBodyVfx(ctx, action, u, pal, opts);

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
    }

    drawFloorReflection(ctx, x, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 155) return;
      const alpha = (1 - dist / 155) * (this.dragonForm ? 0.22 : 0.16);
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
