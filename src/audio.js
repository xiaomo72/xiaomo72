// ==================== 纯 Web Audio 动漫音效合成器 ====================
const SFX = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.12, slideTo = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, gainVal = 0.1, filterFreq = 1800, delay = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(filterFreq, now);
    const g = c.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  return {
    unlock() { ensure(); },
    isMuted() { return muted; },
    setMuted(m) { muted = !!m; },
    toggleMute() { muted = !muted; return muted; },

    shoot(weaponType) {
      if (weaponType === 'SMG') {
        tone(540, 0.06, 'triangle', 0.10, 210);
        noise(0.04, 0.06, 2600);
      } else if (weaponType === 'DUAL') {
        tone(760, 0.055, 'triangle', 0.09, 340);
        tone(900, 0.055, 'triangle', 0.08, 420, 0.032);
        noise(0.04, 0.05, 3000);
      } else if (weaponType === 'AR') {
        tone(340, 0.08, 'sawtooth', 0.09, 120);
        noise(0.06, 0.09, 1800);
      } else if (weaponType === 'SG') {
        tone(190, 0.14, 'sawtooth', 0.14, 55);
        noise(0.14, 0.16, 1100);
      } else if (weaponType === 'FROST') {
        noise(0.10, 0.08, 4200);
        tone(1320, 0.09, 'sine', 0.05, 1780);
      } else if (weaponType === 'SR') {
        tone(1100, 0.22, 'sawtooth', 0.12, 220);
        tone(1600, 0.16, 'sine', 0.09, 640);
        noise(0.09, 0.10, 3200);
      } else if (weaponType === 'CHAIN') {
        tone(980, 0.11, 'sawtooth', 0.09, 1520);
        tone(640, 0.10, 'square', 0.06, 1280, 0.02);
        noise(0.07, 0.07, 3600);
      } else if (weaponType === 'MG') {
        tone(260, 0.055, 'sawtooth', 0.095, 105);
        noise(0.045, 0.095, 1500);
      } else if (weaponType === 'SPLASH') {
        tone(420, 0.18, 'triangle', 0.13, 140);
        tone(840, 0.12, 'sine', 0.08, 420);
      } else if (weaponType === 'BOOMERANG') {
        tone(560, 0.16, 'sine', 0.10, 1180);
        tone(840, 0.13, 'triangle', 0.07, 460, 0.03);
      } else if (weaponType === 'TRIDENT') {
        tone(440, 0.20, 'triangle', 0.11, 880);
        tone(659.25, 0.22, 'sine', 0.09, 987.77, 0.025);
        tone(1046.5, 0.16, 'sine', 0.07, 783.99, 0.05);
        noise(0.08, 0.07, 2400);
      } else {
        tone(280, 0.07, 'square', 0.06, 140);
      }
    },

    chainZap() {
      tone(1480, 0.08, 'sawtooth', 0.07, 720);
      tone(1980, 0.06, 'square', 0.05, 1200, 0.02);
    },

    bounce() {
      tone(880, 0.07, 'sine', 0.07, 1320);
    },

    explosion() {
      tone(150, 0.30, 'sawtooth', 0.16, 38);
      noise(0.28, 0.18, 650);
      tone(660, 0.16, 'sine', 0.07, 990, 0.04);
    },

    hit() {
      tone(920, 0.045, 'triangle', 0.08, 1280);
    },

    playerHurt() {
      tone(220, 0.14, 'sawtooth', 0.12, 95);
      noise(0.08, 0.08, 900);
    },

    enemyKill() {
      tone(520, 0.09, 'triangle', 0.10, 780);
      tone(780, 0.14, 'sine', 0.10, 1040, 0.06);
    },

    dash() {
      noise(0.14, 0.09, 2400);
      tone(420, 0.12, 'sine', 0.09, 880);
    },

    whaleSong() {
      // Dreamy resonant whale-song ocean chord
      [392, 493.88, 587.33, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, 0.55, 'sine', 0.09, f * 1.03, idx * 0.045);
      });
      noise(0.25, 0.08, 1600, 0.05);
    },

    heal() {
      tone(523.25, 0.12, 'sine', 0.10, 659.25);
      tone(659.25, 0.14, 'sine', 0.10, 783.99, 0.09);
      tone(1046.5, 0.20, 'sine', 0.11, 1046.5, 0.18);
    },

    reload() {
      tone(340, 0.06, 'square', 0.06, 460);
      tone(520, 0.07, 'triangle', 0.07, 680, 0.12);
    },

    inspectTick() {
      tone(680, 0.035, 'sine', 0.045, 740);
    },

    lootReveal(rarityId) {
      if (rarityId === 'mythic') {
        // Radiant anime SSR / Red Loot fanfare!
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
          tone(f, 0.45, 'triangle', 0.12, f * 1.01, i * 0.06);
          tone(f * 2, 0.30, 'sine', 0.05, f * 2, i * 0.06 + 0.02);
        });
      } else if (rarityId === 'legend') {
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
          tone(f, 0.30, 'triangle', 0.10, f, i * 0.06);
        });
      } else if (rarityId === 'epic') {
        tone(523.25, 0.14, 'triangle', 0.09, 659.25);
        tone(783.99, 0.20, 'sine', 0.09, 880, 0.07);
      } else {
        const r = RARITIES[rarityId] || RARITIES.common;
        tone(r.pitch, 0.11, 'sine', 0.075, r.pitch * 1.15);
      }
    },

    pickup() {
      tone(740, 0.07, 'sine', 0.08, 1020);
    },

    sonar() {
      tone(880, 0.26, 'sine', 0.09, 860);
      tone(1320, 0.18, 'sine', 0.04, 1300, 0.04);
    },

    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      const delays = [0, 0.10, 0.20, 0.30, 0.44, 0.56];
      notes.forEach((n, i) => tone(n, 0.28, 'triangle', 0.11, n, delays[i]));
    },

    defeat() {
      [440, 392, 349.23, 293.66].forEach((n, i) => {
        tone(n, 0.28, 'sine', 0.09, n * 0.96, i * 0.14);
      });
    },

    uiClick() {
      tone(660, 0.04, 'sine', 0.06, 820);
    },
  };
})();
