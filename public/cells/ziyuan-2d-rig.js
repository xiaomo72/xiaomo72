/* ============================================================================
 * 血月轮回 · 紫苑（Ziyuan）双形态无兵器龙躯淬炼渲染引擎 (2d-r50)
 * - 100% 绑定绯月原画风（4.5~5头身 / 粗实深紫棕墨线 / 高对比厚涂赛璐璐 / 全程 3/4 朝右）
 * - 双套 4×4（16 帧）高精度泛洪去底透明精灵图集：
 *     * assets/ziyuan-human-atlas.png  (360×340 × 4×4, 屏高 148px，与绯月 145.9px 齐平)
 *     * assets/ziyuan-dragon-atlas.png (420×380 × 4×4, 屏高 162px，躯干肩高严格同级)
 * - 完整接入 4 帧丝滑疾跑、2 帧呼吸待机、急停/落地/转向缓冲、朱汐宫暗夜光影与灯笼暖光
 * - 纯身体强化四相（爪/尾/翼/鳞），零冷兵器，全程零 ctx.shadowBlur，稳定 60FPS
 * ========================================================================== */
(function (global) {
  'use strict';

  const HUMAN = { cols: 4, cw: 360, ch: 340, footX: 180, footY: 326, scale: 0.56 };
  const DRAGON = { cols: 4, cw: 420, ch: 380, footX: 210, footY: 362, scale: 0.55 };

  // 4×4 统一帧位映射（人/龙两套严格对应，全部为 3/4 朝右视角）：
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
      ink1: 'rgba(38, 6, 62, 0.82)', ink2: 'rgba(148, 42, 214, 0.94)',
      afterimage: '#a03ce8', slashCol: '#c452ff', slashAccent: '#ffd878',
    },
    dual: {
      id: 'dual', ch: '尾', name: '龙尾·碎岳',
      core: '#e89020', edge: '#fff0a8', glow: '#ffaa38', accent: '#d878ff',
      ink1: 'rgba(52, 22, 6, 0.82)', ink2: 'rgba(196, 104, 22, 0.94)',
      afterimage: '#d48224', slashCol: '#ffb444', slashAccent: '#e288ff',
    },
    scythe: {
      id: 'scythe', ch: '翼', name: '龙翼·御空',
      core: '#6c52f5', edge: '#b8f0ff', glow: '#7c88ff', accent: '#ffd88a',
      ink1: 'rgba(16, 12, 54, 0.82)', ink2: 'rgba(84, 62, 218, 0.94)',
      afterimage: '#6454f5', slashCol: '#8ca0ff', slashAccent: '#b8f4ff',
    },
    spear: {
      id: 'spear', ch: '鳞', name: '逆鳞·焚渊',
      core: '#d42670', edge: '#ffadc8', glow: '#ff3c88', accent: '#ffe078',
      ink1: 'rgba(52, 6, 32, 0.82)', ink2: 'rgba(188, 32, 94, 0.94)',
      afterimage: '#d43276', slashCol: '#ff4e94', slashAccent: '#ffe280',
    },
  };

  const VFX_THEMES = {
    crimson: {
      id: 'crimson', afterimage: '#a83ce8', slashCol: '#c452ff', slashAccent: '#ffd878',
      core: '#b43df2', edge: '#f5beff', glow: '#c452ff',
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
      // 离屏缓冲尺寸足够包容真龙展翼/甩尾/龙息张口动作，绝不裁边
      this.W = 240;
      this.H = 220;
      this.AX = 120;
      this.AY = 205;
      this.DPR = 2;

      this.buf = document.createElement('canvas');
      this.buf.width = this.W * this.DPR;
      this.buf.height = this.H * this.DPR;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = 'high';

      this.pixW = 104;
      this.pixH = 95;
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

      // 柔顺双飘带（人形态赤红中国结流苏 / 真龙形态紫金龙气穗）
      this.ribbonMain = Array.from({ length: 6 }, () => ({ x: 0, y: 0, init: false }));
      this.ribbonSub = Array.from({ length: 5 }, () => ({ x: 0, y: 0, init: false }));

      this.humanAtlas = new Image();
      this.humanAtlas.decoding = 'async';
      this.humanReady = false;
      this.humanAtlas.onload = () => { this.humanReady = true; };
      this.humanAtlas.src = './assets/ziyuan-human-atlas.png?v=2d50';

      this.dragonAtlas = new Image();
      this.dragonAtlas.decoding = 'async';
      this.dragonReady = false;
      this.dragonAtlas.onload = () => { this.dragonReady = true; };
      this.dragonAtlas.src = './assets/ziyuan-dragon-atlas.png?v=2d50';

      this.curState = {
        frame: F.idle0, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        action: 'idle', u: 0,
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
          afterimage: '#9c36f0',
        };
      }
      return asp;
    }

    _getWeaponPalette() {
      return this.getVfxPalette();
    }

    resetPhysics(x, y) {
      for (const r of [this.ribbonMain, this.ribbonSub]) {
        for (const p of r) { p.x = x; p.y = y - 78; p.init = false; }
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
      // 更新后背/腰际丝带 Verlet 物理链
      const ax1 = x - facing * (this.dragonForm ? 20 : 14);
      const ay1 = y - (this.dragonForm ? 72 : 82);
      this._stepRibbon(this.ribbonMain, ax1, ay1, facing, vx, vy, d, 8.6, 0.92);
      const ax2 = x - facing * (this.dragonForm ? 12 : 9);
      const ay2 = y - (this.dragonForm ? 96 : 102);
      this._stepRibbon(this.ribbonSub, ax2, ay2, facing, vx, vy, d, 7.2, 0.88);
    }

    _stepRibbon(chain, ax, ay, facing, vx, vy, dt, segLen, drag) {
      if (!chain[0].init) {
        for (let i = 0; i < chain.length; i++) {
          chain[i].x = ax - facing * i * segLen;
          chain[i].y = ay + i * 1.8;
          chain[i].init = true;
        }
      }
      chain[0].x = ax; chain[0].y = ay;
      const windX = -facing * 38 - vx * 0.24 + Math.sin(this.t * 4.8) * 16;
      const gravY = this.gliding ? 26 : 112 - vy * 0.08;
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
      let frame = F.idle0;
      let ox = 0, oy = 0, rot = opts.slopeAng || 0, sx = 1, sy = 1;
      const breathe = Math.sin(this.t * (dragon ? 2.6 : 2.2));
      const uC = clamp(u || 0, 0, 1);

      if (action === 'run') {
        // 4 帧丝滑疾跑循环，与绯月跑速节拍完全对齐
        const ph = (uC * 4) % 4;
        const idx = Math.floor(ph);
        frame = idx === 0 ? F.run0 : idx === 1 ? F.run1 : idx === 2 ? F.run2 : F.run3;
        oy = -Math.abs(Math.sin(ph * Math.PI * 0.5)) * (dragon ? 4.5 : 3.5);
        rot += dragon ? 0.04 : 0.03;
      } else if (action === 'jump') {
        if (this.gliding) {
          frame = F.fall;
          oy = Math.sin(this.t * 6.0) * 3.5;
          rot = 0.07;
          sx = 1.03; sy = 0.98;
        } else if ((opts.vy || 0) > 60) {
          frame = F.fall;
          rot = dragon ? 0.04 : 0;
        } else {
          frame = F.jump;
          if ((opts.vy || 0) < -260) { sx = 0.96; sy = 1.04; }
        }
      } else if (action === 'wall') {
        frame = F.fall;
        rot = -0.08;
      } else if (action === 'roll') {
        frame = F.dash;
        oy = 2;
        sx = 1.08; sy = 0.92;
      } else if (action === 'slash1') {
        frame = F.atk1;
        ox = Math.sin(uC * Math.PI) * (dragon ? 10 : 8);
      } else if (action === 'slash2') {
        frame = F.atk2;
        ox = Math.sin(uC * Math.PI) * (dragon ? 12 : 7);
      } else if (action === 'slash3') {
        frame = F.atk3;
        ox = Math.sin(uC * Math.PI) * (dragon ? 14 : 11);
        sx = 1.04; sy = 0.97;
      } else if (action === 'airSlash') {
        frame = F.airAtk;
        rot = dragon ? 0.08 : 0.04;
      } else if (action === 'slam') {
        frame = F.airAtk;
        oy = -2;
        rot = dragon ? 0.20 : 0.14;
        sx = 0.94; sy = 1.07;
      } else if (action === 'iai') {
        frame = F.ult;
        ox = dragon ? 4 : 6;
        sx = 1.04; sy = 0.99;
      } else if (action === 'parry') {
        frame = F.parry;
        ox = 2;
      } else if (action === 'hurt') {
        frame = F.hurt;
        ox = -6;
        rot = -0.05;
      } else if (action === 'flask') {
        frame = F.idle1;
        sy = 1 + breathe * 0.014;
      } else {
        // 2 帧自然待机呼吸切换（动作幅度和频率与绯月一致）
        frame = breathe > 0.25 ? F.idle1 : F.idle0;
        sy = 1 + breathe * 0.012;
        sx = 1 - breathe * 0.006;
      }

      // 接入 stage.js 的落地屈膝 / 急停 / 转向 / 起跑微物理反馈
      if ((opts.landT || 0) > 0) {
        const lp = clamp(opts.landT / 0.12, 0, 1);
        sx *= 1 + lp * 0.06;
        sy *= 1 - lp * 0.07;
      }
      if ((opts.turnT || 0) > 0) {
        const tp = clamp(opts.turnT / 0.12, 0, 1);
        sx *= 1 - tp * 0.08;
      }
      if ((opts.startT || 0) > 0) {
        rot += clamp(opts.startT / 0.10, 0, 1) * 0.08;
      }
      if ((opts.stopT || 0) > 0) {
        rot -= clamp(opts.stopT / 0.11, 0, 1) * 0.07;
      }

      return { frame, ox, oy, rot, sx, sy };
    }

    // 村正 / 苍翼风格深紫墨底 + 锐利紫金渐细弧刃（零 shadowBlur）
    _drawInkCrescent(ctx, cx, cy, r, angStart, angEnd, thickness, pal, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = clamp(alpha, 0, 1);

      // 外层深紫墨底衬出锋利轮廓
      ctx.strokeStyle = pal.ink1;
      ctx.lineWidth = thickness + 5;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, r, angStart, angEnd); ctx.stroke();

      // 主体发光弧刃
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = pal.slashCol;
      ctx.lineWidth = thickness;
      ctx.beginPath(); ctx.arc(0, 0, r, angStart, angEnd); ctx.stroke();

      // 内芯高光亮锋
      const midS = angStart + (angEnd - angStart) * 0.12;
      const midE = angEnd - (angEnd - angStart) * 0.08;
      ctx.strokeStyle = pal.slashAccent;
      ctx.lineWidth = Math.max(1.8, thickness * 0.36);
      ctx.beginPath(); ctx.arc(0, 0, r + 1.5, midS, midE); ctx.stroke();
      ctx.restore();
    }

    _drawBodyVfx(ctx, action, u, pal) {
      const dragon = this.dragonForm;
      const uc = clamp(u || 0, 0, 1);

      // 化龙爆发瞬间紫金双环冲击
      if (this.transformBurstT > 0) {
        const bp = 1 - this.transformBurstT / 0.46;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = (1 - bp) * 0.90;
        ctx.strokeStyle = '#d858ff';
        ctx.lineWidth = 7 * (1 - bp) + 1.5;
        ctx.beginPath(); ctx.arc(0, -68, 28 + bp * 155, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe078';
        ctx.lineWidth = 3.5 * (1 - bp) + 1;
        ctx.beginPath(); ctx.arc(0, -68, 16 + bp * 105, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      if (action === 'slash1' && uc >= 0.16 && uc <= 0.72) {
        const p = (uc - 0.16) / 0.56;
        const a = Math.sin(p * Math.PI);
        if (dragon) {
          // 紫渊龙爪三道平行撕裂痕（村正墨锋）
          ctx.save();
          ctx.lineCap = 'round';
          for (let i = -1; i <= 1; i++) {
            const ox = 22 + p * 22;
            const oy = -76 + i * 16;
            const len = 54 + (1 - Math.abs(i)) * 18;
            ctx.globalAlpha = a * 0.78;
            ctx.strokeStyle = pal.ink1;
            ctx.lineWidth = 7.5 - Math.abs(i) * 1.4;
            ctx.beginPath(); ctx.moveTo(ox, oy + 14); ctx.quadraticCurveTo(ox + len * 0.5, oy - 14, ox + len, oy + 4); ctx.stroke();
            ctx.globalCompositeOperation = 'screen';
            ctx.strokeStyle = i === 0 ? pal.slashAccent : pal.slashCol;
            ctx.lineWidth = 3.8 - Math.abs(i) * 0.7;
            ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          }
          ctx.restore();
        } else {
          this._drawInkCrescent(ctx, 22, -74, 48 + p * 12, -0.82, 0.72, 7.5 * a + 1.5, pal, a * 0.88);
        }
      } else if (action === 'slash2' && uc >= 0.14 && uc <= 0.72) {
        const p = (uc - 0.14) / 0.58;
        const a = Math.sin(p * Math.PI);
        if (dragon) {
          // 真龙巨尾 3/4 横扫紫金弧波
          this._drawInkCrescent(ctx, 6, -54, 72 + p * 22, -1.35 + p * 0.35, 0.92 + p * 0.2, 10 * a + 2, pal, a * 0.92);
        } else {
          this._drawInkCrescent(ctx, 18, -72, 54 + p * 14, -1.15, 0.32, 7.5 * a + 1.5, pal, a * 0.90);
        }
      } else if (action === 'slash3' && uc >= 0.20 && uc <= 0.80) {
        const p = (uc - 0.20) / 0.60;
        const a = Math.sin(p * Math.PI);
        this._drawInkCrescent(ctx, 24, -70, (dragon ? 82 : 66) + p * 20, -1.05, 1.05, (dragon ? 11 : 9) * a + 2, pal, a * 0.94);
      } else if (action === 'airSlash' && uc >= 0.12 && uc <= 0.74) {
        const p = (uc - 0.12) / 0.62;
        const a = Math.sin(p * Math.PI);
        this._drawInkCrescent(ctx, 14, -56, (dragon ? 62 : 48) + p * 12, -0.55, 1.32, 7.5 * a + 1.5, pal, a * 0.88);
      } else if (action === 'parry') {
        const a = 0.72 + Math.sin(this.t * 22) * 0.16;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = a;
        ctx.strokeStyle = dragon ? '#ffe078' : pal.slashCol;
        ctx.lineWidth = dragon ? 5.2 : 3.6;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(10, -76, dragon ? 54 : 42, -1.05, 1.05); ctx.stroke();
        ctx.strokeStyle = '#fff8dc';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(12, -76, dragon ? 58 : 45, -0.82, 0.82); ctx.stroke();
        ctx.restore();
      } else if (action === 'iai' && uc >= 0.18 && uc <= 0.88) {
        const p = clamp((uc - 0.18) / 0.70, 0, 1);
        const a = Math.sin(p * Math.PI);
        if (dragon) {
          // 龙口聚光喷吐紫金龙息光柱核心
          const len = 180 + p * 160;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = a * 0.90;
          const g = ctx.createLinearGradient(28, -96, 28 + len, -96);
          g.addColorStop(0, '#fff7cc');
          g.addColorStop(0.28, '#e072ff');
          g.addColorStop(1, 'rgba(130, 32, 230, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(28, -104); ctx.lineTo(28 + len, -118);
          ctx.lineTo(28 + len, -74); ctx.lineTo(28, -88);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        } else {
          // 人形态紫霄龙印阵光波
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = a * 0.88;
          ctx.strokeStyle = pal.slashCol;
          ctx.lineWidth = 4.2;
          ctx.beginPath(); ctx.arc(24, -76, 22 + p * 54, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#ffe280';
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.arc(24, -76, 12 + p * 36, 0, Math.PI * 2); ctx.stroke();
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

      // 1. 世界空间 Verlet 丝带（置于角色后方）
      if (!opts.preview && this.ribbonMain[0].init) {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = dragon ? 'rgba(196, 112, 255, 0.72)' : 'rgba(182, 30, 52, 0.84)';
        ctx.lineWidth = dragon ? 3.4 : 3.0;
        ctx.beginPath();
        ctx.moveTo(this.ribbonMain[0].x, this.ribbonMain[0].y);
        for (let i = 1; i < this.ribbonMain.length; i++) ctx.lineTo(this.ribbonMain[i].x, this.ribbonMain[i].y);
        ctx.stroke();
        ctx.strokeStyle = dragon ? '#ffe078' : '#ffd27a';
        ctx.lineWidth = 1.2;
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
      if (st.rot) bc.rotate(st.rot);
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
        bc.fillStyle = dragon ? '#7834c8' : '#3d3078';
        bc.beginPath(); bc.ellipse(0, -68, 26, 62, 0, 0, Math.PI * 2); bc.fill();
      }
      bc.restore();

      // 3. 1:1 对齐绯月的朱汐宫暗夜环境光影与暖灯笼照明（彻底告别亮色贴纸浮空感！）
      if (opts.palaceLighting && isReady) {
        const warm = opts.lanternWarmth || 0;
        bc.save();
        bc.scale(this.DPR, this.DPR);
        bc.globalCompositeOperation = 'source-atop';
        const lg = bc.createLinearGradient(0, 22, 0, this.AY);
        lg.addColorStop(0,    'rgba(255, 128, 152, ' + (0.11 + warm * 0.06) + ')'); // 顶部血月边缘微红
        lg.addColorStop(0.46, 'rgba(26, 10, 38, '    + (0.10 - warm * 0.04) + ')'); // 中部朱汐暗夜融合
        lg.addColorStop(0.82, 'rgba(18, 6, 28, 0.18)');                             // 下半身夜景压暗
        lg.addColorStop(1,    'rgba(8, 3, 16, 0.34)');                              // 脚底接地 AO
        bc.fillStyle = lg;
        bc.fillRect(0, 0, this.W, this.H);
        if (warm > 0.05) {
          const wg = bc.createRadialGradient(this.AX + 14, this.AY - 90, 8, this.AX, this.AY - 74, 128);
          wg.addColorStop(0, 'rgba(255, 192, 104, ' + (warm * 0.18) + ')');
          wg.addColorStop(1, 'rgba(255, 132, 56, 0)');
          bc.fillStyle = wg;
          bc.fillRect(0, 0, this.W, this.H);
        }
        bc.restore();
      }

      // 4. 受击红闪 / 弹反紫金闪 feedback
      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.save();
        bc.scale(this.DPR, this.DPR);
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf
          ? 'rgba(255, 228, 138, ' + (pf * 0.54) + ')'
          : 'rgba(255, 92, 118, ' + (hf * 0.58) + ')';
        bc.fillRect(0, 0, this.W, this.H);
        bc.restore();
      }

      // 5. 绘制到主舞台 canvas
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(facing, 1);

      // 真龙形态脚底柔和紫金暗夜气场（地面双层接触影由 stage.js 统一按真实地板高度绘制，滞空时不浮空）
      if (dragon) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const grd = ctx.createRadialGradient(0, -3, 4, 0, -3, 56);
        grd.addColorStop(0, 'rgba(182, 78, 255, 0.28)');
        grd.addColorStop(0.58, 'rgba(255, 200, 88, 0.11)');
        grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.ellipse(0, -3, 56, 13, 0, 0, Math.PI * 2); ctx.fill();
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
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      }

      // 叠加村正墨锋无兵器体术 / 紫金龙爪 / 巨尾 / 龙息 VFX
      this._drawBodyVfx(ctx, action, u, pal);

      // 部位强化切换的书法龙印微闪（保持文字正向不镜像）
      if (this.sealFlash.t > 0.01) {
        const sf = clamp(this.sealFlash.t / 0.44, 0, 1);
        const sc = 0.80 + (1 - sf) * 0.46;
        ctx.save();
        ctx.scale(facing, 1);
        ctx.translate(facing * -40, -108 - (1 - sf) * 14);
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
      if (dist > 150) return;
      const alpha = (1 - dist / 150) * (this.dragonForm ? 0.22 : 0.16);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 140, floorY, 280, 62);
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
