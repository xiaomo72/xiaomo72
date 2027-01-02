(() => {
  'use strict';
  const stage = document.querySelector('.p-cells .cells-canvas');
  if (!stage) return;
  const host = stage.closest('.p-cells');
  const ctx = stage.getContext('2d');
  if (!ctx || !host) return;

  const rm = matchMedia('(prefers-reduced-motion:reduce)');
  let vis = false, hovered = false, raf = 0, t = 0, last = 0, w = 0, h = 0;

  // 真实游戏内 HD 图集：双主角 × 双章 Boss 全员同台轮番演出
  const loadImg = (src) => {
    const im = new Image();
    im.decoding = 'async';
    im.src = src;
    return im;
  };
  const feiyueImg  = loadImg('/cells/assets/feiyue-hd-atlas.png?v=2d5');
  const boss1Img   = loadImg('/cells/assets/stage1-boss-atlas.png?v=2d10');
  const zHumanImg  = loadImg('/cells/assets/ziyuan-human-atlas.png?v=2d68');
  const zDragonImg = loadImg('/cells/assets/ziyuan-dragon-atlas.png?v=2d68');
  const boss2Img   = loadImg('/cells/assets/stage2-brother-boss-atlas.png?v=2d65');

  // 绯月 6x4 (360x320, foot 180,302)
  const FF = {
    idle0: 0, idle1: 1, idle2: 2, jump: 3, doubleJump: 4, fall: 5,
    run0: 6, run1: 7, run2: 8, run3: 9, run4: 10, run5: 11,
    dash0: 13, dash1: 14, slash1: 16, slash2: 17, slash3: 18, airSlash: 19, parry: 21,
  };
  const FEI_OX = { 6: 8.5, 7: -11.5, 8: 37, 9: 24, 10: -8.5, 11: 34.8, 13: -28, 14: -28, 3: -14.5 };

  // 紫苑 4x4 (人态 420x380 foot 210,358 / 真龙 520x440 foot 260,412)
  const ZF = {
    idle0: 0, idle1: 1, jump: 2, fall: 3,
    run0: 4, run1: 5, run2: 6, run3: 7,
    dash: 8, atk1: 9, atk2: 10, atk3: 11,
    airAtk: 12, ult: 13, parry: 14, hurt: 15,
  };

  // 一章鬼门将 5x1 裁切与锚点校准
  const B1_ADJ = [
    { ox:  38, sx: 1.08, sy: 1.10, cropL: 0,  cropT: 0  },
    { ox:  26, sx: 1.00, sy: 1.00, cropL: 0,  cropT: 0  },
    { ox: -10, sx: 1.00, sy: 1.00, cropL: 0,  cropT: 0  },
    { ox:  22, sx: 1.00, sy: 1.00, cropL: 0,  cropT: 28 },
    { ox: -38, sx: 1.00, sy: 1.00, cropL: 48, cropT: 28 },
  ];

  // 红樱花瓣（一章为主）
  const petals = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 0.6180339) % 1,
    y: (i * 0.381966) % 1,
    vx: 0.052 + (i % 5) * 0.020,
    vy: 0.038 + (i % 4) * 0.018,
    sz: 2.6 + (i % 4) * 1.25,
    rot: i * 1.13,
    vr: (i % 2 === 0 ? 1 : -1) * (1.4 + (i % 4) * 0.5),
    ph: i * 0.77,
    hue: i % 3 === 0 ? '#ffd8b0' : (i % 3 === 1 ? '#ff627e' : '#ff3258'),
    alpha: 0.48 + (i % 3) * 0.18,
  }));

  // 深海龙宫青蓝上升气泡（二章为主）
  const bubbles = Array.from({ length: 20 }, (_, i) => ({
    x: 0.24 + ((i * 0.371) % 0.76),
    ph: (i * 0.293) % 1,
    spd: 0.14 + (i % 4) * 0.05,
    sz: 2.2 + (i % 4) * 1.15,
    drift: (i % 2 === 0 ? -1 : 1) * 0.012,
  }));

  // 上升火星 / 紫金微尘
  const embers = Array.from({ length: 22 }, (_, i) => ({
    x: 0.20 + ((i * 0.413) % 0.80),
    ph: (i * 0.251) % 1,
    spd: 0.22 + (i % 5) * 0.07,
    drift: (i % 2 === 0 ? -1 : 1) * (0.018 + (i % 3) * 0.012),
    sz: 1.2 + (i % 3) * 0.75,
  }));

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const easeOut = (u) => { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u); };

  function drawFeiyue(frameIdx, cx, cy, facing, scale, alpha = 1) {
    if (!feiyueImg.complete || !feiyueImg.naturalWidth) return;
    const col = frameIdx % 6, row = Math.floor(frameIdx / 6);
    const ox = (FEI_OX[frameIdx] || 0) * 0.57;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    ctx.drawImage(feiyueImg, col * 360, row * 320, 360, 320, (-180 + ox) * scale, -302 * scale, 360 * scale, 320 * scale);
    ctx.restore();
  }

  function drawZiyuan(isDragon, frameIdx, cx, cy, facing, scale, alpha = 1) {
    const img = isDragon ? zDragonImg : zHumanImg;
    if (!img.complete || !img.naturalWidth) return;
    const cw = isDragon ? 520 : 420;
    const ch = isDragon ? 440 : 380;
    const fx = isDragon ? 260 : 210;
    const fy = isDragon ? 412 : 358;
    const col = frameIdx % 4, row = Math.floor(frameIdx / 4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    ctx.drawImage(img, col * cw, row * ch, cw, ch, -fx * scale, -fy * scale, cw * scale, ch * scale);
    ctx.restore();
  }

  function drawBoss1(colIdx, cx, cy, facing, scale) {
    if (!boss1Img.complete || !boss1Img.naturalWidth) return;
    const adj = B1_ADJ[colIdx] || B1_ADJ[0];
    const sw = 520 - adj.cropL, sh = 440 - adj.cropT;
    const drawW = 306 * adj.sx * scale, drawH = 258 * adj.sy * scale;
    const footY = 250 * adj.sy * scale;
    const dx = (-drawW * 0.5) + (adj.cropL / 520) * drawW + adj.ox * 0.58 * scale;
    const dy = -footY + (adj.cropT / 440) * drawH;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    ctx.drawImage(boss1Img, colIdx * 520 + adj.cropL, adj.cropT, sw, sh, dx, dy, drawW * (sw / 520), drawH * (sh / 440));
    ctx.restore();
  }

  function drawBoss2(colIdx, cx, cy, facing, scale) {
    if (!boss2Img.complete || !boss2Img.naturalWidth) return;
    const drawW = 318 * scale, drawH = 268 * scale, footY = 258 * scale;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    ctx.drawImage(boss2Img, colIdx * 520, 0, 520, 440, -drawW * 0.5, -footY, drawW, drawH);
    ctx.restore();
  }

  function drawSlashArc(cx, cy, facing, rx, ry, a0, a1, p, outerCol, coreCol) {
    const env = Math.sin(clamp(p, 0, 1) * Math.PI);
    if (env <= 0.04) return;
    const tail = a0 + (a1 - a0) * clamp(p * 0.72, 0, 0.78);
    const head = a0 + (a1 - a0) * clamp(0.28 + p * 0.92, 0, 1);
    const trace = (rScale, maxTh) => {
      const steps = 16;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const f = i / steps, a = tail + (head - tail) * f;
        const px = Math.cos(a) * rx * rScale, py = Math.sin(a) * ry * rScale;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      for (let i = steps; i >= 0; i--) {
        const f = i / steps, a = tail + (head - tail) * f;
        const prof = Math.pow(f, 1.25) * Math.pow(1 - f, 0.42) * 2.5;
        const th = clamp(prof, 0, 1) * maxTh * env;
        ctx.lineTo(Math.cos(a) * (rx * rScale - th * 1.1), Math.sin(a) * (ry * rScale - th));
      }
      ctx.closePath();
    };
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(facing, 1);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = env * 0.88;
    ctx.fillStyle = outerCol;
    trace(1.02, 24);
    ctx.fill();
    ctx.globalAlpha = env * 0.96;
    ctx.fillStyle = coreCol;
    trace(0.99, 9.5);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkBurst(cx, cy, p, count, maxR, c1, c2, dpr) {
    const a = 1 - clamp(p, 0, 1);
    if (a <= 0.04) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.55 * (0.4 + p * 0.6));
    g.addColorStop(0, `rgba(255,250,224,${(a * 0.88).toFixed(3)})`);
    g.addColorStop(0.5, c1);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, maxR * 0.62, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + 0.35;
      const r0 = maxR * p * 0.28, r1 = maxR * (0.35 + p * 0.68) * (0.72 + (i % 3) * 0.18);
      ctx.strokeStyle = i % 2 === 0 ? c2 : '#ffffff';
      ctx.lineWidth = Math.max(1.2, (2.8 - p * 1.8) * dpr);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(tt) {
    if (!w || !h) return;
    const dpr = Math.max(1, Math.min(2, w / Math.max(1, host.clientWidth || w)));
    const isNarrow = (host.clientWidth || w) < 620;
    const floorY = h * (isNarrow ? 0.88 : 0.87);
    const figScale = (h / 460) * (isNarrow ? 0.56 : 0.64);
    const bossScale = (h / 460) * (isNarrow ? 0.60 : 0.68);
    const zScale = (h / 460) * (isNarrow ? 0.42 : 0.48);

    const DUR = 11.6;
    const HALF = 5.8;
    const cycle = tt % DUR;
    const act = cycle < HALF ? 0 : 1; // 0 = 第一章 绯月×鬼门将; 1 = 第二章 紫苑(人→真龙)×沧溟
    const lt = act === 0 ? cycle : (cycle - HALF);

    // 切换幕时的紫金/绯红裂隙闪过渡
    const transFade = lt < 0.42 ? (1 - lt / 0.42) : (lt > HALF - 0.34 ? (lt - (HALF - 0.34)) / 0.34 : 0);
    const sceneAlpha = clamp(1 - transFade * 0.92, 0.08, 1);

    // 右侧战斗舞台坐标（避开左侧 38% 标题文字区）
    const leftX = w * (isNarrow ? 0.48 : 0.54);
    const clashX = w * (isNarrow ? 0.67 : 0.70);
    const rightX = w * (isNarrow ? 0.84 : 0.84);
    const farX = w * (isNarrow ? 0.90 : 0.91);

    ctx.clearRect(0, 0, w, h);

    // 1. 背景呼吸双蚀辉光（左绯红血月 × 右紫青龙宫月）
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const mp = 0.5 + 0.5 * Math.sin(tt * 2.0);
    const mx1 = w * 0.56, my1 = h * 0.24, r1 = h * 0.34;
    const g1 = ctx.createRadialGradient(mx1, my1, r1 * 0.15, mx1, my1, r1 * (1.2 + mp * 0.18));
    g1.addColorStop(0, `rgba(255, 82, 108, ${(act === 0 ? 0.26 : 0.10).toFixed(3)})`);
    g1.addColorStop(1, 'rgba(180, 14, 42, 0)');
    ctx.fillStyle = g1; ctx.beginPath(); ctx.arc(mx1, my1, r1 * 1.4, 0, Math.PI * 2); ctx.fill();

    const mx2 = w * 0.84, my2 = h * 0.22, r2 = h * 0.36;
    const g2 = ctx.createRadialGradient(mx2, my2, r2 * 0.15, mx2, my2, r2 * (1.2 + mp * 0.18));
    g2.addColorStop(0, `rgba(176, 98, 255, ${(act === 1 ? 0.28 : 0.12).toFixed(3)})`);
    g2.addColorStop(0.55, `rgba(64, 198, 255, ${(act === 1 ? 0.14 : 0.05).toFixed(3)})`);
    g2.addColorStop(1, 'rgba(80, 24, 180, 0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(mx2, my2, r2 * 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. 双章轮番战斗演出层
    ctx.save();
    ctx.globalAlpha = sceneAlpha;
    let shakeX = 0, shakeY = 0;

    if (act === 0) {
      // 第一章：绯月 × 绯铠鬼门将
      let hx = leftX, hy = floorY, hFace = 1, hFrame = FF.idle0;
      let bx = rightX, bCol = 0;
      let slash = null, spark = null;
      const ghosts = [];

      if (lt < 1.35) {
        const u = lt / 1.35;
        hx = lerp(leftX - 24 * dpr, leftX, easeOut(u));
        hFrame = FF.idle0 + (Math.floor(tt * 3.5) % 3);
        bCol = 0;
      } else if (lt < 2.35) {
        const u = (lt - 1.35) / 1.0;
        hx = lerp(leftX, clashX - 36 * dpr, easeOut(u));
        hFrame = FF.run0 + (Math.floor(tt * 12) % 6);
        bx = lerp(rightX, clashX + 44 * dpr, easeOut(u));
        bCol = 1;
        ghosts.push({ f: FF.dash0, x: hx - 22 * dpr, y: hy, a: 0.26 });
      } else if (lt < 3.65) {
        const u = (lt - 2.35) / 1.3;
        hx = clashX - 34 * dpr + Math.sin(u * Math.PI) * 18 * dpr;
        bx = clashX + 44 * dpr;
        hFrame = u < 0.35 ? FF.slash1 : (u < 0.68 ? FF.slash2 : FF.slash3);
        bCol = u < 0.45 ? 2 : (u < 0.78 ? 3 : 4);
        slash = { x: hx + 18 * dpr, y: hy - 58 * dpr, rx: 64 * dpr, ry: 52 * dpr, a0: -1.65, a1: 1.05, p: (u * 2.2) % 1, c1: '#ff2b52', c2: '#fff2be' };
        if (u > 0.3 && u < 0.75) {
          spark = { x: clashX + 8 * dpr, y: hy - 52 * dpr, p: (u - 0.3) / 0.45, n: 12, r: 58 * dpr, c1: 'rgba(255,68,98,0.65)', c2: '#ffe38a' };
          shakeX = Math.sin(tt * 72) * 2.5 * dpr;
          shakeY = Math.cos(tt * 65) * 2.0 * dpr;
        }
      } else if (lt < 4.75) {
        const u = (lt - 3.65) / 1.1;
        hx = lerp(clashX - 24 * dpr, farX - 24 * dpr, easeOut(u));
        hFrame = u < 0.5 ? FF.dash1 : FF.slash3;
        bx = clashX + 42 * dpr;
        bCol = 4;
        ghosts.push({ f: FF.dash0, x: lerp(clashX - 24 * dpr, hx, 0.55), y: hy, a: 0.28 });
        slash = { x: clashX + 46 * dpr, y: hy - 56 * dpr, rx: 72 * dpr, ry: 44 * dpr, a0: -1.1, a1: 1.2, p: clamp(u * 1.4, 0, 1), c1: '#ff2b52', c2: '#fff5d0' };
      } else {
        const u = (lt - 4.75) / (HALF - 4.75);
        hx = lerp(farX - 24 * dpr, leftX, easeOut(u));
        hy = floorY - Math.sin(u * Math.PI) * h * 0.22;
        hFace = -1;
        hFrame = u < 0.55 ? FF.doubleJump : FF.fall;
        bx = rightX; bCol = 0;
      }

      ctx.translate(shakeX, shakeY);
      // 接地阴影
      ctx.fillStyle = 'rgba(6, 2, 10, 0.56)';
      ctx.beginPath(); ctx.ellipse(bx, floorY + 2 * dpr, 56 * bossScale, 8 * dpr, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx, floorY + 2 * dpr, 34 * figScale, 6 * dpr, 0, 0, Math.PI * 2); ctx.fill();

      drawBoss1(bCol, bx, floorY, -1, bossScale);
      for (const gh of ghosts) drawFeiyue(gh.f, gh.x, gh.y, hFace, figScale, gh.a);
      drawFeiyue(hFrame, hx, hy, hFace, figScale, 1);
      if (slash) drawSlashArc(slash.x, slash.y, 1, slash.rx, slash.ry, slash.a0, slash.a1, slash.p, slash.c1, slash.c2);
      if (spark) drawSparkBurst(spark.x, spark.y, spark.p, spark.n, spark.r, spark.c1, spark.c2, dpr);
    } else {
      // 第二章：紫苑（人态突进 → 爆发化龙 5.2 头身真龙！）× 皇兄《沧溟》
      let zx = leftX, zy = floorY, zFace = 1, zFrame = ZF.idle0, isDragon = false;
      let bx = rightX, bCol = 0;
      let slash = null, spark = null, burst = null;

      if (lt < 1.55) {
        // 人态起手并疾跑逼近
        const u = lt / 1.55;
        zx = lerp(leftX - 20 * dpr, clashX - 58 * dpr, easeOut(u));
        zFrame = u < 0.35 ? ZF.idle0 : (ZF.run0 + (Math.floor(tt * 10) % 4));
        bx = rightX; bCol = u < 0.65 ? 0 : 1;
      } else if (lt < 2.35) {
        // 紫金雷爆 · 瞬间化身真龙形态！
        const u = (lt - 1.55) / 0.8;
        isDragon = u >= 0.25;
        zx = clashX - 54 * dpr;
        zy = floorY - Math.sin(u * Math.PI) * h * 0.08;
        zFrame = isDragon ? ZF.ult : ZF.parry;
        bx = rightX - 12 * dpr; bCol = 1;
        burst = { x: zx, y: zy - 56 * dpr, p: u };
        shakeX = Math.sin(tt * 64) * 2.2 * dpr * (1 - u);
      } else if (lt < 4.15) {
        // 真龙形态腾空迎战皇兄沧溟
        isDragon = true;
        const u = (lt - 2.35) / 1.8;
        zx = clashX - 38 * dpr + Math.sin(u * Math.PI) * 20 * dpr;
        zy = floorY - Math.sin(clamp(u * 1.15, 0, 1) * Math.PI) * h * 0.14;
        zFrame = u < 0.35 ? ZF.atk1 : (u < 0.68 ? ZF.atk3 : ZF.airAtk);
        bx = clashX + 52 * dpr;
        bCol = u < 0.42 ? 2 : (u < 0.78 ? 3 : 4);
        slash = { x: zx + 22 * dpr, y: zy - 58 * dpr, rx: 68 * dpr, ry: 50 * dpr, a0: -1.55, a1: 1.0, p: (u * 2.1) % 1, c1: '#b84aff', c2: '#ffe89a' };
        if (u > 0.28 && u < 0.78) {
          spark = { x: clashX + 12 * dpr, y: zy - 52 * dpr, p: (u - 0.28) / 0.5, n: 12, r: 62 * dpr, c1: 'rgba(186,98,255,0.68)', c2: '#7cf5ff' };
          shakeX = Math.sin(tt * 70) * 2.2 * dpr;
        }
      } else {
        // 真龙展翼滑翔回位
        isDragon = true;
        const u = (lt - 4.15) / (HALF - 4.15);
        zx = lerp(clashX - 34 * dpr, leftX, easeOut(u));
        zy = floorY - Math.sin(u * Math.PI) * h * 0.18;
        zFace = u < 0.68 ? -1 : 1;
        zFrame = u < 0.7 ? ZF.fall : (Math.floor(tt * 3) % 2);
        bx = rightX; bCol = u < 0.35 ? 4 : 0;
      }

      ctx.translate(shakeX, shakeY);
      ctx.fillStyle = 'rgba(6, 2, 12, 0.56)';
      ctx.beginPath(); ctx.ellipse(bx, floorY + 2 * dpr, 58 * bossScale, 8 * dpr, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(zx, floorY + 2 * dpr, 38 * zScale * 1.35, 6.5 * dpr, 0, 0, Math.PI * 2); ctx.fill();

      drawBoss2(bCol, bx, floorY, -1, bossScale);
      if (burst) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const br = (28 + burst.p * 86) * dpr;
        const ba = Math.sin(clamp(burst.p, 0, 1) * Math.PI);
        const bg = ctx.createRadialGradient(burst.x, burst.y, 0, burst.x, burst.y, br);
        bg.addColorStop(0, `rgba(255,238,176,${(ba * 0.85).toFixed(3)})`);
        bg.addColorStop(0.45, `rgba(186,88,255,${(ba * 0.62).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(92,24,180,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(burst.x, burst.y, br, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      drawZiyuan(isDragon, zFrame, zx, zy, zFace, zScale, 1);
      if (slash) drawSlashArc(slash.x, slash.y, 1, slash.rx, slash.ry, slash.a0, slash.a1, slash.p, slash.c1, slash.c2);
      if (spark) drawSparkBurst(spark.x, spark.y, spark.p, spark.n, spark.r, spark.c1, spark.c2, dpr);
    }
    ctx.restore();

    // 3. 幕间斜向紫金/绯红裂隙过场柔光
    if (transFade > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = transFade * 0.42;
      const lg = ctx.createLinearGradient(w * 0.45, 0, w * 0.72, h);
      lg.addColorStop(0, 'rgba(255,68,108,0)');
      lg.addColorStop(0.5, act === 1 ? 'rgba(196,98,255,0.95)' : 'rgba(255,96,118,0.95)');
      lg.addColorStop(1, 'rgba(92,216,255,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 4. 氛围粒子：红樱花瓣 + 深海青蓝气泡 + 上升微尘
    const wind = hovered ? 1.4 : 1.0;
    const petalFade = act === 0 ? 1.0 : 0.42;
    for (const p of petals) {
      const px = (((p.x - tt * p.vx * wind) % 1) + 1) % 1 * w;
      const py = ((p.y + tt * p.vy * wind + Math.sin(tt * 1.8 + p.ph) * 0.03) % 1) * h;
      const rot = p.rot + tt * p.vr * wind;
      const flip = 0.45 + 0.55 * Math.abs(Math.cos(tt * 2.5 + p.ph));
      const sz = p.sz * dpr;
      ctx.save();
      ctx.translate(px, py); ctx.rotate(rot); ctx.scale(1, flip);
      ctx.globalAlpha = p.alpha * petalFade;
      ctx.fillStyle = p.hue;
      ctx.beginPath();
      ctx.moveTo(0, -sz);
      ctx.bezierCurveTo(sz * 0.9, -sz * 0.45, sz * 0.85, sz * 0.65, 0, sz);
      ctx.bezierCurveTo(-sz * 0.85, sz * 0.65, -sz * 0.9, -sz * 0.45, 0, -sz);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    const bubbleAlpha = act === 1 ? 0.78 : 0.30;
    ctx.save();
    for (const b of bubbles) {
      const u = (tt * b.spd + b.ph) % 1;
      const bx = (b.x + Math.sin(tt * 2.1 + b.ph * 9) * 0.014) * w;
      const by = h * (1.06 - u * 1.12);
      const r = b.sz * dpr;
      ctx.globalAlpha = Math.sin(u * Math.PI) * bubbleAlpha;
      ctx.strokeStyle = '#92efff';
      ctx.lineWidth = Math.max(1, 1.2 * dpr);
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(182, 248, 255, 0.45)';
      ctx.beginPath(); ctx.arc(bx - r * 0.32, by - r * 0.32, r * 0.28, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const em of embers) {
      const u = (tt * em.spd * wind + em.ph) % 1;
      const ex = (em.x + em.drift * u + Math.sin(tt * 2.6 + em.ph * 10) * 0.012) * w;
      const ey = h * (1.04 - u * 1.06);
      const al = Math.sin(u * Math.PI);
      ctx.fillStyle = act === 0
        ? (u < 0.45 ? `rgba(255,232,148,${(al * 0.85).toFixed(3)})` : `rgba(255,92,48,${(al * 0.72).toFixed(3)})`)
        : (u < 0.45 ? `rgba(216,156,255,${(al * 0.85).toFixed(3)})` : `rgba(98,236,255,${(al * 0.72).toFixed(3)})`);
      ctx.beginPath(); ctx.arc(ex, ey, em.sz * dpr, 0, Math.PI * 2); ctx.fill();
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

  [feiyueImg, boss1Img, zHumanImg, zDragonImg, boss2Img].forEach((im) => im.addEventListener('load', () => draw(t)));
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
