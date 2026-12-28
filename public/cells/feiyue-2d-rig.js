/* ============================================================================
 * 绯月细胞 · Commercial 2D Full-Body Hand-Drawn Sprite Engine (BlazBlue / Muramasa Pipeline)
 * - 100% pure hand-drawn 24-frame HD anime sprite atlas (2160x1280, 6x4 cells @ 360x320)
 * - ZERO procedural code-drawn anatomy, ZERO pasted vector limbs, ZERO 3D primitive clothes
 * - Height-normalized & foot-anchored per frame for rock-solid baseline stability
 * - Dual render modes:
 *     1) 'hd2d'      : BlazBlue Entropy Effect / Muramasa crisp HD-2D cel-shaded anime
 *     2) 'deadcells' : Authentic Dead Cells pixel-art quantization + 1px dark silhouette outline
 * - 60 FPS procedural game-juice: squash/stretch, curved crimson-gold slash arcs,
 *   dynamic palace lantern & blood-moon lighting integration, wet-stone reflections!
 * ========================================================================== */
(function (global) {
  'use strict';

  const ATLAS_COLS = 7;
  const ATLAS_CW = 360;
  const ATLAS_CH = 320;
  const ATLAS_FOOT_X = 180;
  const ATLAS_FOOT_Y = 302;

  // Logical character cell on stage (scale ≈ 0.56 -> 268 * 0.56 ≈ 150px tall adult heroine!)
  const SCALE = 0.56;
  const CELL = {
    W: Math.round(ATLAS_CW * SCALE),       // 202
    H: Math.round(ATLAS_CH * SCALE),       // 179
    AX: Math.round(ATLAS_FOOT_X * SCALE),  // 101
    AY: Math.round(ATLAS_FOOT_Y * SCALE),  // 169
  };

  // Frame index map matching FeiyueUnifiedAtlasBuilder (7x4 = 26 frames)
  const F = {
    idle0: 0, idle1: 1, idle2: 2, idle3: 3, jump: 4, doubleJump: 5, fall: 6,
    dash: 7, run0: 8, run1: 9, run2: 10, run3: 11, run4: 12, run5: 13,
    run6: 14, run7: 15, wall: 16, windup: 17, slash1: 18, slash2: 19, slash3: 20,
    airSlash: 21, slam: 22, parry: 23, flask: 24, hurt: 25,
  };

  const ACTION_META = {
    idle:     { name: '待机呼吸 · IDLE',           dur: 1.45, loop: true },
    run:      { name: '疾跑前倾 · RUN',            dur: 0.46, loop: true },
    jump:     { name: '跃起踏莲 · JUMP',           dur: 0.90, loop: true },
    wall:     { name: '贴墙滑行 · WALL SLIDE',     dur: 0.60, loop: true },
    roll:     { name: '疾风闪避 · DASH (iFrame)',  dur: 0.34, loop: false, iframe: [0.02, 0.80] },
    slash1:   { name: '绯月斩Ⅰ · 拔刀横斩',         dur: 0.30, loop: false, hit: [0.22, 0.65], dmg: 26, crit: false, box: { x: 14, y: -124, w: 128, h: 92 } },
    slash2:   { name: '绯月斩Ⅱ · 回身斜挑',         dur: 0.32, loop: false, hit: [0.20, 0.66], dmg: 32, crit: false, box: { x: 12, y: -146, w: 132, h: 112 } },
    slash3:   { name: '绯月斩Ⅲ · 红月暴击重劈',     dur: 0.44, loop: false, hit: [0.30, 0.70], dmg: 68, crit: true,  box: { x: 10, y: -154, w: 146, h: 136 } },
    airSlash: { name: '空月斩 · AIR SLASH',        dur: 0.28, loop: false, hit: [0.16, 0.68], dmg: 28, crit: false, box: { x: 12, y: -128, w: 122, h: 102 } },
    slam:     { name: '空中下砸 · 震地红莲',        dur: 0.52, loop: false, hit: [0.14, 0.86], dmg: 52, crit: true,  box: { x: -92, y: -66, w: 184, h: 74 } },
    parry:    { name: '红蝶弹反 · PARRY',          dur: 0.38, loop: false, parryWin: [0.04, 0.64], box: { x: 10, y: -132, w: 74, h: 120 } },
    iai:      { name: '红月居合 · 瞬步拔刀斩',      dur: 0.66, loop: false, hit: [0.26, 0.66], dmg: 85, crit: true,  box: { x: -36, y: -132, w: 230, h: 108 } },
    flask:    { name: '饮朱汐血瓶 · FLASK',         dur: 0.82, loop: false },
    hurt:     { name: '受击硬直 · HURT',           dur: 0.32, loop: false },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }

  class Feiyue2DRig {
    constructor() {
      this.W = CELL.W;
      this.H = CELL.H;
      this.AX = CELL.AX;
      this.AY = CELL.AY;
      this.DPR = 2; // 404x358 crisp HiDPI offscreen sprite buffer for crystal-sharp 2.2x zoom!

      this.buf = document.createElement('canvas');
      this.buf.width = this.W * this.DPR;
      this.buf.height = this.H * this.DPR;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = 'high';

      // Optional Dead Cells pixel-quantization buffer (~96x85 -> ~64px tall classic Dead Cells sprite!)
      this.pixW = 96;
      this.pixH = 85;
      this.pixCanvas = document.createElement('canvas');
      this.pixCanvas.width = this.pixW;
      this.pixCanvas.height = this.pixH;
      this.pctx = this.pixCanvas.getContext('2d', { willReadFrequently: true });

      this.renderStyle = 'hd2d'; // 'hd2d' | 'deadcells'
      this.atlas = new Image();
      this.atlas.decoding = 'async';
      this.ready = false;
      this.atlas.onload = () => { this.ready = true; };
      this.atlas.src = './assets/feiyue-hd-atlas.png?v=2d2';

      this.curState = {
        frame: F.idle0,
        ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        slashArc: null,
        parryWard: 0, glint: 0, sheathGlint: 0, slamAura: 0,
      };
    }

    setRenderStyle(style) {
      this.renderStyle = style === 'deadcells' ? 'deadcells' : 'hd2d';
    }

    _evalFrame(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const vy = opts.vy || 0;
      const parryFlash = opts.parryFlash || 0;
      const st = {
        frame: F.idle0,
        ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        slashArc: null,
        parryWard: 0, glint: 0, sheathGlint: 0, slamAura: 0,
      };

      if (action === 'idle') {
        // Smooth 6-step ping-pong breeze loop over 4 hand-drawn idle frames!
        const seq = [F.idle0, F.idle1, F.idle2, F.idle3, F.idle2, F.idle1];
        st.frame = seq[Math.floor(t * seq.length) % seq.length];
        const b = Math.sin(t * Math.PI * 2);
        st.sy = 1 + b * 0.008;
        st.sx = 1 - b * 0.004;
      } else if (action === 'run') {
        // Silky 8-frame master-matched sprint cycle (same exact artist/face as Idle!)
        // Harmonize subtle forward lean on upright passing frames so the sprint flows smoothly
        const seq  = [F.run0, F.run1, F.run2, F.run3, F.run4, F.run5, F.run6, F.run7];
        const lean = [0.10,   0.11,   0.10,   0.02,   0.10,   0.11,   0.06,   0.02];
        const bob  = [0,      -2,     -4.5,   -7,     0,      -2,     -4.5,   -7];
        const idx = Math.floor(t * seq.length) % seq.length;
        st.frame = seq[idx];
        st.oy = bob[idx];
        st.rot = lean[idx];
      } else if (action === 'jump') {
        const phase = opts.preview ? t : (vy < -50 ? 0.20 : vy > 60 ? 0.80 : 0.50);
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.35 && t < 0.65);
        if (lotus) {
          const k = opts.preview ? Math.sin(((t - 0.35) / 0.30) * Math.PI) : Math.sin(opts.doubleJumpSpin * Math.PI);
          st.frame = F.doubleJump;
          st.oy = -10 - k * 10;
          st.rot = (k - 0.5) * 0.14;
        } else if (phase < 0.48) {
          st.frame = F.jump;
          st.oy = -8;
        } else {
          st.frame = F.fall;
          st.oy = -6;
        }
      } else if (action === 'wall') {
        st.frame = F.wall;
        st.ox = 6;
      } else if (action === 'roll') {
        // Sleek BlazBlue / Katana ZERO low dash-evade (zero goofy spinning ball!)
        st.frame = F.dash;
        const k = Math.sin(t * Math.PI);
        st.ox = k * 8;
        st.sx = 1 + k * 0.06;
        st.sy = 1 - k * 0.05;
      } else if (action === 'slash1') {
        if (t < 0.20) {
          st.frame = F.windup;
          st.ox = -6 * easeOut(t / 0.20);
        } else {
          st.frame = F.slash1;
          const k = easeOut((t - 0.20) / 0.80);
          st.ox = lerp(12, 2, k);
          if (t < 0.68) {
            st.slashArc = { kind: 'horiz', p: (t - 0.20) / 0.48, hot: false };
          }
          if (t > 0.84) st.sheathGlint = (t - 0.84) / 0.16;
        }
      } else if (action === 'slash2') {
        if (t < 0.16) {
          st.frame = F.windup;
          st.ox = -4;
        } else {
          st.frame = F.slash2;
          const k = easeOut((t - 0.16) / 0.84);
          st.ox = lerp(10, 2, k);
          st.oy = -Math.sin(k * Math.PI) * 8;
          if (t < 0.68) {
            st.slashArc = { kind: 'rise', p: (t - 0.16) / 0.52, hot: false };
          }
        }
      } else if (action === 'slash3') {
        if (t < 0.30) {
          st.frame = F.slash2;
          const k = easeOut(t / 0.30);
          st.ox = -8 * k;
          st.oy = -8 * k;
          st.rot = -0.08 * k;
          st.glint = Math.sin(k * Math.PI);
        } else {
          st.frame = F.slash3;
          const k = easeOut((t - 0.30) / 0.70);
          st.ox = lerp(18, 4, k);
          if (t < 0.72) {
            st.slashArc = { kind: 'cleave', p: (t - 0.30) / 0.42, hot: true };
          }
          if (t > 0.82) st.sheathGlint = (t - 0.82) / 0.18;
        }
      } else if (action === 'airSlash') {
        st.frame = t < 0.14 ? F.jump : F.airSlash;
        st.oy = -6;
        if (t >= 0.14 && t < 0.70) {
          st.slashArc = { kind: 'air', p: (t - 0.14) / 0.56, hot: false };
        }
      } else if (action === 'slam') {
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          st.frame = F.slam;
          st.oy = opts.preview ? lerp(-54, -4, easeOut(t / 0.42)) : -8;
          st.slamAura = 1;
        } else {
          st.frame = F.windup;
          const k = opts.preview ? (t - 0.42) / 0.58 : t;
          st.sy = lerp(0.88, 1.0, easeOut(k));
          st.sx = lerp(1.12, 1.0, easeOut(k));
          st.slamAura = Math.max(0, 1 - k * 1.8);
        }
      } else if (action === 'parry') {
        st.frame = F.parry;
        const k = t < 0.18 ? easeOut(t / 0.18) : 1 - clamp((t - 0.64) / 0.36, 0, 1);
        st.ox = -5 * k;
        st.parryWard = clamp(k + parryFlash * 0.9, 0, 1.5);
      } else if (action === 'iai') {
        if (t < 0.26) {
          st.frame = F.windup;
          const k = easeOut(t / 0.26);
          st.ox = -10 * k;
          st.glint = k;
        } else if (t < 0.58) {
          const k = easeOut((t - 0.26) / 0.32);
          st.frame = k < 0.38 ? F.dash : F.slash1;
          st.ox = opts.preview ? lerp(-10, 26, k) : 14;
          st.slashArc = { kind: 'iai', p: k, hot: true };
        } else {
          const k = (t - 0.58) / 0.42;
          st.frame = k < 0.45 ? F.slash1 : F.idle0;
          st.ox = opts.preview ? lerp(26, 2, k) : lerp(14, 0, k);
          st.sheathGlint = Math.sin(clamp((k - 0.22) / 0.60, 0, 1) * Math.PI);
        }
      } else if (action === 'flask') {
        st.frame = F.flask;
      } else if (action === 'hurt') {
        st.frame = F.hurt;
        st.ox = -10 * Math.sin(t * Math.PI);
      }

      return st;
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      this.curState = this._evalFrame(action, u, opts);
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
        bc.translate(this.AX + st.ox, this.AY + st.oy);
        if (st.rot) bc.rotate(st.rot);
        bc.scale((opts.squashX || 1) * st.sx, (opts.squashY || 1) * st.sy);
        bc.drawImage(this.atlas, sx, sy, ATLAS_CW, ATLAS_CH, -this.AX, -this.AY, this.W, this.H);
        bc.restore();

        // Atmospheric Palace Night & Warm Lantern Lighting Integration (melts sprite seamlessly into stage-palace-bg!)
        if (opts.palaceLighting) {
          const warm = opts.lanternWarmth || 0;
          bc.save();
          bc.globalCompositeOperation = 'source-atop';
          const lg = bc.createLinearGradient(0, 14, 0, this.AY);
          lg.addColorStop(0,    'rgba(255, 118, 138, ' + (0.11 + warm * 0.08) + ')'); // Crimson moonlight + lantern top highlight
          lg.addColorStop(0.48, 'rgba(38, 18, 40, '   + (0.12 - warm * 0.06) + ')'); // Subtle night palace mood
          lg.addColorStop(1,    'rgba(14, 8, 22, 0.24)');                             // Grounded floor shadow fade at boots
          bc.fillStyle = lg;
          bc.fillRect(0, 0, this.W, this.H);
          if (warm > 0.05) {
            const wg = bc.createRadialGradient(this.AX, this.AY - 96, 10, this.AX, this.AY - 76, 110);
            wg.addColorStop(0, 'rgba(255, 188, 98, ' + (warm * 0.16) + ')');
            wg.addColorStop(1, 'rgba(255, 140, 60, 0)');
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

      // Blit onto stage
      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale(facing, 1);
      if (this.renderStyle === 'deadcells') ctx.imageSmoothingEnabled = false;
      if (opts.rimLight !== false) {
        ctx.shadowColor = 'rgba(255, 72, 108, 0.34)';
        ctx.shadowBlur = this.renderStyle === 'deadcells' ? 4 : 10;
        ctx.shadowOffsetX = 1.5;
        ctx.shadowOffsetY = -1.5;
      }
      ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.shadowBlur = 0;
      ctx.imageSmoothingEnabled = true;

      // 60 FPS Commercial Curved Crimson-Gold Slash Arcs & Combat VFX!
      if (st.slashArc) this._drawCrescentSlashVfx(ctx, st.slashArc);
      const pf = opts.parryFlash || 0;
      if (st.parryWard > 0.05) this._drawParryWard(ctx, st.parryWard, time, pf);
      if (st.glint > 0.05) this._drawGlintStar(ctx, -14, -74, 9 + st.glint * 22, '#fff8d6', '#ff3b5c');
      if (st.sheathGlint > 0.05) this._drawGlintStar(ctx, -12, -72, 9 + st.sheathGlint * 20, '#ffffff', '#ffe48f');
      if (st.slamAura > 0.05) this._drawSlamAura(ctx, st.slamAura, time);
      ctx.restore();

      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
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

    // ==================== 60 FPS Curved Anime Sword Slash Crescent VFX ====================
    _drawCrescentSlashVfx(ctx, arc) {
      const p = clamp(arc.p, 0, 1);
      const alpha = Math.sin(p * Math.PI) * (arc.hot ? 0.96 : 0.88);
      if (alpha <= 0.03) return;

      ctx.save();
      ctx.globalAlpha = alpha;
      let cx = 22, cy = -78, rx = 98, ry = 54, a0 = -0.95, a1 = 0.58, tilt = -0.08;
      if (arc.kind === 'horiz') {
        cx = 28; cy = -74; rx = 104; ry = 42; a0 = -0.78; a1 = 0.62; tilt = 0.04;
      } else if (arc.kind === 'rise') {
        cx = 22; cy = -86; rx = 96; ry = 88; a0 = 0.72; a1 = -1.25; tilt = -0.18;
      } else if (arc.kind === 'cleave') {
        cx = 24; cy = -76; rx = 118; ry = 98; a0 = -1.55; a1 = 0.55; tilt = 0.08;
      } else if (arc.kind === 'air') {
        cx = 24; cy = -82; rx = 98; ry = 70; a0 = -1.15; a1 = 0.75; tilt = 0.02;
      } else if (arc.kind === 'iai') {
        cx = 32; cy = -72; rx = 148; ry = 36; a0 = -0.58; a1 = 0.42; tilt = -0.05;
      }

      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      // Build crescent ribbon between outer ellipse (rx, ry) and shifted inner ellipse!
      const steps = 22;
      const head = lerp(a0, a1, clamp(p * 1.45, 0, 1));
      const tail = lerp(a0, a1, clamp((p - 0.22) * 1.15, 0, 1));
      if (Math.abs(head - tail) < 0.04) { ctx.restore(); return; }

      const drawRibbon = (scaleIn, fill, blur) => {
        ctx.save();
        if (blur) { ctx.shadowColor = arc.hot ? '#ff2b52' : '#d6183c'; ctx.shadowBlur = blur; }
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const f = i / steps;
          const a = lerp(tail, head, f);
          const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        for (let i = steps; i >= 0; i--) {
          const f = i / steps;
          const a = lerp(tail, head, f);
          const thick = Math.sin(f * Math.PI) * scaleIn;
          const x = Math.cos(a) * (rx * (1 - thick)), y = Math.sin(a) * (ry * (1 - thick));
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      drawRibbon(arc.hot ? 0.34 : 0.28, arc.hot ? '#e01638' : '#b81030', 16);
      drawRibbon(arc.hot ? 0.19 : 0.15, arc.hot ? '#ffe38a' : '#ff7a96', 8);
      drawRibbon(0.07, '#ffffff', 0);
      ctx.restore();
    }

    _drawParryWard(ctx, strength, time, flash) {
      ctx.save();
      const x = 44, y = -82;
      const pulse = 1 + Math.sin(time * 22) * 0.06 + flash * 0.35;
      ctx.globalAlpha = clamp(strength * 0.92, 0, 1);
      ctx.shadowColor = flash > 0.2 ? '#ffffff' : '#ffcf66'; ctx.shadowBlur = 16;
      ctx.strokeStyle = flash > 0.2 ? '#ffffff' : '#ffe38a'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(x - 14, y, 26 * pulse, 54 * pulse, 0, -1.05, 1.05); ctx.stroke();
      ctx.strokeStyle = '#ff385c'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x - 17, y, 22 * pulse, 46 * pulse, 0, -0.95, 0.95); ctx.stroke();

      const w = 14 * pulse;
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
      ctx.globalAlpha = clamp(alpha * 0.84, 0, 1);
      const flick = Math.sin(time * 38) * 4;
      ctx.fillStyle = '#cf1638';
      ctx.beginPath();
      ctx.moveTo(0, 8); ctx.lineTo(-30 - flick, -74); ctx.lineTo(0, -152); ctx.lineTo(30 + flick, -74);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.moveTo(0, 4); ctx.lineTo(-13, -64); ctx.lineTo(0, -120); ctx.lineTo(13, -64);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  global.FeiyueRig = Feiyue2DRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_CELL = CELL;
})(window);
