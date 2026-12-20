// ==================== 纯 Web Audio 动漫音效合成器 ====================
const SFX = (() => {
  let ctx = null;
  let muted = false, lastEnemy=-1;
  try{muted=localStorage.getItem('whale.muted')==='1';}catch{}
  function setMuted(m){
    muted=!!m;
    try{localStorage.setItem('whale.muted',muted?'1':'0');}catch{}
    if(typeof Music!=='undefined') Music.sync();
    return muted;
  }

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
    context:ensure,
    unlock() { ensure(); },
    isMuted() { return muted; },
    setMuted,
    toggleMute() { return setMuted(!muted); },

    shoot(weaponType) {
      if(weaponType==='ENEMY'){
        const c=ensure();
        if(!c||c.currentTime-lastEnemy<.16)return;
        lastEnemy=c.currentTime;
        tone(220,.09,'sine',.043,96);
        return;
      }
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
      } else if (weaponType === 'BEAM') {
        tone(1320, 0.10, 'sine', 0.09, 1980);
        tone(880, 0.08, 'triangle', 0.07, 1540, 0.015);
      } else if (weaponType === 'NOVA') {
        tone(180, 0.22, 'sawtooth', 0.13, 68);
        noise(0.18, 0.14, 900);
        tone(520, 0.14, 'triangle', 0.07, 220, 0.04);
      } else if (weaponType === 'OMEGA') {
        tone(523.25, 0.18, 'triangle', 0.11, 1046.5);
        tone(783.99, 0.20, 'sine', 0.10, 1567.98, 0.02);
        tone(1567.98, 0.15, 'sawtooth', 0.06, 880, 0.04);
        noise(0.09, 0.08, 3200);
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

    hit(crit = false) {
      if (crit) {
        tone(1180, 0.06, 'triangle', 0.11, 1720);
        tone(1760, 0.05, 'sine', 0.07, 2240, 0.025);
      } else {
        tone(920, 0.045, 'triangle', 0.08, 1280);
      }
    },

    playerHurt() {
      tone(220, 0.14, 'sawtooth', 0.12, 95);
      noise(0.08, 0.08, 900);
    },

    enemyKill(combo = 1) {
      const mult = 1 + Math.min(combo - 1, 6) * 0.08;
      tone(520 * mult, 0.09, 'triangle', 0.10, 780 * mult);
      tone(780 * mult, 0.15, 'sine', 0.10, 1080 * mult, 0.055);
      if (combo >= 3) {
        tone(1320 * mult, 0.14, 'sine', 0.07, 1560 * mult, 0.10);
      }
    },

    dash() {
      noise(0.14, 0.09, 2400);
      tone(420, 0.12, 'sine', 0.09, 880);
    },

    openBox(type) {
      if (type === 'safe') {
        // 蓝鲸保险柜机械密码锁咔嗒 + 液压弹开声
        tone(980, 0.04, 'square', 0.06, 1220);
        tone(1320, 0.05, 'square', 0.06, 1680, 0.055);
        noise(0.12, 0.08, 2200, 0.09);
        tone(340, 0.14, 'triangle', 0.08, 520, 0.10);
      } else {
        noise(0.07, 0.07, 1500);
        tone(420, 0.07, 'triangle', 0.07, 640, 0.03);
      }
    },

    whaleSong() {
      // 汐鲸：空灵深海鲸鸣和弦
      [392, 493.88, 587.33, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, 0.55, 'sine', 0.09, f * 1.03, idx * 0.045);
      });
      tone(196, 0.65, 'sine', 0.07, 246.94, 0.02);
      noise(0.25, 0.08, 1600, 0.05);
    },

    heroSkill(heroId) {
      if (heroId === 'gpt') {
        // 星龙 GPT：威严龙吟低鸣 + 霜雪冰晶风铃
        tone(164, 0.45, 'sawtooth', 0.09, 118);
        [880, 1108.73, 1318.5, 1760, 2093].forEach((f, i) => {
          tone(f, 0.38, 'sine', 0.07, f * 1.02, 0.04 + i * 0.045);
        });
        noise(0.22, 0.08, 3800, 0.02);
      } else if (heroId === 'gemini') {
        // 星猫 Gemini：灵动双子风铃 + 疾风星光连射音
        [783.99, 987.77, 1174.66, 1567.98, 1975.53].forEach((f, i) => {
          tone(f, 0.24, 'triangle', 0.085, f * 1.12, i * 0.035);
        });
        tone(1318.5, 0.18, 'sine', 0.07, 2637, 0.14);
      } else if (heroId === 'claude') {
        // 绯语 Claude：魔导古书翻页沙沙声 + 庄严金色竖琴圣歌
        noise(0.10, 0.08, 3200);
        noise(0.08, 0.06, 4000, 0.07);
        [329.63, 440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
          tone(f, 0.52, 'triangle', 0.085, f, 0.05 + i * 0.05);
        });
      } else {
        this.whaleSong();
      }
    },

    doubaoPing() {
      // 豆包精英怪：标志性元气可爱语音气泡叮咚双音
      tone(698.46, 0.08, 'sine', 0.09, 880);
      tone(1046.5, 0.12, 'triangle', 0.09, 1174.66, 0.075);
    },

    secretBossSpawn() {
      // 隐藏 Boss 降临：震撼低频铜管号角 + 沉重地震轰鸣！
      tone(73.42, 0.95, 'sawtooth', 0.16, 65.41);
      tone(110.0, 0.90, 'sawtooth', 0.13, 98.0, 0.05);
      tone(146.83, 0.85, 'triangle', 0.12, 130.81, 0.10);
      noise(0.65, 0.16, 420, 0.08);
      tone(293.66, 0.45, 'sawtooth', 0.10, 220, 0.45);
      tone(220, 0.65, 'sawtooth', 0.12, 110, 0.72);
    },
