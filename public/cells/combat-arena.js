/* ============================================================================
 * 绯月细胞 · Stage 1 Dead Cells Exploration, Hand-Drawn Monsters, Elite & Boss Engine (2d-r8)
 * - 100% Commercial Hand-Drawn RGBA Sprites (stage1-enemies-atlas.png + stage1-boss.png)
 *     * 朱汐浪人 (palaceRonin)   — patrolling katana samurai
 *     * 纸灯咒弓 (lanternArcher) — perched shrine bow yokai (reflectable arrows!)
 *     * 血犬妖侍 (crimsonHound)  — ferocious low-profile pouncing demon hound
 *     * 赤甲执戟精英 (palaceElite) — sealed-hall naginata elite (dash thrust + 360 spin sweep!)
 *     * 关底 Boss《绯铠鬼门将 · 业火修罗》(palaceBoss) — 3-hit parryable combo + jump slam fire-waves + P2 red-line Iai!
 * - Real 5200px Multi-Elevation Level Exploration (NO waves out of thin air!):
 *     * Pre-placed patrols with aggro sightlines, destructible crates (food/cells), oil braziers, spike pits
 *     * Interactive Scroll Shrines, Cellar Treasure Chest, Healing Spring, Sealed Elite & Boss Arenas
 *     * Live Dead Cells Top-Right Exploration Mini-Map + 12 Roguelite Perks + Cell Altar + 0BC-3BC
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
    { id: 'sakuraMark', school: 'r', tag: '🔴 暴虐 · 血樱刻印', title: '延迟血樱爆裂', col: '#ff4d6a',
      desc: '暴击在敌身种下血樱印，0.55秒后绽放爆裂造成 60% 范围伤害，全伤 +14%',
      apply(s) { s.perks.sakuraMark = (s.perks.sakuraMark || 0) + 1; s.dmgMult += 0.14; s.scrolls.r++; } },
    { id: 'crescentHeavy', school: 'r', tag: '🔴 暴虐 · 断月重斩', title: '前冲月牙剑气', col: '#ff4d6a',
      desc: '绯月斩Ⅲ 与 空中下砸 释放一道穿透前冲的红月剑气波，暴伤 +22%',
      apply(s) { s.perks.crescentHeavy = (s.perks.crescentHeavy || 0) + 1; s.critBonus += 0.22; s.scrolls.r++; } },
    { id: 'bloodFury', school: 'r', tag: '🔴 暴虐 · 嗜血狂岚', title: '连击狂潮增伤', col: '#ff5d78',
      desc: '每 5 连击提升 +7% 伤害（最高 +49%），橙条反击吸血效率 +35%',
      apply(s) { s.perks.bloodFury = (s.perks.bloodFury || 0) + 1; s.rallyRatio += 0.12; s.dmgMult += 0.10; s.scrolls.r++; } },
    { id: 'execMaster', school: 'r', tag: '🔴 暴虐 · 处决专家', title: '绯月忍杀精通', col: '#ff3b5c',
      desc: '处决斩杀阈值提高至 36% 血量，处决后立刻刷新居合冷却并多回 16 HP',
      apply(s) { s.perks.execMaster = (s.perks.execMaster || 0) + 1; s.execThresh = Math.min(0.42, s.execThresh + 0.10); s.scrolls.r++; } },
    { id: 'dashClone', school: 'p', tag: '🟣 战术 · 残影补刀', title: '闪避留影斩击', col: '#c468ff',
      desc: '疾风闪避在起点留下一道绯月影分身，0.22秒后自动斩出穿透剑气',
      apply(s) { s.perks.dashClone = (s.perks.dashClone || 0) + 1; s.dmgMult += 0.10; s.scrolls.p++; } },
    { id: 'thunderIai', school: 'p', tag: '🟣 战术 · 疾雷居合', title: '斩杀重置居合', col: '#b66bff',
      desc: '红月居合冷却 -35%，且居合斩杀任意敌人立即归零冷却',
      apply(s) { s.perks.thunderIai = (s.perks.thunderIai || 0) + 1; s.iaiCdMult *= 0.65; s.scrolls.p++; } },
    { id: 'witchSlash', school: 'p', tag: '🟣 战术 · 月影追袭', title: '慢镜次元追斩', col: '#d284ff',
      desc: '完美闪避慢镜 +0.20s，期间每次挥刀追加一道次元交叉闪斩',
      apply(s) { s.perks.witchSlash = (s.perks.witchSlash || 0) + 1; s.dodgeBonus += 0.20; s.dmgMult += 0.10; s.scrolls.p++; } },
    { id: 'airDaggers', school: 'p', tag: '🟣 战术 · 飞刃折返', title: '空斩双追踪绯刃', col: '#9e7aff',
      desc: '空月斩与上挑破空斩额外发射 2 枚自动追踪敌人的暴击绯樱飞刃',
      apply(s) { s.perks.airDaggers = (s.perks.airDaggers || 0) + 1; s.dmgMult += 0.08; s.scrolls.p++; } },
    { id: 'parryRing', school: 'g', tag: '🟢 生存 · 红蝶刃环', title: '360° 弹反刃爆', col: '#4ee69a',
      desc: '完美弹反引爆 360° 绯红刃环，造成高额范围反震伤害并大范围震晕',
      apply(s) { s.perks.parryRing = (s.perks.parryRing || 0) + 1; s.maxHp += 20; s.hp = Math.min(s.maxHp, s.hp + 20); s.scrolls.g++; } },
    { id: 'splitReflect', school: 'g', tag: '🟢 生存 · 万箭归宗', title: '三分裂追踪反矢', col: '#5be6b0',
      desc: '弹反飞行弹幕时分裂为 3 发追踪暴击绯矢，弹反回血 +10',
      apply(s) { s.perks.splitReflect = (s.perks.splitReflect || 0) + 1; s.parryHeal += 10; s.scrolls.g++; } },
    { id: 'immortalCrimson', school: 'g', tag: '🟢 生存 · 不朽朱汐', title: '血瓶补给与韧血', col: '#44d98d',
      desc: '生命上限 +45 并立刻回血 40% + 补 1 血瓶，橙色反击吸血窗口延长至 5s',
      apply(s) { s.maxHp += 45; s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.40)); s.flasks = Math.min(s.maxFlasks, s.flasks + 1); s.rallyDur = 5.0; s.scrolls.g++; } },
    { id: 'ironGuard', school: 'g', tag: '🟢 生存 · 铁壁反震', title: '宽弹反霸体护盾', col: '#6cf0a8',
      desc: '完美弹反后获得 3.2 秒减伤 50% 红月霸体盾，生命上限 +25',
      apply(s) { s.perks.ironGuard = (s.perks.ironGuard || 0) + 1; s.maxHp += 25; s.hp = Math.min(s.maxHp, s.hp + 25); s.parryHeal += 8; s.scrolls.g++; } },
  ];

  // Hand-drawn sprite metrics & combat stats for Stage 1 monsters, elite & final boss!
  const ENEMY_TEMPLATES = {
    palaceRonin: {
      name: '朱汐浪人', cell: 0, drawW: 158, drawH: 158, footY: 152,
      w: 52, h: 118, maxHp: 110, speed: 156, patrolSpd: 68, range: 94, dmg: 16, cells: 7,
      windup: 0.42, strike: 0.19, recover: 0.54, poise: 2, elite: false, boss: false,
    },
    lanternArcher: {
      name: '纸灯咒弓', cell: 1, drawW: 156, drawH: 156, footY: 150,
      w: 48, h: 120, maxHp: 85, speed: 112, patrolSpd: 52, range: 390, dmg: 15, cells: 8,
      windup: 0.58, strike: 0.16, recover: 0.78, poise: 1, elite: false, boss: false, ranged: true, float: true,
    },
    crimsonHound: {
      name: '血犬妖侍', cell: 2, drawW: 142, drawH: 142, footY: 136,
      w: 76, h: 72, maxHp: 82, speed: 235, patrolSpd: 92, range: 175, dmg: 15, cells: 8,
      windup: 0.34, strike: 0.28, recover: 0.56, poise: 1, elite: false, boss: false, hound: true,
    },
    palaceElite: {
      name: '赤甲执戟精英 · 赤甲鬼将', cell: 3, drawW: 204, drawH: 204, footY: 196,
      w: 74, h: 150, maxHp: 380, speed: 150, patrolSpd: 62, range: 146, dmg: 25, cells: 24,
      windup: 0.48, strike: 0.24, recover: 0.62, poise: 4, elite: true, boss: false,
    },
    palaceBoss: {
      name: '绯铠鬼门将 · 业火修罗', cell: -1, drawW: 326, drawH: 222, footY: 214,
      w: 94, h: 176, maxHp: 860, speed: 164, patrolSpd: 58, range: 168, dmg: 28, cells: 56,
      windup: 0.46, strike: 0.23, recover: 0.56, poise: 6, elite: true, boss: true,
    },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  class CombatArena {
    constructor(hooks) {
      this.hooks = hooks;
      this.active = false;
      this.runTime = 0;
      this.maxCombo = 0;
      this.kills = 0;
      this.cells = 0;
      this.enemies = [];
      this.orbs = [];
      this.pickups = [];      // Healing dango food drops!
      this.crates = [];       // Destructible wooden crates
      this.braziers = [];     // Destructible oil braziers
      this.interactables = [];// Scroll shrines, cellar chest, healing spring
      this.corpses = [];      // Katana-bisected sprite death halves!
      this.delayedFx = [];    // Sakura marks, dash clones, crescent waves, boss fire-waves!
      this.exploredMaxX = 640;
      this.currentZoneId = 'gate';
      this.activeSeal = null; // { id, sealL, sealR }
      this.clearedArenas = {};
      this.spikeHitCd = 0;
      this.scrollPending = false;
      this.currentChoices = null;
      this.dead = false;
      this.victory = false;
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.iaiCD = 0;
      this.rankScore = 0;
      this.shieldT = 0;
      this.bossRef = null;
      this.eliteRef = null;

      // Load our commercial hand-drawn RGBA enemy & boss sprite sheets!
      this.enemyAtlas = new Image();
      this.enemyAtlas.decoding = 'async';
      this.enemyAtlas.src = './assets/stage1-enemies-atlas.png?v=2d8';
      this.bossImg = new Image();
      this.bossImg.decoding = 'async';
      this.bossImg.src = './assets/stage1-boss.png?v=2d8';

      // Reusable tiny offscreen canvas for clean crisp white hit-flash tinting
      this.flashBuf = document.createElement('canvas');
      this.flashBuf.width = 400;
      this.flashBuf.height = 400;
      this.fctx = this.flashBuf.getContext('2d');

      this.meta = this._loadMeta();
      this._applyVfxTheme();
      this.stats = this._freshStats();
    }

    _stage() { return global.FEIYUE_STAGE1 || (global.FEIYUE_STAGES && global.FEIYUE_STAGES[0]); }
    _bcTiers() {
      return global.FEIYUE_BC_TIERS || [{ bc: 0, name: '0BC · 初入朱汐', hpMult: 1, dmgMult: 1, cellMult: 1 }];
    }
    _curBcTier() {
      const tiers = this._bcTiers();
      return tiers[clamp(this.meta.activeBc || 0, 0, tiers.length - 1)] || tiers[0];
    }
    _world() { return this.hooks.getWorldState(); }
    getActiveSeal() { return this.activeSeal; }

    // ==================== Persistent Cell Altar & BC Tier Progression ====================
    _loadMeta() {
      const def = {
        bank: 0, bladeForge: 0, flaskCap: 0, vfxChroma: 0, startScroll: 0,
        activeTheme: 'crimson', maxBc: 0, activeBc: 0, clears: 0,
      };
      try {
        const raw = localStorage.getItem(META_KEY);
        return raw ? Object.assign(def, JSON.parse(raw)) : def;
      } catch { return def; }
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
        maxBc: this.meta.maxBc || 0,
        activeBc: this.meta.activeBc || 0,
        clears: this.meta.clears || 0,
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

    selectBcTier(bc) {
      if (bc < 0 || bc > (this.meta.maxBc || 0)) return false;
      this.meta.activeBc = bc;
      this._saveMeta();
      return true;
    }

    selectNextBc() {
      this.meta.activeBc = Math.min(this._bcTiers().length - 1, this.meta.maxBc || 0);
      this._saveMeta();
    }

    _freshStats() {
      const maxFlasks = 3 + (this.meta.flaskCap || 0);
      const baseDmg = 1.0 + (this.meta.bladeForge || 0) * 0.10;
      return {
        maxHp: 140, hp: 140, rallyHp: 140, rallyTimer: 0, rallyDur: 3.2, rallyRatio: 0.28,
        flasks: maxFlasks, maxFlasks,
        dmgMult: baseDmg, critBonus: 0.0, iaiCdMult: 1.0, dodgeBonus: 0.0, parryHeal: 15,
        execThresh: 0.26,
        scrolls: { r: 0, p: 0, g: 0 },
        perks: {},
      };
    }

    // ==================== Start / Populate 5200px Level / Zone Teleport ====================
    startArena(zoneId = 'gate') {
      this.active = true;
      this.dead = false;
      this.victory = false;
      this.scrollPending = false;
      this.currentChoices = null;
      this.runTime = 0;
      this.maxCombo = 0;
      this.kills = 0;
      this.cells = 0;
      this.rankScore = 0;
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.iaiCD = 0;
      this.shieldT = 0;
      this.activeSeal = null;
      this.clearedArenas = {};
      this.bossRef = null;
      this.eliteRef = null;
      this.orbs = [];
      this.pickups = [];
      this.corpses = [];
      this.delayedFx = [];
      this.hooks.projectiles.length = 0;
      this.stats = this._freshStats();

      this._populateStage1World();
      this.teleportToZone(zoneId, true);

      if ((this.meta.startScroll || 0) >= 1) {
        const free = PERK_POOL[Math.floor(Math.random() * PERK_POOL.length)];
        free.apply(this.stats);
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 168, '初阶秘卷 · ' + free.title, free.col, true);
      }
    }

    stopArena() {
      this.active = false;
      this.dead = false;
      this.victory = false;
      this.scrollPending = false;
      this.currentChoices = null;
      this.activeSeal = null;
      this.enemies = [];
      this.orbs = [];
      this.pickups = [];
      this.crates = [];
      this.braziers = [];
      this.interactables = [];
      this.corpses = [];
      this.delayedFx = [];
      this.bossRef = null;
      this.eliteRef = null;
      this.slowMoT = 0;
      this.hooks.onScrollChoice(null);
      if (this.hooks.onVictory) this.hooks.onVictory(null);
    }

    _populateStage1World() {
      const st = this._stage();
      const bc = this._curBcTier();
      this.braziers = (st.braziers || []).map((b) => ({ x: b.x, y: b.y, alive: true }));
      this.crates = (st.crates || []).map((c) => ({ x: c.x, y: c.y, drop: c.drop, alive: true }));
      this.interactables = (st.interactables || []).map((it) => Object.assign({ used: false }, it));
      this.enemies = [];

      (st.spawns || []).forEach((sp, i) => {
        const tpl = ENEMY_TEMPLATES[sp.type] || ENEMY_TEMPLATES.palaceRonin;
        const maxHp = Math.round(tpl.maxHp * bc.hpMult);
        const e = {
          id: 'e_' + i + '_' + sp.type,
          type: sp.type, name: tpl.name, tpl,
          x: sp.x, y: sp.y, vx: 0, vy: 0, grounded: true,
          facing: -1,
          w: tpl.w, h: tpl.h,
          hp: maxHp, maxHp,
          dmg: Math.round(tpl.dmg * bc.dmgMult),
          speed: tpl.speed, patrolSpd: tpl.patrolSpd, range: tpl.range,
          cells: Math.max(2, Math.round(tpl.cells * bc.cellMult)),
          poise: tpl.poise, poiseMax: tpl.poise,
          elite: tpl.elite, boss: tpl.boss, ranged: !!tpl.ranged, hound: !!tpl.hound,
          pMin: sp.pMin, pMax: sp.pMax, zone: sp.zone, arenaId: sp.arenaId || null,
          alerted: false, alertFlash: 0,
          state: 'patrol', // patrol | chase | windup | strike | recover | stun | hurt | bossJump | bossIaiWarn | bossIaiDash
          stT: 0, cd: 0.45 + (i % 4) * 0.22,
          moveKind: 'normal', // normal | eliteSpin | bossJump | bossIai
          comboLeft: 0, phase: 1,
          iaiY: sp.y - 72, iaiStartX: sp.x, iaiEndX: sp.x,
          hitDealt: false, flash: 0, walkPh: i * 1.3,
          windupDur: tpl.windup, strikeDur: tpl.strike, recoverDur: tpl.recover,
          slashArcT: 0, dead: false,
        };
        this.enemies.push(e);
        if (tpl.boss) this.bossRef = e;
        if (tpl.elite && !tpl.boss) this.eliteRef = e;
      });
    }

    teleportToZone(zoneId, silent = false) {
      const st = this._stage();
      const z = (st.zones || []).find((x) => x.id === zoneId) || st.zones[0];
      if (!z) return;
      const { hero } = this.hooks;
      this.activeSeal = null;
      hero.x = z.spawnX;
      hero.y = z.spawnY;
      hero.vx = 0; hero.vy = 0; hero.grounded = true; hero.facing = 1;
      this.currentZoneId = z.id;
      this.exploredMaxX = Math.max(this.exploredMaxX, z.x1 + 680);
      if (this.hooks.onZoneChange) this.hooks.onZoneChange(z);
      if (!silent) this.hooks.SFX.portal();
    }

    // ==================== Interactive Shrines, Chests, Springs & Scroll Picker ====================
    tryInteract() {
      if (!this.active || this.dead || this.scrollPending) return false;
      const { hero, SFX, spawnBurst, spawnPopup } = this.hooks;
      for (const it of this.interactables) {
        if (it.used) continue;
        if (Math.abs(hero.x - it.x) < 76 && Math.abs(hero.y - it.y) < 92) {
          it.used = true;
          if (it.kind === 'spring') {
            const heal = Math.round(this.stats.maxHp * 0.65);
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
            this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
            this.stats.flasks = Math.min(this.stats.maxFlasks, this.stats.flasks + 1);
            SFX.flask();
            spawnBurst(it.x, it.y - 48, 28, '#63f5ff', '#8cffbe', 200, -100);
            spawnPopup(it.x, it.y - 108, '💧 朱汐灵泉 · +' + heal + ' HP +1 血瓶!', '#8cffbe', true);
          } else if (it.kind === 'chest') {
            const heal = 35;
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
            this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
            for (let i = 0; i < 16; i++) {
              this.orbs.push({ x: it.x, y: it.y - 36, vx: (Math.random() - 0.5) * 240, vy: -180 - Math.random() * 140, life: 0 });
            }
            SFX.portal();
            spawnBurst(it.x, it.y - 36, 30, '#ffe38a', '#c468ff', 230, -110);
            spawnPopup(it.x, it.y - 100, '💎 地窖绯月宝箱 · +35 HP & 强力卷轴!', '#ffe38a', true);
            this._openScrollPicker();
          } else {
            SFX.portal();
            spawnBurst(it.x, it.y - 54, 24, '#ffe38a', '#ff4d6a', 200, -90);
            this._openScrollPicker();
          }
          return true;
        }
      }
      return false;
    }

    _openScrollPicker() {
      this.scrollPending = true;
      this.currentChoices = ['r', 'p', 'g'].map((sc) => {
        const cands = PERK_POOL.filter((p) => p.school === sc);
        return cands[Math.floor(Math.random() * cands.length)];
      });
      this.hooks.onScrollChoice(this.currentChoices);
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
    }

    _triggerStage1Victory() {
      this.victory = true;
      this.activeSeal = null;
      const bc = this._curBcTier();
      const tiers = this._bcTiers();
      let unlockedNewBc = false;
      let nextBcName = bc.name;
      if ((this.meta.activeBc || 0) >= (this.meta.maxBc || 0) && (this.meta.maxBc || 0) < tiers.length - 1) {
        this.meta.maxBc = (this.meta.maxBc || 0) + 1;
        unlockedNewBc = true;
        nextBcName = tiers[this.meta.maxBc].name;
      }
      this.meta.clears = (this.meta.clears || 0) + 1;
      this._saveMeta();
      this.hooks.SFX.victory();
      const mins = Math.floor(this.runTime / 60);
      const secs = Math.floor(this.runTime % 60);
      const timeStr = String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
      const rk = this.getRankLabel();
      if (this.hooks.onVictory) {
        this.hooks.onVictory({
          timeStr, rank: rk.g, rankSub: rk.sub, rankCol: rk.col,
          kills: this.kills, cells: this.cells, maxCombo: this.maxCombo,
          bcName: bc.name, unlockedNewBc, nextBcName,
        });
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
      if ((act === 'slash3' || act === 'slam') && this.stats.perks.crescentHeavy) {
        this.delayedFx.push({
          kind: 'crescentWave', x: x + facing * 34, y: y - 66, vx: facing * 660, facing,
          t: 0.48, max: 0.48, hitIds: new Set(),
          dmg: Math.round(42 * this.stats.dmgMult * (1 + (this.stats.perks.crescentHeavy - 1) * 0.45)),
          col: pal.slashCol, accent: pal.slashAccent,
        });
      }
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
      if (e.dead || !e.alerted) return false;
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
        if (Math.abs(e.x - hero.x) < 170 && Math.abs(e.y - hero.y) < 130) return true;
      }
      return false;
    }

    tryExecute() {
      if (!this.active || this.dead) return false;
      // First check nearby interactive Shrines / Chests / Healing Spring!
      if (this.tryInteract()) return true;
      const { wallL, wallR } = this._world();
      const { hero, SFX, spawnBurst, spawnPopup, spawnSlashScar, triggerShake, triggerZoomPunch, triggerImpactFrame, addAfterimage, slashLines, shockwaves, rig } = this.hooks;
      let target = null, bestD = 220;
      for (const e of this.enemies) {
        if (!this._isExecutable(e)) continue;
        const d = Math.hypot(e.x - hero.x, (e.y - hero.y) * 0.6);
        if (d < bestD) { bestD = d; target = e; }
      }
      if (!target) return false;

      const dir = target.x >= hero.x ? 1 : -1;
      const minX = this.activeSeal ? this.activeSeal.sealL + 36 : wallL + 36;
      const maxX = this.activeSeal ? this.activeSeal.sealR - 36 : wallR - 36;
      const startX = hero.x;
      const endX = clamp(target.x + dir * 74, minX, maxX);
      const pal = this._pal();
      for (let i = 0; i < 6; i++) addAfterimage(rig.buf, startX + ((endX - startX) * i) / 6, hero.y, dir, pal.afterimage);
      hero.x = endX; hero.y = target.y; hero.facing = -dir;
      hero.action = 'slash3';
      hero.actT = (global.FEIYUE_ACTIONS.slash3.dur || 0.44) * 0.34;
      hero.hitDone = true;

      SFX.execute();
      triggerImpactFrame('execute', 0.14);
      triggerZoomPunch(0.14);
      triggerShake(14);
      this.hooks.setHitstop(0.11);
      const cy = target.y - target.h * 0.55;
      slashLines.push({ x1: target.x - 118, y1: cy - 70, x2: target.x + 118, y2: cy + 70, life: 0.42, max: 0.42, col: '#ff2448' });
      slashLines.push({ x1: target.x - 118, y1: cy + 64, x2: target.x + 118, y2: cy - 64, life: 0.38, max: 0.38, col: '#ffe38a' });
      spawnSlashScar(target.x, cy, 0.55, 134, '#ff2448');
      spawnSlashScar(target.x, cy, -0.55, 134, '#ffe38a');
      shockwaves.push({ x: target.x, y: cy, r: 12, maxR: 138, col: '#ff3458', life: 0.32, max: 0.32 });
      spawnBurst(target.x, cy, 38, '#ff2a50', '#ffe38a', 340, -100);

      const heal = 22 + (this.stats.perks.execMaster ? 16 : 0);
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      if (this.stats.perks.execMaster) this.iaiCD = 0;

      const execDmg = target.boss ? Math.round(target.maxHp * 0.25) : (target.hp + 999);
      target.hp -= execDmg;
      target.flash = 1.0;
      target.state = 'hurt';
      target.stT = 0.55;
      target.poise = target.poiseMax;
      this.rankScore += 50;
      hero.comboCount += 3;
      this.maxCombo = Math.max(this.maxCombo, hero.comboCount);
      hero.comboFade = 3.5;

      spawnPopup(target.x, target.y - target.h - 28, '◆ 绯月忍杀 · 处决! +' + heal + ' HP', '#ffe38a', true);
      if (target.boss && target.phase === 1 && target.hp > 0 && target.hp <= target.maxHp * 0.5) this._triggerBossPhase2(target);
      if (target.hp <= 0) this._killEnemy(target, dir, true);
      return true;
    }

    // ==================== Hero Damage / Parry / Perfect Dodge ====================
    onHeroDamage(amount, knockDir, opts = {}) {
      if (!this.active || this.dead || this.victory) return;
      const { hero, SFX, spawnPopup, spawnBurst, triggerShake, triggerZoomPunch, triggerImpactFrame, flash, shockwaves } = this.hooks;

      if (!opts.ignoreDodge && hero.action === 'roll') {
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

      if (!opts.unparryable && hero.action === 'parry') {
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
          this.hooks.setHitstop(0.088);
          flash('#ffe38a', 0.26);
          triggerShake(12);
          spawnBurst(hero.x + hero.facing * 30, hero.y - 84, 28, '#ffe38a', '#ff4d6a', 300, -70);
          shockwaves.push({ x: hero.x + hero.facing * 26, y: hero.y - 80, r: 10, maxR: 118, col: '#ffe38a', life: 0.26, max: 0.26 });
          spawnPopup(hero.x, hero.y - 138, '🦋 完美弹反! +' + heal + ' HP', '#ffe38a', true);

          const stunRadius = this.stats.perks.parryRing ? 245 : 195;
          for (const e of this.enemies) {
            if (!e.dead && Math.abs(e.x - hero.x) < stunRadius && Math.abs(e.y - hero.y) < 120) {
              if (e.boss) {
                // Sekiro Posture Break! Each parry strips 2 posture off the Boss!
                e.poise -= 2;
                e.flash = 1.0;
                if (e.poise <= 0) {
                  e.state = 'stun'; e.stT = 2.2; e.poise = 0;
                  spawnPopup(e.x, e.y - e.h - 24, '🔥 鬼门将架势崩解! 按 F 忍杀处决!', '#ffe38a', true);
                } else {
                  spawnPopup(e.x, e.y - e.h - 18, '弹开重斩! 架势 -2', '#ffe38a', false);
                }
              } else {
                e.state = 'stun'; e.stT = 2.55;
                e.vx = (e.x >= hero.x ? 1 : -1) * 225;
                e.poise = 0; e.flash = 1.0;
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
          }
          if (this.stats.perks.parryRing) {
            shockwaves.push({ x: hero.x, y: hero.y - 74, r: 18, maxR: 235, col: '#4ee69a', life: 0.30, max: 0.30 });
          }
          return;
        }
      }

      const finalAmt = this.shieldT > 0 ? Math.max(1, Math.round(amount * 0.5)) : amount;
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.stats.rallyTimer = this.stats.rallyDur;
      this.stats.hp = Math.max(0, this.stats.hp - finalAmt);
      this.rankScore = Math.max(0, this.rankScore - 20);
      hero.hurtFlash = 1.0;
      if (this.shieldT <= 0) {
        hero.vx = knockDir * 220;
        hero.vy = opts.upBounce || -195;
        hero.grounded = false;
        hero.action = 'hurt';
        hero.actT = 0;
      }
      triggerShake(9.5);
      SFX.hurt();
      flash('#ff2b4e', 0.22);
      spawnBurst(hero.x, hero.y - 66, 12, '#ff385c', '#fff0dc', 190, -65);
      spawnPopup(hero.x, hero.y - 126, '-' + finalAmt + (opts.tag ? (' ' + opts.tag) : (this.shieldT > 0 ? ' (盾)' : '')), '#ff5974', true);

      if (this.stats.hp <= 0) {
        this.dead = true;
        spawnPopup(hero.x, hero.y - 148, '绯月陨落 · 按 R 重新闯关', '#ff4d6a', true);
      }
    }

    // ==================== Hero Hit Resolution (Crates, Braziers, Enemies) ====================
    applyHeroHit(baseDmg, baseCrit, knockDir, bx, by, bw, bh, strikeMeta = {}) {
      if (!this.active || this.dead || this.victory) return 0;
      const { hero, SFX, spawnBurst, spawnPopup, spawnSlashScar, triggerShake, triggerZoomPunch, triggerImpactFrame, flash, shockwaves } = this.hooks;
      let hitCount = 0;
      let killedAny = false;

      // 1) Destructible wooden crates -> splinters + healing dango food or turquoise cells!
      for (const cr of this.crates) {
        if (!cr.alive) continue;
        if (bx < cr.x + 24 && bx + bw > cr.x - 24 && by < cr.y && by + bh > cr.y - 46) {
          cr.alive = false;
          hitCount++;
          SFX.enemyDie();
          spawnBurst(cr.x, cr.y - 22, 16, '#b87a42', '#ffe38a', 190, -100);
          if (cr.drop === 'food') {
            this.pickups.push({ x: cr.x, y: cr.y - 18, vy: -220, kind: 'food', heal: 30 });
            spawnPopup(cr.x, cr.y - 56, '🍡 掉落绯樱团子!', '#ff9eb4', false);
          } else {
            for (let k = 0; k < 6; k++) {
              this.orbs.push({ x: cr.x, y: cr.y - 24, vx: (Math.random() - 0.5) * 180, vy: -160 - Math.random() * 120, life: 0 });
            }
          }
        }
      }

      // 2) Destructible Crimson Oil Braziers
      for (const br of this.braziers) {
        if (!br.alive) continue;
        if (bx < br.x + 26 && bx + bw > br.x - 26 && by < br.y && by + bh > br.y - 68) {
          this._detonateBrazier(br);
          hitCount++;
        }
      }

      // 3) Living Enemies, Elite & Boss
      const comboMult = this.stats.perks.bloodFury ? (1 + Math.min(7, Math.floor(hero.comboCount / 5)) * 0.07) : 1.0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const ex1 = e.x - e.w * 0.5, ey1 = e.y - e.h;
        if (bx < ex1 + e.w && bx + bw > ex1 && by < ey1 + e.h && by + bh > ey1) {
          hitCount++;
          e.alerted = true;
          const isStunCrit = e.state === 'stun';
          const isBackstab = !e.boss && (hero.facing === e.facing);
          const crit = baseCrit || isStunCrit || isBackstab || this.perfectCritReady;
          const dmg = Math.round(baseDmg * this.stats.dmgMult * comboMult * (crit ? (1.45 + this.stats.critBonus) : 1.0));

          e.hp -= dmg;
          e.flash = 1.0;
          e.vx = knockDir * (crit ? (e.boss ? 85 : 235) : (e.boss ? 35 : 135));

          if (!e.boss && !e.elite) {
            if (strikeMeta.launch) { e.vy = -410; e.grounded = false; e.state = 'hurt'; e.stT = 0.48; }
            else if (strikeMeta.juggle && !e.grounded) { e.vy = Math.min(e.vy, -195); e.state = 'hurt'; e.stT = 0.36; }
          }

          if (e.state !== 'stun') {
            e.poise -= crit ? 2 : 1;
            if (e.poise <= 0) {
              e.state = (e.boss || e.elite) ? 'stun' : 'hurt';
              e.stT = (e.boss || e.elite) ? 1.8 : 0.32;
              e.poise = e.poiseMax;
              if (e.boss || e.elite) spawnPopup(e.x, e.y - e.h - 24, '架势崩解! 快按 F 忍杀处决!', '#ffe38a', true);
            }
          }

          if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.5) this._triggerBossPhase2(e);

          if (crit && this.stats.perks.sakuraMark && e.hp > 0) {
            this.delayedFx.push({
              kind: 'sakuraMark', target: e, x: e.x, y: e.y - e.h * 0.55,
              t: 0.55, max: 0.55,
              dmg: Math.round(dmg * 0.60 * (1 + (this.stats.perks.sakuraMark - 1) * 0.35)),
            });
          }

          if (this.stats.rallyHp > this.stats.hp && this.stats.rallyTimer > 0) {
            const recover = Math.min(this.stats.rallyHp - this.stats.hp, Math.max(4, Math.round(dmg * this.stats.rallyRatio)));
            this.stats.hp += recover;
            spawnPopup(hero.x, hero.y - 118, '+' + recover, '#ffbe5c', false);
          }

          hero.comboCount++;
          this.maxCombo = Math.max(this.maxCombo, hero.comboCount);
          hero.comboFade = 3.2;
          this.rankScore += crit ? 16 : 8;

          const pal = this._pal();
          const hitY = e.y - e.h * 0.54;
          spawnSlashScar(e.x, hitY, strikeMeta.scarAng || (knockDir > 0 ? -0.48 : 0.48), crit ? 108 : 74);
          const label = strikeMeta.launch && !e.boss && !e.elite ? (dmg + ' 挑空!') : isStunCrit ? (dmg + ' 破招暴击!') : isBackstab ? (dmg + ' 背刺暴击!') : crit ? (dmg + ' 暴击!') : String(dmg);
          spawnBurst(e.x, hitY, crit ? 24 : 13, crit ? pal.slashAccent : pal.slashCol, '#ffffff', crit ? 290 : 195, -85);
          spawnPopup(e.x + (Math.random() * 16 - 8), e.y - e.h - 14, label, crit ? pal.slashAccent : '#fff3e4', crit);
          if (crit) shockwaves.push({ x: e.x, y: hitY, r: 8, maxR: 72, col: pal.slashAccent, life: 0.22, max: 0.22 });

          if (e.hp <= 0) { killedAny = true; this._killEnemy(e, knockDir, false); }
        }
      }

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
      e.alerted = true;
      e.hp -= dmg; e.flash = 1.0;
      const hitY = e.y - e.h * 0.55;
      this.hooks.spawnSlashScar(e.x, hitY, (Math.random() - 0.5) * 1.4, 82);
      this.hooks.spawnBurst(e.x, hitY, 16, crit ? '#ffe38a' : '#ff4d6a', '#ffffff', 220, -60);
      this.hooks.spawnPopup(e.x, e.y - e.h - 16, dmg + (tag ? (' ' + tag) : ''), crit ? '#ffe38a' : '#fff3e4', crit);
      if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.5) this._triggerBossPhase2(e);
      if (e.hp <= 0) this._killEnemy(e, knockDir, false);
    }

    _triggerBossPhase2(b) {
      b.phase = 2;
      b.speed = Math.round(b.speed * 1.18);
      b.windupDur *= 0.88;
      b.state = 'recover'; b.stT = 0.55;
      this.hooks.SFX.bossRoar();
      this.hooks.triggerShake(16);
      this.hooks.triggerZoomPunch(0.12);
      this.hooks.triggerImpactFrame('crimson', 0.09);
      this.hooks.shockwaves.push({ x: b.x, y: b.y - 90, r: 16, maxR: 280, col: '#ff2448', life: 0.44, max: 0.44 });
      this.hooks.spawnBurst(b.x, b.y - 90, 44, '#ff2448', '#ffe38a', 350, -130);
      this.hooks.spawnPopup(b.x, b.y - b.h - 32, '🔥 业火修罗 · 二阶段血月狂化!', '#ff4d6a', true);
    }

    _detonateBrazier(br) {
      if (!br.alive) return;
      br.alive = false;
      const { SFX, spawnBurst, spawnPopup, triggerShake, triggerZoomPunch, triggerImpactFrame, shockwaves } = this.hooks;
      SFX.explode();
      triggerShake(13); triggerZoomPunch(0.08); triggerImpactFrame('crimson', 0.06);
      shockwaves.push({ x: br.x, y: br.y - 26, r: 14, maxR: 195, col: '#ff6432', life: 0.34, max: 0.34 });
      shockwaves.push({ x: br.x, y: br.y - 26, r: 10, maxR: 135, col: '#ffe38a', life: 0.28, max: 0.28 });
      spawnBurst(br.x, br.y - 32, 36, '#ff682c', '#ffe38a', 330, -140);
      spawnPopup(br.x, br.y - 88, '🔥 宫灯火油爆燃!', '#ffae42', true);
      const dmg = Math.round(105 * this.stats.dmgMult);
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - br.x, e.y - br.y) < 195) {
          if (!e.boss && !e.elite) { e.vy = -340; e.grounded = false; e.state = 'hurt'; e.stT = 0.5; }
          e.vx = (e.x >= br.x ? 1 : -1) * 260;
          this._damageEnemyDirect(e, dmg, true, e.x >= br.x ? 1 : -1, '爆燃!');
        }
      }
    }

    _killEnemy(e, knockDir, isExec) {
      e.dead = true;
      this.kills++;
      this.rankScore += e.boss ? 140 : (e.elite ? 60 : 24);
      const { spawnBurst, spawnPopup, shockwaves, SFX, triggerZoomPunch, triggerImpactFrame } = this.hooks;
      SFX.enemyDie();
      if (e.boss) {
        triggerZoomPunch(0.18); triggerImpactFrame('execute', 0.16); this.hooks.setHitstop(0.16);
      }
      spawnBurst(e.x, e.y - e.h * 0.52, e.boss ? 60 : (e.elite ? 36 : 22), '#ff2e52', '#ffe38a', e.boss ? 390 : 300, -120);
      shockwaves.push({ x: e.x, y: e.y - e.h * 0.5, r: 12, maxR: e.boss ? 240 : (e.elite ? 124 : 76), col: '#ff4264', life: 0.34, max: 0.34 });
      spawnPopup(e.x, e.y - e.h - 26, e.boss ? '🏆 绯铠鬼门将 · 斩首讨伐!' : (e.elite ? '☠ 赤甲鬼将击破!' : '斩杀!'), '#ffe38a', e.elite || e.boss);

      // Authentic bisected hand-drawn sprite death split!
      this.corpses.push({
        x: e.x, y: e.y, tpl: e.tpl, facing: e.facing,
        ux: 0, uy: 0, uvx: knockDir * 125, uvy: -105, urot: 0, uvr: knockDir * 2.9,
        lx: 0, ly: 0, lvx: -knockDir * 35,
        life: 0.78, max: 0.78,
      });

      const cellCount = isExec ? e.cells * 2 : e.cells;
      for (let i = 0; i < cellCount; i++) {
        this.orbs.push({
          x: e.x + (Math.random() - 0.5) * 34, y: e.y - e.h * 0.55 + (Math.random() - 0.5) * 28,
          vx: knockDir * (40 + Math.random() * 140) + (Math.random() - 0.5) * 160,
          vy: -140 - Math.random() * 180, life: 0,
        });
      }

      // Check Sealed Arena Completion (Elite Hall / Boss Hall)!
      if (e.arenaId === 'elite') {
        const rem = this.enemies.filter((x) => !x.dead && x.arenaId === 'elite').length;
        if (rem === 0 && !this.clearedArenas.elite) {
          this.clearedArenas.elite = true;
          if (this.activeSeal && this.activeSeal.id === 'elite') this.activeSeal = null;
          SFX.portal();
          this.pickups.push({ x: e.x, y: e.y - 24, vy: -240, kind: 'food', heal: 55 });
          spawnPopup(e.x, e.y - 140, '🔓 精英结界解除! 掉落红月卷轴与大份烤肉!', '#ffe38a', true);
          setTimeout(() => { if (this.active && !this.dead) this._openScrollPicker(); }, 650);
        }
      } else if (e.arenaId === 'boss') {
        this.clearedArenas.boss = true;
        this.activeSeal = null;
        setTimeout(() => { if (this.active && !this.dead) this._triggerStage1Victory(); }, 1100);
      }
    }

    hitEnemyByProjectile(pr) {
      if (!this.active || !pr.reflected) return false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.abs(pr.x - e.x) < e.w * 0.72 && pr.y > e.y - e.h && pr.y < e.y) {
          e.alerted = true;
          const dmg = Math.round(88 * this.stats.dmgMult);
          e.hp -= dmg; e.flash = 1.0; e.state = 'stun'; e.stT = e.boss ? 1.2 : 1.7;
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
      if (!this.active || !this.stats.perks.splitReflect) return;
      const spd = Math.hypot(pr.vx, pr.vy) || 560;
      const dir = Math.sign(pr.vx) || 1;
      for (const vy of [-145, 145]) {
        this.hooks.projectiles.push({ x: pr.x, y: pr.y, vx: dir * spd * 0.92, vy, reflected: true, life: 2.2, trail: [], homing: true });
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
      return { g: 'C', sub: '宫廷探索', col: '#d6c6d0' };
    }

    // ==================== Simulation Step ====================
    step(dtRaw, dtGame) {
      if (!this.active) return;
      if (!this.dead && !this.victory && !this.scrollPending) this.runTime += dtRaw;
      if (this.slowMoT > 0) this.slowMoT = Math.max(0, this.slowMoT - dtRaw);
      if (this.iaiCD > 0) this.iaiCD = Math.max(0, this.iaiCD - dtGame);
      if (this.shieldT > 0) this.shieldT = Math.max(0, this.shieldT - dtGame);
      if (this.spikeHitCd > 0) this.spikeHitCd = Math.max(0, this.spikeHitCd - dtGame);
      this.rankScore = Math.max(0, this.rankScore - dtGame * 1.4);

      if (this.stats.rallyTimer > 0) this.stats.rallyTimer -= dtGame;
      else if (this.stats.rallyHp > this.stats.hp) this.stats.rallyHp = Math.max(this.stats.hp, this.stats.rallyHp - dtGame * 34);

      const st = this._stage();
      const { wallL, wallR, platforms, getFloorY } = this._world();
      const { hero, projectiles, SFX, spawnBurst, spawnPopup, shockwaves } = this.hooks;

      // Update exploration progress & current zone announcement!
      this.exploredMaxX = Math.max(this.exploredMaxX, hero.x + 360);
      for (const z of (st.zones || [])) {
        if (hero.x >= z.x1 && hero.x < z.x2 && this.currentZoneId !== z.id) {
          this.currentZoneId = z.id;
          if (this.hooks.onZoneChange) this.hooks.onZoneChange(z);
        }
      }

      // Trigger Sealed Elite Hall & Final Boss Throne Hall!
      if (!this.activeSeal && !this.dead && !this.victory) {
        const ea = st.arenas && st.arenas.elite;
        if (ea && !this.clearedArenas.elite && hero.x >= ea.triggerX && hero.x < ea.sealR) {
          this.activeSeal = ea;
          SFX.bossRoar();
          this.hooks.triggerShake(10);
          spawnPopup(hero.x, hero.y - 150, ea.title, '#ff9642', true);
          this.enemies.forEach((e) => { if (e.arenaId === 'elite') e.alerted = true; });
        }
        const ba = st.arenas && st.arenas.boss;
        if (ba && !this.clearedArenas.boss && hero.x >= ba.triggerX) {
          this.activeSeal = ba;
          SFX.bossRoar();
          this.hooks.triggerShake(14);
          this.hooks.flash('#ff2248', 0.25);
          spawnPopup(hero.x, hero.y - 156, ba.title, '#ff4d6a', true);
          this.enemies.forEach((e) => { if (e.arenaId === 'boss') e.alerted = true; });
        }
      }

      // Floor Spike Pits in Zone 2
      if (!this.dead && this.spikeHitCd <= 0) {
        for (const sp of (st.spikes || [])) {
          if (hero.x > sp.x + 6 && hero.x < sp.x + sp.w - 6 && hero.y >= sp.y - 8) {
            this.spikeHitCd = 0.85;
            this.onHeroDamage(14, -hero.facing, { unparryable: true, upBounce: -340, tag: '地刺' });
          }
        }
      }

      // Healing Dango Food Pickups
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        const fy = getFloorY(pk.x);
        pk.vy += 820 * dtGame;
        pk.y = Math.min(fy - 10, pk.y + pk.vy * dtGame);
        if (pk.y >= fy - 10) pk.vy = 0;
        if (Math.hypot(hero.x - pk.x, (hero.y - 46) - pk.y) < 42) {
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + pk.heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          SFX.flask();
          spawnBurst(hero.x, hero.y - 54, 14, '#8cffbe', '#ffe38a', 150, -60);
          spawnPopup(hero.x, hero.y - 122, '🍡 +' + pk.heal + ' HP', '#8cffbe', true);
          this.pickups.splice(i, 1);
        }
      }

      // Homing projectiles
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

      // Bisected sprite corpses
      for (let i = this.corpses.length - 1; i >= 0; i--) {
        const c = this.corpses[i];
        c.life -= dtGame;
        c.uvy += 620 * dtGame;
        c.ux += c.uvx * dtGame; c.uy += c.uvy * dtGame; c.urot += c.uvr * dtGame;
        c.lx += c.lvx * dtGame;
        if (c.life <= 0) this.corpses.splice(i, 1);
      }

      // Delayed Perk & Boss Fire-Wave VFX
      for (let i = this.delayedFx.length - 1; i >= 0; i--) {
        const fx = this.delayedFx[i];
        fx.t -= dtGame;
        if (fx.kind === 'bossFireWave') {
          fx.x += fx.vx * dtGame;
          fx.y = getFloorY(fx.x);
          if (!fx.hitHero && !this.dead && Math.abs(hero.x - fx.x) < 34 && hero.y > fx.y - 56) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, Math.sign(fx.vx) || 1, { unparryable: true, tag: '业火浪' });
          }
          if (fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'sakuraMark') {
          if (fx.target && !fx.target.dead) { fx.x = fx.target.x; fx.y = fx.target.y - fx.target.h * 0.55; }
          if (fx.t <= 0) {
            SFX.hit(true);
            shockwaves.push({ x: fx.x, y: fx.y, r: 8, maxR: 92, col: '#ff4d70', life: 0.25, max: 0.25 });
            spawnBurst(fx.x, fx.y, 20, '#ff4d70', '#ffe38a', 240, -60);
            for (const e of this.enemies) {
              if (!e.dead && Math.hypot(e.x - fx.x, (e.y - e.h * 0.5) - fx.y) < 105) this._damageEnemyDirect(e, fx.dmg, true, e.x >= fx.x ? 1 : -1, '血樱爆!');
            }
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'dashClone') {
          if (fx.t <= 0) {
            SFX.slash(false);
            this.hooks.slashLines.push({ x1: fx.x, y1: fx.y - 68, x2: fx.x + fx.facing * 155, y2: fx.y - 52, life: 0.26, max: 0.26, col: '#c468ff' });
            for (const e of this.enemies) {
              if (!e.dead && Math.abs(e.x - (fx.x + fx.facing * 78)) < 96 && Math.abs(e.y - fx.y) < 95) this._damageEnemyDirect(e, fx.dmg, false, fx.facing, '残影斩');
            }
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'crescentWave') {
          fx.x += fx.vx * dtGame;
          for (const e of this.enemies) {
            if (!e.dead && !fx.hitIds.has(e.id) && Math.abs(e.x - fx.x) < 44 && Math.abs((e.y - e.h * 0.5) - fx.y) < 76) {
              fx.hitIds.add(e.id);
              this._damageEnemyDirect(e, fx.dmg, true, fx.facing, '断月波!');
            }
          }
          if (fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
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

      // Turquoise Cell Orbs
      let bankDirty = false;
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.life += dtGame;
        const fy = getFloorY(o.x);
        if (o.life < 0.26) {
          o.vy += 680 * dtGame; o.x += o.vx * dtGame; o.y = Math.min(fy - 10, o.y + o.vy * dtGame);
        } else {
          const tx = hero.x, ty = hero.y - 68;
          const dx = tx - o.x, dy = ty - o.y;
          const d = Math.hypot(dx, dy) || 1;
          const spd = 500 + o.life * 440;
          o.x += (dx / d) * spd * dtGame; o.y += (dy / d) * spd * dtGame;
          if (d < 24) {
            this.cells++; this.meta.bank = (this.meta.bank || 0) + 1; bankDirty = true;
            SFX.cell(); spawnBurst(tx, ty, 3, '#63f5ff', '#ffffff', 90, -25);
            this.orbs.splice(i, 1);
          }
        }
      }
      if (bankDirty) this._saveMeta();

      if (this.dead || this.victory || this.scrollPending) return;

      // Step All Pre-Placed Living Enemies (Patrol -> Aggro -> Distinct Move Sets!)
      for (const e of this.enemies) {
        if (e.dead) continue;
        // Skip distant off-screen enemies (>950px away) for buttery 60FPS!
        const dx = hero.x - e.x;
        const dy = hero.y - e.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        if (absDx > 960 && !e.alerted) continue;

        e.flash = Math.max(0, e.flash - dtGame * 4.5);
        e.cd = Math.max(0, e.cd - dtGame);
        e.alertFlash = Math.max(0, e.alertFlash - dtGame * 2.2);
        e.slashArcT = Math.max(0, e.slashArcT - dtGame);

        const dirToHero = dx >= 0 ? 1 : -1;

        if (!e.alerted) {
          // Patrol back & forth calmly until Feiyue enters aggro range!
          const sight = e.ranged ? 430 : 340;
          if (!e.arenaId && absDx < sight && absDy < 185) {
            e.alerted = true; e.alertFlash = 1.0; e.state = 'chase'; e.facing = dirToHero;
          } else {
            e.vx = e.facing * e.patrolSpd;
            e.walkPh += dtGame * 5.2;
            if (e.x <= e.pMin) e.facing = 1;
            if (e.x >= e.pMax) e.facing = -1;
          }
        } else if (e.state === 'stun' || e.state === 'hurt') {
          e.stT -= dtGame; e.vx *= Math.pow(0.86, dtGame * 60);
          if (e.stT <= 0 && e.grounded) { e.state = 'chase'; e.poise = e.poiseMax; }
        } else if (e.state === 'bossJump') {
          // Boss Move 2: Jump high then slam down with twin ground fire-waves!
          e.stT -= dtGame;
          if (e.grounded && e.stT < 0.55) {
            SFX.slam(); SFX.explode();
            this.hooks.triggerShake(15);
            this.hooks.triggerZoomPunch(0.08);
            shockwaves.push({ x: e.x, y: e.y - 4, r: 16, maxR: 165, col: '#ff4228', life: 0.36, max: 0.36 });
            spawnBurst(e.x, e.y - 12, 34, '#ff5824', '#ffe38a', 320, -140);
            for (const dir of [-1, 1]) {
              this.delayedFx.push({ kind: 'bossFireWave', x: e.x + dir * 28, y: e.y, vx: dir * 390, t: 1.15, max: 1.15, dmg: Math.round(e.dmg * 0.85), hitHero: false });
            }
            if (Math.abs(hero.x - e.x) < 115 && Math.abs(hero.y - e.y) < 75) {
              this.onHeroDamage(e.dmg, dirToHero, { unparryable: true, tag: '震地跳劈' });
            }
            e.state = 'recover'; e.stT = 0.78;
          }
        } else if (e.state === 'bossIaiWarn') {
          e.vx *= 0.8; e.stT -= dtGame;
          if (e.stT <= 0) {
            e.state = 'bossIaiDash'; e.stT = 0.24;
            e.iaiStartX = e.x;
            const lo = this.activeSeal ? this.activeSeal.sealL + 60 : wallL + 60;
            const hi = this.activeSeal ? this.activeSeal.sealR - 60 : wallR - 60;
            e.iaiEndX = clamp(e.x + e.facing * 490, lo, hi);
            e.x = e.iaiEndX;
            SFX.slash(true);
            this.hooks.triggerShake(12);
            this.hooks.slashLines.push({ x1: e.iaiStartX, y1: e.iaiY, x2: e.iaiEndX, y2: e.iaiY, life: 0.40, max: 0.40, col: '#ff1e44' });
            const minX = Math.min(e.iaiStartX, e.iaiEndX) - 24, maxX = Math.max(e.iaiStartX, e.iaiEndX) + 24;
            if (hero.x >= minX && hero.x <= maxX && Math.abs((hero.y - 68) - e.iaiY) < 66) {
              this.onHeroDamage(Math.round(e.dmg * 1.25), e.facing);
            }
          }
        } else if (e.state === 'bossIaiDash') {
          e.stT -= dtGame;
          if (e.stT <= 0) { e.state = 'recover'; e.stT = 0.76; }
        } else if (e.state === 'chase' || e.state === 'patrol') {
          e.state = 'chase';
          e.facing = dirToHero;
          if (e.boss && e.cd <= 0) {
            const roll = Math.random();
            if (e.phase === 2 && absDx > 165 && roll < 0.42) {
              e.state = 'bossIaiWarn'; e.stT = 0.62;
              e.iaiY = clamp(hero.y - 68, 280, e.y - 58);
              e.cd = 2.6; SFX.warn();
            } else if (absDx > 130 && roll < 0.72) {
              e.state = 'bossJump'; e.stT = 0.85; e.vy = -590; e.vx = dirToHero * 240; e.grounded = false;
              e.cd = 2.4; SFX.launch();
            } else if (absDx <= e.range + 25) {
              e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
              e.moveKind = 'normal'; e.comboLeft = e.phase === 2 ? 2 : 1; SFX.warn();
            } else {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 8.5;
            }
          } else if (e.ranged) {
            if (absDx < 155) { e.vx = -dirToHero * e.speed * 0.7; e.walkPh += dtGame * 7; }
            else if (absDx > e.range) { e.vx = dirToHero * e.speed; e.walkPh += dtGame * 7; }
            else {
              e.vx *= 0.80;
              if (e.cd <= 0) { e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false; SFX.warn(); }
            }
          } else {
            if (absDx > e.range) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * (e.hound ? 13 : 9);
            } else {
              e.vx *= 0.76;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = (e.elite && !e.boss && Math.random() < 0.45) ? 'eliteSpin' : 'normal';
                SFX.warn();
              }
            }
          }
        } else if (e.state === 'windup') {
          e.vx *= 0.84; e.stT -= dtGame;
          if (e.stT <= 0) {
            e.state = 'strike'; e.stT = e.strikeDur; e.slashArcT = 0.26;
            if (e.ranged) {
              const ang = Math.atan2((hero.y - 68) - (e.y - 74), hero.x - e.x);
              projectiles.push({
                x: e.x + e.facing * 32, y: e.y - 74,
                vx: Math.cos(ang) * 430, vy: clamp(Math.sin(ang) * 430, -160, 160),
                reflected: false, life: 3.4, trail: [], dmg: e.dmg,
              });
              e.hitDealt = true; SFX.slash(false);
            } else if (e.hound) {
              // Ferocious Demon Hound low pounce leap!
              e.vx = e.facing * 490; e.vy = -265; e.grounded = false;
              SFX.slash(false);
            } else if (e.moveKind === 'eliteSpin') {
              e.vx = e.facing * 180;
              SFX.slash(true);
              shockwaves.push({ x: e.x, y: e.y - 74, r: 16, maxR: 158, col: '#ff4264', life: 0.28, max: 0.28 });
            } else {
              e.vx = e.facing * (e.boss ? 390 : (e.elite ? 350 : 240));
              SFX.slash(e.elite || e.boss);
            }
          }
        } else if (e.state === 'strike') {
          e.stT -= dtGame;
          if (!e.hound) e.vx *= Math.pow(0.88, dtGame * 60);
          if (!e.ranged && !e.hitDealt) {
            const isSpin = e.moveKind === 'eliteSpin';
            const reach = isSpin ? 156 : (e.boss ? 148 : (e.elite ? 128 : (e.hound ? 88 : 92)));
            const sx = isSpin ? e.x : (e.x + e.facing * (reach * 0.45));
            if (Math.abs(hero.x - sx) < (isSpin ? reach : reach * 0.65) && Math.abs(hero.y - e.y) < 92) {
              e.hitDealt = true;
              this.onHeroDamage(e.dmg, e.facing);
            }
          }
          if (e.stT <= 0) {
            if (e.comboLeft > 0) {
              e.comboLeft--; e.facing = dirToHero;
              e.state = 'windup'; e.stT = e.windupDur * 0.78; e.hitDealt = false; SFX.warn();
            } else { e.state = 'recover'; e.stT = e.recoverDur; }
          }
        } else if (e.state === 'recover') {
          e.vx *= 0.84; e.stT -= dtGame;
          if (e.stT <= 0) { e.state = 'chase'; e.cd = e.boss ? (e.phase === 2 ? 0.55 : 0.85) : (e.elite ? 0.82 : 0.70); }
        }

        // Enemy gravity, terrain floor & platform collisions (stay inside patrol/seal bounds!)
        const prevY = e.y;
        e.vy = Math.min(980, e.vy + 1580 * dtGame);
        let nx = e.x + e.vx * dtGame;
        const loB = e.arenaId && this.activeSeal && this.activeSeal.id === e.arenaId ? this.activeSeal.sealL + 36 : (e.ranged ? e.pMin : wallL + 34);
        const hiB = e.arenaId && this.activeSeal && this.activeSeal.id === e.arenaId ? this.activeSeal.sealR - 36 : (e.ranged ? e.pMax : wallR - 34);
        e.x = clamp(nx, loB, hiB);
        e.y += e.vy * dtGame;
        e.grounded = false;

        if (e.vy >= 0 && platforms && !e.boss) {
          for (const pl of platforms) {
            if (e.x >= pl.x && e.x <= pl.x + pl.w && prevY <= pl.y + 12 && e.y >= pl.y - 4) {
              e.y = pl.y; e.vy = 0; e.grounded = true;
            }
          }
        }
        const fy = getFloorY(e.x);
        if (e.y >= fy) { e.y = fy; e.vy = 0; e.grounded = true; }
      }
    }

    // ==================== Renderers: Props, Hand-Drawn Monsters/Boss, Seals & Mini-Map ====================
    drawEnemies(ctx, time) {
      if (!this.active) return;
      const st = this._stage();
      const { getFloorY } = this._world();

      // 1) Floor Spike Pits (Zone 2)
      for (const sp of (st.spikes || [])) {
        ctx.save();
        ctx.fillStyle = '#14060d';
        ctx.fillRect(sp.x, sp.y - 4, sp.w, 12);
        for (let sx = sp.x + 6; sx < sp.x + sp.w - 4; sx += 14) {
          ctx.fillStyle = '#a8b4c8'; ctx.strokeStyle = '#18060e'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(sx - 5, sp.y); ctx.lineTo(sx, sp.y - 18); ctx.lineTo(sx + 5, sp.y); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ff2b52'; ctx.beginPath(); ctx.moveTo(sx - 2, sp.y - 11); ctx.lineTo(sx, sp.y - 18); ctx.lineTo(sx + 2, sp.y - 11); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // 2) Interactive Scroll Shrines, Cellar Chest, Healing Spring
      for (const it of this.interactables) this._drawInteractable(ctx, it, time);

      // 3) Destructible Wooden Crates & Oil Braziers
      for (const cr of this.crates) if (cr.alive) this._drawCrate(ctx, cr);
      for (const br of this.braziers) if (br.alive) this._drawOilBrazier(ctx, br, time);

      // 4) Healing Dango Food Pickups
      for (const pk of this.pickups) {
        const bob = Math.sin(time * 6 + pk.x) * 3;
        ctx.save();
        ctx.shadowColor = '#8cffbe'; ctx.shadowBlur = 12;
        ctx.strokeStyle = '#240b14'; ctx.lineWidth = 1.4;
        ctx.fillStyle = '#ff7da0'; ctx.beginPath(); ctx.arc(pk.x - 6, pk.y - 6 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3df'; ctx.beginPath(); ctx.arc(pk.x, pk.y - 10 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7de8a6'; ctx.beginPath(); ctx.arc(pk.x + 6, pk.y - 14 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // 5) Sealed Arena Crimson Energy Barrier Walls (Elite Hall / Boss Hall!)
      if (this.activeSeal) {
        for (const sx of [this.activeSeal.sealL, this.activeSeal.sealR]) {
          const fy = getFloorY(sx);
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const pulse = 0.65 + Math.sin(time * 9) * 0.25;
          const sg = ctx.createLinearGradient(sx - 18, 0, sx + 18, 0);
          sg.addColorStop(0, 'rgba(255, 32, 68, 0)');
          sg.addColorStop(0.5, 'rgba(255, 56, 92, ' + (0.78 * pulse) + ')');
          sg.addColorStop(1, 'rgba(255, 32, 68, 0)');
          ctx.fillStyle = sg; ctx.fillRect(sx - 18, fy - 340, 36, 340);
          ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(sx, fy - 340); ctx.lineTo(sx, fy); ctx.stroke();
          ctx.restore();
        }
      }

      // 6) Katana-Bisected Hand-Drawn Sprite Death Halves!
      for (const c of this.corpses) {
        const a = clamp(c.life / c.max, 0, 1);
        const tpl = c.tpl;
        const img = tpl.cell === -1 ? this.bossImg : this.enemyAtlas;
        if (!img.complete || img.naturalWidth === 0) continue;
        const sx = tpl.cell === -1 ? 0 : tpl.cell * 400;
        const sw = tpl.cell === -1 ? img.naturalWidth : 400;
        const sh = tpl.cell === -1 ? img.naturalHeight : 400;
        ctx.save();
        ctx.globalAlpha = a * 0.85;
        // Lower half
        ctx.save();
        ctx.translate(c.x + c.lx, c.y); ctx.scale(c.facing, 1);
        ctx.beginPath(); ctx.rect(-tpl.drawW, -tpl.footY * 0.48, tpl.drawW * 2, tpl.footY * 0.55); ctx.clip();
        ctx.drawImage(img, sx, 0, sw, sh, -tpl.drawW * 0.5, -tpl.footY, tpl.drawW, tpl.drawH);
        ctx.restore();
        // Upper half spinning away cleanly!
        ctx.save();
        ctx.translate(c.x + c.ux, c.y - tpl.footY * 0.52 + c.uy); ctx.rotate(c.urot); ctx.scale(c.facing, 1);
        ctx.beginPath(); ctx.rect(-tpl.drawW, -tpl.footY * 0.65, tpl.drawW * 2, tpl.footY * 0.65); ctx.clip();
        ctx.drawImage(img, sx, 0, sw, sh, -tpl.drawW * 0.5, -tpl.footY * 0.48, tpl.drawW, tpl.drawH);
        ctx.restore();
        ctx.restore();
      }

      // 7) Living Hand-Drawn Stage 1 Monsters, Elite & Final Boss!
      for (const e of this.enemies) {
        if (e.dead) continue;
        const x = Math.round(e.x), y = Math.round(e.y);
        const tpl = e.tpl;
        const bob = e.tpl.float
          ? (Math.sin(time * 4.4 + e.x * 0.03) * 6 - 6)
          : (e.grounded ? (Math.abs(e.vx) > 25 ? -Math.abs(Math.sin(e.walkPh)) * 6 : 0) : 0);

        // Boss Full-Screen Red Laser Iai Warning Line!
        if (e.state === 'bossIaiWarn') {
          ctx.save();
          const pulse = 0.55 + Math.sin(time * 52) * 0.45;
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(255, 36, 72, ' + (0.88 * pulse) + ')'; ctx.lineWidth = 4; ctx.setLineDash([16, 8]);
          ctx.beginPath(); ctx.moveTo(e.x, e.iaiY); ctx.lineTo(e.x + e.facing * 500, e.iaiY); ctx.stroke();
          ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 1.4; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(e.x, e.iaiY); ctx.lineTo(e.x + e.facing * 500, e.iaiY); ctx.stroke();
          ctx.restore();
        }

        // Ground contact shadow
        const fy = getFloorY(x);
        ctx.fillStyle = 'rgba(4, 2, 10, 0.54)';
        ctx.beginPath(); ctx.ellipse(x, Math.min(y + 1, fy + 1), e.boss ? 58 : (e.elite ? 38 : (e.hound ? 36 : 26)), 6.5, 0, 0, Math.PI * 2); ctx.fill();

        // Draw our crisp hand-drawn RGBA sprite with living 60FPS combat animation!
        ctx.save();
        ctx.translate(x, y + bob);
        // Living breathing / lean / windup / lunge squash-and-stretch
        const breath = Math.sin(time * 3.6 + e.walkPh) * 0.018;
        let sx = 1 - breath, sy = 1 + breath, rot = 0;
        if (e.state === 'windup' || e.state === 'bossIaiWarn') { rot = -0.14; sx = 0.94; sy = 1.05; }
        else if (e.state === 'strike') { rot = 0.16; sx = 1.12; sy = 0.92; }
        else if (e.state === 'hurt') { rot = -0.18; }
        else if (!e.grounded) { rot = e.hound ? 0.12 : -0.14; }
        ctx.scale(e.facing * sx, sy);
        ctx.rotate(rot);

        // Boss Phase 2 Blazing Crimson Aura behind sprite!
        if (e.boss && e.phase === 2) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const ag = ctx.createRadialGradient(0, -96, 18, 0, -96, 138);
          ag.addColorStop(0, 'rgba(255, 62, 86, 0.52)');
          ag.addColorStop(1, 'rgba(255, 24, 52, 0)');
          ctx.fillStyle = ag;
          ctx.beginPath(); ctx.arc(0, -96, 138, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        this._drawEnemySprite(ctx, e);

        if (e.slashArcT > 0 && !e.ranged) this._drawEnemySlashArc(ctx, e, e.slashArcT / 0.26);
        ctx.restore();

        // Non-boss floating HP & Poise bar
        if (!e.boss && (e.alerted || e.hp < e.maxHp)) {
          const bw = e.elite ? 74 : 48;
          const bx = x - bw * 0.5, by = y - e.h - 18;
          ctx.fillStyle = 'rgba(10, 4, 14, 0.85)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
          ctx.fillStyle = e.elite ? '#ff9447' : '#e62e4d';
          ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 5);
        }

        // Sekiro Execution Diamond (◆ F 处决)!
        if (this._isExecutable(e)) {
          const pulse = 1 + Math.sin(time * 16) * 0.14;
          const cy = y - e.h * 0.56;
          ctx.save(); ctx.translate(x, cy); ctx.scale(pulse, pulse);
          ctx.shadowColor = '#ff1c44'; ctx.shadowBlur = 18;
          ctx.fillStyle = '#ff1e46'; ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(13, 0); ctx.lineTo(0, 13); ctx.lineTo(-13, 0); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe38a';
          ctx.fillText('F 处决', 0, -17);
          ctx.restore();
        }

        // Stun Stars / Golden '!' Attack Telegraph!
        const topY = y - e.h - 26;
        if (e.state === 'stun') {
          ctx.save(); ctx.fillStyle = '#ffe552';
          for (let s = 0; s < 3; s++) {
            const a = time * 7 + (s * Math.PI * 2) / 3;
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * 18, topY + Math.sin(a) * 4, 3.4, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (e.state === 'windup' || e.state === 'bossIaiWarn' || e.alertFlash > 0.25) {
          const pulse = 1 + Math.sin(time * 48) * 0.16;
          ctx.save(); ctx.translate(x, topY - 12); ctx.scale(pulse, pulse);
          ctx.shadowColor = e.state === 'bossIaiWarn' ? '#ff2448' : '#ffe347'; ctx.shadowBlur = 18;
          ctx.fillStyle = '#180610'; ctx.beginPath(); ctx.roundRect(-8, -19, 16, 34, 4); ctx.fill();
          ctx.fillStyle = e.state === 'bossIaiWarn' ? '#ff4264' : '#ffe95c';
          ctx.beginPath(); ctx.roundRect(-3.8, -15, 7.6, 18, 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, 9, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // 8) Delayed Perk VFX & Boss Ground Fire-Waves!
      for (const fx of this.delayedFx) {
        const p = clamp(fx.t / fx.max, 0, 1);
        ctx.save();
        if (fx.kind === 'bossFireWave') {
          ctx.globalCompositeOperation = 'screen';
          const fg = ctx.createRadialGradient(fx.x, fx.y - 26, 4, fx.x, fx.y - 26, 48);
          fg.addColorStop(0, '#fff7c2'); fg.addColorStop(0.45, '#ff5424'); fg.addColorStop(1, 'rgba(255, 24, 48, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.moveTo(fx.x - 28, fx.y); ctx.quadraticCurveTo(fx.x, fx.y - 84, fx.x + 28, fx.y); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'sakuraMark') {
          ctx.translate(fx.x, fx.y); ctx.rotate((1 - p) * 3.2);
          const r = 12 + (1 - p) * 18;
          ctx.strokeStyle = '#ff4d72'; ctx.lineWidth = 2.2; ctx.shadowColor = '#ff2a54'; ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        } else if (fx.kind === 'dashClone') {
          ctx.globalAlpha = 0.55; ctx.fillStyle = '#a64dff';
          ctx.beginPath(); ctx.ellipse(fx.x, fx.y - 68, 20, 56, 0, 0, Math.PI * 2); ctx.fill();
        } else if (fx.kind === 'crescentWave') {
          ctx.globalCompositeOperation = 'screen'; ctx.translate(fx.x, fx.y); ctx.scale(fx.facing, 1);
          ctx.shadowColor = fx.col; ctx.shadowBlur = 16; ctx.fillStyle = fx.col;
          ctx.beginPath(); ctx.arc(-8, 0, 52, -1.15, 1.15); ctx.arc(-20, 0, 44, 1.15, -1.15, true); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(-6, 0, 49, -0.9, 0.9); ctx.arc(-11, 0, 45, 0.9, -0.9, true); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'homingDagger') {
          const ang = Math.atan2(fx.vy, fx.vx);
          ctx.translate(fx.x, fx.y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = fx.col; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -4); ctx.lineTo(-6, 0); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // 9) Turquoise Cell Orbs
      for (const o of this.orbs) {
        ctx.save();
        ctx.shadowColor = '#4ef0ff'; ctx.shadowBlur = 14; ctx.fillStyle = '#4ef0ff';
        ctx.beginPath(); ctx.arc(o.x, o.y, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(o.x, o.y, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    _drawEnemySprite(ctx, e) {
      const tpl = e.tpl;
      const isBoss = tpl.cell === -1;
      const img = isBoss ? this.bossImg : this.enemyAtlas;
      if (!img.complete || img.naturalWidth === 0) return;
      const sx = isBoss ? 0 : tpl.cell * 400;
      const sw = isBoss ? img.naturalWidth : 400;
      const sh = isBoss ? img.naturalHeight : 400;

      // Subtle rim glow matching Feiyue's palace rim light
      ctx.shadowColor = e.boss ? 'rgba(255, 56, 86, 0.45)' : (e.elite ? 'rgba(255, 198, 92, 0.35)' : 'rgba(255, 72, 108, 0.25)');
      ctx.shadowBlur = e.boss ? 14 : 8;
      ctx.drawImage(img, sx, 0, sw, sh, -tpl.drawW * 0.5, -tpl.footY, tpl.drawW, tpl.drawH);
      ctx.shadowBlur = 0;

      // Crisp white hit-flash overlay on damage!
      if (e.flash > 0.18) {
        const fc = this.fctx;
        const bw = this.flashBuf.width, bh = this.flashBuf.height;
        fc.clearRect(0, 0, bw, bh);
        fc.globalCompositeOperation = 'source-over';
        fc.drawImage(img, sx, 0, sw, sh, 0, 0, bw, bh);
        fc.globalCompositeOperation = 'source-atop';
        fc.fillStyle = 'rgba(255, 245, 232, ' + clamp(e.flash * 0.85, 0, 0.85) + ')';
        fc.fillRect(0, 0, bw, bh);
        ctx.drawImage(this.flashBuf, 0, 0, bw, bh, -tpl.drawW * 0.5, -tpl.footY, tpl.drawW, tpl.drawH);
      }
    }

    _drawInteractable(ctx, it, time) {
      const x = Math.round(it.x), y = Math.round(it.y);
      const bob = Math.sin(time * 4.2 + x) * 3;
      ctx.save();
      ctx.strokeStyle = '#1a0810'; ctx.lineWidth = 1.6;
      if (it.kind === 'spring') {
        // Glowing turquoise-jade Palace Healing Spring Basin!
        ctx.fillStyle = '#33293e';
        ctx.beginPath(); ctx.roundRect(x - 28, y - 16, 56, 16, 5); ctx.fill(); ctx.stroke();
        if (!it.used) {
          ctx.shadowColor = '#63f5ff'; ctx.shadowBlur = 16;
          ctx.fillStyle = '#63f5ff'; ctx.beginPath(); ctx.ellipse(x, y - 16, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(130, 255, 220, 0.45)';
          ctx.fillRect(x - 10, y - 58, 20, 42);
        }
      } else if (it.kind === 'chest') {
        // Ornate Crimson-Gold Cellar Treasure Chest!
        ctx.fillStyle = it.used ? '#3a222b' : '#9c1632';
        ctx.beginPath(); ctx.roundRect(x - 24, y - 30, 48, 30, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = it.used ? '#6e5c48' : '#f2c45e';
        ctx.fillRect(x - 24, y - 20, 48, 5); ctx.fillRect(x - 5, y - 24, 10, 12);
        if (!it.used) {
          ctx.shadowColor = '#ffe38a'; ctx.shadowBlur = 14;
          ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.5;
          ctx.strokeRect(x - 22, y - 28, 44, 26);
        }
      } else {
        // Golden Scroll Pedestal Shrine!
        ctx.fillStyle = '#2d1c2e';
        ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 14, y - 32); ctx.lineTo(x + 14, y - 32); ctx.lineTo(x + 20, y); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d49a42'; ctx.fillRect(x - 18, y - 34, 36, 5);
        if (!it.used) {
          ctx.shadowColor = '#ffe38a'; ctx.shadowBlur = 18;
          ctx.fillStyle = '#ff4264'; ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(x - 10, y - 62 + bob, 20, 22, 4); ctx.fill(); ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
      if (!it.used && Math.abs(this.hooks.hero.x - x) < 120) {
        ctx.fillStyle = 'rgba(14, 5, 18, 0.88)'; ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(x - 62, y - 94 + bob, 124, 22, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe38a'; ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('F · ' + it.label, x, y - 79 + bob);
      }
      ctx.restore();
    }

    _drawCrate(ctx, cr) {
      const x = Math.round(cr.x), y = Math.round(cr.y);
      ctx.save();
      ctx.fillStyle = '#5c3322'; ctx.strokeStyle = '#1a0a0c'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(x - 18, y - 36, 36, 36, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8f5236'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 15, y - 33); ctx.lineTo(x + 15, y - 3); ctx.moveTo(x + 15, y - 33); ctx.lineTo(x - 15, y - 3); ctx.stroke();
      ctx.fillStyle = '#d49a42'; ctx.fillRect(x - 18, y - 20, 36, 3);
      ctx.restore();
    }

    _drawOilBrazier(ctx, br, time) {
      const x = Math.round(br.x), y = Math.round(br.y);
      const flk = Math.sin(time * 12 + x) * 3;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#18080e'; ctx.lineWidth = 1.6; ctx.fillStyle = '#2d141c';
      ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x - 12, y - 24); ctx.lineTo(x + 12, y - 24); ctx.lineTo(x + 16, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      const jg = ctx.createRadialGradient(x - 3, y - 34, 3, x, y - 34, 22);
      jg.addColorStop(0, '#ff8844'); jg.addColorStop(0.55, '#b81d34'); jg.addColorStop(1, '#3b0916');
      ctx.fillStyle = jg; ctx.beginPath(); ctx.ellipse(x, y - 34, 16, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e6aa48'; ctx.fillRect(x - 13, y - 50, 26, 4);
      ctx.globalCompositeOperation = 'screen';
      const fg = ctx.createRadialGradient(x, y - 56, 2, x, y - 56, 26);
      fg.addColorStop(0, '#fff7c2'); fg.addColorStop(0.45, 'rgba(255, 112, 46, 0.85)'); fg.addColorStop(1, 'rgba(255, 42, 68, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(x - 10, y - 50); ctx.quadraticCurveTo(x - 6, y - 68 + flk, x, y - 74 - flk); ctx.quadraticCurveTo(x + 6, y - 68 - flk, x + 10, y - 50); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    _drawEnemySlashArc(ctx, e, p) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = p * 0.92;
      const r = e.boss ? 148 : (e.elite ? 116 : 76);
      const cy = -e.h * 0.54;
      ctx.shadowColor = '#ff2448'; ctx.shadowBlur = 16;
      ctx.fillStyle = e.boss ? '#ff3456' : '#e61e44';
      ctx.beginPath(); ctx.arc(16, cy, r, -1.25, 0.68); ctx.arc(2, cy, r * 0.72, 0.68, -1.25, true); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffecc8';
      ctx.beginPath(); ctx.arc(16, cy, r * 0.96, -1.0, 0.55); ctx.arc(10, cy, r * 0.88, 0.55, -1.0, true); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // ==================== Dead Cells HUD + Live 5200px Exploration Mini-Map ====================
    drawOverlayHud(ctx, W, H) {
      if (!this.active) return;
      const st = this._stage();
      const bc = this._curBcTier();
      const curZone = (st.zones || []).find((z) => z.id === this.currentZoneId) || st.zones[0];

      // 1) Top-Left Vitality / Rally-HP / Flask / Cells / Zone Pill
      ctx.save();
      const x = 16, y = 14;
      ctx.fillStyle = 'rgba(12, 6, 18, 0.86)';
      ctx.strokeStyle = this.shieldT > 0 ? '#4ee69a' : 'rgba(255, 214, 134, 0.38)';
      ctx.lineWidth = this.shieldT > 0 ? 2.0 : 1.2;
      ctx.beginPath(); ctx.roundRect(x, y, 316, 66, 12); ctx.fill(); ctx.stroke();

      const bx = x + 12, by = y + 12, bw = 292, bh = 14;
      ctx.fillStyle = '#220b16'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill();
      const rallyW = bw * clamp(this.stats.rallyHp / this.stats.maxHp, 0, 1);
      if (rallyW > 0) { ctx.fillStyle = '#ff9c38'; ctx.beginPath(); ctx.roundRect(bx, by, rallyW, bh, 5); ctx.fill(); }
      const hpW = bw * clamp(this.stats.hp / this.stats.maxHp, 0, 1);
      if (hpW > 0) {
        const hg = ctx.createLinearGradient(bx, by, bx + hpW, by);
        hg.addColorStop(0, '#c81434'); hg.addColorStop(1, '#ff4d6d');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(bx, by, hpW, bh, 5); ctx.fill();
      }
      ctx.fillStyle = '#fff5ea'; ctx.font = '800 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HP ' + Math.ceil(this.stats.hp) + ' / ' + this.stats.maxHp + (this.shieldT > 0 ? ' · 🛡霸体' : ''), bx + bw * 0.5, by + 10.8);

      ctx.textAlign = 'left'; ctx.font = '750 11.5px system-ui, sans-serif';
      ctx.fillStyle = '#ff8da2'; ctx.fillText('🧪 ' + this.stats.flasks + '/' + this.stats.maxFlasks, bx, y + 48);
      ctx.fillStyle = '#63f5ff'; ctx.fillText('💠 ' + this.cells, bx + 54, y + 48);
      ctx.fillStyle = this.iaiCD <= 0 ? '#ffe38a' : '#8b7b86';
      ctx.fillText(this.iaiCD <= 0 ? '⚡ Q居合' : ('Q ' + this.iaiCD.toFixed(1) + 's'), bx + 106, y + 48);
      ctx.fillStyle = curZone ? curZone.col : '#ffe38a'; ctx.textAlign = 'right';
      ctx.fillText(bc.bc + 'BC · ' + (curZone ? curZone.name : ''), bx + bw, y + 48);
      ctx.restore();

      // 2) Top-Right Live Dead Cells 5200px Exploration Mini-Map!
      this._drawMiniMap(ctx, W, st, curZone);

      // 3) Bottom-Center Boss HP + Sekiro Posture Bar (active when Boss alerted!)
      if (this.bossRef && !this.bossRef.dead && this.bossRef.alerted) {
        const b = this.bossRef;
        const bbw = Math.min(540, W - 80);
        const bbx = (W - bbw) * 0.5, bby = H - 76;
        ctx.save();
        ctx.fillStyle = 'rgba(12, 4, 14, 0.88)';
        ctx.strokeStyle = b.phase === 2 ? '#ff385c' : 'rgba(255, 214, 128, 0.58)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(bbx - 10, bby - 22, bbw + 20, 50, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = b.phase === 2 ? '#ff647e' : '#ffe38a'; ctx.font = '850 12px system-ui, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('☠ ' + b.name + (b.phase === 2 ? ' · 【二阶段 业火狂化】' : ' · 【第一关 关底首领】'), bbx, bby - 6);
        ctx.textAlign = 'right'; ctx.fillStyle = '#f0d8e0';
        ctx.fillText(Math.max(0, Math.ceil(b.hp)) + ' / ' + b.maxHp, bbx + bbw, bby - 6);
        ctx.fillStyle = '#240812'; ctx.beginPath(); ctx.roundRect(bbx, bby + 2, bbw, 11, 4); ctx.fill();
        const bg = ctx.createLinearGradient(bbx, bby, bbx + bbw, bby);
        bg.addColorStop(0, '#9e0e2c'); bg.addColorStop(1, b.phase === 2 ? '#ff5436' : '#ff385c');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(bbx, bby + 2, bbw * clamp(b.hp / b.maxHp, 0, 1), 11, 4); ctx.fill();
        // Golden Sekiro Posture Bar directly underneath HP bar!
        ctx.fillStyle = '#241a0d'; ctx.fillRect(bbx, bby + 16, bbw, 4);
        ctx.fillStyle = '#ffd966'; ctx.fillRect(bbx, bby + 16, bbw * clamp(1 - b.poise / b.poiseMax, 0, 1), 4);
        ctx.restore();
      }

      if (this.slowMoT > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(154, 62, 224, ' + clamp(this.slowMoT * 0.45, 0, 0.16) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }

    _drawMiniMap(ctx, W, st, curZone) {
      const mw = 236, mh = 54, mx = W - mw - 14, my = 14;
      const sx = mw / st.worldW;
      const sy = (mh - 14) / 720;

      ctx.save();
      ctx.fillStyle = 'rgba(10, 5, 16, 0.86)';
      ctx.strokeStyle = 'rgba(255, 214, 134, 0.36)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(mx, my, mw, mh + 14, 10); ctx.fill(); ctx.stroke();

      // Zone dividers & terrain elevation floor profile!
      ctx.beginPath();
      for (let wx = 0; wx <= st.worldW; wx += 40) {
        const px = mx + wx * sx;
        const py = my + 6 + st.getFloorY(wx) * sy;
        if (wx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#ff6e8e'; ctx.lineWidth = 1.5; ctx.stroke();

      // Platforms on minimap
      ctx.fillStyle = 'rgba(255, 217, 130, 0.55)';
      for (const pl of (st.platforms || [])) {
        ctx.fillRect(mx + pl.x * sx, my + 6 + pl.y * sy, Math.max(2, pl.w * sx), 1.6);
      }

      // Unclaimed shrines/chests (gold dots)
      for (const it of this.interactables) {
        if (it.used) continue;
        ctx.fillStyle = it.kind === 'spring' ? '#63f5ff' : '#ffe38a';
        ctx.beginPath(); ctx.arc(mx + it.x * sx, my + 4 + it.y * sy, 2.6, 0, Math.PI * 2); ctx.fill();
      }

      // Living enemies (red dots, elite orange, boss bright crimson!)
      for (const e of this.enemies) {
        if (e.dead) continue;
        ctx.fillStyle = e.boss ? '#ff2448' : (e.elite ? '#ff9642' : '#ff5978');
        ctx.beginPath(); ctx.arc(mx + e.x * sx, my + 4 + e.y * sy, e.boss ? 3.8 : (e.elite ? 3.0 : 2.0), 0, Math.PI * 2); ctx.fill();
      }

      // Feiyue glowing cyan-green live beacon!
      const { hero } = this.hooks;
      ctx.fillStyle = '#5effc0';
      ctx.shadowColor = '#5effc0'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(mx + hero.x * sx, my + 4 + hero.y * sy, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Footer caption: Map title + rank
      const rk = this.getRankLabel();
      ctx.font = '750 10px system-ui, sans-serif';
      ctx.fillStyle = '#d9c6d0'; ctx.textAlign = 'left';
      ctx.fillText('🗺 朱汐宫全境 · ' + (curZone ? curZone.name : ''), mx + 8, my + mh + 9);
      ctx.fillStyle = rk.col; ctx.textAlign = 'right';
      ctx.fillText(rk.g + ' · 斩' + this.kills, mx + mw - 8, my + mh + 9);
      ctx.restore();
    }
  }

  global.FeiyueCombatArena = CombatArena;
})(window);
