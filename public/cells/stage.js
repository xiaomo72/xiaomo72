/* ============================================================================
 * 绯月细胞 · Cohesive Hand-Painted HD-2D Palace Arena & Combat Stage (r4)
 * - Uses official Crimson Palace painting (/feiyue/media/palace-cover.webp)
 * - Matching inked anime-illustrated Samurai Dummy, Spirit Lantern Turret,
 *   vermilion carved palace rafters & cloud-relief stone bridge floor
 * - 5-layer world integration: palace night lighting on Feiyue, wet-stone floor
 *   reflection, spring squash-stretch, midground+foreground petals & lantern glow!
 * ========================================================================== */
(function () {
  'use strict';

  const W = 960;
  const H = 540;
  const FLOOR_Y = 466;
  const WALL_L = 54;
  const WALL_R = 906;
  const PLATFORMS = [
    { x: 158, y: 326, w: 192 },
    { x: 564, y: 298, w: 200 },
  ];
  const LANTERN_POS = [
    { x: 248, y: 174 },
    { x: 646, y: 158 },
    { x: 834, y: 162 },
  ];

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d', { alpha: false });

  const ACTIONS = window.FEIYUE_ACTIONS;
  const CELL = window.FEIYUE_CELL;
  const rig = new window.FeiyueRig();

  // Official hand-painted Crimson Moon Palace backdrop!
  const palaceImg = new Image();
  let palaceReady = false;
  palaceImg.onload = () => { palaceReady = true; };
  palaceImg.src = '/feiyue/media/palace-cover.webp';

  // ---------------- WebAudio Crisp Action SFX ----------------
  const SFX = {
    on: true,
    ac: null,
    ctx() {
      if (!this.on) return null;
      if (!this.ac) {
        try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
      }
      if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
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
      if (!ac) return;
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource(); src.buffer = buf;
      const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq;
      const g = ac.createGain();
      g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      src.connect(flt).connect(g).connect(ac.destination);
      src.start();
    },
    slash(heavy) {
      this.noise(heavy ? 0.16 : 0.09, heavy ? 900 : 1900, heavy ? 0.11 : 0.075);
      this.tone(heavy ? 420 : 620, heavy ? 110 : 210, heavy ? 0.15 : 0.08, 'sawtooth', heavy ? 0.06 : 0.04);
    },
    hit(crit) {
      this.tone(crit ? 220 : 170, 52, crit ? 0.18 : 0.09, 'square', crit ? 0.09 : 0.055);
      if (crit) this.tone(1180, 1760, 0.14, 'triangle', 0.07, 0.01);
    },
    parry() {
      this.tone(1046, 2093, 0.24, 'triangle', 0.11);
      this.tone(1568, 2637, 0.28, 'sine', 0.09, 0.02);
      this.noise(0.11, 2800, 0.08);
    },
    roll() { this.noise(0.12, 720, 0.06); },
    jump(dbl) { this.tone(dbl ? 440 : 280, dbl ? 760 : 520, 0.1, 'triangle', 0.055); },
    slam() { this.tone(140, 38, 0.26, 'sawtooth', 0.11); this.noise(0.22, 420, 0.12); },
    sheath() { this.tone(1820, 2940, 0.12, 'sine', 0.06); },
    flask() { this.tone(420, 660, 0.12, 'sine', 0.06); this.tone(660, 990, 0.18, 'sine', 0.06, 0.11); },
    hurt() { this.tone(190, 75, 0.16, 'sawtooth', 0.08); },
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
    timeScale: 1,
    time: 0,
    hitstop: 0,
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    flashAlpha: 0,
    flashCol: '#ffffff',
    camX: W / 2,
    camY: H / 2,
    fps: 60,
  };

  const hero = {
    x: 320,
    y: FLOOR_Y,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    wallDir: 0,
    coyote: 0,
    jumpBuf: 0,
    jumpsLeft: 2,
    doubleSpin: 0,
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
  };

  const dummy = { x: 678, y: FLOOR_Y, wobble: 0, wobbleV: 0, flash: 0, totalDmg: 0 };
  const turret = { x: 842, y: FLOOR_Y - 68, cd: 2.2, warn: 0, flash: 0 };

  const projectiles = [];
  const particles = [];
  const afterimages = [];
  const shockwaves = [];
  const slashLines = [];
  const popups = [];

  // Two depth layers of rotating crimson sakura petals + floating warm golden motes
  const bgPetals = Array.from({ length: 20 }, (_, i) => ({
    x: (i * 59) % W, y: (i * 43) % (FLOOR_Y - 12),
    vx: -20 - (i % 5) * 6, vy: 15 + (i % 4) * 5,
    rot: i * 0.9, vr: 1.4 + (i % 3) * 0.7, sz: 4.2 + (i % 3) * 1.2,
  }));
  const fgPetals = Array.from({ length: 12 }, (_, i) => ({
    x: (i * 89 + 40) % W, y: (i * 61) % H,
    vx: -38 - (i % 4) * 9, vy: 22 + (i % 3) * 7,
    rot: i * 1.3, vr: 2.1 + (i % 3) * 0.8, sz: 6.2 + (i % 2) * 1.8,
  }));
  const motes = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 67 + 20) % W, y: 120 + (i * 37) % (FLOOR_Y - 130),
    ph: i * 1.7, r: 1.4 + (i % 3) * 0.7,
  }));

  const keys = { left: false, right: false, down: false };
  const heldTouch = { left: false, right: false, down: false };
  const isLeft  = () => keys.left || heldTouch.left;
  const isRight = () => keys.right || heldTouch.right;
  const isDown  = () => keys.down || heldTouch.down;

  // ---------------- VFX Helpers ----------------
  function spawnBurst(x, y, count, col1, col2, speed = 210, upBias = -65) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.85) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + upBias,
        life: 0.22 + Math.random() * 0.34, max: 0.56,
        col: i % 2 === 0 ? col1 : col2,
        len: 5 + Math.random() * 7,
        kind: i % 4 === 0 ? 'petal' : 'spark',
        rot: Math.random() * Math.PI * 2,
        grav: i % 4 === 0 ? 110 : 380,
      });
    }
  }

  function spawnPopup(x, y, text, col = '#fff4e0', big = false) {
    popups.push({ x, y, vy: -64, text, col, big, life: big ? 0.88 : 0.65, max: big ? 0.88 : 0.65 });
  }

  function addAfterimage(spriteCanvas, x, y, facing, tint = '#e8294b') {
    if (!rig.ready) return;
    const snap = document.createElement('canvas');
    snap.width = spriteCanvas.width;
    snap.height = spriteCanvas.height;
    const sc = snap.getContext('2d');
    sc.drawImage(spriteCanvas, 0, 0);
    sc.globalCompositeOperation = 'source-atop';
    sc.fillStyle = tint;
    sc.globalAlpha = 0.68;
    sc.fillRect(0, 0, snap.width, snap.height);
    afterimages.push({ img: snap, x: Math.round(x), y: Math.round(y), facing, alpha: 0.54 });
    if (afterimages.length > 14) afterimages.shift();
  }

  function triggerShake(amt) { state.shake = Math.max(state.shake, amt); }

  // ---------------- Actions & Combat ----------------
  function enterPlayMode() {
    if (state.mode !== 'play') { state.mode = 'play'; syncUi(); }
  }

  function startShowcase(act) {
    state.mode = 'showcase';
    state.showcaseAct = act;
    hero.action = act;
    hero.actT = 0;
    hero.vx = 0; hero.vy = 0;
    hero.facing = 1;
    hero.x = act === 'wall' ? WALL_R - 36 : 458;
    hero.y = act === 'wall' ? FLOOR_Y - 110 : FLOOR_Y;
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
    if (act === 'slash1' || act === 'slash2' || act === 'slash3') {
      hero.vx = hero.facing * (act === 'slash3' ? 170 : 128);
      SFX.slash(act === 'slash3');
    } else if (act === 'roll') {
      hero.rollCD = 0.42;
      hero.vx = hero.facing * 485;
      hero.squashX = 1.12; hero.squashY = 0.88;
      SFX.roll();
      spawnBurst(hero.x, hero.y - 8, 9, '#ebd0b9', '#ff5474', 110, -35);
    } else if (act === 'parry') {
      hero.parryCD = 0.52;
      hero.vx *= 0.25;
      SFX.slash(false);
    } else if (act === 'iai') {
      hero.vx = 0;
      SFX.sheath();
    } else if (act === 'slam') {
      hero.vx = 0;
      hero.vy = 960;
      SFX.slash(true);
    } else if (act === 'flask') {
      hero.vx *= 0.2;
      SFX.flask();
      spawnBurst(hero.x, hero.y - 68, 16, '#ff6884', '#ffe48f', 120, -100);
      spawnPopup(hero.x, hero.y - 148, '+45% HP', '#8cffbe', false);
    } else if (act === 'hurt') {
      hero.hurtFlash = 1.0;
      hero.vx = -hero.facing * 240;
      hero.vy = -245;
      hero.grounded = false;
      triggerShake(9);
      SFX.hurt();
      spawnBurst(hero.x, hero.y - 72, 14, '#ff4d6a', '#fff0dc', 210, -80);
      spawnPopup(hero.x, hero.y - 148, '-18', '#ff647a', true);
    }
  }

  const isLockedAction = (a) => ['roll', 'slash1', 'slash2', 'slash3', 'slam', 'parry', 'iai', 'flask', 'hurt'].includes(a);

  function triggerAttack() {
    enterPlayMode();
    if (hero.action === 'roll' || hero.action === 'hurt' || hero.action === 'iai' || hero.action === 'slam') return;
    if (hero.action === 'slash1' || hero.action === 'slash2') {
      if (hero.actT / ACTIONS[hero.action].dur > 0.22) hero.comboQueued = true;
      return;
    }
    if (hero.action === 'slash3') {
      if (hero.actT / ACTIONS.slash3.dur > 0.62) hero.comboQueued = true;
      return;
    }
    if (hero.comboResetT > 0 && hero.comboStep === 1) { hero.comboStep = 2; startAction('slash2'); }
    else if (hero.comboResetT > 0 && hero.comboStep === 2) { hero.comboStep = 3; startAction('slash3'); }
    else { hero.comboStep = 1; startAction('slash1'); }
  }

  function triggerRoll() {
    enterPlayMode();
    if (hero.rollCD > 0 || hero.action === 'hurt') return;
    if (isLeft()) hero.facing = -1;
    else if (isRight()) hero.facing = 1;
    startAction('roll');
  }

  function triggerParry() {
    enterPlayMode();
    if (hero.parryCD > 0 || hero.action === 'roll' || hero.action === 'hurt') return;
    startAction('parry');
  }

  function triggerIai() {
    enterPlayMode();
    if (hero.action === 'iai' || hero.action === 'hurt') return;
    if (isLeft()) hero.facing = -1;
    else if (isRight()) hero.facing = 1;
    startAction('iai');
  }

  function triggerSlam() {
    enterPlayMode();
    if (hero.grounded) {
      hero.vy = -540; hero.grounded = false;
      setTimeout(() => { if (state.mode === 'play' && !hero.grounded) startAction('slam'); }, 170);
    } else if (hero.action !== 'slam') {
      startAction('slam');
    }
  }

  function triggerJump() {
    enterPlayMode();
    if (isDown() && !hero.grounded && hero.action !== 'slam') { startAction('slam'); return; }
    if (isDown() && hero.grounded && hero.y < FLOOR_Y - 6) {
      hero.y += 8; hero.grounded = false; hero.vy = 85; return;
    }
    hero.jumpBuf = 0.12;
  }

  function executeJump() {
    if (hero.wallDir !== 0 && !hero.grounded) {
      hero.vx = -hero.wallDir * 420;
      hero.vy = -600;
      hero.facing = -hero.wallDir;
      hero.jumpsLeft = 1;
      hero.squashX = 0.88; hero.squashY = 1.13;
      hero.action = 'jump'; hero.actT = 0;
      SFX.jump(false);
      spawnBurst(hero.x + hero.wallDir * 24, hero.y - 54, 10, '#ffe0a8', '#ff4d6a', 150, -45);
      return true;
    }
    if (hero.grounded || hero.coyote > 0) {
      hero.vy = -620; hero.grounded = false; hero.coyote = 0; hero.jumpsLeft = 1;
      hero.squashX = 0.88; hero.squashY = 1.14;
      if (!isLockedAction(hero.action) || hero.action === 'flask') hero.action = 'jump';
      hero.actT = 0;
      SFX.jump(false);
      spawnBurst(hero.x, hero.y - 4, 8, '#ebd0b9', '#ff6e84', 110, -55);
      return true;
    }
    if (hero.jumpsLeft > 0) {
      hero.vy = -560; hero.jumpsLeft--; hero.doubleSpin = 1.0;
      if (!isLockedAction(hero.action)) hero.action = 'jump';
      SFX.jump(true);
      shockwaves.push({ x: hero.x, y: hero.y - 16, r: 10, maxR: 52, col: '#ff5274', life: 0.22, max: 0.22 });
      spawnBurst(hero.x, hero.y - 16, 14, '#ff4d6a', '#ffe38a', 165, 30);
      return true;
    }
    return false;
  }

  function applyStrikeHit(dmg, crit, knockDir, customBox) {
    const b = customBox;
    const bx = hero.facing === 1 ? hero.x + b.x : hero.x - b.x - b.w;
    const by = hero.y + b.y;
    const dx1 = dummy.x - 28, dy1 = dummy.y - 126, dw = 56, dh = 126;
    if (bx < dx1 + dw && bx + b.w > dx1 && by < dy1 + dh && by + b.h > dy1) {
      dummy.flash = 1.0;
      dummy.wobbleV = knockDir * (crit ? 28 : 16);
      dummy.totalDmg += dmg;
      hero.comboCount++;
      hero.comboFade = 2.6;
      state.hitstop = crit ? 0.075 : 0.036;
      triggerShake(crit ? 11 : 5);
      SFX.hit(crit);
      spawnBurst(dummy.x, dummy.y - 76, crit ? 26 : 14, crit ? '#ffe38a' : '#ff4d6a', '#ffffff', crit ? 310 : 210, -90);
      if (crit) {
        state.flashAlpha = 0.20;
        state.flashCol = '#ff5470';
        shockwaves.push({ x: dummy.x, y: dummy.y - 72, r: 10, maxR: 80, col: '#ffe38a', life: 0.24, max: 0.24 });
        spawnPopup(dummy.x, dummy.y - 144, dmg + ' 暴击!', '#ffe38a', true);
      } else {
        spawnPopup(dummy.x + (Math.random() * 20 - 10), dummy.y - 134, String(dmg), '#fff3e4', false);
      }
      return true;
    }
    return false;
  }

  // ---------------- Simulation Step ----------------
  function step(rawDt) {
    const dt0 = Math.min(0.05, rawDt);
    state.zoom += (state.targetZoom - state.zoom) * Math.min(1, dt0 * 10);

    if (state.hitstop > 0) {
      state.hitstop -= dt0;
      updateShake(dt0);
      return;
    }

    const dt = dt0 * state.timeScale;
    state.time += dt;
    state.flashAlpha = Math.max(0, state.flashAlpha - dt0 * 1.9);
    hero.hurtFlash = Math.max(0, hero.hurtFlash - dt * 3.8);
    hero.parryFlash = Math.max(0, hero.parryFlash - dt * 3.2);
    hero.parryCD = Math.max(0, hero.parryCD - dt);
    hero.rollCD = Math.max(0, hero.rollCD - dt);
    hero.comboResetT = Math.max(0, hero.comboResetT - dt);
    hero.doubleSpin = Math.max(0, hero.doubleSpin - dt * 3.1);
    // Smooth spring recovery for squash & stretch
    hero.squashX += (1 - hero.squashX) * Math.min(1, dt * 15);
    hero.squashY += (1 - hero.squashY) * Math.min(1, dt * 15);

    if (hero.comboFade > 0) {
      hero.comboFade -= dt;
      if (hero.comboFade <= 0) hero.comboCount = 0;
    }

    if (state.mode === 'showcase') stepShowcase(dt);
    else stepPlay(dt);

    stepWorldEntities(dt);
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

    if (act === 'roll' || (act === 'iai' && u > 0.28 && u < 0.56)) {
      hero.afterT -= dt;
      if (hero.afterT <= 0) {
        hero.afterT = 0.055;
        addAfterimage(rig.buf, hero.x, hero.y, hero.facing, act === 'iai' ? '#ff2b52' : '#9c36b5');
      }
    }
    if ((act === 'slash1' || act === 'slash2' || act === 'slash3') && prevU < 0.34 && u >= 0.34) {
      spawnBurst(hero.x + 82, hero.y - 72, act === 'slash3' ? 18 : 9, act === 'slash3' ? '#ffe38a' : '#ff4d6a', '#fff0dc', 200, -50);
    }
    if (act === 'slam' && prevU < 0.44 && u >= 0.44) {
      shockwaves.push({ x: hero.x, y: hero.y - 4, r: 12, maxR: 118, col: '#ff4464', life: 0.28, max: 0.28 });
      shockwaves.push({ x: hero.x, y: hero.y - 4, r: 8, maxR: 82, col: '#ffe38a', life: 0.24, max: 0.24 });
      spawnBurst(hero.x, hero.y - 8, 22, '#ff4d6a', '#ffe38a', 240, -90);
      triggerShake(6);
    }
    if (act === 'iai' && prevU < 0.62 && u >= 0.62) {
      slashLines.push({ x1: hero.x - 110, y1: hero.y - 48, x2: hero.x + 106, y2: hero.y - 84, life: 0.28, max: 0.28, col: '#ff3658' });
      slashLines.push({ x1: hero.x - 84, y1: hero.y - 98, x2: hero.x + 114, y2: hero.y - 38, life: 0.24, max: 0.24, col: '#ffe49c' });
      spawnBurst(hero.x + 12, hero.y - 72, 18, '#ffe38a', '#ff3658', 220, -40);
    }
    if (act === 'flask' && prevU < 0.45 && u >= 0.45) {
      spawnBurst(hero.x, hero.y - 74, 16, '#ff6884', '#8cffbe', 115, -100);
    }
    if (act === 'wall' && Math.random() < dt * 16) {
      particles.push({ x: WALL_R - 4, y: hero.y - 44 + Math.random() * 24, vx: -30 - Math.random() * 42, vy: -60 - Math.random() * 52, life: 0.25, max: 0.25, col: '#ffe38a', len: 5, kind: 'spark', rot: 0, grav: 320 });
    }
    if (act === 'run' && ((prevU < 0.25 && u >= 0.25) || (prevU < 0.75 && u >= 0.75))) {
      spawnBurst(hero.x - 12, hero.y - 4, 4, '#d9b4a0', '#ff5474', 65, -32);
    }
  }

  function stepPlay(dt) {
    const moveDir = (isRight() ? 1 : 0) - (isLeft() ? 1 : 0);
    hero.coyote = hero.grounded ? 0.10 : Math.max(0, hero.coyote - dt);
    if (hero.jumpBuf > 0) {
      hero.jumpBuf -= dt;
      if (executeJump()) hero.jumpBuf = 0;
    }

    if (isLockedAction(hero.action)) {
      const meta = ACTIONS[hero.action];
      hero.actT += dt;
      const u = hero.actT / meta.dur;

      if (hero.action === 'roll') {
        hero.vx = hero.facing * 485 * (1 - u * 0.25);
        hero.afterT -= dt;
        if (hero.afterT <= 0) {
          hero.afterT = 0.048;
          addAfterimage(rig.buf, hero.x, hero.y, hero.facing, '#a838c4');
        }
      } else if (hero.action === 'slash1' || hero.action === 'slash2' || hero.action === 'slash3') {
        hero.vx *= Math.pow(0.82, dt * 60);
        if (!hero.hitDone && u >= meta.hit[0] && u <= meta.hit[1]) {
          if (applyStrikeHit(meta.dmg, meta.crit, hero.facing, meta.box)) hero.hitDone = true;
        }
        if (hero.comboQueued && u >= 0.68) {
          if (hero.action === 'slash1') { hero.comboStep = 2; startAction('slash2'); return; }
          if (hero.action === 'slash2') { hero.comboStep = 3; startAction('slash3'); return; }
          if (hero.action === 'slash3') { hero.comboStep = 1; startAction('slash1'); return; }
        }
      } else if (hero.action === 'slam') {
        if (!hero.slamLanded) {
          hero.vy = 1040; hero.vx = 0;
          hero.actT = Math.min(hero.actT, meta.dur * 0.42);
          hero.afterT -= dt;
          if (hero.afterT <= 0) {
            hero.afterT = 0.04;
            addAfterimage(rig.buf, hero.x, hero.y, hero.facing, '#e8294b');
          }
        }
      } else if (hero.action === 'iai') {
        if (u >= 0.28 && !hero.iaiDashed) {
          hero.iaiDashed = true;
          const startX = hero.x;
          const endX = Math.max(WALL_L + 32, Math.min(WALL_R - 32, hero.x + hero.facing * 240));
          for (let i = 0; i < 6; i++) {
            addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, hero.facing, '#ff264e');
          }
          hero.x = endX;
          SFX.slash(true);
          triggerShake(8.5);
          slashLines.push({ x1: startX, y1: hero.y - 82, x2: endX, y2: hero.y - 46, life: 0.34, max: 0.34, col: '#ff2b52' });
          slashLines.push({ x1: startX, y1: hero.y - 42, x2: endX, y2: hero.y - 92, life: 0.30, max: 0.30, col: '#ffe49c' });
          const minX = Math.min(startX, endX) - 42, maxX = Math.max(startX, endX) + 42;
          if (dummy.x >= minX && dummy.x <= maxX && Math.abs(hero.y - dummy.y) < 115) {
            applyStrikeHit(ACTIONS.iai.dmg, true, hero.facing, { x: -360, y: -150, w: 720, h: 165 });
          }
        }
        if (u >= 0.72 && !hero.iaiSheathed) { hero.iaiSheathed = true; SFX.sheath(); }
      } else if (hero.action === 'parry' || hero.action === 'flask') {
        hero.vx *= Math.pow(0.80, dt * 60);
      }

      if (u >= 1) {
        if (hero.action === 'slash1' || hero.action === 'slash2') hero.comboResetT = 0.45;
        else if (hero.action === 'slash3') { hero.comboStep = 0; SFX.sheath(); }
        hero.action = hero.grounded ? (moveDir ? 'run' : 'idle') : 'jump';
        hero.actT = 0;
      }
    } else {
      const maxSpd = 355;
      if (moveDir !== 0) {
        hero.facing = moveDir;
        hero.vx += moveDir * (hero.grounded ? 3400 : 2400) * dt;
        hero.vx = Math.max(-maxSpd, Math.min(maxSpd, hero.vx));
      } else {
        const decel = (hero.grounded ? 3800 : 1300) * dt;
        if (Math.abs(hero.vx) <= decel) hero.vx = 0;
        else hero.vx -= Math.sign(hero.vx) * decel;
      }

      if (hero.grounded) {
        const nextAct = Math.abs(hero.vx) > 30 ? 'run' : 'idle';
        if (hero.action !== nextAct) { hero.action = nextAct; hero.actT = 0; }
        hero.actT = (hero.actT + dt) % ACTIONS[hero.action].dur;
        if (hero.action === 'run') {
          hero.stepT -= dt;
          if (hero.stepT <= 0) {
            hero.stepT = 0.20;
            spawnBurst(hero.x - hero.facing * 12, hero.y - 3, 3, '#d9b4a0', '#ff5b76', 55, -28);
          }
        }
      } else {
        hero.action = hero.wallDir !== 0 && hero.vy > 0 ? 'wall' : 'jump';
        hero.actT = (hero.actT + dt) % ACTIONS[hero.action].dur;
      }
    }

    if (hero.action !== 'iai') {
      const grav = hero.action === 'slam' ? 2800 : 1680;
      hero.vy += grav * dt;
      if (hero.wallDir !== 0 && !hero.grounded && hero.vy > 120 && hero.action !== 'slam') {
        hero.vy = 120;
        if (Math.random() < dt * 20) {
          particles.push({
            x: hero.x + hero.wallDir * 24, y: hero.y - 54 + Math.random() * 24,
            vx: -hero.wallDir * (28 + Math.random() * 36), vy: -48 - Math.random() * 42,
            life: 0.22, max: 0.22, col: '#ffe38a', len: 5, kind: 'spark', rot: 0, grav: 320,
          });
        }
      }
      hero.vy = Math.min(1150, hero.vy);
    }

    hero.x += hero.vx * dt;
    hero.wallDir = 0;
    if (hero.x < WALL_L + 30) {
      hero.x = WALL_L + 30; hero.vx = Math.max(0, hero.vx);
      if (!hero.grounded && isLeft()) hero.wallDir = -1;
    } else if (hero.x > WALL_R - 30) {
      hero.x = WALL_R - 30; hero.vx = Math.min(0, hero.vx);
      if (!hero.grounded && isRight()) hero.wallDir = 1;
    }

    const prevY = hero.y;
    const wasGrounded = hero.grounded;
    hero.y += hero.vy * dt;
    hero.grounded = false;

    if (hero.vy >= 0 && !isDown() && hero.action !== 'slam') {
      for (const pl of PLATFORMS) {
        if (hero.x >= pl.x - 14 && hero.x <= pl.x + pl.w + 14 && prevY <= pl.y + 8 && hero.y >= pl.y) {
          hero.y = pl.y;
          if (!wasGrounded && hero.vy > 180) { hero.squashX = 1.12; hero.squashY = 0.88; }
          hero.vy = 0; hero.grounded = true; hero.jumpsLeft = 2;
        }
      }
    }

    if (hero.y >= FLOOR_Y) {
      hero.y = FLOOR_Y;
      const wasSlam = hero.action === 'slam' && !hero.slamLanded;
      if (!wasGrounded && hero.vy > 180) {
        hero.squashX = wasSlam ? 1.22 : 1.13;
        hero.squashY = wasSlam ? 0.80 : 0.87;
        spawnBurst(hero.x, FLOOR_Y - 2, wasSlam ? 10 : 5, '#d9b8a8', '#ff5c78', 75, -26);
      }
      hero.vy = 0; hero.grounded = true; hero.jumpsLeft = 2;
      if (wasSlam) {
        hero.slamLanded = true;
        hero.actT = ACTIONS.slam.dur * 0.45;
        SFX.slam();
        triggerShake(12);
        shockwaves.push({ x: hero.x, y: FLOOR_Y - 4, r: 14, maxR: 132, col: '#ff3456', life: 0.30, max: 0.30 });
        shockwaves.push({ x: hero.x, y: FLOOR_Y - 4, r: 10, maxR: 92, col: '#ffe38a', life: 0.25, max: 0.25 });
        spawnBurst(hero.x, FLOOR_Y - 6, 28, '#ff4d6a', '#ffe38a', 300, -130);
        applyStrikeHit(ACTIONS.slam.dmg, true, hero.facing, ACTIONS.slam.box);
      }
    }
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
        if (p.x < -16) p.x = W + 16;
        if (p.y > H + 12) { p.y = -12; p.x = Math.random() * W; }
      }
    }

    turret.flash = Math.max(0, turret.flash - dt * 5);
    if (state.mode === 'play' && state.turretOn) {
      if (turret.warn > 0) {
        turret.warn -= dt;
        if (turret.warn <= 0) {
          const dir = hero.x < turret.x ? -1 : 1;
          projectiles.push({ x: turret.x + dir * 24, y: turret.y - 6, vx: dir * 290, vy: 0, reflected: false, life: 4.5, trail: [] });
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
        spawnBurst(pr.x, pr.y, 10, pr.reflected ? '#ffe38a' : '#ff5268', '#ffffff', 120, -20);
        projectiles.splice(i, 1);
        continue;
      }
      if (!pr.reflected && state.mode === 'play') {
        const dx = pr.x - hero.x;
        const dy = pr.y - (hero.y - 72);
        if (Math.abs(dx) < 52 && Math.abs(dy) < 58) {
          const parryMeta = ACTIONS.parry;
          const u = hero.actT / parryMeta.dur;
          if (hero.action === 'parry' && u >= parryMeta.parryWin[0] && u <= parryMeta.parryWin[1]) {
            pr.reflected = true;
            pr.vx = -pr.vx * 2.35;
            hero.parryFlash = 1.0; hero.parryCD = 0;
            hero.comboCount += 2; hero.comboFade = 3.0;
            state.hitstop = 0.095;
            state.flashAlpha = 0.30; state.flashCol = '#ffe38a';
            triggerShake(12); SFX.parry();
            shockwaves.push({ x: hero.x + hero.facing * 42, y: hero.y - 72, r: 12, maxR: 112, col: '#ffe38a', life: 0.28, max: 0.28 });
            shockwaves.push({ x: hero.x + hero.facing * 42, y: hero.y - 72, r: 8, maxR: 80, col: '#ff4264', life: 0.24, max: 0.24 });
            spawnBurst(hero.x + hero.facing * 42, hero.y - 72, 28, '#ffe38a', '#ff4d6a', 310, -50);
            spawnPopup(hero.x, hero.y - 156, '弹反! PARRY', '#ffe38a', true);
            continue;
          }
          const rollU = hero.actT / ACTIONS.roll.dur;
          if ((hero.action === 'roll' && rollU >= 0.02 && rollU <= 0.80) || hero.action === 'iai') {
            if (!pr.dodged) { pr.dodged = true; spawnPopup(hero.x, hero.y - 148, '闪避!', '#79f2e6', false); }
            continue;
          }
          projectiles.splice(i, 1);
          startAction('hurt');
          continue;
        }
      } else if (pr.reflected) {
        if (Math.abs(pr.x - dummy.x) < 34 && Math.abs(pr.y - (dummy.y - 68)) < 68) {
          dummy.flash = 1; dummy.wobbleV = Math.sign(pr.vx) * 28;
          state.hitstop = 0.06; triggerShake(10); SFX.hit(true);
          spawnBurst(dummy.x, dummy.y - 72, 26, '#ffe38a', '#ff4d6a', 280, -60);
          spawnPopup(dummy.x, dummy.y - 146, '120 反弹暴击!', '#ffe38a', true);
          projectiles.splice(i, 1);
        } else if (Math.abs(pr.x - turret.x) < 30 && Math.abs(pr.y - turret.y) < 42) {
          turret.flash = 1; turret.cd = 3.2;
          state.hitstop = 0.065; triggerShake(11); SFX.hit(true);
          spawnBurst(turret.x, turret.y, 28, '#ffe38a', '#ff5268', 300, -70);
          spawnPopup(turret.x - 18, turret.y - 48, '150 破防!', '#ffe38a', true);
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
      afterimages[i].alpha -= dt * 2.6;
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
    const tx = state.zoom <= 1.05 ? W / 2 : Math.max(W / (2 * state.zoom), Math.min(W - W / (2 * state.zoom), hero.x + hero.facing * 18));
    const ty = state.zoom <= 1.05 ? H / 2 : Math.max(H / (2 * state.zoom), Math.min(H - H / (2 * state.zoom), hero.y - 78));
    state.camX += (tx - state.camX) * Math.min(1, dt * 9);
    state.camY += (ty - state.camY) * Math.min(1, dt * 9);
  }

  // ---------------- Hand-Painted Cohesive Palace Stage ----------------
  function drawPetalShape(x, y, sz, rot, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -sz);
    ctx.bezierCurveTo(sz * 0.95, -sz * 0.4, sz * 0.85, sz * 0.7, 0, sz);
    ctx.bezierCurveTo(-sz * 0.85, sz * 0.7, -sz * 0.95, -sz * 0.4, 0, -sz);
    ctx.fill();
    ctx.restore();
  }

  function drawPalaceBackdrop() {
    if (palaceReady) {
      // Subtle parallax shift following hero X for living depth!
      const pxShift = ((hero.x / W) - 0.5) * -18;
      ctx.drawImage(palaceImg, pxShift - 18, -14, W + 36, H + 20);
      // Soft atmospheric depth wash so foreground hero & combat FX pop cleanly!
      const veil = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      veil.addColorStop(0, 'rgba(10, 12, 24, 0.24)');
      veil.addColorStop(0.55, 'rgba(18, 12, 28, 0.34)');
      veil.addColorStop(1, 'rgba(12, 10, 22, 0.56)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, FLOOR_Y);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0a1624');
      g.addColorStop(1, '#180d1e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Animated crimson blood-moon halo pulse & warm flickering lantern blooms
    const moonGlow = 0.22 + Math.sin(state.time * 1.4) * 0.05;
    const mg = ctx.createRadialGradient(555, 62, 10, 555, 62, 130);
    mg.addColorStop(0, 'rgba(255, 88, 104, ' + moonGlow + ')');
    mg.addColorStop(1, 'rgba(255, 40, 70, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(555, 62, 130, 0, Math.PI * 2); ctx.fill();

    for (const ln of LANTERN_POS) {
      const flk = 0.22 + Math.sin(state.time * 5.2 + ln.x) * 0.04;
      const lg = ctx.createRadialGradient(ln.x, ln.y, 4, ln.x, ln.y, 95);
      lg.addColorStop(0, 'rgba(255, 198, 102, ' + flk + ')');
      lg.addColorStop(0.5, 'rgba(240, 118, 56, ' + (flk * 0.4) + ')');
      lg.addColorStop(1, 'rgba(240, 118, 56, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(ln.x, ln.y, 95, 0, Math.PI * 2); ctx.fill();
    }

    // Floating golden spirit motes behind hero
    for (const m of motes) {
      const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(state.time * 2.4 + m.ph));
      const my = m.y + Math.sin(state.time * 1.3 + m.ph) * 9;
      ctx.fillStyle = 'rgba(255, 224, 146, ' + a + ')';
      ctx.beginPath(); ctx.arc(m.x, my, m.r, 0, Math.PI * 2); ctx.fill();
    }

    // Midground crimson sakura petals drifting behind Feiyue
    for (const p of bgPetals) {
      drawPetalShape(p.x, p.y, p.sz, p.rot, '#e83d5e', 0.72);
    }

    // Carved Vermilion Palace Side Columns (Climbable Walls)
    drawPalaceColumn(0, WALL_L, true);
    drawPalaceColumn(WALL_R, W - WALL_R, false);

    // Ornate Carved Stone-and-Vermilion Palace Bridge Deck (Walkable Floor)
    drawPalaceBridgeFloor();

    // Ornate Vermilion-and-Gold Floating Eaves Platforms
    for (const pl of PLATFORMS) drawPalacePlatform(pl);
  }

  function drawPalaceColumn(x, w, isLeftCol) {
    // Rich dark vermilion lacquered pillar matching palace-cover.webp
    const cg = ctx.createLinearGradient(x, 0, x + w, 0);
    if (isLeftCol) {
      cg.addColorStop(0, '#2a0d16');
      cg.addColorStop(0.65, '#6d1b28');
      cg.addColorStop(0.92, '#9e2a38');
      cg.addColorStop(1, '#1b0a12');
    } else {
      cg.addColorStop(0, '#1b0a12');
      cg.addColorStop(0.10, '#9e2a38');
      cg.addColorStop(0.35, '#6d1b28');
      cg.addColorStop(1, '#2a0d16');
    }
    ctx.fillStyle = cg;
    ctx.fillRect(x, 0, w, H);

    // Gilded ornamental bands & carved stone plinth
    for (const by of [92, 232, 372]) {
      ctx.fillStyle = '#291018';
      ctx.fillRect(x, by, w, 12);
      ctx.fillStyle = '#d99a3e';
      ctx.fillRect(x + 2, by + 2, w - 4, 3);
      ctx.fillStyle = '#ffe59c';
      ctx.fillRect(x + 4, by + 2, w - 8, 1);
      ctx.fillStyle = '#a36420';
      ctx.fillRect(x + 2, by + 8, w - 4, 2);
    }
  }

  function drawPalaceBridgeFloor() {
    // Carved ancient blue-grey palace stone deck matching palace-cover.webp terraces!
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    fg.addColorStop(0, '#364552');
    fg.addColorStop(0.18, '#232e3b');
    fg.addColorStop(0.55, '#18212d');
    fg.addColorStop(1, '#0e131c');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

    // Moonlit top stone slab highlight + crimson-gold palace cornice border
    const topSpec = ctx.createLinearGradient(0, FLOOR_Y, W, FLOOR_Y);
    topSpec.addColorStop(0, '#5a6b78');
    topSpec.addColorStop(0.45, '#8fa6b5');
    topSpec.addColorStop(0.72, '#e29e7e');
    topSpec.addColorStop(1, '#687886');
    ctx.fillStyle = topSpec;
    ctx.fillRect(WALL_L, FLOOR_Y, WALL_R - WALL_L, 3);

    // Carved stone tiles & cloud-scroll border panels beneath
    ctx.strokeStyle = 'rgba(10, 14, 22, 0.72)';
    ctx.lineWidth = 1.5;
    for (let sx = WALL_L; sx < WALL_R; sx += 64) {
      ctx.beginPath();
      ctx.moveTo(sx, FLOOR_Y + 3);
      ctx.lineTo(sx, H);
      ctx.stroke();
      // Subtle engraved palace frame
      ctx.strokeStyle = 'rgba(130, 158, 174, 0.16)';
      ctx.strokeRect(sx + 6, FLOOR_Y + 12, 52, 46);
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.72)';
    }
    // Crimson-gold palace trim beam below top curb
    ctx.fillStyle = '#5c1826';
    ctx.fillRect(WALL_L, FLOOR_Y + 5, WALL_R - WALL_L, 5);
    ctx.fillStyle = '#cf913e';
    ctx.fillRect(WALL_L, FLOOR_Y + 9, WALL_R - WALL_L, 1.5);
  }

  function drawPalacePlatform(pl) {
    const { x, y, w } = pl;
    ctx.save();
    // Soft underside shadow
    ctx.fillStyle = 'rgba(8, 4, 14, 0.55)';
    ctx.fillRect(x + 6, y + 14, w - 12, 6);

    // Carved dark-timber under-bracket
    ctx.fillStyle = '#2b0f18';
    ctx.strokeStyle = '#14070e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 2);
    ctx.lineTo(x + w + 8, y + 2);
    ctx.lineTo(x + w - 4, y + 16);
    ctx.lineTo(x + 4, y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rich vermilion-lacquered palace beam with curved upturned eaves tips!
    const bg = ctx.createLinearGradient(0, y, 0, y + 12);
    bg.addColorStop(0, '#c43242');
    bg.addColorStop(0.5, '#8a1b2b');
    bg.addColorStop(1, '#4d0e1a');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 3);
    ctx.quadraticCurveTo(x - 4, y + 1, x, y);
    ctx.lineTo(x + w, y);
    ctx.quadraticCurveTo(x + w + 4, y + 1, x + w + 14, y - 3);
    ctx.lineTo(x + w + 8, y + 8);
    ctx.lineTo(x - 8, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden palace ridge trim & corner brackets
    ctx.fillStyle = '#ffe28e';
    ctx.fillRect(x - 2, y + 1, w + 4, 2);
    ctx.fillStyle = '#e09e3a';
    ctx.fillRect(x + 4, y + 8, 12, 5);
    ctx.fillRect(x + w - 16, y + 8, 12, 5);

    // Swaying red silk tassels hanging from both eaves corners!
    const sw = Math.sin(state.time * 3.1 + x) * 2.5;
    for (const tx of [x - 5, x + w + 5]) {
      ctx.strokeStyle = '#d92844';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, y + 7);
      ctx.quadraticCurveTo(tx + sw * 0.5, y + 16, tx + sw, y + 24);
      ctx.stroke();
      ctx.fillStyle = '#ffe38a';
      ctx.beginPath(); ctx.arc(tx, y + 9, 2.2, 0, Math.PI * 2); ctx.fill();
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
      ctx.fillStyle = '#2b1d33';
      ctx.fillRect(WALL_R, 0, W - WALL_R, H);
      ctx.fillStyle = '#ffd982';
      ctx.fillRect(WALL_R, 0, 2, FLOOR_Y);
    }
  }

  // Hand-crafted Inked Anime Samurai Practice Dummy (matching Feiyue's exact crimson-gold style!)
  function drawDummy() {
    if (state.backdrop === 'studio' && state.mode === 'showcase') return;
    ctx.save();
    // Soft ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.ellipse(dummy.x, dummy.y + 1, 30, 6, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(Math.round(dummy.x), Math.round(dummy.y));
    ctx.rotate(dummy.wobble * 0.042);

    const flash = dummy.flash > 0.15;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1a0a14';
    ctx.lineWidth = 2.4;

    // Crossed timber base stand
    ctx.fillStyle = flash ? '#fff6eb' : '#4a261f';
    ctx.beginPath(); ctx.roundRect(-26, -9, 52, 9, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#63342a';
    ctx.beginPath(); ctx.roundRect(-7, -112, 14, 106, 4); ctx.fill(); ctx.stroke();

    // Wooden training arm beam with crimson cloth wraps
    ctx.fillStyle = flash ? '#ffffff' : '#733f31';
    ctx.beginPath(); ctx.roundRect(-36, -86, 72, 12, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#ffe48f' : '#a81c36';
    ctx.fillRect(-30, -86, 8, 12); ctx.fillRect(22, -86, 8, 12);

    // Bound golden-straw torso bundle
    ctx.fillStyle = flash ? '#ffffff' : '#c99b5b';
    ctx.beginPath(); ctx.roundRect(-19, -98, 38, 56, 8); ctx.fill(); ctx.stroke();
    // Lacquered crimson-gold samurai chest plates (胴丸)
    const ag = ctx.createLinearGradient(-18, -94, 18, -46);
    ag.addColorStop(0, flash ? '#ffffff' : '#b81d38');
    ag.addColorStop(1, flash ? '#ffe8a8' : '#5e0c1e');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.roundRect(-21, -94, 42, 46, 6); ctx.fill(); ctx.stroke();

    // Horizontal gilded armor lames & central golden butterfly crest
    ctx.strokeStyle = flash ? '#ffffff' : '#e6a844';
    ctx.lineWidth = 1.6;
    for (let ly = -82; ly <= -58; ly += 12) {
      ctx.beginPath(); ctx.moveTo(-19, ly); ctx.lineTo(19, ly); ctx.stroke();
    }
    ctx.fillStyle = '#ffe596';
    ctx.beginPath();
    ctx.moveTo(0, -76); ctx.lineTo(-9, -82); ctx.lineTo(-6, -70);
    ctx.lineTo(0, -73); ctx.lineTo(6, -70); ctx.lineTo(9, -82); ctx.closePath();
    ctx.fill();

    // Straw head wearing painted crimson-ivory samurai training mask + red headband
    ctx.strokeStyle = '#1a0a14'; ctx.lineWidth = 2.4;
    ctx.fillStyle = flash ? '#ffffff' : '#f4e0c8';
    ctx.beginPath(); ctx.ellipse(0, -114, 15, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Crimson headband + trailing tie
    ctx.fillStyle = flash ? '#ffe38a' : '#c91b39';
    ctx.fillRect(-15, -123, 30, 6);
    ctx.strokeRect(-15, -123, 30, 6);
    // Painted fierce training mask brows & crimson mark
    ctx.fillStyle = '#1a0a14';
    ctx.beginPath(); ctx.moveTo(-9, -114); ctx.lineTo(-3, -111); ctx.lineTo(-9, -110); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, -114); ctx.lineTo(3, -111); ctx.lineTo(9, -110); ctx.fill();
    ctx.fillStyle = '#d92341';
    ctx.beginPath(); ctx.arc(0, -117, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Hand-crafted Ornate Crimson-Bronze Spirit Lantern Turret
  function drawTurret() {
    if (!state.turretOn || state.mode !== 'play') return;
    const x = Math.round(turret.x), y = Math.round(turret.y);
    const f = turret.flash > 0.15;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.ellipse(x, FLOOR_Y + 1, 24, 5, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#1a0a14';
    ctx.lineWidth = 2.4;

    // Carved dark-stone palace pedestal
    ctx.fillStyle = f ? '#ffffff' : '#2d3745';
    ctx.beginPath();
    ctx.moveTo(x - 18, FLOOR_Y);
    ctx.lineTo(x - 12, y + 20);
    ctx.lineTo(x + 12, y + 20);
    ctx.lineTo(x + 18, FLOOR_Y);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Ornate gilded lotus basin
    ctx.fillStyle = f ? '#ffe48f' : '#c98830';
    ctx.beginPath(); ctx.roundRect(x - 18, y + 12, 36, 10, 4); ctx.fill(); ctx.stroke();

    // Crimson lacquered spirit lantern housing
    const lg = ctx.createRadialGradient(x - 3, y - 4, 3, x, y - 4, 24);
    lg.addColorStop(0, turret.warn > 0 ? '#fffbe0' : '#ff99a8');
    lg.addColorStop(0.5, f ? '#ffffff' : '#d62242');
    lg.addColorStop(1, '#570c1d');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.roundRect(x - 16, y - 22, 32, 34, 9); ctx.fill(); ctx.stroke();

    // Curved bronze pagoda cap on lantern
    ctx.fillStyle = f ? '#ffe38a' : '#4a1b24';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 20);
    ctx.quadraticCurveTo(x, y - 34, x + 24, y - 20);
    ctx.lineTo(x + 18, y - 16);
    ctx.lineTo(x - 18, y - 16);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Glowing spirit orb core & bronze nozzle facing left
    ctx.fillStyle = '#e8a842';
    ctx.beginPath(); ctx.roundRect(x - 24, y - 10, 10, 14, 3); ctx.fill(); ctx.stroke();
    ctx.shadowColor = '#ff526c'; ctx.shadowBlur = 14;
    ctx.fillStyle = turret.warn > 0 ? '#ffffff' : '#ffe38a';
    ctx.beginPath(); ctx.arc(x - 4, y - 4, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Dead Cells iconic glowing golden '!' warning right before firing!
    if (turret.warn > 0) {
      const bob = Math.sin(state.time * 42) * 3;
      ctx.shadowColor = '#ffe347'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#1a0a14';
      ctx.beginPath(); ctx.roundRect(x - 7, y - 66 + bob, 14, 32, 4); ctx.fill();
      ctx.fillStyle = '#ffe552';
      ctx.beginPath(); ctx.roundRect(x - 3.5, y - 62 + bob, 7, 17, 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 39 + bob, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function drawProjectiles() {
    for (const pr of projectiles) {
      // Luminous spirit-flame comet tail
      for (let i = 0; i < pr.trail.length; i++) {
        const tp = pr.trail[i];
        const frac = 1 - i / pr.trail.length;
        ctx.fillStyle = pr.reflected
          ? 'rgba(255, 224, 128, ' + (frac * 0.42) + ')'
          : 'rgba(255, 58, 92, ' + (frac * 0.42) + ')';
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 11 * frac, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.shadowColor = pr.reflected ? '#ffe38a' : '#ff3254';
      ctx.shadowBlur = 18;
      ctx.fillStyle = pr.reflected ? '#ffe38a' : '#ff385c';
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      const a = Math.min(1, (p.life / p.max) * 1.4);
      if (p.kind === 'petal') {
        drawPetalShape(p.x, p.y, 4.5, p.rot, p.col, a);
      } else {
        // Tapered glowing anime velocity spark (zero square blocks!)
        const spd = Math.hypot(p.vx, p.vy) || 1;
        const dx = (p.vx / spd) * p.len;
        const dy = (p.vy / spd) * p.len;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - dx, p.y - dy);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawHitboxes() {
    if (!state.showHitbox) return;
    ctx.strokeStyle = '#6effa8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(hero.x - 24), Math.round(hero.y - 134), 48, 134);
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
    for (const ln of LANTERN_POS) {
      const d = Math.abs(x - ln.x);
      if (d < 220) w = Math.max(w, 1 - d / 220);
    }
    return w;
  }

  function render() {
    ctx.save();
    ctx.translate(W / 2 + Math.round(state.shakeX), H / 2 + Math.round(state.shakeY));
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-Math.round(state.camX), -Math.round(state.camY));

    const isPalace = state.backdrop === 'palace';
    if (isPalace) drawPalaceBackdrop();
    else drawStudioBackdrop();

    drawDummy();
    drawTurret();

    // Dual-layer grounded contact shadow under Feiyue
    if (hero.y <= FLOOR_Y + 4) {
      const hFrac = Math.max(0.22, 1 - (FLOOR_Y - hero.y) / 300);
      ctx.fillStyle = 'rgba(4, 3, 10, 0.34)';
      ctx.beginPath(); ctx.ellipse(Math.round(hero.x), FLOOR_Y + 1, 36 * hFrac, 7 * hFrac, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(4, 3, 10, 0.56)';
      ctx.beginPath(); ctx.ellipse(Math.round(hero.x), FLOOR_Y + 1, 20 * hFrac, 4 * hFrac, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Sprite-accurate Afterimages
    for (const ag of afterimages) {
      ctx.save();
      ctx.globalAlpha = ag.alpha;
      ctx.translate(ag.x, ag.y);
      ctx.scale(ag.facing, 1);
      ctx.drawImage(ag.img, -CELL.AX, -CELL.AY);
      ctx.restore();
    }

    // Render World-Integrated Feiyue!
    const u = (hero.actT / (ACTIONS[hero.action]?.dur || 1)) % 1;
    const drawInfo = rig.draw(ctx, hero.x, hero.y, hero.facing, hero.action, u, {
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
    });

    // Subtle moonlit wet-stone floor reflection beneath Feiyue's boots!
    if (isPalace) {
      rig.drawFloorReflection(ctx, hero.x, FLOOR_Y, hero.y, hero.facing, drawInfo);
    }

    // Iaijutsu delayed slashes
    for (const sl of slashLines) {
      ctx.save();
      ctx.globalAlpha = sl.life / sl.max;
      ctx.shadowColor = sl.col; ctx.shadowBlur = 12;
      ctx.strokeStyle = sl.col; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(sl.x1, sl.y1); ctx.lineTo(sl.x2, sl.y2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sl.x1, sl.y1); ctx.lineTo(sl.x2, sl.y2); ctx.stroke();
      ctx.restore();
    }

    // Shockwaves
    for (const sw of shockwaves) {
      ctx.save();
      ctx.globalAlpha = sw.life / sw.max;
      ctx.strokeStyle = sw.col; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(sw.x, sw.y, sw.r, sw.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    drawProjectiles();
    drawParticles();

    // Foreground drifting crimson sakura petals IN FRONT of Feiyue (true 3D scene depth!)
    if (isPalace) {
      for (const p of fgPetals) {
        drawPetalShape(p.x, p.y, p.sz, p.rot, '#ff5978', 0.58);
      }
    }

    drawHitboxes();

    for (const pp of popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (pp.life / pp.max) * 1.6);
      ctx.font = pp.big ? '900 22px system-ui, sans-serif' : '800 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1b0c15';
      ctx.fillText(pp.text, Math.round(pp.x) + 2, Math.round(pp.y) + 2);
      ctx.fillStyle = pp.col;
      ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
      ctx.restore();
    }

    ctx.restore();

    // Subtle cinematic vignette uniting the entire palace frame
    if (isPalace) {
      const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(6, 3, 12, 0.44)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    if (state.flashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillStyle = state.flashCol;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // ---------------- UI Bindings ----------------
  const hudMode = document.getElementById('hudMode');
  const hudAction = document.getElementById('hudAction');
  const hudFrame = document.getElementById('hudFrame');
  const hudCombo = document.getElementById('hudCombo');
  const hudFps = document.getElementById('hudFps');
  const btnPlayMode = document.getElementById('btnPlayMode');
  const actionButtons = Array.from(document.querySelectorAll('#actionGrid button[data-act]'));

  function syncUi() {
    hudMode.textContent = state.mode === 'play' ? '自由操控' : '动作循环鉴赏';
    btnPlayMode.textContent = state.mode === 'play' ? '当前：自由操控' : '切回自由操控';
    actionButtons.forEach((b) => {
      b.classList.toggle('active', state.mode === 'showcase' && b.dataset.act === state.showcaseAct);
    });
  }

  actionButtons.forEach((b) => b.addEventListener('click', () => startShowcase(b.dataset.act)));
  btnPlayMode.addEventListener('click', () => enterPlayMode());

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
  btnBackdrop.addEventListener('click', () => {
    state.backdrop = state.backdrop === 'palace' ? 'studio' : 'palace';
    btnBackdrop.textContent = state.backdrop === 'palace' ? '🌙 朱汐宫夜月' : '🧱 暗格建模台';
    btnBackdrop.classList.toggle('on', state.backdrop === 'studio');
  });

  const btnRim = document.getElementById('btnRim');
  btnRim.addEventListener('click', () => { state.rimLight = !state.rimLight; btnRim.classList.toggle('on', state.rimLight); });

  const btnHitbox = document.getElementById('btnHitbox');
  btnHitbox.addEventListener('click', () => { state.showHitbox = !state.showHitbox; btnHitbox.classList.toggle('on', state.showHitbox); });

  const btnSound = document.getElementById('btnSound');
  btnSound.addEventListener('click', () => {
    SFX.on = !SFX.on;
    btnSound.textContent = SFX.on ? '🔊 音效' : '🔇 静音';
    btnSound.classList.toggle('on', SFX.on);
  });

  const btnTurret = document.getElementById('btnTurret');
  btnTurret.addEventListener('click', () => {
    state.turretOn = !state.turretOn;
    btnTurret.textContent = state.turretOn ? '🔥 弹反炮台：开' : '🔥 弹反炮台：关';
    btnTurret.classList.toggle('on', state.turretOn);
  });

  document.getElementById('btnDummy').addEventListener('click', () => {
    dummy.wobble = 0; dummy.wobbleV = 0; dummy.totalDmg = 0; hero.comboCount = 0;
    spawnBurst(dummy.x, dummy.y - 72, 12, '#ffe38a', '#ff5268', 130, -40);
  });

  document.getElementById('btnHurtTest').addEventListener('click', () => {
    if (state.mode === 'showcase') startShowcase('hurt');
    else startAction('hurt');
  });

  window.addEventListener('keydown', (e) => {
    const k = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k)) e.preventDefault();
    if (k === 'KeyA' || k === 'ArrowLeft')  { keys.left = true; enterPlayMode(); }
    if (k === 'KeyD' || k === 'ArrowRight') { keys.right = true; enterPlayMode(); }
    if (k === 'KeyS' || k === 'ArrowDown')  { keys.down = true; }
    if ((k === 'KeyW' || k === 'ArrowUp' || k === 'Space') && !e.repeat) triggerJump();
    if ((k === 'KeyJ' || k === 'KeyZ') && !e.repeat) triggerAttack();
    if ((k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyK' || k === 'KeyL') && !e.repeat) triggerRoll();
    if ((k === 'KeyE' || k === 'KeyX') && !e.repeat) triggerParry();
    if ((k === 'KeyQ' || k === 'KeyC') && !e.repeat) triggerIai();
    if (k === 'KeyR' && !e.repeat) { enterPlayMode(); startAction('flask'); }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.code;
    if (k === 'KeyA' || k === 'ArrowLeft')  keys.left = false;
    if (k === 'KeyD' || k === 'ArrowRight') keys.right = false;
    if (k === 'KeyS' || k === 'ArrowDown')  keys.down = false;
    if ((k === 'KeyW' || k === 'ArrowUp' || k === 'Space') && hero.vy < -240) hero.vy *= 0.58;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) triggerAttack();
    else if (e.button === 2) triggerParry();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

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
      const t = btn.dataset.tap;
      if (t === 'jump') triggerJump();
      else if (t === 'roll') triggerRoll();
      else if (t === 'attack') triggerAttack();
      else if (t === 'parry') triggerParry();
      else if (t === 'iai') triggerIai();
      else if (t === 'slam') triggerSlam();
    });
  });

  let lastTs = performance.now(), fpsFrames = 0, fpsAccum = 0;
  function frame(now) {
    const dt = (now - lastTs) / 1000;
    lastTs = now;
    fpsFrames++; fpsAccum += dt;
    if (fpsAccum >= 0.4) {
      state.fps = Math.round(fpsFrames / fpsAccum);
      fpsFrames = 0; fpsAccum = 0;
      hudFps.textContent = state.fps + ' FPS';
    }
    step(dt);
    render();

    const meta = ACTIONS[hero.action] || ACTIONS.idle;
    const pct = Math.min(100, Math.round(((hero.actT % meta.dur) / meta.dur) * 100));
    hudAction.textContent = meta.name;
    hudFrame.textContent = '帧进度 ' + pct + '%';
    hudCombo.textContent = '连击 ' + hero.comboCount;

    requestAnimationFrame(frame);
  }

  syncUi();
  requestAnimationFrame(frame);
})();
