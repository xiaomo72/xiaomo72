(() => {
  'use strict';
  const stage = document.querySelector('.p-survival .surv-canvas');
  if (!stage) return;
  const host = stage.closest('.p-survival');
  const ctx = stage.getContext('2d');
  if (!ctx || !host) return;

  const rm = matchMedia('(prefers-reduced-motion:reduce)');
  const IW = 1280, IH = 720;
  let vis = false, raf = 0, t = 0, last = 0, w = 0, h = 0;

  // Pre-seeded deterministic rain drops, embers, splashes, spores
  const drops = Array.from({ length: 46 }, (_, i) => ({
    x: (i * 0.6180339) % 1,
    y: (i * 0.381966) % 1,
    len: 14 + (i % 5) * 6,
    spd: 0.72 + (i % 4) * 0.18,
    alpha: 0.16 + (i % 3) * 0.09
  }));
  const embers = Array.from({ length: 18 }, (_, i) => ({
    ph: i * 0.41,
    rad: 0.015 + (i % 4) * 0.014,
    spd: 0.55 + (i % 5) * 0.16,
    sz: 1.4 + (i % 3) * 0.9
  }));
  const spores = Array.from({ length: 12 }, (_, i) => ({
    ph: i * 0.63,
    ox: ((i * 37) % 100) / 100 - 0.5,
    spd: 0.28 + (i % 4) * 0.09
  }));

  function jaggedBolt(x0, y0, x1, y1, segs, amp, seed) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < segs; i++) {
      const u = i / segs;
      const jitter = Math.sin(seed * 17.3 + i * 9.7) * amp * Math.sin(u * Math.PI);
      ctx.lineTo(x0 + dx * u + nx * jitter, y0 + dy * u + ny * jitter);
    }
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  function draw(now) {
    if (!w || !h) return;
    const calm = rm.matches;
    const tt = calm ? 1.2 : now;

    // Exact match to CSS object-fit: cover; object-position: 66% 48%
    const sc = Math.max(w / IW, h / IH);
    const dw = IW * sc, dh = IH * sc;
    const ox = (w - dw) * 0.66;
    const oy = (h - dh) * 0.48;
    const X = nx => ox + nx * dw;
    const Y = ny => oy + ny * dh;

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    // 1. Periodic subtle storm lightning sky illumination
    const stormCycle = tt % 5.4;
    const skyFlash = stormCycle < 0.14 ? Math.sin((stormCycle / 0.14) * Math.PI) * 0.18
      : (stormCycle > 0.2 && stormCycle < 0.31 ? Math.sin(((stormCycle - 0.2) / 0.11) * Math.PI) * 0.11 : 0);
    if (skyFlash > 0.01) {
      ctx.fillStyle = `rgba(165, 240, 255, ${skyFlash.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Sweeping Lighthouse Searchlight Beam (left harbor)
    const lhX = X(0.091), lhY = Y(0.392);
    const sweepAng = -0.06 + Math.sin(tt * 0.72) * 0.16;
    ctx.save();
    ctx.translate(lhX, lhY);
    ctx.rotate(sweepAng);
    const beamLen = dw * 0.28;
    const bg = ctx.createLinearGradient(0, 0, beamLen, 0);
    bg.addColorStop(0, 'rgba(255, 244, 198, 0.34)');
    bg.addColorStop(0.55, 'rgba(220, 246, 255, 0.12)');
    bg.addColorStop(1, 'rgba(220, 246, 255, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -2 * sc);
    ctx.lineTo(beamLen, -34 * sc);
    ctx.lineTo(beamLen, 34 * sc);
    ctx.lineTo(0, 2 * sc);
    ctx.closePath();
    ctx.fill();
    // Lantern core pulse
    const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, 16 * sc);
    lg.addColorStop(0, `rgba(255,250,220,${(0.75 + Math.sin(tt * 3.2) * 0.2).toFixed(2)})`);
    lg.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(0, 0, 16 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Crimson Blood Moon Pulsing Aura
    const mX = X(0.742), mY = Y(0.145);
    const mR = (68 + Math.sin(tt * 1.9) * 11) * sc;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const mg = ctx.createRadialGradient(mX, mY, mR * 0.18, mX, mY, mR * 1.45);
    mg.addColorStop(0, `rgba(255, 92, 118, ${(0.34 + Math.sin(tt * 2.1) * 0.12).toFixed(2)})`);
    mg.addColorStop(0.55, 'rgba(230, 42, 78, 0.14)');
    mg.addColorStop(1, 'rgba(230, 42, 78, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mX, mY, mR * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Crackling Cyan Electric Arc Pylon (center-left pier)
    const arcX = X(0.391), arcY = Y(0.464);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const arcGlow = ctx.createRadialGradient(arcX, arcY, 0, arcX, arcY, 34 * sc);
    arcGlow.addColorStop(0, `rgba(180, 252, 255, ${(0.72 + Math.sin(tt * 18) * 0.22).toFixed(2)})`);
    arcGlow.addColorStop(0.5, 'rgba(56, 210, 255, 0.26)');
    arcGlow.addColorStop(1, 'rgba(56, 210, 255, 0)');
    ctx.fillStyle = arcGlow;
    ctx.beginPath();
    ctx.arc(arcX, arcY, 34 * sc, 0, Math.PI * 2);
    ctx.fill();

    const boltTick = Math.floor(tt * 11);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(130, 244, 255, 0.85)';
    ctx.lineWidth = Math.max(1.2, 2.2 * sc);
    jaggedBolt(arcX, arcY, X(0.455 + Math.sin(boltTick) * 0.02), Y(0.395 + Math.cos(boltTick * 1.7) * 0.025), 6, 12 * sc, boltTick);
    ctx.strokeStyle = 'rgba(235, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(0.8, 1.1 * sc);
    jaggedBolt(arcX, arcY, X(0.375 + Math.cos(boltTick * 2.1) * 0.018), Y(0.565), 5, 8 * sc, boltTick + 3.1);
    ctx.restore();

    // 5. 汐鲸 Acoustic Sonic Wave Rings Firing Continuously Toward Root Witch
    const gX = X(0.582), gY = Y(0.562), tX = X(0.752), tY = Y(0.462);
    const beamAng = Math.atan2(tY - gY, tX - gX);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const u = (tt * 1.35 + i * 0.25) % 1;
      const rx = gX + (tX - gX) * u;
      const ry = gY + (tY - gY) * u;
      const radY = (9 + u * 24) * sc;
      const radX = radY * 0.42;
      const al = Math.sin(u * Math.PI) * 0.88;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(beamAng);
      ctx.strokeStyle = `rgba(116, 240, 255, ${al.toFixed(2)})`;
      ctx.lineWidth = Math.max(1.4, (3.2 - u * 1.4) * sc);
      ctx.beginPath();
      ctx.ellipse(0, 0, radX, radY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(235, 255, 255, ${(al * 0.75).toFixed(2)})`;
      ctx.lineWidth = Math.max(0.8, 1.2 * sc);
      ctx.beginPath();
      ctx.ellipse(0, 0, radX * 0.78, radY * 0.78, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Sonic muzzle flash & impact burst
    const mf = 0.55 + Math.sin(tt * 22) * 0.35;
    const mfg = ctx.createRadialGradient(gX, gY, 0, gX, gY, 18 * sc);
    mfg.addColorStop(0, `rgba(220,255,255,${mf.toFixed(2)})`);
    mfg.addColorStop(1, 'rgba(64,224,255,0)');
    ctx.fillStyle = mfg;
    ctx.beginPath();
    ctx.arc(gX, gY, 18 * sc, 0, Math.PI * 2);
    ctx.fill();

    const impP = (tt * 2.7) % 1;
    ctx.strokeStyle = `rgba(145, 245, 255, ${(1 - impP) * 0.75})`;
    ctx.lineWidth = Math.max(1, 2 * sc);
    ctx.beginPath();
    ctx.arc(tX, tY, (6 + impP * 26) * sc, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 6. 星猫 Violet Star Bolts + Staff Twinkle
    const catX = X(0.806), catY = Y(0.576);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const u = (tt * 1.65 + i * 0.33) % 1;
      const sx = catX + (X(0.858) - catX) * u + (i - 1) * 18 * sc * u;
      const sy = catY + (Y(0.455) - catY) * u - (i === 1 ? 14 : 4) * sc * u;
      const al = Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(232, 162, 255, ${(al * 0.92).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (3.2 + (1 - u) * 2) * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 248, 220, ${al.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 7. 绯语 Swirling Amber Flame Embers + Magic Ring Pulse
    const fX = X(0.875), fY = Y(0.735);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(fX, fY, 6 * sc, fX, fY, 62 * sc);
    fg.addColorStop(0, `rgba(255, 196, 86, ${(0.22 + Math.sin(tt * 5.2) * 0.08).toFixed(2)})`);
    fg.addColorStop(0.6, 'rgba(255, 108, 36, 0.14)');
    fg.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fX, fY, 62 * sc, 0, Math.PI * 2);
    ctx.fill();
    for (const em of embers) {
      const u = (tt * em.spd + em.ph) % 1;
      const ang = em.ph * 4 + tt * 2.4;
      const ex = fX + Math.cos(ang) * (dw * em.rad) * (0.7 + u * 0.6);
      const ey = fY + 14 * sc - u * 86 * sc;
      const al = Math.sin(u * Math.PI);
      ctx.fillStyle = u < 0.45 ? `rgba(255,235,150,${al.toFixed(2)})` : `rgba(255,130,52,${(al * 0.9).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, em.sz * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 8. 星龙 Frost Spear Glint + 糯玉米 Purple Cursed Sparks + Root Witch Glowing Eyes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // Frost spear crystal glint
    const spX = X(0.692), spY = Y(0.728);
    const gl = 0.4 + 0.6 * Math.abs(Math.sin(tt * 3.4));
    ctx.strokeStyle = `rgba(205, 248, 255, ${gl.toFixed(2)})`;
    ctx.lineWidth = Math.max(1, 1.5 * sc);
    const gs = (8 + gl * 6) * sc;
    ctx.beginPath();
    ctx.moveTo(spX - gs, spY); ctx.lineTo(spX + gs, spY);
    ctx.moveTo(spX, spY - gs); ctx.lineTo(spX, spY + gs);
    ctx.stroke();

    // Corn dark-crimson floating sparks
    for (let i = 0; i < 4; i++) {
      const u = (tt * 0.9 + i * 0.25) % 1;
      const cx = X(0.618) + (i - 1.5) * 22 * sc - u * 18 * sc;
      const cy = Y(0.365) + u * 44 * sc;
      const al = Math.sin(u * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(255, 88, 148, ${al.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.6 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    // Root Witch flickering emerald eyes & drifting spores
    const e1X = X(0.824), e2X = X(0.838), eY = Y(0.312);
    const ePulse = 0.65 + Math.sin(tt * 4.5) * 0.3;
    for (const ex of [e1X, e2X]) {
      const eg = ctx.createRadialGradient(ex, eY, 0, ex, eY, 11 * sc);
      eg.addColorStop(0, `rgba(170, 255, 130, ${ePulse.toFixed(2)})`);
      eg.addColorStop(1, 'rgba(80, 235, 95, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, eY, 11 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const sp of spores) {
      const u = (tt * sp.spd + sp.ph) % 1;
      const sx = X(0.84) + sp.ox * 120 * sc + Math.sin(tt * 2 + sp.ph) * 10 * sc;
      const sy = Y(0.55) - u * 150 * sc;
      ctx.fillStyle = `rgba(148, 255, 168, ${(Math.sin(u * Math.PI) * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.9 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 9. Driving 60 FPS Harbor Storm Rain + Deck Splashes
    ctx.strokeStyle = 'rgba(186, 238, 255, 0.38)';
    ctx.lineCap = 'round';
    for (const d of drops) {
      const u = (d.y + tt * d.spd) % 1;
      const rx = ((d.x - u * 0.16) % 1 + 1) % 1 * w;
      const ry = u * h;
      ctx.globalAlpha = d.alpha;
      ctx.lineWidth = Math.max(0.8, 1.15 * sc);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - d.len * 0.28 * sc, ry + d.len * sc);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function fit() {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2.5);
    const nw = Math.round(r.width * dpr), nh = Math.round(r.height * dpr);
    if (nw !== w || nh !== h) { stage.width = w = nw; stage.height = h = nh; }
    draw(t);
  }
  function tick(s) {
    raf = 0;
    if (!vis || document.hidden || rm.matches) return;
    if (last) t = (t + Math.min(0.08, (s - last) / 1000)) % 360;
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
  new ResizeObserver(fit).observe(host);
  window.addEventListener('resize', fit);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }, { rootMargin: '40px' }).observe(host);
  document.addEventListener('visibilitychange', sync);
  rm.addEventListener('change', sync);
  fit();
  sync();
})();
