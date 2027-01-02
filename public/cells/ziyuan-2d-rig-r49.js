/* ============================================================================
 * 血月轮回 · 紫苑（Ziyuan）双形态无兵器龙躯淬炼渲染引擎 (2d-r49)
 * - 双套独立 4×3（12 帧）手绘 HD 透明精灵图集，100% 还原三视图人设：
 *     * assets/ziyuan-human-atlas.png  (380×360 × 4×3): 紫渊龙裔（人形态·无兵器体术）
 *     * assets/ziyuan-dragon-atlas.png (420×360 × 4×3): 紫渊龙姬（真龙形态·巨翼鳞尾）
 * - 纯身体强化四部位气脉共鸣（爪/尾/翼/鳞），零冷兵器
 * - 全程零 ctx.shadowBlur，双层渐变/发光弧线，稳定 60FPS
 * ========================================================================== */
(function (global) {
  'use strict';

  const HUMAN = { cols: 4, cw: 380, ch: 360, footX: 190, footY: 344, scale: 0.44 };
  const DRAGON = { cols: 4, cw: 420, ch: 360, footX: 210, footY: 344, scale: 0.49 };

  // Slot mapping across both 4×3 sprite sheets:
  // 0: idle, 1: runA, 2: runB, 3: jump/glide, 4: fall/dive, 5: dash,
  // 6: palm/claw, 7: kick/tail, 8: burst/slam, 9: airKick/breath, 10: parry, 11: hurt
  const F = {
    idle: 0, runA: 1, runB: 2, jump: 3, fall: 4, dash: 5,
    atk1: 6, atk2: 7, atk3: 8, alt: 9, parry: 10, hurt: 11,
  };

  // 4 种纯身体强化共鸣部位配色（复用底层槽位 ID：katana/dual/scythe/spear）
  const ASPECT_PALETTES = {
    katana: {
      id: 'katana', ch: '爪', name: '龙爪·裂魂',
      core: '#c044ff', edge: '#f5b8ff', glow: '#b44cff', accent: '#ffd466',
      ink1: 'rgba(42, 8, 66, 0.80)', ink2: 'rgba(156, 48, 224, 0.92)',
      afterimage: '#a842f0', slashCol: '#c858ff', slashAccent: '#ffd878',
    },
    dual: {
      id: 'dual', ch: '尾', name: '龙尾·碎岳',
      core: '#e89624', edge: '#fff0a8', glow: '#ffaa38', accent: '#d878ff',
      ink1: 'rgba(54, 24, 6, 0.80)', ink2: 'rgba(204, 112, 24, 0.92)',
      afterimage: '#d88c28', slashCol: '#ffb848', slashAccent: '#e288ff',
    },
    scythe: {
      id: 'scythe', ch: '翼', name: '龙翼·御空',
      core: '#7a58ff', edge: '#b8f0ff', glow: '#8088ff', accent: '#ffd88a',
      ink1: 'rgba(18, 14, 58, 0.82)', ink2: 'rgba(92, 68, 224, 0.92)',
      afterimage: '#6e5aff', slashCol: '#8fa4ff', slashAccent: '#b8f4ff',
    },
    spear: {
      id: 'spear', ch: '鳞', name: '逆鳞·焚渊',
      core: '#d82874', edge: '#ffadc8', glow: '#ff3c88', accent: '#ffe078',
      ink1: 'rgba(56, 8, 36, 0.82)', ink2: 'rgba(196, 36, 98, 0.92)',
      afterimage: '#d8367a', slashCol: '#ff5298', slashAccent: '#ffe280',
    },
  };

  const VFX_THEMES = {
    crimson: {
      id: 'crimson', afterimage: '#b842f0', slashCol: '#c858ff', slashAccent: '#ffd878',
      core: '#b842f0', edge: '#f5b8ff', glow: '#c858ff',
    },
    violet: {
      id: 'violet', afterimage: '#8f34e8', slashCol: '#a64dff', slashAccent: '#7cf5ff',
      core: '#8f34e8', edge: '#c688ff', glow: '#7cf5ff',
    },
    solar: {
      id: 'solar', afterimage: '#d98a1e', slashCol: '#ffb838', slashAccent: '#fff0a0',
      core: '#e89624', edge: '#ffe888', glow: '#ffae38',
    },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  class Ziyuan2DRig {
    constructor() {
      this.W = 212;
      this.H = 190;
      this.AX = 106;
      this.AY = 178;
      this.DPR = 2;

      this.buf = document.createElement('canvas');
      this.buf.width = this.W * this.DPR;
      this.buf.height = this.H * this.DPR;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = 'high';

      this.pixW = 96;
      this.pixH = 85;
      this.pixCanvas = document.createElement('canvas');
      this.pixCanvas.width = this.pixW;
      this.pixCanvas.height = this.pixH;
      this.pctx = this.pixCanvas.getContext('2d', { willReadFrequently: true });

      this.renderStyle = 'hd2d';
      this.vfxTheme = 'crimson';
      this.weaponStyle = 'katana';
      this.dragonForm = false;
      this.transformBurstT = 0;
      this.sealFlash = { t: 0, ch: '爪', col: '#c858ff' };
      this.gliding = false;
      this.breathing = false;
      this.t = 0;

      // 柔顺双飘带（人形态赤红中国结流苏 / 真龙形态紫金龙尾气穗）
      this.ribbonMain = Array.from({ length: 6 }, () => ({ x: 0, y: 0, init: false }));
      this.ribbonSub = Array.from({ length: 5 }, () => ({ x: 0, y: 0, init: false }));

      this.humanAtlas = new Image();
      this.humanAtlas.decoding = 'async';
      this.humanReady = false;
      this.humanAtlas.onload = () => { this.humanReady = true; };
      this.humanAtlas.src = './assets/ziyuan-human-atlas.png?v=2d49';

      this.dragonAtlas = new Image();
      this.dragonAtlas.decoding = 'async';
      this.dragonReady = false;
      this.dragonAtlas.onload = () => { this.dragonReady = true; };
      this.dragonAtlas.src = './assets/ziyuan-dragon-atlas.png?v=2d49';

      this.curState = {
        frame: F.idle, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        action: 'idle', u: 0, breath: 0, parryWard: 0, dashLines: 0, slamAura: 0,
      };
    }

    setRenderStyle(style) {
      this.renderStyle = style === 'deadcells' ? 'deadcells' : 'hd2d';
    }

    setVfxTheme(id) {
      this.vfxTheme = VFX_THEMES[id] ? id : 'crimson';
    }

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
      if (next !== this.dragonForm && withBurst) {
        this.transformBurstT = 0.46;
      }
      this.dragonForm = next;
    }

    getVfxPalette() {
      const asp = ASPECT_PALETTES[this.weaponStyle] || ASPECT_PALETTES.katana;
      if (this.dragonForm) {
        return {
          ...asp,
          slashCol: asp.slashCol,
          slashAccent: '#ffe278',
          afterimage: '#a038f5',
        };
      }
      return asp;
    }

    _getWeaponPalette() {
      return this.getVfxPalette();
    }

    resetPhysics(x, y, facing) {
      for (const r of [this.ribbonMain, this.ribbonSub]) {
        for (const p of r) { p.x = x; p.y = y - 80; p.init = false; }
      }
      this.transformBurstT = 0;
    }

    updatePhysics(x, y, facing, vx, vy, action, u, dt, time, opts = {}) {
      this.t = time || (this.t + dt);
      if (this.transformBurstT > 0) this.transformBurstT = Math.max(0, this.transformBurstT - dt);
      if (this.sealFlash.t > 0) this.sealFlash.t = Math.max(0, this.sealFlash.t - dt);
      this.gliding = !!(this.dragonForm && opts.gliding);
      this.breathing = !!(action === 'iai' && this.dragonForm);

      const d = clamp(dt, 0.001, 0.05);
      // 更新赤红中国结流苏 / 紫金光穗 Verlet 飘带
      const ax1 = x - facing * (this.dragonForm ? 26 : 16);
      const ay1 = y - (this.dragonForm ? 76 : 94);
      this._stepRibbon(this.ribbonMain, ax1, ay1, facing, vx, vy, d, 9.5, 0.92);
      const ax2 = x - facing * (this.dragonForm ? 10 : 8);
      const ay2 = y - (this.dragonForm ? 104 : 112);
      this._stepRibbon(this.ribbonSub, ax2, ay2, facing, vx, vy, d, 7.8, 0.88);
    }

    _stepRibbon(chain, ax, ay, facing, vx, vy, dt, segLen, drag) {
      if (!chain[0].init) {
        for (let i = 0; i < chain.length; i++) {
          chain[i].x = ax - facing * i * segLen;
          chain[i].y = ay + i * 2;
          chain[i].init = true;
        }
      }
      chain[0].x = ax; chain[0].y = ay;
      const windX = -facing * 42 - vx * 0.22 + Math.sin(this.t * 4.8) * 18;
      const gravY = this.gliding ? 28 : 118 - vy * 0.08;
      for (let i = 1; i < chain.length; i++) {
        chain[i].x += windX * dt * drag;
        chain[i].y += gravY * dt * drag;
        const px = chain[i - 1].x, py = chain[i - 1].y;
        const dx = chain[i].x - px, dy = chain[i].y - py;
        const dist = Math.hypot(dx, dy) || 1;
        chain[i].x = px + (dx / dist) * segLen;
        chain[i].y = py + (dy / dist) * segLen;
      }
    }

    _evalFrame(action, u, opts = {}) {
      const dragon = this.dragonForm;
      let frame = F.idle;
      let ox = 0, oy = 0, rot = 0, sx = 1, sy = 1;
      const breathe = Math.sin(this.t * (dragon ? 2.6 : 2.1));

      if (action === 'run') {
        const ph = (this.t * (dragon ? 9.5 : 10.6)) % 2;
        frame = ph < 1 ? F.runA : F.runB;
        oy = -Math.abs(Math.sin(ph * Math.PI)) * (dragon ? 6 : 4);
        rot = dragon ? 0.05 : 0.03;
      } else if (action === 'jump') {
        if (this.gliding) {
          frame = F.jump;
          oy = Math.sin(this.t * 6.5) * 4;
          rot = 0.08;
          sx = 1.04; sy = 0.98;
        } else if ((opts.vy || 0) > 55) {
          frame = F.fall;
          rot = dragon ? 0.06 : 0;
        } else {
          frame = F.jump;
        }
      } else if (action === 'wall') {
        frame = F.fall;
        rot = -0.08;
      } else if (action === 'roll') {
        frame = F.dash;
        sx = 1.08; sy = 0.92;
      } else if (action === 'slash1') {
        frame = F.atk1;
        ox = Math.sin(clamp(u, 0, 1) * Math.PI) * (dragon ? 12 : 9);
      } else if (action === 'slash2') {
        frame = F.atk2;
        ox = Math.sin(clamp(u, 0, 1) * Math.PI) * (dragon ? 10 : 7);
      } else if (action === 'slash3') {
        frame = F.atk3;
        ox = Math.sin(clamp(u, 0, 1) * Math.PI) * (dragon ? 14 : 11);
        sx = 1.04; sy = 0.98;
      } else if (action === 'airSlash') {
        frame = dragon ? F.atk1 : F.alt;
        rot = dragon ? 0.14 : 0.06;
      } else if (action === 'slam') {
        frame = dragon ? F.fall : F.alt;
        oy = -4;
        rot = dragon ? 0.16 : 0.08;
        sx = 0.95; sy = 1.06;
      } else if (action === 'iai') {
        frame = dragon ? F.alt : F.atk3;
        ox = dragon ? 4 : 8;
        sx = dragon ? 1.06 : 1.05;
      } else if (action === 'parry') {
        frame = F.parry;
      } else if (action === 'flask') {
        frame = F.idle;
        oy = -2 + breathe * 1.5;
      } else if (action === 'hurt') {
        frame = F.hurt;
        ox = -5;
        rot = -0.06;
      } else {
        // idle: 优雅呼吸微动
        frame = F.idle;
        sy = 1 + breathe * 0.014;
        sx = 1 - breathe * 0.007;
      }

      return { frame, ox, oy, rot, sx, sy };
    }

    _drawBodyVfx(c, action, u, pal) {
      const dragon = this.dragonForm;
      const p = clamp(u, 0, 1);

      // 变身紫金龙鳞螺旋爆发环
      if (this.transformBurstT > 0) {
        const bp = 1 - this.transformBurstT / 0.46;
        c.save();
        c.globalAlpha = Math.sin(bp * Math.PI) * 0.92;
        const r = 24 + bp * 110;
        c.strokeStyle = dragon ? '#ffd866' : '#c878ff';
        c.lineWidth = 10 * (1 - bp) + 2;
        c.beginPath(); c.arc(0, -76, r, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#d868ff';
        c.lineWidth = 4;
        c.beginPath(); c.arc(0, -76, r * 0.72, 0, Math.PI * 2); c.stroke();
        c.restore();
      }

      // 闪避残影流线
      if (action === 'roll') {
        c.save();
        c.globalAlpha = (1 - p) * 0.75;
        c.strokeStyle = pal.slashCol;
        c.lineCap = 'round';
        for (let k = 0; k < 4; k++) {
          const ly = -26 - k * 24;
          c.lineWidth = k === 1 ? 4.2 : 2.2;
          c.beginPath();
          c.moveTo(-26 - k * 10, ly);
          c.lineTo(-96 - k * 16, ly);
          c.stroke();
        }
        c.restore();
        return;
      }

      // 弹反：人形态「如意云纹金结」/ 真龙形态「双翼逆鳞屏障」
      if (action === 'parry') {
        const a = Math.sin(p * Math.PI) * 0.95;
        c.save();
        c.globalAlpha = a;
        c.translate(dragon ? 38 : 34, -76);
        c.strokeStyle = dragon ? '#ffd868' : '#ffe290';
        c.lineWidth = dragon ? 6.5 : 4.2;
        c.beginPath();
        c.arc(0, 0, dragon ? 56 : 44, -Math.PI * 0.44, Math.PI * 0.44);
        c.stroke();
        c.strokeStyle = pal.slashCol;
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(0, 0, dragon ? 44 : 34, -Math.PI * 0.38, Math.PI * 0.38);
        c.stroke();
        c.restore();
        return;
      }

      // 普攻连段与空战：纯体术气劲 / 紫金龙爪撕裂 / 巨尾横扫！
      if (action === 'slash1' || action === 'slash2' || action === 'slash3' || action === 'airSlash') {
        const fade = Math.sin(Math.pow(p, 0.7) * Math.PI);
        if (fade <= 0.05) return;
        c.save();
        c.lineCap = 'round';
        c.globalAlpha = fade * 0.94;
        if (dragon) {
          if (action === 'slash2') {
            // 巨尾 360° 紫金旋扫星环
            c.translate(0, -56);
            c.strokeStyle = pal.ink2;
            c.lineWidth = 18;
            c.beginPath(); c.ellipse(8, 0, 108, 32, -0.1, -Math.PI * 0.75 + p * 1.4, Math.PI * 0.6 + p * 0.9); c.stroke();
            c.strokeStyle = '#ffd868';
            c.lineWidth = 5;
            c.beginPath(); c.ellipse(8, 0, 108, 32, -0.1, -Math.PI * 0.5 + p * 1.2, Math.PI * 0.55 + p * 0.9); c.stroke();
          } else {
            // 紫金三道龙爪撕裂抓痕！
            const tilt = action === 'slash3' ? 0.45 : action === 'airSlash' ? 0.72 : -0.18;
            const len = action === 'slash3' ? 148 : 118;
            c.translate(38, -82);
            c.rotate(tilt);
            for (let k = -1; k <= 1; k++) {
              const yo = k * (action === 'slash3' ? 22 : 16);
              c.strokeStyle = pal.slashCol;
              c.lineWidth = action === 'slash3' ? 11 : 7.5;
              c.beginPath();
              c.moveTo(-12, yo - 8);
              c.quadraticCurveTo(len * 0.5, yo - 18, len * (0.65 + p * 0.35), yo + 14);
              c.stroke();
              c.strokeStyle = '#fff3be';
              c.lineWidth = 2.6;
              c.beginPath();
              c.moveTo(4, yo - 9);
              c.quadraticCurveTo(len * 0.52, yo - 16, len * (0.6 + p * 0.35), yo + 11);
              c.stroke();
            }
          }
        } else {
          // 人形态：广袖紫气掌风 / 高开衩旋踢弧月气刃
          if (action === 'slash2' || action === 'airSlash') {
            c.translate(22, -78);
            c.strokeStyle = pal.slashCol;
            c.lineWidth = 12;
            c.beginPath(); c.arc(0, 0, 82, -1.25, 0.75); c.stroke();
            c.strokeStyle = pal.slashAccent;
            c.lineWidth = 3.2;
            c.beginPath(); c.arc(0, 0, 86, -1.05, 0.65); c.stroke();
          } else {
            const heavy = action === 'slash3';
            c.translate(44, -84);
            const r = (heavy ? 58 : 38) + p * (heavy ? 64 : 42);
            c.strokeStyle = pal.slashCol;
            c.lineWidth = (heavy ? 12 : 8) * (1 - p * 0.55);
            c.beginPath(); c.ellipse(r * 0.35, 0, r * 0.46, r * 0.72, 0, -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
            c.strokeStyle = '#ffeeb8';
            c.lineWidth = 2.8;
            c.beginPath(); c.ellipse(r * 0.38, 0, r * 0.46, r * 0.72, 0, -Math.PI * 0.36, Math.PI * 0.36); c.stroke();
          }
        }
        c.restore();
        return;
      }

      // 下砸冲击
      if (action === 'slam') {
        c.save();
        c.globalAlpha = 0.85;
        c.strokeStyle = dragon ? '#ffd868' : pal.slashCol;
        c.lineWidth = dragon ? 7 : 5;
        c.beginPath(); c.moveTo(-40, -14); c.lineTo(0, 12); c.lineTo(40, -14); c.stroke();
        c.strokeStyle = '#e896ff';
        c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(-64, -36); c.lineTo(0, 0); c.lineTo(64, -36); c.stroke();
        c.restore();
        return;
      }

      // 长按奥义：人形态「盘龙紫气矛」/ 真龙形态半屏穿透「紫渊龙息」!
      if (action === 'iai') {
        const a = Math.sin(clamp(p, 0, 1) * Math.PI);
        if (dragon) {
          const beamLen = 360 * Math.min(1, p * 2.5);
          c.save();
          c.translate(54, -102);
          c.globalAlpha = Math.min(1, a * 1.25);
          const gOuter = c.createLinearGradient(0, -34, 0, 34);
          gOuter.addColorStop(0, 'rgba(138, 42, 232, 0)');
          gOuter.addColorStop(0.28, 'rgba(198, 72, 255, 0.78)');
          gOuter.addColorStop(0.5, 'rgba(255, 232, 148, 0.96)');
          gOuter.addColorStop(0.72, 'rgba(198, 72, 255, 0.78)');
          gOuter.addColorStop(1, 'rgba(138, 42, 232, 0)');
          c.fillStyle = gOuter;
          c.beginPath();
          c.roundRect(0, -34 - Math.sin(this.t * 42) * 5, beamLen, 68 + Math.sin(this.t * 42) * 10, 30);
          c.fill();
          c.fillStyle = 'rgba(255, 250, 224, 0.92)';
          c.beginPath();
          c.roundRect(0, -11, beamLen * 0.98, 22, 11);
          c.fill();
          // 龙口爆发圈
          c.strokeStyle = '#ffe078';
          c.lineWidth = 4;
          c.beginPath(); c.ellipse(4, 0, 14 + Math.sin(this.t * 36) * 4, 38, 0, 0, Math.PI * 2); c.stroke();
          c.restore();
        } else {
          // 人形态：双掌紫金气爆冲击波
          const len = 180 * Math.min(1, p * 2.2);
          c.save();
          c.translate(48, -82);
          c.globalAlpha = a * 0.92;
          const g = c.createLinearGradient(0, 0, len, 0);
          g.addColorStop(0, '#ffe69a');
          g.addColorStop(0.5, pal.slashCol);
          g.addColorStop(1, 'rgba(160, 64, 255, 0)');
          c.fillStyle = g;
          c.beginPath(); c.roundRect(0, -16, len, 32, 16); c.fill();
          c.strokeStyle = '#fff2be';
          c.lineWidth = 3;
          c.beginPath(); c.arc(len * 0.25, 0, 28 + p * 32, -Math.PI * 0.4, Math.PI * 0.4); c.stroke();
          c.restore();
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

      // 1. 先绘制世界空间的 Verlet 飘带（赤红中国结流苏 / 紫金光穗）
      if (this.ribbonMain[0].init) {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = dragon ? 'rgba(208, 128, 255, 0.72)' : 'rgba(196, 36, 56, 0.86)';
        ctx.lineWidth = dragon ? 4.2 : 3.6;
        ctx.beginPath();
        ctx.moveTo(this.ribbonMain[0].x, this.ribbonMain[0].y);
        for (let i = 1; i < this.ribbonMain.length; i++) ctx.lineTo(this.ribbonMain[i].x, this.ribbonMain[i].y);
        ctx.stroke();
        ctx.strokeStyle = dragon ? '#ffe078' : '#ffd27a';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      // 2. 渲染离屏高分辨率精灵 buffer（兼容残影 addAfterimage(rig.buf, ...)）
      const bc = this.bctx;
      bc.setTransform(1, 0, 0, 1, 0, 0);
      bc.clearRect(0, 0, this.buf.width, this.buf.height);
      bc.save();
      bc.scale(this.DPR, this.DPR);
      bc.translate(this.AX + st.ox, this.AY + st.oy);
      bc.rotate(st.rot);
      bc.scale(st.sx * (opts.squashX || 1), st.sy * (opts.squashY || 1));

      if (isReady) {
        const col = st.frame % spec.cols;
        const row = Math.floor(st.frame / spec.cols);
        const dw = spec.cw * spec.scale;
        const dh = spec.ch * spec.scale;
        const dx = -spec.footX * spec.scale;
        const dy = -spec.footY * spec.scale;
        bc.imageSmoothingEnabled = true;
        bc.imageSmoothingQuality = 'high';
        bc.drawImage(atlas, col * spec.cw, row * spec.ch, spec.cw, spec.ch, dx, dy, dw, dh);
      } else {
        // 加载期间柔和剪影兜底，绝不白屏
        bc.fillStyle = dragon ? '#8c3cf0' : '#4a3d8c';
        bc.beginPath(); bc.ellipse(0, -68, 26, 62, 0, 0, Math.PI * 2); bc.fill();
      }

      // 部位强化切换的龙印微闪
      if (this.sealFlash.t > 0) {
        const sp = this.sealFlash.t / 0.44;
        bc.save();
        bc.globalAlpha = sp * 0.9;
        bc.fillStyle = this.sealFlash.col;
        bc.font = '900 28px "PingFang SC","Microsoft YaHei",sans-serif';
        bc.textAlign = 'center';
        bc.textBaseline = 'middle';
        bc.fillText(this.sealFlash.ch, 0, -142 - (1 - sp) * 20);
        bc.restore();
      }
      bc.restore();

      // 3. 绘制到主舞台 canvas（支持原画 HD-2D 与像素复古模式）
      ctx.save();
      ctx.translate(x, y);
      if (facing < 0) ctx.scale(-1, 1);

      // 真龙形态脚底紫金气场光晕（零 shadowBlur）
      if (dragon) {
        const grd = ctx.createRadialGradient(0, -4, 4, 0, -4, 62);
        grd.addColorStop(0, 'rgba(198, 92, 255, 0.34)');
        grd.addColorStop(0.55, 'rgba(255, 206, 92, 0.14)');
        grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.ellipse(0, -4, 62, 16, 0, 0, Math.PI * 2); ctx.fill();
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

      // 叠加无兵器体术 / 紫金龙爪 / 巨尾 / 龙息 VFX
      this._drawBodyVfx(ctx, action, u, pal);
      ctx.restore();
    }

    drawFloorReflection(ctx, x, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 160) return;
      const alpha = (1 - dist / 160) * (this.dragonForm ? 0.24 : 0.16);
      ctx.save();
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