shellBreak(hero){
 tone(hero?1137:972,.093,'sine',.043,hero?381:506);
 tone(1555,.16,'sine',.026,1128,.024);
 tone(2210,.105,'sine',.014,1840,.049);
 noise(.066,.045,1940,.012);
},
tidalChime(phase){
 const base=phase===2?196:phase===1?246.94:329.63;
 tone(base,.39,'triangle',.053,base*.98);
 tone(base*1.5,.46,'sine',.044,base*1.51,.057);
 tone(base*2,.57,'sine',.031,base*1.99,.113);
},
    resonance(boss){
      tone(boss?108:315,.34,'sine',boss ? .095:.046,boss?49:180);
      if(boss)tone(73,.45,'sine',.055,45,.1);
    },
    heavySlam() {
      // 肌肉重拳砸地震波！
      tone(130, 0.36, 'sawtooth', 0.18, 36);
      tone(85, 0.40, 'triangle', 0.16, 28, 0.02);
      noise(0.32, 0.20, 520);
    },

    heartbeat() {
      // 摸到大红/大金前的心跳加速咚咚声！
      tone(92, 0.09, 'sine', 0.12, 54);
      tone(76, 0.11, 'sine', 0.09, 44, 0.12);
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

    inspectTick(rarityId = 'common') {
      if (rarityId === 'prismatic') {
        this.heartbeat();
        tone(1174.66, 0.08, 'sine', 0.055, 1567.98, 0.03);
      } else if (rarityId === 'mythic') {
        this.heartbeat();
        tone(164.81, 0.09, 'triangle', 0.06, 130.81, 0.02);
      } else if (rarityId === 'legend') {
        this.heartbeat();
      } else {
        tone(680, 0.035, 'sine', 0.045, 740);
      }
    },
shellNote(i=0) {
const notes=[392,493.88,587.33];
const strike=(f,d=0)=>{tone(f,.24,'sine',.095,f*.997,d);tone(f*2,.31,'sine',.034,f*1.99,d+.026);};
if(i===3)notes.forEach((f,j)=>strike(f,j*.14));
else strike(notes[Math.min(2,Math.max(0,i))]);
},
    safeTick(ratio = 0) {
      const f = 560 + Math.min(1, Math.max(0, ratio)) * 460;
      tone(f, 0.045, 'triangle', 0.075, f * 1.12);
      tone(f * 1.5, 0.03, 'sine', 0.04, f * 1.6, 0.02);
    },

    lootReveal(rarityId) {
      if (rarityId === 'prismatic') {
        // Celestial Prismatic Relic fanfare!
        tone(130.81, 0.72, 'triangle', 0.12, 261.63);
        tone(196.00, 0.65, 'sine', 0.08, 392.00, 0.04);
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98, 1975.53, 2093.0].forEach((f, i) => {
          tone(f, 0.64, 'triangle', 0.12, f * 1.015, i * 0.052);
          tone(f * 2, 0.42, 'sine', 0.06, f * 2.01, i * 0.052 + 0.025);
        });
      } else if (rarityId === 'mythic') {
        // Radiant anime SSR / Red Loot fanfare!
        tone(130.81, 0.45, 'triangle', 0.10, 261.63);
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => {
          tone(f, 0.52, 'triangle', 0.12, f * 1.01, i * 0.055);
          tone(f * 2, 0.32, 'sine', 0.055, f * 2, i * 0.055 + 0.02);
        });
      } else if (rarityId === 'legend') {
        [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) => {
          tone(f, 0.34, 'triangle', 0.10, f, i * 0.055);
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

    bushRustle() {
      noise(0.11, 0.042, 1450);
      noise(0.08, 0.032, 920, 0.035);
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
