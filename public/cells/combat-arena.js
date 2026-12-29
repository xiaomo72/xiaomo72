/* ============================================================================
 * 绯月细胞 · Dead Cells × Sekiro × Muramasa Combat Arena, Boss & Roguelite Engine (2d-r6)
 * - 3 Sumi-Ink Layered Palace Enemies + Wave 3/6/9 2-Phase Crimson Shogun Boss 《血樱修罗》
 * - Enemy calligraphic ink-slash arcs, platform jumping, air-juggle physics & katana bisection deaths
 * - Sekiro Crimson Execution (◆ F 处决) on stunned / low-HP enemies with Impact Frame & X-slash
 * - Destructible Crimson Oil Braziers (AoE fire-blossom detonation)
 * - 12 Transformative Roguelite Build Perks (血樱暴击流 / 极影居合流 / 红蝶弹反流)
 * - Persistent Cell Altar Meta-Progression (localStorage) + 3 unlockable Blade VFX themes
 * ========================================================================== */
(function (global) {
  'use strict';

  const META_KEY = 'crimson_cells_meta_v1';

  const META_DEFS = [
    { id: 'bladeForge',  name: '绯月锻刃', max: 5, baseCost: 18, stepCost: 16, desc: '每级永久提升 +10% 基础斩击伤害' },
    { id: 'flaskCap',    name: '血瓶扩容', max: 2, baseCost: 24, stepCost: 30, desc: '每级永久增加 +1 初始朱汐血瓶' },
    { id: 'vfxChroma',   name: '剑气幻彩', max: 2, baseCost: 20, stepCost: 26, desc: 'Lv1 解锁紫电幽影 · Lv2 解锁煌金天照' },
    { id: 'startScroll', name: '初阶秘卷', max: 1, baseCost: 36, stepCost: 36, desc: '开局自动获得 1 枚随机强力流派潜能' },
  ];

  const PERK_POOL = [
    // 🔴 暴虐 · 血樱暴击流
    {
      id: 'sakuraMark', school: 'r', tag: '🔴 暴虐 · 血樱刻印', title: '延迟血樱爆裂', col: '#ff4d6a',
      desc: '暴击在敌身种下血樱印，0.55秒后绽放爆裂造成 60% 范围伤害，全伤 +14%',
      apply(s) { s.perks.sakuraMark = (s.perks.sakuraMark || 0) + 1; s.dmgMult += 0.14; s.scrolls.r++; },
    },
    {
      id: 'crescentHeavy', school: 'r', tag: '🔴 暴虐 · 断月重斩', title: '前冲月牙剑气', col: '#ff4d6a',
      desc: '绯月斩Ⅲ 与 空中下砸 释放一道穿透前冲的红月剑气波，暴伤 +22%',
      apply(s) { s.perks.crescentHeavy = (s.perks.crescentHeavy || 0) + 1; s.critBonus += 0.22; s.scrolls.r++; },
    },
    {
      id: 'bloodFury', school: 'r', tag: '🔴 暴虐 · 嗜血狂岚', title: '连击狂潮增伤', col: '#ff5d78',
      desc: '每 5 连击提升 +7% 伤害（最高 +49%），橙条反击吸血效率 +35%',
      apply(s) { s.perks.bloodFury = (s.perks.bloodFury || 0) + 1; s.rallyRatio += 0.12; s.dmgMult += 0.10; s.scrolls.r++; },
    },
    {
      id: 'execMaster', school: 'r', tag: '🔴 暴虐 · 处决专家', title: '绯月忍杀精通', col: '#ff3b5c',
      desc: '处决斩杀阈值提高至 36% 血量，处决后立刻刷新居合冷却并多回 16 HP',
      apply(s) { s.perks.execMaster = (s.perks.execMaster || 0) + 1; s.execThresh = Math.min(0.42, s.execThresh + 0.10); s.scrolls.r++; },
    },
    // 🟣 战术 · 极影居合流
    {
      id: 'dashClone', school: 'p', tag: '🟣 战术 · 残影补刀', title: '闪避留影斩击', col: '#c468ff',
      desc: '疾风闪避在起点留下一道绯月影分身，0.22秒后自动斩出穿透剑气',
      apply(s) { s.perks.dashClone = (s.perks.dashClone || 0) + 1; s.dmgMult += 0.10; s.scrolls.p++; },
    },
    {
      id: 'thunderIai', school: 'p', tag: '🟣 战术 · 疾雷居合', title: '斩杀重置居合', col: '#b66bff',
      desc: '红月居合冷却 -35%，且居合斩杀任意敌人立即归零冷却',
      apply(s) { s.perks.thunderIai = (s.perks.thunderIai || 0) + 1; s.iaiCdMult *= 0.65; s.scrolls.p++; },
    },
    {
      id: 'witchSlash', school: 'p', tag: '🟣 战术 · 月影追袭', title: '慢镜次元追斩', col: '#d284ff',
      desc: '完美闪避慢镜 +0.20s，期间每次挥刀追加一道次元交叉闪斩',
      apply(s) { s.perks.witchSlash = (s.perks.witchSlash || 0) + 1; s.dodgeBonus += 0.20; s.dmgMult += 0.10; s.scrolls.p++; },
    },
    {
      id: 'airDaggers', school: 'p', tag: '🟣 战术 · 飞刃折返', title: '空斩双追踪绯刃', col: '#9e7aff',
      desc: '空月斩与上挑破空斩额外发射 2 枚自动追踪敌人的暴击绯樱飞刃',
      apply(s) { s.perks.airDaggers = (s.perks.airDaggers || 0) + 1; s.dmgMult += 0.08; s.scrolls.p++; },
    },
    // 🟢 生存 · 红蝶弹反流
    {
      id: 'parryRing', school: 'g', tag: '🟢 生存 · 红蝶刃环', title: '360° 弹反刃爆', col: '#4ee69a',
      desc: '完美弹反引爆 360° 绯红刃环，造成高额范围反震伤害并大范围震晕',
      apply(s) { s.perks.parryRing = (s.perks.parryRing || 0) + 1; s.maxHp += 20; s.hp = Math.min(s.maxHp, s.hp + 20); s.scrolls.g++; },
    },
    {
      id: 'splitReflect', school: 'g', tag: '🟢 生存 · 万箭归宗', title: '三分裂追踪反矢', col: '#5be6b0',
      desc: '弹反飞行弹幕时分裂为 3 发追踪暴击绯矢，弹反回血 +10',
      apply(s) { s.perks.splitReflect = (s.perks.splitReflect || 0) + 1; s.parryHeal += 10; s.scrolls.g++; },
    },
    {
      id: 'immortalCrimson', school: 'g', tag: '🟢 生存 · 不朽朱汐', title: '血瓶补给与韧血', col: '#44d98d',
      desc: '生命上限 +45 并立刻回血 40% + 补 1 血瓶，橙色反击吸血窗口延长至 5s',
      apply(s) {
        s.maxHp += 45; s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.40));
        s.flasks = Math.min(s.maxFlasks, s.flasks + 1); s.rallyDur = 5.0; s.scrolls.g++;
      },
    },
    {
      id: 'ironGuard', school: 'g', tag: '🟢 生存 · 铁壁反震', title: '宽弹反霸体护盾', col: '#6cf0a8',
      desc: '完美弹反后获得 3.2 秒减伤 50% 红月霸体盾，生命上限 +25',
      apply(s) { s.perks.ironGuard = (s.perks.ironGuard || 0) + 1; s.maxHp += 25; s.hp = Math.min(s.maxHp, s.hp + 25); s.parryHeal += 8; s.scrolls.g++; },
    },
  ];

  const ENEMY_TEMPLATES = {
    ashRonin: {
      name: '朱汐鬼卒', w: 46, h: 112, maxHp: 98, speed: 168, range: 82, dmg: 16, cells: 6,
      windup: 0.42, strike: 0.19, recover: 0.50, poise: 1, elite: false, boss: false,
    },
    lanternBow: {
      name: '纸灯妖弩', w: 44, h: 108, maxHp: 80, speed: 124, range: 340, dmg: 14, cells: 7,
      windup: 0.56, strike: 0.16, recover: 0.70, poise: 1, elite: false, boss: false, ranged: true,
    },
    oniSamurai: {
      name: '赤甲鬼武士', w: 62, h: 138, maxHp: 245, speed: 136, range: 114, dmg: 26, cells: 16,
      windup: 0.50, strike: 0.22, recover: 0.62, poise: 3, elite: true, boss: false,
    },
    crimsonBoss: {
      name: '血樱修罗 · 鬼面剑豪', w: 72, h: 158, maxHp: 640, speed: 164, range: 132, dmg: 28, cells: 42,
      windup: 0.46, strike: 0.22, recover: 0.54, poise: 5, elite: true, boss: true,
    },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  class CombatArena {
    constructor(hooks) {
      this.hooks = hooks;
      this.active = false;
      this.wave = 0;
      this.kills = 0;
      this.cells = 0;
      this.bestWave = 0;
      this.enemies = [];
      this.orbs = [];
      this.corpses = [];      // Katana-bisected ink death halves!
      this.delayedFx = [];    // Sakura marks, dash clones, tracking daggers, crescent waves!
      this.braziers = [];     // Destructible Crimson Oil Lantern Braziers!
      this.waveClearTimer = 0;
      this.scrollPending = false;
      this.currentChoices = null;
      this.dead = false;
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.iaiCD = 0;
      this.rankScore = 0;
      this.shieldT = 0;
      this.bossRef = null;

      this.meta = this._loadMeta();
      this._applyVfxTheme();
      this.stats = this._freshStats();
    }

    // ==================== Persistent Cell Altar Meta-Progression ====================
    _loadMeta() {
      const def = { bank: 0, bladeForge: 0, flaskCap: 0, vfxChroma: 0, startScroll: 0, activeTheme: 'crimson' };
      try {
        const raw = localStorage.getItem(META_KEY);
        if (!raw) return def;
        return Object.assign(def, JSON.parse(raw));
      } catch {
        return def;
      }
    }

    _saveMeta() {
      try { localStorage.setItem(META_KEY, JSON.stringify(this.meta)); } catch {}
      if (this.hooks.onMetaChange) this.hooks.onMetaChange();
    }

    _unlockedThemes() {
      const list = ['crimson'];
      if ((this.meta.vfxChroma || 0) >= 1) list.push('violet');
      if ((this.meta.vfxChroma || 0) >= 2) list.push('solar');
      return list;
    }

    _applyVfxTheme() {
      const unlocked = this._unlockedThemes();
      if (!unlocked.includes(this.meta.activeTheme)) this.meta.activeTheme = 'crimson';
      if (this.hooks.rig && this.hooks.rig.setVfxTheme) this.hooks.rig.setVfxTheme(this.meta.activeTheme);
    }

    getMetaSnapshot() {
      return {
        bank: this.meta.bank || 0,
        activeTheme: this.meta.activeTheme || 'crimson',
        unlockedThemes: this._unlockedThemes(),
        upgrades: META_DEFS.map((d) => {
          const lv = this.meta[d.id] || 0;
          return { id: d.id, name: d.name, desc: d.desc, lv, max: d.max, cost: d.baseCost + lv * d.stepCost };
        }),
      };
    }

    buyMetaUpgrade(id) {
      const def = META_DEFS.find((d) => d.id === id);
      if (!def) return false;
      const lv = this.meta[id] || 0;
      if (lv >= def.max) return false;
      const cost = def.baseCost + lv * def.stepCost;
      if ((this.meta.bank || 0) < cost) return false;
      this.meta.bank -= cost;
      this.meta[id] = lv + 1;
      if (id === 'vfxChroma') {
        this.meta.activeTheme = this.meta[id] === 1 ? 'violet' : 'solar';
        this._applyVfxTheme();
      }
      this._saveMeta();
      return true;
    }

    selectVfxTheme(themeId) {
      if (!this._unlockedThemes().includes(themeId)) return false;
      this.meta.activeTheme = themeId;
      this._applyVfxTheme();
      this._saveMeta();
      return true;
    }

    _freshStats() {
      const maxFlasks = 3 + (this.meta.flaskCap || 0);
      const baseDmg = 1.0 + (this.meta.bladeForge || 0) * 0.10;
      return {
        maxHp: 130, hp: 130, rallyHp: 130, rallyTimer: 0, rallyDur: 3.2, rallyRatio: 0.28,
        flasks: maxFlasks, maxFlasks,
        dmgMult: baseDmg, critBonus: 0.0, iaiCdMult: 1.0, dodgeBonus: 0.0, parryHeal: 14,
        execThresh: 0.26,
        scrolls: { r: 0, p: 0, g: 0 },
        perks: {},
      };
    }

    startArena() {
      this.active = true;
      this.dead = false;
      this.scrollPending = false;
      this.currentChoices = null;
      this.wave = 0;
      this.kills = 0;
      this.cells = 0;
      this.rankScore = 0;
      this.enemies = [];
      this.orbs = [];
      this.corpses = [];
      this.delayedFx = [];
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.iaiCD = 0;
      this.shieldT = 0;
      this.bossRef = null;
      this.stats = this._freshStats();
      this.hooks.projectiles.length = 0;

      // Start-of-run free perk if Cell Altar 'startScroll' unlocked!
      if ((this.meta.startScroll || 0) >= 1) {
        const free = PERK_POOL[Math.floor(Math.random() * PERK_POOL.length)];
        free.apply(this.stats);
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 168, '初阶秘卷 · ' + free.title, free.col, true);
      }

      this._spawnBraziers();
      this._spawnNextWave();
    }

    stopArena() {
      this.active = false;
      this.dead = false;
      this.scrollPending = false;
      this.currentChoices = null;
      this.enemies = [];
      this.orbs = [];
      this.corpses = [];
      this.delayedFx = [];
      this.braziers = [];
      this.bossRef = null;
      this.slowMoT = 0;
      this.hooks.onScrollChoice(null);
    }

    _spawnBraziers() {
      const { FLOOR_Y } = this.hooks;
      this.braziers = [
        { x: 430,  y: FLOOR_Y, hp: 1, alive: true, hitT: 0 },
        { x: 860,  y: FLOOR_Y, hp: 1, alive: true, hitT: 0 },
        { x: 1290, y: FLOOR_Y, hp: 1, alive: true, hitT: 0 },
      ];
    }

    _rollScrollChoices() {
      const schools = ['r', 'p', 'g'];
      return schools.map((sc) => {
        const cands = PERK_POOL.filter((p) => p.school === sc);
        return cands[Math.floor(Math.random() * cands.length)];
      });
    }

    chooseScroll(id) {
      if (!this.scrollPending) return;
      const sc = (this.currentChoices || PERK_POOL).find((x) => x.id === id);
      if (!sc) return;
      sc.apply(this.stats);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.scrollPending = false;
      this.currentChoices = null;
      this.hooks.onScrollChoice(null);
      this.hooks.SFX.flask();
      this.hooks.spawnBurst(this.hooks.hero.x, this.hooks.hero.y - 72, 24, sc.col, '#ffe59c', 190, -90);
      this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 140, sc.title + ' 激活!', sc.col, true);
      this._spawnNextWave();
    }

    _spawnNextWave() {
      this.wave++;
      this.bestWave = Math.max(this.bestWave, this.wave);
      this.bossRef = null;
      const { WALL_L, WALL_R, FLOOR_Y, hero, SFX } = this.hooks;
      const scaleHp = 1 + (this.wave - 1) * 0.20;
      const scaleDmg = 1 + (this.wave - 1) * 0.11;

      if (this.wave % 2 === 1) this._spawnBraziers();

      const plan = [];
      const isBossWave = this.wave % 3 === 0;
      if (isBossWave) {
        plan.push('crimsonBoss');
        if (this.wave >= 6) plan.push('lanternBow');
      } else if (this.wave === 1) {
        plan.push('ashRonin', 'ashRonin', 'lanternBow');
      } else if (this.wave === 2) {
        plan.push('ashRonin', 'lanternBow', 'oniSamurai');
      } else {
        plan.push('ashRonin', 'lanternBow', 'oniSamurai', 'ashRonin');
      }

      plan.forEach((type, i) => {
        const tpl = ENEMY_TEMPLATES[type];
        const side = i % 2 === 0 ? 1 : -1;
        let sx = hero.x + side * (250 + i * 95);
        if (sx < WALL_L + 70) sx = Math.min(WALL_R - 70, hero.x + 280 + i * 70);
        if (sx > WALL_R - 70) sx = Math.max(WALL_L + 70, hero.x - 280 - i * 70);
        sx = clamp(sx, WALL_L + 60, WALL_R - 60);

        const maxHp = Math.round(tpl.maxHp * scaleHp);
        const enemy = {
          id: Math.random().toString(36).slice(2, 8),
          type, name: tpl.name,
          x: sx, y: FLOOR_Y, vx: 0, vy: 0, grounded: true,
          facing: sx > hero.x ? -1 : 1,
          w: tpl.w, h: tpl.h,
          hp: maxHp, maxHp,
          dmg: Math.round(tpl.dmg * scaleDmg),
          speed: tpl.speed, range: tpl.range, cells: tpl.cells,
          poise: tpl.poise, poiseMax: tpl.poise,
          elite: tpl.elite, boss: tpl.boss, ranged: !!tpl.ranged,
          state: 'chase', // chase | windup | strike | recover | stun | hurt | bossIaiWarn | bossIaiDash
          stT: 0, cd: tpl.boss ? 0.9 : (0.45 + i * 0.30),
          hitDealt: false, flash: 0, walkPh: i * 1.7,
          windupDur: tpl.windup, strikeDur: tpl.strike, recoverDur: tpl.recover,
          comboLeft: 0, phase: 1, iaiY: FLOOR_Y - 72, iaiStartX: sx, iaiEndX: sx,
          slashArcT: 0,
          dead: false,
        };
        this.enemies.push(enemy);
        if (tpl.boss) this.bossRef = enemy;
        this.hooks.spawnBurst(sx, FLOOR_Y - 62, tpl.boss ? 34 : 14, tpl.boss ? '#ff2b52' : (tpl.elite ? '#ffe38a' : '#ff385c'), '#1a0712', tpl.boss ? 260 : 140, -70);
      });

      if (isBossWave) {
        SFX.bossRoar();
        this.hooks.triggerShake(11);
        this.hooks.flash('#ff2248', 0.25);
        this.hooks.spawnPopup(hero.x, hero.y - 156, '☠ 关底强敌 · 血樱修罗降临!', '#ff5c7a', true);
      } else {
        this.hooks.spawnPopup(hero.x, hero.y - 148, '第 ' + this.wave + ' 波 · 红月演武', '#ffe38a', true);
      }
    }

    // ==================== Hero Skill Triggers & Perk Callbacks ====================
    canUseFlask() { return !this.active || (this.stats.flasks > 0 && !this.dead && this.stats.hp < this.stats.maxHp); }
    useFlask() {
      if (!this.active) return true;
      if (this.dead || this.stats.flasks <= 0) {
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 128, '血瓶已空!', '#ff7a90', false);
        return false;
      }
      this.stats.flasks--;
      const heal = Math.round(this.stats.maxHp * 0.55);
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 128, '+' + heal + ' HP', '#8cffbe', true);
      return true;
    }

    canUseIai() { return !this.active || this.iaiCD <= 0; }
    consumeIai() { if (this.active) this.iaiCD = 4.0 * this.stats.iaiCdMult; }

    onHeroDash(x, y, facing) {
      if (!this.active || this.dead) return;
      if (this.stats.perks.dashClone) {
        const pal = this._pal();
        this.delayedFx.push({
          kind: 'dashClone', x, y, facing, t: 0.22, max: 0.22,
          dmg: Math.round(34 * this.stats.dmgMult * (1 + (this.stats.perks.dashClone - 1) * 0.4)),
          col: pal.slashCol,
        });
      }
    }

    onHeroSlash(act, x, y, facing) {
      if (!this.active || this.dead) return;
      const pal = this._pal();
      // 断月重斩: slash3 / slam launches forward crescent wave!
      if ((act === 'slash3' || act === 'slam') && this.stats.perks.crescentHeavy) {
        this.delayedFx.push({
          kind: 'crescentWave', x: x + facing * 34, y: y - 66, vx: facing * 660, facing,
          t: 0.48, max: 0.48, hitIds: new Set(),
          dmg: Math.round(42 * this.stats.dmgMult * (1 + (this.stats.perks.crescentHeavy - 1) * 0.45)),
          col: pal.slashCol, accent: pal.slashAccent,
        });
      }
      // 飞刃折返: airSlash / slash2 fires 2 homing crimson daggers!
      if ((act === 'airSlash' || act === 'slash2') && this.stats.perks.airDaggers) {
        const count = 1 + this.stats.perks.airDaggers;
        for (let i = 0; i < count; i++) {
          this.delayedFx.push({
            kind: 'homingDagger', x: x + facing * 22, y: y - 78 + (i - 0.5) * 20,
            vx: facing * 420, vy: -110 + i * 90, t: 0.95, max: 0.95,
            dmg: Math.round(24 * this.stats.dmgMult), col: pal.slashAccent,
          });
        }
      }
      // 月影追袭: extra dimensional slash during Witch-Time slow-mo!
      if (this.slowMoT > 0 && this.stats.perks.witchSlash) {
        const target = this._nearestEnemy(x, y, 220);
        if (target) {
          this.hooks.slashLines.push({
            x1: target.x - 75, y1: target.y - target.h + 10,
            x2: target.x + 75, y2: target.y - 12,
            life: 0.26, max: 0.26, col: '#c468ff',
          });
          this._damageEnemyDirect(target, Math.round(32 * this.stats.dmgMult), true, facing, '次元追斩!');
        }
      }
    }

    // ==================== Sekiro Crimson Execution (◆ F 处决) ====================
    _isExecutable(e) {
      if (e.dead) return false;
      if (e.state === 'stun') return true;
      const thr = e.boss ? 0.16 : this.stats.execThresh;
      return e.hp / e.maxHp <= thr;
    }

    hasNearbyExecutable(onlyStun = false) {
      if (!this.active || this.dead) return false;
      const { hero } = this.hooks;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (onlyStun && e.state !== 'stun') continue;
        if (!this._isExecutable(e)) continue;
        if (Math.abs(e.x - hero.x) < 165 && Math.abs(e.y - hero.y) < 130) return true;
      }
      return false;
    }

    tryExecute() {
      if (!this.active || this.dead) return false;
      const { hero, WALL_L, WALL_R, SFX, spawnBurst, spawnPopup, spawnSlashScar, triggerShake, triggerZoomPunch, triggerImpactFrame, addAfterimage, slashLines, shockwaves, rig } = this.hooks;
      let target = null, bestD = 210;
      for (const e of this.enemies) {
        if (!this._isExecutable(e)) continue;
        const d = Math.hypot(e.x - hero.x, (e.y - hero.y) * 0.6);
        if (d < bestD) { bestD = d; target = e; }
      }
      if (!target) return false;

      const dir = target.x >= hero.x ? 1 : -1;
      const startX = hero.x;
      const endX = clamp(target.x + dir * 72, WALL_L + 36, WALL_R - 36);
      const pal = this._pal();
      for (let i = 0; i < 6; i++) {
        addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, dir, pal.afterimage);
      }
      hero.x = endX;
      hero.y = target.y;
      hero.facing = -dir;
      hero.action = 'slash3';
      hero.actT = (global.FEIYUE_ACTIONS.slash3.dur || 0.44) * 0.34;
      hero.hitDone = true;

      // Dramatic Sekiro X-Cross Execution Slash + Impact Frame + Zoom Punch!
      SFX.execute();
      triggerImpactFrame('execute', 0.14);
      triggerZoomPunch(0.14);
      triggerShake(14);
      this.hooks.setHitstop(0.11);
      const cy = target.y - target.h * 0.55;
      slashLines.push({ x1: target.x - 115, y1: cy - 68, x2: target.x + 115, y2: cy + 68, life: 0.42, max: 0.42, col: '#ff2448' });
      slashLines.push({ x1: target.x - 115, y1: cy + 62, x2: target.x + 115, y2: cy - 62, life: 0.38, max: 0.38, col: '#ffe38a' });
      spawnSlashScar(target.x, cy, 0.55, 130, '#ff2448');
      spawnSlashScar(target.x, cy, -0.55, 130, '#ffe38a');
      shockwaves.push({ x: target.x, y: cy, r: 12, maxR: 135, col: '#ff3458', life: 0.32, max: 0.32 });
      spawnBurst(target.x, cy, 38, '#ff2a50', '#ffe38a', 340, -100);

      const heal = 22 + (this.stats.perks.execMaster ? 16 : 0);
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      if (this.stats.perks.execMaster) this.iaiCD = 0;

      const execDmg = target.boss ? Math.round(target.maxHp * 0.24) : (target.hp + 999);
      target.hp -= execDmg;
      target.flash = 1.0;
      target.state = 'hurt';
      target.stT = 0.55;
      this.rankScore += 48;
      hero.comboCount += 3;
      hero.comboFade = 3.5;

      spawnPopup(target.x, target.y - target.h - 28, '◆ 绯月忍杀 · 处决! +' + heal + ' HP', '#ffe38a', true);
      if (target.hp <= 0) {
        this._killEnemy(target, dir, true);
      }
      return true;
    }

    // ==================== Hero Damage / Parry / Perfect Dodge ====================
    onHeroDamage(amount, knockDir) {
      if (!this.active || this.dead) return;
      const { hero, SFX, spawnPopup, spawnBurst, triggerShake, triggerZoomPunch, triggerImpactFrame, flash, shockwaves } = this.hooks;

      // Perfect Dodge / iFrame check!
      if (hero.action === 'roll') {
        const u = hero.actT / (global.FEIYUE_ACTIONS.roll.dur || 0.34);
        if (u >= 0.02 && u <= 0.84) {
          this.slowMoT = 0.30 + this.stats.dodgeBonus;
          this.perfectCritReady = true;
          this.rankScore += 22;
          SFX.perfectDodge();
          triggerZoomPunch(0.06);
          flash('#c876ff', 0.22);
          spawnBurst(hero.x, hero.y - 64, 18, '#d482ff', '#ffe38a', 220, -60);
          spawnPopup(hero.x, hero.y - 134, '⚡ 极影闪避 · 下击必爆!', '#e2b8ff', true);
          return;
        }
      }

      // Red Butterfly Perfect Parry check!
      if (hero.action === 'parry') {
        const u = hero.actT / (global.FEIYUE_ACTIONS.parry.dur || 0.38);
        const parryMax = this.stats.perks.ironGuard ? 0.82 : 0.70;
        if (u >= 0.02 && u <= parryMax) {
          hero.parryFlash = 1.0;
          hero.parryCD = 0;
          this.perfectCritReady = true;
          this.rankScore += 36;
          const heal = this.stats.parryHeal;
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          if (this.stats.perks.ironGuard) this.shieldT = 3.2;

          SFX.parry();
          triggerImpactFrame('parry', 0.068);
          triggerZoomPunch(0.10);
          this.hooks.setHitstop(0.085);
          flash('#ffe38a', 0.26);
          triggerShake(12);
          spawnBurst(hero.x + hero.facing * 30, hero.y - 84, 28, '#ffe38a', '#ff4d6a', 300, -70);
          shockwaves.push({ x: hero.x + hero.facing * 26, y: hero.y - 80, r: 10, maxR: 118, col: '#ffe38a', life: 0.26, max: 0.26 });
          spawnPopup(hero.x, hero.y - 138, '🦋 完美弹反! +' + heal + ' HP', '#ffe38a', true);

          const stunRadius = this.stats.perks.parryRing ? 245 : 168;
          for (const e of this.enemies) {
            if (!e.dead && Math.abs(e.x - hero.x) < stunRadius) {
              e.state = 'stun';
              e.stT = e.boss ? 1.85 : 2.55;
              e.vx = (e.x >= hero.x ? 1 : -1) * (e.boss ? 120 : 225);
              e.poise = 0;
              e.flash = 1.0;
              if (this.stats.perks.parryRing) {
                const rdmg = Math.round(52 * this.stats.dmgMult * this.stats.perks.parryRing);
                e.hp -= rdmg;
                spawnPopup(e.x, e.y - e.h - 24, rdmg + ' 刃环震伤!', '#4ee69a', true);
                if (e.hp <= 0) this._killEnemy(e, e.x >= hero.x ? 1 : -1, false);
              } else {
                spawnPopup(e.x, e.y - e.h - 14, '破防! 可按 F 处决', '#ffe38a', false);
              }
            }
          }
          if (this.stats.perks.parryRing) {
            shockwaves.push({ x: hero.x, y: hero.y - 74, r: 18, maxR: 235, col: '#4ee69a', life: 0.30, max: 0.30 });
          }
          return;
        }
      }

      // Take real damage (50% reduction if Iron Guard shield active!)
      const finalAmt = this.shieldT > 0 ? Math.max(1, Math.round(amount * 0.5)) : amount;
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.stats.rallyTimer = this.stats.rallyDur;
      this.stats.hp = Math.max(0, this.stats.hp - finalAmt);
      this.rankScore = Math.max(0, this.rankScore - 24);
      hero.hurtFlash = 1.0;
      if (this.shieldT <= 0) {
        hero.vx = knockDir * 230;
        hero.vy = -195;
        hero.grounded = false;
        hero.action = 'hurt';
        hero.actT = 0;
      }
      triggerShake(9.5);
      SFX.hurt();
      flash('#ff2b4e', 0.24);
      spawnBurst(hero.x, hero.y - 66, 14, '#ff385c', '#fff0dc', 200, -70);
      spawnPopup(hero.x, hero.y - 126, '-' + finalAmt + (this.shieldT > 0 ? ' (盾)' : ''), '#ff5974', true);

      if (this.stats.hp <= 0) {
        this.dead = true;
        spawnPopup(hero.x, hero.y - 148, '绯月陨落 · 按 R 立刻再战', '#ff4d6a', true);
      }
    }

    // ==================== Hero Hit Resolution (Launcher, Air Juggle, Braziers, Perks) ====================
    applyHeroHit(baseDmg, baseCrit, knockDir, bx, by, bw, bh, strikeMeta = {}) {
      if (!this.active || this.dead) return 0;
      const { hero, SFX, spawnBurst, spawnPopup, spawnSlashScar, triggerShake, triggerZoomPunch, triggerImpactFrame, flash, shockwaves } = this.hooks;
      let hitCount = 0;
      let killedAny = false;

      // 1) Check destructible Crimson Oil Braziers!
      for (const br of this.braziers) {
        if (!br.alive) continue;
        if (bx < br.x + 24 && bx + bw > br.x - 24 && by < br.y && by + bh > br.y - 64) {
          this._detonateBrazier(br);
          hitCount++;
        }
      }

      // 2) Check living enemies
      const comboMult = this.stats.perks.bloodFury ? (1 + Math.min(7, Math.floor(hero.comboCount / 5)) * 0.07) : 1.0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const ex1 = e.x - e.w * 0.5, ey1 = e.y - e.h;
        if (bx < ex1 + e.w && bx + bw > ex1 && by < ey1 + e.h && by + bh > ey1) {
          hitCount++;
          const isStunCrit = e.state === 'stun';
          const isBackstab = !e.boss && (hero.facing === e.facing);
          const crit = baseCrit || isStunCrit || isBackstab || this.perfectCritReady;
          const dmg = Math.round(baseDmg * this.stats.dmgMult * comboMult * (crit ? (1.45 + this.stats.critBonus) : 1.0));

          e.hp -= dmg;
          e.flash = 1.0;
          e.vx = knockDir * (crit ? (e.boss ? 95 : 240) : (e.boss ? 45 : 140));

          // Launcher & Air-Juggle physics (non-boss enemies fly into the air!)
          if (!e.boss) {
            if (strikeMeta.launch) {
              e.vy = -410;
              e.grounded = false;
              e.state = 'hurt';
              e.stT = 0.48;
            } else if (strikeMeta.juggle && !e.grounded) {
              e.vy = Math.min(e.vy, -195);
              e.state = 'hurt';
              e.stT = 0.36;
            }
          }

          if (e.state !== 'stun') {
            e.poise -= crit ? 2 : 1;
            if (e.poise <= 0) {
              e.state = e.boss ? 'stun' : 'hurt';
              e.stT = e.boss ? 1.4 : 0.30;
              e.poise = e.poiseMax;
              if (e.boss) spawnPopup(e.x, e.y - e.h - 24, '架势崩解! 快按 F 处决!', '#ffe38a', true);
            }
          }

          // Boss Phase 2 Awakening at 50% HP!
          if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
            this._triggerBossPhase2(e);
          }

          // Sakura Mark perk: plant delayed blossom bomb on crits!
          if (crit && this.stats.perks.sakuraMark && e.hp > 0) {
            this.delayedFx.push({
              kind: 'sakuraMark', target: e, x: e.x, y: e.y - e.h * 0.55,
              t: 0.55, max: 0.55,
              dmg: Math.round(dmg * 0.60 * (1 + (this.stats.perks.sakuraMark - 1) * 0.35)),
            });
          }

          // Dead Cells Orange Rally-HP Vampire Recovery!
          if (this.stats.rallyHp > this.stats.hp && this.stats.rallyTimer > 0) {
            const recover = Math.min(this.stats.rallyHp - this.stats.hp, Math.max(4, Math.round(dmg * this.stats.rallyRatio)));
            this.stats.hp += recover;
            spawnPopup(hero.x, hero.y - 118, '+' + recover, '#ffbe5c', false);
          }

          hero.comboCount++;
          hero.comboFade = 3.2;
          this.rankScore += crit ? 16 : 8;

          const pal = this._pal();
          const hitY = e.y - e.h * 0.56;
          spawnSlashScar(e.x, hitY, strikeMeta.scarAng || (knockDir > 0 ? -0.48 : 0.48), crit ? 104 : 72);
          const label = strikeMeta.launch && !e.boss ? (dmg + ' 挑空!') : isStunCrit ? (dmg + ' 破招暴击!') : isBackstab ? (dmg + ' 背刺暴击!') : crit ? (dmg + ' 暴击!') : String(dmg);
          spawnBurst(e.x, hitY, crit ? 24 : 13, crit ? pal.slashAccent : pal.slashCol, '#ffffff', crit ? 290 : 195, -85);
          spawnPopup(e.x + (Math.random() * 16 - 8), e.y - e.h - 14, label, crit ? pal.slashAccent : '#fff3e4', crit);
          if (crit) {
            shockwaves.push({ x: e.x, y: hitY, r: 8, maxR: 72, col: pal.slashAccent, life: 0.22, max: 0.22 });
          }

          if (e.hp <= 0) {
            killedAny = true;
            this._killEnemy(e, knockDir, false);
          }
        }
      }

      // 疾雷居合: Iai kill instantly resets Iai cooldown!
      if (killedAny && strikeMeta.kind === 'iai' && this.stats.perks.thunderIai) {
        this.iaiCD = 0;
        spawnPopup(hero.x, hero.y - 148, '⚡ 疾雷居合 · 冷却重置!', '#d482ff', true);
      }

      if (hitCount > 0) {
        const hadCrit = baseCrit || this.perfectCritReady;
        this.perfectCritReady = false;
        this.hooks.setHitstop(hadCrit ? 0.068 : 0.032);
        triggerShake(hadCrit ? 9.5 : 4.5);
        if (hadCrit) { triggerZoomPunch(0.07); triggerImpactFrame('crimson', 0.048); }
        SFX.hit(hadCrit);
        if (hadCrit) flash(this._pal().slashCol, 0.14);
      }
      return hitCount;
    }

    _damageEnemyDirect(e, dmg, crit, knockDir, tag) {
      if (e.dead) return;
      e.hp -= dmg;
      e.flash = 1.0;
      const hitY = e.y - e.h * 0.55;
      this.hooks.spawnSlashScar(e.x, hitY, (Math.random() - 0.5) * 1.4, 82);
      this.hooks.spawnBurst(e.x, hitY, 16, crit ? '#ffe38a' : '#ff4d6a', '#ffffff', 220, -60);
      this.hooks.spawnPopup(e.x, e.y - e.h - 16, dmg + (tag ? (' ' + tag) : ''), crit ? '#ffe38a' : '#fff3e4', crit);
      if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.5) this._triggerBossPhase2(e);
      if (e.hp <= 0) this._killEnemy(e, knockDir, false);
    }

    _triggerBossPhase2(b) {
      b.phase = 2;
      b.speed = Math.round(b.speed * 1.22);
      b.windupDur *= 0.86;
      b.state = 'recover';
      b.stT = 0.55;
      this.hooks.SFX.bossRoar();
      this.hooks.triggerShake(15);
      this.hooks.triggerZoomPunch(0.11);
      this.hooks.triggerImpactFrame('crimson', 0.09);
      this.hooks.shockwaves.push({ x: b.x, y: b.y - 80, r: 16, maxR: 260, col: '#ff2448', life: 0.42, max: 0.42 });
      this.hooks.spawnBurst(b.x, b.y - 80, 42, '#ff2448', '#ffe38a', 340, -120);
      this.hooks.spawnPopup(b.x, b.y - b.h - 32, '🔥 血月觉醒 · 二阶段狂暴!', '#ff4d6a', true);
    }

    _detonateBrazier(br) {
      if (!br.alive) return;
      br.alive = false;
      const { SFX, spawnBurst, spawnPopup, triggerShake, triggerZoomPunch, triggerImpactFrame, shockwaves } = this.hooks;
      SFX.explode();
      triggerShake(13);
      triggerZoomPunch(0.08);
      triggerImpactFrame('crimson', 0.06);
      shockwaves.push({ x: br.x, y: br.y - 26, r: 14, maxR: 185, col: '#ff6432', life: 0.34, max: 0.34 });
      shockwaves.push({ x: br.x, y: br.y - 26, r: 10, maxR: 130, col: '#ffe38a', life: 0.28, max: 0.28 });
      spawnBurst(br.x, br.y - 32, 36, '#ff682c', '#ffe38a', 330, -140);
      spawnPopup(br.x, br.y - 88, '🔥 宫灯火油爆燃!', '#ffae42', true);

      const dmg = Math.round(95 * this.stats.dmgMult);
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - br.x, e.y - br.y) < 185) {
          if (!e.boss) { e.vy = -340; e.grounded = false; e.state = 'hurt'; e.stT = 0.5; }
          e.vx = (e.x >= br.x ? 1 : -1) * 260;
          this._damageEnemyDirect(e, dmg, true, e.x >= br.x ? 1 : -1, '爆燃!');
        }
      }
    }

    _killEnemy(e, knockDir, isExec) {
      e.dead = true;
      this.kills++;
      this.rankScore += e.boss ? 110 : (e.elite ? 52 : 24);
      const { spawnBurst, spawnPopup, shockwaves, SFX, triggerZoomPunch, triggerImpactFrame } = this.hooks;
      SFX.enemyDie();
      if (e.boss) {
        triggerZoomPunch(0.16);
        triggerImpactFrame('execute', 0.14);
        this.hooks.setHitstop(0.14);
      }
      spawnBurst(e.x, e.y - e.h * 0.55, e.boss ? 56 : (e.elite ? 34 : 20), '#ff2e52', '#ffe38a', e.boss ? 380 : 300, -120);
      shockwaves.push({ x: e.x, y: e.y - e.h * 0.5, r: 12, maxR: e.boss ? 220 : (e.elite ? 118 : 74), col: '#ff4264', life: 0.34, max: 0.34 });
      spawnPopup(e.x, e.y - e.h - 26, e.boss ? '🏆 血樱修罗 · 斩首讨伐!' : (e.elite ? '☠ 斩杀精英!' : '斩杀!'), '#ffe38a', e.elite || e.boss);

      // Dramatic katana-bisected ink death split (upper & lower halves drift apart and dissolve!)
      this.corpses.push({
        x: e.x, y: e.y, h: e.h, w: e.w, facing: e.facing,
        ux: 0, uy: 0, uvx: knockDir * 115, uvy: -95, urot: 0, uvr: knockDir * 2.8,
        lx: 0, ly: 0, lvx: -knockDir * 35,
        col: e.boss ? '#5e0a1d' : (e.elite ? '#7a1226' : '#26101e'),
        life: 0.72, max: 0.72,
      });

      const cellCount = isExec ? e.cells * 2 : e.cells;
      for (let i = 0; i < cellCount; i++) {
        this.orbs.push({
          x: e.x + (Math.random() - 0.5) * 34,
          y: e.y - e.h * 0.55 + (Math.random() - 0.5) * 28,
          vx: knockDir * (40 + Math.random() * 140) + (Math.random() - 0.5) * 160,
          vy: -140 - Math.random() * 180,
          life: 0,
        });
      }
    }

    hitEnemyByProjectile(pr) {
      if (!this.active || !pr.reflected) return false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.abs(pr.x - e.x) < e.w * 0.7 && pr.y > e.y - e.h && pr.y < e.y) {
          const dmg = Math.round(84 * this.stats.dmgMult);
          e.hp -= dmg;
          e.flash = 1.0;
          e.state = 'stun';
          e.stT = e.boss ? 1.1 : 1.6;
          e.vx = (pr.vx >= 0 ? 1 : -1) * (e.boss ? 90 : 220);
          this.hooks.SFX.hit(true);
          this.hooks.spawnSlashScar(e.x, e.y - e.h * 0.55, 0, 88, '#ffe38a');
          this.hooks.spawnBurst(e.x, e.y - e.h * 0.55, 22, '#ffe38a', '#ff4d6a', 260, -80);
          this.hooks.spawnPopup(e.x, e.y - e.h - 18, dmg + ' 反弹暴击!', '#ffe38a', true);
          if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.5) this._triggerBossPhase2(e);
          if (e.hp <= 0) this._killEnemy(e, pr.vx >= 0 ? 1 : -1, false);
          return true;
        }
      }
      return false;
    }

    onProjectileParried(pr) {
      // 万箭归宗: split reflected projectile into 3 homing bolts!
      if (!this.active || !this.stats.perks.splitReflect) return;
      const spd = Math.hypot(pr.vx, pr.vy) || 560;
      const dir = Math.sign(pr.vx) || 1;
      for (const vy of [-145, 145]) {
        this.hooks.projectiles.push({
          x: pr.x, y: pr.y, vx: dir * spd * 0.92, vy, reflected: true, life: 2.2, trail: [], homing: true,
        });
      }
    }

    _nearestEnemy(x, y, maxD = 999) {
      let best = null, bd = maxD;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - x, (e.y - e.h * 0.5) - y);
        if (d < bd) { bd = d; best = e; }
      }
      return best;
    }

    _pal() {
      return (this.hooks.rig && this.hooks.rig.getVfxPalette)
        ? this.hooks.rig.getVfxPalette()
        : { slashCol: '#ff2b52', slashAccent: '#ffe49c', afterimage: '#e8294b' };
    }

    getTimeScaleMultiplier() { return this.slowMoT > 0 ? 0.28 : 1.0; }

    getRankLabel() {
      if (this.rankScore >= 260) return { g: 'SS', sub: '绯月无双', col: '#ffe38a' };
      if (this.rankScore >= 175) return { g: 'S',  sub: '血月剑姬', col: '#ff6e8e' };
      if (this.rankScore >= 110) return { g: 'A',  sub: '疾风残影', col: '#d482ff' };
      if (this.rankScore >= 55)  return { g: 'B',  sub: '初露锋芒', col: '#7ae8ff' };
      return { g: 'C', sub: '试炼演武', col: '#d6c6d0' };
    }

    // ==================== Simulation Step ====================
    step(dtRaw, dtGame) {
      if (!this.active) return;
      if (this.slowMoT > 0) this.slowMoT = Math.max(0, this.slowMoT - dtRaw);
      if (this.iaiCD > 0) this.iaiCD = Math.max(0, this.iaiCD - dtGame);
      if (this.shieldT > 0) this.shieldT = Math.max(0, this.shieldT - dtGame);
      this.rankScore = Math.max(0, this.rankScore - dtGame * 2.0);

      if (this.stats.rallyTimer > 0) this.stats.rallyTimer -= dtGame;
      else if (this.stats.rallyHp > this.stats.hp) this.stats.rallyHp = Math.max(this.stats.hp, this.stats.rallyHp - dtGame * 34);

      const { hero, FLOOR_Y, WALL_L, WALL_R, PLATFORMS, projectiles, SFX, spawnBurst, shockwaves } = this.hooks;

      // Homing reflected projectiles
      for (const pr of projectiles) {
        if (pr.reflected && pr.homing) {
          const tgt = this._nearestEnemy(pr.x, pr.y, 460);
          if (tgt) {
            const dx = tgt.x - pr.x, dy = (tgt.y - tgt.h * 0.55) - pr.y;
            const d = Math.hypot(dx, dy) || 1;
            const sp = Math.hypot(pr.vx, pr.vy) || 580;
            pr.vx += ((dx / d) * sp - pr.vx) * Math.min(1, dtGame * 8);
            pr.vy += ((dy / d) * sp - pr.vy) * Math.min(1, dtGame * 8);
          }
        }
      }

      // Step katana-bisected ink corpses
      for (let i = this.corpses.length - 1; i >= 0; i--) {
        const c = this.corpses[i];
        c.life -= dtGame;
        c.uvy += 620 * dtGame;
        c.ux += c.uvx * dtGame; c.uy += c.uvy * dtGame; c.urot += c.uvr * dtGame;
        c.lx += c.lvx * dtGame;
        if (c.life <= 0) this.corpses.splice(i, 1);
      }

      // Step perk delayed VFX (Sakura Marks, Dash Clones, Crescent Waves, Homing Daggers)
      for (let i = this.delayedFx.length - 1; i >= 0; i--) {
        const fx = this.delayedFx[i];
        fx.t -= dtGame;
        if (fx.kind === 'sakuraMark') {
          if (fx.target && !fx.target.dead) { fx.x = fx.target.x; fx.y = fx.target.y - fx.target.h * 0.55; }
          if (fx.t <= 0) {
            SFX.hit(true);
            shockwaves.push({ x: fx.x, y: fx.y, r: 8, maxR: 92, col: '#ff4d70', life: 0.25, max: 0.25 });
            spawnBurst(fx.x, fx.y, 20, '#ff4d70', '#ffe38a', 240, -60);
            for (const e of this.enemies) {
              if (!e.dead && Math.hypot(e.x - fx.x, (e.y - e.h * 0.5) - fx.y) < 105) {
                this._damageEnemyDirect(e, fx.dmg, true, e.x >= fx.x ? 1 : -1, '血樱爆!');
              }
            }
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'dashClone') {
          if (fx.t <= 0) {
            SFX.slash(false);
            this.hooks.slashLines.push({ x1: fx.x, y1: fx.y - 68, x2: fx.x + fx.facing * 155, y2: fx.y - 52, life: 0.26, max: 0.26, col: '#c468ff' });
            for (const e of this.enemies) {
              if (!e.dead && Math.abs(e.x - (fx.x + fx.facing * 78)) < 96 && Math.abs(e.y - fx.y) < 95) {
                this._damageEnemyDirect(e, fx.dmg, false, fx.facing, '残影斩');
              }
            }
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'crescentWave') {
          fx.x += fx.vx * dtGame;
          for (const e of this.enemies) {
            if (!e.dead && !fx.hitIds.has(e.id) && Math.abs(e.x - fx.x) < 42 && Math.abs((e.y - e.h * 0.5) - fx.y) < 76) {
              fx.hitIds.add(e.id);
              this._damageEnemyDirect(e, fx.dmg, true, fx.facing, '断月波!');
            }
          }
          if (fx.t <= 0 || fx.x < WALL_L || fx.x > WALL_R) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'homingDagger') {
          const tgt = this._nearestEnemy(fx.x, fx.y, 520);
          if (tgt) {
            const dx = tgt.x - fx.x, dy = (tgt.y - tgt.h * 0.55) - fx.y;
            const d = Math.hypot(dx, dy) || 1;
            fx.vx += ((dx / d) * 620 - fx.vx) * Math.min(1, dtGame * 10);
            fx.vy += ((dy / d) * 620 - fx.vy) * Math.min(1, dtGame * 10);
          }
          fx.x += fx.vx * dtGame; fx.y += fx.vy * dtGame;
          let hit = false;
          for (const e of this.enemies) {
            if (!e.dead && Math.abs(e.x - fx.x) < 28 && fx.y > e.y - e.h && fx.y < e.y) {
              this._damageEnemyDirect(e, fx.dmg, true, Math.sign(fx.vx) || 1, '绯刃!');
              hit = true; break;
            }
          }
          if (hit || fx.t <= 0) this.delayedFx.splice(i, 1);
        }
      }

      // Magnetized turquoise Cell orbs (auto-saved permanently to Cell Altar!)
      let bankDirty = false;
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.life += dtGame;
        if (o.life < 0.26) {
          o.vy += 680 * dtGame;
          o.x += o.vx * dtGame;
          o.y = Math.min(FLOOR_Y - 10, o.y + o.vy * dtGame);
        } else {
          const tx = hero.x, ty = hero.y - 68;
          const dx = tx - o.x, dy = ty - o.y;
          const d = Math.hypot(dx, dy) || 1;
          const spd = 500 + o.life * 440;
          o.x += (dx / d) * spd * dtGame;
          o.y += (dy / d) * spd * dtGame;
          if (d < 24) {
            this.cells++;
            this.meta.bank = (this.meta.bank || 0) + 1;
            bankDirty = true;
            SFX.cell();
            spawnBurst(tx, ty, 3, '#63f5ff', '#ffffff', 90, -25);
            this.orbs.splice(i, 1);
          }
        }
      }
      if (bankDirty) this._saveMeta();

      if (this.dead || this.scrollPending) return;

      // Step living enemies (including vertical air-juggle, platform jump & 2-Phase Boss AI!)
      let alive = 0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        alive++;
        e.flash = Math.max(0, e.flash - dtGame * 4.5);
        e.cd = Math.max(0, e.cd - dtGame);
        e.slashArcT = Math.max(0, e.slashArcT - dtGame);

        const dx = hero.x - e.x;
        const dy = hero.y - e.y;
        const absDx = Math.abs(dx);
        const dirToHero = dx >= 0 ? 1 : -1;

        if (e.state === 'stun' || e.state === 'hurt') {
          e.stT -= dtGame;
          e.vx *= Math.pow(0.86, dtGame * 60);
          if (e.stT <= 0 && e.grounded) { e.state = 'chase'; e.poise = e.poiseMax; }
        } else if (e.state === 'bossIaiWarn') {
          e.vx *= 0.8;
          e.stT -= dtGame;
          if (e.stT <= 0) {
            e.state = 'bossIaiDash';
            e.stT = 0.24;
            e.iaiStartX = e.x;
            e.iaiEndX = clamp(e.x + e.facing * 440, WALL_L + 50, WALL_R - 50);
            e.x = e.iaiEndX;
            SFX.slash(true);
            this.hooks.triggerShake(10);
            this.hooks.slashLines.push({ x1: e.iaiStartX, y1: e.iaiY, x2: e.iaiEndX, y2: e.iaiY, life: 0.36, max: 0.36, col: '#ff1e44' });
            const minX = Math.min(e.iaiStartX, e.iaiEndX) - 24, maxX = Math.max(e.iaiStartX, e.iaiEndX) + 24;
            if (hero.x >= minX && hero.x <= maxX && Math.abs((hero.y - 68) - e.iaiY) < 62) {
              this.onHeroDamage(Math.round(e.dmg * 1.25), e.facing);
            }
          }
        } else if (e.state === 'bossIaiDash') {
          e.stT -= dtGame;
          if (e.stT <= 0) { e.state = 'recover'; e.stT = 0.72; }
        } else if (e.state === 'chase') {
          e.facing = dirToHero;
          // Enemies can jump onto platforms if Feiyue is above them!
          if (e.grounded && !e.boss && dy < -75 && absDx < 220 && Math.random() < dtGame * 1.4) {
            e.vy = -590; e.grounded = false;
          }
          // Boss Phase-2 or mid-range Full-Screen Red-Line Iai Dash!
          if (e.boss && e.cd <= 0 && absDx > 165 && absDx < 460 && Math.random() < (e.phase === 2 ? 0.55 : 0.35)) {
            e.state = 'bossIaiWarn';
            e.stT = e.phase === 2 ? 0.58 : 0.72;
            e.iaiY = clamp(hero.y - 68, 220, FLOOR_Y - 58);
            e.cd = e.phase === 2 ? 2.4 : 3.4;
            SFX.warn();
          } else if (e.ranged) {
            if (absDx < 175) { e.vx = -dirToHero * e.speed * 0.85; e.walkPh += dtGame * 8; }
            else if (absDx > e.range) { e.vx = dirToHero * e.speed; e.walkPh += dtGame * 8; }
            else {
              e.vx *= 0.82;
              if (e.cd <= 0) { e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false; SFX.warn(); }
            }
          } else {
            if (absDx > e.range) {
              e.vx = dirToHero * e.speed;
              e.walkPh += dtGame * 10;
            } else {
              e.vx *= 0.78;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.comboLeft = e.boss ? (e.phase === 2 ? 2 : 1) : 0;
                SFX.warn();
              }
            }
          }
        } else if (e.state === 'windup') {
          e.vx *= 0.84;
          e.stT -= dtGame;
          if (e.stT <= 0) {
            e.state = 'strike';
            e.stT = e.strikeDur;
            e.slashArcT = 0.24;
            if (!e.ranged) {
              e.vx = e.facing * (e.boss ? 390 : (e.elite ? 330 : 230));
              SFX.slash(e.elite || e.boss);
            } else {
              projectiles.push({
                x: e.x + e.facing * 26, y: e.y - 72,
                vx: e.facing * 440, vy: 0, reflected: false, life: 3.4, trail: [], dmg: e.dmg,
              });
              e.hitDealt = true;
              SFX.slash(false);
            }
          }
        } else if (e.state === 'strike') {
          e.stT -= dtGame;
          e.vx *= Math.pow(0.88, dtGame * 60);
          if (!e.ranged && !e.hitDealt) {
            const reach = e.boss ? 128 : (e.elite ? 104 : 80);
            const sx = e.x + e.facing * (reach * 0.5);
            if (Math.abs(hero.x - sx) < reach * 0.65 && Math.abs(hero.y - e.y) < 86) {
              e.hitDealt = true;
              this.onHeroDamage(e.dmg, e.facing);
            }
          }
          if (e.stT <= 0) {
            if (e.comboLeft > 0) {
              e.comboLeft--;
              e.facing = dirToHero;
              e.state = 'windup';
              e.stT = e.windupDur * 0.76;
              e.hitDealt = false;
              SFX.warn();
            } else {
              e.state = 'recover';
              e.stT = e.recoverDur;
            }
          }
        } else if (e.state === 'recover') {
          e.vx *= 0.84;
          e.stT -= dtGame;
          if (e.stT <= 0) { e.state = 'chase'; e.cd = e.boss ? (e.phase === 2 ? 0.55 : 0.85) : (e.elite ? 0.82 : 0.66); }
        }

        // Enemy gravity & platform landing
        const prevY = e.y;
        e.vy = Math.min(980, e.vy + 1580 * dtGame);
        e.x = clamp(e.x + e.vx * dtGame, WALL_L + 30, WALL_R - 30);
        e.y += e.vy * dtGame;
        e.grounded = false;

        if (e.vy >= 0 && PLATFORMS && !e.boss) {
          for (const pl of PLATFORMS) {
            if (e.x >= pl.x && e.x <= pl.x + pl.w && prevY <= pl.y + 8 && e.y >= pl.y) {
              e.y = pl.y; e.vy = 0; e.grounded = true;
            }
          }
        }
        if (e.y >= FLOOR_Y) {
          e.y = FLOOR_Y; e.vy = 0; e.grounded = true;
        }
      }

      if (alive === 0 && !this.scrollPending) {
        this.waveClearTimer += dtGame;
        if (this.waveClearTimer >= 0.85) {
          this.waveClearTimer = 0;
          this.enemies = [];
          this.bossRef = null;
          this.scrollPending = true;
          this.currentChoices = this._rollScrollChoices();
          this.hooks.onScrollChoice(this.currentChoices);
        }
      }
    }

    // ==================== Sumi-Ink Layered Palace Enemies, Boss, Braziers & HUD ====================
    drawEnemies(ctx, time) {
      if (!this.active) return;

      // 1) Destructible Crimson Oil Lantern Braziers
      for (const br of this.braziers) {
        if (!br.alive) continue;
        this._drawOilBrazier(ctx, br, time);
      }

      // 2) Katana-Bisected Ink Death Corpses
      for (const c of this.corpses) {
        const a = clamp(c.life / c.max, 0, 1);
        ctx.save();
        ctx.globalAlpha = a * 0.82;
        // Lower half fading
        ctx.fillStyle = c.col;
        ctx.beginPath();
        ctx.roundRect(c.x + c.lx - c.w * 0.34, c.y - c.h * 0.45, c.w * 0.68, c.h * 0.45, 5);
        ctx.fill();
        // Upper half spinning away cleanly along the slash cut!
        ctx.translate(c.x + c.ux, c.y - c.h * 0.52 + c.uy);
        ctx.rotate(c.urot);
        ctx.fillStyle = c.col;
        ctx.beginPath();
        ctx.roundRect(-c.w * 0.34, -c.h * 0.46, c.w * 0.68, c.h * 0.46, 6);
        ctx.fill();
        ctx.strokeStyle = '#ff4d6a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-c.w * 0.4, 0); ctx.lineTo(c.w * 0.4, 0); ctx.stroke();
        ctx.restore();
      }

      // 3) Living Enemies & Boss
      for (const e of this.enemies) {
        if (e.dead) continue;
        const x = Math.round(e.x), y = Math.round(e.y);
        const f = e.flash > 0.15;
        const bob = e.grounded ? (e.state === 'chase' ? Math.abs(Math.sin(e.walkPh)) * 5 : Math.sin(time * 3.8 + e.x * 0.02) * 2) : 0;

        // Boss Full-Screen Red Laser Iai Warning Line!
        if (e.state === 'bossIaiWarn') {
          ctx.save();
          const pulse = 0.55 + Math.sin(time * 52) * 0.45;
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(255, 36, 72, ' + (0.85 * pulse) + ')';
          ctx.lineWidth = 3.5;
          ctx.setLineDash([14, 8]);
          ctx.beginPath();
          ctx.moveTo(e.x, e.iaiY);
          ctx.lineTo(e.x + e.facing * 450, e.iaiY);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 240, 210, ' + (0.9 * pulse) + ')';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(e.x, e.iaiY);
          ctx.lineTo(e.x + e.facing * 450, e.iaiY);
          ctx.stroke();
          ctx.restore();
        }

        // Ground shadow
        ctx.fillStyle = 'rgba(4, 2, 10, 0.54)';
        ctx.beginPath(); ctx.ellipse(x, this.hooks.FLOOR_Y + 1, e.boss ? 42 : (e.elite ? 32 : 22), 6, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(x, y - bob);
        if (!e.grounded) ctx.rotate(-e.facing * 0.18);
        ctx.scale(e.facing, 1);

        if (e.type === 'crimsonBoss') this._drawCrimsonBoss(ctx, e, f, time);
        else if (e.type === 'oniSamurai') this._drawOniSamurai(ctx, e, f, time);
        else if (e.type === 'lanternBow') this._drawLanternArcher(ctx, e, f, time);
        else this._drawAshRonin(ctx, e, f, time);

        // Enemy calligraphic ink-slash arc during strike!
        if (e.slashArcT > 0 && !e.ranged) {
          this._drawEnemySlashArc(ctx, e, e.slashArcT / 0.24);
        }
        ctx.restore();

        // Non-boss floating HP bar
        if (!e.boss) {
          const bw = e.elite ? 64 : 46;
          const bx = x - bw * 0.5, by = y - e.h - 16;
          ctx.fillStyle = 'rgba(10, 4, 14, 0.85)';
          ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
          ctx.fillStyle = e.elite ? '#ff9447' : '#e62e4d';
          ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 5);
        }

        // Sekiro Crimson Diamond Execution Mark (◆ F 处决)!
        if (this._isExecutable(e)) {
          const pulse = 1 + Math.sin(time * 16) * 0.14;
          const cy = y - e.h * 0.58;
          ctx.save();
          ctx.translate(x, cy);
          ctx.scale(pulse, pulse);
          ctx.shadowColor = '#ff1c44'; ctx.shadowBlur = 18;
          ctx.fillStyle = '#ff1e46';
          ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(13, 0); ctx.lineTo(0, 13); ctx.lineTo(-13, 0); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.font = '900 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffe38a';
          ctx.fillText('F 处决', 0, -17);
          ctx.restore();
        }

        // Stun Stars / Dead Cells Iconic Golden '!' Telegraph
        const topY = y - e.h - 24;
        if (e.state === 'stun') {
          ctx.save();
          ctx.fillStyle = '#ffe552';
          for (let s = 0; s < 3; s++) {
            const a = time * 7 + (s * Math.PI * 2) / 3;
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * 18, topY + Math.sin(a) * 4, 3.3, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (e.state === 'windup' || e.state === 'bossIaiWarn') {
          const pulse = 1 + Math.sin(time * 48) * 0.16;
          ctx.save();
          ctx.translate(x, topY - 12);
          ctx.scale(pulse, pulse);
          ctx.shadowColor = e.state === 'bossIaiWarn' ? '#ff2448' : '#ffe347'; ctx.shadowBlur = 18;
          ctx.fillStyle = '#180610';
          ctx.beginPath(); ctx.roundRect(-8, -19, 16, 34, 4); ctx.fill();
          ctx.fillStyle = e.state === 'bossIaiWarn' ? '#ff4264' : '#ffe95c';
          ctx.beginPath(); ctx.roundRect(-3.8, -15, 7.6, 18, 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, 9, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // 4) Perk VFX (Sakura Marks, Dash Clones, Crescent Waves, Homing Daggers)
      for (const fx of this.delayedFx) {
        const p = clamp(fx.t / fx.max, 0, 1);
        ctx.save();
        if (fx.kind === 'sakuraMark') {
          ctx.translate(fx.x, fx.y);
          ctx.rotate((1 - p) * 3.2);
          const r = 12 + (1 - p) * 18;
          ctx.strokeStyle = '#ff4d72'; ctx.lineWidth = 2.2;
          ctx.shadowColor = '#ff2a54'; ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffe38a';
          for (let k = 0; k < 5; k++) {
            const a = (k * Math.PI * 2) / 5;
            ctx.beginPath(); ctx.ellipse(Math.cos(a) * (r * 0.55), Math.sin(a) * (r * 0.55), 5, 2.6, a, 0, Math.PI * 2); ctx.fill();
          }
        } else if (fx.kind === 'dashClone') {
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = '#a64dff';
          ctx.beginPath(); ctx.ellipse(fx.x, fx.y - 68, 20, 56, 0, 0, Math.PI * 2); ctx.fill();
        } else if (fx.kind === 'crescentWave') {
          ctx.globalCompositeOperation = 'screen';
          ctx.translate(fx.x, fx.y);
          ctx.scale(fx.facing, 1);
          ctx.shadowColor = fx.col; ctx.shadowBlur = 16;
          ctx.fillStyle = fx.col;
          ctx.beginPath();
          ctx.arc(-8, 0, 52, -1.15, 1.15);
          ctx.arc(-20, 0, 44, 1.15, -1.15, true);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-6, 0, 49, -0.9, 0.9);
          ctx.arc(-11, 0, 45, 0.9, -0.9, true);
          ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'homingDagger') {
          const ang = Math.atan2(fx.vy, fx.vx);
          ctx.translate(fx.x, fx.y); ctx.rotate(ang);
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = fx.col;
          ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -4); ctx.lineTo(-6, 0); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-4, -1.5); ctx.lineTo(-4, 1.5); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // 5) Glowing Turquoise Dead Cells Soul Orbs
      for (const o of this.orbs) {
        ctx.save();
        ctx.shadowColor = '#4ef0ff'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#4ef0ff';
        ctx.beginPath(); ctx.arc(o.x, o.y, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(o.x, o.y, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    _drawOilBrazier(ctx, br, time) {
      const x = Math.round(br.x), y = Math.round(br.y);
      const flk = Math.sin(time * 12 + x) * 3;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath(); ctx.ellipse(x, y + 1, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Carved dark-bronze brazier tripod & oil jar
      ctx.strokeStyle = '#18080e'; ctx.lineWidth = 1.6;
      ctx.fillStyle = '#2d141c';
      ctx.beginPath();
      ctx.moveTo(x - 16, y); ctx.lineTo(x - 12, y - 24); ctx.lineTo(x + 12, y - 24); ctx.lineTo(x + 16, y); ctx.closePath();
      ctx.fill(); ctx.stroke();
      const jg = ctx.createRadialGradient(x - 3, y - 34, 3, x, y - 34, 22);
      jg.addColorStop(0, '#ff8844'); jg.addColorStop(0.55, '#b81d34'); jg.addColorStop(1, '#3b0916');
      ctx.fillStyle = jg;
      ctx.beginPath(); ctx.ellipse(x, y - 34, 16, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e6aa48';
      ctx.fillRect(x - 13, y - 50, 26, 4);
      // Animated crimson-amber flame crown
      ctx.globalCompositeOperation = 'screen';
      const fg = ctx.createRadialGradient(x, y - 56, 2, x, y - 56, 26);
      fg.addColorStop(0, '#fff7c2'); fg.addColorStop(0.45, 'rgba(255, 112, 46, 0.85)'); fg.addColorStop(1, 'rgba(255, 42, 68, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 50);
      ctx.quadraticCurveTo(x - 6, y - 68 + flk, x, y - 74 - flk);
      ctx.quadraticCurveTo(x + 6, y - 68 - flk, x + 10, y - 50);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    _drawEnemySlashArc(ctx, e, p) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = p * 0.9;
      const r = e.boss ? 118 : (e.elite ? 92 : 68);
      const cy = -e.h * 0.56;
      ctx.shadowColor = '#ff2448'; ctx.shadowBlur = 14;
      ctx.fillStyle = e.boss ? '#ff3858' : '#e61e44';
      ctx.beginPath();
      ctx.arc(14, cy, r, -1.25, 0.65);
      ctx.arc(2, cy, r * 0.72, 0.65, -1.25, true);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe8c2';
      ctx.beginPath();
      ctx.arc(14, cy, r * 0.96, -1.0, 0.55);
      ctx.arc(9, cy, r * 0.88, 0.55, -1.0, true);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    _drawCurvedKatana(ctx, len, w, hot) {
      ctx.fillStyle = hot ? '#ffe6a6' : '#d8e2f2';
      ctx.strokeStyle = '#180912'; ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, -w * 0.5);
      ctx.quadraticCurveTo(len * 0.55, -w * 0.9 - len * 0.06, len, -len * 0.11);
      ctx.lineTo(len - 9, -len * 0.09 + w * 0.55);
      ctx.quadraticCurveTo(len * 0.55, w * 0.45 - len * 0.05, 0, w * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d49d46';
      ctx.fillRect(-3, -w * 1.15, 4, w * 2.3);
    }

    // 1) Ash Ronin (朱汐鬼卒 — flowing ink cloak, billowing crimson scarf, woven kasa hat, curved steel blade)
    _drawAshRonin(ctx, e, f, time) {
      const lean = e.state === 'strike' ? 0.32 : e.state === 'windup' ? -0.22 : 0.10;
      const sway = Math.sin(time * 7 + e.x * 0.05) * 6;
      ctx.rotate(lean);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#14060d'; ctx.lineWidth = 1.7;

      // Billowing crimson-ink tattered scarf behind neck
      ctx.fillStyle = f ? '#ffe38a' : '#a81834';
      ctx.beginPath();
      ctx.moveTo(-6, -80);
      ctx.quadraticCurveTo(-26, -78 + sway * 0.5, -44, -68 + sway);
      ctx.lineTo(-38, -58 + sway);
      ctx.quadraticCurveTo(-20, -68, -4, -72);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Striding legs & armored greaves
      const stride = e.state === 'chase' ? Math.sin(e.walkPh) * 9 : 4;
      ctx.fillStyle = f ? '#fff2e6' : '#1b0d18';
      ctx.beginPath(); ctx.roundRect(-11 - stride * 0.6, -34, 8, 34, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(4 + stride * 0.6, -34, 8, 34, 3); ctx.fill(); ctx.stroke();

      // Layered obsidian-indigo ronin coat with ragged hem
      const cg = ctx.createLinearGradient(0, -82, 0, -12);
      cg.addColorStop(0, f ? '#ffffff' : '#3a1a2e'); cg.addColorStop(1, f ? '#ffe0d0' : '#170a14');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-14, -80); ctx.lineTo(14, -78);
      ctx.quadraticCurveTo(22, -46, 20, -18);
      ctx.lineTo(8, -24); ctx.lineTo(0, -15); ctx.lineTo(-10, -23); ctx.lineTo(-24, -14);
      ctx.quadraticCurveTo(-20, -48, -14, -80);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Crimson obi sash & shoulder plate
      ctx.fillStyle = f ? '#ffe38a' : '#9c1630';
      ctx.fillRect(-15, -54, 30, 8);
      ctx.fillStyle = '#d99e44'; ctx.fillRect(-14, -51, 28, 2);

      // Shadowed face + blazing red spirit eyes under wide woven Kasa straw hat!
      ctx.fillStyle = '#12050c';
      ctx.beginPath(); ctx.arc(1, -88, 11, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = '#ff284c'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#ff385c';
      ctx.beginPath(); ctx.ellipse(5, -88, 3.2, 1.8, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      const hg = ctx.createLinearGradient(0, -110, 0, -88);
      hg.addColorStop(0, f ? '#ffffff' : '#7a5238'); hg.addColorStop(1, f ? '#ffe38a' : '#3d2219');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(-30, -90); ctx.quadraticCurveTo(0, -112, 30, -90);
      ctx.quadraticCurveTo(0, -85, -30, -90);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Curved steel katana
      ctx.save();
      const sAng = e.state === 'windup' ? -2.25 : e.state === 'strike' ? 0.36 : -0.42;
      ctx.translate(9, -66); ctx.rotate(sAng);
      this._drawCurvedKatana(ctx, 64, 4.6, e.state === 'strike');
      ctx.restore();
    }

    // 2) Lantern Shrine Archer (纸灯妖弩 — floating shrine cloak, glowing demon-seal lantern head, curved yumi bow)
    _drawLanternArcher(ctx, e, f, time) {
      const floatY = Math.sin(time * 4.5 + e.x * 0.04) * 5;
      ctx.translate(0, floatY - 6);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#16060e'; ctx.lineWidth = 1.6;

      // Flowing crimson-and-gold shrine cloak tapering into mist
      const rg = ctx.createLinearGradient(0, -82, 0, -4);
      rg.addColorStop(0, f ? '#ffffff' : '#75132b'); rg.addColorStop(0.65, f ? '#ffe4b0' : '#330c1d'); rg.addColorStop(1, 'rgba(20, 6, 16, 0.25)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(-12, -76); ctx.lineTo(12, -76);
      ctx.bezierCurveTo(22, -48, 26, -24, 18, -4);
      ctx.lineTo(4, -14); ctx.lineTo(-6, -5); ctx.lineTo(-20, -10);
      ctx.bezierCurveTo(-24, -32, -18, -56, -12, -76);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8b04a'; ctx.fillRect(-14, -52, 28, 4.5);

      // Glowing Antique Paper-Lantern Head with demon seal & swinging tassel!
      ctx.save();
      ctx.shadowColor = '#ff6842'; ctx.shadowBlur = 16;
      const lg = ctx.createRadialGradient(2, -92, 3, 0, -92, 18);
      lg.addColorStop(0, '#fff9d6'); lg.addColorStop(0.55, f ? '#ffffff' : '#ff584a'); lg.addColorStop(1, '#5e0b1c');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.ellipse(0, -92, 13, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Cap & dark calligraphy ribs
      ctx.fillStyle = '#240b14';
      ctx.fillRect(-9, -110, 18, 4); ctx.fillRect(-8, -77, 16, 3.5);
      ctx.strokeStyle = 'rgba(30, 8, 16, 0.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-12, -96); ctx.lineTo(12, -96); ctx.moveTo(-12, -88); ctx.lineTo(12, -88); ctx.stroke();

      // Ornate Crimson-Gold Japanese Yumi Greatbow
      ctx.strokeStyle = '#f2c46b'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, -96); ctx.quadraticCurveTo(28, -68, 10, -38);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(10, -96); ctx.lineTo(e.state === 'windup' ? -2 : 8, -66); ctx.lineTo(10, -38);
      ctx.stroke();

      if (e.state === 'windup') {
        ctx.save();
        ctx.shadowColor = '#ff385c'; ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ff6278'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-2, -66); ctx.lineTo(36, -66); ctx.stroke();
        ctx.fillStyle = '#fff5d6';
        ctx.beginPath(); ctx.moveTo(40, -66); ctx.lineTo(31, -70); ctx.lineTo(31, -62); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    // 3) Oni Armored Samurai (赤甲鬼武士 — towering layered crimson o-yoroi, horned kabuto, massive curved odachi)
    _drawOniSamurai(ctx, e, f, time) {
      const lean = e.state === 'strike' ? 0.32 : e.state === 'windup' ? -0.24 : 0.05;
      const sway = Math.sin(time * 5.2 + e.x * 0.03) * 7;
      ctx.rotate(lean);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#16050c'; ctx.lineWidth = 1.8;

      // Flowing crimson battle mantle
      ctx.fillStyle = f ? '#ffe38a' : '#4a0b1a';
      ctx.beginPath();
      ctx.moveTo(-16, -104); ctx.quadraticCurveTo(-36, -62, -40 + sway, -14);
      ctx.lineTo(-14, -22); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Armored legs
      const stride = e.state === 'chase' ? Math.sin(e.walkPh) * 10 : 5;
      ctx.fillStyle = '#1b0912';
      ctx.fillRect(-16 - stride * 0.5, -36, 12, 36); ctx.strokeRect(-16 - stride * 0.5, -36, 12, 36);
      ctx.fillRect(5 + stride * 0.5, -36, 12, 36); ctx.strokeRect(5 + stride * 0.5, -36, 12, 36);

      // Segmented lacquered crimson o-yoroi torso & broad sode pauldrons
      const ag = ctx.createLinearGradient(0, -108, 0, -42);
      ag.addColorStop(0, f ? '#ffffff' : '#c41c38'); ag.addColorStop(1, f ? '#ffe38a' : '#4e0a1a');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(-24, -106); ctx.lineTo(24, -106); ctx.lineTo(20, -44); ctx.lineTo(-22, -44); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold lacquer armor trims
      ctx.fillStyle = '#e8b34c';
      for (const ty of [-104, -84, -64, -48]) ctx.fillRect(-22, ty, 44, 4);

      // Horned Kabuto Demon Helmet + golden blazing eyes
      ctx.fillStyle = f ? '#ffffff' : '#260a16';
      ctx.beginPath(); ctx.arc(0, -118, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-2, -128); ctx.quadraticCurveTo(-18, -142, -22, -154);
      ctx.moveTo(2, -128); ctx.quadraticCurveTo(18, -142, 22, -154);
      ctx.stroke();
      ctx.shadowColor = '#ffe552'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffe966';
      ctx.beginPath(); ctx.ellipse(7, -118, 3.8, 2.2, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Massive Curved Odachi
      ctx.save();
      const sAng = e.state === 'windup' ? -2.35 : e.state === 'strike' ? 0.42 : -0.62;
      ctx.translate(12, -84); ctx.rotate(sAng);
      this._drawCurvedKatana(ctx, 96, 6.8, e.state === 'strike');
      ctx.restore();
    }

    // 4) Crimson Moon Shogun Boss (血樱修罗 · 鬼面剑豪 — twin moon rings, ivory oni mask, flowing white-blood haori, colossal odachi!)
    _drawCrimsonBoss(ctx, e, f, time) {
      const lean = e.state === 'strike' ? 0.34 : (e.state === 'windup' || e.state === 'bossIaiWarn') ? -0.26 : 0.04;
      const sway = Math.sin(time * 6.4) * 9;
      const p2 = e.phase === 2;

      // Floating Twin Blood-Moon Crest Rings behind Boss!
      ctx.save();
      ctx.translate(-8, -104);
      ctx.rotate(time * (p2 ? 2.4 : 1.1));
      ctx.strokeStyle = p2 ? 'rgba(255, 58, 86, 0.85)' : 'rgba(255, 214, 128, 0.58)';
      ctx.lineWidth = p2 ? 3.0 : 2.0;
      ctx.shadowColor = p2 ? '#ff2448' : '#ffe38a'; ctx.shadowBlur = p2 ? 20 : 12;
      ctx.beginPath(); ctx.arc(0, 0, 52, -0.9, 1.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 52, Math.PI - 0.9, Math.PI + 1.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 38, 0.4, 2.4); ctx.stroke();
      ctx.restore();

      ctx.rotate(lean);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#14040a'; ctx.lineWidth = 2.0;

      // Colossal tattered white-and-blood-moon Shogun Haori Cloak
      const hg = ctx.createLinearGradient(0, -128, 0, -10);
      hg.addColorStop(0, f ? '#ffffff' : '#f2e2d9');
      hg.addColorStop(0.55, f ? '#ffe38a' : '#8f122c');
      hg.addColorStop(1, '#260612');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(-22, -124); ctx.lineTo(22, -122);
      ctx.bezierCurveTo(36, -80, 38, -42, 32, -12);
      ctx.lineTo(14, -22); ctx.lineTo(0, -10); ctx.lineTo(-16, -24); ctx.lineTo(-46 + sway, -12);
      ctx.bezierCurveTo(-42 + sway * 0.5, -56, -34, -92, -22, -124);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Obsidian armored greaves & golden breastplate
      ctx.fillStyle = '#180710';
      ctx.fillRect(-18, -36, 12, 36); ctx.fillRect(8, -36, 12, 36);
      ctx.fillStyle = f ? '#ffffff' : '#2b0b18';
      ctx.beginPath(); ctx.roundRect(-20, -120, 40, 58, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2be56';
      ctx.fillRect(-22, -118, 44, 6); ctx.fillRect(-18, -74, 36, 5);

      // Wild Flowing Crimson-Tipped Shogun Hair + Cracked Ivory-Gold Oni Mask!
      ctx.fillStyle = '#1e0914';
      ctx.beginPath();
      ctx.moveTo(-4, -142);
      ctx.quadraticCurveTo(-34, -138 + sway * 0.4, -52 + sway, -106 + sway * 0.6);
      ctx.quadraticCurveTo(-26, -112, -8, -124);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = f ? '#ffffff' : '#f8ece0';
      ctx.beginPath(); ctx.ellipse(2, -136, 15, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Gold demon horns + blazing crimson eyes
      ctx.strokeStyle = '#ffcf66'; ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-2, -150); ctx.quadraticCurveTo(-18, -166, -24, -176);
      ctx.moveTo(6, -150); ctx.quadraticCurveTo(22, -166, 26, -174);
      ctx.stroke();
      ctx.shadowColor = '#ff1c44'; ctx.shadowBlur = 14;
      ctx.fillStyle = p2 ? '#ff2448' : '#ff4d6a';
      ctx.beginPath(); ctx.ellipse(8, -137, 4.2, 2.2, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Colossal Demon Odachi (118px!)
      ctx.save();
      const sAng = (e.state === 'windup' || e.state === 'bossIaiWarn') ? -2.42 : e.state === 'strike' ? 0.44 : -0.58;
      ctx.translate(14, -96); ctx.rotate(sAng);
      this._drawCurvedKatana(ctx, 118, 7.6, e.state === 'strike' || p2);
      ctx.restore();
    }

    // ==================== Dead Cells + Sekiro Overlay HUD ====================
    drawOverlayHud(ctx, W, H) {
      if (!this.active) return;

      // 1) Top-Left Vitality / Orange Rally-HP / Flask / Cells / Iai / Shield Bar
      ctx.save();
      const x = 16, y = 16;
      ctx.fillStyle = 'rgba(12, 6, 18, 0.84)';
      ctx.strokeStyle = this.shieldT > 0 ? '#4ee69a' : 'rgba(255, 214, 134, 0.38)';
      ctx.lineWidth = this.shieldT > 0 ? 2.0 : 1.2;
      ctx.beginPath(); ctx.roundRect(x, y, 272, 66, 12); ctx.fill(); ctx.stroke();

      const bx = x + 12, by = y + 12, bw = 248, bh = 14;
      ctx.fillStyle = '#220b16';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill();
      const rallyW = bw * clamp(this.stats.rallyHp / this.stats.maxHp, 0, 1);
      if (rallyW > 0) {
        ctx.fillStyle = '#ff9c38';
        ctx.beginPath(); ctx.roundRect(bx, by, rallyW, bh, 5); ctx.fill();
      }
      const hpW = bw * clamp(this.stats.hp / this.stats.maxHp, 0, 1);
      if (hpW > 0) {
        const hg = ctx.createLinearGradient(bx, by, bx + hpW, by);
        hg.addColorStop(0, '#c81434'); hg.addColorStop(1, '#ff4d6d');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.roundRect(bx, by, hpW, bh, 5); ctx.fill();
      }
      ctx.fillStyle = '#fff5ea';
      ctx.font = '800 10.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HP ' + Math.ceil(this.stats.hp) + ' / ' + this.stats.maxHp + (this.shieldT > 0 ? ' · 🛡霸体' : ''), bx + bw * 0.5, by + 10.8);

      ctx.textAlign = 'left';
      ctx.font = '750 11.5px system-ui, sans-serif';
      ctx.fillStyle = '#ff8da2'; ctx.fillText('🧪 ' + this.stats.flasks + '/' + this.stats.maxFlasks, bx, y + 48);
      ctx.fillStyle = '#63f5ff'; ctx.fillText('💠 ' + this.cells, bx + 54, y + 48);
      ctx.fillStyle = this.iaiCD <= 0 ? '#ffe38a' : '#8b7b86';
      ctx.fillText(this.iaiCD <= 0 ? '⚡ Q居合' : ('Q ' + this.iaiCD.toFixed(1) + 's'), bx + 106, y + 48);
      ctx.fillStyle = '#f2dbe2'; ctx.textAlign = 'right';
      ctx.fillText('第 ' + this.wave + ' 波', bx + bw, y + 48);
      ctx.restore();

      // 2) Top-Right Stylized Combat Rank Badge (C -> SS)
      const rk = this.getRankLabel();
      ctx.save();
      const rx = W - 128, ry = 16;
      ctx.fillStyle = 'rgba(12, 6, 18, 0.84)';
      ctx.strokeStyle = rk.col; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(rx, ry, 112, 48, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rk.col; ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(rk.g, rx + 12, ry + 31);
      ctx.fillStyle = '#f4e4eb'; ctx.font = '700 11px system-ui, sans-serif'; ctx.fillText(rk.sub, rx + 46, ry + 22);
      ctx.fillStyle = '#b9a3ae'; ctx.font = '600 10px system-ui, sans-serif'; ctx.fillText('斩杀 ' + this.kills, rx + 46, ry + 38);
      ctx.restore();

      // 3) Dedicated Sekiro / Dead Cells Bottom-Center Boss HP & Posture Bar!
      if (this.bossRef && !this.bossRef.dead) {
        const b = this.bossRef;
        const bw = Math.min(540, W - 80);
        const bx = (W - bw) * 0.5, by = H - 72;
        ctx.save();
        ctx.fillStyle = 'rgba(12, 4, 14, 0.86)';
        ctx.strokeStyle = b.phase === 2 ? '#ff385c' : 'rgba(255, 214, 128, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(bx - 10, by - 22, bw + 20, 44, 10); ctx.fill(); ctx.stroke();

        ctx.fillStyle = b.phase === 2 ? '#ff647e' : '#ffe38a';
        ctx.font = '850 12px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('☠ ' + b.name + (b.phase === 2 ? ' · 【二阶段 血月觉醒】' : ' · 【一阶段】'), bx, by - 6);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#f0d8e0';
        ctx.fillText(Math.max(0, Math.ceil(b.hp)) + ' / ' + b.maxHp, bx + bw, by - 6);

        ctx.fillStyle = '#240812';
        ctx.beginPath(); ctx.roundRect(bx, by + 2, bw, 11, 4); ctx.fill();
        const frac = clamp(b.hp / b.maxHp, 0, 1);
        const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
        bg.addColorStop(0, '#9e0e2c'); bg.addColorStop(1, b.phase === 2 ? '#ff5436' : '#ff385c');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.roundRect(bx, by + 2, bw * frac, 11, 4); ctx.fill();
        ctx.restore();
      }

      // 4) Witch-Time Violet Vignette
      if (this.slowMoT > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(154, 62, 224, ' + clamp(this.slowMoT * 0.45, 0, 0.16) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
  }

  global.FeiyueCombatArena = CombatArena;
})(window);
