/* ============================================================================
 * 绯月细胞 · Dead-Cells-Style HD-Pixel Stage (640x360), Combat Feel & Inspector
 * Matches 86px HD-pixel FeiyueRig (180x180 sprite, FOOT_X=90, FOOT_Y=140)
 * ========================================================================== */
(function () {
  'use strict';

  const W = 640;
  const H = 360;
  const FLOOR_Y = 308;
  const WALL_L = 42;
  const WALL_R = 598;
  const FOOT_X = 90;
  const FOOT_Y = 140;
  const PLATFORMS = [
    { x: 122, y: 222, w: 128 },
    { x: 382, y: 204, w: 132 },
  ];

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const ACTIONS = window.FEIYUE_ACTIONS;
  const rig = new window.FeiyueRig();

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
    tone(freq1, freq2, dur, type = 'triangle', vol = 0.08, delay = 0) {
      const ac = this.ctx();
      if (!ac) return;
      const t = ac.currentTime + delay;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq1, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, freq2), t + dur);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    },
    noise(dur, freq = 1400, vol = 0.07) {
      const ac = this.ctx();
      if (!ac) return;
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const flt = ac.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = freq;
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
    slam() {
      this.tone(140, 38, 0.26, 'sawtooth', 0.11);
      this.noise(0.22, 420, 0.12);
    },
    sheath() { this.tone(1820, 2940, 0.12, 'sine', 0.06); },
    flask() {
      this.tone(420, 660, 0.12, 'sine', 0.06);
      this.tone(660, 990, 0.18, 'sine', 0.06, 0.11);
    },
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
    x: 224,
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

  const dummy = {
    x: 448,
    y: FLOOR_Y,
    wobble: 0,
    wobbleV: 0,
    flash: 0,
    totalDmg: 0,
  };

  const turret = {
    x: 556,
    y: FLOOR_Y - 40,
    cd: 2.2,
    warn: 0,
    flash: 0,
  };

  const projectiles = [];
  const particles = [];
  const afterimages = [];
  const shockwaves = [];
  const slashLines = [];
  const popups = [];
  const petals = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 53) % W,
    y: (i * 37) % (FLOOR_Y - 16),
    vx: -18 - (i % 5) * 5,
    vy: 14 + (i % 4) * 4,
    ph: i * 1.1,
    sz: i % 3 === 0 ? 3 : 2,
  }));

  const keys = { left: false, right: false, down: false, up: false };
  const heldTouch = { left: false, right: false, down: false };
  const isLeft  = () => keys.left || heldTouch.left;
  const isRight = () => keys.right || heldTouch.right;
  const isDown  = () => keys.down || heldTouch.down;

  // ---------------- VFX Helpers ----------------
  function spawnBurst(x, y, count, col1, col2, speed = 130, upBias = -48) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.85) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp + upBias,
        life: 0.24 + Math.random() * 0.34,
        max: 0.58,
        col: i % 2 === 0 ? col1 : col2,
        sz: Math.random() < 0.4 ? 3 : 2,
        grav: 290,
      });
    }
  }

  function spawnPopup(x, y, text, col = '#fff4e0', big = false) {
    popups.push({ x, y, vy: -42, text, col, big, life: big ? 0.88 : 0.65, max: big ? 0.88 : 0.65 });
  }

  function addAfterimage(spriteCanvas, x, y, facing, tint = '#e8294b') {
    const snap = document.createElement('canvas');
    snap.width = spriteCanvas.width;
    snap.height = spriteCanvas.height;
    const sc = snap.getContext('2d');
    sc.drawImage(spriteCanvas, 0, 0);
    sc.globalCompositeOperation = 'source-atop';
    sc.fillStyle = tint;
    sc.globalAlpha = 0.72;
    sc.fillRect(0, 0, snap.width, snap.height);
    afterimages.push({ img: snap, x: Math.round(x), y: Math.round(y), facing, alpha: 0.54 });
    if (afterimages.length > 14) afterimages.shift();
  }

  function triggerShake(amt) {
    state.shake = Math.max(state.shake, amt);
  }

  // ---------------- Actions & Combat ----------------
  function enterPlayMode() {
    if (state.mode !== 'play') {
      state.mode = 'play';
      syncUi();
    }
  }

  function startShowcase(act) {
    state.mode = 'showcase';
    state.showcaseAct = act;
    hero.action = act;
    hero.actT = 0;
    hero.vx = 0;
    hero.vy = 0;
    hero.facing = 1;
    hero.x = act === 'wall' ? WALL_R - 18 : 308;
    hero.y = act === 'wall' ? FLOOR_Y - 76 : FLOOR_Y;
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
      hero.vx = hero.facing * (act === 'slash3' ? 110 : 82);
      SFX.slash(act === 'slash3');
    } else if (act === 'roll') {
      hero.rollCD = 0.42;
      hero.vx = hero.facing * 320;
      SFX.roll();
      spawnBurst(hero.x, hero.y - 6, 7, '#ebd0b9', '#ff5474', 75, -24);
    } else if (act === 'parry') {
      hero.parryCD = 0.52;
      hero.vx *= 0.25;
      SFX.slash(false);
    } else if (act === 'iai') {
      hero.vx = 0;
      SFX.sheath();
    } else if (act === 'slam') {
      hero.vx = 0;
      hero.vy = 660;
      SFX.slash(true);
    } else if (act === 'flask') {
      hero.vx *= 0.2;
      SFX.flask();
      spawnBurst(hero.x, hero.y - 38, 14, '#ff6884', '#ffe48f', 82, -70);
      spawnPopup(hero.x, hero.y - 84, '+45% HP', '#8cffbe', false);
    } else if (act === 'hurt') {
      hero.hurtFlash = 1.0;
      hero.vx = -hero.facing * 165;
      hero.vy = -170;
      hero.grounded = false;
      triggerShake(6);
      SFX.hurt();
      spawnBurst(hero.x, hero.y - 42, 12, '#ff4d6a', '#fff0dc', 145, -55);
      spawnPopup(hero.x, hero.y - 84, '-18', '#ff647a', true);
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
      hero.vy = -360;
      hero.grounded = false;
      setTimeout(() => { if (state.mode === 'play' && !hero.grounded) startAction('slam'); }, 160);
    } else if (hero.action !== 'slam') {
      startAction('slam');
    }
  }

  function triggerJump() {
    enterPlayMode();
    if (isDown() && !hero.grounded && hero.action !== 'slam') { startAction('slam'); return; }
    if (isDown() && hero.grounded && hero.y < FLOOR_Y - 4) {
      hero.y += 6; hero.grounded = false; hero.vy = 55; return;
    }
    hero.jumpBuf = 0.12;
  }

  function executeJump() {
    if (hero.wallDir !== 0 && !hero.grounded) {
      hero.vx = -hero.wallDir * 290;
      hero.vy = -410;
      hero.facing = -hero.wallDir;
      hero.jumpsLeft = 1;
      hero.action = 'jump';
      hero.actT = 0;
      SFX.jump(false);
      spawnBurst(hero.x + hero.wallDir * 14, hero.y - 32, 8, '#ffe0a8', '#ff4d6a', 100, -30);
      return true;
    }
    if (hero.grounded || hero.coyote > 0) {
      hero.vy = -420;
      hero.grounded = false;
      hero.coyote = 0;
      hero.jumpsLeft = 1;
      if (!isLockedAction(hero.action) || hero.action === 'flask') hero.action = 'jump';
      hero.actT = 0;
      SFX.jump(false);
      spawnBurst(hero.x, hero.y - 3, 7, '#ebd0b9', '#ff6e84', 75, -35);
      return true;
    }
    if (hero.jumpsLeft > 0) {
      hero.vy = -380;
      hero.jumpsLeft--;
      hero.doubleSpin = 1.0;
      if (!isLockedAction(hero.action)) hero.action = 'jump';
      SFX.jump(true);
      shockwaves.push({ x: hero.x, y: hero.y - 10, r: 6, maxR: 32, col: '#ff5274', life: 0.22, max: 0.22 });
      spawnBurst(hero.x, hero.y - 10, 11, '#ff4d6a', '#ffe38a', 110, 20);
      return true;
    }
    return false;
  }

  function applyStrikeHit(dmg, crit, knockDir, customBox) {
    const b = customBox;
    const bx = hero.facing === 1 ? hero.x + b.x : hero.x - b.x - b.w;
    const by = hero.y + b.y;
    const dx1 = dummy.x - 16, dy1 = dummy.y - 72, dw = 32, dh = 72;
    if (bx < dx1 + dw && bx + b.w > dx1 && by < dy1 + dh && by + b.h > dy1) {
      dummy.flash = 1.0;
      dummy.wobbleV = knockDir * (crit ? 26 : 16);
      dummy.totalDmg += dmg;
      hero.comboCount++;
      hero.comboFade = 2.6;
      state.hitstop = crit ? 0.075 : 0.036;
      triggerShake(crit ? 7.5 : 3.5);
      SFX.hit(crit);
      spawnBurst(dummy.x, dummy.y - 44, crit ? 22 : 12, crit ? '#ffe38a' : '#ff4d6a', '#ffffff', crit ? 210 : 140, -60);
      if (crit) {
        state.flashAlpha = 0.22;
        state.flashCol = '#ff5470';
        shockwaves.push({ x: dummy.x, y: dummy.y - 42, r: 6, maxR: 48, col: '#ffe38a', life: 0.24, max: 0.24 });
        spawnPopup(dummy.x, dummy.y - 84, dmg + ' 暴击!', '#ffe38a', true);
      } else {
        spawnPopup(dummy.x + (Math.random() * 14 - 7), dummy.y - 76, String(dmg), '#fff3e4', false);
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
      hero.hitDone = false;
      hero.iaiDashed = false;
      hero.iaiSheathed = false;
    }
    const u = hero.actT / meta.dur;

    const synthVx = act === 'run' ? 235 : act === 'roll' ? 300 : act === 'iai' && u > 0.28 && u < 0.58 ? 380 : 0;
    const synthVy = act === 'jump' ? (u < 0.45 ? -250 : 220) : act === 'wall' ? 55 : 0;

    if (act === 'roll' || (act === 'iai' && u > 0.28 && u < 0.58)) {
      hero.afterT -= dt;
      if (hero.afterT <= 0) {
        hero.afterT = 0.055;
        addAfterimage(rig.buf, hero.x, hero.y, hero.facing, act === 'iai' ? '#ff2b52' : '#9c36b5');
      }
    }
    if ((act === 'slash1' || act === 'slash2' || act === 'slash3') && prevU < 0.34 && u >= 0.34) {
      spawnBurst(hero.x + 48, hero.y - 42, act === 'slash3' ? 14 : 7, act === 'slash3' ? '#ffe38a' : '#ff4d6a', '#fff0dc', 135, -35);
    }
    if (act === 'slam' && prevU < 0.42 && u >= 0.42) {
      shockwaves.push({ x: hero.x, y: hero.y - 3, r: 8, maxR: 72, col: '#ff4464', life: 0.28, max: 0.28 });
      shockwaves.push({ x: hero.x, y: hero.y - 3, r: 5, maxR: 50, col: '#ffe38a', life: 0.24, max: 0.24 });
      spawnBurst(hero.x, hero.y - 5, 16, '#ff4d6a', '#ffe38a', 160, -60);
      triggerShake(4.2);
    }
    if (act === 'iai' && prevU < 0.62 && u >= 0.62) {
      slashLines.push({ x1: hero.x - 68, y1: hero.y - 28, x2: hero.x + 62, y2: hero.y - 50, life: 0.28, max: 0.28, col: '#ff3658' });
      slashLines.push({ x1: hero.x - 50, y1: hero.y - 58, x2: hero.x + 68, y2: hero.y - 22, life: 0.24, max: 0.24, col: '#ffe49c' });
      spawnBurst(hero.x + 8, hero.y - 42, 14, '#ffe38a', '#ff3658', 150, -28);
    }
    if (act === 'flask' && prevU < 0.45 && u >= 0.45) {
      spawnBurst(hero.x, hero.y - 44, 12, '#ff6884', '#8cffbe', 78, -68);
    }
    if (act === 'wall' && Math.random() < dt * 16) {
      particles.push({ x: WALL_R - 3, y: hero.y - 26 + Math.random() * 14, vx: -20 - Math.random() * 28, vy: -42 - Math.random() * 35, life: 0.25, max: 0.25, col: '#ffe38a', sz: 2, grav: 210 });
    }
    if (act === 'run' && ((prevU < 0.25 && u >= 0.25) || (prevU < 0.75 && u >= 0.75))) {
      spawnBurst(hero.x - 7, hero.y - 3, 4, '#d9b4a0', '#ff5474', 44, -22);
    }

    rig.updatePhysics(hero.x, hero.y, hero.facing, synthVx, synthVy, act, u, dt, state.time);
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
        hero.vx = hero.facing * 320 * (1 - u * 0.25);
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
          hero.vy = 700;
          hero.vx = 0;
          hero.actT = Math.min(hero.actT, meta.dur * 0.4);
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
          const endX = Math.max(WALL_L + 18, Math.min(WALL_R - 18, hero.x + hero.facing * 158));
          for (let i = 0; i < 6; i++) {
            addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, hero.facing, '#ff264e');
          }
          hero.x = endX;
          SFX.slash(true);
          triggerShake(5.8);
          slashLines.push({ x1: startX, y1: hero.y - 48, x2: endX, y2: hero.y - 28, life: 0.34, max: 0.34, col: '#ff2b52' });
          slashLines.push({ x1: startX, y1: hero.y - 24, x2: endX, y2: hero.y - 54, life: 0.30, max: 0.30, col: '#ffe49c' });
          const minX = Math.min(startX, endX) - 26, maxX = Math.max(startX, endX) + 26;
          if (dummy.x >= minX && dummy.x <= maxX && Math.abs(hero.y - dummy.y) < 70) {
            applyStrikeHit(ACTIONS.iai.dmg, true, hero.facing, { x: -240, y: -90, w: 480, h: 100 });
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
      const maxSpd = 240;
      if (moveDir !== 0) {
        hero.facing = moveDir;
        hero.vx += moveDir * (hero.grounded ? 2300 : 1650) * dt;
        hero.vx = Math.max(-maxSpd, Math.min(maxSpd, hero.vx));
      } else {
        const decel = (hero.grounded ? 2600 : 900) * dt;
        if (Math.abs(hero.vx) <= decel) hero.vx = 0;
        else hero.vx -= Math.sign(hero.vx) * decel;
      }

      if (hero.grounded) {
        const nextAct = Math.abs(hero.vx) > 22 ? 'run' : 'idle';
        if (hero.action !== nextAct) { hero.action = nextAct; hero.actT = 0; }
        hero.actT = (hero.actT + dt) % ACTIONS[hero.action].dur;
        if (hero.action === 'run') {
          hero.stepT -= dt;
          if (hero.stepT <= 0) {
            hero.stepT = 0.22;
            spawnBurst(hero.x - hero.facing * 7, hero.y - 2, 3, '#d9b4a0', '#ff5b76', 38, -20);
          }
        }
      } else {
        hero.action = hero.wallDir !== 0 && hero.vy > 0 ? 'wall' : 'jump';
        hero.actT = (hero.actT + dt) % ACTIONS[hero.action].dur;
      }
    }

    if (hero.action !== 'iai') {
      const grav = hero.action === 'slam' ? 1900 : 1140;
      hero.vy += grav * dt;
      if (hero.wallDir !== 0 && !hero.grounded && hero.vy > 80 && hero.action !== 'slam') {
        hero.vy = 80;
        if (Math.random() < dt * 20) {
          particles.push({
            x: hero.x + hero.wallDir * 14, y: hero.y - 32 + Math.random() * 16,
            vx: -hero.wallDir * (20 + Math.random() * 24), vy: -32 - Math.random() * 28,
            life: 0.22, max: 0.22, col: '#ffe38a', sz: 2, grav: 210,
          });
        }
      }
      hero.vy = Math.min(780, hero.vy);
    }

    hero.x += hero.vx * dt;
    hero.wallDir = 0;
    if (hero.x < WALL_L + 16) {
      hero.x = WALL_L + 16;
      hero.vx = Math.max(0, hero.vx);
      if (!hero.grounded && isLeft()) hero.wallDir = -1;
    } else if (hero.x > WALL_R - 16) {
      hero.x = WALL_R - 16;
      hero.vx = Math.min(0, hero.vx);
      if (!hero.grounded && isRight()) hero.wallDir = 1;
    }

    const prevY = hero.y;
    hero.y += hero.vy * dt;
    hero.grounded = false;

    if (hero.vy >= 0 && !isDown() && hero.action !== 'slam') {
      for (const pl of PLATFORMS) {
        if (hero.x >= pl.x - 8 && hero.x <= pl.x + pl.w + 8 && prevY <= pl.y + 5 && hero.y >= pl.y) {
          hero.y = pl.y;
          hero.vy = 0;
          hero.grounded = true;
          hero.jumpsLeft = 2;
        }
      }
    }

    if (hero.y >= FLOOR_Y) {
      hero.y = FLOOR_Y;
      const wasSlam = hero.action === 'slam' && !hero.slamLanded;
      hero.vy = 0;
      hero.grounded = true;
      hero.jumpsLeft = 2;
      if (wasSlam) {
        hero.slamLanded = true;
        hero.actT = ACTIONS.slam.dur * 0.45;
        SFX.slam();
        triggerShake(8.5);
        shockwaves.push({ x: hero.x, y: FLOOR_Y - 3, r: 8, maxR: 84, col: '#ff3456', life: 0.30, max: 0.30 });
        shockwaves.push({ x: hero.x, y: FLOOR_Y - 3, r: 6, maxR: 56, col: '#ffe38a', life: 0.25, max: 0.25 });
        spawnBurst(hero.x, FLOOR_Y - 4, 24, '#ff4d6a', '#ffe38a', 200, -85);
        applyStrikeHit(ACTIONS.slam.dmg, true, hero.facing, ACTIONS.slam.box);
      }
    }

    const uNow = (hero.actT / (ACTIONS[hero.action]?.dur || 1)) % 1;
    rig.updatePhysics(hero.x, hero.y, hero.facing, hero.vx, hero.vy, hero.action, uNow, dt, state.time);
  }

  function stepWorldEntities(dt) {
    dummy.wobbleV += (-dummy.wobble * 160 - dummy.wobbleV * 11) * dt;
    dummy.wobble += dummy.wobbleV * dt;
    dummy.flash = Math.max(0, dummy.flash - dt * 6);

    for (const p of petals) {
      p.x += (p.vx + Math.sin(state.time * 1.8 + p.ph) * 8) * dt;
      p.y += p.vy * dt;
      if (p.x < -8) p.x = W + 8;
      if (p.y > FLOOR_Y + 6) { p.y = -8; p.x = Math.random() * W; }
    }

    turret.flash = Math.max(0, turret.flash - dt * 5);
    if (state.mode === 'play' && state.turretOn) {
      if (turret.warn > 0) {
        turret.warn -= dt;
        if (turret.warn <= 0) {
          const dir = hero.x < turret.x ? -1 : 1;
          projectiles.push({ x: turret.x + dir * 14, y: turret.y - 3, vx: dir * 195, vy: 0, reflected: false, life: 4.5 });
          turret.cd = 2.65;
          spawnBurst(turret.x + dir * 14, turret.y - 3, 6, '#ff8e47', '#ffe38a', 75, 0);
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
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0 || pr.x < WALL_L || pr.x > WALL_R) {
        spawnBurst(pr.x, pr.y, 7, pr.reflected ? '#ffe38a' : '#ff5268', '#ffffff', 85, -14);
        projectiles.splice(i, 1);
        continue;
      }
      if (!pr.reflected && state.mode === 'play') {
        const dx = pr.x - hero.x;
        const dy = pr.y - (hero.y - 42);
        if (Math.abs(dx) < 34 && Math.abs(dy) < 36) {
          const parryMeta = ACTIONS.parry;
          const u = hero.actT / parryMeta.dur;
          if (hero.action === 'parry' && u >= parryMeta.parryWin[0] && u <= parryMeta.parryWin[1]) {
            pr.reflected = true;
            pr.vx = -pr.vx * 2.35;
            hero.parryFlash = 1.0;
            hero.parryCD = 0;
            hero.comboCount += 2;
            hero.comboFade = 3.0;
            state.hitstop = 0.095;
            state.flashAlpha = 0.34;
            state.flashCol = '#ffe38a';
            triggerShake(8.5);
            SFX.parry();
            shockwaves.push({ x: hero.x + hero.facing * 24, y: hero.y - 42, r: 8, maxR: 72, col: '#ffe38a', life: 0.28, max: 0.28 });
            shockwaves.push({ x: hero.x + hero.facing * 24, y: hero.y - 42, r: 5, maxR: 50, col: '#ff4264', life: 0.24, max: 0.24 });
            spawnBurst(hero.x + hero.facing * 24, hero.y - 42, 24, '#ffe38a', '#ff4d6a', 210, -35);
            spawnPopup(hero.x, hero.y - 90, '弹反! PARRY', '#ffe38a', true);
            continue;
          }
          const rollU = hero.actT / ACTIONS.roll.dur;
          if ((hero.action === 'roll' && rollU >= 0.02 && rollU <= 0.80) || hero.action === 'iai') {
            if (!pr.dodged) { pr.dodged = true; spawnPopup(hero.x, hero.y - 84, '闪避!', '#79f2e6', false); }
            continue;
          }
          projectiles.splice(i, 1);
          startAction('hurt');
          continue;
        }
      } else if (pr.reflected) {
        if (Math.abs(pr.x - dummy.x) < 22 && Math.abs(pr.y - (dummy.y - 42)) < 40) {
          dummy.flash = 1; dummy.wobbleV = Math.sign(pr.vx) * 28;
          state.hitstop = 0.06; triggerShake(7); SFX.hit(true);
          spawnBurst(dummy.x, dummy.y - 42, 22, '#ffe38a', '#ff4d6a', 190, -40);
          spawnPopup(dummy.x, dummy.y - 86, '120 反弹暴击!', '#ffe38a', true);
          projectiles.splice(i, 1);
        } else if (Math.abs(pr.x - turret.x) < 20 && Math.abs(pr.y - turret.y) < 26) {
          turret.flash = 1; turret.cd = 3.2;
          state.hitstop = 0.065; triggerShake(7.5); SFX.hit(true);
          spawnBurst(turret.x, turret.y, 24, '#ffe38a', '#ff5268', 200, -45);
          spawnPopup(turret.x - 14, turret.y - 30, '150 破防!', '#ffe38a', true);
          projectiles.splice(i, 1);
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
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
    if (state.shake > 0.1) {
      state.shake *= Math.pow(0.76, dt * 60);
      state.shakeX = (Math.random() * 2 - 1) * state.shake;
      state.shakeY = (Math.random() * 2 - 1) * state.shake;
    } else { state.shake = 0; state.shakeX = 0; state.shakeY = 0; }
  }

  function updateCamera(dt) {
    const tx = state.zoom <= 1.05 ? W / 2 : Math.max(W / (2 * state.zoom), Math.min(W - W / (2 * state.zoom), hero.x + hero.facing * 12));
    const ty = state.zoom <= 1.05 ? H / 2 : Math.max(H / (2 * state.zoom), Math.min(H - H / (2 * state.zoom), hero.y - 46));
    state.camX += (tx - state.camX) * Math.min(1, dt * 9);
    state.camY += (ty - state.camY) * Math.min(1, dt * 9);
  }

  // ---------------- HD-Pixel Stage Rendering ----------------
  function drawPalaceBackdrop() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#100516');
    g.addColorStop(0.55, '#240b1d');
    g.addColorStop(1, '#0d0612');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Giant Glowing Crimson Blood Moon (朱汐红月!)
    const mx = 468, my = 86;
    ctx.fillStyle = 'rgba(220, 32, 62, 0.14)';
    ctx.beginPath(); ctx.arc(mx, my, 84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(245, 58, 86, 0.22)';
    ctx.beginPath(); ctx.arc(mx, my, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9233f';
    ctx.beginPath(); ctx.arc(mx, my, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff637c';
    ctx.beginPath(); ctx.arc(mx - 5, my - 5, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9eab';
    ctx.beginPath(); ctx.arc(mx - 12, my - 12, 13, 0, Math.PI * 2); ctx.fill();

    // Distant gothic crimson palace pagoda silhouettes
    ctx.fillStyle = '#17091a';
    const roofs = [
      [62, 202, 118, 106],
      [212, 168, 142, 140],
      [390, 192, 164, 116],
    ];
    for (const [rx, ry, rw, rh] of roofs) {
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillRect(rx - 12, ry - 6, rw + 24, 7);
      ctx.fillRect(rx + 12, ry - 16, rw - 24, 10);
      ctx.fillStyle = '#6b2a32';
      for (let wx = rx + 16; wx < rx + rw - 18; wx += 24) ctx.fillRect(wx, ry + 22, 8, 16);
      ctx.fillStyle = '#17091a';
    }

    // Palace colonnade pillars & hanging golden lanterns
    for (let px = 88; px < W - 54; px += 154) {
      ctx.fillStyle = '#1c1021';
      ctx.fillRect(px, 56, 22, FLOOR_Y - 56);
      ctx.fillStyle = '#2d172c';
      ctx.fillRect(px + 3, 56, 4, FLOOR_Y - 56);
      const lx = px + 11, ly = 136 + Math.round(Math.sin(state.time * 2.2 + px) * 1.5);
      ctx.fillStyle = '#4a2630';
      ctx.fillRect(lx, 56, 2, ly - 56);
      ctx.fillStyle = 'rgba(255, 178, 86, 0.13)';
      ctx.beginPath(); ctx.arc(lx, ly + 6, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c43144';
      ctx.fillRect(lx - 5, ly, 10, 13);
      ctx.fillStyle = '#ffe38a';
      ctx.fillRect(lx - 3, ly + 3, 6, 7);
      ctx.fillRect(lx - 3, ly - 1, 6, 2);
      ctx.fillRect(lx - 3, ly + 13, 6, 2);
    }

    for (const p of petals) {
      ctx.fillStyle = p.sz > 2 ? '#ff5c7a' : '#c92341';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz);
    }

    drawBrickBlock(0, 0, WALL_L, H);
    drawBrickBlock(WALL_R, 0, W - WALL_R, H);
    drawBrickBlock(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.fillStyle = '#6c2434';
    ctx.fillRect(WALL_L, FLOOR_Y, WALL_R - WALL_L, 3);
    ctx.fillStyle = '#c76856';
    ctx.fillRect(WALL_L, FLOOR_Y, WALL_R - WALL_L, 1);

    for (const pl of PLATFORMS) {
      ctx.fillStyle = '#3b1520';
      ctx.fillRect(pl.x, pl.y, pl.w, 8);
      ctx.fillStyle = '#8f2538';
      ctx.fillRect(pl.x, pl.y, pl.w, 3);
      ctx.fillStyle = '#ffd982';
      ctx.fillRect(pl.x + 3, pl.y + 1, 6, 2);
      ctx.fillRect(pl.x + pl.w - 9, pl.y + 1, 6, 2);
    }
  }

  function drawBrickBlock(x, y, w, h) {
    ctx.fillStyle = '#180f1e';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#24172b';
    for (let by = y; by < y + h; by += 10) {
      const off = ((by / 10) % 2) * 10;
      for (let bx = x - off; bx < x + w; bx += 20) {
        const rx = Math.max(x, bx + 1);
        const rw = Math.min(x + w, bx + 19) - rx;
        if (rw > 0) ctx.fillRect(rx, by + 1, rw, 8);
      }
    }
  }

  function drawStudioBackdrop() {
    ctx.fillStyle = '#110d17';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255, 217, 130, 0.06)';
    for (let x = 0; x < W; x += 20) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 20) ctx.fillRect(0, y, W, 1);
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

  function drawDummy() {
    if (state.backdrop === 'studio' && state.mode === 'showcase') return;
    ctx.save();
    ctx.translate(Math.round(dummy.x), Math.round(dummy.y));
    ctx.rotate(dummy.wobble * 0.04);
    const f = dummy.flash > 0.15;
    ctx.fillStyle = f ? '#ffffff' : '#5e3528';
    ctx.fillRect(-4, -62, 8, 62);
    ctx.fillStyle = f ? '#ffffff' : '#3a1f19';
    ctx.fillRect(-14, -5, 28, 5);
    ctx.fillStyle = f ? '#ffffff' : '#7a4534';
    ctx.fillRect(-20, -48, 40, 7);
    ctx.fillStyle = f ? '#ffffff' : '#9c2038';
    ctx.fillRect(-11, -54, 22, 30);
    ctx.fillStyle = f ? '#ffe38a' : '#ffd982';
    ctx.fillRect(-4, -46, 8, 8);
    ctx.fillStyle = f ? '#ffffff' : '#d9bfa8';
    ctx.fillRect(-8, -72, 16, 16);
    ctx.fillStyle = '#1b0c15';
    ctx.fillRect(-4, -66, 3, 3);
    ctx.fillRect(2, -66, 3, 3);
    ctx.restore();
  }

  function drawTurret() {
    if (!state.turretOn || state.mode !== 'play') return;
    const x = Math.round(turret.x), y = Math.round(turret.y);
    const f = turret.flash > 0.15;
    ctx.fillStyle = '#2c1c30';
    ctx.fillRect(x - 9, y + 10, 18, FLOOR_Y - (y + 10));
    ctx.fillStyle = f ? '#ffffff' : '#781d32';
    ctx.fillRect(x - 11, y - 12, 22, 22);
    ctx.fillStyle = f ? '#ffe38a' : '#e8a93f';
    ctx.fillRect(x - 14, y - 6, 6, 10);
    ctx.fillStyle = turret.warn > 0 ? '#fff6bd' : '#ff4b66';
    ctx.fillRect(x - 6, y - 7, 12, 12);

    if (turret.warn > 0) {
      const bob = Math.round(Math.sin(state.time * 40) * 2);
      ctx.fillStyle = '#1b0c15';
      ctx.fillRect(x - 4, y - 38 + bob, 8, 19);
      ctx.fillStyle = '#ffe347';
      ctx.fillRect(x - 2, y - 36 + bob, 4, 10);
      ctx.fillRect(x - 2, y - 23 + bob, 4, 3);
    }
  }

  function drawProjectiles() {
    for (const pr of projectiles) {
      const x = Math.round(pr.x), y = Math.round(pr.y);
      ctx.fillStyle = pr.reflected ? 'rgba(255, 227, 138, 0.35)' : 'rgba(255, 58, 92, 0.32)';
      ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pr.reflected ? '#ffe38a' : '#ff3254';
      ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  }

  function drawHitboxes() {
    if (!state.showHitbox) return;
    ctx.strokeStyle = '#6effa8';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(hero.x - 14) + 0.5, Math.round(hero.y - 76) + 0.5, 28, 76);
    const meta = ACTIONS[hero.action];
    const u = hero.actT / (meta?.dur || 1);
    if (meta && meta.box && ((meta.hit && u >= meta.hit[0] && u <= meta.hit[1]) || (meta.parryWin && u >= meta.parryWin[0] && u <= meta.parryWin[1]))) {
      const b = meta.box;
      const bx = hero.facing === 1 ? hero.x + b.x : hero.x - b.x - b.w;
      const by = hero.y + b.y;
      ctx.strokeStyle = meta.parryWin ? '#ffe38a' : '#ff3858';
      ctx.strokeRect(Math.round(bx) + 0.5, Math.round(by) + 0.5, b.w, b.h);
    }
  }

  function render() {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(W / 2 + Math.round(state.shakeX), H / 2 + Math.round(state.shakeY));
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-Math.round(state.camX), -Math.round(state.camY));

    if (state.backdrop === 'palace') drawPalaceBackdrop();
    else drawStudioBackdrop();

    drawDummy();
    drawTurret();

    if (hero.y <= FLOOR_Y + 3) {
      const hFrac = Math.max(0.25, 1 - (FLOOR_Y - hero.y) / 200);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
      ctx.fillRect(Math.round(hero.x - 16 * hFrac), FLOOR_Y - 1, Math.round(32 * hFrac), 4);
    }

    for (const ag of afterimages) {
      ctx.save();
      ctx.globalAlpha = ag.alpha;
      ctx.translate(ag.x, ag.y);
      ctx.scale(ag.facing, 1);
      ctx.drawImage(ag.img, -FOOT_X, -FOOT_Y);
      ctx.restore();
    }

    const u = (hero.actT / (ACTIONS[hero.action]?.dur || 1)) % 1;
    rig.draw(ctx, hero.x, hero.y, hero.facing, hero.action, u, {
      vy: hero.vy,
      time: state.time,
      preview: state.mode === 'showcase',
      doubleJumpSpin: hero.doubleSpin,
      slamLanded: hero.slamLanded,
      rimLight: state.rimLight,
      hurtFlash: hero.hurtFlash,
      parryFlash: hero.parryFlash,
    });

    for (const sl of slashLines) {
      ctx.save();
      ctx.globalAlpha = sl.life / sl.max;
      ctx.strokeStyle = sl.col;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(sl.x1, sl.y1); ctx.lineTo(sl.x2, sl.y2); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sl.x1, sl.y1); ctx.lineTo(sl.x2, sl.y2); ctx.stroke();
      ctx.restore();
    }

    for (const sw of shockwaves) {
      ctx.save();
      ctx.globalAlpha = sw.life / sw.max;
      ctx.strokeStyle = sw.col;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(sw.x, sw.y, sw.r, sw.r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    drawProjectiles();

    for (const p of particles) {
      ctx.fillStyle = p.col;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz);
    }

    drawHitboxes();

    for (const pp of popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (pp.life / pp.max) * 1.6);
      ctx.font = pp.big ? 'bold 14px monospace' : 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1b0c15';
      ctx.fillText(pp.text, Math.round(pp.x) + 1, Math.round(pp.y) + 1);
      ctx.fillStyle = pp.col;
      ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
      ctx.restore();
    }

    ctx.restore();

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
    spawnBurst(dummy.x, dummy.y - 44, 10, '#ffe38a', '#ff5268', 90, -25);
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
    if ((k === 'KeyW' || k === 'ArrowUp' || k === 'Space') && hero.vy < -160) hero.vy *= 0.58;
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
