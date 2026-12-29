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
        ox: 0, oy: 0, rot: 0, spinRot: 0, sx: 1, sy: 1,
        smoothRun: false, runPhase: 0, runSpd: 1,
        slashArc: null,
        bladeHot: false,
        smear: null,
        flaskAura: 0,
        fallWind: 0,
        parryWard: 0, glint: 0, sheathGlint: 0, slamAura: 0, dashLines: 0,
      };

      // Continuous 60FPS Verlet-chain Crimson-Gold Obi Silk Ribbons (Celeste / Dead Cells / Nine Sols cloth physics!)
      this.ribbonA = Array.from({ length: 7 }, () => ({ x: 0, y: 0 }));
      this.ribbonB = Array.from({ length: 6 }, () => ({ x: 0, y: 0 }));
      this.ribbonInit = false;
    }

    setRenderStyle(style) {
      this.renderStyle = style === 'deadcells' ? 'deadcells' : 'hd2d';
    }

    setVfxTheme(id) {
      this.vfxTheme = VFX_THEMES[id] ? id : 'crimson';
    }

    // Pre-bake 5-part Live2D / Vanillaware decomposition of Feiyue's run0 sprite
    // (Ponytail, BackSleeve, BackSkirt, FrontArm+Sleeve, CoreTorso — with 4px overlap so joints NEVER crack!)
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
      // Extraction masks (4px overlap into CoreTorso so waving/rotating leaves ZERO 1px seam gap!)
      const pTailEx   = [[46,54],[194,54],[198,94],[182,116],[144,121],[46,121]];
      const pArmEx    = [[224,132],[280,120],[280,218],[214,218],[216,164]];
      const pSkirtEx  = [[42,191],[138,191],[174,188],[162,226],[118,238],[42,252]];
      const pSleeveEx = [[84,121],[160,122],[156,166],[84,169]];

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
        tail: makeClip(pTailEx),
        arm: makeClip(pArmEx),
        skirt: makeClip(pSkirtEx),
        sleeve: makeClip(pSleeveEx),
      };
    }

    // Multi-strip Live2D horizontal mesh wave (anchored at xRoot, rippling smoothly outward to xTip!)
    _drawWavingStripMesh(ctx, src, xTip, xRoot, y0, y1, strips, phase, waveFreq, maxAmpY, pitchY) {
      const span = xRoot - xTip;
      const sw = span / strips;
      const sh = y1 - y0;
      for (let i = 0; i < strips; i++) {
        const sx = xTip + i * sw;
        const frac = 1 - (i + 0.5) / strips; // 0 at root -> 1 at flowing tip!
        const powF = Math.pow(frac, 1.32);
        const waveY = Math.sin(phase - frac * waveFreq) * maxAmpY * powF + pitchY * powF;
        const waveX = Math.cos(phase - frac * waveFreq * 0.8) * (maxAmpY * 0.22) * powF;
        // +1.2px bleed prevents any hairline seam between adjacent strips!
        const dx = (sx * SCALE) - this.AX + waveX;
        const dy = (y0 * SCALE) - this.AY + waveY;
        ctx.drawImage(src, sx, y0, sw + 1.2, sh, dx, dy, (sw + 1.2) * SCALE, sh * SCALE);
      }
    }

    // Subtle 14-strip live breeze / airflow cloth-hair deformation for Idle, Jump & Fall (kills rigid sticker feel!)
    _drawBreezeWarpedFrame(ctx, sx0, sy0, time, vy, isIdle) {
      const strips = 14;
      const sh = ATLAS_CH / strips;
      const airflow = isIdle ? 0 : clamp(vy / 580, -1, 1);
      for (let i = 0; i < strips; i++) {
        const sy = sy0 + i * sh;
        const fy = (i + 0.5) / strips; // 0 top hair -> 1 boots
        // Hair (top 0.15..0.44) & lower kimono skirt (0.58..0.88) ripple gently in palace night breeze; feet stay planted!
        const hairW = Math.exp(-Math.pow((fy - 0.30) / 0.14, 2));
        const skirtW = Math.exp(-Math.pow((fy - 0.72) / 0.13, 2));
        const swayX = (hairW * Math.sin(time * 4.4 - fy * 6) * (isIdle ? 1.8 : 2.6))
                    + (skirtW * Math.sin(time * 3.8 - fy * 7 + 1.2) * (isIdle ? 1.5 : 2.8));
        // Real vertical airflow lift on hair/skirt during fast jumps & falls!
        const airY = isIdle ? 0 : -(hairW * 4.2 + skirtW * 3.2) * airflow;
        const dx = -this.AX + swayX;
        const dy = -this.AY + i * sh * SCALE + airY;
        ctx.drawImage(this.atlas, sx0, sy, ATLAS_CW, sh + 1.0, dx, dy, this.W, (sh + 1.0) * SCALE);
      }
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
        ox: 0, oy: 0, rot: 0, spinRot: 0, sx: 1, sy: 1,
        smoothRun: false, runPhase: 0, runSpd: 1,
        slashArc: null,
        bladeHot: false,
        smear: null,
        flaskAura: 0,
        fallWind: 0,
        parryWard: 0, glint: 0, sheathGlint: 0, slamAura: 0, dashLines: 0,
      };

      if (action === 'idle') {
        const seq = [F.idle0, F.idle1, F.idle2, F.idle1];
        st.frame = seq[Math.floor(t * seq.length) % seq.length];
        const b = Math.sin(t * Math.PI * 2);
        st.sy = 1 + b * 0.013;
        st.sx = 1 - b * 0.007;
        st.rot = Math.sin(t * Math.PI * 2 - 0.8) * 0.010;
        // Tactile Dead Cells / Hollow Knight brake-skid transition when stopping from a full sprint!
        if (stopT > 0.01) {
          const sk = clamp(stopT / 0.11, 0, 1);
          st.frame = sk > 0.35 ? F.windup : st.frame;
          st.rot = -0.075 * sk;
          st.ox = 4 * sk;
          st.sx *= 1 + sk * 0.06;
          st.sy *= 1 - sk * 0.06;
        }
        // Weighty crouched landing knee-absorb transition scaled by fall height!
        if (landT > 0.01) {
          const lk = clamp(landT / 0.12, 0, 1);
          st.frame = lk > 0.38 ? F.windup : st.frame;
          st.sx *= 1 + lk * 0.18;
          st.sy *= 1 - lk * 0.18;
          st.oy += lk * 5.5;
        }
      } else if (action === 'run') {
        // Vanillaware (Muramasa / Ender Lilies) 100% Continuous 60FPS Layered Sprint Engine!
        // ZERO frame-switching twitch/boil: continuous cosine bob + 60FPS 2-bone alternating anime legs + live kimono flap!
        st.frame = F.run0;
        st.smoothRun = true;
        const ph = t * Math.PI * 2;
        const spdFrac = opts.preview ? 1.0 : clamp(Math.abs(vx) / 340, 0.25, 1.0);
        const startRamp = opts.preview ? 1.0 : clamp(1 - (opts.startT || 0) / 0.11, 0.25, 1.0);
        st.runPhase = ph;
        st.runSpd = spdFrac;
        // Pure smooth 60FPS cosine double-wave stride bounce (highest at flight, gently absorbing at stance)
        const lift = Math.pow(Math.abs(Math.sin(ph - 0.35)), 1.45);
        st.oy = (-4.8 * lift + 1.2) * spdFrac;
        st.rot = (0.042 + Math.sin(ph * 2 - 0.5) * 0.016) * spdFrac * startRamp;
        st.sx = 1 + (0.025 + Math.sin(ph * 2) * 0.014) * spdFrac;
        st.sy = 1 - (0.016 + Math.sin(ph * 2) * 0.012) * spdFrac;
        // Snappy samurai turnaround pivot lean when sharply reversing left <-> right!
        if ((opts.turnT || 0) > 0.01) {
          const tk = clamp(opts.turnT / 0.11, 0, 1);
          st.smoothRun = false;
          st.frame = F.windup;
          st.rot = -0.10 * tk;
          st.sx = 1 - 0.12 * tk;
          st.sy = 1 + 0.08 * tk;
        }
        st.dashLines = spdFrac > 0.82 ? 0.34 : 0;
        if (landT > 0.01) {
          const lk = clamp(landT / 0.11, 0, 1);
          st.sx *= 1 + lk * 0.13; st.sy *= 1 - lk * 0.13; st.oy += lk * 4;
        }
      } else if (action === 'jump') {
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.34 && t < 0.68);
        if (lotus) {
          // Center-of-mass 360-degree Crimson Lotus Aerial Somersault (rotates around waist — ZERO clipping!)
          const p = opts.preview ? clamp((t - 0.34) / 0.34, 0, 1) : clamp(1 - opts.doubleJumpSpin, 0, 1);
          st.frame = p < 0.82 ? F.doubleJump : F.fall;
          st.oy = -8 - Math.sin(p * Math.PI) * 8;
          st.spinRot = easeOutCubic(p) * Math.PI * 2;
          st.sx = 1 - Math.sin(p * Math.PI) * 0.09;
          st.sy = 1 + Math.sin(p * Math.PI) * 0.09;
          st.smear = { frame: F.doubleJump, ox: -6, oy: st.oy, spinRot: st.spinRot - 0.65, alpha: 0.40 * Math.sin(p * Math.PI) };
        } else {
          // 100% Continuous Velocity-Driven Jump Curves (ZERO abrupt snap when crossing apex!)
          const effVy = opts.preview ? lerp(-580, 620, t) : vy;
          const rise = clamp(-effVy / 620, 0, 1);
          const drop = clamp(effVy / 680, 0, 1);
          const apex = Math.exp(-(effVy * effVy) / (175 * 175));
          st.frame = effVy < -145 ? F.jump : (effVy > 155 ? F.fall : F.doubleJump);
          st.oy = -6 - apex * 4;
          // Smooth continuous stretch on takeoff & fall, subtle graceful open-kimono flare at apex!
          st.sx = 1 - rise * 0.12 - drop * 0.08 + apex * 0.06;
          st.sy = 1 + rise * 0.15 + drop * 0.11 - apex * 0.05;
          st.rot = (-0.055 * rise + 0.085 * drop) + clamp(vx / 355, -1, 1) * 0.065;
          st.fallWind = drop > 0.45 ? (drop - 0.45) / 0.55 : 0;
        }
      } else if (action === 'wall') {
        st.frame = F.wall;
        st.ox = 7;
        st.rot = -0.04;
        st.sy = 1.03; st.sx = 0.97;
      } else if (action === 'roll') {
        // Explosive Katana ZERO / Dead Cells Phantom Dash: dive stretch -> streak -> brake recoil!
        if (t < 0.78) {
          const p = t / 0.78;
          const k = Math.sin(p * Math.PI);
          st.frame = p < 0.48 ? F.dash0 : F.dash1;
          st.ox = k * 12;
          st.oy = k * 4;
          st.rot = 0.14 * k;
          st.sx = 1 + k * 0.22;
          st.sy = 1 - k * 0.16;
          st.dashLines = k;
          st.smear = { frame: F.dash0, ox: st.ox - 22, oy: st.oy, rot: st.rot, alpha: 0.42 * k };
        } else {
          // Crisp knee-brake recovery stance
          const bk = (t - 0.78) / 0.22;
          st.frame = F.windup;
          st.ox = lerp(8, 0, easeOut(bk));
          st.rot = lerp(-0.07, 0, easeOut(bk));
          st.sx = lerp(0.92, 1, easeOut(bk));
          st.sy = lerp(1.06, 1, easeOut(bk));
        }
      } else if (action === 'slash1') {
        // 4-Phase Fluid Sakuga Horizontal Draw-Cut: Coil -> Explosive Lunge+Smear -> Settle -> Ready!
        if (t < 0.16) {
          const k = easeOut(t / 0.16);
          st.frame = F.windup;
          st.ox = -8 * k;
          st.oy = 3 * k;
          st.rot = -0.08 * k;
          st.sx = 1 + 0.07 * k;
          st.sy = 1 - 0.08 * k;
        } else if (t < 0.78) {
          const p = (t - 0.16) / 0.62;
          const snap = easeOutCubic(clamp(p * 3.0, 0, 1));
          const settle = easeOut(p);
          st.frame = F.slash1;
          st.ox = lerp(20, 3, settle);
          st.rot = lerp(0.08, -0.01, settle);
          st.sx = p < 0.28 ? lerp(1.15, 1.02, p / 0.28) : lerp(1.02, 1.0, (p - 0.28) / 0.72);
          st.sy = p < 0.28 ? lerp(0.90, 0.99, p / 0.28) : lerp(0.99, 1.0, (p - 0.28) / 0.72);
          if (p < 0.30) st.smear = { frame: F.windup, ox: st.ox - 16, oy: 2, rot: -0.05, alpha: (1 - p / 0.30) * 0.44 };
          if (t < 0.68) st.slashArc = { kind: 'horiz', p: (t - 0.16) / 0.52, hot: false };
          void snap;
        } else {
          const k = (t - 0.78) / 0.22;
          st.frame = F.windup;
          st.ox = lerp(4, 0, easeOut(k));
          st.rot = lerp(0.03, 0, easeOut(k));
          st.sheathGlint = Math.sin(k * Math.PI);
        }
      } else if (action === 'slash2') {
        // 4-Phase True Low-to-High Rising Uppercut: Low Blade Coil -> Skyward Launch+Smear -> Apex -> Settle!
        if (t < 0.15) {
          const k = easeOut(t / 0.15);
          st.frame = F.slash3; // Starts low so blade visibly rips upward!
          st.ox = -6 * k;
          st.oy = 5 * k;
          st.rot = 0.09 * k;
          st.sx = 1 + 0.10 * k;
          st.sy = 1 - 0.12 * k;
        } else if (t < 0.80) {
          const p = (t - 0.15) / 0.65;
          const k = easeOut(p);
          st.frame = F.slash2;
          st.ox = lerp(16, 2, k);
          st.oy = -Math.sin(Math.pow(p, 0.75) * Math.PI) * 15;
          st.rot = lerp(-0.11, 0.01, k);
          st.sx = p < 0.32 ? lerp(0.88, 1.0, p / 0.32) : 1.0;
          st.sy = p < 0.32 ? lerp(1.14, 1.0, p / 0.32) : 1.0;
          if (p < 0.28) st.smear = { frame: F.slash3, ox: st.ox - 12, oy: 6, rot: 0.08, alpha: (1 - p / 0.28) * 0.44 };
          if (t < 0.70) st.slashArc = { kind: 'rise', p: (t - 0.15) / 0.55, hot: false };
        } else {
          const k = (t - 0.80) / 0.20;
          st.frame = F.windup;
          st.oy = lerp(-4, 0, easeOut(k));
          st.sx = lerp(1.06, 1.0, easeOut(k));
          st.sy = lerp(0.94, 1.0, easeOut(k));
        }
      } else if (action === 'slash3') {
        // 4-Phase Heavy Overhead Execution Cleave: Dramatic High Raise -> Crushing Smash+Double Smear -> Zanshin -> Sheath!
        if (t < 0.28) {
          const k = easeOut(t / 0.28);
          st.frame = F.slash2;
          st.ox = -10 * k + (t > 0.18 ? Math.sin(t * 140) * 1.5 : 0);
          st.oy = -14 * k;
          st.rot = -0.15 * k;
          st.sx = 1 - 0.07 * k;
          st.sy = 1 + 0.10 * k;
          st.bladeHot = true;
          st.glint = Math.sin(k * Math.PI);
        } else if (t < 0.84) {
          const p = (t - 0.28) / 0.56;
          const k = easeOut(p);
          st.frame = F.slash3;
          st.ox = lerp(26, 4, k);
          st.oy = p < 0.22 ? lerp(6, 0, p / 0.22) : 0;
          st.rot = lerp(0.12, 0.0, k);
          st.sx = p < 0.25 ? lerp(1.20, 1.02, p / 0.25) : lerp(1.02, 1.0, (p - 0.25) / 0.75);
          st.sy = p < 0.25 ? lerp(0.83, 0.98, p / 0.25) : lerp(0.98, 1.0, (p - 0.25) / 0.75);
          st.bladeHot = t < 0.78;
          if (p < 0.34) st.smear = { frame: F.slash2, ox: st.ox - 20, oy: -12, rot: -0.14, alpha: (1 - p / 0.34) * 0.50 };
          if (t < 0.74) st.slashArc = { kind: 'cleave', p: (t - 0.28) / 0.46, hot: true };
        } else {
          const k = (t - 0.84) / 0.16;
          st.frame = F.windup;
          st.ox = lerp(4, 0, easeOut(k));
          st.sheathGlint = Math.sin(k * Math.PI);
        }
      } else if (action === 'airSlash') {
        // Snappy Aerial Whip-Cut: High Raise -> Downward Whip Torque -> Smooth Fall Blend
        if (t < 0.14) {
          st.frame = F.slash2;
          st.oy = -8;
          st.rot = -0.16;
          st.sy = 1.08; st.sx = 0.93;
        } else if (t < 0.78) {
          const p = (t - 0.14) / 0.64;
          st.frame = F.airSlash;
          st.oy = -6;
          st.rot = lerp(0.16, -0.03, easeOut(p));
          st.sx = p < 0.30 ? lerp(1.12, 1.0, p / 0.30) : 1.0;
          st.sy = p < 0.30 ? lerp(0.90, 1.0, p / 0.30) : 1.0;
          if (p < 0.32) st.smear = { frame: F.slash2, ox: -10, oy: -10, rot: -0.14, alpha: (1 - p / 0.32) * 0.42 };
          if (t < 0.70) st.slashArc = { kind: 'air', p: (t - 0.14) / 0.56, hot: false };
        } else {
          st.frame = F.fall;
          st.oy = -5;
          st.rot = 0.05;
        }
      } else if (action === 'slam') {
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          st.frame = F.slam;
          st.oy = opts.preview ? lerp(-58, -4, easeOut(t / 0.42)) : -8;
          st.sx = 0.90; st.sy = 1.14;
          st.rot = 0.04;
          st.bladeHot = true;
          st.slamAura = 1;
          st.smear = { frame: F.slam, ox: 0, oy: st.oy - 22, rot: 0.04, alpha: 0.38 };
        } else {
          st.frame = F.windup;
          const k = opts.preview ? (t - 0.42) / 0.58 : clamp((t - 0.42) / 0.58, 0, 1);
          st.sy = lerp(0.76, 1.0, easeOutCubic(k));
          st.sx = lerp(1.24, 1.0, easeOutCubic(k));
          st.oy = lerp(8, 0, easeOut(k));
          st.slamAura = Math.max(0, 1 - k * 2.2);
        }
      } else if (action === 'parry') {
        // Sekiro Steel Brace + Recoil Kick on Deflect!
        if (t < 0.07) {
          st.frame = F.windup;
          st.ox = -3; st.sx = 1.06; st.sy = 0.94;
        } else {
          st.frame = F.parry;
          const k = t < 0.18 ? easeOut((t - 0.07) / 0.11) : 1 - clamp((t - 0.64) / 0.36, 0, 1);
          const recoil = parryFlash > 0.05 ? parryFlash : 0;
          st.ox = -5 * k - recoil * 9;
          st.rot = -0.04 * k - recoil * 0.09;
          st.sx = 0.96 + recoil * 0.10;
          st.sy = 1.04 - recoil * 0.08;
          st.bladeHot = parryFlash > 0.12;
          st.parryWard = clamp(k + parryFlash * 0.95, 0, 1.5);
        }
      } else if (action === 'iai') {
        // Iconic 3-Act Iaijutsu: Coiled Trembling Charge -> Hypersonic Flash Cut -> Calm Zanshin Sheath!
        if (t < 0.26) {
          const k = easeOut(t / 0.26);
          st.frame = F.windup;
          st.ox = -12 * k + (k > 0.55 ? Math.sin(t * 180) * 1.4 : 0);
          st.oy = 6 * k;
          st.rot = 0.06 * k;
          st.sx = 1 + 0.12 * k;
          st.sy = 1 - 0.14 * k;
          st.glint = k;
        } else if (t < 0.58) {
          const k = easeOut((t - 0.26) / 0.32);
          st.frame = k < 0.32 ? F.dash0 : F.slash1;
          st.ox = opts.preview ? lerp(-10, 32, k) : lerp(22, 10, k);
          st.sx = k < 0.36 ? 1.28 : lerp(1.16, 1.0, (k - 0.36) / 0.64);
          st.sy = k < 0.36 ? 0.78 : lerp(0.88, 1.0, (k - 0.36) / 0.64);
          st.rot = k < 0.36 ? 0.14 : lerp(0.06, 0, (k - 0.36) / 0.64);
          st.bladeHot = true;
          st.dashLines = 1 - k;
          st.smear = { frame: F.dash0, ox: st.ox - 28, oy: 2, rot: 0.12, alpha: (1 - k) * 0.52 };
          st.slashArc = { kind: 'iai', p: k, hot: true };
        } else {
          const k = (t - 0.58) / 0.42;
          st.frame = k < 0.48 ? F.slash1 : F.idle0;
          st.ox = opts.preview ? lerp(32, 2, easeOut(k)) : lerp(10, 0, easeOut(k));
          st.sheathGlint = Math.sin(clamp((k - 0.22) / 0.60, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        st.frame = F.flask;
        const sip = Math.sin(clamp((t - 0.15) / 0.65, 0, 1) * Math.PI);
        st.rot = -0.055 * sip;
        st.sy = 1 + 0.025 * sip;
        st.flaskAura = sip;
      } else if (action === 'hurt') {
        // Visceral Knockback Whiplash!
        st.frame = F.hurt;
        const k = Math.sin(t * Math.PI);
        st.ox = -14 * k;
        st.rot = -0.22 * Math.sin(t * Math.PI * 1.15);
        st.sx = 1 - 0.12 * k;
        st.sy = 1 + 0.12 * k;
      }

      return st;
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      this.curState = this._evalFrame(action, u, Object.assign({ vx, vy }, opts));
      this._stepRibbons(worldX, worldY, facing, vx, vy, dt, time);
    }

    _stepRibbons(worldX, worldY, facing, vx, vy, dt, time) {
      const ax = worldX - facing * 10;
      const ay = worldY - 76 + (this.curState.oy || 0);
      if (!this.ribbonInit || Math.hypot(ax - this.ribbonA[0].x, ay - this.ribbonA[0].y) > 280) {
        this.ribbonInit = true;
        this.ribbonA.forEach((n, i) => { n.x = ax - facing * i * 9; n.y = ay + i * 2; });
        this.ribbonB.forEach((n, i) => { n.x = ax - facing * i * 8; n.y = ay + 5 + i * 2.5; });
      }
      const stepChain = (chain, segLen, windOff, phaseOff) => {
        chain[0].x = ax; chain[0].y = ay + windOff;
        const speedMag = Math.hypot(vx, vy);
        const breezeX = -facing * (65 + Math.min(260, Math.abs(vx) * 0.72));
        for (let i = 1; i < chain.length; i++) {
          const prev = chain[i - 1], cur = chain[i];
          const wave = Math.sin(time * (9 + speedMag * 0.018) - i * 0.9 + phaseOff) * (24 + speedMag * 0.08);
          cur.x += (breezeX * 0.55) * dt;
          cur.y += (85 - vy * 0.25 + wave) * dt;
          const dx = cur.x - prev.x, dy = cur.y - prev.y;
          const d = Math.hypot(dx, dy) || 1;
          cur.x = prev.x + (dx / d) * segLen;
          cur.y = prev.y + (dy / d) * segLen;
        }
      };
      stepChain(this.ribbonA, 10.5, -2, 0.0);
      stepChain(this.ribbonB,  8.8,  4, 1.9);
    }

    _drawObiRibbons(ctx) {
      if (!this.ribbonInit) return;
      const pal = this.getVfxPalette();
      const drawBand = (chain, baseW, colMain, colTrim) => {
        if (chain.length < 2) return;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Dark anime outline matching Feiyue's sprite lineart
        for (let i = 0; i < chain.length - 1; i++) {
          const f = 1 - i / chain.length;
          ctx.strokeStyle = '#240812';
          ctx.lineWidth = baseW * f + 2.6;
          ctx.beginPath(); ctx.moveTo(chain[i].x, chain[i].y); ctx.lineTo(chain[i + 1].x, chain[i + 1].y); ctx.stroke();
        }
        // Flowing crimson lacquer silk fill
        for (let i = 0; i < chain.length - 1; i++) {
          const f = 1 - i / chain.length;
          ctx.strokeStyle = i >= chain.length - 2 ? colTrim : colMain;
          ctx.lineWidth = Math.max(1.2, baseW * f);
          ctx.beginPath(); ctx.moveTo(chain[i].x, chain[i].y); ctx.lineTo(chain[i + 1].x, chain[i + 1].y); ctx.stroke();
        }
        ctx.restore();
      };
      drawBand(this.ribbonB, 4.4, '#8f122c', '#e6a844');
      drawBand(this.ribbonA, 5.8, '#cc1c3e', pal.edgeHot || '#ffd67a');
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
          // Live2D / Vanillaware 60FPS Multi-Part Animated Sprint:
          // Living Waving Ponytail + Fluttering Back Sleeve + Billowing Skirt + Pumping Front Arm + Seamless 60FPS Legs!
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
          // 3) Waving back kimono sleeve (8-strip traveling slipstream wave!)
          this._drawWavingStripMesh(bc, rp.sleeve, 86, 156, 120, 168, 8, ph * 2.0 + 0.8, 3.8, 4.8 * amp, -1.5 * amp);
          // 4) Billowing white plum-blossom back-skirt tail (10-strip traveling cloth wave!)
          this._drawWavingStripMesh(bc, rp.skirt, 44, 170, 188, 250, 10, ph * 2.0 + 0.3, 4.6, 6.8 * amp, Math.sin(ph * 2) * 2.5 * amp);
          // 5) Front (Right) articulated 60FPS anime leg
          this._drawAnimeRunLeg(bc,  2.5, -55, ph, amp, false);
          // 6) Flowing crimson-tipped high ponytail (12-strip lush traveling hair wave reacting to run bounce!)
          this._drawWavingStripMesh(bc, rp.tail, 48, 194, 54, 122, 12, ph * 2.0 - 0.6, 5.2, 8.2 * amp, Math.cos(ph * 2) * 3.8 * amp);
          // 7) Core upper body (face, butterfly hairpin, bodice, obi, hand-held katana scabbard)
          bc.drawImage(rp.core, -this.AX, -this.AY, this.W, this.H);
          // 8) Pumping front arm + floral hanging kimono sleeve pivoted cleanly at shoulder (232, 148)!
          const shX = 232 * SCALE - this.AX;
          const shY = 148 * SCALE - this.AY;
          const armSwing = -Math.sin(ph) * 0.24 * amp; // Swings opposite to front leg — true human running!
          bc.save();
          bc.translate(shX, shY);
          bc.rotate(armSwing);
          // Subtle secondary hanging sleeve flutter via vertical skew
          bc.transform(1, 0, Math.sin(ph * 2 - 0.7) * 0.08 * amp, 1, 0, 0);
          bc.drawImage(rp.arm, -this.AX - shX, -this.AY - shY, this.W, this.H);
          bc.restore();

          // 9) Natural periodic anime eye blink during running (~every 4.2s)
          const blinkCyc = time % 4.3;
          if (blinkCyc > 4.18) {
            const ex = 216 * SCALE - this.AX, ey = 110 * SCALE - this.AY;
            bc.fillStyle = '#f5d2be';
            bc.fillRect(ex - 6, ey - 2.5, 11, 5);
            bc.strokeStyle = '#2a1018'; bc.lineWidth = 1.4;
            bc.beginPath(); bc.moveTo(ex - 5.5, ey); bc.quadraticCurveTo(ex - 1, ey + 2.2, ex + 4.5, ey - 0.5); bc.stroke();
          }
        } else if (st.spinRot) {
          // Mid-air center-of-mass somersault pivot (waist y = AY - 76) — ZERO clipping!
          const pivotY = this.AY - 76;
          bc.translate(this.AX + pox, pivotY + poy);
          bc.rotate(st.spinRot);
          bc.scale(psx, psy);
          bc.drawImage(this.atlas, sx, sy, ATLAS_CW, ATLAS_CH, -this.AX, -pivotY, this.W, this.H);
        } else if (action === 'idle' || action === 'jump') {
          // Living night-breeze & vertical-airflow hair/kimono wave on Idle, Jump & Fall!
          bc.translate(this.AX + pox, this.AY + poy);
          if (prot) bc.rotate(prot);
          bc.scale(psx, psy);
          this._drawBreezeWarpedFrame(bc, sx, sy, time, opts.vy || 0, action === 'idle');
        } else {
          bc.translate(this.AX + pox, this.AY + poy);
          if (prot) bc.rotate(prot);
          bc.scale(psx, psy);
          bc.drawImage(this.atlas, sx, sy, ATLAS_CW, ATLAS_CH, -this.AX, -this.AY, this.W, this.H);
        }
        bc.restore();

        if (opts.palaceLighting) {
          // Stage-integrated Crimson-Moon top-rim + Amber Lantern side-bounce + Deep Grounded Ankle AO (kills "pasted sticker" look!)
          const warm = opts.lanternWarmth || 0;
          bc.save();
          bc.globalCompositeOperation = 'source-atop';
          const lg = bc.createLinearGradient(0, 16, 0, this.AY);
          lg.addColorStop(0,    'rgba(255, 108, 134, ' + (0.18 + warm * 0.08) + ')');
          lg.addColorStop(0.38, 'rgba(32, 14, 38, '    + (0.16 - warm * 0.06) + ')');
          lg.addColorStop(0.78, 'rgba(18, 8, 26, 0.24)');
          lg.addColorStop(1,    'rgba(8, 3, 14, 0.42)');
          bc.fillStyle = lg;
          bc.fillRect(0, 0, this.W, this.H);
          // Warm directional amber bounce from nearest palace lantern
          if (warm > 0.04) {
            const wg = bc.createRadialGradient(this.AX + 14, this.AY - 90, 8, this.AX, this.AY - 74, 118);
            wg.addColorStop(0, 'rgba(255, 186, 92, ' + (warm * 0.24) + ')');
            wg.addColorStop(1, 'rgba(255, 128, 48, 0)');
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

      // Draw continuous 60FPS physical silk obi ribbons right behind Feiyue in world space!
      this._drawObiRibbons(ctx);

      // Blit character onto stage (+ optional 1-frame Sakuga Motion-Smear Ghost behind explosive swings, dashes & flips!)
      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale(facing, 1);

      if (this.ready && st.smear && st.smear.alpha > 0.04) {
        const sm = st.smear;
        const scol = sm.frame % ATLAS_COLS;
        const srow = Math.floor(sm.frame / ATLAS_COLS);
        const spv = FRAME_PIVOT[sm.frame];
        ctx.save();
        ctx.globalAlpha = clamp(sm.alpha, 0, 0.55);
        ctx.globalCompositeOperation = 'screen';
        if (sm.spinRot) {
          ctx.translate(sm.ox + (spv ? spv.ox : 0), -76 + sm.oy + (spv ? spv.oy : 0));
          ctx.rotate(sm.spinRot);
          ctx.drawImage(this.atlas, scol * ATLAS_CW, srow * ATLAS_CH, ATLAS_CW, ATLAS_CH, -this.AX, -(this.AY - 76), this.W, this.H);
        } else {
          ctx.translate(sm.ox + (spv ? spv.ox : 0), sm.oy + (spv ? spv.oy : 0));
          if (sm.rot) ctx.rotate(sm.rot);
          ctx.drawImage(this.atlas, scol * ATLAS_CW, srow * ATLAS_CH, ATLAS_CW, ATLAS_CH, -this.AX, -this.AY, this.W, this.H);
        }
        ctx.restore();
      }

      if (this.renderStyle === 'deadcells') ctx.imageSmoothingEnabled = false;
      // Subtle grounded crimson-moon silhouette rim (replaces heavy floating sticker drop-shadow!)
      if (opts.rimLight !== false) {
        ctx.shadowColor = 'rgba(255, 92, 122, 0.22)';
        ctx.shadowBlur = this.renderStyle === 'deadcells' ? 3 : 6;
        ctx.shadowOffsetX = 1.0;
        ctx.shadowOffsetY = -1.2;
      }
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.shadowBlur = 0;
      ctx.imageSmoothingEnabled = true;

      // Subtle rising emerald-crimson restorative glow rings when sipping Crimson Flask
      if (st.flaskAura > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = st.flaskAura * 0.72;
        for (let k = 0; k < 2; k++) {
          const ry = -22 - ((time * 95 + k * 58) % 116);
          ctx.strokeStyle = k === 0 ? '#7affba' : '#ff6886';
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.ellipse(0, ry, 26 - k * 4, 7, 0, 0, Math.PI * 2); ctx.stroke();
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

      ctx.restore();

      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    // ==================== 60FPS Vanillaware Articulated Anime Running Legs & Kimono Flap ====================
    _drawRunKimonoFlap(ctx, ph, amp) {
      const sway = Math.sin(ph * 2) * 5.5 * amp;
      ctx.save();
      const kg = ctx.createLinearGradient(-16, -60, -6, -18);
      kg.addColorStop(0, '#8c142c');
      kg.addColorStop(0.65, '#a81c36');
      kg.addColorStop(1, '#5e0a1c');
      ctx.fillStyle = kg;
      ctx.strokeStyle = '#240c16';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-22, -46);
      ctx.quadraticCurveTo(-18 - sway * 0.4, -28, -26 - sway, -14);
      ctx.quadraticCurveTo(-10 - sway * 0.5, -18, 2 - sway * 0.25, -28);
      ctx.lineTo(4, -56);
      ctx.closePath();
      ctx.fill();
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
      ctx.beginPath(); ctx.rect(0, floorY, 2000, 76); ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(worldX), floorY + dist * 0.28);
      ctx.scale(facing, -0.42);
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.restore();
    }

    // ==================== Lengthened Hand-Drawn Anime Steel Katana / Odachi ====================
    _drawCommandingKatanaBlade(ctx, b, hot, time) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.ang);

      const L = b.len;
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
        ctx.shadowColor = '#ff385c';
        ctx.shadowBlur = 12;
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

      // 4) Fine crimson / molten-gold hamon edge highlight strictly on the convex cutting edge
      const pal = this.getVfxPalette();
      ctx.strokeStyle = hot ? pal.hamonHot : pal.hamon;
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

      const pal = this.getVfxPalette();
      // Special Razor-Sharp Dimensional Flash Cut for Iai!
      if (arc.kind === 'iai') {
        ctx.save();
        const len = 230 + easeOutCubic(p) * 120;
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
      ctx.fillStyle = coreG;
      ctx.shadowColor = arc.hot ? pal.glowHot : pal.glow;
      ctx.shadowBlur = arc.hot ? 20 : 12;
      buildBrushPath(1.0, arc.hot ? 26 : 18, 0, 0.55);
      ctx.fill();

      // Layer 3: Razor-thin white-hot cutting edge right along the outer arc
      ctx.fillStyle = '#fffcf5';
      ctx.shadowBlur = 8;
      buildBrushPath(1.005, arc.hot ? 9.0 : 5.8, 0, 0);
      ctx.fill();

      // Layer 4: Three crisp dry-brush ink-filaments (飞白速线) + trailing spark flecks
      ctx.globalAlpha = env * 0.72;
      ctx.fillStyle = arc.hot ? pal.wispHot : pal.wisp;
      ctx.shadowBlur = 0;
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
      ctx.restore();

      ctx.restore();
    }

    _drawNeedleSlashBeam(ctx, x, y, ang, len, halfW, outerCol, coreCol) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.shadowColor = outerCol; ctx.shadowBlur = 16;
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
      ctx.fillStyle = g;
      ctx.shadowColor = flash > 0.2 ? '#ffffff' : '#ffcf66';
      ctx.shadowBlur = flash > 0.2 ? 22 : 12;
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
      ctx.shadowColor = haloCol; ctx.shadowBlur = 12;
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
