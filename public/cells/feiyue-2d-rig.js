/* ============================================================================
 * 绯月细胞 · Commercial 2D Hand-Drawn Sprite & Calligraphic Blade-VFX Engine (2d-r5)
 * - 100% single-family 24-frame HD anime sprite atlas (zero face/style drift!)
 * - Commanding lengthened Crimson Spirit-Katana blade extension during all sword strikes
 * - Authentic Muramasa / BlazBlue / Katana ZERO calligraphic ink-brush slash VFX:
 *     * Asymmetric needle-tapered crescent ink-brush sweeps with dry-brush filaments
 *     * Sekiro / Muramasa curved blade-edge moon-crest parry ward (no cartoon bowtie!)
 *     * Aerodynamic plunge wind-shear streaks & lance-tip aura on Ground Slam
 *     * Razor-tapered dimensional flash cuts on Iai & Heavy Crits
 * ========================================================================== */
(function (global) {
  'use strict';

  const ATLAS_COLS = 6;
  const ATLAS_CW = 360;
  const ATLAS_CH = 320;
  const ATLAS_FOOT_X = 180;
  const ATLAS_FOOT_Y = 302;

  const SCALE = 0.57;
  const CELL = {
    W: Math.round(ATLAS_CW * SCALE),       // 205
    H: Math.round(ATLAS_CH * SCALE),       // 182
    AX: Math.round(ATLAS_FOOT_X * SCALE),  // 103
    AY: Math.round(ATLAS_FOOT_Y * SCALE),  // 172
  };

  const F = {
    idle0: 0, idle1: 1, idle2: 2, jump: 3, doubleJump: 4, fall: 5,
    run0: 6, run1: 7, run2: 8, run3: 9, run4: 10, run5: 11,
    wall: 12, dash0: 13, dash1: 14, windup: 15, slash1: 16, slash2: 17,
    slash3: 18, airSlash: 19, slam: 20, parry: 21, flask: 22, hurt: 23,
  };

  // Expanded sword hitboxes matching the longer, more commanding katana reach!
  const ACTION_META = {
    idle:     { name: '待机呼吸 · IDLE',           dur: 1.45, loop: true },
    run:      { name: '疾跑前倾 · RUN',            dur: 0.48, loop: true },
    jump:     { name: '跃起踏莲 · JUMP',           dur: 0.90, loop: true },
    wall:     { name: '贴墙滑行 · WALL SLIDE',     dur: 0.60, loop: true },
    roll:     { name: '疾风闪避 · DASH (iFrame)',  dur: 0.34, loop: false, iframe: [0.02, 0.80] },
    slash1:   { name: '绯月斩Ⅰ · 拔刀横斩',         dur: 0.30, loop: false, hit: [0.20, 0.66], dmg: 26, crit: false, box: { x: 10, y: -128, w: 156, h: 96 } },
    slash2:   { name: '绯月斩Ⅱ · 回身斜挑',         dur: 0.32, loop: false, hit: [0.18, 0.68], dmg: 32, crit: false, box: { x: 8,  y: -158, w: 158, h: 126 } },
    slash3:   { name: '绯月斩Ⅲ · 红月暴击重劈',     dur: 0.44, loop: false, hit: [0.28, 0.72], dmg: 68, crit: true,  box: { x: 4,  y: -172, w: 182, h: 162 } },
    airSlash: { name: '空月斩 · AIR SLASH',        dur: 0.28, loop: false, hit: [0.15, 0.68], dmg: 28, crit: false, box: { x: 8,  y: -136, w: 150, h: 112 } },
    slam:     { name: '空中下砸 · 震地红莲',        dur: 0.52, loop: false, hit: [0.14, 0.86], dmg: 52, crit: true,  box: { x: -102, y: -74, w: 204, h: 82 } },
    parry:    { name: '红蝶弹反 · PARRY',          dur: 0.38, loop: false, parryWin: [0.04, 0.64], box: { x: 8,  y: -136, w: 84,  h: 126 } },
    iai:      { name: '红月居合 · 瞬步拔刀斩',      dur: 0.66, loop: false, hit: [0.26, 0.66], dmg: 85, crit: true,  box: { x: -40, y: -136, w: 256, h: 112 } },
    flask:    { name: '饮朱汐血瓶 · FLASK',         dur: 0.82, loop: false },
    hurt:     { name: '受击硬直 · HURT',           dur: 0.32, loop: false },
  };

  // Pixel-measured per-frame pelvis alignment & posture normalization (eliminates 50px X-teleport & scale pops!)
  // Combat blade frames (slash1/2/3, airSlash, slam, parry) stay 0 so BLADE_EXT remains 100% pixel-locked!
  const FRAME_PIVOT = {
    [F.jump]:       { ox: -14.5, oy: 0,   rot: 0,    sx: 1.00, sy: 1.00 },
    [F.run0]:       { ox:   8.5, oy: 0.0, rot: 0.03, sx: 1.03, sy: 1.02 },
    [F.run1]:       { ox: -11.5, oy: 3.5, rot: 0.14, sx: 1.09, sy: 1.03 },
    [F.run2]:       { ox:  37.0, oy: 0.5, rot: 0.04, sx: 1.03, sy: 1.02 },
    [F.run3]:       { ox:  24.0, oy: 0.0, rot: 0.03, sx: 1.03, sy: 1.02 },
    [F.run4]:       { ox:  -8.5, oy: 1.0, rot: 0.06, sx: 1.06, sy: 1.02 },
    [F.run5]:       { ox:  34.8, oy: 0.5, rot: 0.04, sx: 1.03, sy: 1.02 },
    [F.dash0]:      { ox: -28.0, oy: 2.0, rot: 0.02, sx: 1.05, sy: 0.98 },
    [F.dash1]:      { ox: -28.0, oy: 2.0, rot: 0.02, sx: 1.05, sy: 0.98 },
    [F.windup]:     { ox:  -3.5, oy: 0,   rot: 0,    sx: 1.00, sy: 1.00 },
    [F.hurt]:       { ox:  15.0, oy: 0,   rot: 0,    sx: 1.00, sy: 1.00 },
  };

  // Exact pixel-verified katana tsuba & sori curvature per combat frame (character-local coords, feet=(0,0), facing +X)
  // Curves follow y(s) = k * s^2 so the lengthened blade locks 100% dead-center over the sprite blade with ZERO fork!
  const BLADE_EXT = {
    [F.slash1]:   { x: 67, y: -90,  ang: -0.285, k: -0.00045, len: 104, hot: false },
    [F.slash2]:   { x: 66, y: -120, ang: -0.855, k: -0.00145, len: 112, hot: false },
    [F.slash3]:   { x: 8,  y: -55,  ang:  0.613, k: -0.00122, len: 122, hot: true  },
    [F.airSlash]: { x: 35, y: -59,  ang:  1.019, k: -0.00093, len: 112, hot: false },
    [F.slam]:     { x: -9, y: -56,  ang:  1.292, k: -0.00035, len: 108, hot: true  },
    [F.parry]:    { x: 36, y: -95,  ang: -1.155, k: -0.00120, len: 108, hot: false },
  };

  // Three unlockable Blade VFX palettes (Crimson Moon / Violet Lightning / Solar Amaterasu)
  const VFX_THEMES = {
    crimson: {
      id: 'crimson', name: '绯月朱红',
      ink1: 'rgba(72, 6, 22, 0.78)', ink2: 'rgba(178, 16, 46, 0.92)', inkTip: 'rgba(255, 76, 108, 0.62)',
      core: '#cc183c', coreHot: '#e82246', edge: '#ff6886', edgeHot: '#ffcf70',
      glow: '#ff2e54', glowHot: '#ff9642', wisp: '#ff8ca4', wispHot: '#ffe38a',
      hamon: 'rgba(255, 112, 138, 0.44)', hamonHot: 'rgba(255, 92, 110, 0.86)',
      afterimage: '#e8294b', slashCol: '#ff2b52', slashAccent: '#ffe49c',
    },
    violet: {
      id: 'violet', name: '紫电幽影',
      ink1: 'rgba(22, 8, 58, 0.80)', ink2: 'rgba(96, 28, 186, 0.92)', inkTip: 'rgba(172, 108, 255, 0.68)',
      core: '#7c24e8', coreHot: '#a84cff', edge: '#c688ff', edgeHot: '#7cf5ff',
      glow: '#9c42ff', glowHot: '#63f0ff', wisp: '#b48cff', wispHot: '#8cf7ff',
      hamon: 'rgba(164, 112, 255, 0.48)', hamonHot: 'rgba(116, 240, 255, 0.88)',
      afterimage: '#8f34e8', slashCol: '#a64dff', slashAccent: '#7cf5ff',
    },
    solar: {
      id: 'solar', name: '煌金天照',
      ink1: 'rgba(56, 24, 6, 0.78)', ink2: 'rgba(182, 74, 14, 0.92)', inkTip: 'rgba(255, 184, 72, 0.68)',
      core: '#d96214', coreHot: '#ff8f1c', edge: '#ffca5c', edgeHot: '#fff3ad',
      glow: '#ff9628', glowHot: '#ffe066', wisp: '#ffd275', wispHot: '#fff6c2',
      hamon: 'rgba(255, 188, 72, 0.50)', hamonHot: 'rgba(255, 232, 128, 0.90)',
      afterimage: '#d97a1e', slashCol: '#ff9c2a', slashAccent: '#fff2b0',
    },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }

  class Feiyue2DRig {
    constructor() {
      this.W = CELL.W;
      this.H = CELL.H;
      this.AX = CELL.AX;
      this.AY = CELL.AY;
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
      // 60FPS Real Verlet-Chain Dual Silk Obi Ribbons + Flowing Ponytail Tip Strands!
      this.ribbonMain = Array.from({ length: 7 }, () => ({ x: 0, y: 0, init: false }));
      this.ribbonSub  = Array.from({ length: 5 }, () => ({ x: 0, y: 0, init: false }));
      this.hairTail   = Array.from({ length: 6 }, () => ({ x: 0, y: 0, init: false }));
      this.sealFlash  = { t: 0, ch: '刀', col: '#ff5274' };
      this.atlas = new Image();
      this.atlas.decoding = 'async';
      this.ready = false;
      this.runParts = null;
      this.atlas.onload = () => {
        this.ready = true;
        this.runParts = this._bakeRunLiveParts(this.atlas);
      };
      this.atlas.src = './assets/feiyue-hd-atlas.png?v=2d5';

      this.curState = {
        frame: F.idle0,
        ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        smoothRun: false, runPhase: 0, runSpd: 1,
        lotusStep: 0,
        slashArc: null,
        bladeHot: false,
        flaskAura: 0,
        fallWind: 0,
        parryWard: 0, glint: 0, sheathGlint: 0, slamAura: 0, dashLines: 0,
      };
    }

    setRenderStyle(style) {
      this.renderStyle = style === 'deadcells' ? 'deadcells' : 'hd2d';
    }

    setVfxTheme(id) {
      this.vfxTheme = VFX_THEMES[id] ? id : 'crimson';
    }

    setWeaponStyle(id) {
      const next = (id === 'dual' || id === 'scythe' || id === 'spear') ? id : 'katana';
      if (this.weaponStyle !== next) {
        const sealMap = {
          katana: { ch: '刀', col: '#ff5274' },
          dual:   { ch: '刃', col: '#52f0be' },
          scythe: { ch: '镰', col: '#d870ff' },
          spear:  { ch: '枪', col: '#58d4ff' },
        };
        const sm = sealMap[next] || sealMap.katana;
        this.sealFlash = { t: 0.42, ch: sm.ch, col: sm.col };
      }
      this.weaponStyle = next;
    }

    _getWeaponPalette() {
      if (this.weaponStyle === 'dual') {
        return {
          ink1: 'rgba(6, 46, 38, 0.78)', ink2: 'rgba(18, 138, 108, 0.92)', inkTip: 'rgba(92, 245, 198, 0.74)',
          core: '#14b88c', coreHot: '#28e6b0', edge: '#6cf5c8', edgeHot: '#d6fff2',
          glow: '#26e6b4', glowHot: '#7cffe0', wisp: '#7ef5d2', wispHot: '#d8fff4',
          hamon: 'rgba(96, 242, 198, 0.56)', hamonHot: 'rgba(168, 255, 228, 0.92)',
          afterimage: '#22c99e', slashCol: '#38e8b4', slashAccent: '#c4fff0',
        };
      }
      if (this.weaponStyle === 'scythe') {
        return {
          ink1: 'rgba(34, 6, 48, 0.86)', ink2: 'rgba(128, 18, 152, 0.94)', inkTip: 'rgba(226, 78, 255, 0.72)',
          core: '#a81ee0', coreHot: '#e02472', edge: '#d876ff', edgeHot: '#ff70a8',
          glow: '#c23eff', glowHot: '#ff3470', wisp: '#e096ff', wispHot: '#ffaac8',
          hamon: 'rgba(218, 114, 255, 0.58)', hamonHot: 'rgba(255, 92, 146, 0.92)',
          afterimage: '#9c24d8', slashCol: '#cf52ff', slashAccent: '#ff96c0',
        };
      }
      if (this.weaponStyle === 'spear') {
        return {
          ink1: 'rgba(10, 26, 58, 0.84)', ink2: 'rgba(24, 112, 220, 0.94)', inkTip: 'rgba(124, 228, 255, 0.78)',
          core: '#2498ff', coreHot: '#ffbe38', edge: '#7ce4ff', edgeHot: '#fff4a8',
          glow: '#46c6ff', glowHot: '#ffd452', wisp: '#9ceeff', wispHot: '#fff6be',
          hamon: 'rgba(118, 224, 255, 0.65)', hamonHot: 'rgba(255, 232, 128, 0.95)',
          afterimage: '#32a8ff', slashCol: '#58d4ff', slashAccent: '#ffe87c',
        };
      }
      return this.getVfxPalette();
    }

    // Pre-bake 6-part HD seamless decomposition of Feiyue's run0 sprite
    // Uses smooth feathered 2-segment ponytail & intact single-piece cloth pivots -> ZERO staircase tearing, 100% HD hair texture!
    _bakeRunLiveParts(img) {
      const makeClip = (pts) => {
        const c = document.createElement('canvas');
        c.width = ATLAS_CW; c.height = ATLAS_CH;
        const g = c.getContext('2d');
        g.beginPath();
        pts.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
        g.closePath();
        g.clip();
        g.drawImage(img, 0, ATLAS_CH, ATLAS_CW, ATLAS_CH, 0, 0, ATLAS_CW, ATLAS_CH);
        return c;
      };
      // Extraction masks (generous 5px overlap into CoreTorso so smooth rotation leaves ZERO crack!)
      const pTailEx   = [[46,54],[194,54],[198,94],[182,116],[144,121],[46,121]];
      const pArmEx    = [[224,132],[280,120],[280,218],[214,218],[216,164]];
      const pSkirtEx  = [[42,191],[138,191],[174,188],[162,226],[118,238],[42,252]];
      const pSleeveEx = [[84,121],[160,122],[156,166],[84,169]];

      // Split ponytail into 2 smoothly cross-faded feathered HD segments (Upper Root + Flowing Crimson Tips)
      // so her ponytail bends in a genuine S-curve with ZERO staircase slicing & 100% razor-sharp hair strands!
      const fullTail = makeClip(pTailEx);
      const tailRoot = document.createElement('canvas');
      tailRoot.width = ATLAS_CW; tailRoot.height = ATLAS_CH;
      const gtr = tailRoot.getContext('2d');
      gtr.drawImage(fullTail, 0, 0);
      gtr.globalCompositeOperation = 'destination-in';
      const grRoot = gtr.createLinearGradient(112, 0, 140, 0);
      grRoot.addColorStop(0, 'rgba(0,0,0,0)'); grRoot.addColorStop(1, 'rgba(0,0,0,1)');
      gtr.fillStyle = grRoot; gtr.fillRect(0, 0, ATLAS_CW, ATLAS_CH);
      gtr.globalCompositeOperation = 'source-over';

      const tailTip = document.createElement('canvas');
      tailTip.width = ATLAS_CW; tailTip.height = ATLAS_CH;
      const gtt = tailTip.getContext('2d');
      gtt.drawImage(fullTail, 0, 0);
      gtt.globalCompositeOperation = 'destination-in';
      const grTip = gtt.createLinearGradient(112, 0, 140, 0);
      grTip.addColorStop(0, 'rgba(0,0,0,1)'); grTip.addColorStop(1, 'rgba(0,0,0,0)');
      gtt.fillStyle = grTip; gtt.fillRect(0, 0, ATLAS_CW, ATLAS_CH);
      gtt.globalCompositeOperation = 'source-over';

      // Tighter erase masks on CoreTorso (4px inset from pivot roots so overlap seals every seam!)
      const pTailCut   = [[46,54],[186,54],[190,92],[176,114],[142,121],[46,121]];
      const pArmCut    = [[233,135],[280,120],[280,218],[216,218],[219,167]];
      const pSkirtCut  = [[42,192],[136,192],[165,189],[155,224],[118,236],[42,250]];
      const pSleeveCut = [[84,121],[152,122],[148,165],[84,169]];
      const pLegsCut   = [[48,244],[118,232],[146,222],[178,198],[196,194],[212,206],[312,252],[312,320],[48,320]];

      const core = document.createElement('canvas');
      core.width = ATLAS_CW; core.height = ATLAS_CH;
      const gc = core.getContext('2d');
      gc.drawImage(img, 0, ATLAS_CH, ATLAS_CW, ATLAS_CH, 0, 0, ATLAS_CW, ATLAS_CH);
      gc.globalCompositeOperation = 'destination-out';
      gc.fillStyle = '#000';
      for (const poly of [pLegsCut, pTailCut, pArmCut, pSkirtCut, pSleeveCut]) {
        gc.beginPath();
        poly.forEach(([x, y], i) => { if (i === 0) gc.moveTo(x, y); else gc.lineTo(x, y); });
        gc.closePath();
        gc.fill();
      }
      gc.globalCompositeOperation = 'source-over';

      return {
        core,
        tailRoot,
        tailTip,
        arm: makeClip(pArmEx),
        skirt: makeClip(pSkirtEx),
        sleeve: makeClip(pSleeveEx),
      };
    }

    // Draw an intact HD part rotated smoothly around its exact atlas-space pivot (px, py) with optional subtle cloth skew!
    _drawPivotedPart(ctx, partCanvas, pxAtlas, pyAtlas, rot, skewX = 0, skewY = 0) {
      const px = pxAtlas * SCALE - this.AX;
      const py = pyAtlas * SCALE - this.AY;
      ctx.save();
      ctx.translate(px, py);
      if (rot) ctx.rotate(rot);
      if (skewX || skewY) ctx.transform(1, skewY, skewX, 1, 0, 0);
      ctx.drawImage(partCanvas, -this.AX - px, -this.AY - py, this.W, this.H);
      ctx.restore();
    }

    getVfxPalette() {
      return VFX_THEMES[this.vfxTheme] || VFX_THEMES.crimson;
    }

    _evalFrame(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const vx = opts.vx || 0;
      const vy = opts.vy || 0;
      const parryFlash = opts.parryFlash || 0;
      const landT = opts.landT || 0;
      const stopT = opts.stopT || 0;
      const st = {
        frame: F.idle0,
        ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        smoothRun: false, runPhase: 0, runSpd: 1,
        lotusStep: 0,
        slashArc: null,
        bladeHot: false,
        flaskAura: 0,
        fallWind: 0,
        parryWard: 0, glint: 0, sheathGlint: 0, slamAura: 0, dashLines: 0,
      };

      if (action === 'idle') {
        const seq = [F.idle0, F.idle1, F.idle2, F.idle1];
        st.frame = seq[Math.floor(t * seq.length) % seq.length];
        const b = Math.sin(t * Math.PI * 2);
        // Clean, rock-steady breathing (ZERO watery jelly wobble!)
        st.sy = 1 + b * 0.007;
        st.sx = 1 - b * 0.003;
        st.rot = 0;
        // Tactile Dead Cells / Hollow Knight brake-skid transition when stopping from a full sprint!
        if (stopT > 0.01) {
          const sk = clamp(stopT / 0.11, 0, 1);
          st.frame = sk > 0.35 ? F.windup : st.frame;
          st.rot = -0.055 * sk;
          st.ox = 3.5 * sk;
          st.sx *= 1 + sk * 0.04;
          st.sy *= 1 - sk * 0.04;
        }
        // Weighty crouched landing knee-absorb transition scaled by fall height!
        if (landT > 0.01) {
          const lk = clamp(landT / 0.12, 0, 1);
          st.frame = lk > 0.42 ? F.windup : st.frame;
          st.sx *= 1 + lk * 0.10;
          st.sy *= 1 - lk * 0.10;
          st.oy += lk * 4.0;
        }
      } else if (action === 'run') {
        // 100% Continuous 60FPS Vanillaware Layered Sprint Engine:
        // Zero stair-step cuts, zero frame-boil, zero face squashing!
        st.frame = F.run0;
        st.smoothRun = true;
        const ph = t * Math.PI * 2;
        const spdFrac = opts.preview ? 1.0 : clamp(Math.abs(vx) / 340, 0.25, 1.0);
        const startRamp = opts.preview ? 1.0 : clamp(1 - (opts.startT || 0) / 0.11, 0.25, 1.0);
        st.runPhase = ph;
        st.runSpd = spdFrac;
        const lift = Math.pow(Math.abs(Math.sin(ph - 0.35)), 1.45);
        st.oy = (-4.4 * lift + 1.0) * spdFrac;
        const slopeTilt = clamp((opts.slopeAng || 0) * 0.55, -0.18, 0.18);
        st.rot = (0.042 + Math.sin(ph * 2 - 0.5) * 0.014) * spdFrac * startRamp + slopeTilt;
        st.sx = 1 + (0.016 + Math.sin(ph * 2) * 0.008) * spdFrac;
        st.sy = 1 - (0.012 + Math.sin(ph * 2) * 0.008) * spdFrac;
        if ((opts.turnT || 0) > 0.01) {
          const tk = clamp(opts.turnT / 0.11, 0, 1);
          st.smoothRun = false;
          st.frame = F.windup;
          st.rot = -0.08 * tk;
          st.sx = 1 - 0.06 * tk;
          st.sy = 1 + 0.05 * tk;
        }
        st.dashLines = 0;
        if (landT > 0.01) {
          const lk = clamp(landT / 0.11, 0, 1);
          st.sx *= 1 + lk * 0.08; st.sy *= 1 - lk * 0.08; st.oy += lk * 3;
        }
      } else if (action === 'jump') {
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.34 && t < 0.68);
        if (lotus) {
          // Elegant Crimson-Lotus Air-Step (踏莲轻功 — NO goofy upside-down cardboard spin!)
          const p = opts.preview ? clamp((t - 0.34) / 0.34, 0, 1) : clamp(1 - opts.doubleJumpSpin, 0, 1);
          const arc = Math.sin(p * Math.PI);
          st.frame = p < 0.48 ? F.jump : F.doubleJump;
          st.oy = -8 - arc * 6;
          st.rot = lerp(-0.14, 0.04, easeOutCubic(p));
          st.sx = 1 - arc * 0.06;
          st.sy = 1 + arc * 0.08;
          st.lotusStep = 1 - p;
        } else {
          // Clean continuous velocity-driven Jump curves (preserve face proportion — max ±8% stretch!)
          const effVy = opts.preview ? lerp(-580, 620, t) : vy;
          const rise = clamp(-effVy / 620, 0, 1);
          const drop = clamp(effVy / 680, 0, 1);
          const apex = Math.exp(-(effVy * effVy) / (175 * 175));
          st.frame = effVy < -145 ? F.jump : (effVy > 155 ? F.fall : F.doubleJump);
          st.oy = -6 - apex * 3;
          st.sx = 1 - rise * 0.06 - drop * 0.04 + apex * 0.03;
          st.sy = 1 + rise * 0.08 + drop * 0.06 - apex * 0.025;
          st.rot = (-0.045 * rise + 0.070 * drop) + clamp(vx / 355, -1, 1) * 0.055;
          st.fallWind = drop > 0.48 ? (drop - 0.48) / 0.52 : 0;
        }
      } else if (action === 'wall') {
        st.frame = F.wall;
        st.ox = 4;
        st.rot = -0.02;
        st.sy = 1.02; st.sx = 0.98;
      } else if (action === 'roll') {
        // Sleek Katana ZERO / Dead Cells Dash (clean silhouette — NO squashed oval face or double-head smear!)
        if (t < 0.80) {
          const p = t / 0.80;
          const k = Math.sin(p * Math.PI);
          st.frame = p < 0.48 ? F.dash0 : F.dash1;
          st.ox = k * 10;
          st.oy = k * 2.5;
          st.rot = 0.09 * k;
          st.sx = 1 + k * 0.08;
          st.sy = 1 - k * 0.06;
          st.dashLines = k;
        } else {
          const bk = (t - 0.80) / 0.20;
          st.frame = F.windup;
          st.ox = lerp(7, 0, easeOut(bk));
          st.oy = lerp(3.5, 0, easeOut(bk));
          st.rot = lerp(-0.07, 0, easeOut(bk));
          st.sx = lerp(1.06, 1.0, easeOut(bk));
          st.sy = lerp(0.94, 1.0, easeOut(bk));
        }
      } else if (action === 'slash1') {
        // Crisp 3-Phase Horizontal Draw-Cut (ZERO double-head screen ghost, ZERO sudden mid-swing sheath teleport!)
        if (t < 0.16) {
          const k = easeOut(t / 0.16);
          st.frame = F.windup;
          st.ox = -6 * k;
          st.oy = 2 * k;
          st.rot = -0.05 * k;
          st.sx = 1 + 0.04 * k;
          st.sy = 1 - 0.04 * k;
        } else {
          const p = (t - 0.16) / 0.84;
          const settle = easeOutCubic(p);
          st.frame = F.slash1;
          st.ox = lerp(18, 2, settle);
          st.rot = lerp(0.06, 0.0, settle);
          st.sx = p < 0.25 ? lerp(1.08, 1.0, p / 0.25) : 1.0;
          st.sy = p < 0.25 ? lerp(0.95, 1.0, p / 0.25) : 1.0;
          if (t < 0.68) st.slashArc = { kind: 'horiz', p: (t - 0.16) / 0.52, hot: false };
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'slash2') {
        // Crisp Rising Uppercut Slash (clean windup -> rising arc -> graceful settle, NO accidental hot-blade flash!)
        if (t < 0.15) {
          const k = easeOut(t / 0.15);
          st.frame = F.windup;
          st.ox = -4 * k;
          st.oy = 4 * k;
          st.rot = 0.06 * k;
          st.sx = 1 + 0.05 * k;
          st.sy = 1 - 0.06 * k;
        } else {
          const p = (t - 0.15) / 0.85;
          const k = easeOutCubic(p);
          st.frame = F.slash2;
          st.ox = lerp(14, 2, k);
          st.oy = -Math.sin(Math.pow(p, 0.72) * Math.PI) * 12;
          st.rot = lerp(-0.08, 0.0, k);
          st.sx = p < 0.28 ? lerp(0.94, 1.0, p / 0.28) : 1.0;
          st.sy = p < 0.28 ? lerp(1.07, 1.0, p / 0.28) : 1.0;
          if (t < 0.72) st.slashArc = { kind: 'rise', p: (t - 0.15) / 0.57, hot: false };
        }
      } else if (action === 'slash3') {
        // Regal Heavy Overhead Execution Cleave (smooth high raise -> crushing cleave -> commanding Zanshin!)
        if (t < 0.28) {
          const k = easeOut(t / 0.28);
          st.frame = F.slash2;
          st.ox = -8 * k;
          st.oy = -10 * k;
          st.rot = -0.10 * k;
          st.sx = 1 - 0.04 * k;
          st.sy = 1 + 0.06 * k;
          st.bladeHot = true;
          st.glint = Math.sin(k * Math.PI);
        } else {
          const p = (t - 0.28) / 0.72;
          const k = easeOutCubic(p);
          st.frame = F.slash3;
          st.ox = lerp(22, 3, k);
          st.oy = p < 0.20 ? lerp(4, 0, p / 0.20) : 0;
          st.rot = lerp(0.08, 0.0, k);
          st.sx = p < 0.22 ? lerp(1.10, 1.0, p / 0.22) : 1.0;
          st.sy = p < 0.22 ? lerp(0.92, 1.0, p / 0.22) : 1.0;
          st.bladeHot = t < 0.78;
          if (t < 0.74) st.slashArc = { kind: 'cleave', p: (t - 0.28) / 0.46, hot: true };
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'airSlash') {
        // Crisp Aerial Whip-Cut (clean transition from air pose -> airSlash -> smooth glide)
        if (t < 0.12) {
          st.frame = F.jump;
          st.oy = -7;
          st.rot = -0.09;
        } else if (t < 0.80) {
          const p = (t - 0.12) / 0.68;
          st.frame = F.airSlash;
          st.oy = -6;
          st.rot = lerp(0.11, -0.02, easeOutCubic(p));
          st.sx = p < 0.26 ? lerp(1.07, 1.0, p / 0.26) : 1.0;
          st.sy = p < 0.26 ? lerp(0.95, 1.0, p / 0.26) : 1.0;
          if (t < 0.70) st.slashArc = { kind: 'air', p: (t - 0.12) / 0.58, hot: false };
        } else {
          st.frame = F.fall;
          st.oy = -5;
          st.rot = 0.04;
        }
      } else if (action === 'slam') {
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          st.frame = F.slam;
          st.oy = opts.preview ? lerp(-58, -4, easeOut(t / 0.42)) : -8;
          st.sx = 0.94; st.sy = 1.08;
          st.rot = 0.03;
          st.bladeHot = true;
          st.slamAura = 1;
        } else {
          // Commanding grounded sword-planted impact pose (F.slash3) instead of squashed pancake windup!
          const k = opts.preview ? (t - 0.42) / 0.58 : clamp((t - 0.42) / 0.58, 0, 1);
          st.frame = k < 0.72 ? F.slash3 : F.windup;
          st.sy = lerp(0.88, 1.0, easeOutCubic(k));
          st.sx = lerp(1.11, 1.0, easeOutCubic(k));
          st.oy = lerp(5, 0, easeOut(k));
          st.bladeHot = k < 0.45;
          st.slamAura = Math.max(0, 1 - k * 2.4);
        }
      } else if (action === 'parry') {
        // Sekiro Instant Upright Steel Guard + Crisp Deflect Recoil!
        st.frame = F.parry;
        const k = t < 0.14 ? easeOut(t / 0.14) : 1 - clamp((t - 0.64) / 0.36, 0, 1);
        const recoil = parryFlash > 0.05 ? parryFlash : 0;
        st.ox = -4 * k - recoil * 7;
        st.rot = -0.03 * k - recoil * 0.06;
        st.sx = 0.98 + recoil * 0.05;
        st.sy = 1.02 - recoil * 0.04;
        st.bladeHot = parryFlash > 0.12;
        st.parryWard = clamp(k + parryFlash * 0.95, 0, 1.5);
      } else if (action === 'iai') {
        // Iconic 3-Act Samurai Iaijutsu: Coiled Calm Focus -> Hypersonic Flash Cut -> Still Zanshin Sheath!
        if (t < 0.26) {
          const k = easeOut(t / 0.26);
          st.frame = F.windup;
          st.ox = -9 * k;
          st.oy = 4 * k;
          st.rot = 0.05 * k;
          st.sx = 1 + 0.06 * k;
          st.sy = 1 - 0.07 * k;
          st.glint = k;
        } else if (t < 0.58) {
          const k = easeOutCubic((t - 0.26) / 0.32);
          st.frame = k < 0.28 ? F.dash0 : F.slash1;
          st.ox = opts.preview ? lerp(-9, 28, k) : lerp(20, 8, k);
          st.sx = k < 0.34 ? 1.12 : lerp(1.07, 1.0, (k - 0.34) / 0.66);
          st.sy = k < 0.34 ? 0.91 : lerp(0.95, 1.0, (k - 0.34) / 0.66);
          st.rot = k < 0.34 ? 0.09 : lerp(0.04, 0, (k - 0.34) / 0.66);
          st.bladeHot = true;
          st.dashLines = 1 - k;
          st.slashArc = { kind: 'iai', p: k, hot: true };
        } else {
          const k = (t - 0.58) / 0.42;
          st.frame = k < 0.55 ? F.slash1 : F.idle0;
          st.ox = opts.preview ? lerp(28, 2, easeOut(k)) : lerp(8, 0, easeOut(k));
          st.sheathGlint = Math.sin(clamp((k - 0.24) / 0.58, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        st.frame = F.flask;
        const sip = Math.sin(clamp((t - 0.15) / 0.65, 0, 1) * Math.PI);
        st.rot = -0.04 * sip;
        st.sy = 1 + 0.015 * sip;
        st.flaskAura = sip;
      } else if (action === 'hurt') {
        // Natural Impact Recoil Stagger (NO weird vertical stretching!)
        st.frame = F.hurt;
        const k = Math.sin(t * Math.PI);
        st.ox = -12 * k;
        st.rot = -0.14 * Math.sin(t * Math.PI * 1.1);
        st.sx = 1 + 0.06 * k;
        st.sy = 1 - 0.06 * k;
      }

      return st;
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      this.curState = this._evalFrame(action, u, Object.assign({ vx, vy }, opts));
      const dtClamped = Math.min(0.035, Math.max(0.004, dt || 0.016));
      if (this.sealFlash && this.sealFlash.t > 0) this.sealFlash.t = Math.max(0, this.sealFlash.t - dtClamped);
      const ax = worldX - facing * 13 + (this.curState.ox || 0) * facing;
      const ay = worldY - 68 + (this.curState.oy || 0);
      this._stepSilkRibbon(this.ribbonMain, ax, ay, facing, vx, vy, dtClamped, time, 10.5, 0);
      this._stepSilkRibbon(this.ribbonSub,  ax + facing * 3, ay + 4, facing, vx, vy, dtClamped, time, 9.2, 1.9);
      // 60FPS Real Physics Flowing Ponytail Tip Strand (anchored at upper back ponytail tip!)
      const hx = worldX - facing * 24 + (this.curState.ox || 0) * facing;
      const hy = worldY - 122 + (this.curState.oy || 0);
      this._stepSilkRibbon(this.hairTail, hx, hy, facing, vx, vy, dtClamped, time, 8.6, 3.1);
    }

    resetPhysics(worldX, worldY, facing = 1) {
      const f = facing >= 0 ? 1 : -1;
      const ax = worldX - f * 13, ay = worldY - 68;
      const hx = worldX - f * 24, hy = worldY - 122;
      const snap = (nodes, sx, sy, segLen) => {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = sx - f * i * segLen * 0.85;
          nodes[i].y = sy + i * segLen * 0.42;
          nodes[i].init = true;
        }
      };
      snap(this.ribbonMain, ax, ay, 10.5);
      snap(this.ribbonSub,  ax + f * 3, ay + 4, 9.2);
      snap(this.hairTail,   hx, hy, 8.6);
    }

    _stepSilkRibbon(nodes, ax, ay, facing, vx, vy, dt, time, segLen, phaseOff) {
      if (!nodes[0].init || Math.hypot(nodes[0].x - ax, nodes[0].y - ay) > 135) {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = ax - facing * i * segLen * 0.85;
          nodes[i].y = ay + i * segLen * 0.42;
          nodes[i].init = true;
        }
        return;
      }
      nodes[0].x = ax;
      nodes[0].y = ay;
      const spd = Math.hypot(vx, vy);
      const windX = -facing * (68 + Math.min(280, Math.abs(vx) * 0.65));
      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i], prev = nodes[i - 1];
        const flutter = Math.sin(time * (6.2 + Math.min(8, spd * 0.015)) - i * 0.78 + phaseOff) * (34 + Math.min(85, spd * 0.16));
        n.x += windX * dt * 0.85;
        n.y += (82 + flutter - vy * 0.22) * dt;
        const dx = n.x - prev.x, dy = n.y - prev.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        n.x = prev.x + (dx / dist) * segLen;
        n.y = prev.y + (dy / dist) * segLen;
      }
    }

    _drawWorldSilkRibbons(ctx, time) {
      const ws = this.weaponStyle || 'katana';
      const trimCol = ws === 'dual' ? '#7cf5d0' : (ws === 'scythe' ? '#e08aff' : (ws === 'spear' ? '#8ce8ff' : '#f0c468'));
      const drawOne = (nodes, wBase, c1, c2) => {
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
        const g = ctx.createLinearGradient(nodes[0].x, nodes[0].y, nodes[nodes.length - 1].x, nodes[nodes.length - 1].y);
        g.addColorStop(0, c1); g.addColorStop(0.65, c2); g.addColorStop(1, '#580a1c');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#1e0812';
        ctx.lineWidth = 1.25;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(left[0][0], left[0][1]);
        for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
        for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Delicate gold/elemental silk embroidery line down the ribbon spine
        ctx.strokeStyle = trimCol;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
        ctx.stroke();
        ctx.restore();
      };
      drawOne(this.ribbonSub,  4.2, '#7d1028', '#b81c3e');
      drawOne(this.ribbonMain, 5.6, '#b81838', '#e62e54');

      // Flowing Crimson-Tipped High Ponytail Secondary Hair Strands (subtle & seamless!)
      const hn = this.hairTail;
      if (hn[0].init) {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const [offY, w0, col] of [[0, 6.2, '#1d0d14'], [3, 3.6, '#8c1a30'], [-2, 2.2, '#c82848']]) {
          const g = ctx.createLinearGradient(hn[0].x, hn[0].y, hn[hn.length - 1].x, hn[hn.length - 1].y);
          g.addColorStop(0, '#221018'); g.addColorStop(0.55, col); g.addColorStop(1, '#cf2a48');
          ctx.strokeStyle = g;
          ctx.lineWidth = w0;
          ctx.beginPath();
          ctx.moveTo(hn[0].x, hn[0].y + offY);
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

    // Permanent Visible Stowed / Back-Carried Weapon Silhouette when NOT in a combat swing frame!
    _drawStowedWeapon(ctx, st, time, opts) {
      const ws = this.weaponStyle || 'katana';
      if (ws === 'katana') return; // Default sprite already carries Feiyue's crimson-sheathed katana!
      const bob = Math.sin(time * 3.4) * 2.0;
      ctx.save();
      ctx.translate((st.ox || 0), (st.oy || 0) + bob);
      if (st.rot) ctx.rotate(st.rot);
      ctx.scale((opts.squashX || 1) * (st.sx || 1), (opts.squashY || 1) * (st.sy || 1));

      if (ws === 'scythe') {
        // Commanding Dark-Iron & Violet-Crimson Reaper Scythe carried diagonally across Feiyue's back!
        ctx.save();
        ctx.translate(-8, -76);
        ctx.rotate(-0.68);
        // Subtle glowing purple spirit aura around the scythe head
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const ag = ctx.createRadialGradient(-44, 0, 4, -44, 0, 38);
        ag.addColorStop(0, 'rgba(208, 86, 255, 0.52)'); ag.addColorStop(1, 'rgba(208, 86, 255, 0)');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(-44, 0, 38, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Long reaper pole
        ctx.fillStyle = '#240c1e'; ctx.strokeStyle = '#0e040c'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(-52, -2.6, 114, 5.2, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d8a44c'; ctx.fillRect(-48, -4.5, 9, 9); ctx.strokeRect(-48, -4.5, 9, 9);
        // Hooked crimson-violet scythe blade behind Feiyue's upper shoulder!
        const sg = ctx.createLinearGradient(-46, -6, -12, 42);
        sg.addColorStop(0, '#f6dcff'); sg.addColorStop(0.45, '#c842ff'); sg.addColorStop(1, '#ff2e64');
        ctx.fillStyle = sg; ctx.strokeStyle = '#18051c'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-48, -7);
        ctx.quadraticCurveTo(-58, 22, -16, 46);
        ctx.quadraticCurveTo(-36, 20, -38, 5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (ws === 'spear') {
        // Regal Crimson-Gold Thunder Spear (天雷绯枪 · 穿云) strapped across back with fluttering tassel & lightning sparks!
        ctx.save();
        ctx.translate(-6, -74);
        ctx.rotate(-0.56);
        // Electric cyan-gold spear tip halo
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const tg = ctx.createRadialGradient(-66, 0, 3, -66, 0, 30);
        tg.addColorStop(0, 'rgba(116, 232, 255, 0.65)'); tg.addColorStop(1, 'rgba(56, 168, 255, 0)');
        ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(-66, 0, 30, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Long crimson lacquered dragon-pole
        ctx.fillStyle = '#5c1022'; ctx.strokeStyle = '#14050c'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(-54, -2.2, 128, 4.4, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e6b850'; ctx.fillRect(-54, -3.5, 10, 7); ctx.fillRect(62, -3.2, 8, 6.4);
        // Gleaming leaf-shaped thunder spearhead
        const lg = ctx.createLinearGradient(-86, 0, -52, 0);
        lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.45, '#7ce4ff'); lg.addColorStop(1, '#2482e6');
        ctx.fillStyle = lg; ctx.strokeStyle = '#101828'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-88, 0); ctx.quadraticCurveTo(-68, -7.5, -52, -3.2);
        ctx.lineTo(-52, 3.2); ctx.quadraticCurveTo(-68, 7.5, -88, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Fluttering crimson silk tassel beneath spear collar
        const sw = Math.sin(time * 7) * 5;
        ctx.strokeStyle = '#ff3658'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-50, 3); ctx.quadraticCurveTo(-44, 14 + sw * 0.5, -38, 22 + sw); ctx.stroke();
        ctx.restore();
      } else if (ws === 'dual') {
        // Twin Emerald-Cyan Shinobi Kodachi hilts & spirit blades crossed crisply at Feiyue's waist!
        ctx.save();
        ctx.translate(-12, -56);
        for (const [ang, ox, oy] of [[-0.45, 0, 0], [0.22, -6, 6]]) {
          ctx.save(); ctx.translate(ox, oy); ctx.rotate(ang);
          const dg = ctx.createLinearGradient(-34, 0, 14, 0);
          dg.addColorStop(0, '#e8fff8'); dg.addColorStop(0.45, '#4ae6b4'); dg.addColorStop(1, '#10443c');
          ctx.fillStyle = dg; ctx.strokeStyle = '#0c201e'; ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-36, 0); ctx.lineTo(-26, -3.2); ctx.lineTo(14, -2.5); ctx.lineTo(14, 2.5); ctx.lineTo(-26, 3.2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e2b24e'; ctx.fillRect(10, -4.5, 3, 9);
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    }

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
        if (d[i + 3] < 95) {
          d[i + 3] = 0;
          alphaSnap[p] = 0;
        } else {
          d[i]     = Math.min(255, Math.round(d[i] / 26) * 26);
          d[i + 1] = Math.min(255, Math.round(d[i + 1] / 26) * 26);
          d[i + 2] = Math.min(255, Math.round(d[i + 2] / 26) * 26);
          d[i + 3] = 255;
          alphaSnap[p] = 1;
        }
      }
      for (let y = 1; y < ph - 1; y++) {
        for (let x = 1; x < pw - 1; x++) {
          const p = y * pw + x;
          if (alphaSnap[p] === 0 && (alphaSnap[p - 1] || alphaSnap[p + 1] || alphaSnap[p - pw] || alphaSnap[p + pw])) {
            const i = p * 4;
            d[i] = 24; d[i + 1] = 8; d[i + 2] = 18; d[i + 3] = 255;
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

    draw(ctx, worldX, worldY, facing, action, u, opts = {}) {
      const st = this.curState;
      const time = opts.time || 0;
      const bc = this.bctx;

      bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
      bc.globalCompositeOperation = 'source-over';
      bc.clearRect(0, 0, this.W, this.H);

      if (this.ready) {
        const col = st.frame % ATLAS_COLS;
        const row = Math.floor(st.frame / ATLAS_COLS);
        const sx = col * ATLAS_CW;
        const sy = row * ATLAS_CH;

        bc.save();
        const pv = FRAME_PIVOT[st.frame];
        const pox = st.ox + (pv ? pv.ox : 0);
        const poy = st.oy + (pv ? pv.oy : 0);
        const prot = st.rot + (pv ? pv.rot : 0);
        const psx = (opts.squashX || 1) * st.sx * (pv ? pv.sx : 1);
        const psy = (opts.squashY || 1) * st.sy * (pv ? pv.sy : 1);
        if (st.smoothRun && this.runParts) {
          // 100% Razor-Sharp HD 60FPS Layered Sprint (ZERO staircase slicing, ZERO horizontal tears!):
          // 2-Segment Feathered S-Curve Ponytail + Smooth Pivoted Sleeve/Skirt/Arm + Seamless Cel-Shaded Legs!
          bc.translate(this.AX + pox, this.AY + poy);
          if (prot) bc.rotate(prot);
          bc.scale(psx, psy);
          const ph = st.runPhase;
          const amp = 0.45 + 0.55 * (st.runSpd || 1);
          const rp = this.runParts;

          // 1) Rear (Left) articulated 60FPS anime leg
          this._drawAnimeRunLeg(bc, -1.5, -56, ph + Math.PI, amp, true);
          // 2) Flowing crimson inner kimono lining flap reacting smoothly to stride
          this._drawRunKimonoFlap(bc, ph, amp);
          // 3) Intact HD Back Kimono Sleeve smoothly fluttering around shoulder (154, 140) — ZERO slicing!
          this._drawPivotedPart(bc, rp.sleeve, 154, 140, Math.sin(ph * 2 + 0.7) * 0.11 * amp, 0, Math.cos(ph * 2) * 0.05 * amp);
          // 4) Intact HD White Plum-Blossom Back Skirt billowing around hip (166, 200) — ZERO sliced flowers!
          this._drawPivotedPart(bc, rp.skirt, 166, 200, Math.sin(ph * 2 + 0.2) * 0.13 * amp, 0, Math.sin(ph * 2 - 0.6) * 0.06 * amp);
          // 5) Front (Right) articulated 60FPS anime leg
          this._drawAnimeRunLeg(bc,  2.5, -55, ph, amp, false);
          // 6) 2-Segment Feathered HD High Ponytail (Root rotates at butterfly knot (188, 84); Tips lag smoothly in S-curve at (126, 94)!)
          const tailRot1 = Math.sin(ph * 2 - 0.5) * 0.11 * amp;
          const tailRot2 = Math.sin(ph * 2 - 1.55) * 0.15 * amp;
          bc.save();
          const rx = 188 * SCALE - this.AX, ry = 84 * SCALE - this.AY;
          bc.translate(rx, ry);
          bc.rotate(tailRot1);
          // Draw crisp HD upper ponytail root
          bc.drawImage(rp.tailRoot, -this.AX - rx, -this.AY - ry, this.W, this.H);
          // Draw lagged crimson-tipped lower ponytail smoothly chained from mid-ponytail bend (126, 94) — 100% HD, ZERO stair-steps!
          const mx = (126 - 188) * SCALE, my = (94 - 84) * SCALE;
          bc.translate(mx, my);
          bc.rotate(tailRot2);
          bc.drawImage(rp.tailTip, -this.AX - rx - mx, -this.AY - ry - my, this.W, this.H);
          bc.restore();

          // 7) Core upper body (face, butterfly hairpin, bodice, obi, hand-held katana scabbard)
          bc.drawImage(rp.core, -this.AX, -this.AY, this.W, this.H);
          // 8) Pumping front arm + floral hanging kimono sleeve pivoted cleanly at shoulder (232, 148)!
          this._drawPivotedPart(bc, rp.arm, 232, 148, -Math.sin(ph) * 0.22 * amp, Math.sin(ph * 2 - 0.7) * 0.07 * amp, 0);

          // 9) Natural periodic anime eye blink during running (~every 4.3s)
          const blinkCyc = time % 4.3;
          if (blinkCyc > 4.18) {
            const ex = 216 * SCALE - this.AX, ey = 110 * SCALE - this.AY;
            bc.fillStyle = '#f5d2be';
            bc.fillRect(ex - 6, ey - 2.5, 11, 5);
            bc.strokeStyle = '#2a1018'; bc.lineWidth = 1.4;
            bc.beginPath(); bc.moveTo(ex - 5.5, ey); bc.quadraticCurveTo(ex - 1, ey + 2.2, ex + 4.5, ey - 0.5); bc.stroke();
          }
        } else {
          // 100% Intact single-pass HD Sprite for Idle, Jump, Fall & Combat (ZERO slices, ZERO double-head glitches!)
          bc.translate(this.AX + pox, this.AY + poy);
          if (prot) bc.rotate(prot);
          bc.scale(psx, psy);
          bc.drawImage(this.atlas, sx, sy, ATLAS_CW, ATLAS_CH, -this.AX, -this.AY, this.W, this.H);
          // Natural periodic anime eye blink during Idle breathing (~every 4.1s)!
          if (st.frame <= F.idle2) {
            const idleBlink = time % 4.1;
            if (idleBlink > 3.98) {
              const ex = 191 * SCALE - this.AX, ey = 97 * SCALE - this.AY;
              bc.fillStyle = '#f5d2be';
              bc.fillRect(ex - 7, ey - 2.2, 13, 4.4);
              bc.strokeStyle = '#2a1018'; bc.lineWidth = 1.3;
              bc.beginPath(); bc.moveTo(ex - 6, ey); bc.quadraticCurveTo(ex - 1, ey + 2.0, ex + 5, ey - 0.3); bc.stroke();
            }
          }
        }
        bc.restore();

        if (opts.palaceLighting) {
          // Clean, luminous anime-preserving palace lighting (NO muddy grey wash over hair or ivory kimono!)
          const warm = opts.lanternWarmth || 0;
          bc.save();
          bc.globalCompositeOperation = 'source-atop';
          const lg = bc.createLinearGradient(0, 18, 0, this.AY);
          lg.addColorStop(0,    'rgba(255, 128, 152, ' + (0.10 + warm * 0.06) + ')');
          lg.addColorStop(0.50, 'rgba(30, 12, 36, '    + (0.06 - warm * 0.03) + ')');
          lg.addColorStop(0.84, 'rgba(18, 8, 28, 0.14)');
          lg.addColorStop(1,    'rgba(10, 4, 18, 0.28)');
          bc.fillStyle = lg;
          bc.fillRect(0, 0, this.W, this.H);
          if (warm > 0.05) {
            const wg = bc.createRadialGradient(this.AX + 14, this.AY - 90, 8, this.AX, this.AY - 74, 118);
            wg.addColorStop(0, 'rgba(255, 192, 104, ' + (warm * 0.18) + ')');
            wg.addColorStop(1, 'rgba(255, 132, 56, 0)');
            bc.fillStyle = wg;
            bc.fillRect(0, 0, this.W, this.H);
          }
          bc.restore();
        }

        const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
        if (hf > 0.05 || pf > 0.05) {
          bc.save();
          bc.globalCompositeOperation = 'source-atop';
          bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.54) + ')' : 'rgba(255, 96, 120, ' + (hf * 0.58) + ')';
          bc.fillRect(0, 0, this.W, this.H);
          bc.restore();
        }

        if (this.renderStyle === 'deadcells') {
          this._renderDeadCellsPixelPass();
        }
      }

      // 0) 60FPS Real-Physics Trailing Silk Obi Ribbons behind Feiyue (world space, behind character!)
      if (!opts.preview) this._drawWorldSilkRibbons(ctx, time);

      // Blit character onto stage (clean, razor-sharp silhouette — ZERO washed-out double-head screen ghost!)
      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale(facing, 1);

      // Permanent Visible Back-Carried / Waist Weapon (Scythe / Thunder Spear / Dual Blades) behind Feiyue when not swinging!
      const bSpecPre = BLADE_EXT[st.frame];
      if (!bSpecPre) this._drawStowedWeapon(ctx, st, time, opts);

      // Elegant Crimson-Lotus Air-Step Crest blooming beneath Feiyue's boots on Double-Jump!
      if (st.lotusStep > 0.04) {
        const lp = st.lotusStep;
        const rad = 22 + (1 - lp) * 34;
        ctx.save();
        ctx.translate(0, -6);
        ctx.scale(1, 0.34);
        ctx.rotate((1 - lp) * 1.4);
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = lp * 0.88;
        for (let k = 0; k < 8; k++) {
          ctx.save(); ctx.rotate((k / 8) * Math.PI * 2);
          ctx.fillStyle = k % 2 === 0 ? '#ff3860' : '#ffe38a';
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(6, -rad * 0.65, 0, -rad); ctx.quadraticCurveTo(-6, -rad * 0.65, 0, -4); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      if (this.renderStyle === 'deadcells') ctx.imageSmoothingEnabled = false;
      // Zero per-frame Skia shadowBlur over 410x364 offscreen sprite -> saves 2-4ms/frame while preserving crisp ink silhouette!
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.imageSmoothingEnabled = true;

      // Delicate rising restorative crimson-jade spirit motes when sipping Flask (NO cheap Flash oval rings!)
      if (st.flaskAura > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = st.flaskAura * 0.78;
        const hg = ctx.createRadialGradient(0, -76, 8, 0, -76, 52);
        hg.addColorStop(0, 'rgba(130, 255, 198, 0.34)'); hg.addColorStop(1, 'rgba(255, 76, 112, 0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -76, 52, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 7; k++) {
          const mx = Math.sin(time * 5 + k * 1.9) * 24;
          const my = -18 - ((time * 88 + k * 23) % 118);
          ctx.fillStyle = k % 2 === 0 ? '#9affcb' : '#ffe38a';
          ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 1) Commanding Lengthened Anime Steel Katana Overlay — uses EXACT sprite transform so it NEVER drifts!
      const bSpec = BLADE_EXT[st.frame];
      if (bSpec) {
        ctx.save();
        ctx.translate(st.ox, st.oy);
        if (st.rot) ctx.rotate(st.rot);
        ctx.scale((opts.squashX || 1) * st.sx, (opts.squashY || 1) * st.sy);
        this._drawCommandingKatanaBlade(ctx, bSpec, st.bladeHot || bSpec.hot, time);
        ctx.restore();
      }

      // 2) Sleek Speed-Shear Lines during Dash / Iai
      if (st.dashLines > 0.05) this._drawDashSpeedLines(ctx, st.dashLines, time);

      // 3) Authentic Muramasa / BlazBlue Calligraphic Ink-Brush Slash Arcs!
      if (st.slashArc) this._drawCalligraphicSlashVfx(ctx, st.slashArc, time);

      // 4) Sekiro / Muramasa Curved Blade-Edge Parry Ward (no floating cartoon bowtie!)
      const pf = opts.parryFlash || 0;
      if (st.parryWard > 0.05) this._drawParryWard(ctx, st.parryWard, time, pf);

      // 5) Crisp Needle-Pointed Glint Stars (Iai windup & sheath)
      if (st.glint > 0.05) this._drawGlintStar(ctx, -14 + st.ox, -72 + st.oy, 11 + st.glint * 24, '#fffbe6', '#ff3254');
      if (st.sheathGlint > 0.05) this._drawGlintStar(ctx, -12 + st.ox, -70 + st.oy, 10 + st.sheathGlint * 22, '#ffffff', '#ffe48f');

      // 6) Aerodynamic Plunge Wind-Shear & Blade Lance on Ground Slam (or crisp downward air-streaks on fast fall!)
      if (st.slamAura > 0.05) this._drawSlamWindShear(ctx, st.slamAura, time, st.oy);
      else if (st.fallWind > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = st.fallWind * 0.45;
        ctx.strokeStyle = 'rgba(255, 224, 210, 0.75)';
        ctx.lineWidth = 1.4;
        for (const [fx, fy, fl] of [[-24, -110, 38], [26, -96, 44], [-10, -138, 32]]) {
          const sh = ((time * 360 + fx * 3) % 40) - 20;
          ctx.beginPath(); ctx.moveTo(fx, fy + sh); ctx.lineTo(fx, fy + sh - fl); ctx.stroke();
        }
        ctx.restore();
      }

      // 7) Calligraphic Weapon-Switch Kanji Seal Emblem (刀 / 刃 / 镰 / 枪) blooming beside Feiyue!
      if (this.sealFlash && this.sealFlash.t > 0.01) {
        const sf = clamp(this.sealFlash.t / 0.42, 0, 1);
        const sc = 0.78 + (1 - sf) * 0.52;
        ctx.save();
        ctx.scale(facing, 1); // Keep Kanji right-reading regardless of facing!
        ctx.translate(facing * -42, -98 - (1 - sf) * 14);
        ctx.scale(sc, sc);
        ctx.globalAlpha = Math.sin(sf * Math.PI * 0.85);
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = this.sealFlash.col; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = this.sealFlash.col; ctx.globalAlpha = Math.sin(sf * Math.PI * 0.85) * 0.45;
        ctx.font = '900 26px "Noto Serif SC", Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText(this.sealFlash.ch, 0, 9);
        ctx.fillStyle = '#fff9ee'; ctx.globalAlpha = Math.sin(sf * Math.PI * 0.85);
        ctx.font = '900 22px "Noto Serif SC", Georgia, serif';
        ctx.fillText(this.sealFlash.ch, 0, 8);
        ctx.restore();
      }

      ctx.restore();

      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    // ==================== 60FPS Vanillaware Articulated Anime Running Legs & Soft Silk Kimono Lining ====================
    _drawRunKimonoFlap(ctx, ph, amp) {
      const sway = Math.sin(ph * 2 - 0.4) * 5.0 * amp;
      ctx.save();
      // Soft painterly rounded crimson silk inner lining with delicate ivory outer piping (NO sharp geometric triangle!)
      const kg = ctx.createLinearGradient(-18, -56, -8, -16);
      kg.addColorStop(0, '#781026');
      kg.addColorStop(0.55, '#9e1934');
      kg.addColorStop(1, '#58091a');
      ctx.fillStyle = kg;
      ctx.strokeStyle = '#240c16';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-22, -48);
      ctx.bezierCurveTo(-20 - sway * 0.3, -34, -24 - sway * 0.8, -22, -18 - sway, -15);
      ctx.bezierCurveTo(-10 - sway * 0.5, -14, -1 - sway * 0.2, -21, 3, -34);
      ctx.lineTo(4, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle ivory-gold silk inner hem highlight matching upper kimono
      ctx.strokeStyle = 'rgba(246, 224, 206, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-17 - sway, -16.5);
      ctx.quadraticCurveTo(-8 - sway * 0.4, -16, 1.5, -28);
      ctx.stroke();
      ctx.restore();
    }

    _drawAnimeRunLeg(ctx, hx, hy, p, amp, isRear) {
      // Pure 60FPS biomechanical 2-bone human running kinematics (180° opposite phase for Rear vs Front leg!)
      const aThigh = -0.06 + Math.sin(p) * 0.72 * amp;
      const kneeFlex = (0.20 + 0.56 * (1 - Math.cos(p - 0.58))) * (0.55 + 0.45 * amp);
      const aShin = aThigh - kneeFlex;

      // Anchor hip slightly higher (-62) tucked completely UNDER kimono waist fold -> ZERO seam gap!
      const h0x = hx, h0y = hy - 5;
      const L1 = 33.5; // tucked hip -> knee
      const L2 = 28.5; // knee -> ankle
      const kx = h0x + Math.sin(aThigh) * L1;
      const ky = h0y + Math.cos(aThigh) * L1;
      const ax = kx + Math.sin(aShin) * L2;
      const ay = ky + Math.cos(aShin) * L2;

      // Perpendiculars pointing toward FRONT (+X when leg hangs down) for thigh & shin
      const tfx = Math.cos(aThigh), tfy = -Math.sin(aThigh);
      const sfx = Math.cos(aShin),  sfy = -Math.sin(aShin);
      // Average knee bisector normal for seamless outer knee curve & inner knee crease!
      let bfx = tfx + sfx, bfy = tfy + sfy;
      const bl = Math.hypot(bfx, bfy) || 1;
      bfx /= bl; bfy /= bl;

      // Sculpted feminine anime leg widths
      const rHip = 6.9, rKnee = 4.6, rCalf = 4.9, rAnk = 2.7;
      // Mid-calf point (36% down shin — authentic anime calf curve!)
      const cmx = lerp(kx, ax, 0.36), cmy = lerp(ky, ay, 0.36);
      // Stocking top seam (44% down thigh from tucked hip — natural zettai-ryouiki skin peek!)
      const stx = lerp(h0x, kx, 0.46), sty = lerp(h0y, ky, 0.46);
      const rSt = lerp(rHip, rKnee, 0.46);

      const skinHi   = isRear ? '#cfa08c' : '#f6d5c1';
      const skinLo   = isRear ? '#b58472' : '#dfa992';
      const stockHi  = isRear ? '#38202f' : '#56374b';
      const stockLo  = isRear ? '#1e1019' : '#2d1a27';
      const garterCol = isRear ? '#7a1228' : '#b81c3a';
      const bootCol  = isRear ? '#1d1018' : '#2c1922';
      const goldCol  = isRear ? '#a87c34' : '#e0aa4e';
      const lineCol  = '#220c16';

      // Build ONE unified organic anime leg silhouette path (ZERO mechanical ball-joint circle at knee!)
      const traceFullLegPath = () => {
        ctx.beginPath();
        // Front contour: Hip front -> Thigh front -> Smooth Knee Cap -> Shin front -> Ankle front
        ctx.moveTo(h0x + tfx * rHip, h0y + tfy * rHip);
        ctx.quadraticCurveTo(
          stx + tfx * (rSt + 0.6), sty + tfy * (rSt + 0.6),
          kx + bfx * (rKnee + 0.5), ky + bfy * (rKnee + 0.5)
        );
        ctx.quadraticCurveTo(
          cmx + sfx * (rCalf * 0.85), cmy + sfy * (rCalf * 0.85),
          ax + sfx * rAnk, ay + sfy * rAnk
        );
        // Bottom around ankle -> Back contour: Ankle back -> Sculpted Calf swell -> Inner Knee Crease -> Hip back
        ctx.lineTo(ax - sfx * rAnk, ay - sfy * rAnk);
        ctx.quadraticCurveTo(
          cmx - sfx * (rCalf * 1.18), cmy - sfy * (rCalf * 1.18),
          kx - bfx * (rKnee * 0.82), ky - bfy * (rKnee * 0.82)
        );
        ctx.quadraticCurveTo(
          stx - tfx * (rSt + 0.8), sty - tfy * (rSt + 0.8),
          h0x - tfx * rHip, h0y - tfy * rHip
        );
        ctx.closePath();
      };

      ctx.save();

      // 1) Fill entire unified leg silhouette with smooth plum thigh-high stocking shading
      traceFullLegPath();
      const lg = ctx.createLinearGradient(kx + bfx * 8, ky, kx - bfx * 8, ky);
      lg.addColorStop(0, stockHi); lg.addColorStop(1, stockLo);
      ctx.fillStyle = lg;
      ctx.fill();

      // 2) Clip inside unified leg silhouette to paint bare warm skin upper thigh + crimson-gold stocking rim cleanly!
      ctx.save();
      traceFullLegPath();
      ctx.clip();
      const sg = ctx.createLinearGradient(h0x + tfx * 7, h0y, h0x - tfx * 7, h0y);
      sg.addColorStop(0, skinHi); sg.addColorStop(1, skinLo);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(h0x + tfx * 16, h0y + tfy * 16);
      ctx.lineTo(stx + tfx * 16, sty + tfy * 16);
      ctx.lineTo(stx - tfx * 16, sty - tfy * 16);
      ctx.lineTo(h0x - tfx * 16, h0y - tfy * 16);
      ctx.closePath();
      ctx.fill();

      // Crisp crimson + gold garter band cleanly clipped to leg edge!
      ctx.strokeStyle = garterCol; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(stx + tfx * 12, sty + tfy * 12); ctx.lineTo(stx - tfx * 12, sty - tfy * 12); ctx.stroke();
      ctx.strokeStyle = goldCol; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(stx + tfx * 12, sty + tfy * 12); ctx.lineTo(stx - tfx * 12, sty - tfy * 12); ctx.stroke();

      // Subtle glossy highlight ribbon down the front shin of the stocking (hand-painted anime polish!)
      if (!isRear) {
        ctx.strokeStyle = 'rgba(220, 170, 200, 0.22)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(stx + tfx * 2.2, sty + tfy * 2.2);
        ctx.quadraticCurveTo(kx + bfx * 2.4, ky + bfy * 2.4, ax + sfx * 1.2, ay + sfy * 1.2);
        ctx.stroke();
      }
      ctx.restore();

      // 3) Single continuous outer anime ink outline around the whole leg (ZERO internal knee line!)
      traceFullLegPath();
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 4) Sleek Anime Dark-Plum Ankle Boot with Gold Collar & Toe Extension!
      const bootAng = clamp(aShin * 0.65 + Math.max(0, -Math.sin(p)) * 0.35, -0.55, 0.45);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(-bootAng);
      ctx.fillStyle = bootCol;
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.45;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-3.8, -6.5);
      ctx.lineTo(3.4, -6.5);
      ctx.lineTo(4.6, 0.5);
      ctx.quadraticCurveTo(10.5, 2.0, 12.2, 4.8);
      ctx.quadraticCurveTo(11.6, 7.2, 7.5, 7.0);
      ctx.lineTo(-4.4, 6.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = goldCol; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-3.4, -4.8); ctx.lineTo(3.2, -4.8); ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-2.2, 1.5); ctx.lineTo(4.2, 4.8); ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    drawFloorReflection(ctx, worldX, floorY, heroY, facing) {
      if (!this.ready) return;
      const dist = Math.max(0, floorY - heroY);
      if (dist > 170) return;
      const alpha = 0.19 * (1 - dist / 170);
      ctx.save();
      ctx.beginPath(); ctx.rect(Math.round(worldX) - 180, floorY, 360, 76); ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(worldX), floorY + dist * 0.28);
      ctx.scale(facing, -0.42);
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.restore();
    }

    // ==================== Lengthened Hand-Drawn Anime Steel Katana / Dual Blades / Blood Scythe ====================
    _drawCommandingKatanaBlade(ctx, b, hot, time) {
      const ws = this.weaponStyle || 'katana';
      const wpal = this._getWeaponPalette();

      // 0) Thunder Dragon Spear (天雷绯枪 · 穿云): Extra-long crimson-gold dragon lance + crackling lightning spearhead!
      if (ws === 'spear') {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.ang * 0.45); // Forward thrust alignment!
        const L = b.len * 1.62;
        ctx.fillStyle = '#5c1022'; ctx.strokeStyle = '#14050c'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(-24, -2.4, L + 10, 4.8, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e6b850'; ctx.fillRect(L - 16, -4.2, 10, 8.4); ctx.strokeRect(L - 16, -4.2, 10, 8.4);
        // Fluttering crimson silk tassel
        ctx.strokeStyle = '#ff3658'; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(L - 14, 3); ctx.quadraticCurveTo(L - 22, 14, L - 30, 18 + Math.sin(time * 24) * 4); ctx.stroke();
        // Razor blazing thunder spearhead
        const sg = ctx.createLinearGradient(L - 8, 0, L + 40, 0);
        sg.addColorStop(0, '#2482e6'); sg.addColorStop(0.55, '#86ecff'); sg.addColorStop(1, '#ffffff');
        ctx.fillStyle = sg; ctx.strokeStyle = '#101828'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(L - 8, -4.2); ctx.quadraticCurveTo(L + 16, -8.5, L + 42, 0);
        ctx.quadraticCurveTo(L + 16, 8.5, L - 8, 4.2); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Crackling spiral lightning filament along spear!
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = hot ? '#ffe87c' : '#7ce8ff'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const sx = 12 + (i / 8) * (L + 28);
          const sy = Math.sin(i * 2.1 + time * 42) * 7;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
        ctx.restore();
        return;
      }

      // 1) Blood Scythe (业火血镰 · 断魂): Extended dark-iron shaft + huge hooked crimson-violet reaper crescent head!
      if (ws === 'scythe') {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.ang);
        const L = b.len * 1.32;
        // Long lacquered crimson-black reaper pole
        ctx.fillStyle = '#240c1e'; ctx.strokeStyle = '#0e040c'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(-18, -2.8, L + 14, 5.6, 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#c842ff'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(L - 6, 0); ctx.stroke();
        // Ornate bronze-violet collar at scythe head
        ctx.fillStyle = '#d4a24e';
        ctx.fillRect(L - 10, -5, 10, 10); ctx.strokeRect(L - 10, -5, 10, 10);
        // Sweeping hooked crescent reaper blade curving inward (+Y)
        ctx.save();
        ctx.translate(L - 4, 0);
        const sg = ctx.createLinearGradient(0, -10, -34, 62);
        sg.addColorStop(0, '#f4d8ff'); sg.addColorStop(0.42, '#c842ff'); sg.addColorStop(0.82, '#ff2e64'); sg.addColorStop(1, '#580a28');
        ctx.fillStyle = sg; ctx.strokeStyle = '#18051c'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(4, -9);
        ctx.quadraticCurveTo(22, 26, -34, 64);
        ctx.quadraticCurveTo(-2, 30, -6, 6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Glowing white-crimson cutting inner edge
        ctx.strokeStyle = hot ? '#fff6e0' : '#ff8ec0'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-4, 6); ctx.quadraticCurveTo(-1, 30, -32, 62); ctx.stroke();
        ctx.restore();
        ctx.restore();
        return;
      }

      // 2) Dual Shadow Blades (幽影双刃 · 苍岚): Renders compact swift primary blade + twin off-hand emerald-cyan spirit blade!
      if (ws === 'dual') {
        ctx.save();
        ctx.translate(b.x - 10, b.y + 8);
        ctx.rotate(b.ang + 0.34);
        const dl = b.len * 0.72;
        ctx.globalAlpha = 0.90;
        const dg = ctx.createLinearGradient(0, 0, dl, 0);
        dg.addColorStop(0, '#144c44'); dg.addColorStop(0.55, '#58e6b4'); dg.addColorStop(1, '#e8fff8');
        ctx.fillStyle = dg; ctx.strokeStyle = '#0c2420'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, -2.0); ctx.lineTo(dl * 0.85, -1.6); ctx.lineTo(dl, 0.5); ctx.lineTo(dl * 0.84, 2.5); ctx.lineTo(0, 2.2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.ang);

      const L = ws === 'dual' ? b.len * 0.84 : b.len;
      const k = b.k; // exact parabolic sori y(s) = k * s^2 (k < 0: concave spine -Y, convex cutting edge +Y)
      const steps = 16;

      const spinePts = [];
      const ridgePts = [];
      const edgePts = [];

      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const s = f * L;
        const yc = k * s * s;
        // Normal to y(s) = k*s^2 is (-2*k*s, 1) / hypot
        const dy = 2 * k * s;
        const invN = 1 / Math.hypot(1, dy);
        const nx = -dy * invN;
        const ny = invN;

        // Authentic Japanese katana taper: sturdy 4.8px base (cleanly covers original sprite blade),
        // graceful taper to kissaki at f > 0.84, razor-pointed tip at f = 1!
        let halfSpine, halfEdge;
        if (f < 0.84) {
          const u = f / 0.84;
          halfSpine = lerp(2.25, 1.55, u);
          halfEdge  = lerp(2.65, 2.05, u);
        } else {
          const u = (f - 0.84) / 0.16;
          halfSpine = lerp(1.55, 0.0, Math.pow(u, 0.85));
          halfEdge  = lerp(2.05, 0.0, Math.pow(u, 1.35));
        }

        spinePts.push([s - nx * halfSpine, yc - ny * halfSpine]);
        ridgePts.push([s - nx * (halfSpine * 0.18), yc - ny * (halfSpine * 0.18)]);
        edgePts.push([s + nx * halfEdge, yc + ny * halfEdge]);
      }

      // Subtle translucent crimson-spirit aura ONLY on heavy/crit strikes (never an opaque neon tube!)
      if (hot) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const auraG = ctx.createLinearGradient(14, 0, L + 4, k * L * L);
        auraG.addColorStop(0, 'rgba(255, 42, 82, 0)');
        auraG.addColorStop(0.35, 'rgba(255, 64, 96, 0.34)');
        auraG.addColorStop(0.88, 'rgba(255, 214, 130, 0.48)');
        auraG.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = auraG;
        ctx.beginPath();
        ctx.moveTo(spinePts[2][0], spinePts[2][1]);
        for (let i = 3; i <= steps; i++) ctx.lineTo(spinePts[i][0], spinePts[i][1]);
        for (let i = steps; i >= 2; i--) ctx.lineTo(edgePts[i][0], edgePts[i][1] + 1.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 1) Base dark steel spine half (matches Feiyue's sprite sword palette 100%)
      ctx.beginPath();
      ctx.moveTo(spinePts[0][0], spinePts[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(spinePts[i][0], spinePts[i][1]);
      for (let i = steps; i >= 0; i--) ctx.lineTo(edgePts[i][0], edgePts[i][1]);
      ctx.closePath();
      const baseSteel = ctx.createLinearGradient(0, -3, L, k * L * L + 3);
      baseSteel.addColorStop(0, '#788096');
      baseSteel.addColorStop(0.45, '#9ea8be');
      baseSteel.addColorStop(1, '#c9d2e6');
      ctx.fillStyle = baseSteel;
      ctx.fill();

      // 2) Gleaming razor-white polished cutting face (shinogi ridge -> ha cutting edge)
      ctx.beginPath();
      ctx.moveTo(ridgePts[0][0], ridgePts[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(ridgePts[i][0], ridgePts[i][1]);
      for (let i = steps; i >= 0; i--) ctx.lineTo(edgePts[i][0], edgePts[i][1]);
      ctx.closePath();
      const edgeSteel = ctx.createLinearGradient(0, 0, L, k * L * L);
      edgeSteel.addColorStop(0, '#dce3f2');
      edgeSteel.addColorStop(0.55, '#f4f7ff');
      edgeSteel.addColorStop(1, '#ffffff');
      ctx.fillStyle = edgeSteel;
      ctx.fill();

      // 3) Crisp anime dark-ink outline matching the 2D hand-drawn character lineart!
      ctx.beginPath();
      ctx.moveTo(spinePts[0][0], spinePts[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(spinePts[i][0], spinePts[i][1]);
      for (let i = steps; i >= 0; i--) ctx.lineTo(edgePts[i][0], edgePts[i][1]);
      ctx.closePath();
      ctx.strokeStyle = '#1e121e';
      ctx.lineWidth = 1.15;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 4) Fine weapon-specific hamon edge highlight strictly on the convex cutting edge
      ctx.strokeStyle = hot ? wpal.hamonHot : wpal.hamon;
      ctx.lineWidth = hot ? 1.35 : 0.9;
      ctx.beginPath();
      ctx.moveTo(edgePts[1][0], edgePts[1][1]);
      for (let i = 2; i <= steps; i++) ctx.lineTo(edgePts[i][0], edgePts[i][1]);
      ctx.stroke();

      // 5) Traveling subtle metallic specular glint along the blade face
      const glIdx = clamp(Math.floor((0.28 + ((time * 2.2) % 0.62)) * steps), 2, steps - 2);
      const gp = ridgePts[glIdx];
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.ellipse(gp[0], gp[1], 6.5, 1.15, Math.atan2(2 * k * (glIdx / steps * L), 1), 0, Math.PI * 2);
      ctx.fill();

      // 6) Small brass/gold habaki collar at s=0..5 so the extended steel fuses seamlessly into her sprite tsuba
      ctx.fillStyle = '#d4a24e';
      ctx.strokeStyle = '#2d1814';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.rect(-1, -2.5, 5.2, 5.2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    // ==================== Muramasa / BlazBlue Calligraphic Ink-Brush Slash Arcs ====================
    _drawCalligraphicSlashVfx(ctx, arc, time) {
      const p = clamp(arc.p, 0, 1);
      // Fast explosive appear, smooth ink-dissolve fade!
      const env = p < 0.18 ? easeOut(p / 0.18) : Math.pow(1 - (p - 0.18) / 0.82, 1.35);
      if (env <= 0.02) return;

      const ws = this.weaponStyle || 'katana';
      const pal = this._getWeaponPalette();
      const reachScale = ws === 'scythe' ? 1.42 : (ws === 'dual' ? 0.92 : 1.0);
      // Thunder Dragon Spear Signature Piercing Lightning Thrust Lance VFX (distinct from sword arcs!)
      if (ws === 'spear' && arc.kind !== 'iai') {
        ctx.save();
        const len = (arc.hot ? 275 : 225) * (0.65 + easeOutCubic(p) * 0.45);
        const yOff = arc.kind === 'rise' ? -92 : (arc.kind === 'air' ? -64 : -76);
        const ang = arc.kind === 'rise' ? -0.34 : (arc.kind === 'air' ? 0.24 : -0.02);
        ctx.translate(22, yOff);
        ctx.rotate(ang);
        ctx.globalAlpha = env * 0.72;
        this._drawNeedleSlashBeam(ctx, len * 0.44, 0, 0, len * 1.08, (arc.hot ? 22 : 15) * env, '#0c244a', '#1b64c8');
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = env;
        this._drawNeedleSlashBeam(ctx, len * 0.46, 0, 0, len, (arc.hot ? 13 : 9) * env, arc.hot ? '#ffbe38' : '#46c6ff', '#ffffff');
        // Spiral wind-shockwave rings around the thrust spear axis!
        ctx.strokeStyle = arc.hot ? '#ffe87c' : '#8ceeff'; ctx.lineWidth = 2.0 * env;
        for (let r = 0; r < 3; r++) {
          const rx = 44 + r * (len * 0.24) + (1 - p) * 18;
          const ry = (18 + r * 5) * (0.7 + p * 0.4);
          ctx.beginPath(); ctx.ellipse(rx, 0, 7, ry, 0, 0, Math.PI * 2); ctx.stroke();
        }
        // Jagged crackling lightning bolt along thrust beam
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i <= 7; i++) {
          const lx = (i / 7) * len;
          const ly = Math.sin(i * 3.2 + time * 50) * (10 * env);
          if (i === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
        }
        ctx.stroke();
        if (p < 0.72) this._drawGlintStar(ctx, len * 0.92, 0, (arc.hot ? 24 : 16) * env, '#ffffff', '#63e8ff');
        ctx.restore();
        return;
      }
      // Special Razor-Sharp Dimensional Flash Cut for Iai!
      if (arc.kind === 'iai') {
        ctx.save();
        const len = (230 + easeOutCubic(p) * 120) * (ws === 'scythe' ? 1.18 : 1.0);
        // Dark sumi-crimson spatial tear backing
        ctx.globalAlpha = env * 0.72;
        this._drawNeedleSlashBeam(ctx, 42, -72, -0.04, len * 1.06, 20 * env, '#2c0410', '#690922');
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = env;
        this._drawNeedleSlashBeam(ctx, 44, -72, -0.04, len, 13 * env, pal.coreHot, '#ffffff');
        this._drawNeedleSlashBeam(ctx, 26, -62, 0.11, len * 0.82, 6.5 * env, pal.edgeHot, '#ffffff');
        this._drawNeedleSlashBeam(ctx, 52, -82, -0.14, len * 0.68, 4.5 * env, pal.wispHot, '#ffffff');
        this._drawGlintStar(ctx, 44 + len * 0.45, -74, 26 * env, '#ffffff', pal.edgeHot);
        ctx.restore();
        return;
      }

      let cx = 24, cy = -74, rx = 152, ry = 40, a0 = -1.05, a1 = 0.52, tilt = 0.02;
      if (arc.kind === 'horiz') {
        cx = 26; cy = -76; rx = 164; ry = 40; a0 = -0.96; a1 = 0.58; tilt = -0.04;
      } else if (arc.kind === 'rise') {
        cx = 20; cy = -82; rx = 152; ry = 118; a0 = 0.90; a1 = -1.36; tilt = -0.14;
      } else if (arc.kind === 'cleave') {
        cx = 22; cy = -78; rx = 180; ry = 142; a0 = -1.86; a1 = 0.66; tilt = 0.06;
      } else if (arc.kind === 'air') {
        cx = 20; cy = -78; rx = 150; ry = 98; a0 = -1.38; a1 = 0.86; tilt = 0.05;
      }
      rx *= reachScale;
      ry *= (ws === 'scythe' ? 1.28 : reachScale);

      const head = lerp(a0, a1, easeOutCubic(clamp(p * 1.42, 0, 1)));
      const tail = lerp(a0, a1, Math.pow(clamp((p - 0.10) * 1.14, 0, 1), 1.42));
      if (Math.abs(head - tail) < 0.05) return;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      // Hand-painted jagged sumi-ink brush crescent (organic dry-brush notches on inner edge, razor tip at head!)
      const buildBrushPath = (radScale, maxThick, offsetAng, jagged = 0) => {
        const steps = 32;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const f = i / steps;
          const a = lerp(tail, head, f) + offsetAng;
          const x = Math.cos(a) * rx * radScale;
          const y = Math.sin(a) * ry * radScale;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        for (let i = steps; i >= 0; i--) {
          const f = i / steps;
          const a = lerp(tail, head, f) + offsetAng;
          const prof = Math.pow(f, 1.32) * Math.pow(1 - f, 0.44) * 2.60;
          // Organic dry-brush speed-notches along trailing inner edge (looks genuinely hand-drawn, NOT geometric!)
          const notch = jagged > 0 ? (1 + Math.sin(f * 27 + p * 8) * 0.18 * jagged * (1 - f * 0.65) + Math.sin(f * 53) * 0.10 * jagged) : 1;
          const th = clamp(prof * notch, 0, 1.25) * maxThick * env;
          const x = Math.cos(a) * (rx * radScale - th * 1.18);
          const y = Math.sin(a) * (ry * radScale - th);
          ctx.lineTo(x, y);
        }
        ctx.closePath();
      };

      const tx = Math.cos(tail) * rx, ty = Math.sin(tail) * ry;
      const hx = Math.cos(head) * rx, hy = Math.sin(head) * ry;

      // Layer 1: Heavy dark sumi-ink outer smear with dry-brush notches
      ctx.save();
      ctx.globalAlpha = env * 0.80;
      const inkG = ctx.createLinearGradient(tx, ty, hx, hy);
      inkG.addColorStop(0, 'rgba(26, 2, 12, 0)');
      inkG.addColorStop(0.28, pal.ink1);
      inkG.addColorStop(0.82, pal.ink2);
      inkG.addColorStop(1, pal.inkTip);
      ctx.fillStyle = inkG;
      buildBrushPath(1.03, arc.hot ? 48 : 34, 0, 1.0);
      ctx.fill();
      ctx.restore();

      // Layer 2: Chromatic Blood-Moon Core + Molten Gold Edge (screen blend!)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = env * 0.96;
      const coreG = ctx.createLinearGradient(tx, ty, hx, hy);
      coreG.addColorStop(0, 'rgba(210, 20, 56, 0)');
      coreG.addColorStop(0.32, arc.hot ? pal.coreHot : pal.core);
      coreG.addColorStop(0.74, arc.hot ? pal.edgeHot : pal.edge);
      coreG.addColorStop(1, '#ffffff');
      // Soft outer additive glow pass (replaces expensive per-frame shadowBlur!)
      ctx.fillStyle = arc.hot ? pal.glowHot : pal.glow;
      ctx.globalAlpha = env * 0.34;
      buildBrushPath(1.01, arc.hot ? 38 : 26, 0, 0.55);
      ctx.fill();

      ctx.globalAlpha = env * 0.96;
      ctx.fillStyle = coreG;
      buildBrushPath(1.0, arc.hot ? 26 : 18, 0, 0.55);
      ctx.fill();

      // Layer 3: Razor-thin white-hot cutting edge right along the outer arc
      ctx.fillStyle = '#fffcf5';
      buildBrushPath(1.005, arc.hot ? 9.0 : 5.8, 0, 0);
      ctx.fill();

      // Layer 4: Three crisp dry-brush ink-filaments (飞白速线) + trailing spark flecks
      ctx.globalAlpha = env * 0.72;
      ctx.fillStyle = arc.hot ? pal.wispHot : pal.wisp;
      buildBrushPath(1.10, arc.hot ? 5.2 : 3.6, -0.05, 0);
      ctx.fill();
      buildBrushPath(0.86, arc.hot ? 4.8 : 3.2, 0.06, 0);
      ctx.fill();
      buildBrushPath(1.16, arc.hot ? 3.2 : 2.2, -0.11, 0);
      ctx.fill();

      // Layer 5: Blinding cross-spark at the sweeping blade tip!
      if (p < 0.70) {
        this._drawGlintStar(ctx, hx, hy, (arc.hot ? 22 : 13) * env, '#ffffff', arc.hot ? pal.edgeHot : pal.glow);
      }

      // Dual Shadow Blades Bonus Cross-Arc! (Creates unmistakable twin-blade X-flurry silhouette!)
      if (ws === 'dual') {
        ctx.save();
        ctx.scale(0.92, -0.86);
        ctx.rotate(-0.24);
        ctx.globalAlpha = env * 0.86;
        ctx.fillStyle = pal.coreHot;
        buildBrushPath(0.96, 17, 0.04, 0.4);
        ctx.fill();
        ctx.fillStyle = '#eafffa';
        buildBrushPath(0.97, 5.2, 0.04, 0);
        ctx.fill();
        ctx.restore();
      }
      // Blood Scythe Outer Violet-Crimson Reaper Crescent Ring!
      if (ws === 'scythe') {
        ctx.save();
        ctx.globalAlpha = env * 0.78;
        ctx.fillStyle = pal.edgeHot;
        buildBrushPath(1.13, 12, -0.03, 0.85);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      ctx.restore();
    }

    _drawNeedleSlashBeam(ctx, x, y, ang, len, halfW, outerCol, coreCol) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.save();
      ctx.globalAlpha *= 0.34;
      ctx.fillStyle = outerCol;
      ctx.beginPath();
      ctx.moveTo(-len * 0.52, 0);
      ctx.quadraticCurveTo(0, -halfW * 1.9, len * 0.72, 0);
      ctx.quadraticCurveTo(0, halfW * 1.9, -len * 0.52, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = outerCol;
      ctx.beginPath();
      ctx.moveTo(-len * 0.45, 0);
      ctx.quadraticCurveTo(0, -halfW, len * 0.65, 0);
      ctx.quadraticCurveTo(0, halfW, -len * 0.45, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = coreCol;
      ctx.beginPath();
      ctx.moveTo(-len * 0.38, 0);
      ctx.quadraticCurveTo(0, -halfW * 0.42, len * 0.62, 0);
      ctx.quadraticCurveTo(0, halfW * 0.42, -len * 0.38, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // ==================== Sekiro / Muramasa Curved Blade-Edge Parry Guard ====================
    _drawParryWard(ctx, strength, time, flash) {
      ctx.save();
      // Centered strictly along the raised upright parry katana blade (36,-95 -> 68,-196)!
      const x = 52, y = -132;
      const pulse = 1 + Math.sin(time * 24) * 0.04 + flash * 0.28;
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(strength * 0.90, 0, 1);

      // Sleek curved translucent vermilion-gold energy deflection shield right along the upright katana!
      const g = ctx.createLinearGradient(x - 4, y - 58, x + 20, y + 48);
      g.addColorStop(0, 'rgba(255, 232, 156, 0)');
      g.addColorStop(0.25, flash > 0.2 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 214, 120, 0.58)');
      g.addColorStop(0.55, flash > 0.2 ? 'rgba(255, 224, 130, 0.92)' : 'rgba(235, 42, 78, 0.62)');
      g.addColorStop(1, 'rgba(180, 16, 44, 0)');
      ctx.fillStyle = flash > 0.2 ? 'rgba(255, 255, 255, 0.26)' : 'rgba(255, 207, 102, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x - 16, y, 34 * pulse, 64 * pulse, 0.26, -1.08, 1.08);
      ctx.ellipse(x - 24, y, 22 * pulse, 52 * pulse, 0.26, 1.08, -1.08, true);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x - 16, y, 26 * pulse, 56 * pulse, 0.26, -1.06, 1.06);
      ctx.ellipse(x - 24, y, 22 * pulse, 52 * pulse, 0.26, 1.06, -1.06, true);
      ctx.closePath();
      ctx.fill();

      // Crisp broken Eastern moon-crest brush ring around blade deflection center (rotating smoothly!)
      ctx.save();
      ctx.translate(x + 2, y - 4);
      ctx.rotate(time * 2.8);
      ctx.strokeStyle = flash > 0.2 ? '#ffffff' : 'rgba(255, 232, 156, 0.82)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 22 * pulse, -0.8, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 22 * pulse, Math.PI - 0.8, Math.PI + 1.2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 76, 108, 0.72)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 0, 15 * pulse, 0.4, 2.5); ctx.stroke();
      ctx.restore();

      // Sekiro / Nine Sols Radial Metallic Spark Corona on Successful Deflect!
      if (flash > 0.08) {
        ctx.save();
        ctx.translate(x + 5, y - 6);
        const rays = 12;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 + time * 1.4;
          const r1 = 10 + (1 - flash) * 18;
          const r2 = r1 + (i % 2 === 0 ? 48 : 28) * flash;
          ctx.strokeStyle = i % 2 === 0 ? '#fffbe6' : '#ffcf54';
          ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Razor spark star right at the sword deflection point!
      this._drawGlintStar(ctx, x + 5, y - 6, (flash > 0.2 ? 30 : 12) * pulse, '#ffffff', flash > 0.2 ? '#ffe38a' : '#ff4668');
      ctx.restore();
    }

    // ==================== Aerodynamic Plunge Wind-Shear & Lance Tip (No Flat Diamond Kite!) ====================
    _drawSlamWindShear(ctx, alpha, time, oy) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha * 0.88, 0, 1);

      // Piercing crimson-gold lance-tip flare strictly along the measured slam blade axis (-9,-56 -> ang 1.292)!
      this._drawNeedleSlashBeam(ctx, 8, -4 + oy, 1.292, 122, 8.5, '#e6183c', '#fff4cc');

      // High-speed aerodynamic wind-shear streaks streaming upward on both sides
      const streaks = [[-32, -98, 68], [-18, -126, 82], [24, -108, 72], [38, -86, 56]];
      ctx.lineCap = 'round';
      for (let i = 0; i < streaks.length; i++) {
        const [sx, sy, len] = streaks[i];
        const shift = ((time * 420 + i * 37) % 60) - 30;
        const g = ctx.createLinearGradient(sx, sy + shift + len, sx, sy + shift);
        g.addColorStop(0, 'rgba(255, 68, 104, 0)');
        g.addColorStop(0.5, i % 2 === 0 ? 'rgba(255, 226, 152, 0.65)' : 'rgba(255, 76, 112, 0.65)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy + shift + len);
        ctx.lineTo(sx, sy + shift);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawDashSpeedLines(ctx, alpha, time) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha * 0.72, 0, 1);
      ctx.lineCap = 'round';
      for (const [y, len, col] of [[-96, 86, '#ff6888'], [-64, 112, '#ffe38a'], [-34, 78, '#d482ff']]) {
        const g = ctx.createLinearGradient(-16 - len, y, -10, y);
        g.addColorStop(0, 'rgba(255, 90, 120, 0)');
        g.addColorStop(1, col);
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(-16 - len, y); ctx.lineTo(-10, y); ctx.stroke();
      }
      ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol) {
      ctx.save();
      ctx.fillStyle = haloCol;
      ctx.globalAlpha *= 0.32;
      ctx.beginPath(); ctx.arc(x, y, size * 0.58, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = haloCol;
      ctx.beginPath();
      ctx.moveTo(x - size, y); ctx.lineTo(x - 1.8, y - 1.8); ctx.lineTo(x, y - size * 0.72);
      ctx.lineTo(x + 1.8, y - 1.8); ctx.lineTo(x + size, y); ctx.lineTo(x + 1.8, y + 1.8);
      ctx.lineTo(x, y + size * 0.72); ctx.lineTo(x - 1.8, y + 1.8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = coreCol;
      ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  global.FeiyueRig = Feiyue2DRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_CELL = CELL;
})(window);
