(() => {
  'use strict';
  const stage = document.querySelector('.p-cells .cells-canvas');
  if (!stage) return;
  const host = stage.closest('.p-cells');
  const artEl = host ? host.querySelector('.cells-art') : null;
  const ctx = stage.getContext('2d');
  if (!ctx || !host) return;

  const rm = matchMedia('(prefers-reduced-motion:reduce)');
  const IW = 1344, IH = 756; // stage-tenshu-bg.jpg natural ratio (16:9)
  let vis = false, hovered = false, raf = 0, t = 0, last = 0, w = 0, h = 0;
  let artBox = { left: 0, top: 0, width: 0, height: 0, posX: 0.56, posY: 0.54 };

  // Authentic in-game HD RGBA sprite atlases (100% REAL Feiyue + REAL Oni Boss!)
  const feiyueImg = new Image();
  feiyueImg.decoding = 'async';
  feiyueImg.src = '/cells/assets/feiyue-hd-atlas.png?v=2d5';

  const bossImg = new Image();
  bossImg.decoding = 'async';
  bossImg.src = '/cells/assets/stage1-boss-atlas.png?v=2d10';

  // Feiyue 6x4 atlas (360x320 per cell, feet at 180, 302)
  const F = {
    idle0: 0, idle1: 1, idle2: 2, jump: 3, doubleJump: 4, fall: 5,
    run0: 6, run1: 7, run2: 8, run3: 9, run4: 10, run5: 11,
    wall: 12, dash0: 13, dash1: 14, windup: 15, slash1: 16, slash2: 17,
    slash3: 18, airSlash: 19, slam: 20, parry: 21,
  };
  const RUN_OX = { 6: 8.5, 7: -11.5, 8: 37, 9: 24, 10: -8.5, 11: 34.8, 13: -28, 14: -28, 3: -14.5 };

  // Boss 5x1 atlas (520x440 per cell) + pivot normalization & clean crop margins
  const BOSS_ADJ = [
    { ox:  38, sx: 1.10, sy: 1.13, cropL: 0,  cropT: 0  }, // 0 Idle
    { ox:  26, sx: 1.00, sy: 1.00, cropL: 0,  cropT: 0  }, // 1 Guard Advance
    { ox: -10, sx: 1.00, sy: 1.00, cropL: 0,  cropT: 0  }, // 2 Overhead Windup
    { ox:  22, sx: 1.00, sy: 1.00, cropL: 0,  cropT: 28 }, // 3 Cleave (clean top sliver)
    { ox: -38, sx: 1.00, sy: 1.00, cropL: 48, cropT: 28 }, // 4 Kneel Stagger (clean stray edges)
  ];

  // 34 swirling 3D crimson sakura petals across entire card
  const petals = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 0.6180339) % 1,
    y: (i * 0.381966) % 1,
    vx: 0.055 + (i % 5) * 0.022,
    vy: 0.042 + (i % 4) * 0.020,
    sz: 2.8 + (i % 4) * 1.35,
    rot: i * 1.13,
    vr: (i % 2 === 0 ? 1 : -1) * (1.5 + (i % 4) * 0.55),
    ph: i * 0.77,
    hue: i % 3 === 0 ? '#ffd8b0' : (i % 3 === 1 ? '#ff627e' : '#ff3258'),
    alpha: 0.48 + (i % 3) * 0.20,
  }));

  // 24 rising demon embers + 8 turquoise Moon-Soul orbs
  const embers = Array.from({ length: 24 }, (_, i) => ({
    x: 0.16 + ((i * 0.371) % 0.84),
    ph: (i * 0.293) % 1,
    spd: 0.22 + (i % 5) * 0.075,
    drift: (i % 2 === 0 ? -1 : 1) * (0.02 + (i % 3) * 0.014),
    sz: 1.3 + (i % 3) * 0.85,
  }));
  const souls = Array.from({ length: 8 }, (_, i) => ({
    x: 0.08 + ((i * 0.417) % 0.86),
    ph: (i * 0.37) % 1,
    spd: 0.11 + (i % 3) * 0.04,
    sz: 2.0 + (i % 3) * 0.75,
  }));

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const easeOut = (u) => { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u); };

  function updateArtBox() {
    const hr = host.getBoundingClientRect();
    if (!hr.width || !hr.height) return;
    const dpr = w / hr.width;
    if (artEl) {
      const ar = artEl.getBoundingClientRect();
      const cs = getComputedStyle(artEl);
      const pos = (cs.objectPosition || '56% 54%').split(/\s+/);
      const px = parseFloat(pos[0]) / 100;
      const py = parseFloat(pos[1]) / 100;
      artBox = {
        left: (ar.left - hr.left) * dpr,
        top: (ar.top - hr.top) * dpr,
        width: ar.width * dpr,
        height: ar.height * dpr,
        posX: Number.isFinite(px) ? px : 0.56,
        posY: Number.isFinite(py) ? py : 0.54,
      };
    } else {
      artBox = { left: 0, top: 0, width: w, height: h, posX: 0.56, posY: 0.54 };
    }
  }

  function drawFeiyue(frameIdx, cx, cy, facing, scale, alpha = 1, tintCol = null) {
    if (!feiyueImg.complete || !feiyueImg.naturalWidth) return;
    const col = frameIdx % 6;
    const row = Math.floor(frameIdx / 6);
    const ox = (RUN_OX[frameIdx] || 0) * 0.57;
    const dw = 360 * scale;
    const dh = 320 * scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    if (tintCol) {
      ctx.filter = `drop-shadow(0 0 ${Math.round(10 * scale)}px ${tintCol})`;
    } else {
      ctx.filter = `drop-shadow(0 ${Math.round(4 * scale)}px ${Math.round(8 * scale)}px rgba(10,2,14,0.85))`;
    }
    ctx.drawImage(
      feiyueImg,
      col * 360, row * 320, 360, 320,
      (-180 + ox) * scale, -302 * scale, dw, dh
    );
    ctx.restore();
  }

  function drawBoss(colIdx, cx, cy, facing, scale, flashAmt = 0) {
    if (!bossImg.complete || !bossImg.naturalWidth) return;
    const adj = BOSS_ADJ[colIdx] || BOSS_ADJ[0];
    const sw = 520 - adj.cropL;
    const sh = 440 - adj.cropT;
    const sx = colIdx * 520 + adj.cropL;
    const sy = adj.cropT;
    const drawW = 306 * adj.sx * scale;
    const drawH = 258 * adj.sy * scale;
    const footY = 250 * adj.sy * scale;
    const dx = (-drawW * 0.5) + (adj.cropL / 520) * drawW + adj.ox * 0.58 * scale;
    const dy = -footY + (adj.cropT / 440) * drawH;
    const rw = drawW * (sw / 520);
    const rh = drawH * (sh / 440);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    ctx.filter = flashAmt > 0.1
      ? `brightness(${(1 + flashAmt * 1.4).toFixed(2)}) drop-shadow(0 0 14px #ffe38a)`
      : `drop-shadow(0 ${Math.round(6 * scale)}px ${Math.round(12 * scale)}px rgba(8,2,12,0.88))`;
    ctx.drawImage(bossImg, sx, sy, sw, sh, dx, dy, rw, rh);
    ctx.restore();
  }

  // Calligraphic Muramasa / Sekiro crimson-gold crescent slash arc!
  function drawSlashArc(cx, cy, facing, rx, ry, a0, a1, p, hot = false) {
    const env = Math.sin(clamp(p, 0, 1) * Math.PI);
    if (env <= 0.04) return;
    const tail = a0 + (a1 - a0) * clamp(p * 0.72, 0, 0.78);
    const head = a0 + (a1 - a0) * clamp(0.28 + p * 0.92, 0, 1);

    const trace = (rScale, maxTh) => {
      const steps = 18;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const f = i / steps, a = tail + (head - tail) * f;
        const x = Math.cos(a) * rx * rScale;
        const y = Math.sin(a) * ry * rScale;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let i = steps; i >= 0; i--) {
        const f = i / steps, a = tail + (head - tail) * f;
        const prof = Math.pow(f, 1.25) * Math.pow(1 - f, 0.42) * 2.6;
        const th = clamp(prof, 0, 1) * maxTh * env;
        ctx.lineTo(Math.cos(a) * (rx * rScale - th * 1.15), Math.sin(a) * (ry * rScale - th));
      }
      ctx.closePath();
    };

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    ctx.globalAlpha = env * 0.78;
    ctx.fillStyle = '#3c0414';
    trace(1.04, hot ? 34 : 24);
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = env * 0.95;
    ctx.fillStyle = hot ? '#ff5436' : '#ff244e';
    trace(1.0, hot ? 22 : 16);
    ctx.fill();
    ctx.fillStyle = '#fff6dc';
    trace(1.0, hot ? 8 : 5.5);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkBurst(cx, cy, p, count, rad, colA, colB) {
    if (p <= 0 || p >= 1) return;
    const al = 1 - p;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 3) * 0.21;
      const r1 = rad * (0.18 + p * 0.62);
      const r2 = rad * (0.35 + p * 0.96);
      ctx.strokeStyle = i % 2 === 0 ? colA : colB;
      ctx.globalAlpha = al * 0.95;
      ctx.lineWidth = Math.max(1.2, (3.2 - p * 2.2));
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    // Shockwave ring
    ctx.strokeStyle = colA;
    ctx.globalAlpha = al * 0.85;
    ctx.lineWidth = Math.max(1.5, 4.5 * al);
    ctx.beginPath();
    ctx.arc(cx, cy, rad * (0.2 + p * 0.85), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function draw(now) {
    if (!w || !h) return;
    const calm = rm.matches;
    const tt = calm ? 1.55 : now;
    const dpr = Math.min(devicePixelRatio || 1, 2);

    // Background image coordinate helper (stage-tenshu-bg.jpg)
    const aw = artBox.width || w;
    const ah = artBox.height || h;
    const sc = Math.max(aw / IW, ah / IH);
    const dw = IW * sc, dh = IH * sc;
    const ox = artBox.left + (aw - dw) * artBox.posX;
    const oy = artBox.top + (ah - dh) * artBox.posY;
    const X = nx => ox + nx * dw;
    const Y = ny => oy + ny * dh;

    // Live Battle Arena Geometry (responsive on Desktop full-width & Mobile card!)
    const isNarrow = w / dpr < 640;
    const floorY = h * 0.875;
    const figScale = clamp((h * 0.56) / 285, 0.32, 0.88);
    const bossScale = clamp((h * 0.72) / 250, 0.44, 1.16);
    const leftX = isNarrow ? w * 0.48 : w * 0.51;
    const clashX = isNarrow ? w * 0.67 : w * 0.69;
    const bossHomeX = isNarrow ? w * 0.86 : w * 0.84;
    const farRightX = isNarrow ? w * 0.92 : w * 0.915;

    // 6.6-second Seamless Action Choreography Cycle!
    const DUR = 6.6;
    const cyc = (tt * (hovered ? 1.22 : 1.0)) % DUR;

    let heroX = leftX, heroY = floorY, heroFace = 1, heroFrame = F.idle0;
    let bossX = bossHomeX, bossY = floorY, bossFace = -1, bossCol = 0, bossFlash = 0;
    let shakeX = 0, shakeY = 0;
    const afterimages = [];
    let slashFx = null;
    let bossSlashFx = null;
    let sparkFx = null;
    let iaiLineFx = null;
    let warnGlyph = null;

    if (cyc < 0.95) {
      // Phase 1: Feiyue Sprints Forward Across Tenshu Bridge!
      const u = cyc / 0.95;
      heroX = lerp(leftX, clashX - 24 * dpr, easeOut(u));
      heroFrame = F.run0 + (Math.floor(cyc * 12) % 6);
      bossX = lerp(bossHomeX + 12 * dpr, bossHomeX - 8 * dpr, u);
      bossCol = 1; // Guard advance
    } else if (cyc < 2.15) {
      // Phase 2: Feiyue 3-Hit Crimson Katana Combo (slash1 -> slash2 -> heavy slash3!)
      const lt = cyc - 0.95;
      bossX = bossHomeX - 8 * dpr;
      if (lt < 0.36) {
        const u = lt / 0.36;
        heroX = clashX - 18 * dpr + u * 16 * dpr;
        heroFrame = F.slash1;
        slashFx = { x: heroX + 26 * figScale, y: heroY - 125 * figScale, rx: 145 * figScale, ry: 85 * figScale, a0: -1.1, a1: 0.72, p: u, hot: false };
        if (u > 0.25 && u < 0.72) { bossFlash = 0.75; bossX += 5 * dpr; sparkFx = { x: bossX - 24 * bossScale, y: bossY - 115 * bossScale, p: (u - 0.25) / 0.47, n: 10, r: 42 * dpr, a: '#ffe38a', b: '#ff3458' }; }
      } else if (lt < 0.74) {
        const u = (lt - 0.36) / 0.38;
        heroX = clashX - 4 * dpr + u * 14 * dpr;
        heroFrame = F.slash2;
        slashFx = { x: heroX + 22 * figScale, y: heroY - 140 * figScale, rx: 155 * figScale, ry: 112 * figScale, a0: 0.75, a1: -1.55, p: u, hot: false };
        if (u > 0.25 && u < 0.72) { bossFlash = 0.85; bossX += 7 * dpr; sparkFx = { x: bossX - 22 * bossScale, y: bossY - 128 * bossScale, p: (u - 0.25) / 0.47, n: 12, r: 48 * dpr, a: '#ffe38a', b: '#ff4268' }; }
      } else {
        const u = (lt - 0.74) / 0.46;
        heroX = clashX + 6 * dpr;
        heroFrame = F.slash3;
        slashFx = { x: heroX + 24 * figScale, y: heroY - 135 * figScale, rx: 185 * figScale, ry: 132 * figScale, a0: -1.75, a1: 0.82, p: u, hot: true };
        if (u > 0.22 && u < 0.78) {
          bossFlash = 1.0; bossX += 14 * dpr;
          shakeX = Math.sin(tt * 90) * 3 * dpr;
          sparkFx = { x: bossX - 18 * bossScale, y: bossY - 120 * bossScale, p: (u - 0.22) / 0.56, n: 16, r: 62 * dpr, a: '#fff0b2', b: '#ff2b52' };
        }
      }
      bossCol = 1;
    } else if (cyc < 3.45) {
      // Phase 3: Oni Boss Heavy Overhead Cleave -> Feiyue Sekiro Perfect Parry Clang!!
      const lt = cyc - 2.15;
      heroX = clashX - 10 * dpr;
      if (lt < 0.55) {
        // Boss windup overhead with golden '!' flash
        heroFrame = F.idle1;
        bossX = bossHomeX - 10 * dpr;
        bossCol = 2;
        warnGlyph = { x: bossX, y: bossY - 225 * bossScale, text: '!' };
      } else if (lt < 0.92) {
        // IMPACT!! Boss cleaves -> Feiyue PARRIES with blazing gold-crimson burst!
        const u = (lt - 0.55) / 0.37;
        heroFrame = F.parry;
        bossCol = u < 0.45 ? 3 : 4;
        bossX = bossHomeX - 24 * dpr + (u >= 0.45 ? (u - 0.45) * 44 * dpr : 0);
        bossSlashFx = { x: bossX - 26 * bossScale, y: bossY - 125 * bossScale, rx: 145 * bossScale, ry: 112 * bossScale, a0: -1.65, a1: 0.65, p: clamp(u * 1.4, 0, 1), hot: true };
        sparkFx = { x: heroX + 34 * figScale, y: heroY - 135 * figScale, p: u, n: 22, r: 78 * dpr, a: '#ffe88a', b: '#ff3458' };
        if (u < 0.35) { shakeX = Math.sin(tt * 110) * 4.5 * dpr; shakeY = Math.cos(tt * 95) * 2.5 * dpr; }
      } else {
        // Boss staggered on one knee (col 4) while Feiyue prepares Iai!
        heroFrame = F.windup;
        bossCol = 4;
        bossX = bossHomeX + 4 * dpr;
      }
    } else if (cyc < 4.75) {
      // Phase 4: Instant Crimson-Moon Iai Dash-Through with 5 Glowing Afterimages + Diagonal Slash Tear!!
      const lt = cyc - 3.45;
      bossCol = 4;
      bossX = bossHomeX - 18 * dpr;
      if (lt < 0.28) {
        heroFrame = F.windup;
        heroX = clashX - 14 * dpr;
        warnGlyph = { x: heroX + 24 * figScale, y: heroY - 108 * figScale, text: '✦', star: true };
      } else if (lt < 0.68) {
        const u = (lt - 0.28) / 0.40;
        const startX = clashX - 14 * dpr;
        heroX = lerp(startX, farRightX, easeOut(u));
        heroFrame = u < 0.5 ? F.dash0 : F.dash1;
        for (let i = 0; i < 5; i++) {
          const f = clamp(u - i * 0.11, 0, 1);
          afterimages.push({ x: lerp(startX, farRightX, easeOut(f)), y: heroY, frame: F.dash1, a: (1 - i / 5) * 0.52 });
        }
        iaiLineFx = { x1: startX - 10 * dpr, y1: heroY - 96 * figScale, x2: farRightX + 18 * dpr, y2: heroY - 152 * figScale, p: u };
        bossFlash = 1.0;
        shakeX = Math.sin(tt * 105) * 4 * dpr;
        sparkFx = { x: bossX, y: bossY - 115 * bossScale, p: u, n: 20, r: 72 * dpr, a: '#ffe694', b: '#ff244e' };
      } else {
        const u = (lt - 0.68) / 0.62;
        heroX = farRightX;
        heroFace = -1;
        heroFrame = F.slash3;
        iaiLineFx = { x1: clashX - 24 * dpr, y1: heroY - 96 * figScale, x2: farRightX + 18 * dpr, y2: heroY - 152 * figScale, p: 1 - u * 0.85, fadeOnly: true };
        bossFlash = Math.max(0, 1 - u * 2.2);
      }
    } else {
      // Phase 5: Graceful Aerial Vault Back Over Boss -> Crisp Landing Ready for Next Exchange!
      const lt = cyc - 4.75;
      const u = lt / (DUR - 4.75);
      bossX = lerp(bossHomeX - 18 * dpr, bossHomeX + 12 * dpr, easeOut(u));
      bossCol = u < 0.35 ? 4 : 0;
      if (u < 0.72) {
        const ju = u / 0.72;
        heroX = lerp(farRightX, leftX, easeOut(ju));
        heroY = floorY - Math.sin(ju * Math.PI) * (h * 0.32);
        heroFace = -1;
        heroFrame = ju < 0.38 ? F.jump : (ju < 0.72 ? F.doubleJump : F.fall);
        if (ju < 0.6) {
          afterimages.push({ x: lerp(farRightX, leftX, easeOut(Math.max(0, ju - 0.08))), y: floorY - Math.sin(Math.max(0, ju - 0.08) * Math.PI) * (h * 0.32), frame: F.doubleJump, a: 0.28, face: -1 });
        }
      } else {
        heroX = leftX;
        heroY = floorY;
        heroFace = 1;
        heroFrame = F.idle0 + (Math.floor(tt * 3.5) % 3);
      }
    }

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Pulsing Crimson Blood Moon Eclipse Corona over Tenshu Pagoda
    const moonX = X(0.495), moonY = Y(0.255);
    const moonR = 135 * sc;
    const moonP = 0.5 + 0.5 * Math.sin(tt * 2.1);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const corona = ctx.createRadialGradient(moonX, moonY, moonR * 0.38, moonX, moonY, moonR * (1.55 + moonP * 0.22));
    corona.addColorStop(0, `rgba(255, 84, 108, ${(0.28 + moonP * 0.16).toFixed(3)})`);
    corona.addColorStop(0.55, `rgba(204, 24, 56, ${(0.16 + moonP * 0.08).toFixed(3)})`);
    corona.addColorStop(1, 'rgba(180, 12, 42, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath(); ctx.arc(moonX, moonY, moonR * 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.translate(moonX, moonY);
    ctx.rotate(tt * 0.20);
    ctx.strokeStyle = `rgba(255, 206, 132, ${(0.20 + moonP * 0.15).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, 2.0 * sc);
    ctx.setLineDash([26 * sc, 18 * sc, 10 * sc, 24 * sc]);
    ctx.beginPath(); ctx.arc(0, 0, moonR * 1.05, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2. Flickering Firelight Aura on Tenshu Iron Braziers (0.105, 0.62 & 0.895, 0.62)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [bxN, byN, ph] of [[0.102, 0.625, 0.4], [0.898, 0.625, 2.3]]) {
      const bx = X(bxN), by = Y(byN);
      const fl = 0.72 + 0.28 * Math.sin(tt * 9.5 + ph);
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, 58 * sc);
      bg.addColorStop(0, `rgba(255, 224, 138, ${(fl * 0.55).toFixed(3)})`);
      bg.addColorStop(0.5, `rgba(255, 112, 38, ${(fl * 0.26).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(255, 64, 24, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, 58 * sc, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 3. Soft Ground Contact Shadows under Both Fighters
    ctx.fillStyle = 'rgba(6, 2, 10, 0.58)';
    ctx.beginPath();
    ctx.ellipse(bossX, floorY + 2 * dpr, 62 * bossScale, 9 * dpr, 0, 0, Math.PI * 2);
    ctx.fill();
    const hLift = clamp(1 - (floorY - heroY) / (h * 0.42), 0.35, 1);
    ctx.beginPath();
    ctx.ellipse(heroX, floorY + 2 * dpr, 38 * figScale * hLift, 7 * dpr * hLift, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Draw REAL Oni Boss (《绯铠鬼门将》) + Boss Crimson Slash Arc
    drawBoss(bossCol, bossX, bossY, bossFace, bossScale, bossFlash);
    if (bossSlashFx) {
      drawSlashArc(bossSlashFx.x, bossSlashFx.y, bossFace, bossSlashFx.rx, bossSlashFx.ry, bossSlashFx.a0, bossSlashFx.a1, bossSlashFx.p, true);
    }

    // 5. Draw Feiyue Glowing Crimson Afterimages + REAL 绯月 (feiyue-hd-atlas.png)!
    for (const ai of afterimages) {
      drawFeiyue(ai.frame, ai.x, ai.y, ai.face || heroFace, figScale, ai.a, '#ff2b52');
    }
    drawFeiyue(heroFrame, heroX, heroY, heroFace, figScale, 1, null);

    // 6. Feiyue Blazing Crimson-Gold Crescent Slash Arcs, Iai Cut Tear & Parry Clash Sparks!
    if (slashFx) {
      drawSlashArc(slashFx.x, slashFx.y, heroFace, slashFx.rx, slashFx.ry, slashFx.a0, slashFx.a1, slashFx.p, slashFx.hot);
    }
    if (iaiLineFx) {
      const a = iaiLineFx.fadeOnly ? clamp(iaiLineFx.p, 0, 1) : Math.sin(clamp(iaiLineFx.p, 0, 1) * Math.PI * 0.85 + 0.15);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ff2b52';
      ctx.lineWidth = Math.max(3, 12 * a * dpr);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(iaiLineFx.x1, iaiLineFx.y1); ctx.lineTo(iaiLineFx.x2, iaiLineFx.y2); ctx.stroke();
      ctx.strokeStyle = '#fff9e4';
      ctx.lineWidth = Math.max(1.5, 4 * a * dpr);
      ctx.stroke();
      ctx.restore();
    }
    if (sparkFx) {
      drawSparkBurst(sparkFx.x, sparkFx.y, sparkFx.p, sparkFx.n, sparkFx.r, sparkFx.a, sparkFx.b);
    }
    if (warnGlyph) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (warnGlyph.star) {
        const gs = 20 * dpr;
        ctx.fillStyle = '#fff4c8';
        ctx.beginPath();
        ctx.moveTo(warnGlyph.x - gs * 1.6, warnGlyph.y); ctx.lineTo(warnGlyph.x, warnGlyph.y - 3 * dpr);
        ctx.lineTo(warnGlyph.x + gs * 1.6, warnGlyph.y); ctx.lineTo(warnGlyph.x, warnGlyph.y + 3 * dpr);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(warnGlyph.x, warnGlyph.y - gs); ctx.lineTo(warnGlyph.x + 2.5 * dpr, warnGlyph.y);
        ctx.lineTo(warnGlyph.x, warnGlyph.y + gs); ctx.lineTo(warnGlyph.x - 2.5 * dpr, warnGlyph.y);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.font = `900 ${Math.round(20 * dpr)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe866';
        ctx.fillText(warnGlyph.text, warnGlyph.x, warnGlyph.y);
      }
      ctx.restore();
    }

    // 7. Floating Turquoise Moon-Soul Orbs (💠) + Rising Fiery Embers + 34 Tumbling Crimson Petals!
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const s of souls) {
      const u = (tt * s.spd + s.ph) % 1;
      const sx = s.x * w + Math.sin(tt * 1.9 + s.ph * 8) * 14 * dpr;
      const sy = h * (1.06 - u * 0.85);
      const al = Math.sin(u * Math.PI) * 0.72;
      const r = s.sz * dpr;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.8);
      sg.addColorStop(0, `rgba(220, 255, 255, ${al.toFixed(3)})`);
      sg.addColorStop(0.42, `rgba(92, 238, 255, ${(al * 0.72).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(64, 210, 255, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, r * 3.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const em of embers) {
      const u = (tt * em.spd * (hovered ? 1.32 : 1) + em.ph) % 1;
      const ex = (em.x + em.drift * u + Math.sin(tt * 2.8 + em.ph * 10) * 0.012) * w;
      const ey = h * (1.05 - u * 1.08);
      const al = Math.sin(u * Math.PI);
      ctx.fillStyle = u < 0.45
        ? `rgba(255, 236, 156, ${(al * 0.90).toFixed(3)})`
        : `rgba(255, 92, 48, ${(al * 0.80).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(ex, ey, em.sz * dpr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const wind = hovered ? 1.45 : 1.0;
    for (const p of petals) {
      const px = (((p.x - tt * p.vx * wind) % 1) + 1) % 1 * w;
      const py = ((p.y + tt * p.vy * wind + Math.sin(tt * 1.8 + p.ph) * 0.03) % 1) * h;
      const rot = p.rot + tt * p.vr * wind;
      const flip = 0.45 + 0.55 * Math.abs(Math.cos(tt * 2.6 + p.ph));
      const sz = p.sz * dpr;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.scale(1, flip);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.hue;
      ctx.beginPath();
      ctx.moveTo(0, -sz);
      ctx.bezierCurveTo(sz * 0.95, -sz * 0.45, sz * 0.85, sz * 0.65, 0, sz);
      ctx.bezierCurveTo(-sz * 0.85, sz * 0.65, -sz * 0.95, -sz * 0.45, 0, -sz);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function fit() {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const nw = Math.round(r.width * dpr), nh = Math.round(r.height * dpr);
    if (nw !== w || nh !== h) {
      stage.width = w = nw;
      stage.height = h = nh;
    }
    updateArtBox();
    draw(t);
  }

  function tick(s) {
    raf = 0;
    if (!vis || document.hidden || rm.matches) return;
    const dt = last ? Math.min(0.08, (s - last) / 1000) : 0;
    t = (t + dt) % 360;
    last = s;
    draw(t);
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    if (vis && !document.hidden && !rm.matches) {
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    } else {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; last = 0; draw(t);
    }
  }

  feiyueImg.addEventListener('load', () => draw(t));
  bossImg.addEventListener('load', () => draw(t));
  host.addEventListener('pointerenter', () => { hovered = true; });
  host.addEventListener('pointerleave', () => { hovered = false; });
  new ResizeObserver(fit).observe(host);
  window.addEventListener('resize', fit);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }, { rootMargin: '60px' }).observe(host);
  document.addEventListener('visibilitychange', sync);
  rm.addEventListener('change', sync);
  fit();
  sync();
})();
