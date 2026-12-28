/* ============================================================================
 * 绯月细胞 · Feiyue HD-Pixel Articulated Character Rig (r2 Rebuild)
 * 86px-tall sleek 4.5-head anime-gothic swordswoman on 180x180 crisp pixel buffer
 * - Hand-crafted pixel-cluster head (32x32) with 5 facial expressions,
 *   luminous ruby eyes, layered bangs, high bun & ornate red-gold butterfly hairpin
 * - GPU-fast 4-offset crisp 1px plum-ink outline (locked 60 FPS, zero face speckle!)
 * - Dual-strand layered ponytail physics (obsidian-brown + luminous scarlet inner silk)
 * - Sculpted ivory floral kimono, back obi bow, golden butterfly clasp, stockings & boots
 * ========================================================================== */
(function (global) {
  'use strict';

  const PAL = {
    ink:        '#190a14',
    hairDk:     '#240e18',
    hairMid:    '#3f1927',
    hairHi:     '#662b3d',
    hairSpec:   '#8f4255',
    crimDk:     '#7c0d24',
    crim:       '#cf1b39',
    crimHi:     '#ff4464',
    crimGlow:   '#ff92a8',
    ivory:      '#fff3e4',
    ivoryMid:   '#ebd0b9',
    ivoryShd:   '#bf9684',
    skin:       '#ffeae0',
    skinMid:    '#f2cbbd',
    skinShd:    '#d49f92',
    blush:      '#ff9aa8',
    obiDk:      '#230d19',
    obiMid:     '#471426',
    obiRed:     '#a91632',
    goldDk:     '#8c5119',
    gold:       '#e39e38',
    goldHi:     '#ffe48f',
    goldWhite:  '#fff8d6',
    sockDk:     '#23101d',
    sockMid:    '#3b1c2d',
    bootDk:     '#2c141d',
    bootHi:     '#4d2431',
    steelDk:    '#7e93a8',
    steel:      '#dceaf5',
    steelHi:    '#ffffff',
    scabDk:     '#7c0f24',
    scab:       '#c41a37',
    scabHi:     '#ed3954',
    flask:      '#ff3259',
    flaskHi:    '#ffa8ba',
  };

  const SPR_W = 180;
  const SPR_H = 180;
  const FOOT_X = 90;
  const FOOT_Y = 140;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // Crisp integer pixel drawing helpers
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
    const x0 = Math.round(cx), y0 = Math.round(cy), rr = r * r, ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr + 0.2) c.fillRect(x0 + dx, y0 + dy, 1, 1);
      }
    }
  }
  function pEllipse(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    const x0 = Math.round(cx), y0 = Math.round(cy), rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / Math.max(0.5, rx), ny = dy / Math.max(0.5, ry);
        if (nx * nx + ny * ny <= 1.02) c.fillRect(x0 + dx, y0 + dy, 1, 1);
      }
    }
  }
  function pLine(c, x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1), ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    c.fillStyle = col;
    while (true) {
      c.fillRect(ix1, iy1, 1, 1);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  // Tapered quadrilateral limb/ribbon helper (much sleeker than blobby circles!)
  function pTaper(c, x1, y1, w1, x2, y2, w2, col) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    pPoly(c, [
      [x1 + nx * w1, y1 + ny * w1],
      [x2 + nx * w2, y2 + ny * w2],
      [x2 - nx * w2, y2 - ny * w2],
      [x1 - nx * w1, y1 - ny * w1],
    ], col);
  }
  function pPoly(c, pts, col) {
    if (!pts || pts.length < 3) return;
    let minY = 9999, maxY = -9999;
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
        const x1 = pts[i][0], y1 = pts[i][1], x2 = pts[j][0], y2 = pts[j][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(x1 + ((sy - y1) * (x2 - x1)) / (y2 - y1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const a = Math.round(xs[k]), b = Math.round(xs[k + 1]);
        if (b >= a) c.fillRect(a, y, b - a + 1, 1);
      }
    }
  }
  // Crisp 5-petal crimson plum blossom motif
  function pBlossom(c, x, y, large) {
    const ix = Math.round(x), iy = Math.round(y);
    if (large) {
      pRect(c, ix - 1, iy - 2, 3, 1, PAL.crim);
      pRect(c, ix - 2, iy - 1, 5, 3, PAL.crim);
      pRect(c, ix - 1, iy + 2, 3, 1, PAL.crimDk);
      px(c, ix - 1, iy - 1, PAL.crimHi);
      px(c, ix + 1, iy - 1, PAL.crimHi);
      px(c, ix, iy, PAL.goldHi);
    } else {
      px(c, ix, iy - 1, PAL.crimHi);
      px(c, ix - 1, iy, PAL.crim);
      px(c, ix + 1, iy, PAL.crim);
      px(c, ix, iy + 1, PAL.crimDk);
      px(c, ix, iy, PAL.goldHi);
    }
  }

  // Smooth spring chain for dual-strand hair & obi ribbons
  class SilkChain {
    constructor(count, segLen, gravity, drag) {
      this.count = count;
      this.segLen = segLen;
      this.gravity = gravity;
      this.drag = drag;
      this.pts = Array.from({ length: count }, (_, i) => ({
        x: -i * segLen, y: i * segLen * 0.45, vx: 0, vy: 0,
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
    step(ax, ay, windX, windY, dt, time, phaseOff = 0) {
      const p0 = this.pts[0];
      p0.x = ax; p0.y = ay;
      const damp = Math.pow(this.drag, dt * 60);
      for (let i = 1; i < this.count; i++) {
        const p = this.pts[i];
        const wave = Math.sin(time * 6.5 - i * 0.72 + phaseOff) * (12 + i * 5.2);
        p.vx = (p.vx + (windX + wave * 0.32) * dt) * damp;
        p.vy = (p.vy + (this.gravity + windY + wave * 0.52) * dt) * damp;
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

  // Scaled hitboxes for 640x360 HD-pixel world (character ~86px tall)
  const ACTION_META = {
    idle:   { name: '待机呼吸 · IDLE',          dur: 1.50, loop: true },
    run:    { name: '疾跑前倾 · RUN',           dur: 0.54, loop: true },
    jump:   { name: '跃起二段跳 · JUMP',        dur: 0.92, loop: true },
    wall:   { name: '贴墙滑行 · WALL SLIDE',    dur: 0.60, loop: true },
    roll:   { name: '翻滚无敌 · ROLL (iFrame)', dur: 0.36, loop: false, iframe: [0.03, 0.78] },
    slash1: { name: '绯月斩Ⅰ · 拔刀横斩',        dur: 0.32, loop: false, hit: [0.24, 0.58], dmg: 26, crit: false, box: { x: 14, y: -62, w: 68, h: 42 } },
    slash2: { name: '绯月斩Ⅱ · 回身斜挑',        dur: 0.34, loop: false, hit: [0.24, 0.60], dmg: 32, crit: false, box: { x: 12, y: -76, w: 72, h: 58 } },
    slash3: { name: '绯月斩Ⅲ · 红月暴击重劈',    dur: 0.48, loop: false, hit: [0.36, 0.66], dmg: 68, crit: true,  box: { x: 10, y: -86, w: 84, h: 82 } },
    slam:   { name: '空中下砸 · 震地红莲',       dur: 0.55, loop: false, hit: [0.15, 0.85], dmg: 52, crit: true,  box: { x: -58, y: -38, w: 116, h: 44 } },
    parry:  { name: '红蝶弹反 · PARRY',         dur: 0.42, loop: false, parryWin: [0.06, 0.58], box: { x: 10, y: -72, w: 42, h: 64 } },
    iai:    { name: '红月居合 · 瞬步拔刀斩',     dur: 0.72, loop: false, hit: [0.28, 0.65], dmg: 85, crit: true,  box: { x: -24, y: -70, w: 140, h: 56 } },
    flask:  { name: '饮朱汐血瓶 · FLASK',        dur: 0.82, loop: false },
    hurt:   { name: '受击硬直 · HURT',          dur: 0.34, loop: false },
  };

  class FeiyueRig {
    constructor() {
      // Raw character canvas + silhouette canvas + final composited outlined sprite
      this.raw = document.createElement('canvas');
      this.raw.width = SPR_W; this.raw.height = SPR_H;
      this.rctx = this.raw.getContext('2d');
      this.rctx.imageSmoothingEnabled = false;

      this.sil = document.createElement('canvas');
      this.sil.width = SPR_W; this.sil.height = SPR_H;
      this.sctx = this.sil.getContext('2d');
      this.sctx.imageSmoothingEnabled = false;

      this.buf = document.createElement('canvas');
      this.buf.width = SPR_W; this.buf.height = SPR_H;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = false;

      // Dual-strand luxurious ponytail (upper dark-brown wave + lower crimson silk wave) + twin obi ribbons
      this.hairMain = new SilkChain(9, 5.4, 82, 0.85);
      this.hairCrim = new SilkChain(8, 5.6, 76, 0.83);
      this.ribbonA  = new SilkChain(6, 5.0, 92, 0.82);
      this.ribbonB  = new SilkChain(5, 4.6, 98, 0.80);
      this.inited = false;
      this.lastAx = 0;
      this.lastAy = 0;
    }

    // Evaluate sleek 86px-tall pose in right-facing local coords (feet at y=0, head crown at y≈-86)
    evalPose(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const vy = opts.vy || 0;
      const doubleJumpSpin = opts.doubleJumpSpin || 0;
      const parryFlash = opts.parryFlash || 0;

      const pose = {
        hipX: 0, hipY: -36,
        lean: 0.04,
        bodyRot: 0,
        squashX: 1, squashY: 1,
        headTilt: 0,
        eyeState: 'open', // 'open' | 'narrow' | 'flash' | 'close' | 'hurt'
        lKnee: [-6, -18], lFoot: [-9, 0],
        rKnee: [7, -18],  rFoot: [10, 0],
        bArm: 1.95, bFore: 1.55,
        fArm: 1.55, fFore: 2.35,
        drawn: false,
        swordAngle: -0.35,
        scabAngle: 2.66,
        skirtFlare: 0,
        smear: null,
        parryShield: 0,
        flaskAmt: 0,
        iaiFlash: 0,
        slamAura: 0,
        sheathGlow: 0,
      };

      if (action === 'idle') {
        const b = Math.sin(t * Math.PI * 2);
        pose.hipY = -36 + b * 1.2;
        pose.lean = 0.03 + b * 0.02;
        pose.headTilt = -0.02 + b * 0.025;
        pose.lFoot = [-9, 0];  pose.lKnee = [-7, -18];
        pose.rFoot = [9, 0];   pose.rKnee = [8, -18];
        // Graceful swordswoman stance: front hand resting softly near crimson katana hilt
        pose.fArm = 1.65 + b * 0.04;
        pose.fFore = 2.42 + b * 0.03;
        pose.bArm = 1.20 - b * 0.04;
        pose.bFore = 0.82;
        pose.scabAngle = 2.60 + b * 0.02;
      } else if (action === 'run') {
        const ph = t * Math.PI * 2;
        const st = Math.sin(ph);
        const liftL = Math.max(0, Math.cos(ph));
        const liftR = Math.max(0, -Math.cos(ph));
        const bob = -Math.abs(Math.sin(ph)) * 4.2;
        pose.hipY = -33 + bob;
        pose.hipX = 3;
        pose.lean = 0.34 + Math.sin(ph * 2) * 0.035;
        pose.headTilt = -0.15;
        pose.skirtFlare = 0.8;
        pose.lFoot = [-st * 19 - 2, -liftL * 11];
        pose.lKnee = [pose.lFoot[0] * 0.45 + 7, -17 - liftL * 6];
        pose.rFoot = [st * 19 - 2, -liftR * 11];
        pose.rKnee = [pose.rFoot[0] * 0.45 + 7, -17 - liftR * 6];
        pose.fArm = 2.15 + st * 0.55;
        pose.fFore = 1.50 + st * 0.35;
        pose.bArm = 1.15 - st * 0.65;
        pose.bFore = 0.50 - st * 0.35;
        pose.scabAngle = 2.94 + Math.sin(ph) * 0.07;
        pose.eyeState = 'narrow';
      } else if (action === 'jump') {
        const phase = opts.preview ? t : (vy < -40 ? 0.22 : vy > 50 ? 0.78 : 0.5);
        if (doubleJumpSpin > 0 || (opts.preview && t > 0.36 && t < 0.68)) {
          const sp = doubleJumpSpin > 0 ? (1 - doubleJumpSpin) : (t - 0.36) / 0.32;
          pose.bodyRot = sp * Math.PI * 2;
          pose.hipY = -38;
          pose.lean = 0.42;
          pose.lFoot = [-8, -12]; pose.lKnee = [4, -22];
          pose.rFoot = [8, -8];   pose.rKnee = [13, -21];
          pose.fArm = 2.5; pose.fFore = 1.35;
          pose.bArm = 0.7; pose.bFore = 0.2;
          pose.skirtFlare = 0.95;
        } else if (phase < 0.45) {
          pose.hipY = -39;
          pose.lean = 0.14;
          pose.squashX = 0.95; pose.squashY = 1.06;
          pose.lFoot = [-10, -2]; pose.lKnee = [-4, -18];
          pose.rFoot = [7, -11];  pose.rKnee = [13, -24];
          pose.fArm = 2.35; pose.fFore = 1.7;
          pose.bArm = -0.6; pose.bFore = -1.05;
          pose.skirtFlare = 0.5;
          pose.scabAngle = 2.86;
        } else {
          pose.hipY = -38;
          pose.lean = 0.06;
          pose.lFoot = [-8, -6]; pose.lKnee = [-4, -21];
          pose.rFoot = [9, -2];  pose.rKnee = [11, -18];
          pose.fArm = -0.5; pose.fFore = -0.9;
          pose.bArm = 2.4;  pose.bFore = 2.1;
          pose.skirtFlare = 0.9;
          pose.scabAngle = 2.42;
        }
      } else if (action === 'wall') {
        const s = Math.sin(t * Math.PI * 2);
        pose.hipX = 4;
        pose.hipY = -36 + s * 1;
        pose.lean = -0.14;
        pose.headTilt = 0.10;
        pose.lFoot = [9, -4];  pose.lKnee = [2, -19];
        pose.rFoot = [11, -16]; pose.rKnee = [2, -28];
        pose.fArm = -0.6; pose.fFore = -0.3;
        pose.bArm = 2.35; pose.bFore = 1.95;
        pose.scabAngle = 2.25;
        pose.eyeState = 'narrow';
      } else if (action === 'roll') {
        pose.hipY = -23 - Math.sin(t * Math.PI) * 5;
        pose.bodyRot = easeOut(t) * Math.PI * 2;
        pose.lean = 0.65;
        pose.lFoot = [-8, -9]; pose.lKnee = [4, -18];
        pose.rFoot = [6, -11]; pose.rKnee = [11, -20];
        pose.fArm = 2.4; pose.fFore = 1.1;
        pose.bArm = 2.1; pose.bFore = 0.8;
        pose.skirtFlare = 0.65;
        pose.eyeState = 'narrow';
      } else if (action === 'slash1') {
        pose.drawn = t > 0.12;
        pose.eyeState = t > 0.16 && t < 0.72 ? 'flash' : 'narrow';
        if (t < 0.22) {
          const k = smooth(t / 0.22);
          pose.hipX = lerp(0, -6, k);
          pose.hipY = lerp(-36, -31, k);
          pose.lean = lerp(0.04, 0.28, k);
          pose.lFoot = [-14, 0]; pose.lKnee = [-9, -15];
          pose.rFoot = [14, 0];  pose.rKnee = [15, -16];
          pose.fArm = lerp(1.8, 2.5, k);
          pose.fFore = lerp(2.2, 2.9, k);
          pose.swordAngle = 2.85;
        } else if (t < 0.56) {
          const k = easeOut((t - 0.22) / 0.34);
          pose.hipX = lerp(-4, 11, k);
          pose.hipY = -30.5;
          pose.lean = lerp(0.40, 0.28, k);
          pose.lFoot = [-17, 0]; pose.lKnee = [-9, -15];
          pose.rFoot = [18, 0];  pose.rKnee = [19, -15];
          pose.fArm = lerp(-0.55, 0.15, k);
          pose.fFore = lerp(-0.25, 0.08, k);
          pose.bArm = 2.45; pose.bFore = 2.0;
          pose.swordAngle = lerp(-0.62, 0.20, k);
          pose.skirtFlare = 0.9;
          pose.smear = { alpha: 1 - k * 0.72, cx: 22, cy: -42, rx: 60, ry: 20, a0: -1.18, a1: 0.74, hot: false };
        } else {
          const k = smooth((t - 0.56) / 0.44);
          pose.hipX = lerp(11, 2, k);
          pose.hipY = lerp(-30.5, -36, k);
          pose.lean = lerp(0.28, 0.06, k);
          pose.lFoot = [lerp(-17, -9, k), 0]; pose.lKnee = [-7, -18];
          pose.rFoot = [lerp(18, 9, k), 0];   pose.rKnee = [11, -18];
          pose.fArm = lerp(0.15, 0.9, k);
          pose.fFore = lerp(0.08, 0.55, k);
          pose.swordAngle = lerp(0.20, 0.50, k);
          if (t > 0.84) pose.sheathGlow = (t - 0.84) / 0.16;
        }
      } else if (action === 'slash2') {
        pose.drawn = true;
        pose.eyeState = t > 0.18 && t < 0.68 ? 'flash' : 'narrow';
        if (t < 0.22) {
          const k = smooth(t / 0.22);
          pose.hipX = lerp(4, -4, k);
          pose.hipY = lerp(-32, -29, k);
          pose.lean = 0.34;
          pose.lFoot = [-15, 0]; pose.lKnee = [-8, -14];
          pose.rFoot = [15, 0];  pose.rKnee = [17, -14];
          pose.fArm = lerp(0.7, 1.35, k);
          pose.fFore = lerp(0.9, 1.05, k);
          pose.swordAngle = 0.95;
        } else if (t < 0.60) {
          const k = easeOut((t - 0.22) / 0.38);
          pose.hipX = lerp(-4, 9, k);
          pose.hipY = lerp(-29, -40, k);
          pose.lean = lerp(0.30, -0.06, k);
          pose.lFoot = [-14, 0]; pose.lKnee = [-8, -18];
          pose.rFoot = [17, -2]; pose.rKnee = [17, -19];
          pose.fArm = lerp(0.9, -1.22, k);
          pose.fFore = lerp(0.7, -1.12, k);
          pose.bArm = 2.2; pose.bFore = 1.75;
          pose.swordAngle = lerp(0.95, -1.42, k);
          pose.skirtFlare = 1.0;
          pose.smear = { alpha: 1 - k * 0.70, cx: 22, cy: -46, rx: 60, ry: 40, a0: 0.95, a1: -1.55, hot: false };
        } else {
          const k = smooth((t - 0.60) / 0.40);
          pose.hipX = lerp(9, 2, k);
          pose.hipY = lerp(-40, -36, k);
          pose.lean = lerp(-0.06, 0.05, k);
          pose.lFoot = [-9, 0]; pose.lKnee = [-7, -18];
          pose.rFoot = [10, 0]; pose.rKnee = [9, -18];
          pose.fArm = lerp(-1.22, -0.25, k);
          pose.fFore = lerp(-1.12, -0.1, k);
          pose.swordAngle = lerp(-1.42, -0.55, k);
        }
      } else if (action === 'slash3') {
        pose.drawn = true;
        pose.eyeState = t > 0.12 && t < 0.78 ? 'flash' : 'narrow';
        if (t < 0.34) {
          const k = easeInOut(t / 0.34);
          pose.hipX = lerp(0, -8, k);
          pose.hipY = lerp(-36, -42, k);
          pose.lean = lerp(0.04, -0.22, k);
          pose.lFoot = [-13, 0]; pose.lKnee = [-8, -19];
          pose.rFoot = [10, -4 * k]; pose.rKnee = [12, -21];
          pose.fArm = lerp(-0.4, -2.02, k);
          pose.fFore = lerp(-0.4, -2.32, k);
          pose.bArm = lerp(0.5, -1.88, k);
          pose.bFore = lerp(0.4, -2.12, k);
          pose.swordAngle = lerp(-0.6, -2.52, k);
          pose.iaiFlash = Math.sin(k * Math.PI);
          pose.skirtFlare = 0.7;
        } else if (t < 0.64) {
          const k = easeOut((t - 0.34) / 0.30);
          pose.hipX = lerp(-8, 16, k);
          pose.hipY = lerp(-42, -27, k);
          pose.lean = lerp(-0.22, 0.48, k);
          pose.lFoot = [-20, 0]; pose.lKnee = [-11, -14];
          pose.rFoot = [21, 0];  pose.rKnee = [21, -14];
          pose.fArm = lerp(-1.75, 0.50, k);
          pose.fFore = lerp(-1.55, 0.38, k);
          pose.bArm = lerp(-1.55, 0.68, k);
          pose.bFore = lerp(-1.35, 0.52, k);
          pose.swordAngle = lerp(-2.3, 0.38, k);
          pose.skirtFlare = 1.15;
          pose.smear = { alpha: 1 - k * 0.62, cx: 22, cy: -42, rx: 72, ry: 54, a0: -2.25, a1: 0.78, hot: true };
        } else {
          const k = smooth((t - 0.64) / 0.36);
          pose.hipX = lerp(16, 2, k);
          pose.hipY = lerp(-27, -36, k);
          pose.lean = lerp(0.48, 0.06, k);
          pose.lFoot = [lerp(-20, -9, k), 0]; pose.lKnee = [-7, -18];
          pose.rFoot = [lerp(21, 9, k), 0];   pose.rKnee = [11, -18];
          pose.fArm = lerp(0.50, 1.35, k);
          pose.fFore = lerp(0.38, 0.95, k);
          pose.swordAngle = lerp(0.38, 0.62, k);
          if (t > 0.80) pose.sheathGlow = (t - 0.80) / 0.20;
        }
      } else if (action === 'slam') {
        pose.drawn = true;
        pose.eyeState = 'flash';
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          pose.hipY = opts.preview ? lerp(-66, -28, easeOut(t / 0.42)) : -39;
          pose.lean = 0.22;
          pose.lFoot = [-9, -10]; pose.lKnee = [-4, -24];
          pose.rFoot = [8, -8];   pose.rKnee = [12, -23];
          pose.fArm = 1.25; pose.fFore = 1.45;
          pose.bArm = 1.45; pose.bFore = 1.55;
          pose.swordAngle = 1.55;
          pose.slamAura = 1;
          pose.skirtFlare = 0.95;
        } else {
          const k = opts.preview ? smooth((t - 0.42) / 0.58) : easeOut(t);
          pose.hipY = lerp(-24, -33, k);
          pose.lean = lerp(0.46, 0.14, k);
          pose.squashX = lerp(1.12, 1, k);
          pose.squashY = lerp(0.89, 1, k);
          pose.lFoot = [-18, 0]; pose.lKnee = [-10, -13];
          pose.rFoot = [19, 0];  pose.rKnee = [17, -13];
          pose.fArm = 1.15; pose.fFore = 1.35;
          pose.swordAngle = 1.48;
          pose.slamAura = Math.max(0, 1 - k * 1.4);
          pose.skirtFlare = lerp(1.2, 0.3, k);
        }
      } else if (action === 'parry') {
        pose.drawn = true;
        pose.eyeState = 'flash';
        const k = t < 0.2 ? easeOut(t / 0.2) : 1 - smooth((t - 0.62) / 0.38);
        pose.hipX = -4 * k;
        pose.hipY = -33;
        pose.lean = -0.08 * k;
        pose.lFoot = [-15, 0]; pose.lKnee = [-9, -16];
        pose.rFoot = [15, 0];  pose.rKnee = [15, -16];
        pose.fArm = -0.35; pose.fFore = -0.85;
        pose.bArm = 0.25;  pose.bFore = -0.25;
        pose.swordAngle = -1.42 + parryFlash * 0.28;
        pose.parryShield = clamp(k + parryFlash * 0.85, 0, 1.5);
        pose.skirtFlare = 0.55;
      } else if (action === 'iai') {
        pose.eyeState = 'flash';
        if (t < 0.28) {
          const k = easeInOut(t / 0.28);
          pose.drawn = false;
          pose.hipX = -7 * k;
          pose.hipY = lerp(-36, -26, k);
          pose.lean = lerp(0.04, 0.52, k);
          pose.lFoot = [-17, 0]; pose.lKnee = [-9, -13];
          pose.rFoot = [17, 0];  pose.rKnee = [19, -13];
          pose.fArm = 1.95; pose.fFore = 2.65;
          pose.bArm = 1.65; pose.bFore = 2.25;
          pose.scabAngle = 2.96;
          pose.iaiFlash = k;
        } else if (t < 0.58) {
          const k = easeOut((t - 0.28) / 0.30);
          pose.drawn = true;
          pose.hipX = opts.preview ? lerp(-7, 24, k) : 12;
          pose.hipY = -28;
          pose.lean = 0.54;
          pose.lFoot = [-20, 0]; pose.lKnee = [-10, -14];
          pose.rFoot = [21, -2]; pose.rKnee = [21, -15];
          pose.fArm = -0.15; pose.fFore = -0.05;
          pose.bArm = 2.65;  pose.bFore = 2.35;
          pose.swordAngle = -0.06;
          pose.skirtFlare = 1.15;
          pose.smear = { alpha: 1 - k * 0.52, cx: 8, cy: -42, rx: 84, ry: 22, a0: -0.9, a1: 0.55, hot: true };
        } else {
          const k = smooth((t - 0.58) / 0.42);
          pose.drawn = k < 0.45;
          pose.hipX = opts.preview ? lerp(24, 4, k) : lerp(12, 0, k);
          pose.hipY = lerp(-28, -36, k);
          pose.lean = lerp(0.54, 0.03, k);
          pose.lFoot = [-9, 0]; pose.lKnee = [-7, -18];
          pose.rFoot = [9, 0];  pose.rKnee = [9, -18];
          pose.fArm = lerp(0.4, 1.72, k);
          pose.fFore = lerp(0.2, 2.42, k);
          pose.swordAngle = 2.65;
          pose.sheathGlow = Math.sin(clamp((k - 0.3) / 0.55, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        const drink = Math.sin(clamp((t - 0.14) / 0.66, 0, 1) * Math.PI);
        pose.hipY = -36 + drink * 1.2;
        pose.lean = -0.09 * drink;
        pose.headTilt = -0.20 * drink;
        pose.eyeState = drink > 0.35 ? 'close' : 'open';
        pose.fArm = lerp(1.2, -0.92, drink);
        pose.fFore = lerp(0.7, -2.02, drink);
        pose.bArm = 1.5; pose.bFore = 1.1;
        pose.flaskAmt = drink;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        pose.hipX = -9 * k;
        pose.hipY = -34 - k * 5;
        pose.lean = -0.38 * k;
        pose.headTilt = -0.26 * k;
        pose.eyeState = 'hurt';
        pose.lFoot = [-12, -3 * k]; pose.lKnee = [-6, -17];
        pose.rFoot = [11, -2 * k];  pose.rKnee = [11, -17];
        pose.fArm = -0.85; pose.fFore = -1.25;
        pose.bArm = 2.55;  pose.bFore = 2.15;
        pose.skirtFlare = 0.85;
      }

      return pose;
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time) {
      const pose = this.evalPose(action, u, { vy });
      const sx = pose.hipX * facing;
      const shX = worldX + sx + Math.sin(pose.lean) * 24 * facing;
      const shY = worldY + pose.hipY - Math.cos(pose.lean) * 24;
      const bunX = shX - 9 * facing;
      const bunY = shY - 19;
      const obiX = worldX + sx - 7 * facing;
      const obiY = worldY + pose.hipY - 3;

      if (!this.inited || Math.hypot(bunX - this.lastAx, bunY - this.lastAy) > 120) {
        this.hairMain.reset(bunX, bunY, facing);
        this.hairCrim.reset(bunX - 2 * facing, bunY + 4, facing);
        this.ribbonA.reset(obiX, obiY, facing);
        this.ribbonB.reset(obiX - 2 * facing, obiY + 2, facing);
        this.inited = true;
      }
      this.lastAx = bunX; this.lastAy = bunY;

      const wx = -facing * 42 - vx * 0.45;
      const wy = -vy * 0.22 - 6;
      this.hairMain.step(bunX, bunY, wx, wy, dt, time, 0);
      this.hairCrim.step(bunX - 2 * facing, bunY + 4, wx * 1.12, wy + 4, dt, time, 1.3);
      this.ribbonA.step(obiX, obiY, wx * 1.25, wy * 0.8, dt, time, 0.6);
      this.ribbonB.step(obiX - 2 * facing, obiY + 2, wx * 1.05, wy * 0.9, dt, time, 2.2);
    }

    draw(ctx, worldX, worldY, facing, action, u, opts = {}) {
      const pose = this.evalPose(action, u, opts);
      const rc = this.rctx;
      rc.clearRect(0, 0, SPR_W, SPR_H);

      rc.save();
      rc.translate(FOOT_X, FOOT_Y);
      if (pose.bodyRot) {
        rc.translate(pose.hipX, pose.hipY - 8);
        rc.rotate(pose.bodyRot);
        rc.translate(-pose.hipX, -(pose.hipY - 8));
      }
      if (pose.squashX !== 1 || pose.squashY !== 1) {
        rc.scale(pose.squashX, pose.squashY);
      }

      const hx = pose.hipX, hy = pose.hipY;
      const shX = hx + Math.sin(pose.lean) * 23;
      const shY = hy - Math.cos(pose.lean) * 23;
      const headX = shX + Math.sin(pose.lean + pose.headTilt) * 12;
      const headY = shY - Math.cos(pose.lean + pose.headTilt) * 12;
      const rim = opts.rimLight !== false;

      // 1) Dual-Strand Billowing Ponytail (dark obsidian-brown wave + luminous scarlet inner waterfall)
      this._drawHairChains(rc, worldX, worldY, facing, pose.bodyRot, headX - 8, headY - 7, rim);

      // 2) Flowing Back Obi Bow & Twin Red-Gold Ribbons
      this._drawObiBackAndRibbons(rc, worldX, worldY, facing, pose.bodyRot, hx - 7, hy - 3);

      // 3) Back Arm & Wide Furisode Sleeve
      const bElbX = shX - 4 + Math.cos(pose.bArm) * 11;
      const bElbY = shY + 2 + Math.sin(pose.bArm) * 11;
      const bHndX = bElbX + Math.cos(pose.bFore) * 10;
      const bHndY = bElbY + Math.sin(pose.bFore) * 10;
      this._drawSleeveArm(rc, shX - 4, shY + 2, bElbX, bElbY, bHndX, bHndY, true, pose.skirtFlare, rim);

      // 4) Back Leg (sleek thigh + dark plum stocking + crimson-trimmed gold-buckle boot)
      this._drawLeg(rc, hx - 3, hy + 2, pose.lKnee[0], pose.lKnee[1], pose.lFoot[0], pose.lFoot[1], true);

      // 5) Graceful Layered Battle Kimono Skirt (red lining + ivory floral split panels)
      this._drawSkirt(rc, hx, hy, pose.lean, pose.lFoot[0], pose.rFoot[0], pose.skirtFlare, rim);

      // 6) Front Leg (properly tucked cleanly inside the split kimono!)
      this._drawLeg(rc, hx + 3, hy + 2, pose.rKnee[0], pose.rKnee[1], pose.rFoot[0], pose.rFoot[1], false);

      // 7) Sculpted Torso Bodice (off-shoulder ivory kimono + red crossover collar + ornate obi + golden butterfly clasp)
      this._drawTorso(rc, hx, hy, shX, shY, rim);

      // 8) Crimson Scabbard at Waist (full with gold hilt when sheathed, empty sheath when drawn)
      this._drawScabbard(rc, hx - 2, hy - 2, pose.scabAngle, !pose.drawn);

      // 9) Hand-Crafted 32x32 HD-Pixel Head (pretty anime face, ruby eyes, bangs, bun, ornate butterfly hairpin!)
      this._drawHead(rc, headX, headY, pose.eyeState, opts.time || 0, rim);

      // 10) Drawn Katana (gleaming silver curved blade + glowing crimson fuller + ornate gold tsuba)
      const fElbX = shX + 3 + Math.cos(pose.fArm) * 11;
      const fElbY = shY + 2 + Math.sin(pose.fArm) * 11;
      const fHndX = fElbX + Math.cos(pose.fFore) * 10;
      const fHndY = fElbY + Math.sin(pose.fFore) * 10;
      if (pose.drawn) {
        this._drawKatana(rc, fHndX, fHndY, pose.swordAngle, action === 'slash3' || action === 'iai' || action === 'slam');
      }

      // 11) Front Arm & Wide Ivory Floral Furisode Sleeve (plus Crimson Flask if drinking)
      this._drawSleeveArm(rc, shX + 3, shY + 2, fElbX, fElbY, fHndX, fHndY, false, pose.skirtFlare, rim);
      if (pose.flaskAmt > 0.05) {
        pRect(rc, fHndX - 2, fHndY - 6, 5, 7, PAL.flask);
        pRect(rc, fHndX - 1, fHndY - 5, 2, 4, PAL.flaskHi);
        pRect(rc, fHndX - 1, fHndY - 8, 3, 2, PAL.goldHi);
      }

      rc.restore();

      // 12) Ultra-fast GPU 1px plum-ink pixel outline (zero face noise, locked 60 FPS!)
      this._composeOutlinedSprite(opts.hurtFlash || 0, opts.parryFlash || 0);

      // Blit onto stage canvas
      const drawX = Math.round(worldX), drawY = Math.round(worldY);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(drawX, drawY);
      ctx.scale(facing, 1);
      ctx.drawImage(this.buf, -FOOT_X, -FOOT_Y);

      // 13) Glowing Pixel VFX overlays (multi-layer crimson crescent smears, parry butterfly ward, glints)
      if (pose.smear) this._drawSlashSmear(ctx, pose.smear);
      if (pose.parryShield > 0.05) this._drawParryWard(ctx, pose.parryShield, opts.time || 0, opts.parryFlash || 0);
      if (pose.iaiFlash > 0.05) this._drawGlintStar(ctx, hx - 9, hy - 4, 8 + pose.iaiFlash * 14, PAL.goldWhite, PAL.crimHi);
      if (pose.sheathGlow > 0.05) this._drawGlintStar(ctx, hx - 9, hy - 3, 7 + pose.sheathGlow * 16, '#ffffff', PAL.goldHi);
      if (pose.slamAura > 0.05) this._drawSlamTrail(ctx, pose.slamAura, opts.time || 0);

      ctx.restore();

      return { pose, spriteCanvas: this.buf, footX: FOOT_X, footY: FOOT_Y };
    }

    _composeOutlinedSprite(hurtFlash, parryFlash) {
      const sc = this.sctx, bc = this.bctx;
      // Build solid dark-plum silhouette in 2 GPU ops
      sc.globalCompositeOperation = 'source-over';
      sc.clearRect(0, 0, SPR_W, SPR_H);
      sc.drawImage(this.raw, 0, 0);
      sc.globalCompositeOperation = 'source-in';
      sc.fillStyle = PAL.ink;
      sc.fillRect(0, 0, SPR_W, SPR_H);

      // Blit 4-neighbor 1px crisp pixel outline + sprite core
      bc.globalCompositeOperation = 'source-over';
      bc.clearRect(0, 0, SPR_W, SPR_H);
      bc.drawImage(this.sil, -1, 0);
      bc.drawImage(this.sil, 1, 0);
      bc.drawImage(this.sil, 0, -1);
      bc.drawImage(this.sil, 0, 1);
      bc.drawImage(this.raw, 0, 0);

      // Hurt / Parry additive tint only over opaque character pixels
      if (hurtFlash > 0.05 || parryFlash > 0.05) {
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = parryFlash > hurtFlash ? 'rgba(255, 228, 138, ' + (parryFlash * 0.55) + ')' : 'rgba(255, 110, 128, ' + (hurtFlash * 0.65) + ')';
        bc.fillRect(0, 0, SPR_W, SPR_H);
        bc.globalCompositeOperation = 'source-over';
      }
    }

    _mapChain(chain, worldX, worldY, facing, bodyRot, fx, fy) {
      return chain.pts.map((p, i) => bodyRot
        ? { x: fx - i * 4.8, y: fy + i * 2.2 }
        : { x: (p.x - worldX) * facing, y: p.y - worldY }
      );
    }

    _drawHairChains(c, worldX, worldY, facing, bodyRot, fx, fy, rim) {
      const crimPts = this._mapChain(this.hairCrim, worldX, worldY, facing, bodyRot, fx - 2, fy + 4);
      const mainPts = this._mapChain(this.hairMain, worldX, worldY, facing, bodyRot, fx, fy);

      // Lower luminous crimson silk cascade
      for (let i = 0; i < crimPts.length - 1; i++) {
        const a = crimPts[i], b = crimPts[i + 1];
        const w1 = lerp(4.2, 1.3, i / (crimPts.length - 1));
        const w2 = lerp(4.2, 0.8, (i + 1) / (crimPts.length - 1));
        pTaper(c, a.x, a.y, w1, b.x, b.y, w2, i < 2 ? PAL.crimDk : PAL.crim);
        pTaper(c, a.x, a.y - 0.8, w1 * 0.45, b.x, b.y - 0.8, w2 * 0.45, PAL.crimHi);
      }

      // Upper lush dark-espresso ponytail with subtle top rim sheen
      for (let i = 0; i < mainPts.length - 1; i++) {
        const a = mainPts[i], b = mainPts[i + 1];
        const w1 = lerp(5.4, 1.6, i / (mainPts.length - 1));
        const w2 = lerp(5.4, 0.9, (i + 1) / (mainPts.length - 1));
        pTaper(c, a.x, a.y, w1, b.x, b.y, w2, i < 3 ? PAL.hairDk : PAL.hairMid);
        // Sculpted crimson streak woven mid-strand
        if (i >= 2) {
          pLine(c, a.x, a.y + 1.8, b.x, b.y + 1.8, PAL.crimHi);
        }
        // Crisp red-moon top rim highlight along hair crown!
        if (rim && i < 6) {
          pLine(c, a.x, a.y - w1 + 0.8, b.x, b.y - w2 + 0.8, i < 3 ? PAL.crimHi : PAL.hairSpec);
        }
      }
    }

    _drawObiBackAndRibbons(c, worldX, worldY, facing, bodyRot, bx, by) {
      // Flowing twin red-gold waist ribbons
      const rB = this._mapChain(this.ribbonB, worldX, worldY, facing, bodyRot, bx - 2, by + 2);
      const rA = this._mapChain(this.ribbonA, worldX, worldY, facing, bodyRot, bx, by);
      for (const [pts, col, hi] of [[rB, PAL.crimDk, PAL.crim], [rA, PAL.crim, PAL.crimHi]]) {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          pTaper(c, a.x, a.y, lerp(2.2, 1.1, i / pts.length), b.x, b.y, lerp(2.0, 0.8, (i + 1) / pts.length), col);
          pLine(c, a.x, a.y - 0.5, b.x, b.y - 0.5, hi);
        }
        const end = pts[pts.length - 1];
        pRect(c, end.x - 1, end.y, 3, 2, PAL.goldHi);
        px(c, end.x, end.y + 2, PAL.crimHi);
      }

      // Sculpted ornate kimono back obi bow (和服背后大蝴蝶结!)
      pPoly(c, [[bx - 2, by - 2], [bx - 11, by - 7], [bx - 12, by + 1], [bx - 4, by + 2]], PAL.obiRed);
      pPoly(c, [[bx - 3, by - 1], [bx - 10, by - 5], [bx - 10, by - 1], [bx - 4, by]], PAL.crimHi);
      pPoly(c, [[bx - 2, by + 1], [bx - 10, by + 3], [bx - 8, by + 9], [bx - 2, by + 4]], PAL.obiMid);
      pRect(c, bx - 4, by - 2, 3, 4, PAL.gold);
      px(c, bx - 3, by - 1, PAL.goldHi);
    }

    _drawLeg(c, hx, hy, kx, ky, fx, fy, isBack) {
      // Fair upper thigh peek
      pTaper(c, hx, hy, 3.2, kx, ky, 2.6, isBack ? PAL.skinShd : PAL.skin);
      // Sleek dark-plum thigh-high stocking
      const midX = lerp(hx, kx, 0.58), midY = lerp(hy, ky, 0.58);
      pTaper(c, midX, midY, 2.8, kx, ky, 2.5, isBack ? PAL.sockDk : PAL.sockMid);
      // Crimson top garter accent
      pLine(c, midX - 2, midY, midX + 2, midY, PAL.crim);
      // Graceful slender calf & dark battle boot
      pTaper(c, kx, ky, 2.5, fx, fy - 3, 2.1, isBack ? PAL.bootDk : PAL.bootHi);
      // Boot foot & crimson-gold ankle cuff
      pPoly(c, [
        [fx - 2.5, fy - 4],
        [fx + 3.5, fy - 3.5],
        [fx + 6.5, fy],
        [fx - 3, fy],
      ], isBack ? PAL.bootDk : PAL.bootHi);
      pLine(c, fx - 2, fy - 5, fx + 2.5, fy - 5, PAL.crim);
      pRect(c, fx + 1, fy - 3, 2, 1, isBack ? PAL.goldDk : PAL.goldHi);
    }

    _drawSkirt(c, hx, hy, lean, lx, rx, flare, rim) {
      const spread = 12 + Math.abs(rx - lx) * 0.28 + flare * 7.5;
      const backX = hx - spread * 0.92 - lean * 6;
      const frontX = hx + spread * 0.72;
      const hemY = hy + 21 - flare * 2.5;

      // Deep crimson inner lining visible beneath split kimono
      pPoly(c, [
        [hx - 7, hy + 2],
        [hx + 7, hy + 2],
        [frontX - 1, hemY + 2],
        [backX + 2, hemY + 2],
      ], PAL.crimDk);
      pPoly(c, [
        [hx - 3, hy + 4],
        [hx + 4, hy + 4],
        [hx + 5, hemY + 2],
        [hx - 4, hemY + 2],
      ], PAL.crim);

      // Shaded rear ivory kimono skirt fold
      pPoly(c, [
        [hx - 7.5, hy + 1],
        [hx - 0.5, hy + 1],
        [hx - 2.5, hemY],
        [backX, hemY - 1],
      ], PAL.ivoryMid);
      // Fold shadow line
      pLine(c, hx - 4, hy + 3, backX + 5, hemY - 2, PAL.ivoryShd);

      // Bright front ivory floral kimono skirt panel
      pPoly(c, [
        [hx + 0.5, hy + 1],
        [hx + 7.5, hy + 1],
        [frontX, hemY],
        [hx + 2, hemY + 1],
      ], PAL.ivory);
      // Soft ivory silk shadow fold
      pLine(c, hx + 3.5, hy + 3, hx + 6.5, hemY - 1, PAL.ivoryMid);

      // Crimson-and-gold embroidered skirt border
      pLine(c, backX, hemY - 1, hx - 2.5, hemY, PAL.crim);
      pLine(c, backX + 1, hemY - 2, hx - 2.5, hemY - 1, PAL.gold);
      pLine(c, hx + 2, hemY + 1, frontX, hemY, PAL.crim);
      pLine(c, hx + 2, hemY, frontX - 1, hemY - 1, PAL.gold);
      pLine(c, hx + 0.5, hy + 2, hx + 2, hemY + 1, PAL.crimDk);

      // Crisp 5-petal crimson plum blossoms on ivory kimono
      pBlossom(c, lerp(hx + 2, frontX, 0.52), hemY - 6, true);
      pBlossom(c, lerp(backX, hx - 2, 0.45), hemY - 7, false);
      if (rim) {
        pLine(c, hx + 7.5, hy + 2, frontX, hemY - 1, '#fffaf0');
      }
    }

    _drawTorso(c, hx, hy, shX, shY, rim) {
      // Graceful slender waist & kimono bodice
      pPoly(c, [
        [shX - 6.5, shY],
        [shX + 6.8, shY],
        [hx + 6.2, hy + 2],
        [hx - 6.2, hy + 2],
      ], PAL.ivory);
      // Shaded back side of bodice
      pPoly(c, [
        [shX - 6.5, shY],
        [shX - 0.5, shY],
        [hx - 1.2, hy + 2],
        [hx - 6.2, hy + 2],
      ], PAL.ivoryMid);

      // Elegant off-shoulder warm ivory collarbone/neckline (matching portrait-hero!)
      pPoly(c, [
        [shX - 3.5, shY - 2],
        [shX + 4.8, shY - 2],
        [shX + 3.5, shY + 4],
        [shX - 1.5, shY + 3.5],
      ], PAL.skin);
      pLine(c, shX - 2, shY - 1, shX + 3, shY - 1, PAL.skinMid);

      // Crimson crossover kimono V-lapel & gold trim
      pLine(c, shX - 3.2, shY + 1, hx + 2.5, hy - 6, PAL.crim);
      pLine(c, shX - 2.2, shY + 1, hx + 3.5, hy - 6, PAL.crimHi);
      pLine(c, shX + 5.2, shY + 1, hx + 1.0, hy - 5, PAL.crimDk);
      pBlossom(c, shX + 3.5, shY + 7, false);

      // Ornate Obsidian-Crimson Obi Belt wrapping slender waist
      pPoly(c, [
        [hx - 6.8, hy - 6.5],
        [hx + 6.8, hy - 6.5],
        [hx + 6.6, hy + 2.2],
        [hx - 6.6, hy + 2.2],
      ], PAL.obiDk);
      pLine(c, hx - 6.5, hy - 5.5, hx + 6.5, hy - 5.5, PAL.obiRed);
      pLine(c, hx - 6.5, hy - 4.5, hx + 6.5, hy - 4.5, PAL.gold);
      pLine(c, hx - 6.4, hy + 1.2, hx + 6.4, hy + 1.2, PAL.crim);

      // Ornate Golden Butterfly Obi Clasp (7x5px!) + hanging red front tassel
      const cx = Math.round(hx + 2), cy = Math.round(hy - 2);
      pRect(c, cx - 3, cy - 2, 2, 2, PAL.goldHi);
      pRect(c, cx + 2, cy - 2, 2, 2, PAL.goldHi);
      pRect(c, cx - 2, cy + 1, 2, 1, PAL.gold);
      pRect(c, cx + 1, cy + 1, 2, 1, PAL.gold);
      pRect(c, cx - 1, cy - 1, 3, 2, PAL.goldWhite);
      px(c, cx, cy, PAL.crimHi);
      // Red silk obijime tassel hanging cleanly from clasp
      pLine(c, cx, cy + 2, cx - 1, cy + 8, PAL.crim);
      pLine(c, cx + 1, cy + 2, cx + 1, cy + 7, PAL.crimHi);
      px(c, cx - 1, cy + 8, PAL.goldHi);

      if (rim) pLine(c, shX + 6.5, shY, hx + 6.2, hy - 6, '#fff8ed');
    }

    _drawSleeveArm(c, sx, sy, ex, ey, hx, hy, isBack, flare, rim) {
      const colMain = isBack ? PAL.ivoryShd : PAL.ivory;
      const colShd  = isBack ? '#9e7668' : PAL.ivoryMid;
      const colTrim = isBack ? PAL.crimDk : PAL.crim;
      // Graceful sweeping wide furisode kimono sleeve
      const drapeX = ex - 5 - flare * 4.5;
      const drapeY = ey + 10.5 - flare * 2.4;
      pPoly(c, [
        [sx, sy - 2],
        [hx, hy - 2],
        [hx - 1.5, hy + 3.5],
        [drapeX, drapeY],
        [sx - 3, sy + 5],
      ], colMain);
      // Inner crimson silk cuff & shadow fold
      pLine(c, sx - 1, sy + 3, drapeX + 1, drapeY - 1, colShd);
      pLine(c, hx - 1.5, hy + 3.5, drapeX, drapeY, colTrim);
      pLine(c, hx, hy - 2, hx - 1.5, hy + 3.5, colTrim);
      if (!isBack) {
        pLine(c, hx - 2, hy + 2.5, drapeX + 1, drapeY - 1, PAL.gold);
        pBlossom(c, lerp(ex, drapeX, 0.48), lerp(ey, drapeY, 0.48), false);
        if (rim) pLine(c, sx, sy - 2, hx, hy - 2, '#fffaf2');
      }
      // Slender fair hand
      pDisc(c, hx, hy, 2.0, isBack ? PAL.skinShd : PAL.skin);
      if (!isBack) px(c, hx + 1, hy - 1, '#fff6f0');
    }

    _drawScabbard(c, x, y, angle, withHilt) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const nx = -dy, ny = dx;
      const x1 = x + dx * 30, y1 = y + dy * 30;
      pTaper(c, x, y, 1.8, x1, y1, 1.4, PAL.scab);
      pLine(c, x + nx * 0.7, y + ny * 0.7, x1 + nx * 0.6, y1 + ny * 0.6, PAL.scabHi);
      // Ornate gold kojiri tip & bands
      pTaper(c, x1 - dx * 3.5, y1 - dy * 3.5, 1.6, x1, y1, 1.4, PAL.goldHi);
      pLine(c, x + dx * 8 + nx * 1.6, y + dy * 8 + ny * 1.6, x + dx * 8 - nx * 1.6, y + dy * 8 - ny * 1.6, PAL.goldHi);
      pLine(c, x + dx * 11 + nx * 1.5, y + dy * 11 + ny * 1.5, x + dx * 11 - nx * 1.5, y + dy * 11 - ny * 1.5, PAL.gold);
      if (withHilt) {
        const hx = x - dx * 11, hy = y - dy * 11;
        pTaper(c, x, y, 1.4, hx, hy, 1.3, PAL.crimDk);
        // Diamond hilt wrap accents
        for (let k = 2; k <= 9; k += 3) px(c, x - dx * k, y - dy * k, PAL.crimHi);
        // Ornate golden tsuba & pommel
        pTaper(c, x + nx * 3.2, y + ny * 3.2, 1.0, x - nx * 3.2, y - ny * 3.2, 1.0, PAL.goldHi);
        pDisc(c, hx, hy, 1.4, PAL.goldHi);
      }
    }

    _drawKatana(c, hx, hy, angle, empowered) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const nx = -dy, ny = dx;
      // Red-diamond-wrapped tsuka handle behind hand
      pTaper(c, hx - dx * 10, hy - dy * 10, 1.3, hx + dx * 2, hy + dy * 2, 1.4, PAL.crimDk);
      for (let k = 2; k <= 8; k += 3) px(c, hx - dx * k, hy - dy * k, PAL.crimHi);
      pDisc(c, hx - dx * 10, hy - dy * 10, 1.4, PAL.goldHi);
      // Golden tsuba crossguard
      pTaper(c, hx + dx * 2.5 + nx * 3.8, hy + dy * 2.5 + ny * 3.8, 1.0, hx + dx * 2.5 - nx * 3.8, hy + dy * 2.5 - ny * 3.8, 1.0, PAL.goldHi);
      px(c, hx + dx * 2.5, hy + dy * 2.5, PAL.goldWhite);

      // Sleek 44px curved katana blade (tapers cleanly to razor tip!)
      const len = empowered ? 48 : 42;
      const midX = hx + dx * (len * 0.55) + nx * 0.8;
      const midY = hy + dy * (len * 0.55) + ny * 0.8;
      const tipX = hx + dx * len + nx * 2.6;
      const tipY = hy + dy * len + ny * 2.6;

      pTaper(c, hx + dx * 3, hy + dy * 3, 1.8, midX, midY, 1.6, PAL.steelDk);
      pTaper(c, midX, midY, 1.6, tipX, tipY, 0.5, PAL.steel);
      // Razor-bright white cutting edge
      pLine(c, hx + dx * 3.5 + nx * 1.1, hy + dy * 3.5 + ny * 1.1, midX + nx * 1.0, midY + ny * 1.0, PAL.steelHi);
      pLine(c, midX + nx * 1.0, midY + ny * 1.0, tipX, tipY, PAL.steelHi);
      // Luminous crimson fuller groove along blade spine
      pLine(c, hx + dx * 4 - nx * 0.7, hy + dy * 4 - ny * 0.7, midX - nx * 0.6, midY - ny * 0.6, empowered ? PAL.crimHi : PAL.crim);
      if (empowered) {
        pLine(c, midX - nx * 0.5, midY - ny * 0.5, tipX - dx * 4, tipY - dy * 4, PAL.crimGlow);
      }
    }

    // Hand-sculpted 32x32 HD-Pixel Anime-Gothic Head (pretty, unmistakable 绯月!)
    _drawHead(c, hx, hy, eyeState, time, rim) {
      const cx = Math.round(hx), cy = Math.round(hy);

      // Graceful neck with subtle chin shadow
      pRect(c, cx - 2, cy + 6, 4, 6, PAL.skin);
      pRect(c, cx - 2, cy + 6, 4, 2, PAL.skinShd);

      // Lush high hair bun behind crown
      pEllipse(c, cx - 5, cy - 11.5, 7.2, 6.2, PAL.hairDk);
      pEllipse(c, cx - 4.5, cy - 12.2, 5.0, 4.0, PAL.hairMid);
      pLine(c, cx - 8, cy - 14, cx - 2, cy - 14, rim ? PAL.crimHi : PAL.hairHi);
      // Twisted golden silk hair cord wrapping base of high bun
      pLine(c, cx - 10, cy - 8, cx - 1, cy - 7, PAL.gold);
      pLine(c, cx - 9, cy - 9, cx - 2, cy - 8, PAL.goldHi);

      // Back hair silhouette framing the head
      pEllipse(c, cx - 2, cy - 1.5, 9.2, 8.8, PAL.hairDk);
      // Back-of-neck flowing crimson inner hair lock
      pPoly(c, [[cx - 9, cy + 2], [cx - 4, cy + 2], [cx - 6, cy + 12], [cx - 10, cy + 10]], PAL.crim);
      pLine(c, cx - 8, cy + 4, cx - 8, cy + 11, PAL.crimHi);

      // Sculpted anime-gothic face (smooth warm-ivory oval with tapered chin!)
      pPoly(c, [
        [cx - 4, cy - 6],
        [cx + 6, cy - 6],
        [cx + 8, cy - 1],
        [cx + 7, cy + 4],
        [cx + 3, cy + 7.5],
        [cx - 2, cy + 6.5],
        [cx - 5, cy + 2],
      ], PAL.skin);
      // Soft jawline & forehead shading
      pLine(c, cx - 1, cy + 6.5, cx + 3, cy + 7.5, PAL.skinMid);
      pRect(c, cx - 4, cy - 5, 10, 2, PAL.skinMid);

      // Delicate rose cheek blush & subtle lip pixel
      px(c, cx + 5, cy + 3, PAL.blush);
      px(c, cx - 1, cy + 3, PAL.blush);
      px(c, cx + 3, cy + 5, '#d6787e');

      // Jewel-like Expressive Crimson Eyes (4x4 front eye + 3x4 far eye with dark lash & white sparkle!)
      if (eyeState === 'close') {
        pRect(c, cx + 0, cy + 1, 3, 1, PAL.hairDk);
        pRect(c, cx + 4, cy + 1, 3, 1, PAL.hairDk);
      } else if (eyeState === 'hurt') {
        pLine(c, cx + 0, cy + 0, cx + 2, cy + 2, PAL.hairDk);
        pLine(c, cx + 2, cy + 0, cx + 0, cy + 2, PAL.hairDk);
        pLine(c, cx + 5, cy + 0, cx + 7, cy + 2, PAL.hairDk);
        pLine(c, cx + 7, cy + 0, cx + 5, cy + 2, PAL.hairDk);
      } else {
        const h = eyeState === 'narrow' ? 2 : 3;
        const irisTop = eyeState === 'flash' ? PAL.crimHi : PAL.crimDk;
        const irisBot = eyeState === 'flash' ? '#ff99aa' : PAL.crimHi;
        // Back eye (left)
        pRect(c, cx - 1, cy - 2, 3, 1, PAL.ink);          // crisp upper eyelash
        pRect(c, cx - 1, cy - 1, 2, h, irisTop);
        pRect(c, cx - 1, cy + h - 2, 2, 1, irisBot);
        px(c, cx - 1, cy - 1, '#ffffff');                 // crystal catchlight!
        // Front eye (right)
        pRect(c, cx + 4, cy - 2, 4, 1, PAL.ink);          // sweeping upper eyelash
        px(c, cx + 7, cy - 3, PAL.ink);                   // upturned feline lash wing
        pRect(c, cx + 4, cy - 1, 3, h, irisTop);
        pRect(c, cx + 4, cy + h - 2, 3, 1, irisBot);
        px(c, cx + 4, cy - 1, '#ffffff');                 // crystal catchlight!
        if (h >= 3) px(c, cx + 6, cy + 1, '#ffd9e0');
      }

      // Layered Glossy Dark-Brown Bangs (clean parted strands, never cluttering the eyes!)
      pPoly(c, [
        [cx - 9, cy - 5],
        [cx - 3, cy - 10],
        [cx + 6, cy - 9],
        [cx + 9, cy - 4],
        [cx + 8, cy - 2],
        [cx + 5, cy - 4],
        [cx + 3, cy - 1],
        [cx + 1, cy - 4],
        [cx - 2, cy - 2],
        [cx - 4, cy + 4],
        [cx - 7, cy + 5],
      ], PAL.hairMid);
      // Darker hair depth at top & roots
      pPoly(c, [
        [cx - 8, cy - 6],
        [cx - 2, cy - 10],
        [cx + 6, cy - 9],
        [cx + 8, cy - 5],
        [cx + 1, cy - 6],
        [cx - 5, cy - 5],
      ], PAL.hairDk);
      // Clean anime hair halo shine band (horizontal glossy highlight!)
      pLine(c, cx - 4, cy - 7, cx + 4, cy - 7, PAL.hairHi);
      pLine(c, cx - 2, cy - 8, cx + 3, cy - 8, rim ? PAL.crimHi : PAL.hairSpec);

      // Flowing crimson-streaked front side-lock framing her cheek
      pPoly(c, [[cx - 5, cy + 1], [cx - 3, cy + 1], [cx - 4, cy + 10], [cx - 6, cy + 9]], PAL.hairDk);
      pLine(c, cx - 4, cy + 4, cx - 4, cy + 10, PAL.crimHi);

      // Delicate Gold-Mounted Red Teardrop Earring
      px(c, cx - 3, cy + 3, PAL.goldHi);
      pRect(c, cx - 4, cy + 4, 2, 2, PAL.crimHi);
      px(c, cx - 4, cy + 4, PAL.goldWhite);

      // Signature Ornate Crimson-and-Gold Butterfly Hairpin (金边红蝶发簪!)
      const bx = cx - 2, by = cy - 10;
      // Upper butterfly wings (vivid scarlet with crisp gold rim)
      pPoly(c, [[bx, by], [bx - 6, by - 5], [bx - 7, by - 1], [bx - 1, by + 1]], PAL.crim);
      pPoly(c, [[bx, by], [bx + 5, by - 5], [bx + 6, by - 1], [bx + 1, by + 1]], PAL.crimHi);
      // Lower butterfly wings
      pRect(c, bx - 4, by + 1, 3, 2, PAL.crimDk);
      pRect(c, bx + 1, by + 1, 3, 2, PAL.crim);
      // Crisp gold filigree wing edges & center gem
      pLine(c, bx - 6, by - 5, bx - 7, by - 1, PAL.goldHi);
      pLine(c, bx + 5, by - 5, bx + 6, by - 1, PAL.goldHi);
      px(c, bx - 5, by - 4, PAL.goldWhite);
      px(c, bx + 4, by - 4, PAL.goldWhite);
      pRect(c, bx - 1, by - 1, 2, 3, PAL.goldHi);
      px(c, bx, by, PAL.goldWhite);
      // Swaying golden pearl & red tassel chains hanging cleanly from hairpin!
      const sw = Math.round(Math.sin(time * 5.8) * 1.1);
      for (let k = 0; k < 4; k++) {
        px(c, bx - 2 + Math.round(sw * k * 0.4), by + 3 + k * 2, k % 2 === 0 ? PAL.goldHi : PAL.gold);
      }
      pRect(c, bx - 2 + sw, by + 10, 2, 3, PAL.crimHi);
      px(c, bx + 1 + sw, by + 4, PAL.goldHi);
      px(c, bx + 1 + sw, by + 6, PAL.gold);
      px(c, bx + 1 + sw, by + 8, PAL.crimHi);
    }

    // Lush Dead-Cells-grade multi-layer crimson crescent slash smear
    _drawSlashSmear(ctx, s) {
      ctx.save();
      ctx.globalAlpha = clamp(s.alpha, 0, 1);
      const steps = 26;
      const outer = [], inner = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const ang = lerp(s.a0, s.a1, f);
        const taper = Math.sin(f * Math.PI);
        const thick = (s.hot ? 20 : 14) * taper;
        outer.push([s.cx + Math.cos(ang) * s.rx, s.cy + Math.sin(ang) * s.ry]);
        inner.unshift([s.cx + Math.cos(ang) * Math.max(8, s.rx - thick), s.cy + Math.sin(ang) * Math.max(6, s.ry - thick * 0.85)]);
      }
      pPoly(ctx, outer.concat(inner), s.hot ? '#df1c3d' : '#a8122d');

      const midOut = [], midIn = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const ang = lerp(s.a0, s.a1, f);
        const taper = Math.sin(f * Math.PI);
        const thick = (s.hot ? 10 : 7) * taper;
        midOut.push([s.cx + Math.cos(ang) * (s.rx - 1), s.cy + Math.sin(ang) * (s.ry - 1)]);
        midIn.unshift([s.cx + Math.cos(ang) * Math.max(8, s.rx - thick), s.cy + Math.sin(ang) * Math.max(6, s.ry - thick * 0.85)]);
      }
      pPoly(ctx, midOut.concat(midIn), s.hot ? '#ffe599' : '#ff6b86');

      // White-hot leading razor arc
      for (let i = 2; i < steps - 1; i++) {
        const f = i / steps;
        const ang = lerp(s.a0, s.a1, f);
        pRect(ctx, s.cx + Math.cos(ang) * s.rx - 1, s.cy + Math.sin(ang) * s.ry - 1, 2, 2, '#ffffff');
      }
      ctx.restore();
    }

    // Ornate golden-crimson butterfly parry ward
    _drawParryWard(ctx, strength, time, flash) {
      ctx.save();
      const x = 26, y = -42;
      const pulse = 1 + Math.sin(time * 22) * 0.07 + flash * 0.4;
      ctx.globalAlpha = clamp(strength * 0.9, 0, 1);
      const rx = 18 * pulse, ry = 30 * pulse;
      for (let i = -14; i <= 14; i++) {
        const a = (i / 14) * 1.12;
        const gx = x + Math.cos(a) * rx;
        const gy = y + Math.sin(a) * ry;
        pRect(ctx, gx - 1, gy - 1, 3, 3, flash > 0.2 ? '#ffffff' : PAL.goldHi);
        px(ctx, gx - 3, gy, PAL.crimHi);
      }
      const w = Math.round(9 * pulse);
      pPoly(ctx, [[x, y], [x + w, y - w], [x + w + 3, y - 2], [x + 2, y + 2]], flash > 0.2 ? '#ffffff' : PAL.crimHi);
      pPoly(ctx, [[x, y], [x - w, y - w], [x - w - 3, y - 2], [x - 2, y + 2]], flash > 0.2 ? '#ffffff' : PAL.goldHi);
      pPoly(ctx, [[x, y + 2], [x + w - 2, y + w], [x + 2, y + 4]], PAL.gold);
      pPoly(ctx, [[x, y + 2], [x - w + 2, y + w], [x - 2, y + 4]], PAL.crim);
      pDisc(ctx, x, y, 2, '#ffffff');
      ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol) {
      const s = Math.round(size);
      pLine(ctx, x - s, y, x + s, y, haloCol);
      pLine(ctx, x, y - s, x, y + s, haloCol);
      pLine(ctx, x - s * 0.55, y, x + s * 0.55, y, coreCol);
      pLine(ctx, x, y - s * 0.55, x, y + s * 0.55, coreCol);
      pDisc(ctx, x, y, 2.2, '#ffffff');
    }

    _drawSlamTrail(ctx, alpha, time) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.85, 0, 1);
      const flick = Math.sin(time * 38) * 3;
      pPoly(ctx, [[0, 4], [-22 - flick, -44], [0, -84], [22 + flick, -44]], '#c91635');
      pPoly(ctx, [[0, 0], [-9, -40], [0, -68], [9, -40]], '#ffe59c');
      ctx.restore();
    }
  }

  global.FeiyueRig = FeiyueRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_PAL = PAL;
})(window);
