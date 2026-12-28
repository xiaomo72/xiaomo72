/* ============================================================================
 * 绯月细胞 · Feiyue Refined Anime-Illustration Spine Rig (r6 Art Polish)
 * Built on the r5b 60 FPS skeletal & curved blade-ribbon foundation, with
 * Vanillaware / Ender Lilies-grade character art craft:
 * - Sleek 4.1-head agile anime swordswoman proportion (~118px tall)
 * - Colored delicate linework (rose-umber skin lines, warm silk lines, plum hair ink)
 * - Sculpted 3/4 side-profile anime face with nose/jaw silhouette, almond ruby eyes,
 *   eyelash wings, double-eyelids, multi-lock bangs & physics-swaying cheek locks
 * - 3-strand silk-spline black-crimson ponytail + ornate gold-filigree butterfly hairpin
 * - Cinched off-shoulder kimono, layered flowing split silk coat-tails, sleek stockings & boots
 * ========================================================================== */
(function (global) {
  'use strict';

  // Harmonized tinted line-art palette (NO harsh uniform black Flash lines!)
  const LINE = {
    hair:   '#220c17',
    skin:   '#8c4f56',
    silk:   '#784e4a',
    crim:   '#4d0b1a',
    gold:   '#6e3d12',
    dark:   '#1e0c16',
    steel:  '#3a4759',
  };

  const ACTION_META = {
    idle:     { name: '待机呼吸 · IDLE',           dur: 1.90, loop: true },
    run:      { name: '疾跑前倾 · RUN',            dur: 0.48, loop: true },
    jump:     { name: '跃起踏莲 · JUMP',           dur: 0.92, loop: true },
    wall:     { name: '贴墙滑行 · WALL SLIDE',     dur: 0.60, loop: true },
    roll:     { name: '敏捷翻滚 · ROLL (iFrame)',  dur: 0.36, loop: false, iframe: [0.02, 0.80] },
    slash1:   { name: '绯月斩Ⅰ · 拔刀横斩',         dur: 0.30, loop: false, hit: [0.22, 0.62], dmg: 26, crit: false, box: { x: 14, y: -96, w: 114, h: 74 } },
    slash2:   { name: '绯月斩Ⅱ · 回身斜挑',         dur: 0.32, loop: false, hit: [0.22, 0.64], dmg: 32, crit: false, box: { x: 12, y: -116, w: 118, h: 92 } },
    slash3:   { name: '绯月斩Ⅲ · 红月暴击重劈',     dur: 0.44, loop: false, hit: [0.32, 0.68], dmg: 68, crit: true,  box: { x: 10, y: -124, w: 132, h: 118 } },
    airSlash: { name: '空月斩 · AIR SLASH',        dur: 0.28, loop: false, hit: [0.18, 0.66], dmg: 28, crit: false, box: { x: 12, y: -102, w: 110, h: 86 } },
    slam:     { name: '空中下砸 · 震地红莲',        dur: 0.52, loop: false, hit: [0.14, 0.86], dmg: 52, crit: true,  box: { x: -84, y: -58, w: 168, h: 66 } },
    parry:    { name: '红蝶弹反 · PARRY',          dur: 0.38, loop: false, parryWin: [0.04, 0.62], box: { x: 10, y: -106, w: 66, h: 98 } },
    iai:      { name: '红月居合 · 瞬步拔刀斩',      dur: 0.66, loop: false, hit: [0.26, 0.66], dmg: 85, crit: true,  box: { x: -32, y: -104, w: 215, h: 90 } },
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

  class SplineChain {
    constructor(count, segLen, gravity, drag) {
      this.count = count;
      this.segLen = segLen;
      this.gravity = gravity;
      this.drag = drag;
      this.pts = Array.from({ length: count }, (_, i) => ({ x: -i * segLen, y: i * segLen * 0.4, vx: 0, vy: 0 }));
    }
    reset(ax, ay, facing) {
      for (let i = 0; i < this.count; i++) {
        this.pts[i].x = ax - facing * i * this.segLen * 0.85;
        this.pts[i].y = ay + i * this.segLen * 0.45;
        this.pts[i].vx = 0; this.pts[i].vy = 0;
      }
    }
    step(ax, ay, windX, windY, dt, time, phase) {
      const p0 = this.pts[0];
      p0.x = ax; p0.y = ay;
      const damp = Math.pow(this.drag, dt * 60);
      for (let i = 1; i < this.count; i++) {
        const p = this.pts[i];
        const wave = Math.sin(time * 5.2 - i * 0.65 + phase) * (15 + i * 6.5);
        p.vx = (p.vx + (windX + wave * 0.35) * dt) * damp;
        p.vy = (p.vy + (this.gravity + windY + wave * 0.50) * dt) * damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let it = 0; it < 5; it++) {
        p0.x = ax; p0.y = ay;
        for (let i = 1; i < this.count; i++) {
          const prev = this.pts[i - 1], cur = this.pts[i];
          const dx = cur.x - prev.x, dy = cur.y - prev.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const diff = (d - this.segLen) / d;
          cur.x -= dx * diff; cur.y -= dy * diff;
        }
      }
    }
  }

  function drawTaperedSpline(ctx, pts, wStart, wEnd, fillStyle, strokeCol, strokeW) {
    if (pts.length < 2) return;
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next.x - prev.x, dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const f = i / (pts.length - 1);
      const w = lerp(wStart, wEnd, Math.pow(f, 0.82));
      left.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
      right.push({ x: pts[i].x - nx * w, y: pts[i].y - ny * w });
    }
    ctx.beginPath();
    ctx.moveTo(left[0].x, left[0].y);
    for (let i = 1; i < left.length - 1; i++) {
      const mx = (left[i].x + left[i + 1].x) * 0.5;
      const my = (left[i].y + left[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(left[i].x, left[i].y, mx, my);
    }
    ctx.lineTo(left[left.length - 1].x, left[left.length - 1].y);
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    for (let i = right.length - 1; i > 0; i--) {
      const mx = (right[i].x + right[i - 1].x) * 0.5;
      const my = (right[i].y + right[i - 1].y) * 0.5;
      ctx.quadraticCurveTo(right[i].x, right[i].y, mx, my);
    }
    ctx.lineTo(right[0].x, right[0].y);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (strokeCol && strokeW > 0) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = strokeW;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }

  function drawPlumBlossom(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.fillStyle = i % 2 === 0 ? '#d42040' : '#b81533';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.52, r * 0.42, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.30, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Sleek 4.1-head anime swordswoman proportions (~118px tall: legs 52px, torso 32px, neck+head 30px)
  function neutralPose() {
    return {
      hipX: 0, hipY: -54,
      torsoAng: 0.03,
      headAng: -0.02,
      bodyRoll: 0,
      lThigh: 1.72, lShin: 1.62,
      rThigh: 1.40, rShin: 1.54,
      bUpper: 1.82, bFore: 1.32,
      fUpper: 1.74, fFore: 2.38,
      drawn: false,
      swordAng: -0.3,
      scabAng: 2.66,
      skirtFlare: 0.08,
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

  class FeiyueSpineRig {
    constructor() {
      // 3-layer luxurious silk ponytail (crimson under-veil + glossy espresso main + lively accent wisp)
      this.hairVeil   = new SplineChain(8, 8.8, 130, 0.85);
      this.hairDark   = new SplineChain(9, 8.2, 140, 0.85);
      this.hairAccent = new SplineChain(7, 8.4, 112, 0.82);
      // Twin obi waist silk ribbons
      this.ribbonA    = new SplineChain(6, 7.6, 148, 0.82);
      this.ribbonB    = new SplineChain(5, 6.8, 158, 0.80);

      this.inited = false;
      this.lastAx = 0; this.lastAy = 0;
      this.curPose = neutralPose();
      this.fromPose = neutralPose();
      this.lastAction = 'idle';
      this.blendT = 1;

      this.bladeTrail = [];
      this.lastBladeSample = null;
      this.blinkTimer = 2.8;
      this.blinkAmt = 0;

      // Offscreen character buffer for crisp lighting integration & ghosts
      this.W = 260;
      this.H = 240;
      this.AX = 130;
      this.AY = 212;
      this.buf = document.createElement('canvas');
      this.buf.width = this.W;
      this.buf.height = this.H;
      this.bctx = this.buf.getContext('2d');
      this.ready = true;
    }

    evalPose(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const p = neutralPose();
      const vy = opts.vy || 0;
      const parryFlash = opts.parryFlash || 0;

      if (action === 'idle') {
        const b = Math.sin(t * Math.PI * 2);
        const b2 = Math.sin(t * Math.PI * 2 - 0.7);
        p.hipY = -54 + b * 1.5;
        p.torsoAng = 0.03 + b * 0.022;
        p.headAng = -0.02 + b2 * 0.03;
        p.lThigh = 1.72; p.lShin = 1.62;
        p.rThigh = 1.40; p.rShin = 1.54;
        p.fUpper = 1.74 + b * 0.035; p.fFore = 2.40 + b2 * 0.035;
        p.bUpper = 1.38 - b * 0.035; p.bFore = 1.18 - b2 * 0.03;
        p.scabAng = 2.66 + b * 0.02;
      } else if (action === 'run') {
        const ph = t * Math.PI * 2;
        const s = Math.sin(ph), c = Math.cos(ph);
        p.hipX = 5;
        p.hipY = -49 - Math.abs(s) * 7.5;
        p.torsoAng = 0.35 + Math.sin(ph * 2) * 0.035;
        p.headAng = -0.22;
        p.skirtFlare = 0.90;
        p.lThigh = 1.58 - s * 0.76;
        p.lShin  = p.lThigh + Math.max(0.08, (c > 0 ? c * 1.18 : 0.14));
        p.rThigh = 1.58 + s * 0.76;
        p.rShin  = p.rThigh + Math.max(0.08, (c < 0 ? -c * 1.18 : 0.14));
        p.fUpper = 2.15 + s * 0.45; p.fFore = 1.45 + s * 0.35;
        p.bUpper = 1.15 - s * 0.65; p.bFore = 0.55 - s * 0.45;
        p.scabAng = 2.94 + s * 0.06;
        p.eyeMode = 'sharp';
      } else if (action === 'jump') {
        const phase = opts.preview ? t : (vy < -50 ? 0.20 : vy > 60 ? 0.80 : 0.50);
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.35 && t < 0.65);
        if (lotus) {
          const k = opts.preview ? Math.sin(((t - 0.35) / 0.30) * Math.PI) : Math.sin(opts.doubleJumpSpin * Math.PI);
          p.hipY = -58 - k * 6;
          p.torsoAng = 0.16; p.headAng = -0.09;
          p.rThigh = 0.58; p.rShin = 2.08;
          p.lThigh = 1.98; p.lShin = 2.38;
          p.fUpper = 2.45; p.fFore = 2.10;
          p.bUpper = -0.45; p.bFore = -0.85;
          p.skirtFlare = 1.1;
          p.eyeMode = 'sharp';
        } else if (phase < 0.48) {
          p.hipY = -57; p.torsoAng = 0.14;
          p.rThigh = 0.74; p.rShin = 1.96;
          p.lThigh = 1.88; p.lShin = 2.20;
          p.fUpper = 2.25; p.fFore = 1.75;
          p.bUpper = 0.65; p.bFore = 0.25;
          p.skirtFlare = 0.70; p.scabAng = 2.86;
        } else {
          p.hipY = -55; p.torsoAng = 0.06; p.headAng = 0.05;
          p.rThigh = 1.24; p.rShin = 1.78;
          p.lThigh = 1.78; p.lShin = 2.16;
          p.fUpper = -0.42; p.fFore = -0.78;
          p.bUpper = 2.35; p.bFore = 2.05;
          p.skirtFlare = 0.98; p.scabAng = 2.48;
        }
      } else if (action === 'wall') {
        const b = Math.sin(t * Math.PI * 2);
        p.hipX = 8; p.hipY = -54 + b * 1.5;
        p.torsoAng = -0.15; p.headAng = 0.14;
        p.rThigh = 0.56; p.rShin = 1.84;
        p.lThigh = 1.26; p.lShin = 2.14;
        p.fUpper = -0.64; p.fFore = -0.24;
        p.bUpper = 2.25;  p.bFore = 1.88;
        p.scabAng = 2.24; p.eyeMode = 'sharp';
      } else if (action === 'roll') {
        const tuck = Math.sin(clamp(t / 0.85, 0, 1) * Math.PI);
        p.hipY = lerp(-52, -31, tuck);
        p.bodyRoll = easeOut(t) * Math.PI * 2;
        p.torsoAng = 0.64 * tuck;
        p.rThigh = lerp(1.40, 0.36, tuck); p.rShin = lerp(1.54, 2.56, tuck);
        p.lThigh = lerp(1.72, 0.56, tuck); p.lShin = lerp(1.62, 2.66, tuck);
        p.fUpper = 2.15; p.fFore = 1.05;
        p.bUpper = 1.95; p.bFore = 0.85;
        p.skirtFlare = 0.65; p.eyeMode = 'sharp';
      } else if (action === 'slash1') {
        p.drawn = t > 0.12;
        p.eyeMode = t < 0.72 ? 'flash' : 'sharp';
        if (t < 0.22) {
          const k = easeInOut(t / 0.22);
          p.hipX = lerp(0, -10, k); p.hipY = lerp(-54, -44, k);
          p.torsoAng = lerp(0.03, 0.34, k); p.headAng = -0.18 * k;
          p.lThigh = 2.06; p.lShin = 1.72; p.rThigh = 1.00; p.rShin = 1.66;
          p.fUpper = lerp(1.74, 2.72, k); p.fFore = lerp(2.38, 2.95, k);
          p.bUpper = 1.55; p.bFore = 2.15; p.swordAng = 2.82;
        } else if (t < 0.60) {
          const k = easeOut((t - 0.22) / 0.38);
          p.hipX = lerp(-10, 18, k); p.hipY = -44;
          p.torsoAng = lerp(0.42, 0.24, k); p.headAng = -0.14;
          p.lThigh = 2.18; p.lShin = 1.88; p.rThigh = 0.86; p.rShin = 1.56;
          p.fUpper = lerp(-1.35, 0.36, k); p.fFore = lerp(-1.05, 0.22, k);
          p.bUpper = 2.48; p.bFore = 2.10;
          p.swordAng = lerp(-1.55, 0.42, k);
          p.skirtFlare = 1.0; p.trailOn = true;
        } else {
          const k = smooth((t - 0.60) / 0.40);
          p.hipX = lerp(18, 2, k); p.hipY = lerp(-44, -54, k);
          p.torsoAng = lerp(0.24, 0.05, k);
          p.lThigh = lerp(2.18, 1.72, k); p.lShin = lerp(1.88, 1.62, k);
          p.rThigh = lerp(0.86, 1.40, k); p.rShin = lerp(1.56, 1.54, k);
          p.fUpper = lerp(0.36, 1.15, k); p.fFore = lerp(0.22, 0.85, k);
          p.swordAng = lerp(0.42, 0.62, k);
          if (t > 0.84) p.sheathGlint = (t - 0.84) / 0.16;
        }
      } else if (action === 'slash2') {
        p.drawn = true; p.eyeMode = t < 0.70 ? 'flash' : 'sharp';
        if (t < 0.20) {
          const k = smooth(t / 0.20);
          p.hipX = lerp(4, -6, k); p.hipY = lerp(-48, -42, k);
          p.torsoAng = 0.38; p.headAng = -0.18;
          p.lThigh = 2.08; p.lShin = 1.76; p.rThigh = 0.94; p.rShin = 1.62;
          p.fUpper = lerp(0.5, 1.32, k); p.fFore = lerp(0.6, 1.12, k);
          p.swordAng = lerp(0.55, 1.18, k);
        } else if (t < 0.62) {
          const k = easeOut((t - 0.20) / 0.42);
          p.hipX = lerp(-6, 16, k); p.hipY = lerp(-42, -60, k);
          p.torsoAng = lerp(0.32, -0.12, k); p.headAng = -0.05;
          p.lThigh = lerp(2.08, 1.82, k); p.lShin = lerp(1.76, 1.66, k);
          p.rThigh = lerp(0.94, 0.82, k); p.rShin = lerp(1.62, 1.72, k);
          p.fUpper = lerp(1.22, -1.55, k); p.fFore = lerp(1.02, -1.42, k);
          p.bUpper = 2.28; p.bFore = 1.85;
          p.swordAng = lerp(1.25, -1.78, k);
          p.skirtFlare = 1.1; p.trailOn = true;
        } else {
          const k = smooth((t - 0.62) / 0.38);
          p.hipX = lerp(16, 2, k); p.hipY = lerp(-60, -54, k);
          p.torsoAng = lerp(-0.12, 0.04, k);
          p.fUpper = lerp(-1.55, -0.35, k); p.fFore = lerp(-1.42, -0.25, k);
          p.swordAng = lerp(-1.78, -0.65, k);
        }
      } else if (action === 'slash3') {
        p.drawn = true; p.eyeMode = t < 0.78 ? 'flash' : 'sharp';
        if (t < 0.32) {
          const k = easeInOut(t / 0.32);
          p.hipX = lerp(0, -10, k); p.hipY = lerp(-54, -62, k);
          p.torsoAng = lerp(0.03, -0.22, k); p.headAng = 0.09 * k;
          p.lThigh = 1.92; p.lShin = 1.70; p.rThigh = 1.04; p.rShin = 1.72;
          p.fUpper = lerp(-0.4, -2.08, k); p.fFore = lerp(-0.3, -2.38, k);
          p.bUpper = lerp(0.6, -1.92, k);  p.bFore = lerp(0.4, -2.18, k);
          p.swordAng = lerp(-0.6, -2.62, k);
          p.glint = Math.sin(k * Math.PI); p.skirtFlare = 0.75;
        } else if (t < 0.66) {
          const k = easeOut((t - 0.32) / 0.34);
          p.hipX = lerp(-10, 24, k); p.hipY = lerp(-62, -41, k);
          p.torsoAng = lerp(-0.22, 0.46, k); p.headAng = -0.22;
          p.lThigh = 2.26; p.lShin = 1.92; p.rThigh = 0.78; p.rShin = 1.56;
          p.fUpper = lerp(-2.05, 0.56, k); p.fFore = lerp(-2.25, 0.44, k);
          p.bUpper = lerp(-1.85, 0.70, k); p.bFore = lerp(-2.05, 0.54, k);
          p.swordAng = lerp(-2.55, 0.52, k);
          p.skirtFlare = 1.25; p.trailOn = true; p.trailHot = true;
        } else {
          const k = smooth((t - 0.66) / 0.34);
          p.hipX = lerp(24, 2, k); p.hipY = lerp(-41, -54, k);
          p.torsoAng = lerp(0.46, 0.04, k);
          p.lThigh = lerp(2.26, 1.72, k); p.lShin = lerp(1.92, 1.62, k);
          p.rThigh = lerp(0.78, 1.40, k); p.rShin = lerp(1.56, 1.54, k);
          p.fUpper = lerp(0.56, 1.45, k); p.fFore = lerp(0.44, 1.15, k);
          p.swordAng = lerp(0.52, 0.72, k);
          if (t > 0.80) p.sheathGlint = (t - 0.80) / 0.20;
        }
      } else if (action === 'airSlash') {
        p.drawn = true; p.eyeMode = 'flash';
        const k = easeOut(clamp((t - 0.10) / 0.55, 0, 1));
        p.hipY = -56; p.torsoAng = lerp(-0.14, 0.34, k);
        p.rThigh = 0.68; p.rShin = 1.94; p.lThigh = 1.96; p.lShin = 2.24;
        p.fUpper = lerp(-1.85, 0.60, k); p.fFore = lerp(-1.65, 0.46, k);
        p.bUpper = 2.35; p.bFore = 2.02;
        p.swordAng = lerp(-2.10, 0.70, k);
        p.skirtFlare = 1.1; p.trailOn = t > 0.12 && t < 0.68;
      } else if (action === 'slam') {
        p.drawn = true; p.eyeMode = 'flash';
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          p.hipY = opts.preview ? lerp(-94, -44, easeOut(t / 0.42)) : -58;
          p.torsoAng = 0.22; p.rThigh = 0.78; p.rShin = 2.08; p.lThigh = 1.92; p.lShin = 2.32;
          p.fUpper = 1.32; p.fFore = 1.52; p.bUpper = 1.48; p.bFore = 1.58;
          p.swordAng = 1.56; p.slamAura = 1; p.trailOn = true; p.trailHot = true; p.skirtFlare = 1.1;
        } else {
          const k = opts.preview ? smooth((t - 0.42) / 0.58) : easeOut(t);
          p.hipY = lerp(-38, -49, k); p.torsoAng = lerp(0.46, 0.12, k);
          p.lThigh = 2.22; p.lShin = 1.88; p.rThigh = 0.84; p.rShin = 1.56;
          p.fUpper = 1.22; p.fFore = 1.42; p.swordAng = 1.48;
          p.slamAura = Math.max(0, 1 - k * 1.6); p.skirtFlare = lerp(1.2, 0.25, k);
        }
      } else if (action === 'parry') {
        p.drawn = true; p.eyeMode = 'flash';
        const k = t < 0.18 ? easeOut(t / 0.18) : 1 - smooth((t - 0.64) / 0.36);
        p.hipX = -6 * k; p.hipY = -50; p.torsoAng = -0.10 * k;
        p.lThigh = 2.02; p.lShin = 1.72; p.rThigh = 1.06; p.rShin = 1.56;
        p.fUpper = -0.32; p.fFore = -0.88; p.bUpper = 0.28; p.bFore = -0.25;
        p.swordAng = -1.44 + parryFlash * 0.30;
        p.parryWard = clamp(k + parryFlash * 0.9, 0, 1.5); p.skirtFlare = 0.58;
      } else if (action === 'iai') {
        p.eyeMode = 'flash';
        if (t < 0.26) {
          const k = easeInOut(t / 0.26);
          p.drawn = false; p.hipX = -10 * k; p.hipY = lerp(-54, -40, k);
          p.torsoAng = lerp(0.03, 0.54, k); p.headAng = -0.26 * k;
          p.lThigh = 2.20; p.lShin = 1.84; p.rThigh = 0.86; p.rShin = 1.64;
          p.fUpper = 2.05; p.fFore = 2.75; p.bUpper = 1.68; p.bFore = 2.30;
          p.scabAng = 2.98; p.glint = k;
        } else if (t < 0.56) {
          const k = easeOut((t - 0.26) / 0.30);
          p.drawn = true; p.hipX = opts.preview ? lerp(-10, 34, k) : 18;
          p.hipY = -42; p.torsoAng = 0.56; p.headAng = -0.24;
          p.lThigh = 2.30; p.lShin = 1.94; p.rThigh = 0.76; p.rShin = 1.56;
          p.fUpper = lerp(-1.25, 0.14, k); p.fFore = lerp(-0.95, 0.04, k);
          p.bUpper = 2.68; p.bFore = 2.38; p.swordAng = lerp(-1.45, 0.06, k);
          p.skirtFlare = 1.25; p.trailOn = true; p.trailHot = true;
        } else {
          const k = smooth((t - 0.56) / 0.44);
          p.drawn = k < 0.42; p.hipX = opts.preview ? lerp(34, 4, k) : lerp(18, 0, k);
          p.hipY = lerp(-42, -54, k); p.torsoAng = lerp(0.56, 0.03, k);
          p.lThigh = lerp(2.30, 1.72, k); p.lShin = lerp(1.94, 1.62, k);
          p.rThigh = lerp(0.76, 1.40, k); p.rShin = lerp(1.56, 1.54, k);
          p.fUpper = lerp(0.25, 1.74, k); p.fFore = lerp(0.15, 2.40, k);
          p.swordAng = 2.65; p.sheathGlint = Math.sin(clamp((k - 0.25) / 0.58, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        const d = Math.sin(clamp((t - 0.12) / 0.68, 0, 1) * Math.PI);
        p.hipY = -54 + d * 1.4; p.torsoAng = -0.09 * d; p.headAng = -0.20 * d;
        p.eyeMode = d > 0.32 ? 'close' : 'open';
        p.fUpper = lerp(1.6, -0.88, d); p.fFore = lerp(2.2, -1.98, d);
        p.bUpper = 1.45; p.bFore = 1.15; p.flaskAmt = d;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        p.hipX = -12 * k; p.hipY = -51 - k * 6;
        p.torsoAng = -0.38 * k; p.headAng = -0.26 * k; p.eyeMode = 'hurt';
        p.lThigh = 1.85; p.lShin = 1.94; p.rThigh = 1.18; p.rShin = 1.72;
        p.fUpper = -0.85; p.fFore = -1.25; p.bUpper = 2.55; p.bFore = 2.15;
        p.skirtFlare = 0.85;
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
      const target = this.evalPose(action, u, { vy, doubleJumpSpin: opts.doubleJumpSpin, slamLanded: opts.slamLanded, parryFlash: opts.parryFlash, preview: opts.preview });
      this.curPose = this.blendT < 1 ? blendPose(this.fromPose, target, easeOut(this.blendT)) : target;

      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) { this.blinkTimer = 2.8 + Math.random() * 2.6; this.blinkAmt = 1.0; }
      if (this.blinkAmt > 0) this.blinkAmt = Math.max(0, this.blinkAmt - dt * 7.5);

      const p = this.curPose;
      const shX = worldX + (p.hipX + Math.sin(p.torsoAng) * 30) * facing;
      const shY = worldY + p.hipY - Math.cos(p.torsoAng) * 30;
      const bunX = shX - 10 * facing;
      const bunY = shY - 22;
      const obiX = worldX + (p.hipX - 8) * facing;
      const obiY = worldY + p.hipY - 3;

      if (!this.inited || Math.hypot(bunX - this.lastAx, bunY - this.lastAy) > 160) {
        this.hairVeil.reset(bunX - 2 * facing, bunY + 5, facing);
        this.hairDark.reset(bunX, bunY, facing);
        this.hairAccent.reset(bunX - 1 * facing, bunY + 2, facing);
        this.ribbonA.reset(obiX, obiY, facing);
        this.ribbonB.reset(obiX - 3 * facing, obiY + 3, facing);
        this.inited = true;
      }
      this.lastAx = bunX; this.lastAy = bunY;

      const wx = -facing * 72 - vx * 0.46;
      const wy = -vy * 0.22 - 8;
      this.hairVeil.step(bunX - 2 * facing, bunY + 5, wx * 1.10, wy + 6, dt, time, 1.3);
      this.hairDark.step(bunX, bunY, wx, wy, dt, time, 0);
      this.hairAccent.step(bunX - 1 * facing, bunY + 2, wx * 1.24, wy - 4, dt, time, 2.5);
      this.ribbonA.step(obiX, obiY, wx * 1.25, wy * 0.8, dt, time, 0.6);
      this.ribbonB.step(obiX - 3 * facing, obiY + 3, wx * 1.05, wy * 0.9, dt, time, 2.2);

      // Angular arc subdivision for razor-smooth curved blade ribbon trail!
      if (p.drawn && p.trailOn) {
        const fElbX = p.hipX + Math.sin(p.torsoAng) * 30 + 3 + Math.cos(p.fUpper) * 15;
        const fElbY = p.hipY - Math.cos(p.torsoAng) * 30 + 3 + Math.sin(p.fUpper) * 15;
        const fHndX = fElbX + Math.cos(p.fFore) * 14;
        const fHndY = fElbY + Math.sin(p.fFore) * 14;
        const bLen = p.trailHot ? 70 : 58;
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
            const bx = cx + Math.cos(a) * 13 * facing;
            const by = cy + Math.sin(a) * 13;
            const tx = cx + Math.cos(a) * bLen * facing;
            const ty = cy + Math.sin(a) * bLen;
            this.bladeTrail.unshift({ bx, by, tx, ty, hot: p.trailHot, life: maxLife * (0.78 + 0.22 * frac), max: maxLife });
          }
        } else {
          const bx = hxW + Math.cos(ang) * 13 * facing;
          const by = hyW + Math.sin(ang) * 13;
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
      bc.globalCompositeOperation = 'source-over';
      bc.clearRect(0, 0, this.W, this.H);

      const dynSx = opts.squashX || 1;
      const dynSy = opts.squashY || 1;

      bc.save();
      bc.translate(this.AX, this.AY);
      if (p.bodyRoll) {
        bc.translate(p.hipX, p.hipY - 10);
        bc.rotate(p.bodyRoll);
        bc.translate(-p.hipX, -(p.hipY - 10));
      }
      bc.scale(dynSx, dynSy);

      // Sleek 4.1-head anime swordswoman joints (feet at y=0, crown at y≈-118)
      const hx = p.hipX, hy = p.hipY;
      const shX = hx + Math.sin(p.torsoAng) * 30;
      const shY = hy - Math.cos(p.torsoAng) * 30;
      const headX = shX + Math.sin(p.torsoAng + p.headAng) * 15.5;
      const headY = shY - Math.cos(p.torsoAng + p.headAng) * 15.5;

      const lKneeX = hx - 3.5 + Math.cos(p.lThigh) * 26, lKneeY = hy + 2 + Math.sin(p.lThigh) * 26;
      const lFootX = lKneeX + Math.cos(p.lShin) * 26,    lFootY = lKneeY + Math.sin(p.lShin) * 26;
      const rKneeX = hx + 3.5 + Math.cos(p.rThigh) * 26, rKneeY = hy + 2 + Math.sin(p.rThigh) * 26;
      const rFootX = rKneeX + Math.cos(p.rShin) * 26,    rFootY = rKneeY + Math.sin(p.rShin) * 26;

      const bElbX = shX - 4 + Math.cos(p.bUpper) * 15, bElbY = shY + 3 + Math.sin(p.bUpper) * 15;
      const bHndX = bElbX + Math.cos(p.bFore) * 14,    bHndY = bElbY + Math.sin(p.bFore) * 14;
      const fElbX = shX + 3 + Math.cos(p.fUpper) * 15, fElbY = shY + 3 + Math.sin(p.fUpper) * 15;
      const fHndX = fElbX + Math.cos(p.fFore) * 14,    fHndY = fElbY + Math.sin(p.fFore) * 14;

      // 1) 3-Strand Silk Cascade Ponytail
      this._drawHairSplines(bc, worldX, worldY, facing, p.bodyRoll, headX - 10, headY - 9);

      // 2) Flowing Back Obi Bow + Twin Red-Gold Waist Ribbons
      this._drawBackObiAndRibbons(bc, worldX, worldY, facing, p.bodyRoll, hx - 8, hy - 3);

      // 3) Back Arm & Wide Furisode Sleeve
      this._drawSleeveArm(bc, shX - 4, shY + 3, bElbX, bElbY, bHndX, bHndY, true, p.skirtFlare);

      // 4) Back Leg + Inner Rear Kimono Coat-Tail + Front Leg (layered depth: front leg peeks cleanly through side slit!)
      this._drawLeg(bc, hx - 3.5, hy + 2, lKneeX, lKneeY, lFootX, lFootY, true);
      this._drawSkirtBackLayer(bc, hx, hy, p.torsoAng, lFootX, rFootX, p.skirtFlare);
      this._drawLeg(bc, hx + 3.5, hy + 2, rKneeX, rKneeY, rFootX, rFootY, false);

      // 5) Sculpted Front Split Kimono Panels (graceful asymmetric drape!)
      this._drawSkirtFrontLayer(bc, hx, hy, p.torsoAng, lFootX, rFootX, p.skirtFlare);

      // 6) Slender Off-Shoulder Kimono Torso + Ornate Brocade Obi + Golden Butterfly Clasp
      this._drawTorso(bc, hx, hy, shX, shY);

      // 7) Crimson-Lacquered Scabbard & Swaying Red Sageo Cord at Waist
      this._drawScabbard(bc, hx - 3, hy - 2, p.scabAng, !p.drawn, opts.time || 0);

      // 8) Sculpted 3/4-Profile Anime Head (delicate nose/chin, almond ruby eyes, swaying cheek locks, gold butterfly hairpin!)
      this._drawHead(bc, headX, headY, p.torsoAng + p.headAng, p.eyeMode, opts.time || 0, opts.vx || 0);

      // 9) Drawn Katana
      if (p.drawn) this._drawKatana(bc, fHndX, fHndY, p.swordAng, p.trailHot);

      // 10) Front Arm & Wide Plum-Blossom Furisode Sleeve (+ Ruby Flask if drinking)
      this._drawSleeveArm(bc, shX + 3, shY + 3, fElbX, fElbY, fHndX, fHndY, false, p.skirtFlare);
      if (p.flaskAmt > 0.05) {
        bc.save();
        bc.translate(fHndX, fHndY); bc.rotate(-0.35);
        bc.fillStyle = '#ff3259'; bc.strokeStyle = LINE.crim; bc.lineWidth = 1.2;
        bc.beginPath(); bc.arc(0, -4, 5, 0, Math.PI * 2); bc.fill(); bc.stroke();
        bc.fillStyle = '#ffadc0';
        bc.beginPath(); bc.arc(-1.5, -5.5, 1.8, 0, Math.PI * 2); bc.fill();
        bc.fillStyle = '#ffe48f'; bc.fillRect(-1.8, -10.5, 3.6, 2.8);
        bc.restore();
      }

      bc.restore();

      // 11) World-Integrated Palace Ambient Lighting
      if (opts.palaceLighting) {
        bc.globalCompositeOperation = 'source-atop';
        const warm = opts.lanternWarmth || 0;
        const lg = bc.createLinearGradient(0, 74, 0, this.AY);
        lg.addColorStop(0, 'rgba(255, 114, 134, ' + (0.10 + warm * 0.06) + ')');
        lg.addColorStop(0.55, 'rgba(22, 24, 48, ' + (0.12 - warm * 0.04) + ')');
        lg.addColorStop(1, 'rgba(10, 12, 26, 0.25)');
        bc.fillStyle = lg;
        bc.fillRect(0, 0, this.W, this.H);
        bc.globalCompositeOperation = 'source-over';
      }

      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.54) + ')' : 'rgba(255, 96, 120, ' + (hf * 0.60) + ')';
        bc.fillRect(0, 0, this.W, this.H);
        bc.globalCompositeOperation = 'source-over';
      }

      // Blit onto stage
      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale(facing, 1);
      if (opts.rimLight !== false) {
        ctx.shadowColor = 'rgba(255, 76, 108, 0.30)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 1.5;
        ctx.shadowOffsetY = -1.5;
      }
      ctx.drawImage(this.buf, -this.AX, -this.AY);
      ctx.shadowBlur = 0;

      if (p.parryWard > 0.05) this._drawParryWard(ctx, p.parryWard, opts.time || 0, pf);
      if (p.glint > 0.05) this._drawGlintStar(ctx, hx - 12, hy - 6, 8 + p.glint * 18, '#fff8d6', '#ff4264');
      if (p.sheathGlint > 0.05) this._drawGlintStar(ctx, hx - 11, hy - 4, 8 + p.sheathGlint * 18, '#ffffff', '#ffe48f');
      if (p.slamAura > 0.05) this._drawSlamAura(ctx, p.slamAura, opts.time || 0);
      ctx.restore();

      // 12) Real Curved World-Space Katana Ribbon Trail
      this._drawBladeRibbonTrail(ctx);

      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    drawFloorReflection(ctx, worldX, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 150) return;
      const alpha = 0.16 * (1 - dist / 150);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, floorY, 2000, 74); ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(worldX), floorY + dist * 0.30);
      ctx.scale(facing, -0.38);
      ctx.drawImage(this.buf, -this.AX, -this.AY);
      ctx.restore();
    }

    _mapChain(chain, worldX, worldY, facing, bodyRoll, fx, fy) {
      return chain.pts.map((pt, i) => bodyRoll
        ? { x: fx - i * 7.2, y: fy + i * 2.4 }
        : { x: (pt.x - worldX) * facing, y: pt.y - worldY }
      );
    }

    _drawHairSplines(c, wx, wy, facing, roll, fx, fy) {
      const veilPts   = this._mapChain(this.hairVeil, wx, wy, facing, roll, fx - 2, fy + 5);
      const darkPts   = this._mapChain(this.hairDark, wx, wy, facing, roll, fx, fy);
      const accentPts = this._mapChain(this.hairAccent, wx, wy, facing, roll, fx - 1, fy + 2);

      // Layer 1: Luminous scarlet inner hair veil
      const vg = c.createLinearGradient(veilPts[0].x, veilPts[0].y, veilPts[veilPts.length - 1].x, veilPts[veilPts.length - 1].y);
      vg.addColorStop(0, '#780c22'); vg.addColorStop(0.5, '#d61d3e'); vg.addColorStop(1, '#ff5c7a');
      drawTaperedSpline(c, veilPts, 7.6, 1.0, vg, LINE.crim, 1.1);

      // Layer 2: Glossy deep espresso-plum main waterfall cascade
      const dg = c.createLinearGradient(darkPts[0].x, darkPts[0].y, darkPts[darkPts.length - 1].x, darkPts[darkPts.length - 1].y);
      dg.addColorStop(0, '#240d18'); dg.addColorStop(0.55, '#461c2c'); dg.addColorStop(0.85, '#8c1630'); dg.addColorStop(1, '#e6294a');
      drawTaperedSpline(c, darkPts, 8.8, 1.2, dg, LINE.hair, 1.3);

      // Layer 3: Slender lively upper scarlet accent wisp
      const ag = c.createLinearGradient(accentPts[0].x, accentPts[0].y, accentPts[accentPts.length - 1].x, accentPts[accentPts.length - 1].y);
      ag.addColorStop(0, '#5e2436'); ag.addColorStop(0.65, '#db2444'); ag.addColorStop(1, '#ff7d96');
      drawTaperedSpline(c, accentPts, 3.2, 0.5, ag, null, 0);
    }

    _drawBackObiAndRibbons(c, wx, wy, facing, roll, bx, by) {
      const rB = this._mapChain(this.ribbonB, wx, wy, facing, roll, bx - 3, by + 3);
      const rA = this._mapChain(this.ribbonA, wx, wy, facing, roll, bx, by);
      drawTaperedSpline(c, rB, 3.8, 1.2, '#821026', LINE.crim, 1.0);
      drawTaperedSpline(c, rA, 4.4, 1.4, '#d41e3c', LINE.crim, 1.1);
      for (const pts of [rB, rA]) {
        const end = pts[pts.length - 1];
        c.fillStyle = '#ffe596';
        c.beginPath(); c.arc(end.x, end.y, 2.2, 0, Math.PI * 2); c.fill();
      }

      // Sculpted layered crimson brocade back obi bow
      c.save();
      c.strokeStyle = LINE.crim; c.lineWidth = 1.2; c.lineJoin = 'round';
      const bowG = c.createLinearGradient(bx - 16, by - 12, bx, by + 8);
      bowG.addColorStop(0, '#cf203f'); bowG.addColorStop(1, '#6e0d22');
      c.fillStyle = bowG;
      c.beginPath();
      c.moveTo(bx, by - 2);
      c.bezierCurveTo(bx - 12, by - 16, bx - 20, by - 5, bx - 16, by + 3);
      c.quadraticCurveTo(bx - 9, by + 6, bx - 1, by + 2);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#5c0c1f';
      c.beginPath();
      c.moveTo(bx, by + 2);
      c.quadraticCurveTo(bx - 15, by + 5, bx - 12, by + 16);
      c.quadraticCurveTo(bx - 5, by + 13, bx, by + 6);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e8a83e';
      c.beginPath(); c.roundRect(bx - 4.5, by - 2.5, 5.5, 6.5, 2); c.fill(); c.stroke();
      c.restore();
    }

    _drawLeg(c, hx, hy, kx, ky, fx, fy, isBack) {
      c.save();
      // Slender sculpted fair thigh
      drawTaperedSpline(c, [{ x: hx, y: hy }, { x: kx, y: ky }], 4.9, 3.8, isBack ? '#e3b8a8' : '#ffece2', LINE.skin, 1.1);
      // Sleek dark-plum thigh-high stocking with soft satin highlight
      const mx = lerp(hx, kx, 0.40), my = lerp(hy, ky, 0.40);
      const stG = c.createLinearGradient(kx - 4, ky, kx + 4, fy);
      if (isBack) { stG.addColorStop(0, '#22101c'); stG.addColorStop(1, '#180b14'); }
      else { stG.addColorStop(0, '#442034'); stG.addColorStop(0.55, '#2b1322'); stG.addColorStop(1, '#1e0d18'); }
      drawTaperedSpline(c, [{ x: mx, y: my }, { x: kx, y: ky }, { x: fx, y: fy - 6 }], 4.3, 2.9, stG, LINE.dark, 1.15);
      // Delicate crimson silk garter band
      c.strokeStyle = '#d41e3e'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(mx - 3.6, my); c.lineTo(mx + 3.6, my); c.stroke();

      // Sleek sculpted dark heeled battle boot with crimson cuff & gold buckle
      const dx = fx - kx, dy = fy - ky;
      const bootAng = Math.atan2(dy, dx) - Math.PI / 2;
      c.translate(fx, fy);
      c.rotate(clamp(bootAng * 0.35, -0.42, 0.42));
      c.strokeStyle = LINE.dark; c.lineWidth = 1.25; c.lineJoin = 'round';
      c.fillStyle = isBack ? '#261019' : '#401b29';
      c.beginPath();
      c.moveTo(-3.4, -12); c.lineTo(3.4, -12); c.lineTo(4.2, -3.5);
      c.quadraticCurveTo(9.5, -2.5, 9.8, 0.5);
      c.lineTo(2.5, 0.5); c.lineTo(1.5, -1); c.lineTo(-1.5, -1); c.lineTo(-2.0, 0.5); c.lineTo(-4.2, 0.5);
      c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = '#cf1b39'; c.fillRect(-3.4, -12.5, 6.8, 2.2);
      c.fillStyle = isBack ? '#b57b28' : '#ffe48f'; c.fillRect(0.8, -5.5, 3.6, 1.8);
      c.restore();
    }

    // Back kimono silk lining & rear coat-tail (drawn BEHIND front leg so stride looks super sleek!)
    _drawSkirtBackLayer(c, hx, hy, torsoAng, lfx, rfx, flare) {
      const spread = 14 + Math.abs(rfx - lfx) * 0.24 + flare * 14;
      const backX = hx - spread * 1.15 - torsoAng * 14;
      const hemY = hy + 34 - flare * 5;
      c.save();
      c.strokeStyle = LINE.crim; c.lineWidth = 1.2; c.lineJoin = 'round';
      // Deep crimson inner pleated silk lining trailing behind
      const ig = c.createLinearGradient(backX, hy, hx + 8, hemY);
      ig.addColorStop(0, '#5c0a1d'); ig.addColorStop(0.65, '#a81430'); ig.addColorStop(1, '#d62442');
      c.fillStyle = ig;
      c.beginPath();
      c.moveTo(hx - 7.5, hy + 1);
      c.lineTo(hx + 7.5, hy + 1);
      c.quadraticCurveTo(hx + 8, hy + 18, hx + 4, hemY - 2);
      c.quadraticCurveTo((hx + backX) * 0.5, hemY + 4, backX + 2, hemY - 2);
      c.quadraticCurveTo(backX + 1, (hy + hemY) * 0.48, hx - 7.5, hy + 1);
      c.closePath(); c.fill(); c.stroke();

      // Rear ivory floral coat-tail sweeping gracefully behind back leg
      const rg = c.createLinearGradient(backX, hy, hx, hemY);
      rg.addColorStop(0, '#f0d7c2'); rg.addColorStop(1, '#cfa994');
      c.fillStyle = rg; c.strokeStyle = LINE.silk; c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(hx - 8, hy + 1);
      c.lineTo(hx - 1, hy + 1);
      c.quadraticCurveTo(hx - 4, (hy + hemY) * 0.55, hx - 8, hemY - 3);
      c.quadraticCurveTo((backX + hx - 8) * 0.5, hemY + 2, backX - 2, hemY - 5);
      c.quadraticCurveTo(backX + 1, (hy + hemY) * 0.45, hx - 8, hy + 1);
      c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#cf1b39'; c.lineWidth = 2.0;
      c.beginPath(); c.moveTo(backX - 1, hemY - 5); c.quadraticCurveTo((backX + hx - 8) * 0.5, hemY + 2, hx - 8, hemY - 3); c.stroke();
      drawPlumBlossom(c, lerp(backX, hx - 6, 0.50), hemY - 12, 3.2);
      c.restore();
    }

    // Front asymmetric split ivory kimono flap (flares gracefully forward/aside without looking like a stiff lampshade!)
    _drawSkirtFrontLayer(c, hx, hy, torsoAng, lfx, rfx, flare) {
      const spread = 11 + Math.abs(rfx - lfx) * 0.16 + flare * 9;
      const frontX = hx + spread * 0.72;
      const hemY = hy + 30 - flare * 6;
      c.save();
      c.strokeStyle = LINE.silk; c.lineWidth = 1.25; c.lineJoin = 'round';
      const fg = c.createLinearGradient(hx - 4, hy, frontX, hemY);
      fg.addColorStop(0, '#fff7eb'); fg.addColorStop(0.65, '#f4dec8'); fg.addColorStop(1, '#dfc0aa');
      c.fillStyle = fg;
      // Sleek curved asymmetric front panel leaving the active leg cleanly visible on stride!
      c.beginPath();
      c.moveTo(hx - 2, hy + 1);
      c.lineTo(hx + 7.5, hy + 1);
      c.quadraticCurveTo(frontX + 3, (hy + hemY) * 0.48, frontX, hemY - 3);
      c.quadraticCurveTo(hx + 6, hemY + 2, hx + 1, hemY - 2);
      c.quadraticCurveTo(hx - 1, (hy + hemY) * 0.52, hx - 2, hy + 1);
      c.closePath(); c.fill(); c.stroke();

      // Delicate crimson + gold embroidered kimono border & silk fold line
      c.strokeStyle = '#cf1b39'; c.lineWidth = 2.0;
      c.beginPath(); c.moveTo(hx + 1, hemY - 2); c.quadraticCurveTo(hx + 6, hemY + 2, frontX, hemY - 3); c.stroke();
      c.strokeStyle = '#e8a83e'; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo(hx + 1.5, hemY - 4.5); c.quadraticCurveTo(hx + 6, hemY - 0.5, frontX - 1.5, hemY - 5); c.stroke();
      c.strokeStyle = 'rgba(176, 128, 114, 0.35)'; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo(hx + 3, hy + 4); c.quadraticCurveTo(hx + 5, (hy + hemY) * 0.55, hx + 6, hemY - 5); c.stroke();

      drawPlumBlossom(c, lerp(hx + 1, frontX, 0.55), hemY - 10, 3.6);
      c.restore();
    }

    _drawTorso(c, hx, hy, shX, shY) {
      c.save();
      c.strokeStyle = LINE.silk; c.lineWidth = 1.25; c.lineJoin = 'round';
      // Slender hourglass kimono bodice (cinched cleanly at waist!)
      const tg = c.createLinearGradient(shX - 8, shY, shX + 9, hy);
      tg.addColorStop(0, '#ebd0ba'); tg.addColorStop(0.55, '#fff6ea'); tg.addColorStop(1, '#f0d6c0');
      c.fillStyle = tg;
      c.beginPath();
      c.moveTo(shX - 8.2, shY);
      c.lineTo(shX + 8.6, shY);
      c.quadraticCurveTo(shX + 9.5, (shY + hy) * 0.38, hx + 7.2, hy + 1);
      c.lineTo(hx - 7.2, hy + 1);
      c.quadraticCurveTo(hx - 8.5, (shY + hy) * 0.45, shX - 8.2, shY);
      c.closePath(); c.fill(); c.stroke();

      // Elegant off-shoulder neckline & warm clavicle shadow
      const ng = c.createLinearGradient(shX, shY - 2, shX, shY + 9);
      ng.addColorStop(0, '#ffede4'); ng.addColorStop(1, '#f0c4b6');
      c.fillStyle = ng;
      c.beginPath();
      c.moveTo(shX - 4.5, shY - 2);
      c.lineTo(shX + 6.5, shY - 2);
      c.quadraticCurveTo(shX + 4.5, shY + 8, shX, shY + 7);
      c.closePath(); c.fill();

      // Layered red + gold double kimono collar (重ね衿!)
      c.strokeStyle = '#cf1b39'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(shX - 4.2, shY + 1); c.lineTo(hx + 3.2, hy - 9); c.stroke();
      c.strokeStyle = '#ffe28e'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(shX - 2.6, shY + 1.5); c.lineTo(hx + 4.0, hy - 8.5); c.stroke();
      c.strokeStyle = '#8f1128'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(shX + 6.6, shY + 1); c.lineTo(hx + 1.4, hy - 8); c.stroke();

      // Cinched Obsidian-Crimson Brocade Obi
      const og = c.createLinearGradient(hx - 8, hy - 10, hx + 8, hy + 2);
      og.addColorStop(0, '#200b17'); og.addColorStop(0.5, '#4c1328'); og.addColorStop(1, '#240c18');
      c.fillStyle = og; c.strokeStyle = LINE.dark; c.lineWidth = 1.25;
      c.beginPath(); c.roundRect(hx - 8.2, hy - 9.5, 16.4, 11.5, 2.5); c.fill(); c.stroke();
      c.strokeStyle = '#d92242'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(hx - 7.5, hy - 7.5); c.lineTo(hx + 7.5, hy - 7.5); c.stroke();
      c.strokeStyle = '#e8a83e'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(hx - 7.5, hy + 0.5); c.lineTo(hx + 7.5, hy + 0.5); c.stroke();

      // Exquisite Golden Butterfly Obi Clasp + Twin Red Silk Tassels
      const cx = hx + 2.2, cy = hy - 3.2;
      c.fillStyle = '#ffe596'; c.strokeStyle = LINE.gold; c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(cx, cy); c.quadraticCurveTo(cx - 6, cy - 4.5, cx - 5.2, cy + 2.2); c.lineTo(cx, cy + 1);
      c.lineTo(cx + 5.2, cy + 2.2); c.quadraticCurveTo(cx + 6, cy - 4.5, cx, cy); c.closePath();
      c.fill(); c.stroke();
      c.strokeStyle = '#d41e3c'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(cx, cy + 2); c.quadraticCurveTo(cx - 1.5, cy + 8, cx - 2, cy + 14); c.stroke();
      c.fillStyle = '#ffe48f'; c.beginPath(); c.arc(cx - 2, cy + 14, 1.4, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    _drawSleeveArm(c, sx, sy, ex, ey, hx, hy, isBack, flare) {
      c.save();
      const drapeX = ex - 6 - flare * 6;
      const drapeY = ey + 15 - flare * 3;
      c.strokeStyle = LINE.silk; c.lineWidth = 1.2; c.lineJoin = 'round';
      const sg = c.createLinearGradient(sx, sy, drapeX, drapeY);
      if (isBack) { sg.addColorStop(0, '#caa593'); sg.addColorStop(1, '#9e786b'); }
      else { sg.addColorStop(0, '#fff7eb'); sg.addColorStop(0.65, '#f0d6c0'); sg.addColorStop(1, '#d9b59e'); }
      c.fillStyle = sg;
      c.beginPath();
      c.moveTo(sx, sy - 2.5);
      c.lineTo(hx, hy - 2.2);
      c.lineTo(hx - 1.5, hy + 4.2);
      c.bezierCurveTo(hx - 3, drapeY + 4, drapeX + 4, drapeY + 3, drapeX, drapeY);
      c.quadraticCurveTo(sx - 5, sy + 9, sx, sy - 2.5);
      c.closePath(); c.fill(); c.stroke();

      // Crimson inner sleeve cuff & gold stitch
      c.strokeStyle = isBack ? '#821024' : '#cf1b39'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(hx - 1.5, hy + 4.2); c.quadraticCurveTo((hx + drapeX) * 0.5, drapeY + 3, drapeX + 1, drapeY - 1); c.stroke();
      if (!isBack) {
        c.strokeStyle = '#e8a83e'; c.lineWidth = 0.9;
        c.beginPath(); c.moveTo(hx - 2.5, hy + 2.5); c.quadraticCurveTo((hx + drapeX) * 0.5, drapeY + 1, drapeX + 2, drapeY - 2.5); c.stroke();
        drawPlumBlossom(c, lerp(ex, drapeX, 0.42), lerp(ey, drapeY, 0.42), 2.7);
      }

      // Delicate fair anime hand
      c.fillStyle = isBack ? '#e0b3a2' : '#ffece2';
      c.strokeStyle = LINE.skin; c.lineWidth = 1.05;
      c.beginPath(); c.ellipse(hx, hy, 2.8, 2.4, 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
      c.restore();
    }

    _drawScabbard(c, x, y, ang, withHilt, time) {
      c.save();
      c.translate(x, y); c.rotate(ang);
      c.strokeStyle = LINE.crim; c.lineWidth = 1.25;
      const sg = c.createLinearGradient(0, -2.4, 0, 2.4);
      sg.addColorStop(0, '#eb3654'); sg.addColorStop(0.5, '#a8142e'); sg.addColorStop(1, '#570a18');
      c.fillStyle = sg;
      c.beginPath(); c.roundRect(0, -2.3, 45, 4.6, 2); c.fill(); c.stroke();
      // Gold kojiri cap & bands
      c.fillStyle = '#ffe48f';
      c.fillRect(40, -2.3, 5, 4.6);
      c.fillRect(11, -2.3, 3, 4.6);
      if (withHilt) {
        c.fillStyle = '#6e0e22';
        c.beginPath(); c.roundRect(-14, -1.9, 14, 3.8, 1.5); c.fill(); c.stroke();
        // Gold diamond hilt accents
        c.fillStyle = '#e8a83e';
        for (let k = -11; k <= -4; k += 3.5) c.fillRect(k, -0.8, 1.6, 1.6);
        c.fillStyle = '#ffe596'; c.strokeStyle = LINE.gold; c.lineWidth = 1.0;
        c.beginPath(); c.roundRect(-1.5, -5.0, 3.0, 10.0, 1.5); c.fill(); c.stroke();
      }
      c.restore();
    }

    _drawKatana(c, hx, hy, ang, hot) {
      c.save();
      c.translate(hx, hy); c.rotate(ang);
      c.strokeStyle = LINE.crim; c.lineWidth = 1.15;
      c.fillStyle = '#6e0e22';
      c.beginPath(); c.roundRect(-13, -1.9, 14, 3.8, 1.5); c.fill(); c.stroke();
      c.fillStyle = '#ffe596'; c.strokeStyle = LINE.gold; c.lineWidth = 1.0;
      c.beginPath(); c.roundRect(1, -5.2, 3.0, 10.4, 1.4); c.fill(); c.stroke();

      const len = hot ? 68 : 57;
      const bg = c.createLinearGradient(4, -2.5, 4, 2.5);
      bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#dcebf7'); bg.addColorStop(1, '#7c93aa');
      c.fillStyle = bg; c.strokeStyle = LINE.steel; c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(4, -2.2);
      c.quadraticCurveTo(len * 0.6, -2.5, len, -0.3);
      c.lineTo(len - 5, 2.0);
      c.quadraticCurveTo(len * 0.55, 1.6, 4, 1.8);
      c.closePath(); c.fill(); c.stroke();

      c.strokeStyle = hot ? '#ff5574' : '#cf1b39'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(7, 0.2); c.quadraticCurveTo(len * 0.55, 0.1, len - 9, 0.5); c.stroke();
      c.restore();
    }

    // Refined 3/4 Side-Profile Anime Heroine Head (delicate jawline, nose hint, almond ruby eyes, swaying cheek locks!)
    _drawHead(c, hx, hy, ang, eyeMode, time, vx) {
      c.save();
      c.translate(hx, hy);
      c.rotate(clamp(ang, -0.42, 0.42));
      c.lineJoin = 'round';

      // Graceful slender neck with soft chin cast shadow
      c.fillStyle = '#ffe4d8'; c.strokeStyle = LINE.skin; c.lineWidth = 1.05;
      c.beginPath(); c.roundRect(-3.0, 6.5, 6.0, 9.5, 2); c.fill(); c.stroke();
      c.fillStyle = 'rgba(182, 114, 110, 0.35)';
      c.beginPath(); c.ellipse(0.5, 9.5, 3.2, 2.2, 0, 0, Math.PI * 2); c.fill();

      // Lush sculpted high hair bun behind crown
      const bunG = c.createRadialGradient(-9, -15, 2, -8, -13, 12);
      bunG.addColorStop(0, '#662b3f'); bunG.addColorStop(0.55, '#361321'); bunG.addColorStop(1, '#1d0912');
      c.fillStyle = bunG; c.strokeStyle = LINE.hair; c.lineWidth = 1.3;
      c.beginPath(); c.ellipse(-7.5, -13.5, 9.5, 8.2, -0.28, 0, Math.PI * 2); c.fill(); c.stroke();
      // Twisted golden silk hair cord wrapping bun
      c.strokeStyle = '#ffe48f'; c.lineWidth = 2.0;
      c.beginPath(); c.moveTo(-14, -9.5); c.quadraticCurveTo(-7.5, -7.8, -1.5, -10.5); c.stroke();

      // Back hair crown + soft crimson inner drape
      c.fillStyle = '#240d18'; c.strokeStyle = LINE.hair; c.lineWidth = 1.3;
      c.beginPath(); c.ellipse(-2.5, -2.5, 11.8, 11.6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#cf1b39'; c.strokeStyle = LINE.crim; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo(-11, 3); c.lineTo(-5.5, 3); c.quadraticCurveTo(-7.5, 14, -12, 16); c.closePath(); c.fill(); c.stroke();

      // Sculpted 3/4-Profile Anime Face (subtle nose curve + delicate tapered chin, NOT a round circle!)
      const faceG = c.createLinearGradient(-4, -9, 9, 10);
      faceG.addColorStop(0, '#fff2ea'); faceG.addColorStop(0.75, '#ffe5d8'); faceG.addColorStop(1, '#efc2b4');
      c.fillStyle = faceG; c.strokeStyle = LINE.skin; c.lineWidth = 1.15;
      c.beginPath();
      c.moveTo(-5.5, -8.5);
      c.lineTo(7.5, -8.5);
      c.quadraticCurveTo(10.8, -4.5, 10.2, -0.2);
      c.lineTo(11.0, 2.0);                       // subtle delicate anime nose tip!
      c.quadraticCurveTo(10.3, 4.8, 9.2, 6.8);
      c.quadraticCurveTo(6.8, 10.6, 3.2, 10.8);  // graceful tapered chin
      c.quadraticCurveTo(-2.5, 10.4, -6.2, 4.5);
      c.closePath();
      c.fill(); c.stroke();

      // Soft peach-rose cheek blush & delicate expressive mouth
      c.fillStyle = 'rgba(255, 134, 152, 0.38)';
      c.beginPath(); c.ellipse(5.8, 4.4, 2.4, 1.1, -0.1, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(-1.2, 4.4, 1.8, 1.0, 0.1, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#b85c67'; c.lineWidth = 1.05;
      c.beginPath();
      if (eyeMode === 'hurt') {
        c.ellipse(6.5, 7.2, 1.4, 1.8, 0, 0, Math.PI * 2);
      } else if (eyeMode === 'sharp' || eyeMode === 'flash') {
        c.moveTo(4.8, 7.2); c.lineTo(7.6, 6.9);
      } else {
        c.moveTo(4.8, 7.0); c.quadraticCurveTo(6.4, 7.8, 7.8, 6.8);
      }
      c.stroke();

      // Expressive 3/4-Profile Almond Ruby Anime Eyes (far right eye foreshortened naturally!)
      const closed = eyeMode === 'close' || this.blinkAmt > 0.45;
      if (closed) {
        c.strokeStyle = LINE.hair; c.lineWidth = 1.45;
        c.beginPath(); c.moveTo(-0.2, 1.2); c.quadraticCurveTo(2.0, 2.4, 4.2, 1.0); c.stroke();
        c.beginPath(); c.moveTo(6.6, 1.2); c.quadraticCurveTo(8.2, 2.2, 9.6, 1.0); c.stroke();
      } else if (eyeMode === 'hurt') {
        c.strokeStyle = LINE.hair; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(0.5, -0.6); c.lineTo(3.4, 1.8); c.moveTo(3.4, -0.6); c.lineTo(0.5, 1.8); c.stroke();
        c.beginPath(); c.moveTo(6.8, -0.6); c.lineTo(9.2, 1.8); c.moveTo(9.2, -0.6); c.lineTo(6.8, 1.8); c.stroke();
      } else {
        const eh = eyeMode === 'sharp' ? 2.5 : 3.2;
        // [centerX, halfWidth, wingDir] — near eye fuller (2.4), far right eye foreshortened (1.7)!
        for (const [ex, ew, isNear] of [[2.2, 2.5, true], [8.2, 1.7, false]]) {
          // Delicate sclera
          c.fillStyle = '#fff9f5';
          c.beginPath(); c.ellipse(ex, 0.8, ew + 0.3, eh * 0.82, isNear ? -0.05 : 0.05, 0, Math.PI * 2); c.fill();
          // Deep garnet-to-ruby gradient iris
          const eg = c.createLinearGradient(0, 0.8 - eh, 0, 0.8 + eh);
          eg.addColorStop(0, eyeMode === 'flash' ? '#ff4466' : '#4a0616');
          eg.addColorStop(0.55, '#d41a3b');
          eg.addColorStop(1, '#ff8aa0');
          c.fillStyle = eg;
          c.beginPath(); c.ellipse(ex + 0.25, 0.9, ew * 0.78, eh * 0.82, 0, 0, Math.PI * 2); c.fill();
          // Pupil + twin crystal highlights
          c.fillStyle = '#24040e';
          c.beginPath(); c.arc(ex + 0.3, 0.8, ew * 0.32, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(ex - ew * 0.25, -0.4, 0.95, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(ex + ew * 0.32, 1.9, 0.5, 0, Math.PI * 2); c.fill();
          // Graceful tapered upper eyelash with subtle feline flick
          c.strokeStyle = LINE.hair; c.lineWidth = 1.65;
          c.beginPath();
          c.moveTo(ex - ew - (isNear ? 0.8 : 0.2), 0.8 - eh * 0.48);
          c.quadraticCurveTo(ex, 0.8 - eh * 1.15, ex + ew + (isNear ? 0.5 : 0.7), 0.8 - eh * 0.52);
          c.stroke();
          // Subtle double-eyelid crease
          c.strokeStyle = 'rgba(140, 79, 86, 0.45)'; c.lineWidth = 0.75;
          c.beginPath();
          c.moveTo(ex - ew * 0.7, 0.8 - eh * 1.35);
          c.quadraticCurveTo(ex, 0.8 - eh * 1.65, ex + ew * 0.7, 0.8 - eh * 1.3);
          c.stroke();
        }
      }

      // Lush Multi-Strand Glossy Dark-Brown Bangs (graceful sweeping curves, NOT jagged triangles!)
      const hg = c.createLinearGradient(-10, -13, 10, -1);
      hg.addColorStop(0, '#230d17'); hg.addColorStop(0.55, '#4c2030'); hg.addColorStop(1, '#2b101c');
      c.fillStyle = hg; c.strokeStyle = LINE.hair; c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(-11.5, -4);
      c.bezierCurveTo(-10, -13.5, 2, -14.5, 9.5, -9.5);
      c.quadraticCurveTo(12, -6.5, 11.2, -2.5);
      // Parted silky wispy bangs framing the eyes cleanly
      c.quadraticCurveTo(9.2, -5.2, 7.6, -2.2);
      c.quadraticCurveTo(6.2, -6.5, 4.5, -2.4);
      c.quadraticCurveTo(2.4, -7.0, -0.5, -2.5);
      c.quadraticCurveTo(-3.2, -6.0, -5.5, 2.5);
      c.lineTo(-10, 4);
      c.closePath(); c.fill(); c.stroke();

      // Glossy curved anime hair highlight ribbon
      c.strokeStyle = 'rgba(255, 174, 192, 0.45)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-5.5, -9.2); c.quadraticCurveTo(1.5, -11.2, 7.2, -8.2); c.stroke();

      // Physics-swaying cheek-framing side locks (鬓角长发) + crimson inner streak!
      const lockSway = Math.sin(time * 4.6) * 1.4 - clamp((vx || 0) * 0.012, -3.5, 3.5);
      c.fillStyle = '#361522'; c.strokeStyle = LINE.hair; c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-6.2, -1);
      c.quadraticCurveTo(-7.8 + lockSway * 0.5, 7, -5.5 + lockSway, 15.5);
      c.quadraticCurveTo(-3.6 + lockSway * 0.6, 8, -3.6, 0);
      c.closePath(); c.fill(); c.stroke();
      // Luminous crimson accent highlight inside cheek lock
      c.strokeStyle = '#e62445'; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(-5.2, 3); c.quadraticCurveTo(-5.8 + lockSway * 0.6, 9, -5.2 + lockSway, 14.5); c.stroke();

      // Gold-Mounted Red Teardrop Earring
      c.fillStyle = '#ffe596';
      c.beginPath(); c.arc(-4.2, 4.8, 1.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff385c';
      c.beginPath(); c.ellipse(-4.2, 7.2, 1.4, 2.0, 0, 0, Math.PI * 2); c.fill();

      // Exquisite Ornate Gold-Filigree Crimson Butterfly Hairpin + Twin Swaying Gold Pearl Tassels!
      c.save();
      c.translate(-3.5, -11.8); c.rotate(-0.20);
      c.strokeStyle = '#ffe596'; c.lineWidth = 1.25;
      const wingG = c.createRadialGradient(0, -1, 1, 0, -1, 10);
      wingG.addColorStop(0, '#ff5976'); wingG.addColorStop(0.6, '#d41a3a'); wingG.addColorStop(1, '#8c0e26');
      c.fillStyle = wingG;
      c.beginPath();
      c.moveTo(0, 0); c.bezierCurveTo(-5, -8, -11, -7, -10.5, -0.5); c.quadraticCurveTo(-6, 2.5, 0, 1);
      c.moveTo(0, 0); c.bezierCurveTo(4.5, -8, 10, -7, 9.5, -0.5); c.quadraticCurveTo(5.5, 2.5, 0, 1);
      c.fill(); c.stroke();
      c.fillStyle = '#a3132d';
      c.beginPath();
      c.moveTo(0, 1); c.quadraticCurveTo(-6.5, 4.5, -4.8, 6.8); c.quadraticCurveTo(-1.8, 5.8, 0, 2);
      c.moveTo(0, 1); c.quadraticCurveTo(6.2, 4.5, 4.5, 6.8); c.quadraticCurveTo(1.8, 5.8, 0, 2);
      c.fill(); c.stroke();
      c.fillStyle = '#fff6d4'; c.beginPath(); c.arc(0, 0.5, 1.6, 0, Math.PI * 2); c.fill();

      const sw = Math.sin(time * 5.6) * 2.2;
      c.strokeStyle = '#ffe48f'; c.lineWidth = 1.15;
      c.beginPath(); c.moveTo(-2.2, 4); c.quadraticCurveTo(-2.2 + sw * 0.5, 10, -2.2 + sw, 15.5); c.stroke();
      c.beginPath(); c.moveTo(1.2, 4); c.quadraticCurveTo(1.2 + sw * 0.4, 8.5, 1.2 + sw * 0.8, 12.5); c.stroke();
      c.fillStyle = '#ff385c';
      c.beginPath(); c.ellipse(-2.2 + sw, 17, 1.5, 2.4, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(1.2 + sw * 0.8, 13.8, 1.2, 1.9, 0, 0, Math.PI * 2); c.fill();
      c.restore();

      c.restore();
    }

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
      const x = 38, y = -64;
      const pulse = 1 + Math.sin(time * 22) * 0.06 + flash * 0.35;
      ctx.globalAlpha = clamp(strength * 0.92, 0, 1);
      ctx.shadowColor = flash > 0.2 ? '#ffffff' : '#ffcf66'; ctx.shadowBlur = 16;
      ctx.strokeStyle = flash > 0.2 ? '#ffffff' : '#ffe38a'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(x - 12, y, 25 * pulse, 46 * pulse, 0, -1.05, 1.05); ctx.stroke();
      ctx.strokeStyle = '#ff385c'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x - 15, y, 21 * pulse, 40 * pulse, 0, -0.95, 0.95); ctx.stroke();

      const w = 13 * pulse;
      ctx.fillStyle = flash > 0.2 ? '#ffffff' : '#ff4668';
      ctx.beginPath();
      ctx.moveTo(x + 10, y);
      ctx.quadraticCurveTo(x + 10 + w, y - w * 1.1, x + 10 + w * 1.2, y - 2);
      ctx.quadraticCurveTo(x + 10 + w * 0.8, y + w * 0.9, x + 10, y + 2);
      ctx.moveTo(x + 10, y);
      ctx.quadraticCurveTo(x + 10 - w, y - w * 1.1, x + 10 - w * 1.2, y - 2);
      ctx.quadraticCurveTo(x + 10 - w * 0.8, y + w * 0.9, x + 10, y + 2);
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
      ctx.moveTo(0, 8); ctx.lineTo(-28 - flick, -58); ctx.lineTo(0, -122); ctx.lineTo(28 + flick, -58);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.moveTo(0, 4); ctx.lineTo(-12, -52); ctx.lineTo(0, -96); ctx.lineTo(12, -52);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  global.FeiyueRig = FeiyueSpineRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_CELL = { W: 260, H: 240, AX: 130, AY: 212 };
})(window);
