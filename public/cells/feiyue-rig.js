/* ============================================================================
 * 绯月细胞 · Feiyue Spine-Style Modular 2D Skeletal Rig (r5 Rebuild)
 * Inspired by Muramasa: The Demon Blade & Ender Lilies:
 * - Compact agile 3.4-head side-scroller action proportion (~104px tall)
 * - 16 painterly inked modular parts (multi-stop shading, crisp dark-plum ink)
 * - True 60 FPS continuous bone interpolation + 85ms crossfade pose blending
 * - Smooth spline-curved dual-strand ponytail & twin obi silk ribbons + swaying tassels
 * - Real world-space blade-tip ribbon trail (slash arcs literally follow the katana!)
 * - Natural eye blinking & 5 facial expressions, agile tuck-roll & lotus double-jump
 * ========================================================================== */
(function (global) {
  'use strict';

  const INK = '#1a0a14';

  const ACTION_META = {
    idle:     { name: '待机呼吸 · IDLE',           dur: 1.80, loop: true },
    run:      { name: '疾跑前倾 · RUN',            dur: 0.50, loop: true },
    jump:     { name: '跃起踏莲 · JUMP',           dur: 0.92, loop: true },
    wall:     { name: '贴墙滑行 · WALL SLIDE',     dur: 0.60, loop: true },
    roll:     { name: '敏捷翻滚 · ROLL (iFrame)',  dur: 0.36, loop: false, iframe: [0.02, 0.80] },
    slash1:   { name: '绯月斩Ⅰ · 拔刀横斩',         dur: 0.30, loop: false, hit: [0.22, 0.62], dmg: 26, crit: false, box: { x: 14, y: -88, w: 108, h: 68 } },
    slash2:   { name: '绯月斩Ⅱ · 回身斜挑',         dur: 0.32, loop: false, hit: [0.22, 0.64], dmg: 32, crit: false, box: { x: 12, y: -108, w: 112, h: 88 } },
    slash3:   { name: '绯月斩Ⅲ · 红月暴击重劈',     dur: 0.44, loop: false, hit: [0.32, 0.68], dmg: 68, crit: true,  box: { x: 10, y: -116, w: 128, h: 112 } },
    airSlash: { name: '空月斩 · AIR SLASH',        dur: 0.28, loop: false, hit: [0.18, 0.66], dmg: 28, crit: false, box: { x: 12, y: -96, w: 106, h: 82 } },
    slam:     { name: '空中下砸 · 震地红莲',        dur: 0.52, loop: false, hit: [0.14, 0.86], dmg: 52, crit: true,  box: { x: -82, y: -56, w: 164, h: 64 } },
    parry:    { name: '红蝶弹反 · PARRY',          dur: 0.38, loop: false, parryWin: [0.04, 0.62], box: { x: 10, y: -98, w: 62, h: 92 } },
    iai:      { name: '红月居合 · 瞬步拔刀斩',      dur: 0.66, loop: false, hit: [0.26, 0.66], dmg: 85, crit: true,  box: { x: -32, y: -96, w: 210, h: 86 } },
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

  // Smooth Verlet/Spring Silk Chain rendered as continuous quadratic spline ribbons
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
        this.pts[i].y = ay + i * this.segLen * 0.42;
        this.pts[i].vx = 0;
        this.pts[i].vy = 0;
      }
    }
    step(ax, ay, windX, windY, dt, time, phase) {
      const p0 = this.pts[0];
      p0.x = ax; p0.y = ay;
      const damp = Math.pow(this.drag, dt * 60);
      for (let i = 1; i < this.count; i++) {
        const p = this.pts[i];
        const wave = Math.sin(time * 5.8 - i * 0.68 + phase) * (16 + i * 7);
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
          cur.x -= dx * diff;
          cur.y -= dy * diff;
        }
      }
    }
  }

  // Draw a sleek tapered organic spline ribbon (smooth Vanillaware hair & silk!)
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
      const w = lerp(wStart, wEnd, Math.pow(f, 0.85));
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
    const lastL = left[left.length - 1], lastP = pts[pts.length - 1];
    ctx.lineTo(lastL.x, lastL.y);
    ctx.lineTo(lastP.x, lastP.y);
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

  // Painted 5-petal crimson plum blossom motif
  function drawPlumBlossom(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#cf1e3d';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe596';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function neutralPose() {
    return {
      hipX: 0, hipY: -44,
      torsoAng: 0.04,
      headAng: -0.02,
      bodyRoll: 0,
      // 2-bone legs (angles measured from +X axis, +PI/2 = straight down)
      lThigh: 1.72, lShin: 1.62,
      rThigh: 1.38, rShin: 1.52,
      // 2-bone arms
      bUpper: 1.85, bFore: 1.25,
      fUpper: 1.75, fFore: 2.38,
      // Sword & scabbard
      drawn: false,
      swordAng: -0.3,
      scabAng: 2.68,
      skirtFlare: 0.08,
      eyeMode: 'open', // 'open' | 'sharp' | 'flash' | 'close' | 'hurt'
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
      // Smooth continuous spline cloth & hair chains
      this.hairDark = new SplineChain(8, 7.6, 135, 0.85);
      this.hairCrim = new SplineChain(7, 7.8, 120, 0.83);
      this.ribbonA  = new SplineChain(6, 6.8, 145, 0.82);
      this.ribbonB  = new SplineChain(5, 6.2, 155, 0.80);
      this.inited = false;
      this.lastAx = 0;
      this.lastAy = 0;

      // Crossfade pose blending (eliminates ALL animation snapping!)
      this.curPose = neutralPose();
      this.fromPose = neutralPose();
      this.lastAction = 'idle';
      this.blendT = 1;

      // Real world-space blade ribbon trail samples!
      this.bladeTrail = [];
      this.lastBladeSample = null;

      // Natural blinking timer
      this.blinkTimer = 2.6;
      this.blinkAmt = 0;

      // Offscreen character canvas for clean ambient lighting & wet floor reflection & ghosts!
      this.W = 240;
      this.H = 220;
      this.AX = 120;
      this.AY = 192;
      this.buf = document.createElement('canvas');
      this.buf.width = this.W;
      this.buf.height = this.H;
      this.bctx = this.buf.getContext('2d');
      this.ready = true;
    }

    // Evaluate continuous 60 FPS bone angles for all 14 actions
    evalPose(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const p = neutralPose();
      const vy = opts.vy || 0;
      const parryFlash = opts.parryFlash || 0;

      if (action === 'idle') {
        const b = Math.sin(t * Math.PI * 2);
        const b2 = Math.sin(t * Math.PI * 2 - 0.8);
        p.hipY = -44 + b * 1.6;
        p.torsoAng = 0.03 + b * 0.025;
        p.headAng = -0.02 + b2 * 0.035;
        p.lThigh = 1.72; p.lShin = 1.60;
        p.rThigh = 1.38; p.rShin = 1.54;
        // Front hand poised gracefully near katana hilt; back arm relaxed
        p.fUpper = 1.72 + b * 0.04; p.fFore = 2.40 + b2 * 0.04;
        p.bUpper = 1.34 - b * 0.04; p.bFore = 1.12 - b2 * 0.03;
        p.scabAng = 2.66 + b * 0.025;
      } else if (action === 'run') {
        const ph = t * Math.PI * 2;
        const s = Math.sin(ph);
        const c = Math.cos(ph);
        const bob = -Math.abs(s) * 6.5;
        p.hipX = 4;
        p.hipY = -40 + bob;
        p.torsoAng = 0.36 + Math.sin(ph * 2) * 0.04; // Agile Dead Cells forward sprint lean!
        p.headAng = -0.22;
        p.skirtFlare = 0.85;
        // Smooth true bipedal running stride (opposite thighs + natural knee fold on recovery!)
        p.lThigh = 1.58 - s * 0.78;
        p.lShin  = p.lThigh + Math.max(0.08, (c > 0 ? c * 1.15 : 0.15));
        p.rThigh = 1.58 + s * 0.78;
        p.rShin  = p.rThigh + Math.max(0.08, (c < 0 ? -c * 1.15 : 0.15));
        // Arms pumping cleanly (front hand steadying hilt, back arm trailing)
        p.fUpper = 2.15 + s * 0.45; p.fFore = 1.45 + s * 0.35;
        p.bUpper = 1.15 - s * 0.65; p.bFore = 0.55 - s * 0.45;
        p.scabAng = 2.94 + s * 0.07;
        p.eyeMode = 'sharp';
      } else if (action === 'jump') {
        const phase = opts.preview ? t : (vy < -50 ? 0.20 : vy > 60 ? 0.80 : 0.50);
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.35 && t < 0.65);
        if (lotus) {
          // Graceful Lotus Air-Step (NO cardboard spinning!): front knee high, arms swept back like butterfly wings!
          const k = opts.preview ? Math.sin(((t - 0.35) / 0.30) * Math.PI) : Math.sin(opts.doubleJumpSpin * Math.PI);
          p.hipY = -48 - k * 5;
          p.torsoAng = 0.18;
          p.headAng = -0.10;
          p.rThigh = 0.55; p.rShin = 2.05; // front knee tucked high
          p.lThigh = 1.98; p.lShin = 2.38; // trailing leg extended gracefully
          p.fUpper = 2.45; p.fFore = 2.10;
          p.bUpper = -0.45; p.bFore = -0.85;
          p.skirtFlare = 1.05;
          p.eyeMode = 'sharp';
        } else if (phase < 0.48) {
          p.hipY = -47;
          p.torsoAng = 0.14;
          p.rThigh = 0.72; p.rShin = 1.95;
          p.lThigh = 1.88; p.lShin = 2.18;
          p.fUpper = 2.25; p.fFore = 1.75;
          p.bUpper = 0.65; p.bFore = 0.25;
          p.skirtFlare = 0.65;
          p.scabAng = 2.86;
        } else {
          p.hipY = -45;
          p.torsoAng = 0.06;
          p.headAng = 0.06;
          p.rThigh = 1.25; p.rShin = 1.78;
          p.lThigh = 1.78; p.lShin = 2.15;
          p.fUpper = -0.42; p.fFore = -0.78;
          p.bUpper = 2.35; p.bFore = 2.05;
          p.skirtFlare = 0.95;
          p.scabAng = 2.48;
        }
      } else if (action === 'wall') {
        const b = Math.sin(t * Math.PI * 2);
        p.hipX = 8; p.hipY = -44 + b * 1.5;
        p.torsoAng = -0.16; p.headAng = 0.14;
        p.rThigh = 0.55; p.rShin = 1.82;
        p.lThigh = 1.25; p.lShin = 2.12;
        p.fUpper = -0.65; p.fFore = -0.25; // palm pressed against wall
        p.bUpper = 2.25;  p.bFore = 1.88;
        p.scabAng = 2.24;
        p.eyeMode = 'sharp';
      } else if (action === 'roll') {
        // TRUE agile tucked combat roll (knees curled to chest, smooth 360° tucked spin, uncurling cleanly at end!)
        const tuck = Math.sin(clamp(t / 0.85, 0, 1) * Math.PI);
        p.hipY = lerp(-42, -26, tuck);
        p.bodyRoll = easeOut(t) * Math.PI * 2;
        p.torsoAng = 0.65 * tuck;
        p.rThigh = lerp(1.38, 0.35, tuck); p.rShin = lerp(1.54, 2.55, tuck);
        p.lThigh = lerp(1.72, 0.55, tuck); p.lShin = lerp(1.60, 2.65, tuck);
        p.fUpper = 2.15; p.fFore = 1.05;
        p.bUpper = 1.95; p.bFore = 0.85;
        p.skirtFlare = 0.6;
        p.eyeMode = 'sharp';
      } else if (action === 'slash1') {
        // 绯月斩Ⅰ：迅捷拔刀横斩 (real 60fps continuous arm + sword sweep!)
        p.drawn = t > 0.12;
        p.eyeMode = t < 0.72 ? 'flash' : 'sharp';
        if (t < 0.22) {
          const k = easeInOut(t / 0.22);
          p.hipX = lerp(0, -10, k); p.hipY = lerp(-44, -36, k);
          p.torsoAng = lerp(0.04, 0.34, k); p.headAng = -0.18 * k;
          p.lThigh = 2.05; p.lShin = 1.72;
          p.rThigh = 1.02; p.rShin = 1.65;
          p.fUpper = lerp(1.75, 2.72, k); p.fFore = lerp(2.38, 2.95, k);
          p.bUpper = 1.55; p.bFore = 2.15;
          p.swordAng = 2.82;
        } else if (t < 0.60) {
          const k = easeOut((t - 0.22) / 0.38);
          p.hipX = lerp(-10, 16, k); p.hipY = -36;
          p.torsoAng = lerp(0.42, 0.24, k); p.headAng = -0.14;
          p.lThigh = 2.16; p.lShin = 1.88;
          p.rThigh = 0.88; p.rShin = 1.56;
          p.fUpper = lerp(-1.35, 0.38, k); p.fFore = lerp(-1.05, 0.24, k);
          p.bUpper = 2.48; p.bFore = 2.10;
          p.swordAng = lerp(-1.55, 0.42, k);
          p.skirtFlare = 0.95;
          p.trailOn = true;
        } else {
          const k = smooth((t - 0.60) / 0.40);
          p.hipX = lerp(16, 2, k); p.hipY = lerp(-36, -44, k);
          p.torsoAng = lerp(0.24, 0.06, k);
          p.lThigh = lerp(2.16, 1.72, k); p.lShin = lerp(1.88, 1.60, k);
          p.rThigh = lerp(0.88, 1.38, k); p.rShin = lerp(1.56, 1.54, k);
          p.fUpper = lerp(0.38, 1.15, k); p.fFore = lerp(0.24, 0.85, k);
          p.swordAng = lerp(0.42, 0.62, k);
          if (t > 0.84) p.sheathGlint = (t - 0.84) / 0.16;
        }
      } else if (action === 'slash2') {
        // 绯月斩Ⅱ：低身回旋上挑斩 (continuous low-to-high rising slash!)
        p.drawn = true;
        p.eyeMode = t < 0.70 ? 'flash' : 'sharp';
        if (t < 0.20) {
          const k = smooth(t / 0.20);
          p.hipX = lerp(4, -6, k); p.hipY = lerp(-40, -34, k);
          p.torsoAng = 0.38; p.headAng = -0.18;
          p.lThigh = 2.08; p.lShin = 1.76;
          p.rThigh = 0.95; p.rShin = 1.62;
          p.fUpper = lerp(0.5, 1.32, k); p.fFore = lerp(0.6, 1.12, k);
          p.swordAng = lerp(0.55, 1.18, k);
        } else if (t < 0.62) {
          const k = easeOut((t - 0.20) / 0.42);
          p.hipX = lerp(-6, 14, k); p.hipY = lerp(-34, -50, k);
          p.torsoAng = lerp(0.32, -0.12, k); p.headAng = -0.05;
          p.lThigh = lerp(2.08, 1.82, k); p.lShin = lerp(1.76, 1.66, k);
          p.rThigh = lerp(0.95, 0.82, k); p.rShin = lerp(1.62, 1.72, k);
          p.fUpper = lerp(1.22, -1.55, k); p.fFore = lerp(1.02, -1.42, k);
          p.bUpper = 2.28; p.bFore = 1.85;
          p.swordAng = lerp(1.25, -1.78, k);
          p.skirtFlare = 1.05;
          p.trailOn = true;
        } else {
          const k = smooth((t - 0.62) / 0.38);
          p.hipX = lerp(14, 2, k); p.hipY = lerp(-50, -44, k);
          p.torsoAng = lerp(-0.12, 0.04, k);
          p.fUpper = lerp(-1.55, -0.35, k); p.fFore = lerp(-1.42, -0.25, k);
          p.swordAng = lerp(-1.78, -0.65, k);
        }
      } else if (action === 'slash3') {
        // 绯月斩Ⅲ：红月暴击重劈 (high gleaming two-hand charge -> thunderous overhead crimson arc!)
        p.drawn = true;
        p.eyeMode = t < 0.78 ? 'flash' : 'sharp';
        if (t < 0.32) {
          const k = easeInOut(t / 0.32);
          p.hipX = lerp(0, -10, k); p.hipY = lerp(-44, -52, k);
          p.torsoAng = lerp(0.04, -0.24, k); p.headAng = 0.10 * k;
          p.lThigh = 1.92; p.lShin = 1.70;
          p.rThigh = 1.05; p.rShin = 1.72;
          p.fUpper = lerp(-0.4, -2.08, k); p.fFore = lerp(-0.3, -2.38, k);
          p.bUpper = lerp(0.6, -1.92, k);  p.bFore = lerp(0.4, -2.18, k);
          p.swordAng = lerp(-0.6, -2.62, k);
          p.glint = Math.sin(k * Math.PI);
          p.skirtFlare = 0.7;
        } else if (t < 0.66) {
          const k = easeOut((t - 0.32) / 0.34);
          p.hipX = lerp(-10, 22, k); p.hipY = lerp(-52, -33, k);
          p.torsoAng = lerp(-0.24, 0.48, k); p.headAng = -0.22;
          p.lThigh = 2.26; p.lShin = 1.92;
          p.rThigh = 0.80; p.rShin = 1.56;
          p.fUpper = lerp(-2.05, 0.58, k); p.fFore = lerp(-2.25, 0.46, k);
          p.bUpper = lerp(-1.85, 0.72, k); p.bFore = lerp(-2.05, 0.56, k);
          p.swordAng = lerp(-2.55, 0.55, k);
          p.skirtFlare = 1.2;
          p.trailOn = true;
          p.trailHot = true;
        } else {
          const k = smooth((t - 0.66) / 0.34);
          p.hipX = lerp(22, 2, k); p.hipY = lerp(-33, -44, k);
          p.torsoAng = lerp(0.48, 0.05, k);
          p.lThigh = lerp(2.26, 1.72, k); p.lShin = lerp(1.92, 1.60, k);
          p.rThigh = lerp(0.80, 1.38, k); p.rShin = lerp(1.56, 1.54, k);
          p.fUpper = lerp(0.58, 1.45, k); p.fFore = lerp(0.46, 1.15, k);
          p.swordAng = lerp(0.55, 0.72, k);
          if (t > 0.80) p.sheathGlint = (t - 0.80) / 0.20;
        }
      } else if (action === 'airSlash') {
        // 空月斩：空中流利挥刀（不影响空中左右走位！）
        p.drawn = true;
        p.eyeMode = 'flash';
        const k = easeOut(clamp((t - 0.10) / 0.55, 0, 1));
        p.hipY = -46;
        p.torsoAng = lerp(-0.14, 0.34, k);
        p.rThigh = 0.68; p.rShin = 1.92;
        p.lThigh = 1.96; p.lShin = 2.22;
        p.fUpper = lerp(-1.85, 0.62, k); p.fFore = lerp(-1.65, 0.48, k);
        p.bUpper = 2.35; p.bFore = 2.02;
        p.swordAng = lerp(-2.10, 0.72, k);
        p.skirtFlare = 1.05;
        p.trailOn = t > 0.12 && t < 0.68;
      } else if (action === 'slam') {
        p.drawn = true;
        p.eyeMode = 'flash';
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          p.hipY = opts.preview ? lerp(-84, -36, easeOut(t / 0.42)) : -48;
          p.torsoAng = 0.22;
          p.rThigh = 0.78; p.rShin = 2.08;
          p.lThigh = 1.92; p.lShin = 2.32;
          p.fUpper = 1.32; p.fFore = 1.52;
          p.bUpper = 1.48; p.bFore = 1.58;
          p.swordAng = 1.56;
          p.slamAura = 1;
          p.trailOn = true;
          p.trailHot = true;
          p.skirtFlare = 1.05;
        } else {
          const k = opts.preview ? smooth((t - 0.42) / 0.58) : easeOut(t);
          p.hipY = lerp(-30, -40, k);
          p.torsoAng = lerp(0.46, 0.12, k);
          p.lThigh = 2.22; p.lShin = 1.88;
          p.rThigh = 0.84; p.rShin = 1.56;
          p.fUpper = 1.22; p.fFore = 1.42;
          p.swordAng = 1.48;
          p.slamAura = Math.max(0, 1 - k * 1.6);
          p.skirtFlare = lerp(1.2, 0.25, k);
        }
      } else if (action === 'parry') {
        p.drawn = true;
        p.eyeMode = 'flash';
        const k = t < 0.18 ? easeOut(t / 0.18) : 1 - smooth((t - 0.64) / 0.36);
        p.hipX = -6 * k; p.hipY = -41;
        p.torsoAng = -0.10 * k;
        p.lThigh = 2.02; p.lShin = 1.72;
        p.rThigh = 1.08; p.rShin = 1.56;
        p.fUpper = -0.32; p.fFore = -0.88;
        p.bUpper = 0.28;  p.bFore = -0.25;
        p.swordAng = -1.44 + parryFlash * 0.30;
        p.parryWard = clamp(k + parryFlash * 0.9, 0, 1.5);
        p.skirtFlare = 0.55;
      } else if (action === 'iai') {
        p.eyeMode = 'flash';
        if (t < 0.26) {
          const k = easeInOut(t / 0.26);
          p.drawn = false;
          p.hipX = -10 * k; p.hipY = lerp(-44, -32, k);
          p.torsoAng = lerp(0.04, 0.56, k); p.headAng = -0.26 * k;
          p.lThigh = 2.20; p.lShin = 1.84;
          p.rThigh = 0.88; p.rShin = 1.64;
          p.fUpper = 2.05; p.fFore = 2.75;
          p.bUpper = 1.68; p.bFore = 2.30;
          p.scabAng = 2.98;
          p.glint = k;
        } else if (t < 0.56) {
          const k = easeOut((t - 0.26) / 0.30);
          p.drawn = true;
          p.hipX = opts.preview ? lerp(-10, 32, k) : 16;
          p.hipY = -34;
          p.torsoAng = 0.58; p.headAng = -0.24;
          p.lThigh = 2.30; p.lShin = 1.94;
          p.rThigh = 0.78; p.rShin = 1.56;
          p.fUpper = lerp(-1.25, 0.15, k); p.fFore = lerp(-0.95, 0.05, k);
          p.bUpper = 2.68; p.bFore = 2.38;
          p.swordAng = lerp(-1.45, 0.06, k);
          p.skirtFlare = 1.2;
          p.trailOn = true;
          p.trailHot = true;
        } else {
          const k = smooth((t - 0.56) / 0.44);
          p.drawn = k < 0.42;
          p.hipX = opts.preview ? lerp(32, 4, k) : lerp(16, 0, k);
          p.hipY = lerp(-34, -44, k);
          p.torsoAng = lerp(0.58, 0.03, k);
          p.lThigh = lerp(2.30, 1.72, k); p.lShin = lerp(1.94, 1.60, k);
          p.rThigh = lerp(0.78, 1.38, k); p.rShin = lerp(1.56, 1.54, k);
          p.fUpper = lerp(0.25, 1.72, k); p.fFore = lerp(0.15, 2.40, k);
          p.swordAng = 2.65;
          p.sheathGlint = Math.sin(clamp((k - 0.25) / 0.58, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        const d = Math.sin(clamp((t - 0.12) / 0.68, 0, 1) * Math.PI);
        p.hipY = -44 + d * 1.5;
        p.torsoAng = -0.10 * d; p.headAng = -0.22 * d;
        p.eyeMode = d > 0.32 ? 'close' : 'open';
        p.fUpper = lerp(1.6, -0.88, d); p.fFore = lerp(2.2, -1.98, d);
        p.bUpper = 1.45; p.bFore = 1.15;
        p.flaskAmt = d;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        p.hipX = -12 * k; p.hipY = -42 - k * 6;
        p.torsoAng = -0.40 * k; p.headAng = -0.28 * k;
        p.eyeMode = 'hurt';
        p.lThigh = 1.85; p.lShin = 1.92;
        p.rThigh = 1.18; p.rShin = 1.72;
        p.fUpper = -0.85; p.fFore = -1.25;
        p.bUpper = 2.55;  p.bFore = 2.15;
        p.skirtFlare = 0.85;
      }

      return p;
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      // Smooth crossfade blend whenever action changes!
      if (action !== this.lastAction) {
        this.fromPose = { ...this.curPose };
        this.lastAction = action;
        this.blendT = (action === 'roll' || action === 'parry' || action === 'hurt') ? 0.45 : 0;
      }
      this.blendT = Math.min(1, this.blendT + dt / 0.085);
      const target = this.evalPose(action, u, { vy, doubleJumpSpin: opts.doubleJumpSpin, slamLanded: opts.slamLanded, parryFlash: opts.parryFlash, preview: opts.preview });
      this.curPose = this.blendT < 1 ? blendPose(this.fromPose, target, easeOut(this.blendT)) : target;

      // Natural eye blink
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkTimer = 2.8 + Math.random() * 2.6;
        this.blinkAmt = 1.0;
      }
      if (this.blinkAmt > 0) this.blinkAmt = Math.max(0, this.blinkAmt - dt * 7.5);

      // Compute anchor points for smooth spline hair & obi ribbons
      const p = this.curPose;
      const shX = worldX + (p.hipX + Math.sin(p.torsoAng) * 26) * facing;
      const shY = worldY + p.hipY - Math.cos(p.torsoAng) * 26;
      const bunX = shX - 11 * facing;
      const bunY = shY - 22;
      const obiX = worldX + (p.hipX - 8) * facing;
      const obiY = worldY + p.hipY - 2;

      if (!this.inited || Math.hypot(bunX - this.lastAx, bunY - this.lastAy) > 150) {
        this.hairDark.reset(bunX, bunY, facing);
        this.hairCrim.reset(bunX - 2 * facing, bunY + 5, facing);
        this.ribbonA.reset(obiX, obiY, facing);
        this.ribbonB.reset(obiX - 3 * facing, obiY + 3, facing);
        this.inited = true;
      }
      this.lastAx = bunX; this.lastAy = bunY;

      const wx = -facing * 68 - vx * 0.45;
      const wy = -vy * 0.22 - 8;
      this.hairDark.step(bunX, bunY, wx, wy, dt, time, 0);
      this.hairCrim.step(bunX - 2 * facing, bunY + 5, wx * 1.12, wy + 5, dt, time, 1.3);
      this.ribbonA.step(obiX, obiY, wx * 1.25, wy * 0.8, dt, time, 0.6);
      this.ribbonB.step(obiX - 3 * facing, obiY + 3, wx * 1.05, wy * 0.9, dt, time, 2.2);

      // Sample real-time world-space katana blade-tip & hilt with 6x angular arc subdivision!
      // Guarantees silky smooth curved crescent ribbons even on ultra-fast 2-frame swings.
      if (p.drawn && p.trailOn) {
        const fElbX = p.hipX + Math.sin(p.torsoAng) * 26 + 3 + Math.cos(p.fUpper) * 14;
        const fElbY = p.hipY - Math.cos(p.torsoAng) * 26 + 3 + Math.sin(p.fUpper) * 14;
        const fHndX = fElbX + Math.cos(p.fFore) * 13;
        const fHndY = fElbY + Math.sin(p.fFore) * 13;
        const bLen = p.trailHot ? 66 : 56;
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
            const bx = cx + Math.cos(a) * 12 * facing;
            const by = cy + Math.sin(a) * 12;
            const tx = cx + Math.cos(a) * bLen * facing;
            const ty = cy + Math.sin(a) * bLen;
            this.bladeTrail.unshift({ bx, by, tx, ty, hot: p.trailHot, life: maxLife * (0.78 + 0.22 * frac), max: maxLife });
          }
        } else {
          const bx = hxW + Math.cos(ang) * 12 * facing;
          const by = hyW + Math.sin(ang) * 12;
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
        bc.translate(p.hipX, p.hipY - 8);
        bc.rotate(p.bodyRoll);
        bc.translate(-p.hipX, -(p.hipY - 8));
      }
      bc.scale(dynSx, dynSy);

      // Compute bone joints in right-facing local space (feet at y=0, crown at y≈-104)
      const hx = p.hipX, hy = p.hipY;
      const shX = hx + Math.sin(p.torsoAng) * 26;
      const shY = hy - Math.cos(p.torsoAng) * 26;
      const headX = shX + Math.sin(p.torsoAng + p.headAng) * 15;
      const headY = shY - Math.cos(p.torsoAng + p.headAng) * 15;

      const lKneeX = hx - 4 + Math.cos(p.lThigh) * 21, lKneeY = hy + 2 + Math.sin(p.lThigh) * 21;
      const lFootX = lKneeX + Math.cos(p.lShin) * 21,  lFootY = lKneeY + Math.sin(p.lShin) * 21;
      const rKneeX = hx + 4 + Math.cos(p.rThigh) * 21, rKneeY = hy + 2 + Math.sin(p.rThigh) * 21;
      const rFootX = rKneeX + Math.cos(p.rShin) * 21,  rFootY = rKneeY + Math.sin(p.rShin) * 21;

      const bElbX = shX - 4 + Math.cos(p.bUpper) * 14, bElbY = shY + 3 + Math.sin(p.bUpper) * 14;
      const bHndX = bElbX + Math.cos(p.bFore) * 13,    bHndY = bElbY + Math.sin(p.bFore) * 13;
      const fElbX = shX + 3 + Math.cos(p.fUpper) * 14, fElbY = shY + 3 + Math.sin(p.fUpper) * 14;
      const fHndX = fElbX + Math.cos(p.fFore) * 13,    fHndY = fElbY + Math.sin(p.fFore) * 13;

      // 1) Flowing Dual-Strand Silk Ponytail (back layer)
      this._drawHairSplines(bc, worldX, worldY, facing, p.bodyRoll, headX - 11, headY - 9);

      // 2) Flowing Back Obi Bow + Twin Red-Gold Silk Waist Ribbons
      this._drawBackObiAndRibbons(bc, worldX, worldY, facing, p.bodyRoll, hx - 9, hy - 3);

      // 3) Back Arm & Wide Furisode Sleeve
      this._drawSleeveArm(bc, shX - 4, shY + 3, bElbX, bElbY, bHndX, bHndY, true, p.skirtFlare);

      // 4) Back Leg & Front Leg (sleek thigh + dark thigh-high stocking + gold-laced battle boots!)
      this._drawLeg(bc, hx - 4, hy + 2, lKneeX, lKneeY, lFootX, lFootY, true);
      this._drawLeg(bc, hx + 4, hy + 2, rKneeX, rKneeY, rFootX, rFootY, false);

      // 5) Layered Split Battle Kimono Skirt (draping gracefully over thighs, flaring on stride!)
      this._drawKimonoSkirt(bc, hx, hy, p.torsoAng, lFootX, rFootX, p.skirtFlare);

      // 6) Sculpted Off-Shoulder Kimono Torso + Ornate Black-Crimson Obi + Golden Butterfly Clasp
      this._drawTorso(bc, hx, hy, shX, shY);

      // 7) Crimson-Lacquered Scabbard at Waist
      this._drawScabbard(bc, hx - 3, hy - 2, p.scabAng, !p.drawn);

      // 8) Sculpted Painterly Anime Head (smooth gradients, expressive blinking ruby eyes, bangs, butterfly hairpin!)
      this._drawHead(bc, headX, headY, p.torsoAng + p.headAng, p.eyeMode, opts.time || 0);

      // 9) Drawn Katana (curved silver-white blade + luminous crimson fuller + ornate gold tsuba)
      if (p.drawn) {
        this._drawKatana(bc, fHndX, fHndY, p.swordAng, p.trailHot);
      }

      // 10) Front Arm & Wide Plum-Blossom Furisode Sleeve (+ Ruby Flask if drinking)
      this._drawSleeveArm(bc, shX + 3, shY + 3, fElbX, fElbY, fHndX, fHndY, false, p.skirtFlare);
      if (p.flaskAmt > 0.05) {
        bc.save();
        bc.translate(fHndX, fHndY);
        bc.rotate(-0.4);
        bc.fillStyle = '#ff3259'; bc.strokeStyle = INK; bc.lineWidth = 1.6;
        bc.beginPath(); bc.arc(0, -4, 5.5, 0, Math.PI * 2); bc.fill(); bc.stroke();
        bc.fillStyle = '#ff9eb0';
        bc.beginPath(); bc.arc(-1.5, -5.5, 2, 0, Math.PI * 2); bc.fill();
        bc.fillStyle = '#ffe48f';
        bc.fillRect(-2, -11, 4, 3);
        bc.restore();
      }

      bc.restore();

      // 11) World-Integrated Palace Ambient Lighting (no bright daytime sticker look!)
      if (opts.palaceLighting) {
        bc.globalCompositeOperation = 'source-atop';
        const warm = opts.lanternWarmth || 0;
        const lg = bc.createLinearGradient(0, 66, 0, this.AY);
        lg.addColorStop(0, 'rgba(255, 110, 128, ' + (0.12 + warm * 0.06) + ')');
        lg.addColorStop(0.5, 'rgba(24, 28, 52, ' + (0.14 - warm * 0.05) + ')');
        lg.addColorStop(1, 'rgba(10, 14, 28, 0.28)');
        bc.fillStyle = lg;
        bc.fillRect(0, 0, this.W, this.H);
        bc.globalCompositeOperation = 'source-over';
      }

      // Hurt / Parry Flash
      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.56) + ')' : 'rgba(255, 96, 120, ' + (hf * 0.62) + ')';
        bc.fillRect(0, 0, this.W, this.H);
        bc.globalCompositeOperation = 'source-over';
      }

      // Blit Feiyue onto stage!
      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale(facing, 1);
      if (opts.rimLight !== false) {
        ctx.shadowColor = 'rgba(255, 76, 108, 0.34)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 1.5;
        ctx.shadowOffsetY = -1.5;
      }
      ctx.drawImage(this.buf, -this.AX, -this.AY);
      ctx.shadowBlur = 0;

      // Attached Character FX (Parry Butterfly Ward, Hilt Glint, Sheath Spark, Slam Aura)
      if (p.parryWard > 0.05) this._drawParryWard(ctx, p.parryWard, opts.time || 0, pf);
      if (p.glint > 0.05) this._drawGlintStar(ctx, hx - 12, hy - 6, 8 + p.glint * 18, '#fff8d6', '#ff4264');
      if (p.sheathGlint > 0.05) this._drawGlintStar(ctx, hx - 11, hy - 4, 8 + p.sheathGlint * 18, '#ffffff', '#ffe48f');
      if (p.slamAura > 0.05) this._drawSlamAura(ctx, p.slamAura, opts.time || 0);
      ctx.restore();

      // 12) Real World-Space Katana Ribbon Trail (drawn in world coordinates directly from blade tip!)
      this._drawBladeRibbonTrail(ctx);

      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    drawFloorReflection(ctx, worldX, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 140) return;
      const alpha = 0.16 * (1 - dist / 140);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, floorY, 2000, 72); ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(worldX), floorY + dist * 0.32);
      ctx.scale(facing, -0.40);
      ctx.drawImage(this.buf, -this.AX, -this.AY);
      ctx.restore();
    }

    _mapChain(chain, worldX, worldY, facing, bodyRoll, fx, fy) {
      return chain.pts.map((pt, i) => bodyRoll
        ? { x: fx - i * 6.5, y: fy + i * 2.5 }
        : { x: (pt.x - worldX) * facing, y: pt.y - worldY }
      );
    }

    _drawHairSplines(c, wx, wy, facing, roll, fx, fy) {
      const crimPts = this._mapChain(this.hairCrim, wx, wy, facing, roll, fx - 2, fy + 5);
      const darkPts = this._mapChain(this.hairDark, wx, wy, facing, roll, fx, fy);

      const cg = c.createLinearGradient(crimPts[0].x, crimPts[0].y, crimPts[crimPts.length - 1].x, crimPts[crimPts.length - 1].y);
      cg.addColorStop(0, '#8a1026');
      cg.addColorStop(0.55, '#db1e3e');
      cg.addColorStop(1, '#ff5674');
      drawTaperedSpline(c, crimPts, 7.5, 1.4, cg, INK, 1.8);

      const dg = c.createLinearGradient(darkPts[0].x, darkPts[0].y, darkPts[darkPts.length - 1].x, darkPts[darkPts.length - 1].y);
      dg.addColorStop(0, '#230d17');
      dg.addColorStop(0.65, '#3e1826');
      dg.addColorStop(1, '#b81a38');
      drawTaperedSpline(c, darkPts, 9.2, 1.8, dg, INK, 2.0);
    }

    _drawBackObiAndRibbons(c, wx, wy, facing, roll, bx, by) {
      const rB = this._mapChain(this.ribbonB, wx, wy, facing, roll, bx - 3, by + 3);
      const rA = this._mapChain(this.ribbonA, wx, wy, facing, roll, bx, by);
      drawTaperedSpline(c, rB, 4.2, 1.6, '#8f122a', INK, 1.5);
      drawTaperedSpline(c, rA, 4.8, 1.8, '#d4203e', INK, 1.6);
      for (const pts of [rB, rA]) {
        const end = pts[pts.length - 1];
        c.fillStyle = '#ffe48f';
        c.beginPath(); c.arc(end.x, end.y, 2.6, 0, Math.PI * 2); c.fill();
      }

      // Sculpted ornate kimono back obi bow
      c.save();
      c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round';
      c.fillStyle = '#a81732';
      c.beginPath();
      c.moveTo(bx, by - 2);
      c.quadraticCurveTo(bx - 16, by - 14, bx - 17, by + 2);
      c.quadraticCurveTo(bx - 11, by + 6, bx - 1, by + 2);
      c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = '#5e0e22';
      c.beginPath();
      c.moveTo(bx, by + 2);
      c.quadraticCurveTo(bx - 15, by + 5, bx - 11, by + 15);
      c.quadraticCurveTo(bx - 5, by + 13, bx, by + 6);
      c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = '#e8a83e';
      c.beginPath(); c.roundRect(bx - 5, by - 3, 6, 7, 2); c.fill(); c.stroke();
      c.restore();
    }

    _drawLeg(c, hx, hy, kx, ky, fx, fy, isBack) {
      c.save();
      // Upper fair thigh
      drawTaperedSpline(c, [{ x: hx, y: hy }, { x: kx, y: ky }], 5.4, 4.4, isBack ? '#dfb3a3' : '#ffe8dc', INK, 1.7);
      // Sleek dark-plum thigh-high stocking from mid-thigh down
      const mx = lerp(hx, kx, 0.45), my = lerp(hy, ky, 0.45);
      drawTaperedSpline(c, [{ x: mx, y: my }, { x: kx, y: ky }, { x: fx, y: fy - 5 }], 4.7, 3.4, isBack ? '#24111e' : '#3a1d2e', INK, 1.7);
      // Crimson top garter line
      c.strokeStyle = '#cf1b39'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(mx - 4, my); c.lineTo(mx + 4, my); c.stroke();

      // Sculpted dark battle boot with gold buckle & crimson cuff
      const dx = fx - kx, dy = fy - ky;
      const bootAng = Math.atan2(dy, dx) - Math.PI / 2;
      c.translate(fx, fy);
      c.rotate(clamp(bootAng * 0.4, -0.45, 0.45));
      c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round';
      c.fillStyle = isBack ? '#28121b' : '#421d2b';
      c.beginPath();
      c.moveTo(-4, -10); c.lineTo(4, -10); c.lineTo(5, -3);
      c.quadraticCurveTo(10, -2, 10, 1);
      c.lineTo(-5, 1); c.closePath();
      c.fill(); c.stroke();
      // Crimson cuff & golden lace buckle
      c.fillStyle = '#cf1b39'; c.fillRect(-4, -11, 8, 2.5);
      c.fillStyle = isBack ? '#b57b28' : '#ffe38a';
      c.fillRect(1, -5, 4, 2);
      c.restore();
    }

    _drawKimonoSkirt(c, hx, hy, torsoAng, lfx, rfx, flare) {
      const spread = 16 + Math.abs(rfx - lfx) * 0.25 + flare * 12;
      const backX = hx - spread * 0.96 - torsoAng * 12;
      const frontX = hx + spread * 0.72;
      const hemY = hy + 30 - flare * 4;

      c.save();
      c.strokeStyle = INK; c.lineWidth = 1.9; c.lineJoin = 'round';

      // Deep crimson inner silk lining
      const ig = c.createLinearGradient(0, hy, 0, hemY);
      ig.addColorStop(0, '#6e0d22'); ig.addColorStop(1, '#ba1835');
      c.fillStyle = ig;
      c.beginPath();
      c.moveTo(hx - 10, hy + 2);
      c.lineTo(hx + 10, hy + 2);
      c.quadraticCurveTo(frontX + 2, (hy + hemY) * 0.6, frontX - 2, hemY + 2);
      c.lineTo(backX + 3, hemY + 2);
      c.quadraticCurveTo(backX - 2, (hy + hemY) * 0.6, hx - 10, hy + 2);
      c.closePath();
      c.fill(); c.stroke();

      // Shaded rear ivory panel
      const rg = c.createLinearGradient(backX, hy, hx, hemY);
      rg.addColorStop(0, '#ebd0ba'); rg.addColorStop(1, '#cca792');
      c.fillStyle = rg;
      c.beginPath();
      c.moveTo(hx - 10, hy + 1);
      c.lineTo(hx - 1, hy + 1);
      c.quadraticCurveTo(hx - 2, (hy + hemY) * 0.55, hx - 5, hemY);
      c.lineTo(backX, hemY - 2);
      c.quadraticCurveTo(backX + 2, (hy + hemY) * 0.5, hx - 10, hy + 1);
      c.closePath();
      c.fill(); c.stroke();

      // Bright front ivory floral kimono panel
      const fg = c.createLinearGradient(hx, hy, frontX, hemY);
      fg.addColorStop(0, '#fff5e6'); fg.addColorStop(1, '#ecd2bc');
      c.fillStyle = fg;
      c.beginPath();
      c.moveTo(hx + 1, hy + 1);
      c.lineTo(hx + 10, hy + 1);
      c.quadraticCurveTo(frontX + 2, (hy + hemY) * 0.52, frontX, hemY);
      c.lineTo(hx + 3, hemY + 1);
      c.quadraticCurveTo(hx + 2, (hy + hemY) * 0.55, hx + 1, hy + 1);
      c.closePath();
      c.fill(); c.stroke();

      // Crimson-and-gold embroidered hem trim
      c.strokeStyle = '#cf1b39'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(backX + 1, hemY - 2); c.lineTo(hx - 5, hemY); c.stroke();
      c.beginPath(); c.moveTo(hx + 3, hemY + 1); c.lineTo(frontX - 1, hemY); c.stroke();
      c.strokeStyle = '#e8a83e'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(hx + 4, hemY - 2); c.lineTo(frontX - 2, hemY - 2.5); c.stroke();

      // Delicate crimson plum blossoms
      drawPlumBlossom(c, lerp(hx + 3, frontX, 0.54), hemY - 9, 4.0);
      drawPlumBlossom(c, lerp(backX, hx - 5, 0.45), hemY - 10, 3.2);
      c.restore();
    }

    _drawTorso(c, hx, hy, shX, shY) {
      c.save();
      c.strokeStyle = INK; c.lineWidth = 1.9; c.lineJoin = 'round';
      const tg = c.createLinearGradient(shX - 9, shY, shX + 10, hy);
      tg.addColorStop(0, '#ebd0b8'); tg.addColorStop(0.55, '#fff4e4'); tg.addColorStop(1, '#f3dbc6');
      c.fillStyle = tg;
      c.beginPath();
      c.moveTo(shX - 9, shY);
      c.lineTo(shX + 9.5, shY);
      c.quadraticCurveTo(hx + 10, (shY + hy) * 0.5, hx + 8.5, hy + 2);
      c.lineTo(hx - 8.5, hy + 2);
      c.quadraticCurveTo(hx - 9.5, (shY + hy) * 0.5, shX - 9, shY);
      c.closePath();
      c.fill(); c.stroke();

      // Off-shoulder warm collarbone neckline
      c.fillStyle = '#ffe8dc';
      c.beginPath();
      c.moveTo(shX - 5, shY - 2);
      c.lineTo(shX + 7, shY - 2);
      c.quadraticCurveTo(shX + 4, shY + 7, shX - 1, shY + 6);
      c.closePath();
      c.fill();

      // Crimson crossover kimono collar V-lapel
      c.strokeStyle = '#cf1b39'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(shX - 4.5, shY + 1); c.lineTo(hx + 3.5, hy - 8); c.stroke();
      c.strokeStyle = '#8f1128'; c.lineWidth = 2.0;
      c.beginPath(); c.moveTo(shX + 7.2, shY + 1); c.lineTo(hx + 1.5, hy - 7); c.stroke();

      // Ornate Obsidian-Crimson Obi Belt
      const og = c.createLinearGradient(hx - 9, hy - 9, hx + 9, hy + 3);
      og.addColorStop(0, '#1e0b16'); og.addColorStop(0.5, '#471226'); og.addColorStop(1, '#260d19');
      c.fillStyle = og; c.strokeStyle = INK; c.lineWidth = 1.8;
      c.beginPath(); c.roundRect(hx - 9.5, hy - 9, 19, 11.5, 2.5); c.fill(); c.stroke();
      c.strokeStyle = '#d4203e'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(hx - 8.5, hy - 7); c.lineTo(hx + 8.5, hy - 7); c.stroke();
      c.strokeStyle = '#e8a83e'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(hx - 8.5, hy + 0.5); c.lineTo(hx + 8.5, hy + 0.5); c.stroke();

      // Golden Butterfly Obi Clasp + Red Obijime Tassel
      const cx = hx + 2.5, cy = hy - 3;
      c.fillStyle = '#ffe48f'; c.strokeStyle = '#8c5119'; c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(cx, cy); c.lineTo(cx - 5.5, cy - 3.5); c.lineTo(cx - 4.5, cy + 2.5); c.lineTo(cx, cy + 1);
      c.lineTo(cx + 4.5, cy + 2.5); c.lineTo(cx + 5.5, cy - 3.5); c.closePath();
      c.fill(); c.stroke();
      c.strokeStyle = '#d4203e'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx, cy + 2); c.lineTo(cx - 1, cy + 12); c.stroke();
      c.restore();
    }

    _drawSleeveArm(c, sx, sy, ex, ey, hx, hy, isBack, flare) {
      c.save();
      const drapeX = ex - 6 - flare * 6;
      const drapeY = ey + 14 - flare * 3;
      c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round';
      const sg = c.createLinearGradient(sx, sy, drapeX, drapeY);
      if (isBack) { sg.addColorStop(0, '#c8a391'); sg.addColorStop(1, '#9c7568'); }
      else { sg.addColorStop(0, '#fff5e6'); sg.addColorStop(1, '#e6c6af'); }
      c.fillStyle = sg;
      c.beginPath();
      c.moveTo(sx, sy - 3);
      c.lineTo(hx, hy - 2.5);
      c.lineTo(hx - 2, hy + 4.5);
      c.quadraticCurveTo((hx + drapeX) * 0.5, drapeY + 4, drapeX, drapeY);
      c.quadraticCurveTo(sx - 5, sy + 9, sx, sy - 3);
      c.closePath();
      c.fill(); c.stroke();

      // Crimson silk cuff lining & gold edge
      c.strokeStyle = isBack ? '#821024' : '#cf1b39'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(hx - 2, hy + 4.5); c.quadraticCurveTo((hx + drapeX) * 0.5, drapeY + 3, drapeX + 1, drapeY - 1); c.stroke();
      if (!isBack) drawPlumBlossom(c, lerp(ex, drapeX, 0.42), lerp(ey, drapeY, 0.42), 2.8);

      // Slender fair hand
      c.fillStyle = isBack ? '#dfb3a3' : '#ffe8dc';
      c.strokeStyle = INK; c.lineWidth = 1.5;
      c.beginPath(); c.arc(hx, hy, 3.0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.restore();
    }

    _drawScabbard(c, x, y, ang, withHilt) {
      c.save();
      c.translate(x, y); c.rotate(ang);
      c.strokeStyle = INK; c.lineWidth = 1.7;
      // Crimson-lacquered scabbard
      const sg = c.createLinearGradient(0, -2.5, 0, 2.5);
      sg.addColorStop(0, '#e3324e'); sg.addColorStop(0.5, '#a8142e'); sg.addColorStop(1, '#5e0a1a');
      c.fillStyle = sg;
      c.beginPath(); c.roundRect(0, -2.6, 42, 5.2, 2); c.fill(); c.stroke();
      // Gold kojiri cap & bands
      c.fillStyle = '#ffe38a';
      c.fillRect(37, -2.6, 5, 5.2);
      c.fillRect(10, -2.6, 3, 5.2);
      if (withHilt) {
        c.fillStyle = '#6e0e22';
        c.beginPath(); c.roundRect(-14, -2.1, 14, 4.2, 1.5); c.fill(); c.stroke();
        c.fillStyle = '#ffe48f';
        c.beginPath(); c.roundRect(-1.5, -5.2, 3.2, 10.4, 1.5); c.fill(); c.stroke();
      }
      c.restore();
    }

    _drawKatana(c, hx, hy, ang, hot) {
      c.save();
      c.translate(hx, hy); c.rotate(ang);
      c.strokeStyle = INK; c.lineWidth = 1.6;
      // Red diamond-wrapped hilt behind hand
      c.fillStyle = '#6e0e22';
      c.beginPath(); c.roundRect(-13, -2, 14, 4, 1.5); c.fill(); c.stroke();
      // Golden tsuba crossguard
      c.fillStyle = '#ffe48f';
      c.beginPath(); c.roundRect(1, -5.5, 3.2, 11, 1.5); c.fill(); c.stroke();

      // Curved gleaming katana blade
      const len = hot ? 64 : 54;
      const bg = c.createLinearGradient(4, -3, 4, 3);
      bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#dceaf5'); bg.addColorStop(1, '#7c92a8');
      c.fillStyle = bg;
      c.beginPath();
      c.moveTo(4, -2.4);
      c.quadraticCurveTo(len * 0.6, -2.6, len, -0.4);
      c.lineTo(len - 5, 2.2);
      c.quadraticCurveTo(len * 0.55, 1.8, 4, 2.0);
      c.closePath();
      c.fill(); c.stroke();

      // Luminous crimson fuller groove along blade
      c.strokeStyle = hot ? '#ff5574' : '#cf1b39';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(7, 0.2);
      c.quadraticCurveTo(len * 0.55, 0.1, len - 9, 0.5);
      c.stroke();
      c.restore();
    }

    // Painterly Sculpted Anime Head (3.4-head compact heroic proportion, expressive blinking ruby eyes!)
    _drawHead(c, hx, hy, ang, eyeMode, time) {
      c.save();
      c.translate(hx, hy);
      c.rotate(clamp(ang, -0.45, 0.45));
      c.strokeStyle = INK; c.lineWidth = 1.9; c.lineJoin = 'round';

      // Graceful neck
      c.fillStyle = '#f2cbbd';
      c.fillRect(-3.5, 8, 7, 9);

      // Tall sculpted high ponytail bun behind crown
      const bg = c.createRadialGradient(-9, -15, 2, -8, -14, 13);
      bg.addColorStop(0, '#5c2638'); bg.addColorStop(0.6, '#361422'); bg.addColorStop(1, '#1d0a13');
      c.fillStyle = bg;
      c.beginPath(); c.ellipse(-8, -14, 10.5, 9, -0.25, 0, Math.PI * 2); c.fill(); c.stroke();
      // Golden silk hair cord wrapping bun base
      c.strokeStyle = '#ffe38a'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-15, -10); c.quadraticCurveTo(-8, -8, -2, -11); c.stroke();

      // Back hair silhouette framing head + crimson inner lock
      c.strokeStyle = INK; c.lineWidth = 1.9;
      c.fillStyle = '#240d18';
      c.beginPath(); c.ellipse(-2.5, -2, 13.5, 13, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#cf1b39';
      c.beginPath(); c.moveTo(-12, 4); c.lineTo(-6, 4); c.quadraticCurveTo(-8, 16, -13, 17); c.closePath(); c.fill(); c.stroke();

      // Sculpted anime face oval with soft warm shading
      const fg = c.createLinearGradient(-4, -9, 10, 12);
      fg.addColorStop(0, '#fff0e8'); fg.addColorStop(0.75, '#ffe3d5'); fg.addColorStop(1, '#ecc0b2');
      c.fillStyle = fg;
      c.beginPath();
      c.moveTo(-6, -9);
      c.lineTo(9, -9);
      c.quadraticCurveTo(13, -2, 11.5, 6);
      c.quadraticCurveTo(8, 12.5, 3, 12.5);
      c.quadraticCurveTo(-4, 12, -7.5, 5);
      c.closePath();
      c.fill(); c.stroke();

      // Soft rose cheek blush & delicate smile/mouth
      c.fillStyle = 'rgba(255, 130, 150, 0.45)';
      c.beginPath(); c.ellipse(7.5, 5.2, 2.6, 1.3, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(-1.5, 5.2, 2.2, 1.2, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#b55b66'; c.lineWidth = 1.2;
      c.beginPath();
      if (eyeMode === 'hurt') {
        c.arc(5, 8.2, 1.8, 0, Math.PI * 2);
      } else {
        c.moveTo(3.5, 8.2); c.quadraticCurveTo(5.2, 9.0, 6.8, 8.0);
      }
      c.stroke();

      // Expressive Jewel-Like Ruby Anime Eyes (with live blinking!)
      const closed = eyeMode === 'close' || this.blinkAmt > 0.45;
      if (closed) {
        c.strokeStyle = '#240d18'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(-1, 1.5); c.quadraticCurveTo(1, 3, 3, 1.5); c.stroke();
        c.beginPath(); c.moveTo(5.5, 1.5); c.quadraticCurveTo(8, 3, 10.5, 1.5); c.stroke();
      } else if (eyeMode === 'hurt') {
        c.strokeStyle = '#240d18'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(0, -1); c.lineTo(3, 2); c.moveTo(3, -1); c.lineTo(0, 2); c.stroke();
        c.beginPath(); c.moveTo(6, -1); c.lineTo(9.5, 2); c.moveTo(9.5, -1); c.lineTo(6, 2); c.stroke();
      } else {
        const eh = eyeMode === 'sharp' ? 3.2 : 4.2;
        for (const [ex, ew] of [[0.8, 2.5], [7.8, 3.0]]) {
          // White sclera
          c.fillStyle = '#fff9f5';
          c.beginPath(); c.ellipse(ex, 1, ew + 0.6, eh * 0.9, 0, 0, Math.PI * 2); c.fill();
          // Ruby crimson gradient iris
          const eg = c.createLinearGradient(0, 1 - eh, 0, 1 + eh);
          eg.addColorStop(0, eyeMode === 'flash' ? '#ff4464' : '#5e081a');
          eg.addColorStop(0.55, '#d91c3c');
          eg.addColorStop(1, '#ff7d94');
          c.fillStyle = eg;
          c.beginPath(); c.ellipse(ex + 0.3, 1.1, ew * 0.88, eh * 0.85, 0, 0, Math.PI * 2); c.fill();
          // Crisp dark pupil & double crystal catchlight!
          c.fillStyle = '#2b0610';
          c.beginPath(); c.arc(ex + 0.4, 1.0, ew * 0.38, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(ex - 0.5, -0.5, 1.15, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(ex + 1.1, 2.2, 0.6, 0, Math.PI * 2); c.fill();
          // Sweeping dark upper eyelash
          c.strokeStyle = INK; c.lineWidth = 2.0;
          c.beginPath();
          c.moveTo(ex - ew - 0.5, 1 - eh * 0.65);
          c.quadraticCurveTo(ex, 1 - eh * 1.15, ex + ew + 1.2, 1 - eh * 0.55);
          c.stroke();
        }
      }

      // Glossy Layered Dark-Brown Bangs framing the face
      const hg = c.createLinearGradient(-10, -14, 10, -2);
      hg.addColorStop(0, '#230d17'); hg.addColorStop(0.55, '#471d2c'); hg.addColorStop(1, '#2c111d');
      c.fillStyle = hg; c.strokeStyle = INK; c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-13, -4);
      c.quadraticCurveTo(-8, -16, 4, -14.5);
      c.quadraticCurveTo(13, -13, 13, -4);
      c.lineTo(10, -5);
      c.quadraticCurveTo(8, -1, 6.5, -2.5);
      c.lineTo(4.5, -6.5);
      c.quadraticCurveTo(2.5, -1, 0.5, -2);
      c.lineTo(-1.5, -6);
      c.quadraticCurveTo(-4.5, 2, -6.5, 11);
      c.lineTo(-10.5, 8);
      c.closePath();
      c.fill(); c.stroke();

      // Anime silk halo highlight across bangs
      c.strokeStyle = 'rgba(255, 166, 184, 0.42)'; c.lineWidth = 2.0;
      c.beginPath(); c.moveTo(-5, -10.5); c.quadraticCurveTo(2, -12, 8, -9.5); c.stroke();

      // Crimson cheek highlight strand + Gold-mounted red teardrop earring
      c.strokeStyle = '#e02342'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-7.5, 4); c.lineTo(-7, 13.5); c.stroke();
      c.fillStyle = '#ffe48f';
      c.beginPath(); c.arc(-5, 5.5, 1.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff385c';
      c.beginPath(); c.ellipse(-5, 8.2, 1.7, 2.3, 0, 0, Math.PI * 2); c.fill();

      // Ornate Crimson-and-Gold Butterfly Hairpin (金边红蝶发簪) + swaying gold tassels!
      const bpx = -3.5, bpy = -13;
      c.save();
      c.translate(bpx, bpy);
      c.rotate(-0.18);
      c.strokeStyle = '#ffe48f'; c.lineWidth = 1.4;
      c.fillStyle = '#e62242';
      // Left & right upper butterfly wings
      c.beginPath();
      c.moveTo(0, 0); c.quadraticCurveTo(-10, -9, -11, -1); c.quadraticCurveTo(-7, 3, 0, 1);
      c.moveTo(0, 0); c.quadraticCurveTo(9, -9, 10, -1); c.quadraticCurveTo(6, 3, 0, 1);
      c.fill(); c.stroke();
      // Lower wings
      c.fillStyle = '#a8142e';
      c.beginPath();
      c.moveTo(0, 1); c.quadraticCurveTo(-7, 5, -5, 7); c.quadraticCurveTo(-2, 6, 0, 2);
      c.moveTo(0, 1); c.quadraticCurveTo(7, 5, 5, 7); c.quadraticCurveTo(2, 6, 0, 2);
      c.fill(); c.stroke();
      c.fillStyle = '#fff5cc';
      c.beginPath(); c.arc(0, 0.5, 1.8, 0, Math.PI * 2); c.fill();
      // Swaying gold pearl tassels
      const sw = Math.sin(time * 5.8) * 2.2;
      c.strokeStyle = '#ffe38a'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-2, 4); c.quadraticCurveTo(-2 + sw * 0.5, 10, -2 + sw, 15); c.stroke();
      c.fillStyle = '#ff3b5c';
      c.beginPath(); c.ellipse(-2 + sw, 16.5, 1.7, 2.6, 0, 0, Math.PI * 2); c.fill();
      c.restore();

      c.restore();
    }

    // Real World-Space Katana Ribbon Trail (Vanillaware / Ender Lilies ink-crimson sword arc!)
    _drawBladeRibbonTrail(ctx) {
      const tr = this.bladeTrail;
      if (tr.length < 2) return;
      ctx.save();
      for (let i = 0; i < tr.length - 1; i++) {
        const a = tr[i], b = tr[i + 1];
        const frac = clamp(a.life / a.max, 0, 1) * (1 - i / tr.length);
        if (frac <= 0.02) continue;

        // Outer luminous crimson ribbon quad
        ctx.globalAlpha = frac * 0.88;
        ctx.fillStyle = a.hot ? '#e8193c' : '#b81030';
        ctx.beginPath();
        ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty);
        ctx.lineTo(b.bx, b.by); ctx.lineTo(a.bx, a.by);
        ctx.closePath();
        ctx.fill();

        // Bright golden-pink inner edge along blade tip!
        const amx = lerp(a.tx, a.bx, 0.32), amy = lerp(a.ty, a.by, 0.32);
        const bmx = lerp(b.tx, b.bx, 0.32), bmy = lerp(b.ty, b.by, 0.32);
        ctx.fillStyle = a.hot ? '#ffe38a' : '#ff7b96';
        ctx.beginPath();
        ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty);
        ctx.lineTo(bmx, bmy); ctx.lineTo(amx, amy);
        ctx.closePath();
        ctx.fill();

        // Razor white-hot leading tip line
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = a.hot ? 2.8 : 2.0;
        ctx.beginPath(); ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty); ctx.stroke();
      }
      ctx.restore();
    }

    _drawParryWard(ctx, strength, time, flash) {
      ctx.save();
      const x = 36, y = -56;
      const pulse = 1 + Math.sin(time * 22) * 0.06 + flash * 0.35;
      ctx.globalAlpha = clamp(strength * 0.92, 0, 1);
      ctx.shadowColor = flash > 0.2 ? '#ffffff' : '#ffcf66';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = flash > 0.2 ? '#ffffff' : '#ffe38a';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(x - 12, y, 24 * pulse, 44 * pulse, 0, -1.05, 1.05); ctx.stroke();
      ctx.strokeStyle = '#ff385c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x - 15, y, 20 * pulse, 38 * pulse, 0, -0.95, 0.95); ctx.stroke();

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
      ctx.strokeStyle = '#ffe89c'; ctx.lineWidth = 1.4; ctx.stroke();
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
      ctx.moveTo(0, 8); ctx.lineTo(-26 - flick, -52); ctx.lineTo(0, -110); ctx.lineTo(26 + flick, -52);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.moveTo(0, 4); ctx.lineTo(-11, -46); ctx.lineTo(0, -86); ctx.lineTo(11, -46);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  global.FeiyueRig = FeiyueSpineRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_CELL = { W: 240, H: 220, AX: 120, AY: 192 };
})(window);
