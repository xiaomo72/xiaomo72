(() => {
  'use strict';
  const stage = document.querySelector('.p-cells .cells-canvas');
  if (!stage) return;
  const host = stage.closest('.p-cells');
  const artEl = host ? host.querySelector('.cells-art') : null;
  const ctx = stage.getContext('2d');
  if (!ctx || !host) return;

  const rm = matchMedia('(prefers-reduced-motion:reduce)');
  const IW = 1344, IH = 756;
  let vis = false, hovered = false, raf = 0, t = 0, last = 0, w = 0, h = 0;
  let artBox = { left: 0, top: 0, width: 0, height: 0, posX: 0.62, posY: 0.40 };
  let hoverSlashT = 0;

  // Deterministic seeded 3-depth tumbling crimson sakura petals across the full card
  const petals = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 0.6180339) % 1,
    y: (i * 0.381966) % 1,
    vx: 0.055 + (i % 5) * 0.022,
    vy: 0.045 + (i % 4) * 0.020,
    sz: 2.8 + (i % 4) * 1.45,
    rot: i * 1.13,
    vr: (i % 2 === 0 ? 1 : -1) * (1.4 + (i % 4) * 0.55),
    ph: i * 0.77,
    hue: i % 3 === 0 ? '#ffd8b0' : (i % 3 === 1 ? '#ff627e' : '#ff3258'),
    alpha: 0.48 + (i % 3) * 0.19,
  }));

  // Rising blazing demon embers
  const embers = Array.from({ length: 28 }, (_, i) => ({
    x: 0.18 + ((i * 0.371) % 0.82),
    ph: (i * 0.293) % 1,
    spd: 0.20 + (i % 5) * 0.075,
    drift: (i % 2 === 0 ? -1 : 1) * (0.02 + (i % 3) * 0.014),
    sz: 1.3 + (i % 3) * 0.85,
  }));

  // Luminous turquoise Moon-Soul orbs rising softly along the palace silhouette
  const souls = Array.from({ length: 9 }, (_, i) => ({
    x: 0.08 + ((i * 0.417) % 0.84),
    ph: (i * 0.37) % 1,
    spd: 0.10 + (i % 3) * 0.04,
    sz: 2.0 + (i % 3) * 0.8,
  }));

  // Cubic Bezier helper along Feiyue's iconic flaming crescent slash arc in the key art
  function slashPoint(u, X, Y) {
    // From katana tip (0.658, 0.274) arcing right-down through (0.875, 0.435) & (0.910, 0.675) to bottom sweep (0.675, 0.835)
    const p0x = X(0.658), p0y = Y(0.274);
    const p1x = X(0.885), p1y = Y(0.410);
    const p2x = X(0.918), p2y = Y(0.695);
    const p3x = X(0.668), p3y = Y(0.838);
    const m = 1 - u;
    const x = m * m * m * p0x + 3 * m * m * u * p1x + 3 * m * u * u * p2x + u * u * u * p3x;
    const y = m * m * m * p0y + 3 * m * m * u * p1y + 3 * m * u * u * p2y + u * u * u * p3y;
    return [x, y];
  }

  function updateArtBox() {
    const hr = host.getBoundingClientRect();
    if (!hr.width || !hr.height) return;
    const dpr = w / hr.width;
    if (artEl) {
      const ar = artEl.getBoundingClientRect();
      const cs = getComputedStyle(artEl);
      const pos = (cs.objectPosition || '62% 36%').split(/\s+/);
      const px = parseFloat(pos[0]) / 100;
      const py = parseFloat(pos[1]) / 100;
      artBox = {
        left: (ar.left - hr.left) * dpr,
        top: (ar.top - hr.top) * dpr,
        width: ar.width * dpr,
        height: ar.height * dpr,
        posX: Number.isFinite(px) ? px : 0.62,
        posY: Number.isFinite(py) ? py : 0.36,
      };
    } else {
      artBox = { left: 0, top: 0, width: w, height: h, posX: 0.62, posY: 0.36 };
    }
  }

  function draw(now) {
    if (!w || !h) return;
    const calm = rm.matches;
    const tt = calm ? 1.5 : now;
    const dpr = Math.min(devicePixelRatio || 1, 2);

    // Exact mapping onto artEl (matching CSS object-fit: cover + object-position)
    const aw = artBox.width || w;
    const ah = artBox.height || h;
    const sc = Math.max(aw / IW, ah / IH);
    const dw = IW * sc, dh = IH * sc;
    const ox = artBox.left + (aw - dw) * artBox.posX;
    const oy = artBox.top + (ah - dh) * artBox.posY;
    const X = nx => ox + nx * dw;
    const Y = ny => oy + ny * dh;

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    // 1. Drifting Crimson-Indigo Moonlit Mist Ribbons across entire banner (connects left title & right arena)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      const mx = ((tt * (18 + i * 9) + i * w * 0.42) % (w * 1.45)) - w * 0.22;
      const my = h * (0.72 + i * 0.11);
      const mr = w * (0.24 + i * 0.06);
      const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
      mg.addColorStop(0, i === 1 ? 'rgba(220, 38, 76, 0.16)' : 'rgba(130, 56, 128, 0.13)');
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mx, my, mr, h * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Colossal Blood Moon Pulsing Eclipse Corona & Slowly Rotating Sacred Ring (0.595, 0.245)
    const moonX = X(0.595), moonY = Y(0.245);
    const moonR = 148 * sc;
    const moonPulse = 0.5 + 0.5 * Math.sin(tt * 2.1);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const corona = ctx.createRadialGradient(moonX, moonY, moonR * 0.45, moonX, moonY, moonR * (1.55 + moonPulse * 0.22));
    corona.addColorStop(0, `rgba(255, 84, 108, ${(0.28 + moonPulse * 0.16).toFixed(3)})`);
    corona.addColorStop(0.52, `rgba(204, 24, 56, ${(0.18 + moonPulse * 0.08).toFixed(3)})`);
    corona.addColorStop(1, 'rgba(180, 12, 42, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rotating crimson-gold eclipse ring hugging the moon's rim
    ctx.translate(moonX, moonY);
    ctx.rotate(tt * 0.22);
    ctx.strokeStyle = `rgba(255, 198, 124, ${(0.22 + moonPulse * 0.16).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, 2.0 * sc);
    ctx.setLineDash([28 * sc, 18 * sc, 10 * sc, 24 * sc]);
    ctx.beginPath();
    ctx.arc(0, 0, moonR * 1.06, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Blazing Living Flame-Slash Surge Racing Along Feiyue's Crescent Katana Arc!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cycle = (tt * (hovered ? 1.05 : 0.72)) % 1;
    // Continuous glowing crimson-gold aura along the full blade arc
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      const segs = 22;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const [px, py] = slashPoint(u, X, Y);
        const jitter = Math.sin(tt * 14 + i * 0.9) * 3.5 * sc * Math.sin(u * Math.PI);
        if (i === 0) ctx.moveTo(px + jitter, py);
        else ctx.lineTo(px + jitter, py);
      }
      ctx.strokeStyle = pass === 0
        ? `rgba(255, 62, 74, ${(0.28 + Math.sin(tt * 6.5) * 0.12).toFixed(3)})`
        : `rgba(255, 224, 138, ${(0.22 + Math.sin(tt * 8.2) * 0.10).toFixed(3)})`;
      ctx.lineWidth = (pass === 0 ? 18 : 6.5) * sc;
      ctx.stroke();
    }

    // Sweeping razor-bright comet pulse racing from katana tip down the entire flame arc!
    const head = Math.min(1, cycle * 1.28);
    const tail = Math.max(0, head - 0.36);
    if (head > tail + 0.02) {
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const u0 = tail + (head - tail) * (i / steps);
        const u1 = tail + (head - tail) * ((i + 1) / steps);
        const f = (i + 1) / steps;
        const [x0, y0] = slashPoint(u0, X, Y);
        const [x1, y1] = slashPoint(u1, X, Y);
        const fade = Math.sin(Math.min(1, head) * Math.PI);
        ctx.strokeStyle = `rgba(255, 246, 208, ${(f * fade * 0.92).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, (2 + f * 9.5) * sc);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      // Blazing spark flare at the leading edge of the slash surge
      const [hx, hy] = slashPoint(Math.min(0.98, head), X, Y);
      const flare = ctx.createRadialGradient(hx, hy, 0, hx, hy, 34 * sc);
      flare.addColorStop(0, 'rgba(255, 252, 232, 0.92)');
      flare.addColorStop(0.42, 'rgba(255, 118, 52, 0.55)');
      flare.addColorStop(1, 'rgba(255, 42, 72, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(hx, hy, 34 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    // Periodic dramatic Sekiro Iai Blade Cross-Glint right at katana tip / hover burst!
    const glintWave = Math.pow(Math.max(0, Math.sin(tt * 2.4)), 10);
    const glint = Math.max(glintWave, hoverSlashT);
    if (glint > 0.05) {
      const gx = X(0.688), gy = Y(0.296);
      const gs = (22 + glint * 34) * sc;
      ctx.fillStyle = `rgba(255, 248, 224, ${(glint * 0.92).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(gx - gs * 1.9, gy); ctx.lineTo(gx, gy - gs * 0.14); ctx.lineTo(gx + gs * 1.9, gy); ctx.lineTo(gx, gy + gs * 0.14);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(gx, gy - gs * 1.25); ctx.lineTo(gx + gs * 0.12, gy); ctx.lineTo(gx, gy + gs * 1.25); ctx.lineTo(gx - gs * 0.12, gy);
      ctx.closePath(); ctx.fill();
    }

    // Hot sparks peeling off the flaming blade curve continuously!
    for (let i = 0; i < 12; i++) {
      const u = (tt * 0.95 + i * 0.083) % 1;
      const arcU = 0.14 + ((i * 0.27) % 0.78);
      const [bx, by] = slashPoint(arcU, X, Y);
      const sx = bx + (u * 48 * sc) * (i % 2 === 0 ? 1 : -0.65);
      const sy = by - u * 44 * sc + u * u * 24 * sc;
      const al = Math.sin(u * Math.PI);
      ctx.fillStyle = i % 2 === 0
        ? `rgba(255, 236, 152, ${(al * 0.95).toFixed(3)})`
        : `rgba(255, 92, 54, ${(al * 0.88).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (1.6 + (1 - u) * 2.2) * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Oni Samurai Boss Glowing Demon Eyes (0.872, 0.256 & 0.884, 0.254) + Odachi Steel Glint
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const eyeP = 0.65 + 0.35 * Math.sin(tt * 5.4);
    for (const [exN, eyN] of [[0.872, 0.256], [0.884, 0.254]]) {
      const ex = X(exN), ey = Y(eyN);
      const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 14 * sc);
      eg.addColorStop(0, `rgba(255, 240, 190, ${(eyeP * 0.95).toFixed(3)})`);
      eg.addColorStop(0.35, `rgba(255, 42, 68, ${(eyeP * 0.85).toFixed(3)})`);
      eg.addColorStop(1, 'rgba(255, 20, 48, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, 14 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    // Travelling silver-crimson gleam along the Oni Boss's raised Odachi!
    const odU = (tt * 0.58 + 0.35) % 1;
    if (odU < 0.45) {
      const k = odU / 0.45;
      const ox0 = X(0.805 + (0.955 - 0.805) * k);
      const oy0 = Y(0.275 + (0.088 - 0.275) * k);
      const al = Math.sin(k * Math.PI);
      const og = ctx.createRadialGradient(ox0, oy0, 0, ox0, oy0, 18 * sc);
      og.addColorStop(0, `rgba(255, 250, 236, ${(al * 0.9).toFixed(3)})`);
      og.addColorStop(0.5, `rgba(255, 108, 128, ${(al * 0.45).toFixed(3)})`);
      og.addColorStop(1, 'rgba(255, 50, 80, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(ox0, oy0, 18 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Warm Flickering Paper Lanterns on Palace Eaves
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [lxN, lyN, ph] of [[0.118, 0.806, 0.3], [0.340, 0.840, 2.1]]) {
      const lx = X(lxN), ly = Y(lyN);
      const fl = 0.72 + 0.28 * Math.sin(tt * 4.8 + ph);
      const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 42 * sc);
      lg.addColorStop(0, `rgba(255, 220, 132, ${(fl * 0.52).toFixed(3)})`);
      lg.addColorStop(0.5, `rgba(255, 128, 48, ${(fl * 0.20).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(255, 90, 24, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 42 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Floating Turquoise Moon-Soul Orbs (💠) Drifting Upward
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const s of souls) {
      const u = (tt * s.spd + s.ph) % 1;
      const sx = s.x * w + Math.sin(tt * 1.9 + s.ph * 8) * 16 * dpr;
      const sy = h * (1.06 - u * 0.82);
      const al = Math.sin(u * Math.PI) * 0.72;
      const r = s.sz * dpr;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.8);
      sg.addColorStop(0, `rgba(220, 255, 255, ${al.toFixed(3)})`);
      sg.addColorStop(0.4, `rgba(92, 238, 255, ${(al * 0.75).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(64, 210, 255, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 7. Rising Blazing Crimson-Gold Embers Across Full Card
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const em of embers) {
      const u = (tt * em.spd * (hovered ? 1.35 : 1) + em.ph) % 1;
      const ex = (em.x + em.drift * u + Math.sin(tt * 2.8 + em.ph * 10) * 0.014) * w;
      const ey = h * (1.05 - u * 1.08);
      const al = Math.sin(u * Math.PI);
      const r = em.sz * dpr;
      ctx.fillStyle = u < 0.45
        ? `rgba(255, 236, 156, ${(al * 0.92).toFixed(3)})`
        : `rgba(255, 92, 48, ${(al * 0.82).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 8. Swirling 3-Depth Tumbling Crimson Sakura Petals Streaming Across Entire Banner!
    const wind = hovered ? 1.48 : 1.0;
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
    if (hoverSlashT > 0) hoverSlashT = Math.max(0, hoverSlashT - dt * 2.2);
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

  host.addEventListener('pointerenter', () => { hovered = true; hoverSlashT = 1.0; });
  host.addEventListener('pointerleave', () => { hovered = false; });
  new ResizeObserver(fit).observe(host);
  window.addEventListener('resize', fit);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }, { rootMargin: '60px' }).observe(host);
  document.addEventListener('visibilitychange', sync);
  rm.addEventListener('change', sync);
  fit();
  sync();
})();
