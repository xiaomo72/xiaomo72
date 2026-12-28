/* ============================================================================
 * 绯月细胞 · Feiyue Articulated Pixel-Art Rig & 12-Action Pose System
 * Native Dead-Cells-style pixel buffer (96x96 character sprite, ~46px tall)
 * with 1px dark-plum outline shader, real-time crimson-moon rim lighting,
 * 7-node ponytail physics, 5-node obi ribbon physics, and pixel slash smears.
 * ========================================================================== */
(function (global) {
  'use strict';

  const PAL = {
    ink:        '#1b0c15',
    hairDark:   '#2d121c',
    hairMid:    '#4b1f2d',
    hairHi:     '#6e3040',
    crimsonDk:  '#8f1129',
    crimson:    '#db1f3c',
    crimsonHi:  '#ff4d6a',
    crimsonHot: '#ff96a8',
    ivory:      '#fff0dc',
    ivoryMid:   '#e6c8ae',
    ivoryShd:   '#b98f7a',
    skin:       '#ffe5d5',
    skinShd:    '#dfb09e',
    obiDark:    '#2a0f1b',
    obiRed:     '#9e1630',
    goldDk:     '#965c1d',
    gold:       '#e8a93f',
    goldHi:     '#ffe38a',
    boot:       '#331821',
    bootHi:     '#572b38',
    steelDk:    '#7e90a3',
    steel:      '#d7e6f2',
    steelHi:    '#ffffff',
    scabbard:   '#a8162e',
    scabbardHi: '#dc2d48',
    flask:      '#ff385c',
    flaskGlow:  '#ff98aa',
  };

  // Offscreen crisp 96x96 sprite canvas (feet anchored at (48, 74))
  const SPR_W = 96;
  const SPR_H = 96;
  const FOOT_X = 48;
  const FOOT_Y = 74;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // Crisp integer pixel primitives (no antialiasing fuzz)
  function px(c, x, y, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function pRect(c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }
  function pDisc(c, cx, cy, r, col) {
    c.fillStyle = col;
    const x0 = Math.round(cx), y0 = Math.round(cy), rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr + 0.15) c.fillRect(x0 + dx, y0 + dy, 1, 1);
      }
    }
  }
  function pEllipse(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / Math.max(0.5, rx);
        const ny = dy / Math.max(0.5, ry);
        if (nx * nx + ny * ny <= 1.02) c.fillRect(x0 + dx, y0 + dy, 1, 1);
      }
    }
  }
  function pSeg(c, x1, y1, x2, y2, r, col) {
    const dx = x2 - x1, dy = y2 - y1;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    c.fillStyle = col;
    if (r <= 0.7) {
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        c.fillRect(Math.round(x1 + dx * t), Math.round(y1 + dy * t), 1, 1);
      }
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(x1 + dx * t);
      const cy = Math.round(y1 + dy * t);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy <= rr + 0.15) c.fillRect(cx + ox, cy + oy, 1, 1);
        }
      }
    }
  }
  function pPoly(c, pts, col) {
    if (!pts || pts.length < 3) return;
    let minY = 999, maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minY = Math.floor(minY);
    maxY = Math.ceil(maxY);
    c.fillStyle = col;
    for (let y = minY; y <= maxY; y++) {
      const sy = y + 0.5;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x1 = pts[i][0], y1 = pts[i][1];
        const x2 = pts[j][0], y2 = pts[j][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(x1 + ((sy - y1) * (x2 - x1)) / (y2 - y1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.round(xs[k]);
        const xEnd = Math.round(xs[k + 1]);
        if (xEnd >= xStart) c.fillRect(xStart, y, xEnd - xStart + 1, 1);
      }
    }
  }

  // Spring chain for 绯月's flowing ponytail & red obi sash
  class PixelChain {
    constructor(count, segLen, gravity, drag) {
      this.count = count;
      this.segLen = segLen;
      this.gravity = gravity;
      this.drag = drag;
      this.pts = Array.from({ length: count }, (_, i) => ({
        x: -i * segLen,
        y: i * segLen * 0.4,
        vx: 0,
        vy: 0,
      }));
    }
    reset(ax, ay, facing) {
      for (let i = 0; i < this.count; i++) {
        this.pts[i].x = ax - facing * i * this.segLen * 0.85;
        this.pts[i].y = ay + i * this.segLen * 0.55;
        this.pts[i].vx = 0;
        this.pts[i].vy = 0;
      }
    }
    step(ax, ay, windX, windY, dt, time) {
      const p0 = this.pts[0];
      p0.x = ax;
      p0.y = ay;
      const damp = Math.pow(this.drag, dt * 60);
      for (let i = 1; i < this.count; i++) {
        const p = this.pts[i];
        const wave = Math.sin(time * 7.2 - i * 0.85) * (8 + i * 3.5);
        p.vx = (p.vx + (windX + wave * 0.35) * dt) * damp;
        p.vy = (p.vy + (this.gravity + windY + wave * 0.55) * dt) * damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      // Distance constraint iterations
      for (let iter = 0; iter < 4; iter++) {
        p0.x = ax;
        p0.y = ay;
        for (let i = 1; i < this.count; i++) {
          const prev = this.pts[i - 1];
          const cur = this.pts[i];
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const diff = (d - this.segLen) / d;
          cur.x -= dx * diff;
          cur.y -= dy * diff;
        }
      }
    }
  }

  // Action metadata table (durations, hitboxes, labels)
  const ACTION_META = {
    idle:   { name: '待机呼吸 · IDLE',          dur: 1.35, loop: true },
    run:    { name: '疾跑前倾 · RUN',           dur: 0.54, loop: true },
    jump:   { name: '跃起二段跳 · JUMP',        dur: 0.90, loop: true },
    wall:   { name: '贴墙滑行 · WALL SLIDE',    dur: 0.60, loop: true },
    roll:   { name: '翻滚无敌 · ROLL (iFrame)', dur: 0.36, loop: false, iframe: [0.03, 0.78] },
    slash1: { name: '绯月斩Ⅰ · 拔刀横斩',        dur: 0.32, loop: false, hit: [0.24, 0.58], dmg: 26, crit: false, box: { x: 8, y: -34, w: 40, h: 24 } },
    slash2: { name: '绯月斩Ⅱ · 回身斜挑',        dur: 0.34, loop: false, hit: [0.24, 0.60], dmg: 32, crit: false, box: { x: 6, y: -42, w: 42, h: 34 } },
    slash3: { name: '绯月斩Ⅲ · 红月暴击重劈',    dur: 0.48, loop: false, hit: [0.36, 0.66], dmg: 68, crit: true,  box: { x: 6, y: -48, w: 50, h: 46 } },
    slam:   { name: '空中下砸 · 震地红莲',       dur: 0.55, loop: false, hit: [0.15, 0.85], dmg: 52, crit: true,  box: { x: -34, y: -22, w: 68, h: 26 } },
    parry:  { name: '红蝶弹反 · PARRY',         dur: 0.42, loop: false, parryWin: [0.06, 0.58], box: { x: 6, y: -40, w: 26, h: 36 } },
    iai:    { name: '红月居合 · 瞬步拔刀斩',     dur: 0.72, loop: false, hit: [0.28, 0.65], dmg: 85, crit: true,  box: { x: -16, y: -40, w: 86, h: 34 } },
    flask:  { name: '饮朱汐血瓶 · FLASK',        dur: 0.78, loop: false },
    hurt:   { name: '受击硬直 · HURT',          dur: 0.34, loop: false },
  };

  class FeiyueRig {
    constructor() {
      this.buf = document.createElement('canvas');
      this.buf.width = SPR_W;
      this.buf.height = SPR_H;
      this.bctx = this.buf.getContext('2d', { willReadFrequently: true });
      this.bctx.imageSmoothingEnabled = false;

      // 7-node flowing ponytail + 5-node obi waist sash
      this.hair = new PixelChain(7, 3.6, 46, 0.84);
      this.ribbon = new PixelChain(5, 3.2, 54, 0.82);
      this.hair.reset(0, -34, 1);
      this.ribbon.reset(0, -18, 1);
      this.sheathSpark = 0;
      this.lastAnchorX = 0;
      this.lastAnchorY = 0;
      this.inited = false;
    }

    // Compute full articulated pose in local right-facing coordinates (feet at 0,0; y negative = up)
    evalPose(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const vy = opts.vy || 0;
      const doubleJumpSpin = opts.doubleJumpSpin || 0;
      const parryFlash = opts.parryFlash || 0;

      // Default neutral standing pose (agile 46px tall)
      const pose = {
        hipX: 0, hipY: -18,
        lean: 0.05,         // torso tilt radians (+ forward)
        bodyRot: 0,         // full-body rotation (roll / somersault)
        squashX: 1, squashY: 1,
        headTilt: 0,
        eyeState: 'open',   // 'open' | 'narrow' | 'flash' | 'hurt' | 'close'
        lKnee: [-3, -9], lFoot: [-4, 0],
        rKnee: [4, -9],  rFoot: [5, 0],
        bArmAngle: 1.95, bForeAngle: 1.55,
        fArmAngle: 1.25, fForeAngle: 0.65,
        drawn: false,       // false = katana in scabbard at waist; true = wielded in hand
        swordAngle: -0.35,
        swordHand: 'front', // 'front' | 'two' | 'back'
        scabAngle: 2.65,    // scabbard angle at hip
        skirtFlare: 0,
        smear: null,        // slash crescent descriptor
        parryShield: 0,
        flaskAmt: 0,
        iaiFlash: 0,
        slamAura: 0,
        sheathGlow: 0,
      };

      if (action === 'idle') {
        const b = Math.sin(t * Math.PI * 2);
        pose.hipY = -18 + b * 0.8;
        pose.lean = 0.04 + b * 0.02;
        pose.headTilt = -0.02 + b * 0.03;
        pose.lFoot = [-5, 0]; pose.lKnee = [-4, -9];
        pose.rFoot = [5, 0];  pose.rKnee = [4, -9];
        // Left hand poised gently near crimson katana hilt
        pose.fArmAngle = 1.65 + b * 0.05;
        pose.fForeAngle = 2.45 + b * 0.04;
        pose.bArmAngle = 1.15 - b * 0.04;
        pose.bForeAngle = 0.75;
        pose.scabAngle = 2.58 + b * 0.02;
      } else if (action === 'run') {
        const ph = t * Math.PI * 2;
        const stride = Math.sin(ph);
        const liftL = Math.max(0, Math.cos(ph));
        const liftR = Math.max(0, -Math.cos(ph));
        const bob = -Math.abs(Math.sin(ph)) * 2.4;
        pose.hipY = -16.8 + bob;
        pose.hipX = 1.5;
        pose.lean = 0.34 + Math.sin(ph * 2) * 0.04; // classic Dead Cells forward lean!
        pose.headTilt = -0.14;
        pose.skirtFlare = 0.75;
        pose.lFoot = [-stride * 10.5 - 1, -liftL * 6.5];
        pose.lKnee = [pose.lFoot[0] * 0.45 + 3.5, -8.5 - liftL * 3.5];
        pose.rFoot = [stride * 10.5 - 1, -liftR * 6.5];
        pose.rKnee = [pose.rFoot[0] * 0.45 + 3.5, -8.5 - liftR * 3.5];
        pose.fArmAngle = 2.15 + stride * 0.55;
        pose.fForeAngle = 1.55 + stride * 0.35;
        pose.bArmAngle = 1.25 - stride * 0.65;
        pose.bForeAngle = 0.55 - stride * 0.35;
        pose.scabAngle = 2.95 + Math.sin(ph) * 0.08;
        pose.eyeState = 'narrow';
      } else if (action === 'jump') {
        // Showcase auto-cycle or real air velocity
        const phase = opts.preview ? t : (vy < -30 ? 0.22 : vy > 40 ? 0.78 : 0.5);
        if (doubleJumpSpin > 0 || (opts.preview && t > 0.36 && t < 0.68)) {
          const sp = doubleJumpSpin > 0 ? (1 - doubleJumpSpin) : (t - 0.36) / 0.32;
          pose.bodyRot = sp * Math.PI * 2;
          pose.hipY = -20;
          pose.lean = 0.4;
          pose.lFoot = [-4, -6]; pose.lKnee = [2, -12];
          pose.rFoot = [4, -4];  pose.rKnee = [7, -11];
          pose.fArmAngle = 2.5; pose.fForeAngle = 1.4;
          pose.bArmAngle = 0.7; pose.bForeAngle = 0.2;
          pose.skirtFlare = 0.9;
        } else if (phase < 0.45) {
          // Rising leap
          pose.hipY = -20;
          pose.lean = 0.16;
          pose.squashX = 0.94; pose.squashY = 1.07;
          pose.lFoot = [-5, -1]; pose.lKnee = [-2, -9];
          pose.rFoot = [4, -6];  pose.rKnee = [7, -13];
          pose.fArmAngle = 2.35; pose.fForeAngle = 1.75;
          pose.bArmAngle = -0.65; pose.bForeAngle = -1.1;
          pose.skirtFlare = 0.45;
          pose.scabAngle = 2.85;
        } else {
          // Falling grace
          pose.hipY = -19;
          pose.lean = 0.08;
          pose.lFoot = [-4, -3]; pose.lKnee = [-2, -11];
          pose.rFoot = [5, -1];  pose.rKnee = [6, -9];
          pose.fArmAngle = -0.55; pose.fForeAngle = -0.95;
          pose.bArmAngle = 2.45;  pose.bForeAngle = 2.15;
          pose.skirtFlare = 0.85;
          pose.scabAngle = 2.4;
        }
      } else if (action === 'wall') {
        const s = Math.sin(t * Math.PI * 2);
        pose.hipX = 2;
        pose.hipY = -18 + s * 0.5;
        pose.lean = -0.14;
        pose.headTilt = 0.1;
        pose.lFoot = [5, -2]; pose.lKnee = [1, -10];
        pose.rFoot = [6, -9]; pose.rKnee = [1, -15];
        pose.fArmAngle = -0.65; pose.fForeAngle = -0.35; // hand braced on wall!
        pose.bArmAngle = 2.35;  pose.bForeAngle = 1.95;
        pose.scabAngle = 2.25;
        pose.eyeState = 'narrow';
      } else if (action === 'roll') {
        const rot = easeOut(t) * Math.PI * 2;
        pose.hipY = -12 - Math.sin(t * Math.PI) * 3;
        pose.bodyRot = rot;
        pose.lean = 0.65;
        pose.lFoot = [-5, -5]; pose.lKnee = [2, -10];
        pose.rFoot = [3, -6];  pose.rKnee = [6, -11];
        pose.fArmAngle = 2.4; pose.fForeAngle = 1.1;
        pose.bArmAngle = 2.1; pose.bForeAngle = 0.8;
        pose.skirtFlare = 0.6;
        pose.eyeState = 'narrow';
      } else if (action === 'slash1') {
        // 绯月斩Ⅰ：拔刀横斩 (coil -> blazing horizontal draw -> poise)
        pose.drawn = t > 0.12;
        pose.eyeState = t > 0.15 && t < 0.72 ? 'flash' : 'narrow';
        if (t < 0.22) {
          const k = smooth(t / 0.22);
          pose.hipX = lerp(0, -3, k);
          pose.hipY = lerp(-18, -15.5, k);
          pose.lean = lerp(0.05, 0.28, k);
          pose.lFoot = [-7, 0]; pose.lKnee = [-5, -8];
          pose.rFoot = [7, 0];  pose.rKnee = [8, -8];
          pose.fArmAngle = lerp(1.8, 2.5, k);
          pose.fForeAngle = lerp(2.2, 2.9, k);
          pose.swordAngle = 2.85;
        } else if (t < 0.56) {
          const k = easeOut((t - 0.22) / 0.34);
          pose.hipX = lerp(-2, 6, k);
          pose.hipY = -15.2;
          pose.lean = lerp(0.42, 0.30, k);
          pose.lFoot = [-9, 0]; pose.lKnee = [-5, -8];
          pose.rFoot = [10, 0]; pose.rKnee = [10, -8];
          pose.fArmAngle = lerp(-0.55, 0.18, k);
          pose.fForeAngle = lerp(-0.25, 0.10, k);
          pose.bArmAngle = 2.45; pose.bForeAngle = 2.0;
          pose.swordAngle = lerp(-0.65, 0.22, k);
          pose.skirtFlare = 0.85;
          pose.smear = {
            kind: 'horiz',
            alpha: 1 - k * 0.75,
            prog: k,
            cx: 12, cy: -22, rx: 32, ry: 11,
            a0: -1.15, a1: 0.72,
            hot: false,
          };
        } else {
          const k = smooth((t - 0.56) / 0.44);
          pose.hipX = lerp(6, 1, k);
          pose.hipY = lerp(-15.2, -18, k);
          pose.lean = lerp(0.30, 0.08, k);
          pose.lFoot = [lerp(-9, -5, k), 0]; pose.lKnee = [-4, -9];
          pose.rFoot = [lerp(10, 5, k), 0];  pose.rKnee = [6, -9];
          pose.fArmAngle = lerp(0.18, 0.85, k);
          pose.fForeAngle = lerp(0.10, 0.55, k);
          pose.swordAngle = lerp(0.22, 0.52, k);
          if (t > 0.84) pose.sheathGlow = (t - 0.84) / 0.16;
        }
      } else if (action === 'slash2') {
        // 绯月斩Ⅱ：回身斜挑 (low dip -> soaring upward crimson crescent)
        pose.drawn = true;
        pose.eyeState = t > 0.18 && t < 0.68 ? 'flash' : 'narrow';
        if (t < 0.22) {
          const k = smooth(t / 0.22);
          pose.hipX = lerp(2, -2, k);
          pose.hipY = lerp(-16, -14.5, k);
          pose.lean = 0.36;
          pose.lFoot = [-8, 0]; pose.lKnee = [-4, -7.5];
          pose.rFoot = [8, 0];  pose.rKnee = [9, -7.5];
          pose.fArmAngle = lerp(0.7, 1.35, k);
          pose.fForeAngle = lerp(0.9, 1.05, k);
          pose.swordAngle = 0.95;
        } else if (t < 0.60) {
          const k = easeOut((t - 0.22) / 0.38);
          pose.hipX = lerp(-2, 5, k);
          pose.hipY = lerp(-14.5, -20.5, k);
          pose.lean = lerp(0.32, -0.06, k);
          pose.lFoot = [-7, 0]; pose.lKnee = [-4, -9];
          pose.rFoot = [9, -1]; pose.rKnee = [9, -10];
          pose.fArmAngle = lerp(0.9, -1.25, k);
          pose.fForeAngle = lerp(0.7, -1.15, k);
          pose.bArmAngle = 2.2; pose.bForeAngle = 1.75;
          pose.swordAngle = lerp(0.95, -1.45, k);
          pose.skirtFlare = 0.95;
          pose.smear = {
            kind: 'up',
            alpha: 1 - k * 0.72,
            prog: k,
            cx: 12, cy: -24, rx: 32, ry: 22,
            a0: 0.95, a1: -1.55,
            hot: false,
          };
        } else {
          const k = smooth((t - 0.60) / 0.40);
          pose.hipX = lerp(5, 1, k);
          pose.hipY = lerp(-20.5, -18, k);
          pose.lean = lerp(-0.06, 0.06, k);
          pose.lFoot = [-5, 0]; pose.lKnee = [-4, -9];
          pose.rFoot = [6, 0];  pose.rKnee = [5, -9];
          pose.fArmAngle = lerp(-1.25, -0.25, k);
          pose.fForeAngle = lerp(-1.15, -0.1, k);
          pose.swordAngle = lerp(-1.45, -0.55, k);
        }
      } else if (action === 'slash3') {
        // 绯月斩Ⅲ：红月暴击重劈 (high crimson charge -> devastating downward cleave!)
        pose.drawn = true;
        pose.swordHand = 'two';
        pose.eyeState = t > 0.12 && t < 0.78 ? 'flash' : 'narrow';
        if (t < 0.34) {
          const k = easeInOut(t / 0.34);
          pose.hipX = lerp(0, -4, k);
          pose.hipY = lerp(-18, -22, k);
          pose.lean = lerp(0.05, -0.22, k);
          pose.lFoot = [-7, 0]; pose.lKnee = [-4, -10];
          pose.rFoot = [5, -2 * k]; pose.rKnee = [6, -11];
          pose.fArmAngle = lerp(-0.4, -2.05, k);
          pose.fForeAngle = lerp(-0.4, -2.35, k);
          pose.bArmAngle = lerp(0.5, -1.9, k);
          pose.bForeAngle = lerp(0.4, -2.15, k);
          pose.swordAngle = lerp(-0.6, -2.55, k);
          pose.iaiFlash = Math.sin(k * Math.PI);
          pose.skirtFlare = 0.65;
        } else if (t < 0.64) {
          const k = easeOut((t - 0.34) / 0.30);
          pose.hipX = lerp(-4, 9, k);
          pose.hipY = lerp(-22, -13.5, k);
          pose.lean = lerp(-0.22, 0.52, k);
          pose.lFoot = [-11, 0]; pose.lKnee = [-6, -7.5];
          pose.rFoot = [11, 0];  pose.rKnee = [11, -7.5];
          pose.fArmAngle = lerp(-1.8, 0.55, k);
          pose.fForeAngle = lerp(-1.6, 0.42, k);
          pose.bArmAngle = lerp(-1.6, 0.72, k);
          pose.bForeAngle = lerp(-1.4, 0.58, k);
          pose.swordAngle = lerp(-2.35, 0.42, k);
          pose.skirtFlare = 1.1;
          pose.smear = {
            kind: 'heavy',
            alpha: 1 - k * 0.65,
            prog: k,
            cx: 12, cy: -22, rx: 38, ry: 30,
            a0: -2.25, a1: 0.78,
            hot: true, // gold + crimson CRIT moon arc!
          };
        } else {
          const k = smooth((t - 0.64) / 0.36);
          pose.hipX = lerp(9, 1, k);
          pose.hipY = lerp(-13.5, -18, k);
          pose.lean = lerp(0.52, 0.08, k);
          pose.lFoot = [lerp(-11, -5, k), 0]; pose.lKnee = [-4, -9];
          pose.rFoot = [lerp(11, 5, k), 0];  pose.rKnee = [6, -9];
          pose.fArmAngle = lerp(0.55, 1.35, k);
          pose.fForeAngle = lerp(0.42, 0.95, k);
          pose.swordAngle = lerp(0.42, 0.65, k);
          if (t > 0.80) pose.sheathGlow = (t - 0.80) / 0.20;
        }
      } else if (action === 'slam') {
        // 空中下砸：震地红莲 (air dive -> kneeling impact shockwave)
        pose.drawn = true;
        pose.swordHand = 'two';
        pose.eyeState = 'flash';
        const impactPhase = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!impactPhase) {
          pose.hipY = opts.preview ? lerp(-34, -14, easeOut(t / 0.42)) : -20;
          pose.lean = 0.24;
          pose.lFoot = [-5, -5]; pose.lKnee = [-2, -13];
          pose.rFoot = [4, -4];  pose.rKnee = [6, -12];
          pose.fArmAngle = 1.25; pose.fForeAngle = 1.45;
          pose.bArmAngle = 1.45; pose.bForeAngle = 1.55;
          pose.swordAngle = 1.55; // katana pointing straight down!
          pose.slamAura = 1;
          pose.skirtFlare = 0.95;
        } else {
          const k = opts.preview ? smooth((t - 0.42) / 0.58) : easeOut(t);
          pose.hipY = lerp(-12.5, -16.5, k);
          pose.lean = lerp(0.48, 0.14, k);
          pose.squashX = lerp(1.14, 1, k);
          pose.squashY = lerp(0.88, 1, k);
          pose.lFoot = [-10, 0]; pose.lKnee = [-5, -7];
          pose.rFoot = [10, 0];  pose.rKnee = [9, -7];
          pose.fArmAngle = 1.15; pose.fForeAngle = 1.35;
          pose.swordAngle = 1.48;
          pose.slamAura = Math.max(0, 1 - k * 1.4);
          pose.skirtFlare = lerp(1.2, 0.3, k);
        }
      } else if (action === 'parry') {
        // 红蝶弹反：立刃架刀 + 金红蝶纹护盾
        pose.drawn = true;
        pose.eyeState = 'flash';
        const k = t < 0.2 ? easeOut(t / 0.2) : 1 - smooth((t - 0.62) / 0.38);
        pose.hipX = -2 * k;
        pose.hipY = -16.5;
        pose.lean = -0.08 * k;
        pose.lFoot = [-8, 0]; pose.lKnee = [-5, -8.5];
        pose.rFoot = [8, 0];  pose.rKnee = [8, -8.5];
        pose.fArmAngle = -0.35; pose.fForeAngle = -0.85;
        pose.bArmAngle = 0.25;  pose.bForeAngle = -0.25;
        pose.swordAngle = -1.42 + parryFlash * 0.28; // near-vertical gleaming guard blade
        pose.parryShield = clamp(k + parryFlash * 0.8, 0, 1.5);
        pose.skirtFlare = 0.5;
      } else if (action === 'iai') {
        // 红月居合：低身蓄势 -> 瞬步残影穿刺 -> 站定纳刀叮光 + 双弧延迟斩！
        pose.eyeState = 'flash';
        if (t < 0.28) {
          const k = easeInOut(t / 0.28);
          pose.drawn = false;
          pose.hipX = -4 * k;
          pose.hipY = lerp(-18, -13.5, k);
          pose.lean = lerp(0.05, 0.54, k);
          pose.lFoot = [-9, 0]; pose.lKnee = [-5, -7];
          pose.rFoot = [9, 0];  pose.rKnee = [10, -7];
          pose.fArmAngle = 1.95; pose.fForeAngle = 2.65; // hand gripping hilt!
          pose.bArmAngle = 1.65; pose.bForeAngle = 2.25;
          pose.scabAngle = 2.95;
          pose.iaiFlash = k;
        } else if (t < 0.58) {
          const k = easeOut((t - 0.28) / 0.30);
          pose.drawn = true;
          pose.hipX = opts.preview ? lerp(-4, 14, k) : 6;
          pose.hipY = -14.2;
          pose.lean = 0.58;
          pose.lFoot = [-11, 0]; pose.lKnee = [-5, -7.5];
          pose.rFoot = [11, -1]; pose.rKnee = [11, -8];
          pose.fArmAngle = -0.15; pose.fForeAngle = -0.05;
          pose.bArmAngle = 2.65;  pose.bForeAngle = 2.35;
          pose.swordAngle = -0.06;
          pose.skirtFlare = 1.15;
          pose.smear = {
            kind: 'iai',
            alpha: 1 - k * 0.55,
            prog: k,
            cx: 4, cy: -22, rx: 46, ry: 12,
            a0: -0.9, a1: 0.55,
            hot: true,
          };
        } else {
          // Dramatic standing sheath click!
          const k = smooth((t - 0.58) / 0.42);
          pose.drawn = k < 0.45;
          pose.hipX = opts.preview ? lerp(14, 2, k) : lerp(6, 0, k);
          pose.hipY = lerp(-14.2, -18, k);
          pose.lean = lerp(0.58, 0.03, k);
          pose.lFoot = [-5, 0]; pose.lKnee = [-4, -9];
          pose.rFoot = [5, 0];  pose.rKnee = [5, -9];
          pose.fArmAngle = lerp(0.4, 1.75, k);
          pose.fForeAngle = lerp(0.2, 2.45, k);
          pose.swordAngle = 2.65;
          pose.sheathGlow = Math.sin(clamp((k - 0.3) / 0.55, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        // 饮朱汐血瓶
        const drink = Math.sin(clamp((t - 0.15) / 0.65, 0, 1) * Math.PI);
        pose.hipY = -18 + drink * 0.6;
        pose.lean = -0.10 * drink;
        pose.headTilt = -0.22 * drink;
        pose.eyeState = drink > 0.4 ? 'close' : 'open';
        pose.fArmAngle = lerp(1.2, -0.95, drink);
        pose.fForeAngle = lerp(0.7, -2.05, drink);
        pose.bArmAngle = 1.5; pose.bForeAngle = 1.1;
        pose.flaskAmt = drink;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        pose.hipX = -5 * k;
        pose.hipY = -17.5 - k * 2.5;
        pose.lean = -0.40 * k;
        pose.headTilt = -0.30 * k;
        pose.eyeState = 'hurt';
        pose.lFoot = [-6, -2 * k]; pose.lKnee = [-3, -9];
        pose.rFoot = [6, -1 * k];  pose.rKnee = [6, -9];
        pose.fArmAngle = -0.9; pose.fForeAngle = -1.3;
        pose.bArmAngle = 2.6;  pose.bForeAngle = 2.2;
        pose.skirtFlare = 0.85;
      }

      return pose;
    }

    // Update cloth & ponytail spring chains in world space
    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time) {
      const pose = this.evalPose(action, u, { vy });
      const sx = pose.hipX * facing;
      const torsoTopX = worldX + sx + Math.sin(pose.lean) * 14 * facing;
      const torsoTopY = worldY + pose.hipY - Math.cos(pose.lean) * 14;
      const bunX = torsoTopX - 4 * facing;
      const bunY = torsoTopY - 9;
      const obiX = worldX + sx - 3 * facing;
      const obiY = worldY + pose.hipY - 2;

      if (!this.inited || Math.hypot(bunX - this.lastAnchorX, bunY - this.lastAnchorY) > 70) {
        this.hair.reset(bunX, bunY, facing);
        this.ribbon.reset(obiX, obiY, facing);
        this.inited = true;
      }
      this.lastAnchorX = bunX;
      this.lastAnchorY = bunY;

      // Ambient breeze + opposite of movement velocity
      const breezeX = -facing * 26 - vx * 0.42;
      const breezeY = -vy * 0.22 - 4;
      this.hair.step(bunX, bunY, breezeX, breezeY, dt, time);
      this.ribbon.step(obiX, obiY, breezeX * 1.15, breezeY * 0.8, dt, time);
    }

    // Render 绯月 to internal 96x96 pixel buffer, run 1px ink outline + rim-light pass,
    // then composite onto target canvas + overlay glowing blade smears & VFX!
    draw(ctx, worldX, worldY, facing, action, u, opts = {}) {
      const pose = this.evalPose(action, u, opts);
      const bc = this.bctx;
      bc.clearRect(0, 0, SPR_W, SPR_H);

      // Transform into local sprite space (always draw facing right, flip when blitting)
      bc.save();
      bc.translate(FOOT_X, FOOT_Y);
      if (pose.bodyRot) {
        bc.translate(pose.hipX, pose.hipY - 4);
        bc.rotate(pose.bodyRot);
        bc.translate(-pose.hipX, -(pose.hipY - 4));
      }
      if (pose.squashX !== 1 || pose.squashY !== 1) {
        bc.scale(pose.squashX, pose.squashY);
      }

      const hx = pose.hipX, hy = pose.hipY;
      const shX = hx + Math.sin(pose.lean) * 13.5;
      const shY = hy - Math.cos(pose.lean) * 13.5;
      const headX = shX + Math.sin(pose.lean + pose.headTilt) * 6.5;
      const headY = shY - Math.cos(pose.lean + pose.headTilt) * 6.5;

      // 1) Flowing 7-node Ponytail (world chain mapped into local sprite coords)
      this._drawHairChain(bc, worldX, worldY, facing, pose.bodyRot, shX - 4, headY - 4);

      // 2) Flowing 5-node Red Obi Sash & Gold Tassel
      this._drawRibbonChain(bc, worldX, worldY, facing, pose.bodyRot, hx - 3, hy - 2);

      // 3) Back Arm & Wide Ivory Kimono Sleeve
      const bElbX = shX - 2 + Math.cos(pose.bArmAngle) * 6.5;
      const bElbY = shY + 1 + Math.sin(pose.bArmAngle) * 6.5;
      const bHndX = bElbX + Math.cos(pose.bForeAngle) * 5.8;
      const bHndY = bElbY + Math.sin(pose.bForeAngle) * 5.8;
      this._drawSleeveArm(bc, shX - 2, shY + 1, bElbX, bElbY, bHndX, bHndY, true, pose.skirtFlare);

      // 4) Back Leg (boots with gold lace)
      this._drawLeg(bc, hx - 2, hy + 1, pose.lKnee[0], pose.lKnee[1], pose.lFoot[0], pose.lFoot[1], true);

      // 5) Flared Kimono Battle Skirt (crimson underskirt + ivory plum-blossom panels)
      this._drawSkirt(bc, hx, hy, pose.lean, pose.lFoot[0], pose.rFoot[0], pose.skirtFlare);

      // 6) Front Leg
      this._drawLeg(bc, hx + 2, hy + 1, pose.rKnee[0], pose.rKnee[1], pose.rFoot[0], pose.rFoot[1], false);

      // 7) Torso Bodice (crossover ivory kimono + crimson lapel + obsidian-red obi + golden butterfly clasp)
      this._drawTorso(bc, hx, hy, shX, shY);

      // 8) Crimson Scabbard at hip (empty when sword is drawn, full with gold hilt when sheathed)
      this._drawScabbard(bc, hx - 1, hy - 1, pose.scabAngle, !pose.drawn);

      // 9) Expressive Head (crimson eyes, dark-brown bangs, teardrop earring, high bun & red-gold butterfly hairpin!)
      this._drawHead(bc, headX, headY, pose.eyeState, opts.time || 0);

      // 10) Drawn Katana (when attacking / parrying / diving / iaijutsu)
      const fElbX = shX + 1.5 + Math.cos(pose.fArmAngle) * 6.5;
      const fElbY = shY + 1 + Math.sin(pose.fArmAngle) * 6.5;
      const fHndX = fElbX + Math.cos(pose.fForeAngle) * 5.8;
      const fHndY = fElbY + Math.sin(pose.fForeAngle) * 5.8;

      if (pose.drawn) {
        this._drawKatana(bc, fHndX, fHndY, pose.swordAngle, action === 'slash3' || action === 'iai' || action === 'slam');
      }

      // 11) Front Arm & Wide Kimono Sleeve (plus Crimson Flask if drinking!)
      this._drawSleeveArm(bc, shX + 1.5, shY + 1, fElbX, fElbY, fHndX, fHndY, false, pose.skirtFlare);
      if (pose.flaskAmt > 0.05) {
        pRect(bc, fHndX - 1, fHndY - 3, 3, 4, PAL.flask);
        px(bc, fHndX, fHndY - 4, PAL.goldHi);
        px(bc, fHndX - 1, fHndY - 2, PAL.flaskGlow);
      }

      bc.restore();

      // 12) Post-process pixel-art 1px plum-black outline + Dead Cells crimson-moon rim light!
      this._applyPixelShader(opts.rimLight !== false, opts.hurtFlash || 0, opts.parryFlash || 0);

      // Blit onto stage canvas (crisp nearest-neighbor, flipped cleanly if facing left)
      const drawX = Math.round(worldX);
      const drawY = Math.round(worldY);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(drawX, drawY);
      ctx.scale(facing, 1);
      ctx.drawImage(this.buf, -FOOT_X, -FOOT_Y);

      // 13) Glowing Pixel VFX overlays (slash smears, parry butterfly ward, iaijutsu glint, sheath star)
      if (pose.smear) this._drawSlashSmear(ctx, pose.smear);
      if (pose.parryShield > 0.05) this._drawParryWard(ctx, pose.parryShield, opts.time || 0, opts.parryFlash || 0);
      if (pose.iaiFlash > 0.05) this._drawGlintStar(ctx, hx - 5, hy - 3, 5 + pose.iaiFlash * 7, PAL.goldHi, PAL.crimsonHi);
      if (pose.sheathGlow > 0.05) this._drawGlintStar(ctx, hx - 5, hy - 2, 4 + pose.sheathGlow * 9, '#ffffff', PAL.goldHi);
      if (pose.slamAura > 0.05) this._drawSlamTrail(ctx, pose.slamAura, opts.time || 0);

      ctx.restore();

      return {
        pose,
        spriteCanvas: this.buf,
        footX: FOOT_X,
        footY: FOOT_Y,
      };
    }

    _drawHairChain(c, worldX, worldY, facing, bodyRot, fallbackX, fallbackY) {
      const pts = this.hair.pts;
      // Convert world points back to local right-facing sprite coords
      const loc = pts.map((p, i) => {
        if (bodyRot) {
          return { x: fallbackX - i * 3.1, y: fallbackY + i * 1.4 };
        }
        return {
          x: (p.x - worldX) * facing,
          y: p.y - worldY,
        };
      });
      // Lush outer dark espresso hair volume + vibrant crimson inner highlights (绯月 signature!)
      for (let i = 0; i < loc.length - 1; i++) {
        const a = loc[i], b = loc[i + 1];
        const r = lerp(3.4, 1.2, i / (loc.length - 1));
        pSeg(c, a.x, a.y, b.x, b.y, r, i < 2 ? PAL.hairDark : PAL.hairMid);
        // Crimson inner streak running cleanly along the underside/tail!
        const cr = lerp(1.9, 0.9, i / (loc.length - 1));
        pSeg(c, a.x - 0.6, a.y + 1.3, b.x - 0.6, b.y + 1.3, cr, i >= 3 ? PAL.crimsonHi : PAL.crimson);
      }
      // Tapered crimson hair tips
      const tail = loc[loc.length - 1];
      px(c, tail.x - 1, tail.y + 1, PAL.crimsonHi);
      px(c, tail.x - 2, tail.y + 2, PAL.crimson);
    }

    _drawRibbonChain(c, worldX, worldY, facing, bodyRot, fallbackX, fallbackY) {
      const pts = this.ribbon.pts;
      const loc = pts.map((p, i) => {
        if (bodyRot) {
          return { x: fallbackX - i * 2.6, y: fallbackY + i * 1.8 };
        }
        return {
          x: (p.x - worldX) * facing,
          y: p.y - worldY,
        };
      });
      for (let i = 0; i < loc.length - 1; i++) {
        const a = loc[i], b = loc[i + 1];
        pSeg(c, a.x, a.y, b.x, b.y, i < 2 ? 1.5 : 1.0, i % 2 === 0 ? PAL.crimson : PAL.crimsonDk);
      }
      // Golden tassel bead at tip
      const end = loc[loc.length - 1];
      pRect(c, end.x - 1, end.y, 2, 2, PAL.goldHi);
    }

    _drawLeg(c, hx, hy, kx, ky, fx, fy, isBack) {
      // Upper leg / sock peek
      pSeg(c, hx, hy, kx, ky, 1.8, isBack ? PAL.skinShd : PAL.skin);
      // Dark brown boot shin & foot
      pSeg(c, kx, ky, fx, fy - 1.5, 1.9, isBack ? PAL.boot : PAL.bootHi);
      pRect(c, fx - 1.5, fy - 2.5, 4.5, 2.5, isBack ? PAL.boot : PAL.bootHi);
      // Signature gold boot cross-lace pixel
      px(c, fx + 0.5, fy - 2, isBack ? PAL.goldDk : PAL.goldHi);
    }

    _drawSkirt(c, hx, hy, lean, lx, rx, flare) {
      const spread = 6.5 + Math.abs(rx - lx) * 0.25 + flare * 3.8;
      const backX = hx - spread * 0.92 - lean * 4;
      const frontX = hx + spread * 0.72;
      const hemY = hy + 11.5 - flare * 1.4;

      // Crimson inner underskirt layer
      pPoly(c, [
        [hx - 4, hy + 1],
        [hx + 4, hy + 1],
        [frontX - 0.5, hemY + 1],
        [backX + 1, hemY + 1],
      ], PAL.crimsonDk);

      // Left/back ivory skirt panel
      pPoly(c, [
        [hx - 4.5, hy + 1],
        [hx + 0.5, hy + 1],
        [hx - 0.5, hemY],
        [backX, hemY - 0.5],
      ], PAL.ivoryMid);

      // Front bright ivory kimono skirt panel
      pPoly(c, [
        [hx - 0.5, hy + 1],
        [hx + 4.5, hy + 1],
        [frontX, hemY],
        [hx + 0.5, hemY + 0.5],
      ], PAL.ivory);

      // Crimson skirt hem & center split trim
      pSeg(c, backX, hemY - 0.5, frontX, hemY, 0.8, PAL.crimson);
      pSeg(c, hx, hy + 2, hx + 0.5, hemY, 0.7, PAL.crimsonDk);

      // Signature crimson plum-blossom & gold stitch motif on front panel
      const bx = Math.round(hx + spread * 0.28);
      const by = Math.round(hemY - 3.5);
      px(c, bx, by, PAL.crimson);
      px(c, bx + 1, by, PAL.crimsonHi);
      px(c, bx, by + 1, PAL.crimson);
      px(c, bx - 1, by + 1, PAL.gold);
      px(c, Math.round(backX + 3), Math.round(hemY - 3), PAL.crimson);
    }

    _drawTorso(c, hx, hy, shX, shY) {
      // Ivory kimono bodice
      pPoly(c, [
        [shX - 4.2, shY],
        [shX + 4.4, shY],
        [hx + 4.2, hy + 1],
        [hx - 4.2, hy + 1],
      ], PAL.ivory);

      // Shaded back half of bodice
      pPoly(c, [
        [shX - 4.2, shY],
        [shX - 0.5, shY],
        [hx - 0.8, hy + 1],
        [hx - 4.2, hy + 1],
      ], PAL.ivoryMid);

      // Warm ivory off-shoulder neckline (绯月 canon!)
      pRect(c, shX - 1.5, shY - 1, 4.5, 2.5, PAL.skin);
      // Crimson crossover kimono collar V-line
      pSeg(c, shX - 1.5, shY + 0.5, hx + 1.5, hy - 4, 0.8, PAL.crimson);
      pSeg(c, shX + 3.2, shY + 0.5, hx + 0.5, hy - 3, 0.8, PAL.crimsonDk);

      // Obsidian-crimson obi belt wrapping waist
      pPoly(c, [
        [hx - 4.5, hy - 3.5],
        [hx + 4.5, hy - 3.5],
        [hx + 4.5, hy + 1.2],
        [hx - 4.5, hy + 1.2],
      ], PAL.obiDark);
      pSeg(c, hx - 4.2, hy - 2.6, hx + 4.2, hy - 2.6, 0.7, PAL.obiRed);
      pSeg(c, hx - 4.2, hy + 0.5, hx + 4.2, hy + 0.5, 0.7, PAL.crimson);

      // Golden butterfly obi clasp (5x3 pixels)
      const cx = Math.round(hx + 1);
      const cy = Math.round(hy - 1.5);
      px(c, cx - 2, cy - 1, PAL.goldHi);
      px(c, cx - 1, cy, PAL.gold);
      px(c, cx, cy, PAL.goldHi);
      px(c, cx + 1, cy, PAL.gold);
      px(c, cx + 2, cy - 1, PAL.goldHi);
      px(c, cx - 2, cy + 1, PAL.gold);
      px(c, cx + 2, cy + 1, PAL.gold);
    }

    _drawSleeveArm(c, sx, sy, ex, ey, hx, hy, isBack, flare) {
      const colMain = isBack ? PAL.ivoryShd : PAL.ivory;
      const colTrim = isBack ? PAL.crimsonDk : PAL.crimson;
      // Draped wide kimono sleeve triangle hanging below the forearm
      const drapeX = ex - 2.2 - flare * 2.4;
      const drapeY = ey + 5.2 - flare * 1.4;
      pPoly(c, [
        [sx, sy - 1],
        [hx, hy - 1],
        [hx - 1, hy + 2],
        [drapeX, drapeY],
      ], colMain);
      // Crimson sleeve cuff & lower edge
      pSeg(c, hx - 1, hy + 1.5, drapeX, drapeY, 0.8, colTrim);
      pSeg(c, hx, hy - 1.2, hx - 0.5, hy + 1.8, 0.8, colTrim);
      if (!isBack) px(c, Math.round((ex + drapeX) * 0.5), Math.round((ey + drapeY) * 0.5), PAL.crimsonHi);
      // Delicate hand
      pDisc(c, hx, hy, 1.3, isBack ? PAL.skinShd : PAL.skin);
    }

    _drawScabbard(c, x, y, angle, withHilt) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const x1 = x + dx * 16, y1 = y + dy * 16;
      // Crimson scabbard body
      pSeg(c, x, y, x1, y1, 1.15, PAL.scabbard);
      pSeg(c, x + dx * 2, y + dy * 2, x1 - dx * 2, y1 - dy * 2, 0.6, PAL.scabbardHi);
      // Gold kojiri tip & kurikata ring
      pDisc(c, x1, y1, 1.1, PAL.goldHi);
      px(c, x + dx * 5, y + dy * 5, PAL.gold);
      if (withHilt) {
        // Gold tsuba guard + red wrapped handle
        const hx = x - dx * 6.5, hy = y - dy * 6.5;
        pSeg(c, x, y, hx, hy, 0.9, PAL.crimsonDk);
        pDisc(c, x, y, 1.5, PAL.goldHi);
        px(c, hx, hy, PAL.gold);
      }
    }

    _drawKatana(c, hx, hy, angle, empowered) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const nx = -dy, ny = dx;
      // Red-wrapped handle behind hand
      pSeg(c, hx - dx * 5.5, hy - dy * 5.5, hx + dx * 1, hy + dy * 1, 0.95, PAL.crimsonDk);
      px(c, hx - dx * 5.5, hy - dy * 5.5, PAL.goldHi);
      // Gold tsuba crossguard
      pSeg(c, hx + dx * 1.5 + nx * 2.1, hy + dy * 1.5 + ny * 2.1, hx + dx * 1.5 - nx * 2.1, hy + dy * 1.5 - ny * 2.1, 0.85, PAL.goldHi);
      // Sleek curved silver-white katana blade (24px long!)
      const len = empowered ? 27 : 23;
      const tipX = hx + dx * len + nx * 1.2;
      const tipY = hy + dy * len + ny * 1.2;
      pSeg(c, hx + dx * 2, hy + dy * 2, tipX, tipY, 1.15, PAL.steel);
      pSeg(c, hx + dx * 3 + nx * 0.6, hy + dy * 3 + ny * 0.6, tipX, tipY, 0.6, PAL.steelHi);
      // Crimson fuller line along spine (glowing hot on Crit/Iaijutsu!)
      pSeg(c, hx + dx * 3 - nx * 0.5, hy + dy * 3 - ny * 0.5, hx + dx * (len - 5) - nx * 0.4, hy + dy * (len - 5) - ny * 0.4, 0.55, empowered ? PAL.crimsonHi : PAL.crimson);
    }

    _drawHead(c, hx, hy, eyeState, time) {
      const cx = Math.round(hx), cy = Math.round(hy);
      // Neck
      pRect(c, cx - 1, cy + 3, 3, 3, PAL.skinShd);
      // Tall high hair bun behind crown (绯月 silhouette!)
      pEllipse(c, cx - 3, cy - 6.5, 4.2, 3.6, PAL.hairDark);
      pEllipse(c, cx - 2.5, cy - 7.2, 2.8, 2.2, PAL.hairMid);
      px(c, cx - 3, cy - 8, PAL.hairHi);
      // Golden ribbon band wrapping the high bun
      pSeg(c, cx - 5, cy - 5, cx - 1, cy - 4.5, 0.7, PAL.goldHi);

      // Back hair crown volume
      pEllipse(c, cx - 1, cy - 1.5, 5.4, 5.0, PAL.hairDark);

      // Warm ivory face oval
      pEllipse(c, cx + 1.2, cy + 0.3, 4.0, 4.2, PAL.skin);
      px(c, cx - 1, cy + 2, PAL.skinShd);

      // Expressive glowing crimson eyes
      if (eyeState === 'close') {
        pRect(c, cx + 1, cy + 0.5, 2, 1, PAL.hairDark);
        pRect(c, cx + 4, cy + 0.5, 2, 1, PAL.hairDark);
      } else if (eyeState === 'hurt') {
        px(c, cx + 1, cy, PAL.hairDark); px(c, cx + 2, cy + 1, PAL.hairDark);
        px(c, cx + 4, cy, PAL.hairDark); px(c, cx + 5, cy + 1, PAL.hairDark);
      } else {
        const eyeCol = eyeState === 'flash' ? '#ff5574' : PAL.crimson;
        // Back eye (left) & front eye (right)
        pRect(c, cx + 0.5, cy - 0.5, 2, eyeState === 'narrow' ? 1 : 2, eyeCol);
        pRect(c, cx + 3.5, cy - 0.5, 2, eyeState === 'narrow' ? 1 : 2, eyeCol);
        px(c, cx + 1, cy - 0.5, '#fff6eb');
        px(c, cx + 4, cy - 0.5, '#fff6eb');
      }

      // Layered dark-brown bangs & crimson-tipped side lock
      pPoly(c, [
        [cx - 5, cy - 3],
        [cx + 5, cy - 4.2],
        [cx + 5.5, cy - 1],
        [cx + 3, cy - 2],
        [cx + 1, cy - 0.5],
        [cx - 1.5, cy - 2],
        [cx - 4.5, cy + 1.5],
      ], PAL.hairMid);
      pSeg(c, cx - 4, cy - 3.5, cx + 4, cy - 3.5, 0.9, PAL.hairDark);
      px(c, cx + 1, cy - 3.5, PAL.hairHi);
      // Crimson hair highlight framing her cheek
      pSeg(c, cx - 2.5, cy + 0.5, cx - 2.5, cy + 4.2, 0.7, PAL.crimson);

      // Gold-and-red teardrop earring
      px(c, cx - 2, cy + 2, PAL.goldHi);
      px(c, cx - 2, cy + 3, PAL.crimsonHi);

      // Signature Crimson-and-Gold Butterfly Hairpin (金边红蝶发簪!)
      const bx = cx - 1, by = cy - 6;
      // Left & right scarlet butterfly wings
      pRect(c, bx - 3, by - 2, 2, 2, PAL.crimsonHi);
      pRect(c, bx + 1, by - 2, 2, 2, PAL.crimsonHi);
      px(c, bx - 2, by + 1, PAL.crimson);
      px(c, bx + 1, by + 1, PAL.crimson);
      // Gold butterfly rim & body
      px(c, bx, by - 1, PAL.goldHi);
      px(c, bx, by, PAL.gold);
      px(c, bx - 3, by - 2, PAL.goldHi);
      px(c, bx + 2, by - 2, PAL.goldHi);
      // Dangling golden beaded hair tassels swaying gently
      const sway = Math.round(Math.sin(time * 6.5) * 0.8);
      px(c, bx - 1 + sway, by + 2, PAL.goldHi);
      px(c, bx - 1 + sway, by + 3, PAL.gold);
      px(c, bx - 1 + sway, by + 4, PAL.crimsonHi);
    }

    // Blazing-fast 96x96 pixel-art outline + Dead Cells crimson-moon rim-light pass
    _applyPixelShader(rimLight, hurtFlash, parryFlash) {
      const img = this.bctx.getImageData(0, 0, SPR_W, SPR_H);
      const d = img.data;
      const out = new Uint8ClampedArray(d);
      const W = SPR_W, H = SPR_H;

      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = (y * W + x) * 4;
          const a = d[i + 3];
          if (a === 0) {
            // 4-neighbor solid check -> crisp 1px #1b0c15 plum-ink outline
            if (
              d[((y - 1) * W + x) * 4 + 3] > 20 ||
              d[((y + 1) * W + x) * 4 + 3] > 20 ||
              d[(y * W + x - 1) * 4 + 3] > 20 ||
              d[(y * W + x + 1) * 4 + 3] > 20
            ) {
              out[i] = 27; out[i + 1] = 12; out[i + 2] = 21; out[i + 3] = 255;
            }
          } else {
            let r = d[i], g = d[i + 1], b = d[i + 2];
            // Dead Cells-style real-time crimson-moon top-edge rim highlight!
            if (rimLight) {
              const topEmpty = d[((y - 1) * W + x) * 4 + 3] === 0;
              const rightEmpty = d[(y * W + x + 1) * 4 + 3] === 0;
              if (topEmpty) {
                r = Math.min(255, r + 48);
                g = Math.min(255, g + 16);
                b = Math.min(255, b + 24);
              } else if (rightEmpty) {
                r = Math.min(255, r + 26);
                g = Math.min(255, g + 10);
                b = Math.min(255, b + 14);
              }
            }
            if (hurtFlash > 0.05) {
              r = Math.min(255, r + hurtFlash * 190);
              g = Math.min(255, g + hurtFlash * 140);
              b = Math.min(255, b + hurtFlash * 145);
            } else if (parryFlash > 0.05) {
              r = Math.min(255, r + parryFlash * 170);
              g = Math.min(255, g + parryFlash * 145);
              b = Math.min(255, b + parryFlash * 55);
            }
            out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
          }
        }
      }
      img.data.set(out);
      this.bctx.putImageData(img, 0, 0);
    }

    // Crisp Dead Cells multi-layer crescent slash smear
    _drawSlashSmear(ctx, s) {
      ctx.save();
      ctx.globalAlpha = clamp(s.alpha, 0, 1);
      const steps = 20;
      const outer = [];
      const inner = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const ang = lerp(s.a0, s.a1, f);
        const taper = Math.sin(f * Math.PI);
        const thick = (s.hot ? 11.5 : 8.2) * taper;
        const ox = s.cx + Math.cos(ang) * s.rx;
        const oy = s.cy + Math.sin(ang) * s.ry;
        const ix = s.cx + Math.cos(ang) * Math.max(4, s.rx - thick);
        const iy = s.cy + Math.sin(ang) * Math.max(3, s.ry - thick * 0.85);
        outer.push([ox, oy]);
        inner.unshift([ix, iy]);
      }
      const poly = outer.concat(inner);
      // Outer deep crimson sweep
      pPoly(ctx, poly, s.hot ? '#ff2b4a' : '#c91836');

      // Bright inner hot blade edge
      const coreOut = [], coreIn = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const ang = lerp(s.a0, s.a1, f);
        const taper = Math.sin(f * Math.PI);
        const thick = (s.hot ? 4.8 : 3.2) * taper;
        coreOut.push([s.cx + Math.cos(ang) * (s.rx - 0.5), s.cy + Math.sin(ang) * (s.ry - 0.5)]);
        coreIn.unshift([s.cx + Math.cos(ang) * Math.max(4, s.rx - thick), s.cy + Math.sin(ang) * Math.max(3, s.ry - thick * 0.85)]);
      }
      pPoly(ctx, coreOut.concat(coreIn), s.hot ? '#ffe9a3' : '#ff9eb0');

      // Pure white-hot leading pixel edge
      for (let i = 2; i < steps - 1; i++) {
        const f = i / steps;
        const ang = lerp(s.a0, s.a1, f);
        px(ctx, s.cx + Math.cos(ang) * s.rx, s.cy + Math.sin(ang) * s.ry, '#ffffff');
      }
      ctx.restore();
    }

    // Golden-crimson butterfly parry ward
    _drawParryWard(ctx, strength, time, flash) {
      ctx.save();
      const x = 15, y = -23;
      const pulse = 1 + Math.sin(time * 24) * 0.08 + flash * 0.45;
      ctx.globalAlpha = clamp(strength * 0.88, 0, 1);
      // Curved golden guard arc
      const rx = 10 * pulse, ry = 17 * pulse;
      for (let i = -10; i <= 10; i++) {
        const a = (i / 10) * 1.1;
        const gx = x + Math.cos(a) * rx;
        const gy = y + Math.sin(a) * ry;
        pRect(ctx, gx - 1, gy, 2, 2, flash > 0.2 ? '#ffffff' : PAL.goldHi);
        px(ctx, gx - 2, gy, PAL.crimsonHi);
      }
      // Glowing butterfly crest in the center of the ward
      const w = Math.round(5 * pulse);
      pPoly(ctx, [[x, y], [x + w, y - w], [x + w + 2, y - 1], [x + 1, y + 1]], flash > 0.2 ? '#ffffff' : PAL.crimsonHi);
      pPoly(ctx, [[x, y], [x - w, y - w], [x - w - 2, y - 1], [x - 1, y + 1]], flash > 0.2 ? '#ffffff' : PAL.goldHi);
      pPoly(ctx, [[x, y + 1], [x + w - 1, y + w], [x + 1, y + 2]], PAL.gold);
      pPoly(ctx, [[x, y + 1], [x - w + 1, y + w], [x - 1, y + 2]], PAL.crimson);
      ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol) {
      const s = Math.round(size);
      pSeg(ctx, x - s, y, x + s, y, 0.7, haloCol);
      pSeg(ctx, x, y - s, x, y + s, 0.7, haloCol);
      pSeg(ctx, x - s * 0.55, y, x + s * 0.55, y, 0.7, coreCol);
      pSeg(ctx, x, y - s * 0.55, x, y + s * 0.55, 0.7, coreCol);
      pDisc(ctx, x, y, 1.5, '#ffffff');
    }

    _drawSlamTrail(ctx, alpha, time) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.85, 0, 1);
      const flick = Math.sin(time * 40) * 2;
      pPoly(ctx, [
        [0, 2],
        [-12 - flick, -26],
        [0, -48],
        [12 + flick, -26],
      ], '#c91635');
      pPoly(ctx, [
        [0, 0],
        [-5, -24],
        [0, -38],
        [5, -24],
      ], '#ffe4a1');
      ctx.restore();
    }
  }

  global.FeiyueRig = FeiyueRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_PAL = PAL;
})(window);
