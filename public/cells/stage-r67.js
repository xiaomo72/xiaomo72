/* ============================================================================
 * 绯月细胞 · Unified Side-View Ink-Watercolor Palace Stage & Dead-Cells Controls (r5)
 * - 100% cohesive orthographic side-view Muramasa / Ender Lilies palace corridor
 * - Zero-lockout Dead Cells controls: simultaneous Run + Slash / Jump / Roll / Parry / Iai,
 *   Air Slash with full air steering, instant Roll/Parry/Iai cancels, button auto-blur!
 * ========================================================================== */
(function () {
  'use strict';

  function bootStage() {
    if (!window.FeiyueRig || !window.FEIYUE_ACTIONS) return;
    if (window.__cellsStageBooted) return;
    window.__cellsStageBooted = true;

  const W = 960;
  const H = 540;
  const FLOOR_Y = 472;
  const WALL_L = 42;

  const STAGES = window.FEIYUE_STAGES || [{
    id: 'palace', index: 0, shortName: '① 朱汐宫', title: '第一关 · 朱汐宫回廊', subtitle: '绯月灯阵 · 火油爆燃',
    bgSrc: './assets/stage-palace-bg.jpg?v=2d1', shFrac: 1.0, worldW: 1840, mirrorTile: true,
    themeCol: '#ff4d6a', mistCol: 'rgba(42, 20, 50, 0.26)', petalCol: '#e83d5e', fgPetalCol: '#ff5978',
    particleKind: 'petal', platformStyle: 'palace',
    moonSpots: [{ x: 576, y: 86, r: 175 }, { x: 1310, y: 86, r: 175 }],
    lanterns: [{ x: 238, y: 334 }, { x: 480, y: 334 }, { x: 724, y: 334 }],
    platforms: [{ x: 162, y: 344, w: 192 }, { x: 564, y: 292, w: 204 }],
    braziers: [425, 920], hazards: { toxicMist: false, soulBells: [], pendulums: [], moonLightning: false }, waves: [],
  }];

  const stageImages = {};
  STAGES.forEach((st) => {
    if (!st.bgSrc) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = st.bgSrc;
    stageImages[st.id] = img;
  });

  // Preload all 8 hand-painted scenic biome backdrops (zero unused 6000px panorama VRAM leak!)
  const biomeImages = {};
  const BIOME_SRCS = {
    palace:     './assets/stage-palace-bg.jpg?v=2d1',
    workshop:   './assets/stage-workshop-bg.jpg?v=2d25',
    tower:      './assets/stage-tower-bg.jpg?v=2d25',
    bamboo:     './assets/stage-bamboo-bg.jpg?v=2d1',
    clocktower: './assets/stage-clocktower-bg.jpg?v=2d1',
    vault:      './assets/stage-vault-bg.jpg?v=2d26',
    crypt:          './assets/stage-crypt-bg.jpg?v=2d33',
    tenshu:         './assets/stage-tenshu-bg.jpg?v=2d1',
    dragon_palace:  './assets/stage2-dragon-palace-bg.jpg?v=2d65',
    dragon_coral:   './assets/stage2-dragon-coral-bg.jpg?v=2d65',
    dragon_abyss:   './assets/stage2-dragon-abyss-bg.jpg?v=2d65',
    dragon_throne:  './assets/stage2-dragon-throne-bg.jpg?v=2d65',
  };

  Object.keys(BIOME_SRCS).forEach((k) => {
    const im = new Image();
    im.decoding = 'async';
    im.src = BIOME_SRCS[k];
    biomeImages[k] = im;
  });

  // ---------------- Bespoke Japanese Dark-Action Adaptive BGM Engine (6 Remixed OST Tracks + WebAudio Lowpass!) ----------------
  const BGM = {
    on: true,
    unlocked: false,
    curKey: null,
    curTitle: '',
    curAudio: null,
    fadingOut: null,
    toastT: 0,
    targetVol: 0.40,
    ac: null,
    filter: null,
    masterGain: null,
    reverb: null,
    reverbGain: null,
    muffled: false,
    dragonStepT: 0,
    dragonNoteIdx: 0,
    tracks: {
      palace:        './assets/music/cells-palace.m4a',
      bamboo:        './assets/music/cells-bamboo.m4a',
      cellar:        './assets/music/cells-cellar.m4a',
      elite:         './assets/music/cells-elite.m4a',
      boss:          './assets/music/cells-boss.m4a',
      bossP2:        './assets/music/cells-boss-p2.m4a',
      dragon_palace: './assets/music/cells-palace.m4a',
      dragon_coral:  './assets/music/cells-bamboo.m4a',
      dragon_abyss:  './assets/music/cells-cellar.m4a',
      dragon_elite:  './assets/music/cells-elite.m4a',
      dragon_boss:   './assets/music/cells-boss.m4a',
      dragon_bossP2: './assets/music/cells-boss-p2.m4a',
    },
    trackRates: {
      dragon_palace: 0.88,
      dragon_coral:  0.94,
      dragon_abyss:  0.82,
      dragon_elite:  0.96,
      dragon_boss:   0.92,
      dragon_bossP2: 1.05,
    },
    pool: {},
    _ensureGraph() {
      if (this.ac) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ac = new AC();
        this.filter = this.ac.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 20000;
        this.filter.Q.value = 0.8;
        this.masterGain = this.ac.createGain();
        this.masterGain.gain.value = 1.0;
        this.filter.connect(this.masterGain).connect(this.ac.destination);
        // Synthesize lightweight 1.8s deep-sea dragon palace impulse response (zero external audio file!)
        try {
          const irLen = Math.floor(this.ac.sampleRate * 1.8);
          const ir = this.ac.createBuffer(2, irLen, this.ac.sampleRate);
          for (let ch = 0; ch < 2; ch++) {
            const d = ir.getChannelData(ch);
            for (let i = 0; i < irLen; i++) {
              const decay = Math.pow(1 - i / irLen, 2.6);
              d[i] = (Math.random() * 2 - 1) * decay * 0.42;
            }
          }
          this.reverb = this.ac.createConvolver();
          this.reverb.buffer = ir;
          this.reverbGain = this.ac.createGain();
          this.reverbGain.gain.value = 0.0;
          this.filter.connect(this.reverb).connect(this.reverbGain).connect(this.ac.destination);
        } catch { this.reverb = null; this.reverbGain = null; }
      } catch {}
    },
    _isDragonTrack(k) { return String(k || '').startsWith('dragon_'); },
    _stepDragonLayer(dt) {
      if (!this.ac || !this.on || !this.unlocked || !this._isDragonTrack(this.curKey)) return;
      if (this.ac.state !== 'running') return;
      this.dragonStepT -= dt;
      if (this.dragonStepT > 0) return;
      const isBoss = this.curKey === 'dragon_boss' || this.curKey === 'dragon_bossP2';
      const isP2 = this.curKey === 'dragon_bossP2';
      // D-Yu Chinese pentatonic scale (deep-sea guzheng / jade chime / tragic dragon elegy)
      const exploreNotes = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33];
      const bossNotes    = [146.83, 174.61, 220.00, 261.63, 293.66, 349.23, 440.00];
      const notes = isBoss ? bossNotes : exploreNotes;
      const idx = (this.dragonNoteIdx++) % notes.length;
      const f = notes[(idx * 3 + (this.dragonNoteIdx % 2)) % notes.length];
      const now = this.ac.currentTime;
      try {
        const osc = this.ac.createOscillator();
        const g = this.ac.createGain();
        osc.type = isBoss ? (isP2 ? 'sawtooth' : 'triangle') : 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * (isBoss ? 0.992 : 1.003), now + (isBoss ? 0.52 : 1.4));
        const vol = this.muffled ? 0.012 : (isBoss ? 0.028 : 0.024);
        g.gain.setValueAtTime(0.0005, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0004, now + (isBoss ? 0.65 : 1.65));
        osc.connect(g).connect(this.reverbGain ? this.reverb : this.filter);
        osc.start(now);
        osc.stop(now + (isBoss ? 0.7 : 1.7));
        // Periodic deep abyssal temple chime
        if (this.dragonNoteIdx % 4 === 0) {
          const chOsc = this.ac.createOscillator();
          const chG = this.ac.createGain();
          chOsc.type = 'sine';
          chOsc.frequency.setValueAtTime(isBoss ? 110.0 : 146.83, now);
          chG.gain.setValueAtTime(0.0004, now);
          chG.gain.linearRampToValueAtTime(this.muffled ? 0.010 : 0.026, now + 0.06);
          chG.gain.exponentialRampToValueAtTime(0.0003, now + 2.4);
          chOsc.connect(chG).connect(this.filter);
          chOsc.start(now);
          chOsc.stop(now + 2.45);
        }
      } catch {}
      this.dragonStepT = isP2 ? 0.42 : (isBoss ? 0.62 : 1.25);
    },
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      this._ensureGraph();
      if (this.ac && this.ac.state === 'suspended') this.ac.resume().catch(() => {});
      if (this.on && this.curKey) {
        const key = this.curKey, title = this.curTitle;
        this.curKey = null;
        this.play(key, title, false);
      }
    },
    setEnabled(flag) {
      this.on = !!flag;
      if (!this.on) {
        if (this.curAudio) this.curAudio.pause();
        if (this.fadingOut) this.fadingOut.pause();
      } else if (this.unlocked && this.curKey) {
        if (this.curAudio) { this.curAudio.volume = this.targetVol; this.curAudio.play().catch(() => {}); }
        else { const k = this.curKey, t = this.curTitle; this.curKey = null; this.play(k, t, false); }
      }
    },
    setMuffled(flag) {
      if (this.muffled === !!flag) return;
      this.muffled = !!flag;
      if (this.filter && this.ac) {
        try {
          const now = this.ac.currentTime;
          this.filter.frequency.cancelScheduledValues(now);
          this.filter.frequency.setTargetAtTime(this.muffled ? 620 : 20000, now, 0.08);
        } catch {}
      }
    },
    play(key, title = '', silentToast = false) {
      if (!this.tracks[key]) return;
      if (title) this.curTitle = title;
      if (!silentToast && title) this.toastT = 3.8;
      if (this.curKey === key && this.curAudio && !this.curAudio.paused) return;
      this.curKey = key;
      if (!this.on || !this.unlocked) return;
      this._ensureGraph();
      if (this.ac && this.ac.state === 'suspended') this.ac.resume().catch(() => {});
      if (!this.pool[key]) {
        const a = new Audio(this.tracks[key]);
        a.loop = true; a.preload = 'auto'; a.volume = 0; a.crossOrigin = 'anonymous';
        if (this.ac && this.filter) {
          try {
            const src = this.ac.createMediaElementSource(a);
            src.connect(this.filter);
          } catch {}
        }
        this.pool[key] = a;
      }
      const next = this.pool[key];
      try {
        if ('preservesPitch' in next) next.preservesPitch = false;
        next.playbackRate = this.trackRates[key] || 1.0;
      } catch {}
      if (this.reverbGain && this.ac) {
        try {
          this.reverbGain.gain.setTargetAtTime(this._isDragonTrack(key) ? 0.34 : 0.0, this.ac.currentTime, 0.25);
        } catch {}
      }
      if (this.curAudio && this.curAudio !== next) {
        if (this.fadingOut && this.fadingOut !== this.curAudio) { this.fadingOut.pause(); this.fadingOut.volume = 0; }
        this.fadingOut = this.curAudio;
      }
      this.curAudio = next;
      next.play().catch(() => {});
    },
    setBossPhase2(on) {
      if (!on) return;
      if (this._isDragonTrack(this.curKey)) this.play('dragon_bossP2', '血渊堕龙 · 二阶段天泣（狂澜终曲）');
      else this.play('bossP2', '业火修罗 · 二阶段天裂（狂化太鼓）');
    },
    step(dt) {
      if (this.toastT > 0) this.toastT = Math.max(0, this.toastT - dt);
      if (!this.on) return;
      this._stepDragonLayer(dt);
      const rate = dt * 0.38;
      if (this.curAudio && this.curAudio.volume < this.targetVol) {
        this.curAudio.volume = Math.min(this.targetVol, this.curAudio.volume + rate);
      }
      if (this.fadingOut) {
        this.fadingOut.volume = Math.max(0, this.fadingOut.volume - rate * 1.35);
        if (this.fadingOut.volume <= 0.004) { this.fadingOut.pause(); this.fadingOut = null; }
      }
    },
  };

  let currentStage = STAGES[0];
  let WORLD_W = currentStage.worldW || 5200;
  let WALL_R = currentStage.wallR || (WORLD_W - 42);
  let LANTERNS = currentStage.lanterns || [];
  let PLATFORMS = (currentStage.platforms || []).map((p) => Object.assign({ baseX: p.x, baseY: p.y, dx: 0, dy: 0 }, p));
  let activeZoneBanner = { title: currentStage.title, sub: currentStage.subtitle, col: '#ffe38a' };

  function getFloorY(x) {
    if (state.mode === 'showcase') return FLOOR_Y;
    return currentStage && currentStage.getFloorY ? currentStage.getFloorY(x) : FLOOR_Y;
  }

  function updateMovingPlatforms(t, dt = 0.016) {
    for (const pl of PLATFORMS) {
      const oldX = pl.x, oldY = pl.y;
      if (pl.moveAxis === 'y') pl.y = pl.baseY + Math.sin(t * pl.spd + pl.ph) * pl.amp;
      else if (pl.moveAxis === 'x') pl.x = pl.baseX + Math.sin(t * pl.spd + pl.ph) * pl.amp;
      pl.dx = pl.x - oldX;
      pl.dy = pl.y - oldY;
      // Dead Cells / Hollow Knight Crumbling Wooden Bridge State Machine!
      if (pl.crumble) {
        if (!pl.crumbleState) { pl.crumbleState = 'solid'; pl.crumbleT = 0; }
        if (pl.crumbleState === 'shaking') {
          pl.crumbleT -= dt;
          if (Math.random() < dt * 16) spawnDebris(pl.x + Math.random() * pl.w, pl.y + 8, 1, '#6e4028', 65);
          if (pl.crumbleT <= 0) {
            pl.crumbleState = 'broken';
            pl.crumbleT = 3.4;
            SFX.enemyDie();
            spawnDebris(pl.x + pl.w * 0.5, pl.y + 6, 10, '#6e4028', 180);
            spawnBurst(pl.x + pl.w * 0.5, pl.y + 6, 14, '#b87a42', '#ffe38a', 170, -50);
          }
        } else if (pl.crumbleState === 'broken') {
          pl.crumbleT -= dt;
          if (pl.crumbleT <= 0) {
            pl.crumbleState = 'solid';
            pl.crumbleT = 0;
            spawnBurst(pl.x + pl.w * 0.5, pl.y + 4, 10, '#ffe38a', '#7ae8ff', 110, -30);
          }
        }
      }
    }
  }

  const canvas = document.getElementById('stage');
  // 自适应原生高清 DPR + 动态掉帧保护（上限 1.85x 兼顾锐度与 60FPS 流畅度，连续掉帧自动降档至 1.35x）
  let _perfDprCap = 1.85;
  let _lowFpsT = 0, _goodFpsT = 0;
  function computeCanvasDPR() {
    const cssW = (canvas && canvas.clientWidth) || W;
    const devDpr = window.devicePixelRatio || 1;
    const ideal = (cssW * devDpr) / W;
    return Math.min(_perfDprCap, Math.max(1.25, ideal));
  }
  // 预烘焙 64x64 径向柔光印章缓存（消灭高频循环 createRadialGradient 编译卡顿，边缘严格衰减至 alpha=0）
  const GLOW_STAMPS = {};
  (function bakeGlowStamps() {
    const defs = {
      warm:   ['rgba(255,214,126,0.92)', 'rgba(255,132,48,0.34)'],
      cyan:   ['rgba(170,252,255,0.92)', 'rgba(84,186,255,0.32)'],
      violet: ['rgba(218,142,255,0.90)', 'rgba(130,52,235,0.32)'],
      crimson:['rgba(255,108,136,0.90)', 'rgba(204,24,62,0.32)'],
    };
    Object.keys(defs).forEach((k) => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(32, 32, 2, 32, 32, 29);
      rg.addColorStop(0, defs[k][0]);
      rg.addColorStop(0.5, defs[k][1]);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
      GLOW_STAMPS[k] = c;
    });
  })();
  let DPR = computeCanvasDPR();
  function syncCanvasResolution() {
    const nextDpr = computeCanvasDPR();
    const targetW = Math.round(W * nextDpr);
    const targetH = Math.round(H * nextDpr);
    if (Math.abs(canvas.width - targetW) >= 2 || Math.abs(canvas.height - targetH) >= 2) {
      DPR = nextDpr;
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  const ctx = canvas.getContext('2d', { alpha: false });
  function resetCanvasState() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }
  resetCanvasState();
  canvas.addEventListener('contextrestored', resetCanvasState);
  let _resSyncTimer = 0;
  function scheduleCanvasResSync() {
    if (_resSyncTimer) clearTimeout(_resSyncTimer);
    _resSyncTimer = setTimeout(() => {
      _resSyncTimer = 0;
      syncCanvasResolution();
      resetCanvasState();
    }, 80);
  }
  window.addEventListener('resize', scheduleCanvasResSync);
  document.addEventListener('fullscreenchange', scheduleCanvasResSync);
  requestAnimationFrame(() => { syncCanvasResolution(); resetCanvasState(); });

  // Pre-cached screen vignette gradients (zero per-frame gradient allocation!)
  const vignetteNormal = ctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.65);
  vignetteNormal.addColorStop(0, 'rgba(0,0,0,0)');
  vignetteNormal.addColorStop(1, 'rgba(6, 3, 12, 0.42)');
  const vignetteBossP2 = ctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.65);
  vignetteBossP2.addColorStop(0, 'rgba(0,0,0,0)');
  vignetteBossP2.addColorStop(1, 'rgba(62, 4, 16, 0.56)');

  const ACTIONS = window.FEIYUE_ACTIONS;
  const CELL = window.FEIYUE_CELL;
  const feiyueRig = new window.FeiyueRig();
  const ziyuanRig = window.ZiyuanRig ? new window.ZiyuanRig() : feiyueRig;
  let rig = feiyueRig;

  // ---------------- WebAudio Crisp Action SFX (Pre-Cached Noise Buffer + Crowd-Combat Throttle!) ----------------
  const SFX = {
    on: true,
    ac: null,
    _noiseBuf: null,
    _cdMap: Object.create(null),
    _canPlay(key, minMs) {
      const now = performance.now();
      if (now - (this._cdMap[key] || 0) < minMs) return false;
      this._cdMap[key] = now;
      return true;
    },
    ctx() {
      if (!this.on) return null;
      if (!this.ac) {
        try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
      }
      if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
      if (!this._noiseBuf && this.ac) {
        const len = Math.max(1, Math.floor(this.ac.sampleRate * 0.5));
        const buf = this.ac.createBuffer(1, len, this.ac.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this._noiseBuf = buf;
      }
      return this.ac;
    },
    tone(f1, f2, dur, type = 'triangle', vol = 0.08, delay = 0) {
      const ac = this.ctx();
      if (!ac) return;
      const t = ac.currentTime + delay;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, freq = 1400, vol = 0.07) {
      const ac = this.ctx();
      if (!ac || !this._noiseBuf) return;
      const t = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = this._noiseBuf;
      const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq;
      const g = ac.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(flt).connect(g).connect(ac.destination);
      src.start(t, Math.random() * 0.12, Math.min(0.45, dur + 0.02));
    },
    slash(heavy, weaponId = 'katana') {
      if (!this._canPlay('slash', 34)) return;
      if (weaponId === 'spear') {
        // High-voltage snapping thunder lance thrust!
        this.noise(heavy ? 0.16 : 0.085, heavy ? 2800 : 3400, heavy ? 0.11 : 0.075);
        this.tone(heavy ? 1240 : 1680, heavy ? 260 : 420, heavy ? 0.16 : 0.09, 'sawtooth', heavy ? 0.06 : 0.042);
        this.tone(2400, 920, 0.08, 'square', 0.025, 0.01);
        return;
      }
      if (weaponId === 'dual') {
        // Crisp twin-blade wind-slicing double whoosh!
        this.noise(0.065, 2900, 0.075);
        this.tone(920, 340, 0.065, 'triangle', 0.045);
        this.tone(1180, 480, 0.055, 'sine', 0.032, 0.035);
        return;
      }
      if (weaponId === 'scythe') {
        // Deep ominous reaping crescent howl!
        this.noise(heavy ? 0.22 : 0.14, 520, heavy ? 0.14 : 0.10);
        this.tone(heavy ? 240 : 310, heavy ? 64 : 88, heavy ? 0.24 : 0.15, 'sawtooth', heavy ? 0.08 : 0.055);
        this.tone(86, 32, 0.22, 'sine', 0.11);
        return;
      }
      this.noise(heavy ? 0.17 : 0.095, heavy ? 820 : 2100, heavy ? 0.12 : 0.08);
      this.tone(heavy ? 460 : 680, heavy ? 96 : 195, heavy ? 0.16 : 0.085, 'sawtooth', heavy ? 0.065 : 0.042);
      if (heavy) this.tone(112, 36, 0.20, 'sine', 0.11);
    },
    hit(crit, combo = 0) {
      if (!this._canPlay(crit ? 'hitC' : 'hit', 38)) return;
      // Musical Japanese Miyako-Bushi Pentatonic Pitch Escalation as combo climbs!
      const scale = [1.0, 1.067, 1.333, 1.5, 1.6, 2.0, 2.133, 2.667];
      const mult = scale[Math.min(scale.length - 1, Math.floor(Math.max(0, combo) / 3))];
      // Crisp fleshy-steel impact + deep sub-bass punch on crits
      this.tone((crit ? 155 : 180) * (0.94 + mult * 0.08), crit ? 38 : 56, crit ? 0.21 : 0.10, 'triangle', crit ? 0.13 : 0.075);
      this.noise(crit ? 0.12 : 0.06, crit ? 1850 : 1200, crit ? 0.10 : 0.06);
      if (crit) {
        this.tone(1320 * mult, 1980 * mult, 0.18, 'sine', 0.072, 0.008);
        this.tone(1980 * mult, 2760 * mult, 0.14, 'triangle', 0.048, 0.015);
      } else if (combo >= 4) {
        this.tone(880 * mult, 1120 * mult, 0.075, 'sine', 0.028, 0.005);
      }
    },
    parry() {
      if (!this._canPlay('parry', 45)) return;
      // Authentic Sekiro resonant steel-on-steel CLANG!
      this.tone(1680, 1590, 0.34, 'triangle', 0.12);
      this.tone(2590, 2480, 0.30, 'sine', 0.10, 0.006);
      this.tone(3940, 3680, 0.22, 'sine', 0.065, 0.012);
      this.noise(0.08, 3600, 0.11);
      this.tone(128, 48, 0.14, 'sine', 0.10);
    },
    execute() {
      // Dramatic Sekiro shinobi execution: sub drop + delayed katana sheath chink + bloom!
      this.tone(92, 30, 0.36, 'sawtooth', 0.13);
      this.noise(0.22, 1600, 0.12);
      this.tone(2420, 3640, 0.22, 'sine', 0.09, 0.11);
      this.tone(1620, 2480, 0.26, 'triangle', 0.08, 0.12);
    },
    explode() {
      if (!this._canPlay('explode', 72)) return;
      this.tone(118, 28, 0.42, 'sawtooth', 0.15);
      this.noise(0.34, 380, 0.16);
    },
    bossRoar() {
      this.tone(135, 42, 0.55, 'sawtooth', 0.12);
      this.tone(202, 68, 0.48, 'square', 0.06, 0.04);
      this.noise(0.38, 520, 0.10);
    },
    launch() {
      this.tone(320, 880, 0.14, 'triangle', 0.08);
      this.noise(0.11, 2200, 0.08);
    },
    roll() { this.noise(0.12, 760, 0.065); },
    jump(dbl) { this.tone(dbl ? 460 : 290, dbl ? 820 : 540, 0.10, 'triangle', 0.058); },
    step(alt, surface = 'stone') {
      if (surface === 'water') {
        // Wet sunken cellar / abyss stone splash
        this.noise(0.055, alt ? 2400 : 1950, 0.038);
        this.tone(alt ? 340 : 280, 140, 0.045, 'sine', 0.022);
      } else if (surface === 'wood') {
        // Hollow lacquered cedar timber platform knock
        this.noise(0.028, alt ? 880 : 720, 0.026);
        this.tone(alt ? 215 : 185, 86, 0.042, 'triangle', 0.032);
      } else if (surface === 'bamboo') {
        // Crisp bamboo leaf rustle + dry earth
        this.noise(0.048, alt ? 3200 : 2650, 0.030);
        this.tone(alt ? 150 : 126, 68, 0.030, 'triangle', 0.018);
      } else {
        // Temple masonry stone tap
        this.noise(0.032, alt ? 1180 : 940, 0.026);
        this.tone(alt ? 165 : 138, 72, 0.036, 'triangle', 0.022);
      }
    },
    heartbeat() {
      // Subtle low-HP cinematic lub-dub heartbeat pulse
      this.tone(62, 38, 0.11, 'sine', 0.085, 0);
      this.tone(54, 34, 0.14, 'sine', 0.068, 0.15);
    },
    land(heavy) { this.noise(heavy > 0.7 ? 0.095 : 0.055, heavy > 0.7 ? 560 : 880, 0.04 + heavy * 0.045); this.tone(110, 42, 0.08, 'sine', 0.035 + heavy * 0.04); },
    slam() { this.tone(138, 34, 0.28, 'sawtooth', 0.13); this.noise(0.24, 400, 0.14); },
    sheath() { this.tone(2050, 3260, 0.14, 'sine', 0.068); this.noise(0.05, 4200, 0.05); },
    flask() { this.tone(420, 660, 0.12, 'sine', 0.06); this.tone(660, 990, 0.18, 'sine', 0.06, 0.11); },
    hurt() { this.tone(190, 72, 0.17, 'sawtooth', 0.09); },
    perfectDodge() { this.tone(760, 240, 0.26, 'sine', 0.095); this.tone(1280, 1920, 0.20, 'triangle', 0.075, 0.03); },
    enemyDie() { if (!this._canPlay('enemyDie', 55)) return; this.noise(0.16, 760, 0.11); this.tone(220, 52, 0.20, 'sawtooth', 0.08); },
    cell() { if (!this._canPlay('cell', 42)) return; this.tone(1380, 1840, 0.075, 'sine', 0.042); },
    warn() { if (!this._canPlay('warn', 80)) return; this.tone(940, 1480, 0.09, 'triangle', 0.06); },
    bell() {
      if (!this._canPlay('bell', 68)) return;
      // Deep resonant temple bronze bell DUOOOONG!
      this.tone(220, 214, 1.15, 'sine', 0.14);
      this.tone(332, 326, 0.92, 'triangle', 0.085, 0.01);
      this.tone(587, 578, 0.68, 'sine', 0.06, 0.015);
      this.tone(880, 864, 0.42, 'sine', 0.04, 0.02);
      this.noise(0.08, 1200, 0.09);
    },
    portal() {
      this.tone(523, 784, 0.24, 'sine', 0.08);
      this.tone(784, 1175, 0.34, 'triangle', 0.075, 0.09);
      this.tone(1046, 1568, 0.44, 'sine', 0.065, 0.18);
    },
    victory() {
      [523, 659, 784, 1046].forEach((f, idx) => {
        this.tone(f, f * 1.01, 0.45, 'triangle', 0.08, idx * 0.11);
      });
    },
    dragonRoar() {
      if (!this._canPlay('dragonRoar', 120)) return;
      this.tone(118, 46, 0.68, 'sawtooth', 0.16);
      this.tone(176, 62, 0.56, 'triangle', 0.12, 0.04);
      this.tone(58, 34, 0.85, 'sine', 0.15, 0.02);
      this.noise(0.45, 520, 0.13);
    },
    dragonClaw() {
      if (!this._canPlay('dragonClaw', 45)) return;
      this.noise(0.11, 1450, 0.11);
      this.tone(360, 125, 0.14, 'sawtooth', 0.09);
      this.tone(620, 210, 0.10, 'triangle', 0.06, 0.02);
    },
    dragonBreath() {
      if (!this._canPlay('dragonBreath', 150)) return;
      this.noise(0.55, 1180, 0.14);
      this.tone(240, 88, 0.58, 'sawtooth', 0.13);
      this.tone(480, 196, 0.46, 'triangle', 0.09, 0.05);
      this.tone(960, 620, 0.28, 'sine', 0.06, 0.08);
    },
    bodyResonate() {
      if (!this._canPlay('bodyResonate', 60)) return;
      this.tone(293, 440, 0.18, 'sine', 0.07);
      this.tone(587, 880, 0.22, 'triangle', 0.05, 0.04);
    },
  };

  // ---------------- World & Player State ----------------
  const state = {
    mode: 'play',
    showcaseAct: 'idle',
    backdrop: 'palace',
    rimLight: true,
    showHitbox: false,
    turretOn: true,
    zoom: 1,
    targetZoom: 1,
    zoomPunch: 0,
    impactFrame: 0,
    impactStyle: 'crimson',
    stageBannerT: 0,
    stageFade: 0,
    bossIntro: null,
    bossFinisher: null,
    titleOpen: true,
    heartbeatT: 0,
    killSlowT: 0,
    timeScale: 1,
    time: 0,
    hitstop: 0,
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    camKickX: 0,
    camKickY: 0,
    flashAlpha: 0,
    flashCol: '#ffffff',
    camX: W / 2,
    camY: H / 2,
    fps: 60,
  };

  const WEAPONS = {
    katana: {
      id: 'katana', key: '1', name: '绯月太刀·红莲', short: '太刀', col: '#ff5274',
      spdMult: 1.02, dmgMult: 1.04, reachMult: 1.04, riposteBonus: 1.30, doubleHit: false, airBackCrit: false, lifestealCrit: 0, shieldBreak3: false, sweetSpot: false, tripleThrust3: false,
      desc: '均衡见切+30% · 长按J一闪',
    },
    dual: {
      id: 'dual', key: '2', name: '幽影双刃·苍岚', short: '双刃', col: '#52f0be',
      spdMult: 1.36, dmgMult: 0.65, reachMult: 0.94, riposteBonus: 1.0, doubleHit: true, airBackCrit: true, lifestealCrit: 0, shieldBreak3: false, sweetSpot: false, tripleThrust3: false,
      desc: '空背必暴 · 长按J五连乱舞 · Q影裂',
    },
    scythe: {
      id: 'scythe', key: '3', name: '业火血镰·断魂', short: '血镰', col: '#d870ff',
      spdMult: 0.80, dmgMult: 1.42, reachMult: 1.44, riposteBonus: 1.0, doubleHit: false, airBackCrit: false, lifestealCrit: 3, shieldBreak3: true, sweetSpot: false, tripleThrust3: false,
      desc: '暴击吸血 · 长按J聚怪破盾 · Q冥火浪',
    },
    spear: {
      id: 'spear', key: '4', name: '天雷绯枪·穿云', short: '雷枪', col: '#58d4ff',
      spdMult: 1.08, dmgMult: 1.00, reachMult: 1.80, riposteBonus: 1.15, doubleHit: false, airBackCrit: false, lifestealCrit: 0, shieldBreak3: false, sweetSpot: true, tripleThrust3: true,
      desc: '枪尖必暴 · 三段三连刺 · Q落雷狱',
    },
  };
  const WEAPON_ORDER = ['katana', 'dual', 'scythe', 'spear'];
  // 紫苑专属：无冷兵器，纯龙躯淬炼四相（底层复用 ID 以无缝兼容宝箱/词缀/双鸣系统）
  const BODY_ASPECTS = {
    katana: {
      id: 'katana', key: '1', name: '龙爪·裂魂', short: '爪', col: '#c458ff',
      spdMult: 1.06, dmgMult: 1.12, reachMult: 1.08, riposteBonus: 1.25, doubleHit: false, airBackCrit: false, lifestealCrit: 0, shieldBreak3: false,
      desc: '裂魂紫爪 · 弹反反击强化 · 疾速撕裂',
    },
    dual: {
      id: 'dual', key: '2', name: '龙尾·碎岳', short: '尾', col: '#ff70b8',
      spdMult: 1.22, dmgMult: 0.90, reachMult: 1.18, riposteBonus: 1.05, doubleHit: true, airBackCrit: true, lifestealCrit: 0, shieldBreak3: false,
      desc: '双段龙尾横扫 · 空中必暴 · 瞬叠龙印',
    },
    scythe: {
      id: 'scythe', key: '3', name: '龙翼·御空', short: '翼', col: '#84b8ff',
      spdMult: 0.96, dmgMult: 1.28, reachMult: 1.42, riposteBonus: 1.10, doubleHit: false, airBackCrit: true, lifestealCrit: 3, shieldBreak3: true,
      desc: '羽刃震荡 · 三段破盾 · 暴击回血',
    },
    spear: {
      id: 'spear', key: '4', name: '逆鳞·焚渊', short: '鳞', col: '#ffe078',
      spdMult: 1.08, dmgMult: 1.06, reachMult: 1.50, riposteBonus: 1.18, doubleHit: false, airBackCrit: false, lifestealCrit: 0, shieldBreak3: false, sweetSpot: true, tripleThrust3: true,
      desc: '龙魂聚能+35% · 三段连贯穿刺 · 远距冲击',
    },
  };

  const hero = {
    x: 320,
    y: FLOOR_Y,
    vx: 0,
    vy: 0,
    facing: 1,
    heroId: 'feiyue',
    dragonForm: false,
    dragonGauge: 30,
    dragonCD: 0,
    dragonInvulnT: 0,
    gliding: false,
    wingFeatherT: 0,
    weapon: 'katana',
    echoQueue: [],
    switchStrikeT: 0,
    dashStrikeReady: false,
    cmdBuf: null,
    pogoActive: false,
    dropThroughT: 0,
    wallCoyoteT: 0,
    wallCoyoteDir: 0,
    grounded: true,
    wallDir: 0,
    wallJumpsLeft: 2,
    lastWallSide: 0,
    wallLockT: 0,
    wallSlideT: 0,
    coyote: 0,
    jumpBuf: 0,
    atkBuf: 0,
    jumpsLeft: 2,
    airSlashesLeft: 2,
    airStallUsed: false,
    doubleSpin: 0,
    landT: 0,
    turnT: 0,
    runStartT: 0,
    runStopT: 0,
    lastRunStep: -1,
    squashX: 1,
    squashY: 1,
    action: 'idle',
    actT: 0,
    comboStep: 0,
    comboQueued: false,
    comboResetT: 0,
    hitDone: false,
    slamLanded: false,
    iaiDashed: false,
    iaiSheathed: false,
    parryCD: 0,
    rollCD: 0,
    hurtFlash: 0,
    parryFlash: 0,
    afterT: 0,
    stepT: 0,
    comboCount: 0,
    comboFade: 0,
    grapple: null,
    chargeT: 0,
    chargeReadyChime: false,
  };

  const dummy = { x: 678, y: FLOOR_Y, wobble: 0, wobbleV: 0, flash: 0, totalDmg: 0 };
  const turret = { x: 842, y: FLOOR_Y - 62, cd: 2.2, warn: 0, flash: 0 };

  const projectiles = [];
  const particles = [];
  const afterimages = [];
  const shockwaves = [];
  const slashLines = [];
  const slashScars = [];
  const cutFlashes = [];
  const floorCracks = [];
  const waterRipples = [];
  const stoneDebris = [];
  const popups = [];

  function spawnWaterRipple(x, y, maxR = 46, col = 'rgba(255, 224, 178, 0.65)') {
    waterRipples.push({ x, y, r: 4, maxR, col, life: 0.36, max: 0.36 });
    if (waterRipples.length > 26) waterRipples.shift();
  }

  function spawnDebris(x, y, count = 8, col = '#4a3f58', speed = 220) {
    for (let i = 0; i < count; i++) {
      stoneDebris.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y - 4 - Math.random() * 8,
        vx: (Math.random() - 0.5) * speed * 1.4,
        vy: -130 - Math.random() * speed,
        sz: 3 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 14,
        col: i % 3 === 0 ? '#786886' : col,
        life: 0.72 + Math.random() * 0.38,
        max: 1.1,
      });
    }
    if (stoneDebris.length > 56) stoneDebris.splice(0, stoneDebris.length - 56);
  }

  const bgPetals = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 63) % WORLD_W, y: (i * 43) % (FLOOR_Y - 12),
    vx: -18 - (i % 5) * 6, vy: 14 + (i % 4) * 5,
    rot: i * 0.9, vr: 1.4 + (i % 3) * 0.7, sz: 4.0 + (i % 3) * 1.1,
  }));
  const fgPetals = Array.from({ length: 14 }, (_, i) => ({
    x: (i * 119 + 40) % WORLD_W, y: (i * 61) % H,
    vx: -36 - (i % 4) * 8, vy: 20 + (i % 3) * 7,
    rot: i * 1.3, vr: 2.1 + (i % 3) * 0.8, sz: 5.8 + (i % 2) * 1.5,
  }));
  const motes = Array.from({ length: 26 }, (_, i) => ({
    x: (i * 67 + 20) % WORLD_W, y: 120 + (i * 37) % (FLOOR_Y - 130),
    ph: i * 1.7, r: 1.5 + (i % 3) * 0.7,
  }));

  const keys = { left: false, right: false, down: false, up: false, jumpHeld: false, atkHeld: false };
  const heldTouch = { left: false, right: false, down: false, jump: false };
  const isLeft  = () => keys.left || heldTouch.left;
  const isRight = () => keys.right || heldTouch.right;
  const isDown  = () => keys.down || heldTouch.down;
  const isUp    = () => keys.up;
  const isJumpHeld = () => keys.up || keys.jumpHeld || heldTouch.jump;

  function triggerZoomPunch(amt = 0.09) {
    state.zoomPunch = Math.max(state.zoomPunch, amt);
  }

  function triggerImpactFrame(style = 'crimson', dur = 0.055) {
    state.impactStyle = style;
    state.impactFrame = Math.max(state.impactFrame, dur);
  }

  function spawnSlashScar(x, y, ang = -0.58, len = 84, col) {
    const pal = rig.getVfxPalette ? rig.getVfxPalette() : { slashCol: '#ff2b52', slashAccent: '#ffe49c' };
    const isZ = hero.heroId === 'ziyuan';
    slashScars.push({
      x, y, ang, len,
      col: col || pal.slashCol,
      accent: pal.slashAccent,
      kind: isZ ? 'claw' : 'blade',
      dragon: isZ && hero.dragonForm,
      life: 0.36, max: 0.36,
    });
    // Nine Sols / Katana ZERO signature blinding 250px razor cut-line hairline flash!
    cutFlashes.push({
      x, y, ang, len: Math.max(210, len * 2.4),
      col: col || pal.slashCol,
      life: 0.11, max: 0.11,
    });
  }

  // ---------------- VFX Helpers (Directional Ink-Splatter & Cooling Metal Sparks, Crowd-Throttled!) ----------------
  function spawnBurst(x, y, count, col1, col2, speed = 220, upBias = -60, dirAng = null) {
    // Auto-trim burst size under heavy multi-enemy load so 60FPS never dips during 6-foe brawls!
    const loadScale = (particles.length > 64 || state.fps < 48) ? 0.50 : 1.0;
    const effCnt = Math.max(2, Math.round(count * loadScale));
    for (let i = 0; i < effCnt; i++) {
      const spread = dirAng !== null ? (dirAng + (Math.random() - 0.5) * 0.92) : (Math.random() * Math.PI * 2);
      const sp = (0.42 + Math.random() * 0.95) * speed;
      const r = i % 5;
      const kind = r === 0 ? 'petal' : (r === 1 ? 'ink' : 'spark');
      const maxL = kind === 'ink' ? (0.24 + Math.random() * 0.20) : (0.16 + Math.random() * 0.24);
      particles.push({
        x, y, vx: Math.cos(spread) * sp, vy: Math.sin(spread) * sp + upBias,
        life: maxL, max: maxL,
        col: i % 2 === 0 ? col1 : col2,
        len: kind === 'spark' ? (8 + Math.random() * 11) : (5 + Math.random() * 6),
        kind,
        rot: Math.random() * Math.PI * 2,
        grav: kind === 'petal' ? 105 : (kind === 'ink' ? 520 : 420),
      });
    }
    // 粒子上限优化，避免大群战触发 GC 微卡顿
    if (particles.length > 72) particles.splice(0, particles.length - 72);
    if (shockwaves.length > 10) shockwaves.splice(0, shockwaves.length - 10);
    if (slashLines.length > 12) slashLines.splice(0, slashLines.length - 12);
    if (slashScars.length > 12) slashScars.splice(0, slashScars.length - 12);
  }

  function spawnPopup(x, y, text, col = '#fff4e0', big = false) {
    // Smart anti-overlap stacking so damage numbers NEVER collide into an unreadable blob!
    let py = y;
    for (let k = 0; k < 5; k++) {
      const clash = popups.some((p) => p.life > 0.25 && Math.abs(p.x - x) < 74 && Math.abs(p.y - py) < 24);
      if (!clash) break;
      py -= 24;
    }
    popups.push({ x, y: py, vy: -52, text, col, big, life: big ? 0.92 : 0.68, max: big ? 0.92 : 0.68 });
    if (popups.length > 20) popups.shift();
  }

  // Zero-GC Pre-Allocated Offscreen Canvas Ring Buffer Pool for Afterimages (eliminates dash/iai GC stutters!)
  const AFTERIMAGE_POOL_SIZE = 14;
  const afterimagePool = Array.from({ length: AFTERIMAGE_POOL_SIZE }, () => {
    const c = document.createElement('canvas');
    c.width = 320; c.height = 284;
    return c;
  });
  let afterimagePoolIdx = 0;

  function addAfterimage(spriteCanvas, x, y, facing, tint = '#e8294b') {
    const snap = afterimagePool[afterimagePoolIdx];
    afterimagePoolIdx = (afterimagePoolIdx + 1) % AFTERIMAGE_POOL_SIZE;
    const rw = (rig && rig.W) || CELL.W;
    const rh = (rig && rig.H) || CELL.H;
    const rax = (rig && rig.AX) || CELL.AX;
    const ray = (rig && rig.AY) || CELL.AY;
    const sc = snap.getContext('2d');
    sc.globalCompositeOperation = 'source-over';
    sc.globalAlpha = 1;
    sc.clearRect(0, 0, snap.width, snap.height);
    sc.drawImage(spriteCanvas, 0, 0, rw, rh);
    sc.globalCompositeOperation = 'source-atop';
    sc.fillStyle = tint;
    sc.globalAlpha = 0.64;
    sc.fillRect(0, 0, rw, rh);
    sc.globalCompositeOperation = 'source-over';
    sc.globalAlpha = 1;
    afterimages.push({ img: snap, x: Math.round(x), y: Math.round(y), facing, alpha: 0.50, ax: rax, ay: ray, w: rw, h: rh });
    if (afterimages.length > AFTERIMAGE_POOL_SIZE) afterimages.shift();
  }

  function triggerShake(amt, kickX = 0, kickY = 0) {
    state.shake = Math.max(state.shake, amt);
    if (kickX || kickY) {
      state.camKickX = Math.max(-18, Math.min(18, state.camKickX + kickX));
      state.camKickY = Math.max(-14, Math.min(14, state.camKickY + kickY));
    }
  }

  // ---------------- Actions & Zero-Lockout Dead-Cells Combat ----------------
  function enterPlayMode() {
    if (state.mode !== 'play') { state.mode = 'play'; syncUi(); }
  }

  function startShowcase(act) {
    if (arena && arena.active) toggleArenaMode();
    state.mode = 'showcase';
    state.showcaseAct = act;
    hero.action = act;
    hero.actT = 0;
    hero.vx = 0; hero.vy = 0;
    hero.facing = 1;
    hero.x = act === 'wall' ? WALL_R - 26 : 458;
    hero.y = act === 'wall' ? FLOOR_Y - 108 : FLOOR_Y;
    hero.grounded = act !== 'jump' && act !== 'wall';
    hero.slamLanded = false;
    hero.doubleSpin = 0;
    hero.hitDone = false;
    hero.iaiDashed = false;
    hero.iaiSheathed = false;
    if (act === 'hurt') hero.hurtFlash = 0.9;
    syncUi();
  }

  function startAction(act) {
    hero.action = act;
    hero.actT = 0;
    hero.hitDone = false;
    hero.comboQueued = false;
    hero.slamLanded = false;
    hero.iaiDashed = false;
    hero.iaiSheathed = false;

    const dir = (isRight() ? 1 : 0) - (isLeft() ? 1 : 0);
    if (dir !== 0 && act !== 'hurt') hero.facing = dir;

    if (act === 'slash1' || act === 'slash2' || act === 'slash3') {
      const curW = getWeapon();
      let baseStep = act === 'slash3' ? 185 : 140;
      // Dead Cells / Hades Soft Combat Magnetism: gently closes a 50~148px gap so strikes feel razor-sticky!
      if (arena && arena.active && arena.findNearestCombatMagnet) {
        const gap = arena.findNearestCombatMagnet(hero, curW.reachMult);
        if (gap > 45 && gap < 155) baseStep = Math.max(baseStep, Math.min(315, gap * 2.15));
      }
      hero.vx = hero.facing * Math.max(baseStep, Math.abs(hero.vx) * 0.78);
      if (hero.heroId === 'ziyuan') SFX.dragonClaw();
      else SFX.slash(act === 'slash3', curW.id);
      const pal = rig._getWeaponPalette ? rig._getWeaponPalette() : { slashCol: '#ff4d6a', slashAccent: '#ffe38a' };
      spawnBurst(hero.x + hero.facing * 56, hero.y - 76, act === 'slash3' ? 10 : 5, pal.slashCol, pal.slashAccent, 145, -30, hero.facing > 0 ? -0.2 : Math.PI + 0.2);
      if (arena && arena.active && arena.onHeroSlash) arena.onHeroSlash(act, hero.x, hero.y, hero.facing);
    } else if (act === 'airSlash') {
      const curW = getWeapon();
      hero.pogoActive = isDown();
      if (hero.heroId === 'ziyuan') SFX.dragonClaw();
      else SFX.slash(false, curW.id);
      hero.airSlashesLeft = Math.max(0, hero.airSlashesLeft - 1);
      // Real physics! NEVER boost upward; only 1 brief downward-fall damp on first air slash!
      if (!hero.airStallUsed) {
        hero.airStallUsed = true;
        if (hero.vy > 45) hero.vy = 45;
      }
      if (arena && arena.active && arena.onHeroSlash) arena.onHeroSlash(act, hero.x, hero.y, hero.facing);
    } else if (act === 'roll') {
      const prevX = hero.x, prevY = hero.y;
      hero.rollCD = 0.54;
      hero.vx = hero.facing * 490;
      hero.squashX = 1.12; hero.squashY = 0.88;
      SFX.roll();
      spawnBurst(hero.x, hero.y - 8, 8, '#ebd0b9', '#ff5474', 110, -35);
      if (arena && arena.active && arena.onHeroDash) arena.onHeroDash(prevX, prevY, hero.facing);
    } else if (act === 'parry') {
      hero.parryCD = 0.60;
      hero.vx *= 0.28;
      // Sekiro Smart-Facing Parry: if no direction key held & an enemy behind Feiyue is mid-windup, snap-turn to deflect!
      if (dir === 0 && arena && arena.active && arena.findBehindThreatDir) {
        const threatDir = arena.findBehindThreatDir(hero);
        if (threatDir) hero.facing = threatDir;
      }
      SFX.slash(false);
    } else if (act === 'iai') {
      hero.vx *= 0.25;
      if (hero.heroId === 'ziyuan') SFX.bodyResonate();
      else SFX.sheath();
    } else if (act === 'slam') {
      hero.vx = 0;
      hero.vy = 940;
      SFX.slash(true);
    } else if (act === 'flask') {
      if (arena && arena.active) {
        if (arena.dead) { arena.startArena(); hero.action = 'idle'; return; }
        if (!arena.useFlask()) { hero.action = 'idle'; return; }
      } else {
        spawnPopup(hero.x, hero.y - 114, '+45% HP', '#8cffbe', false);
      }
      hero.vx *= 0.25;
      SFX.flask();
      spawnBurst(hero.x, hero.y - 54, 15, '#ff6884', '#ffe48f', 115, -90);
    } else if (act === 'hurt') {
      hero.hurtFlash = 1.0;
      hero.vx = -hero.facing * 230;
      hero.vy = -235;
      hero.grounded = false;
      triggerShake(8.5);
      SFX.hurt();
      spawnBurst(hero.x, hero.y - 58, 13, '#ff4d6a', '#fff0dc', 200, -75);
      spawnPopup(hero.x, hero.y - 114, '-18', '#ff647a', true);
    }
  }

  const isLockedAction = (a) => ['roll', 'slash1', 'slash2', 'slash3', 'airSlash', 'slam', 'parry', 'iai', 'flask', 'hurt'].includes(a);
  const isSlashAction = (a) => a === 'slash1' || a === 'slash2' || a === 'slash3' || a === 'airSlash';

  function getWeapon() {
    if (hero.heroId === 'ziyuan') {
      const base = BODY_ASPECTS[hero.weapon] || BODY_ASPECTS.katana;
      if (hero.dragonForm) {
        return Object.assign({}, base, {
          dmgMult: base.dmgMult * 1.35,
          reachMult: base.reachMult * 1.22,
        });
      }
      return base;
    }
    return WEAPONS[hero.weapon] || WEAPONS.katana;
  }

  let _lastDragonBtnState = '';
  function syncHeroHintAndPad() {
    const isZ = hero.heroId === 'ziyuan';
    const hint = document.getElementById('hintOverlay');
    if (hint) {
      const spans = hint.querySelectorAll('span');
      if (spans[3]) {
        spans[3].innerHTML = isZ
          ? '<kbd>1</kbd>-<kbd>4</kbd> 龙躯 · <kbd>V</kbd> 化龙'
          : '<kbd>1</kbd>-<kbd>4</kbd>/<kbd>V</kbd> 切武器';
      }
      if (spans[6]) spans[6].innerHTML = isZ ? '<kbd>C</kbd> 龙索' : '<kbd>C</kbd> 钩锁';
      if (spans[7]) spans[7].innerHTML = isZ ? '<kbd>U</kbd> 龙牙' : '<kbd>U</kbd> 苦无';
      if (spans[8]) spans[8].innerHTML = isZ ? '<kbd>I</kbd> 龙雷' : '<kbd>I</kbd> 爆符';
      if (spans[9]) spans[9].innerHTML = isZ ? (hero.dragonForm ? '<kbd>Q</kbd> 龙息' : '<kbd>Q</kbd> 龙阵') : '<kbd>Q</kbd> 大招';
    }
    const setTapText = (sel, txt) => {
      const el = document.querySelector(sel);
      if (el && el.textContent !== txt) el.textContent = txt;
    };
    setTapText('[data-tap="kunai"]', isZ ? '龙牙' : '苦无');
    setTapText('[data-tap="talisman"]', isZ ? '龙雷' : '爆符');
    setTapText('[data-tap="iai"]', isZ ? (hero.dragonForm ? '龙息' : '龙阵') : '大招');
    setTapText('[data-tap="grapple"] span', isZ ? '索' : '钩');
    setTapText('[data-tap="execute"] span', isZ ? '噬' : '处');
    const mb = document.querySelector('[data-tap="weapon"]');
    if (mb) {
      if (!isZ) {
        mb.classList.remove('dragon-ready', 'dragon-on');
        if (_lastDragonBtnState !== 'feiyue') {
          mb.textContent = '⚔ 切刃';
          _lastDragonBtnState = 'feiyue';
        }
      } else {
        const pct = Math.floor(hero.dragonGauge || 0);
        const mode = hero.dragonForm ? 'on' : (pct >= 40 ? 'ready' : 'charge');
        const sig = mode + ':' + pct;
        if (_lastDragonBtnState !== sig) {
          _lastDragonBtnState = sig;
          mb.classList.toggle('dragon-on', hero.dragonForm);
          mb.classList.toggle('dragon-ready', !hero.dragonForm && pct >= 40);
          mb.textContent = hero.dragonForm ? ('🐉 收龙 ' + pct + '%') : ('🐉 化龙 ' + pct + '%');
        }
      }
    }
  }

  function setHeroId(id) {
    const next = id === 'ziyuan' ? 'ziyuan' : 'feiyue';
    hero.heroId = next;
    hero.dragonForm = false;
    hero.dragonCD = 0;
    hero.dragonInvulnT = 0;
    hero.gliding = false;
    hero.dragonGauge = next === 'ziyuan' ? 35 : 0;
    rig = next === 'ziyuan' ? ziyuanRig : feiyueRig;
    if (rig && rig.setDragonForm) rig.setDragonForm(false, false);
    if (rig && rig.setWeaponStyle) rig.setWeaponStyle(hero.weapon);
    if (rig && rig.resetPhysics) rig.resetPhysics(hero.x, hero.y, hero.facing);
    if (arena && arena.hooks) arena.hooks.rig = rig;
    const portraitSrc = next === 'ziyuan' ? './assets/ziyuan-human-portrait.png?v=2d56' : '/feiyue/media/portrait-hero.webp';
    const av = document.querySelector('.brand-avatar');
    if (av) { av.src = portraitSrc; av.alt = next === 'ziyuan' ? '紫苑' : '绯月'; }
    if (arena && arena.setHeroPortrait) arena.setHeroPortrait(portraitSrc);
    hero.jumpsLeft = next === 'ziyuan' ? 3 : 2;
    _lastDragonBtnState = '';
    syncHeroHintAndPad();
  }

  function toggleDragonForm() {
    if (hero.heroId !== 'ziyuan') return switchWeapon();
    enterPlayMode();
    if (hero.dragonForm) {
      hero.dragonForm = false;
      hero.dragonCD = 1.2;
      if (ziyuanRig && ziyuanRig.setDragonForm) ziyuanRig.setDragonForm(false, false);
      const hPort = './assets/ziyuan-human-portrait.png?v=2d56';
      const av = document.querySelector('.brand-avatar');
      if (av) { av.src = hPort; av.alt = '紫苑'; }
      if (arena && arena.setHeroPortrait) arena.setHeroPortrait(hPort);
      SFX.bodyResonate();
      shockwaves.push({ x: hero.x, y: hero.y - 68, r: 14, maxR: 120, col: '#b858ff', life: 0.28, max: 0.28 });
      spawnBurst(hero.x, hero.y - 68, 18, '#c876ff', '#ffe078', 210, -60);
      spawnPopup(hero.x, hero.y - 144, '🐉 收敛龙躯 · 保留 ' + Math.floor(hero.dragonGauge) + '% 龙魂', '#e2b8ff', false);
      syncHeroHintAndPad();
      return true;
    }
    if (hero.dragonCD > 0) {
      spawnPopup(hero.x, hero.y - 134, '化龙冷却 ' + hero.dragonCD.toFixed(1) + 's', '#b9a3ae', false);
      return false;
    }
    if ((hero.dragonGauge || 0) < 40) {
      spawnPopup(hero.x, hero.y - 134, '龙魂不足（需 40%，当前 ' + Math.floor(hero.dragonGauge || 0) + '%）', '#d88cff', false);
      return false;
    }
    hero.dragonForm = true;
    hero.dragonInvulnT = 0.42;
    hero.dragonCD = 0.5;
    if (ziyuanRig && ziyuanRig.setDragonForm) ziyuanRig.setDragonForm(true, true);
    const dPort = './assets/ziyuan-dragon-portrait.png?v=2d56';
    const av = document.querySelector('.brand-avatar');
    if (av) { av.src = dPort; av.alt = '紫苑·真龙'; }
    if (arena && arena.setHeroPortrait) arena.setHeroPortrait(dPort);
    SFX.dragonRoar();
    triggerShake(14);
    triggerZoomPunch(0.11);
    triggerImpactFrame('parry', 0.068);
    state.flashCol = '#d858ff'; state.flashAlpha = Math.max(state.flashAlpha, 0.30);
    shockwaves.push({ x: hero.x, y: hero.y - 68, r: 18, maxR: 250, col: '#d858ff', life: 0.38, max: 0.38 });
    shockwaves.push({ x: hero.x, y: hero.y - 68, r: 10, maxR: 170, col: '#ffe078', life: 0.28, max: 0.28 });
    spawnBurst(hero.x, hero.y - 68, 38, '#d858ff', '#ffe078', 320, -90);
    spawnPopup(hero.x, hero.y - 152, '🐉 龙魂觉醒 · 紫渊真龙!', '#f0a8ff', true);
    if (arena && arena.active && arena.triggerDragonBurst) {
      arena.triggerDragonBurst(hero.x, hero.y - 68, 240, 48);
    }
    syncHeroHintAndPad();
    return true;
  }

  function switchWeapon(id) {
    const tbl = hero.heroId === 'ziyuan' ? BODY_ASPECTS : WEAPONS;
    const nextId = tbl[id] ? id : WEAPON_ORDER[(WEAPON_ORDER.indexOf(hero.weapon) + 1) % WEAPON_ORDER.length];
    if (nextId === hero.weapon) return false;
    enterPlayMode();
    hero.weapon = nextId;
    const w = getWeapon();
    if (rig && rig.setWeaponStyle) rig.setWeaponStyle(w.id);

    // DMC-Style Switch-Cancel Flash: swapping weapon mid-recovery cancels slash end-lag & primes a Switch-Strike!
    let canceled = false;
    if (isSlashAction(hero.action)) {
      const u = hero.actT / (ACTIONS[hero.action].dur || 0.3);
      if (u >= 0.28) {
        canceled = true;
        hero.action = hero.grounded ? 'idle' : 'jump';
        hero.actT = 0;
        hero.comboQueued = false;
        hero.comboResetT = 0.48;
        hero.switchStrikeT = 0.36;
      }
    }
    if (hero.heroId === 'ziyuan') SFX.bodyResonate();
    else SFX.sheath();
    shockwaves.push({ x: hero.x + hero.facing * 18, y: hero.y - 72, r: 8, maxR: canceled ? 66 : 46, col: w.col, life: 0.22, max: 0.22 });
    spawnBurst(hero.x + hero.facing * 18, hero.y - 72, canceled ? 16 : 9, w.col, '#fff5e0', canceled ? 210 : 140, -35);
    const label = hero.heroId === 'ziyuan'
      ? (canceled ? '⚡ 共鸣取消 · ' : '🐉 龙躯共鸣 · ')
      : (canceled ? '⚡ 切刃取消 · ' : '⚔ 切刃 · ');
    spawnPopup(hero.x, hero.y - 132, label + w.name, w.col, canceled);
    return true;
  }

  function triggerExecute() {
    enterPlayMode();
    if (!arena || !arena.active || arena.dead) return false;
    // If standing at the glowing Torii Gate portal, F enters the next stage!
    if (arena.tryEnterPortal && arena.tryEnterPortal()) return true;
    if (hero.action === 'hurt') return false;
    return arena.tryExecute ? arena.tryExecute() : false;
  }

  function triggerGrapple() {
    enterPlayMode();
    if (hero.action === 'hurt' || hero.grapple) {
      if (hero.action === 'hurt') hero.cmdBuf = { cmd: 'grapple', t: 0.16 };
      return false;
    }
    if (arena && arena.active && arena.grappleCD > 0) {
      spawnPopup(hero.x, hero.y - 122, (hero.heroId === 'ziyuan' ? '龙索冷却 ' : '钩锁冷却 ') + arena.grappleCD.toFixed(1) + 's', '#b9a3ae', false);
      return false;
    }
    const target = arena && arena.active ? arena.findBestGrappleTarget(hero, isUp()) : null;
    if (!target) {
      spawnPopup(hero.x, hero.y - 122, hero.heroId === 'ziyuan' ? '范围内无龙索锚点' : '范围内无钩锁目标', '#b9a3ae', false);
      return false;
    }
    hero.facing = target.x >= hero.x ? 1 : -1;
    hero.grapple = {
      startX: hero.x, startY: hero.y,
      x: target.x, y: target.y,
      kind: target.kind, ref: target.ref,
      t: 0, maxT: Math.max(0.14, Math.min(0.28, Math.hypot(target.x - hero.x, (target.y) - (hero.y - 72)) / 1550)),
    };
    hero.grounded = false;
    hero.action = 'jump';
    hero.actT = 0;
    if (arena && arena.active) arena.grappleCD = target.kind === 'enemy' ? 1.35 : 1.55;
    if (hero.heroId === 'ziyuan') SFX.bodyResonate();
    else { SFX.launch(); SFX.sheath(); }
    spawnBurst(hero.x, hero.y - 70, 12, hero.heroId === 'ziyuan' ? '#c858ff' : '#ff4d6a', '#ffe38a', 200, -40);
    return true;
  }

  function triggerKunai() {
    enterPlayMode();
    if (hero.action === 'hurt') { hero.cmdBuf = { cmd: 'kunai', t: 0.16 }; return false; }
    if (arena && arena.active) return arena.throwHeroKunai();
    return false;
  }

  function triggerTalisman() {
    enterPlayMode();
    if (hero.action === 'hurt') { hero.cmdBuf = { cmd: 'talisman', t: 0.16 }; return false; }
    if (arena && arena.active) return arena.triggerTalisman();
    return false;
  }

  function releaseChargedDraw() {
    if (hero.chargeT < 0.36) { hero.chargeT = 0; hero.chargeReadyChime = false; return false; }
    hero.chargeT = 0;
    hero.chargeReadyChime = false;
    enterPlayMode();
    if (hero.action === 'hurt' || hero.grapple) return false;
    const w = getWeapon();
    const startX = hero.x;
    const seal = arena && arena.active && arena.getActiveSeal ? arena.getActiveSeal() : null;
    const minW = seal ? seal.sealL + 26 : WALL_L + 26;
    const maxW = seal ? seal.sealR - 26 : WALL_R - 26;

    // 紫苑专属：长按 J 四相无兵器龙躯蓄力奥义（100% 独立于绯月剑技！）
    if (hero.heroId === 'ziyuan') {
      const soulGain = (amt) => { if (!hero.dragonForm) hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + amt); };
      if (w.id === 'dual') {
        // 2 尾：龙尾旋风 · 碎岳连摆
        const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 165));
        for (let i = 0; i < 5; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 5, hero.y, hero.facing, '#d88c28');
        hero.x = endX; hero.action = 'slash2'; hero.actT = 0; hero.hitDone = true; hero.vx = hero.facing * 100;
        SFX.dragonRoar(); SFX.dragonClaw();
        triggerShake(11); triggerZoomPunch(0.10); triggerImpactFrame('parry', 0.056);
        shockwaves.push({ x: endX + hero.facing * 32, y: hero.y - 68, r: 12, maxR: 150, col: '#ffb848', life: 0.30, max: 0.30 });
        spawnBurst(endX + hero.facing * 32, hero.y - 68, 34, '#ffb848', '#d878ff', 310, -80);
        spawnPopup(endX, hero.y - 144, '🐉 龙尾旋风 · 碎岳连摆!', '#ffd278', true);
        const box = { x: -45, y: -145, w: 205, h: 155 };
        applyStrikeHit(34, true, hero.facing, box, { kind: 'chargedDraw', scarAng: -0.45, weapon: w });
        applyStrikeHit(32, true, hero.facing, box, { kind: 'chargedDraw', scarAng: 0.35, weapon: w });
        hero.echoQueue.push({ t: 0.08, dmg: 42, crit: true, facing: hero.facing, box, meta: { kind: 'chargedDraw', scarAng: 0.12, weapon: w } });
        soulGain(18);
        return true;
      }
      if (w.id === 'spear') {
        // 4 鳞：逆鳞奔雷 · 贯渊龙冲
        const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 340));
        for (let i = 0; i < 7; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 7, hero.y, hero.facing, '#e03e88');
        hero.x = endX; hero.action = 'slash1'; hero.actT = ACTIONS.slash1.dur * 0.2; hero.hitDone = true; hero.vx = hero.facing * 140;
        SFX.dragonBreath(); triggerShake(13, hero.facing * 11, -3); triggerZoomPunch(0.11); triggerImpactFrame('parry', 0.064);
        shockwaves.push({ x: endX + hero.facing * 24, y: hero.y - 74, r: 12, maxR: 145, col: '#ff5298', life: 0.30, max: 0.30 });
        spawnBurst(endX + hero.facing * 24, hero.y - 74, 34, '#ff5298', '#ffe280', 330, -60);
        spawnPopup(endX, hero.y - 144, '🐉 逆鳞奔雷 · 贯渊龙冲!', '#ff98c8', true);
        const span = Math.abs(endX - startX) + 120;
        applyStrikeHit(110, true, hero.facing, { x: -(Math.abs(endX - startX) + 46), y: -136, w: span + 54, h: 146 }, { kind: 'chargedDraw', shieldBreak: true, shockStun: true, scarAng: 0.0, weapon: w });
        soulGain(22);
        return true;
      }
      if (w.id === 'scythe') {
        // 3 翼：展翼渊涡 · 万羽聚煞
        hero.action = 'slash3'; hero.actT = ACTIONS.slash3.dur * 0.22; hero.hitDone = true; hero.vx = hero.facing * 60;
        SFX.dragonRoar(); SFX.explode(); triggerShake(13.5); triggerZoomPunch(0.11); triggerImpactFrame('parry', 0.072);
        if (arena && arena.active && arena.pullEnemiesToward) arena.pullEnemiesToward(hero.x + hero.facing * 56, hero.y, 260);
        shockwaves.push({ x: hero.x, y: hero.y - 62, r: 18, maxR: 235, col: '#8ca0ff', life: 0.36, max: 0.36 });
        shockwaves.push({ x: hero.x, y: hero.y - 8, r: 16, maxR: 225, col: '#d858ff', life: 0.34, max: 0.34, kind: 'ground' });
        spawnBurst(hero.x, hero.y - 68, 40, '#8ca0ff', '#ffe280', 320, -90);
        spawnPopup(hero.x, hero.y - 144, '🐉 展翼渊涡 · 万羽聚煞!', '#b8ccff', true);
        const hitAny = applyStrikeHit(114, true, hero.facing, { x: -220, y: -158, w: 440, h: 172 }, { kind: 'chargedDraw', shieldBreak: true, scarAng: 0.25, weapon: w });
        if (hitAny && arena && arena.active && arena.stats) {
          arena.stats.hp = Math.min(arena.stats.maxHp, arena.stats.hp + 10);
          arena.stats.rallyHp = Math.max(arena.stats.rallyHp, arena.stats.hp);
          spawnPopup(hero.x, hero.y - 116, '+10 龙翼汲魂', '#b8ccff', false);
        }
        soulGain(18);
        return true;
      }
      // 1 爪：紫渊裂空 · 龙爪穿冥
      const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 265));
      for (let i = 0; i < 6; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, hero.facing, '#a83ce8');
      hero.x = endX; hero.action = 'slash3'; hero.actT = ACTIONS.slash3.dur * 0.22; hero.hitDone = true; hero.vx = hero.facing * 120;
      SFX.dragonRoar(); SFX.dragonClaw(); triggerShake(12); triggerZoomPunch(0.10); triggerImpactFrame('parry', 0.062);
      shockwaves.push({ x: endX, y: hero.y - 72, r: 12, maxR: 155, col: '#c452ff', life: 0.30, max: 0.30 });
      spawnBurst(endX, hero.y - 72, 34, '#c452ff', '#ffe278', 310, -70);
      spawnPopup(endX, hero.y - 144, '🐉 紫渊裂空 · 龙爪穿冥!', '#e8a8ff', true);
      const span = Math.abs(endX - startX) + 96;
      applyStrikeHit(104, true, hero.facing, { x: -(Math.abs(endX - startX) + 46), y: -136, w: span + 46, h: 150 }, { kind: 'chargedDraw', shieldBreak: true, scarAng: -0.22, weapon: w });
      soulGain(18);
      return true;
    }

    // 1) Dual Shadow Blades Charged Ultimate: 「苍岚乱舞 · 疾风五连斩!」
    if (w.id === 'dual') {
      const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 155));
      for (let i = 0; i < 5; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 5, hero.y, hero.facing, '#22c99e');
      hero.x = endX;
      hero.action = 'slash2';
      hero.actT = 0;
      hero.hitDone = true;
      hero.vx = hero.facing * 90;
      SFX.slash(true); SFX.sheath();
      triggerShake(10); triggerZoomPunch(0.10); triggerImpactFrame('parry', 0.055);
      const angles = [-0.65, 0.52, -0.22, 0.85, -0.45];
      angles.forEach((ang, idx) => {
        const dx = Math.cos(ang) * 95, dy = Math.sin(ang) * 75;
        slashLines.push({ x1: endX + hero.facing * 32 - dx, y1: hero.y - 72 - dy, x2: endX + hero.facing * 32 + dx, y2: hero.y - 72 + dy, life: 0.28 + idx * 0.05, max: 0.28 + idx * 0.05, col: idx % 2 === 0 ? '#52f0be' : '#d6fff2' });
      });
      shockwaves.push({ x: endX + hero.facing * 36, y: hero.y - 70, r: 10, maxR: 120, col: '#52f0be', life: 0.26, max: 0.26 });
      spawnBurst(endX + hero.facing * 36, hero.y - 70, 32, '#52f0be', '#eafffa', 300, -70);
      spawnPopup(endX, hero.y - 138, '🌪 苍岚乱舞 · 疾风五连斩!', '#52f0be', true);
      // 3 rapid flurry bursts + delayed echo bursts (5 hits total!)
      const flurryBox = { x: -30, y: -145, w: 185, h: 155 };
      applyStrikeHit(30, true, hero.facing, flurryBox, { kind: 'chargedDraw', scarAng: -0.62, weapon: w });
      applyStrikeHit(28, true, hero.facing, flurryBox, { kind: 'chargedDraw', scarAng: 0.58, weapon: w });
      hero.echoQueue.push({ t: 0.08, dmg: 38, crit: true, facing: hero.facing, box: flurryBox, meta: { kind: 'chargedDraw', scarAng: -0.25, weapon: w } });
      return true;
    }

    // 1.5) Thunder Dragon Spear Charged Ultimate: 「⚡ 穿云雷枪 · 贯日龙翔!」
    if (w.id === 'spear') {
      const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 340));
      for (let i = 0; i < 7; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 7, hero.y, hero.facing, '#32a8ff');
      hero.x = endX;
      hero.action = 'slash1';
      hero.actT = ACTIONS.slash1.dur * 0.20;
      hero.hitDone = true;
      hero.vx = hero.facing * 140;
      SFX.slash(true, 'spear'); SFX.explode();
      triggerShake(12.5, hero.facing * 11, -3); triggerZoomPunch(0.11); triggerImpactFrame('parry', 0.062);
      slashLines.push({ x1: startX, y1: hero.y - 74, x2: endX + hero.facing * 42, y2: hero.y - 74, life: 0.42, max: 0.42, col: '#58d4ff' });
      slashLines.push({ x1: startX, y1: hero.y - 62, x2: endX + hero.facing * 42, y2: hero.y - 84, life: 0.36, max: 0.36, col: '#ffe87c' });
      shockwaves.push({ x: endX + hero.facing * 24, y: hero.y - 74, r: 10, maxR: 130, col: '#58d4ff', life: 0.28, max: 0.28 });
      spawnBurst(endX + hero.facing * 24, hero.y - 74, 34, '#58d4ff', '#ffe87c', 330, -60);
      spawnPopup(endX, hero.y - 140, '⚡ 穿云雷枪 · 贯日龙翔!', '#7ce8ff', true);
      const span = Math.abs(endX - startX) + 120;
      applyStrikeHit(108, true, hero.facing, { x: -(Math.abs(endX - startX) + 46), y: -136, w: span + 54, h: 146 }, { kind: 'chargedDraw', shieldBreak: true, shockStun: true, scarAng: 0.0, weapon: w });
      return true;
    }

    // 2) Blood Scythe Charged Ultimate: 「血镰断魂 · 勾魂聚怪大回旋!」
    if (w.id === 'scythe') {
      hero.action = 'slash3';
      hero.actT = ACTIONS.slash3.dur * 0.22;
      hero.hitDone = true;
      hero.vx = hero.facing * 60;
      SFX.slash(true); SFX.explode();
      triggerShake(13.5); triggerZoomPunch(0.11); triggerImpactFrame('crimson', 0.072);
      if (arena && arena.active && arena.pullEnemiesToward) {
        arena.pullEnemiesToward(hero.x + hero.facing * 56, hero.y, 245);
      }
      shockwaves.push({ x: hero.x, y: hero.y - 54, r: 18, maxR: 225, col: '#d870ff', life: 0.34, max: 0.34 });
      shockwaves.push({ x: hero.x, y: hero.y - 8, r: 16, maxR: 215, col: '#ff2e64', life: 0.32, max: 0.32, kind: 'ground' });
      slashLines.push({ x1: hero.x - 190, y1: hero.y - 82, x2: hero.x + 190, y2: hero.y - 46, life: 0.38, max: 0.38, col: '#d870ff' });
      slashLines.push({ x1: hero.x - 175, y1: hero.y - 38, x2: hero.x + 175, y2: hero.y - 96, life: 0.34, max: 0.34, col: '#ff4278' });
      spawnBurst(hero.x, hero.y - 68, 40, '#d870ff', '#ff4278', 320, -90);
      spawnPopup(hero.x, hero.y - 140, '☠ 血镰断魂 · 勾魂聚怪大回旋!', '#e296ff', true);
      const hitAny = applyStrikeHit(114, true, hero.facing, { x: -215, y: -156, w: 430, h: 170 }, { kind: 'chargedDraw', shieldBreak: true, scarAng: 0.28, weapon: w });
      if (hitAny && arena && arena.active && arena.stats) {
        arena.stats.hp = Math.min(arena.stats.maxHp, arena.stats.hp + 10);
        arena.stats.rallyHp = Math.max(arena.stats.rallyHp, arena.stats.hp);
        spawnPopup(hero.x, hero.y - 116, '+10 断魂嗜血', '#e296ff', false);
      }
      return true;
    }

    // 3) Crimson Katana Charged Ultimate: 「⚡ 蓄力 · 绯月一闪!」
    const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 270));
    const pal = rig.getVfxPalette ? rig.getVfxPalette() : { afterimage: '#ff264e', slashCol: '#ff2b52', slashAccent: '#ffe49c' };
    for (let i = 0; i < 6; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, hero.facing, pal.afterimage);
    hero.x = endX;
    hero.action = 'slash3';
    hero.actT = ACTIONS.slash3.dur * 0.25;
    hero.hitDone = true;
    hero.vx = hero.facing * 120;
    SFX.slash(true); SFX.sheath();
    triggerShake(11.5); triggerZoomPunch(0.10); triggerImpactFrame('crimson', 0.062);
    slashLines.push({ x1: startX, y1: hero.y - 72, x2: endX, y2: hero.y - 42, life: 0.38, max: 0.38, col: pal.slashCol });
    slashLines.push({ x1: startX, y1: hero.y - 38, x2: endX, y2: hero.y - 80, life: 0.34, max: 0.34, col: '#ffe38a' });
    spawnPopup(endX, hero.y - 134, '⚡ 蓄力 · 绯月一闪!', '#ffe38a', true);
    const span = Math.abs(endX - startX) + 92;
    applyStrikeHit(100, true, hero.facing, { x: -(Math.abs(endX - startX) + 46), y: -136, w: span + 46, h: 150 }, { kind: 'chargedDraw', shieldBreak: true, scarAng: -0.24, weapon: w });
    return true;
  }

  function triggerAttack() {
    enterPlayMode();
    if (hero.action === 'hurt' || hero.action === 'iai' || hero.action === 'slam') return;
    // Context-sensitive Sekiro Execution if right next to a stunned/executable enemy!
    if (arena && arena.active && arena.hasNearbyExecutable && arena.hasNearbyExecutable(true)) {
      if (arena.tryExecute()) return;
    }
    // Sekiro / Nine-Sols Perfect-Parry Riposte Counter Slash (见切 · 绯月断空斩)!
    if (arena && arena.active && arena.parryRiposteT > 0) {
      arena.parryRiposteT = 0;
      startAction('slash3');
      hero.hitDone = true;
      hero.vx = hero.facing * 260;
      SFX.slash(true); SFX.parry();
      triggerShake(10); triggerZoomPunch(0.09); triggerImpactFrame('parry', 0.06);
      const isZ = hero.heroId === 'ziyuan';
      if (isZ) {
        SFX.dragonRoar();
        if (!hero.dragonForm) hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 16);
        shockwaves.push({ x: hero.x + hero.facing * 52, y: hero.y - 72, r: 12, maxR: 158, col: '#d858ff', life: 0.32, max: 0.32 });
        spawnBurst(hero.x + hero.facing * 52, hero.y - 72, 26, '#d858ff', '#ffe278', 290, -70);
        spawnPopup(hero.x + hero.facing * 40, hero.y - 138, '🐉 逆鳞反震 · 紫渊龙哮!', '#f0a8ff', true);
      } else {
        slashLines.push({ x1: hero.x - hero.facing * 24, y1: hero.y - 88, x2: hero.x + hero.facing * 195, y2: hero.y - 42, life: 0.36, max: 0.36, col: '#ffe38a' });
        spawnPopup(hero.x + hero.facing * 40, hero.y - 136, '🔥 见切 · 绯月断空斩!', '#ffe38a', true);
      }
      applyStrikeHit(104, true, hero.facing, { x: -16, y: -140, w: 205, h: 152 }, { kind: 'riposte', launch: true, scarAng: -0.35 });
      return;
    }
    if (hero.action === 'roll') {
      const ru = hero.actT / (ACTIONS.roll.dur || 0.34);
      // Hades / Dead Cells Instant Dash-Strike Cancel (u >= 0.44)! Keeps forward momentum & bursts into a piercing strike!
      if (ru >= 0.44) {
        const dirNow = (isRight() ? 1 : 0) - (isLeft() ? 1 : 0);
        if (dirNow !== 0) hero.facing = dirNow;
        hero.dashStrikeReady = true;
        hero.comboStep = 1;
        startAction('slash1');
        hero.vx = hero.facing * 355;
        shockwaves.push({ x: hero.x + hero.facing * 24, y: hero.y - 68, r: 8, maxR: 56, col: '#79f2e6', life: 0.18, max: 0.18 });
        return;
      }
      hero.atkBuf = 0.18;
      return;
    }
    if (!hero.grounded) {
      if (isDown() && arena && arena.active && arena.hasSlamFloorBelow && arena.hasSlamFloorBelow(hero.x, hero.y)) {
        startAction('slam');
        return;
      }
      if (hero.airSlashesLeft <= 0) return;
      if (hero.action === 'airSlash' && hero.actT / ACTIONS.airSlash.dur < 0.62) { hero.atkBuf = 0.14; return; }
      startAction('airSlash');
      return;
    }
    // Holding W + J on ground = Uppercut Launcher (上挑破空斩)!
    if (isUp() && hero.action !== 'slash2') {
      hero.comboStep = 2;
      startAction('slash2');
      SFX.launch();
      return;
    }
    if (hero.action === 'slash1' || hero.action === 'slash2') {
      if (hero.actT / ACTIONS[hero.action].dur > 0.16) hero.comboQueued = true;
      return;
    }
    if (hero.action === 'slash3') {
      if (hero.actT / ACTIONS.slash3.dur > 0.50) hero.comboQueued = true;
      return;
    }
    if (hero.comboResetT > 0 && hero.comboStep === 1) { hero.comboStep = 2; startAction('slash2'); }
    else if (hero.comboResetT > 0 && hero.comboStep === 2) { hero.comboStep = 3; startAction('slash3'); }
    else { hero.comboStep = 1; startAction('slash1'); }
  }

  function triggerRoll() {
    enterPlayMode();
    if (hero.rollCD > 0 || hero.action === 'hurt') {
      hero.cmdBuf = { cmd: 'roll', t: 0.16 };
      return;
    }
    // Instant Dead-Cells / Hades cancel out of ANY attack/parry/flask/run!
    startAction('roll');
  }

  function triggerParry() {
    enterPlayMode();
    if (hero.parryCD > 0 || hero.action === 'hurt') {
      hero.cmdBuf = { cmd: 'parry', t: 0.16 };
      return;
    }
    // Instant Parry cancel even out of slash/roll/flask so player reacts with 0ms lag!
    startAction('parry');
  }

  function triggerIai() {
    enterPlayMode();
    if (hero.action === 'iai' || hero.action === 'hurt') {
      hero.cmdBuf = { cmd: 'iai', t: 0.16 };
      return;
    }
    if (arena && arena.active && !arena.canUseIai()) {
      spawnPopup(hero.x, hero.y - 122, hero.heroId === 'ziyuan' ? (hero.dragonForm ? '龙息聚能中' : '龙阵冷却中') : '居合冷却中', '#b9a3ae', false);
      return;
    }
    if (arena && arena.active) arena.consumeIai();
    startAction('iai');
  }

  function triggerSlam() {
    enterPlayMode();
    if (hero.grounded) {
      hero.vy = -520; hero.grounded = false;
      setTimeout(() => { if (state.mode === 'play' && !hero.grounded) startAction('slam'); }, 155);
    } else if (hero.action !== 'slam') {
      startAction('slam');
    }
  }

  function triggerJump() {
    enterPlayMode();
    if (isDown() && !hero.grounded && hero.action !== 'slam') { startAction('slam'); return; }
    // Fixed subterranean drop-through: checks real local floor Y (works in Cellar/Abyss/Tower too!)
    if (isDown() && hero.grounded && hero.y < getFloorY(hero.x) - 10) {
      hero.y += 10; hero.grounded = false; hero.vy = 115; hero.dropThroughT = 0.18;
      spawnBurst(hero.x, hero.y - 6, 5, '#d9c2b8', '#79f2e6', 85, 45);
      return;
    }
    hero.jumpBuf = 0.15;
  }

  function executeJump() {
    // Allow jump to cancel slash recovery or flask!
    if (isSlashAction(hero.action) && hero.actT / ACTIONS[hero.action].dur < 0.38) return false;
    if (hero.action === 'hurt' || hero.action === 'iai' || hero.action === 'slam') return false;

    const effWallDir = hero.wallDir !== 0 ? hero.wallDir : (hero.wallCoyoteT > 0 ? hero.wallCoyoteDir : 0);
    if (effWallDir !== 0 && !hero.grounded) {
      // Dead Cells / Hollow Knight Anti-Infinite Wall-Jump with 0.11s Celeste Wall-Jump Coyote forgiveness!
      if (hero.wallJumpsLeft <= 0 || effWallDir === hero.lastWallSide) return false;
      hero.lastWallSide = effWallDir;
      hero.wallJumpsLeft--;
      hero.wallCoyoteT = 0;
      hero.wallLockT = 0.15;
      hero.wallSlideT = 0;
      hero.vx = -effWallDir * 415;
      hero.vy = -580;
      hero.facing = -effWallDir;
      hero.squashX = 0.90; hero.squashY = 1.11;
      hero.action = 'jump'; hero.actT = 0;
      SFX.jump(false);
      spawnBurst(hero.x + effWallDir * 20, hero.y - 46, 10, '#ffe0a8', '#ff4d6a', 145, -40);
      return true;
    }
    if (hero.grounded || hero.coyote > 0) {
      hero.vy = -625; hero.grounded = false; hero.coyote = 0; hero.jumpsLeft = hero.heroId === 'ziyuan' ? 2 : 1;
      hero.squashX = 0.85; hero.squashY = 1.16;
      hero.action = 'jump'; hero.actT = 0;
      SFX.jump(false);
      shockwaves.push({ x: hero.x, y: hero.y - 2, r: 8, maxR: 38, col: '#e8cbb8', life: 0.16, max: 0.16, kind: 'ground' });
      spawnBurst(hero.x, hero.y - 4, 9, '#ebd0b9', '#ff6e84', 115, -55);
      return true;
    }
    if (hero.jumpsLeft > 0) {
      hero.vy = -575; hero.jumpsLeft--; hero.doubleSpin = 1.0;
      hero.action = 'jump'; hero.actT = 0;
      SFX.jump(true);
      shockwaves.push({ x: hero.x, y: hero.y - 12, r: 10, maxR: 60, col: '#ff5274', life: 0.24, max: 0.24, kind: 'ground' });
      shockwaves.push({ x: hero.x, y: hero.y - 12, r: 6, maxR: 40, col: '#ffe38a', life: 0.20, max: 0.20, kind: 'ground' });
      spawnBurst(hero.x, hero.y - 12, 16, '#ff4d6a', '#ffe38a', 175, 24);
      return true;
    }
    return false;
  }

  function applyStrikeHit(dmg, crit, knockDir, customBox, strikeMeta = {}) {
    const b = customBox;
    const bx = hero.facing === 1 ? hero.x + b.x : hero.x - b.x - b.w;
    const by = hero.y + b.y;
    if (arena && arena.active) {
      return arena.applyHeroHit(dmg, crit, knockDir, bx, by, b.w, b.h, strikeMeta) > 0;
    }
    const dx1 = dummy.x - 26, dy1 = dummy.y - 118, dw = 52, dh = 118;
    if (bx < dx1 + dw && bx + b.w > dx1 && by < dy1 + dh && by + b.h > dy1) {
      dummy.flash = 1.0;
      dummy.wobbleV = knockDir * (crit ? 28 : 16);
      dummy.totalDmg += dmg;
      hero.comboCount++;
      hero.comboFade = 2.6;
      state.hitstop = crit ? 0.072 : 0.032;
      triggerShake(crit ? 10 : 4.5);
      if (crit) { triggerZoomPunch(0.08); triggerImpactFrame('crimson', 0.048); }
      spawnSlashScar(dummy.x, dummy.y - 68, strikeMeta.scarAng || (knockDir > 0 ? -0.52 : 0.52), crit ? 102 : 68);
      SFX.hit(crit);
      const pal = rig.getVfxPalette ? rig.getVfxPalette() : { slashCol: '#ff4d6a', slashAccent: '#ffe38a' };
      spawnBurst(dummy.x, dummy.y - 68, crit ? 24 : 13, crit ? pal.slashAccent : pal.slashCol, '#ffffff', crit ? 290 : 195, -80);
      if (crit) {
        state.flashAlpha = 0.18;
        state.flashCol = pal.slashCol;
        shockwaves.push({ x: dummy.x, y: dummy.y - 64, r: 10, maxR: 74, col: pal.slashAccent, life: 0.24, max: 0.24 });
        spawnPopup(dummy.x, dummy.y - 134, dmg + ' 暴击!', pal.slashAccent, true);
      } else {
        spawnPopup(dummy.x + (Math.random() * 18 - 9), dummy.y - 126, String(dmg), '#fff3e4', false);
      }
      return true;
    }
    return false;
  }

  // ---------------- Simulation Step ----------------
  function step(rawDt) {
    const dt0 = Math.min(0.05, rawDt);
    BGM.step(dt0);
    // 动态 DPR 帧率保护器（连续 1.2s < 48fps 平滑降档至 1.35x，恢复 >= 57fps 满 3s 自动升回 1.85x）
    if (state.fps < 48) {
      _lowFpsT += dt0; _goodFpsT = 0;
      if (_lowFpsT > 1.2 && _perfDprCap > 1.35) { _perfDprCap = 1.35; scheduleCanvasResSync(); }
    } else if (state.fps >= 57) {
      _goodFpsT += dt0; _lowFpsT = 0;
      if (_goodFpsT > 3.0 && _perfDprCap < 1.85) { _perfDprCap = 1.85; scheduleCanvasResSync(); }
    }
    state.zoom += (state.targetZoom - state.zoom) * Math.min(1, dt0 * 10);
    state.zoomPunch = Math.max(0, state.zoomPunch - dt0 * 0.65);
    state.impactFrame = Math.max(0, state.impactFrame - dt0);
    state.killSlowT = Math.max(0, state.killSlowT - dt0);
    state.camKickX *= Math.pow(0.76, dt0 * 60);
    state.camKickY *= Math.pow(0.76, dt0 * 60);

    // Real-time Katana ZERO / Dead Cells WebAudio Lowpass Muffle during Slow-Mo, Kill-Cam, Map, Pause, or Scroll Choice!
    const shouldMuffle = state.titleOpen || state.killSlowT > 0 || (arena && arena.active && (arena.slowMoT > 0 || arena.scrollPending || arena.mapOpen || arena.paused));
    BGM.setMuffled(shouldMuffle);

    if (state.bossFinisher) {
      state.bossFinisher.t += dt0;
      if (state.bossFinisher.t >= state.bossFinisher.dur) state.bossFinisher = null;
    }

    // While AAA Title Screen Overlay is open, animate live ZhuXi Palace ambience & hero breathing, but freeze enemy aggro!
    if (state.titleOpen) {
      state.time += dt0;
      state.stageFade = Math.max(0, state.stageFade - dt0 * 1.8);
      hero.action = 'idle';
      hero.actT = (hero.actT + dt0) % (ACTIONS.idle.dur || 1.2);
      rig.updatePhysics(hero.x, hero.y, hero.facing, 0, 0, 'idle', hero.actT / (ACTIONS.idle.dur || 1.2), dt0, state.time, {
        preview: false, doubleJumpSpin: 0, slamLanded: false, parryFlash: 0,
      });
      stepWorldEntities(dt0);
      updateCamera(dt0);
      return;
    }

    if (arena && arena.active && (arena.mapOpen || arena.paused)) {
      state.stageFade = Math.max(0, state.stageFade - dt0 * 3.0);
      updateShake(dt0);
      return;
    }

    // Low-HP (<=30%) subtle rhythmic heartbeat audio pulse!
    if (arena && arena.active && !arena.dead && !arena.victory && !arena.scrollPending) {
      const hpFrac = arena.stats.hp / Math.max(1, arena.stats.maxHp);
      if (hpFrac <= 0.30) {
        state.heartbeatT -= dt0;
        if (state.heartbeatT <= 0) {
          SFX.heartbeat();
          state.heartbeatT = hpFrac <= 0.16 ? 0.68 : 0.96;
        }
      } else {
        state.heartbeatT = 0;
      }
    }

    // Pause combat cleanly during Boss / Elite Entrance Illustrated Cut-In CG!
    if (state.bossIntro) {
      state.bossIntro.t += dt0;
      updateShake(dt0);
      if (state.bossIntro.t >= state.bossIntro.dur) {
        state.bossIntro = null;
        state.flashCol = '#ffffff';
        state.flashAlpha = 0.28;
        triggerZoomPunch(0.07);
      }
      return;
    }

    if (state.hitstop > 0) {
      state.hitstop -= dt0;
      updateShake(dt0);
      return;
    }

    const killMult = state.killSlowT > 0 ? 0.22 : 1.0;
    const dt = dt0 * state.timeScale * killMult * (arena ? arena.getTimeScaleMultiplier() : 1);
    state.time += dt;
    state.stageBannerT = Math.max(0, state.stageBannerT - dt0);
    state.stageFade = Math.max(0, state.stageFade - dt0 * 1.8);
    updateMovingPlatforms(state.time, dt);
    state.flashAlpha = Math.max(0, state.flashAlpha - dt0 * 1.9);
    hero.hurtFlash = Math.max(0, hero.hurtFlash - dt * 3.8);
    hero.parryFlash = Math.max(0, hero.parryFlash - dt * 3.2);
    const prevRollCD = hero.rollCD;
    hero.parryCD = Math.max(0, hero.parryCD - dt);
    hero.rollCD = Math.max(0, hero.rollCD - dt);
    hero.dragonCD = Math.max(0, (hero.dragonCD || 0) - dt);
    hero.dragonInvulnT = Math.max(0, (hero.dragonInvulnT || 0) - dt);
    if (hero.heroId === 'ziyuan') {
      if (hero.dragonForm) {
        hero.dragonGauge = Math.max(0, (hero.dragonGauge || 0) - 7.5 * dt);
        if (hero.dragonGauge <= 0) {
          const hasBlood = arena && arena.stats && arena.stats.perks && arena.stats.perks.dragonBlood;
          hero.dragonForm = false;
          hero.dragonCD = 1.6;
          if (hasBlood) hero.dragonGauge = 25;
          if (ziyuanRig && ziyuanRig.setDragonForm) ziyuanRig.setDragonForm(false, false);
          const hPort = './assets/ziyuan-human-portrait.png?v=2d56';
          const av = document.querySelector('.brand-avatar');
          if (av) { av.src = hPort; av.alt = '紫苑'; }
          if (arena && arena.setHeroPortrait) arena.setHeroPortrait(hPort);
          SFX.bodyResonate();
          shockwaves.push({ x: hero.x, y: hero.y - 68, r: 14, maxR: 130, col: '#b858ff', life: 0.30, max: 0.30 });
          spawnPopup(hero.x, hero.y - 144, hasBlood ? '🐉 龙魂归体 · 龙血返还 25%' : '🐉 龙魂耗尽 · 回归人形态', '#d8a8ff', false);
        }
      }
      syncHeroHintAndPad();
    }
    // Subtle silver-cyan ankle breeze ring the instant Dash cooldown refreshes!
    if (prevRollCD > 0 && hero.rollCD <= 0 && state.mode === 'play') {
      shockwaves.push({ x: hero.x, y: hero.y - 10, r: 4, maxR: 32, col: '#79f2e6', life: 0.16, max: 0.16, kind: 'ground' });
    }
    hero.switchStrikeT = Math.max(0, hero.switchStrikeT - dt);
    hero.dropThroughT = Math.max(0, hero.dropThroughT - dt);
    hero.wallCoyoteT = Math.max(0, hero.wallCoyoteT - dt);
    if (hero.cmdBuf) {
      hero.cmdBuf.t -= dt0;
      if (hero.cmdBuf.t <= 0) hero.cmdBuf = null;
      else if (hero.action !== 'hurt') {
        const c = hero.cmdBuf.cmd;
        if (c === 'roll' && hero.rollCD <= 0) { hero.cmdBuf = null; triggerRoll(); }
        else if (c === 'parry' && hero.parryCD <= 0) { hero.cmdBuf = null; triggerParry(); }
        else if (c === 'iai' && hero.action !== 'iai') { hero.cmdBuf = null; triggerIai(); }
        else if (c === 'grapple' && !hero.grapple) { hero.cmdBuf = null; triggerGrapple(); }
        else if (c === 'kunai') { hero.cmdBuf = null; triggerKunai(); }
        else if (c === 'talisman') { hero.cmdBuf = null; triggerTalisman(); }
      }
    }
    hero.comboResetT = Math.max(0, hero.comboResetT - dt);
    hero.doubleSpin = Math.max(0, hero.doubleSpin - dt * 2.5);
    hero.landT = Math.max(0, hero.landT - dt);
    hero.turnT = Math.max(0, hero.turnT - dt);
    hero.wallLockT = Math.max(0, hero.wallLockT - dt);
    hero.runStartT = Math.max(0, hero.runStartT - dt);
    hero.runStopT = Math.max(0, hero.runStopT - dt);
    for (let i = floorCracks.length - 1; i >= 0; i--) {
      floorCracks[i].life -= dt;
      if (floorCracks[i].life <= 0) floorCracks.splice(i, 1);
    }
    hero.squashX += (1 - hero.squashX) * Math.min(1, dt * 15);
    hero.squashY += (1 - hero.squashY) * Math.min(1, dt * 15);

    if (hero.comboFade > 0) {
      hero.comboFade -= dt;
      if (hero.comboFade <= 0) hero.comboCount = 0;
    }

    if (state.mode === 'showcase') stepShowcase(dt);
    else stepPlay(dt);

    stepWorldEntities(dt);
    if (arena && arena.active) arena.step(dt0, dt);
    updateShake(dt0);
    updateCamera(dt0);
  }

  function stepShowcase(dt) {
    const act = state.showcaseAct;
    const meta = ACTIONS[act] || ACTIONS.idle;
    hero.action = act;
    const prevU = hero.actT / meta.dur;
    hero.actT += dt;
    if (hero.actT >= meta.dur) {
      hero.actT -= meta.dur;
      hero.hitDone = false; hero.iaiDashed = false; hero.iaiSheathed = false;
    }
    const u = hero.actT / meta.dur;

    const synthVx = act === 'run' ? 320 : act === 'roll' ? 420 : (act === 'iai' && u > 0.26 && u < 0.56) ? 520 : 0;
    const synthVy = act === 'jump' ? (u < 0.45 ? -320 : 280) : act === 'wall' ? 90 : 0;

    if (act === 'roll' || (act === 'iai' && u > 0.26 && u < 0.56)) {
      hero.afterT -= dt;
      if (hero.afterT <= 0) {
        hero.afterT = 0.052;
        addAfterimage(rig.buf, hero.x, hero.y, hero.facing, act === 'iai' ? '#ff2b52' : '#9c36b5');
      }
    }
    if ((act === 'slash1' || act === 'slash2' || act === 'slash3') && prevU < 0.34 && u >= 0.34) {
      spawnBurst(hero.x + 70, hero.y - 58, act === 'slash3' ? 16 : 8, act === 'slash3' ? '#ffe38a' : '#ff4d6a', '#fff0dc', 180, -45);
    }
    if (act === 'slam' && prevU < 0.42 && u >= 0.42) {
      shockwaves.push({ x: hero.x, y: hero.y - 4, r: 12, maxR: 108, col: '#ff4464', life: 0.28, max: 0.28 });
      shockwaves.push({ x: hero.x, y: hero.y - 4, r: 8, maxR: 74, col: '#ffe38a', life: 0.24, max: 0.24 });
      spawnBurst(hero.x, hero.y - 6, 20, '#ff4d6a', '#ffe38a', 220, -80);
      triggerShake(5.5);
    }
    if (act === 'iai' && prevU < 0.60 && u >= 0.60) {
      slashLines.push({ x1: hero.x - 102, y1: hero.y - 40, x2: hero.x + 98, y2: hero.y - 72, life: 0.28, max: 0.28, col: '#ff3658' });
      slashLines.push({ x1: hero.x - 76, y1: hero.y - 84, x2: hero.x + 104, y2: hero.y - 32, life: 0.24, max: 0.24, col: '#ffe49c' });
      spawnBurst(hero.x + 10, hero.y - 58, 16, '#ffe38a', '#ff3658', 200, -35);
    }
    if (act === 'flask' && prevU < 0.45 && u >= 0.45) {
      spawnBurst(hero.x, hero.y - 60, 14, '#ff6884', '#8cffbe', 105, -88);
    }
    if (act === 'wall' && Math.random() < dt * 16) {
      particles.push({ x: WALL_R - 4, y: hero.y - 38 + Math.random() * 20, vx: -28 - Math.random() * 38, vy: -52 - Math.random() * 44, life: 0.24, max: 0.24, col: '#ffe38a', len: 5, kind: 'spark', rot: 0, grav: 300 });
    }
    if (act === 'run' && ((prevU < 0.25 && u >= 0.25) || (prevU < 0.75 && u >= 0.75))) {
      spawnBurst(hero.x - 10, hero.y - 3, 3, '#d9b4a0', '#ff5474', 58, -28);
    }

    rig.updatePhysics(hero.x, hero.y, hero.facing, synthVx, synthVy, act, u, dt, state.time, {
      preview: true, doubleJumpSpin: 0, slamLanded: false, parryFlash: hero.parryFlash,
    });
  }

  function stepPlay(dt) {
    // Moon-Viewing Rest Bench: gently zoom out for scenic vista; any movement/action smoothly stands up!
    if (arena && arena.active && arena.benchSit) {
      state.targetZoom = 0.87;
      if (isLeft() || isRight() || isUp() || keys.atkHeld || hero.action !== 'idle') {
        arena.benchSit = null;
        state.targetZoom = 1.0;
      }
    } else if (state.targetZoom < 0.99 && state.mode === 'play') {
      state.targetZoom = 1.0;
    }

    // Charged Draw-Slash accumulation while holding J (Hollow Knight Nail Art × Sekiro Ashina Cross!)
    if (keys.atkHeld && hero.action !== 'hurt' && !hero.grapple) {
      hero.chargeT = Math.min(0.60, hero.chargeT + dt);
      if (hero.chargeT >= 0.36 && !hero.chargeReadyChime) {
        hero.chargeReadyChime = true;
        SFX.sheath();
        spawnBurst(hero.x + hero.facing * 12, hero.y - 68, 12, '#ffe38a', '#ff4d6a', 150, -35);
      }
    } else if (!keys.atkHeld) {
      hero.chargeT = 0; hero.chargeReadyChime = false;
    }

    // Active Sekiro Shinobi Grapple Zip Flight (high-speed wire zip -> resets Air Jumps & Air Slashes!)
    if (hero.grapple) {
      const gr = hero.grapple;
      gr.t += dt;
      if (gr.kind === 'enemy' && gr.ref && !gr.ref.dead) {
        gr.x = gr.ref.x; gr.y = gr.ref.y - gr.ref.h * 0.56;
      }
      const p = Math.min(1, gr.t / gr.maxT);
      const ease = 1 - Math.pow(1 - p, 2);
      const tgtHeroY = gr.kind === 'anchor' ? (gr.y + 42) : Math.min(getFloorY(gr.x), gr.y + 52);
      hero.x = gr.startX + (gr.x - gr.startX) * ease;
      hero.y = gr.startY + (tgtHeroY - gr.startY) * ease;
      hero.vx = (gr.x - gr.startX) / gr.maxT * 0.4;
      hero.vy = 0;
      hero.grounded = false;
      hero.afterT -= dt;
      if (hero.afterT <= 0) {
        hero.afterT = 0.032;
        addAfterimage(rig.buf, hero.x, hero.y, hero.facing, '#ff385c');
      }
      if (p >= 1) {
        hero.grapple = null;
        hero.jumpsLeft = hero.heroId === 'ziyuan' ? 3 : 2; hero.airSlashesLeft = 2; hero.wallJumpsLeft = 2; hero.airStallUsed = false;
        if (gr.kind === 'anchor') {
          hero.vy = -445;
          hero.vx = hero.facing * 220;
          SFX.jump(true);
          shockwaves.push({ x: hero.x, y: hero.y - 24, r: 8, maxR: 54, col: '#ffe38a', life: 0.22, max: 0.22 });
          spawnBurst(hero.x, hero.y - 34, 14, '#ffe38a', '#ff4d6a', 175, -55);
        } else {
          hero.vy = -275;
          hero.vx = -hero.facing * 65;
          if (arena && arena.active) arena.onGrappleArriveEnemy(gr.ref);
        }
      }
      rig.updatePhysics(hero.x, hero.y, hero.facing, hero.vx, hero.vy, 'jump', 0.35, dt, state.time, {
        preview: false, doubleJumpSpin: 0, slamLanded: false, parryFlash: hero.parryFlash,
      });
      return;
    }

    const moveDir = (isRight() ? 1 : 0) - (isLeft() ? 1 : 0);
    hero.coyote = hero.grounded ? 0.10 : Math.max(0, hero.coyote - dt);
    if (hero.jumpBuf > 0) {
      hero.jumpBuf -= dt;
      if (executeJump()) hero.jumpBuf = 0;
    }
    if (hero.atkBuf > 0) {
      hero.atkBuf -= dt;
      if (!isLockedAction(hero.action)) { hero.atkBuf = 0; triggerAttack(); }
    }

    // Delayed Multi-Strike Echo Queue (Dual Blades Cross-Echo & Thunder Spear Triple-Thrust!)
    if (hero.echoQueue.length > 0) {
      for (let i = hero.echoQueue.length - 1; i >= 0; i--) {
        const eh = hero.echoQueue[i];
        eh.t -= dt;
        if (eh.t <= 0) {
          hero.echoQueue.splice(i, 1);
          SFX.slash(false, eh.meta && eh.meta.weapon ? eh.meta.weapon.id : 'katana');
          applyStrikeHit(eh.dmg, eh.crit, eh.facing, eh.box, eh.meta);
        }
      }
    }

    if (isLockedAction(hero.action)) {
      const meta = ACTIONS[hero.action];
      const curW = getWeapon();
      const styleFast = (arena && arena.active && arena.rankScore >= 175) ? 1.12 : 1.0;
      const bloodFast = (arena && arena.active && arena.activeRelic && arena.activeRelic.id === 'relic_blood' && arena.stats.hp < arena.stats.maxHp * 0.5) ? 1.14 : 1.0;
      const spdScale = isSlashAction(hero.action) ? (curW.spdMult * styleFast * bloodFast) : 1.0;
      hero.actT += dt * spdScale;
      const u = hero.actT / meta.dur;

      if (hero.action === 'roll') {
        hero.vx = hero.facing * 485 * (1 - u * 0.25);
        hero.afterT -= dt;
        if (hero.afterT <= 0) {
          hero.afterT = 0.044;
          addAfterimage(rig.buf, hero.x, hero.y, hero.facing, '#a838c4');
        }
        // Buffered Dash-Strike fires automatically the instant roll enters cancel window (u >= 0.44)!
        if (hero.atkBuf > 0 && u >= 0.44) {
          hero.atkBuf = 0;
          triggerAttack();
          return;
        }
      } else if (hero.action === 'airSlash') {
        // Full responsive air steering while air-slashing!
        if (moveDir !== 0) {
          hero.vx += moveDir * 2100 * dt;
          hero.vx = Math.max(-355, Math.min(355, hero.vx));
        }
        if (!hero.hitDone && u >= meta.hit[0] && u <= meta.hit[1]) {
          const isPogo = hero.pogoActive || isDown();
          const wBox = isPogo
            ? { x: -46, y: -54, w: 120, h: 98 }
            : { x: meta.box.x, y: meta.box.y, w: Math.round(meta.box.w * curW.reachMult), h: meta.box.h };
          const wDmg = Math.round(meta.dmg * curW.dmgMult);
          const isSw = hero.switchStrikeT > 0;
          if (isSw) hero.switchStrikeT = 0;
          const sMeta = { kind: 'airSlash', juggle: true, pogo: isPogo, switchStrike: isSw, scarAng: isPogo ? 1.35 : (hero.facing * 0.42), weapon: curW };
          if (applyStrikeHit(wDmg, meta.crit || curW.airBackCrit || isSw, hero.facing, wBox, sMeta)) {
            hero.hitDone = true;
            if (isPogo) {
              // Hollow Knight Pogo Bounce! Resets Air Jumps & Air Slashes!
              hero.vy = -525;
              hero.jumpsLeft = Math.max(hero.jumpsLeft, 1);
              hero.airSlashesLeft = 2;
              hero.airStallUsed = false;
              SFX.jump(true);
              shockwaves.push({ x: hero.x, y: hero.y + 4, r: 8, maxR: 54, col: '#ffe38a', life: 0.20, max: 0.20, kind: 'ground' });
              spawnPopup(hero.x, hero.y - 126, '⚡ 下劈弹跳!', '#ffe38a', false);
            }
            if (curW.doubleHit) {
              hero.echoQueue.push({ t: 0.075, dmg: Math.max(8, Math.round(wDmg * 0.88)), crit: curW.airBackCrit, facing: hero.facing, box: wBox, meta: Object.assign({}, sMeta, { pogo: false, scarAng: -hero.facing * 0.55 }) });
            }
          }
        }
      } else if (hero.action === 'slash1' || hero.action === 'slash2' || hero.action === 'slash3') {
        // Slight steering influence during ground slash so running+slashing feels responsive!
        if (moveDir !== 0 && u < 0.45) hero.vx += moveDir * 420 * dt;
        hero.vx *= Math.pow(0.84, dt * 60);
        if (!hero.hitDone && u >= meta.hit[0] && u <= meta.hit[1]) {
          const isDashStrike = hero.dashStrikeReady;
          if (isDashStrike) hero.dashStrikeReady = false;
          const reachBoost = isDashStrike ? 1.22 : 1.0;
          const wBox = { x: meta.box.x, y: meta.box.y, w: Math.round(meta.box.w * curW.reachMult * reachBoost), h: Math.round(meta.box.h * (curW.id === 'scythe' ? 1.15 : 1.0)) };
          const wDmg = Math.round(meta.dmg * curW.dmgMult * (isDashStrike ? 1.22 : 1.0));
          const isSw = hero.switchStrikeT > 0;
          if (isSw) hero.switchStrikeT = 0;
          const strikeMeta = {
            kind: hero.action,
            launch: hero.action === 'slash2',
            scarAng: hero.action === 'slash1' ? -0.08 : hero.action === 'slash2' ? -0.92 : 0.68,
            weapon: curW,
            switchStrike: isSw,
            dashStrike: isDashStrike,
            shieldBreak: curW.shieldBreak3 && hero.action === 'slash3',
          };
          if (applyStrikeHit(wDmg, meta.crit || isSw || isDashStrike, hero.facing, wBox, strikeMeta)) {
            hero.hitDone = true;
            if (curW.doubleHit) {
              hero.echoQueue.push({ t: 0.075, dmg: Math.max(8, Math.round(wDmg * 0.88)), crit: meta.crit, facing: hero.facing, box: wBox, meta: Object.assign({}, strikeMeta, { switchStrike: false, dashStrike: false, scarAng: -strikeMeta.scarAng + 0.35 }) });
            } else if (curW.tripleThrust3 && hero.action === 'slash3') {
              // Thunder Spear 3rd-Hit Signature Rapid Triple-Thrust!
              const tDmg = Math.max(18, Math.round(wDmg * 0.44));
              hero.echoQueue.push({ t: 0.065, dmg: tDmg, crit: true, facing: hero.facing, box: wBox, meta: Object.assign({}, strikeMeta, { switchStrike: false, dashStrike: false, scarAng: 0.08 }) });
              hero.echoQueue.push({ t: 0.135, dmg: Math.round(tDmg * 1.15), crit: true, facing: hero.facing, box: wBox, meta: Object.assign({}, strikeMeta, { switchStrike: false, dashStrike: false, scarAng: -0.08, shieldBreak: true }) });
            }
          }
        }
        if (hero.comboQueued && u >= 0.56) {
          if (moveDir !== 0) hero.facing = moveDir; // Instant 180° mid-combo turnaround!
          if (hero.action === 'slash1') { hero.comboStep = 2; startAction('slash2'); return; }
          if (hero.action === 'slash2') { hero.comboStep = 3; startAction('slash3'); return; }
          if (hero.action === 'slash3') { hero.comboStep = 1; startAction('slash1'); return; }
        }
        // Silky Walk-Cancel Recovery: once active swing finishes (u >= 0.78), pressing A/D immediately breaks into sprint!
        if (!hero.comboQueued && u >= 0.78 && moveDir !== 0 && hero.grounded) {
          hero.facing = moveDir;
          if (hero.action === 'slash1' || hero.action === 'slash2') hero.comboResetT = 0.45;
          else hero.comboStep = 0;
          hero.action = 'run'; hero.actT = 0;
          hero.vx = moveDir * Math.max(240, Math.abs(hero.vx));
          return;
        }
      } else if (hero.action === 'slam') {
        if (!hero.slamLanded) {
          hero.vy = 1040; hero.vx = 0;
          hero.actT = Math.min(hero.actT, meta.dur * 0.42);
          hero.afterT -= dt;
          if (hero.afterT <= 0) {
            hero.afterT = 0.04;
            const pal = rig.getVfxPalette ? rig.getVfxPalette() : { afterimage: '#e8294b' };
            addAfterimage(rig.buf, hero.x, hero.y, hero.facing, pal.afterimage);
          }
        }
      } else if (hero.action === 'iai') {
        if (u >= 0.26 && !hero.iaiDashed) {
          hero.iaiDashed = true;
          const w = getWeapon();
          const seal = arena && arena.active && arena.getActiveSeal ? arena.getActiveSeal() : null;
          const minW = seal ? seal.sealL + 30 : WALL_L + 30;
          const maxW = seal ? seal.sealR - 30 : WALL_R - 30;
          const startX = hero.x;
          if (hero.heroId === 'ziyuan' && hero.dragonForm) {
            // 真龙形态 Q 终结技：「紫渊龙息 · 灭劫光柱！」(420px 贯穿紫金龙息!)
            const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 420));
            SFX.dragonBreath();
            triggerShake(15, hero.facing * 10, 4); triggerZoomPunch(0.12); triggerImpactFrame('parry', 0.072);
            state.flashCol = '#d858ff'; state.flashAlpha = Math.max(state.flashAlpha, 0.28);
            slashLines.push({ x1: startX + hero.facing * 26, y1: hero.y - 78, x2: endX, y2: hero.y - 78, life: 0.44, max: 0.44, col: '#d858ff' });
            slashLines.push({ x1: startX + hero.facing * 26, y1: hero.y - 68, x2: endX, y2: hero.y - 68, life: 0.38, max: 0.38, col: '#ffe078' });
            slashLines.push({ x1: startX + hero.facing * 26, y1: hero.y - 88, x2: endX, y2: hero.y - 88, life: 0.36, max: 0.36, col: '#f2b8ff' });
            shockwaves.push({ x: startX + hero.facing * 44, y: hero.y - 76, r: 12, maxR: 158, col: '#d858ff', life: 0.32, max: 0.32 });
            spawnBurst(startX + hero.facing * 48, hero.y - 76, 36, '#d858ff', '#ffe078', 360, -40, hero.facing > 0 ? 0 : Math.PI);
            spawnPopup(hero.x, hero.y - 148, '🐉 紫渊龙息 · 灭劫光柱!', '#f0a8ff', true);
            applyStrikeHit(96, true, hero.facing, { x: 0, y: -146, w: 420, h: 148 }, { kind: 'iai', shieldBreak: true, shockStun: true, scarAng: 0.0, weapon: w });
          } else if (hero.heroId === 'ziyuan') {
            // 人形态 Q 奥义：「万龙朝宗 · 紫霄阵！」(+45 龙魂 + 260px 范围爆发!)
            hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 45);
            SFX.dragonRoar();
            triggerShake(12); triggerZoomPunch(0.09); triggerImpactFrame('parry', 0.058);
            shockwaves.push({ x: hero.x, y: hero.y - 64, r: 16, maxR: 260, col: '#b842f5', life: 0.36, max: 0.36 });
            shockwaves.push({ x: hero.x, y: hero.y - 64, r: 10, maxR: 165, col: '#ffe078', life: 0.28, max: 0.28 });
            spawnBurst(hero.x, hero.y - 64, 34, '#c458ff', '#ffe078', 290, -100);
            spawnPopup(hero.x, hero.y - 148, '🐉 万龙朝宗 · 紫霄阵! (+45% 龙魂)', '#e8a8ff', true);
            applyStrikeHit(68, true, hero.facing, { x: -130, y: -148, w: 260, h: 156 }, { kind: 'iai', shieldBreak: true, scarAng: 0.25, weapon: w });
            syncHeroHintAndPad();
          } else if (w.id === 'spear') {
            // Thunder Dragon Spear Q Ultimate: 「🌩 天雷落枪 · 雷狱天降!」
            SFX.slash(true, 'spear'); SFX.explode();
            triggerShake(13, hero.facing * 8, 5); triggerZoomPunch(0.10); triggerImpactFrame('parry', 0.064);
            shockwaves.push({ x: hero.x + hero.facing * 42, y: hero.y - 68, r: 12, maxR: 138, col: '#58d4ff', life: 0.28, max: 0.28 });
            spawnBurst(hero.x + hero.facing * 48, hero.y - 72, 30, '#58d4ff', '#ffe87c', 300, -90);
            spawnPopup(hero.x, hero.y - 140, '🌩 天雷落枪 · 雷狱天降!', '#7ce8ff', true);
            if (arena && arena.active && arena.spawnSpearThunderPillars) {
              arena.spawnSpearThunderPillars(hero.x + hero.facing * 115, hero.facing);
            }
            applyStrikeHit(72, true, hero.facing, { x: 0, y: -140, w: 235, h: 146 }, { kind: 'iai', shieldBreak: true, shockStun: true, scarAng: 0.0, weapon: w });
          } else if (w.id === 'scythe') {
            // Blood Scythe Q Ultimate: 「🔥 业火镰狱 · 冥火断魂波!」
            SFX.slash(true); SFX.explode();
            triggerShake(12.5); triggerZoomPunch(0.09); triggerImpactFrame('crimson', 0.06);
            shockwaves.push({ x: hero.x + hero.facing * 36, y: hero.y - 54, r: 12, maxR: 132, col: '#d870ff', life: 0.28, max: 0.28 });
            spawnBurst(hero.x + hero.facing * 42, hero.y - 68, 28, '#d870ff', '#ff4278', 290, -80);
            spawnPopup(hero.x, hero.y - 138, '🔥 业火镰狱 · 冥火断魂波!', '#e296ff', true);
            if (arena && arena.active && arena.spawnScytheReaperWave) {
              arena.spawnScytheReaperWave(hero.x + hero.facing * 44, hero.y - 68, hero.facing);
            }
            applyStrikeHit(76, true, hero.facing, { x: 0, y: -150, w: 195, h: 156 }, { kind: 'iai', shieldBreak: true, scarAng: 0.45, weapon: w });
          } else if (w.id === 'dual') {
            // Dual Shadow Blades Q Ultimate: 「⚡ 苍岚瞬影 · 三连影裂!」
            const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 290));
            for (let i = 0; i < 6; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, hero.facing, '#22c99e');
            hero.x = endX;
            SFX.slash(true); SFX.sheath();
            triggerShake(9.5); triggerZoomPunch(0.08); triggerImpactFrame('parry', 0.052);
            slashLines.push({ x1: startX, y1: hero.y - 68, x2: endX, y2: hero.y - 42, life: 0.36, max: 0.36, col: '#52f0be' });
            slashLines.push({ x1: startX, y1: hero.y - 36, x2: endX, y2: hero.y - 78, life: 0.32, max: 0.32, col: '#d6fff2' });
            spawnPopup(endX, hero.y - 138, '⚡ 苍岚瞬影 · 三连影裂!', '#52f0be', true);
            if (arena && arena.active && arena.spawnDualPhantomRifts) {
              arena.spawnDualPhantomRifts(startX, endX, hero.y - 66, hero.facing);
            }
            const span = Math.abs(endX - startX) + 84;
            applyStrikeHit(58, true, hero.facing, { x: -(Math.abs(endX - startX) + 42), y: -136, w: span + 42, h: 150 }, { kind: 'iai', scarAng: -0.28, weapon: w });
          } else {
            // Crimson Katana Q Ultimate: Classic Instant Piercing Iai!
            const endX = Math.max(minW, Math.min(maxW, hero.x + hero.facing * 265));
            const pal = rig.getVfxPalette ? rig.getVfxPalette() : { afterimage: '#ff264e', slashCol: '#ff2b52', slashAccent: '#ffe49c' };
            for (let i = 0; i < 6; i++) {
              addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, hero.facing, pal.afterimage);
            }
            hero.x = endX;
            SFX.slash(true);
            triggerShake(9.5);
            triggerZoomPunch(0.08);
            triggerImpactFrame('crimson', 0.052);
            slashLines.push({ x1: startX, y1: hero.y - 68, x2: endX, y2: hero.y - 38, life: 0.36, max: 0.36, col: pal.slashCol });
            slashLines.push({ x1: startX, y1: hero.y - 34, x2: endX, y2: hero.y - 76, life: 0.32, max: 0.32, col: pal.slashAccent });
            const span = Math.abs(endX - startX) + 84;
            applyStrikeHit(ACTIONS.iai.dmg, true, hero.facing, { x: -(Math.abs(endX - startX) + 42), y: -136, w: span + 42, h: 150 }, { kind: 'iai', shieldBreak: true, scarAng: -0.22, weapon: w });
          }
        }
        if (u >= 0.72 && !hero.iaiSheathed) {
          hero.iaiSheathed = true;
          if (hero.heroId === 'ziyuan') SFX.bodyResonate();
          else SFX.sheath();
        }
      } else if (hero.action === 'parry' || hero.action === 'flask') {
        hero.vx *= Math.pow(0.80, dt * 60);
      }

      if (u >= 1) {
        if (hero.action === 'slash1' || hero.action === 'slash2') hero.comboResetT = 0.45;
        else if (hero.action === 'slash3') { hero.comboStep = 0; if (hero.heroId !== 'ziyuan') SFX.sheath(); }
        hero.action = hero.grounded ? (moveDir ? 'run' : 'idle') : 'jump';
        hero.actT = 0;
      }
    } else {
      // Celeste / Hollow Knight Apex Air-Control Boost + DMC S/SS-Rank Move Speed Surge!
      const inApex = !hero.grounded && Math.abs(hero.vy) <= 125;
      const rankSpd = (arena && arena.active && arena.rankScore >= 175) ? 1.10 : 1.0;
      const maxSpd = (inApex ? 395 : 355) * rankSpd;
      if (moveDir !== 0 && hero.wallLockT <= 0) {
        // Sharp direction-reversal dust skid & pivot squash on stone floor!
        if (hero.grounded && Math.abs(hero.vx) > 200 && Math.sign(hero.vx) !== moveDir) {
          hero.turnT = 0.12;
          hero.squashX = 0.88; hero.squashY = 1.09;
          spawnBurst(hero.x + moveDir * 10, hero.y - 3, 6, '#e8cab8', '#ff6480', 120, -35, moveDir > 0 ? Math.PI - 0.3 : 0.3);
        }
        hero.facing = moveDir;
        const accel = hero.grounded ? 3600 : (inApex ? 3100 : 2500);
        hero.vx += moveDir * accel * dt;
        hero.vx = Math.max(-maxSpd, Math.min(maxSpd, hero.vx));
      } else {
        const decel = (hero.grounded ? 3600 : 1200) * dt;
        if (Math.abs(hero.vx) <= decel) hero.vx = 0;
        else hero.vx -= Math.sign(hero.vx) * decel;
      }

      if (hero.grounded) {
        const nextAct = Math.abs(hero.vx) > 28 ? 'run' : 'idle';
        if (hero.action !== nextAct) {
          if (nextAct === 'run') {
            // Crisp sprint-launch burst when kicking off from idle!
            hero.runStartT = 0.10;
            hero.lastRunStep = -1;
            spawnBurst(hero.x - hero.facing * 10, hero.y - 3, 4, '#e6c8b6', '#ff6480', 95, -24, hero.facing > 0 ? Math.PI - 0.3 : 0.3);
          } else if (hero.action === 'run') {
            // Tactile brake-skid settle when releasing sprint!
            hero.runStopT = 0.11;
            spawnBurst(hero.x + hero.facing * 8, hero.y - 3, 4, '#e2c2b0', '#ff6480', 80, -22, hero.facing > 0 ? -0.35 : Math.PI + 0.35);
          }
          hero.action = nextAct; hero.actT = 0;
        }
        hero.actT = (hero.actT + dt) % ACTIONS[hero.action].dur;
        if (hero.action === 'run') {
          // Exact foot-contact sync to 60FPS continuous stride (Right foot plants at u≈0.28, Left foot plants at u≈0.78)!
          const stepIdx = Math.floor((hero.actT / ACTIONS.run.dur) * 8) % 8;
          if ((stepIdx === 2 || stepIdx === 6) && hero.lastRunStep !== stepIdx) {
            hero.lastRunStep = stepIdx;
            const onWood = hero.y < getFloorY(hero.x) - 10;
            const surf = onWood ? 'wood' : (currentStage.biome === 'bamboo' ? 'bamboo' : ((currentStage.biome === 'catacomb' || currentStage.id === 'r5_cellar') ? 'water' : 'stone'));
            SFX.step(stepIdx === 6, surf);
            spawnBurst(hero.x - hero.facing * 10, hero.y - 3, 3, surf === 'water' ? '#8ce8ff' : (surf === 'bamboo' ? '#7ce8a6' : '#e2c2b0'), '#ff5b76', 78, -26, hero.facing > 0 ? Math.PI - 0.35 : 0.35);
            spawnWaterRipple(hero.x - hero.facing * 6, hero.y + 1, surf === 'water' ? 38 : 28, surf === 'water' ? 'rgba(130, 234, 255, 0.58)' : 'rgba(255, 218, 178, 0.50)');
          }
        }
      } else {
        hero.action = (hero.wallDir !== 0 && hero.vy >= -25) ? 'wall' : 'jump';
        if (hero.action === 'wall') hero.facing = hero.wallDir;
        hero.actT = (hero.actT + dt) % ACTIONS[hero.action].dur;
      }
    }

    const iaiU = hero.action === 'iai' ? (hero.actT / (ACTIONS.iai.dur || 0.66)) : 0;
    const freezeGrav = hero.action === 'iai' && iaiU >= 0.24 && iaiU <= 0.48;
    if (!freezeGrav) {
      // 3-Zone Asymmetric Celeste / Dead Cells Jump Physics:
      // 1) Snappy Rise (1740) -> 2) Feather-Light Apex Hang (980) -> 3) Heavy Combat Fast-Fall (2640, or 3200 holding S)!
      let grav;
      if (hero.action === 'slam') grav = 3000;
      else if (Math.abs(hero.vy) <= 115) grav = 980;
      else if (hero.vy > 115) grav = isDown() ? 3200 : 2640;
      else grav = 1740;
      hero.vy += grav * dt;
      if (hero.wallDir !== 0 && !hero.grounded && hero.vy > 120 && hero.action !== 'slam') {
        hero.wallSlideT += dt;
        // Realistic wall-grip fatigue: smooth slow slide for 1.0s, then gradually loses grip so player cannot stall infinitely!
        const maxSlideVy = hero.wallSlideT < 1.0 ? 125 : Math.min(440, 125 + (hero.wallSlideT - 1.0) * 320);
        if (hero.vy > maxSlideVy) hero.vy = maxSlideVy;
        if (Math.random() < dt * 20) {
          particles.push({
            x: hero.x + hero.wallDir * 20, y: hero.y - 46 + Math.random() * 20,
            vx: -hero.wallDir * (26 + Math.random() * 34), vy: -44 - Math.random() * 38,
            life: 0.22, max: 0.22, col: '#ffe38a', len: 5, kind: 'spark', rot: 0, grav: 300,
          });
        }
      } else {
        hero.wallSlideT = 0;
      }
      hero.vy = Math.min(1220, hero.vy);
      // 紫苑真龙/龙翼滑翔：滞空下落时按住跳跃键（W/Space/跳）展开双翼缓降 + 横向加速！
      if (hero.heroId === 'ziyuan' && !hero.grounded && hero.vy > 40 && isJumpHeld() && hero.action !== 'slam') {
        hero.gliding = true;
        hero.vy = Math.min(hero.vy, hero.dragonForm ? 78 : 95);
        if (moveDir !== 0) hero.vx = moveDir * Math.max(Math.abs(hero.vx), hero.dragonForm ? 420 : 375);
        hero.wingFeatherT = (hero.wingFeatherT || 0) - dt;
        if (hero.wingFeatherT <= 0) {
          hero.wingFeatherT = 0.14;
          particles.push({
            x: hero.x + (Math.random() - 0.5) * 44, y: hero.y - 68,
            vx: (Math.random() - 0.5) * 42, vy: 28 + Math.random() * 26,
            life: 0.48, max: 0.48, col: Math.random() > 0.35 ? '#d876ff' : '#ffe078', len: 6, kind: 'spark', rot: 0, grav: 90,
          });
        }
      } else {
        hero.gliding = false;
      }
    }

    hero.x += hero.vx * dt;
    hero.wallDir = 0;
    const seal = arena && arena.active && arena.getActiveSeal ? arena.getActiveSeal() : null;
    const minWall = seal ? seal.sealL + 24 : WALL_L + 24;
    const maxWall = seal ? seal.sealR - 24 : WALL_R - 24;
    // 4px stable wall-contact sensor (eliminates 60Hz wall/fall flickering phantom when holding into wall!)
    if (hero.x <= minWall + 3) {
      if (hero.x < minWall) { hero.x = minWall; hero.vx = Math.max(0, hero.vx); }
      if (!hero.grounded && isLeft() && hero.wallLockT <= 0) {
        hero.x = minWall; hero.vx = 0; hero.wallDir = -1;
      }
    } else if (hero.x >= maxWall - 3) {
      if (hero.x > maxWall) { hero.x = maxWall; hero.vx = Math.min(0, hero.vx); }
      if (!hero.grounded && isRight() && hero.wallLockT <= 0) {
        hero.x = maxWall; hero.vx = 0; hero.wallDir = 1;
      }
    }

    // Climbable / Wall-jumpable architectural pillars with 4px contact hysteresis (ZERO 60Hz phantom flicker!)
    for (const pil of (currentStage.pillars || [])) {
      if (hero.y > pil.y + 16 && hero.y - 110 < pil.y + pil.h) {
        const leftEdge = pil.x - 22;
        const rightEdge = pil.x + pil.w + 22;
        if (hero.x >= leftEdge - 3 && hero.x < pil.x + pil.w * 0.5 && (hero.vx >= 0 || isRight())) {
          if (hero.x > leftEdge) { hero.x = leftEdge; hero.vx = 0; }
          if (!hero.grounded && isRight() && hero.wallLockT <= 0) {
            hero.x = leftEdge; hero.vx = 0; hero.wallDir = 1;
          }
        } else if (hero.x <= rightEdge + 3 && hero.x >= pil.x + pil.w * 0.5 && (hero.vx <= 0 || isLeft())) {
          if (hero.x < rightEdge) { hero.x = rightEdge; hero.vx = 0; }
          if (!hero.grounded && isLeft() && hero.wallLockT <= 0) {
            hero.x = rightEdge; hero.vx = 0; hero.wallDir = -1;
          }
        }
      }
    }

    // Solid Metroidvania Blockers (Closed Iron Gates & Unbroken Cracked Secret Walls!)
    if (arena && arena.active && arena.getSolidBlockers) {
      for (const blk of arena.getSolidBlockers()) {
        if (hero.y > blk.y + 12 && hero.y - 110 < blk.y + blk.h) {
          const le = blk.x - 22, re = blk.x + blk.w + 22;
          if (hero.x > le && hero.x < blk.x + blk.w * 0.5) { hero.x = le; hero.vx = Math.min(0, hero.vx); }
          else if (hero.x < re && hero.x >= blk.x + blk.w * 0.5) { hero.x = re; hero.vx = Math.max(0, hero.vx); }
        }
      }
    }

    if (hero.wallDir !== 0) {
      hero.wallCoyoteT = 0.11;
      hero.wallCoyoteDir = hero.wallDir;
    }

    const prevY = hero.y;
    const wasGrounded = hero.grounded;
    hero.y += hero.vy * dt;
    hero.grounded = false;

    if (hero.vy >= 0 && !isDown() && hero.dropThroughT <= 0 && hero.action !== 'slam') {
      for (const pl of PLATFORMS) {
        if (pl.crumble && pl.crumbleState === 'broken') continue;
        // Celeste-grade ±18px edge ledge forgiveness so near-edge jumps always land cleanly!
        if (hero.x >= pl.x - 18 && hero.x <= pl.x + pl.w + 18 && prevY <= pl.y + 16 && hero.y >= pl.y - 4) {
          if (pl.crumble && pl.crumbleState !== 'shaking') {
            pl.crumbleState = 'shaking';
            pl.crumbleT = 0.68;
            SFX.step(true);
            spawnPopup(pl.x + pl.w * 0.5, pl.y - 24, '⚠ 危桥将崩!', '#ffae42', false);
          }
          hero.y = pl.y;
          hero.x = Math.max(minWall, Math.min(maxWall, hero.x + (pl.dx || 0)));
          if (!wasGrounded && hero.vy > 180) {
            const heavy = Math.min(1, (hero.vy - 180) / 560);
            hero.squashX = 1.07 + heavy * 0.14; hero.squashY = 0.93 - heavy * 0.13;
            hero.landT = 0.07 + heavy * 0.06;
            SFX.land(heavy);
            spawnBurst(hero.x, pl.y - 2, Math.round(4 + heavy * 6), '#d9b8a8', '#ff5c78', 70 + heavy * 45, -24);
          }
          hero.vy = 0; hero.grounded = true; hero.jumpsLeft = hero.heroId === 'ziyuan' ? 3 : 2; hero.wallJumpsLeft = 2; hero.lastWallSide = 0; hero.wallSlideT = 0; hero.airSlashesLeft = 2; hero.airStallUsed = false; hero.gliding = false;
        }
      }
    }

    const curFloorY = getFloorY(hero.x);
    // Smooth downward staircase hugging when walking down into Zone 3 Blood-Pool Cellar!
    if (wasGrounded && !hero.grounded && hero.vy >= 0 && curFloorY > prevY && curFloorY - prevY <= 24) {
      hero.y = curFloorY;
    }

    if (hero.y >= curFloorY) {
      hero.y = curFloorY;
      const wasSlam = hero.action === 'slam' && !hero.slamLanded;
      if (!wasGrounded && hero.vy > 180) {
        const heavy = Math.min(1, (hero.vy - 180) / 580);
        hero.squashX = wasSlam ? 1.24 : (1.07 + heavy * 0.16);
        hero.squashY = wasSlam ? 0.78 : (0.93 - heavy * 0.15);
        hero.landT = wasSlam ? 0.13 : (0.07 + heavy * 0.08);
        if (!wasSlam) {
          SFX.land(heavy);
          if (heavy > 0.65) { triggerShake(2.6, 0, 4); spawnDebris(hero.x, curFloorY, 5, '#463b52', 140); }
        }
        spawnWaterRipple(hero.x, curFloorY + 1, 44 + heavy * 32, 'rgba(255, 224, 186, 0.68)');
        spawnBurst(hero.x, curFloorY - 2, wasSlam ? 12 : Math.round(5 + heavy * 7), '#d9b8a8', '#ff5c78', 75 + heavy * 55, -28);
      }
      hero.vy = 0; hero.grounded = true; hero.jumpsLeft = hero.heroId === 'ziyuan' ? 3 : 2; hero.wallJumpsLeft = 2; hero.lastWallSide = 0; hero.wallSlideT = 0; hero.airSlashesLeft = 2; hero.airStallUsed = false; hero.gliding = false;
      if (wasSlam) {
        hero.slamLanded = true;
        hero.actT = ACTIONS.slam.dur * 0.45;
        SFX.slam();
        triggerShake(12, 0, 10);
        triggerZoomPunch(0.09);
        const pal = rig.getVfxPalette ? rig.getVfxPalette() : { slashCol: '#ff3456', slashAccent: '#ffe38a' };
        floorCracks.push({ x: hero.x, y: curFloorY, life: 2.6, max: 2.6, col: pal.slashCol });
        spawnDebris(hero.x, curFloorY, 14, '#3d324c', 260);
        spawnWaterRipple(hero.x, curFloorY + 1, 118, pal.slashAccent);
        shockwaves.push({ x: hero.x, y: curFloorY - 4, r: 14, maxR: 136, col: pal.slashCol, life: 0.32, max: 0.32, kind: 'ground' });
        shockwaves.push({ x: hero.x, y: curFloorY - 4, r: 10, maxR: 92, col: pal.slashAccent, life: 0.26, max: 0.26, kind: 'ground' });
        spawnBurst(hero.x, curFloorY - 6, 28, pal.slashCol, pal.slashAccent, 290, -130);
        applyStrikeHit(ACTIONS.slam.dmg, true, hero.facing, ACTIONS.slam.box, { kind: 'slam', launch: true, scarAng: Math.PI * 0.5 });
        if (arena && arena.active && arena.onHeroSlamLand) arena.onHeroSlamLand(hero.x, curFloorY);
      }
    }

    // Ori / Hollow Knight Petal Updraft Vents (花瓣上升气流井 — 扶摇直上高塔与捷径!)
    if (state.mode !== 'showcase') {
      for (const ud of (currentStage.updrafts || [])) {
        if (hero.x >= ud.x - ud.w * 0.5 && hero.x <= ud.x + ud.w * 0.5 && hero.y >= ud.yTop && hero.y <= ud.yBot + 16) {
          const boost = (isUp() || keys.up) ? 1950 : 1420;
          hero.vy = Math.max(-520, hero.vy - boost * dt);
          hero.grounded = false;
          hero.jumpsLeft = Math.max(hero.jumpsLeft, 1);
          hero.airSlashesLeft = 2;
          if (Math.random() < dt * 16) {
            particles.push({ x: hero.x + (Math.random() - 0.5) * 34, y: hero.y - 12, vx: (Math.random() - 0.5) * 32, vy: -260 - Math.random() * 140, life: 0.45, max: 0.45, col: '#ffb4cc', len: 7, kind: 'spark', rot: 0, grav: -180 });
          }
        }
      }
    }

    // Japanese Taiko Wind-Spring Jump Pads (和风太鼓风灵跃台!)
    if (state.mode !== 'showcase' && hero.vy >= -40) {
      for (const pad of (currentStage.jumpPads || [])) {
        if (Math.abs(hero.x - pad.x) < 34 && Math.abs(hero.y - pad.y) < 22) {
          hero.vy = -(pad.power || 770);
          hero.grounded = false;
          hero.jumpsLeft = hero.heroId === 'ziyuan' ? 3 : 2; hero.airSlashesLeft = 2; hero.wallJumpsLeft = 2; hero.airStallUsed = false;
          hero.squashX = 0.80; hero.squashY = 1.24;
          hero.action = 'jump'; hero.actT = 0; hero.doubleSpin = 1.0;
          pad.pulse = 1.0;
          SFX.bell(); SFX.launch();
          triggerShake(5.5, 0, -5);
          shockwaves.push({ x: pad.x, y: pad.y - 8, r: 10, maxR: 88, col: '#ffe38a', life: 0.26, max: 0.26, kind: 'ground' });
          shockwaves.push({ x: pad.x, y: pad.y - 8, r: 6, maxR: 60, col: '#ff4268', life: 0.22, max: 0.22, kind: 'ground' });
          spawnBurst(pad.x, pad.y - 12, 20, '#ff4d6a', '#ffe38a', 210, -120);
          spawnPopup(pad.x, pad.y - 52, '🥁 太鼓风跃!', '#ffe38a', false);
          break;
        }
      }
    }

    const uNow = (hero.actT / (ACTIONS[hero.action]?.dur || 1)) % 1;
    // Sample local terrain slope angle so Feiyue leans naturally along Cellar/Abyss basin slopes!
    const slopeAng = hero.grounded
      ? Math.atan2(getFloorY(hero.x + hero.facing * 16) - getFloorY(hero.x - hero.facing * 16), 32)
      : 0;
    rig.updatePhysics(hero.x, hero.y, hero.facing, hero.vx, hero.vy, hero.action, uNow, dt, state.time, {
      preview: false, doubleJumpSpin: hero.doubleSpin, slamLanded: hero.slamLanded, parryFlash: hero.parryFlash,
      landT: hero.landT, turnT: hero.turnT, startT: hero.runStartT, stopT: hero.runStopT, slopeAng, gliding: hero.gliding,
    });
  }

  function stepWorldEntities(dt) {
    dummy.wobbleV += (-dummy.wobble * 160 - dummy.wobbleV * 11) * dt;
    dummy.wobble += dummy.wobbleV * dt;
    dummy.flash = Math.max(0, dummy.flash - dt * 6);

    for (const arr of [bgPetals, fgPetals]) {
      for (const p of arr) {
        p.x += (p.vx + Math.sin(state.time * 1.9 + p.rot) * 14) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.x < -16) p.x = WORLD_W + 16;
        if (p.y > H + 12) { p.y = -12; p.x = Math.random() * WORLD_W; }
      }
    }

    turret.flash = Math.max(0, turret.flash - dt * 5);
    if (state.mode === 'play' && state.turretOn && (!arena || !arena.active)) {
      if (turret.warn > 0) {
        turret.warn -= dt;
        if (turret.warn <= 0) {
          const dir = hero.x < turret.x ? -1 : 1;
          projectiles.push({ x: turret.x + dir * 24, y: turret.y - 6, vx: dir * 285, vy: 0, reflected: false, life: 4.5, trail: [] });
          turret.cd = 2.65;
          spawnBurst(turret.x + dir * 24, turret.y - 6, 8, '#ff8e47', '#ffe38a', 110, 0);
        }
      } else {
        turret.cd -= dt;
        if (turret.cd <= 0) {
          turret.warn = 0.42;
          SFX.tone(920, 1280, 0.08, 'triangle', 0.045);
        }
      }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.trail.unshift({ x: pr.x, y: pr.y });
      if (pr.trail.length > 9) pr.trail.pop();
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      if (pr.life <= 0 || pr.x < WALL_L || pr.x > WALL_R) {
        spawnBurst(pr.x, pr.y, 9, pr.reflected ? '#ffe38a' : '#ff5268', '#ffffff', 115, -20);
        projectiles.splice(i, 1);
        continue;
      }
      if (!pr.reflected && state.mode === 'play') {
        const dx = pr.x - hero.x;
        const dy = pr.y - (hero.y - 54);
        if (Math.abs(dx) < 46 && Math.abs(dy) < 48) {
          const parryMeta = ACTIONS.parry;
          const u = hero.actT / parryMeta.dur;
          if (hero.action === 'parry' && u >= parryMeta.parryWin[0] && u <= parryMeta.parryWin[1]) {
            pr.reflected = true;
            pr.vx = -pr.vx * 2.35;
            hero.parryFlash = 1.0; hero.parryCD = 0;
            hero.comboCount += 2; hero.comboFade = 3.0;
            state.hitstop = 0.092;
            state.flashAlpha = 0.26; state.flashCol = '#ffe38a';
            triggerZoomPunch(0.09); triggerImpactFrame('parry', 0.065);
            triggerShake(11); SFX.parry();
            if (arena && arena.active && arena.onProjectileParried) arena.onProjectileParried(pr);
            shockwaves.push({ x: hero.x + hero.facing * 36, y: hero.y - 56, r: 10, maxR: 102, col: '#ffe38a', life: 0.28, max: 0.28 });
            shockwaves.push({ x: hero.x + hero.facing * 36, y: hero.y - 56, r: 6, maxR: 72, col: '#ff4264', life: 0.24, max: 0.24 });
            spawnBurst(hero.x + hero.facing * 36, hero.y - 56, 26, '#ffe38a', '#ff4d6a', 290, -45);
            spawnPopup(hero.x, hero.y - 122, '弹反! PARRY', '#ffe38a', true);
            continue;
          }
          const rollU = hero.actT / ACTIONS.roll.dur;
          if ((hero.action === 'roll' && rollU >= 0.02 && rollU <= 0.80) || hero.action === 'iai') {
            if (!pr.dodged) {
              pr.dodged = true;
              if (arena && arena.active && hero.action === 'roll') arena.onHeroDamage(pr.dmg || 14, Math.sign(pr.vx) || 1);
              else spawnPopup(hero.x, hero.y - 114, '闪避!', '#79f2e6', false);
            }
            continue;
          }
          projectiles.splice(i, 1);
          if (arena && arena.active) arena.onHeroDamage(pr.dmg || 14, Math.sign(pr.vx) || 1);
          else startAction('hurt');
          continue;
        }
      } else if (pr.reflected) {
        if (arena && arena.active && arena.hitEnemyByProjectile(pr)) {
          projectiles.splice(i, 1);
        } else if ((!arena || !arena.active) && Math.abs(pr.x - dummy.x) < 34 && Math.abs(pr.y - (dummy.y - 60)) < 62) {
          dummy.flash = 1; dummy.wobbleV = Math.sign(pr.vx) * 28;
          state.hitstop = 0.06; triggerShake(9.5); SFX.hit(true);
          spawnBurst(dummy.x, dummy.y - 64, 24, '#ffe38a', '#ff4d6a', 270, -55);
          spawnPopup(dummy.x, dummy.y - 134, '120 反弹暴击!', '#ffe38a', true);
          projectiles.splice(i, 1);
        } else if (Math.abs(pr.x - turret.x) < 30 && Math.abs(pr.y - turret.y) < 42) {
          turret.flash = 1; turret.cd = 3.2;
          state.hitstop = 0.065; triggerShake(10); SFX.hit(true);
          spawnBurst(turret.x, turret.y, 26, '#ffe38a', '#ff5268', 290, -65);
          spawnPopup(turret.x - 18, turret.y - 46, '150 破防!', '#ffe38a', true);
          projectiles.splice(i, 1);
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += 3.5 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].alpha -= dt * 2.8;
      if (afterimages[i].alpha <= 0) afterimages.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt; sw.r = sw.maxR * (1 - sw.life / sw.max);
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }
    for (let i = slashLines.length - 1; i >= 0; i--) {
      slashLines[i].life -= dt;
      if (slashLines[i].life <= 0) slashLines.splice(i, 1);
    }
    for (let i = slashScars.length - 1; i >= 0; i--) {
      slashScars[i].life -= dt;
      if (slashScars[i].life <= 0) slashScars.splice(i, 1);
    }
    for (let i = cutFlashes.length - 1; i >= 0; i--) {
      cutFlashes[i].life -= dt;
      if (cutFlashes[i].life <= 0) cutFlashes.splice(i, 1);
    }
    for (let i = waterRipples.length - 1; i >= 0; i--) {
      const wr = waterRipples[i];
      wr.life -= dt;
      wr.r = wr.maxR * (1 - wr.life / wr.max);
      if (wr.life <= 0) waterRipples.splice(i, 1);
    }
    for (let i = stoneDebris.length - 1; i >= 0; i--) {
      const db = stoneDebris[i];
      db.life -= dt;
      db.vy += 980 * dt;
      db.x += db.vx * dt;
      db.y += db.vy * dt;
      db.rot += db.vr * dt;
      const fy = getFloorY(db.x);
      if (db.y >= fy - 2) {
        db.y = fy - 2;
        db.vy = -Math.abs(db.vy) * 0.42;
        db.vx *= 0.72;
        db.vr *= 0.7;
      }
      if (db.life <= 0) stoneDebris.splice(i, 1);
    }
    for (const pad of (currentStage.jumpPads || [])) {
      if (pad.pulse > 0) pad.pulse = Math.max(0, pad.pulse - dt * 3.5);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.y += pp.vy * dt; pp.vy *= 0.94; pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
    }
  }

  function updateShake(dt) {
    if (state.shake > 0.15) {
      state.shake *= Math.pow(0.76, dt * 60);
      state.shakeX = (Math.random() * 2 - 1) * state.shake;
      state.shakeY = (Math.random() * 2 - 1) * state.shake;
    } else { state.shake = 0; state.shakeX = 0; state.shakeY = 0; }
  }

  function updateCamera(dt) {
    const effZoom = state.zoom + state.zoomPunch;
    const halfViewW = W / (2 * effZoom);
    const halfViewH = H / (2 * effZoom);
    const maxWorldW = state.mode === 'showcase' ? W : WORLD_W;
    const minWorldY = state.mode === 'showcase' ? 0 : (currentStage.worldMinY || 0);
    const maxWorldY = state.mode === 'showcase' ? H : (currentStage.worldMaxY || 885);
    const lead = state.mode === 'showcase' ? 10 : (hero.facing * 64);
    let rawX = state.mode === 'showcase' && state.zoom <= 1.05 ? W / 2 : (hero.x + lead);
    // Smart Boss / Elite Dual-Combat Framing: softly centers midpoint so Boss telegraphs NEVER slip off-screen!
    if (state.mode !== 'showcase' && arena && arena.active && !arena.dead) {
      const focusEnemy = (arena.bossRef && !arena.bossRef.dead && arena.bossRef.alerted)
        ? arena.bossRef
        : ((arena.eliteRef && !arena.eliteRef.dead && arena.eliteRef.alerted) ? arena.eliteRef : null);
      if (focusEnemy) {
        const dist = Math.abs(focusEnemy.x - hero.x);
        if (dist < 640) rawX = hero.x * 0.66 + focusEnemy.x * 0.34;
      }
    }
    const tx = Math.max(halfViewW, Math.min(maxWorldW - halfViewW, rawX));
    // Smooth 2-axis vertical follow: glides up to Rooftop Canopy (y=146) & deep into Abyssal Catacombs (y=760)!
    const rawY = state.mode === 'showcase' && effZoom <= 1.05 ? H / 2 : (hero.y - 115);
    const ty = Math.max(minWorldY + halfViewH, Math.min(maxWorldY - halfViewH, rawY));
    state.camX += (tx - state.camX) * Math.min(1, dt * 8.5);
    state.camY += (ty - state.camY) * Math.min(1, dt * 7.5);
  }

  // ---------------- 100% Unified Side-View Ink-Watercolor Palace Corridor (1680px Scrolling Hall!) ----------------
  function drawPetalShape(x, y, sz, rot, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -sz);
    ctx.bezierCurveTo(sz * 0.95, -sz * 0.4, sz * 0.85, sz * 0.7, 0, sz);
    ctx.bezierCurveTo(-sz * 0.85, sz * 0.7, -sz * 0.95, -sz * 0.4, 0, -sz);
    ctx.fill();
    ctx.restore();
  }

  function _smoothstep(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function _lerpArr(a, b, t) {
    return a.map((v, i) => v + (b[i] - v) * t);
  }
  function _rgba(arr, multA = 1) {
    return `rgba(${Math.round(arr[0])},${Math.round(arr[1])},${Math.round(arr[2])},${(arr[3] * multA).toFixed(3)})`;
  }
  function _rgbHex(arr) {
    return `rgb(${Math.round(arr[0])},${Math.round(arr[1])},${Math.round(arr[2])})`;
  }

  // Smooth continuous atmosphere color grading across all 5 zones (ZERO 1-frame snap at borders!)
  const BIOME_ATMOS = [
    { top: [10, 5, 18, 0.25], mid: [16, 7, 24, 0.34], ray: [255, 198, 152, 0.056], petal: [232, 61, 94],  mote: [255, 224, 146] }, // 0: Palace
    { top: [6, 18, 15, 0.25], mid: [10, 24, 19, 0.32], ray: [148, 228, 184, 0.062], petal: [94, 168, 120], mote: [182, 244, 206] }, // 1: Bamboo
    { top: [10, 6, 26, 0.35], mid: [18, 10, 36, 0.42], ray: [142, 114, 255, 0.022], petal: [158, 114, 255], mote: [138, 224, 255] }, // 2: Cellar
    { top: [18, 5, 16, 0.27], mid: [28, 8, 22, 0.35],  ray: [255, 146, 112, 0.058], petal: [242, 74, 98],  mote: [255, 202, 132] }, // 3: Elite
    { top: [26, 4, 14, 0.28], mid: [36, 6, 16, 0.36],  ray: [255, 86, 104, 0.068],  petal: [255, 82, 92],  mote: [255, 124, 62]  }, // 4: Tenshu
  ];
  const BIOME_SEAMS = [1100, 2420, 4960, 5840];

  function _sampleAtmosAtX(wx) {
    const HALF = 260;
    let cur = BIOME_ATMOS[0];
    for (let i = 0; i < BIOME_SEAMS.length; i++) {
      const t = _smoothstep(BIOME_SEAMS[i] - HALF, BIOME_SEAMS[i] + HALF, wx);
      if (t <= 0) break;
      const nxt = BIOME_ATMOS[i + 1];
      if (t >= 1) { cur = nxt; }
      else {
        cur = {
          top: _lerpArr(cur.top, nxt.top, t),
          mid: _lerpArr(cur.mid, nxt.mid, t),
          ray: _lerpArr(cur.ray, nxt.ray, t),
          petal: _lerpArr(cur.petal, nxt.petal, t),
          mote: _lerpArr(cur.mote, nxt.mote, t),
        };
      }
    }
    return cur;
  }

  const ROOM_ATMOS_MAP = {
    palace:     BIOME_ATMOS[0],
    workshop:   { top: [22, 10, 14, 0.20], mid: [28, 12, 18, 0.28], ray: [255, 206, 128, 0.064], petal: [255, 122, 148], mote: [255, 224, 146] },
    tower:      { top: [18, 6, 22, 0.22],  mid: [24, 8, 28, 0.30],  ray: [255, 134, 118, 0.068], petal: [255, 96, 122],  mote: [255, 212, 146] },
    bamboo:     BIOME_ATMOS[1],
    clocktower: BIOME_ATMOS[2],
    vault:      { top: [16, 6, 22, 0.24],  mid: [24, 8, 24, 0.32],  ray: [255, 188, 110, 0.045], petal: [188, 122, 255], mote: [122, 232, 255] },
    crypt:      { top: [10, 8, 28, 0.24],  mid: [14, 12, 34, 0.30], ray: [132, 168, 255, 0.042], petal: [168, 110, 255], mote: [110, 245, 230] },
    tenshu:     BIOME_ATMOS[4],
  };

  function _getCurrentRoomAtmos() {
    if (state.mode === 'showcase') return BIOME_ATMOS[0];
    const b = (currentStage && currentStage.biome) || 'palace';
    if (currentStage && currentStage.id === 'r9_elite') return BIOME_ATMOS[3];
    return ROOM_ATMOS_MAP[b] || BIOME_ATMOS[0];
  }

  // Room-Adaptive 1.24x Foreground Parallax Silhouette Occluders!
  function drawForegroundParallax() {
    if (state.mode === 'showcase') return;
    const b = (currentStage && currentStage.biome) || 'palace';
    const fgShift = (state.camX - W * 0.5) * 1.24;
    const stepX = b === 'bamboo' ? 520 : 680;
    for (let wx = 420; wx < WORLD_W - 220; wx += stepX) {
      const sx = wx * 1.24 - fgShift;
      if (sx < -160 || sx > W + 160) continue;
      ctx.save();
      ctx.translate(Math.round(sx), 0);
      if (b === 'bamboo') {
        const sw = Math.sin(state.time * 1.9 + wx * 0.01) * 9;
        ctx.strokeStyle = 'rgba(10, 22, 18, 0.80)'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(0, H); ctx.quadraticCurveTo(sw * 0.4, H * 0.5, sw, -10); ctx.stroke();
        ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.moveTo(22, H); ctx.quadraticCurveTo(24 + sw * 0.5, H * 0.48, 30 + sw * 1.1, -10); ctx.stroke();
      } else if (b === 'clocktower' || b === 'vault' || b === 'crypt') {
        const sw = Math.sin(state.time * 1.6 + wx) * 6;
        ctx.strokeStyle = 'rgba(14, 10, 24, 0.84)'; ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sw, 175); ctx.stroke();
        ctx.fillStyle = 'rgba(18, 12, 28, 0.88)';
        ctx.beginPath(); ctx.arc(sw, 182, 10, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(14, 4, 12, 0.82)';
        ctx.fillRect(-18, 0, 36, 95);
        ctx.fillStyle = b === 'tenshu' ? 'rgba(255, 58, 86, 0.25)' : 'rgba(204, 146, 62, 0.24)';
        ctx.fillRect(-18, 92, 36, 3);
      }
      ctx.restore();
    }
  }

  function drawPalaceBackdrop() {
    const st = currentStage;
    const camLeft = state.camX - W * 0.65;
    const camRight = state.camX + W * 0.65;
    const camTop = state.camY - H * 0.65;
    const camBot = state.camY + H * 0.65;
    const bKey = state.mode === 'showcase' ? 'palace' : (st.biome || 'palace');

    // Deep atmospheric dark backing covering any tower height (-400) or abyss depth (+900)!
    const isDragonBiome = String(bKey).startsWith('dragon_');
    ctx.fillStyle = isDragonBiome ? '#070818' : (bKey === 'bamboo' ? '#081210' : (bKey === 'clocktower' ? '#0c0616' : '#0c0612'));
    ctx.fillRect(camLeft - 60, camTop - 60, (camRight - camLeft) + 120, (camBot - camTop) + 120);

    // Room-Adaptive Hand-Painted Backdrop with Golden-Composition Framing for Workshop/Tower/Vault & 0.78x Parallax!
    const img = biomeImages[bKey] || stageImages[st.id] || biomeImages.palace;
    if (img && img.complete && img.naturalWidth > 0) {
      if ((bKey === 'workshop' || bKey === 'tower' || bKey === 'vault' || bKey === 'crypt') && state.mode !== 'showcase') {
        // Heroic centered full-composition framing so the Giant Moon Pagoda, Archive & Sunken Blood Vault NEVER get sliced!
        const drawW = Math.max(W + 240, Math.round(WORLD_W * 0.86));
        const drawH = Math.round(drawW * (9 / 16));
        const fracX = Math.max(0, Math.min(1, (state.camX - W * 0.5) / Math.max(1, WORLD_W - W)));
        const bgX = Math.round(state.camX - W * 0.5 - fracX * Math.max(0, drawW - W));
        const bgY = Math.round((state.camY - H * 0.5) - (drawH - H) * 0.42);
        ctx.drawImage(img, bgX, bgY, drawW, drawH);
      } else {
        const bayW = W;
        const pxOffset = state.mode === 'showcase' ? 0 : (state.camX - W * 0.5) * 0.22;
        const bgY = state.mode === 'showcase' ? 0 : Math.min(0, Math.round(state.camY - H * 0.5));
        const startBay = Math.floor((camLeft - pxOffset) / bayW) - 1;
        const endBay = Math.ceil((camRight - pxOffset) / bayW) + 1;
        for (let b = startBay; b <= endBay; b++) {
          const bx = b * bayW + pxOffset;
          if (Math.abs(b) % 2 === 0) {
            ctx.drawImage(img, bx, bgY, bayW + 2, H + 12);
          } else {
            ctx.save();
            ctx.translate(bx + bayW + 2, bgY);
            ctx.scale(-1, 1);
            ctx.drawImage(img, 0, 0, bayW + 2, H + 12);
            ctx.restore();
          }
        }
      }
    }

    // Live Physical Swaying Red Edo Paper Lanterns + Overhead Shimenawa Sacred Ropes with Fluttering Shide!
    if (state.mode !== 'showcase' && !isDragonBiome && (bKey === 'palace' || bKey === 'workshop' || bKey === 'tower' || bKey === 'crypt' || bKey === 'tenshu')) {
      ctx.save();
      for (let sx = 280; sx < WORLD_W - 240; sx += 540) {
        if (sx + 220 < camLeft || sx - 220 > camRight) continue;
        const ry = Math.max(camTop + 34, (st.worldMinY || 0) + 46);
        const sag = 26 + Math.sin(state.time * 1.8 + sx * 0.01) * 3;
        // Braided hemp Shimenawa sacred rope hanging between rafters
        ctx.strokeStyle = '#24140e'; ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.moveTo(sx - 130, ry); ctx.quadraticCurveTo(sx, ry + sag, sx + 130, ry); ctx.stroke();
        ctx.strokeStyle = '#b88c48'; ctx.lineWidth = 4.2; ctx.stroke();
        ctx.strokeStyle = '#e8c474'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 6]); ctx.stroke();
        ctx.setLineDash([]);
        // 3 Fluttering white Shide zigzag paper streamers suspended from the rope
        for (const off of [-64, 0, 64]) {
          const frac = (off + 130) / 260;
          const px = sx + off;
          const py = ry + 4 * frac * (1 - frac) * sag;
          const sw = Math.sin(state.time * 3.4 + sx + off) * 3.5;
          ctx.fillStyle = 'rgba(246, 236, 222, 0.88)'; ctx.strokeStyle = '#2a1018'; ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(px - 3, py + 2); ctx.lineTo(px + 4, py + 2);
          ctx.lineTo(px + 1 + sw * 0.5, py + 11); ctx.lineTo(px + 6 + sw * 0.7, py + 14);
          ctx.lineTo(px + 2 + sw, py + 25); ctx.lineTo(px - 4 + sw, py + 22);
          ctx.lineTo(px - 1 + sw * 0.5, py + 13); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }

    for (const ln of LANTERNS) {
      if (ln.x < camLeft - 140 || ln.x > camRight + 140) continue;
      const sway = Math.sin(state.time * 2.1 + ln.x * 0.025) * 4.5;
      const lx = Math.round(ln.x + sway), ly = Math.round(ln.y);
      const flk = 0.22 + Math.sin(state.time * 4.6 + ln.x * 0.03) * 0.045;
      if (isDragonBiome) {
        // 深海青紫龙珠宫灯（悬链 + 发光龙珠核心 + 紫渊流苏）
        ctx.save();
        ctx.strokeStyle = 'rgba(130, 152, 220, 0.48)'; ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(ln.x, ly - 96); ctx.lineTo(lx, ly - 15); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#c89a48';
        ctx.fillRect(lx - 7, ly - 17, 14, 4); ctx.fillRect(lx - 6, ly + 11, 12, 3.5);
        const dbg = ctx.createRadialGradient(lx - 2, ly - 4, 2, lx, ly - 2, 14);
        dbg.addColorStop(0, '#e8ffff'); dbg.addColorStop(0.5, '#62e8ff'); dbg.addColorStop(1, '#5d24b8');
        ctx.fillStyle = dbg; ctx.strokeStyle = '#1b0c34'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(lx, ly - 2, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#9d4eff'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(lx, ly + 14); ctx.quadraticCurveTo(lx + sway * 0.6, ly + 22, lx + sway * 1.1, ly + 28); ctx.stroke();
        ctx.globalCompositeOperation = 'screen';
        if (GLOW_STAMPS.cyan) {
          ctx.globalAlpha = flk * 0.95;
          ctx.drawImage(GLOW_STAMPS.cyan, lx - 124, ly - 124, 248, 248);
        }
        ctx.restore();
        continue;
      }
      // 1) Physical swaying vermilion chochin lantern body hanging from rafters
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 8, 16, 0.72)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ln.x, ly - 95); ctx.lineTo(lx, ly - 15); ctx.stroke();
      ctx.fillStyle = '#1d0d14';
      ctx.fillRect(lx - 7, ly - 16, 14, 4); ctx.fillRect(lx - 6, ly + 11, 12, 3.5);
      const bg = ctx.createRadialGradient(lx, ly - 2, 2, lx, ly - 2, 16);
      bg.addColorStop(0, '#fff2bc'); bg.addColorStop(0.55, '#e83848'); bg.addColorStop(1, '#781020');
      ctx.fillStyle = bg; ctx.strokeStyle = '#24080e'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(lx, ly - 2, 10.5, 13.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(36, 8, 14, 0.42)'; ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(lx - 9, ly - 6); ctx.quadraticCurveTo(lx, ly - 4, lx + 9, ly - 6);
      ctx.moveTo(lx - 10, ly); ctx.quadraticCurveTo(lx, ly + 2, lx + 10, ly);
      ctx.moveTo(lx - 9, ly + 6); ctx.quadraticCurveTo(lx, ly + 8, lx + 9, ly + 6);
      ctx.stroke();
      // Fluttering crimson silk tassel beneath lantern
      ctx.strokeStyle = '#c41c38'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(lx, ly + 14.5); ctx.quadraticCurveTo(lx + sway * 0.6, ly + 22, lx + sway * 1.1, ly + 27); ctx.stroke();
      // 2) Warm radial golden lantern glow spill (pre-baked stamp -> zero per-frame createRadialGradient!)
      ctx.globalCompositeOperation = 'screen';
      if (GLOW_STAMPS.warm) {
        ctx.globalAlpha = flk * 0.92;
        ctx.drawImage(GLOW_STAMPS.warm, lx - 118, ly - 118, 236, 236);
      }
      ctx.restore();
    }

    // Room-Adaptive Atmospheric Depth Veil & Volumetric God-Rays!
    const atmos = _getCurrentRoomAtmos();
    const depthG = ctx.createLinearGradient(0, camTop, 0, camBot);
    depthG.addColorStop(0, _rgba(atmos.top));
    depthG.addColorStop(0.6, _rgba(atmos.mid));
    depthG.addColorStop(1, 'rgba(8, 4, 14, 0.14)');
    ctx.fillStyle = depthG;
    ctx.fillRect(camLeft - 40, camTop - 40, (camRight - camLeft) + 80, (camBot - camTop) + 80);

    if (atmos.ray[3] > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const baseA = atmos.ray[3];
      for (let rx = Math.floor(camLeft / 340) * 340; rx < camRight + 260; rx += 340) {
        const pulse = baseA * (0.82 + Math.sin(state.time * 1.4 + rx * 0.01) * 0.24);
        const rg = ctx.createLinearGradient(rx, camTop, rx - 95, camBot);
        rg.addColorStop(0, `rgba(${Math.round(atmos.ray[0])},${Math.round(atmos.ray[1])},${Math.round(atmos.ray[2])},${(pulse * 1.35).toFixed(3)})`);
        rg.addColorStop(0.75, `rgba(${Math.round(atmos.ray[0])},${Math.round(atmos.ray[1])},${Math.round(atmos.ray[2])},${(pulse * 0.45).toFixed(3)})`);
        rg.addColorStop(1, `rgba(${Math.round(atmos.ray[0])},${Math.round(atmos.ray[1])},${Math.round(atmos.ray[2])},0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx, camTop); ctx.lineTo(rx + 88, camTop); ctx.lineTo(rx - 32, camBot); ctx.lineTo(rx - 120, camBot);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // Special Room Architectural Landmarks (Boss Blood-Moon & Torii / Elite Banners / Subterranean Vault Arches!)
    if (st.isBossRoom) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const mg = ctx.createRadialGradient(st.worldW * 0.56, 136, 26, st.worldW * 0.56, 136, 240);
      mg.addColorStop(0, 'rgba(255, 86, 104, 0.58)'); mg.addColorStop(0.5, 'rgba(205, 22, 54, 0.28)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(st.worldW * 0.56, 136, 240, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (st.id === 'r0_workshop') {
      // Drifting Warm Incense Smoke & Golden Dust Motes in Crimson Sakura Archive!
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const ix = 380 + i * 240;
        const p = (state.time * 0.35 + i * 0.27) % 1;
        const sy = 460 - p * 180;
        const sx = ix + Math.sin(state.time * 1.8 + i * 2.1 + p * 5) * 18;
        ctx.fillStyle = 'rgba(255, 218, 178, ' + ((1 - p) * 0.14) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 10 + p * 26, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (bKey === 'bamboo') {
      // Drifting Layered Emerald Bamboo Canopy Mist Bands (adds rich atmospheric depth to r3_canopy & r4_bamboo!)
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let layer = 0; layer < 2; layer++) {
        const mistY = layer === 0 ? 412 : 292;
        const spd = layer === 0 ? 22 : -15;
        const drift = ((state.time * spd) % 420 + 420) % 420;
        for (let mx = Math.floor(camLeft / 420) * 420 - 420; mx < camRight + 420; mx += 420) {
          const cx = mx + drift;
          const mg = ctx.createRadialGradient(cx, mistY, 20, cx, mistY, 240);
          mg.addColorStop(0, layer === 0 ? 'rgba(98, 224, 162, 0.16)' : 'rgba(138, 242, 198, 0.11)');
          mg.addColorStop(1, 'rgba(42, 118, 86, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath(); ctx.ellipse(cx, mistY, 240, 48 + layer * 12, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }
    if (st.id === 'r7_abyss' || st.id === 'r6_vault') {
      // Shimmering Animated Crimson Blood-Pool Surface & Rising Vapor along Abyss Floor!
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const py = (st.id === 'r7_abyss' ? 620 : 472) + 8;
      const bg = ctx.createLinearGradient(0, py - 24, 0, py + 18);
      bg.addColorStop(0, 'rgba(220, 24, 64, 0)');
      bg.addColorStop(0.6, 'rgba(196, 20, 56, 0.32)');
      bg.addColorStop(1, 'rgba(120, 10, 38, 0.50)');
      ctx.fillStyle = bg; ctx.fillRect(camLeft, py - 24, camRight - camLeft, 42);
      for (let wx = Math.floor(camLeft / 90) * 90; wx < camRight + 90; wx += 90) {
        const rw = 34 + Math.sin(state.time * 2.4 + wx * 0.04) * 12;
        ctx.fillStyle = 'rgba(255, 96, 128, 0.28)';
        ctx.fillRect(wx, py + 2, rw, 2);
      }
      ctx.restore();
    }
    if (st.id === 'r9_elite') {
      ctx.save();
      for (const bx of [320, 620, 920, 1220]) {
        const sw = Math.sin(state.time * 3.0 + bx * 0.02) * 5;
        ctx.fillStyle = '#7d1228'; ctx.strokeStyle = '#18050b'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - 18, 128); ctx.lineTo(bx + 18, 128);
        ctx.lineTo(bx + 16 + sw, 268); ctx.lineTo(bx + sw, 246); ctx.lineTo(bx - 16 + sw, 268);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e6b24c'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx + sw * 0.3, 184, 10, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    if (bKey === 'clocktower' || bKey === 'vault' || bKey === 'crypt') {
      ctx.save();
      // Textured stone crypt masonry background below y=468 (replaces flat solid purple-black void!)
      const cg = ctx.createLinearGradient(0, 468, 0, (st.worldMaxY || 740));
      cg.addColorStop(0, '#1c1028'); cg.addColorStop(0.6, '#140b20'); cg.addColorStop(1, '#240b1e');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 468, WORLD_W, (st.worldMaxY || 740) - 420);
      // Staggered subterranean ashlar brick courses
      ctx.strokeStyle = 'rgba(132, 92, 146, 0.14)'; ctx.lineWidth = 1.2;
      for (let ry = 488; ry < (st.worldMaxY || 740); ry += 28) {
        ctx.beginPath(); ctx.moveTo(Math.max(0, camLeft), ry); ctx.lineTo(Math.min(WORLD_W, camRight), ry); ctx.stroke();
        const off = ((ry / 28) % 2) * 32;
        for (let rx = Math.floor(Math.max(0, camLeft) / 64) * 64 + off; rx < Math.min(WORLD_W, camRight); rx += 64) {
          ctx.beginPath(); ctx.moveTo(rx, ry - 28); ctx.lineTo(rx, ry); ctx.stroke();
        }
      }
      ctx.strokeStyle = 'rgba(128, 86, 142, 0.34)'; ctx.lineWidth = 2.6;
      for (let vx = 180; vx < WORLD_W - 120; vx += 210) {
        const fy = getFloorY(vx);
        ctx.fillStyle = '#221330'; ctx.fillRect(vx - 15, 468, 30, Math.max(20, fy - 468));
        ctx.strokeRect(vx - 15, 468, 30, Math.max(20, fy - 468));
        ctx.beginPath(); ctx.arc(vx + 105, 520, 105, Math.PI, 0); ctx.stroke();
      }
      ctx.restore();
    }

    // Dynamic Painterly Terrain Floor Ribbon with Staggered Masonry, Wood Grain, Moss/Carpet Trim & Wet Specular Ripples!
    ctx.save();
    const x0 = Math.max(0, Math.floor(camLeft / 24) * 24 - 24);
    const x1 = Math.min(WORLD_W, Math.ceil(camRight / 24) * 24 + 48);
    ctx.beginPath();
    ctx.moveTo(x0, getFloorY(x0));
    for (let sx = x0; sx <= x1; sx += 24) ctx.lineTo(sx, getFloorY(sx));
    ctx.lineTo(x1, camBot + 80); ctx.lineTo(x0, camBot + 80); ctx.closePath();
    const flg = ctx.createLinearGradient(0, st.baseFloorY - 20, 0, (st.worldMaxY || 620) + 40);
    if (bKey === 'bamboo') {
      flg.addColorStop(0, '#364f40'); flg.addColorStop(0.22, '#202d27'); flg.addColorStop(1, '#0c1312');
    } else if (bKey === 'clocktower') {
      flg.addColorStop(0, '#382946'); flg.addColorStop(0.22, '#1b1228'); flg.addColorStop(1, '#090612');
    } else if (bKey === 'workshop' || bKey === 'tower') {
      flg.addColorStop(0, '#4e2b24'); flg.addColorStop(0.22, '#281418'); flg.addColorStop(1, '#10070c');
    } else if (bKey === 'tenshu') {
      flg.addColorStop(0, '#3a2232'); flg.addColorStop(0.22, '#1d101d'); flg.addColorStop(1, '#0b050e');
    } else {
      flg.addColorStop(0, '#3a3348'); flg.addColorStop(0.22, '#1f1a2c'); flg.addColorStop(1, '#0d0914');
    }
    ctx.fillStyle = flg;
    ctx.fill();

    // Clip staggered 2-course dark-Edo masonry flagstones, gilded/lacquered plinth trim & deep ground-fade!
    ctx.save();
    ctx.clip();
    // Upper stone slab course (staggered mortared ashlar blocks, subtle bevel highlight + shadow joints)
    for (let sx = Math.floor(x0 / 68) * 68; sx <= x1; sx += 68) {
      const fy = getFloorY(sx);
      ctx.fillStyle = 'rgba(255, 224, 198, 0.045)';
      ctx.fillRect(sx + 2, fy + 13, 62, 20);
      ctx.fillStyle = 'rgba(255, 232, 210, 0.09)';
      ctx.fillRect(sx + 3, fy + 13, 60, 1.5);
      ctx.strokeStyle = 'rgba(6, 3, 12, 0.72)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx, fy + 11); ctx.lineTo(sx, fy + 35); ctx.stroke();
    }
    // Horizontal course mortar seam
    ctx.beginPath();
    ctx.moveTo(x0, getFloorY(x0) + 35);
    for (let sx = x0; sx <= x1; sx += 24) ctx.lineTo(sx, getFloorY(sx) + 35);
    ctx.strokeStyle = 'rgba(6, 3, 12, 0.78)'; ctx.lineWidth = 1.8;
    ctx.stroke();
    // Lower half-offset dark foundation course fading smoothly into subterranean gloom
    for (let sx = Math.floor(x0 / 68) * 68 + 34; sx <= x1; sx += 68) {
      const fy = getFloorY(sx);
      ctx.fillStyle = 'rgba(255, 216, 192, 0.025)';
      ctx.fillRect(sx + 2, fy + 37, 62, 24);
      ctx.strokeStyle = 'rgba(6, 3, 12, 0.65)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(sx, fy + 35); ctx.lineTo(sx, fy + 76); ctx.stroke();
    }
    // Biome-specific lacquer / carpet / wet water sheen strip just beneath the top stone lip
    ctx.beginPath();
    ctx.moveTo(x0, getFloorY(x0) + 7);
    for (let sx = x0; sx <= x1; sx += 24) ctx.lineTo(sx, getFloorY(sx) + 7);
    ctx.strokeStyle = bKey === 'bamboo' ? 'rgba(72, 138, 96, 0.55)' : (bKey === 'clocktower' || bKey === 'crypt' ? 'rgba(116, 62, 186, 0.48)' : 'rgba(138, 22, 44, 0.72)');
    ctx.lineWidth = 6;
    ctx.stroke();
    // Subtle shimmering puddle reflections along floor surface!
    for (let rx = Math.floor(x0 / 110) * 110; rx <= x1; rx += 110) {
      const fy = getFloorY(rx);
      const rw = 28 + Math.sin(state.time * 2.2 + rx * 0.03) * 10;
      ctx.fillStyle = (bKey === 'clocktower' || bKey === 'crypt') ? 'rgba(118, 228, 255, 0.22)' : (bKey === 'bamboo' ? 'rgba(154, 236, 184, 0.18)' : 'rgba(255, 196, 138, 0.20)');
      ctx.fillRect(rx, fy + 14, rw, 2.2);
    }
    // Deep velvet bottom vignette gradient inside terrain plinth so bottom edge feels rich & architectural
    const bgFade = ctx.createLinearGradient(0, st.baseFloorY + 26, 0, (st.worldMaxY || 560) + 18);
    bgFade.addColorStop(0, 'rgba(6, 3, 12, 0)');
    bgFade.addColorStop(1, 'rgba(6, 3, 12, 0.88)');
    ctx.fillStyle = bgFade;
    ctx.fillRect(x0, st.baseFloorY + 26, x1 - x0, 260);
    ctx.restore();

    // Crisp moonlit specular top floor lip
    ctx.beginPath();
    ctx.moveTo(x0, getFloorY(x0) + 1);
    for (let sx = x0; sx <= x1; sx += 24) ctx.lineTo(sx, getFloorY(sx) + 1);
    ctx.strokeStyle = bKey === 'bamboo' ? 'rgba(158,232,184,0.58)' : (bKey === 'clocktower' ? 'rgba(182,144,252,0.52)' : (bKey === 'tenshu' ? 'rgba(255,122,110,0.58)' : 'rgba(238,196,162,0.56)'));
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.restore();

    // AAA Room Ceiling Architectural Framing + Biome Storytelling Environmental Set-Pieces!
    drawRoomCeilingFraming(st, camLeft, camRight, bKey);
    drawRoomStorytellingProps(st, camLeft, camRight, bKey);

    // AAA Climbable Architectural Pillars (Fluted Vermilion/Stone Columns + Carved Stone Plinth + Capital + Shimenawa Rope & Shide!)
    for (const pil of (st.pillars || [])) {
      if (pil.x + pil.w < camLeft - 40 || pil.x > camRight + 40) continue;
      const isStone = (bKey === 'clocktower' || bKey === 'crypt' || bKey === 'vault');
      const sw = Math.sin(state.time * 3.1 + pil.x * 0.03) * 2.4;
      ctx.save();
      // Subtle wall-cast drop shadow
      ctx.fillStyle = 'rgba(4, 2, 10, 0.42)';
      ctx.fillRect(pil.x + 5, pil.y + 4, pil.w, pil.h);

      // Fluted cylindrical column shaft gradient
      const pg = ctx.createLinearGradient(pil.x, 0, pil.x + pil.w, 0);
      if (isStone) {
        pg.addColorStop(0, '#221a30'); pg.addColorStop(0.28, '#5a4b72'); pg.addColorStop(0.55, '#3b3050'); pg.addColorStop(1, '#161022');
      } else {
        pg.addColorStop(0, '#2c0814'); pg.addColorStop(0.28, '#a6243a'); pg.addColorStop(0.55, '#721426'); pg.addColorStop(1, '#1c050c');
      }
      ctx.fillStyle = pg; ctx.strokeStyle = '#10050b'; ctx.lineWidth = 1.6;
      ctx.fillRect(pil.x, pil.y, pil.w, pil.h); ctx.strokeRect(pil.x, pil.y, pil.w, pil.h);

      // Vertical architectural fluting & subtle specular edge
      ctx.fillStyle = 'rgba(255, 224, 198, 0.14)';
      ctx.fillRect(pil.x + pil.w * 0.24, pil.y + 10, 2.2, Math.max(8, pil.h - 22));
      ctx.fillStyle = 'rgba(8, 3, 14, 0.36)';
      ctx.fillRect(pil.x + pil.w * 0.68, pil.y + 10, 2.4, Math.max(8, pil.h - 22));

      // Carved stone/bronze stepped plinth base + ornate Dougong capital collar!
      ctx.fillStyle = isStone ? '#46395c' : '#2d2438';
      ctx.fillRect(pil.x - 5, pil.y + pil.h - 14, pil.w + 10, 14); ctx.strokeRect(pil.x - 5, pil.y + pil.h - 14, pil.w + 10, 14);
      ctx.fillStyle = isStone ? '#584870' : '#3a1420';
      ctx.fillRect(pil.x - 6, pil.y - 2, pil.w + 12, 11); ctx.strokeRect(pil.x - 6, pil.y - 2, pil.w + 12, 11);
      // Gilded bronze hoop collars & rivets
      ctx.fillStyle = '#e0ac4c';
      ctx.fillRect(pil.x - 3, pil.y + 8, pil.w + 6, 4); ctx.strokeRect(pil.x - 3, pil.y + 8, pil.w + 6, 4);
      ctx.fillRect(pil.x - 3, pil.y + pil.h - 18, pil.w + 6, 4); ctx.strokeRect(pil.x - 3, pil.y + pil.h - 18, pil.w + 6, 4);
      ctx.fillStyle = '#fff0b2';
      ctx.fillRect(pil.x - 1, pil.y + 9, pil.w + 2, 1.2);

      // Mid-column twisted hemp Shimenawa rope & fluttering white Shide paper zigzag streamers!
      if (pil.h >= 120) {
        const ry = pil.y + Math.min(72, pil.h * 0.36);
        ctx.fillStyle = '#b68c4c'; ctx.strokeStyle = '#24140c'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(pil.x - 3, ry - 4, pil.w + 6, 8, 3); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#6c4a20'; ctx.lineWidth = 1.0;
        for (let tx = pil.x; tx < pil.x + pil.w; tx += 6) {
          ctx.beginPath(); ctx.moveTo(tx, ry - 3); ctx.lineTo(tx + 4, ry + 3); ctx.stroke();
        }
        // Twin white sacred Shide paper zigzags fluttering gently
        ctx.fillStyle = '#f6ecd8'; ctx.strokeStyle = '#26141a'; ctx.lineWidth = 1.0;
        for (const sx of [pil.x + 5, pil.x + pil.w - 8]) {
          ctx.beginPath();
          ctx.moveTo(sx, ry + 4); ctx.lineTo(sx + 5, ry + 4);
          ctx.lineTo(sx + 3 + sw * 0.5, ry + 13); ctx.lineTo(sx + 6 + sw * 0.8, ry + 13);
          ctx.lineTo(sx + 2 + sw, ry + 24); ctx.lineTo(sx - 2 + sw * 0.8, ry + 22);
          ctx.lineTo(sx + 1 + sw * 0.4, ry + 14); ctx.lineTo(sx - 1, ry + 14);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Atmospheric Motes & Rotating Petals / Bamboo Leaves / Crypt Fireflies!
    const ma = atmos.mote, pa = atmos.petal;
    for (const m of motes) {
      const mx = m.x % Math.max(960, WORLD_W);
      if (mx < camLeft - 40 || mx > camRight + 40) continue;
      const a = 0.28 + 0.50 * (0.5 + 0.5 * Math.sin(state.time * 2.6 + m.ph));
      const my = (m.y % 540) + Math.min(0, state.camY - H * 0.5) + Math.sin(state.time * 1.4 + m.ph) * 10;
      ctx.fillStyle = `rgba(${Math.round(ma[0])},${Math.round(ma[1])},${Math.round(ma[2])},${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
    }
    const isDragonAtmos = String(currentStage.biome || '').startsWith('dragon_');
    for (const p of bgPetals) {
      const px = p.x % Math.max(960, WORLD_W);
      if (px < camLeft - 40 || px > camRight + 40) continue;
      if (isDragonAtmos) {
        // 缓缓上升的深海幽蓝气泡与紫金腐鳞微尘
        const by = (H - ((p.y + state.time * (18 + (p.sz * 2))) % (H - 40))) + Math.min(0, state.camY - H * 0.5);
        const bx = px + Math.sin(state.time * 1.9 + p.rot) * 10;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        if (p.sz > 5.0) {
          ctx.strokeStyle = 'rgba(128, 240, 255, 0.52)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(bx, by, p.sz * 0.85, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(220, 255, 255, 0.55)';
          ctx.beginPath(); ctx.arc(bx - p.sz * 0.28, by - p.sz * 0.28, p.sz * 0.24, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(196, 108, 255, 0.58)';
          ctx.beginPath(); ctx.arc(bx, by, p.sz * 0.42, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      } else {
        drawPetalShape(px, p.y + Math.min(0, state.camY - H * 0.5), p.sz, p.rot, _rgbHex(pa), 0.78);
      }
    }

    // Dynamic Water Ripples across Wet Flagstone Floor + Taiko Jump Pads!
    for (const wr of waterRipples) {
      const p = Math.max(0, Math.min(1, wr.life / wr.max));
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = p * 0.72;
      ctx.strokeStyle = wr.col;
      ctx.lineWidth = 1.2 + p * 1.4;
      ctx.beginPath();
      ctx.ellipse(wr.x, wr.y + 4, wr.r, wr.r * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Ori / Hollow Knight Swirling Petal Updraft Vents (花瓣上升气流井!)
    for (const ud of (currentStage.updrafts || [])) {
      const ux = Math.round(ud.x), uw = Math.round(ud.w || 84);
      const yTop = ud.yTop, yBot = ud.yBot, h = Math.max(40, yBot - yTop);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const ug = ctx.createLinearGradient(0, yBot, 0, yTop);
      ug.addColorStop(0, 'rgba(134, 248, 214, 0.28)');
      ug.addColorStop(0.55, 'rgba(255, 168, 198, 0.16)');
      ug.addColorStop(1, 'rgba(255, 224, 168, 0)');
      ctx.fillStyle = ug;
      ctx.fillRect(ux - uw * 0.5, yTop, uw, h);
      // Swirling translucent rising wind ribbons
      for (let r = 0; r < 3; r++) {
        ctx.strokeStyle = r === 1 ? 'rgba(255, 214, 168, 0.36)' : 'rgba(148, 250, 222, 0.34)';
        ctx.lineWidth = r === 1 ? 1.8 : 1.3;
        ctx.beginPath();
        for (let s = 0; s <= 12; s++) {
          const f = s / 12;
          const sy = yBot - f * h;
          const sx = ux + Math.sin(f * Math.PI * 3.5 - state.time * 5.2 + r * 2.1) * (uw * 0.34);
          if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      // Rising glowing sakura petals riding the updraft!
      for (let p = 0; p < 5; p++) {
        const pf = (state.time * 0.72 + p * 0.20) % 1;
        const py = yBot - pf * h;
        const px = ux + Math.cos(state.time * 3.6 + p * 1.9 + pf * 4) * (uw * 0.35);
        ctx.fillStyle = p % 2 === 0 ? 'rgba(255, 178, 206, 0.80)' : 'rgba(168, 255, 232, 0.75)';
        ctx.beginPath(); ctx.ellipse(px, py, 3.8, 1.9, state.time * 4 + p, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // Carved wind-shrine grate ring on the floor base
      ctx.save();
      ctx.fillStyle = '#2d2438'; ctx.strokeStyle = '#100714'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(ux - uw * 0.44, yBot - 5, uw * 0.88, 6, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8ef5d4'; ctx.fillRect(ux - uw * 0.36, yBot - 3.5, uw * 0.72, 2);
      ctx.restore();
    }

    for (const pad of (currentStage.jumpPads || [])) {
      const px = Math.round(pad.x), py = Math.round(pad.y);
      const bump = (pad.pulse || 0) * 6;
      const glow = 0.65 + Math.sin(state.time * 5 + px) * 0.25;
      ctx.save();
      // Luminous wind-vortex updraft filaments above Taiko spring drum
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const wg = ctx.createLinearGradient(px, py - 58, px, py - 8);
      wg.addColorStop(0, 'rgba(255, 224, 138, 0)'); wg.addColorStop(1, 'rgba(255, 118, 86, ' + (0.34 * glow) + ')');
      ctx.fillStyle = wg; ctx.fillRect(px - 22, py - 58, 44, 50);
      ctx.restore();
      // Carved lacquered Taiko Drum Frame
      ctx.fillStyle = '#3b121e'; ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(px - 28, py - 14 + bump * 0.4, 56, 14 - bump * 0.4, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8b654'; ctx.fillRect(px - 25, py - 12 + bump * 0.4, 50, 3);
      // Glowing crimson-gold resonant drum head
      ctx.fillStyle = '#ff4d6a'; ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(px, py - 14 + bump * 0.5, 25, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5d6'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▲', px, py - 24 - Math.sin(state.time * 6) * 3);
      ctx.restore();
    }
    // Bouncing Shattered Stone Debris Chunks!
    for (const db of stoneDebris) {
      const a = Math.min(1, db.life * 2.5);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(db.x, db.y);
      ctx.rotate(db.rot);
      ctx.fillStyle = db.col; ctx.strokeStyle = '#0e0714'; ctx.lineWidth = 1.0;
      ctx.fillRect(-db.sz * 0.5, -db.sz * 0.5, db.sz, db.sz * 0.8);
      ctx.strokeRect(-db.sz * 0.5, -db.sz * 0.5, db.sz, db.sz * 0.8);
      ctx.restore();
    }

    // Carved Edo Wooden Directional Signposts (和风古木路牌!)
    for (const sp of (st.signposts || [])) {
      const sx = Math.round(sp.x), sy = Math.round(sp.y);
      ctx.save();
      // Timber post & stone base
      ctx.fillStyle = '#3a1b16'; ctx.strokeStyle = '#12060a'; ctx.lineWidth = 1.4;
      ctx.fillRect(sx - 4, sy - 66, 8, 66); ctx.strokeRect(sx - 4, sy - 66, 8, 66);
      ctx.fillStyle = '#483e54'; ctx.fillRect(sx - 11, sy - 7, 22, 7); ctx.strokeRect(sx - 11, sy - 7, 22, 7);
      // Carved sign plaque with small pitched temple mini-roof
      const pw = 88, ph = sp.lines.length > 1 ? 34 : 22;
      ctx.fillStyle = '#4c221c'; ctx.beginPath(); ctx.roundRect(sx - pw * 0.5, sy - 64, pw, ph, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#241822';
      ctx.beginPath(); ctx.moveTo(sx - pw * 0.5 - 8, sy - 62); ctx.lineTo(sx, sy - 73); ctx.lineTo(sx + pw * 0.5 + 8, sy - 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a446'; ctx.fillRect(sx - pw * 0.5 + 2, sy - 62, pw - 4, 1.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe8b8'; ctx.font = '850 10.5px system-ui, sans-serif';
      ctx.fillText(sp.lines[0], sx, sy - 50);
      if (sp.lines[1]) {
        ctx.fillStyle = '#d8b4be'; ctx.font = '700 9px system-ui, sans-serif';
        ctx.fillText(sp.lines[1], sx, sy - 37);
      }
      ctx.restore();
    }

    for (const pl of PLATFORMS) {
      if (pl.x + pl.w < camLeft - 40 || pl.x > camRight + 40) continue;
      drawPalacePlatform(pl);
    }
  }

  function drawPalaceColumn(x, w, isLeftCol) {
    const cg = ctx.createLinearGradient(x, 0, x + w, 0);
    if (isLeftCol) {
      cg.addColorStop(0, '#2a0d16'); cg.addColorStop(0.65, '#6d1b28'); cg.addColorStop(0.92, '#9e2a38'); cg.addColorStop(1, '#1a0a14');
    } else {
      cg.addColorStop(0, '#1a0a14'); cg.addColorStop(0.10, '#9e2a38'); cg.addColorStop(0.35, '#6d1b28'); cg.addColorStop(1, '#2a0d16');
    }
    ctx.fillStyle = cg;
    ctx.fillRect(x, 0, w, H);
    for (const by of [96, 236, 376]) {
      ctx.fillStyle = '#291018'; ctx.fillRect(x, by, w, 12);
      ctx.fillStyle = '#d99a3e'; ctx.fillRect(x + 2, by + 2, w - 4, 3);
      ctx.fillStyle = '#ffe59c'; ctx.fillRect(x + 4, by + 2, w - 8, 1);
      ctx.fillStyle = '#a36420'; ctx.fillRect(x + 2, by + 8, w - 4, 2);
    }
  }

  function drawPalaceBridgeFloor() {
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    fg.addColorStop(0, '#363244');
    fg.addColorStop(0.20, '#221f30');
    fg.addColorStop(0.60, '#161422');
    fg.addColorStop(1, '#0d0b14');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

    // Moonlit top stone slab specular lip
    const topSpec = ctx.createLinearGradient(0, FLOOR_Y, W, FLOOR_Y);
    topSpec.addColorStop(0, '#5a4e64');
    topSpec.addColorStop(0.35, '#9e8ba3');
    topSpec.addColorStop(0.68, '#e3a588');
    topSpec.addColorStop(1, '#685970');
    ctx.fillStyle = topSpec;
    ctx.fillRect(WALL_L, FLOOR_Y, WALL_R - WALL_L, 3);

    ctx.strokeStyle = 'rgba(10, 8, 18, 0.75)';
    ctx.lineWidth = 1.5;
    for (let sx = WALL_L; sx < WALL_R; sx += 64) {
      ctx.beginPath(); ctx.moveTo(sx, FLOOR_Y + 3); ctx.lineTo(sx, H); ctx.stroke();
      ctx.strokeStyle = 'rgba(210, 175, 165, 0.10)';
      ctx.strokeRect(sx + 6, FLOOR_Y + 13, 52, 44);
      ctx.strokeStyle = 'rgba(10, 8, 18, 0.75)';
    }
    ctx.fillStyle = '#5c1826';
    ctx.fillRect(WALL_L, FLOOR_Y + 5, WALL_R - WALL_L, 5);
    ctx.fillStyle = '#cf913e';
    ctx.fillRect(WALL_L, FLOOR_Y + 9, WALL_R - WALL_L, 1.5);
  }

  function drawPalacePlatform(pl) {
    const { x, y, w } = pl;
    const style = pl.style || currentStage.platformStyle || 'palace';
    ctx.save();
    // Moving Elevator/Gantry Rail Track & Pulley Line so moving platforms feel grounded & readable!
    if (pl.moveAxis) {
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 174, 96, 0.28)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      if (pl.moveAxis === 'y') {
        const cx = x + w * 0.5;
        ctx.moveTo(cx, pl.baseY - pl.amp); ctx.lineTo(cx, pl.baseY + pl.amp + 10);
      } else {
        ctx.moveTo(pl.baseX - pl.amp + 12, y + 6); ctx.lineTo(pl.baseX + pl.amp + w - 12, y + 6);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#c89242';
      if (pl.moveAxis === 'y') {
        const cx = x + w * 0.5;
        ctx.beginPath(); ctx.arc(cx, pl.baseY - pl.amp, 3.5, 0, Math.PI * 2); ctx.arc(cx, pl.baseY + pl.amp + 10, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(6, 3, 12, 0.52)';
    ctx.fillRect(x + 4, y + 12, w - 8, 7);
    ctx.strokeStyle = '#14060c'; ctx.lineWidth = 1.6;

    if (style === 'crumble' || pl.crumble) {
      // Dead Cells / Hollow Knight Crumbling Ancient Timber Bridge!
      if (pl.crumbleState === 'broken') {
        const regFrac = 1 - Math.max(0, Math.min(1, (pl.crumbleT || 0) / 3.4));
        ctx.save();
        ctx.strokeStyle = 'rgba(126, 232, 255, ' + (0.25 + regFrac * 0.45) + ')';
        ctx.lineWidth = 1.8; ctx.setLineDash([6, 6]);
        ctx.strokeRect(x, y, w, 11);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(126, 232, 255, 0.28)';
        ctx.fillRect(x, y + 4, w * regFrac, 3);
        ctx.restore();
        ctx.restore();
        return;
      }
      const isShaking = pl.crumbleState === 'shaking';
      const jx = isShaking ? Math.sin(state.time * 75 + x) * 3.5 : 0;
      const jy = isShaking ? Math.cos(state.time * 65 + y) * 1.8 : 0;
      ctx.translate(jx, jy);
      const cg = ctx.createLinearGradient(0, y, 0, y + 12);
      cg.addColorStop(0, isShaking ? '#a84e32' : '#784830');
      cg.addColorStop(0.55, isShaking ? '#6c241c' : '#4a281a');
      cg.addColorStop(1, '#200e10');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.roundRect(x - 2, y, w + 4, 12, 2); ctx.fill(); ctx.stroke();
      // Jagged stress fracture cracks glowing amber-red when trembling!
      ctx.strokeStyle = isShaking ? '#ffe38a' : '#18080c'; ctx.lineWidth = isShaking ? 2.0 : 1.4;
      for (let cx = x + 22; cx < x + w - 16; cx += 34) {
        ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx + 4, y + 6); ctx.lineTo(cx - 2, y + 12); ctx.stroke();
      }
      ctx.fillStyle = isShaking ? '#ff6432' : '#d9a446';
      ctx.fillRect(x + 2, y + 1, w - 4, 2);
      ctx.restore();
      return;
    }

    if (style === 'attic') {
      // Zone 2: Heavy 2nd-story wooden palace gallery floor with carved crimson railing & support joists!
      ctx.fillStyle = 'rgba(20, 6, 14, 0.45)';
      ctx.fillRect(x, y - 34, w, 34);
      ctx.strokeStyle = '#6e1628'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + w, y - 30); ctx.moveTo(x, y - 16); ctx.lineTo(x + w, y - 16); ctx.stroke();
      for (let rx = x + 14; rx < x + w; rx += 46) {
        ctx.fillStyle = '#5e1422'; ctx.fillRect(rx - 2, y - 32, 4, 32);
      }
      ctx.strokeStyle = '#14060c'; ctx.lineWidth = 1.6;
      const ag = ctx.createLinearGradient(0, y, 0, y + 16);
      ag.addColorStop(0, '#78222e'); ag.addColorStop(0.5, '#46121c'); ag.addColorStop(1, '#20080e');
      ctx.fillStyle = ag; ctx.fillRect(x - 4, y, w + 8, 15); ctx.strokeRect(x - 4, y, w + 8, 15);
      ctx.fillStyle = '#e6b256'; ctx.fillRect(x - 2, y + 1, w + 4, 2);
      ctx.restore();
      return;
    }

    if (style === 'cellar') {
      // AAA Hanging Dungeon Timber Catwalk with Interlocking Iron Chains, Moss & Forged Iron Brackets!
      for (const cx of [x + 14, x + w - 14]) {
        for (let cy = y - 136, idx = 0; cy < y; cy += 10, idx++) {
          ctx.strokeStyle = '#0e0712'; ctx.lineWidth = 4.0;
          ctx.beginPath(); ctx.ellipse(cx, cy, idx % 2 === 0 ? 3.2 : 1.8, 5.2, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#7c708a'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(cx, cy, idx % 2 === 0 ? 3.2 : 1.8, 5.2, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.strokeStyle = '#12070e'; ctx.lineWidth = 1.6;
      const cg = ctx.createLinearGradient(0, y, 0, y + 14);
      cg.addColorStop(0, '#6a4438'); cg.addColorStop(0.55, '#3b211f'); cg.addColorStop(1, '#1a0c12');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(x - 6, y, w + 12, 13, 3); ctx.fill(); ctx.stroke();
      // Plank seams & iron strap bands
      ctx.fillStyle = '#2a2232';
      for (const bx of [x + 10, x + w - 18]) {
        ctx.fillRect(bx, y - 1, 8, 15); ctx.strokeRect(bx, y - 1, 8, 15);
      }
      ctx.fillStyle = 'rgba(220, 174, 154, 0.44)'; ctx.fillRect(x - 2, y + 1.2, w + 4, 1.8);
      ctx.restore();
      return;
    }

    if (style === 'bamboo') {
      // Stage 2: Lashed dark-jade bamboo bridge platform with fluttering red ofuda talismans!
      const bg = ctx.createLinearGradient(0, y, 0, y + 12);
      bg.addColorStop(0, '#446354'); bg.addColorStop(0.55, '#263d34'); bg.addColorStop(1, '#14211e');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.roundRect(x - 6, y, w + 12, 11, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(150, 212, 176, 0.45)'; ctx.fillRect(x, y + 1.5, w, 1.8);
      // Bamboo nodes & hemp rope ties
      ctx.fillStyle = '#9c7848';
      for (let bx = x + 18; bx < x + w - 12; bx += 42) {
        ctx.fillRect(bx, y - 1, 6, 13); ctx.strokeRect(bx, y - 1, 6, 13);
      }
      const sw = Math.sin(state.time * 3.8 + x) * 3.5;
      for (const tx of [x + 12, x + w - 16]) {
        ctx.fillStyle = '#c92638';
        ctx.beginPath();
        ctx.moveTo(tx, y + 10); ctx.lineTo(tx + 7, y + 10);
        ctx.lineTo(tx + 7 + sw, y + 29); ctx.lineTo(tx + sw, y + 27);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f5e4c8'; ctx.fillRect(tx + 2.5 + sw * 0.4, y + 14, 2, 9);
      }
      ctx.restore();
      return;
    }

    if (style === 'clocktower') {
      // AAA Gothic-Clockwork Forged Bronze Truss Bridge with Arched Iron Brackets, Gear Pulleys & Carved Stone-Iron Deck!
      if (pl.moveAxis) {
        for (const gx of [x + 26, x + w - 26]) {
          ctx.save();
          ctx.translate(gx, y + 18);
          ctx.rotate(state.time * (pl.moveAxis === 'y' ? 2.4 : 1.8) * (gx > x + w * 0.5 ? -1 : 1));
          ctx.fillStyle = '#6e4a22'; ctx.strokeStyle = '#1c0f0a'; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (let k = 0; k < 6; k++) {
            ctx.rotate(Math.PI / 3);
            ctx.fillRect(-2, -14, 4, 4.5);
          }
          ctx.fillStyle = '#e0b05c'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      // Sculpted wrought-iron arched support corbels underneath bridge deck
      ctx.fillStyle = '#24192e'; ctx.strokeStyle = '#0e0714'; ctx.lineWidth = 1.4;
      for (const side of [0, 1]) {
        const bx = side === 0 ? x + 8 : x + w - 24;
        ctx.beginPath();
        ctx.moveTo(bx, y + 13); ctx.lineTo(bx + 16, y + 13);
        ctx.quadraticCurveTo(bx + (side === 0 ? 12 : 4), y + 22, bx + (side === 0 ? 2 : 14), y + 27);
        ctx.lineTo(bx + (side === 0 ? 0 : 16), y + 27);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // Lower recessed forged-iron girder truss beam
      ctx.fillStyle = '#1c1326';
      ctx.fillRect(x + 4, y + 11, w - 8, 7); ctx.strokeRect(x + 4, y + 11, w - 8, 7);
      ctx.strokeStyle = 'rgba(176, 128, 66, 0.35)'; ctx.lineWidth = 1.2;
      for (let tx = x + 12; tx < x + w - 24; tx += 22) {
        ctx.beginPath(); ctx.moveTo(tx, y + 11); ctx.lineTo(tx + 11, y + 18); ctx.lineTo(tx + 22, y + 11); ctx.stroke();
      }
      // Heavy riveted oxidized-bronze & slate upper deck slab
      ctx.strokeStyle = '#100714'; ctx.lineWidth = 1.6;
      const cg = ctx.createLinearGradient(0, y, 0, y + 13);
      cg.addColorStop(0, '#785a38'); cg.addColorStop(0.35, '#46312a'); cg.addColorStop(1, '#1f1422');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(x - 10, y); ctx.lineTo(x + w + 10, y);
      ctx.lineTo(x + w + 3, y + 12); ctx.lineTo(x - 3, y + 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Carved stone-slate deck highlight & hammered bronze end caps
      ctx.fillStyle = 'rgba(226, 198, 255, 0.34)'; ctx.fillRect(x - 6, y + 1, w + 12, 2);
      ctx.fillStyle = '#b6843c';
      ctx.fillRect(x - 8, y + 1, 10, 10); ctx.strokeRect(x - 8, y + 1, 10, 10);
      ctx.fillRect(x + w - 2, y + 1, 10, 10); ctx.strokeRect(x + w - 2, y + 1, 10, 10);
      ctx.fillStyle = '#e8c06e';
      for (let rx = x + 16; rx < x + w - 12; rx += 32) {
        ctx.beginPath(); ctx.arc(rx, y + 6.5, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (style === 'dragon_jade') {
      // Chapter 2: 古海青玉黑金龙鳞梁 + 悬垂紫珠穗
      const jg = ctx.createLinearGradient(0, y, 0, y + 14);
      jg.addColorStop(0, '#44b8b4'); jg.addColorStop(0.5, '#1d4d5e'); jg.addColorStop(1, '#0e1e30');
      ctx.fillStyle = jg; ctx.strokeStyle = '#090e1c'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 2); ctx.lineTo(x + w + 10, y - 2);
      ctx.lineTo(x + w + 4, y + 12); ctx.lineTo(x - 4, y + 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8aa54'; ctx.fillRect(x - 2, y + 1, w + 4, 2);
      ctx.fillStyle = 'rgba(130, 248, 255, 0.38)'; ctx.fillRect(x + 6, y + 5, w - 12, 2);
      // Corner dragon pearl tassels
      ctx.strokeStyle = '#9c52ff'; ctx.lineWidth = 1.8;
      for (const tx of [x + 10, x + w - 10]) {
        ctx.beginPath(); ctx.moveTo(tx, y + 12); ctx.lineTo(tx, y + 21); ctx.stroke();
        ctx.fillStyle = '#6cf0ff'; ctx.beginPath(); ctx.arc(tx, y + 22, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (style === 'dragon_coral') {
      // Chapter 2: 暗紫深渊珊瑚 + 幽青荧光礁檐
      const cg = ctx.createLinearGradient(0, y, 0, y + 14);
      cg.addColorStop(0, '#8842a8'); cg.addColorStop(0.55, '#3b195a'); cg.addColorStop(1, '#1a0a2e');
      ctx.fillStyle = cg; ctx.strokeStyle = '#0d051a'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 8, y); ctx.lineTo(x + w + 8, y);
      ctx.lineTo(x + w + 2, y + 11);
      for (let rx = x + w - 18; rx > x + 8; rx -= 26) {
        ctx.lineTo(rx, y + 16 + ((rx * 7) % 5));
        ctx.lineTo(rx - 12, y + 10);
      }
      ctx.lineTo(x - 2, y + 11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(116, 246, 255, 0.72)'; ctx.fillRect(x + 2, y + 1, w - 4, 2);
      ctx.restore();
      return;
    }

    if (style === 'dragon_throne') {
      // Chapter 2: 裂纹黑曜金龙纹御道 + 紫渊灵脉暗光
      const tg = ctx.createLinearGradient(0, y, 0, y + 16);
      tg.addColorStop(0, '#5a2d88'); tg.addColorStop(0.45, '#26143c'); tg.addColorStop(1, '#0d0618');
      ctx.fillStyle = tg; ctx.strokeStyle = '#080310'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 4); ctx.quadraticCurveTo(x - 4, y + 1, x, y);
      ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x + w + 4, y + 1, x + w + 16, y - 4);
      ctx.lineTo(x + w + 6, y + 13); ctx.lineTo(x - 6, y + 13); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e6b858'; ctx.fillRect(x - 2, y + 1, w + 4, 2.2);
      ctx.fillStyle = 'rgba(208, 92, 255, 0.65)'; ctx.fillRect(x + 8, y + 9, w - 16, 2.5);
      ctx.restore();
      return;
    }

    if (style === 'tenshu') {
      // Stage 4: Black-slate Tenshu castle roof eave with gilded shachihoko finials!
      const tg = ctx.createLinearGradient(0, y, 0, y + 14);
      tg.addColorStop(0, '#464358'); tg.addColorStop(0.55, '#252232'); tg.addColorStop(1, '#120e1a');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 5); ctx.quadraticCurveTo(x - 4, y + 1, x, y);
      ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x + w + 4, y + 1, x + w + 16, y - 5);
      ctx.lineTo(x + w + 6, y + 11); ctx.lineTo(x - 6, y + 11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a446'; ctx.fillRect(x - 2, y + 1, w + 4, 2);
      ctx.fillStyle = '#9e1c34'; ctx.fillRect(x + 4, y + 8, w - 8, 4);
      ctx.restore();
      return;
    }

    // Stage 1: Carved aged-vermilion lacquered Palace eave beam with traditional Dougong corbel brackets & crimson tassels!
    // Ornate carved wooden corbel brackets beneath left & right ends
    ctx.fillStyle = '#3a0e18'; ctx.strokeStyle = '#14050b'; ctx.lineWidth = 1.4;
    for (const bx of [x + 14, x + w - 26]) {
      ctx.beginPath();
      ctx.moveTo(bx, y + 11); ctx.lineTo(bx + 12, y + 11);
      ctx.lineTo(bx + 9, y + 23); ctx.lineTo(bx + 3, y + 23); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c89444'; ctx.fillRect(bx + 2, y + 14, 8, 2);
      ctx.fillStyle = '#3a0e18';
    }
    ctx.fillStyle = '#240c14';
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 2); ctx.lineTo(x + w + 6, y + 2);
    ctx.lineTo(x + w - 4, y + 14); ctx.lineTo(x + 4, y + 14); ctx.closePath();
    ctx.fill(); ctx.stroke();

    const bg = ctx.createLinearGradient(0, y, 0, y + 10);
    bg.addColorStop(0, '#8f2232'); bg.addColorStop(0.55, '#5e1320'); bg.addColorStop(1, '#360a14');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 2); ctx.quadraticCurveTo(x - 4, y + 1, x, y);
    ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x + w + 4, y + 1, x + w + 12, y - 2);
    ctx.lineTo(x + w + 6, y + 7); ctx.lineTo(x - 6, y + 7); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(226, 174, 96, 0.72)'; ctx.fillRect(x - 2, y + 1, w + 4, 1.8);
    ctx.fillStyle = '#9c682b'; ctx.fillRect(x + 6, y + 7, 10, 4); ctx.fillRect(x + w - 16, y + 7, 10, 4);

    const sw = Math.sin(state.time * 3.1 + x) * 2.2;
    for (const tx of [x - 4, x + w + 4]) {
      ctx.strokeStyle = '#9e1c34'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(tx, y + 6); ctx.quadraticCurveTo(tx + sw * 0.5, y + 14, tx + sw, y + 21); ctx.stroke();
      ctx.fillStyle = '#d9a452'; ctx.beginPath(); ctx.arc(tx, y + 8, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // AAA Room Architectural Ceiling Framing (Dark Timber Rafters / Gothic Stone Vaults & Hanging Cages / Bamboo Canopy!)
  function drawRoomCeilingFraming(st, camLeft, camRight, bKey) {
    const topY = Math.min(0, state.camY - H * 0.5);
    const t = state.time;
    ctx.save();
    if (bKey === 'clocktower' || bKey === 'crypt' || bKey === 'vault') {
      // Gothic-Edo Overhead Stone Arch Cornice + Swaying Rusted Iron Chains & Dungeon Cages!
      const cg = ctx.createLinearGradient(0, topY, 0, topY + 58);
      cg.addColorStop(0, 'rgba(8, 4, 16, 0.88)'); cg.addColorStop(1, 'rgba(8, 4, 16, 0)');
      ctx.fillStyle = cg; ctx.fillRect(camLeft, topY, camRight - camLeft, 58);
      const step = 320;
      const startX = Math.floor(camLeft / step) * step;
      for (let ax = startX; ax <= camRight + step; ax += step) {
        if (ax < 80 || ax > WORLD_W - 80) continue;
        // Arched stone vault rib silhouette framing top of chamber
        ctx.strokeStyle = 'rgba(28, 18, 40, 0.86)'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(ax + step * 0.5, topY + 18, step * 0.5, 0, Math.PI); ctx.stroke();
        ctx.strokeStyle = 'rgba(138, 96, 174, 0.20)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(ax + step * 0.5, topY + 22, step * 0.5 - 4, 0.08, Math.PI - 0.08); ctx.stroke();

        // Hanging swaying iron dungeon cage on alternating bays (pure atmospheric depth, zero gameplay collision!)
        const hash = Math.abs(Math.sin(ax * 0.017) * 1000) | 0;
        const sw = Math.sin(t * 1.4 + ax * 0.01) * 5;
        if (hash % 2 === 0) {
          const cx = ax + 88;
          const cy = topY + 78 + (hash % 28);
          ctx.strokeStyle = 'rgba(98, 86, 118, 0.62)'; ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(cx, topY); ctx.quadraticCurveTo(cx + sw * 0.5, (topY + cy) * 0.5, cx + sw, cy); ctx.stroke();
          // Wrought-iron hanging gibbet cage silhouette
          ctx.save();
          ctx.translate(cx + sw, cy); ctx.rotate(sw * 0.015);
          ctx.fillStyle = 'rgba(16, 10, 26, 0.72)'; ctx.strokeStyle = 'rgba(84, 70, 104, 0.72)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(-14, 0, 28, 38, [8, 8, 2, 2]); ctx.fill(); ctx.stroke();
          for (const bx of [-7, 0, 7]) {
            ctx.beginPath(); ctx.moveTo(bx, 1); ctx.lineTo(bx, 37); ctx.stroke();
          }
          ctx.beginPath(); ctx.moveTo(-14, 16); ctx.lineTo(14, 16); ctx.stroke();
          // Faint eerie violet wisp inside cage
          ctx.fillStyle = 'rgba(168, 108, 255, ' + (0.28 + 0.16 * Math.sin(t * 3 + ax)).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(0, 24, 5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // Periodic subterranean ceiling water droplet falling down to floor!
        const dropPhase = (t * 0.55 + (hash % 10) * 0.13) % 1;
        const dx = ax + 190;
        const fy = getFloorY(dx);
        const dy = topY + 12 + dropPhase * dropPhase * (fy - topY - 12);
        if (dropPhase < 0.92) {
          ctx.fillStyle = 'rgba(162, 224, 255, 0.52)';
          ctx.beginPath(); ctx.ellipse(dx, dy, 1.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          const sp = (dropPhase - 0.92) / 0.08;
          ctx.strokeStyle = 'rgba(176, 232, 255, ' + ((1 - sp) * 0.55).toFixed(2) + ')'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(dx, fy - 1, 3 + sp * 14, 1 + sp * 3, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
    } else if (bKey === 'bamboo') {
      // Overhanging Moonlit Dark-Jade Bamboo Canopy Fronds & Fluttering Paper Talismans!
      const step = 280;
      for (let bx = Math.floor(camLeft / step) * step; bx <= camRight + step; bx += step) {
        const sw = Math.sin(t * 1.9 + bx * 0.015) * 6;
        ctx.fillStyle = 'rgba(10, 24, 18, 0.72)';
        ctx.beginPath();
        ctx.moveTo(bx - 40, topY);
        ctx.quadraticCurveTo(bx + 20 + sw, topY + 46, bx + 94 + sw * 1.2, topY + 34);
        ctx.quadraticCurveTo(bx + 36 + sw * 0.5, topY + 18, bx + 18, topY);
        ctx.closePath(); ctx.fill();
        // Slender bamboo leaves silhouetted against blood-moon mist
        ctx.fillStyle = 'rgba(20, 48, 36, 0.78)';
        for (let k = 0; k < 3; k++) {
          const lx = bx + 26 + k * 24 + sw * (0.6 + k * 0.2), ly = topY + 24 + k * 8;
          ctx.beginPath(); ctx.ellipse(lx, ly, 16, 3.2, 0.35 + k * 0.14, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (bKey !== 'tenshu') {
      // Carved Dark-Cedar Palace Ceiling Beam & Subtle Gilded Rafter Brackets framing top of chamber!
      const beamG = ctx.createLinearGradient(0, topY, 0, topY + 24);
      beamG.addColorStop(0, '#14060c'); beamG.addColorStop(0.65, '#2b0e18'); beamG.addColorStop(1, 'rgba(16, 6, 12, 0)');
      ctx.fillStyle = beamG; ctx.fillRect(camLeft, topY, camRight - camLeft, 24);
      ctx.fillStyle = 'rgba(224, 174, 88, 0.30)';
      ctx.fillRect(camLeft, topY + 13, camRight - camLeft, 1.5);
      for (let rx = Math.floor(camLeft / 180) * 180; rx <= camRight + 180; rx += 180) {
        ctx.fillStyle = '#240b14'; ctx.strokeStyle = '#0e0409'; ctx.lineWidth = 1.2;
        ctx.fillRect(rx - 8, topY, 16, 22); ctx.strokeRect(rx - 8, topY, 16, 22);
        ctx.fillStyle = '#c89242'; ctx.fillRect(rx - 6, topY + 16, 12, 2.5);
      }
    }
    ctx.restore();
  }

  // AAA Biome Environmental Storytelling Floor/Midground Set-Pieces (Jizo Statues, Candle Clusters, Weapon Racks & Tattered Banners!)
  function drawRoomStorytellingProps(st, camLeft, camRight, bKey) {
    const t = state.time;
    const spacing = bKey === 'tenshu' ? 380 : 340;
    const startX = Math.max(180, Math.floor(camLeft / spacing) * spacing + 140);
    const endX = Math.min(WORLD_W - 180, camRight + spacing);
    ctx.save();
    for (let px = startX; px <= endX; px += spacing) {
      const fy = getFloorY(px);
      // Avoid crowding directly behind doors/shops/interactables
      let crowded = false;
      for (const it of (st.interactables || [])) { if (Math.abs(it.x - px) < 95) { crowded = true; break; } }
      if (!crowded) for (const sh of (st.shops || [])) { if (Math.abs(sh.x - px) < 115) { crowded = true; break; } }
      if (!crowded) for (const d of (st.doors || [])) { if (Math.abs(d.x - px) < 90) { crowded = true; break; } }
      if (crowded) continue;

      const variant = Math.abs(Math.floor(Math.sin(px * 0.031 + st.worldW) * 100)) % 3;
      const flk = Math.sin(t * 9.5 + px) * 1.1;

      if (bKey === 'bamboo') {
        if (variant !== 2) {
          // Weathered Mossy Stone Jizo Statue with Faded Crimson Bib (古苔红兜石地藏 — classic Sekiro/Muramasa mood!)
          ctx.fillStyle = 'rgba(4, 2, 10, 0.42)'; ctx.beginPath(); ctx.ellipse(px, fy + 1, 20, 4.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#0e0b14'; ctx.lineWidth = 1.4;
          ctx.fillStyle = '#484d58';
          ctx.beginPath(); ctx.roundRect(px - 17, fy - 7, 34, 7, 2); ctx.fill(); ctx.stroke();
          // Cloaked stone torso & rounded head
          const jg = ctx.createLinearGradient(px - 12, fy - 48, px + 12, fy - 7);
          jg.addColorStop(0, '#6e7682'); jg.addColorStop(0.6, '#404652'); jg.addColorStop(1, '#232832');
          ctx.fillStyle = jg;
          ctx.beginPath(); ctx.moveTo(px - 12, fy - 7); ctx.quadraticCurveTo(px - 13, fy - 34, px - 6, fy - 38);
          ctx.lineTo(px + 6, fy - 38); ctx.quadraticCurveTo(px + 13, fy - 34, px + 12, fy - 7); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(px, fy - 44, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Faded crimson cloth bib (Yodarekake) & moss patch
          ctx.fillStyle = '#a21e34';
          ctx.beginPath(); ctx.moveTo(px - 7, fy - 37); ctx.lineTo(px + 7, fy - 37); ctx.quadraticCurveTo(px, fy - 24, px - 7, fy - 37); ctx.fill();
          ctx.fillStyle = '#3c6e46'; ctx.beginPath(); ctx.ellipse(px - 6, fy - 50, 5, 2.5, -0.3, 0, Math.PI * 2); ctx.fill();
          // Tiny flickering offering candle beside Jizo
          ctx.fillStyle = '#e8dcc4'; ctx.fillRect(px + 15, fy - 13, 3.5, 7);
          ctx.fillStyle = '#ffe082'; ctx.beginPath(); ctx.arc(px + 16.8, fy - 15.5 + flk * 0.5, 2.4, 0, Math.PI * 2); ctx.fill();
        } else {
          // Mossy Stone Toro Garden Lantern (古石灯笼)
          ctx.fillStyle = '#484d58'; ctx.strokeStyle = '#0e0b14'; ctx.lineWidth = 1.4;
          ctx.fillRect(px - 12, fy - 7, 24, 7); ctx.strokeRect(px - 12, fy - 7, 24, 7);
          ctx.fillRect(px - 5, fy - 36, 10, 29); ctx.strokeRect(px - 5, fy - 36, 10, 29);
          ctx.fillRect(px - 11, fy - 50, 22, 14); ctx.strokeRect(px - 11, fy - 50, 22, 14);
          ctx.fillStyle = '#ffe292'; ctx.fillRect(px - 5, fy - 46, 10, 7);
          ctx.fillStyle = '#383e48';
          ctx.beginPath(); ctx.moveTo(px - 18, fy - 49); ctx.quadraticCurveTo(px, fy - 62, px + 18, fy - 49); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else if (bKey === 'clocktower' || bKey === 'crypt' || bKey === 'vault') {
        // Flickering Gothic-Edo Wax Candle Cluster on Dripping Wax Stone Slab (地宫摇曳白蜡烛阵 — Castlevania/Blasphemous vibe!)
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const cg = ctx.createRadialGradient(px, fy - 18, 2, px, fy - 18, 42);
        cg.addColorStop(0, 'rgba(255, 206, 118, 0.34)'); cg.addColorStop(1, 'rgba(255, 118, 42, 0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(px, fy - 18, 42, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#2d243a'; ctx.strokeStyle = '#0e0716'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(px - 18, fy - 5, 36, 5, 2); ctx.fill(); ctx.stroke();
        const candles = [[-10, 14], [-2, 22], [6, 11], [12, 17]];
        for (let i = 0; i < candles.length; i++) {
          const [ox, ch] = candles[i];
          ctx.fillStyle = '#ddd0bc'; ctx.fillRect(px + ox - 2, fy - 5 - ch, 4.2, ch); ctx.strokeRect(px + ox - 2, fy - 5 - ch, 4.2, ch);
          const f2 = Math.sin(t * 11 + px + i * 2.1) * 1.1;
          ctx.fillStyle = '#ff9838'; ctx.beginPath(); ctx.ellipse(px + ox, fy - 8 - ch + f2 * 0.4, 2.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff9d6'; ctx.beginPath(); ctx.arc(px + ox, fy - 7 - ch, 1.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (bKey === 'tenshu') {
        // Windswept Tattered Blood-Moon Samurai Battle Standard (天守阁残破战旗!)
        const sw = Math.sin(t * 4.8 + px * 0.02) * 8;
        ctx.strokeStyle = '#14060c'; ctx.lineWidth = 1.5;
        ctx.fillStyle = '#3d221c'; ctx.fillRect(px - 2.5, fy - 88, 5, 88); ctx.strokeRect(px - 2.5, fy - 88, 5, 88);
        ctx.fillStyle = '#e0ac4c'; ctx.beginPath(); ctx.arc(px, fy - 90, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7e1228';
        ctx.beginPath();
        ctx.moveTo(px + 2, fy - 84);
        ctx.quadraticCurveTo(px + 22, fy - 82 + sw * 0.3, px + 36 + sw, fy - 74 + sw * 0.5);
        ctx.lineTo(px + 26 + sw * 0.7, fy - 62 + sw * 0.3);
        ctx.lineTo(px + 34 + sw * 0.9, fy - 50 + sw * 0.4);
        ctx.quadraticCurveTo(px + 16, fy - 54, px + 2, fy - 52);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(px + 14 + sw * 0.25, fy - 68 + sw * 0.15, 5.5, 0, Math.PI * 2); ctx.stroke();
      } else {
        // Palace / Workshop / Tower: Carved Lacquered Katana Weapon Rack OR Tall Temple Standing Lantern (朱漆刀架 / 奉纳烛台!)
        if (variant === 0) {
          // Carved Edo Lacquered Katana Stand (太刀架)
          ctx.fillStyle = 'rgba(4,2,10,0.40)'; ctx.beginPath(); ctx.ellipse(px, fy + 1, 24, 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#5c1220'; ctx.strokeStyle = '#12050a'; ctx.lineWidth = 1.4;
          ctx.fillRect(px - 22, fy - 6, 44, 6); ctx.strokeRect(px - 22, fy - 6, 44, 6);
          ctx.fillRect(px - 15, fy - 42, 4.5, 36); ctx.strokeRect(px - 15, fy - 42, 4.5, 36);
          ctx.fillRect(px + 10.5, fy - 42, 4.5, 36); ctx.strokeRect(px + 10.5, fy - 42, 4.5, 36);
          // Resting twin curved ceremonial katanas on rack
          ctx.strokeStyle = '#1e1018'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(px - 24, fy - 34); ctx.quadraticCurveTo(px, fy - 31, px + 24, fy - 36); ctx.stroke();
          ctx.strokeStyle = '#9c1a32'; ctx.lineWidth = 2.0; ctx.stroke();
          ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(px - 20, fy - 22); ctx.quadraticCurveTo(px, fy - 19, px + 20, fy - 24); ctx.stroke();
        } else {
          // Tall Lacquered Temple Floor Andon Lantern (朱漆行灯)
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const ag = ctx.createRadialGradient(px, fy - 42, 3, px, fy - 42, 44);
          ag.addColorStop(0, 'rgba(255, 206, 124, 0.32)'); ag.addColorStop(1, 'rgba(255, 118, 42, 0)');
          ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(px, fy - 42, 44, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#3d121c'; ctx.strokeStyle = '#12050a'; ctx.lineWidth = 1.4;
          ctx.fillRect(px - 13, fy - 6, 26, 6); ctx.strokeRect(px - 13, fy - 6, 26, 6);
          ctx.fillRect(px - 3, fy - 32, 6, 26); ctx.strokeRect(px - 3, fy - 32, 6, 26);
          // Glowing washi paper lantern box
          ctx.fillStyle = '#ffe8a8'; ctx.fillRect(px - 9, fy - 54, 18, 22); ctx.strokeRect(px - 9, fy - 54, 18, 22);
          ctx.fillStyle = 'rgba(255, 148, 64, 0.55)'; ctx.beginPath(); ctx.arc(px, fy - 43 + flk * 0.4, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#241828';
          ctx.beginPath(); ctx.moveTo(px - 15, fy - 53); ctx.quadraticCurveTo(px, fy - 63, px + 15, fy - 53); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function drawStudioBackdrop() {
    ctx.fillStyle = '#14101c';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255, 217, 130, 0.06)';
    for (let x = 0; x < W; x += 28) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 28) ctx.fillRect(0, y, W, 1);
    ctx.fillStyle = '#2b1d33';
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.fillStyle = '#ff6278';
    ctx.fillRect(0, FLOOR_Y, W, 2);
    if (state.mode === 'showcase' && state.showcaseAct === 'wall') {
      ctx.fillStyle = '#2b1d33'; ctx.fillRect(WALL_R, 0, W - WALL_R, H);
      ctx.fillStyle = '#ffd982'; ctx.fillRect(WALL_R, 0, 2, FLOOR_Y);
    }
  }

  function drawDummy() {
    if (state.backdrop === 'studio' && state.mode === 'showcase') return;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.ellipse(dummy.x, dummy.y + 1, 28, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(Math.round(dummy.x), Math.round(dummy.y));
    ctx.rotate(dummy.wobble * 0.042);

    const flash = dummy.flash > 0.15;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2b121c'; ctx.lineWidth = 1.35;

    ctx.fillStyle = flash ? '#fff6eb' : '#4a261f';
    ctx.beginPath(); ctx.roundRect(-24, -8, 48, 8, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#63342a';
    ctx.beginPath(); ctx.roundRect(-6, -102, 12, 96, 4); ctx.fill(); ctx.stroke();

    ctx.fillStyle = flash ? '#ffffff' : '#733f31';
    ctx.beginPath(); ctx.roundRect(-32, -78, 64, 11, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#ffe48f' : '#a81c36';
    ctx.fillRect(-27, -78, 7, 11); ctx.fillRect(20, -78, 7, 11);

    ctx.fillStyle = flash ? '#ffffff' : '#c99b5b';
    ctx.beginPath(); ctx.roundRect(-17, -88, 34, 50, 7); ctx.fill(); ctx.stroke();
    const ag = ctx.createLinearGradient(-16, -84, 16, -42);
    ag.addColorStop(0, flash ? '#ffffff' : '#b81d38'); ag.addColorStop(1, flash ? '#ffe8a8' : '#5e0c1e');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.roundRect(-19, -85, 38, 42, 6); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = flash ? '#ffffff' : '#e6a844'; ctx.lineWidth = 1.5;
    for (let ly = -74; ly <= -52; ly += 11) {
      ctx.beginPath(); ctx.moveTo(-17, ly); ctx.lineTo(17, ly); ctx.stroke();
    }
    ctx.fillStyle = '#ffe596';
    ctx.beginPath();
    ctx.moveTo(0, -68); ctx.lineTo(-8, -74); ctx.lineTo(-5, -63);
    ctx.lineTo(0, -65); ctx.lineTo(5, -63); ctx.lineTo(8, -74); ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#2b121c'; ctx.lineWidth = 1.35;
    ctx.fillStyle = flash ? '#ffffff' : '#f4e0c8';
    ctx.beginPath(); ctx.ellipse(0, -104, 14, 14.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#ffe38a' : '#c91b39';
    ctx.fillRect(-14, -112, 28, 5.5); ctx.strokeRect(-14, -112, 28, 5.5);
    ctx.fillStyle = '#1a0a14';
    ctx.beginPath(); ctx.moveTo(-8, -104); ctx.lineTo(-3, -101); ctx.lineTo(-8, -100); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -104); ctx.lineTo(3, -101); ctx.lineTo(8, -100); ctx.fill();
    ctx.fillStyle = '#d92341';
    ctx.beginPath(); ctx.arc(0, -107, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawTurret() {
    if (!state.turretOn || state.mode !== 'play') return;
    const x = Math.round(turret.x), y = Math.round(turret.y);
    const f = turret.flash > 0.15;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.ellipse(x, FLOOR_Y + 1, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b121c'; ctx.lineWidth = 1.35;

    ctx.fillStyle = f ? '#ffffff' : '#2d293d';
    ctx.beginPath();
    ctx.moveTo(x - 16, FLOOR_Y); ctx.lineTo(x - 11, y + 18);
    ctx.lineTo(x + 11, y + 18); ctx.lineTo(x + 16, FLOOR_Y); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = f ? '#ffe48f' : '#c98830';
    ctx.beginPath(); ctx.roundRect(x - 16, y + 10, 32, 9, 4); ctx.fill(); ctx.stroke();

    const lg = ctx.createRadialGradient(x - 3, y - 4, 3, x, y - 4, 22);
    lg.addColorStop(0, turret.warn > 0 ? '#fffbe0' : '#ff99a8');
    lg.addColorStop(0.5, f ? '#ffffff' : '#d62242');
    lg.addColorStop(1, '#570c1d');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.roundRect(x - 14, y - 20, 28, 30, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = f ? '#ffe38a' : '#4a1b24';
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 18); ctx.quadraticCurveTo(x, y - 31, x + 22, y - 18);
    ctx.lineTo(x + 16, y - 14); ctx.lineTo(x - 16, y - 14); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#e8a842';
    ctx.beginPath(); ctx.roundRect(x - 22, y - 9, 9, 13, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 82, 108, 0.32)';
    ctx.beginPath(); ctx.arc(x - 4, y - 4, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = turret.warn > 0 ? '#ffffff' : '#ffe38a';
    ctx.beginPath(); ctx.arc(x - 4, y - 4, 7, 0, Math.PI * 2); ctx.fill();

    if (turret.warn > 0) {
      const bob = Math.sin(state.time * 42) * 3;
      ctx.fillStyle = 'rgba(255, 227, 71, 0.28)';
      ctx.beginPath(); ctx.roundRect(x - 11, y - 66 + bob, 22, 38, 6); ctx.fill();
      ctx.fillStyle = '#1a0a14';
      ctx.beginPath(); ctx.roundRect(x - 7, y - 62 + bob, 14, 30, 4); ctx.fill();
      ctx.fillStyle = '#ffe552';
      ctx.beginPath(); ctx.roundRect(x - 3.5, y - 58 + bob, 7, 16, 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 37 + bob, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawProjectiles() {
    // Biome-specific projectiles: War Arrows (Palace), Jade Poison Kunai (Bamboo Shinobi), Violet Soul Wisps (Crypt Bell Wraith)!
    for (const pr of projectiles) {
      const ang = Math.atan2(pr.vy, pr.vx);
      const isKunai = pr.kind === 'kunai' && !pr.reflected;
      const isWisp = pr.kind === 'wisp' && !pr.reflected;
      const isWind = pr.kind === 'windBlade' && !pr.reflected;
      const colMain = pr.reflected ? '#ffe38a' : (isWind ? '#7ef0dc' : (isKunai ? '#58e69a' : (isWisp ? '#c472ff' : '#ff3254')));
      const colGlow = pr.reflected ? 'rgba(255, 226, 132, ' : (isWind ? 'rgba(116, 242, 224, ' : (isKunai ? 'rgba(88, 230, 154, ' : (isWisp ? 'rgba(184, 108, 255, ' : 'rgba(255, 52, 86, ')));

      // Tapered glowing aerodynamic slipstream ribbon
      if (pr.trail.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < pr.trail.length - 1; i++) {
          const p0 = pr.trail[i], p1 = pr.trail[i + 1];
          const frac = 1 - i / pr.trail.length;
          ctx.strokeStyle = colGlow + (frac * 0.58) + ')';
          ctx.lineWidth = Math.max(0.8, (isWisp || isWind ? 6.2 : 4.2) * frac);
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(ang);
      if (isWind) {
        // Umbrella Tengu Razor Teal-Violet Crescent Wind Blade!
        ctx.globalCompositeOperation = 'screen';
        const wg = ctx.createLinearGradient(-12, -22, 16, 22);
        wg.addColorStop(0, '#c468ff'); wg.addColorStop(0.5, '#68f2dc'); wg.addColorStop(1, '#c468ff');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(-10, -24); ctx.quadraticCurveTo(18, 0, -10, 24);
        ctx.quadraticCurveTo(4, 0, -10, -24); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-3, -18); ctx.quadraticCurveTo(15, 0, -3, 18);
        ctx.quadraticCurveTo(7, 0, -3, -18); ctx.closePath(); ctx.fill();
      } else if (isWisp) {
        // Floating ghostly Sunken Crypt Soul-Flame Orb!
        ctx.globalCompositeOperation = 'screen';
        const wg = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
        wg.addColorStop(0, '#ffffff'); wg.addColorStop(0.45, '#c472ff'); wg.addColorStop(1, 'rgba(110, 48, 220, 0)');
        ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8fbff';
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(0, -6.5, -12, 0); ctx.quadraticCurveTo(0, 6.5, 10, 0); ctx.fill();
      } else if (isKunai) {
        // Bamboo Shinobi Razor Jade-Poison Kunai Dagger!
        ctx.strokeStyle = '#0d261c'; ctx.lineWidth = 2.6;
        ctx.fillStyle = '#2d4a40';
        ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(2, -4.5); ctx.lineTo(-6, 0); ctx.lineTo(2, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#8ef5c0'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-14, 0); ctx.stroke();
        ctx.beginPath(); ctx.arc(-16.5, 0, 2.8, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(68, 230, 154, 0.36)';
        ctx.beginPath(); ctx.arc(10, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d8ffe8';
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(4, -2.2); ctx.lineTo(4, 2.2); ctx.closePath(); ctx.fill();
      } else {
        // Dark-ink arrow shaft + gold collar + steel barbed warhead
        ctx.strokeStyle = '#18050d'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(14, 0); ctx.stroke();
        ctx.strokeStyle = pr.reflected ? '#fff5cc' : '#e6a84c'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-19, 0); ctx.lineTo(12, 0); ctx.stroke();

        // Split crimson/gold fletching feathers at tail
        ctx.fillStyle = colMain;
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-24, -5.5); ctx.lineTo(-19, 0); ctx.lineTo(-24, 5.5); ctx.closePath(); ctx.fill();

        // Razor pointed glowing warhead (fast additive halo, zero shadowBlur!)
        ctx.fillStyle = colGlow + '0.35)';
        ctx.beginPath(); ctx.arc(12, 0, 9.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(7, -4.2); ctx.lineTo(10, 0); ctx.lineTo(7, 4.2); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      const f = Math.max(0, Math.min(1, p.life / p.max));
      if (p.kind === 'petal') {
        drawPetalShape(p.x, p.y, 4.4, p.rot, p.col, Math.min(1, f * 1.4));
      } else if (p.kind === 'ink') {
        // Tapered sumi-crimson ink splatter droplet!
        const ang = Math.atan2(p.vy, p.vx);
        ctx.save();
        ctx.globalAlpha = Math.min(1, f * 1.35) * 0.85;
        ctx.translate(p.x, p.y); ctx.rotate(ang);
        ctx.fillStyle = '#240510';
        ctx.beginPath(); ctx.ellipse(0, 0, p.len * 0.85, 2.3 * f + 0.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#a81432';
        ctx.beginPath(); ctx.ellipse(1, 0, p.len * 0.55, 1.4 * f + 0.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        // Cooling metallic blade spark (white-hot -> gold -> crimson ember!)
        const spd = Math.hypot(p.vx, p.vy) || 1;
        const dx = (p.vx / spd) * (p.len * (0.5 + f * 0.7));
        const dy = (p.vy / spd) * (p.len * (0.5 + f * 0.7));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, f * 1.5);
        ctx.strokeStyle = f > 0.65 ? '#fff8e8' : p.col;
        ctx.lineWidth = Math.max(1.0, 2.6 * f);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - dx, p.y - dy); ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawHitboxes() {
    if (!state.showHitbox) return;
    ctx.strokeStyle = '#6effa8'; ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(hero.x - 22), Math.round(hero.y - 156), 44, 156);
    const meta = ACTIONS[hero.action];
    const u = hero.actT / (meta?.dur || 1);
    if (meta && meta.box && ((meta.hit && u >= meta.hit[0] && u <= meta.hit[1]) || (meta.parryWin && u >= meta.parryWin[0] && u <= meta.parryWin[1]))) {
      const b = meta.box;
      const bx = hero.facing === 1 ? hero.x + b.x : hero.x - b.x - b.w;
      const by = hero.y + b.y;
      ctx.strokeStyle = meta.parryWin ? '#ffe38a' : '#ff3858';
      ctx.strokeRect(Math.round(bx), Math.round(by), b.w, b.h);
    }
  }

  function computeLanternWarmth(x) {
    let w = 0;
    for (const ln of LANTERNS) {
      const d = Math.abs(x - ln.x);
      if (d < 220) w = Math.max(w, 1 - d / 220);
    }
    return w;
  }

  function render() {
    // Unconditionally enforce DPR transform & clean state EVERY frame (prevents Chrome GPU context reset shrink!)
    resetCanvasState();
    ctx.fillStyle = '#0c0612';
    ctx.fillRect(0, 0, W, H);

    const effZoom = state.zoom + state.zoomPunch;
    const isPalace = state.backdrop === 'palace';
    ctx.save();
    try {
    ctx.translate(W / 2 + Math.round(state.shakeX + state.camKickX), H / 2 + Math.round(state.shakeY + state.camKickY));
    ctx.scale(effZoom, effZoom);
    ctx.translate(-Math.round(state.camX), -Math.round(state.camY));

    if (isPalace) drawPalaceBackdrop();
    else drawStudioBackdrop();

    if (!arena || !arena.active) {
      drawDummy();
      drawTurret();
    } else {
      arena.drawEnemies(ctx, state.time);
    }

    // Glowing cooling stone-fracture decals left by Ground Slams!
    for (const fc of floorCracks) {
      const a = Math.max(0, Math.min(1, fc.life / fc.max));
      ctx.save();
      ctx.translate(Math.round(fc.x), Math.round(fc.y));
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.strokeStyle = '#14050c'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-64, 2); ctx.lineTo(-26, -1); ctx.lineTo(-8, 4); ctx.lineTo(14, -2); ctx.lineTo(44, 3); ctx.lineTo(68, 0);
      ctx.moveTo(-26, -1); ctx.lineTo(-40, 10); ctx.moveTo(14, -2); ctx.lineTo(28, 11);
      ctx.stroke();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = fc.col; ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // Dual-layer grounded contact shadow under Feiyue (follows dynamic staircase/cellar floor!)
    const heroFloorY = getFloorY(hero.x);
    if (hero.y <= heroFloorY + 4) {
      const hFrac = Math.max(0.22, 1 - (heroFloorY - hero.y) / 280);
      ctx.fillStyle = 'rgba(4, 3, 10, 0.34)';
      ctx.beginPath(); ctx.ellipse(Math.round(hero.x), heroFloorY + 1, 30 * hFrac, 6 * hFrac, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(4, 3, 10, 0.56)';
      ctx.beginPath(); ctx.ellipse(Math.round(hero.x), heroFloorY + 1, 16 * hFrac, 3.5 * hFrac, 0, 0, Math.PI * 2); ctx.fill();
    }

    for (const ag of afterimages) {
      ctx.save();
      ctx.globalAlpha = ag.alpha;
      ctx.translate(ag.x, ag.y); ctx.scale(ag.facing, 1);
      const aw = ag.w || CELL.W, ah = ag.h || CELL.H;
      const aax = ag.ax != null ? ag.ax : CELL.AX, aay = ag.ay != null ? ag.ay : CELL.AY;
      ctx.drawImage(ag.img, 0, 0, aw, ah, -aax, -aay, aw, ah);
      ctx.restore();
    }

    // Sekiro Taut Crimson Shinobi Grapple Wire while zipping!
    if (hero.grapple) {
      const gr = hero.grapple;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sx = hero.x + hero.facing * 12, sy = hero.y - 72;
      if (hero.heroId === 'ziyuan') {
        // 紫苑专属：缠绕紫金雷纹的龙气灵索
        ctx.strokeStyle = '#c452ff'; ctx.lineWidth = 4.0;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(gr.x, gr.y); ctx.stroke();
        ctx.strokeStyle = '#ffe278'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        const dx = gr.x - sx, dy = gr.y - sy, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (let i = 1; i < 7; i++) {
          const f = i / 7;
          const j = Math.sin(state.time * 42 + i * 2.1) * 7;
          ctx.lineTo(sx + dx * f + nx * j, sy + dy * f + ny * j);
        }
        ctx.lineTo(gr.x, gr.y); ctx.stroke();
        ctx.fillStyle = '#ffe278';
        ctx.beginPath(); ctx.arc(gr.x, gr.y, 6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = '#ff385c'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(gr.x, gr.y); ctx.stroke();
        ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#ffe38a';
        ctx.beginPath(); ctx.arc(gr.x, gr.y, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // S/SS-Rank Crimson-Moon Unmatched Battle Aura beneath Feiyue's feet!
    if (arena && arena.active && !arena.dead && arena.rankScore >= 175) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const isSS = arena.rankScore >= 260;
      const ag = ctx.createRadialGradient(hero.x, hero.y - 4, 4, hero.x, hero.y - 4, isSS ? 58 : 44);
      ag.addColorStop(0, isSS ? 'rgba(255, 224, 128, 0.50)' : 'rgba(255, 76, 112, 0.42)');
      ag.addColorStop(1, 'rgba(255, 36, 72, 0)');
      ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(hero.x, hero.y - 2, isSS ? 58 : 44, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Hollow Knight / Sekiro Weapon-Colored Charged Draw-Slash Gathering Aura while holding J!
    if (hero.chargeT > 0.10) {
      const w = getWeapon();
      const cf = Math.min(1, hero.chargeT / 0.36);
      const ready = hero.chargeT >= 0.36;
      const hx = hero.x + hero.facing * 8, hy = hero.y - 68;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const r = ready ? (18 + Math.sin(state.time * 28) * 4) : (38 * (1 - cf) + 10);
      ctx.strokeStyle = ready ? '#ffe38a' : w.col;
      ctx.lineWidth = ready ? 2.6 : 1.8;
      ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.stroke();
      // Rotating convergence energy arc
      ctx.strokeStyle = w.col; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(hx, hy, r + 6, state.time * 9, state.time * 9 + Math.PI * 1.1); ctx.stroke();
      if (ready) {
        const gs = 20 + Math.sin(state.time * 32) * 4;
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath(); ctx.moveTo(hx - gs, hy); ctx.lineTo(hx, hy - 2.8); ctx.lineTo(hx + gs, hy); ctx.lineTo(hx, hy + 2.8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(hx, hy - gs * 0.85); ctx.lineTo(hx + 2.8, hy); ctx.lineTo(hx, hy + gs * 0.85); ctx.lineTo(hx - 2.8, hy); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // Draw 60 FPS Modular Spine Feiyue + Real Blade-Tip Ribbon Trail!
    const u = (hero.actT / (ACTIONS[hero.action]?.dur || 1)) % 1;
    rig.draw(ctx, hero.x, hero.y, hero.facing, hero.action, u, {
      vx: hero.vx,
      vy: hero.vy,
      time: state.time,
      preview: state.mode === 'showcase',
      doubleJumpSpin: hero.doubleSpin,
      slamLanded: hero.slamLanded,
      rimLight: state.rimLight,
      palaceLighting: isPalace,
      lanternWarmth: isPalace ? computeLanternWarmth(hero.x) : 0,
      squashX: hero.squashX,
      squashY: hero.squashY,
      hurtFlash: hero.hurtFlash,
      parryFlash: hero.parryFlash,
      gliding: hero.gliding,
    });

    if (isPalace) {
      rig.drawFloorReflection(ctx, hero.x, heroFloorY, hero.y, hero.facing);
    }

    if (arena && arena.active && arena.drawWorldPrompts) {
      arena.drawWorldPrompts(ctx, state.time);
    }

    for (const sl of slashLines) {
      const p = Math.max(0, Math.min(1, sl.life / sl.max));
      const dx = sl.x2 - sl.x1;
      const dy = sl.y2 - sl.y1;
      const len = Math.hypot(dx, dy);
      if (len < 2) continue;
      const ang = Math.atan2(dy, dx);
      const halfL = len * (0.52 + (1 - p) * 0.08);
      const midX = (sl.x1 + sl.x2) * 0.5;
      const midY = (sl.y1 + sl.y2) * 0.5;
      const outerW = (4.6 + p * 4.4) * Math.min(1, p * 1.45);
      const coreW = outerW * 0.38;

      ctx.save();
      ctx.translate(midX, midY);
      ctx.rotate(ang);

      // Sumi-crimson ink backing blade flash
      ctx.globalAlpha = p * 0.55;
      ctx.fillStyle = '#4f081a';
      ctx.beginPath();
      ctx.moveTo(-halfL * 1.06, 0);
      ctx.quadraticCurveTo(0, -outerW * 1.35, halfL * 1.06, 0);
      ctx.quadraticCurveTo(0, outerW * 1.35, -halfL * 1.06, 0);
      ctx.closePath();
      ctx.fill();

      // Additive razor crimson-gold flash beam (zero per-line gradient allocation for locked 60FPS!)
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, p * 0.92);
      ctx.fillStyle = sl.col;
      ctx.beginPath();
      ctx.moveTo(-halfL, 0);
      ctx.quadraticCurveTo(halfL * 0.08, -outerW, halfL, 0);
      ctx.quadraticCurveTo(halfL * 0.08, outerW, -halfL, 0);
      ctx.closePath();
      ctx.fill();

      // Razor white needle core
      ctx.globalAlpha = Math.min(1, p * 1.35);
      ctx.fillStyle = '#fff9f2';
      ctx.beginPath();
      ctx.moveTo(-halfL * 0.88, 0);
      ctx.quadraticCurveTo(halfL * 0.12, -coreW, halfL * 0.96, 0);
      ctx.quadraticCurveTo(halfL * 0.12, coreW, -halfL * 0.88, 0);
      ctx.closePath();
      ctx.fill();

      // Forward cross-glint star
      if (p > 0.32) {
        const gx = halfL * 0.34;
        const gs = (10 + p * 12) * p;
        ctx.globalAlpha = p * 0.85;
        ctx.fillStyle = '#fff5df';
        ctx.beginPath();
        ctx.moveTo(gx - gs * 1.5, 0);
        ctx.lineTo(gx, -gs * 0.18);
        ctx.lineTo(gx + gs * 1.5, 0);
        ctx.lineTo(gx, gs * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gx, -gs * 0.85);
        ctx.lineTo(gx + gs * 0.14, 0);
        ctx.lineTo(gx, gs * 0.85);
        ctx.lineTo(gx - gs * 0.14, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    for (const sw of shockwaves) {
      const p = Math.max(0, Math.min(1, sw.life / sw.max));
      ctx.save();
      if (sw.kind === 'ground') {
        // Ground-hugging shockwave ripple + dark stone dust rim (Slam / Boss Jump / Brazier)
        const ry = sw.r * 0.26;
        ctx.globalAlpha = p * 0.55;
        ctx.strokeStyle = '#380514';
        ctx.lineWidth = 6.0 + p * 4.0;
        ctx.beginPath(); ctx.ellipse(sw.x, sw.y, sw.r, ry, 0, 0, Math.PI * 2); ctx.stroke();

        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = p * 0.90;
        ctx.strokeStyle = sw.col;
        ctx.lineWidth = 2.6 + p * 2.8;
        ctx.beginPath(); ctx.ellipse(sw.x, sw.y, sw.r * 0.98, ry * 0.98, 0, 0, Math.PI * 2); ctx.stroke();

        ctx.globalAlpha = p * 0.72;
        ctx.strokeStyle = '#fff5dc';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(sw.x, sw.y, sw.r * 0.92, ry * 0.92, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
      } else {
        // Sekiro / Nine Sols Mid-Air Radial Broken-Ink Impact Corona + 8 Needle Burst Spikes (NO floating flat pancake!)
        ctx.translate(sw.x, sw.y);
        const rad = sw.r * 0.85;
        ctx.globalAlpha = p * 0.60;
        ctx.strokeStyle = '#2d0412';
        ctx.lineWidth = 4.2 * p + 1.2;
        for (let k = 0; k < 3; k++) {
          const a0 = k * 2.1 + (1 - p) * 0.7;
          ctx.beginPath(); ctx.arc(0, 0, rad, a0, a0 + 1.25); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = p * 0.92;
        ctx.strokeStyle = sw.col;
        ctx.lineWidth = 2.2 * p + 0.8;
        for (let k = 0; k < 3; k++) {
          const a0 = k * 2.1 + (1 - p) * 0.7;
          ctx.beginPath(); ctx.arc(0, 0, rad * 0.96, a0 + 0.08, a0 + 1.18); ctx.stroke();
        }
        // 8 crisp radial needle impact spikes
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.32;
          const r1 = rad * 0.55;
          const r2 = rad * (i % 2 === 0 ? 1.28 : 0.98);
          ctx.strokeStyle = i % 2 === 0 ? '#fff9e8' : sw.col;
          ctx.lineWidth = i % 2 === 0 ? (2.0 * p + 0.6) : (1.2 * p + 0.4);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    for (const sc of slashScars) {
      const p = Math.max(0, Math.min(1, sc.life / sc.max));
      const halfL = sc.len * (0.52 + (1 - p) * 0.22);
      const w = (3.4 + p * 3.2) * Math.min(1, p * 1.6);
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.rotate(sc.ang);
      if (sc.kind === 'claw') {
        // 紫苑专属：三道并行紫金龙爪空间撕痕
        const gap = sc.dragon ? 11 : 8;
        for (let ci = -1; ci <= 1; ci++) {
          const cy = ci * gap;
          const cl = halfL * (ci === 0 ? 1.08 : 0.86);
          const cw = w * (sc.dragon ? 0.95 : 0.72);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = p * 0.76;
          ctx.fillStyle = '#220636';
          ctx.beginPath(); ctx.moveTo(-cl * 1.06, cy); ctx.lineTo(0, cy - cw * 1.35); ctx.lineTo(cl * 1.06, cy); ctx.lineTo(0, cy + cw * 1.35); ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p * 0.94;
          ctx.fillStyle = ci === 0 ? (sc.accent || '#ffe278') : (sc.col || '#c452ff');
          ctx.beginPath(); ctx.moveTo(-cl, cy); ctx.lineTo(0, cy - cw); ctx.lineTo(cl, cy); ctx.lineTo(0, cy + cw); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        continue;
      }
      // Dark sumi-ink backing tear
      ctx.globalAlpha = p * 0.78;
      ctx.fillStyle = '#26030e';
      ctx.beginPath();
      ctx.moveTo(-halfL * 1.12, 0); ctx.lineTo(0, -w * 1.45); ctx.lineTo(halfL * 1.12, 0); ctx.lineTo(0, w * 1.45);
      ctx.closePath(); ctx.fill();
      // Razor chromatic crimson-gold blade-tear
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = p * 0.95;
      ctx.fillStyle = sc.col;
      ctx.beginPath();
      ctx.moveTo(-halfL, 0); ctx.lineTo(0, -w); ctx.lineTo(halfL, 0); ctx.lineTo(0, w);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-halfL * 0.90, 0); ctx.lineTo(0, -w * 0.34); ctx.lineTo(halfL * 0.94, 0); ctx.lineTo(0, w * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Nine Sols / Katana ZERO Blinding Hairline Cut-Line Flashes!
    for (const cf of cutFlashes) {
      const p = Math.max(0, Math.min(1, cf.life / cf.max));
      const halfL = cf.len * (0.45 + (1 - p) * 0.28);
      ctx.save();
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.ang);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = p;
      ctx.fillStyle = cf.col;
      ctx.beginPath();
      ctx.moveTo(-halfL, 0); ctx.lineTo(0, -3.2 * p); ctx.lineTo(halfL, 0); ctx.lineTo(0, 3.2 * p);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-halfL * 0.92, 0); ctx.lineTo(0, -1.2 * p); ctx.lineTo(halfL * 0.92, 0); ctx.lineTo(0, 1.2 * p);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    drawProjectiles();
    drawParticles();

    if (isPalace) {
      if (String(currentStage.biome || '').startsWith('dragon_')) {
        for (const p of fgPetals) {
          const by = (H - ((p.y + state.time * 28) % H)) + Math.min(0, state.camY - H * 0.5);
          const bx = (p.x % Math.max(960, WORLD_W)) + Math.sin(state.time * 1.4 + p.rot) * 14;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(130, 240, 255, 0.34)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(bx, by, p.sz * 0.72, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      } else {
        const fgCol = _rgbHex(_getCurrentRoomAtmos().petal);
        for (const p of fgPetals) {
          drawPetalShape(p.x % Math.max(960, WORLD_W), p.y + Math.min(0, state.camY - H * 0.5), p.sz, p.rot, fgCol, 0.58);
        }
      }
    }

    drawHitboxes();

    for (const pp of popups) {
      const frac = Math.max(0, Math.min(1, pp.life / pp.max));
      const age = 1 - frac;
      const sc = age < 0.14 ? (1.35 - (age / 0.14) * 0.35) : 1.0;
      ctx.save();
      ctx.globalAlpha = Math.min(1, frac * 1.8);
      ctx.translate(Math.round(pp.x), Math.round(pp.y));
      ctx.scale(sc, sc);
      ctx.font = pp.big ? '900 20px system-ui, sans-serif' : '800 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#12040a';
      ctx.lineWidth = pp.big ? 4.5 : 3.5;
      ctx.strokeText(pp.text, 0, 0);
      ctx.fillStyle = pp.col;
      ctx.fillText(pp.text, 0, 0);
      ctx.restore();
    }

    } finally {
      ctx.restore();
      resetCanvasState();
    }

    if (isPalace) {
      drawForegroundParallax();
    }

    if (isPalace) {
      const bossP2 = arena && arena.active && arena.bossRef && !arena.bossRef.dead && arena.bossRef.phase === 2;
      drawBiomeWeather(bossP2);
      ctx.fillStyle = bossP2 ? vignetteBossP2 : vignetteNormal;
      ctx.fillRect(0, 0, W, H);
      // Rising fiery demon embers & crimson blood-mist sky veil during Boss Phase 2!
      if (bossP2) {
        ctx.save();
        const skyVeil = ctx.createLinearGradient(0, 0, 0, H * 0.55);
        skyVeil.addColorStop(0, 'rgba(156, 12, 34, ' + (0.22 + 0.08 * Math.sin(state.time * 4.5)) + ')');
        skyVeil.addColorStop(1, 'rgba(156, 12, 34, 0)');
        ctx.fillStyle = skyVeil;
        ctx.fillRect(0, 0, W, H * 0.55);
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 24; i++) {
          const ex = ((i * 97 + state.time * (28 + (i % 5) * 9)) % (W + 40)) - 20;
          const ey = H - ((i * 61 + state.time * (55 + (i % 4) * 18)) % (H + 30));
          const r = 1.4 + (i % 3) * 0.9;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 118, 46, 0.78)' : 'rgba(255, 224, 130, 0.72)';
          ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      // Off-Screen Threat Direction Indicators (prevents cheap blind-side arrows, bombs & hooks!)
      if (arena && arena.active && !arena.dead && !arena.mapOpen && !arena.paused && !state.bossIntro) {
        drawOffscreenThreatIndicators();
      }
    }

    // Katana ZERO / BlazBlue Dramatic High-Contrast Impact Frame + Radial Anime Speed-Lines on Crit/Parry/Exec!
    if (state.impactFrame > 0.004) {
      ctx.save();
      const ia = Math.min(1, state.impactFrame / 0.055);
      if (state.impactStyle === 'execute') {
        ctx.fillStyle = 'rgba(10, 2, 12, ' + (0.62 * ia) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255, 58, 92, ' + (0.9 * ia) + ')';
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, W - 20, H - 20);
      } else if (state.impactStyle === 'parry') {
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(255, 224, 122, ' + (0.28 * ia) + ')';
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(255, 42, 78, ' + (0.20 * ia) + ')';
        ctx.fillRect(0, 0, W, H);
      }
      // Crisp radial anime impact speed-lines framing the outer viewport edges!
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = state.impactStyle === 'parry' ? ('rgba(255, 236, 152, ' + (0.55 * ia) + ')') : ('rgba(255, 96, 128, ' + (0.45 * ia) + ')');
      ctx.lineWidth = 2.0;
      const cx = W * 0.5, cy = H * 0.5;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + 0.14;
        const r1 = 290 + (i % 3) * 34;
        const r2 = 580;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.62);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.62);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (state.flashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillStyle = state.flashCol;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (arena && arena.active) {
      arena.drawOverlayHud(ctx, W, H);
      // Low-HP Critical Heartbeat Crimson Vignette (HP <= 32%)
      const hpFrac = arena.stats.hp / Math.max(1, arena.stats.maxHp);
      if (!arena.dead && hpFrac <= 0.32) {
        const beat = 0.5 + 0.5 * Math.pow(Math.sin(state.time * 5.2), 2);
        const sev = (0.32 - hpFrac) / 0.32;
        const lv = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.26, W * 0.5, H * 0.5, W * 0.62);
        lv.addColorStop(0, 'rgba(180, 12, 36, 0)');
        lv.addColorStop(1, 'rgba(185, 12, 38, ' + ((0.18 + beat * 0.22) * (0.45 + sev * 0.55)) + ')');
        ctx.fillStyle = lv; ctx.fillRect(0, 0, W, H);
      }
      // DMC / Dead Cells Dynamic Calligraphy Style-Rank Plaque cleanly spaced below Mini-Map!
      if ((hero.comboCount >= 4 || arena.rankScore >= 60) && !state.bossIntro && !arena.mapOpen && !arena.paused) {
        const rk = arena.getRankLabel();
        const pulse = 1 + Math.sin(state.time * 10) * 0.04;
        ctx.save();
        ctx.translate(W - 56, 142);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = 'rgba(12, 5, 16, 0.80)';
        ctx.strokeStyle = rk.col; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(-42, -24, 84, 48, 10); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.font = '900 24px Georgia, serif';
        ctx.fillStyle = rk.col;
        ctx.fillText(rk.g, 0, 2);
        ctx.font = '700 9.5px system-ui, sans-serif';
        ctx.fillStyle = '#f2dce4';
        ctx.fillText(hero.comboCount > 0 ? (hero.comboCount + ' 连斩') : rk.sub, 0, 17);
        ctx.restore();
      }
    }

    // Cinematic Biome Entry Title Banner (hidden cleanly when 2D World Map or Pause is open!)
    if (state.stageBannerT > 0.02 && !(arena && (arena.mapOpen || arena.paused))) {
      const a = state.stageBannerT > 2.2 ? (2.6 - state.stageBannerT) / 0.4 : Math.min(1, state.stageBannerT / 0.6);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      const bw = 420, bh = 74, bx = (W - bw) * 0.5, by = 92;
      const g = ctx.createLinearGradient(bx, by, bx + bw, by);
      g.addColorStop(0, 'rgba(12, 4, 14, 0)');
      g.addColorStop(0.2, 'rgba(18, 6, 20, 0.86)');
      g.addColorStop(0.8, 'rgba(18, 6, 20, 0.86)');
      g.addColorStop(1, 'rgba(12, 4, 14, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = currentStage.themeCol || '#ffe38a';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(bx + 54, by + 2); ctx.lineTo(bx + bw - 54, by + 2); ctx.moveTo(bx + 54, by + bh - 2); ctx.lineTo(bx + bw - 54, by + bh - 2); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5ea';
      ctx.font = '900 22px system-ui, sans-serif';
      ctx.fillText(activeZoneBanner.title || currentStage.title, W * 0.5, by + 35);
      ctx.fillStyle = activeZoneBanner.col || '#ffe38a';
      ctx.font = '700 12.5px system-ui, sans-serif';
      ctx.fillText(activeZoneBanner.sub || currentStage.subtitle, W * 0.5, by + 58);
      ctx.restore();
    }

    // Crimson Ink Curtain Fade on Biome Transition
    if (state.stageFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.stageFade);
      ctx.fillStyle = '#09030b';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Subtle Hollow Knight / Dead Cells Dynamic Music Now-Playing Toast (hidden when Boss CG, Map or Pause is open!)
    if (BGM.toastT > 0.02 && BGM.curTitle && BGM.on && !state.bossIntro && !(arena && (arena.mapOpen || arena.paused))) {
      const a = BGM.toastT > 3.4 ? (3.8 - BGM.toastT) / 0.4 : Math.min(1, BGM.toastT / 0.55);
      const label = (BGM.unlocked ? '♪  ' : '♪ 点击开声 · ') + BGM.curTitle;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.font = '750 11px system-ui, sans-serif';
      const tw = Math.max(210, ctx.measureText(label).width + 24);
      ctx.fillStyle = 'rgba(10, 5, 16, 0.72)';
      ctx.strokeStyle = 'rgba(236, 192, 108, 0.34)'; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.roundRect(18, 118, tw, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f6dca6'; ctx.textAlign = 'left';
      ctx.fillText(label, 28, 133);
      ctx.restore();
    }

    // Dramatic Sekiro / Nine Sols / Granblue Boss & Elite Entrance Illustrated Cut-In CG!
    if (state.bossIntro) {
      drawBossIntroCG(state.bossIntro);
    }

    // Sekiro / Ghost of Tsushima Boss Slain Sumi-Ink Calligraphic Finisher Banner!
    if (state.bossFinisher) {
      const bf = state.bossFinisher;
      const p = Math.max(0, Math.min(1, bf.t / bf.dur));
      const inF = Math.min(1, p / 0.14);
      const outF = p > 0.80 ? Math.max(0, 1 - (p - 0.80) / 0.20) : 1;
      const alpha = inF * outF;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Dramatic dark sumi-ink horizontal slash tear across center
      ctx.fillStyle = 'rgba(8, 2, 10, 0.76)';
      ctx.fillRect(0, 0, W, H);
      const bandH = 148 * inF;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.5 - bandH * 0.55);
      ctx.lineTo(W, H * 0.5 - bandH * 0.44);
      ctx.lineTo(W, H * 0.5 + bandH * 0.55);
      ctx.lineTo(0, H * 0.5 + bandH * 0.44);
      ctx.closePath();
      const bg = ctx.createLinearGradient(0, 0, W, 0);
      bg.addColorStop(0, 'rgba(26, 4, 12, 0.96)');
      bg.addColorStop(0.5, 'rgba(138, 12, 36, 0.94)');
      bg.addColorStop(1, 'rgba(26, 4, 12, 0.96)');
      ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 2.6; ctx.stroke();

      // Blazing razor crimson slash line streaking across the ink band
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = '#fff5dc'; ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(W * 0.06, H * 0.5 + 32);
      ctx.lineTo(W * 0.94, H * 0.5 - 32);
      ctx.stroke();
      ctx.restore();

      // Giant Calligraphic Finisher Kanji Seal
      const sc = 1.18 - inF * 0.18 + p * 0.06;
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(sc, sc);
      ctx.textAlign = 'center';
      ctx.font = '900 46px "Noto Serif SC", "Songti SC", Georgia, serif';
      ctx.lineWidth = 7; ctx.strokeStyle = '#18030a';
      ctx.strokeText(bf.title || '斩 · 业火修罗', 0, 10);
      ctx.fillStyle = '#ffe8a8';
      ctx.fillText(bf.title || '斩 · 业火修罗', 0, 10);
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.fillStyle = '#ffd4dc';
      ctx.fillText(bf.sub || '第一章 · 朱汐宫天守肃清', 0, 42);
      ctx.restore();
      ctx.restore();
    }
  }

  function drawBossIntroCG(cg) {
    const p = Math.max(0, Math.min(1, cg.t / cg.dur));
    const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
    const inF = ease(p / 0.16);
    const outF = p > 0.84 ? Math.max(0, 1 - (p - 0.84) / 0.16) : 1;
    const isBoss = cg.kind === 'boss';
    const isDragonCG = cg.theme === 'dragon';

    ctx.save();
    // 1) Darkened atmospheric backdrop + Blood-Moon / Corrupted Dragon Palace sky illustration!
    ctx.fillStyle = isDragonCG
      ? 'rgba(5, 3, 14, ' + (0.88 * inF * outF) + ')'
      : 'rgba(6, 2, 10, ' + (0.86 * inF * outF) + ')';
    ctx.fillRect(0, 0, W, H);

    const bgImg = isDragonCG
      ? (isBoss ? (biomeImages.dragon_throne || biomeImages.dragon_palace) : biomeImages.dragon_palace)
      : (isBoss ? biomeImages.tenshu : biomeImages.palace);
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.48 * inF * outF;
      const zm = 1.06 + p * 0.08;
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(zm, zm);
      ctx.drawImage(bgImg, -W * 0.5, -H * 0.5, W, H);
      ctx.restore();
    }

    // 2) Diagonal Sumi-Crimson Ink Split-Screen Banner tearing across the 16:9 viewport!
    const bandH = (isBoss ? 290 : 230) * inF;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, H * 0.5 - bandH * 0.56);
    ctx.lineTo(W, H * 0.5 - bandH * 0.42);
    ctx.lineTo(W, H * 0.5 + bandH * 0.56);
    ctx.lineTo(0, H * 0.5 + bandH * 0.42);
    ctx.closePath();
    const bgG = ctx.createLinearGradient(0, 0, W, 0);
    bgG.addColorStop(0, isDragonCG ? 'rgba(12, 4, 28, 0.96)' : 'rgba(18, 4, 12, 0.96)');
    bgG.addColorStop(0.52, isDragonCG ? (isBoss ? 'rgba(78, 18, 128, 0.92)' : 'rgba(38, 22, 92, 0.92)') : (isBoss ? 'rgba(96, 8, 28, 0.92)' : 'rgba(84, 24, 14, 0.92)'));
    bgG.addColorStop(1, isDragonCG ? 'rgba(12, 4, 28, 0.96)' : 'rgba(20, 4, 12, 0.96)');
    ctx.fillStyle = bgG;
    ctx.fill();

    // Clip dynamic speed-lines, glowing blood-moon halo & giant Boss/Elite portrait inside the diagonal CG band!
    ctx.clip();
    // Dynamic blazing radial speed-lines
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 16; i++) {
      const ly = H * 0.5 - 150 + i * 20;
      const shift = ((cg.t * 920 + i * 73) % (W + 260)) - 130;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 84, 108, 0.28)' : 'rgba(255, 224, 138, 0.22)';
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.beginPath(); ctx.moveTo(shift - 180, ly); ctx.lineTo(shift + 120, ly - 14); ctx.stroke();
    }
    // Blazing crimson-moon aura behind Boss portrait on the right
    const halo = ctx.createRadialGradient(W * 0.72, H * 0.5, 24, W * 0.72, H * 0.5, 230);
    halo.addColorStop(0, isBoss ? 'rgba(255, 72, 92, 0.72)' : 'rgba(255, 152, 62, 0.65)');
    halo.addColorStop(0.6, 'rgba(180, 16, 44, 0.25)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(W * 0.72, H * 0.5, 230, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // 3) Giant High-Resolution Close-Up Portrait of the Boss / Elite sliding dramatically from the right!
    if (cg.img && cg.img.complete && cg.img.naturalWidth > 0 && cg.srcRect) {
      const sr = cg.srcRect;
      const slideX = (1 - inF) * 220;
      const driftX = -p * 26;
      const scale = (isBoss ? 1.15 : 1.05) + p * 0.08;
      const dw = sr.w * scale, dh = sr.h * scale;
      ctx.save();
      ctx.globalAlpha = inF * outF;
      ctx.translate(W * 0.73 + slideX + driftX, H * 0.54);
      ctx.scale(-1, 1);
      ctx.drawImage(cg.img, sr.x, sr.y, sr.w, sr.h, -dw * 0.5, -dh * 0.52, dw, dh);
      ctx.restore();
    } else if (isDragonCG) {
      // Dramatic Fallen Dragon Prince Silhouette Bust (Broken Gold Horn + Tattered Wings + Violet Eyes)
      const slideX = (1 - inF) * 180;
      ctx.save();
      ctx.globalAlpha = inF * outF;
      ctx.translate(W * 0.74 + slideX - p * 20, H * 0.56);
      ctx.fillStyle = '#140624'; ctx.strokeStyle = '#d482ff'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-22, -40); ctx.quadraticCurveTo(-130, -138, -210, -70); ctx.lineTo(-150, -30); ctx.lineTo(-120, 20); ctx.lineTo(-50, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, -40); ctx.quadraticCurveTo(130, -138, 210, -70); ctx.lineTo(150, -30); ctx.lineTo(120, 20); ctx.lineTo(50, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -48, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-64, 120); ctx.quadraticCurveTo(-50, -6, 0, -14); ctx.quadraticCurveTo(50, -6, 64, 120); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f0be58'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-18, -76); ctx.quadraticCurveTo(-60, -142, -26, -168); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -76); ctx.quadraticCurveTo(40, -108, 42, -122); ctx.stroke();
      ctx.fillStyle = '#ff5cc8';
      ctx.beginPath(); ctx.ellipse(-14, -48, 9, 3.6, 0.14, 0, Math.PI * 2); ctx.ellipse(14, -48, 9, 3.6, -0.14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Razor golden-crimson diagonal slash borders framing the cut-in CG
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = cg.accent; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.5 - bandH * 0.56); ctx.lineTo(W, H * 0.5 - bandH * 0.42);
    ctx.moveTo(0, H * 0.5 + bandH * 0.42); ctx.lineTo(W, H * 0.5 + bandH * 0.56);
    ctx.stroke();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // 4) Cinema Letterbox Bars (top & bottom)
    const barH = 56 * inF * outF;
    ctx.fillStyle = '#06020a';
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);
    ctx.fillStyle = 'rgba(255, 214, 134, 0.45)';
    ctx.fillRect(0, barH - 1.5, W, 1.5);
    ctx.fillRect(0, H - barH, W, 1.5);

    // 5) Traditional Japanese Brush-Calligraphy Boss Title Plaque (left side sliding smoothly in!)
    const txtIn = ease((p - 0.08) / 0.20);
    const tx = 66 - (1 - txtIn) * 68;
    ctx.save();
    ctx.globalAlpha = txtIn * outF;
    ctx.textAlign = 'left';
    // Gold kicker seal
    ctx.fillStyle = '#ffe38a';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.fillText(cg.kicker, tx, H * 0.5 - 64);

    // Giant brush-outlined Boss Name
    ctx.font = '900 ' + (isBoss ? 54 : 44) + 'px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#14030a'; ctx.lineWidth = 9;
    ctx.strokeText(cg.name, tx, H * 0.5 - 4);
    const tg = ctx.createLinearGradient(tx, H * 0.5 - 52, tx, H * 0.5 + 8);
    tg.addColorStop(0, '#fff9ec'); tg.addColorStop(0.55, '#ffd784'); tg.addColorStop(1, cg.accent);
    ctx.fillStyle = tg;
    ctx.fillText(cg.name, tx, H * 0.5 - 4);

    // Burning crimson epithet + flavor quote
    ctx.fillStyle = cg.accent;
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillText(cg.epithet, tx + 2, H * 0.5 + 32);

    ctx.fillStyle = '#e8d4dc';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(cg.quote, tx + 2, H * 0.5 + 64);

    // Traditional Vermilion Hanko Stamp Seal slamming down next to the Boss title!
    if (p > 0.22) {
      const sp = Math.min(1, (p - 0.22) / 0.14);
      const stampSc = 2.1 - 1.1 * (1 - Math.pow(1 - sp, 3));
      const sx = tx + (isBoss ? 360 : 300), sy = H * 0.5 - 24;
      ctx.save();
      ctx.globalAlpha = sp * outF;
      ctx.translate(sx, sy); ctx.rotate(-0.08); ctx.scale(stampSc, stampSc);
      ctx.fillStyle = 'rgba(196, 18, 42, 0.92)';
      ctx.strokeStyle = isDragonCG ? '#d89aff' : '#ff8a9e'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.roundRect(-22, -22, 44, 44, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 224, 0.75)'; ctx.lineWidth = 1.2;
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.fillStyle = '#fff5e6'; ctx.textAlign = 'center';
      ctx.font = '900 16px "Noto Serif SC", Georgia, serif';
      const sealChars = (cg.stamp && cg.stamp.length >= 2) ? cg.stamp : (isBoss ? ['修', '罗'] : ['鬼', '将']);
      ctx.fillText(sealChars[0], 0, -2);
      ctx.fillText(sealChars[1], 0, 14);
      ctx.restore();
    }

    // Subtle skip hint on bottom letterbox bar
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 224, 168, 0.72)';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText('按 Space / J 跳过演出', W - 26, H - 22);
    ctx.restore();

    // 6) Opening & Closing Blinding Horizontal Katana Flash Wipe!
    if (p < 0.14 || p > 0.88) {
      const fp = p < 0.14 ? (1 - p / 0.14) : ((p - 0.88) / 0.12);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(255, 245, 230, ' + (fp * 0.85) + ')';
      ctx.fillRect(0, H * 0.5 - 6 * fp, W, 12 * fp);
      ctx.restore();
    }
    ctx.restore();
  }

  // AAA Dynamic Biome Weather & Boss Phase 2 Fire-Rain (zero shadowBlur, locked 60FPS!)
  function drawBiomeWeather(bossP2) {
    const bKey = currentStage.biome || currentStage.id || 'palace';
    const t = state.time;
    ctx.save();
    if (bossP2) {
      // Blazing Diagonal Crimson Fire-Rain streaks during Boss Phase 2!
      ctx.globalCompositeOperation = 'screen';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 34; i++) {
        const rx = ((i * 89 + t * (280 + (i % 4) * 55)) % (W + 160)) - 80;
        const ry = ((i * 67 + t * (540 + (i % 5) * 65)) % (H + 90)) - 45;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 224, 138, 0.42)' : 'rgba(255, 78, 42, 0.46)';
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 14, ry + 28); ctx.stroke();
      }
    } else if (bKey === 'bamboo') {
      // Moonlit Diagonal Silver-Jade Rain + Soft Distant Lightning Pulse in Bamboo Forest!
      ctx.strokeStyle = 'rgba(176, 232, 220, 0.22)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      for (let i = 0; i < 32; i++) {
        const rx = ((i * 97 - t * 190) % (W + 120) + (W + 120)) % (W + 120) - 60;
        const ry = ((i * 73 + t * 560) % (H + 60)) - 30;
        ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 26);
      }
      ctx.stroke();
      // Subtle atmospheric distant lightning flicker every ~8.8s
      const lt = t % 8.8;
      if (lt < 0.16) {
        const fa = Math.sin((lt / 0.16) * Math.PI) * 0.14;
        ctx.fillStyle = 'rgba(168, 228, 255, ' + fa.toFixed(3) + ')';
        ctx.fillRect(0, 0, W, H * 0.55);
      }
    } else if (bKey === 'clocktower' || bKey === 'vault' || bKey === 'crypt') {
      // Drifting Abyssal Violet-Cyan Phosphor Will-o'-Wisps!
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 16; i++) {
        const wx = ((i * 113 + Math.sin(t * 0.7 + i) * 32) % W + W) % W;
        const wy = ((H - ((i * 83 + t * (16 + (i % 3) * 7)) % (H + 40))) + H) % H;
        const a = 0.22 + 0.18 * Math.sin(t * 3.2 + i * 1.7);
        ctx.fillStyle = i % 2 === 0 ? ('rgba(176, 118, 255, ' + a.toFixed(2) + ')') : ('rgba(116, 228, 255, ' + a.toFixed(2) + ')');
        ctx.beginPath(); ctx.arc(wx, wy, 1.8 + (i % 2) * 0.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // AAA Off-Screen Threat Direction Indicators (Crimson Edge Arrows for Off-Screen Winding-Up Foes & Projectiles!)
  function drawOffscreenThreatIndicators() {
    if (!arena || !arena.active) return;
    const camLeft = state.camX - W * 0.5;
    const camRight = state.camX + W * 0.5;
    const camTop = state.camY - H * 0.5;
    const threats = [];

    for (const e of (arena.enemies || [])) {
      if (e.dead || !e.alerted) continue;
      if (e.state !== 'windup' && e.state !== 'bossIaiWarn' && e.state !== 'bossUltCharge' && e.state !== 'strike') continue;
      if (e.x < camLeft + 14) threats.push({ side: -1, sy: e.y - e.h * 0.5 - camTop, heavy: e.boss || e.warden || e.state === 'bossIaiWarn' });
      else if (e.x > camRight - 14) threats.push({ side: 1, sy: e.y - e.h * 0.5 - camTop, heavy: e.boss || e.warden || e.state === 'bossIaiWarn' });
    }
    for (const pr of projectiles) {
      if (pr.reflected) continue;
      if (pr.x < camLeft + 10 && pr.vx > 0) threats.push({ side: -1, sy: pr.y - camTop, heavy: false });
      else if (pr.x > camRight - 10 && pr.vx < 0) threats.push({ side: 1, sy: pr.y - camTop, heavy: false });
    }
    for (const fx of (arena.delayedFx || [])) {
      if (fx.kind === 'pyroBomb' && !fx.reflected) {
        if (fx.x < camLeft + 10 && fx.vx > 0) threats.push({ side: -1, sy: fx.y - camTop, heavy: true });
        else if (fx.x > camRight - 10 && fx.vx < 0) threats.push({ side: 1, sy: fx.y - camTop, heavy: true });
      }
    }
    if (!threats.length) return;

    const pulse = 0.72 + 0.28 * Math.sin(state.time * 18);
    ctx.save();
    for (const side of [-1, 1]) {
      const list = threats.filter((t) => t.side === side);
      if (!list.length) continue;
      const avgY = Math.max(108, Math.min(H - 110, list.reduce((s, t) => s + t.sy, 0) / list.length));
      const heavy = list.some((t) => t.heavy);
      const ex = side < 0 ? 22 : (W - 22);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.translate(ex, avgY);
      ctx.fillStyle = heavy ? 'rgba(255, 36, 72, 0.90)' : 'rgba(255, 168, 52, 0.88)';
      ctx.strokeStyle = '#fff5dc'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (side < 0) {
        ctx.moveTo(-12, 0); ctx.lineTo(6, -13); ctx.lineTo(2, 0); ctx.lineTo(6, 13);
      } else {
        ctx.moveTo(12, 0); ctx.lineTo(-6, -13); ctx.lineTo(-2, 0); ctx.lineTo(-6, 13);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff9e6'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(heavy ? '危' : '!', side < 0 ? 15 : -15, 4);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------- UI Bindings (with auto-blur so Space NEVER traps focus!) ----------------
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (b) b.blur();
  });

  const hudMode = document.getElementById('hudMode');
  const hudAction = document.getElementById('hudAction');
  const hudFrame = document.getElementById('hudFrame');
  const hudCombo = document.getElementById('hudCombo');
  const hudFps = document.getElementById('hudFps');
  const btnPlayMode = document.getElementById('btnPlayMode');
  const actionButtons = Array.from(document.querySelectorAll('#actionGrid button[data-act]'));

  function syncUi() {
    if (hudMode) hudMode.textContent = state.mode === 'play' ? '自由操控' : '动作循环鉴赏';
    if (btnPlayMode) btnPlayMode.textContent = state.mode === 'play' ? '当前：自由操控' : '切回自由操控';
    actionButtons.forEach((b) => {
      b.classList.toggle('active', state.mode === 'showcase' && b.dataset.act === state.showcaseAct);
    });
  }

  actionButtons.forEach((b) => b.addEventListener('click', () => startShowcase(b.dataset.act)));
  if (btnPlayMode) btnPlayMode.addEventListener('click', () => enterPlayMode());

  document.querySelectorAll('[data-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-zoom]').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      state.targetZoom = parseFloat(btn.dataset.zoom) || 1;
    });
  });

  document.querySelectorAll('[data-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-speed]').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      state.timeScale = parseFloat(btn.dataset.speed) || 1;
    });
  });

  const btnBackdrop = document.getElementById('btnBackdrop');
  if (btnBackdrop) {
    btnBackdrop.addEventListener('click', () => {
      state.backdrop = state.backdrop === 'palace' ? 'studio' : 'palace';
      btnBackdrop.textContent = state.backdrop === 'palace' ? '🌙 朱汐宫夜月' : '🧱 暗格建模台';
      btnBackdrop.classList.toggle('on', state.backdrop === 'studio');
    });
  }

  const btnRim = document.getElementById('btnRim');
  if (btnRim) btnRim.addEventListener('click', () => { state.rimLight = !state.rimLight; btnRim.classList.toggle('on', state.rimLight); });

  const btnHitbox = document.getElementById('btnHitbox');
  if (btnHitbox) btnHitbox.addEventListener('click', () => { state.showHitbox = !state.showHitbox; btnHitbox.classList.toggle('on', state.showHitbox); });

  const btnSound = document.getElementById('btnSound');
  if (btnSound) {
    btnSound.addEventListener('click', () => {
      SFX.on = !SFX.on;
      BGM.setEnabled(SFX.on);
      btnSound.textContent = SFX.on ? '🔊' : '🔇';
      btnSound.classList.toggle('on', SFX.on);
    });
  }

  const btnTurret = document.getElementById('btnTurret');
  if (btnTurret) {
    btnTurret.addEventListener('click', () => {
      state.turretOn = !state.turretOn;
      btnTurret.textContent = state.turretOn ? '🔥 弹反炮台：开' : '🔥 弹反炮台：关';
      btnTurret.classList.toggle('on', state.turretOn);
    });
  }

  const btnDummy = document.getElementById('btnDummy');
  if (btnDummy) {
    btnDummy.addEventListener('click', () => {
      dummy.wobble = 0; dummy.wobbleV = 0; dummy.totalDmg = 0; hero.comboCount = 0;
      spawnBurst(dummy.x, dummy.y - 64, 12, '#ffe38a', '#ff5268', 130, -40);
    });
  }

  const btnHurtTest = document.getElementById('btnHurtTest');
  if (btnHurtTest) {
    btnHurtTest.addEventListener('click', () => {
      if (state.mode === 'showcase') startShowcase('hurt');
      else startAction('hurt');
    });
  }

  function clearAllKeys() {
    keys.left = false; keys.right = false; keys.down = false; keys.up = false; keys.jumpHeld = false; keys.atkHeld = false;
    heldTouch.left = false; heldTouch.right = false; heldTouch.down = false; heldTouch.jump = false;
    hero.chargeT = 0; hero.chargeReadyChime = false;
  }

  // Zero-lockout simultaneous key handler (supports e.code + lowercase e.key fallback + IME-safe!)
  window.addEventListener('pointerdown', () => BGM.unlock(), { passive: true });
  window.addEventListener('keydown', (e) => {
    BGM.unlock();
    const k = e.code || '';
    const ch = (e.key || '').toLowerCase();
    // Dismiss AAA Title Screen with Enter / Space!
    if (state.titleOpen) {
      if ((k === 'Enter' || k === 'Space') && !e.repeat) {
        e.preventDefault();
        dismissTitleOverlay();
      }
      return;
    }
    // Skip Boss/Elite Entrance CG smoothly with Space / J / Escape after initial 0.35s reveal
    if (state.bossIntro && state.bossIntro.t > 0.35 && (k === 'Space' || k === 'KeyJ' || k === 'Escape' || ch === 'j')) {
      e.preventDefault();
      state.bossIntro = null;
      state.flashCol = '#ffffff'; state.flashAlpha = 0.24;
      return;
    }
    // Clean one-key instant restart on Defeat Screen (R / Enter / Space)!
    if (arena && arena.active && arena.dead) {
      if ((k === 'KeyR' || k === 'Enter' || k === 'Space' || ch === 'r') && !e.repeat) {
        e.preventDefault();
        clearAllKeys();
        arena.startArena();
        hero.action = 'idle'; hero.actT = 0;
      }
      return;
    }
    // Block gameplay inputs while 3-choice Scroll/Relic/Shop modal or Victory modal is open (zero stuck-keys!)
    if (arena && arena.active && (arena.scrollPending || arena.victory)) return;
    // Toggle Interactive 2D Metroidvania World Map (M / Tab) — blur active button first so key always fires!
    if ((k === 'KeyM' || k === 'Tab' || ch === 'm') && !e.repeat && arena && arena.active) {
      e.preventDefault();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      clearAllKeys();
      arena.toggleWorldMap();
      return;
    }
    if ((k === 'Escape' || k === 'KeyP' || ch === 'p') && !e.repeat && arena && arena.active) {
      e.preventDefault();
      clearAllKeys();
      if (arena.mapOpen) arena.toggleWorldMap(false);
      else arena.togglePause();
      return;
    }
    if (arena && arena.active && (arena.mapOpen || arena.paused)) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k)) e.preventDefault();
    if (k === 'KeyA' || k === 'ArrowLeft' || ch === 'a')  { keys.left = true; enterPlayMode(); }
    if (k === 'KeyD' || k === 'ArrowRight' || ch === 'd') { keys.right = true; enterPlayMode(); }
    if (k === 'KeyS' || k === 'ArrowDown' || ch === 's')  { keys.down = true; }
    if (k === 'KeyW' || k === 'ArrowUp' || ch === 'w')    { keys.up = true; }
    if (k === 'Space')                                     { keys.jumpHeld = true; }
    if ((k === 'KeyW' || k === 'ArrowUp' || k === 'Space' || ch === 'w') && !e.repeat) triggerJump();
    if ((k === 'KeyJ' || k === 'KeyZ' || ch === 'j' || ch === 'z') && !e.repeat) { keys.atkHeld = true; triggerAttack(); }
    if ((k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyK' || k === 'KeyL' || ch === 'k' || ch === 'l') && !e.repeat) triggerRoll();
    if ((k === 'KeyE' || k === 'KeyX' || ch === 'e' || ch === 'x') && !e.repeat) triggerParry();
    if ((k === 'KeyC' || ch === 'c') && !e.repeat) triggerGrapple();
    if ((k === 'KeyU' || ch === 'u') && !e.repeat) triggerKunai();
    if ((k === 'KeyI' || ch === 'i') && !e.repeat) triggerTalisman();
    if ((k === 'KeyQ' || ch === 'q') && !e.repeat) triggerIai();
    if ((k === 'KeyF' || ch === 'f') && !e.repeat) triggerExecute();
    if ((k === 'Digit1' || ch === '1') && !e.repeat) switchWeapon('katana');
    if ((k === 'Digit2' || ch === '2') && !e.repeat) switchWeapon('dual');
    if ((k === 'Digit3' || ch === '3') && !e.repeat) switchWeapon('scythe');
    if ((k === 'Digit4' || ch === '4') && !e.repeat) switchWeapon('spear');
    if ((k === 'KeyV' || ch === 'v') && !e.repeat) {
      if (hero.heroId === 'ziyuan') toggleDragonForm();
      else switchWeapon();
    }
    if ((k === 'KeyR' || ch === 'r') && !e.repeat) { enterPlayMode(); startAction('flask'); }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.code || '';
    const ch = (e.key || '').toLowerCase();
    if (k === 'KeyA' || k === 'ArrowLeft' || ch === 'a')  keys.left = false;
    if (k === 'KeyD' || k === 'ArrowRight' || ch === 'd') keys.right = false;
    if (k === 'KeyS' || k === 'ArrowDown' || ch === 's')  keys.down = false;
    if (k === 'KeyW' || k === 'ArrowUp' || ch === 'w')    keys.up = false;
    if (k === 'Space')                                     keys.jumpHeld = false;
    if (k === 'KeyJ' || k === 'KeyZ' || ch === 'j' || ch === 'z') { keys.atkHeld = false; releaseChargedDraw(); }
    if ((k === 'KeyW' || k === 'ArrowUp' || k === 'Space' || ch === 'w') && hero.vy < -230) hero.vy *= 0.58;
  });
  window.addEventListener('blur', clearAllKeys);

  // Unified Pointer-Safe Canvas Interaction (Mouse + Mobile Touch for Map, Pause, HUD Weapon Slots & Defeat Restart!)
  canvas.addEventListener('pointerdown', (e) => {
    BGM.unlock();
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * W;
    const cy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * H;
    if (state.bossIntro && state.bossIntro.t > 0.35) {
      state.bossIntro = null;
      state.flashCol = '#ffffff'; state.flashAlpha = 0.24;
      return;
    }
    if (arena && arena.active && arena.dead) {
      clearAllKeys();
      arena.startArena();
      hero.action = 'idle'; hero.actT = 0;
      return;
    }
    if (arena && arena.active && arena.mapOpen) {
      arena.handleMapClick(cx, cy, W, H);
      return;
    }
    if (arena && arena.active && arena.paused) {
      arena.handlePauseClick(cx, cy, W, H);
      return;
    }
    // Click/Tap Top-Right 2D Mini-Map to expand Full World Map!
    if (e.button === 0 && arena && arena.active && cx >= W - 220 && cy <= 108) {
      clearAllKeys();
      arena.toggleWorldMap(true);
      return;
    }
    // Click/Tap Bottom-Left HUD 4-Weapon Action Slots (1 太刀 / 2 双刃 / 3 血镰 / 4 雷枪) to hot-swap weapon!
    if (e.button === 0 && arena && arena.active && cx >= 16 && cx <= 268 && cy >= H - 56 && cy <= H - 10) {
      const idx = Math.floor((cx - 16) / 64);
      if (WEAPON_ORDER[idx]) { switchWeapon(WEAPON_ORDER[idx]); return; }
    }
    // On touch devices, use the dedicated Pro Mobile Gamepad instead of accidental canvas-tap slashes
    if (e.pointerType === 'touch') return;
    if (e.button === 0) { keys.atkHeld = true; triggerAttack(); }
    else if (e.button === 1) { e.preventDefault(); triggerGrapple(); }
    else if (e.button === 2) triggerParry();
  });
  window.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch' && e.button === 0 && keys.atkHeld) { keys.atkHeld = false; releaseChargedDraw(); }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // ==================== Pro Multi-Touch Sliding Virtual Joystick & Mobile Gamepad ====================
  const joyBase = document.getElementById('joyBase');
  const joyKnob = document.getElementById('joyKnob');
  if (joyBase && joyKnob) {
    let joyPtrId = null;
    const maxR = 36;
    const updateJoy = (clientX, clientY) => {
      const rect = joyBase.getBoundingClientRect();
      const ox = rect.left + rect.width * 0.5;
      const oy = rect.top + rect.height * 0.5;
      let dx = clientX - ox, dy = clientY - oy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      joyKnob.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      heldTouch.left  = dx < -12;
      heldTouch.right = dx > 12;
      heldTouch.down  = dy > 22 && Math.abs(dy) > Math.abs(dx) * 0.72;
      if (heldTouch.left || heldTouch.right) enterPlayMode();
    };
    const resetJoy = () => {
      joyPtrId = null;
      joyBase.classList.remove('active');
      joyKnob.style.transform = 'translate3d(0,0,0)';
      heldTouch.left = false; heldTouch.right = false; heldTouch.down = false;
    };
    joyBase.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      BGM.unlock();
      joyPtrId = e.pointerId;
      joyBase.classList.add('active');
      if (joyBase.setPointerCapture) { try { joyBase.setPointerCapture(e.pointerId); } catch {} }
      updateJoy(e.clientX, e.clientY);
    });
    joyBase.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPtrId) return;
      e.preventDefault();
      updateJoy(e.clientX, e.clientY);
    });
    joyBase.addEventListener('pointerup', (e) => { if (e.pointerId === joyPtrId) resetJoy(); });
    joyBase.addEventListener('pointercancel', (e) => { if (e.pointerId === joyPtrId) resetJoy(); });
  }

  // Primary Mobile Attack Button (Tap = Combo Slash, Hold & Release = Weapon Charged Ultimate!)
  document.querySelectorAll('[data-atk]').forEach((btn) => {
    let atkPtr = null;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      BGM.unlock();
      atkPtr = e.pointerId;
      btn.classList.add('pressed');
      if (btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch {} }
      keys.atkHeld = true;
      triggerAttack();
    });
    const endAtk = (e) => {
      if (e.pointerId !== atkPtr) return;
      atkPtr = null;
      btn.classList.remove('pressed');
      keys.atkHeld = false;
      releaseChargedDraw();
    };
    btn.addEventListener('pointerup', endAtk);
    btn.addEventListener('pointercancel', endAtk);
  });

  document.querySelectorAll('[data-hold]').forEach((btn) => {
    const dir = btn.dataset.hold;
    const on = (e) => { e.preventDefault(); heldTouch[dir] = true; if (dir !== 'down') enterPlayMode(); };
    const off = () => { heldTouch[dir] = false; };
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointerleave', off);
    btn.addEventListener('pointercancel', off);
  });
  document.querySelectorAll('[data-tap]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      BGM.unlock();
      const t = btn.dataset.tap;
      if (t === 'jump') { heldTouch.jump = true; triggerJump(); }
      else if (t === 'roll') triggerRoll();
      else if (t === 'attack') triggerAttack();
      else if (t === 'parry') triggerParry();
      else if (t === 'iai') triggerIai();
      else if (t === 'slam') triggerSlam();
      else if (t === 'grapple') triggerGrapple();
      else if (t === 'kunai') triggerKunai();
      else if (t === 'talisman') triggerTalisman();
      else if (t === 'weapon') { if (hero.heroId === 'ziyuan') toggleDragonForm(); else switchWeapon(); }
      else if (t === 'execute') triggerExecute();
      else if (t === 'flask') { enterPlayMode(); startAction('flask'); }
    });
    if (btn.dataset.tap === 'jump') {
      const stopJump = () => { heldTouch.jump = false; };
      btn.addEventListener('pointerup', stopJump);
      btn.addEventListener('pointerleave', stopJump);
      btn.addEventListener('pointercancel', stopJump);
    }
  });

  // One-Tap Fullscreen + Landscape Lock Button for Mobile Devices
  const btnFullscreen = document.getElementById('btnFullscreen');
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) {
          const el = document.documentElement;
          if (el.requestFullscreen) await el.requestFullscreen();
          else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
        } else {
          if (document.exitFullscreen) await document.exitFullscreen();
        }
      } catch {}
    });
  }

  let lastTs = performance.now(), fpsFrames = 0, fpsAccum = 0, lastFrameErrMsg = '';
  function frame(now) {
    // Schedule next animation frame FIRST so no transient exception can ever freeze the game loop!
    requestAnimationFrame(frame);
    const rawDt = (now - lastTs) / 1000;
    lastTs = now;
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 0.016;
    fpsFrames++; fpsAccum += dt;
    if (fpsAccum >= 0.4) {
      state.fps = Math.round(fpsFrames / Math.max(0.001, fpsAccum));
      fpsFrames = 0; fpsAccum = 0;
      if (hudFps) hudFps.textContent = state.fps + ' FPS';
    }
    try {
      if (!Number.isFinite(hero.x) || !Number.isFinite(hero.y)) {
        hero.x = 240; hero.y = getFloorY(240); hero.vx = 0; hero.vy = 0;
      }
      if (shockwaves.length > 24) shockwaves.splice(0, shockwaves.length - 24);
      if (slashLines.length > 28) slashLines.splice(0, slashLines.length - 28);
      if (slashScars.length > 24) slashScars.splice(0, slashScars.length - 24);
      step(dt);
      render();
    } catch (err) {
      const msg = String((err && err.stack) || err);
      if (msg !== lastFrameErrMsg) {
        lastFrameErrMsg = msg;
        console.error('[Cells frame guard]', err);
      }
    }

    const meta = ACTIONS[hero.action] || ACTIONS.idle;
    const pct = Math.min(100, Math.round(((hero.actT % meta.dur) / meta.dur) * 100));
    if (hudAction) hudAction.textContent = meta.name;
    if (hudFrame) hudFrame.textContent = '帧进度 ' + pct + '%';
    if (hudCombo) hudCombo.textContent = '连击 ' + hero.comboCount;
  }

  // ---------------- Dead Cells Live Combat Arena & 3-Scroll Upgrade Picker ----------------
  const scrollOverlay = document.getElementById('scrollOverlay');
  const scrollGrid = document.getElementById('scrollGrid');
  const btnArena = document.getElementById('btnArena');
  const btnArenaPanel = document.getElementById('btnArenaPanel');

  function renderScrollChoices(pool, meta) {
    if (!scrollOverlay || !scrollGrid) return;
    if (!pool) { scrollOverlay.classList.remove('show'); return; }
    clearAllKeys();
    const kickerEl = scrollOverlay.querySelector('.scroll-kicker');
    const titleEl = scrollOverlay.querySelector('.scroll-modal h3');
    if (kickerEl) kickerEl.textContent = (meta && meta.kicker) || '血月赐福 · 秘卷择一';
    if (titleEl) titleEl.textContent = (meta && meta.title) || '择一枚红月秘卷强化战力';
    scrollGrid.innerHTML = pool.map((sc) =>
      '<button type="button" class="scroll-opt" data-scroll="' + sc.id + '" style="--sc:' + sc.col + '">' +
      '<span class="sc-tag">' + sc.tag + '</span>' +
      '<strong>' + sc.title + '</strong>' +
      '<small>' + sc.desc + '</small>' +
      '</button>'
    ).join('');
    scrollGrid.querySelectorAll('[data-scroll]').forEach((b) => {
      b.addEventListener('click', () => arena.chooseScroll(b.dataset.scroll));
    });
    scrollOverlay.classList.add('show');
  }

  function setStageById(id, opts = {}) {
    const found = STAGES.find((s) => s.id === id) || STAGES[0];
    currentStage = found;
    WORLD_W = found.worldW;
    WALL_R = WORLD_W - 42;
    LANTERNS = found.lanterns;
    PLATFORMS = found.platforms.map((p) => Object.assign({ baseX: p.x, baseY: p.y, dx: 0, dy: 0 }, p));
    state.stageBannerT = 2.6;
    state.stageFade = 0.85;
    if (!opts.keepPos) {
      hero.x = Math.min(WORLD_W - 120, Math.max(180, found.id === 'tenshu' ? 320 : 240));
      hero.y = FLOOR_Y;
      hero.vx = 0; hero.vy = 0; hero.grounded = true;
      state.camX = Math.max(W * 0.5, Math.min(WORLD_W - W * 0.5, hero.x + 80));
    }
    syncStageUi();
    return found;
  }

  function getWorldState() {
    return { stage: currentStage, worldW: WORLD_W, wallL: WALL_L, wallR: WALL_R, floorY: FLOOR_Y, getFloorY, platforms: PLATFORMS };
  }

  const victoryOverlay = document.getElementById('victoryOverlay');
  const victoryStatsEl = document.getElementById('victoryStats');
  const victorySubEl = document.getElementById('victorySub');
  const btnVictoryNext = document.getElementById('btnVictoryNext');
  const btnVictoryClose = document.getElementById('btnVictoryClose');

  let lastVictorySummary = null;
  function showVictoryModal(summary) {
    if (!victoryOverlay) return;
    if (!summary) { lastVictorySummary = null; victoryOverlay.classList.remove('show'); return; }
    lastVictorySummary = summary;
    const vTitle = victoryOverlay.querySelector('h3');
    const vKick = victoryOverlay.querySelector('.scroll-kicker');
    if (vKick) vKick.textContent = (summary.chapterName || '第一章 · 朱汐宫') + ' · 全境肃清';
    if (vTitle) {
      vTitle.textContent = summary.chapterId === 'ch2'
        ? '🏆 龙咒斩断 · 紫渊堕龙宫通关！'
        : '🏆 斩首鬼门将 · 第一章通关！';
    }
    if (btnVictoryNext) {
      btnVictoryNext.textContent = summary.hasNextChapter
        ? '🐉 前往第二章 · 紫渊堕龙宫'
        : '⚔ 挑战下一轮回阶级';
    }
    if (victorySubEl) {
      victorySubEl.textContent = summary.hasNextChapter
        ? ('已斩破 ' + (summary.bossName || '鬼门将') + ' · 第二章《紫渊堕龙宫》已开启！')
        : (summary.unlockedNewBc
          ? ('🎉 恭喜解锁高难阶级：' + summary.nextBcName + '！')
          : ('已征服 ' + summary.bcName + ' · ' + (summary.bossName || '关底首领') + ' 伏诛！'));
    }
    if (victoryStatsEl) {
      victoryStatsEl.innerHTML =
        '<div><span>通关耗时</span><b>' + summary.timeStr + '</b></div>' +
        '<div><span>演武评级</span><b style="color:' + summary.rankCol + '">' + summary.rank + ' · ' + summary.rankSub + '</b></div>' +
        '<div><span>斩杀总数</span><b>' + summary.kills + ' 敌</b></div>' +
        '<div><span>收集月魄</span><b style="color:#63f5ff">💠 ' + summary.cells + '</b></div>' +
        '<div><span>最高连击</span><b style="color:#ffe38a">' + summary.maxCombo + ' 连</b></div>' +
        '<div><span>当前难度</span><b>' + summary.bcName + '</b></div>';
    }
    victoryOverlay.classList.add('show');
  }

  if (btnVictoryNext) {
    btnVictoryNext.addEventListener('click', () => {
      const goCh2 = !!(lastVictorySummary && lastVictorySummary.hasNextChapter);
      showVictoryModal(null);
      if (arena) {
        if (goCh2) {
          selectChapterUi('ch2');
          arena.selectChapter('ch2');
        } else {
          if (arena.selectNextBc) arena.selectNextBc();
          arena.startArena();
        }
        syncStageUi();
        syncAltarUi();
      }
    });
  }
  if (btnVictoryClose) {
    btnVictoryClose.addEventListener('click', () => {
      showVictoryModal(null);
      if (arena && arena.active) toggleArenaMode();
    });
  }

  function haptic(pat) {
    try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pat); } catch {}
  }

  const arena = window.FeiyueCombatArena ? new window.FeiyueCombatArena({
    FLOOR_Y, WALL_L, hero, rig, projectiles, particles, shockwaves, slashLines, SFX, haptic,
    getWorldState, setStageById, computeLanternWarmth,
    getViewBounds: () => {
      const z = Math.max(0.75, state.zoom);
      const halfW = W / (2 * z) + 230;
      return { left: state.camX - halfW, right: state.camX + halfW, camX: state.camX, camY: state.camY, zoom: z, W, H };
    },
    getWeaponState: () => {
      const tbl = hero.heroId === 'ziyuan' ? BODY_ASPECTS : WEAPONS;
      return { current: getWeapon(), list: WEAPON_ORDER.map((id) => tbl[id]) };
    },
    switchWeapon,
    triggerBossFinisher: (title, sub) => {
      state.bossFinisher = { t: 0, dur: 1.38, title, sub };
    },
    onRoomChange: (room, silent) => {
      currentStage = room;
      WORLD_W = room.worldW || 1800;
      WALL_R = WORLD_W - 42;
      LANTERNS = room.lanterns || [];
      PLATFORMS = (room.platforms || []).map((p) => Object.assign({ baseX: p.x, baseY: p.y, dx: 0, dy: 0 }, p));
      // Clean transient room VFX, pending multi-hit queues & locked hero states so nothing bleeds across room transitions!
      clearAllKeys();
      hero.echoQueue.length = 0;
      hero.cmdBuf = null; hero.atkBuf = 0; hero.jumpBuf = 0; hero.grapple = null;
      if (hero.action === 'slam' || hero.action === 'hurt' || hero.action === 'iai' || hero.action === 'roll') {
        hero.action = 'idle'; hero.actT = 0;
      }
      state.bossIntro = null;
      afterimages.length = 0; floorCracks.length = 0; waterRipples.length = 0;
      stoneDebris.length = 0; slashLines.length = 0; slashScars.length = 0; cutFlashes.length = 0;
      if (rig && rig.resetPhysics) rig.resetPhysics(hero.x, hero.y, hero.facing);
      // Snap camera smoothly into the newly entered room so it NEVER pans wildly across old coordinates!
      const halfW = W / (2 * state.zoom), halfH = H / (2 * state.zoom);
      const minY = room.worldMinY || 0, maxY = room.worldMaxY || 560;
      state.camX = Math.max(halfW, Math.min(WORLD_W - halfW, hero.x + hero.facing * 40));
      state.camY = Math.max(minY + halfH, Math.min(maxY - halfH, hero.y - 115));
      if (!silent) state.stageFade = 0.72;
      activeZoneBanner = { title: '【' + room.code + (room.tierTag ? (' · ' + room.tierTag) : '') + '】' + room.name, sub: room.sub, col: room.col };
      state.stageBannerT = 2.5;
      if (room.bgm) BGM.play(room.bgm, room.bgmTitle || room.name);
      const roomImg = biomeImages[room.biome || 'palace'];
      if (roomImg && typeof roomImg.decode === 'function') roomImg.decode().catch(() => {});
      syncStageUi(room.id);
    },
    onZoneChange: (z) => {
      activeZoneBanner = { title: z.name, sub: z.sub, col: z.col };
      state.stageBannerT = 2.4;
      if (z.bgm) BGM.play(z.bgm, z.bgmTitle || z.name);
      syncStageUi(z.id);
    },
    triggerBossIntro: (cg) => {
      state.bossIntro = Object.assign({ t: 0, dur: 2.4 }, cg);
      if (cg.kind === 'boss') {
        if (cg.theme === 'dragon') BGM.play('dragon_boss', '血渊堕龙 · 沧溟终战');
        else BGM.play('boss', '业火修罗 · 血月太鼓决战');
      } else if (cg.kind === 'elite') {
        if (cg.theme === 'dragon') BGM.play('dragon_elite', '镇宫龙将 · 紫渊战鼓');
        else BGM.play('elite', '赤甲鬼将 · 武士战鼓（重混版）');
      }
    },
    onBossPhase2: () => {
      BGM.setBossPhase2(true);
    },
    triggerKillSlow: (dur) => {
      state.killSlowT = Math.max(state.killSlowT, dur || 0.45);
    },
    spawnBurst, spawnPopup, spawnSlashScar, spawnDebris, spawnWaterRipple, triggerShake, triggerZoomPunch, triggerImpactFrame, addAfterimage,
    flash: (col, a) => { state.flashCol = col; state.flashAlpha = Math.max(state.flashAlpha, a); },
    setHitstop: (t) => { state.hitstop = Math.max(state.hitstop, t); },
    onScrollChoice: renderScrollChoices,
    onVictory: (summary) => {
      if (summary) BGM.play('palace', '绯樱夜月 · 朱汐凯旋');
      showVictoryModal(summary);
    },
    onMetaChange: () => { if (typeof syncAltarUi === 'function') syncAltarUi(); syncStageUi(); },
  }) : null;

  // ---------------- 5-Zone Quick-Jump Bar & Boss Stem Cell (0BC-3BC) Bar ----------------
  const stageBarEl = document.getElementById('stageBar');
  const bcBarEl = document.getElementById('bcBar');
  const titleBcBarEl = document.getElementById('titleBcBar');
  const titleOverlayEl = document.getElementById('titleOverlay');
  const btnStartRunEl = document.getElementById('btnStartRun');
  const btnTitleAltarEl = document.getElementById('btnTitleAltar');
  const titleCellBankEl = document.getElementById('titleCellBank');
  const titleClearStatEl = document.getElementById('titleClearStat');
  const stageDescEl = document.getElementById('stageFeatureDesc');

  function dismissTitleOverlay() {
    if (!state.titleOpen) return;
    state.titleOpen = false;
    if (titleOverlayEl) titleOverlayEl.classList.remove('show');
    BGM.unlock();
    SFX.sheath();
    state.stageBannerT = 2.6;
    clearAllKeys();
    enterPlayMode();
  }

  if (btnStartRunEl) btnStartRunEl.addEventListener('click', dismissTitleOverlay);
  // 标题界面：双栏沉浸式角色展示厅（绯月 / 紫苑）与紫苑人/真龙立绘切换
  const titleCardEl = document.getElementById('titleCard');
  const heroRosterEl = document.getElementById('heroRoster');
  const showcaseFrameEl = document.getElementById('showcaseFrame');
  const showcaseImgEl = document.getElementById('showcaseImg');
  const showcaseTopBadgeEl = document.getElementById('showcaseTopBadge');
  const showcaseTapHintEl = document.getElementById('showcaseTapHint');
  const showcaseNameEl = document.getElementById('showcaseName');
  const showcaseTitleEl = document.getElementById('showcaseTitle');
  const showcaseFormSegEl = document.getElementById('showcaseFormSeg');
  const ziyuanRosterImgEl = document.getElementById('ziyuanRosterImg');
  const heroDetailDescEl = document.getElementById('heroDetailDesc');
  const heroDetailTagsEl = document.getElementById('heroDetailTags');
  const ZIYUAN_HUMAN_PORTRAIT = './assets/ziyuan-human-portrait.png?v=2d56';
  const ZIYUAN_DRAGON_PORTRAIT = './assets/ziyuan-dragon-portrait.png?v=2d56';
  // 预加载紫苑双形态新立绘，切换秒开零闪烁
  [ZIYUAN_HUMAN_PORTRAIT, ZIYUAN_DRAGON_PORTRAIT].forEach((u) => { const im = new Image(); im.src = u; });
  let ziyuanPreviewDragon = false;
  let showcaseHeroCur = 'feiyue';

  function swapShowcaseImage(src) {
    if (!showcaseImgEl) return;
    if (showcaseImgEl.getAttribute('src') === src) return;
    showcaseImgEl.classList.add('switching');
    let done = false;
    const clear = () => {
      if (done) return;
      done = true;
      showcaseImgEl.classList.remove('switching');
    };
    showcaseImgEl.onload = clear;
    setTimeout(clear, 190);
    showcaseImgEl.src = src;
  }

  function syncTitleShowcase(hid) {
    showcaseHeroCur = hid;
    const isZ = hid === 'ziyuan';
    if (titleCardEl) titleCardEl.dataset.theme = isZ ? (ziyuanPreviewDragon ? 'dragon' : 'ziyuan') : 'feiyue';
    if (showcaseFrameEl) showcaseFrameEl.classList.toggle('is-ziyuan', isZ);
    if (showcaseTapHintEl) showcaseTapHintEl.hidden = !isZ;
    if (showcaseFormSegEl) {
      showcaseFormSegEl.hidden = !isZ;
      showcaseFormSegEl.querySelectorAll('[data-form]').forEach((b) => {
        b.classList.toggle('active', (b.dataset.form === 'dragon') === ziyuanPreviewDragon);
      });
    }
    const brandAv = document.querySelector('.brand-avatar');
    if (!isZ) {
      const fSrc = '/feiyue/media/portrait-hero.webp';
      swapShowcaseImage(fSrc);
      if (brandAv) { brandAv.src = fSrc; brandAv.alt = '绯月'; }
      if (showcaseTopBadgeEl) showcaseTopBadgeEl.textContent = '首位轮回者 · 朱汐剑侍';
      if (showcaseNameEl) showcaseNameEl.textContent = '绯月';
      if (showcaseTitleEl) showcaseTitleEl.textContent = '红月剑姬';
      if (heroDetailDescEl) heroDetailDescEl.textContent = '极速闪避 · 见切弹反 · 四刃品质词条随心切，长按 J 施放奥义一闪。';
      if (heroDetailTagsEl) {
        heroDetailTagsEl.classList.remove('ziyuan-tags');
        heroDetailTagsEl.innerHTML = '<span>1 太刀</span><span>2 双刃</span><span>3 血镰</span><span>4 雷枪</span>';
      }
    } else {
      const zSrc = ziyuanPreviewDragon ? ZIYUAN_DRAGON_PORTRAIT : ZIYUAN_HUMAN_PORTRAIT;
      swapShowcaseImage(zSrc);
      if (ziyuanRosterImgEl) ziyuanRosterImgEl.src = zSrc;
      if (brandAv) { brandAv.src = zSrc; brandAv.alt = ziyuanPreviewDragon ? '紫苑·真龙' : '紫苑'; }
      if (showcaseTopBadgeEl) showcaseTopBadgeEl.textContent = ziyuanPreviewDragon ? '真龙解放 · 紫渊女帝' : '第二位轮回者 · 无兵体修';
      if (showcaseNameEl) showcaseNameEl.textContent = '紫苑';
      if (showcaseTitleEl) showcaseTitleEl.textContent = ziyuanPreviewDragon ? '紫渊龙姬' : '紫渊龙裔';
      if (heroDetailDescEl) {
        heroDetailDescEl.textContent = ziyuanPreviewDragon
          ? '真龙形态：攻击 ×1.35、范围 ×1.22、龙鳞减伤，Q 发射 420px「紫渊龙息」，三段跳长按展翼滑翔。'
          : '纯身体强化（无冷兵器）：攻击叠龙印攒龙魂，Q 瞬充 +45%，满 40% 按 V 爆发化身「紫渊真龙」。';
      }
      if (heroDetailTagsEl) {
        heroDetailTagsEl.classList.add('ziyuan-tags');
        heroDetailTagsEl.innerHTML = '<span>1 龙爪</span><span>2 龙尾</span><span>3 龙翼</span><span>4 逆鳞</span>';
      }
    }
  }

  if (showcaseFrameEl) {
    showcaseFrameEl.addEventListener('click', (e) => {
      if (showcaseHeroCur !== 'ziyuan') return;
      if (e.target && e.target.closest && e.target.closest('#showcaseFormSeg')) return;
      ziyuanPreviewDragon = !ziyuanPreviewDragon;
      syncTitleShowcase('ziyuan');
      SFX.bodyResonate();
    });
  }
  if (showcaseFormSegEl) {
    showcaseFormSegEl.querySelectorAll('[data-form]').forEach((b) => {
      b.addEventListener('click', () => {
        ziyuanPreviewDragon = b.dataset.form === 'dragon';
        syncTitleShowcase('ziyuan');
        SFX.bodyResonate();
      });
    });
  }
  if (heroRosterEl) {
    const cards = heroRosterEl.querySelectorAll('[data-hero]');
    cards.forEach((card) => {
      const pick = () => {
        const hid = card.dataset.hero;
        if (!hid) return;
        cards.forEach((c) => {
          const on = c.dataset.hero === hid;
          c.classList.toggle('active', on);
          const st = c.querySelector('.hero-status');
          if (st) st.textContent = on ? '已出战' : '可出战';
        });
        setHeroId(hid);
        syncTitleShowcase(hid);
        if (hid === 'ziyuan') SFX.bodyResonate();
        else SFX.sheath();
      };
      card.addEventListener('click', pick);
    });
  }
  if (btnTitleAltarEl) {
    btnTitleAltarEl.addEventListener('click', () => {
      BGM.unlock();
      if (typeof toggleDrawer === 'function') toggleDrawer(true);
    });
  }

  function syncStageUi(activeRoomId) {
    const ch = (arena && arena.getChapter) ? arena.getChapter() : null;
    const w = ch || window.FEIYUE_WORLD;
    const rId = activeRoomId || (arena && arena.currentRoomId) || (w && w.startRoom) || 'r1_gate';
    const curR = (w && w.rooms && w.rooms[rId]) || currentStage;
    const chTagEl = document.querySelector('.chapter-tag');
    if (chTagEl && ch) chTagEl.textContent = ch.fullTitle || ch.name;
    const titleKickEl = document.querySelector('.title-kicker');
    if (titleKickEl && ch) titleKickEl.textContent = 'CRIMSON SAMSARA · ' + (ch.fullTitle || ch.name);
    if (canvas && ch) canvas.setAttribute('aria-label', '血月轮回' + (ch.fullTitle || ch.name) + '游戏画布');
    const curChId = (ch && ch.id) || 'ch1';
    for (const cbar of [document.getElementById('titleChapterBar'), document.getElementById('drawerChapterBar')]) {
      if (!cbar) continue;
      cbar.querySelectorAll('[data-chapter]').forEach((b) => {
        b.classList.toggle('active', b.dataset.chapter === curChId);
      });
    }
    if (btnStartRunEl) {
      btnStartRunEl.textContent = curChId === 'ch2'
        ? '🐉 踏入紫渊堕龙宫 · 破除龙咒'
        : '⚔ 踏入朱汐宫 · 开启轮回';
    }
    if (stageBarEl) {
      stageBarEl.querySelectorAll('[data-zone]').forEach((b) => {
        b.classList.toggle('active', b.dataset.zone === rId);
      });
    }
    if (stageDescEl && curR) {
      const visCnt = arena && arena.visitedRooms ? Object.keys(arena.visitedRooms).length : 1;
      const totCnt = w ? w.roomList.length : 11;
      stageDescEl.textContent = curR.name + ' · 探索 ' + visCnt + '/' + totCnt + ' 房 · ' + curR.sub;
    }
    if (arena && arena.getMetaSnapshot) {
      const snap = arena.getMetaSnapshot();
      for (const bar of [bcBarEl, titleBcBarEl]) {
        if (!bar) continue;
        bar.querySelectorAll('[data-bc]').forEach((b) => {
          const bc = parseInt(b.dataset.bc, 10) || 0;
          const unlocked = bc <= (snap.maxBc || 0);
          b.classList.toggle('active', bc === (snap.activeBc || 0));
          b.classList.toggle('locked', !unlocked);
          b.title = unlocked ? '点击切换轮回业火阶级' : '通关上一阶级天守御殿后解锁';
        });
      }
      if (titleCellBankEl) titleCellBankEl.textContent = '💠 ' + (snap.bank || 0) + ' 月魄';
      if (titleClearStatEl) {
        titleClearStatEl.textContent = (snap.clears || 0) > 0
          ? ('🏆 已破轮回 ' + snap.clears + ' 次 · 最高 ' + (snap.maxBc || 0) + ' 阶')
          : '初入朱汐宫 · 首位轮回者出阵';
      }
    }
  }

  function selectChapterUi(chId) {
    if (!arena || !arena.selectChapter) return;
    arena.selectChapter(chId);
    const ch = arena.getChapter();
    if (titleCardEl && chId === 'ch2' && showcaseHeroCur === 'feiyue') {
      titleCardEl.dataset.theme = 'ziyuan';
    }
    syncStageUi(ch.startRoom);
    syncAltarUi();
  }

  for (const cbar of [document.getElementById('titleChapterBar'), document.getElementById('drawerChapterBar')]) {
    if (!cbar) continue;
    cbar.querySelectorAll('[data-chapter]').forEach((b) => {
      b.addEventListener('click', () => {
        const chId = b.dataset.chapter;
        selectChapterUi(chId);
        if (chId === 'ch2') SFX.bodyResonate(); else SFX.sheath();
        if (cbar.id === 'drawerChapterBar') toggleDrawer(false);
      });
    });
  }

  if (stageBarEl) {
    stageBarEl.querySelectorAll('[data-zone]').forEach((b) => {
      b.addEventListener('click', () => {
        const zId = b.dataset.zone;
        enterPlayMode();
        state.targetZoom = 1;
        document.querySelectorAll('[data-zoom]').forEach((x) => x.classList.toggle('active', x.dataset.zoom === '1'));
        if (arena && !arena.active) {
          arena.startArena(zId);
          if (btnArena) { btnArena.classList.add('on'); btnArena.textContent = '↺ 重开'; }
          if (btnArenaPanel) { btnArenaPanel.classList.add('on'); btnArenaPanel.textContent = '⚔ 退出闯关'; }
        } else if (arena && arena.teleportToZone) {
          arena.teleportToZone(zId);
        }
        toggleDrawer(false);
        syncUi();
      });
    });
  }

  for (const bar of [bcBarEl, titleBcBarEl]) {
    if (!bar) continue;
    bar.querySelectorAll('[data-bc]').forEach((b) => {
      b.addEventListener('click', () => {
        const bc = parseInt(b.dataset.bc, 10) || 0;
        if (!arena || !arena.selectBcTier) return;
        if (!arena.selectBcTier(bc)) {
          spawnPopup(hero.x, hero.y - 134, '通关上一阶级天守御殿解锁 ' + bc + ' 阶轮回!', '#ffe38a', false);
        } else {
          SFX.sheath();
          syncStageUi();
        }
      });
    });
  }
  syncStageUi();

  // ---------------- Cell Permanent Altar & Unlockable Blade VFX Theme Controls ----------------
  const altarBankEl = document.getElementById('altarCellBank');
  const altarListEl = document.getElementById('altarList');
  const vfxThemeSeg = document.getElementById('vfxThemeSeg');

  function syncAltarUi() {
    if (!arena || !arena.getMetaSnapshot) return;
    const snap = arena.getMetaSnapshot();
    if (altarBankEl) altarBankEl.textContent = '💠 ' + snap.bank + ' 月魄';
    if (altarListEl) {
      altarListEl.innerHTML = snap.upgrades.map((u) => {
        const maxed = u.lv >= u.max;
        const canBuy = !maxed && snap.bank >= u.cost;
        return '<button type="button" class="altar-btn' + (maxed ? ' maxed' : canBuy ? ' ready' : '') + '" data-altar="' + u.id + '"' + (maxed ? ' disabled' : '') + '>' +
          '<div class="altar-top"><b>' + u.name + '</b><span>Lv.' + u.lv + '/' + u.max + '</span></div>' +
          '<small>' + u.desc + '</small>' +
          '<em class="altar-cost">' + (maxed ? '已满级' : ('💠 ' + u.cost + ' 升级')) + '</em>' +
          '</button>';
      }).join('');
      altarListEl.querySelectorAll('[data-altar]').forEach((b) => {
        b.addEventListener('click', () => {
          if (arena.buyMetaUpgrade(b.dataset.altar)) {
            SFX.flask();
            syncAltarUi();
          }
        });
      });
    }
    if (vfxThemeSeg) {
      vfxThemeSeg.querySelectorAll('[data-vfx]').forEach((b) => {
        const id = b.dataset.vfx;
        const unlocked = snap.unlockedThemes.includes(id);
        b.classList.toggle('active', snap.activeTheme === id);
        b.classList.toggle('locked', !unlocked);
        b.title = unlocked ? '点击切换剑气配色' : '需在月魄祭坛解锁「剑气幻彩」';
      });
    }
  }

  if (vfxThemeSeg) {
    vfxThemeSeg.querySelectorAll('[data-vfx]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!arena || !arena.selectVfxTheme) return;
        const ok = arena.selectVfxTheme(b.dataset.vfx);
        if (!ok) {
          spawnPopup(hero.x, hero.y - 130, '需先在月魄祭坛解锁幻彩!', '#ffe38a', false);
        } else {
          SFX.sheath();
          syncAltarUi();
        }
      });
    });
  }
  syncAltarUi();

  // ---------------- Collapsible Side Drawer (Cell Altar & Action Showcase) ----------------
  const workspaceEl = document.getElementById('workspace');
  const btnDrawer = document.getElementById('btnDrawer');
  const btnDrawerClose = document.getElementById('btnDrawerClose');

  function toggleDrawer(force) {
    if (!workspaceEl) return;
    const open = typeof force === 'boolean' ? force : !workspaceEl.classList.contains('drawer-open');
    workspaceEl.classList.toggle('drawer-open', open);
    if (btnDrawer) btnDrawer.classList.toggle('on', open);
  }
  if (btnDrawer) btnDrawer.addEventListener('click', () => toggleDrawer());
  if (btnDrawerClose) btnDrawerClose.addEventListener('click', () => toggleDrawer(false));

  function toggleArenaMode() {
    if (!arena) return;
    if (state.titleOpen) dismissTitleOverlay();
    if (arena.active) {
      // Top button restarts cleanly; panel button toggles sandbox!
      enterPlayMode();
      state.targetZoom = 1;
      document.querySelectorAll('[data-zoom]').forEach((x) => x.classList.toggle('active', x.dataset.zoom === '1'));
      arena.startArena();
    } else {
      enterPlayMode();
      state.targetZoom = 1;
      document.querySelectorAll('[data-zoom]').forEach((x) => x.classList.toggle('active', x.dataset.zoom === '1'));
      arena.startArena();
      if (btnArena) { btnArena.classList.add('on'); btnArena.textContent = '↺ 重开'; }
      if (btnArenaPanel) { btnArenaPanel.classList.add('on'); btnArenaPanel.textContent = '⚔ 退出闯关'; }
    }
    syncUi();
  }

  if (btnArena) btnArena.addEventListener('click', toggleArenaMode);
  if (btnArenaPanel) btnArenaPanel.addEventListener('click', () => {
    if (!arena) return;
    if (arena.active) {
      arena.stopArena();
      if (btnArena) { btnArena.classList.remove('on'); btnArena.textContent = '⚔ 闯关'; }
      if (btnArenaPanel) { btnArenaPanel.classList.remove('on'); btnArenaPanel.textContent = '⚔ 进入朱汐宫'; }
      syncUi();
    } else {
      toggleArenaMode();
    }
  });

  const btnWorldMap = document.getElementById('btnWorldMap');
  if (btnWorldMap) {
    btnWorldMap.addEventListener('click', () => {
      if (arena && arena.active) arena.toggleWorldMap();
    });
  }

  // Auto-boot directly into playable Stage 1 Metroidvania Central Crossroads!
  if (arena) {
    arena.startArena();
  }

  // ---------------- 3D Render Pipeline & Custom VRM / GLB Model Controls ----------------
  document.querySelectorAll('[data-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-style]').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      if (typeof rig.setRenderStyle === 'function') rig.setRenderStyle(btn.dataset.style);
    });
  });

  const modelFileInput = document.getElementById('modelFileInput');
  const btnImportModel = document.getElementById('btnImportModel');
  const btnFeiyueTint = document.getElementById('btnFeiyueTint');
  const btnResetModel = document.getElementById('btnResetModel');
  const modelStatusEl = document.getElementById('modelStatusText');
  const canvasShell = document.getElementById('canvasShell');
  const dropOverlay = document.getElementById('dropOverlay');

  if (rig) {
    rig.onModelChange = (info) => {
      if (modelStatusEl) {
        if (info.error) modelStatusEl.textContent = '加载失败：' + info.error;
        else if (!info.ready) modelStatusEl.textContent = '正在加载 3D 骨骼与材质...';
        else modelStatusEl.textContent = (info.isVrm ? 'VRM 骨骼 · ' : 'GLB 3D · ') + info.name;
      }
      if (btnFeiyueTint) btnFeiyueTint.disabled = !!info.isCustom;
    };
  }

  async function importModelFile(file) {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!['vrm', 'glb', 'gltf'].includes(ext)) {
      if (modelStatusEl) modelStatusEl.textContent = '仅支持 .vrm / .glb / .gltf 格式';
      return;
    }
    try {
      if (modelStatusEl) modelStatusEl.textContent = '正在解析 ' + file.name + ' ...';
      const buf = await file.arrayBuffer();
      await rig.loadFromArrayBuffer(buf, file.name, true);
    } catch (err) {
      console.error('Model import failed:', err);
      if (modelStatusEl) modelStatusEl.textContent = '解析失败：请确认是标准 .vrm 或 .glb 模型';
    }
  }

  if (btnImportModel && modelFileInput) {
    btnImportModel.addEventListener('click', () => modelFileInput.click());
    modelFileInput.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importModelFile(f);
      e.target.value = '';
    });
  }

  if (btnFeiyueTint) {
    btnFeiyueTint.addEventListener('click', () => {
      const next = !rig.feiyueTintOn;
      rig.setFeiyueTint(next);
      btnFeiyueTint.classList.toggle('on', next);
      btnFeiyueTint.textContent = next ? '🎨 绯月红黑配色：开' : '🎨 绯月红黑配色：关';
    });
  }

  if (btnResetModel) {
    btnResetModel.addEventListener('click', () => {
      if (typeof rig.resetToStarter === 'function') rig.resetToStarter();
    });
  }

  if (canvasShell) {
    let dragDepth = 0;
    const showDrop = (on) => { if (dropOverlay) dropOverlay.classList.toggle('show', on); };
    canvasShell.addEventListener('dragenter', (e) => { e.preventDefault(); dragDepth++; showDrop(true); });
    canvasShell.addEventListener('dragover', (e) => { e.preventDefault(); });
    canvasShell.addEventListener('dragleave', (e) => { e.preventDefault(); dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) showDrop(false); });
    canvasShell.addEventListener('drop', (e) => {
      e.preventDefault();
      dragDepth = 0; showDrop(false);
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) importModelFile(f);
    });
  }

  syncUi();
  requestAnimationFrame(frame);
  }

  if (window.FeiyueRig && window.FEIYUE_ACTIONS) bootStage();
  else window.addEventListener('feiyue-3d-ready', bootStage, { once: true });
})();
