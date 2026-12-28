/* ============================================================================
 * 绯月细胞 · Feiyue Vanillaware Hybrid Hand-Painted Spine 2D Rig (r7)
 * True Muramasa / Ender Lilies 2D hybrid Spine architecture:
 * - High-resolution hand-painted modular PNG assets faithful to official Feiyue art:
 *   head.png (3/4 mature anime face, ruby eyes, butterfly hairpin & tassels),
 *   torso.png (off-shoulder sculpted bust, cinched butterfly obi, curvy hips),
 *   hair.png (espresso-to-crimson cascade), skirt-back.png & skirt-front.png
 * - 3x HiDPI supersampled offscreen rig canvas so 2.6x close-up zoom is razor sharp
 * - Live2D-style multi-strip mesh deformation on hand-painted hair & floral skirt panels
 * - Painterly palette-matched curvy bare-to-stockinged thighs, gold garters,
 *   slender calves, heeled crimson-cuffed samurai boots & furisode sleeves
 * - 60 FPS continuous skeletal interpolation + curved angular-subdivided katana ribbon
 * ========================================================================== */
(function (global) {
  'use strict';

  // Exact palette sampled from torso.png & head.png for seamless painterly limb unity
  const PAL = {
    line:       '#341319',
    skinLine:   '#8f524c',
    skinHi:     '#fff0e8',
    skinBase:   '#f4cab4',
    skinMid:    '#e0a291',
    skinShade:  '#ba736a',
    silkHi:     '#fbf4f0',
    silkBase:   '#ecdcd6',
    silkMid:    '#d8bab4',
    silkShade:  '#b08582',
    crimHi:     '#d6263a',
    crimBase:   '#9e1626',
    crimDeep:   '#590a15',
    goldHi:     '#ffe79e',
    goldBase:   '#d49c42',
    goldDeep:   '#784a18',
    stockEdge:  '#210c14',
    stockMid:   '#3b1824',
    stockSheer: '#6e3642',
    bootDark:   '#280c15',
    bootMid:    '#4d1624',
    steelHi:    '#ffffff',
    steelBase:  '#dfe7f2',
    steelEdge:  '#94a6be',
  };

  const ACTION_META = {
    idle:     { name: '待机呼吸 · IDLE',           dur: 2.00, loop: true },
    run:      { name: '疾跑前倾 · RUN',            dur: 0.48, loop: true },
    jump:     { name: '跃起踏莲 · JUMP',           dur: 0.92, loop: true },
    wall:     { name: '贴墙滑行 · WALL SLIDE',     dur: 0.60, loop: true },
    roll:     { name: '敏捷翻滚 · ROLL (iFrame)',  dur: 0.36, loop: false, iframe: [0.02, 0.80] },
    slash1:   { name: '绯月斩Ⅰ · 拔刀横斩',         dur: 0.30, loop: false, hit: [0.22, 0.62], dmg: 26, crit: false, box: { x: 14, y: -124, w: 128, h: 92 } },
    slash2:   { name: '绯月斩Ⅱ · 回身斜挑',         dur: 0.32, loop: false, hit: [0.22, 0.64], dmg: 32, crit: false, box: { x: 12, y: -146, w: 132, h: 112 } },
    slash3:   { name: '绯月斩Ⅲ · 红月暴击重劈',     dur: 0.44, loop: false, hit: [0.32, 0.68], dmg: 68, crit: true,  box: { x: 10, y: -158, w: 148, h: 142 } },
    airSlash: { name: '空月斩 · AIR SLASH',        dur: 0.28, loop: false, hit: [0.18, 0.66], dmg: 28, crit: false, box: { x: 12, y: -130, w: 124, h: 102 } },
    slam:     { name: '空中下砸 · 震地红莲',        dur: 0.52, loop: false, hit: [0.14, 0.86], dmg: 52, crit: true,  box: { x: -92, y: -66, w: 184, h: 74 } },
    parry:    { name: '红蝶弹反 · PARRY',          dur: 0.38, loop: false, parryWin: [0.04, 0.62], box: { x: 10, y: -134, w: 74, h: 122 } },
    iai:      { name: '红月居合 · 瞬步拔刀斩',      dur: 0.66, loop: false, hit: [0.26, 0.66], dmg: 85, crit: true,  box: { x: -36, y: -134, w: 230, h: 108 } },
    flask:    { name: '饮朱汐血瓶 · FLASK',         dur: 0.80, loop: false },
    hurt:     { name: '受击硬直 · HURT',           dur: 0.32, loop: false },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerpAngle(a, b, t) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }

  function loadPart(url) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    return img;
  }

  function isImgReady(img) {
    return !!(img && img.complete && img.naturalWidth > 0);
  }

  // Transform point from torso-local coordinates (origin at hip/pelvis pivot) into character-local coordinates
  function torsoPt(hx, hy, ang, lx, ly) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return { x: hx + lx * c - ly * s, y: hy + lx * s + ly * c };
  }

  function neutralPose() {
    return {
      hipX: 0, hipY: -74,
      torsoAng: 0.03,
      headAng: -0.02,
      bodyRoll: 0,
      // Legs: front-facing far leg (r) stepped slightly forward, near leg (l) supporting gracefully
      lThigh: 1.66, lShin: 1.56,
      rThigh: 1.43, rShin: 1.54,
      // Arms: near arm rests gracefully on katana hilt; far arm relaxed naturally at side
      bUpper: 1.48, bFore: 1.72,
      fUpper: 1.84, fFore: 0.96,
      drawn: false,
      swordAng: 2.55,
      scabAng: 2.66,
      skirtFlare: 0.14,
      eyeMode: 'open',
      trailOn: false,
      trailHot: false,
      parryWard: 0,
      flaskAmt: 0,
      glint: 0,
      sheathGlint: 0,
      slamAura: 0,
    };
  }

  function blendPose(a, b, t) {
    return {
      hipX: lerp(a.hipX, b.hipX, t),
      hipY: lerp(a.hipY, b.hipY, t),
      torsoAng: lerpAngle(a.torsoAng, b.torsoAng, t),
      headAng: lerpAngle(a.headAng, b.headAng, t),
      bodyRoll: lerpAngle(a.bodyRoll, b.bodyRoll, t),
      lThigh: lerpAngle(a.lThigh, b.lThigh, t),
      lShin: lerpAngle(a.lShin, b.lShin, t),
      rThigh: lerpAngle(a.rThigh, b.rThigh, t),
      rShin: lerpAngle(a.rShin, b.rShin, t),
      bUpper: lerpAngle(a.bUpper, b.bUpper, t),
      bFore: lerpAngle(a.bFore, b.bFore, t),
      fUpper: lerpAngle(a.fUpper, b.fUpper, t),
      fFore: lerpAngle(a.fFore, b.fFore, t),
      drawn: b.drawn,
      swordAng: lerpAngle(a.swordAng, b.swordAng, t),
      scabAng: lerpAngle(a.scabAng, b.scabAng, t),
      skirtFlare: lerp(a.skirtFlare, b.skirtFlare, t),
      eyeMode: b.eyeMode,
      trailOn: b.trailOn,
      trailHot: b.trailHot,
      parryWard: b.parryWard,
      flaskAmt: b.flaskAmt,
      glint: b.glint,
      sheathGlint: b.sheathGlint,
      slamAura: b.slamAura,
    };
  }

  // Bone lengths & rendered hand-painted part metrics (~158px tall adult 5.9-head proportions)
  const THIGH_LEN = 38;
  const SHIN_LEN  = 39;
  const UPPER_ARM = 23;
  const FORE_ARM  = 21;

  const TORSO_W = 47;
  const TORSO_H = 66.3;
  const TORSO_PIV_U = 0.55;
  const TORSO_PIV_V = 0.74;

  const HEAD_W = 42;
  const HEAD_H = 62;
  const HEAD_PIV_U = 0.50;
  const HEAD_PIV_V = 0.75;

  const HAIR_W = 74;
  const HAIR_H = 86;
  const HAIR_PIV_U = 0.81;
  const HAIR_PIV_V = 0.21;

  const SKIRT_B_W = 35;
  const SKIRT_B_H = 70;
  const SKIRT_F_W = 24;
  const SKIRT_F_H = 60;

  // Torso-local anatomical anchor offsets (derived from torso.png proportions)
  const NECK_LOC   = { x:  1.9, y: -42.5 };
  const SH_NEAR    = { x: -10.8, y: -36.5 };
  const SH_FAR     = { x:  10.4, y: -38.8 };
  const SKIRT_BLOC = { x: -8.6, y: -7.5 };
  const SKIRT_FLOC = { x:  5.8, y: -5.5 };
  const SCAB_LOC   = { x: -7.5, y: -3.5 };

  class FeiyueSpineRig {
    constructor() {
      // Load genuine hand-painted studio modular PNG parts
      const v = 'r7';
      this.parts = {
        head:       loadPart('./assets/parts/head.png?v=' + v),
        torso:      loadPart('./assets/parts/torso.png?v=' + v),
        hair:       loadPart('./assets/parts/hair.png?v=' + v),
        skirtBack:  loadPart('./assets/parts/skirt-back.png?v=' + v),
        skirtFront: loadPart('./assets/parts/skirt-front.png?v=' + v),
      };

      this.curPose = neutralPose();
      this.fromPose = neutralPose();
      this.lastAction = 'idle';
      this.blendT = 1;

      // Smooth spring state for velocity-driven hair & skirt wind mesh deformation
      this.windLag = 0;
      this.vertLag = 0;
      this.bladeTrail = [];
      this.lastBladeSample = null;
      this.blinkTimer = 3.2;
      this.blinkAmt = 0;

      // 3x HiDPI supersampled offscreen rig canvas for crystal-clear 2.6x close-up zoom!
      this.DPR = 3;
      this.W = 320;
      this.H = 290;
      this.AX = 160;
      this.AY = 252;
      this.buf = document.createElement('canvas');
      this.buf.width = this.W * this.DPR;
      this.buf.height = this.H * this.DPR;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = 'high';
      this.ready = true;
    }

    evalPose(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const p = neutralPose();
      const vy = opts.vy || 0;
      const parryFlash = opts.parryFlash || 0;

      if (action === 'idle') {
        const b = Math.sin(t * Math.PI * 2);
        const b2 = Math.sin(t * Math.PI * 2 - 0.65);
        p.hipY = -74 + b * 1.6;
        p.torsoAng = 0.025 + b * 0.02;
        p.headAng = -0.02 + b2 * 0.028;
        p.lThigh = 1.66; p.lShin = 1.56;
        p.rThigh = 1.43; p.rShin = 1.54;
        // Near arm rests gracefully on the katana hilt; far arm relaxed cleanly by hip (bust/obi/hips 100% unobstructed)
        p.fUpper = 1.84 + b * 0.028; p.fFore = 0.96 + b2 * 0.03;
        p.bUpper = 1.48 - b * 0.026; p.bFore = 1.72 - b2 * 0.025;
        p.scabAng = 2.66 + b * 0.02;
      } else if (action === 'run') {
        const ph = t * Math.PI * 2;
        const s = Math.sin(ph), c = Math.cos(ph);
        p.hipX = 6;
        p.hipY = -67 - Math.abs(s) * 8.5;
        p.torsoAng = 0.28 + Math.sin(ph * 2) * 0.03;
        p.headAng = -0.20;
        p.skirtFlare = 0.95;
        p.lThigh = 1.56 - s * 0.72;
        p.lShin  = p.lThigh + Math.max(0.08, (c > 0 ? c * 1.15 : 0.14));
        p.rThigh = 1.56 + s * 0.72;
        p.rShin  = p.rThigh + Math.max(0.08, (c < 0 ? -c * 1.15 : 0.14));
        p.fUpper = 2.18 + s * 0.44; p.fFore = 1.48 + s * 0.34;
        p.bUpper = 1.18 - s * 0.60; p.bFore = 0.56 - s * 0.42;
        p.scabAng = 2.94 + s * 0.06;
        p.eyeMode = 'sharp';
      } else if (action === 'jump') {
        const phase = opts.preview ? t : (vy < -50 ? 0.20 : vy > 60 ? 0.80 : 0.50);
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.35 && t < 0.65);
        if (lotus) {
          const k = opts.preview ? Math.sin(((t - 0.35) / 0.30) * Math.PI) : Math.sin(opts.doubleJumpSpin * Math.PI);
          p.hipY = -78 - k * 7;
          p.torsoAng = 0.14; p.headAng = -0.08;
          p.rThigh = 0.64; p.rShin = 2.04;
          p.lThigh = 1.96; p.lShin = 2.34;
          p.fUpper = 2.38; p.fFore = 2.02;
          p.bUpper = -0.38; p.bFore = -0.78;
          p.skirtFlare = 1.12;
          p.eyeMode = 'sharp';
        } else if (phase < 0.48) {
          p.hipY = -77; p.torsoAng = 0.12;
          p.rThigh = 0.78; p.rShin = 1.92;
          p.lThigh = 1.86; p.lShin = 2.18;
          p.fUpper = 2.22; p.fFore = 1.72;
          p.bUpper = 0.72; p.bFore = 0.30;
          p.skirtFlare = 0.72; p.scabAng = 2.86;
        } else {
          p.hipY = -74; p.torsoAng = 0.05; p.headAng = 0.05;
          p.rThigh = 1.24; p.rShin = 1.78;
          p.lThigh = 1.78; p.lShin = 2.14;
          p.fUpper = -0.35; p.fFore = -0.72;
          p.bUpper = 2.28; p.bFore = 1.98;
          p.skirtFlare = 1.00; p.scabAng = 2.48;
        }
      } else if (action === 'wall') {
        const b = Math.sin(t * Math.PI * 2);
        p.hipX = 10; p.hipY = -74 + b * 1.5;
        p.torsoAng = -0.14; p.headAng = 0.12;
        p.rThigh = 0.62; p.rShin = 1.84;
        p.lThigh = 1.28; p.lShin = 2.12;
        p.fUpper = -0.58; p.fFore = -0.22;
        p.bUpper = 2.20;  p.bFore = 1.84;
        p.scabAng = 2.24; p.eyeMode = 'sharp';
      } else if (action === 'roll') {
        const tuck = Math.sin(clamp(t / 0.85, 0, 1) * Math.PI);
        p.hipY = lerp(-72, -44, tuck);
        p.bodyRoll = easeOut(t) * Math.PI * 2;
        p.torsoAng = 0.58 * tuck;
        p.rThigh = lerp(1.43, 0.40, tuck); p.rShin = lerp(1.54, 2.52, tuck);
        p.lThigh = lerp(1.66, 0.60, tuck); p.lShin = lerp(1.56, 2.62, tuck);
        p.fUpper = 2.12; p.fFore = 1.04;
        p.bUpper = 1.92; p.bFore = 0.86;
        p.skirtFlare = 0.70; p.eyeMode = 'sharp';
      } else if (action === 'slash1') {
        p.drawn = t > 0.12;
        p.eyeMode = t < 0.72 ? 'flash' : 'sharp';
        if (t < 0.22) {
          const k = easeInOut(t / 0.22);
          p.hipX = lerp(0, -12, k); p.hipY = lerp(-74, -62, k);
          p.torsoAng = lerp(0.03, 0.28, k); p.headAng = -0.16 * k;
          p.lThigh = 2.02; p.lShin = 1.72; p.rThigh = 1.04; p.rShin = 1.64;
          p.fUpper = lerp(1.88, 2.68, k); p.fFore = lerp(1.46, 2.86, k);
          p.bUpper = 1.52; p.bFore = 2.05; p.swordAng = 2.82;
        } else if (t < 0.60) {
          const k = easeOut((t - 0.22) / 0.38);
          p.hipX = lerp(-12, 22, k); p.hipY = -62;
          p.torsoAng = lerp(0.36, 0.20, k); p.headAng = -0.12;
          p.lThigh = 2.14; p.lShin = 1.84; p.rThigh = 0.90; p.rShin = 1.54;
          p.fUpper = lerp(-1.25, 0.34, k); p.fFore = lerp(-0.98, 0.22, k);
          p.bUpper = 2.42; p.bFore = 2.05;
          p.swordAng = lerp(-1.55, 0.42, k);
          p.skirtFlare = 1.05; p.trailOn = true;
        } else {
          const k = smooth((t - 0.60) / 0.40);
          p.hipX = lerp(22, 2, k); p.hipY = lerp(-62, -74, k);
          p.torsoAng = lerp(0.20, 0.04, k);
          p.lThigh = lerp(2.14, 1.66, k); p.lShin = lerp(1.84, 1.56, k);
          p.rThigh = lerp(0.90, 1.43, k); p.rShin = lerp(1.54, 1.54, k);
          p.fUpper = lerp(0.34, 1.32, k); p.fFore = lerp(0.22, 0.96, k);
          p.swordAng = lerp(0.42, 0.62, k);
          if (t > 0.84) p.sheathGlint = (t - 0.84) / 0.16;
        }
      } else if (action === 'slash2') {
        p.drawn = true; p.eyeMode = t < 0.70 ? 'flash' : 'sharp';
        if (t < 0.20) {
          const k = smooth(t / 0.20);
          p.hipX = lerp(4, -8, k); p.hipY = lerp(-68, -60, k);
          p.torsoAng = 0.32; p.headAng = -0.16;
          p.lThigh = 2.04; p.lShin = 1.74; p.rThigh = 0.98; p.rShin = 1.60;
          p.fUpper = lerp(0.5, 1.28, k); p.fFore = lerp(0.6, 1.08, k);
          p.swordAng = lerp(0.55, 1.18, k);
        } else if (t < 0.62) {
          const k = easeOut((t - 0.20) / 0.42);
          p.hipX = lerp(-8, 20, k); p.hipY = lerp(-60, -80, k);
          p.torsoAng = lerp(0.28, -0.12, k); p.headAng = -0.05;
          p.lThigh = lerp(2.04, 1.78, k); p.lShin = lerp(1.74, 1.64, k);
          p.rThigh = lerp(0.98, 0.86, k); p.rShin = lerp(1.60, 1.70, k);
          p.fUpper = lerp(1.18, -1.48, k); p.fFore = lerp(0.98, -1.36, k);
          p.bUpper = 2.24; p.bFore = 1.82;
          p.swordAng = lerp(1.25, -1.78, k);
          p.skirtFlare = 1.12; p.trailOn = true;
        } else {
          const k = smooth((t - 0.62) / 0.38);
          p.hipX = lerp(20, 2, k); p.hipY = lerp(-80, -74, k);
          p.torsoAng = lerp(-0.12, 0.04, k);
          p.fUpper = lerp(-1.48, -0.35, k); p.fFore = lerp(-1.36, -0.25, k);
          p.swordAng = lerp(-1.78, -0.65, k);
        }
      } else if (action === 'slash3') {
        p.drawn = true; p.eyeMode = t < 0.78 ? 'flash' : 'sharp';
        if (t < 0.32) {
          const k = easeInOut(t / 0.32);
          p.hipX = lerp(0, -12, k); p.hipY = lerp(-74, -82, k);
          p.torsoAng = lerp(0.03, -0.18, k); p.headAng = 0.08 * k;
          p.lThigh = 1.88; p.lShin = 1.68; p.rThigh = 1.06; p.rShin = 1.70;
          p.fUpper = lerp(-0.4, -2.00, k); p.fFore = lerp(-0.3, -2.30, k);
          p.bUpper = lerp(0.6, -1.86, k);  p.bFore = lerp(0.4, -2.12, k);
          p.swordAng = lerp(-0.6, -2.62, k);
          p.glint = Math.sin(k * Math.PI); p.skirtFlare = 0.78;
        } else if (t < 0.66) {
          const k = easeOut((t - 0.32) / 0.34);
          p.hipX = lerp(-12, 28, k); p.hipY = lerp(-82, -58, k);
          p.torsoAng = lerp(-0.18, 0.40, k); p.headAng = -0.20;
          p.lThigh = 2.22; p.lShin = 1.88; p.rThigh = 0.82; p.rShin = 1.54;
          p.fUpper = lerp(-1.98, 0.54, k); p.fFore = lerp(-2.18, 0.42, k);
          p.bUpper = lerp(-1.80, 0.68, k); p.bFore = lerp(-1.98, 0.52, k);
          p.swordAng = lerp(-2.55, 0.52, k);
          p.skirtFlare = 1.28; p.trailOn = true; p.trailHot = true;
        } else {
          const k = smooth((t - 0.66) / 0.34);
          p.hipX = lerp(28, 2, k); p.hipY = lerp(-58, -74, k);
          p.torsoAng = lerp(0.40, 0.04, k);
          p.lThigh = lerp(2.22, 1.66, k); p.lShin = lerp(1.88, 1.56, k);
          p.rThigh = lerp(0.82, 1.43, k); p.rShin = lerp(1.54, 1.54, k);
          p.fUpper = lerp(0.54, 1.55, k); p.fFore = lerp(0.42, 1.20, k);
          p.swordAng = lerp(0.52, 0.72, k);
          if (t > 0.80) p.sheathGlint = (t - 0.80) / 0.20;
        }
      } else if (action === 'airSlash') {
        p.drawn = true; p.eyeMode = 'flash';
        const k = easeOut(clamp((t - 0.10) / 0.55, 0, 1));
        p.hipY = -76; p.torsoAng = lerp(-0.12, 0.30, k);
        p.rThigh = 0.72; p.rShin = 1.92; p.lThigh = 1.94; p.lShin = 2.20;
        p.fUpper = lerp(-1.78, 0.58, k); p.fFore = lerp(-1.58, 0.44, k);
        p.bUpper = 2.30; p.bFore = 1.98;
        p.swordAng = lerp(-2.10, 0.70, k);
        p.skirtFlare = 1.12; p.trailOn = t > 0.12 && t < 0.68;
      } else if (action === 'slam') {
        p.drawn = true; p.eyeMode = 'flash';
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          p.hipY = opts.preview ? lerp(-118, -60, easeOut(t / 0.42)) : -76;
          p.torsoAng = 0.20; p.rThigh = 0.82; p.rShin = 2.04; p.lThigh = 1.90; p.lShin = 2.28;
          p.fUpper = 1.32; p.fFore = 1.52; p.bUpper = 1.48; p.bFore = 1.58;
          p.swordAng = 1.56; p.slamAura = 1; p.trailOn = true; p.trailHot = true; p.skirtFlare = 1.15;
        } else {
          const k = opts.preview ? smooth((t - 0.42) / 0.58) : easeOut(t);
          p.hipY = lerp(-54, -68, k); p.torsoAng = lerp(0.42, 0.10, k);
          p.lThigh = 2.18; p.lShin = 1.84; p.rThigh = 0.88; p.rShin = 1.54;
          p.fUpper = 1.22; p.fFore = 1.42; p.swordAng = 1.48;
          p.slamAura = Math.max(0, 1 - k * 1.6); p.skirtFlare = lerp(1.22, 0.25, k);
        }
      } else if (action === 'parry') {
        p.drawn = true; p.eyeMode = 'flash';
        const k = t < 0.18 ? easeOut(t / 0.18) : 1 - smooth((t - 0.64) / 0.36);
        p.hipX = -8 * k; p.hipY = -69; p.torsoAng = -0.10 * k;
        p.lThigh = 1.98; p.lShin = 1.70; p.rThigh = 1.08; p.rShin = 1.54;
        p.fUpper = -0.28; p.fFore = -0.86; p.bUpper = 0.28; p.bFore = -0.24;
        p.swordAng = -1.44 + parryFlash * 0.30;
        p.parryWard = clamp(k + parryFlash * 0.9, 0, 1.5); p.skirtFlare = 0.60;
      } else if (action === 'iai') {
        p.eyeMode = 'flash';
        if (t < 0.26) {
          const k = easeInOut(t / 0.26);
          p.drawn = false; p.hipX = -12 * k; p.hipY = lerp(-74, -56, k);
          p.torsoAng = lerp(0.03, 0.46, k); p.headAng = -0.24 * k;
          p.lThigh = 2.16; p.lShin = 1.82; p.rThigh = 0.90; p.rShin = 1.62;
          p.fUpper = 2.02; p.fFore = 2.68; p.bUpper = 1.64; p.bFore = 2.24;
          p.scabAng = 2.98; p.glint = k;
        } else if (t < 0.56) {
          const k = easeOut((t - 0.26) / 0.30);
          p.drawn = true; p.hipX = opts.preview ? lerp(-12, 38, k) : 20;
          p.hipY = -58; p.torsoAng = 0.48; p.headAng = -0.22;
          p.lThigh = 2.26; p.lShin = 1.90; p.rThigh = 0.80; p.rShin = 1.54;
          p.fUpper = lerp(-1.20, 0.14, k); p.fFore = lerp(-0.92, 0.04, k);
          p.bUpper = 2.64; p.bFore = 2.34; p.swordAng = lerp(-1.45, 0.06, k);
          p.skirtFlare = 1.28; p.trailOn = true; p.trailHot = true;
        } else {
          const k = smooth((t - 0.56) / 0.44);
          p.drawn = k < 0.42; p.hipX = opts.preview ? lerp(38, 4, k) : lerp(20, 0, k);
          p.hipY = lerp(-58, -74, k); p.torsoAng = lerp(0.48, 0.03, k);
          p.lThigh = lerp(2.26, 1.66, k); p.lShin = lerp(1.90, 1.56, k);
          p.rThigh = lerp(0.80, 1.43, k); p.rShin = lerp(1.54, 1.54, k);
          p.fUpper = lerp(0.25, 1.88, k); p.fFore = lerp(0.15, 1.46, k);
          p.swordAng = 2.65; p.sheathGlint = Math.sin(clamp((k - 0.25) / 0.58, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        const d = Math.sin(clamp((t - 0.12) / 0.68, 0, 1) * Math.PI);
        p.hipY = -74 + d * 1.6; p.torsoAng = -0.08 * d; p.headAng = -0.18 * d;
        p.eyeMode = d > 0.32 ? 'close' : 'open';
        p.fUpper = lerp(1.88, -0.78, d); p.fFore = lerp(1.46, -1.86, d);
        p.bUpper = 1.38; p.bFore = 1.12; p.flaskAmt = d;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        p.hipX = -14 * k; p.hipY = -70 - k * 6;
        p.torsoAng = -0.34 * k; p.headAng = -0.24 * k; p.eyeMode = 'hurt';
        p.lThigh = 1.82; p.lShin = 1.92; p.rThigh = 1.18; p.rShin = 1.70;
        p.fUpper = -0.80; p.fFore = -1.20; p.bUpper = 2.50; p.bFore = 2.10;
        p.skirtFlare = 0.88;
      }

      return p;
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      if (action !== this.lastAction) {
        this.fromPose = { ...this.curPose };
        this.lastAction = action;
        this.blendT = (action === 'roll' || action === 'parry' || action === 'hurt') ? 0.45 : 0;
      }
      this.blendT = Math.min(1, this.blendT + dt / 0.085);
      const target = this.evalPose(action, u, {
        vy, doubleJumpSpin: opts.doubleJumpSpin, slamLanded: opts.slamLanded,
        parryFlash: opts.parryFlash, preview: opts.preview,
      });
      this.curPose = this.blendT < 1 ? blendPose(this.fromPose, target, easeOut(this.blendT)) : target;

      // Smooth blink timer
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) { this.blinkTimer = 3.0 + Math.random() * 2.8; this.blinkAmt = 1.0; }
      if (this.blinkAmt > 0) this.blinkAmt = Math.max(0, this.blinkAmt - dt * 7.5);

      // Velocity-driven spring lag for hair & floral kimono skirt mesh bending
      const p = this.curPose;
      const targetWind = clamp((vx * facing) / 280 + p.skirtFlare * 0.42, -0.7, 1.55);
      const targetVert = clamp(vy / 520, -0.85, 0.85);
      const kSpring = Math.min(1, dt * 8.5);
      this.windLag += (targetWind - this.windLag) * kSpring;
      this.vertLag += (targetVert - this.vertLag) * kSpring;

      // Angular arc subdivision for razor-smooth curved blade ribbon trail!
      if (p.drawn && p.trailOn) {
        const shNear = torsoPt(p.hipX, p.hipY, p.torsoAng, SH_NEAR.x, SH_NEAR.y);
        const fElbX = shNear.x + Math.cos(p.fUpper) * UPPER_ARM;
        const fElbY = shNear.y + Math.sin(p.fUpper) * UPPER_ARM;
        const fHndX = fElbX + Math.cos(p.fFore) * FORE_ARM;
        const fHndY = fElbY + Math.sin(p.fFore) * FORE_ARM;
        const bLen = p.trailHot ? 84 : 70;
        const hxW = worldX + fHndX * facing;
        const hyW = worldY + fHndY;
        const ang = p.swordAng;
        const maxLife = p.trailHot ? 0.22 : 0.16;

        const prev = this.lastBladeSample;
        if (prev && prev.facing === facing) {
          let dAng = ang - prev.ang;
          while (dAng > Math.PI) dAng -= Math.PI * 2;
          while (dAng < -Math.PI) dAng += Math.PI * 2;
          const steps = Math.max(1, Math.min(8, Math.ceil(Math.abs(dAng) / 0.16)));
          for (let s = 1; s <= steps; s++) {
            const frac = s / steps;
            const a = prev.ang + dAng * frac;
            const cx = lerp(prev.hxW, hxW, frac);
            const cy = lerp(prev.hyW, hyW, frac);
            const bx = cx + Math.cos(a) * 15 * facing;
            const by = cy + Math.sin(a) * 15;
            const tx = cx + Math.cos(a) * bLen * facing;
            const ty = cy + Math.sin(a) * bLen;
            this.bladeTrail.unshift({ bx, by, tx, ty, hot: p.trailHot, life: maxLife * (0.78 + 0.22 * frac), max: maxLife });
          }
        } else {
          const bx = hxW + Math.cos(ang) * 15 * facing;
          const by = hyW + Math.sin(ang) * 15;
          const tx = hxW + Math.cos(ang) * bLen * facing;
          const ty = hyW + Math.sin(ang) * bLen;
          this.bladeTrail.unshift({ bx, by, tx, ty, hot: p.trailHot, life: maxLife, max: maxLife });
        }
        this.lastBladeSample = { hxW, hyW, ang, facing };
        if (this.bladeTrail.length > 26) this.bladeTrail.length = 26;
      } else {
        this.lastBladeSample = null;
      }
      for (let i = this.bladeTrail.length - 1; i >= 0; i--) {
        this.bladeTrail[i].life -= dt;
        if (this.bladeTrail[i].life <= 0) this.bladeTrail.splice(i, 1);
      }
    }

    draw(ctx, worldX, worldY, facing, action, u, opts = {}) {
      const p = this.curPose;
      const bc = this.bctx;
      const time = opts.time || 0;

      bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
      bc.globalCompositeOperation = 'source-over';
      bc.clearRect(0, 0, this.W, this.H);

      const dynSx = opts.squashX || 1;
      const dynSy = opts.squashY || 1;

      bc.save();
      bc.translate(this.AX, this.AY);
      if (p.bodyRoll) {
        bc.translate(p.hipX, p.hipY - 12);
        bc.rotate(p.bodyRoll);
        bc.translate(-p.hipX, -(p.hipY - 12));
      }
      bc.scale(dynSx, dynSy);

      // Compute exact joint positions in character-local space
      const hx = p.hipX, hy = p.hipY;
      const neck = torsoPt(hx, hy, p.torsoAng, NECK_LOC.x, NECK_LOC.y);
      const shNear = torsoPt(hx, hy, p.torsoAng, SH_NEAR.x, SH_NEAR.y);
      const shFar  = torsoPt(hx, hy, p.torsoAng, SH_FAR.x,  SH_FAR.y);
      const skBack = torsoPt(hx, hy, p.torsoAng, SKIRT_BLOC.x, SKIRT_BLOC.y);
      const skFrnt = torsoPt(hx, hy, p.torsoAng, SKIRT_FLOC.x, SKIRT_FLOC.y);
      const scabPt = torsoPt(hx, hy, p.torsoAng, SCAB_LOC.x,   SCAB_LOC.y);

      const headTotalAng = p.torsoAng + p.headAng;
      // Hair bun attachment sits behind the upper crown of head.png
      const hairAnchor = torsoPt(neck.x, neck.y, headTotalAng, -4.5, -33.5);

      // Leg joints (far/front-side hip + near/back-side hip under torso's curved open-slit hip wrap)
      const farHipX  = hx + 6.5, farHipY  = hy + 1.0;
      const nearHipX = hx - 4.2, nearHipY = hy + 2.2;

      const rKneeX = farHipX  + Math.cos(p.rThigh) * THIGH_LEN;
      const rKneeY = farHipY  + Math.sin(p.rThigh) * THIGH_LEN;
      const rFootX = rKneeX   + Math.cos(p.rShin)  * SHIN_LEN;
      const rFootY = rKneeY   + Math.sin(p.rShin)  * SHIN_LEN;

      const lKneeX = nearHipX + Math.cos(p.lThigh) * THIGH_LEN;
      const lKneeY = nearHipY + Math.sin(p.lThigh) * THIGH_LEN;
      const lFootX = lKneeX   + Math.cos(p.lShin)  * SHIN_LEN;
      const lFootY = lKneeY   + Math.sin(p.lShin)  * SHIN_LEN;

      // Arm joints
      const bElbX = shFar.x  + Math.cos(p.bUpper) * UPPER_ARM;
      const bElbY = shFar.y  + Math.sin(p.bUpper) * UPPER_ARM;
      const bHndX = bElbX    + Math.cos(p.bFore)  * FORE_ARM;
      const bHndY = bElbY    + Math.sin(p.bFore)  * FORE_ARM;

      const fElbX = shNear.x + Math.cos(p.fUpper) * UPPER_ARM;
      const fElbY = shNear.y + Math.sin(p.fUpper) * UPPER_ARM;
      const fHndX = fElbX    + Math.cos(p.fFore)  * FORE_ARM;
      const fHndY = fElbY    + Math.sin(p.fFore)  * FORE_ARM;

      // ---- 1) Hand-Painted Flowing Espresso-to-Crimson Hair Cascade (14-strip wind mesh!) ----
      this._drawFlowingHair(bc, hairAnchor.x, hairAnchor.y, headTotalAng, time);

      // ---- 2) Hand-Painted Rear Floral Kimono Skirt Train (12-strip wind mesh!) ----
      this._drawFlowingSkirt(bc, this.parts.skirtBack, skBack.x, skBack.y, SKIRT_B_W, SKIRT_B_H, 0.74, 0.05,
        p.torsoAng * 0.65 + 0.08 + this.windLag * 0.24, time, 0.6, 1.0, false);

      // ---- 3) Far Arm & Shaded Kimono Furisode Sleeve ----
      this._drawPainterlyArm(bc, shFar.x, shFar.y, bElbX, bElbY, bHndX, bHndY, true, p.skirtFlare);

      // ---- 4) Far Leg (Curvy Bare Thigh + Gold Garter + Sheer Dark Stocking + Heeled Boot) ----
      this._drawCurvyLeg(bc, farHipX, farHipY, rKneeX, rKneeY, rFootX, rFootY, true);

      // ---- 5) Hand-Painted Front-Inner Split Skirt Panel (between legs so near thigh stays 100% open!) ----
      this._drawFlowingSkirt(bc, this.parts.skirtFront, skFrnt.x, skFrnt.y, SKIRT_F_W, SKIRT_F_H, 0.22, 0.06,
        p.torsoAng * 0.45 - 0.14 + this.windLag * 0.20, time, 2.1, 0.85, true);

      // ---- 6) Near Leg (Fully Visible Curvy Thigh + Gold Lace Garter + Sheer Stocking + Heeled Boot!) ----
      this._drawCurvyLeg(bc, nearHipX, nearHipY, lKneeX, lKneeY, lFootX, lFootY, false);

      // ---- 7) Hand-Painted Curvaceous Off-Shoulder Torso, Butterfly Obi & Curvy Hip Wrap! ----
      this._drawHandPaintedTorso(bc, hx, hy, p.torsoAng);

      // ---- 8) Crimson-Lacquered Scabbard & Swaying Red Sageo Cord at Waist ----
      this._drawScabbard(bc, scabPt.x, scabPt.y, p.scabAng, !p.drawn, time);

      // ---- 9) Hand-Painted Gorgeous 3/4 Anime Head (Butterfly Hairpin, Ruby Eyes, Cheek Locks!) ----
      this._drawHandPaintedHead(bc, neck.x, neck.y, headTotalAng, p.eyeMode, time);

      // ---- 10) Unsheathed Ornate Crimson Katana ----
      if (p.drawn) this._drawKatana(bc, fHndX, fHndY, p.swordAng, p.trailHot);

      // ---- 11) Near Arm & Draped Floral Furisode Sleeve + Slender Hand (+ Ruby Flask) ----
      this._drawPainterlyArm(bc, shNear.x, shNear.y, fElbX, fElbY, fHndX, fHndY, false, p.skirtFlare);
      if (p.flaskAmt > 0.05) {
        bc.save();
        bc.translate(fHndX, fHndY); bc.rotate(-0.35);
        bc.fillStyle = '#ff3259'; bc.strokeStyle = PAL.crimDeep; bc.lineWidth = 1.2;
        bc.beginPath(); bc.arc(0, -5, 5.5, 0, Math.PI * 2); bc.fill(); bc.stroke();
        bc.fillStyle = '#ffadc0';
        bc.beginPath(); bc.arc(-1.8, -6.5, 2.0, 0, Math.PI * 2); bc.fill();
        bc.fillStyle = '#ffe48f'; bc.fillRect(-2.0, -12, 4.0, 3.0);
        bc.restore();
      }

      bc.restore();

      // ---- 12) Subtle Crimson Palace Ambient Lighting Integration (unifies painted parts with night stage!) ----
      if (opts.palaceLighting) {
        bc.save();
        bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
        bc.globalCompositeOperation = 'source-atop';
        const warm = opts.lanternWarmth || 0;
        const lg = bc.createLinearGradient(0, 72, 0, this.AY);
        lg.addColorStop(0, 'rgba(255, 118, 140, ' + (0.07 + warm * 0.05) + ')');
        lg.addColorStop(0.50, 'rgba(30, 14, 34, ' + (0.09 - warm * 0.03) + ')');
        lg.addColorStop(1, 'rgba(14, 8, 22, 0.22)');
        bc.fillStyle = lg;
        bc.fillRect(0, 0, this.W, this.H);
        bc.restore();
      }

      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.save();
        bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.52) + ')' : 'rgba(255, 96, 120, ' + (hf * 0.56) + ')';
        bc.fillRect(0, 0, this.W, this.H);
        bc.restore();
      }

      // Blit 3x supersampled character onto stage at exact logical size
      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale(facing, 1);
      if (opts.rimLight !== false) {
        ctx.shadowColor = 'rgba(255, 76, 110, 0.30)';
        ctx.shadowBlur = 9;
        ctx.shadowOffsetX = 1.5;
        ctx.shadowOffsetY = -1.5;
      }
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.shadowBlur = 0;

      if (p.parryWard > 0.05) this._drawParryWard(ctx, p.parryWard, time, pf);
      if (p.glint > 0.05) this._drawGlintStar(ctx, scabPt.x - 4, scabPt.y - 3, 9 + p.glint * 20, '#fff8d6', '#ff4264');
      if (p.sheathGlint > 0.05) this._drawGlintStar(ctx, scabPt.x - 3, scabPt.y - 2, 9 + p.sheathGlint * 20, '#ffffff', '#ffe48f');
      if (p.slamAura > 0.05) this._drawSlamAura(ctx, p.slamAura, time);
      ctx.restore();

      // ---- 13) Real Curved World-Space Katana Ribbon Trail ----
      this._drawBladeRibbonTrail(ctx);

      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    drawFloorReflection(ctx, worldX, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 170) return;
      const alpha = 0.17 * (1 - dist / 170);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, floorY, 2000, 82); ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(worldX), floorY + dist * 0.30);
      ctx.scale(facing, -0.44);
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.restore();
    }

    // ==================== Hand-Painted Modular Part Renderers ====================

    _drawHandPaintedTorso(c, hx, hy, ang) {
      const img = this.parts.torso;
      c.save();
      c.translate(hx, hy);
      c.rotate(ang);
      if (isImgReady(img)) {
        c.drawImage(img, -TORSO_W * TORSO_PIV_U, -TORSO_H * TORSO_PIV_V, TORSO_W, TORSO_H);
      }
      c.restore();
    }

    _drawHandPaintedHead(c, nx, ny, ang, eyeMode, time) {
      const img = this.parts.head;
      c.save();
      c.translate(nx, ny);
      c.rotate(ang);
      if (isImgReady(img)) {
        const dx = -HEAD_W * HEAD_PIV_U;
        const dy = -HEAD_H * HEAD_PIV_V;
        c.drawImage(img, dx, dy, HEAD_W, HEAD_H);

        // Subtle animated expressions over the hand-painted eyes (natural blink & battle glint)
        const closeEye = eyeMode === 'close' || eyeMode === 'hurt' || this.blinkAmt > 0.42;
        if (closeEye) {
          c.save();
          // Soft warm porcelain eyelid over the two eyes
          c.fillStyle = PAL.skinBase;
          c.beginPath(); c.ellipse(dx + HEAD_W * 0.625, dy + HEAD_H * 0.460, 4.0, 2.3, 0.10, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.ellipse(dx + HEAD_W * 0.805, dy + HEAD_H * 0.482, 3.2, 2.0, 0.08, 0, Math.PI * 2); c.fill();
          c.strokeStyle = PAL.line; c.lineWidth = 1.15; c.lineCap = 'round';
          if (eyeMode === 'hurt') {
            c.beginPath();
            c.moveTo(dx + HEAD_W * 0.57, dy + HEAD_H * 0.445); c.lineTo(dx + HEAD_W * 0.66, dy + HEAD_H * 0.465); c.lineTo(dx + HEAD_W * 0.58, dy + HEAD_H * 0.480);
            c.stroke();
          } else {
            c.beginPath();
            c.moveTo(dx + HEAD_W * 0.55, dy + HEAD_H * 0.462);
            c.quadraticCurveTo(dx + HEAD_W * 0.625, dy + HEAD_H * 0.476, dx + HEAD_W * 0.695, dy + HEAD_H * 0.465);
            c.moveTo(dx + HEAD_W * 0.76, dy + HEAD_H * 0.482);
            c.quadraticCurveTo(dx + HEAD_W * 0.805, dy + HEAD_H * 0.494, dx + HEAD_W * 0.85, dy + HEAD_H * 0.485);
            c.stroke();
          }
          c.restore();
        } else if (eyeMode === 'flash') {
          // Subtle ruby battle aura spark in her eyes during heavy slashes / iai / parry
          c.save();
          c.globalCompositeOperation = 'lighter';
          const g1 = c.createRadialGradient(dx + HEAD_W * 0.62, dy + HEAD_H * 0.46, 0.3, dx + HEAD_W * 0.62, dy + HEAD_H * 0.46, 5.2);
          g1.addColorStop(0, 'rgba(255, 86, 120, 0.55)');
          g1.addColorStop(1, 'rgba(255, 40, 80, 0)');
          c.fillStyle = g1;
          c.beginPath(); c.arc(dx + HEAD_W * 0.62, dy + HEAD_H * 0.46, 5.2, 0, Math.PI * 2); c.fill();
          c.restore();
        }
      }
      c.restore();
    }

    // Live2D-style horizontal strip mesh deformation for real hand-painted hair & floral skirt!
    _drawFlowingHair(c, ax, ay, headAng, time) {
      const img = this.parts.hair;
      if (!isImgReady(img)) return;
      const strips = 14;
      const sw = img.naturalWidth, sh = img.naturalHeight;
      const pivX = HAIR_W * HAIR_PIV_U;
      const pivY = HAIR_H * HAIR_PIV_V;
      const baseRot = headAng * 0.52 + this.windLag * 0.24 - this.vertLag * 0.16;

      c.save();
      c.translate(ax, ay);
      c.rotate(baseRot);
      for (let i = 0; i < strips; i++) {
        const f0 = i / strips, f1 = (i + 1) / strips;
        const fm = (f0 + f1) * 0.5;
        // Anchor top bun stays locked (bend starts smoothly below y=0.22)
        const bendW = Math.pow(Math.max(0, (fm - 0.16) / 0.84), 1.55);
        const waveX = Math.sin(time * 4.6 - fm * 3.8) * (3.2 + Math.abs(this.windLag) * 3.4) * bendW
                    - this.windLag * 14.5 * bendW;
        const waveY = Math.cos(time * 4.6 - fm * 3.2) * 1.4 * bendW - this.vertLag * 6.0 * bendW;

        const sy = Math.floor(f0 * sh);
        const syNext = Math.ceil(f1 * sh);
        const sliceH = Math.max(1, syNext - sy);
        const dy = f0 * HAIR_H - pivY;
        const dh = (f1 - f0) * HAIR_H + 0.65; // tiny 0.65px overlap avoids hairline seams
        c.drawImage(img, 0, sy, sw, sliceH, -pivX + waveX, dy + waveY, HAIR_W, dh);
      }
      c.restore();
    }

    _drawFlowingSkirt(c, img, ax, ay, dw, dh, pivU, pivV, baseAng, time, phase, waveScale, darker) {
      if (!isImgReady(img)) return;
      const strips = 11;
      const sw = img.naturalWidth, sh = img.naturalHeight;
      const pivX = dw * pivU;
      const pivY = dh * pivV;

      c.save();
      c.translate(ax, ay);
      c.rotate(baseAng);
      if (darker) c.filter = 'brightness(0.86)';
      for (let i = 0; i < strips; i++) {
        const f0 = i / strips, f1 = (i + 1) / strips;
        const fm = (f0 + f1) * 0.5;
        const bend = Math.pow(fm, 1.45);
        const waveX = Math.sin(time * 4.2 - fm * 3.4 + phase) * (2.6 + Math.abs(this.windLag) * 2.4) * bend * waveScale
                    - this.windLag * 11.5 * bend * waveScale;
        const sy = Math.floor(f0 * sh);
        const syNext = Math.ceil(f1 * sh);
        const sliceH = Math.max(1, syNext - sy);
        const dy = f0 * dh - pivY;
        const sliceDh = (f1 - f0) * dh + 0.65;
        c.drawImage(img, 0, sy, sw, sliceH, -pivX + waveX, dy, dw, sliceDh);
      }
      c.filter = 'none';
      c.restore();
    }

    // ==================== Painterly Palette-Matched Limbs & Boots ====================

    _drawCurvyLeg(c, hx, hy, kx, ky, fx, fy, isBack) {
      const thAng = Math.atan2(ky - hy, kx - hx);
      const thLen = Math.hypot(kx - hx, ky - hy);
      const shAng = Math.atan2(fy - ky, fx - kx);
      const shLen = Math.hypot(fx - kx, fy - ky);

      c.save();
      if (isBack) c.filter = 'brightness(0.82)';

      // ---- 1) CURVACEOUS ADULT FEMALE THIGH (Seamless knee blend, NO horizontal puppet line!) ----
      c.save();
      c.translate(hx, hy);
      c.rotate(thAng);

      const traceThigh = () => {
        c.beginPath();
        c.moveTo(-4.5, -5.8);
        // Full rounded upper hip into smooth feminine front quadricep curve
        c.bezierCurveTo(thLen * 0.22, -8.4, thLen * 0.62, -6.6, thLen + 3.0, -3.9);
        // Smooth rounded knee cap
        c.quadraticCurveTo(thLen + 5.6, 0, thLen + 2.8, 3.8);
        // Fuller curvaceous posterior thigh / buttock-to-hamstring swell!
        c.bezierCurveTo(thLen * 0.64, 6.6, thLen * 0.22, 10.4, -5.0, 7.2);
        c.quadraticCurveTo(-9.0, 1.0, -4.5, -5.8);
        c.closePath();
      };

      const skinG = c.createLinearGradient(0, -8.5, 0, 9.5);
      skinG.addColorStop(0,    PAL.skinHi);
      skinG.addColorStop(0.28, PAL.skinBase);
      skinG.addColorStop(0.72, PAL.skinMid);
      skinG.addColorStop(1,    PAL.skinShade);
      traceThigh();
      c.fillStyle = skinG;
      c.fill();

      c.save();
      traceThigh();
      c.clip();

      const sockStart = thLen * 0.48;
      // Soft skin indentation blush right above stocking cuff (zettai-ryouiki plush curve!)
      const blushG = c.createLinearGradient(sockStart - 5.5, 0, sockStart + 1, 0);
      blushG.addColorStop(0, 'rgba(186, 115, 106, 0)');
      blushG.addColorStop(1, 'rgba(165, 84, 82, 0.36)');
      c.fillStyle = blushG;
      c.fillRect(sockStart - 5.5, -12, 6.5, 24);

      // Sheer espresso-crimson silk stocking with translucent skin highlight down center ridge
      const sockG = c.createLinearGradient(0, -7, 0, 7);
      sockG.addColorStop(0,    PAL.stockEdge);
      sockG.addColorStop(0.28, PAL.stockSheer);
      sockG.addColorStop(0.46, '#8c4c56');
      sockG.addColorStop(0.76, PAL.stockMid);
      sockG.addColorStop(1,    PAL.stockEdge);
      c.fillStyle = sockG;
      c.fillRect(sockStart, -12, thLen + 10 - sockStart, 24);

      // Delicate crimson-and-gold lace garter band
      c.fillStyle = PAL.crimBase;
      c.fillRect(sockStart - 1.2, -10, 3.0, 20);
      c.fillStyle = PAL.goldHi;
      c.fillRect(sockStart - 1.5, -10, 0.9, 20);
      c.fillRect(sockStart + 1.4, -10, 0.8, 20);
      c.restore();

      // Stroke ONLY outer front & back anatomical edges (leave knee open so stocking flows seamlessly!)
      c.strokeStyle = PAL.skinLine;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-4.0, -5.8);
      c.bezierCurveTo(thLen * 0.22, -8.4, thLen * 0.62, -6.6, thLen + 1.0, -3.9);
      c.moveTo(thLen + 1.0, 3.8);
      c.bezierCurveTo(thLen * 0.64, 6.6, thLen * 0.22, 10.4, -4.5, 7.2);
      c.stroke();
      c.restore();

      // ---- 2) SLENDER ANATOMICAL CALF + HEELED CRIMSON-CUFFED SAMURAI BOOT ----
      c.save();
      c.translate(kx, ky);
      c.rotate(shAng);

      // Calf in matching sheer stocking (overlapping knee cleanly with NO dark seam line!)
      const calfG = c.createLinearGradient(0, -5, 0, 5.5);
      calfG.addColorStop(0,    PAL.stockEdge);
      calfG.addColorStop(0.30, PAL.stockSheer);
      calfG.addColorStop(0.48, '#874852');
      calfG.addColorStop(0.80, PAL.stockMid);
      calfG.addColorStop(1,    PAL.stockEdge);
      c.fillStyle = calfG;
      c.beginPath();
      c.moveTo(-2.5, -3.7);
      c.bezierCurveTo(shLen * 0.28, -4.4, shLen * 0.65, -3.2, shLen - 8, -2.5);
      c.lineTo(shLen - 8, 2.8);
      c.bezierCurveTo(shLen * 0.62, 4.5, shLen * 0.30, 5.9, -2.5, 3.6);
      c.quadraticCurveTo(-5.2, 0, -2.5, -3.7);
      c.closePath();
      c.fill();

      // Stroke ONLY front & back calf contours (NO top cap line across knee!)
      c.strokeStyle = PAL.line;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-0.5, -3.8);
      c.bezierCurveTo(shLen * 0.28, -4.4, shLen * 0.65, -3.2, shLen - 8, -2.5);
      c.moveTo(shLen - 8, 2.8);
      c.bezierCurveTo(shLen * 0.62, 4.5, shLen * 0.30, 5.9, -0.5, 3.7);
      c.stroke();

      // Glossy dark-maroon heeled battle boot (starts at mid-lower calf -> sleek high heel & pointed toe)
      const bootY0 = shLen * 0.50;
      const bootG = c.createLinearGradient(bootY0, -5, bootY0, 6);
      bootG.addColorStop(0,    PAL.bootMid);
      bootG.addColorStop(0.35, '#6a1f32');
      bootG.addColorStop(0.75, PAL.bootDark);
      bootG.addColorStop(1,    '#18070d');
      c.fillStyle = bootG;
      c.beginPath();
      c.moveTo(bootY0, -3.5);
      c.lineTo(shLen - 4, -3.0);
      c.quadraticCurveTo(shLen + 1.0, -8.5, shLen + 1.5, -11.8);
      c.quadraticCurveTo(shLen + 3.6, -12.6, shLen + 3.8, -9.2);
      c.lineTo(shLen + 2.2, -1.6);
      c.lineTo(shLen + 3.6, 2.2);
      c.lineTo(shLen + 3.6, 4.4);
      c.lineTo(shLen - 1.5, 4.2);
      c.lineTo(bootY0, 4.2);
      c.closePath();
      c.fill();
      c.strokeStyle = PAL.line;
      c.lineWidth = 1.05;
      c.stroke();

      // Folded crimson silk boot cuff with antique gold trim & crisscross ribbon
      c.fillStyle = PAL.crimBase;
      c.beginPath();
      c.roundRect(bootY0 - 1.5, -4.3, 5.0, 9.0, 1.5);
      c.fill();
      c.strokeStyle = PAL.goldHi;
      c.lineWidth = 0.85;
      c.stroke();

      // Gold ankle strap accent
      c.strokeStyle = PAL.goldBase;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(bootY0 + 6, -3.2); c.lineTo(bootY0 + 10, 3.0);
      c.moveTo(bootY0 + 10, -3.2); c.lineTo(bootY0 + 6, 3.0);
      c.stroke();

      c.restore();
      c.filter = 'none';
      c.restore();
    }

    _drawPainterlyArm(c, sx, sy, ex, ey, hx, hy, isBack, flare) {
      const uAng = Math.atan2(ey - sy, ex - sx);
      const uLen = Math.hypot(ex - sx, ey - sy);
      const fAng = Math.atan2(hy - ey, hx - ex);
      const fLen = Math.hypot(hx - ex, hy - ey);

      c.save();
      if (isBack) c.filter = 'brightness(0.80)';

      // 1) Upper arm draped ivory silk kimono sleeve seamlessly blended into torso.png's off-shoulder collar
      c.save();
      c.translate(sx, sy);
      c.rotate(uAng);

      const drapeW = 13 + flare * 3.2;
      const innerG = c.createLinearGradient(0, 0, uLen + 7, drapeW);
      innerG.addColorStop(0, PAL.crimDeep);
      innerG.addColorStop(0.55, PAL.crimBase);
      innerG.addColorStop(1, '#c41d34');
      c.fillStyle = innerG;
      c.beginPath();
      c.moveTo(2, 2);
      c.quadraticCurveTo(uLen * 0.55, drapeW * 0.88, uLen + 6, drapeW * 0.68);
      c.lineTo(uLen + 2, 1);
      c.closePath();
      c.fill();

      const silkG = c.createLinearGradient(0, -6, 0, 10);
      silkG.addColorStop(0,    PAL.silkHi);
      silkG.addColorStop(0.45, PAL.silkBase);
      silkG.addColorStop(0.85, PAL.silkMid);
      silkG.addColorStop(1,    PAL.silkShade);
      c.fillStyle = silkG;
      c.beginPath();
      c.moveTo(-2.5, -4.4);
      c.quadraticCurveTo(uLen * 0.5, -5.5, uLen + 2, -4.2);
      c.lineTo(uLen + 4.8, drapeW * 0.52);
      c.quadraticCurveTo(uLen * 0.45, drapeW * 0.70, -2.0, 4.4);
      c.quadraticCurveTo(-5.2, 0.2, -2.5, -4.4);
      c.closePath();
      c.fill();

      // Stroke ONLY outer/lower sleeve edges (leave top shoulder join soft so it melts into torso collar!)
      c.strokeStyle = PAL.line;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(0, -4.6);
      c.quadraticCurveTo(uLen * 0.5, -5.5, uLen + 2, -4.2);
      c.lineTo(uLen + 4.8, drapeW * 0.52);
      c.quadraticCurveTo(uLen * 0.45, drapeW * 0.70, -1.5, 4.3);
      c.stroke();

      // Crimson edge trim & delicate plum blossom motif on sleeve
      c.strokeStyle = PAL.crimBase;
      c.lineWidth = 1.35;
      c.beginPath();
      c.moveTo(uLen + 1.5, -4.0);
      c.lineTo(uLen + 4.2, drapeW * 0.50);
      c.stroke();
      this._drawTinyBlossom(c, uLen * 0.54, 4.0, 2.3);
      c.restore();

      // 2) Slender forearm & graceful tapered anime hand
      c.save();
      c.translate(ex, ey);
      c.rotate(fAng);

      const cuffLen = fLen * 0.54;
      const cuffG = c.createLinearGradient(0, -4, 0, 5);
      cuffG.addColorStop(0, PAL.silkHi);
      cuffG.addColorStop(0.6, PAL.silkBase);
      cuffG.addColorStop(1, PAL.silkShade);
      c.fillStyle = cuffG;
      c.strokeStyle = PAL.line;
      c.lineWidth = 0.95;
      c.beginPath();
      c.moveTo(-2, -3.2);
      c.lineTo(cuffLen, -2.7);
      c.lineTo(cuffLen, 3.5);
      c.lineTo(-2, 3.8);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = PAL.crimBase;
      c.lineWidth = 1.25;
      c.beginPath(); c.moveTo(cuffLen, -2.6); c.lineTo(cuffLen, 3.4); c.stroke();

      // Slender porcelain wrist & sculpted delicate hand with tapered fingers
      const handG = c.createLinearGradient(cuffLen, -2.8, cuffLen, 3.5);
      handG.addColorStop(0, PAL.skinHi);
      handG.addColorStop(0.55, PAL.skinBase);
      handG.addColorStop(1, PAL.skinMid);
      c.fillStyle = handG;
      c.strokeStyle = PAL.skinLine;
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(cuffLen - 0.5, -2.0);
      c.lineTo(fLen - 3.0, -1.7);
      // Graceful tapered palm & slender curved fingers
      c.quadraticCurveTo(fLen + 1.2, -2.3, fLen + 3.8, -0.7);
      c.quadraticCurveTo(fLen + 4.4, 0.5, fLen + 2.6, 1.9);
      c.quadraticCurveTo(fLen + 0.5, 2.7, fLen - 2.6, 2.1);
      c.lineTo(cuffLen - 0.5, 2.2);
      c.closePath();
      c.fill();
      c.stroke();

      c.restore();
      c.filter = 'none';
      c.restore();
    }

    _drawTinyBlossom(c, x, y, r) {
      c.save();
      c.translate(x, y);
      c.fillStyle = '#c42236';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        c.beginPath();
        c.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.46, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = PAL.goldHi;
      c.beginPath(); c.arc(0, 0, r * 0.34, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    // ==================== Ornate Crimson Katana & Lacquered Scabbard ====================

    _drawScabbard(c, x, y, ang, hasHilt, time) {
      c.save();
      c.translate(x, y);
      c.rotate(ang);

      // Glossy crimson lacquered scabbard (saya)
      const g = c.createLinearGradient(0, -2.8, 0, 3.2);
      g.addColorStop(0, '#d6283e');
      g.addColorStop(0.45, '#8c1022');
      g.addColorStop(1, '#3b060f');
      c.fillStyle = g;
      c.strokeStyle = PAL.line;
      c.lineWidth = 1.05;
      c.beginPath();
      c.roundRect(-8, -2.6, 62, 5.2, 2.4);
      c.fill();
      c.stroke();

      // Antique gold filigree bands & kojiri tip
      c.fillStyle = PAL.goldBase;
      c.fillRect(-7, -2.7, 4.5, 5.4);
      c.fillRect(10, -2.6, 3.5, 5.2);
      c.fillRect(49, -2.6, 5.0, 5.2);
      c.fillStyle = PAL.goldHi;
      c.fillRect(-6, -2.1, 2.5, 1.4);
      c.fillRect(50, -2.1, 3.0, 1.4);

      // Swaying red braided cord & tassel hanging from scabbard
      const sw = Math.sin(time * 4.8) * 2.5 - this.windLag * 4.0;
      c.strokeStyle = '#d42038';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(11, 2.5);
      c.quadraticCurveTo(11 + sw * 0.4, 9, 12 + sw, 15);
      c.stroke();
      c.fillStyle = PAL.goldHi;
      c.beginPath(); c.arc(12 + sw, 15.2, 1.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#c81c34';
      c.beginPath(); c.ellipse(12 + sw, 18.8, 1.6, 3.2, sw * 0.05, 0, Math.PI * 2); c.fill();

      // Sheathed katana hilt & golden butterfly tsuba
      if (hasHilt) {
        c.fillStyle = PAL.goldBase;
        c.strokeStyle = PAL.line;
        c.lineWidth = 0.9;
        c.beginPath(); c.ellipse(-9, 0, 2.2, 5.8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#9e1628';
        c.beginPath(); c.roundRect(-25, -2.2, 15.5, 4.4, 1.4); c.fill(); c.stroke();
        c.strokeStyle = PAL.goldHi;
        c.lineWidth = 0.85;
        for (let k = -22; k <= -12; k += 3.2) {
          c.beginPath(); c.moveTo(k, -2.0); c.lineTo(k + 2.2, 2.0); c.stroke();
        }
      }
      c.restore();
    }

    _drawKatana(c, hx, hy, ang, hot) {
      c.save();
      c.translate(hx, hy);
      c.rotate(ang);

      // Crimson diamond-wrapped hilt (tsuka)
      c.fillStyle = '#8c1224';
      c.strokeStyle = PAL.line;
      c.lineWidth = 1.05;
      c.beginPath();
      c.roundRect(-16, -2.2, 18, 4.4, 1.4);
      c.fill();
      c.stroke();
      c.strokeStyle = PAL.goldHi;
      c.lineWidth = 0.85;
      for (let k = -13; k <= -1; k += 3.2) {
        c.beginPath(); c.moveTo(k, -2.0); c.lineTo(k + 2.0, 2.0); c.stroke();
      }
      c.fillStyle = PAL.goldBase;
      c.fillRect(-17.5, -2.5, 2.4, 5.0);

      // Ornate golden butterfly tsuba handguard
      c.fillStyle = PAL.goldHi;
      c.strokeStyle = PAL.goldDeep;
      c.lineWidth = 1.0;
      c.beginPath();
      c.ellipse(2.5, 0, 2.3, 6.2, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Sleek curved gleaming steel blade with crimson hamon edge
      const bLen = hot ? 76 : 66;
      const bg = c.createLinearGradient(4, -3.5, 4, 2.5);
      bg.addColorStop(0,    PAL.steelHi);
      bg.addColorStop(0.45, PAL.steelBase);
      bg.addColorStop(1,    hot ? '#ff5978' : PAL.steelEdge);
      c.fillStyle = bg;
      c.strokeStyle = hot ? '#ff3a5e' : '#4a5a70';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(4, -2.1);
      c.quadraticCurveTo(bLen * 0.62, -3.2, bLen, -0.6);
      c.lineTo(bLen - 7, 2.0);
      c.quadraticCurveTo(bLen * 0.56, 1.4, 4, 2.0);
      c.closePath();
      c.fill();
      c.stroke();

      // Crimson hamon gleam along cutting edge
      c.strokeStyle = hot ? '#ffe59c' : 'rgba(255, 86, 118, 0.72)';
      c.lineWidth = hot ? 1.5 : 1.0;
      c.beginPath();
      c.moveTo(7, -1.6);
      c.quadraticCurveTo(bLen * 0.62, -2.5, bLen - 1.5, -0.6);
      c.stroke();

      c.restore();
    }

    // ==================== World-Space VFX (Curved Ribbon, Parry Ward, Glints) ====================

    _drawBladeRibbonTrail(ctx) {
      const tr = this.bladeTrail;
      if (tr.length < 2) return;
      ctx.save();
      for (let i = 0; i < tr.length - 1; i++) {
        const a = tr[i], b = tr[i + 1];
        const frac = clamp(a.life / a.max, 0, 1) * (1 - i / tr.length);
        if (frac <= 0.02) continue;

        ctx.globalAlpha = frac * 0.86;
        ctx.fillStyle = a.hot ? '#e8193c' : '#b81030';
        ctx.beginPath();
        ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty);
        ctx.lineTo(b.bx, b.by); ctx.lineTo(a.bx, a.by);
        ctx.closePath(); ctx.fill();

        const amx = lerp(a.tx, a.bx, 0.30), amy = lerp(a.ty, a.by, 0.30);
        const bmx = lerp(b.tx, b.bx, 0.30), bmy = lerp(b.ty, b.by, 0.30);
        ctx.fillStyle = a.hot ? '#ffe38a' : '#ff7b96';
        ctx.beginPath();
        ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty);
        ctx.lineTo(bmx, bmy); ctx.lineTo(amx, amy);
        ctx.closePath(); ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = a.hot ? 2.6 : 1.8;
        ctx.beginPath(); ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty); ctx.stroke();
      }
      ctx.restore();
    }

    _drawParryWard(ctx, strength, time, flash) {
      ctx.save();
      const x = 44, y = -82;
      const pulse = 1 + Math.sin(time * 22) * 0.06 + flash * 0.35;
      ctx.globalAlpha = clamp(strength * 0.92, 0, 1);
      ctx.shadowColor = flash > 0.2 ? '#ffffff' : '#ffcf66'; ctx.shadowBlur = 16;
      ctx.strokeStyle = flash > 0.2 ? '#ffffff' : '#ffe38a'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(x - 14, y, 28 * pulse, 54 * pulse, 0, -1.05, 1.05); ctx.stroke();
      ctx.strokeStyle = '#ff385c'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x - 17, y, 24 * pulse, 48 * pulse, 0, -0.95, 0.95); ctx.stroke();

      const w = 15 * pulse;
      ctx.fillStyle = flash > 0.2 ? '#ffffff' : '#ff4668';
      ctx.beginPath();
      ctx.moveTo(x + 12, y);
      ctx.quadraticCurveTo(x + 12 + w, y - w * 1.1, x + 12 + w * 1.2, y - 2);
      ctx.quadraticCurveTo(x + 12 + w * 0.8, y + w * 0.9, x + 12, y + 2);
      ctx.moveTo(x + 12, y);
      ctx.quadraticCurveTo(x + 12 - w, y - w * 1.1, x + 12 - w * 1.2, y - 2);
      ctx.quadraticCurveTo(x + 12 - w * 0.8, y + w * 0.9, x + 12, y + 2);
      ctx.fill();
      ctx.strokeStyle = '#ffe89c'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol) {
      ctx.save();
      ctx.shadowColor = haloCol; ctx.shadowBlur = 12;
      ctx.fillStyle = haloCol;
      ctx.beginPath();
      ctx.moveTo(x - size, y); ctx.lineTo(x - 2, y - 2); ctx.lineTo(x, y - size);
      ctx.lineTo(x + 2, y - 2); ctx.lineTo(x + size, y); ctx.lineTo(x + 2, y + 2);
      ctx.lineTo(x, y + size); ctx.lineTo(x - 2, y + 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = coreCol;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    _drawSlamAura(ctx, alpha, time) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.82, 0, 1);
      const flick = Math.sin(time * 38) * 4;
      ctx.fillStyle = '#cf1638';
      ctx.beginPath();
      ctx.moveTo(0, 8); ctx.lineTo(-32 - flick, -74); ctx.lineTo(0, -156); ctx.lineTo(32 + flick, -74);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.moveTo(0, 4); ctx.lineTo(-14, -66); ctx.lineTo(0, -124); ctx.lineTo(14, -66);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  global.FeiyueRig = FeiyueSpineRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_CELL = { W: 320, H: 290, AX: 160, AY: 252 };
})(window);
