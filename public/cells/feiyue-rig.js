/* ============================================================================
 * 绯月细胞 · Feiyue Illustrated HD-2D Sprite Rig & World-Integrated Renderer (r4)
 * - 16-frame illustrated sprite atlas (assets/feiyue-atlas.png, 4x4, 240x200)
 * - World-integrated ambient night lighting & warm lantern rim shading (zero "sticker" look!)
 * - Subtle cross-frame motion echo for fluid melee transitions + spring squash-and-stretch
 * - Wet-stone floor reflection helper + multi-layer anime crescent slash smears & parry ward
 * ========================================================================== */
(function (global) {
  'use strict';

  const CELL_W = 240;
  const CELL_H = 200;
  const ANCHOR_X = 115;
  const ANCHOR_Y = 186;

  const F = {
    IDLE: 0, RUN_A: 1, RUN_B: 2, RUN_C: 3,
    JUMP_RISE: 4, JUMP_FALL: 5, WALL: 6, DASH: 7,
    COIL: 8, SLASH1: 9, SLASH2: 10, SLASH3: 11,
    DIVE: 12, PARRY: 13, FLASK: 14, HURT: 15,
  };

  const ACTION_META = {
    idle:   { name: '待机呼吸 · IDLE',          dur: 1.60, loop: true },
    run:    { name: '疾跑前倾 · RUN',           dur: 0.46, loop: true },
    jump:   { name: '跃起二段跳 · JUMP',        dur: 0.96, loop: true },
    wall:   { name: '贴墙滑行 · WALL SLIDE',    dur: 0.60, loop: true },
    roll:   { name: '翻滚无敌 · ROLL (iFrame)', dur: 0.36, loop: false, iframe: [0.03, 0.78] },
    slash1: { name: '绯月斩Ⅰ · 拔刀横斩',        dur: 0.32, loop: false, hit: [0.22, 0.62], dmg: 26, crit: false, box: { x: 18, y: -112, w: 124, h: 78 } },
    slash2: { name: '绯月斩Ⅱ · 回身斜挑',        dur: 0.34, loop: false, hit: [0.22, 0.62], dmg: 32, crit: false, box: { x: 16, y: -136, w: 126, h: 102 } },
    slash3: { name: '绯月斩Ⅲ · 红月暴击重劈',    dur: 0.48, loop: false, hit: [0.34, 0.68], dmg: 68, crit: true,  box: { x: 14, y: -148, w: 142, h: 138 } },
    slam:   { name: '空中下砸 · 震地红莲',       dur: 0.56, loop: false, hit: [0.15, 0.85], dmg: 52, crit: true,  box: { x: -96, y: -64, w: 192, h: 72 } },
    parry:  { name: '红蝶弹反 · PARRY',         dur: 0.42, loop: false, parryWin: [0.06, 0.58], box: { x: 14, y: -128, w: 72, h: 112 } },
    iai:    { name: '红月居合 · 瞬步拔刀斩',     dur: 0.72, loop: false, hit: [0.28, 0.66], dmg: 85, crit: true,  box: { x: -36, y: -124, w: 230, h: 98 } },
    flask:  { name: '饮朱汐血瓶 · FLASK',        dur: 0.85, loop: false },
    hurt:   { name: '受击硬直 · HURT',          dur: 0.34, loop: false },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }

  class FeiyueRig {
    constructor() {
      this.atlas = new Image();
      this.ready = false;
      this.atlas.onload = () => { this.ready = true; };
      this.atlas.src = './assets/feiyue-atlas.png?v=r4';

      this.buf = document.createElement('canvas');
      this.buf.width = CELL_W;
      this.buf.height = CELL_H;
      this.bctx = this.buf.getContext('2d');

      // Previous-frame motion echo buffer (softens fast frame transitions!)
      this.prevBuf = document.createElement('canvas');
      this.prevBuf.width = CELL_W;
      this.prevBuf.height = CELL_H;
      this.pctx = this.prevBuf.getContext('2d');

      this.lastFrameIdx = F.IDLE;
      this.echoAlpha = 0;
    }

    updatePhysics() {}

    evalFrame(action, u, opts = {}) {
      const t = clamp(u, 0, 1);
      const vy = opts.vy || 0;
      const doubleSpin = opts.doubleJumpSpin || 0;
      const parryFlash = opts.parryFlash || 0;

      const r = {
        frame: F.IDLE,
        ox: 0, oy: 0,
        sx: 1, sy: 1,
        rot: 0,
        smear: null,
        parryWard: 0,
        glint: null,
        slamAura: 0,
      };

      if (action === 'idle') {
        const b = Math.sin(t * Math.PI * 2);
        r.frame = F.IDLE;
        r.sy = 1 + b * 0.016;
        r.sx = 1 - b * 0.008;
        r.rot = Math.sin(t * Math.PI * 2 - 0.6) * 0.012;
      } else if (action === 'run') {
        const seq = [F.RUN_A, F.RUN_B, F.RUN_C, F.RUN_B];
        const idx = Math.floor(t * 4) % 4;
        const sub = (t * 4) % 1;
        r.frame = seq[idx];
        r.oy = -Math.sin(t * Math.PI * 4) * 4.5;
        r.rot = 0.035 + Math.sin(sub * Math.PI) * 0.015;
        r.sx = 1 + Math.sin(sub * Math.PI) * 0.025;
        r.sy = 1 - Math.sin(sub * Math.PI) * 0.02;
      } else if (action === 'jump') {
        const phase = opts.preview ? t : (vy < -50 ? 0.22 : vy > 60 ? 0.78 : 0.5);
        if (doubleSpin > 0 || (opts.preview && t > 0.36 && t < 0.68)) {
          const sp = doubleSpin > 0 ? (1 - doubleSpin) : (t - 0.36) / 0.32;
          r.frame = F.DASH;
          r.rot = sp * Math.PI * 2;
          r.oy = -18;
        } else if (phase < 0.45) {
          r.frame = F.JUMP_RISE;
          r.sx = 0.96; r.sy = 1.04;
        } else {
          r.frame = F.JUMP_FALL;
          r.oy = opts.preview ? -16 * Math.sin(t * Math.PI) : 0;
        }
      } else if (action === 'wall') {
        r.frame = F.WALL;
        r.ox = 6;
        r.oy = Math.sin(t * Math.PI * 2) * 1.5;
      } else if (action === 'roll') {
        r.frame = F.DASH;
        r.rot = t < 0.78 ? lerp(0.08, 0.26, Math.sin(t * Math.PI)) : 0;
        r.sx = 1.07; r.sy = 0.91;
        r.oy = 4;
      } else if (action === 'slash1') {
        if (t < 0.22) {
          r.frame = F.COIL;
          r.ox = -7 * (t / 0.22);
          r.sx = 1.04; r.sy = 0.95;
        } else {
          const k = easeOut((t - 0.22) / 0.78);
          r.frame = F.SLASH1;
          r.ox = lerp(14, 2, k);
          r.sx = lerp(1.06, 1, k); r.sy = lerp(0.96, 1, k);
          if (t < 0.64) {
            const sk = (t - 0.22) / 0.42;
            r.smear = { alpha: 1 - sk * 0.72, cx: 34, cy: -74, rx: 108, ry: 34, a0: -1.12, a1: 0.68, hot: false };
          } else if (t > 0.82) {
            r.glint = { x: -12, y: -56, size: 12 + (t - 0.82) * 55, c1: '#ffffff', c2: '#ffe48f' };
          }
        }
      } else if (action === 'slash2') {
        if (t < 0.20) {
          r.frame = F.COIL;
          r.ox = -4; r.sy = 0.94;
        } else {
          const k = easeOut((t - 0.20) / 0.80);
          r.frame = F.SLASH2;
          r.ox = lerp(12, 2, k);
          r.oy = -Math.sin(k * Math.PI) * 9;
          if (t < 0.66) {
            const sk = (t - 0.20) / 0.46;
            r.smear = { alpha: 1 - sk * 0.70, cx: 32, cy: -82, rx: 104, ry: 72, a0: 0.95, a1: -1.55, hot: false };
          }
        }
      } else if (action === 'slash3') {
        if (t < 0.34) {
          const k = smooth(t / 0.34);
          r.frame = F.SLASH2;
          r.ox = lerp(0, -10, k);
          r.oy = -8 * k;
          r.rot = -0.10 * k;
          r.glint = { x: 52, y: -146, size: 14 + Math.sin(k * Math.PI) * 20, c1: '#fff8d6', c2: '#ff4264' };
        } else {
          const k = easeOut((t - 0.34) / 0.66);
          r.frame = F.SLASH3;
          r.ox = lerp(22, 4, k);
          r.sx = lerp(1.07, 1, k); r.sy = lerp(0.94, 1, k);
          if (t < 0.72) {
            const sk = (t - 0.34) / 0.38;
            r.smear = { alpha: 1 - sk * 0.60, cx: 36, cy: -74, rx: 126, ry: 96, a0: -2.25, a1: 0.82, hot: true };
          } else if (t > 0.82) {
            r.glint = { x: -10, y: -56, size: 14 + (t - 0.82) * 50, c1: '#ffffff', c2: '#ffe48f' };
          }
        }
      } else if (action === 'slam') {
        const landed = opts.preview ? (t > 0.44) : !!opts.slamLanded;
        if (!landed) {
          r.frame = F.DIVE;
          r.oy = opts.preview ? lerp(-86, -8, easeOut(t / 0.44)) : -10;
          r.slamAura = 1;
        } else {
          const k = opts.preview ? smooth((t - 0.44) / 0.56) : easeOut(t);
          r.frame = F.COIL;
          r.sx = lerp(1.16, 1, k);
          r.sy = lerp(0.84, 1, k);
          r.slamAura = Math.max(0, 1 - k * 1.6);
        }
      } else if (action === 'parry') {
        r.frame = F.PARRY;
        const k = t < 0.2 ? easeOut(t / 0.2) : 1 - smooth((t - 0.62) / 0.38);
        r.ox = -6 * k;
        r.parryWard = clamp(k + parryFlash * 0.9, 0, 1.5);
      } else if (action === 'iai') {
        if (t < 0.28) {
          const k = smooth(t / 0.28);
          r.frame = F.COIL;
          r.ox = -10 * k;
          r.sx = 1.05; r.sy = 0.94;
          r.glint = { x: 18, y: -62, size: 10 + k * 24, c1: '#fff8d6', c2: '#ff4264' };
        } else if (t < 0.52) {
          const k = easeOut((t - 0.28) / 0.24);
          r.frame = F.DASH;
          r.ox = opts.preview ? lerp(-10, 34, k) : 16;
          r.smear = { alpha: 1 - k * 0.45, cx: 10, cy: -72, rx: 145, ry: 34, a0: -0.92, a1: 0.52, hot: true };
        } else if (t < 0.72) {
          r.frame = F.SLASH1;
          r.ox = opts.preview ? 34 : 10;
        } else {
          const k = smooth((t - 0.72) / 0.28);
          r.frame = F.IDLE;
          r.ox = opts.preview ? lerp(34, 4, k) : lerp(10, 0, k);
          r.glint = { x: -12, y: -58, size: 12 + Math.sin(k * Math.PI) * 26, c1: '#ffffff', c2: '#ffe48f' };
        }
      } else if (action === 'flask') {
        const b = Math.sin(t * Math.PI);
        r.frame = F.FLASK;
        r.sy = 1 + b * 0.022;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        r.frame = F.HURT;
        r.ox = -12 * k;
        r.rot = -0.10 * k;
      }

      return r;
    }

    // Blit single sprite cell + apply palace night-moon ambient shading & warm lantern wash
    // so Feiyue genuinely melts into the Crimson-Moon Palace atmosphere!
    _blitFrameToBuf(frameIdx, opts) {
      const bc = this.bctx;
      if (frameIdx !== this.lastFrameIdx && this.ready) {
        this.pctx.clearRect(0, 0, CELL_W, CELL_H);
        this.pctx.drawImage(this.buf, 0, 0);
        this.echoAlpha = 0.28;
        this.lastFrameIdx = frameIdx;
      } else {
        this.echoAlpha = Math.max(0, this.echoAlpha - 0.045);
      }

      bc.globalCompositeOperation = 'source-over';
      bc.clearRect(0, 0, CELL_W, CELL_H);
      if (!this.ready) return;

      const sx = (frameIdx % 4) * CELL_W;
      const sy = Math.floor(frameIdx / 4) * CELL_H;
      bc.drawImage(this.atlas, sx, sy, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H);

      // 1) World-Integrated Palace Ambient Lighting (removes harsh daytime "sticker" brightness!)
      if (opts.palaceLighting) {
        bc.globalCompositeOperation = 'source-atop';
        // Subtle vertical gradient: crimson-moon top rim -> deep palace teal-indigo mid -> grounded shadow feet!
        const lg = bc.createLinearGradient(0, 34, 0, ANCHOR_Y);
        const warm = opts.lanternWarmth || 0;
        lg.addColorStop(0, 'rgba(255, 118, 128, ' + (0.14 + warm * 0.08) + ')');
        lg.addColorStop(0.45, 'rgba(32, 34, 62, ' + (0.16 - warm * 0.06) + ')');
        lg.addColorStop(1, 'rgba(14, 18, 34, 0.30)');
        bc.fillStyle = lg;
        bc.fillRect(0, 0, CELL_W, CELL_H);

        // Warm amber bounce when standing near palace lanterns
        if (warm > 0.08) {
          const wg = bc.createLinearGradient(CELL_W * 0.2, 40, CELL_W * 0.85, 140);
          wg.addColorStop(0, 'rgba(255, 186, 88, 0)');
          wg.addColorStop(1, 'rgba(255, 186, 88, ' + (warm * 0.22) + ')');
          bc.fillStyle = wg;
          bc.fillRect(0, 0, CELL_W, CELL_H);
        }
        bc.globalCompositeOperation = 'source-over';
      }

      // 2) Hurt / Parry combat flash
      const hurtFlash = opts.hurtFlash || 0;
      const parryFlash = opts.parryFlash || 0;
      if (hurtFlash > 0.05 || parryFlash > 0.05) {
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = parryFlash > hurtFlash
          ? 'rgba(255, 228, 138, ' + (parryFlash * 0.58) + ')'
          : 'rgba(255, 100, 125, ' + (hurtFlash * 0.65) + ')';
        bc.fillRect(0, 0, CELL_W, CELL_H);
        bc.globalCompositeOperation = 'source-over';
      }
    }

    draw(ctx, worldX, worldY, facing, action, u, opts = {}) {
      const r = this.evalFrame(action, u, opts);
      this._blitFrameToBuf(r.frame, opts);

      const dynSx = r.sx * (opts.squashX || 1);
      const dynSy = r.sy * (opts.squashY || 1);

      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale(facing, 1);

      if (this.ready) {
        // Subtle 1-frame motion echo on fast transitions (eliminates stiff frame-pop!)
        if (this.echoAlpha > 0.04) {
          ctx.save();
          ctx.globalAlpha = this.echoAlpha;
          ctx.translate(r.ox - 4, r.oy);
          ctx.scale(dynSx, dynSy);
          ctx.drawImage(this.prevBuf, -ANCHOR_X, -ANCHOR_Y);
          ctx.restore();
        }

        // Main Character Sprite with subtle directional red-moon rim bloom
        ctx.save();
        ctx.translate(r.ox, r.oy);
        if (r.rot) { ctx.translate(0, -70); ctx.rotate(r.rot); ctx.translate(0, 70); }
        ctx.scale(dynSx, dynSy);
        if (opts.rimLight !== false) {
          ctx.shadowColor = 'rgba(255, 86, 114, 0.36)';
          ctx.shadowBlur = 9;
          ctx.shadowOffsetX = 1.5;
          ctx.shadowOffsetY = -1.5;
        }
        ctx.drawImage(this.buf, -ANCHOR_X, -ANCHOR_Y);
        ctx.restore();
      }

      // Dynamic Glowing Combat VFX layered over Feiyue
      if (r.smear) this._drawSlashSmear(ctx, r.smear);
      if (r.parryWard > 0.05) this._drawParryWard(ctx, r.parryWard, opts.time || 0, opts.parryFlash || 0);
      if (r.glint) this._drawGlintStar(ctx, r.glint.x, r.glint.y, r.glint.size, r.glint.c1, r.glint.c2);
      if (r.slamAura > 0.05) this._drawSlamTrail(ctx, r.slamAura, opts.time || 0);

      ctx.restore();
      return { spriteCanvas: this.buf, footX: ANCHOR_X, footY: ANCHOR_Y, sx: dynSx, sy: dynSy, ox: r.ox, oy: r.oy };
    }

    // Draw subtle inverted reflection on the moonlit palace stone floor
    drawFloorReflection(ctx, worldX, floorY, heroY, facing, info) {
      if (!this.ready || !info) return;
      const dist = Math.max(0, floorY - heroY);
      if (dist > 140) return;
      const alpha = 0.17 * (1 - dist / 140);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, floorY, 2000, 70);
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(worldX), floorY + dist * 0.35);
      ctx.scale(facing * info.sx, -0.42 * info.sy);
      ctx.drawImage(this.buf, -ANCHOR_X, -ANCHOR_Y);
      ctx.restore();
    }

    _drawSlashSmear(ctx, s) {
      ctx.save();
      ctx.globalAlpha = clamp(s.alpha, 0, 1);
      const drawArc = (thickMax, shrink, fillCol, glow) => {
        const steps = 28;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const f = i / steps;
          const ang = lerp(s.a0, s.a1, f);
          const x = s.cx + Math.cos(ang) * (s.rx - shrink);
          const y = s.cy + Math.sin(ang) * (s.ry - shrink);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        for (let i = steps; i >= 0; i--) {
          const f = i / steps;
          const ang = lerp(s.a0, s.a1, f);
          const taper = Math.sin(f * Math.PI);
          const th = thickMax * taper;
          const x = s.cx + Math.cos(ang) * Math.max(12, s.rx - shrink - th);
          const y = s.cy + Math.sin(ang) * Math.max(10, s.ry - shrink - th * 0.85);
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 16; }
        ctx.fillStyle = fillCol;
        ctx.fill();
        ctx.shadowBlur = 0;
      };
      drawArc(s.hot ? 34 : 24, 0, s.hot ? '#e8193b' : '#b81030', s.hot ? '#ff3a5c' : '#d6183a');
      drawArc(s.hot ? 17 : 12, 1.5, s.hot ? '#ffe38a' : '#ff728e', null);
      drawArc(s.hot ? 6 : 4, 2, '#ffffff', null);
      ctx.restore();
    }

    _drawParryWard(ctx, strength, time, flash) {
      ctx.save();
      const x = 44, y = -76;
      const pulse = 1 + Math.sin(time * 22) * 0.06 + flash * 0.35;
      ctx.globalAlpha = clamp(strength * 0.92, 0, 1);
      ctx.shadowColor = flash > 0.2 ? '#ffffff' : '#ffcf66';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = flash > 0.2 ? '#ffffff' : '#ffe38a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x - 14, y, 28 * pulse, 52 * pulse, 0, -1.05, 1.05);
      ctx.stroke();

      ctx.strokeStyle = '#ff385c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x - 18, y, 24 * pulse, 46 * pulse, 0, -0.95, 0.95);
      ctx.stroke();

      const w = 15 * pulse;
      ctx.fillStyle = flash > 0.2 ? '#ffffff' : '#ff4668';
      ctx.beginPath();
      ctx.moveTo(x + 12, y);
      ctx.quadraticCurveTo(x + 12 + w, y - w * 1.1, x + 12 + w * 1.2, y - 3);
      ctx.quadraticCurveTo(x + 12 + w * 0.8, y + w * 0.9, x + 12, y + 3);
      ctx.moveTo(x + 12, y);
      ctx.quadraticCurveTo(x + 12 - w, y - w * 1.1, x + 12 - w * 1.2, y - 3);
      ctx.quadraticCurveTo(x + 12 - w * 0.8, y + w * 0.9, x + 12, y + 3);
      ctx.fill();
      ctx.strokeStyle = '#ffe89c';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol) {
      ctx.save();
      ctx.shadowColor = haloCol;
      ctx.shadowBlur = 12;
      ctx.fillStyle = haloCol;
      ctx.beginPath();
      ctx.moveTo(x - size, y); ctx.lineTo(x - 2, y - 2); ctx.lineTo(x, y - size);
      ctx.lineTo(x + 2, y - 2); ctx.lineTo(x + size, y); ctx.lineTo(x + 2, y + 2);
      ctx.lineTo(x, y + size); ctx.lineTo(x - 2, y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = coreCol;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawSlamTrail(ctx, alpha, time) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.82, 0, 1);
      const flick = Math.sin(time * 38) * 5;
      ctx.fillStyle = '#cf1638';
      ctx.beginPath();
      ctx.moveTo(14, 10);
      ctx.lineTo(-32 - flick, -70);
      ctx.lineTo(0, -148);
      ctx.lineTo(42 + flick, -70);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.moveTo(12, 4);
      ctx.lineTo(-14, -64);
      ctx.lineTo(2, -118);
      ctx.lineTo(22, -64);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  global.FeiyueRig = FeiyueRig;
  global.FEIYUE_ACTIONS = ACTION_META;
  global.FEIYUE_CELL = { W: CELL_W, H: CELL_H, AX: ANCHOR_X, AY: ANCHOR_Y };
})(window);
