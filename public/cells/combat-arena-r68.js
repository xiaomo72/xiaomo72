/* ============================================================================
 * 绯月细胞 · Stage 1 Hardcore Dead Cells × Sekiro Combat & Multi-Frame Sprite Engine (2d-r9)
 * - 17-Frame Commercial Hand-Drawn Multi-Pose Sprites (NO static sliding stickers!):
 *     * stage1-enemies-atlas.png (3x4 @ 400x400): Idle / Windup / Strike for Ronin, Archer, Hound, Elite
 *     * stage1-boss-atlas.png    (5x1 @ 520x440): Idle / GuardAdvance / OverheadWindup / Cleave / KneelStagger
 * - Unified Crimson Palace Night-Lighting & Live Amber Lantern Bounce Pass on EVERY enemy & boss
 * - Hardcore Dead Cells / Sekiro Difficulty & Smart Enemy AI:
 *     * Ronin: frontal blade guard (clang!), 2-hit combo, anti-air upward slash!
 *     * Demon Hound: diagonal anti-air upward pounce bite against jumping players!
 *     * Lantern Archer: 2-arrow predictive volleys + melee back-dash evade!
 *     * Palace Elite: hyper-armor swings + dash thrust -> 360° whirlwind chain!
 *     * Final Boss 《绯铠鬼门将》 (1350 HP): 3-hit combo, anti-air cleave, jump-slam fire-waves, P2 double-Iai + kneeling posture break!
 * ========================================================================== */
(function (global) {
  'use strict';

  const META_KEY = 'crimson_cells_meta_v1';

  const RARITY_TIERS = [
    { tier: 0, name: '凡铁', tag: '',   col: '#d8c6d0', mult: 1.00 },
    { tier: 1, name: '精良', tag: '+1', col: '#58c4ff', mult: 1.12 },
    { tier: 2, name: '史诗', tag: '+2', col: '#cf6eff', mult: 1.25 },
    { tier: 3, name: '传说', tag: '+3', col: '#ffd452', mult: 1.42 },
  ];

  const WEAPON_AFFIXES = [
    { id: 'flame',     icon: '🔥', name: '烈焰附魔', short: '🔥灼烧+25%', desc: '命中点燃目标，对燃烧目标增伤 +25%' },
    { id: 'frost',     icon: '❄️', name: '寒霜侵蚀', short: '❄️寒霜暴+25%', desc: '命中寒霜缓速 2.5s，对寒霜目标暴伤 +25%' },
    { id: 'thunder',   icon: '⚡', name: '雷霆引爆', short: '⚡暴击落雷',  desc: '暴击劈落 +24 真伤天雷并削减 1 点架势' },
    { id: 'leech',     icon: '🩸', name: '嗜血收割', short: '🩸击杀+4血',  desc: '击杀任意敌人立即回复 +4 点生命' },
    { id: 'backstab',  icon: '🎯', name: '背刺绝杀', short: '🎯背刺+35%',  desc: '背刺与忍杀处决额外造成 +35% 伤害' },
    { id: 'parryEcho', icon: '🦋', name: '见切回响', short: '🦋弹反刷Q',   desc: '完美弹反重置 Q 大招冷却并补 +1 苦无' },
    { id: 'breaker',   icon: '💥', name: '破甲震击', short: '💥重击破盾',  desc: '重斩/蓄力直接震碎重盾并增伤 +22%' },
  ];
  const WEAPON_NAMES = {
    katana: { name: '绯月太刀·红莲', short: '太刀', kanji: '刀' },
    dual:   { name: '幽影双刃·苍岚', short: '双刃', kanji: '刃' },
    scythe: { name: '业火血镰·断魂', short: '血镰', kanji: '镰' },
    spear:  { name: '天雷绯枪·穿云', short: '雷枪', kanji: '枪' },
  };
  const ASPECT_NAMES = {
    katana: { name: '龙爪·裂魂', short: '龙爪', kanji: '爪' },
    dual:   { name: '龙尾·碎岳', short: '龙尾', kanji: '尾' },
    scythe: { name: '龙翼·御空', short: '龙翼', kanji: '翼' },
    spear:  { name: '逆鳞·焚渊', short: '逆鳞', kanji: '鳞' },
  };
  const ZIYUAN_PERKS = [
    { id: 'dragonFury', school: 'r', tag: '🔴 暴虐 · 逆鳞狂怒', title: '龙印引爆强化', col: '#d858ff',
      desc: '真龙形态攻速 +20%，引爆紫渊龙印伤害 +50%，全伤 +10%',
      apply(s) { s.perks.dragonFury = (s.perks.dragonFury || 0) + 1; s.dmgMult += 0.10; s.scrolls.r++; } },
    { id: 'abyssBreath', school: 'r', tag: '🔴 暴虐 · 焚天龙息', title: '紫渊龙息灼烧', col: '#ff5298',
      desc: '龙息与天龙坠击附加猛烈灼烧与破甲，全伤 +14%',
      apply(s) { s.perks.abyssBreath = (s.perks.abyssBreath || 0) + 1; s.dmgMult += 0.14; s.scrolls.r++; } },
    { id: 'wingFeathers', school: 'p', tag: '🟣 战术 · 游龙惊鸿', title: '滑翔追踪鳞羽', col: '#b878ff',
      desc: '龙翼滑翔时自动向下方发射追踪紫金鳞羽，空战伤 +18%',
      apply(s) { s.perks.wingFeathers = (s.perks.wingFeathers || 0) + 1; s.dmgMult += 0.08; s.scrolls.p++; } },
    { id: 'soulFlow', school: 'p', tag: '🟣 战术 · 龙脉贯通', title: '龙魂疾聚强化', col: '#8fa4ff',
      desc: '人形态积攒龙魂速度 +45%，化龙冷却减半，奥义冷却 -18%',
      apply(s) { s.perks.soulFlow = (s.perks.soulFlow || 0) + 1; s.iaiCdMult *= 0.82; s.scrolls.p++; } },
    { id: 'goldenScales', school: 'g', tag: '🟢 生存 · 金鳞护心', title: '真龙铁鳞减伤', col: '#ffd868',
      desc: '真龙形态减伤提升至 38%，生命上限 +25 并立刻回满额外生命',
      apply(s) { s.perks.goldenScales = (s.perks.goldenScales || 0) + 1; s.maxHp += 25; s.hp = Math.min(s.maxHp, s.hp + 25); s.scrolls.g++; } },
    { id: 'dragonBlood', school: 'g', tag: '🟢 生存 · 龙血复苏', title: '龙印汲血续航', col: '#4ee69a',
      desc: '引爆龙印与真龙击杀额外回复 +6 HP，解龙保留至少 25% 龙魂',
      apply(s) { s.perks.dragonBlood = (s.perks.dragonBlood || 0) + 1; s.maxHp += 15; s.hp = Math.min(s.maxHp, s.hp + 15); s.scrolls.g++; } },
  ];

  // Hades-Inspired Duo Blessings (圣物 × 词条共鸣 或 锻刀炉主动觉醒的流派终极质变!)
  const DUO_BLESSINGS = [
    {
      id: 'duo_stormfire', icon: '🔥⚡', short: '雷火天劫', title: '双重祝福 · 雷火天劫', col: '#ffae42',
      pairs: [['relic_flame', 'thunder'], ['relic_thunder', 'flame']],
      desc: '攻击点燃敌人自动引爆焦雷天劫（+32% 雷火范围爆震并削减架势，0.85s 冷却）！',
    },
    {
      id: 'duo_frostblood', icon: '❄️🩸', short: '冻血碎刃', title: '双重祝福 · 冻血碎刃', col: '#7cf2ff',
      pairs: [['relic_frost', 'leech'], ['relic_blood', 'frost']],
      desc: '攻击霜冻目标触发碎冰血爆：额外 +28% 伤并瞬间汲取 +3 HP 生命！',
    },
    {
      id: 'duo_cryothunder', icon: '⚡❄️', short: '极寒雷狱', title: '双重祝福 · 极寒雷狱', col: '#68d8ff',
      pairs: [['relic_thunder', 'frost'], ['relic_frost', 'thunder']],
      desc: '暴击或雷击将敌人深度冰封 2.2s，并赐予下一次攻击必定暴击充能！',
    },
    {
      id: 'duo_hellblood', icon: '🔥🩸', short: '修罗血焰', title: '双重祝福 · 修罗血焰', col: '#ff4268',
      pairs: [['relic_flame', 'leech'], ['relic_blood', 'flame']],
      desc: '斩杀燃烧敌人引爆 360° 血焰新星，永久全伤 +1.5%（上限 +22%）并回复 +5 HP！',
    },
  ];

  const META_DEFS = [
    { id: 'bladeForge',  name: '血月锻刃', max: 5, baseCost: 18, stepCost: 16, desc: '每级永久提升 +10% 基础攻击伤害' },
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
      apply(s) { s.perks.bloodFury = (s.perks.bloodFury || 0) + 1; s.rallyRatio += 0.10; s.dmgMult += 0.10; s.scrolls.r++; } },
    { id: 'execMaster', school: 'r', tag: '🔴 暴虐 · 处决专家', title: '绯月忍杀精通', col: '#ff3b5c',
      desc: '处决斩杀阈值提高至 30% 血量，处决后立刻刷新居合冷却并多回 12 HP',
      apply(s) { s.perks.execMaster = (s.perks.execMaster || 0) + 1; s.execThresh = Math.min(0.34, s.execThresh + 0.08); s.scrolls.r++; } },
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
      apply(s) { s.perks.parryRing = (s.perks.parryRing || 0) + 1; s.maxHp += 15; s.hp = Math.min(s.maxHp, s.hp + 15); s.scrolls.g++; } },
    { id: 'splitReflect', school: 'g', tag: '🟢 生存 · 万箭归宗', title: '三分裂追踪反矢', col: '#5be6b0',
      desc: '弹反飞行弹幕时分裂为 3 发追踪暴击绯矢，弹反回血 +6',
      apply(s) { s.perks.splitReflect = (s.perks.splitReflect || 0) + 1; s.parryHeal += 6; s.scrolls.g++; } },
    { id: 'immortalCrimson', school: 'g', tag: '🟢 生存 · 不朽朱汐', title: '血瓶补给与韧血', col: '#44d98d',
      desc: '生命上限 +35 并立刻回血 35% + 补 1 血瓶，橙色反击吸血窗口延长至 4.5s',
      apply(s) { s.maxHp += 35; s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.35)); s.flasks = Math.min(s.maxFlasks, s.flasks + 1); s.rallyDur = 4.5; s.scrolls.g++; } },
    { id: 'ironGuard', school: 'g', tag: '🟢 生存 · 铁壁反震', title: '宽弹反霸体护盾', col: '#6cf0a8',
      desc: '完美弹反后获得 2.8 秒减伤 50% 红月霸体盾，生命上限 +20',
      apply(s) { s.perks.ironGuard = (s.perks.ironGuard || 0) + 1; s.maxHp += 20; s.hp = Math.min(s.maxHp, s.hp + 20); s.parryHeal += 4; s.scrolls.g++; } },
  ];

  // Multi-frame hand-drawn sprite rows & hardcore combat tuning!
  const ENEMY_TEMPLATES = {
    palaceRonin: {
      name: '朱汐浪人', row: 0, drawW: 162, drawH: 162, footY: 156,
      w: 52, h: 118, maxHp: 145, speed: 185, patrolSpd: 74, range: 102, dmg: 22, cells: 7,
      windup: 0.34, strike: 0.17, recover: 0.38, poise: 2, elite: false, boss: false, canGuard: true,
    },
    lanternArcher: {
      name: '纸灯咒弓', row: 1, drawW: 158, drawH: 158, footY: 152,
      w: 48, h: 120, maxHp: 105, speed: 136, patrolSpd: 58, range: 420, dmg: 19, cells: 8,
      windup: 0.44, strike: 0.16, recover: 0.56, poise: 1, elite: false, boss: false, ranged: true, float: true,
    },
    crimsonHound: {
      name: '血犬妖侍', row: 2, drawW: 146, drawH: 146, footY: 139,
      w: 76, h: 72, maxHp: 112, speed: 272, patrolSpd: 100, range: 195, dmg: 21, cells: 8,
      windup: 0.27, strike: 0.26, recover: 0.38, poise: 1, elite: false, boss: false, hound: true,
    },
    palaceElite: {
      name: '赤甲执戟精英 · 赤甲鬼将', row: 3, drawW: 208, drawH: 208, footY: 200,
      w: 74, h: 150, maxHp: 680, speed: 186, patrolSpd: 68, range: 158, dmg: 34, cells: 24,
      windup: 0.36, strike: 0.22, recover: 0.40, poise: 6, elite: true, boss: false, hyperArmor: true,
    },
    palaceBoss: {
      name: '绯铠鬼门将 · 业火修罗', row: -1, drawW: 306, drawH: 258, footY: 250,
      w: 102, h: 184, maxHp: 2850, speed: 266, patrolSpd: 72, range: 184, dmg: 38, cells: 82,
      windup: 0.31, strike: 0.19, recover: 0.29, poise: 18, elite: true, boss: true, hyperArmor: true,
    },
    // === Biome-Exclusive New Enemies (2d-r22) ===
    bambooNinja: {
      name: '竹影忍鬼 · 苍刃', atlas: 'biome', row: 0, drawW: 168, drawH: 168, footY: 162,
      w: 52, h: 118, maxHp: 138, speed: 256, patrolSpd: 96, range: 120, dmg: 22, cells: 11,
      windup: 0.28, strike: 0.16, recover: 0.34, poise: 2, elite: false, boss: false, ninja: true,
    },
    clockGolem: {
      name: '青铜镇窖巨偶', atlas: 'biome', row: 1, drawW: 196, drawH: 196, footY: 189,
      w: 76, h: 146, maxHp: 310, speed: 116, patrolSpd: 48, range: 134, dmg: 31, cells: 18,
      windup: 0.48, strike: 0.24, recover: 0.56, poise: 4, elite: false, boss: false, golem: true, frontShield: true, hyperArmor: true,
    },
    cryptBellWraith: {
      name: '沉月悬魂鬼钟', atlas: 'r34', row: 3, drawW: 152, drawH: 152, footY: 142,
      w: 62, h: 112, maxHp: 145, speed: 98, patrolSpd: 46, range: 460, dmg: 23, cells: 14,
      windup: 0.54, strike: 0.20, recover: 0.72, poise: 2, elite: false, boss: false, ranged: true, float: true, wraith: true,
    },
    // === Dead Cells-Inspired Distinctive Archetypes (2d-r34b Hand-Painted 3x3 Atlas!) ===
    crimsonKamikaze: {
      name: '血莲自爆妖蛛', atlas: 'r34', row: 0, drawW: 112, drawH: 112, footY: 82,
      w: 52, h: 52, maxHp: 46, speed: 248, patrolSpd: 82, range: 96, dmg: 30, cells: 9,
      windup: 0.62, strike: 0.14, recover: 0.28, poise: 1, elite: false, boss: false, kamikaze: true, float: true,
    },
    umbrellaTengu: {
      name: '怨伞镰鼬 · 旋刃', atlas: 'r34', row: 1, drawW: 196, drawH: 196, footY: 190,
      w: 56, h: 124, maxHp: 176, speed: 224, patrolSpd: 84, range: 178, dmg: 24, cells: 13,
      windup: 0.34, strike: 0.32, recover: 0.44, poise: 2, elite: false, boss: false, tengu: true,
    },
    soulShrineMaiden: {
      name: '绯魂巫女 · 结界织灯', atlas: 'r34', row: 2, drawW: 178, drawH: 178, footY: 170,
      w: 52, h: 128, maxHp: 122, speed: 112, patrolSpd: 44, range: 365, dmg: 18, cells: 15,
      windup: 0.48, strike: 0.20, recover: 0.64, poise: 1, elite: false, boss: false, maiden: true, float: true, ranged: true,
    },
    // === AAA Dead Cells / Hollow Knight / Sekiro-Inspired New Enemies (2d-r44 Hand-Painted 3x4 Atlas!) ===
    pyroGremlin: {
      name: '红莲爆竹妖童 · 炮鬼', atlas: 'r44', row: 0, drawW: 162, drawH: 162, footY: 154,
      w: 50, h: 108, maxHp: 124, speed: 156, patrolSpd: 68, range: 395, dmg: 22, cells: 14,
      windup: 0.44, strike: 0.18, recover: 0.56, poise: 1, elite: false, boss: false, ranged: true, pyro: true,
    },
    chainWarden: {
      name: '血锁狱卒 · 钩链斩首', atlas: 'r44', row: 1, drawW: 196, drawH: 196, footY: 188,
      w: 66, h: 144, maxHp: 268, speed: 148, patrolSpd: 58, range: 138, dmg: 28, cells: 19,
      windup: 0.42, strike: 0.22, recover: 0.48, poise: 4, elite: false, boss: false, warden: true, hyperArmor: true,
    },
    mirrorDancer: {
      name: '绯樱镜姬 · 镜反居合', atlas: 'r44', row: 2, drawW: 178, drawH: 178, footY: 170,
      w: 50, h: 124, maxHp: 174, speed: 242, patrolSpd: 88, range: 132, dmg: 24, cells: 17,
      windup: 0.30, strike: 0.18, recover: 0.36, poise: 2, elite: false, boss: false, dancer: true,
    },
    miasmaToad: {
      name: '毒瘴腐蟾 · 瘴沼妖蛙', atlas: 'r44', row: 3, drawW: 186, drawH: 186, footY: 176,
      w: 80, h: 102, maxHp: 218, speed: 140, patrolSpd: 52, range: 220, dmg: 24, cells: 16,
      windup: 0.44, strike: 0.24, recover: 0.52, poise: 3, elite: false, boss: false, toad: true,
    },
    // === Chapter 2: Corrupted Dragon Clan Roster (r63) ===
    corruptedScaleGuard: {
      name: '堕鳞龙卫 · 寒戟', atlas: 'ch2Enemies', row: 0, drawW: 176, drawH: 176, footY: 168,
      w: 58, h: 132, maxHp: 175, speed: 172, patrolSpd: 68, range: 118, dmg: 24, cells: 11,
      windup: 0.36, strike: 0.19, recover: 0.40, poise: 3, elite: false, boss: false, canGuard: true, frontShield: true, ch2Kind: 'guard',
    },
    abyssalTideWeaver: {
      name: '咒潮巫侍 · 噬渊灯', atlas: 'ch2Enemies', row: 1, drawW: 166, drawH: 166, footY: 156,
      w: 52, h: 124, maxHp: 135, speed: 126, patrolSpd: 50, range: 430, dmg: 22, cells: 12,
      windup: 0.46, strike: 0.18, recover: 0.62, poise: 1, elite: false, boss: false, ranged: true, float: true, ch2Kind: 'weaver',
    },
    blightDragonStalker: {
      name: '腐渊龙刺 · 影爪', atlas: 'ch2Enemies', row: 2, drawW: 168, drawH: 168, footY: 160,
      w: 54, h: 122, maxHp: 152, speed: 264, patrolSpd: 96, range: 126, dmg: 25, cells: 13,
      windup: 0.28, strike: 0.17, recover: 0.35, poise: 2, elite: false, boss: false, ninja: true, ch2Kind: 'stalker',
    },
    dragonElite: {
      name: '堕鳞镇宫龙将 · 沧玄', atlas: 'ch2Enemies', row: 3, drawW: 214, drawH: 214, footY: 204,
      w: 78, h: 156, maxHp: 820, speed: 196, patrolSpd: 70, range: 164, dmg: 36, cells: 28,
      windup: 0.34, strike: 0.22, recover: 0.38, poise: 7, elite: true, boss: false, hyperArmor: true, ch2Kind: 'elite',
    },
    dragonBrotherBoss: {
      name: '紫渊堕龙太子 · 沧溟', atlas: 'ch2Boss', row: -1, drawW: 318, drawH: 268, footY: 258,
      w: 108, h: 190, maxHp: 3200, speed: 278, patrolSpd: 76, range: 192, dmg: 40, cells: 110,
      windup: 0.30, strike: 0.19, recover: 0.28, poise: 20, elite: true, boss: true, brotherBoss: true, hyperArmor: true, ch2Kind: 'brother',
    },
  };

  // Pixel-audited per-frame X pivot & scale normalization so Boss & Enemies NEVER jump or shrink across poses!
  const BOSS_FRAME_ADJ = [
    { ox:  38, sy: 1.13, sx: 1.10 }, // col 0 Idle (was smaller h=288 & shifted left cx=194)
    { ox:  26, sy: 1.00, sx: 1.00 }, // col 1 Guard Advance (cx=210)
    { ox: -10, sy: 1.00, sx: 1.00 }, // col 2 Overhead Windup (cx=278)
    { ox:  22, sy: 1.00, sx: 1.00 }, // col 3 Forward Cleave (cx=213)
    { ox: -38, sy: 1.00, sx: 1.00 }, // col 4 Kneel Stagger (cx=334)
  ];
  const ENEMY_FRAME_ADJ = [
    [16,  2, 18], // Ronin c0..c2
    [ 4,  7,  3], // Archer c0..c2
    [-5,  5, -7], // Hound c0..c2
    [18, -6, 20], // Elite c0..c2
  ];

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
      this.pickups = [];
      this.weaponDrops = [];
      this.weaponGear = this._freshWeaponGear();
      this.crates = [];
      this.pots = [];
      this.pendulums = [];
      this.pressureTraps = [];
      this.toxicPools = [];
      this.braziers = [];
      this.hangingBraziers = [];
      this.hangingBells = [];
      this.slamFloors = [];
      this.pogoBells = [];
      this.benchSit = null;
      this.interactables = [];
      this.secretWalls = [];
      this.gates = [];
      this.levers = [];
      this.teleporters = [];
      this.shops = [];
      this.doors = [];
      this.grappleAnchors = [];
      this.roomStates = {};
      this.visitedRooms = {};
      this.chapterId = 'ch1';
      this.currentRoomId = 'r1_gate';
      this.sealsBroken = 0;
      this.curseKillsLeft = 0;
      this.doorEdgeLockT = 0;
      this.mapOpen = false;
      this.shopOpen = false;
      this.lockTarget = null;
      this.corpses = [];
      this.delayedFx = [];
      this.exploredMaxX = 640;
      this.currentZoneId = 'gate';
      this.activeSeal = null;
      this.clearedArenas = {};
      this.spikeHitCd = 0;
      this.scrollPending = false;
      this.currentChoices = null;
      this.dead = false;
      this.victory = false;
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.parryRiposteT = 0;
      this.iaiCD = 0;
      this.grappleCD = 0;
      this.kunaiCharges = 3;
      this.kunaiMax = 3;
      this.kunaiRegenT = 0;
      this.talismanCD = 0;
      this.rankScore = 0;
      this.shieldT = 0;
      this.bossRef = null;
      this.eliteRef = null;
      this.bossDialogue = null;

      // Multi-frame hand-drawn RGBA sprite atlases + 60FPS Pre-Baked Night-Lit & White-Flash Atlases!
      this.litEnemyAtlas = null;
      this.whiteEnemyAtlas = null;
      this.litBiomeAtlas = null;
      this.whiteBiomeAtlas = null;
      this.litR34Atlas = null;
      this.whiteR34Atlas = null;
      this.litR44Atlas = null;
      this.whiteR44Atlas = null;
      this.litBossAtlas = null;
      this.whiteBossAtlas = null;

      this.enemyAtlas = new Image();
      this.enemyAtlas.decoding = 'async';
      this.enemyAtlas.onload = () => {
        this.litEnemyAtlas = this._bakeNightAtlas(this.enemyAtlas, 400, 400);
        this.whiteEnemyAtlas = this._bakeWhiteAtlas(this.enemyAtlas);
      };
      this.enemyAtlas.src = './assets/stage1-enemies-atlas.png?v=2d10';

      this.biomeAtlas = new Image();
      this.biomeAtlas.decoding = 'async';
      this.biomeAtlas.onload = () => {
        this.litBiomeAtlas = this._bakeNightAtlas(this.biomeAtlas, 400, 400);
        this.whiteBiomeAtlas = this._bakeWhiteAtlas(this.biomeAtlas);
      };
      this.biomeAtlas.src = './assets/stage1-biome-enemies-atlas.png?v=2d22';

      this.r34Atlas = new Image();
      this.r34Atlas.decoding = 'async';
      this.r34Atlas.onload = () => {
        this.litR34Atlas = this._bakeNightAtlas(this.r34Atlas, 400, 400);
        this.whiteR34Atlas = this._bakeWhiteAtlas(this.r34Atlas);
      };
      this.r34Atlas.src = './assets/stage1-r34-enemies-atlas.png?v=2d35';

      this.r44Atlas = new Image();
      this.r44Atlas.decoding = 'async';
      this.r44Atlas.onload = () => {
        this.litR44Atlas = this._bakeNightAtlas(this.r44Atlas, 400, 400);
        this.whiteR44Atlas = this._bakeWhiteAtlas(this.r44Atlas);
      };
      this.r44Atlas.src = './assets/stage1-r44-enemies-atlas.png?v=2d44';

      this.bossAtlas = new Image();
      this.bossAtlas.decoding = 'async';
      this.bossAtlas.onload = () => {
        this.litBossAtlas = this._bakeNightAtlas(this.bossAtlas, 520, 440);
        this.whiteBossAtlas = this._bakeWhiteAtlas(this.bossAtlas);
      };
      this.bossAtlas.src = './assets/stage1-boss-atlas.png?v=2d10';

      // Chapter 2 optional hand-drawn atlases (seamlessly falls back to cel-shaded dragon rendering if not yet generated!)
      this.ch2EnemiesAtlas = new Image();
      this.ch2EnemiesAtlas.decoding = 'async';
      this.ch2EnemiesReady = false;
      this.litCh2EnemiesAtlas = null;
      this.whiteCh2EnemiesAtlas = null;
      this.ch2EnemiesAtlas.onload = () => {
        if (this.ch2EnemiesAtlas.naturalWidth > 0) {
          this.ch2EnemiesReady = true;
          this.litCh2EnemiesAtlas = this._bakeNightAtlas(this.ch2EnemiesAtlas, 400, 400);
          this.whiteCh2EnemiesAtlas = this._bakeWhiteAtlas(this.ch2EnemiesAtlas);
        }
      };
      this.ch2EnemiesAtlas.onerror = () => { this.ch2EnemiesReady = false; };
      this.ch2EnemiesAtlas.src = './assets/stage2-dragon-enemies-atlas.png?v=2d65';

      this.ch2BossAtlas = new Image();
      this.ch2BossAtlas.decoding = 'async';
      this.ch2BossReady = false;
      this.litCh2BossAtlas = null;
      this.whiteCh2BossAtlas = null;
      this.ch2BossAtlas.onload = () => {
        if (this.ch2BossAtlas.naturalWidth > 0) {
          this.ch2BossReady = true;
          this.litCh2BossAtlas = this._bakeNightAtlas(this.ch2BossAtlas, 520, 440);
          this.whiteCh2BossAtlas = this._bakeWhiteAtlas(this.ch2BossAtlas);
        }
      };
      this.ch2BossAtlas.onerror = () => { this.ch2BossReady = false; };
      this.ch2BossAtlas.src = './assets/stage2-brother-boss-atlas.png?v=2d65';

      this.heroPortrait = new Image();
      this.heroPortrait.decoding = 'async';
      this.heroPortrait.src = '/feiyue/media/portrait-hero.webp';

      this.meta = this._loadMeta();
      this._metaSaveTimer = 0;
      this._dashCloneCanvas = null;
      this._applyVfxTheme();
      this.stats = this._freshStats();
    }

    _bakeNightAtlas(img, cw, ch) {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      const cols = Math.round(c.width / cw), rows = Math.round(c.height / ch);
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const x = col * cw, y = r * ch;
          const ng = g.createLinearGradient(0, y + 18, 0, y + ch);
          ng.addColorStop(0,    'rgba(255, 118, 138, 0.16)'); // crimson moon rim top
          ng.addColorStop(0.45, 'rgba(30, 12, 36, 0.28)');    // deep night palace shadow
          ng.addColorStop(1,    'rgba(8, 4, 16, 0.48)');      // heavy grounded foot AO
          g.fillStyle = ng;
          g.fillRect(x, y, cw, ch);
        }
      }
      g.globalCompositeOperation = 'source-over';
      return c;
    }

    _bakeWhiteAtlas(img) {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#fff6eb';
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-over';
      return c;
    }

    _worldDef() {
      if (global.FEIYUE_CHAPTERS && global.FEIYUE_CHAPTERS[this.chapterId]) {
        return global.FEIYUE_CHAPTERS[this.chapterId];
      }
      return global.FEIYUE_WORLD || null;
    }
    getChapter() {
      return this._worldDef() || { id: 'ch1', num: '第一章', name: '朱汐宫', fullTitle: '第一章 · 朱汐宫', startRoom: 'r1_gate', themeCol: '#ff4d6a' };
    }
    selectChapter(chapterId) {
      const next = (global.FEIYUE_CHAPTERS && global.FEIYUE_CHAPTERS[chapterId]) ? chapterId : 'ch1';
      this.chapterId = next;
      if (this.active) {
        const w = this._worldDef();
        this.startArena((w && w.startRoom) || 'r1_gate');
      }
      return this.getChapter();
    }
    currentRoom() {
      const w = this._worldDef();
      if (w && w.rooms) return w.rooms[this.currentRoomId] || w.rooms[w.startRoom];
      return global.FEIYUE_STAGE1 || (global.FEIYUE_STAGES && global.FEIYUE_STAGES[0]);
    }
    _stage() { return this.currentRoom(); }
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

    _saveMeta(immediate = true) {
      if (!immediate) {
        if (this._metaSaveTimer) return;
        this._metaSaveTimer = setTimeout(() => {
          this._metaSaveTimer = 0;
          this._saveMeta(true);
        }, 260);
        return;
      }
      if (this._metaSaveTimer) { clearTimeout(this._metaSaveTimer); this._metaSaveTimer = 0; }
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

    // Tight Dead Cells / Sekiro survivability: 110 HP, 2 Flasks!
    _freshStats() {
      const maxFlasks = 2 + (this.meta.flaskCap || 0);
      const baseDmg = 1.0 + (this.meta.bladeForge || 0) * 0.10;
      return {
        maxHp: 110, hp: 110, rallyHp: 110, rallyTimer: 0, rallyDur: 2.8, rallyRatio: 0.24,
        flasks: maxFlasks, maxFlasks,
        dmgMult: baseDmg, critBonus: 0.0, iaiCdMult: 1.0, dodgeBonus: 0.0, parryHeal: 6,
        execThresh: 0.20,
        scrolls: { r: 0, p: 0, g: 0 },
        perks: {},
      };
    }

    _freshWeaponGear() {
      const mk = () => ({ rarity: 0, mult: 1.0, affixes: [] });
      return { katana: mk(), dual: mk(), scythe: mk(), spear: mk() };
    }

    getWeaponGear(id) {
      const g = (this.weaponGear && this.weaponGear[id]) || { rarity: 0, mult: 1.0, affixes: [] };
      const tierDef = RARITY_TIERS[clamp(g.rarity || 0, 0, RARITY_TIERS.length - 1)] || RARITY_TIERS[0];
      return { rarity: g.rarity || 0, mult: tierDef.mult, tierDef, affixes: g.affixes || [] };
    }

    _isZiyuan() {
      return !!(this.hooks.hero && this.hooks.hero.heroId === 'ziyuan');
    }
    _z(feiyueTxt, ziyuanTxt) {
      return this._isZiyuan() ? ziyuanTxt : feiyueTxt;
    }
    _itemName(id) {
      const tbl = this._isZiyuan() ? ASPECT_NAMES : WEAPON_NAMES;
      return tbl[id] || tbl.katana;
    }
    _localizePerk(p) {
      if (!p || !this._isZiyuan() || p.id.startsWith('dragon') || p.id === 'abyssBreath' || p.id === 'wingFeathers' || p.id === 'soulFlow' || p.id === 'goldenScales') return p;
      const rep = (s) => String(s || '')
        .replace(/绯月斩Ⅲ/g, '龙躯三击')
        .replace(/红月剑气/g, '紫渊龙气')
        .replace(/血樱刻印/g, '龙火烙印')
        .replace(/血樱爆裂/g, '龙火爆裂')
        .replace(/血樱印/g, '龙火印')
        .replace(/绯月忍杀/g, '紫渊噬魂')
        .replace(/忍杀/g, '噬魂')
        .replace(/绯月影分身/g, '紫渊龙魂影')
        .replace(/穿透剑气/g, '贯穿龙爪气')
        .replace(/红月居合/g, '龙阵/龙息')
        .replace(/疾雷居合/g, '紫雷龙啸')
        .replace(/居合/g, 'Q龙技')
        .replace(/绯樱飞刃/g, '追踪龙羽')
        .replace(/飞刃折返/g, '龙羽追猎')
        .replace(/空月斩/g, '空爪/飞踢')
        .replace(/红蝶刃环/g, '逆鳞震环')
        .replace(/绯红刃环/g, '紫金龙鳞震环')
        .replace(/断月重斩/g, '裂渊重击')
        .replace(/红月霸体盾/g, '紫金龙鳞盾')
        .replace(/挥刀/g, '挥爪/出掌');
      return Object.assign({}, p, {
        tag: rep(p.tag),
        title: rep(p.title),
        desc: rep(p.desc),
      });
    }
    _perkPool() {
      if (!this._isZiyuan()) return PERK_POOL;
      // 紫苑专属 6 大龙脉秘卷权重翻倍，且通用秘卷自动转为紫苑龙脉表述
      return ZIYUAN_PERKS.concat(ZIYUAN_PERKS, PERK_POOL.map((p) => this._localizePerk(p)));
    }
    setHeroPortrait(src) {
      if (!this.heroPortrait) this.heroPortrait = new Image();
      if (this.heroPortrait.getAttribute('src') === src) return;
      this.heroPortrait.src = src;
    }
    _curHeroWeaponId() {
      return (this.hooks.hero && this.hooks.hero.weapon) || 'katana';
    }

    _weaponHasAffix(id, affixId) {
      const g = this.weaponGear && this.weaponGear[id];
      return !!(g && g.affixes && g.affixes.some((a) => a.id === affixId));
    }

    spawnWeaponDrop(x, y, minRarity = 1, forcedWeaponId = null) {
      if (!this.active) return null;
      const wKeys = ['katana', 'dual', 'scythe', 'spear'];
      const weaponId = forcedWeaponId && WEAPON_NAMES[forcedWeaponId]
        ? forcedWeaponId
        : wKeys[Math.floor(Math.random() * wKeys.length)];
      const roll = Math.random();
      let rarity = clamp(minRarity, 1, 3);
      if (rarity === 1) {
        if (roll > 0.86) rarity = 3;
        else if (roll > 0.54) rarity = 2;
      } else if (rarity === 2 && roll > 0.62) {
        rarity = 3;
      }
      const tierDef = RARITY_TIERS[rarity];
      const pool = WEAPON_AFFIXES.slice().sort(() => Math.random() - 0.5);
      const affixes = pool.slice(0, rarity >= 2 ? 2 : 1);
      const { wallL, wallR, getFloorY, stage } = this._world();
      let sx = clamp(x, wallL + 64, wallR - 64);
      // Avoid dropping weapons inside toxic pools or floor spikes so players can always equip safely!
      for (const tp of (this.toxicPools || [])) {
        if (sx >= tp.x - 18 && sx <= tp.x + tp.w + 18) {
          sx = (sx < tp.x + tp.w * 0.5) ? clamp(tp.x - 36, wallL + 64, wallR - 64) : clamp(tp.x + tp.w + 36, wallL + 64, wallR - 64);
        }
      }
      for (const sp of ((stage && stage.spikes) || [])) {
        if (sx >= sp.x - 16 && sx <= sp.x + sp.w + 16) {
          sx = (sx < sp.x + sp.w * 0.5) ? clamp(sp.x - 32, wallL + 64, wallR - 64) : clamp(sp.x + sp.w + 32, wallL + 64, wallR - 64);
        }
      }
      const sy = Math.min(y, getFloorY(sx) - 18);
      const drop = {
        id: 'wd_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
        weaponId, rarity, tierDef, affixes,
        x: sx, y: sy, vx: (Math.random() - 0.5) * 90, vy: -230,
        phase: Math.random() * 6.28,
      };
      this.weaponDrops.push(drop);
      const rs = this.roomStates[this.currentRoomId];
      if (rs && rs.weaponDrops && rs.weaponDrops !== this.weaponDrops) rs.weaponDrops.push(drop);
      const wn = this._itemName(weaponId);
      this.hooks.SFX.portal();
      this.hooks.spawnBurst(sx, sy - 16, 22, tierDef.col, '#fff5e0', 220, -110);
      this.hooks.spawnPopup(sx, sy - 64, (this._isZiyuan() ? '🐉 凝炼【' : '⚔ 掉落【') + tierDef.name + tierDef.tag + '】' + wn.short + '!', tierDef.col, true);
      return drop;
    }

    hasDuo(id) {
      return !!(this.activeDuos && this.activeDuos.some((d) => d.id === id));
    }

    _unlockDuo(duo) {
      if (!duo || this.hasDuo(duo.id)) return false;
      if (!this.activeDuos) this.activeDuos = [];
      this.activeDuos.push(duo);
      this.hooks.SFX.bell(); this.hooks.SFX.portal();
      this.hooks.triggerShake(10);
      const { hero, shockwaves, spawnBurst, spawnPopup } = this.hooks;
      shockwaves.push({ x: hero.x, y: hero.y - 64, r: 14, maxR: 185, col: duo.col, life: 0.40, max: 0.40 });
      spawnBurst(hero.x, hero.y - 64, 38, duo.col, '#fff9de', 310, -120);
      spawnPopup(hero.x, hero.y - 156, '✦ ' + duo.icon + ' ' + duo.title + ' 觉醒!!', duo.col, true);
      this.triggerMilestone('✦ ' + duo.icon + ' ' + duo.title + '!', duo.desc, duo.col);
      return true;
    }

    _checkDuoResonance() {
      if (!this.activeRelic) return;
      const relId = this.activeRelic.id;
      const g = this.getWeaponGear(this._curHeroWeaponId());
      const afIds = new Set((g.affixes || []).map((a) => a.id));
      for (const duo of DUO_BLESSINGS) {
        if (this.hasDuo(duo.id)) continue;
        if (duo.pairs.some(([r, af]) => r === relId && afIds.has(af))) {
          this._unlockDuo(duo);
          break;
        }
      }
    }

    _openForgePicker(it) {
      const wId = this._curHeroWeaponId();
      const wn = this._itemName(wId);
      const g = this.getWeaponGear(wId);
      const upgCosts = [18, 28, 42];
      const nextTier = g.rarity < 3 ? RARITY_TIERS[g.rarity + 1] : null;
      const upgCost = g.rarity < 3 ? upgCosts[g.rarity] : 32;
      const relId = this.activeRelic ? this.activeRelic.id : null;
      let candDuo = DUO_BLESSINGS.find((d) => !this.hasDuo(d.id) && relId && d.pairs.some(([r]) => r === relId));
      if (!candDuo) candDuo = DUO_BLESSINGS.find((d) => !this.hasDuo(d.id));
      const opts = [
        nextTier ? {
          id: 'forge_upgrade', cost: upgCost, col: nextTier.col,
          tag: '🔨 淬火升阶 · 💠 ' + upgCost + ' 月魄（持有 ' + this.cells + '）',
          title: wn.short + ' 升阶至【' + nextTier.name + nextTier.tag + '】',
          desc: '基础伤害升至 +' + Math.round((nextTier.mult - 1) * 100) + '%，并锻入全新强力随机词条！',
        } : {
          id: 'forge_masterwork', cost: 32, col: '#ffd452',
          tag: '🔨 传说精铸 · 💠 32 月魄（持有 ' + this.cells + '）',
          title: '红月传世精铸（全伤 +12%）',
          desc: wn.short + '已达传说极境，再行精铸可令全武器伤害永久额外 +12%！',
        },
        {
          id: 'forge_reforge', cost: 14, col: '#68d8ff',
          tag: '🔥 重铸词条 · 💠 14 月魄（持有 ' + this.cells + '）',
          title: '重洗 ' + wn.short + ' 全部随机词条',
          desc: '当前词条：' + (g.affixes.length ? g.affixes.map((a) => a.short).join(' · ') : '无词条') + ' → 重铸新词条并触发元素共鸣！',
        },
        candDuo ? {
          id: 'forge_duo_' + candDuo.id, cost: 26, col: candDuo.col, duo: candDuo,
          tag: '✦ 双重祝福觉醒 · 💠 26 月魄（持有 ' + this.cells + '）',
          title: candDuo.icon + ' 觉醒【' + candDuo.short + '】',
          desc: candDuo.desc,
        } : {
          id: 'forge_keen', cost: 24, col: '#ff5274',
          tag: '⚔ 极意淬锋 · 💠 24 月魄（持有 ' + this.cells + '）',
          title: '全伤 +10% & 暴击率 +12%',
          desc: '所有双重祝福已觉醒！以炉火淬炼刃锋，永久强化斩击威力与暴击！',
        },
      ];
      this.scrollPending = true;
      this.forgeOpen = it;
      this.currentChoices = opts;
      this.hooks.onScrollChoice(opts, {
        kicker: this._z('🔥 朱汐锻刀炉 · 当前手持【', '🔥 紫渊淬龙炉 · 当前共鸣【') + g.tierDef.name + g.tierDef.tag + '】' + wn.name,
        title: this._z('以月魄引燃炉火：淬火升阶、重洗词条或觉醒双重祝福', '以月魄引燃龙焰：淬炼龙躯、重洗灵纹或觉醒双重祝福'),
      });
    }

    // ==================== Start / Multi-Chapter Metroidvania World Persistence ====================
    startArena(roomId = null) {
      const w = this._worldDef();
      const fallbackStart = (w && w.startRoom) || 'r1_gate';
      const targetId = (roomId && w && w.rooms && w.rooms[roomId]) ? roomId : fallbackStart;
      this.active = true;
      this.dead = false;
      this.victory = false;
      this.scrollPending = false;
      this.currentChoices = null;
      this.mapOpen = false;
      this.paused = false;
      this.shopOpen = false;
      this.relicOpen = false;
      this.forgeOpen = null;
      this.activeRelic = null;
      this.activeDuos = [];
      this.duoStormCd = 0;
      this.hellbloodStacks = 0;
      this.relicHitCnt = 0;
      this.unlockedPerks = [];
      this.milestoneT = 0;
      this.milestoneText = '';
      this.milestoneSub = '';
      this.milestoneCol = '#ffe38a';
      this.comboMilestones = {};
      this.runTime = 0;
      this.maxCombo = 0;
      this.kills = 0;
      this.noHitStreak = 0;
      this.noHitBounties = 0;
      this.cells = 0;
      this.rankScore = 0;
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.parryRiposteT = 0;
      this.iaiCD = 0;
      this.grappleCD = 0;
      this.kunaiCharges = 3;
      this.kunaiMax = 3;
      this.kunaiRegenT = 0;
      this.talismanCD = 0;
      if (this._isZiyuan()) {
        const h = this.hooks.hero;
        h.dragonForm = false;
        h.dragonGauge = 35;
        h.dragonCD = 0;
        h.dragonInvulnT = 0;
        h.gliding = false;
        if (this.hooks.rig && this.hooks.rig.setDragonForm) this.hooks.rig.setDragonForm(false, false);
        this.setHeroPortrait('./assets/ziyuan-human-portrait.png?v=2d56');
      }
      this.shieldT = 0;
      this.sealsBroken = 0;
      this.curseKillsLeft = 0;
      this.doorEdgeLockT = 0.4;
      this.activeSeal = null;
      this.clearedArenas = {};
      this.clearedRooms = {};
      this.roomStates = {};
      this.visitedRooms = {};
      this.bossRef = null;
      this.eliteRef = null;
      this.orbs = [];
      this.pickups = [];
      this.weaponDrops = [];
      this.weaponGear = this._freshWeaponGear();
      this.corpses = [];
      this.delayedFx = [];
      this.hooks.projectiles.length = 0;
      this.stats = this._freshStats();

      this.enterRoom(targetId, null, true);

      if ((this.meta.startScroll || 0) >= 1) {
        const curPool = this._perkPool();
      const free = curPool[Math.floor(Math.random() * curPool.length)];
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
      this.mapOpen = false;
      this.shopOpen = false;
      this.activeSeal = null;
      this.enemies = [];
      this.orbs = [];
      this.pickups = [];
      this.weaponDrops = [];
      this.crates = [];
      this.pots = [];
      this.pendulums = [];
      this.pressureTraps = [];
      this.toxicPools = [];
      this.braziers = [];
      this.hangingBraziers = [];
      this.hangingBells = [];
      this.slamFloors = [];
      this.pogoBells = [];
      this.benchSit = null;
      this.interactables = [];
      this.secretWalls = [];
      this.gates = [];
      this.levers = [];
      this.teleporters = [];
      this.shops = [];
      this.doors = [];
      this.grappleAnchors = [];
      this.lockTarget = null;
      this.corpses = [];
      this.delayedFx = [];
      this.bossRef = null;
      this.eliteRef = null;
      this.slowMoT = 0;
      this.hooks.onScrollChoice(null);
      if (this.hooks.onVictory) this.hooks.onVictory(null);
    }

    _createRoomState(room) {
      const bc = this._curBcTier();
      const sealBossMult = Math.max(0.76, 1 - this.sealsBroken * 0.12);
      // 4-Tier Progressive Difficulty Escalation Curve (Early rooms tight & fair -> Deep rooms fierce & tactical!)
      const tierTable = {
        1: { hp: 0.90, dmg: 0.88, cell: 1.00 },
        2: { hp: 1.08, dmg: 1.04, cell: 1.08 },
        3: { hp: 1.26, dmg: 1.18, cell: 1.28 },
        4: { hp: 1.44, dmg: 1.28, cell: 1.50 },
      };
      const ts = tierTable[room.tier || 2] || tierTable[2];
      const enemies = (room.spawns || []).map((sp, i) => {
        const tpl = ENEMY_TEMPLATES[sp.type] || ENEMY_TEMPLATES.palaceRonin;
        const affix = sp.affix || null;
        const tHp = tpl.boss ? 1.0 : ts.hp;
        const tDmg = tpl.boss ? 1.0 : ts.dmg;
        const maxHp = Math.round(tpl.maxHp * bc.hpMult * tHp * (tpl.boss ? sealBossMult : 1) * (affix ? 1.45 : 1));
        return {
          id: room.id + '_e_' + i + '_' + sp.type,
          type: sp.type, name: tpl.name, tpl, affix,
          x: sp.x, y: sp.y, homeY: sp.y, vx: 0, vy: 0, grounded: !tpl.float,
          facing: -1, w: tpl.w, h: tpl.h,
          hp: maxHp, maxHp,
          dmg: Math.round(tpl.dmg * bc.dmgMult * tDmg * (affix ? 1.15 : 1)),
          speed: tpl.speed, patrolSpd: tpl.patrolSpd, range: tpl.range,
          cells: Math.max(2, Math.round((tpl.cells + (affix ? 10 : 0)) * bc.cellMult * ts.cell)),
          poise: tpl.poise + (affix ? 1 : 0), poiseMax: tpl.poise + (affix ? 1 : 0),
          elite: tpl.elite, boss: tpl.boss, brotherBoss: !!tpl.brotherBoss, ch2Kind: tpl.ch2Kind || null, ranged: !!tpl.ranged, hound: !!tpl.hound,
          ninja: !!tpl.ninja, golem: !!tpl.golem, wraith: !!tpl.wraith, frontShield: !!tpl.frontShield,
          kamikaze: !!tpl.kamikaze, tengu: !!tpl.tengu, maiden: !!tpl.maiden, float: !!tpl.float,
          pyro: !!tpl.pyro, warden: !!tpl.warden, dancer: !!tpl.dancer, toad: !!tpl.toad,
          canGuard: !!tpl.canGuard, hyperArmor: !!tpl.hyperArmor,
          blinkCd: 1.2 + (i % 3) * 0.5, shieldBrokenT: 0, spellStep: i % 2,
          hookCd: 1.4 + (i % 2) * 0.6, mirrorCd: 1.8 + (i % 2) * 0.7, toadStep: i % 2,
          shieldTargets: [], shieldedByMaiden: false, pendulumHitCd: 0,
          affixCd: 1.6 + (i % 2) * 0.7, affixWarnT: 0, flameTrailCd: 0.25,
          kawarimiLeft: tpl.ninja ? 1 : 0, howlUsed: false, enrageT: 0, backflipCd: 0, toxicCd: 0,
          pMin: sp.pMin, pMax: sp.pMax, zone: room.id, arenaId: sp.arenaId || null,
          alerted: false, alertFlash: 0,
          state: 'patrol', stT: 0, cd: 0.30 + (i % 3) * 0.16,
          moveKind: 'normal', comboLeft: 0, iaiChain: 0, arrowsLeft: 0, phase: 1,
          ultUsed: false, ultCd: 0, ultLines: null, poiseRegenT: 0, deflectHits: 0,
          iaiY: sp.y - 72, iaiStartX: sp.x, iaiEndX: sp.x,
          hitDealt: false, flash: 0, guardCd: 0, walkPh: i * 1.3,
          windupDur: tpl.windup, strikeDur: tpl.strike, recoverDur: tpl.recover,
          slashArcT: 0, dead: false,
        };
      });
      return {
        braziers: (room.braziers || []).map((b) => ({ x: b.x, y: b.y, alive: true })),
        hangingBraziers: (room.hangingBraziers || []).map((hb) => ({ x: hb.x, y: hb.y, chainTop: hb.chainTop || 60, vy: 0, state: 'hanging' })),
        hangingBells: (room.hangingBells || []).map((hb) => ({ x: hb.x, y: hb.y, chainTop: hb.chainTop || 40, vy: 0, state: 'hanging' })),
        slamFloors: (room.slamFloors || []).map((sf) => Object.assign({ broken: false }, sf)),
        pogoBells: (room.pogoBells || []).map((pb) => Object.assign({ swing: 0, glowT: 0, cd: 0 }, pb)),
        crates: (room.crates || []).map((c) => ({ x: c.x, y: c.y, drop: c.drop, alive: true })),
        pots: (room.pots || []).map((p) => ({ x: p.x, y: p.y, alive: true })),
        pendulums: (room.pendulums || []).map((pd) => Object.assign({ ang: 0, tipX: pd.x, tipY: pd.y + pd.len, heroCd: 0 }, pd)),
        pressureTraps: (room.pressureTraps || []).map((pt) => Object.assign({ cd: 0, pressT: 0 }, pt)),
        toxicPools: (room.toxicPools || []).map((tp) => Object.assign({}, tp)),
        interactables: (room.interactables || []).map((it) => Object.assign({ used: false }, it)),
        secretWalls: (room.secretWalls || []).map((sw) => Object.assign({ alive: true, flash: 0 }, sw)),
        gates: (room.gates || []).map((g) => Object.assign({ open: false, openFrac: 0 }, g)),
        levers: (room.levers || []).map((lv) => Object.assign({ pulled: false }, lv)),
        teleporters: (room.teleporters || []).map((tp) => Object.assign({}, tp)),
        shops: (room.shops || []).map((sh) => Object.assign({}, sh)),
        doors: (room.doors || []).map((d) => Object.assign({}, d)),
        grappleAnchors: (room.grappleAnchors || []).map((ga) => Object.assign({}, ga)),
        weaponDrops: [],
        enemies,
      };
    }

    enterRoom(roomId, entryDoorId = null, silent = false) {
      const w = this._worldDef();
      const room = w && w.rooms && w.rooms[roomId];
      if (!room) return false;
      this.currentRoomId = room.id;
      this.currentZoneId = room.id;
      this.visitedRooms[room.id] = true;
      if (!this.roomStates[room.id]) {
        this.roomStates[room.id] = this._createRoomState(room);
      }
      const rs = this.roomStates[room.id];
      this.braziers = rs.braziers;
      this.hangingBraziers = rs.hangingBraziers || [];
      this.hangingBells = rs.hangingBells || [];
      this.slamFloors = rs.slamFloors || [];
      this.pogoBells = rs.pogoBells || [];
      this.benchSit = null;
      this.crates = rs.crates;
      this.pots = rs.pots || [];
      this.pendulums = rs.pendulums || [];
      this.pressureTraps = rs.pressureTraps || [];
      this.toxicPools = rs.toxicPools || [];
      this.interactables = rs.interactables;
      this.secretWalls = rs.secretWalls;
      this.gates = rs.gates;
      this.levers = rs.levers;
      this.teleporters = rs.teleporters;
      this.shops = rs.shops;
      this.doors = rs.doors;
      this.grappleAnchors = rs.grappleAnchors;
      this.weaponDrops = rs.weaponDrops || (rs.weaponDrops = []);
      this.enemies = rs.enemies;
      this.bossRef = this.enemies.find((e) => e.boss) || null;
      this.eliteRef = this.enemies.find((e) => e.elite && !e.boss) || null;

      this.activeSeal = null;
      this.orbs = [];
      this.pickups = [];
      this.corpses = [];
      this.delayedFx = [];
      this.hooks.projectiles.length = 0;
      this.doorEdgeLockT = 0.55;

      const { hero } = this.hooks;
      let sx = Math.min(room.worldW - 140, 260);
      let sy = room.getFloorY ? room.getFloorY(sx) : room.baseFloorY;
      let face = 1;
      if (entryDoorId) {
        const d = rs.doors.find((x) => x.id === entryDoorId);
        if (d) {
          if (d.dir === 'left') { sx = d.x + 82; sy = d.y; face = 1; }
          else if (d.dir === 'right') { sx = d.x - 82; sy = d.y; face = -1; }
          else { sx = d.x; sy = d.y; }
        }
      } else if (room.teleporters && room.teleporters.length) {
        sx = room.teleporters[0].x; sy = room.teleporters[0].y;
      } else if (rs.doors.length) {
        const d0 = rs.doors[0];
        sx = d0.dir === 'left' ? d0.x + 110 : (d0.dir === 'right' ? d0.x - 110 : d0.x);
        sy = d0.y;
      }
      hero.x = clamp(sx, 70, room.worldW - 70);
      hero.y = sy;
      hero.vx = 0; hero.vy = 0; hero.grounded = true; hero.facing = face;
      hero.grapple = null;

      if (this.hooks.onRoomChange) this.hooks.onRoomChange(room, silent);
      if (!silent) this.hooks.SFX.portal();
      return true;
    }

    teleportToZone(zoneOrRoomId, silent = false) {
      const alias = { gate: 'r1_gate', attic: 'r4_bamboo', cellar: 'r5_cellar', catacomb: 'r7_abyss', elite: 'r9_elite', boss: 'r10_boss' };
      const rid = alias[zoneOrRoomId] || zoneOrRoomId;
      this.enterRoom(rid, null, silent);
    }

    toggleWorldMap(force) {
      if (!this.active || this.dead || this.victory) return false;
      if (this.paused) this.paused = false;
      this.mapOpen = typeof force === 'boolean' ? force : !this.mapOpen;
      if (this.mapOpen) this.hooks.SFX.sheath();
      return this.mapOpen;
    }

    togglePause(force) {
      if (!this.active || this.dead || this.victory || this.scrollPending) return false;
      if (this.mapOpen) { this.mapOpen = false; return false; }
      this.paused = typeof force === 'boolean' ? force : !this.paused;
      this.hooks.SFX.sheath();
      return this.paused;
    }

    handlePauseClick(cx, cy, W, H) {
      if (!this.paused) return false;
      const bw = 540, bh = 336, ox = (W - bw) * 0.5, oy = (H - bh) * 0.5;
      const btnY = oy + bh - 56, btnH = 36, btnW = 152, gap = 14;
      const startX = ox + (bw - (btnW * 3 + gap * 2)) * 0.5;
      if (cy >= btnY && cy <= btnY + btnH) {
        if (cx >= startX && cx <= startX + btnW) { this.paused = false; this.hooks.SFX.sheath(); return true; }
        if (cx >= startX + btnW + gap && cx <= startX + btnW * 2 + gap) { this.paused = false; this.mapOpen = true; this.hooks.SFX.sheath(); return true; }
        if (cx >= startX + (btnW + gap) * 2 && cx <= startX + btnW * 3 + gap * 2) { this.paused = false; this.startArena('r1_gate'); return true; }
      }
      if (cx < ox || cx > ox + bw || cy < oy || cy > oy + bh) { this.paused = false; return true; }
      return true;
    }

    triggerMilestone(title, sub, col = '#ffe38a') {
      this.milestoneText = title;
      this.milestoneSub = sub || '';
      this.milestoneCol = col;
      this.milestoneT = 2.6;
    }

    _openScrollPicker() {
      const pool = [];
      const bySchool = { r: [], p: [], g: [] };
      const curPool = this._perkPool();
      for (const sc of curPool) {
        if (bySchool[sc.school]) bySchool[sc.school].push(sc);
      }
      for (const k of ['r', 'p', 'g']) {
        const arr = bySchool[k];
        if (arr && arr.length) pool.push(arr[Math.floor(Math.random() * arr.length)]);
      }
      while (pool.length < 3 && curPool.length > pool.length) {
        const cand = curPool[Math.floor(Math.random() * curPool.length)];
        if (!pool.includes(cand)) pool.push(cand);
      }
      this.scrollPending = true;
      this.relicOpen = false;
      this.shopOpen = false;
      this.eventOpen = null;
      this.currentChoices = pool;
      this.hooks.onScrollChoice(pool, { kicker: '📜 血月赐福 · 秘卷择一', title: '择一枚红月秘卷强化战力' });
    }

    _openRelicPicker() {
      const allRelics = [
        { id: 'relic_flame', short: '业火', icon: '🔥', tag: '🔥 火焰流派圣物 · 开局赐福', title: '业火灼刃', col: '#ff6432',
          desc: '所有斩击点燃敌人 3 秒持续真伤；攻击燃烧目标额外 +20% 爆燃增伤！' },
        { id: 'relic_thunder', short: '鸣雷', icon: '⚡', tag: '⚡ 雷电流派圣物 · 开局赐福', title: '鸣雷连锁', col: '#58d4ff',
          desc: '每第 3 次命中或暴击自动劈出连锁天雷弧，弹射周边 2 名敌人并削减架势！' },
        { id: 'relic_frost', short: '霜月', icon: '❄️', tag: '❄️ 冰霜流派圣物 · 开局赐福', title: '霜月凝寒', col: '#86f2ff',
          desc: '重击、苦无与奥义冰缓敌人 45%；攻击霜冻目标触发 1.55× 碎冰重击！' },
        { id: 'relic_blood', short: '绯血', icon: '🩸', tag: '🩸 狂战流派圣物 · 开局赐福', title: '绯血狂宴', col: '#ff3868',
          desc: '每次斩杀回复 +8 HP；生命低于 50% 时激活狂宴，全伤 +24% 且攻速 +14%！' },
      ];
      // Shuffle & offer 3 distinct starter relics
      const pool = allRelics.sort(() => Math.random() - 0.5).slice(0, 3);
      this.scrollPending = true;
      this.relicOpen = true;
      this.currentChoices = pool;
      this.hooks.onScrollChoice(pool, { kicker: '⛩ 开局红月圣物 · 流派择一', title: '择一枚红月圣物定调本局流派' });
    }

    handleMapClick(cx, cy, W, H) {
      if (!this.mapOpen) return false;
      const w = this._worldDef();
      if (!w) return false;
      const boxW = 720, boxH = 420, ox = (W - boxW) * 0.5, oy = (H - boxH) * 0.5;
      // Top-right explicit close button on World Map modal
      if (cx >= ox + boxW - 108 && cx <= ox + boxW - 16 && cy >= oy + 14 && cy <= oy + 42) {
        this.mapOpen = false;
        return true;
      }
      if (cx < ox || cx > ox + boxW || cy < oy || cy > oy + boxH) {
        this.mapOpen = false;
        return true;
      }
      const cellW = 124, cellH = 68, gx0 = ox + 64, gy0 = oy + 84;
      for (const r of w.roomList) {
        const rx = gx0 + r.gridX * cellW, ry = gy0 + r.gridY * cellH, rw = 104, rh = 48;
        if (cx >= rx && cx <= rx + rw && cy >= ry && cy <= ry + rh) {
          const rs = this.roomStates[r.id];
          const hasActiveTp = rs && rs.teleporters && rs.teleporters.some((t) => t.activated);
          if (r.id === this.currentRoomId) { this.mapOpen = false; return true; }
          if (hasActiveTp || this.visitedRooms[r.id]) {
            this.mapOpen = false;
            this.enterRoom(r.id, null, false);
            this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 126, '💠 传送至 · ' + r.name, '#7ae8ff', true);
            return true;
          }
          this.hooks.SFX.hurt();
          return true;
        }
      }
      return true;
    }

    _openShopPicker() {
      const opts = [
        { id: 'shop_heal',   school: 'g', tag: '🛒 行商补给 · 💠 10 月魄', title: '补满血瓶 & 恢复 45% 生命', col: '#4ee69a', cost: 10,
          desc: '当前持有 💠 ' + this.cells + ' 月魄 · 立即回血 45% 并补满朱汐血瓶' },
        { id: 'shop_forge',  school: 'r', tag: this._z('🛒 行商淬刃 · 💠 15 月魄', '🛒 行商淬体 · 💠 15 月魄'), title: this._z('绯月淬火（全伤 +18%）', '紫渊龙髓（全伤 +18%）'), col: this._z('#ff4d6a', '#c458ff'), cost: 15,
          desc: '当前持有 💠 ' + this.cells + ' 月魄 · ' + this._z('本局所有斩击/苦无/爆符永久增伤 +18%', '本局所有体术/龙爪/龙牙/龙雷永久增伤 +18%') },
        { id: 'shop_kunai',  school: 'p', tag: this._z('🛒 忍具扩充 · 💠 16 月魄', '🛒 龙牙扩容 · 💠 16 月魄'), title: this._z('苦无袋扩容 +1 & 血上限 +25', '龙牙上限 +1 & 血上限 +25'), col: '#c468ff', cost: 16,
          desc: '当前持有 💠 ' + this.cells + ' 月魄 · ' + this._z('苦无上限 +1 且最大生命 +25 并回血', '龙牙上限 +1 且最大生命 +25 并回血') },
      ];
      this.scrollPending = true;
      this.shopOpen = true;
      this.currentChoices = opts;
      this.hooks.onScrollChoice(opts, { kicker: '🏮 朱汐月魄行商 · 局内补给', title: '狐面行商：以月魄换取克敌之物' });
    }

    // ==================== Solid Metroidvania Blockers (Closed Gates & Unbroken Secret Walls) ====================
    getSolidBlockers() {
      const list = [];
      for (const sw of this.secretWalls) {
        if (sw.alive) list.push({ x: sw.x - sw.w * 0.5, y: sw.y - sw.h, w: sw.w, h: sw.h, kind: 'wall' });
      }
      for (const g of this.gates) {
        if (g.openFrac < 0.85) {
          const curH = g.h * (1 - g.openFrac);
          list.push({ x: g.x - g.w * 0.5, y: g.y - g.h, w: g.w, h: curH, kind: 'gate' });
        }
      }
      return list;
    }

    _pullLever(lv) {
      if (!lv || lv.pulled) return;
      lv.pulled = true;
      const { SFX, spawnBurst, spawnPopup, triggerShake } = this.hooks;
      SFX.bell(); SFX.explode();
      triggerShake(9);
      spawnBurst(lv.x, lv.y - 26, 26, '#ffe38a', '#ff5474', 220, -100);
      const gate = this.gates.find((g) => g.id === lv.gateId);
      if (gate) {
        gate.open = true;
        spawnPopup(lv.x, lv.y - 76, '⚙ 机关触发 · ' + gate.label + '已开启!', '#ffe38a', true);
      } else {
        spawnPopup(lv.x, lv.y - 76, '⚙ 机关已启动!', '#ffe38a', true);
      }
    }

    // ==================== Sekiro Grapple Target Finder, Crimson Kunai & Nine-Sols Talisman! ====================
    findBestGrappleTarget(hero, preferUp = false) {
      if (!this.active || this.dead) return null;
      const hx = hero.x, hy = hero.y - 72;
      let best = null, bestScore = 1e9;
      for (const ga of this.grappleAnchors) {
        const dx = ga.x - hx, dy = ga.y - hy;
        const dist = Math.hypot(dx, dy);
        if (dist < 42 || dist > 450) continue;
        const inFront = (dx * hero.facing) >= -65;
        const score = dist * (inFront ? 0.85 : 1.38) * (preferUp && dy < -30 ? 0.72 : 1.0);
        if (score < bestScore) { bestScore = score; best = { kind: 'anchor', x: ga.x, y: ga.y, ref: ga }; }
      }
      for (const e of this.enemies) {
        if (e.dead || e.state === 'ninjaVanish') continue;
        const ex = e.x, ey = e.y - e.h * 0.56;
        const dx = ex - hx, dy = ey - hy;
        const dist = Math.hypot(dx, dy);
        if (dist < 68 || dist > 430) continue;
        const inFront = (dx * hero.facing) >= -40;
        const score = dist * (inFront ? 0.80 : 1.48) * (preferUp ? 1.15 : 0.96);
        if (score < bestScore) { bestScore = score; best = { kind: 'enemy', x: ex, y: ey, ref: e }; }
      }
      return best;
    }

    onGrappleArriveEnemy(e) {
      if (!e || e.dead) return;
      const { hero, SFX, spawnBurst, spawnPopup, shockwaves, triggerShake } = this.hooks;
      e.alerted = true;
      const dmg = Math.round(28 * this.stats.dmgMult);
      e.hp -= dmg; e.flash = 1.0; e.hitJitter = 0.85;
      if (!e.boss && !e.hyperArmor) {
        e.state = 'hurt'; e.stT = 0.34;
        if (!hero.grounded) { e.vy = -210; e.grounded = false; }
      }
      hero.comboCount++; hero.comboFade = 3.2; this.rankScore += 14;
      SFX.hit(false); triggerShake(5.5);
      shockwaves.push({ x: e.x, y: e.y - e.h * 0.55, r: 8, maxR: 62, col: '#ff5274', life: 0.20, max: 0.20 });
      spawnBurst(e.x, e.y - e.h * 0.55, 16, this._z('#ff4d6a', '#c452ff'), '#ffe38a', 230, -60);
      spawnPopup(e.x, e.y - e.h - 16, dmg + this._z(' 忍丝突袭!', ' 龙索突袭!'), '#ffe38a', false);
      if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.55) this._triggerBossPhase2(e);
      if (e.hp <= 0) this._killEnemy(e, hero.facing, false);
    }

    throwHeroKunai() {
      if (!this.active || this.dead || this.scrollPending) return false;
      if (this.kunaiCharges <= 0) {
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 120, this._z('苦无充能中', '龙牙聚能中'), '#b9a3ae', false);
        return false;
      }
      this.kunaiCharges--;
      const { hero, SFX, spawnBurst } = this.hooks;
      const ox = hero.x + hero.facing * 26, oy = hero.y - 76;
      let baseAng = hero.facing > 0 ? 0 : Math.PI;
      const tgt = this._nearestEnemy(ox + hero.facing * 140, oy, 380);
      if (tgt && Math.sign(tgt.x - hero.x) === hero.facing) {
        const a = Math.atan2((tgt.y - tgt.h * 0.55) - oy, tgt.x - ox);
        const diff = Math.atan2(Math.sin(a - baseAng), Math.cos(a - baseAng));
        if (Math.abs(diff) < 0.65) baseAng = a;
      }
      const dmg = Math.round(24 * this.stats.dmgMult);
      for (const sp of [-0.14, 0, 0.14]) {
        const a = baseAng + sp;
        this.delayedFx.push({
          kind: 'heroKunai', x: ox, y: oy, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780,
          t: 0.72, max: 0.72, dmg, facing: hero.facing, hitIds: new Set(),
        });
      }
      SFX.slash(false);
      spawnBurst(ox, oy, 8, '#ff4d6a', '#ffe38a', 170, -25, baseAng);
      return true;
    }

    triggerTalisman() {
      if (!this.active || this.dead || this.scrollPending) return false;
      const { hero, SFX, spawnBurst, spawnPopup, shockwaves, triggerShake } = this.hooks;
      const activeTals = this.delayedFx.filter((fx) => fx.kind === 'heroTalisman');
      if (activeTals.length > 0) {
        for (const tal of activeTals) tal.t = 0;
        this._detonateTalismans();
        return true;
      }
      if (this.talismanCD > 0) {
        spawnPopup(hero.x, hero.y - 122, this._z('起爆符冷却 ', '龙雷冷却 ') + this.talismanCD.toFixed(1) + 's', '#b9a3ae', false);
        return false;
      }
      this.talismanCD = 5.2;
      let target = null, bestD = 265;
      for (const e of this.enemies) {
        if (e.dead || e.state === 'ninjaVanish') continue;
        const dx = e.x - hero.x, dy = (e.y - e.h * 0.55) - (hero.y - 72);
        const d = Math.hypot(dx, dy);
        if (dx * hero.facing >= -35 && d < bestD) { bestD = d; target = e; }
      }
      const fxX = target ? target.x : clamp(hero.x + hero.facing * 120, this._world().wallL + 36, this._world().wallR - 36);
      const fxY = target ? (target.y - target.h * 0.56) : (this._world().getFloorY(fxX) - 24);
      this.delayedFx.push({
        kind: 'heroTalisman', target, x: fxX, y: fxY, t: 1.85, max: 1.85,
        dmg: Math.round(92 * this.stats.dmgMult),
      });
      SFX.sheath();
      triggerShake(4.5);
      shockwaves.push({ x: fxX, y: fxY, r: 6, maxR: 54, col: '#ff4268', life: 0.22, max: 0.22 });
      spawnBurst(fxX, fxY, 14, '#ff4268', '#ffe38a', 190, -40);
      spawnPopup(fxX, fxY - 46, this._z('🧧 贴附起爆符! 再按 I 主动引爆!', '⚡ 种下紫渊龙雷! 再按 I 主动引爆!'), this._z('#ff8da4', '#e8a8ff'), true);
      return true;
    }

    _detonateTalismans() {
      const { hero, SFX, spawnBurst, spawnPopup, shockwaves, triggerShake, triggerZoomPunch, triggerImpactFrame } = this.hooks;
      let any = false;
      for (let i = this.delayedFx.length - 1; i >= 0; i--) {
        const fx = this.delayedFx[i];
        if (fx.kind !== 'heroTalisman' || fx.t > 0) continue;
        any = true;
        this.delayedFx.splice(i, 1);
        SFX.explode(); SFX.hit(true);
        triggerShake(13); triggerZoomPunch(0.09); triggerImpactFrame('crimson', 0.065);
        shockwaves.push({ x: fx.x, y: fx.y, r: 12, maxR: 168, col: '#ff2b52', life: 0.34, max: 0.34 });
        shockwaves.push({ x: fx.x, y: fx.y, r: 8, maxR: 112, col: '#ffe38a', life: 0.26, max: 0.26 });
        spawnBurst(fx.x, fx.y, 38, '#ff3458', '#ffe38a', 340, -110);
        spawnPopup(fx.x, fx.y - 54, this._z('💥 血樱起爆 · 破防爆裂!', '⚡ 紫渊龙雷 · 破防爆裂!'), this._z('#ffe38a', '#f0a8ff'), true);
        for (const e of this.enemies) {
          if (e.dead) continue;
          if (Math.hypot(e.x - fx.x, (e.y - e.h * 0.5) - fx.y) < 168) {
            if (e.frontShield) { e.shieldBrokenT = 4.2; }
            if (!e.boss) { e.state = 'stun'; e.stT = 1.8; e.poise = 0; }
            else { e.poise = Math.max(0, e.poise - 3); }
            this._damageEnemyDirect(e, fx.dmg, true, e.x >= fx.x ? 1 : -1, this._z('爆符!', '龙雷!'));
          }
        }
        for (const sw of this.secretWalls) {
          if (sw.alive && Math.hypot(sw.x - fx.x, (sw.y - sw.h * 0.5) - fx.y) < 150) this._hitSecretWall(sw, 2);
        }
        for (const br of this.braziers) {
          if (br.alive && Math.hypot(br.x - fx.x, br.y - fx.y) < 150) this._detonateBrazier(br);
        }
      }
      if (any) { hero.comboCount += 2; hero.comboFade = 3.2; this.rankScore += 28; }
    }

    _hitSecretWall(sw, amt = 1) {
      if (!sw || !sw.alive) return;
      sw.hp -= amt; sw.flash = 1.0;
      const { SFX, spawnBurst, spawnPopup, triggerShake, shockwaves } = this.hooks;
      SFX.hit(false); triggerShake(6);
      spawnBurst(sw.x, sw.y - sw.h * 0.5, 16, sw.style === 'wood' ? '#9e5438' : '#7a6e88', '#ffe38a', 210, -80);
      if (sw.hp <= 0) {
        sw.alive = false;
        SFX.explode(); SFX.portal();
        triggerShake(11);
        shockwaves.push({ x: sw.x, y: sw.y - sw.h * 0.5, r: 10, maxR: 110, col: '#ffe38a', life: 0.28, max: 0.28 });
        spawnBurst(sw.x, sw.y - sw.h * 0.5, 34, '#c468ff', '#ffe38a', 280, -110);
        spawnPopup(sw.x, sw.y - sw.h - 14, '💎 发现隐藏秘室!', '#ffe38a', true);
      } else {
        spawnPopup(sw.x, sw.y - sw.h - 8, '裂纹松动!', '#f0d8a8', false);
      }
    }

    // ==================== Interactive Doors, Shops, Levers, Shrines, Chests, Seals & Teleporters ====================
    tryInteract() {
      if (!this.active || this.dead || this.scrollPending) return false;
      const { hero, SFX, spawnBurst, spawnPopup, shockwaves, triggerShake } = this.hooks;
      // Equip nearby Roguelike Weapon Drop first!
      for (let i = this.weaponDrops.length - 1; i >= 0; i--) {
        const wd = this.weaponDrops[i];
        if (Math.abs(hero.x - wd.x) < 76 && Math.abs(hero.y - wd.y) < 92) {
          this.weaponDrops.splice(i, 1);
          this.weaponGear[wd.weaponId] = { rarity: wd.rarity, mult: wd.tierDef.mult, affixes: wd.affixes };
          if (this.hooks.switchWeapon) this.hooks.switchWeapon(wd.weaponId);
          SFX.portal(); SFX.sheath(); triggerShake(7);
          const wn = this._itemName(wd.weaponId);
          shockwaves.push({ x: hero.x, y: hero.y - 54, r: 10, maxR: 118, col: wd.tierDef.col, life: 0.30, max: 0.30 });
          spawnBurst(hero.x, hero.y - 58, 30, wd.tierDef.col, '#fff9e6', 260, -100);
          const afStr = wd.affixes.map((a) => a.short).join(' · ');
          spawnPopup(hero.x, hero.y - 140, (this._isZiyuan() ? '🐉 龙躯淬炼【' : '⚔ 装备【') + wd.tierDef.name + wd.tierDef.tag + '】' + wn.short + '!', wd.tierDef.col, true);
          this.triggerMilestone((this._isZiyuan() ? '🐉 龙魂共鸣 · 【' : '⚔ 神兵入鞘 · 【') + wd.tierDef.name + wd.tierDef.tag + '】' + wn.name, afStr, wd.tierDef.col);
          this._checkDuoResonance();
          return true;
        }
      }
      if (!this.activeSeal) {
        for (const d of this.doors) {
          if (Math.abs(hero.x - d.x) < 68 && Math.abs(hero.y - d.y) < 88) {
            return this.enterRoom(d.toRoom, d.toDoor, false);
          }
        }
      }
      for (const sh of this.shops) {
        if (Math.abs(hero.x - sh.x) < 76 && Math.abs(hero.y - sh.y) < 92) {
          this._openShopPicker();
          return true;
        }
      }
      for (const lv of this.levers) {
        if (lv.pulled) continue;
        if (Math.abs(hero.x - lv.x) < 72 && Math.abs(hero.y - lv.y) < 88) {
          this._pullLever(lv);
          return true;
        }
      }
      for (const it of this.interactables) {
        if (it.used) continue;
        if (it.behindWall) {
          const wall = this.secretWalls.find((w) => w.id === it.behindWall);
          if (wall && wall.alive) continue;
        }
        if (Math.abs(hero.x - it.x) < 76 && Math.abs(hero.y - it.y) < 92) {
          it.used = true;
          if (it.kind === 'restBench') {
            it.used = false;
            hero.x = it.x; hero.vx = 0; hero.vy = 0;
            if (typeof it.healBudget !== 'number') it.healBudget = Math.round(this.stats.maxHp * 0.55);
            this.benchSit = {
              x: it.x, y: it.y, t: 0, healAcc: 0, ref: it,
              title: it.label || '观月石凳',
              quote: it.quote || '绯月悬梢，竹雨洗刃。百鬼未歇，且饮半盏残茶。',
            };
            spawnPopup(it.x, it.y - 114, it.healBudget > 0 ? '🍵 观月小憩 · 静赏血月缓速回血' : '🍵 观月小憩 · 残茶已尽，静赏血月', '#ffe8b8', false);
            SFX.bell(); SFX.flask();
            spawnBurst(it.x, it.y - 42, 16, '#ffd8a8', '#ff8aa8', 150, -70);
            return true;
          }
          if (it.kind === 'forgeAnvil') {
            it.used = false;
            SFX.sheath(); SFX.bell();
            spawnBurst(it.x, it.y - 46, 20, '#ff8832', '#ffe38a', 210, -110);
            this._openForgePicker(it);
            return true;
          }
          if (it.kind === 'spring') {
            const heal = Math.round(this.stats.maxHp * 0.50);
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
            this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
            this.stats.flasks = Math.min(this.stats.maxFlasks, this.stats.flasks + 1);
            SFX.flask();
            spawnBurst(it.x, it.y - 48, 28, '#63f5ff', '#8cffbe', 200, -100);
            spawnPopup(it.x, it.y - 108, '💧 ' + it.label + ' · +' + heal + ' HP +1 血瓶!', '#8cffbe', true);
          } else if (it.kind === 'sealAltar') {
            this.sealsBroken = Math.min(2, this.sealsBroken + 1);
            this.stats.dmgMult += 0.15;
            SFX.bell(); SFX.portal(); triggerShake(12);
            shockwaves.push({ x: it.x, y: it.y - 48, r: 12, maxR: 185, col: '#ff385c', life: 0.40, max: 0.40 });
            spawnBurst(it.x, it.y - 54, 42, '#ff385c', '#ffe38a', 300, -140);
            spawnPopup(it.x, it.y - 118, (this.chapterId === 'ch2'
              ? ('🔥 破除龙渊封印 (' + this.sealsBroken + '/2) · 全伤+15% & 削弱沧溟太子!')
              : ('🔥 破除血月封印 (' + this.sealsBroken + '/2) · 全伤+15% & 削弱鬼门将!')), '#ffe38a', true);
            this._openScrollPicker();
          } else if (it.kind === 'cursedChest') {
            this.curseKillsLeft += 5;
            for (let i = 0; i < 28; i++) {
              this.orbs.push({ x: it.x, y: it.y - 36, vx: (Math.random() - 0.5) * 280, vy: -190 - Math.random() * 160, life: 0 });
            }
            SFX.bossRoar(); SFX.portal(); triggerShake(10);
            spawnBurst(it.x, it.y - 36, 36, '#c468ff', '#ff2448', 260, -120);
            spawnPopup(it.x, it.y - 106, '☠ 诅咒宝箱开启! 斩杀 5 敌解咒 · 获双倍月魄、史诗神兵与秘卷!', '#e288ff', true);
            this.spawnWeaponDrop(it.x + 28, it.y - 26, 2);
            this._openScrollPicker();
          } else if (it.kind === 'timedVault') {
            const limit = it.limitSec || 150;
            if (this.runTime > limit) {
              it.used = false;
              SFX.hurt();
              spawnPopup(it.x, it.y - 104, '⏱ 已超过 02:30 · 速通宝门已石封!', '#ff7a90', true);
              return true;
            }
            this.stats.hp = this.stats.maxHp;
            this.stats.rallyHp = this.stats.maxHp;
            this.stats.flasks = this.stats.maxFlasks;
            for (let i = 0; i < 25; i++) {
              this.orbs.push({ x: it.x, y: it.y - 44, vx: (Math.random() - 0.5) * 300, vy: -200 - Math.random() * 180, life: 0 });
            }
            SFX.bell(); SFX.portal(); triggerShake(11);
            shockwaves.push({ x: it.x, y: it.y - 44, r: 14, maxR: 180, col: '#ffe38a', life: 0.36, max: 0.36 });
            spawnBurst(it.x, it.y - 48, 42, '#ffe38a', '#63f5ff', 310, -130);
            spawnPopup(it.x, it.y - 118, '🏆 疾风速通宝门开启! 满血 + 传说神兵 & 黄金卷轴!', '#ffe38a', true);
            this.triggerMilestone('⏱ 疾风速通宝门已开启!', '2分30秒内突入御前 · 获传说神兵与黄金卷轴', '#ffe38a');
            this.spawnWeaponDrop(it.x + 30, it.y - 28, 3);
            this._openScrollPicker();
          } else if (it.kind === 'relicShrine') {
            SFX.bell(); SFX.portal();
            spawnBurst(it.x, it.y - 54, 30, '#ffe38a', '#ff4d6a', 230, -110);
            this._openRelicPicker();
          } else if (it.kind === 'challengeAltar') {
            // Dead Cells Blood-Moon Challenge Trial Altar! Spawns 2 elite waves inside a sealed ring for huge rewards!
            const room = this.currentRoom();
            const sealL = Math.max(80, it.x - 360);
            const sealR = Math.min((room ? room.worldW : 1800) - 80, it.x + 360);
            const chalId = 'chal_' + it.id;
            this.activeSeal = { id: chalId, sealL, sealR, title: '⚔ 血月死斗试炼 · 斩尽双波精锐!', isChallenge: true, wave: 1, altarX: it.x, altarY: it.y };
            SFX.bossRoar(); SFX.bell(); triggerShake(12);
            shockwaves.push({ x: it.x, y: it.y - 46, r: 14, maxR: 220, col: '#ff2b52', life: 0.38, max: 0.38 });
            spawnBurst(it.x, it.y - 50, 40, '#ff2b52', '#ffe38a', 310, -130);
            spawnPopup(it.x, it.y - 118, '⚔ 血月死斗试炼开启! 第 1/2 波来袭!', '#ff5c78', true);
            this._spawnChallengeWave(chalId, 1, it.x, it.y, sealL, sealR);
          } else if (it.kind === 'foxGambler' || it.kind === 'bloodAltar' || it.kind === 'duelEvent') {
            SFX.bell(); SFX.portal();
            spawnBurst(it.x, it.y - 54, 28, '#ffe38a', '#c468ff', 240, -110);
            this._openEventPicker(it);
          } else if (it.kind === 'mimicChest') {
            // Dark Souls / Dead Cells Mimic Trap Ambush Event!
            const room = this.currentRoom();
            const sealL = Math.max(80, it.x - 360);
            const sealR = Math.min((room ? room.worldW : 1800) - 80, it.x + 360);
            SFX.bossRoar(); SFX.explode(); triggerShake(14);
            shockwaves.push({ x: it.x, y: it.y - 32, r: 10, maxR: 195, col: '#c468ff', life: 0.36, max: 0.36 });
            spawnBurst(it.x, it.y - 34, 42, '#c468ff', '#ff2b52', 320, -140);
            spawnPopup(it.x, it.y - 118, '☠ 妖匣伪宝箱伏击!! 歼灭妖群夺传说秘宝!', '#e288ff', true);
            this.triggerMilestone('☠ 奇遇伏击 · 妖匣伪宝箱!', '全歼守匣妖群即获传说神兵 + 35 月魄 & 秘卷!', '#c468ff');
            this._startEventAmbush('mimic_' + it.id, '☠ 妖匣伏击 · 歼灭伪匣妖群夺宝!', it.x, it.y, sealL, sealR, [
              { type: 'chainWarden',  dx: -155, dy: 0, affix: 'phantom' },
              { type: 'pyroGremlin',  dx: 165,  dy: 0, affix: null },
              { type: 'mirrorDancer', dx: 65,   dy: 0, affix: null },
            ], { rarity: 3, cells: 35, scroll: true, title: '🏆 破匣夺宝大捷!', sub: '获传说神兵 + 35 月魄 & 红月秘卷!', col: '#ffe38a' });
          } else if (it.kind === 'chest') {
            const heal = 25;
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
            this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
            for (let i = 0; i < 16; i++) {
              this.orbs.push({ x: it.x, y: it.y - 36, vx: (Math.random() - 0.5) * 240, vy: -180 - Math.random() * 140, life: 0 });
            }
            SFX.portal();
            spawnBurst(it.x, it.y - 36, 30, '#ffe38a', '#c468ff', 230, -110);
            spawnPopup(it.x, it.y - 100, '💎 ' + it.label + ' · 掉落词条神兵 & 强力卷轴!', '#ffe38a', true);
            this.spawnWeaponDrop(it.x + 26, it.y - 24, 1);
            this._openScrollPicker();
          } else {
            SFX.portal();
            spawnBurst(it.x, it.y - 54, 24, '#ffe38a', '#ff4d6a', 200, -90);
            this._openScrollPicker();
          }
          return true;
        }
      }
      for (const tp of this.teleporters) {
        if (Math.abs(hero.x - tp.x) < 72 && Math.abs(hero.y - tp.y) < 88) {
          tp.activated = true;
          this.mapOpen = true;
          SFX.portal();
          spawnPopup(tp.x, tp.y - 98, '🗺 请在大地图中点击任意已探索区域传送', '#7ae8ff', false);
          return true;
        }
      }
      return false;
    }

    _openEventPicker(it) {
      let meta = { kicker: '血月奇遇 · 命运抉择', title: '择一条轮回之路' };
      let opts = [];
      if (it.kind === 'foxGambler') {
        meta = { kicker: '🎲 朱汐奇遇 · 妖狐血赌坊', title: this._z('白面妖狐摇响骰盅：敢下注吗，剑姬？', '白面妖狐摇响骰盅：敢下注吗，龙姬？') };
        const canBet = this.cells >= 30;
        const lootW = this._z('传说词条神兵', '传说龙髓灵蕴');
        opts = [
          {
            id: 'evt_fox_bet', col: '#ffe38a',
            tag: canBet ? '🎲 豪赌 · 消耗 30 月魄' : '🎲 月魄不足（需 30 月魄）',
            title: this._z('孤注一掷 · 押注神器', '孤注一掷 · 押注龙髓'),
            desc: '55% 概率当场爆出【' + lootW + ' + 65 月魄】；45% 概率惊动妖狐召出变异守卫（斩杀必掉' + lootW + '）！',
          },
          {
            id: 'evt_fox_blood', col: '#ff4d6a',
            tag: '🩸 血筹 · 消耗 20% 当前生命',
            title: '以血为筹 · 稳换战力',
            desc: '无视月魄数量，立刻换取【全攻击 +22%】并补满 +1 瓶血瓶！',
          },
          {
            id: 'evt_fox_rob', col: '#c468ff',
            tag: '⚔ 强抢 · 触发妖狐伏击战',
            title: '识破千术 · 掀翻赌桌',
            desc: '激怒妖狐召出 2 名变异护卫；全歼后直接掠夺【+40 月魄 & 红月秘卷三选一】！',
          },
        ];
      } else if (it.kind === 'bloodAltar') {
        meta = { kicker: this._z('🩸 深渊奇遇 · 绯月恶魔血杯', '🩸 深渊奇遇 · 古龙逆血尊'), title: this._z('双蛇血杯翻涌着狂暴煞气，是否饮下？', '双龙血尊翻涌着紫渊煞气，是否饮下？') };
        const lootW = this._z('传说词条神兵', '传说龙髓灵蕴');
        opts = [
          {
            id: 'evt_blood_pact', col: '#ff2b52',
            tag: '☠ 恶魔契约 · -22% 最大生命上限',
            title: '割腕立契 · 煞气永驻',
            desc: '牺牲 22% 最大生命上限，永久获得【全伤 +35% · 暴击 +20%】，并当场凝成一件【' + lootW + '】！',
          },
          {
            id: 'evt_blood_curse', col: '#c468ff',
            tag: '⚡ 血咒狂宴 · 背负 4 杀诅咒',
            title: '饮尽魔血 · 双卷赐福',
            desc: '背负 4 杀血咒（受击即危，斩杀 4 敌解咒），但立刻【满血满瓶 + 连选 2 次红月秘卷】！',
          },
          {
            id: 'evt_blood_cleanse', col: '#7ae8ff',
            tag: '💠 零风险 · 净化邪坛',
            title: this._z('斩碎血杯 · 凝练月魄', '震碎血尊 · 凝练月魄'),
            desc: '摧毁邪坛，安全获得【+35 月魄】并回复【35% 最大生命】！',
          },
        ];
      } else if (it.kind === 'duelEvent') {
        meta = { kicker: this._z('⚔ 剑魂奇遇 · 浪人残魂双神碑', '🐉 龙魂奇遇 · 上古龙圣双神碑'), title: this._z('古剑冢中浮现两位剑圣残魂，向你发出邀战', '龙渊碑前浮现两位战魂虚影，向你发出邀战') };
        const qLabel = this._z('居合', 'Q龙技');
        const lootW = this._z('史诗神兵', '史诗龙髓');
        opts = [
          {
            id: 'evt_duel_shura', col: '#ff4d6a',
            tag: '⚔ 修罗之魂 · 死斗单挑试炼',
            title: '迎战血影镜姬 · 夺取极速',
            desc: '召出 1 名【血影变异 · 绯樱镜姬】1v1 决斗；胜出永久获【全伤 +18% · ' + qLabel + '冷却 -25% + ' + lootW + '】！',
          },
          {
            id: 'evt_duel_fudo', col: '#7ce8a8',
            tag: '🛡 不动明王 · 稳健护体赐福',
            title: '承接明王金身 · 固本培元',
            desc: '无需死斗，永久获得【最大生命 +40 · 立即回满 40 HP】并附带一次护体御神盾！',
          },
          {
            id: 'evt_duel_toast', col: '#ffe38a',
            tag: this._z('🍶 剑意传承 · 消耗 1 瓶血瓶', '🍶 龙魂共鸣 · 消耗 1 瓶血瓶'),
            title: this._z('以酒敬剑魂 · 领悟奥义', '以酒敬战魂 · 领悟龙威'),
            desc: '倾倒 1 瓶血瓶祭奠先贤（若无血瓶则免费获得 +12% 伤），立刻获【全伤 +24% + 秘卷三选一】！',
          },
        ];
      }
      this.scrollPending = true;
      this.eventOpen = it;
      this.currentChoices = opts;
      this.hooks.onScrollChoice(opts, meta);
    }

    _startEventAmbush(ambushId, title, ax, ay, sealL, sealR, specs, reward) {
      const bc = this._curBcTier();
      const { getFloorY } = this._world();
      this.activeSeal = { id: ambushId, sealL, sealR, title, isEventAmbush: true, altarX: ax, altarY: ay, reward };
      specs.forEach((sp, i) => {
        const tpl = ENEMY_TEMPLATES[sp.type] || ENEMY_TEMPLATES.palaceRonin;
        const sx = clamp(ax + sp.dx, sealL + 46, sealR - 46);
        const sy = getFloorY(sx) + (sp.dy || 0);
        const maxHp = Math.round(tpl.maxHp * bc.hpMult * (sp.affix ? 1.32 : 1));
        this.enemies.push({
          id: ambushId + '_' + i + '_' + Date.now(),
          type: sp.type, name: tpl.name, tpl, affix: sp.affix || null,
          x: sx, y: sy, homeY: sy, vx: 0, vy: 0, grounded: !tpl.float,
          facing: sx >= ax ? -1 : 1, w: tpl.w, h: tpl.h,
          hp: maxHp, maxHp, dmg: Math.round(tpl.dmg * bc.dmgMult),
          speed: tpl.speed, patrolSpd: tpl.patrolSpd, range: tpl.range,
          cells: Math.max(6, Math.round((tpl.cells + 6) * bc.cellMult)),
          poise: tpl.poise + (sp.affix ? 1 : 0), poiseMax: tpl.poise + (sp.affix ? 1 : 0),
          elite: false, boss: false, ranged: !!tpl.ranged, hound: !!tpl.hound,
          ninja: !!tpl.ninja, golem: !!tpl.golem, wraith: !!tpl.wraith, frontShield: !!tpl.frontShield,
          kamikaze: !!tpl.kamikaze, tengu: !!tpl.tengu, maiden: !!tpl.maiden, float: !!tpl.float,
          pyro: !!tpl.pyro, warden: !!tpl.warden, dancer: !!tpl.dancer, toad: !!tpl.toad,
          canGuard: !!tpl.canGuard, hyperArmor: !!tpl.hyperArmor,
          blinkCd: 1.4, shieldBrokenT: 0, spellStep: i % 2, hookCd: 1.6, mirrorCd: 1.8, toadStep: i % 2,
          shieldTargets: [], shieldedByMaiden: false, pendulumHitCd: 0,
          affixCd: 1.8, affixWarnT: 0, flameTrailCd: 0.25,
          kawarimiLeft: tpl.ninja ? 1 : 0, howlUsed: false, enrageT: 0, backflipCd: 0, toxicCd: 0,
          pMin: sealL + 40, pMax: sealR - 40, zone: this.currentRoomId, arenaId: ambushId,
          alerted: true, alertFlash: 1.0, state: 'chase', stT: 0, cd: 0.36 + i * 0.14,
          moveKind: 'normal', comboLeft: 0, iaiChain: 0, arrowsLeft: 0, phase: 1,
          ultUsed: false, ultCd: 0, ultLines: null, poiseRegenT: 0, deflectHits: 0,
          iaiY: sy - 72, iaiStartX: sx, iaiEndX: sx, hitDealt: false, flash: 0.75, guardCd: 0, walkPh: i * 1.4,
          windupDur: tpl.windup, strikeDur: tpl.strike, recoverDur: tpl.recover, slashArcT: 0, dead: false,
        });
        this.hooks.spawnBurst(sx, sy - 56, 20, '#c468ff', '#ffe38a', 230, -85);
      });
    }

    chooseScroll(id) {
      if (!this.scrollPending) return;
      if (this.forgeOpen) {
        const opt = (this.currentChoices || []).find((x) => x.id === id);
        this.scrollPending = false; this.forgeOpen = null; this.currentChoices = null;
        this.hooks.onScrollChoice(null);
        if (!opt) return;
        const { hero, SFX, spawnBurst, spawnPopup, shockwaves, triggerShake } = this.hooks;
        if (this.cells < (opt.cost || 0)) {
          SFX.hurt();
          spawnPopup(hero.x, hero.y - 134, '💠 月魄不足（需 ' + opt.cost + ' 月魄）', '#ff647a', true);
          return;
        }
        this.cells -= (opt.cost || 0);
        const wId = this._curHeroWeaponId();
        const wn = this._itemName(wId);
        const g = this.getWeaponGear(wId);
        if (opt.id === 'forge_upgrade') {
          const nextR = Math.min(3, g.rarity + 1);
          const nextTier = RARITY_TIERS[nextR];
          const curAff = (g.affixes || []).slice();
          const wantCnt = nextR >= 2 ? 2 : 1;
          const avail = WEAPON_AFFIXES.filter((a) => !curAff.some((c) => c.id === a.id)).sort(() => Math.random() - 0.5);
          while (curAff.length < wantCnt && avail.length) curAff.push(avail.shift());
          this.weaponGear[wId] = { rarity: nextR, mult: nextTier.mult, affixes: curAff };
          SFX.bell(); SFX.sheath(); triggerShake(9);
          shockwaves.push({ x: hero.x, y: hero.y - 58, r: 10, maxR: 135, col: nextTier.col, life: 0.34, max: 0.34 });
          spawnBurst(hero.x, hero.y - 62, 34, nextTier.col, '#ffe59c', 270, -110);
          spawnPopup(hero.x, hero.y - 146, '🔨 淬火成功 · 【' + nextTier.name + nextTier.tag + '】' + wn.short + '!', nextTier.col, true);
          this._checkDuoResonance();
        } else if (opt.id === 'forge_masterwork') {
          this.stats.dmgMult += 0.12;
          SFX.bell(); SFX.sheath(); triggerShake(8);
          spawnBurst(hero.x, hero.y - 62, 28, '#ffd452', '#fff5d6', 250, -100);
          spawnPopup(hero.x, hero.y - 142, '🔨 传世精铸 · 全伤 +12%!', '#ffd452', true);
        } else if (opt.id === 'forge_reforge') {
          const curR = Math.max(1, g.rarity);
          const tierDef = RARITY_TIERS[curR];
          const wantCnt = curR >= 2 ? 2 : 1;
          const oldIds = new Set((g.affixes || []).map((a) => a.id));
          let pool = WEAPON_AFFIXES.filter((a) => !oldIds.has(a.id)).sort(() => Math.random() - 0.5);
          if (pool.length < wantCnt) pool = WEAPON_AFFIXES.slice().sort(() => Math.random() - 0.5);
          const nextAff = pool.slice(0, wantCnt);
          this.weaponGear[wId] = { rarity: g.rarity > 0 ? g.rarity : 1, mult: tierDef.mult, affixes: nextAff };
          SFX.sheath(); SFX.portal(); triggerShake(7);
          spawnBurst(hero.x, hero.y - 62, 26, '#68d8ff', '#ffe59c', 240, -90);
          spawnPopup(hero.x, hero.y - 142, '🔥 重铸完成 · ' + nextAff.map((a) => a.short).join(' '), '#68d8ff', true);
          this._checkDuoResonance();
        } else if (opt.duo) {
          this._unlockDuo(opt.duo);
        } else if (opt.id === 'forge_keen') {
          this.stats.dmgMult += 0.10;
          this.stats.critBonus = (this.stats.critBonus || 0) + 0.12;
          SFX.sheath(); triggerShake(7);
          spawnBurst(hero.x, hero.y - 62, 26, '#ff5274', '#ffe59c', 240, -90);
          spawnPopup(hero.x, hero.y - 142, '⚔ 极意淬锋 · 全伤+10% 暴击+12%!', '#ff6e8e', true);
        }
        return;
      }
      if (this.eventOpen) {
        const it = this.eventOpen;
        this.scrollPending = false; this.eventOpen = null; this.currentChoices = null;
        this.hooks.onScrollChoice(null);
        const { hero, SFX, spawnBurst, spawnPopup, shockwaves, triggerShake } = this.hooks;
        const room = this.currentRoom();
        const sealL = Math.max(80, it.x - 360);
        const sealR = Math.min((room ? room.worldW : 1800) - 80, it.x + 360);
        if (id === 'evt_fox_bet') {
          if (this.cells < 30) {
            it.used = false;
            SFX.hurt();
            spawnPopup(hero.x, hero.y - 134, '💠 月魄不足 30，可选择血筹或掀桌!', '#ff647a', true);
            return;
          }
          this.cells -= 30;
          if (Math.random() < 0.55) {
            for (let k = 0; k < 32; k++) this.orbs.push({ x: it.x, y: it.y - 44, vx: (Math.random() - 0.5) * 320, vy: -200 - Math.random() * 180, life: 0 });
            this.cells += 33;
            this.spawnWeaponDrop(it.x + 28, it.y - 26, 3);
            SFX.bell(); SFX.portal(); triggerShake(10);
            shockwaves.push({ x: it.x, y: it.y - 42, r: 12, maxR: 175, col: '#ffe38a', life: 0.34, max: 0.34 });
            spawnPopup(it.x, it.y - 124, this._z('🎲 豹子通杀! 爆出传说神兵 + 65 月魄!', '🎲 豹子通杀! 爆出传说龙髓 + 65 月魄!'), '#ffe38a', true);
            this.triggerMilestone('🎲 妖狐血赌坊 · 大获全胜!', this._z('获得传说级词条神兵 + 65 月魄!', '获得传说级龙髓灵蕴 + 65 月魄!'), '#ffe38a');
          } else {
            SFX.bossRoar(); triggerShake(11);
            spawnPopup(it.x, it.y - 124, '🦊 赌局炸庄! 击杀变异狱卒夺传说神兵!', '#ff4d6a', true);
            this._startEventAmbush('fox_bet_' + it.id, '🦊 赌坊炸庄 · 斩杀守庄狱卒夺宝!', it.x, it.y, sealL, sealR, [
              { type: 'chainWarden', dx: 155, dy: 0, affix: 'flame' },
              { type: 'pyroGremlin', dx: -155, dy: 0, affix: null },
            ], { rarity: 3, cells: 36, scroll: false, title: '🎲 掀庄夺宝成功!', sub: '获得传说神兵 + 36 月魄!', col: '#ffe38a' });
          }
          return;
        }
        if (id === 'evt_fox_blood') {
          const loss = Math.max(8, Math.round(this.stats.hp * 0.20));
          this.stats.hp = Math.max(1, this.stats.hp - loss);
          this.stats.dmgMult += 0.22;
          this.stats.flasks = Math.min(this.stats.maxFlasks, this.stats.flasks + 1);
          SFX.flask(); triggerShake(7);
          spawnBurst(hero.x, hero.y - 68, 28, '#ff3458', '#ffe38a', 240, -100);
          spawnPopup(hero.x, hero.y - 140, '🩸 血筹换战 · 全伤 +22% & +1 血瓶!', '#ff6e8e', true);
          return;
        }
        if (id === 'evt_fox_rob') {
          SFX.bossRoar(); triggerShake(11);
          spawnPopup(it.x, it.y - 124, '⚔ 掀翻赌桌! 击退妖狐护卫夺双赏!', '#c468ff', true);
          this._startEventAmbush('fox_rob_' + it.id, '🦊 掀翻妖狐赌桌 · 击退护卫!', it.x, it.y, sealL, sealR, [
            { type: 'mirrorDancer', dx: 155, dy: 0, affix: 'storm' },
            { type: 'miasmaToad',   dx: -155, dy: 0, affix: 'flame' },
          ], { rarity: 2, cells: 40, scroll: true, title: '🦊 强抢赌坊大捷!', sub: '获史诗神兵 + 40 月魄 & 红月秘卷!', col: '#c468ff' });
          return;
        }
        if (id === 'evt_blood_pact') {
          const cut = Math.max(12, Math.round(this.stats.maxHp * 0.22));
          this.stats.maxHp = Math.max(55, this.stats.maxHp - cut);
          this.stats.hp = Math.min(this.stats.hp, this.stats.maxHp);
          this.stats.rallyHp = this.stats.hp;
          this.stats.dmgMult += 0.35;
          this.stats.critBonus = (this.stats.critBonus || 0) + 0.20;
          this.spawnWeaponDrop(it.x + 28, it.y - 26, 3);
          SFX.bossRoar(); SFX.portal(); triggerShake(12);
          shockwaves.push({ x: it.x, y: it.y - 48, r: 12, maxR: 185, col: '#ff2448', life: 0.38, max: 0.38 });
          spawnPopup(it.x, it.y - 132, this._z('🩸 恶魔血契生效! 全伤+35% 暴击+20% & 传说神兵!', '🐉 古龙血契生效! 全伤+35% 暴击+20% & 传说龙髓!'), this._z('#ff4d6a', '#d876ff'), true);
          this.triggerMilestone(this._z('🩸 绯月恶魔血契!', '🐉 紫渊古龙血契!'), this._z('全伤 +35% · 暴击 +20% · 赐予传说神兵!', '全伤 +35% · 暴击 +20% · 赐予传说龙髓!'), this._z('#ff385c', '#c452ff'));
          return;
        }
        if (id === 'evt_blood_curse') {
          this.curseKillsLeft += 4;
          this.stats.hp = this.stats.maxHp;
          this.stats.rallyHp = this.stats.maxHp;
          this.stats.flasks = this.stats.maxFlasks;
          this._bonusScrollQueue = (this._bonusScrollQueue || 0) + 1;
          SFX.bossRoar(); SFX.flask(); triggerShake(10);
          spawnBurst(hero.x, hero.y - 68, 34, '#c468ff', '#ff2b52', 270, -110);
          spawnPopup(hero.x, hero.y - 138, '⚡ 饮尽魔血! 满血满瓶 + 连选 2 次红月秘卷!', '#d482ff', true);
          setTimeout(() => { if (this.active && !this.dead) this._openScrollPicker(); }, 180);
          return;
        }
        if (id === 'evt_blood_cleanse') {
          const heal = Math.round(this.stats.maxHp * 0.35);
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          for (let k = 0; k < 22; k++) this.orbs.push({ x: it.x, y: it.y - 44, vx: (Math.random() - 0.5) * 280, vy: -180 - Math.random() * 160, life: 0 });
          this.cells += 13;
          SFX.flask(); SFX.portal();
          spawnBurst(it.x, it.y - 48, 28, '#7ae8ff', '#8cffbe', 220, -100);
          spawnPopup(it.x, it.y - 122, '💠 净化血杯 · +35 月魄 & +' + heal + ' HP!', '#7ae8ff', true);
          return;
        }
        if (id === 'evt_duel_shura') {
          SFX.bell(); SFX.bossRoar(); triggerShake(10);
          spawnPopup(it.x, it.y - 124, '⚔ 修罗残魂降临! 击败血影镜姬夺极速赐福!', '#ff4d6a', true);
          this._startEventAmbush('duel_shura_' + it.id, this._z('⚔ 双神试炼 · 血影镜姬 1v1 剑决!', '🐉 双碑试炼 · 血影镜姬 1v1 龙决!'), it.x, it.y, sealL, sealR, [
            { type: 'mirrorDancer', dx: 165, dy: 0, affix: 'phantom' },
          ], { rarity: 2, cells: 24, scroll: false, buffShura: true, title: this._z('⚔ 修罗剑决胜出!', '🐉 修罗龙决胜出!'), sub: this._z('全伤 +18% · 居合冷却 -25% + 史诗神兵!', '全伤 +18% · Q龙技冷却 -25% + 史诗龙髓!'), col: this._z('#ff6e8e', '#d888ff') });
          return;
        }
        if (id === 'evt_duel_fudo') {
          this.stats.maxHp += 40;
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 40);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          this.shieldT = Math.max(this.shieldT || 0, 12);
          SFX.bell(); SFX.flask();
          spawnBurst(hero.x, hero.y - 68, 30, '#7ce8a8', '#ffe38a', 240, -100);
          spawnPopup(hero.x, hero.y - 138, '🛡 不动明王金身 · 生命上限 +40 & 御神护盾!', '#7ce8a8', true);
          return;
        }
        if (id === 'evt_duel_toast') {
          if (this.stats.flasks > 0) {
            this.stats.flasks--;
            this.stats.dmgMult += 0.24;
            SFX.bell(); SFX.portal();
            spawnPopup(hero.x, hero.y - 138, this._z('🍶 敬酒剑魂 · 全伤 +24% & 秘卷三选一!', '🍶 敬酒龙魂 · 全伤 +24% & 秘卷三选一!'), '#ffe38a', true);
            setTimeout(() => { if (this.active && !this.dead) this._openScrollPicker(); }, 180);
          } else {
            this.stats.dmgMult += 0.12;
            SFX.bell();
            spawnPopup(hero.x, hero.y - 138, this._z('⚔ 剑魂嘉许 · 无酒亦赐全伤 +12%!', '🐉 龙魂嘉许 · 无酒亦赐全伤 +12%!'), '#ffe38a', true);
          }
          return;
        }
        return;
      }
      if (this.relicOpen) {
        const rel = (this.currentChoices || []).find((x) => x.id === id);
        this.scrollPending = false; this.relicOpen = false; this.currentChoices = null;
        this.hooks.onScrollChoice(null);
        if (!rel) return;
        this.activeRelic = rel;
        this.hooks.SFX.bell(); this.hooks.SFX.portal();
        this.hooks.spawnBurst(this.hooks.hero.x, this.hooks.hero.y - 72, 34, rel.col, '#ffe59c', 260, -110);
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 146, rel.icon + ' 圣物赐福 · ' + rel.title + '!', rel.col, true);
        this.triggerMilestone(rel.icon + ' 红月圣物 · ' + rel.title, rel.desc, rel.col);
        this._checkDuoResonance();
        return;
      }
      if (this.shopOpen) {
        const opt = (this.currentChoices || []).find((x) => x.id === id);
        this.scrollPending = false; this.shopOpen = false; this.currentChoices = null;
        this.hooks.onScrollChoice(null);
        if (!opt) return;
        if (this.cells < opt.cost) {
          this.hooks.SFX.hurt();
          this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 134, '💠 月魄不足（需 ' + opt.cost + ' 月魄）', '#ff647a', true);
          return;
        }
        this.cells -= opt.cost;
        if (opt.id === 'shop_heal') {
          const heal = Math.round(this.stats.maxHp * 0.45);
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          this.stats.flasks = this.stats.maxFlasks;
        } else if (opt.id === 'shop_forge') {
          this.stats.dmgMult += 0.18;
        } else if (opt.id === 'shop_kunai') {
          this.kunaiMax++; this.kunaiCharges = this.kunaiMax;
          this.stats.maxHp += 25; this.stats.hp += 25; this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
        }
        this.hooks.SFX.flask();
        this.hooks.spawnBurst(this.hooks.hero.x, this.hooks.hero.y - 72, 26, opt.col, '#ffe59c', 210, -90);
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 140, '🛒 购买成功 · ' + opt.title, opt.col, true);
        return;
      }
      const sc = (this.currentChoices || this._perkPool()).find((x) => x.id === id);
      if (!sc) return;
      sc.apply(this.stats);
      this.unlockedPerks.push({ title: sc.title, col: sc.col, tag: sc.tag });
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.scrollPending = false;
      this.currentChoices = null;
      this.hooks.onScrollChoice(null);
      this.hooks.SFX.flask();
      this.hooks.spawnBurst(this.hooks.hero.x, this.hooks.hero.y - 72, 24, sc.col, '#ffe59c', 190, -90);
      this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 140, sc.title + ' 激活!', sc.col, true);
      if ((this._bonusScrollQueue || 0) > 0) {
        this._bonusScrollQueue--;
        setTimeout(() => { if (this.active && !this.dead && !this.scrollPending) this._openScrollPicker(); }, 220);
      }
    }

    _triggerStage1Victory() {
      this.victory = true;
      this.activeSeal = null;
      const ch = this.getChapter();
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
          chapterId: ch.id, chapterName: ch.fullTitle || ch.name,
          bossName: ch.bossName || '关底首领',
          hasNextChapter: ch.id === 'ch1' && !!(global.FEIYUE_CHAPTERS && global.FEIYUE_CHAPTERS.ch2),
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
      const heal = Math.round(this.stats.maxHp * 0.45);
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 128, '+' + heal + ' HP', '#8cffbe', true);
      return true;
    }

    canUseIai() { return !this.active || this.iaiCD <= 0; }
    consumeIai() { if (this.active) this.iaiCD = 4.6 * this.stats.iaiCdMult; }

    pullEnemiesToward(tx, ty, radius = 240) {
      if (!this.active || this.dead) return;
      const { wallL, wallR } = this._world();
      const minX = this.activeSeal ? this.activeSeal.sealL + 36 : wallL + 36;
      const maxX = this.activeSeal ? this.activeSeal.sealR - 36 : wallR - 36;
      for (const e of this.enemies) {
        if (e.dead || e.boss) continue;
        const d = Math.hypot(e.x - tx, e.y - ty);
        if (d < radius && d > 28) {
          e.x = clamp(e.x + (tx - e.x) * 0.68, minX, maxX);
          e.vx = Math.sign(tx - e.x) * 160;
          e.alerted = true;
        }
      }
    }

    spawnDualPhantomRifts(x1, x2, y, facing) {
      if (!this.active || this.dead) return;
      for (let i = 0; i < 3; i++) {
        const f = (i + 1) / 4;
        this.delayedFx.push({
          kind: 'dualPhantomRift',
          x: x1 + (x2 - x1) * f, y,
          facing, t: 0.24 + i * 0.08, max: 0.24 + i * 0.08,
          dmg: Math.round(44 * this.stats.dmgMult),
        });
      }
    }

    spawnScytheReaperWave(x, y, facing) {
      if (!this.active || this.dead) return;
      this.delayedFx.push({
        kind: 'scytheReaperWave',
        x, y, vx: facing * 640, facing,
        t: 0.72, max: 0.72, hitIds: new Set(),
        dmg: Math.round(88 * this.stats.dmgMult),
      });
    }

    spawnSpearThunderPillars(startX, facing) {
      if (!this.active || this.dead) return;
      const { wallL, wallR, getFloorY } = this._world();
      for (let i = 0; i < 3; i++) {
        const px = clamp(startX + facing * i * 112, wallL + 42, wallR - 42);
        const py = getFloorY(px);
        this.delayedFx.push({
          kind: 'spearThunderPillar',
          x: px, y: py, facing,
          t: 0.14 + i * 0.13, max: 0.14 + i * 0.13,
          erupted: false, dmg: Math.round(78 * this.stats.dmgMult),
        });
      }
    }

    findNearestCombatMagnet(hero, reachMult = 1.0) {
      if (!this.active || this.dead) return 999;
      let best = 999;
      const maxRange = 155 * Math.min(1.3, reachMult);
      for (const e of this.enemies) {
        if (e.dead || e.state === 'ninjaVanish') continue;
        const dx = (e.x - hero.x) * hero.facing;
        const dy = Math.abs(e.y - hero.y);
        if (dx > 36 && dx < maxRange && dy < 72 && dx < best) best = dx;
      }
      return best;
    }

    findBehindThreatDir(hero) {
      if (!this.active || this.dead) return 0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (e.state !== 'windup' && e.state !== 'bossIaiWarn' && e.state !== 'strike') continue;
        const dx = e.x - hero.x;
        if (Math.abs(dx) < 200 && Math.abs(e.y - hero.y) < 110 && Math.sign(dx) === -hero.facing) {
          return Math.sign(dx);
        }
      }
      return 0;
    }

    onHeroDash(x, y, facing) {
      if (!this.active || this.dead) return;
      if (this.stats.perks.dashClone) {
        const pal = this._pal();
        if (!this._dashCloneCanvas) {
          this._dashCloneCanvas = document.createElement('canvas');
          this._dashCloneCanvas.width = this.hooks.rig.W;
          this._dashCloneCanvas.height = this.hooks.rig.H;
        }
        const snap = this._dashCloneCanvas;
        const sc = snap.getContext('2d');
        sc.globalCompositeOperation = 'source-over';
        sc.globalAlpha = 1;
        sc.clearRect(0, 0, snap.width, snap.height);
        sc.drawImage(this.hooks.rig.buf, 0, 0, snap.width, snap.height);
        sc.globalCompositeOperation = 'source-atop';
        sc.fillStyle = '#9e38ff'; sc.globalAlpha = 0.72;
        sc.fillRect(0, 0, snap.width, snap.height);
        sc.globalCompositeOperation = 'source-over';
        sc.globalAlpha = 1;
        this.delayedFx.push({
          kind: 'dashClone', x, y, facing, t: 0.24, max: 0.24, img: snap,
          dmg: Math.round(32 * this.stats.dmgMult * (1 + (this.stats.perks.dashClone - 1) * 0.4)),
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
          dmg: Math.round(40 * this.stats.dmgMult * (1 + (this.stats.perks.crescentHeavy - 1) * 0.45)),
          col: pal.slashCol, accent: pal.slashAccent,
        });
      }
      if ((act === 'airSlash' || act === 'slash2') && this.stats.perks.airDaggers) {
        const count = 1 + this.stats.perks.airDaggers;
        for (let i = 0; i < count; i++) {
          this.delayedFx.push({
            kind: 'homingDagger', x: x + facing * 22, y: y - 78 + (i - 0.5) * 20,
            vx: facing * 420, vy: -110 + i * 90, t: 0.95, max: 0.95,
            dmg: Math.round(22 * this.stats.dmgMult), col: pal.slashAccent,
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
          this._damageEnemyDirect(target, Math.round(30 * this.stats.dmgMult), true, facing, '次元追斩!');
        }
      }
    }

    // ==================== Sekiro Crimson Execution (◆ F 处决) ====================
    _isExecutable(e) {
      if (e.dead || !e.alerted) return false;
      if (e.state === 'stun') return true;
      const thr = e.boss ? 0.12 : this.stats.execThresh;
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
      if (this.hooks.haptic) this.hooks.haptic([35, 28, 52]);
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

      const heal = 10 + (this.stats.perks.execMaster ? 8 : 0);
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      if (this.stats.perks.execMaster) this.iaiCD = 0;

      const bsMult = this._weaponHasAffix(this._curHeroWeaponId(), 'backstab') ? 1.35 : 1.0;
      const execDmg = target.boss ? Math.round(target.maxHp * 0.13 * bsMult) : (target.hp + 999);
      target.hp -= execDmg;
      target.flash = 1.0;
      target.state = target.boss ? 'recover' : 'hurt';
      target.stT = target.boss ? 0.36 : 0.55;
      target.poise = target.poiseMax;
      if (target.boss && target.hp > 0) {
        // Boss shrugs off execution with a fiery pushback roar so player can't stun-loop!
        shockwaves.push({ x: target.x, y: target.y - 4, r: 16, maxR: 155, col: '#ff3454', life: 0.30, max: 0.30, kind: 'ground' });
      }
      this.rankScore += 52;
      hero.comboCount += 3;
      this.maxCombo = Math.max(this.maxCombo, hero.comboCount);
      hero.comboFade = 3.5;

      if (this._isZiyuan()) hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 18);
      spawnPopup(target.x, target.y - target.h - 28, this._z('◆ 绯月忍杀 · 处决! +', '🐉 紫渊噬魂 · 处决! +') + heal + (this._isZiyuan() ? ' HP +18%龙魂' : ' HP'), this._z('#ffe38a', '#f0a8ff'), true);
      if (target.boss && target.phase === 1 && target.hp > 0 && target.hp <= target.maxHp * 0.55) this._triggerBossPhase2(target);
      if (target.hp <= 0) this._killEnemy(target, dir, true);
      return true;
    }

    // ==================== Hero Damage / Tight Skill Parry / Perfect Dodge ====================
    onHeroDamage(amount, knockDir, opts = {}) {
      if (!this.active || this.dead || this.victory) return;
      const { hero, SFX, spawnPopup, spawnBurst, triggerShake, triggerZoomPunch, triggerImpactFrame, flash, shockwaves } = this.hooks;
      if (hero.dragonInvulnT > 0) return;

      // Crisp iFrame Dodge window
      if (!opts.ignoreDodge && hero.action === 'roll') {
        const u = hero.actT / (global.FEIYUE_ACTIONS.roll.dur || 0.34);
        if (u >= 0.03 && u <= 0.72) {
          this.slowMoT = 0.26 + this.stats.dodgeBonus;
          this.perfectCritReady = true;
          this.rankScore += 22;
          SFX.perfectDodge();
          triggerZoomPunch(0.06);
          flash('#c876ff', 0.20);
          spawnBurst(hero.x, hero.y - 64, 18, '#d482ff', '#ffe38a', 220, -60);
          spawnPopup(hero.x, hero.y - 134, '⚡ 极影闪避 · 下击必爆!', '#e2b8ff', true);
          return;
        }
      }

      // Tight Sekiro Perfect Parry Window [0.03..0.46] (0.58 with ironGuard)!
      if (!opts.unparryable && hero.action === 'parry') {
        const u = hero.actT / (global.FEIYUE_ACTIONS.parry.dur || 0.38);
        const parryMax = this.stats.perks.ironGuard ? 0.58 : 0.46;
        if (u >= 0.03 && u <= parryMax) {
          hero.parryFlash = 1.0;
          hero.parryCD = 0; // Instant reset ONLY on successful skill parry!
          this.perfectCritReady = true;
          this.parryRiposteT = 0.95; // Opens Sekiro / Nine-Sols Riposte Counter Slash window!
          hero.jumpsLeft = Math.max(hero.jumpsLeft, 1);
          hero.airSlashesLeft = 2;
          this.rankScore += 38;
          const heal = this.stats.parryHeal;
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          if (this.stats.perks.ironGuard) this.shieldT = 2.8;

          SFX.parry();
          if (this.hooks.haptic) this.hooks.haptic([18, 24, 22]);
          if (this._weaponHasAffix(this._curHeroWeaponId(), 'parryEcho')) {
            this.iaiCD = 0;
            this.kunaiCharges = Math.min(this.kunaiMax, this.kunaiCharges + 1);
            spawnPopup(hero.x, hero.y - 160, this._z('🦋 见切回响 · Q就绪 +1苦无!', '🐉 龙鳞回响 · Q就绪 +1龙牙!'), '#7aefff', true);
          }
          triggerImpactFrame('parry', 0.068);
          triggerZoomPunch(0.10);
          this.hooks.setHitstop(0.088);
          flash(this._z('#ffe38a', '#d858ff'), 0.26);
          triggerShake(12);
          spawnBurst(hero.x + hero.facing * 30, hero.y - 84, 28, '#ffe38a', this._z('#ff4d6a', '#c452ff'), 300, -70);
          shockwaves.push({ x: hero.x + hero.facing * 26, y: hero.y - 80, r: 10, maxR: 118, col: this._z('#ffe38a', '#d858ff'), life: 0.26, max: 0.26 });
          if (this._isZiyuan()) hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 14);
          spawnPopup(hero.x, hero.y - 138, this._z('🦋 完美弹反! +', '🐉 龙翼震反! +') + heal + (this._isZiyuan() ? ' HP +14%龙魂' : ' HP'), this._z('#ffe38a', '#f0a8ff'), true);

          const stunRadius = this.stats.perks.parryRing ? 245 : 195;
          for (const e of this.enemies) {
            if (!e.dead && Math.abs(e.x - hero.x) < stunRadius && Math.abs(e.y - hero.y) < 120) {
              if (e.boss) {
                const isRiposte = e.moveKind === 'bossRiposte' || e.moveKind === 'bossDelayed';
                const pDmg = isRiposte ? 4 : 2;
                e.poise -= pDmg; e.flash = 1.0; e.poiseRegenT = 2.6;
                if (e.poise <= 0) {
                  e.state = 'stun'; e.stT = 2.3; e.poise = 0;
                  spawnPopup(e.x, e.y - e.h - 24, '🔥 鬼门将单膝跪地! 按 F 忍杀处决!', '#ffe38a', true);
                } else {
                  spawnPopup(e.x, e.y - e.h - 18, isRiposte ? ('⚡ 拼刀反震! 鬼将架势 -' + pDmg) : ('铿! 弹开重斩 · 架势 -' + pDmg), '#ffe38a', isRiposte);
                }
              } else {
                e.state = 'stun'; e.stT = 2.3;
                e.vx = (e.x >= hero.x ? 1 : -1) * 210;
                e.poise = 0; e.flash = 1.0;
                if (this.stats.perks.parryRing) {
                  const rdmg = Math.round(48 * this.stats.dmgMult * this.stats.perks.parryRing);
                  e.hp -= rdmg;
                  spawnPopup(e.x, e.y - e.h - 24, rdmg + this._z(' 刃环震伤!', ' 龙鳞震伤!'), '#4ee69a', true);
                  if (e.hp <= 0) this._killEnemy(e, e.x >= hero.x ? 1 : -1, false);
                } else {
                  spawnPopup(e.x, e.y - e.h - 14, '破防! 按 F 处决', '#ffe38a', false);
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

      const curseMult = this.curseKillsLeft > 0 ? 1.85 : 1.0;
      const dragonGuard = (this._isZiyuan() && hero.dragonForm)
        ? (this.stats.perks.goldenScales ? 0.62 : 0.72)
        : 1.0;
      const finalAmt = Math.max(1, Math.round((this.shieldT > 0 ? amount * 0.5 : amount) * curseMult * dragonGuard));
      this.noHitStreak = 0;
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.stats.rallyTimer = this.stats.rallyDur;
      this.stats.hp = Math.max(0, this.stats.hp - finalAmt);
      this.rankScore = Math.max(0, this.rankScore - 26);
      hero.hurtFlash = 1.0;
      if (this.shieldT <= 0) {
        hero.vx = knockDir * 240;
        hero.vy = opts.upBounce || -215;
        hero.grounded = false;
        hero.action = 'hurt';
        hero.actT = 0;
      }
      triggerShake(10.5);
      SFX.hurt();
      flash('#ff2b4e', 0.25);
      spawnBurst(hero.x, hero.y - 66, 14, '#ff385c', '#fff0dc', 200, -70);
      spawnPopup(hero.x, hero.y - 126, '-' + finalAmt + (opts.tag ? (' ' + opts.tag) : (this.shieldT > 0 ? ' (盾)' : '')), '#ff5974', true);

      if (this.stats.hp <= 0) {
        this.dead = true;
        spawnPopup(hero.x, hero.y - 148, '血月陨落 · 按 R 重新轮回', '#ff4d6a', true);
      }
    }

    // ==================== Hero Hit Resolution (Guard / HyperArmor / Crates / Braziers) ====================
    applyHeroHit(baseDmg, baseCrit, knockDir, bx, by, bw, bh, strikeMeta = {}) {
      if (!this.active || this.dead || this.victory) return 0;
      const { hero, SFX, spawnBurst, spawnPopup, spawnSlashScar, triggerShake, triggerZoomPunch, triggerImpactFrame, flash, shockwaves } = this.hooks;
      let hitCount = 0;
      let killedAny = false;

      // 1) Crates & Breakable Vermilion Sake Jars (pots)
      for (const cr of this.crates) {
        if (!cr.alive) continue;
        if (bx < cr.x + 24 && bx + bw > cr.x - 24 && by < cr.y && by + bh > cr.y - 46) {
          cr.alive = false; hitCount++; SFX.enemyDie();
          spawnBurst(cr.x, cr.y - 22, 16, '#b87a42', '#ffe38a', 190, -100);
          if (cr.drop === 'food') {
            this.pickups.push({ x: cr.x, y: cr.y - 18, vy: -220, kind: 'food', heal: 22 });
            spawnPopup(cr.x, cr.y - 56, '🍡 掉落绯樱团子!', '#ff9eb4', false);
          } else {
            for (let k = 0; k < 6; k++) this.orbs.push({ x: cr.x, y: cr.y - 24, vx: (Math.random() - 0.5) * 180, vy: -160 - Math.random() * 120, life: 0 });
          }
        }
      }
      for (const pt of (this.pots || [])) {
        if (!pt.alive) continue;
        if (bx < pt.x + 20 && bx + bw > pt.x - 20 && by < pt.y && by + bh > pt.y - 36) {
          this._shatterPot(pt); hitCount++;
        }
      }

      // 2) Oil Braziers & Overhead Cuttable Hanging Fire-Cages!
      for (const br of this.braziers) {
        if (!br.alive) continue;
        if (bx < br.x + 26 && bx + bw > br.x - 26 && by < br.y && by + bh > br.y - 68) {
          this._detonateBrazier(br); hitCount++;
        }
      }
      for (const hb of (this.hangingBraziers || [])) {
        if (hb.state !== 'hanging') continue;
        if (bx < hb.x + 26 && bx + bw > hb.x - 26 && by < hb.y + 18 && by + bh > hb.chainTop) {
          this._cutHangingBrazier(hb); hitCount++;
        }
      }
      for (const hbl of (this.hangingBells || [])) {
        if (hbl.state !== 'hanging') continue;
        if (bx < hbl.x + 48 && bx + bw > hbl.x - 48 && by < hbl.y + 42 && by + bh > hbl.chainTop) {
          hbl.state = 'falling'; hbl.vy = 110;
          SFX.sheath(); SFX.bell();
          this.hooks.triggerShake(6);
          spawnBurst(hbl.x, (hbl.chainTop + hbl.y) * 0.5, 16, '#ffe38a', '#c478ff', 220, -40);
          spawnPopup(hbl.x, hbl.y - 36, '🔔 斩断梵钟铁链!', '#ffe38a', true);
          hitCount++;
        }
      }
      // 2.2) Aerial Pogo Wind-Bells (Hollow Knight × Celeste Mid-Air Chained Bounce!)
      for (const pb of (this.pogoBells || [])) {
        if ((pb.cd || 0) > 0) continue;
        if (bx < pb.x + 32 && bx + bw > pb.x - 32 && by < pb.y + 34 && by + bh > pb.y - 30) {
          pb.cd = 0.16; pb.swing = 1.0; pb.glowT = 0.65;
          hitCount++;
          SFX.bell();
          shockwaves.push({ x: pb.x, y: pb.y, r: 8, maxR: 72, col: '#ffe38a', life: 0.24, max: 0.24 });
          spawnBurst(pb.x, pb.y, 14, '#ffe38a', '#ff7898', 200, -60);
          if (!hero.grounded) {
            hero.vy = -565;
            hero.jumpsLeft = 2;
            hero.airSlashesLeft = 2;
            hero.airStallUsed = false;
            spawnPopup(pb.x, pb.y - 32, '🎐 铃音凌空!', '#ffe38a', false);
          }
        }
      }

      // 2.5) Secret Breakable Walls & Mechanical Levers (slashable directly!)
      for (const sw of this.secretWalls) {
        if (!sw.alive) continue;
        if (bx < sw.x + sw.w * 0.5 + 8 && bx + bw > sw.x - sw.w * 0.5 - 8 && by < sw.y && by + bh > sw.y - sw.h) {
          this._hitSecretWall(sw, (strikeMeta.kind === 'slam' || strikeMeta.kind === 'iai' || strikeMeta.kind === 'chargedDraw') ? 2 : 1);
          hitCount++;
        }
      }
      for (const lv of this.levers) {
        if (lv.pulled) continue;
        if (bx < lv.x + 26 && bx + bw > lv.x - 26 && by < lv.y && by + bh > lv.y - 54) {
          this._pullLever(lv);
          hitCount++;
        }
      }

      // 2.6) Hollow Knight Spike-Pogo Check & Cracked Slam-Floor Down-Strike Fallback!
      if (strikeMeta.pogo || strikeMeta.kind === 'slam') {
        for (const sf of (this.slamFloors || [])) {
          if (sf.broken) continue;
          const hw = (sf.w || 96) * 0.5 + 24;
          if (bx < sf.x + hw && bx + bw > sf.x - hw && by + bh >= sf.y - 28 && by <= sf.y + 22) {
            if (this.onHeroSlamLand(sf.x, sf.y)) hitCount++;
          }
        }
      }
      if (strikeMeta.pogo) {
        const st = this._stage();
        for (const sp of (st.spikes || [])) {
          if (bx < sp.x + sp.w && bx + bw > sp.x && by + bh >= sp.y - 16 && by <= sp.y + 12) {
            hitCount++;
            SFX.parry();
            spawnBurst(hero.x, sp.y - 6, 12, '#ffe38a', '#ffffff', 190, -80);
            break;
          }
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
          const wObj = strikeMeta.weapon || (this.hooks.getWeaponState ? this.hooks.getWeaponState().current : null);
          const wId = (wObj && wObj.id) || this._curHeroWeaponId();
          const gear = this.getWeaponGear(wId);
          const hasAf = (aid) => gear.affixes.some((a) => a.id === aid);
          const isHeavyStrike = strikeMeta.kind === 'slash3' || strikeMeta.kind === 'slam' || strikeMeta.kind === 'iai' || strikeMeta.kind === 'chargedDraw' || strikeMeta.kind === 'riposte';
          const isAirBackDualCrit = !!(wObj && wObj.airBackCrit && (isBackstab || strikeMeta.kind === 'airSlash'));
          const isSpearTipCrit = !!(wObj && wObj.sweetSpot && Math.abs(e.x - hero.x) >= 106);
          const crit = baseCrit || isStunCrit || isBackstab || isAirBackDualCrit || isSpearTipCrit || !!strikeMeta.switchStrike || this.perfectCritReady;

          // Sekiro-style Enemy & Boss Frontal Blade Deflect! Punishes careless J-mashing & creates real sword duels!
          const isFront = (hero.facing !== e.facing);
          if (e.boss && isFront && !crit && (e.state === 'chase' || e.state === 'recover') && e.guardCd <= 0) {
            e.deflectHits = (e.deflectHits || 0) + 1;
            if (e.deflectHits >= 2) {
              e.deflectHits = 0;
              e.guardCd = e.phase === 2 ? 1.45 : 2.1;
              const chip = Math.max(6, Math.round(baseDmg * 0.25));
              e.hp -= chip; e.poiseRegenT = 2.4;
              // Instant Sekiro Deflect-Riposte! (Player can Parry this for -4 Boss Posture!)
              e.state = 'windup'; e.stT = 0.24; e.hitDealt = false; e.moveKind = 'bossRiposte'; e.comboLeft = e.phase === 2 ? 1 : 0;
              SFX.parry();
              this.hooks.triggerShake(8);
              shockwaves.push({ x: e.x - e.facing * 26, y: e.y - e.h * 0.56, r: 10, maxR: 86, col: '#ffe38a', life: 0.22, max: 0.22, kind: 'impact' });
              spawnBurst(e.x - e.facing * 26, e.y - e.h * 0.56, 24, '#ffe38a', '#ffffff', 300, -50);
              spawnPopup(e.x, e.y - e.h - 22, '铿! 鬼将架刀反斩!', '#ffe38a', true);
              if (e.hp <= 0) { killedAny = true; this._killEnemy(e, knockDir, false); }
              continue;
            }
          }
          // Crimson Mirror Blade Dancer「镜反架势」— punishes mindless frontal light-spam with an instant Mirror Counter Flash!
          // Counterplay: Backstab, Slam/Iai/ChargedDraw/Breaker heavy shatter, or Parry her counter-flash for instant Stun!
          if (e.dancer && e.state === 'mirrorStance' && isFront) {
            if (isHeavyStrike || strikeMeta.shieldBreak || hasAf('breaker') || isBackstab) {
              e.state = 'stun'; e.stT = 2.0; e.poise = 0; e.flash = 1.0; e.mirrorCd = 4.6;
              SFX.parry(); SFX.explode(); this.hooks.triggerShake(10);
              shockwaves.push({ x: e.x, y: e.y - e.h * 0.56, r: 10, maxR: 112, col: '#9ee8ff', life: 0.26, max: 0.26 });
              spawnBurst(e.x, e.y - e.h * 0.56, 28, '#d8f6ff', '#ff4d6a', 310, -80);
              spawnPopup(e.x, e.y - e.h - 24, '💎 震碎镜盾! 破防暴击!', '#8cf0ff', true);
            } else {
              e.mirrorCd = 4.5;
              e.state = 'windup'; e.stT = 0.26; e.hitDealt = false; e.moveKind = 'mirrorCounter'; e.comboLeft = 0;
              e.flash = 0.65;
              SFX.parry(); this.hooks.triggerShake(7);
              shockwaves.push({ x: e.x - e.facing * 22, y: e.y - e.h * 0.56, r: 8, maxR: 88, col: '#d8f6ff', life: 0.22, max: 0.22, kind: 'impact' });
              spawnBurst(e.x - e.facing * 22, e.y - e.h * 0.56, 22, '#e6faff', '#ff4d6a', 290, -45);
              spawnPopup(e.x, e.y - e.h - 24, '✦ 叮! 镜反居合反击!', '#9ee8ff', true);
              continue;
            }
          }
          // Bronze Clockwork Golem Frontal Tower-Shield Guard!
          // Rewards Backstab, Ground Slam Break, Blood Scythe 3rd Cleave, Charged Draw-Slash, Iai Piercing, Riposte, or Perfect Parry!
          if (e.frontShield && isFront && e.state !== 'stun' && (e.shieldBrokenT || 0) <= 0 && (e.state === 'chase' || e.state === 'patrol' || e.state === 'recover')) {
            if (strikeMeta.shieldBreak || (hasAf('breaker') && isHeavyStrike) || strikeMeta.kind === 'slam' || strikeMeta.kind === 'iai' || strikeMeta.kind === 'chargedDraw' || strikeMeta.kind === 'riposte') {
              e.shieldBrokenT = 4.0;
              e.state = 'stun'; e.stT = 2.2; e.poise = 0; e.flash = 1.0;
              SFX.parry(); SFX.explode();
              this.hooks.triggerShake(11);
              shockwaves.push({ x: e.x, y: e.y - e.h * 0.55, r: 10, maxR: 118, col: '#f0b85a', life: 0.26, max: 0.26 });
              spawnBurst(e.x, e.y - e.h * 0.55, 28, '#f0b85a', '#6ef0b4', 300, -90);
              spawnPopup(e.x, e.y - e.h - 26, '💥 震碎青铜重盾! 按 F 处决!', '#ffe38a', true);
            } else if (!crit) {
              const chip = Math.max(4, Math.round(baseDmg * 0.22));
              e.hp -= chip; e.vx = knockDir * 42; e.flash = 0.55;
              SFX.parry();
              this.hooks.triggerShake(4.5);
              spawnBurst(e.x - e.facing * 26, e.y - e.h * 0.52, 18, '#f0b85a', '#7ce8b4', 240, -50);
              spawnPopup(e.x, e.y - e.h - 18, '🛡 青铜盾挡! 绕背/下砸/弹反破防', '#f2c872', false);
              if (e.hp <= 0) { killedAny = true; this._killEnemy(e, knockDir, false); }
              continue;
            }
          }
          if (e.canGuard && isFront && !crit && e.state === 'chase' && e.guardCd <= 0 && Math.random() < 0.45) {
            e.guardCd = 1.6;
            const chip = Math.max(4, Math.round(baseDmg * 0.30));
            e.hp -= chip;
            e.vx = knockDir * 90;
            // Instant counter-windup! Punishes lazy mashing & rewards Parry!
            e.state = 'windup'; e.stT = 0.28; e.hitDealt = false; e.comboLeft = 1;
            SFX.parry();
            spawnBurst(e.x - e.facing * 18, e.y - e.h * 0.58, 18, '#ffe38a', '#ffffff', 240, -50);
            spawnPopup(e.x, e.y - e.h - 18, '铿! 格挡反击!', '#ffe38a', false);
            if (e.hp <= 0) { killedAny = true; this._killEnemy(e, knockDir, false); }
            continue;
          }
          // Bamboo Shadow Shinobi Kawarimi Substitution Jutsu (替身术 — leaves a sliced bamboo log & leaps up throwing kunai! Bypassed by Crits / Backstabs / Stun!)
          if (e.ninja && (e.kawarimiLeft || 0) > 0 && isFront && !crit && e.state !== 'stun' && e.hp > 20) {
            e.kawarimiLeft--;
            const logX = e.x, logY = e.y;
            this.delayedFx.push({ kind: 'ninjaLog', x: logX, y: logY - 36, vy: -190, rot: 0, vr: knockDir * 8, t: 0.72, max: 0.72 });
            SFX.roll(); SFX.slash(false);
            spawnBurst(logX, logY - 56, 22, '#58e69a', '#e8ffe8', 220, -60);
            spawnPopup(logX, logY - e.h - 20, '🍃 烟玉替身术!', '#7ce8a8', true);
            const { wallL: wl, wallR: wr } = this._world();
            e.x = clamp(e.x - e.facing * 135, wl + 48, wr - 48);
            e.y = Math.max(120, e.y - 95);
            e.vy = -180; e.vx = -e.facing * 80; e.grounded = false;
            e.facing = hero.x >= e.x ? 1 : -1;
            e.state = 'windup'; e.stT = 0.26; e.hitDealt = false; e.moveKind = 'ninjaKunai'; e.comboLeft = 0;
            continue;
          }

          const riposteMult = (strikeMeta.kind === 'riposte' && wObj && wObj.riposteBonus) ? wObj.riposteBonus : 1.0;
          const switchMult = strikeMeta.switchStrike ? 1.25 : 1.0;
          const relId = this.activeRelic ? this.activeRelic.id : null;
          const bloodMult = (relId === 'relic_blood' && this.stats.hp < this.stats.maxHp * 0.5) ? 1.24 : 1.0;
          const flameMult = (relId === 'relic_flame' && (e.burnT || 0) > 0) ? 1.20 : 1.0;
          const frostShatter = (relId === 'relic_frost' && (e.frostT || 0) > 0 && (crit || strikeMeta.kind === 'slash3' || strikeMeta.kind === 'slam' || strikeMeta.kind === 'iai'));
          const frostMult = frostShatter ? 1.55 : 1.0;
          const maidenShieldMult = e.shieldedByMaiden ? 0.35 : 1.0;
          const afFlameMult = (hasAf('flame') && (e.burnT || 0) > 0) ? 1.25 : 1.0;
          const afBackMult = (hasAf('backstab') && isBackstab) ? 1.35 : 1.0;
          const afBreakMult = (hasAf('breaker') && isHeavyStrike) ? 1.22 : 1.0;
          const afFrostCrit = (hasAf('frost') && (e.frostT || 0) > 0 && crit) ? 0.25 : 0.0;
          const rawMult = gear.mult * this.stats.dmgMult * comboMult * riposteMult * switchMult * bloodMult * flameMult * frostMult * afFlameMult * afBackMult * afBreakMult;
          // Smooth Diminishing Returns above 2.35x so stacked builds feel super rewarding without 1-shotting Bosses!
          const effMult = rawMult > 2.35 ? (2.35 + (rawMult - 2.35) * 0.52) : rawMult;
          const dmg = Math.max(1, Math.round(baseDmg * effMult * maidenShieldMult * (crit ? (1.38 + this.stats.critBonus + afFrostCrit) : 1.0)));
          e.hp -= dmg;
          if (hasAf('flame')) { e.burnT = Math.max(e.burnT || 0, 3.2); e.burnTickT = Math.min(e.burnTickT || 0.5, 0.55); }
          if (hasAf('frost')) { e.frostT = Math.max(e.frostT || 0, 2.5); }
          if (hasAf('thunder') && crit && e.hp > 0) {
            const zDmg = Math.round(24 * gear.mult);
            e.hp -= zDmg; e.poise = Math.max(0, e.poise - 1);
            this.delayedFx.push({ kind: 'lightningZap', x: e.x, y: e.y - e.h * 0.58, facing: knockDir, t: 0.22, max: 0.22 });
            spawnPopup(e.x, e.y - e.h - 34, '⚡雷爆 +' + zDmg, '#7aefff', false);
          }
          if (e.shieldedByMaiden) {
            spawnBurst(e.x, e.y - e.h * 0.52, 8, '#c876ff', '#ffe38a', 150, -30);
          }
          e.flash = 1.0;
          e.hitJitter = crit ? 1.0 : 0.65;
          e.poiseRegenT = 2.6;
          if (strikeMeta.shockStun && !e.boss) { e.state = 'stun'; e.stT = 1.65; e.poise = 0; }
          // Active Starter Relic On-Hit Elemental Synergies!
          if (relId === 'relic_flame') {
            e.burnT = 3.2; e.burnTickT = Math.min(e.burnTickT || 0.5, 0.55);
          } else if (relId === 'relic_frost') {
            if (frostShatter) {
              e.frostT = 0;
              spawnBurst(e.x, e.y - e.h * 0.55, 22, '#9cf4ff', '#ffffff', 280, -80);
              spawnPopup(e.x, e.y - e.h - 32, '❄️ 碎冰重击!', '#8cf4ff', true);
            } else if (crit || strikeMeta.kind === 'slash3' || strikeMeta.kind === 'slam' || strikeMeta.kind === 'iai' || strikeMeta.kind === 'chargedDraw') {
              e.frostT = 2.8;
            }
          } else if (relId === 'relic_thunder') {
            this.relicHitCnt = (this.relicHitCnt || 0) + 1;
            if (crit || this.relicHitCnt >= 3) {
              this.relicHitCnt = 0;
              let arcs = 0;
              for (const other of this.enemies) {
                if (other.dead || other === e || arcs >= 2) continue;
                if (Math.hypot(other.x - e.x, other.y - e.y) < 260) {
                  arcs++;
                  this.hooks.slashLines.push({ x1: e.x, y1: e.y - e.h * 0.55, x2: other.x, y2: other.y - other.h * 0.55, life: 0.22, max: 0.22, col: '#58d4ff' });
                  other.poise = Math.max(0, other.poise - 1);
                  this._damageEnemyDirect(other, Math.round(28 * this.stats.dmgMult), false, knockDir, '⚡链雷');
                }
              }
            }
          }
          if (crit && wObj && wObj.lifestealCrit > 0 && this.stats.hp < this.stats.maxHp && (this.lifestealCd || 0) <= 0) {
            this.lifestealCd = 0.55;
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + wObj.lifestealCrit);
            this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
            spawnPopup(hero.x, hero.y - 114, '+' + wObj.lifestealCrit + (this._isZiyuan() ? ' 龙翼汲魂' : ' 血镰吸血'), '#e08aff', false);
            // Visual Blood-Drain Spirit Orb curving from enemy chest back into Feiyue!
            this.delayedFx.push({
              kind: 'bloodDrainOrb', x: e.x, y: e.y - e.h * 0.55,
              vx: (Math.random() - 0.5) * 160, vy: -140,
              t: 0.42, max: 0.42,
            });
          }
          if (isSpearTipCrit) {
            this.delayedFx.push({
              kind: 'lightningZap', x: e.x, y: e.y - e.h * 0.55,
              facing: knockDir, t: 0.22, max: 0.22,
            });
          }

          // Hyper-Armor check: Elite & Boss during windup/strike/ult CANNOT be cheaply stunlocked!
          const inArmor = e.hyperArmor && (e.state === 'windup' || e.state === 'strike' || e.state === 'bossJump' || e.state === 'bossIaiWarn' || e.state === 'bossStep' || e.state === 'bossUltCharge');
          if (!inArmor) {
            e.vx = knockDir * (crit ? (e.boss ? 70 : 210) : (e.boss ? 25 : 115));
            if (!e.boss && !e.elite) {
              if (strikeMeta.launch) { e.vy = -380; e.grounded = false; e.state = 'hurt'; e.stT = 0.42; }
              else if (strikeMeta.juggle && !e.grounded) { e.vy = Math.min(e.vy, -150); e.state = 'hurt'; e.stT = 0.30; }
            }
          }

          if (e.state !== 'stun') {
            e.poise -= crit ? 2 : 1;
            if (e.poise <= 0) {
              if (e.boss || e.elite) {
                e.state = 'stun'; e.stT = 2.0; e.poise = 0;
                spawnPopup(e.x, e.y - e.h - 24, this._z('🔥 架势崩解! 按 F 忍杀处决!', '🐉 架势崩解! 按 F 噬魂处决!'), '#ffe38a', true);
              } else if (!inArmor) {
                e.state = 'hurt'; e.stT = 0.28; e.poise = e.poiseMax;
              }
            }
          }

          if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.55) this._triggerBossPhase2(e);

          if (crit && this.stats.perks.sakuraMark && e.hp > 0) {
            this.delayedFx.push({
              kind: 'sakuraMark', target: e, x: e.x, y: e.y - e.h * 0.55,
              t: 0.55, max: 0.55,
              dmg: Math.round(dmg * 0.58 * (1 + (this.stats.perks.sakuraMark - 1) * 0.35)),
            });
          }

          if (this.stats.rallyHp > this.stats.hp && this.stats.rallyTimer > 0) {
            const recover = Math.min(this.stats.rallyHp - this.stats.hp, Math.max(3, Math.round(dmg * this.stats.rallyRatio)));
            this.stats.hp += recover;
            spawnPopup(hero.x, hero.y - 118, '+' + recover, '#ffbe5c', false);
          }

          hero.comboCount++;
          this.maxCombo = Math.max(this.maxCombo, hero.comboCount);
          hero.comboFade = 3.2;
          this.rankScore += crit ? 16 : 8;
          for (const m of [15, 30, 50]) {
            if (hero.comboCount >= m && !this.comboMilestones[m]) {
              this.comboMilestones[m] = true;
              this.triggerMilestone(this._z('🔥 ' + m + ' 连斩达成!', '🐉 ' + m + ' 连击达成!'), this._z(m >= 30 ? '剑意如虹 · 绯月无双态全开!' : '行云流水 · 保持攻势冲击更高评级!', m >= 30 ? '龙威盖世 · 紫渊真龙无双全开!' : '龙气澎湃 · 积攒龙魂化身真龙!'), this._z('#ffe38a', '#e89eff'));
            }
          }

          const pal = this._pal();
          const hitY = e.y - e.h * 0.54;
          const cutAng = strikeMeta.scarAng || (knockDir > 0 ? -0.48 : 0.48);
          spawnSlashScar(e.x, hitY, cutAng, crit ? 114 : 78);
          const label = e.shieldedByMaiden
            ? (dmg + ' 🛡结界减伤')
            : inArmor
              ? (dmg + ' 霸体')
              : strikeMeta.switchStrike
                ? (dmg + this._z(' 切刃派生!', ' 共鸣派生!'))
                : strikeMeta.dashStrike
                  ? (dmg + this._z(' 疾影突刺!', ' 龙影奔袭!'))
                  : isSpearTipCrit
                    ? (dmg + this._z(' 枪尖穿刺!', ' 逆鳞贯穿!'))
                    : (strikeMeta.launch && !e.boss && !e.elite ? (dmg + ' 挑空!') : isStunCrit ? (dmg + ' 破招暴击!') : isBackstab ? (dmg + ' 背刺暴击!') : crit ? (dmg + ' 暴击!') : String(dmg));
          // Directional blade-vector ink-splatter + white-hot cooling sparks (crowd-throttled for 60FPS multi-target strikes!)
          const sprayAng = knockDir > 0 ? cutAng * 0.5 : (Math.PI - cutAng * 0.5);
          const burstCnt = hitCount === 1 ? (crit ? 20 : 12) : (crit ? 10 : 6);
          spawnBurst(e.x, hitY, burstCnt, crit ? pal.slashAccent : pal.slashCol, '#ff6884', crit ? 320 : 220, -55, sprayAng);
          spawnPopup(e.x + (Math.random() * 14 - 7), e.y - e.h - 14, label, crit ? pal.slashAccent : '#fff3e4', crit);
          if (crit && hitCount <= 2) shockwaves.push({ x: e.x, y: hitY, r: 8, maxR: 72, col: pal.slashAccent, life: 0.22, max: 0.22 });

          // Crypt Bell Wraith Phase-Blink Evasion & Resonant Bell Toll when struck up close!
          if (e.wraith && e.hp > 0 && e.state !== 'stun' && (e.blinkCd || 0) <= 0 && Math.abs(hero.x - e.x) < 120) {
            SFX.bell();
            e.blinkCd = 3.4;
            const bx = clamp(e.x + (hero.x >= e.x ? -200 : 200), e.pMin, e.pMax);
            spawnBurst(e.x, e.y - 60, 14, '#b872ff', '#63f5ff', 180, -40);
            e.x = bx;
            spawnBurst(e.x, e.y - 60, 14, '#b872ff', '#ffe38a', 180, -40);
            spawnPopup(e.x, e.y - e.h - 20, '🔔 幽钟瞬移!', '#d29cff', false);
          }

          // Hades-Style Duo Blessing Combat Synergies (雷火天劫 / 冻血碎刃 / 极寒雷狱)!
          if (this.hasDuo('duo_stormfire') && (e.burnT || 0) > 0 && (this.duoStormCd || 0) <= 0 && e.hp > 0) {
            this.duoStormCd = 0.85;
            const sfDmg = Math.max(14, Math.round(dmg * 0.32));
            SFX.explode();
            shockwaves.push({ x: e.x, y: e.y - e.h * 0.52, r: 10, maxR: 132, col: '#ffae42', life: 0.26, max: 0.26 });
            this.delayedFx.push({ kind: 'lightningZap', x: e.x, y: e.y - e.h * 0.55, facing: knockDir, t: 0.22, max: 0.22 });
            spawnPopup(e.x, e.y - e.h - 46, '🔥⚡ 雷火天劫 +' + sfDmg, '#ffbe5c', true);
            for (const other of this.enemies) {
              if (!other.dead && Math.hypot(other.x - e.x, other.y - e.y) < 140) {
                other.poise = Math.max(0, other.poise - 1);
                this._damageEnemyDirect(other, sfDmg, false, knockDir, '⚡雷火');
              }
            }
          }
          if (this.hasDuo('duo_frostblood') && (e.frostT || 0) > 0 && e.hp > 0) {
            const fbDmg = Math.max(10, Math.round(dmg * 0.28));
            e.hp -= fbDmg;
            if (this.stats.hp < this.stats.maxHp && (this.frostBloodCd || 0) <= 0) {
              this.frostBloodCd = 0.55;
              this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 3);
              this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
            }
            spawnBurst(e.x, e.y - e.h * 0.54, 10, '#7cf2ff', '#ff4268', 210, -60);
            spawnPopup(e.x, e.y - e.h - 44, '❄️🩸 冻血碎刃 +' + fbDmg, '#8cf4ff', false);
          }
          if (this.hasDuo('duo_cryothunder') && (crit || hasAf('thunder')) && e.hp > 0) {
            e.frostT = Math.max(e.frostT || 0, 2.2);
            this.perfectCritReady = true;
          }
          // 紫苑专属：紫渊龙印（人形态叠印 → 真龙形态引爆真伤 + 龙魂续航！）
          if (this._isZiyuan() && e.hp > 0) {
            const soulMult = (this.stats.perks.soulFlow ? 1.45 : 1.0) * (this._curHeroWeaponId() === 'spear' ? 1.35 : 1.0);
            if (!hero.dragonForm) {
              e.dragonMark = Math.min(3, (e.dragonMark || 0) + 1);
              e.dragonMarkT = 7.0;
              hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 5.5 * soulMult);
            } else {
              hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 3.0);
              if (this.stats.perks.abyssBreath && (strikeMeta.kind === 'iai' || strikeMeta.kind === 'slam')) {
                e.burnT = Math.max(e.burnT || 0, 3.2);
              }
              if ((e.dragonMark || 0) > 0) {
                const stacks = e.dragonMark;
                e.dragonMark = 0; e.dragonMarkT = 0;
                const markBonus = this.stats.perks.dragonFury ? 1.5 : 1.0;
                const popDmg = Math.max(16, Math.round(dmg * 0.24 * stacks * markBonus));
                e.hp -= popDmg;
                const heal = (stacks >= 3 ? 8 : 0) + (this.stats.perks.dragonBlood ? 6 : 0);
                if (heal > 0) {
                  this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
                  this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
                }
                if (stacks >= 3) hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 12);
                shockwaves.push({ x: e.x, y: e.y - e.h * 0.52, r: 10, maxR: 96 + stacks * 16, col: '#d858ff', life: 0.26, max: 0.26 });
                spawnBurst(e.x, e.y - e.h * 0.52, 16 + stacks * 4, '#d858ff', '#ffe078', 240, -70);
                spawnPopup(e.x, e.y - e.h - 38, '🐉 引爆' + stacks + '层龙印 +' + popDmg + (heal ? (' +' + heal + 'HP') : ''), '#f0a8ff', true);
              }
            }
          }
          if (e.hp <= 0) { killedAny = true; this._killEnemy(e, knockDir, false); }
        }
      }

      if (killedAny && strikeMeta.kind === 'iai' && this.stats.perks.thunderIai) {
        this.iaiCD = 0;
        spawnPopup(hero.x, hero.y - 148, this._z('⚡ 疾雷居合 · 冷却重置!', '⚡ 紫雷龙啸 · Q冷却重置!'), '#d482ff', true);
      }

      if (hitCount > 0) {
        const hadCrit = baseCrit || this.perfectCritReady || !!strikeMeta.switchStrike;
        this.perfectCritReady = false;
        // Snappy Dead-Cells Hitstop (44ms crit / 24ms light) — crisp punch without feeling stuttery in crowds!
        this.hooks.setHitstop(hadCrit ? 0.044 : 0.024);
        // Directional Camera Impact Kick along strike vector for visceral tactile punch!
        triggerShake(hadCrit ? 8.5 : 4.2, knockDir * (hadCrit ? 8 : 4), hadCrit ? -2.5 : -1.2);
        if (hadCrit) {
          if (this.hooks.haptic) this.hooks.haptic(14);
          triggerZoomPunch(0.06);
          triggerImpactFrame('crimson', 0.040);
          if (this.hooks.spawnDebris) this.hooks.spawnDebris(hero.x + knockDir * 86, hero.y, 5, '#423650', 200);
        }
        SFX.hit(hadCrit, hero.comboCount);
        if (hadCrit) flash(this._pal().slashCol, 0.12);
      }
      return hitCount;
    }

    triggerDragonBurst(x, y, radius = 240, dmg = 48) {
      if (!this.active) return 0;
      const { hero, shockwaves, spawnBurst, spawnPopup } = this.hooks;
      let hit = 0;
      const markBonus = this.stats.perks.dragonFury ? 1.5 : 1.0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const dx = e.x - x;
        const dy = (e.y - e.h * 0.5) - y;
        if (Math.hypot(dx, dy) > radius + (e.w || 32) * 0.5) continue;
        hit++;
        const kDir = dx >= 0 ? 1 : -1;
        e.alerted = true;
        e.vx = kDir * (e.boss ? 160 : 340);
        if (!e.boss && e.grounded) e.vy = -180;
        e.poise = Math.max(0, (e.poise || 0) - 2);
        if (e.frontShield) e.shieldBrokenT = Math.max(e.shieldBrokenT || 0, 3.5);
        if (e.poise <= 0 && !e.boss) { e.state = 'stun'; e.stT = Math.max(e.stT || 0, 1.5); }
        let total = Math.round(dmg * this.stats.dmgMult);
        if ((e.dragonMark || 0) > 0) {
          const st = e.dragonMark;
          e.dragonMark = 0; e.dragonMarkT = 0;
          const pop = Math.max(18, Math.round(total * 0.42 * st * markBonus));
          total += pop;
          if (st >= 3 && hero) hero.dragonGauge = Math.min(100, (hero.dragonGauge || 0) + 10);
          spawnPopup(e.x, e.y - e.h - 36, '🐉 龙吼引爆' + st + '印 +' + pop, '#f0a8ff', true);
        }
        shockwaves.push({ x: e.x, y: e.y - e.h * 0.5, r: 8, maxR: 88, col: '#d858ff', life: 0.24, max: 0.24 });
        spawnBurst(e.x, e.y - e.h * 0.5, 16, '#d858ff', '#ffe078', 240, -70);
        this._damageEnemyDirect(e, total, true, kDir, '龙吼!');
      }
      return hit;
    }

    _damageEnemyDirect(e, dmg, crit, knockDir, tag) {
      if (e.dead) return;
      e.alerted = true;
      const finalDmg = e.shieldedByMaiden ? Math.max(1, Math.round(dmg * 0.35)) : dmg;
      e.hp -= finalDmg; e.flash = 1.0;
      const hitY = e.y - e.h * 0.55;
      this.hooks.spawnSlashScar(e.x, hitY, (Math.random() - 0.5) * 1.4, 82);
      this.hooks.spawnBurst(e.x, hitY, 16, e.shieldedByMaiden ? '#c876ff' : (crit ? '#ffe38a' : '#ff4d6a'), '#ffffff', 220, -60);
      this.hooks.spawnPopup(e.x, e.y - e.h - 16, finalDmg + (e.shieldedByMaiden ? ' 🛡减伤' : (tag ? (' ' + tag) : '')), e.shieldedByMaiden ? '#d8a2ff' : (crit ? '#ffe38a' : '#fff3e4'), crit);
      if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.55) this._triggerBossPhase2(e);
      if (e.hp <= 0) this._killEnemy(e, knockDir, false);
    }

    _shatterPot(pt) {
      if (!pt || !pt.alive) return;
      pt.alive = false;
      const { SFX, spawnBurst, spawnPopup } = this.hooks;
      SFX.enemyDie();
      spawnBurst(pt.x, pt.y - 16, 16, '#c8343c', '#f2d8b4', 210, -110);
      if (this.hooks.spawnDebris) this.hooks.spawnDebris(pt.x, pt.y - 12, 8, '#8c222a', 190);
      const cnt = 3 + Math.floor(Math.random() * 3);
      for (let k = 0; k < cnt; k++) {
        this.orbs.push({ x: pt.x, y: pt.y - 18, vx: (Math.random() - 0.5) * 190, vy: -150 - Math.random() * 120, life: 0 });
      }
      if (Math.random() < 0.28) {
        this.pickups.push({ x: pt.x, y: pt.y - 16, vy: -220, kind: 'food', heal: 18 });
        spawnPopup(pt.x, pt.y - 46, '🏺 碎坛得团子!', '#ff9eb4', false);
      }
    }

    _spawnChallengeWave(chalId, wave, ax, ay, sealL, sealR) {
      const bc = this._curBcTier();
      const { getFloorY } = this._world();
      const specs = wave === 1
        ? [
            { type: 'mirrorDancer', dx: -165, dy: 0,    affix: null },
            { type: 'pyroGremlin',  dx: 155,  dy: 0,    affix: null },
            { type: 'palaceRonin',  dx: 195,  dy: 0,    affix: 'flame' },
          ]
        : [
            { type: 'chainWarden',  dx: -185, dy: 0,   affix: 'phantom' },
            { type: 'miasmaToad',   dx: 135,  dy: 0,   affix: 'storm' },
            { type: 'soulShrineMaiden', dx: 185, dy: -90, affix: null },
          ];
      specs.forEach((sp, i) => {
        const tpl = ENEMY_TEMPLATES[sp.type] || ENEMY_TEMPLATES.palaceRonin;
        const sx = clamp(ax + sp.dx, sealL + 46, sealR - 46);
        const sy = getFloorY(sx) + sp.dy;
        const maxHp = Math.round(tpl.maxHp * bc.hpMult * (sp.affix ? 1.35 : 1));
        this.enemies.push({
          id: chalId + '_w' + wave + '_' + i + '_' + Date.now(),
          type: sp.type, name: tpl.name, tpl, affix: sp.affix,
          x: sx, y: sy, homeY: sy, vx: 0, vy: 0, grounded: !tpl.float,
          facing: sx >= ax ? -1 : 1, w: tpl.w, h: tpl.h,
          hp: maxHp, maxHp, dmg: Math.round(tpl.dmg * bc.dmgMult),
          speed: tpl.speed, patrolSpd: tpl.patrolSpd, range: tpl.range,
          cells: Math.max(4, Math.round((tpl.cells + 5) * bc.cellMult)),
          poise: tpl.poise, poiseMax: tpl.poise,
          elite: false, boss: false, ranged: !!tpl.ranged, hound: !!tpl.hound,
          ninja: !!tpl.ninja, golem: !!tpl.golem, wraith: !!tpl.wraith, frontShield: !!tpl.frontShield,
          kamikaze: !!tpl.kamikaze, tengu: !!tpl.tengu, maiden: !!tpl.maiden, float: !!tpl.float,
          pyro: !!tpl.pyro, warden: !!tpl.warden, dancer: !!tpl.dancer, toad: !!tpl.toad,
          canGuard: !!tpl.canGuard, hyperArmor: !!tpl.hyperArmor,
          blinkCd: 1.4, shieldBrokenT: 0, spellStep: i % 2, hookCd: 1.5, mirrorCd: 1.8, toadStep: i % 2,
          shieldTargets: [], shieldedByMaiden: false, pendulumHitCd: 0,
          affixCd: 1.6, affixWarnT: 0, flameTrailCd: 0.25,
          kawarimiLeft: tpl.ninja ? 1 : 0, howlUsed: false, enrageT: 0, backflipCd: 0, toxicCd: 0,
          pMin: sealL + 40, pMax: sealR - 40, zone: this.currentRoomId, arenaId: chalId,
          alerted: true, alertFlash: 1.0, state: 'chase', stT: 0, cd: 0.35 + i * 0.14,
          moveKind: 'normal', comboLeft: 0, iaiChain: 0, arrowsLeft: 0, phase: 1,
          ultUsed: false, ultCd: 0, ultLines: null, poiseRegenT: 0, deflectHits: 0,
          iaiY: sy - 72, iaiStartX: sx, iaiEndX: sx, hitDealt: false, flash: 0.7, guardCd: 0, walkPh: i * 1.4,
          windupDur: tpl.windup, strikeDur: tpl.strike, recoverDur: tpl.recover, slashArcT: 0, dead: false,
        });
        this.hooks.spawnBurst(sx, sy - 56, 18, '#ff3458', '#ffe38a', 220, -80);
      });
    }

    _kamikazeChainBlast(src) {
      if (src._kamikazeBlasted) return;
      src._kamikazeBlasted = true;
      const { SFX, spawnBurst, spawnPopup, shockwaves, triggerShake, triggerZoomPunch } = this.hooks;
      const cx = src.x, cy = src.y - 24;
      SFX.explode();
      triggerShake(12); triggerZoomPunch(0.08);
      shockwaves.push({ x: cx, y: cy, r: 12, maxR: 182, col: '#ff3458', life: 0.34, max: 0.34 });
      shockwaves.push({ x: cx, y: cy, r: 8, maxR: 125, col: '#ffe38a', life: 0.26, max: 0.26 });
      spawnBurst(cx, cy, 36, '#ff3458', '#ffe38a', 340, -120);
      const blastDmg = Math.round(95 * this.stats.dmgMult);
      let blasted = 0;
      for (const other of this.enemies) {
        if (other.dead || other === src) continue;
        if (Math.hypot(other.x - cx, (other.y - other.h * 0.5) - cy) < 182) {
          blasted++;
          if (!other.boss) { other.state = 'stun'; other.stT = 1.5; other.poise = 0; }
          else { other.poise = Math.max(0, other.poise - 2); }
          this._damageEnemyDirect(other, blastDmg, true, other.x >= cx ? 1 : -1, '妖爆连锁!');
        }
      }
      if (blasted > 0) {
        spawnPopup(cx, cy - 52, '💥 妖爆连锁 ×' + blasted + '!', '#ffe38a', true);
      }
    }

    _triggerBossPhase2(b) {
      const isBro = !!b.brotherBoss;
      b.phase = 2;
      b.speed = Math.round(b.speed * 1.24);
      b.windupDur *= 0.80;
      b.recoverDur *= 0.72;
      b.poise = b.poiseMax;
      b.state = 'recover'; b.stT = 0.44;
      this.hooks.SFX.bossRoar();
      if (this.hooks.onBossPhase2) this.hooks.onBossPhase2();
      this.hooks.triggerShake(18);
      this.hooks.triggerZoomPunch(0.14);
      this.hooks.triggerImpactFrame('crimson', 0.11);
      this.hooks.shockwaves.push({ x: b.x, y: b.y - 4, r: 16, maxR: 300, col: isBro ? '#b84cff' : '#ff2448', life: 0.44, max: 0.44, kind: 'ground' });
      this.hooks.spawnBurst(b.x, b.y - 90, 52, isBro ? '#b84cff' : '#ff2448', '#ffe38a', 380, -140);
      // Phase 2 blast sends twin shock waves outward!
      for (const dir of [-1, 1]) {
        this.delayedFx.push({ kind: isBro ? 'abyssTideWall' : 'bossFireWave', x: b.x + dir * 32, y: b.y, vx: dir * (isBro ? 410 : 480), t: 1.5, max: 1.5, dmg: Math.round(b.dmg * 0.85), hitHero: false });
      }
      if (isBro) {
        this.bossDialogue = this._isZiyuan()
          ? { speaker: '沧溟', line: '「紫苑……我的龙角早已碎在血渊里，快逃！」', replySpeaker: '紫苑', reply: '「不！皇兄，这一击由我亲手斩断龙咒！」', col: '#d88cff', t: 3.8, max: 3.8 }
          : { speaker: '沧溟', line: '「既敢踏入死渊，便见识紫渊皇族最后的怒潮！」', replySpeaker: '', reply: '', col: '#d88cff', t: 3.4, max: 3.4 };
      }
      this.hooks.spawnPopup(b.x, b.y - b.h - 32, isBro ? '☠ 二阶段 · 真龙堕天 · 血渊龙脉解放!!' : '🔥 业火修罗 · 二阶段血月狂化!', isBro ? '#d88cff' : '#ff4d6a', true);
    }

    _cutHangingBrazier(hb) {
      if (!hb || hb.state !== 'hanging') return;
      hb.state = 'falling';
      hb.vy = 140;
      this.hooks.SFX.parry();
      this.hooks.spawnBurst(hb.x, hb.y - 26, 14, '#ffe38a', '#ff6432', 190, -50);
      this.hooks.spawnPopup(hb.x, hb.y - 46, '⛓ 断链落火!', '#ffe38a', false);
    }

    hasSlamFloorBelow(hx, hy) {
      if (!this.active || this.dead) return false;
      for (const sf of (this.slamFloors || [])) {
        if (sf.broken) continue;
        if (Math.abs(hx - sf.x) < (sf.w || 96) * 0.5 + 52 && hy <= sf.y + 18 && (sf.y - hy) < 290) {
          return true;
        }
      }
      return false;
    }

    onHeroSlamLand(hx, hy) {
      if (!this.active || this.dead) return false;
      const { SFX, spawnBurst, spawnPopup, shockwaves, triggerShake, triggerZoomPunch } = this.hooks;
      for (const sf of (this.slamFloors || [])) {
        if (sf.broken) continue;
        if (Math.abs(hx - sf.x) < sf.w * 0.5 + 42 && Math.abs(hy - sf.y) < 42) {
          sf.broken = true;
          SFX.explode(); SFX.portal();
          triggerShake(15); triggerZoomPunch(0.11);
          shockwaves.push({ x: sf.x, y: sf.y - 4, r: 14, maxR: 185, col: '#ffe38a', life: 0.36, max: 0.36, kind: 'ground' });
          shockwaves.push({ x: sf.x, y: sf.y - 4, r: 10, maxR: 125, col: '#c468ff', life: 0.30, max: 0.30, kind: 'ground' });
          spawnBurst(sf.x, sf.y - 10, 40, '#ffe38a', '#9c78c8', 320, -180);
          for (let k = 0; k < 22; k++) {
            this.orbs.push({ x: sf.x + (Math.random() - 0.5) * 44, y: sf.y - 18, vx: (Math.random() - 0.5) * 300, vy: -220 - Math.random() * 190, life: 0 });
          }
          this.pickups.push({ x: sf.x - 26, y: sf.y - 16, vy: -240, kind: 'food', heal: 30 });
          this.spawnWeaponDrop(sf.x + 26, sf.y - 24, sf.rarity || 2);
          spawnPopup(sf.x, sf.y - 118, '💎 下砸破地 · 震出朱汐地底秘藏!', '#ffe38a', true);
          this.triggerMilestone('💎 下砸破地 · 发现隐藏秘窖!', '喷出词条神兵 + 22 月魄雨 & 秘制团子!', '#ffe38a');
          return true;
        }
      }
      return false;
    }

    _detonateHangingBell(hbl) {
      hbl.state = 'done';
      const { SFX, spawnBurst, spawnPopup, triggerShake, triggerZoomPunch, triggerImpactFrame, shockwaves } = this.hooks;
      SFX.bell(); SFX.slam(); SFX.explode();
      triggerShake(16); triggerZoomPunch(0.11); triggerImpactFrame('parry', 0.08);
      shockwaves.push({ x: hbl.x, y: hbl.y - 10, r: 16, maxR: 228, col: '#ffe38a', life: 0.38, max: 0.38, kind: 'ground' });
      shockwaves.push({ x: hbl.x, y: hbl.y - 10, r: 12, maxR: 168, col: '#c468ff', life: 0.32, max: 0.32 });
      spawnBurst(hbl.x, hbl.y - 18, 44, '#f2c256', '#c468ff', 350, -160);
      spawnPopup(hbl.x, hbl.y - 104, '🔔 梵钟天降 · 震碎重盾重砸!!', '#ffe38a', true);
      const dmg = Math.round(145 * Math.min(1.6, this.stats.dmgMult));
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - hbl.x, e.y - hbl.y) < 180) {
          if (e.frontShield) e.shieldBrokenT = 4.2;
          if (!e.boss) { e.state = 'stun'; e.stT = 2.2; e.poise = 0; }
          else { e.poise = Math.max(0, e.poise - 4); }
          this._damageEnemyDirect(e, dmg, true, e.x >= hbl.x ? 1 : -1, '🔔梵钟重砸!');
        }
      }
    }

    _detonateHangingBrazier(hb) {
      hb.state = 'done';
      const { SFX, spawnBurst, spawnPopup, triggerShake, triggerZoomPunch, triggerImpactFrame, shockwaves } = this.hooks;
      SFX.explode(); SFX.slam();
      triggerShake(14, 0, 8); triggerZoomPunch(0.09); triggerImpactFrame('crimson', 0.064);
      if (this.hooks.spawnDebris) this.hooks.spawnDebris(hb.x, hb.y, 10, '#3d2838', 250);
      shockwaves.push({ x: hb.x, y: hb.y - 6, r: 16, maxR: 210, col: '#ff5c28', life: 0.34, max: 0.34, kind: 'ground' });
      shockwaves.push({ x: hb.x, y: hb.y - 24, r: 12, maxR: 155, col: '#ffe38a', life: 0.28, max: 0.28 });
      spawnBurst(hb.x, hb.y - 28, 30, '#ff5c28', '#ffe38a', 340, -150);
      spawnPopup(hb.x, hb.y - 98, '🔥 断链天火砸杀!', '#ffae42', true);
      const dmg = Math.round(105 * Math.min(1.6, this.stats.dmgMult));
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - hb.x, e.y - hb.y) < 205) {
          if (e.frontShield) e.shieldBrokenT = 4.0;
          if (!e.boss) { e.state = 'stun'; e.stT = 1.7; e.poise = 0; }
          else { e.poise = Math.max(0, e.poise - 3); }
          e.burnT = 3.5;
          this._damageEnemyDirect(e, dmg, true, e.x >= hb.x ? 1 : -1, '天火砸杀!');
        }
      }
    }

    _detonateBrazier(br) {
      if (!br.alive) return;
      br.alive = false;
      const { SFX, spawnBurst, spawnPopup, triggerShake, triggerZoomPunch, triggerImpactFrame, shockwaves } = this.hooks;
      SFX.explode();
      triggerShake(12); triggerZoomPunch(0.07); triggerImpactFrame('crimson', 0.055);
      shockwaves.push({ x: br.x, y: br.y - 26, r: 14, maxR: 185, col: '#ff6432', life: 0.32, max: 0.32 });
      spawnBurst(br.x, br.y - 28, 24, '#ff682c', '#ffe38a', 300, -130);
      spawnPopup(br.x, br.y - 88, '🔥 宫灯火油爆燃!', '#ffae42', true);
      const dmg = Math.round(80 * Math.min(1.5, this.stats.dmgMult));
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - br.x, e.y - br.y) < 195) {
          if (!e.boss && !e.elite) { e.vy = -340; e.grounded = false; e.state = 'hurt'; e.stT = 0.5; }
          e.vx = (e.x >= br.x ? 1 : -1) * 260;
          this._damageEnemyDirect(e, dmg, true, e.x >= br.x ? 1 : -1, '爆燃!');
        }
      }
    }

    _spawnOrbs(x, y, totalCount, knockDir = 0) {
      // Smart Orb Batching: collapses excess orb showers into gilded 5x orbs so multi-kills NEVER drop FPS!
      let rem = Math.max(0, Math.round(totalCount));
      while (rem >= 5 && (rem > 6 || this.orbs.length > 20)) {
        this.orbs.push({
          x: x + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 24,
          vx: knockDir * (35 + Math.random() * 120) + (Math.random() - 0.5) * 180,
          vy: -155 - Math.random() * 170, life: 0, val: 5,
        });
        rem -= 5;
      }
      for (let i = 0; i < rem; i++) {
        this.orbs.push({
          x: x + (Math.random() - 0.5) * 32, y: y + (Math.random() - 0.5) * 24,
          vx: knockDir * (35 + Math.random() * 120) + (Math.random() - 0.5) * 160,
          vy: -140 - Math.random() * 160, life: 0, val: 1,
        });
      }
    }

    _killEnemy(e, knockDir, isExec) {
      e.dead = true;
      this.kills++;
      this.noHitStreak++;
      if (this.activeRelic && this.activeRelic.id === 'relic_blood' && this.stats.hp < this.stats.maxHp) {
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 5);
        this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 122, '🩸 +5 绯血狂宴', '#ff6488', false);
      }
      if (this._weaponHasAffix(this._curHeroWeaponId(), 'leech') && this.stats.hp < this.stats.maxHp) {
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 4);
        this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 134, '🩸 +4 嗜血收割', '#ff7898', false);
      }
      if (this.hasDuo('duo_hellblood') && (e.burnT || 0) > 0) {
        if ((this.hellbloodStacks || 0) < 15) {
          this.hellbloodStacks = (this.hellbloodStacks || 0) + 1;
          this.stats.dmgMult += 0.015;
        }
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 5);
        this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
        this.hooks.shockwaves.push({ x: e.x, y: e.y - e.h * 0.5, r: 12, maxR: 138, col: '#ff4268', life: 0.28, max: 0.28 });
        this.hooks.spawnBurst(e.x, e.y - e.h * 0.5, 16, '#ff4268', '#ffe38a', 240, -85);
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 148, '🔥🩸 修罗血焰! 永久攻+' + Math.round(this.hellbloodStacks * 1.5) + '% & +5HP', '#ff6484', true);
      }
      if (this._isZiyuan()) {
        const h = this.hooks.hero;
        if (h.dragonForm) {
          h.dragonGauge = Math.min(100, (h.dragonGauge || 0) + 14);
          if (this.stats.perks.dragonBlood && this.stats.hp < this.stats.maxHp) {
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 6);
            this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          }
        } else {
          const soulMult = (this.stats.perks.soulFlow ? 1.45 : 1.0) * (this._curHeroWeaponId() === 'spear' ? 1.35 : 1.0);
          h.dragonGauge = Math.min(100, (h.dragonGauge || 0) + 11 * soulMult);
        }
      }
      if (this.curseKillsLeft > 0) {
        this.curseKillsLeft--;
        if (this.curseKillsLeft === 0) {
          const heal = Math.round(this.stats.maxHp * 0.30);
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          this.hooks.SFX.portal();
          this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 142, '✨ 诅咒破除! 恢复 +' + heal + ' HP!', '#8cffbe', true);
        }
      }
      // Dead Cells / Hades No-Hit Kill Streak Bounty (every 10 no-hit kills!)
      if (this.noHitStreak > 0 && this.noHitStreak % 10 === 0) {
        this.noHitBounties++;
        const heal = 10;
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
        this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
        this._spawnOrbs(e.x, e.y - 50, 12, 0);
        this.hooks.SFX.portal();
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 156, '🏆 无伤 ' + this.noHitStreak + ' 斩赏金! 月魄雨 & +10HP!', '#ffe38a', true);
        if (!this.scrollPending && !e.boss) {
          setTimeout(() => { if (this.active && !this.dead && !this.scrollPending) this._openScrollPicker(); }, 520);
        }
      }
      this.rankScore += e.boss ? 140 : (e.elite ? 60 : 24);
      const { spawnBurst, spawnPopup, shockwaves, SFX, triggerZoomPunch, triggerImpactFrame, triggerKillSlow } = this.hooks;
      SFX.enemyDie();
      if (e.boss) {
        if (this.hooks.haptic) this.hooks.haptic([45, 30, 65]);
        triggerZoomPunch(0.18); triggerImpactFrame('execute', 0.18); this.hooks.setHitstop(0.14);
        if (triggerKillSlow) triggerKillSlow(1.25);
        if (this.hooks.triggerBossFinisher) {
          if (e.brotherBoss) {
            this.bossDialogue = this._isZiyuan()
              ? { speaker: '沧溟', line: '「……谢谢你，紫苑。龙宫的潮水……终于安静了。」', replySpeaker: '', reply: '', col: '#a8f0ff', t: 4.0, max: 4.0 }
              : { speaker: '沧溟', line: '「……若妹妹还活着，代我告诉她，别再回头……」', replySpeaker: '', reply: '', col: '#a8f0ff', t: 4.0, max: 4.0 };
            this.hooks.triggerBossFinisher(
              this._isZiyuan() ? '龙 咒 斩 断' : '堕 龙 伏 诛',
              this._isZiyuan() ? '皇兄，安息吧……紫渊由我来守护。' : '紫渊堕龙太子 · 沧溟 — 归于长眠'
            );
          } else {
            this.hooks.triggerBossFinisher('斩 · 业火修罗', '第一章 · 朱汐宫天守肃清');
          }
        }
      } else if (e.elite) {
        if (this.hooks.haptic) this.hooks.haptic([24, 20, 32]);
        triggerZoomPunch(0.12); triggerImpactFrame('crimson', 0.10);
        if (triggerKillSlow) triggerKillSlow(0.38);
      }
      spawnBurst(e.x, e.y - e.h * 0.52, e.boss ? 60 : (e.elite ? 36 : 22), e.brotherBoss ? '#b84cff' : '#ff2e52', '#ffe38a', e.boss ? 390 : 300, -120);
      shockwaves.push({ x: e.x, y: e.y - e.h * 0.5, r: 12, maxR: e.boss ? 240 : (e.elite ? 124 : 76), col: e.brotherBoss ? '#c05cff' : '#ff4264', life: 0.34, max: 0.34 });
      spawnPopup(e.x, e.y - e.h - 26, e.brotherBoss ? '🏆 紫渊堕龙太子 · 沧溟 · 龙咒解除!' : (e.boss ? '🏆 绯铠鬼门将 · 斩首讨伐!' : (e.elite ? ('☠ ' + e.name + ' 击破!') : (e.affix ? '👑 精英变异击破!' : '斩杀!'))), '#ffe38a', e.elite || e.boss || !!e.affix);
      if (e.affix) {
        this.pickups.push({ x: e.x, y: e.y - 20, vy: -230, kind: 'food', heal: 24 });
        if (Math.random() < 0.78) this.spawnWeaponDrop(e.x + 18, e.y - 24, 1);
      }

      // Kamikaze Spider killed mid-flight triggers Chain Explosion against nearby foes!
      if (e.kamikaze && !e._selfDetonated) {
        this._kamikazeChainBlast(e);
      }
      // Soul Shrine Maiden killed shatters all linked shields & stuns protected allies!
      if (e.maiden) {
        let shattered = 0;
        for (const ally of this.enemies) {
          if (ally.dead || ally === e || !ally.shieldedByMaiden) continue;
          if (Math.hypot(ally.x - e.x, ally.y - e.y) < 430) {
            ally.shieldedByMaiden = false;
            if (!ally.boss) { ally.state = 'stun'; ally.stT = 1.7; ally.poise = 0; }
            else { ally.poise = Math.max(0, ally.poise - 3); }
            ally.flash = 1.0;
            shattered++;
            shockwaves.push({ x: ally.x, y: ally.y - ally.h * 0.55, r: 10, maxR: 88, col: '#d482ff', life: 0.28, max: 0.28 });
            spawnBurst(ally.x, ally.y - ally.h * 0.55, 22, '#c468ff', '#ffe38a', 260, -80);
          }
        }
        e.shieldTargets = [];
        if (shattered > 0) {
          SFX.bell();
          this.hooks.triggerShake(10);
          spawnPopup(e.x, e.y - e.h - 46, '💥 结界崩解! 全体破防!', '#e4a6ff', true);
        }
      }

      this.corpses.push({
        x: e.x, y: e.y, tpl: e.tpl, facing: e.facing,
        ux: 0, uy: 0, uvx: knockDir * 125, uvy: -105, urot: 0, uvr: knockDir * 2.9,
        lx: 0, ly: 0, lvx: -knockDir * 35,
        life: 0.78, max: 0.78,
      });

      const rankCellMult = this.rankScore >= 175 ? 1.25 : 1.0;
      const cellCount = Math.round((isExec ? e.cells * 2 : e.cells) * rankCellMult);
      this._spawnOrbs(e.x, e.y - e.h * 0.55, cellCount, knockDir);

      if (e.arenaId === 'elite') {
        const rem = this.enemies.filter((x) => !x.dead && x.arenaId === 'elite').length;
        if (rem === 0 && !this.clearedArenas.elite) {
          this.clearedArenas.elite = true;
          if (this.activeSeal && this.activeSeal.id === 'elite') this.activeSeal = null;
          SFX.portal();
          this.pickups.push({ x: e.x, y: e.y - 24, vy: -240, kind: 'food', heal: 42 });
          this.spawnWeaponDrop(e.x + 28, e.y - 26, 2);
          spawnPopup(e.x, e.y - 140, this._z('🔓 精英结界解除! 掉落史诗神兵、红月卷轴与烤肉!', '🔓 精英结界解除! 掉落史诗龙髓、红月卷轴与烤肉!'), '#ffe38a', true);
          setTimeout(() => { if (this.active && !this.dead) this._openScrollPicker(); }, 650);
        }
      } else if (e.arenaId === 'boss') {
        this.clearedArenas.boss = true;
        this.activeSeal = null;
        setTimeout(() => { if (this.active && !this.dead) this._triggerStage1Victory(); }, 1480);
      } else if (e.arenaId && this.activeSeal && this.activeSeal.isEventAmbush && this.activeSeal.id === e.arenaId) {
        const rem = this.enemies.filter((x) => !x.dead && x.arenaId === e.arenaId).length;
        if (rem === 0) {
          const ax = this.activeSeal.altarX, ay = this.activeSeal.altarY;
          const rw = this.activeSeal.reward || {};
          this.activeSeal = null;
          if (rw.buffShura) {
            this.stats.dmgMult += 0.18;
            this.stats.iaiCdMult = Math.max(0.45, (this.stats.iaiCdMult || 1) * 0.75);
          }
          const orbCnt = Math.min(36, rw.cells || 24);
          for (let k = 0; k < orbCnt; k++) {
            this.orbs.push({ x: ax + (Math.random() - 0.5) * 54, y: ay - 46, vx: (Math.random() - 0.5) * 320, vy: -200 - Math.random() * 180, life: 0 });
          }
          if (rw.rarity) this.spawnWeaponDrop(ax + 32, ay - 26, rw.rarity);
          SFX.bell(); SFX.portal();
          this.triggerMilestone(rw.title || '🏆 奇遇伏击大捷!', rw.sub || '获得丰厚战利品!', rw.col || '#ffe38a');
          spawnPopup(ax, ay - 134, (rw.title || '🏆 奇遇大胜!') + ' ' + (rw.sub || ''), rw.col || '#ffe38a', true);
          if (rw.scroll) setTimeout(() => { if (this.active && !this.dead && !this.scrollPending) this._openScrollPicker(); }, 520);
        }
      } else if (e.arenaId && this.activeSeal && this.activeSeal.isChallenge && this.activeSeal.id === e.arenaId) {
        const rem = this.enemies.filter((x) => !x.dead && x.arenaId === e.arenaId).length;
        if (rem === 0) {
          if (this.activeSeal.wave === 1) {
            this.activeSeal.wave = 2;
            SFX.bell(); SFX.bossRoar();
            spawnPopup(this.activeSeal.altarX, this.activeSeal.altarY - 126, '⚔ 血战试炼 · 第 2/2 波降临!!', '#ff4d6a', true);
            this._spawnChallengeWave(this.activeSeal.id, 2, this.activeSeal.altarX, this.activeSeal.altarY, this.activeSeal.sealL, this.activeSeal.sealR);
          } else {
            const ax = this.activeSeal.altarX, ay = this.activeSeal.altarY;
            this.activeSeal = null;
            this.stats.hp = this.stats.maxHp;
            this.stats.rallyHp = this.stats.maxHp;
            for (let k = 0; k < 28; k++) {
              this.orbs.push({ x: ax + (Math.random() - 0.5) * 50, y: ay - 46, vx: (Math.random() - 0.5) * 320, vy: -200 - Math.random() * 190, life: 0 });
            }
            this.spawnWeaponDrop(ax + 34, ay - 26, 2);
            SFX.bell(); SFX.portal();
            this.triggerMilestone('🏆 血月试炼大胜!', this._z('满血恢复 + 史诗神兵 + 28 月魄雨 & 红月秘卷!', '满血恢复 + 史诗龙髓 + 28 月魄雨 & 红月秘卷!'), '#ffe38a');
            spawnPopup(ax, ay - 134, this._z('🏆 试炼大捷! 满血 + 史诗神兵 & 红月秘卷!', '🏆 试炼大捷! 满血 + 史诗龙髓 & 红月秘卷!'), '#ffe38a', true);
            setTimeout(() => { if (this.active && !this.dead && !this.scrollPending) this._openScrollPicker(); }, 550);
          }
        }
      }

      // Miasma Venom Toad Death Burst — leaves a delayed toxic vapor cloud (0.65s safe telegraph to dash out!)
      if (e.toad) {
        const fy = this._world().getFloorY(e.x);
        this.delayedFx.push({ kind: 'toadCloud', x: e.x, y: fy, t: 3.6, max: 3.6, warmT: 0.65, r: 78, dmg: 11, tickCd: 0.2 });
        spawnBurst(e.x, e.y - 44, 24, '#b854ff', '#6ef09c', 260, -100);
        spawnPopup(e.x, e.y - e.h - 14, '☠ 毒囊破裂 · 瘴雾弥漫!', '#c478ff', false);
      }

      // Room Clear Bonus (Hades / Dead Cells Room Purge Reward — cells always, emergency dango only when HP < 45%!)
      const curRoomId = this.currentRoomId;
      if (curRoomId && !this.clearedRooms[curRoomId] && this.enemies.length > 0) {
        const anyAlive = this.enemies.some((x) => !x.dead);
        if (!anyAlive) {
          this.clearedRooms[curRoomId] = true;
          SFX.bell();
          const lowHp = this.stats.hp < this.stats.maxHp * 0.45;
          if (lowHp) this.pickups.push({ x: e.x, y: e.y - 20, vy: -220, kind: 'food', heal: 18 });
          this._spawnOrbs(e.x, e.y - 44, 12, 0);
          spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 166, lowHp ? '★ 区域肃清! 奖励月魄与应急团子!' : '★ 区域肃清! 奖励月魄雨!', '#ffe38a', true);
        }
      }
    }

    hitEnemyByProjectile(pr) {
      if (!this.active || !pr.reflected) return false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.abs(pr.x - e.x) < e.w * 0.72 && pr.y > e.y - e.h && pr.y < e.y) {
          e.alerted = true;
          const dmg = Math.round(90 * this.stats.dmgMult);
          e.hp -= dmg; e.flash = 1.0; e.state = 'stun'; e.stT = e.boss ? 1.2 : 1.7;
          e.vx = (pr.vx >= 0 ? 1 : -1) * (e.boss ? 90 : 220);
          this.hooks.SFX.hit(true);
          this.hooks.spawnSlashScar(e.x, e.y - e.h * 0.55, 0, 88, '#ffe38a');
          this.hooks.spawnBurst(e.x, e.y - e.h * 0.55, 22, '#ffe38a', '#ff4d6a', 260, -80);
          this.hooks.spawnPopup(e.x, e.y - e.h - 18, dmg + ' 反弹暴击!', '#ffe38a', true);
          if (e.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.55) this._triggerBossPhase2(e);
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

    // ==================== Simulation Step (Smart Anti-Air / Guard / Multi-Hit AI!) ====================
    step(dtRaw, dtGame) {
      if (!this.active || this.mapOpen || this.paused) return;
      if (this.milestoneT > 0) this.milestoneT = Math.max(0, this.milestoneT - dtRaw);
      if (!this.dead && !this.victory && !this.scrollPending) this.runTime += dtRaw;
      if (this.doorEdgeLockT > 0) this.doorEdgeLockT = Math.max(0, this.doorEdgeLockT - dtRaw);
      if (this.slowMoT > 0) this.slowMoT = Math.max(0, this.slowMoT - dtRaw);
      if (this.parryRiposteT > 0) this.parryRiposteT = Math.max(0, this.parryRiposteT - dtRaw);
      if (this.duoStormCd > 0) this.duoStormCd = Math.max(0, this.duoStormCd - dtGame);
      if (this.lifestealCd > 0) this.lifestealCd = Math.max(0, this.lifestealCd - dtGame);
      if (this.frostBloodCd > 0) this.frostBloodCd = Math.max(0, this.frostBloodCd - dtGame);
      if (this.iaiCD > 0) this.iaiCD = Math.max(0, this.iaiCD - dtGame);
      if (this.grappleCD > 0) this.grappleCD = Math.max(0, this.grappleCD - dtGame);
      if (this.talismanCD > 0) this.talismanCD = Math.max(0, this.talismanCD - dtGame);
      if (this.kunaiCharges < this.kunaiMax) {
        this.kunaiRegenT += dtGame;
        if (this.kunaiRegenT >= 2.2) { this.kunaiRegenT = 0; this.kunaiCharges++; }
      }
      if (this.shieldT > 0) this.shieldT = Math.max(0, this.shieldT - dtGame);
      if (this.spikeHitCd > 0) this.spikeHitCd = Math.max(0, this.spikeHitCd - dtGame);
      for (const sw of this.secretWalls) if (sw.flash > 0) sw.flash = Math.max(0, sw.flash - dtGame * 5);
      for (const g of this.gates) {
        if (g.open && g.openFrac < 1) g.openFrac = Math.min(1, g.openFrac + dtGame * 1.45);
      }
      for (const hb of (this.hangingBraziers || [])) {
        if (hb.state === 'falling') {
          hb.vy += 1550 * dtGame;
          hb.y += hb.vy * dtGame;
          const fy = this._world().getFloorY(hb.x);
          if (hb.y >= fy) {
            hb.y = fy;
            this._detonateHangingBrazier(hb);
          }
        }
      }
      for (const hbl of (this.hangingBells || [])) {
        if (hbl.state === 'falling') {
          hbl.vy += 1720 * dtGame;
          hbl.y += hbl.vy * dtGame;
          const fy = this._world().getFloorY(hbl.x);
          if (hbl.y >= fy) {
            hbl.y = fy;
            this._detonateHangingBell(hbl);
          }
        }
      }
      for (const pb of (this.pogoBells || [])) {
        if (pb.cd > 0) pb.cd = Math.max(0, pb.cd - dtGame);
        if (pb.swing > 0) pb.swing = Math.max(0, pb.swing - dtGame * 2.2);
        if (pb.glowT > 0) pb.glowT = Math.max(0, pb.glowT - dtGame);
      }
      if (this.benchSit) {
        this.benchSit.t += dtRaw;
        const ref = this.benchSit.ref;
        const budget = ref ? (ref.healBudget || 0) : 0;
        if (this.stats.hp < this.stats.maxHp && budget > 0) {
          this.benchSit.healAcc += this.stats.maxHp * 0.16 * dtRaw;
          if (this.benchSit.healAcc >= 1) {
            const add = Math.min(budget, Math.floor(this.benchSit.healAcc));
            this.benchSit.healAcc -= add;
            if (ref) ref.healBudget = Math.max(0, budget - add);
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + add);
            this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          }
        }
      }
      for (const tp of this.teleporters) {
        if (!tp.activated && Math.abs(this.hooks.hero.x - tp.x) < 92 && Math.abs(this.hooks.hero.y - tp.y) < 110) {
          tp.activated = true;
          this.hooks.SFX.portal();
          this.hooks.spawnBurst(tp.x, tp.y - 44, 24, '#63f5ff', '#ffe38a', 200, -90);
          this.hooks.spawnPopup(tp.x, tp.y - 98, '💠 已激活 · ' + tp.name, '#7ae8ff', true);
        }
      }
      this.lockTarget = this.findBestGrappleTarget(this.hooks.hero, false);
      if (!this.activeSeal && !this.dead && this.doorEdgeLockT <= 0) {
        for (const d of this.doors) {
          if (!d.autoEdge) continue;
          if (d.dir === 'left' && this.hooks.hero.x <= d.x + 12 && Math.abs(this.hooks.hero.y - d.y) < 110) {
            this.enterRoom(d.toRoom, d.toDoor, false);
            return;
          }
          if (d.dir === 'right' && this.hooks.hero.x >= d.x - 12 && Math.abs(this.hooks.hero.y - d.y) < 110) {
            this.enterRoom(d.toRoom, d.toDoor, false);
            return;
          }
        }
      }
      this.rankScore = Math.max(0, this.rankScore - dtGame * 1.4);

      if (this.stats.rallyTimer > 0) this.stats.rallyTimer -= dtGame;
      else if (this.stats.rallyHp > this.stats.hp) this.stats.rallyHp = Math.max(this.stats.hp, this.stats.rallyHp - dtGame * 34);

      const st = this._stage();
      const { wallL, wallR, platforms, getFloorY } = this._world();
      const { hero, projectiles, SFX, spawnBurst, spawnPopup, shockwaves } = this.hooks;

      this.exploredMaxX = Math.max(this.exploredMaxX, hero.x + 360);
      for (const z of (st.zones || [])) {
        if (hero.x >= z.x1 && hero.x < z.x2 && this.currentZoneId !== z.id) {
          this.currentZoneId = z.id;
          if (this.hooks.onZoneChange) this.hooks.onZoneChange(z);
        }
      }

      if (!this.activeSeal && !this.dead && !this.victory) {
        const ea = st.arenas && st.arenas.elite;
        if (ea && !this.clearedArenas.elite && hero.x >= ea.triggerX && hero.x < ea.sealR) {
          this.activeSeal = ea; SFX.bossRoar(); this.hooks.triggerShake(10);
          const isCh2 = this.chapterId === 'ch2';
          spawnPopup(hero.x, hero.y - 150, ea.title, isCh2 ? '#c474ff' : '#ff9642', true);
          this.enemies.forEach((e) => { if (e.arenaId === 'elite') e.alerted = true; });
          if (this.hooks.triggerBossIntro) {
            if (isCh2) {
              this.hooks.triggerBossIntro({
                kind: 'elite', theme: 'dragon', stamp: ['龙', '将'],
                kicker: '【紫渊龙卫镇魂殿 · 守宫恶将】',
                name: '堕鳞镇宫龙将 · 沧玄',
                epithet: '— 寒 戟 镇 魂 —',
                quote: '「太子沉沦龙渊已久，尔等岂可惊扰堕龙御殿！」',
                accent: '#c068ff',
                dur: 1.75,
                img: this.ch2EnemiesReady ? this.ch2EnemiesAtlas : null,
                srcRect: this.ch2EnemiesReady ? { x: 0, y: 1200, w: 400, h: 400 } : null,
              });
            } else {
              this.hooks.triggerBossIntro({
                kind: 'elite',
                kicker: '【朱汐精英结界 · 守关恶将】',
                name: '赤甲执戟鬼将',
                epithet: '— 血 戟 镇 门 —',
                quote: '「未经赤甲试炼者，休想踏近鬼门半步。」',
                accent: '#ff9642',
                dur: 1.55,
                img: this.enemyAtlas,
                srcRect: { x: 0, y: 1200, w: 400, h: 400 },
              });
            }
          }
        }
        const ba = st.arenas && st.arenas.boss;
        if (ba && !this.clearedArenas.boss && hero.x >= ba.triggerX) {
          this.activeSeal = ba; SFX.bell(); SFX.bossRoar(); this.hooks.triggerShake(14);
          const isCh2 = this.chapterId === 'ch2';
          this.hooks.flash(isCh2 ? '#a84cff' : '#ff2248', 0.25);
          spawnPopup(hero.x, hero.y - 156, ba.title, isCh2 ? '#d88cff' : '#ff4d6a', true);
          this.enemies.forEach((e) => { if (e.arenaId === 'boss') e.alerted = true; });
          if (this.hooks.triggerBossIntro) {
            if (isCh2) {
              this.hooks.triggerBossIntro({
                kind: 'boss', theme: 'dragon', stamp: ['堕', '龙'],
                kicker: '【第二章 · 紫渊堕龙终战】',
                name: '紫渊堕龙太子 · 沧溟',
                epithet: '— 血 渊 堕 龙 —',
                quote: this._isZiyuan()
                  ? '「紫苑……你终究踏进了死渊。若真想救紫渊一族，就亲手斩了我！」'
                  : '「外来剑客，也敢窥视我紫渊龙族的宿命？化作渊底枯骨吧！」',
                accent: '#c45cff',
                dur: 2.75,
                img: this.ch2BossReady ? this.ch2BossAtlas : null,
                srcRect: this.ch2BossReady ? { x: 1040, y: 0, w: 520, h: 440 } : null,
              });
            } else {
              this.hooks.triggerBossIntro({
                kind: 'boss',
                kicker: '【第一关 · 关底首领】',
                name: '绯铠鬼门将',
                epithet: '— 业 火 修 罗 —',
                quote: '「凡踏朱汐鬼门者，皆化血月余烬。」',
                accent: '#ff2e54',
                dur: 2.55,
                img: this.bossAtlas,
                srcRect: { x: 1040, y: 0, w: 520, h: 440 },
              });
            }
          }
        }
      }

      if (!this.dead && this.spikeHitCd <= 0) {
        for (const sp of (st.spikes || [])) {
          if (hero.x > sp.x + 6 && hero.x < sp.x + sp.w - 6 && hero.y >= sp.y - 8) {
            this.spikeHitCd = 0.85;
            this.onHeroDamage(18, -hero.facing, { unparryable: true, upBounce: -340, tag: '地刺' });
          }
        }
      }

      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        const fy = getFloorY(pk.x);
        pk.vy += 820 * dtGame;
        pk.y = Math.min(fy - 10, pk.y + pk.vy * dtGame);
        if (pk.y >= fy - 10) pk.vy = 0;
        if (Math.hypot(hero.x - pk.x, (hero.y - 46) - pk.y) < 42) {
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + pk.heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          SFX.flask(); spawnBurst(hero.x, hero.y - 54, 14, '#8cffbe', '#ffe38a', 150, -60);
          spawnPopup(hero.x, hero.y - 122, '🍡 +' + pk.heal + ' HP', '#8cffbe', true);
          this.pickups.splice(i, 1);
        }
      }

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

      for (let i = this.corpses.length - 1; i >= 0; i--) {
        const c = this.corpses[i];
        c.life -= dtGame; c.uvy += 620 * dtGame;
        c.ux += c.uvx * dtGame; c.uy += c.uvy * dtGame; c.urot += c.uvr * dtGame; c.lx += c.lvx * dtGame;
        if (c.life <= 0) this.corpses.splice(i, 1);
      }

      if (this.bossDialogue) {
        this.bossDialogue.t -= dtGame;
        if (this.bossDialogue.t <= 0) this.bossDialogue = null;
      }
      for (let i = this.delayedFx.length - 1; i >= 0; i--) {
        const fx = this.delayedFx[i];
        fx.t -= dtGame;
        if (fx.kind === 'dragonScaleWave') {
          fx.x += fx.vx * dtGame; fx.y = getFloorY(fx.x);
          if (!fx.hitHero && !this.dead && Math.abs(hero.x - fx.x) < 34 && hero.y > fx.y - 62) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, Math.sign(fx.vx) || 1, { tag: '龙鳞震波' });
          }
          if (fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'abyssTideWall') {
          fx.x += fx.vx * dtGame; fx.y = getFloorY(fx.x);
          if (!fx.hitHero && !this.dead && Math.abs(hero.x - fx.x) < 42 && hero.y > fx.y - 122) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, Math.sign(fx.vx) || 1, { unparryable: true, upBounce: -290, tag: '深渊潮墙' });
          }
          if (fx.t <= 0 || fx.x < wallL - 20 || fx.x > wallR + 20) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'tideGeyser') {
          if (!fx.erupted && fx.t <= 0.42) {
            fx.erupted = true;
            SFX.launch(); this.hooks.triggerShake(7);
            shockwaves.push({ x: fx.x, y: fx.y - 4, r: 8, maxR: 74, col: '#63f0ff', life: 0.28, max: 0.28, kind: 'ground' });
            spawnBurst(fx.x, fx.y - 40, 18, '#63f0ff', '#b86bff', 220, -240);
          }
          if (fx.erupted && !fx.hitHero && !this.dead && fx.t > 0.14 && Math.abs(hero.x - fx.x) < 36 && hero.y > fx.y - 250) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, hero.x >= fx.x ? 1 : -1, { unparryable: true, upBounce: -340, tag: '紫渊潮柱' });
          }
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'bossFireWave') {
          fx.x += fx.vx * dtGame; fx.y = getFloorY(fx.x);
          if (!fx.hitHero && !this.dead && Math.abs(hero.x - fx.x) < 38 && hero.y > fx.y - 68) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, Math.sign(fx.vx) || 1, { unparryable: true, tag: '业火浪' });
          }
          if (fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'bossSlashWave') {
          fx.x += fx.vx * dtGame;
          if (!fx.hitHero && !this.dead && Math.abs(hero.x - fx.x) < 42 && Math.abs((hero.y - 64) - fx.y) < 76) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, Math.sign(fx.vx) || 1, { tag: '修罗剑气' });
          }
          if (fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'golemQuakeWave') {
          fx.x += fx.vx * dtGame; fx.y = getFloorY(fx.x);
          if (!fx.hitHero && !this.dead && Math.abs(hero.x - fx.x) < 38 && hero.y > fx.y - 58) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, Math.sign(fx.vx) || 1, { tag: '重锤震波' });
          }
          if (fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'cryptSeal') {
          if (!fx.erupted && fx.t <= 0.36) {
            fx.erupted = true;
            SFX.bell(); this.hooks.triggerShake(8);
            shockwaves.push({ x: fx.x, y: fx.y - 4, r: 8, maxR: 78, col: '#b872ff', life: 0.26, max: 0.26, kind: 'ground' });
            spawnBurst(fx.x, fx.y - 55, 22, '#b872ff', '#63f5ff', 240, -210);
          }
          if (fx.erupted && !fx.hitHero && !this.dead && fx.t > 0.12 && Math.abs(hero.x - fx.x) < 38 && hero.y > fx.y - 230) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, hero.x >= fx.x ? 1 : -1, { unparryable: true, upBounce: -270, tag: '沉月咒柱' });
          }
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'bossPillar') {
          if (!fx.erupted && fx.t <= 0.44) {
            fx.erupted = true;
            SFX.explode(); this.hooks.triggerShake(10);
            shockwaves.push({ x: fx.x, y: fx.y - 4, r: 10, maxR: 92, col: '#ff4224', life: 0.28, max: 0.28, kind: 'ground' });
            spawnBurst(fx.x, fx.y - 60, 22, '#ff4624', '#ffe38a', 260, -240);
          }
          if (fx.erupted && !fx.hitHero && !this.dead && fx.t > 0.14 && Math.abs(hero.x - fx.x) < 42 && hero.y > fx.y - 290) {
            fx.hitHero = true;
            this.onHeroDamage(fx.dmg, hero.x >= fx.x ? 1 : -1, { unparryable: true, upBounce: -310, tag: '业火地柱' });
          }
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'heroKunai') {
          fx.x += fx.vx * dtGame; fx.y += fx.vy * dtGame;
          let deadK = false;
          for (const e of this.enemies) {
            if (!e.dead && !fx.hitIds.has(e.id) && Math.abs(e.x - fx.x) < e.w * 0.65 && fx.y > e.y - e.h && fx.y < e.y) {
              fx.hitIds.add(e.id);
              // Umbrella Tengu Spinning Rush deflects frontal kunai with a crisp clang!
              if (e.tengu && e.state === 'strike' && e.moveKind === 'tenguSpin' && Math.sign(fx.vx) !== e.facing) {
                SFX.parry();
                spawnBurst(fx.x, fx.y, 12, '#ffe38a', '#ff5474', 200, -50);
                spawnPopup(e.x, e.y - e.h - 14, '☂ 旋伞格飞!', '#ffe38a', false);
                deadK = true; break;
              }
              hero.comboCount++; hero.comboFade = 3.2; this.rankScore += 5;
              if (e.ranged && e.state === 'windup') { e.state = 'hurt'; e.stT = 0.25; }
              this._damageEnemyDirect(e, fx.dmg, false, fx.facing, '苦无');
              deadK = true; break;
            }
          }
          for (const pt of (this.pots || [])) {
            if (pt.alive && Math.abs(pt.x - fx.x) < 20 && fx.y > pt.y - 36 && fx.y < pt.y) { this._shatterPot(pt); deadK = true; break; }
          }
          for (const sw of this.secretWalls) {
            if (sw.alive && Math.abs(sw.x - fx.x) < 22 && fx.y > sw.y - sw.h && fx.y < sw.y) { this._hitSecretWall(sw, 1); deadK = true; break; }
          }
          for (const lv of this.levers) {
            if (!lv.pulled && Math.abs(lv.x - fx.x) < 26 && Math.abs(lv.y - 24 - fx.y) < 34) { this._pullLever(lv); deadK = true; break; }
          }
          for (const br of this.braziers) {
            if (br.alive && Math.abs(br.x - fx.x) < 26 && Math.abs(br.y - 34 - fx.y) < 42) { this._detonateBrazier(br); deadK = true; break; }
          }
          for (const hb of (this.hangingBraziers || [])) {
            if (hb.state === 'hanging' && Math.abs(hb.x - fx.x) < 28 && fx.y >= hb.chainTop && fx.y <= hb.y + 16) { this._cutHangingBrazier(hb); deadK = true; break; }
          }
          for (const hbl of (this.hangingBells || [])) {
            if (hbl.state === 'hanging' && Math.abs(hbl.x - fx.x) < 42 && fx.y >= hbl.chainTop && fx.y <= hbl.y + 28) {
              hbl.state = 'falling'; hbl.vy = 120;
              SFX.sheath(); SFX.bell();
              spawnPopup(hbl.x, hbl.y - 36, '🔔 苦无断链 · 梵钟天降!', '#ffe38a', true);
              deadK = true; break;
            }
          }
          if (deadK || fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'heroTalisman') {
          if (fx.target && !fx.target.dead) { fx.x = fx.target.x; fx.y = fx.target.y - fx.target.h * 0.56; }
          if (fx.t <= 0) { this._detonateTalismans(); break; }
        } else if (fx.kind === 'sakuraMark') {
          if (fx.target && !fx.target.dead) { fx.x = fx.target.x; fx.y = fx.target.y - fx.target.h * 0.55; }
          if (fx.t <= 0) {
            SFX.hit(true); shockwaves.push({ x: fx.x, y: fx.y, r: 8, maxR: 92, col: '#ff4d70', life: 0.25, max: 0.25 });
            spawnBurst(fx.x, fx.y, 20, '#ff4d70', '#ffe38a', 240, -60);
            for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - fx.x, (e.y - e.h * 0.5) - fx.y) < 105) this._damageEnemyDirect(e, fx.dmg, true, e.x >= fx.x ? 1 : -1, '血樱爆!');
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'dashClone') {
          if (fx.t <= 0) {
            SFX.slash(false);
            this.hooks.slashLines.push({ x1: fx.x, y1: fx.y - 68, x2: fx.x + fx.facing * 155, y2: fx.y - 52, life: 0.26, max: 0.26, col: '#c468ff' });
            for (const e of this.enemies) if (!e.dead && Math.abs(e.x - (fx.x + fx.facing * 78)) < 96 && Math.abs(e.y - fx.y) < 95) this._damageEnemyDirect(e, fx.dmg, false, fx.facing, '残影斩');
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'dualPhantomRift') {
          if (fx.t <= 0) {
            SFX.slash(false); SFX.hit(true);
            this.hooks.slashLines.push({ x1: fx.x - 54, y1: fx.y - 52, x2: fx.x + 54, y2: fx.y + 52, life: 0.26, max: 0.26, col: '#52f0be' });
            this.hooks.slashLines.push({ x1: fx.x - 54, y1: fx.y + 48, x2: fx.x + 54, y2: fx.y - 48, life: 0.26, max: 0.26, col: '#d6fff2' });
            shockwaves.push({ x: fx.x, y: fx.y, r: 8, maxR: 84, col: '#52f0be', life: 0.22, max: 0.22 });
            spawnBurst(fx.x, fx.y, 18, '#52f0be', '#eafffa', 240, -50);
            for (const e of this.enemies) {
              if (!e.dead && Math.hypot(e.x - fx.x, (e.y - e.h * 0.5) - fx.y) < 92) {
                hero.comboCount++; hero.comboFade = 3.2; this.rankScore += 10;
                this._damageEnemyDirect(e, fx.dmg, true, fx.facing, '苍岚影裂!');
              }
            }
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'bloodDrainOrb') {
          const tx = hero.x, ty = hero.y - 72;
          const dx = tx - fx.x, dy = ty - fx.y, d = Math.hypot(dx, dy) || 1;
          fx.vx += ((dx / d) * 680 - fx.vx) * Math.min(1, dtGame * 12);
          fx.vy += ((dy / d) * 680 - fx.vy) * Math.min(1, dtGame * 12);
          fx.x += fx.vx * dtGame; fx.y += fx.vy * dtGame;
          if (d < 22 || fx.t <= 0) {
            spawnBurst(tx, ty, 6, '#e08aff', '#ff5488', 110, -30);
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'lightningZap') {
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'spearThunderPillar') {
          if (!fx.erupted && fx.t <= 0) {
            fx.erupted = true;
            fx.t = 0.34; fx.max = 0.34;
            SFX.explode(); SFX.hit(true);
            this.hooks.triggerShake(10, 0, 5);
            shockwaves.push({ x: fx.x, y: fx.y - 4, r: 10, maxR: 108, col: '#58d4ff', life: 0.26, max: 0.26, kind: 'ground' });
            spawnBurst(fx.x, fx.y - 46, 24, '#58d4ff', '#ffe87c', 280, -140);
            for (const e of this.enemies) {
              if (!e.dead && Math.abs(e.x - fx.x) < 62 && Math.abs(e.y - fx.y) < 160) {
                if (e.frontShield) { e.shieldBrokenT = 4.0; }
                if (!e.boss) { e.state = 'stun'; e.stT = 1.6; e.poise = 0; }
                else { e.poise = Math.max(0, e.poise - 2); }
                hero.comboCount++; hero.comboFade = 3.2; this.rankScore += 12;
                this._damageEnemyDirect(e, fx.dmg, true, fx.facing, '天雷贯顶!');
              }
            }
          } else if (fx.erupted && fx.t <= 0) {
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'scytheReaperWave') {
          fx.x += fx.vx * dtGame;
          for (const e of this.enemies) {
            if (!e.dead && !fx.hitIds.has(e.id) && Math.abs(e.x - fx.x) < 56 && Math.abs((e.y - e.h * 0.5) - fx.y) < 96) {
              fx.hitIds.add(e.id);
              if (e.frontShield) { e.shieldBrokenT = 4.0; e.state = 'stun'; e.stT = 1.8; e.poise = 0; }
              else if (e.boss) { e.poise = Math.max(0, e.poise - 2); }
              hero.comboCount++; hero.comboFade = 3.2; this.rankScore += 14;
              this._damageEnemyDirect(e, fx.dmg, true, fx.facing, '冥火血浪!');
            }
          }
          if (fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'crescentWave') {
          fx.x += fx.vx * dtGame;
          for (const e of this.enemies) {
            if (!e.dead && !fx.hitIds.has(e.id) && Math.abs(e.x - fx.x) < 44 && Math.abs((e.y - e.h * 0.5) - fx.y) < 76) {
              fx.hitIds.add(e.id); this._damageEnemyDirect(e, fx.dmg, true, fx.facing, '断月波!');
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
              this._damageEnemyDirect(e, fx.dmg, true, Math.sign(fx.vx) || 1, '绯刃!'); hit = true; break;
            }
          }
          if (hit || fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'affixFireTrail') {
          fx.tickCd = Math.max(0, (fx.tickCd || 0) - dtGame);
          if (fx.tickCd <= 0 && !this.dead && Math.abs(hero.x - fx.x) < 34 && Math.abs(hero.y - fx.y) < 38) {
            fx.tickCd = 0.68;
            this.onHeroDamage(fx.dmg || 10, hero.x >= fx.x ? 1 : -1, { unparryable: true, tag: '业火灼地' });
          }
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'affixPhantomSlash') {
          if (fx.t <= 0) {
            SFX.slash(true);
            this.hooks.slashLines.push({ x1: fx.x - 66, y1: fx.y - 94, x2: fx.x + 66, y2: fx.y - 24, life: 0.30, max: 0.30, col: '#c468ff' });
            this.hooks.slashLines.push({ x1: fx.x - 66, y1: fx.y - 24, x2: fx.x + 66, y2: fx.y - 94, life: 0.28, max: 0.28, col: '#ff4278' });
            shockwaves.push({ x: fx.x, y: fx.y - 58, r: 8, maxR: 78, col: '#c468ff', life: 0.24, max: 0.24 });
            if (!this.dead && Math.abs(hero.x - fx.x) < 72 && Math.abs(hero.y - fx.y) < 92) {
              this.onHeroDamage(fx.dmg || 20, fx.facing || 1, { tag: '血影追斩' });
            }
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'ninjaLog') {
          fx.vy += 980 * dtGame;
          fx.y += fx.vy * dtGame;
          fx.rot += fx.vr * dtGame;
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'pyroBomb') {
          // Pyro Gremlin Parabolic Firecracker Bomb — gravity arc, parryable back at enemies, leaves fire embers!
          fx.vy += 860 * dtGame;
          fx.x += fx.vx * dtGame;
          fx.y += fx.vy * dtGame;
          fx.rot = (fx.rot || 0) + dtGame * (fx.vx >= 0 ? 9 : -9);
          const fy = getFloorY(fx.x);
          if (!fx.reflected && !this.dead && Math.hypot(hero.x - fx.x, (hero.y - 62) - fx.y) < 42) {
            if (hero.parryT > 0) {
              fx.reflected = true;
              fx.vx = hero.facing * 560;
              fx.vy = -260;
              fx.t = 1.4;
              hero.parryFlash = 1.0;
              SFX.parry(); this.hooks.triggerShake(8);
              shockwaves.push({ x: fx.x, y: fx.y, r: 8, maxR: 78, col: '#ffe38a', life: 0.22, max: 0.22 });
              spawnPopup(fx.x, fx.y - 34, '⚡ 弹反爆竹!', '#ffe38a', true);
            }
          }
          let boom = (fx.y >= fy - 6) || (fx.t <= 0);
          if (fx.reflected && !boom) {
            for (const e of this.enemies) {
              if (!e.dead && Math.abs(e.x - fx.x) < e.w * 0.65 && fx.y > e.y - e.h && fx.y < e.y) { boom = true; break; }
            }
          }
          if (boom) {
            const bx = clamp(fx.x, wallL + 36, wallR - 36);
            const by = Math.min(fy, fx.y);
            SFX.explode(); this.hooks.triggerShake(9);
            shockwaves.push({ x: bx, y: by - 12, r: 10, maxR: 108, col: '#ff5824', life: 0.28, max: 0.28 });
            spawnBurst(bx, by - 12, 26, '#ff6428', '#ffe38a', 290, -130);
            if (!fx.reflected) {
              if (!this.dead && Math.hypot(hero.x - bx, (hero.y - 54) - (by - 12)) < 76) {
                this.onHeroDamage(fx.dmg || 22, hero.x >= bx ? 1 : -1, { tag: '红莲爆竹' });
              }
              this.delayedFx.push({ kind: 'affixFireTrail', x: bx, y: fy, t: 2.0, max: 2.0, dmg: 8, tickCd: 0.35 });
            } else {
              for (const e of this.enemies) {
                if (!e.dead && Math.hypot(e.x - bx, (e.y - e.h * 0.5) - by) < 126) {
                  this._damageEnemyDirect(e, Math.round((fx.dmg || 22) * 3.2), true, Math.sign(fx.vx) || 1, '💥 爆竹反炸!');
                }
              }
            }
            this.delayedFx.splice(i, 1);
          }
        } else if (fx.kind === 'wardenChain') {
          const prog = 1 - clamp(fx.t / fx.max, 0, 1);
          const ext = prog < 0.45 ? (prog / 0.45) : (1 - (prog - 0.45) / 0.55);
          const owner = fx.owner;
          if (!owner || owner.dead) { this.delayedFx.splice(i, 1); continue; }
          fx.ox = owner.x + owner.facing * 20;
          fx.oy = owner.y - 76;
          fx.tipX = fx.ox + fx.facing * (fx.maxLen * clamp(ext, 0, 1));
          fx.tipY = fx.oy + 4;
          if (!fx.resolved && prog < 0.52 && !this.dead && Math.abs(hero.x - fx.tipX) < 38 && Math.abs((hero.y - 68) - fx.tipY) < 58) {
            fx.resolved = true;
            const prevParry = hero.parryFlash;
            this.onHeroDamage(Math.round((fx.dmg || 24) * 0.65), fx.facing, { tag: '血锁钩链' });
            if (hero.parryFlash > prevParry + 0.2) {
              owner.state = 'stun'; owner.stT = 2.2; owner.poise = 0; owner.flash = 1.0;
              owner.vx = -owner.facing * 220;
              SFX.explode(); this.hooks.triggerShake(11);
              spawnPopup(owner.x, owner.y - owner.h - 24, '⛓ 弹断血锁 · 狱卒破防!', '#ffe38a', true);
              this.delayedFx.splice(i, 1); continue;
            } else {
              hero.x = clamp(owner.x + owner.facing * 82, wallL + 40, wallR - 40);
              hero.vx = -owner.facing * 120;
              owner.state = 'windup'; owner.stT = 0.34; owner.hitDealt = false; owner.moveKind = 'normal'; owner.comboLeft = 0;
              SFX.bell(); SFX.warn();
              spawnPopup(hero.x, hero.y - 122, '⛓ 被血锁拉扯! 速闪/弹反!', '#ff4d6a', true);
            }
          }
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'toadTongue') {
          const prog = 1 - clamp(fx.t / fx.max, 0, 1);
          const ext = prog < 0.42 ? (prog / 0.42) : (1 - (prog - 0.42) / 0.58);
          const owner = fx.owner;
          if (!owner || owner.dead) { this.delayedFx.splice(i, 1); continue; }
          fx.ox = owner.x + owner.facing * 24;
          fx.oy = owner.y - 54;
          fx.tipX = fx.ox + fx.facing * (fx.maxLen * clamp(ext, 0, 1));
          fx.tipY = fx.oy - 4;
          if (!fx.hitHero && prog < 0.55 && !this.dead) {
            const minX = Math.min(fx.ox, fx.tipX) - 12, maxX = Math.max(fx.ox, fx.tipX) + 12;
            if (hero.x >= minX && hero.x <= maxX && Math.abs((hero.y - 58) - fx.tipY) < 46) {
              fx.hitHero = true;
              this.onHeroDamage(fx.dmg || 22, fx.facing, { tag: '腐蟾毒舌' });
            }
          }
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'toadCloud') {
          if ((fx.warmT || 0) > 0) { fx.warmT = Math.max(0, fx.warmT - dtGame); }
          else {
            fx.tickCd = Math.max(0, (fx.tickCd || 0) - dtGame);
            if (fx.tickCd <= 0 && !this.dead && Math.abs(hero.x - fx.x) < (fx.r || 72) && Math.abs(hero.y - fx.y) < 58) {
              fx.tickCd = 0.85;
              this.onHeroDamage(fx.dmg || 8, hero.x >= fx.x ? 1 : -1, { unparryable: true, tag: '腐毒瘴雾' });
            }
          }
          if (fx.t <= 0) this.delayedFx.splice(i, 1);
        } else if (fx.kind === 'trapArrow') {
          fx.x += fx.vx * dtGame;
          let gone = false;
          // Hits enemies for high tactical trap damage!
          for (const e of this.enemies) {
            if (!e.dead && !fx.hitIds.has(e.id) && Math.abs(e.x - fx.x) < e.w * 0.65 && fx.y > e.y - e.h && fx.y < e.y) {
              fx.hitIds.add(e.id);
              if (!e.boss) { e.state = 'hurt'; e.stT = 0.42; e.vx = Math.sign(fx.vx) * 210; }
              SFX.hit(true);
              this._damageEnemyDirect(e, 78, true, Math.sign(fx.vx) || 1, '🏹 暗箭穿心!');
              gone = true; break;
            }
          }
          // Also threatens Hero (dodgeable & parryable!)
          if (!gone && !fx.hitHero && !this.dead && Math.abs(hero.x - fx.x) < 34 && fx.y > hero.y - 108 && fx.y < hero.y) {
            fx.hitHero = true;
            const prevParry = hero.parryFlash;
            this.onHeroDamage(22, Math.sign(fx.vx) || 1, { tag: '机关壁弩' });
            if (hero.parryFlash > prevParry + 0.2) {
              // Parried trap arrow reverses into a high-speed reflected bolt!
              fx.vx = -fx.vx * 1.45; fx.hitHero = false; fx.hitIds.clear();
            } else {
              gone = true;
            }
          }
          if (gone || fx.t <= 0 || fx.x < wallL || fx.x > wallR) this.delayedFx.splice(i, 1);
        }
      }

      let bankDirty = false;
      // Auto-absorb excess orbs beyond 32 directly into bank so orb-rain showers stay locked 60FPS!
      while (this.orbs.length > 32) {
        const dropO = this.orbs.shift();
        const v = dropO.val || 1;
        this.cells += v;
        this.meta.bank = (this.meta.bank || 0) + v;
        bankDirty = true;
      }
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i]; o.life += dtGame;
        const fy = getFloorY(o.x);
        if (o.life < 0.26) { o.vy += 680 * dtGame; o.x += o.vx * dtGame; o.y = Math.min(fy - 10, o.y + o.vy * dtGame); }
        else {
          const tx = hero.x, ty = hero.y - 68, dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy) || 1;
          const spd = 540 + o.life * 480;
          o.x += (dx / d) * spd * dtGame; o.y += (dy / d) * spd * dtGame;
          if (d < 26) {
            const v = o.val || 1;
            this.cells += v; this.meta.bank = (this.meta.bank || 0) + v; bankDirty = true;
            SFX.cell();
            if (v >= 5 || i % 3 === 0) spawnBurst(tx, ty, v >= 5 ? 4 : 2, v >= 5 ? '#ffe38a' : '#63f5ff', '#ffffff', 90, -25);
            this.orbs.splice(i, 1);
          }
        }
      }
      if (bankDirty) this._saveMeta(false);

      // Step dropped Roguelike Weapon Orbs physics
      for (const wd of (this.weaponDrops || [])) {
        wd.phase = (wd.phase || 0) + dtGame * 3.8;
        const fy = getFloorY(wd.x);
        wd.vy = (wd.vy || 0) + 920 * dtGame;
        wd.x = clamp(wd.x + (wd.vx || 0) * dtGame, wallL + 52, wallR - 52);
        wd.y += wd.vy * dtGame;
        if (wd.y >= fy) {
          wd.y = fy;
          wd.vy = Math.abs(wd.vy) > 90 ? -wd.vy * 0.28 : 0;
          wd.vx = (wd.vx || 0) * 0.65;
        }
      }

      if (this.dead || this.victory || this.scrollPending) return;

      // Step Swinging Bronze Guillotine Pendulums (Dead Cells Clock Tower hazard — hits BOTH Hero & Enemies!)
      const nowSec = performance.now() * 0.001;
      // Step Pressure Plate & Wall Dart Traps (Hades × Dead Cells — triggered by Hero OR Enemies!)
      for (const pt of (this.pressureTraps || [])) {
        if (pt.cd > 0) pt.cd = Math.max(0, pt.cd - dtGame);
        if (pt.pressT > 0) pt.pressT = Math.max(0, pt.pressT - dtGame);
        if (pt.cd <= 0) {
          let triggered = !this.dead && hero.grounded && Math.abs(hero.x - pt.x) < 28 && Math.abs(hero.y - pt.y) < 18;
          if (!triggered) {
            for (const e of this.enemies) {
              if (!e.dead && e.grounded && Math.abs(e.x - pt.x) < 30 && Math.abs(e.y - pt.y) < 20) { triggered = true; break; }
            }
          }
          if (triggered) {
            pt.cd = 2.4; pt.pressT = 0.45;
            SFX.sheath(); SFX.slash(false);
            spawnBurst(pt.shooterX, pt.shooterY, 12, '#ffe38a', '#ff4d6a', 180, -30);
            this.delayedFx.push({
              kind: 'trapArrow', x: pt.shooterX, y: pt.shooterY, vx: pt.dir * 690,
              t: 1.5, max: 1.5, hitIds: new Set(), hitHero: false,
            });
          }
        }
      }
      // Step Bubbling Crimson Toxic Miasma Pools (Hollow Knight / Dead Cells — corrodes Hero & Enemies alike!)
      this.heroToxicCd = Math.max(0, (this.heroToxicCd || 0) - dtGame);
      for (const tp of (this.toxicPools || [])) {
        if (!this.dead && this.heroToxicCd <= 0 && hero.x > tp.x + 6 && hero.x < tp.x + tp.w - 6 && hero.y >= tp.y - 6) {
          this.heroToxicCd = 0.82;
          this.onHeroDamage(8, -hero.facing, { unparryable: true, ignoreDodge: false, upBounce: -160, tag: '腐血毒沼' });
        }
        for (const e of this.enemies) {
          if (e.dead || e.float || e.boss) continue;
          if ((e.toxicCd || 0) <= 0 && e.x > tp.x + 6 && e.x < tp.x + tp.w - 6 && e.y >= tp.y - 6) {
            e.toxicCd = 0.78;
            this._damageEnemyDirect(e, 16, false, e.facing, '☠ 毒沼灼蚀');
          }
        }
      }

      for (const pd of (this.pendulums || [])) {
        pd.ang = Math.sin(nowSec * pd.spd + pd.ph) * pd.amp;
        pd.tipX = pd.x + Math.sin(pd.ang) * pd.len;
        pd.tipY = pd.y + Math.cos(pd.ang) * pd.len;
        if (pd.heroCd > 0) pd.heroCd = Math.max(0, pd.heroCd - dtGame);
        if (pd.heroCd <= 0 && !this.dead && Math.hypot(hero.x - pd.tipX, (hero.y - 60) - pd.tipY) < 42) {
          pd.heroCd = 0.85;
          const kDir = Math.cos(nowSec * pd.spd + pd.ph) >= 0 ? 1 : -1;
          this.onHeroDamage(26, kDir, { tag: '青铜铡刀' });
        }
        for (const e of this.enemies) {
          if (e.dead || (e.pendulumHitCd || 0) > 0) continue;
          if (Math.hypot(e.x - pd.tipX, (e.y - e.h * 0.52) - pd.tipY) < (e.w * 0.5 + 32)) {
            e.pendulumHitCd = 0.68;
            const kDir = Math.cos(nowSec * pd.spd + pd.ph) >= 0 ? 1 : -1;
            e.vx = kDir * 240;
            SFX.parry();
            this.hooks.triggerShake(6);
            spawnBurst(pd.tipX, pd.tipY, 18, '#ffe38a', '#ff4d6a', 240, -60);
            this._damageEnemyDirect(e, 68, true, kDir, '⚔ 铡刀斩杀!');
          }
        }
      }

      // Refresh Soul Shrine Maiden Protective Shield Tethers (up to 2 nearest living non-maiden allies within 390px!)
      for (const e of this.enemies) {
        e.shieldedByMaiden = false;
        if (e.maiden) e.shieldTargets = [];
      }
      for (const m of this.enemies) {
        if (m.dead || !m.maiden || m.state === 'stun') continue;
        const cands = [];
        for (const ally of this.enemies) {
          if (ally.dead || ally === m || ally.maiden) continue;
          const d = Math.hypot(ally.x - m.x, (ally.y - ally.h * 0.5) - (m.y - m.h * 0.5));
          if (d < 390) cands.push({ ally, d });
        }
        cands.sort((a, b) => a.d - b.d);
        for (let k = 0; k < Math.min(2, cands.length); k++) {
          cands[k].ally.shieldedByMaiden = true;
          m.shieldTargets.push(cands[k].ally);
        }
      }

      // Step All Enemies with Hardcore Anti-Air, Combos & Boss Patterns!
      for (const e of this.enemies) {
        if (e.dead) continue;
        if ((e.pendulumHitCd || 0) > 0) e.pendulumHitCd = Math.max(0, e.pendulumHitCd - dtGame);
        const dx = hero.x - e.x, dy = hero.y - e.y, absDx = Math.abs(dx), absDy = Math.abs(dy);
        if (absDx > 960 && !e.alerted) continue;

        e.flash = Math.max(0, e.flash - dtGame * 5.2);
        e.hitJitter = Math.max(0, (e.hitJitter || 0) - dtGame * 6.5);
        // Elemental Relic Status Effects: Flame Burn DoT & Frost Chill Slow!
        if ((e.burnT || 0) > 0) {
          e.burnT = Math.max(0, e.burnT - dtGame);
          e.burnTickT = (e.burnTickT || 0.55) - dtGame;
          if (e.burnTickT <= 0) {
            e.burnTickT = 0.60;
            const bDmg = Math.max(6, Math.round(11 * this.stats.dmgMult));
            e.hp -= bDmg; e.flash = Math.max(e.flash, 0.35);
            spawnBurst(e.x, e.y - e.h * 0.55, 5, '#ff6828', '#ffe38a', 95, -55);
            spawnPopup(e.x + (Math.random() * 14 - 7), e.y - e.h - 8, bDmg + '🔥', '#ff8242', false);
            if (e.hp <= 0) { this._killEnemy(e, e.facing, false); continue; }
          }
        }
        if ((e.frostT || 0) > 0) {
          e.frostT = Math.max(0, e.frostT - dtGame);
          e.vx *= 0.86;
        }
        if ((e.dragonMarkT || 0) > 0) {
          e.dragonMarkT = Math.max(0, e.dragonMarkT - dtGame);
          if (e.dragonMarkT <= 0) e.dragonMark = 0;
        }
        const dtEnemy = ((e.frostT || 0) > 0 ? 0.58 : 1.0) * ((e.enrageT || 0) > 0 ? 1.28 : 1.0) * dtGame;
        e.cd = Math.max(0, e.cd - dtEnemy);
        e.enrageT = Math.max(0, (e.enrageT || 0) - dtGame);
        e.backflipCd = Math.max(0, (e.backflipCd || 0) - dtGame);
        e.toxicCd = Math.max(0, (e.toxicCd || 0) - dtGame);
        e.guardCd = Math.max(0, (e.guardCd || 0) - dtGame);
        e.hookCd = Math.max(0, (e.hookCd || 0) - dtGame);
        e.mirrorCd = Math.max(0, (e.mirrorCd || 0) - dtGame);

        // Mutated Elite Affix Mechanics (Storm Nova / Flame Trail!)
        if (e.affix && e.alerted && e.state !== 'stun') {
          if (e.affix === 'storm') {
            if (e.affixWarnT > 0) {
              e.affixWarnT -= dtGame;
              if (e.affixWarnT <= 0) {
                SFX.explode(); this.hooks.triggerShake(7);
                shockwaves.push({ x: e.x, y: e.y - e.h * 0.5, r: 10, maxR: 132, col: '#58d4ff', life: 0.28, max: 0.28 });
                spawnBurst(e.x, e.y - e.h * 0.5, 22, '#58d4ff', '#ffe87c', 260, -60);
                if (!this.dead && Math.hypot(hero.x - e.x, (hero.y - 60) - (e.y - e.h * 0.5)) < 126) {
                  this.onHeroDamage(18, hero.x >= e.x ? 1 : -1, { tag: '雷狱脉冲' });
                }
                e.affixCd = 2.8;
              }
            } else {
              e.affixCd -= dtGame;
              if (e.affixCd <= 0 && absDx < 280) {
                e.affixWarnT = 0.62;
                SFX.warn();
              }
            }
          } else if (e.affix === 'flame' && Math.abs(e.vx) > 40 && e.grounded) {
            e.flameTrailCd -= dtGame;
            if (e.flameTrailCd <= 0) {
              e.flameTrailCd = 0.36;
              this.delayedFx.push({ kind: 'affixFireTrail', x: e.x, y: e.y, t: 2.3, max: 2.3, dmg: 10, tickCd: 0.15 });
            }
          }
        }
        e.blinkCd = Math.max(0, (e.blinkCd || 0) - dtGame);
        e.shieldBrokenT = Math.max(0, (e.shieldBrokenT || 0) - dtGame);
        e.ultCd = Math.max(0, (e.ultCd || 0) - dtGame);
        e.alertFlash = Math.max(0, e.alertFlash - dtGame * 2.2);
        e.slashArcT = Math.max(0, e.slashArcT - dtGame);

        // Sekiro Posture Regeneration: if player stops pressuring the Boss, Boss recovers posture!
        if (e.boss && e.state !== 'stun' && e.poise < e.poiseMax) {
          e.poiseRegenT = Math.max(0, (e.poiseRegenT || 0) - dtGame);
          if (e.poiseRegenT <= 0) e.poise = Math.min(e.poiseMax, e.poise + dtGame * 1.45);
        }

        const dirToHero = dx >= 0 ? 1 : -1;

        if (!e.alerted) {
          const sight = e.ranged ? 460 : 380;
          if (!e.arenaId && absDx < sight && absDy < 200) {
            e.alerted = true; e.alertFlash = 1.0; e.state = 'chase'; e.facing = dirToHero;
          } else {
            e.vx = e.facing * e.patrolSpd; e.walkPh += dtGame * 5.2;
            if (e.x <= e.pMin) e.facing = 1;
            if (e.x >= e.pMax) e.facing = -1;
          }
        } else if (e.state === 'stun' || e.state === 'hurt') {
          e.stT -= dtGame; e.vx *= Math.pow(0.86, dtGame * 60);
          if (e.stT <= 0 && (e.grounded || e.kamikaze || e.maiden)) { e.state = 'chase'; e.poise = e.poiseMax; }
        } else if (e.state === 'kamikazePrime') {
          // Dead Cells Suicide Bat/Spider countdown swell! Killing or parrying it triggers chain blast!
          e.vx *= 0.85; e.vy *= 0.85;
          e.stT -= dtGame;
          if (e.stT <= 0) {
            e._selfDetonated = true;
            SFX.explode(); this.hooks.triggerShake(13);
            shockwaves.push({ x: e.x, y: e.y - 24, r: 10, maxR: 138, col: '#ff2b52', life: 0.30, max: 0.30 });
            spawnBurst(e.x, e.y - 24, 34, '#ff2b52', '#ffe38a', 310, -100);
            if (!this.dead && Math.hypot(hero.x - e.x, (hero.y - 60) - (e.y - 24)) < 104) {
              const prevParry = hero.parryFlash;
              this.onHeroDamage(e.dmg, hero.x >= e.x ? 1 : -1, { tag: '血莲自爆' });
              // If Feiyue perfect-parried the explosion, turn it into a chain blast against foes!
              if (hero.parryFlash > prevParry + 0.2) this._kamikazeChainBlast(e);
            }
            this._killEnemy(e, dirToHero, false);
            continue;
          }
        } else if (e.state === 'mirrorStance') {
          e.vx *= Math.pow(0.84, dtGame * 60);
          e.facing = dirToHero;
          e.stT -= dtGame;
          if (e.stT <= 0) { e.state = 'chase'; e.cd = 0.25; }
        } else if (e.state === 'toadLeap') {
          e.stT -= dtGame;
          if (e.grounded && e.stT < 0.65) {
            const fy = getFloorY(e.x);
            SFX.slam(); this.hooks.triggerShake(9);
            shockwaves.push({ x: e.x, y: fy - 4, r: 10, maxR: 112, col: '#b854ff', life: 0.28, max: 0.28, kind: 'ground' });
            spawnBurst(e.x, fy - 10, 24, '#b854ff', '#6ef09c', 260, -110);
            this.delayedFx.push({ kind: 'toadCloud', x: e.x, y: fy, t: 2.8, max: 2.8, warmT: 0.16, r: 70, dmg: 8, tickCd: 0.30 });
            if (!this.dead && Math.abs(hero.x - e.x) < 92 && Math.abs(hero.y - e.y) < 74) {
              this.onHeroDamage(e.dmg, dirToHero, { tag: '腐蟾重压' });
            }
            e.state = 'recover'; e.stT = 0.52; e.cd = 1.0;
          }
        } else if (e.state === 'ninjaVanish') {
          // Bamboo Shadow Shinobi Smoke-Step Ambush: reappears BEHIND Feiyue for a cross-slash!
          e.vx = 0; e.stT -= dtGame;
          if (e.stT <= 0) {
            const behindX = clamp(hero.x - hero.facing * 78, wallL + 42, wallR - 42);
            e.x = behindX;
            e.y = Math.min(hero.y, getFloorY(behindX));
            e.facing = hero.x >= e.x ? 1 : -1;
            e.state = 'windup'; e.stT = 0.30; e.hitDealt = false; e.moveKind = 'ninjaAmbush'; e.comboLeft = 1;
            SFX.roll(); SFX.warn();
            spawnBurst(e.x, e.y - 64, 18, '#58d68d', '#1c3b2e', 210, -40);
            spawnPopup(e.x, e.y - e.h - 18, '🍃 竹影背刺!', '#7ce8a8', false);
          }
        } else if (e.state === 'bossStep') {
          // Gap-closing Phantom Dash: crushes passive kiting!
          e.stT -= dtGame;
          e.vx = e.facing * (e.phase === 2 ? 720 : 620);
          if (Math.random() < dtGame * 26) spawnBurst(e.x, e.y - 72, 2, '#ff264c', '#ffe38a', 95, -20);
          if (e.stT <= 0 || absDx < 138) {
            e.facing = dirToHero; e.vx *= 0.35;
            e.state = 'windup'; e.stT = 0.26; e.hitDealt = false;
            e.moveKind = 'normal'; e.comboLeft = e.phase === 2 ? 2 : 1; SFX.warn();
          }
        } else if (e.state === 'bossUltCharge') {
          // Phase 2 Desperation Ultimate: 「血月修罗·天裂斩」
          e.vx *= 0.80; e.stT -= dtGame;
          if (e.stT <= 0) {
            SFX.execute(); SFX.explode();
            this.hooks.triggerShake(18); this.hooks.triggerZoomPunch(0.14); this.hooks.triggerImpactFrame('crimson', 0.10);
            let ultHit = false;
            for (const ln of (e.ultLines || [])) {
              this.hooks.slashLines.push({ x1: ln.x1, y1: ln.y1, x2: ln.x2, y2: ln.y2, life: 0.48, max: 0.48, col: '#ff1e46' });
              if (!ultHit && !this.dead) {
                const hx = hero.x, hy = hero.y - 68;
                const ldx = ln.x2 - ln.x1, ldy = ln.y2 - ln.y1;
                const l2 = ldx * ldx + ldy * ldy || 1;
                const tt = clamp(((hx - ln.x1) * ldx + (hy - ln.y1) * ldy) / l2, 0, 1);
                const px = ln.x1 + tt * ldx, py = ln.y1 + tt * ldy;
                if (Math.hypot(hx - px, hy - py) < 38) {
                  ultHit = true;
                  this.onHeroDamage(Math.round(e.dmg * 1.35), dirToHero, { tag: '天裂斩' });
                }
              }
            }
            e.ultLines = null; e.state = 'recover'; e.stT = 0.65; e.cd = 0.65;
          }
        } else if (e.state === 'bossJump') {
          e.stT -= dtGame;
          if (e.grounded && e.stT < 0.58) {
            SFX.slam(); SFX.explode(); this.hooks.triggerShake(16); this.hooks.triggerZoomPunch(0.09);
            shockwaves.push({ x: e.x, y: e.y - 4, r: 16, maxR: 185, col: '#ff4228', life: 0.36, max: 0.36, kind: 'ground' });
            spawnBurst(e.x, e.y - 12, 38, '#ff5824', '#ffe38a', 340, -150);
            for (const dir of [-1, 1]) {
              this.delayedFx.push({ kind: 'bossFireWave', x: e.x + dir * 28, y: e.y, vx: dir * (e.phase === 2 ? 490 : 430), t: 1.25, max: 1.25, dmg: Math.round(e.dmg * 0.85), hitHero: false });
            }
            // Summon 2 erupting magma geyser pillars flanking player / arena!
            const lo = this.activeSeal ? this.activeSeal.sealL + 70 : wallL + 70;
            const hi = this.activeSeal ? this.activeSeal.sealR - 70 : wallR - 70;
            const p1 = clamp(hero.x + (Math.random() < 0.5 ? -36 : 36), lo, hi);
            const p2 = clamp(e.x + (hero.x >= e.x ? 250 : -250), lo, hi);
            for (const px of [p1, p2]) {
              this.delayedFx.push({ kind: 'bossPillar', x: px, y: getFloorY(px), t: 1.04, max: 1.04, dmg: Math.round(e.dmg * 0.92), erupted: false, hitHero: false });
            }
            if (Math.abs(hero.x - e.x) < 128 && Math.abs(hero.y - e.y) < 84) this.onHeroDamage(e.dmg, dirToHero, { unparryable: true, tag: '震地跳劈' });
            e.state = 'recover'; e.stT = e.phase === 2 ? 0.36 : 0.48;
          }
        } else if (e.state === 'bossIaiWarn') {
          e.vx *= 0.8; e.stT -= dtGame;
          if (e.stT <= 0) {
            e.state = 'bossIaiDash'; e.stT = 0.18; e.iaiStartX = e.x;
            const lo = this.activeSeal ? this.activeSeal.sealL + 60 : wallL + 60;
            const hi = this.activeSeal ? this.activeSeal.sealR - 60 : wallR - 60;
            e.iaiEndX = clamp(e.x + e.facing * 540, lo, hi);
            e.x = e.iaiEndX;
            SFX.slash(true); this.hooks.triggerShake(13);
            this.hooks.slashLines.push({ x1: e.iaiStartX, y1: e.iaiY, x2: e.iaiEndX, y2: e.iaiY, life: 0.42, max: 0.42, col: '#ff1e44' });
            const minX = Math.min(e.iaiStartX, e.iaiEndX) - 26, maxX = Math.max(e.iaiStartX, e.iaiEndX) + 26;
            if (hero.x >= minX && hero.x <= maxX && Math.abs((hero.y - 68) - e.iaiY) < 68) this.onHeroDamage(Math.round(e.dmg * 1.20), e.facing);
          }
        } else if (e.state === 'brotherHoverDive') {
          // 皇兄专属：堕翼盘空锁定狙击 -> 高速斜向龙枪俯冲 -> 落地潮纹!
          e.stT -= dtGame;
          if (!e.dove) {
            e.vx *= 0.82;
            const hoverY = getFloorY(e.x) - 188;
            e.y += (hoverY - e.y) * Math.min(1, dtGame * 8);
            e.vy = 0; e.grounded = false;
            if (e.stT <= 0.42) {
              e.dove = true;
              const dx = hero.x - e.x, dy2 = hero.y - e.y;
              const dist = Math.hypot(dx, dy2) || 1;
              e.vx = (dx / dist) * 680; e.vy = (dy2 / dist) * 680;
              e.facing = dx >= 0 ? 1 : -1;
              SFX.dragonRoar(); SFX.slash(true);
              this.hooks.slashLines.push({ x1: e.x, y1: e.y - 60, x2: hero.x, y2: hero.y - 40, life: 0.34, max: 0.34, col: '#d878ff' });
            }
          } else {
            if (!e.hitDealt && !this.dead && Math.abs(hero.x - e.x) < 62 && Math.abs((hero.y - 64) - (e.y - 64)) < 68) {
              e.hitDealt = true;
              this.onHeroDamage(Math.round(e.dmg * 1.15), e.facing, { tag: '堕翼俯冲' });
            }
            if (e.grounded || e.y >= getFloorY(e.x) - 2 || e.stT <= 0) {
              e.y = getFloorY(e.x); e.vy = 0; e.grounded = true;
              SFX.slam(); this.hooks.triggerShake(13);
              shockwaves.push({ x: e.x, y: e.y - 4, r: 14, maxR: 165, col: '#b84cff', life: 0.34, max: 0.34, kind: 'ground' });
              this.delayedFx.push({ kind: 'dragonScaleWave', x: e.x - 24, y: e.y, vx: -390, t: 1.1, max: 1.1, dmg: Math.round(e.dmg * 0.78), hitHero: false });
              this.delayedFx.push({ kind: 'dragonScaleWave', x: e.x + 24, y: e.y, vx: 390, t: 1.1, max: 1.1, dmg: Math.round(e.dmg * 0.78), hitHero: false });
              e.state = 'recover'; e.stT = e.phase === 2 ? 0.36 : 0.48;
            }
          }
        } else if (e.state === 'brotherBreath') {
          // 皇兄二阶段招牌：横扫紫渊堕龙低空吐息（鼓励玩家跳台/钩锁空中反击！）
          e.vx *= 0.80; e.stT -= dtGame;
          if (!e.breathFired && e.stT <= 0.62) {
            e.breathFired = true;
            SFX.dragonBreath(); this.hooks.triggerShake(15);
            spawnBurst(e.x + e.facing * 42, e.y - 90, 26, '#c858ff', '#ffe38a', 310, -40);
          }
          if (e.breathFired && !this.dead) {
            const bx0 = e.facing > 0 ? e.x + 24 : e.x - 504;
            const bx1 = e.facing > 0 ? e.x + 504 : e.x - 24;
            if (hero.x >= bx0 && hero.x <= bx1 && hero.y > e.y - 118 && hero.y < e.y + 8 && !e.breathHit) {
              e.breathHit = true;
              this.onHeroDamage(Math.round(e.dmg * 1.25), e.facing, { unparryable: true, tag: '堕龙吐息' });
            }
          }
          if (e.stT <= 0) {
            e.breathFired = false; e.breathHit = false;
            e.state = 'recover'; e.stT = 0.56;
          }
        } else if (e.state === 'bossIaiDash') {
          e.stT -= dtGame;
          if (e.stT <= 0) {
            // Phase 2 Triple-Zigzag Iai Chain!
            if (e.iaiChain > 0) {
              e.iaiChain--; e.facing = dirToHero;
              e.state = 'bossIaiWarn'; e.stT = 0.40; e.iaiY = clamp(hero.y - 68, 280, e.y - 58); SFX.warn();
            } else { e.state = 'recover'; e.stT = e.phase === 2 ? 0.36 : 0.48; }
          }
        } else if (e.state === 'chase' || e.state === 'patrol') {
          e.state = 'chase'; e.facing = dirToHero;
          if (e.boss && e.cd <= 0) {
            // Phase 2 Desperation Ultimate at <= 38% HP!
            if (e.phase === 2 && e.hp <= e.maxHp * 0.38 && (!e.ultUsed || e.ultCd <= 0)) {
              e.ultUsed = true; e.ultCd = 15.0;
              e.state = 'bossUltCharge'; e.stT = e.brotherBoss ? 1.0 : 0.96; e.cd = 1.6;
              const cx = this.activeSeal ? (this.activeSeal.sealL + this.activeSeal.sealR) * 0.5 : e.x;
              const fy = getFloorY(cx);
              e.x = clamp(cx, this.activeSeal ? this.activeSeal.sealL + 80 : wallL + 80, this.activeSeal ? this.activeSeal.sealR - 80 : wallR - 80);
              e.ultLines = [
                { x1: e.x - 420, y1: fy - 76,  x2: e.x + 420, y2: fy - 76 },
                { x1: e.x - 240, y1: fy - 340, x2: e.x - 100, y2: fy + 10 },
                { x1: e.x + 240, y1: fy - 340, x2: e.x + 100, y2: fy + 10 },
                { x1: hero.x - 150, y1: fy - 320, x2: hero.x + 150, y2: fy + 10 },
              ];
              SFX.bossRoar(); SFX.warn();
              if (e.brotherBoss) {
                const lo = this.activeSeal ? this.activeSeal.sealL + 90 : wallL + 90;
                const hi = this.activeSeal ? this.activeSeal.sealR - 90 : wallR - 90;
                for (const gx of [clamp(hero.x - 65, lo, hi), clamp(hero.x + 110, lo, hi)]) {
                  this.delayedFx.push({ kind: 'tideGeyser', x: gx, y: getFloorY(gx), t: 1.05, max: 1.05, dmg: Math.round(e.dmg * 0.85), erupted: false, hitHero: false });
                }
              }
              spawnPopup(e.x, e.y - e.h - 30, e.brotherBoss ? '☠ 奥义 · 紫渊堕龙 · 灭世龙息阵!!' : '☠ 奥义 · 血月修罗·天裂斩!!', e.brotherBoss ? '#d88cff' : '#ff2448', true);
            } else if (e.brotherBoss && e.phase === 2 && Math.random() < 0.28) {
              // 皇兄二阶段招牌：横扫紫渊堕龙吐息（退到场地边缘蓄力后低空扫射！）
              const lo = this.activeSeal ? this.activeSeal.sealL + 96 : wallL + 96;
              const hi = this.activeSeal ? this.activeSeal.sealR - 96 : wallR - 96;
              e.x = hero.x > (lo + hi) * 0.5 ? lo : hi;
              e.facing = hero.x >= e.x ? 1 : -1;
              e.state = 'brotherBreath'; e.stT = 1.48; e.breathFired = false; e.breathHit = false; e.cd = 1.65;
              SFX.dragonRoar(); SFX.warn();
              spawnPopup(e.x, e.y - e.h - 24, '⚠ 紫渊堕龙 · 低空龙息！（跳高台/钩锁规避）', '#d88cff', true);
            } else if (e.brotherBoss && Math.random() < 0.34) {
              // 皇兄专属：深渊双潮夹击 或 堕翼盘空俯冲
              if (absDx > 160 && Math.random() < 0.55) {
                e.state = 'brotherHoverDive'; e.stT = 0.90; e.dove = false; e.hitDealt = false; e.cd = 1.5;
                SFX.launch(); SFX.warn();
                spawnPopup(e.x, e.y - e.h - 20, '⚡ 堕翼盘空 · 龙枪俯冲!', '#a6e8ff', false);
              } else {
                const lo = this.activeSeal ? this.activeSeal.sealL + 70 : wallL + 70;
                const hi = this.activeSeal ? this.activeSeal.sealR - 70 : wallR - 70;
                this.delayedFx.push({ kind: 'abyssTideWall', x: lo, y: getFloorY(lo), vx: 380, t: 2.2, max: 2.2, dmg: Math.round(e.dmg * 0.9), hitHero: false });
                this.delayedFx.push({ kind: 'abyssTideWall', x: hi, y: getFloorY(hi), vx: -380, t: 2.2, max: 2.2, dmg: Math.round(e.dmg * 0.9), hitHero: false });
                SFX.bell(); SFX.dragonRoar(); this.hooks.triggerShake(10);
                spawnPopup(e.x, e.y - e.h - 24, '🌊 深渊双潮夹击！（二段跳/钩锁闪避）', '#68e8ff', true);
                e.state = 'recover'; e.stT = 0.48; e.cd = 1.55;
              }
            } else if (dy < -55 && absDx < 168) {
              // Boss Anti-Air Rising Cleave!
              e.state = 'windup'; e.stT = 0.25; e.hitDealt = false; e.moveKind = 'antiAir'; e.comboLeft = 0; e.cd = 0.75; SFX.warn();
            } else if (absDx > 330) {
              // Gap-Closing Phantom Step (NO passive kiting!)
              e.state = 'bossStep'; e.stT = 0.34; e.cd = 0.85; SFX.roll();
            } else {
              const roll = Math.random();
              if ((e.phase === 2 || roll < 0.24) && absDx > 145 && roll < 0.44) {
                e.state = 'bossIaiWarn'; e.stT = e.phase === 2 ? 0.44 : 0.54;
                e.iaiChain = e.phase === 2 ? 2 : 0;
                e.iaiY = clamp(hero.y - 68, 280, e.y - 58); e.cd = 1.45; SFX.warn();
              } else if (absDx > 130 && roll < 0.74) {
                e.state = 'bossJump'; e.stT = 0.82; e.vy = -620;
                const leadDx = (hero.x + hero.vx * 0.28) - e.x;
                e.vx = clamp(leadDx * 1.35, -420, 420); e.grounded = false;
                e.cd = 1.45; SFX.launch();
              } else if (absDx <= e.range + 38) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'normal'; e.comboLeft = 2; SFX.warn();
              } else { e.vx = dirToHero * e.speed; e.walkPh += dtGame * 10.5; }
            }
          } else if (e.kamikaze) {
            // Crimson Kamikaze Bat-Spider: swoops directly toward Feiyue's torso & primes explosive sac!
            const tx = hero.x, ty = hero.y - 54;
            const ddx = tx - e.x, ddy = ty - (e.y - 24);
            const dist = Math.hypot(ddx, ddy) || 1;
            e.vx += ((ddx / dist) * e.speed - e.vx) * Math.min(1, dtEnemy * 6.5);
            e.vy += ((ddy / dist) * e.speed - e.vy) * Math.min(1, dtEnemy * 6.5);
            if (dist < e.range) {
              e.state = 'kamikazePrime'; e.stT = e.windupDur;
              SFX.warn();
              spawnPopup(e.x, e.y - 56, '⚠ 自爆蓄能!', '#ff4d6a', false);
            }
          } else if (e.tengu) {
            // Umbrella Tengu AI: Spinning Iron-Wagasa Rush (deflects kunai!) & Aerial Float + Twin Wind-Blades!
            if ((dy < -42 || (absDx > 165 && absDx < 360)) && e.cd <= 0 && Math.random() < 0.52) {
              e.vy = -300; e.vx = -dirToHero * 95; e.grounded = false;
              e.state = 'windup'; e.stT = 0.34; e.hitDealt = false; e.moveKind = 'tenguWind'; e.comboLeft = 0; e.cd = 1.45;
              SFX.warn();
            } else if (absDx > e.range) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 11.5;
            } else {
              e.vx *= 0.74;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'tenguSpin'; e.comboLeft = 0; e.cd = 1.15;
                SFX.warn();
              }
            }
          } else if (e.maiden) {
            // Soul Shrine Maiden AI: Levitates & kites safely while tethering 65% DR shields onto allies!
            const fyHere = getFloorY(e.x);
            const minHoverY = Math.min(fyHere - 18, (st.worldMinY || 0) + 128);
            const targetY = clamp(e.homeY || e.y, minHoverY, fyHere - 18);
            e.vy += ((targetY - e.y) * 3.5 - e.vy) * Math.min(1, dtGame * 5);
            if (absDx < 185) { e.vx = -dirToHero * e.speed * 1.15; }
            else if (absDx > 350) { e.vx = dirToHero * e.speed * 0.85; }
            else {
              e.vx *= 0.84;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'maidenBolt'; e.cd = 1.85;
                SFX.warn();
              }
            }
          } else if (e.ninja) {
            // Bamboo Shadow Shinobi AI: Smoke-Step Behind-the-Back Ambush + 3-Kunai Fan Volley!
            if (absDx > 135 && absDx < 370 && absDy < 150 && e.blinkCd <= 0 && e.cd <= 0) {
              e.blinkCd = 3.8; e.cd = 0.85;
              e.state = 'ninjaVanish'; e.stT = 0.26;
              SFX.roll();
              spawnBurst(e.x, e.y - 64, 22, '#58d68d', '#244a38', 220, -60);
            } else if (absDx > 155 && absDx < 380 && e.cd <= 0) {
              e.vx = -dirToHero * 180; e.vy = -310; e.grounded = false;
              e.state = 'windup'; e.stT = 0.28; e.hitDealt = false; e.moveKind = 'ninjaKunai'; e.comboLeft = 0; e.cd = 1.25;
              SFX.warn();
            } else if (absDx > e.range) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 13.5;
            } else {
              e.vx *= 0.72;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'normal'; e.comboLeft = 1; SFX.warn();
              }
            }
          } else if (e.golem) {
            // Clockwork Bronze Golem AI: Immovable Tower-Shield March -> Heavy Seismic Hammer Smash!
            if (absDx > e.range) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 6.5;
            } else {
              e.vx *= 0.70;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'golemSmash'; e.comboLeft = 0; SFX.warn();
              }
            }
          } else if (e.pyro) {
            if (absDx < 148 && (e.backflipCd || 0) <= 0 && e.grounded) {
              e.backflipCd = 3.6;
              e.vx = -dirToHero * 290; e.vy = -310; e.grounded = false;
              this.delayedFx.push({ kind: 'pyroBomb', x: e.x, y: e.y - 24, vx: dirToHero * 45, vy: -140, t: 0.92, max: 0.92, dmg: e.dmg, reflected: false });
              SFX.roll(); SFX.warn();
              spawnPopup(e.x, e.y - e.h - 16, '🧨 惊跳留雷!', '#ff7838', false);
            } else if (absDx < 155) {
              e.vx = -dirToHero * e.speed * 1.1; e.walkPh += dtGame * 9;
            } else if (absDx > e.range) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 8.5;
            } else {
              e.vx *= 0.80;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'pyroLob'; e.cd = 1.55;
                SFX.warn();
              }
            }
          } else if (e.warden) {
            if (absDx > 165 && absDx < 365 && absDy < 90 && (e.hookCd || 0) <= 0 && e.cd <= 0) {
              e.hookCd = 4.6; e.cd = 1.15;
              e.state = 'windup'; e.stT = 0.48; e.hitDealt = false;
              e.moveKind = 'wardenHook'; e.comboLeft = 0;
              SFX.sheath(); SFX.warn();
              spawnPopup(e.x, e.y - e.h - 18, '⛓ 血锁钩爪!', '#ff4d6a', false);
            } else if (absDx > e.range) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 7.2;
            } else {
              e.vx *= 0.72;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'normal'; e.comboLeft = 1;
                SFX.warn();
              }
            }
          } else if (e.dancer) {
            if (absDx < 175 && absDy < 85 && (e.mirrorCd || 0) <= 0 && e.cd <= 0) {
              e.mirrorCd = 3.8;
              e.state = 'mirrorStance'; e.stT = 1.15;
              SFX.sheath();
              spawnBurst(e.x + e.facing * 18, e.y - 68, 12, '#d8f6ff', '#ff4d6a', 150, -30);
              spawnPopup(e.x, e.y - e.h - 18, '🪞 镜反架势! 绕背或重击破镜', '#9ee8ff', false);
            } else if (absDx > e.range) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 13;
            } else {
              e.vx *= 0.74;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = 'normal'; e.comboLeft = 1;
                SFX.warn();
              }
            }
          } else if (e.toad) {
            if (absDx > e.range + 45) {
              e.vx = dirToHero * e.speed; e.walkPh += dtGame * 7;
            } else {
              e.vx *= 0.74;
              if (e.cd <= 0) {
                e.toadStep = ((e.toadStep || 0) + 1) % 2;
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = e.toadStep === 0 ? 'toadTongue' : 'toadLeap';
                e.cd = 1.35;
                SFX.warn();
              }
            }
          } else if (e.wraith) {
            // Sunken Crypt Bell Wraith AI: Alternating Ground Cursed-Seal Pillar & Homing Soul Wisps!
            if (absDx < 150) { e.vx = -dirToHero * e.speed * 1.1; e.walkPh += dtGame * 6; }
            else if (absDx > e.range) { e.vx = dirToHero * e.speed; e.walkPh += dtGame * 5; }
            else {
              e.vx *= 0.80;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.spellStep = ((e.spellStep || 0) + 1) % 2;
                e.moveKind = e.spellStep === 0 ? 'wraithSeal' : 'wraithWisp';
                SFX.bell(); SFX.warn();
              }
            }
          } else if (e.ranged) {
            // Lantern Archer upgraded AI: Backflip Evade + Oil-Flame Zoning Arrow when Feiyue closes in!
            if (absDx < 145 && (e.backflipCd || 0) <= 0 && e.grounded) {
              e.backflipCd = 3.2;
              e.vx = -dirToHero * 310; e.vy = -330; e.grounded = false;
              const fx = clamp(hero.x, wallL + 40, wallR - 40);
              this.delayedFx.push({ kind: 'affixFireTrail', x: fx, y: getFloorY(fx), t: 3.0, max: 3.0, dmg: 11, tickCd: 0.28 });
              SFX.roll(); SFX.slash(false);
              spawnBurst(e.x, e.y - 68, 12, '#ff6828', '#ffe38a', 180, -60);
              spawnPopup(e.x, e.y - e.h - 18, '🔥 后翻落炎箭!', '#ff8a42', false);
            } else if (absDx < 145) { e.vx = -dirToHero * e.speed * 1.15; e.walkPh += dtGame * 8; }
            else if (absDx > e.range) { e.vx = dirToHero * e.speed; e.walkPh += dtGame * 7; }
            else {
              e.vx *= 0.80;
              if (e.cd <= 0) { e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false; e.arrowsLeft = 1; SFX.warn(); }
            }
          } else {
            // Crimson Hound Pack-Enrage Blood Howl when HP drops below 65%!
            if (e.hound && !e.howlUsed && e.hp < e.maxHp * 0.65 && absDx < 320) {
              e.howlUsed = true;
              e.enrageT = 5.2;
              SFX.bossRoar();
              shockwaves.push({ x: e.x, y: e.y - 44, r: 10, maxR: 260, col: '#ff2b52', life: 0.34, max: 0.34 });
              spawnBurst(e.x, e.y - 44, 24, '#ff2b52', '#ffe38a', 260, -80);
              spawnPopup(e.x, e.y - e.h - 20, '🐺 嗅血嚎叫 · 群狼狂化!', '#ff4d6a', true);
              for (const ally of this.enemies) {
                if (!ally.dead && !ally.boss && Math.hypot(ally.x - e.x, ally.y - e.y) < 285) ally.enrageT = 5.2;
              }
            }
            // Palace Ronin Upgraded Mid-Range Iaido Dash-Thrust!
            if (e.canGuard && absDx > 155 && absDx < 290 && absDy < 65 && e.cd <= 0 && Math.random() < 0.42) {
              e.state = 'windup'; e.stT = 0.46; e.hitDealt = false; e.moveKind = 'roninIai'; e.comboLeft = 0; e.cd = 1.4;
              SFX.sheath(); SFX.warn();
              spawnPopup(e.x, e.y - e.h - 18, e.ch2Kind === 'guard' ? '⚡ 堕鳞龙卫 · 寒戟突刺!' : '⚡ 浪人拔刀居合!', e.ch2Kind ? '#b88cff' : '#ff6e8e', false);
            } else if (!e.elite && dy < -52 && absDx < 125 && e.cd <= 0) {
              // Anti-Air punishment for Ronin & Hound if Feiyue tries to cheese by jumping over them!
              e.state = 'windup'; e.stT = e.hound ? 0.22 : 0.28; e.hitDealt = false; e.moveKind = 'antiAir'; e.comboLeft = 0; SFX.warn();
            } else if (absDx > e.range) {
              const spdMult = (e.enrageT || 0) > 0 ? 1.28 : 1.0;
              e.vx = dirToHero * e.speed * spdMult; e.walkPh += dtGame * (e.hound ? 14 : 9.5) * spdMult;
            } else {
              e.vx *= 0.76;
              if (e.cd <= 0) {
                e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false;
                e.moveKind = (e.elite && Math.random() < 0.45) ? 'eliteSpin' : 'normal';
                e.comboLeft = e.elite ? 1 : (e.canGuard ? 1 : 0);
                SFX.warn();
              }
            }
          }
        } else if (e.state === 'windup') {
          e.vx *= 0.84; e.stT -= dtGame;
          if (e.stT <= 0) {
            e.state = 'strike'; e.stT = e.strikeDur; e.slashArcT = 0.26;
            if (e.moveKind === 'pyroLob') {
              const targetX = hero.x + hero.vx * 0.28;
              const flightT = clamp(Math.abs(targetX - e.x) / 380, 0.45, 0.92);
              const bvx = clamp((targetX - e.x) / flightT, -440, 440);
              const bvy = clamp(((hero.y - 40) - (e.y - 84) - 0.5 * 860 * flightT * flightT) / flightT, -540, -240);
              this.delayedFx.push({ kind: 'pyroBomb', x: e.x + e.facing * 20, y: e.y - 84, vx: bvx, vy: bvy, t: 1.8, max: 1.8, dmg: e.dmg, reflected: false });
              e.hitDealt = true; SFX.slash(false);
            } else if (e.moveKind === 'wardenHook') {
              this.delayedFx.push({
                kind: 'wardenChain', owner: e, ox: e.x + e.facing * 20, oy: e.y - 76,
                tipX: e.x + e.facing * 20, tipY: e.y - 76, facing: e.facing, maxLen: 345,
                t: 0.44, max: 0.44, dmg: e.dmg, resolved: false,
              });
              e.hitDealt = true; SFX.slash(true);
            } else if (e.moveKind === 'mirrorCounter') {
              e.vx = e.facing * 590;
              SFX.slash(true);
              this.hooks.slashLines.push({ x1: e.x, y1: e.y - 76, x2: e.x + e.facing * 185, y2: e.y - 48, life: 0.30, max: 0.30, col: '#9ee8ff' });
            } else if (e.moveKind === 'toadTongue') {
              this.delayedFx.push({
                kind: 'toadTongue', owner: e, ox: e.x + e.facing * 24, oy: e.y - 54,
                tipX: e.x + e.facing * 24, tipY: e.y - 54, facing: e.facing, maxLen: 228,
                t: 0.34, max: 0.34, dmg: e.dmg, hitHero: false,
              });
              e.hitDealt = true; SFX.slash(false);
            } else if (e.moveKind === 'toadLeap') {
              e.state = 'toadLeap'; e.stT = 0.85; e.vy = -560;
              e.vx = clamp((hero.x - e.x) * 1.4, -360, 360);
              e.grounded = false; e.hitDealt = true; SFX.launch();
            } else if (e.wraith) {
              if (e.moveKind === 'wraithSeal') {
                const tx = clamp(hero.x + hero.vx * 0.20, wallL + 50, wallR - 50);
                this.delayedFx.push({ kind: 'cryptSeal', x: tx, y: getFloorY(tx), t: 0.96, max: 0.96, dmg: e.dmg, erupted: false, hitHero: false });
                spawnPopup(tx, getFloorY(tx) - 86, '✦ 沉月咒印!', '#d29cff', false);
              } else {
                for (const off of [-0.16, 0.16]) {
                  const ang = Math.atan2((hero.y - 68) - (e.y - 68), hero.x - e.x) + off;
                  projectiles.push({
                    x: e.x + e.facing * 24, y: e.y - 64,
                    vx: Math.cos(ang) * 330, vy: clamp(Math.sin(ang) * 330, -210, 210),
                    reflected: false, life: 3.8, trail: [], dmg: Math.round(e.dmg * 0.9), kind: 'wisp',
                  });
                }
              }
              e.hitDealt = true; SFX.slash(false);
            } else if (e.moveKind === 'tenguWind') {
              // Umbrella Tengu Aerial Twin Cross Wind-Blades!
              const baseAng = Math.atan2((hero.y - 66) - (e.y - 76), hero.x - e.x);
              for (const off of [-0.17, 0.17]) {
                const a = baseAng + off;
                projectiles.push({
                  x: e.x + e.facing * 26, y: e.y - 74,
                  vx: Math.cos(a) * 465, vy: clamp(Math.sin(a) * 465, -260, 260),
                  reflected: false, life: 2.9, trail: [], dmg: Math.round(e.dmg * 0.88), kind: 'windBlade',
                });
              }
              e.hitDealt = true; SFX.slash(false);
            } else if (e.moveKind === 'tenguSpin') {
              e.vx = e.facing * 470;
              SFX.slash(true);
              spawnBurst(e.x + e.facing * 28, e.y - 62, 14, '#ff4d6a', '#ffe38a', 210, -35);
            } else if (e.moveKind === 'maidenBolt') {
              if (e.ch2Kind === 'weaver') {
                // 咒潮巫侍专属：轮流施放「延时紫渊潮汐喷泉柱」或「可弹反追踪龙珠」
                e.spellStep = ((e.spellStep || 0) + 1) % 2;
                if (e.spellStep === 0) {
                  const tx = clamp(hero.x + hero.vx * 0.22, wallL + 50, wallR - 50);
                  this.delayedFx.push({ kind: 'tideGeyser', x: tx, y: getFloorY(tx), t: 0.98, max: 0.98, dmg: Math.round(e.dmg * 1.1), erupted: false, hitHero: false });
                  spawnPopup(tx, getFloorY(tx) - 82, '🌊 紫渊潮柱!', '#63f0ff', false);
                  SFX.bell();
                } else {
                  const ang = Math.atan2((hero.y - 68) - (e.y - 78), hero.x - e.x);
                  projectiles.push({
                    x: e.x + e.facing * 20, y: e.y - 78,
                    vx: Math.cos(ang) * 315, vy: clamp(Math.sin(ang) * 315, -200, 200),
                    reflected: false, life: 3.6, trail: [], dmg: e.dmg, kind: 'wisp',
                  });
                  SFX.warn();
                }
              } else {
                const ang = Math.atan2((hero.y - 68) - (e.y - 78), hero.x - e.x);
                projectiles.push({
                  x: e.x + e.facing * 20, y: e.y - 78,
                  vx: Math.cos(ang) * 340, vy: clamp(Math.sin(ang) * 340, -200, 200),
                  reflected: false, life: 3.4, trail: [], dmg: e.dmg, kind: 'wisp',
                });
                SFX.bell();
              }
              e.hitDealt = true;
            } else if (e.moveKind === 'ninjaKunai') {
              const baseAng = Math.atan2((hero.y - 64) - (e.y - 72), hero.x - e.x);
              for (const spread of [-0.22, 0, 0.22]) {
                const a = baseAng + spread;
                projectiles.push({
                  x: e.x + e.facing * 24, y: e.y - 72,
                  vx: Math.cos(a) * 515, vy: clamp(Math.sin(a) * 515, -260, 260),
                  reflected: false, life: 2.6, trail: [], dmg: Math.round(e.dmg * 0.8), kind: 'kunai',
                });
              }
              e.hitDealt = true; SFX.slash(false);
            } else if (e.moveKind === 'golemSmash') {
              e.vx = e.facing * 170;
              SFX.slam(); this.hooks.triggerShake(11);
              shockwaves.push({ x: e.x + e.facing * 42, y: e.y - 4, r: 12, maxR: 130, col: '#f0b85a', life: 0.30, max: 0.30, kind: 'ground' });
              spawnBurst(e.x + e.facing * 42, e.y - 10, 24, '#f0b85a', '#7ce8b4', 260, -110);
              for (const dir of [-1, 1]) {
                this.delayedFx.push({ kind: 'golemQuakeWave', x: e.x + dir * 24, y: e.y, vx: dir * 355, t: 0.95, max: 0.95, dmg: Math.round(e.dmg * 0.8), hitHero: false });
              }
            } else if (e.ranged) {
              // Predictive arrow aiming!
              const leadX = hero.x + hero.vx * 0.22;
              const ang = Math.atan2((hero.y - 68) - (e.y - 74), leadX - e.x);
              projectiles.push({
                x: e.x + e.facing * 32, y: e.y - 74,
                vx: Math.cos(ang) * 485, vy: clamp(Math.sin(ang) * 485, -220, 220),
                reflected: false, life: 3.4, trail: [], dmg: e.dmg,
              });
              e.hitDealt = true; SFX.slash(false);
            } else if (e.hound) {
              // Ferocious Hound pounce — leaps DIAGONALLY UPWARD if Feiyue is in the air!
              e.vx = e.facing * 540;
              e.vy = e.moveKind === 'antiAir' ? -470 : -260;
              e.grounded = false; SFX.slash(false);
            } else if (e.moveKind === 'roninIai') {
              e.vx = e.facing * 560; SFX.slash(true);
              this.hooks.slashLines.push({ x1: e.x, y1: e.y - 68, x2: e.x + e.facing * 165, y2: e.y - 54, life: 0.28, max: 0.28, col: '#ff3458' });
            } else if (e.moveKind === 'antiAir') {
              e.vx = e.facing * 220; SFX.slash(true);
            } else if (e.moveKind === 'eliteSpin') {
              e.vx = e.facing * 200; SFX.slash(true);
              shockwaves.push({ x: e.x, y: e.y - 74, r: 16, maxR: 162, col: '#ff4264', life: 0.28, max: 0.28 });
            } else {
              e.vx = e.facing * (e.boss ? 460 : (e.elite ? 370 : 285));
              SFX.slash(e.elite || e.boss);
              // 堕鳞龙卫专属：突刺同时推出一道贴地紫渊龙鳞震波！
              if (e.ch2Kind === 'guard') {
                this.delayedFx.push({ kind: 'dragonScaleWave', x: e.x + e.facing * 26, y: getFloorY(e.x), vx: e.facing * 380, t: 1.05, max: 1.05, dmg: Math.round(e.dmg * 0.8), hitHero: false });
              }
              // 堕鳞镇宫龙将·沧玄专属：冲刺在身后留下一道延时紫渊潮柱！
              if (e.ch2Kind === 'elite') {
                const gx = clamp(hero.x + hero.vx * 0.16, wallL + 50, wallR - 50);
                this.delayedFx.push({ kind: 'tideGeyser', x: gx, y: getFloorY(gx), t: 0.96, max: 0.96, dmg: Math.round(e.dmg * 0.85), erupted: false, hitHero: false });
              }
              // Boss Delayed Heavy Overhead Cleave & Phase 2 combos unleash piercing Crimson Demon Blade Waves!
              if (e.boss && (e.moveKind === 'bossDelayed' || (e.phase === 2 && e.comboLeft === 0))) {
                this.delayedFx.push({
                  kind: 'bossSlashWave', x: e.x + e.facing * 56, y: e.y - 84,
                  vx: e.facing * (e.phase === 2 ? 620 : 520), facing: e.facing,
                  t: 0.95, max: 0.95, dmg: Math.round(e.dmg * 0.9), hitHero: false,
                });
                this.hooks.triggerShake(9);
              }
            }
          }
        } else if (e.state === 'strike') {
          e.stT -= dtGame;
          if (!e.hound) e.vx *= Math.pow(0.88, dtGame * 60);
          if (!e.ranged && !e.hitDealt) {
            const isSpin = e.moveKind === 'eliteSpin';
            const isAA = e.moveKind === 'antiAir';
            const isDelayed = e.moveKind === 'bossDelayed';
            const reach = isSpin ? 162 : (e.boss ? (isDelayed ? 190 : 168) : (e.elite ? 136 : (e.hound ? 96 : 100)));
            const vReach = isAA ? 185 : 102;
            const sx = isSpin ? e.x : (e.x + e.facing * (reach * 0.45));
            if (Math.abs(hero.x - sx) < (isSpin ? reach : reach * 0.68) && Math.abs(hero.y - e.y) < vReach) {
              e.hitDealt = true;
              const hitDmg = isDelayed ? Math.round(e.dmg * 1.25) : e.dmg;
              this.onHeroDamage(hitDmg, e.facing, isAA ? { tag: '防空斩' } : (isDelayed ? { tag: '蓄力重劈' } : {}));
            }
          }
          if (e.stT <= 0) {
            if (e.ranged && e.arrowsLeft > 0) {
              e.arrowsLeft--; e.facing = dirToHero; e.state = 'windup'; e.stT = 0.26; e.hitDealt = false; SFX.warn();
            } else if (e.comboLeft > 0) {
              e.comboLeft--; e.facing = dirToHero;
              if (e.boss && e.comboLeft === 0) {
                // 3rd hit of Boss combo = Soulslike Delayed Heavy Overhead Cleave (breaks blind parry spam!)
                e.moveKind = 'bossDelayed';
                e.state = 'windup'; e.stT = e.phase === 2 ? 0.40 : 0.48; e.hitDealt = false; SFX.warn();
              } else {
                e.moveKind = (e.elite && e.comboLeft === 0) ? 'eliteSpin' : 'normal';
                e.state = 'windup'; e.stT = e.windupDur * 0.72; e.hitDealt = false; SFX.warn();
              }
            } else {
              // Mutated Elite Phantom Affix: leaves a delayed dark-violet shadow slash at strike position!
              if (e.affix === 'phantom' && !e.ranged) {
                this.delayedFx.push({ kind: 'affixPhantomSlash', x: e.x + e.facing * 36, y: e.y, facing: e.facing, t: 0.44, max: 0.44, dmg: Math.round(e.dmg * 0.85) });
              }
              e.state = 'recover'; e.stT = e.recoverDur;
            }
          }
        } else if (e.state === 'recover') {
          e.vx *= 0.84; e.stT -= dtGame;
          if (e.stT <= 0) { e.state = 'chase'; e.cd = e.boss ? (e.phase === 2 ? 0.24 : 0.36) : (e.elite ? 0.48 : 0.40); }
        }

        const prevY = e.y;
        if (e.kamikaze || e.maiden) {
          // Hovering aerial archetypes ignore gravity!
          if (!e.alerted) {
            const targetY = (e.homeY || e.y) + Math.sin(nowSec * 3.0 + e.x * 0.02) * 14;
            e.vy = (targetY - e.y) * 4.0;
          }
          const nx = e.x + e.vx * dtGame;
          const loB = e.arenaId && this.activeSeal && this.activeSeal.id === e.arenaId ? this.activeSeal.sealL + 36 : wallL + 34;
          const hiB = e.arenaId && this.activeSeal && this.activeSeal.id === e.arenaId ? this.activeSeal.sealR - 36 : wallR - 34;
          e.x = clamp(nx, loB, hiB);
          const fy = getFloorY(e.x);
          e.y = clamp(e.y + e.vy * dtGame, (st.worldMinY || 0) + 56, fy - (e.kamikaze ? 20 : 8));
          e.grounded = false;
        } else {
          const grav = (e.tengu && e.moveKind === 'tenguWind' && (e.state === 'windup' || e.state === 'strike') && e.vy > 0) ? 380 : 1650;
          e.vy = Math.min(980, e.vy + grav * dtGame);
          const nx = e.x + e.vx * dtGame;
          const loB = e.arenaId && this.activeSeal && this.activeSeal.id === e.arenaId ? this.activeSeal.sealL + 36 : (e.ranged ? e.pMin : wallL + 34);
          const hiB = e.arenaId && this.activeSeal && this.activeSeal.id === e.arenaId ? this.activeSeal.sealR - 36 : (e.ranged ? e.pMax : wallR - 34);
          e.x = clamp(nx, loB, hiB);
          e.y += e.vy * dtGame;
          e.grounded = false;

          if (e.vy >= 0 && platforms && !e.boss) {
            for (const pl of platforms) {
              if (pl.crumble && pl.crumbleState === 'broken') continue;
              if (e.x >= pl.x && e.x <= pl.x + pl.w && prevY <= pl.y + 12 && e.y >= pl.y - 4) {
                if (pl.crumble && pl.crumbleState !== 'shaking') { pl.crumbleState = 'shaking'; pl.crumbleT = 0.68; }
                e.y = pl.y; e.vy = 0; e.grounded = true;
              }
            }
          }
          const fy = getFloorY(e.x);
          if (e.y >= fy) { e.y = fy; e.vy = 0; e.grounded = true; }
        }
      }
    }

    // ==================== Renderers: Multi-Frame Night-Lit Monsters, Boss & Painterly Props ====================
    drawEnemies(ctx, time) {
      if (!this.active) return;
      const st = this._stage();
      const { getFloorY } = this._world();
      const { hero } = this.hooks;
      const vb = this.hooks.getViewBounds ? this.hooks.getViewBounds() : { left: -1e6, right: 1e6 };
      const inView = (x, pad = 120) => (x + pad >= vb.left && x - pad <= vb.right);

      // 1) Floor Spike Pits
      for (const sp of (st.spikes || [])) {
        if (!inView(sp.x + sp.w * 0.5, sp.w * 0.5 + 80)) continue;
        ctx.save();
        ctx.fillStyle = '#12050c'; ctx.fillRect(sp.x, sp.y - 4, sp.w, 12);
        for (let sx = sp.x + 6; sx < sp.x + sp.w - 4; sx += 14) {
          ctx.fillStyle = '#8b96ad'; ctx.strokeStyle = '#14050c'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(sx - 5, sp.y); ctx.lineTo(sx, sp.y - 18); ctx.lineTo(sx + 5, sp.y); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d92244'; ctx.beginPath(); ctx.moveTo(sx - 2, sp.y - 11); ctx.lineTo(sx, sp.y - 18); ctx.lineTo(sx + 2, sp.y - 11); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // 2) Metroidvania Props: Secret Walls, Iron Gates, Levers, Teleporters, Grapple Anchors, Shrines, Chests, Crates, Oil Braziers
      this._drawMetroidvaniaProps(ctx, time);
      for (const it of this.interactables) {
        if (!inView(it.x, 140)) continue;
        if (it.behindWall) {
          const w = this.secretWalls.find((s) => s.id === it.behindWall);
          if (w && w.alive) continue;
        }
        this._drawInteractable(ctx, it, time);
      }
      for (const cr of this.crates) if (cr.alive && inView(cr.x, 80)) this._drawCrate(ctx, cr);
      for (const pt of (this.pots || [])) if (pt.alive && inView(pt.x, 80)) this._drawPot(ctx, pt);
      for (const tp of (this.toxicPools || [])) if (inView(tp.x + tp.w * 0.5, tp.w * 0.5 + 80)) this._drawToxicPool(ctx, tp, time);
      for (const tr of (this.pressureTraps || [])) if (inView(tr.x, 260)) this._drawPressureTrap(ctx, tr, time);
      for (const pd of (this.pendulums || [])) if (inView(pd.x, 240)) this._drawPendulum(ctx, pd, time);
      for (const br of this.braziers) if (br.alive && inView(br.x, 110)) this._drawOilBrazier(ctx, br, time);
      // 2.1) Cracked Slam-Break Floors, Aerial Pogo Wind-Bells & Heavy Bronze Hanging Bells!
      for (const sf of (this.slamFloors || [])) {
        const x = Math.round(sf.x), y = Math.round(sf.y), w = Math.round(sf.w || 96);
        ctx.save();
        if (sf.broken) {
          ctx.fillStyle = '#07030c';
          ctx.beginPath(); ctx.roundRect(x - w * 0.48, y - 2, w * 0.96, 18, 4); ctx.fill();
          ctx.strokeStyle = '#5a486e'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x - w * 0.5, y); ctx.lineTo(x - w * 0.35, y + 7); ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.35, y + 7); ctx.stroke();
        } else {
          const p = 0.55 + 0.40 * Math.sin(time * 4.5 + x);
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const sg = ctx.createRadialGradient(x, y - 2, 4, x, y - 2, w * 0.58);
          sg.addColorStop(0, 'rgba(255, 224, 134, ' + (0.45 * p).toFixed(2) + ')');
          sg.addColorStop(0.55, 'rgba(186, 108, 255, ' + (0.20 * p).toFixed(2) + ')');
          sg.addColorStop(1, 'rgba(120, 48, 200, 0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(x, y - 2, w * 0.58, 16, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#3b304c'; ctx.strokeStyle = '#12081a'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.roundRect(x - w * 0.5, y - 4, w, 12, 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 228, 138, ' + (0.62 + 0.32 * p).toFixed(2) + ')'; ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(x - w * 0.36, y - 2); ctx.lineTo(x - w * 0.10, y + 4); ctx.lineTo(x + w * 0.14, y - 2); ctx.lineTo(x + w * 0.38, y + 5);
          ctx.moveTo(x, y - 3); ctx.lineTo(x - 6, y + 6);
          ctx.stroke();
          if (Math.abs(hero.x - x) < 140 && Math.abs(hero.y - y) < 150) {
            ctx.fillStyle = 'rgba(14, 5, 18, 0.88)'; ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.roundRect(x - 68, y - 42, 136, 20, 5); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffe38a'; ctx.font = '850 10px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('⬇ 空中 S+J 下砸震碎', x, y - 28.5);
          }
        }
        ctx.restore();
      }
      for (const pb of (this.pogoBells || [])) {
        const bx = Math.round(pb.x), by = Math.round(pb.y);
        const sw = Math.sin(time * 3.4 + bx * 0.03) * 0.08 + (pb.swing || 0) * Math.sin(time * 36) * 0.38;
        ctx.save();
        ctx.strokeStyle = 'rgba(196, 152, 82, 0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(bx, pb.chainTop || (by - 120)); ctx.lineTo(bx, by - 14); ctx.stroke();
        ctx.translate(bx, by - 12); ctx.rotate(sw);
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const gl = ctx.createRadialGradient(0, 12, 2, 0, 12, pb.glowT > 0 ? 44 : 26);
        gl.addColorStop(0, pb.glowT > 0 ? 'rgba(255, 240, 156, 0.85)' : 'rgba(255, 198, 112, 0.42)');
        gl.addColorStop(1, 'rgba(255, 90, 110, 0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 12, pb.glowT > 0 ? 44 : 26, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        const bg = ctx.createLinearGradient(-13, 0, 13, 20);
        bg.addColorStop(0, '#f2c868'); bg.addColorStop(0.55, '#b8223e'); bg.addColorStop(1, '#4a0b1a');
        ctx.fillStyle = bg; ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 10, 12, Math.PI, 0); ctx.lineTo(14, 18); ctx.lineTo(-14, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe38a'; ctx.fillRect(-14, 15.5, 28, 2.8);
        ctx.fillStyle = '#d82244'; ctx.fillRect(-4.5, 20, 9, 22); ctx.strokeRect(-4.5, 20, 9, 22);
        ctx.fillStyle = '#ffe8b2'; ctx.font = '900 8.5px serif'; ctx.textAlign = 'center';
        ctx.fillText('弹', 0, 34);
        ctx.restore();
      }
      for (const hbl of (this.hangingBells || [])) {
        if (hbl.state === 'done') continue;
        const sw = hbl.state === 'hanging' ? Math.sin(time * 2.1 + hbl.x * 0.02) * 4 : 0;
        const hx = Math.round(hbl.x + sw), hy = Math.round(hbl.y);
        ctx.save();
        if (hbl.state === 'hanging') {
          ctx.strokeStyle = '#100712'; ctx.lineWidth = 5.0;
          ctx.beginPath(); ctx.moveTo(hbl.x, hbl.chainTop); ctx.lineTo(hx, hy - 34); ctx.stroke();
          ctx.strokeStyle = '#8a7e9c'; ctx.lineWidth = 2.0; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
          const midY = (hbl.chainTop + hy - 34) * 0.5;
          ctx.strokeStyle = 'rgba(255, 228, 138, ' + (0.55 + 0.40 * Math.sin(time * 8 + hbl.x)).toFixed(2) + ')';
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.arc(hbl.x + sw * 0.5, midY, 8, 0, Math.PI * 2); ctx.stroke();
        }
        const bg = ctx.createLinearGradient(hx - 24, hy - 34, hx + 24, hy + 8);
        bg.addColorStop(0, '#725c42'); bg.addColorStop(0.45, '#465c52'); bg.addColorStop(1, '#1a2426');
        ctx.fillStyle = bg; ctx.strokeStyle = '#0c060e'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(hx - 16, hy - 30); ctx.quadraticCurveTo(hx, hy - 40, hx + 16, hy - 30);
        ctx.lineTo(hx + 24, hy + 6); ctx.lineTo(hx - 24, hy + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d9a446'; ctx.fillRect(hx - 23, hy - 2, 46, 3.5); ctx.fillRect(hx - 18, hy - 22, 36, 2.5);
        ctx.fillStyle = '#ffe38a'; ctx.font = '900 13px serif'; ctx.textAlign = 'center';
        ctx.fillText('镇', hx, hy - 7);
        if (hbl.state === 'hanging' && Math.abs(hero.x - hbl.x) < 175 && Math.abs(hero.y - hbl.y) < 185) {
          ctx.fillStyle = 'rgba(14, 5, 18, 0.86)'; ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.roundRect(hx - 48, hy - 62, 96, 18, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe38a'; ctx.font = '850 9.5px system-ui, sans-serif';
          ctx.fillText('⚔ 斩链重砸', hx, hy - 49.5);
        }
        ctx.restore();
      }
      for (const hb of (this.hangingBraziers || [])) {
        if (hb.state === 'done') continue;
        const sw = hb.state === 'hanging' ? Math.sin(time * 2.6 + hb.x * 0.02) * 5 : 0;
        const hx = Math.round(hb.x + sw), hy = Math.round(hb.y);
        ctx.save();
        if (hb.state === 'hanging') {
          // Iron suspension chain up to rafters + glowing gold weak-link cut hint!
          ctx.strokeStyle = '#18101c'; ctx.lineWidth = 4.2;
          ctx.beginPath(); ctx.moveTo(hb.x, hb.chainTop); ctx.lineTo(hx, hy - 22); ctx.stroke();
          ctx.strokeStyle = '#7e7088'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.stroke();
          ctx.setLineDash([]);
          const midY = (hb.chainTop + hy - 22) * 0.5;
          ctx.strokeStyle = 'rgba(255, 224, 138, ' + (0.45 + 0.35 * Math.sin(time * 6 + hb.x)) + ')';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(hb.x + sw * 0.5, midY, 6, 0, Math.PI * 2); ctx.stroke();
        }
        // Hanging iron fire-cage basket + warm screen glow + roaring flame
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const gl = ctx.createRadialGradient(hx, hy - 8, 4, hx, hy - 8, 56);
        gl.addColorStop(0, 'rgba(255, 132, 52, 0.45)'); gl.addColorStop(1, 'rgba(255, 62, 24, 0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(hx, hy - 8, 56, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#261824'; ctx.strokeStyle = '#0e060c'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hx - 18, hy - 18); ctx.lineTo(hx + 18, hy - 18);
        ctx.lineTo(hx + 12, hy + 2); ctx.lineTo(hx - 12, hy + 2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff6a28';
        for (const ox of [-7, 0, 7]) ctx.fillRect(hx + ox - 2, hy - 14, 4, 9);
        const fl = Math.sin(time * 16 + hb.x) * 4;
        ctx.fillStyle = '#ff6428';
        ctx.beginPath(); ctx.moveTo(hx - 11, hy - 18); ctx.lineTo(hx + fl * 0.4, hy - 40 - Math.abs(fl)); ctx.lineTo(hx + 11, hy - 18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff6cc';
        ctx.beginPath(); ctx.moveTo(hx - 5, hy - 18); ctx.lineTo(hx + fl * 0.2, hy - 31); ctx.lineTo(hx + 5, hy - 18); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // 3) Healing Dango Pickups (fast zero-shadowBlur radial aura)
      for (const pk of this.pickups) {
        const bob = Math.sin(time * 6 + pk.x) * 3;
        ctx.save();
        ctx.fillStyle = 'rgba(140, 255, 190, 0.22)';
        ctx.beginPath(); ctx.arc(pk.x, pk.y - 10 + bob, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#240b14'; ctx.lineWidth = 1.4;
        ctx.fillStyle = '#ff7da0'; ctx.beginPath(); ctx.arc(pk.x - 6, pk.y - 6 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3df'; ctx.beginPath(); ctx.arc(pk.x, pk.y - 10 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7de8a6'; ctx.beginPath(); ctx.arc(pk.x + 6, pk.y - 14 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // 3.5) Luminous Roguelike Weapon Loot Orbs & Floating Affix Comparison Card!
      for (const wd of (this.weaponDrops || [])) {
        const col = wd.tierDef.col;
        const bob = Math.sin(time * 4.5 + (wd.phase || 0)) * 5;
        const wx = Math.round(wd.x), wy = Math.round(wd.y);
        const wn = this._itemName(wd.weaponId);
        ctx.save();
        // Rarity vertical light pillar (Dead Cells / Diablo loot beacon!)
        ctx.globalCompositeOperation = 'screen';
        const beamH = wd.rarity >= 3 ? 132 : (wd.rarity === 2 ? 104 : 78);
        const bg = ctx.createLinearGradient(wx, wy, wx, wy - beamH);
        bg.addColorStop(0, col); bg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.42 + 0.14 * Math.sin(time * 5 + wx);
        ctx.fillStyle = bg;
        ctx.fillRect(wx - 11, wy - beamH, 22, beamH);
        // Floating glowing weapon sigil orb
        ctx.globalAlpha = 1;
        const og = ctx.createRadialGradient(wx, wy - 24 + bob, 2, wx, wy - 24 + bob, 22);
        og.addColorStop(0, '#ffffff'); og.addColorStop(0.45, col); og.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = og; ctx.beginPath(); ctx.arc(wx, wy - 24 + bob, 22, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#180920'; ctx.strokeStyle = col; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(wx, wy - 24 + bob, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff9ee'; ctx.font = '900 13px "Noto Serif SC", Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText(wn.kanji, wx, wy - 19 + bob);

        // When Hero approaches, display crisp comparison & affix tooltip card!
        if (Math.abs(hero.x - wd.x) < 115 && Math.abs(hero.y - wd.y) < 110) {
          const curG = this.getWeaponGear(wd.weaponId);
          const dmgPct = Math.round((wd.tierDef.mult - 1) * 100);
          const curPct = Math.round((curG.mult - 1) * 100);
          const lines = [
            '【' + wd.tierDef.name + wd.tierDef.tag + '】' + wn.name + '  (+' + dmgPct + '%伤)',
            ...wd.affixes.map((a) => a.icon + ' ' + a.name + ' · ' + a.desc),
            '当前该槽位: ' + curG.tierDef.name + (curPct > 0 ? (' +' + curPct + '%') : '') + '  ·  按 F 装备替换',
          ];
          const cw = 252, ch = 22 + lines.length * 16;
          const cx0 = wx - cw * 0.5, cy0 = wy - 56 - ch;
          ctx.fillStyle = 'rgba(12, 5, 18, 0.94)';
          ctx.strokeStyle = col; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.roundRect(cx0, cy0, cw, ch, 8); ctx.fill(); ctx.stroke();
          ctx.textAlign = 'left';
          ctx.fillStyle = col; ctx.font = '900 11px system-ui, sans-serif';
          ctx.fillText(lines[0], cx0 + 10, cy0 + 17);
          for (let li = 1; li < lines.length - 1; li++) {
            ctx.fillStyle = '#f4e6ec'; ctx.font = '700 9.5px system-ui, sans-serif';
            ctx.fillText(lines[li], cx0 + 10, cy0 + 17 + li * 16);
          }
          ctx.fillStyle = '#ffe38a'; ctx.font = '850 9.5px system-ui, sans-serif';
          ctx.fillText(lines[lines.length - 1], cx0 + 10, cy0 + ch - 8);
        }
        ctx.restore();
      }

      // 4) Traditional Japanese Crimson Torii Ofuda Spirit Barrier (replaces sci-fi pink laser box!)
      if (this.activeSeal) {
        for (const sx of [this.activeSeal.sealL, this.activeSeal.sealR]) {
          const fy = getFloorY(sx);
          ctx.save();
          // Undulating dark crimson spirit smoke veil
          const pulse = 0.72 + Math.sin(time * 6) * 0.20;
          const sg = ctx.createLinearGradient(sx - 28, 0, sx + 28, 0);
          sg.addColorStop(0, 'rgba(34, 4, 14, 0)');
          sg.addColorStop(0.5, 'rgba(130, 12, 38, ' + (0.48 * pulse) + ')');
          sg.addColorStop(1, 'rgba(34, 4, 14, 0)');
          ctx.fillStyle = sg; ctx.fillRect(sx - 28, fy - 350, 56, 350);

          // Twin undulating glowing crimson spirit ribbons
          ctx.globalCompositeOperation = 'screen';
          for (let r = 0; r < 2; r++) {
            ctx.strokeStyle = r === 0 ? 'rgba(255, 58, 92, 0.75)' : 'rgba(255, 212, 128, 0.52)';
            ctx.lineWidth = r === 0 ? 2.4 : 1.2;
            ctx.beginPath();
            for (let yy = 0; yy <= 340; yy += 18) {
              const wx = sx + Math.sin(time * 5 + yy * 0.04 + r * 2.2) * (5 + r * 3);
              if (yy === 0) ctx.moveTo(wx, fy - yy); else ctx.lineTo(wx, fy - yy);
            }
            ctx.stroke();
          }

          // Floating Japanese Ofuda Talismans (「封」「禁」) suspended in the barrier!
          ctx.globalCompositeOperation = 'source-over';
          for (let k = 0; k < 3; k++) {
            const ty = fy - 76 - k * 96 + Math.sin(time * 3.2 + k * 1.9) * 8;
            const tx = sx + Math.cos(time * 2.4 + k * 2.1) * 5;
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(Math.sin(time * 2.6 + k) * 0.14);
            ctx.fillStyle = '#f5e2ba'; ctx.strokeStyle = '#6e1022'; ctx.lineWidth = 1.2;
            ctx.fillRect(-7, -14, 14, 28); ctx.strokeRect(-7, -14, 14, 28);
            ctx.fillStyle = '#b81430'; ctx.font = '900 10px serif'; ctx.textAlign = 'center';
            ctx.fillText(k % 2 === 0 ? '封' : '禁', 0, 4);
            ctx.restore();
          }
          ctx.restore();
        }
      }

      // 5) Bisected Multi-Frame Sprite Death Corpses
      for (const c of this.corpses) {
        const a = clamp(c.life / c.max, 0, 1);
        const tpl = c.tpl;
        if (tpl.atlas === 'procedural' || (tpl.atlas === 'ch2Enemies' && !this.ch2EnemiesReady) || (tpl.atlas === 'ch2Boss' && !this.ch2BossReady)) continue;
        const isBoss = tpl.row === -1;
        const img = tpl.atlas === 'ch2Boss' ? this.ch2BossAtlas : (tpl.atlas === 'ch2Enemies' ? this.ch2EnemiesAtlas : (isBoss ? this.bossAtlas : (tpl.atlas === 'biome' ? this.biomeAtlas : (tpl.atlas === 'r34' ? this.r34Atlas : (tpl.atlas === 'r44' ? this.r44Atlas : this.enemyAtlas)))));
        if (!img || !img.complete || img.naturalWidth === 0) continue;
        const sy = isBoss ? 0 : tpl.row * 400;
        const sw = isBoss ? 520 : 400, sh = isBoss ? 440 : 400;
        ctx.save();
        ctx.globalAlpha = a * 0.84;
        ctx.save();
        ctx.translate(c.x + c.lx, c.y); ctx.scale(c.facing, 1);
        ctx.beginPath(); ctx.rect(-tpl.drawW, -tpl.footY * 0.48, tpl.drawW * 2, tpl.footY * 0.55); ctx.clip();
        ctx.drawImage(img, 0, sy, sw, sh, -tpl.drawW * 0.5, -tpl.footY, tpl.drawW, tpl.drawH);
        ctx.restore();
        ctx.save();
        ctx.translate(c.x + c.ux, c.y - tpl.footY * 0.52 + c.uy); ctx.rotate(c.urot); ctx.scale(c.facing, 1);
        ctx.beginPath(); ctx.rect(-tpl.drawW, -tpl.footY * 0.65, tpl.drawW * 2, tpl.footY * 0.65); ctx.clip();
        ctx.drawImage(img, 0, sy, sw, sh, -tpl.drawW * 0.5, -tpl.footY * 0.48, tpl.drawW, tpl.drawH);
        ctx.restore();
        ctx.restore();
      }

      // 5.5) Luminous Violet-Gold Protective Shield Tether Beams from Soul Shrine Maidens to Protected Allies!
      for (const m of this.enemies) {
        if (m.dead || !m.maiden || !m.shieldTargets || !m.shieldTargets.length) continue;
        const sx = m.x + m.facing * 18, sy = m.y - 84;
        for (const ally of m.shieldTargets) {
          if (ally.dead) continue;
          const tx = ally.x, ty = ally.y - ally.h * 0.56;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          // Outer soft purple energy ribbon
          ctx.strokeStyle = 'rgba(196, 104, 255, 0.56)'; ctx.lineWidth = 6.5;
          ctx.beginPath();
          const steps = 14;
          for (let s = 0; s <= steps; s++) {
            const f = s / steps;
            const px = sx + (tx - sx) * f;
            const py = sy + (ty - sy) * f + Math.sin(f * Math.PI * 3 - time * 9) * (6 * Math.sin(f * Math.PI));
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          // Crisp golden-white inner filament
          ctx.strokeStyle = '#ffe8a8'; ctx.lineWidth = 1.8; ctx.stroke();
          // Flowing energy beads traveling along the tether toward the shielded ally!
          for (let b = 0; b < 3; b++) {
            const bf = (time * 0.9 + b * 0.333) % 1;
            const bx = sx + (tx - sx) * bf;
            const by = sy + (ty - sy) * bf + Math.sin(bf * Math.PI * 3 - time * 9) * (6 * Math.sin(bf * Math.PI));
            ctx.fillStyle = '#fff5d6'; ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      }

      // 6) Living Multi-Pose Night-Lit Stage 1 Monsters, Biome Archetypes, Elite & Boss (Frustum-Culled for 60FPS!)
      for (const e of this.enemies) {
        if (e.dead || e.state === 'ninjaVanish') continue;
        if (!inView(e.x, e.boss ? 280 : 190)) continue;
        const x = Math.round(e.x), y = Math.round(e.y);
        const bob = e.tpl.float
          ? (Math.sin(time * 4.4 + e.x * 0.03) * 6 - 6)
          : (e.grounded ? (Math.abs(e.vx) > 25 ? -Math.abs(Math.sin(e.walkPh)) * 5 : 0) : 0);

        // Blood-Chain Warden Hook Aiming Red Dashed Telegraph Line during windup!
        if (e.warden && e.state === 'windup' && e.moveKind === 'wardenHook') {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(255, 58, 92, ' + (0.55 + 0.35 * Math.sin(time * 32)).toFixed(2) + ')';
          ctx.lineWidth = 2.0; ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(x + e.facing * 22, y - 76);
          ctx.lineTo(x + e.facing * 355, y - 72);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        // Tightening Dimensional Tension Beam for Boss Iai & Boss Ultimate「天裂斩」!
        if (e.state === 'bossIaiWarn') {
          const p = clamp(e.stT / 0.54, 0, 1);
          const xEnd = e.x + e.facing * 540;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const bandW = 2 + p * 16;
          const tg = ctx.createLinearGradient(e.x, e.iaiY, xEnd, e.iaiY);
          tg.addColorStop(0, 'rgba(255, 36, 72, 0.95)');
          tg.addColorStop(0.7, 'rgba(255, 198, 96, 0.72)');
          tg.addColorStop(1, 'rgba(255, 36, 72, 0)');
          ctx.fillStyle = tg;
          ctx.fillRect(Math.min(e.x, xEnd), e.iaiY - bandW * 0.5, Math.abs(xEnd - e.x), bandW);
          ctx.strokeStyle = '#fff9ea'; ctx.lineWidth = 1.6 + (1 - p) * 1.4;
          ctx.beginPath(); ctx.moveTo(e.x, e.iaiY); ctx.lineTo(xEnd, e.iaiY); ctx.stroke();
          ctx.restore();
        }
        if (e.state === 'brotherHoverDive' && !e.dove) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(130, 240, 255, 0.88)'; ctx.lineWidth = 2.8; ctx.setLineDash([10, 6]);
          ctx.beginPath(); ctx.moveTo(e.x, e.y - 60); ctx.lineTo(hero.x, hero.y - 40); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        if (e.state === 'brotherBreath') {
          const bx0 = e.facing > 0 ? e.x + 24 : e.x - 504;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          if (!e.breathFired) {
            ctx.fillStyle = 'rgba(196, 72, 255, 0.22)';
            ctx.fillRect(bx0, e.y - 118, 480, 114);
            ctx.strokeStyle = '#ff72d8'; ctx.lineWidth = 2.2; ctx.setLineDash([12, 8]);
            ctx.strokeRect(bx0, e.y - 118, 480, 114); ctx.setLineDash([]);
          } else {
            const bg = ctx.createLinearGradient(0, e.y - 120, 0, e.y - 8);
            bg.addColorStop(0, 'rgba(180, 60, 255, 0)'); bg.addColorStop(0.28, '#c858ff');
            bg.addColorStop(0.5, '#fff6d8'); bg.addColorStop(0.72, '#ff48a8'); bg.addColorStop(1, 'rgba(180, 60, 255, 0)');
            ctx.fillStyle = bg;
            ctx.fillRect(bx0, e.y - 122, 480, 116);
          }
          ctx.restore();
        }
        if (e.state === 'bossUltCharge' && e.ultLines) {
          const p = clamp(e.stT / 0.96, 0, 1);
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          for (const ln of e.ultLines) {
            ctx.strokeStyle = 'rgba(255, 34, 72, ' + (0.35 + (1 - p) * 0.65) + ')';
            ctx.lineWidth = 3 + p * 14;
            ctx.beginPath(); ctx.moveTo(ln.x1, ln.y1); ctx.lineTo(ln.x2, ln.y2); ctx.stroke();
            ctx.strokeStyle = '#fff5df';
            ctx.lineWidth = 1.2 + (1 - p) * 1.8;
            ctx.beginPath(); ctx.moveTo(ln.x1, ln.y1); ctx.lineTo(ln.x2, ln.y2); ctx.stroke();
          }
          ctx.restore();
        }

        // Ground contact ambient occlusion shadow (dual-layer matching Feiyue + Elite/Boss dark-crimson rune ring!)
        const fy = getFloorY(x);
        const shRad = e.boss ? 66 : (e.elite ? 44 : (e.hound ? 40 : 30));
        ctx.fillStyle = 'rgba(4, 2, 10, 0.38)';
        ctx.beginPath(); ctx.ellipse(x, Math.min(y + 1, fy + 1), shRad, 7.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(4, 2, 10, 0.65)';
        ctx.beginPath(); ctx.ellipse(x, Math.min(y + 1, fy + 1), shRad * 0.58, 4.2, 0, 0, Math.PI * 2); ctx.fill();

        // Archetype Ground Rune Halo & Ambient Foot Embers for Elites, Mutated Foes, Boss & Occult Casters!
        if (e.boss || e.elite || e.affix) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const ringR = e.boss ? 68 : 42;
          const pulseA = 0.28 + 0.16 * Math.sin(time * 4.5 + e.x * 0.02);
          ctx.strokeStyle = e.affix === 'storm'
            ? `rgba(88, 212, 255, ${pulseA.toFixed(2)})`
            : `rgba(255, 58, 92, ${pulseA.toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(x, Math.min(y, fy), ringR, ringR * 0.17, 0, 0, Math.PI * 2); ctx.stroke();
          // Rising dark-crimson demon embers around Boss/Elite/Mutated silhouettes
          const emberCnt = e.boss ? 5 : 3;
          for (let k = 0; k < emberCnt; k++) {
            const ep = (time * 0.72 + k * (1 / emberCnt) + (e.x * 0.003)) % 1;
            const ex = x + Math.sin(time * 3.1 + k * 2.4 + e.x) * (e.w * 0.45);
            const ey = y - 10 - ep * (e.h * 0.92);
            ctx.fillStyle = e.affix === 'storm'
              ? `rgba(118, 228, 255, ${(1 - ep) * 0.65})`
              : `rgba(255, ${108 + ((k * 35) % 90)}, 72, ${(1 - ep) * 0.68})`;
            ctx.beginPath(); ctx.arc(ex, ey, (1 - ep) * 2.8 + 0.8, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (e.wraith || e.maiden) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          for (let k = 0; k < 3; k++) {
            const ep = (time * 0.65 + k * 0.333) % 1;
            const ex = x + Math.cos(time * 2.8 + k * 2.1) * 24;
            const ey = y - 18 - ep * (e.h * 0.75);
            ctx.fillStyle = `rgba(196, 122, 255, ${(1 - ep) * 0.58})`;
            ctx.beginPath(); ctx.arc(ex, ey, 2.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (e.golem) {
          // Bronze Clockwork Golem Furnace Steam & Molten Sparks puffing from shoulders!
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          for (let k = 0; k < 2; k++) {
            const sp = (time * 0.85 + k * 0.5) % 1;
            const sx = x - e.facing * 12 + Math.sin(time * 4 + k) * 8;
            const sy = y - e.h * 0.78 - sp * 34;
            ctx.fillStyle = k === 0 ? `rgba(255, 198, 120, ${(1 - sp) * 0.52})` : `rgba(218, 206, 232, ${(1 - sp) * 0.24})`;
            ctx.beginPath(); ctx.arc(sx, sy, k === 0 ? 2.2 : (4 + sp * 7), 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (e.ninja && Math.abs(e.vx) > 60) {
          // Bamboo Shinobi drifting emerald leaf / smoke motes while sprinting!
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          for (let k = 0; k < 2; k++) {
            const lp = (time * 1.4 + k * 0.5) % 1;
            const lx = x - e.facing * (14 + lp * 36);
            const ly = y - 24 - k * 28 + Math.sin(time * 8 + k) * 6;
            ctx.fillStyle = `rgba(104, 242, 174, ${(1 - lp) * 0.55})`;
            ctx.beginPath(); ctx.ellipse(lx, ly, 4.2, 1.8, time * 5 + k, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        ctx.save();
        // AAA Dead Cells / Nine Sols Procedural Secondary Motion (Breath, Stride Lean, Windup Coil, Strike Lunge & Hit Recoil!)
        const jitX = (e.hitJitter || 0) > 0.05 ? Math.sin(time * 95 + e.x) * (e.hitJitter * 5.6) : 0;
        ctx.translate(x + jitX, y + bob);

        const breath = Math.sin(time * 3.8 + (e.walkPh || 0) + e.x * 0.015) * 0.020;
        let sx = 1 - breath, sy = 1 + breath, tilt = 0;
        const speedFrac = clamp(Math.abs(e.vx || 0) / Math.max(80, e.tpl.speed || 160), 0, 1);

        if (e.state === 'windup' || e.state === 'bossIaiWarn' || e.state === 'bossUltCharge') {
          // Anticipation coil-back squash!
          const wDur = Math.max(0.18, e.windupDur || e.tpl.windup || 0.35);
          const wp = clamp(1 - (e.stT || 0) / wDur, 0, 1);
          sx = 1 - 0.075 * wp;
          sy = 1 + 0.065 * wp;
          tilt = -0.095 * wp;
        } else if (e.state === 'strike' || e.state === 'bossIaiDash') {
          // Explosive forward strike lunge stretch!
          sx = 1.11;
          sy = 0.92;
          tilt = 0.105;
        } else if (e.state === 'stun') {
          // Staggered off-balance dizzy sway!
          tilt = -0.06 + Math.sin(time * 9.5 + e.x) * 0.085;
          sx = 1.03; sy = 0.96;
        } else if (speedFrac > 0.18 && !e.tpl.float) {
          // Aggressive forward pursuit lean & footwork energy!
          tilt = 0.068 * speedFrac;
          const stepPulse = Math.abs(Math.sin(e.walkPh || 0)) * 0.025 * speedFrac;
          sx += stepPulse; sy -= stepPulse;
        }
        // Impact recoil whip-back on hit!
        if ((e.hitJitter || 0) > 0.08) {
          tilt -= 0.14 * clamp(e.hitJitter, 0, 1);
          sx *= 0.94; sy *= 1.06;
        }

        ctx.scale(e.facing, 1);
        ctx.rotate(tilt);
        ctx.scale(sx, sy);

        if (e.boss && e.phase === 2) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const ag = ctx.createRadialGradient(0, -104, 18, 0, -104, 142);
          ag.addColorStop(0, 'rgba(255, 62, 86, 0.48)'); ag.addColorStop(1, 'rgba(255, 24, 52, 0)');
          ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, -104, 142, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if ((e.frostT || 0) > 0 || (e.burnT || 0) > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const eg = ctx.createRadialGradient(0, -e.h * 0.5, 6, 0, -e.h * 0.5, 52);
          eg.addColorStop(0, (e.frostT || 0) > 0 ? 'rgba(128, 244, 255, 0.42)' : 'rgba(255, 108, 42, 0.44)');
          eg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(0, -e.h * 0.5, 52, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        this._drawLitMultiFrameSprite(ctx, e);

        // Directional kinetic speed lines during enemy lunge strike (makes strikes feel crisp & deadly!)
        if ((e.state === 'strike' || e.state === 'bossIaiDash') && !e.ranged) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(255, 224, 162, 0.44)'; ctx.lineWidth = 1.6;
          for (let s = 0; s < 3; s++) {
            const syL = -e.h * (0.28 + s * 0.24);
            ctx.beginPath(); ctx.moveTo(-e.w * 0.85, syL); ctx.lineTo(-e.w * 0.25, syL); ctx.stroke();
          }
          ctx.restore();
        }

        // Crimson Mirror Blade Dancer Active Icy-Silver Octagonal Mirror Guard Halo (crystal-clear counter telegraph!)
        if (e.dancer && e.state === 'mirrorStance') {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const mx = e.w * 0.48, my = -e.h * 0.54;
          const pulse = 0.72 + 0.25 * Math.sin(time * 24);
          const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 42);
          mg.addColorStop(0, `rgba(226, 250, 255, ${(0.72 * pulse).toFixed(2)})`);
          mg.addColorStop(0.55, `rgba(128, 224, 255, ${(0.34 * pulse).toFixed(2)})`);
          mg.addColorStop(1, 'rgba(110, 180, 255, 0)');
          ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 42, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(218, 248, 255, ${(0.88 * pulse).toFixed(2)})`; ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = time * 2.2 + (k * Math.PI) / 4;
            const px = mx + Math.cos(a) * 16, py = my + Math.sin(a) * 34;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath(); ctx.stroke();
          ctx.restore();
        }

        // Clockwork Bronze Golem Active Frontal Shield Energy Ward (crystal-clear combat telegraph: guard intact vs broken!)
        if (e.frontShield && !(e.shieldBrokenT > 0) && e.state !== 'stun') {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const shX = e.w * 0.46, shY = -e.h * 0.48, shH = e.h * 0.44;
          const sg = ctx.createLinearGradient(shX - 10, shY - shH, shX + 14, shY + shH);
          sg.addColorStop(0, 'rgba(255, 218, 128, 0.12)');
          sg.addColorStop(0.5, 'rgba(242, 184, 78, 0.58)');
          sg.addColorStop(1, 'rgba(255, 218, 128, 0.12)');
          ctx.strokeStyle = sg; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.arc(shX - 18, shY, shH, -0.78, 0.78); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 245, 206, 0.72)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(shX - 15, shY, shH * 0.94, -0.68, 0.68); ctx.stroke();
          ctx.restore();
        }

        if (e.slashArcT > 0 && !e.ranged) this._drawEnemySlashArc(ctx, e, e.slashArcT / 0.26);
        ctx.restore();

        // Translucent Glowing Violet-Gold Hex/Lotus Protective Barrier Dome around Maiden-Shielded Enemies!
        if (e.shieldedByMaiden) {
          const cy = y - e.h * 0.54;
          const rx = Math.max(38, e.w * 0.78), ry = Math.max(48, e.h * 0.62);
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const sg = ctx.createRadialGradient(x, cy, rx * 0.3, x, cy, ry * 1.15);
          sg.addColorStop(0, 'rgba(182, 92, 255, 0.08)');
          sg.addColorStop(0.72, 'rgba(196, 112, 255, 0.32)');
          sg.addColorStop(1, 'rgba(255, 224, 138, 0.58)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(228, 168, 255, ' + (0.65 + 0.25 * Math.sin(time * 7 + e.x)) + ')';
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
          // Orbiting golden ward runes on the dome perimeter
          for (let r = 0; r < 3; r++) {
            const ra = time * 2.6 + (r * Math.PI * 2) / 3;
            ctx.fillStyle = '#ffe38a';
            ctx.beginPath(); ctx.arc(x + Math.cos(ra) * rx, cy + Math.sin(ra) * ry, 2.8, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        // Subtle wet-stone palace floor reflection under Elites & Boss (grounds them into the floor!)
        if ((e.boss || e.elite) && e.grounded) {
          const isCh2B = e.tpl.atlas === 'ch2Boss';
          const isCh2E = e.tpl.atlas === 'ch2Enemies';
          const rImg = isCh2B
            ? (this.ch2BossReady ? (this.litCh2BossAtlas || this.ch2BossAtlas) : null)
            : (isCh2E
              ? (this.ch2EnemiesReady ? (this.litCh2EnemiesAtlas || this.ch2EnemiesAtlas) : null)
              : (e.boss ? (this.litBossAtlas || this.bossAtlas) : (this.litEnemyAtlas || this.enemyAtlas)));
          if (rImg && (rImg.width || rImg.naturalWidth)) {
            const sw = e.boss ? 520 : 400, sh = e.boss ? 440 : 400;
            const sy = e.boss ? 0 : e.tpl.row * 400;
            ctx.save();
            ctx.beginPath(); ctx.rect(x - 160, fy, 320, 62); ctx.clip();
            ctx.globalAlpha = 0.16;
            ctx.translate(x, fy + 2); ctx.scale(e.facing, -0.34);
            ctx.drawImage(rImg, 0, sy, sw, sh, -e.tpl.drawW * 0.5, -e.tpl.footY, e.tpl.drawW, e.tpl.drawH);
            ctx.restore();
          }
        }

        // AAA Compact HP Bar + Sekiro Hairline Posture Gauge + Mutated Elite Affix Crown!
        if (!e.boss && (e.alerted || e.hp < e.maxHp || e.affix)) {
          const isHigh = !!(e.elite || e.affix || e.golem);
          const bw = isHigh ? 78 : 50;
          const bx = x - bw * 0.5, by = y - e.h - 17;
          // Crisp dark lacquer bar housing with gilded end ticks
          ctx.fillStyle = 'rgba(10, 4, 14, 0.90)'; ctx.fillRect(bx - 1.5, by - 1.5, bw + 3, 7);
          const hpFrac = clamp(e.hp / e.maxHp, 0, 1);
          ctx.fillStyle = e.affix ? '#f2b84b' : (e.elite ? '#ff8e3c' : '#e0284c');
          ctx.fillRect(bx, by, bw * hpFrac, 4);
          ctx.fillStyle = 'rgba(255, 236, 200, 0.35)';
          ctx.fillRect(bx, by, bw * hpFrac, 1.2);

          // Sekiro-style Hairline Posture/Stagger Gauge underneath HP bar for Elites, Shield Golems & Multi-Poise Foes!
          if ((e.poiseMax || 0) >= 2 && (isHigh || e.poise < e.poiseMax)) {
            const pDmgFrac = clamp(1 - (e.poise || 0) / Math.max(1, e.poiseMax || 1), 0, 1);
            const py = by + 5.5;
            ctx.fillStyle = 'rgba(10, 4, 14, 0.85)'; ctx.fillRect(bx - 1, py, bw + 2, 3.2);
            const pCol = pDmgFrac > 0.72 ? '#ffe566' : '#f29e38';
            ctx.fillStyle = pCol;
            // Fills outward from center just like Sekiro's posture bar!
            const halfW = (bw * 0.5) * pDmgFrac;
            ctx.fillRect(x - halfW, py + 0.6, halfW * 2, 2.0);
          }

          // 紫苑专属：敌人头顶紫渊龙印（1~3枚菱形龙魂印记，满3层金边闪烁提示化龙引爆！）
          if ((e.dragonMark || 0) > 0) {
            const st = Math.min(3, e.dragonMark);
            const my = by - (e.affix ? 20 : 10);
            const gap = 12;
            const mx0 = x - ((st - 1) * gap) * 0.5;
            ctx.save();
            const full = st >= 3;
            const pulse = full ? (0.8 + 0.2 * Math.sin(time * 12)) : 1.0;
            for (let m = 0; m < st; m++) {
              const mx = mx0 + m * gap;
              const r = (full ? 5.2 : 4.2) * pulse;
              ctx.fillStyle = full ? '#e468ff' : '#b842f5';
              ctx.strokeStyle = full ? '#ffe27a' : '#f2c8ff';
              ctx.lineWidth = full ? 1.8 : 1.2;
              ctx.beginPath();
              ctx.moveTo(mx, my - r);
              ctx.lineTo(mx + r * 0.85, my);
              ctx.lineTo(mx, my + r);
              ctx.lineTo(mx - r * 0.85, my);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          }

          if (e.affix) {
            const afMap = { storm: ['⚡ 雷狱变异', '#58d4ff'], flame: ['🔥 业火变异', '#ff7838'], phantom: ['⚔ 血影变异', '#d482ff'] };
            const [afTxt, afCol] = afMap[e.affix] || ['👑 精英', '#ffe38a'];
            ctx.save();
            ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillStyle = '#12040c'; ctx.fillText(afTxt, x + 1, by - 5);
            ctx.fillStyle = afCol; ctx.fillText(afTxt, x, by - 6);
            // Orbiting dual storm spheres & pulse telegraph ring!
            if (e.affix === 'storm') {
              ctx.globalCompositeOperation = 'screen';
              for (let s = 0; s < 2; s++) {
                const sa = time * 4.2 + s * Math.PI;
                const sx = x + Math.cos(sa) * 44, sy = y - e.h * 0.5 + Math.sin(sa) * 18;
                ctx.fillStyle = '#58d4ff'; ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, sy, 2.0, 0, Math.PI * 2); ctx.fill();
              }
              if (e.affixWarnT > 0) {
                const wp = 1 - clamp(e.affixWarnT / 0.62, 0, 1);
                ctx.strokeStyle = 'rgba(88, 212, 255, ' + (0.45 + wp * 0.55) + ')'; ctx.lineWidth = 2.4;
                ctx.beginPath(); ctx.arc(x, y - e.h * 0.5, 126 * (0.45 + wp * 0.55), 0, Math.PI * 2); ctx.stroke();
              }
            }
            ctx.restore();
          }
        }
        if ((e.enrageT || 0) > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const eg = ctx.createRadialGradient(x, y - e.h * 0.5, 6, x, y - e.h * 0.5, 52);
          eg.addColorStop(0, 'rgba(255, 36, 72, 0.44)'); eg.addColorStop(1, 'rgba(255, 36, 72, 0)');
          ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(x, y - e.h * 0.5, 52, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Sekiro Execution Diamond (◆ F 处决 — zero shadowBlur radial crimson bloom!)
        if (this._isExecutable(e)) {
          const pulse = 1 + Math.sin(time * 16) * 0.14;
          const cy = y - e.h * 0.54;
          ctx.save(); ctx.translate(x, cy); ctx.scale(pulse, pulse);
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const exg = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          exg.addColorStop(0, 'rgba(255, 42, 82, 0.85)'); exg.addColorStop(1, 'rgba(255, 20, 52, 0)');
          ctx.fillStyle = exg; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#ff1e46'; ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(13, 0); ctx.lineTo(0, 13); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe38a';
          ctx.fillText('F 处决', 0, -17);
          ctx.restore();
        }

        // Sleek Sekiro Weapon Cross-Glint + Compact Gold '!' Telegraph
        const topY = y - e.h - 24;
        if (e.state === 'stun') {
          ctx.save(); ctx.fillStyle = '#ffe552';
          for (let s = 0; s < 3; s++) {
            const a = time * 7 + (s * Math.PI * 2) / 3;
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * 18, topY + Math.sin(a) * 4, 3.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (e.state === 'windup' || e.state === 'bossIaiWarn') {
          const isUnparry = e.state === 'bossIaiWarn';
          const gx = x + e.facing * (e.boss ? 28 : 16), gy = y - e.h * 0.85;
          const gs = 16 + Math.sin(time * 42) * 5;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = isUnparry ? '#ff385c' : '#ffe38a';
          ctx.beginPath();
          ctx.moveTo(gx - gs * 1.6, gy); ctx.lineTo(gx, gy - 2.4); ctx.lineTo(gx + gs * 1.6, gy); ctx.lineTo(gx, gy + 2.4);
          ctx.closePath(); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(gx, gy - gs); ctx.lineTo(gx + 2.2, gy); ctx.lineTo(gx, gy + gs); ctx.lineTo(gx - 2.2, gy);
          ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
          ctx.font = '900 18px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = '#18050d'; ctx.fillText(isUnparry ? '危' : '!', x + 1, topY - 4);
          ctx.fillStyle = isUnparry ? '#ff385c' : '#ffe966'; ctx.fillText(isUnparry ? '危' : '!', x, topY - 5);
          ctx.restore();
        }
      }

      // 7) Delayed Perk VFX & Roaring Jagged Ink-Rimmed Boss Fire-Waves!
      for (const fx of this.delayedFx) {
        const p = clamp(fx.t / fx.max, 0, 1);
        ctx.save();
        if (fx.kind === 'dragonScaleWave') {
          ctx.translate(fx.x, fx.y);
          const dir = Math.sign(fx.vx) || 1;
          ctx.scale(dir, 1);
          ctx.globalCompositeOperation = 'screen';
          const dg = ctx.createLinearGradient(-22, -62, 18, 0);
          dg.addColorStop(0, 'rgba(130, 62, 255, 0)'); dg.addColorStop(0.55, '#c068ff'); dg.addColorStop(1, '#7cf6ff');
          ctx.fillStyle = dg;
          ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(0, -68, 22, -26); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#e8ffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(2, -62, 20, -24); ctx.stroke();
        } else if (fx.kind === 'abyssTideWall') {
          ctx.translate(fx.x, fx.y);
          const dir = Math.sign(fx.vx) || 1;
          ctx.scale(dir, 1);
          const crest = Math.sin(time * 18 + fx.x * 0.04) * 8;
          ctx.fillStyle = 'rgba(26, 12, 58, 0.82)';
          ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-18, -124 + crest, 26, -110 - crest); ctx.lineTo(36, 0); ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'screen';
          const tg = ctx.createLinearGradient(0, -126, 0, 0);
          tg.addColorStop(0, '#9cf8ff'); tg.addColorStop(0.45, '#7c38ff'); tg.addColorStop(1, 'rgba(54, 18, 128, 0)');
          ctx.fillStyle = tg;
          ctx.beginPath(); ctx.moveTo(-28, 0); ctx.quadraticCurveTo(-12, -118 + crest, 24, -104 - crest); ctx.lineTo(28, 0); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#e4ffff'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-18, -68 + crest); ctx.quadraticCurveTo(6, -118 + crest, 26, -98 - crest); ctx.stroke();
        } else if (fx.kind === 'tideGeyser') {
          ctx.translate(fx.x, fx.y);
          if (!fx.erupted) {
            const wp = 1 - clamp((fx.t - 0.42) / 0.56, 0, 1);
            ctx.globalCompositeOperation = 'screen';
            ctx.strokeStyle = '#63f0ff'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.ellipse(0, -2, 38, 9, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = 'rgba(99, 240, 255, ' + (0.18 + wp * 0.42) + ')';
            ctx.beginPath(); ctx.ellipse(0, -2, 38 * wp, 9 * wp, 0, 0, Math.PI * 2); ctx.fill();
          } else {
            const ep = clamp(fx.t / 0.42, 0, 1);
            const hw = 28 * Math.sin(ep * Math.PI * 0.85) + 4;
            ctx.globalCompositeOperation = 'screen';
            const pg = ctx.createLinearGradient(-hw, 0, hw, 0);
            pg.addColorStop(0, 'rgba(96, 52, 224, 0)'); pg.addColorStop(0.28, '#9c4eff');
            pg.addColorStop(0.5, '#e6ffff'); pg.addColorStop(0.72, '#63f0ff'); pg.addColorStop(1, 'rgba(96, 52, 224, 0)');
            ctx.fillStyle = pg;
            ctx.fillRect(-hw, -255, hw * 2, 255);
          }
        } else if (fx.kind === 'bossFireWave') {
          const dir = Math.sign(fx.vx) || 1;
          const flick = Math.sin(time * 38 + fx.x * 0.08) * 9;
          ctx.translate(fx.x, fx.y);
          ctx.scale(dir, 1);
          // Dark sumi-crimson outer roaring jagged flame silhouette (replaces orange gumdrop!)
          ctx.fillStyle = 'rgba(42, 6, 16, 0.82)';
          ctx.beginPath();
          ctx.moveTo(-48, 2);
          ctx.lineTo(-26, -34 + flick * 0.5);
          ctx.lineTo(-14, -20);
          ctx.lineTo(4, -76 - flick);
          ctx.lineTo(14, -36);
          ctx.lineTo(28, -52 + flick * 0.6);
          ctx.lineTo(36, 2);
          ctx.closePath(); ctx.fill();

          // Blazing crimson-amber jagged tongues (screen blend)
          ctx.globalCompositeOperation = 'screen';
          const fg = ctx.createLinearGradient(0, -74, 0, 0);
          fg.addColorStop(0, '#ffe38a'); fg.addColorStop(0.45, '#ff4624'); fg.addColorStop(1, '#a80d2c');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(-36, 0);
          ctx.lineTo(-18, -28 + flick * 0.4);
          ctx.lineTo(-8, -14);
          ctx.lineTo(6, -66 - flick);
          ctx.lineTo(14, -28);
          ctx.lineTo(24, -42 + flick * 0.5);
          ctx.lineTo(30, 0);
          ctx.closePath(); ctx.fill();

          // Razor white-gold inner core tongue
          ctx.fillStyle = '#fff9e0';
          ctx.beginPath();
          ctx.moveTo(-12, 0); ctx.lineTo(6, -42 - flick * 0.6); ctx.lineTo(16, 0); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'bossSlashWave') {
          // Roaring calligraphic crimson-black Demon Odachi Crescent Wave!
          ctx.translate(fx.x, fx.y); ctx.scale(fx.facing, 1);
          ctx.fillStyle = 'rgba(38, 4, 14, 0.86)';
          ctx.beginPath();
          ctx.moveTo(-24, -76); ctx.quadraticCurveTo(38, -28, 36, 0); ctx.quadraticCurveTo(38, 28, -24, 76);
          ctx.quadraticCurveTo(8, 26, 2, 0); ctx.quadraticCurveTo(8, -26, -24, -76); ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = '#ff2a48';
          ctx.beginPath();
          ctx.moveTo(-16, -68); ctx.quadraticCurveTo(34, -22, 32, 0); ctx.quadraticCurveTo(34, 22, -16, 68);
          ctx.quadraticCurveTo(14, 18, 10, 0); ctx.quadraticCurveTo(14, -18, -16, -68); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff6e0';
          ctx.beginPath();
          ctx.moveTo(-4, -56); ctx.quadraticCurveTo(30, -14, 29, 0); ctx.quadraticCurveTo(30, 14, -4, 56);
          ctx.quadraticCurveTo(22, 12, 20, 0); ctx.quadraticCurveTo(22, -12, -4, -56); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'pyroBomb') {
          // Ground Red Landing Target Ring Telegraph directly beneath airborne bomb!
          if (!fx.reflected) {
            const gFy = getFloorY(fx.x);
            const hFrac = clamp(1 - Math.max(0, gFy - fx.y) / 260, 0.25, 1);
            ctx.save(); ctx.globalCompositeOperation = 'screen';
            ctx.strokeStyle = 'rgba(255, 72, 48, ' + (0.35 + hFrac * 0.45).toFixed(2) + ')';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(fx.x, gFy - 2, 22 + hFrac * 36, 5 + hFrac * 6, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          // Spinning lacquered crimson-black firecracker sphere with sizzling spark trail & reflected gold aura!
          ctx.translate(fx.x, fx.y);
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const bg = ctx.createRadialGradient(0, 0, 2, 0, 0, fx.reflected ? 32 : 24);
          bg.addColorStop(0, fx.reflected ? 'rgba(255, 240, 150, 0.85)' : 'rgba(255, 118, 46, 0.72)');
          bg.addColorStop(1, 'rgba(255, 52, 24, 0)');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, fx.reflected ? 32 : 24, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.rotate(fx.rot || 0);
          ctx.fillStyle = '#241418'; ctx.strokeStyle = '#0e060a'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = fx.reflected ? '#ffe38a' : '#d62838'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke();
          // Sparking fuse tip
          ctx.fillStyle = '#fff5cc'; ctx.beginPath(); ctx.arc(0, -13, 3.8 + Math.sin(time * 48) * 1.4, 0, Math.PI * 2); ctx.fill();
        } else if (fx.kind === 'wardenChain') {
          // Extending Forged Blood-Iron Hook Chain with Wicked Crescent Meat-Hook!
          const ox = fx.ox, oy = fx.oy, tx = fx.tipX, ty = fx.tipY;
          const dx = tx - ox, dy = ty - oy, len = Math.hypot(dx, dy) || 1;
          const steps = Math.max(2, Math.floor(len / 14));
          for (let s = 0; s <= steps; s++) {
            const f = s / steps;
            const lx = ox + dx * f, ly = oy + dy * f + Math.sin(f * Math.PI) * 5;
            ctx.strokeStyle = '#12060c'; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.ellipse(lx, ly, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = s % 2 === 0 ? '#a8263e' : '#867890'; ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.ellipse(lx, ly, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
          }
          // Wicked gleaming crescent iron meat-hook at tip
          ctx.save(); ctx.translate(tx, ty); ctx.scale(fx.facing || 1, 1);
          ctx.strokeStyle = '#f2eef8'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(4, -2, 11, -Math.PI * 0.65, Math.PI * 0.65); ctx.stroke();
          ctx.fillStyle = '#ff3458'; ctx.beginPath(); ctx.arc(10, -10, 3, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (fx.kind === 'toadTongue') {
          // Snapping Glistening Toxic Violet-Crimson Toad Tongue Whip!
          const ox = fx.ox, oy = fx.oy, tx = fx.tipX, ty = fx.tipY;
          ctx.strokeStyle = '#2a0826'; ctx.lineWidth = 9; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + tx) * 0.5, oy - 12, tx, ty); ctx.stroke();
          ctx.strokeStyle = '#c8347c'; ctx.lineWidth = 5.5; ctx.stroke();
          ctx.strokeStyle = '#f0a6d8'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = '#78f0a4'; ctx.beginPath(); ctx.arc(tx, ty, 6.5, 0, Math.PI * 2); ctx.fill();
        } else if (fx.kind === 'toadCloud') {
          // Bubbling Violet-Emerald Miasma Toxic Cloud lingering on the floor!
          const a = clamp(fx.t / Math.min(1.0, fx.max), 0, 1);
          const r = fx.r || 74;
          const warming = (fx.warmT || 0) > 0;
          ctx.save();
          ctx.globalAlpha = a * (warming ? 0.45 : 0.85);
          ctx.globalCompositeOperation = 'screen';
          const cg = ctx.createRadialGradient(fx.x, fx.y - 18, 6, fx.x, fx.y - 18, r);
          cg.addColorStop(0, warming ? 'rgba(218, 168, 255, 0.55)' : 'rgba(134, 244, 158, 0.62)');
          cg.addColorStop(0.55, 'rgba(148, 56, 212, 0.36)');
          cg.addColorStop(1, 'rgba(90, 20, 140, 0)');
          ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(fx.x, fx.y - 18, r, r * 0.46, 0, 0, Math.PI * 2); ctx.fill();
          // Rising toxic venom bubbles
          for (let k = 0; k < 4; k++) {
            const bp = (time * 1.1 + k * 0.25 + fx.x * 0.01) % 1;
            const bx = fx.x + Math.sin(k * 2.4 + fx.x) * (r * 0.58);
            const by = fx.y - 6 - bp * 42;
            ctx.strokeStyle = k % 2 === 0 ? '#92ffad' : '#d284ff'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(bx, by, 2.5 + (1 - bp) * 3.5, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
        } else if (fx.kind === 'golemQuakeWave') {
          // Bronze Clockwork Golem Multi-Spike Jagged Earthen & Molten-Bronze Shockwave!
          const dir = Math.sign(fx.vx) || 1;
          const flick = Math.sin(time * 36 + fx.x * 0.09) * 5;
          ctx.translate(fx.x, fx.y); ctx.scale(dir, 1);
          // Dark jagged shattered-stone silhouette (3 asymmetric craggy spikes)
          ctx.fillStyle = '#1c1512'; ctx.strokeStyle = '#0c080a'; ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-36, 2);
          ctx.lineTo(-26, -18 - flick * 0.4); ctx.lineTo(-16, -9);
          ctx.lineTo(-4, -36 + flick * 0.5); ctx.lineTo(4, -18);
          ctx.lineTo(14, -52 - flick); ctx.lineTo(22, -22); ctx.lineTo(30, 2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Glowing molten-bronze fracture core veins
          ctx.globalCompositeOperation = 'screen';
          const qg = ctx.createLinearGradient(0, -52, 0, 0);
          qg.addColorStop(0, '#fff5cc'); qg.addColorStop(0.45, '#f0a63a'); qg.addColorStop(1, 'rgba(76, 166, 130, 0.35)');
          ctx.fillStyle = qg;
          ctx.beginPath();
          ctx.moveTo(-22, 0);
          ctx.lineTo(-14, -14); ctx.lineTo(-4, -30 + flick * 0.4);
          ctx.lineTo(4, -14); ctx.lineTo(13, -44 - flick * 0.8); ctx.lineTo(22, 0);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#fff9e6'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(13, -38 - flick * 0.6); ctx.stroke();
        } else if (fx.kind === 'cryptSeal') {
          // Sunken Crypt Bell Wraith Violet Rune Seal & Erupting Spirit Pillar!
          ctx.translate(fx.x, fx.y);
          if (!fx.erupted) {
            const wp = 1 - clamp((fx.t - 0.36) / 0.60, 0, 1);
            ctx.globalCompositeOperation = 'screen';
            ctx.strokeStyle = '#c468ff'; ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.ellipse(0, -2, 38, 9, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = 'rgba(164, 82, 255, ' + (0.20 + wp * 0.45) + ')';
            ctx.beginPath(); ctx.ellipse(0, -2, 38 * wp, 9 * wp, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(110, 240, 255, ' + (0.35 + wp * 0.55) + ')'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -20 - wp * 165); ctx.stroke();
          } else {
            const ep = clamp(fx.t / 0.36, 0, 1);
            const hw = (30 * Math.sin(ep * Math.PI * 0.85)) + 5;
            ctx.fillStyle = 'rgba(26, 8, 44, ' + (0.76 * ep) + ')';
            ctx.fillRect(-hw * 1.15, -245, hw * 2.3, 248);
            ctx.globalCompositeOperation = 'screen';
            const pg = ctx.createLinearGradient(-hw, 0, hw, 0);
            pg.addColorStop(0, 'rgba(130, 52, 255, 0)'); pg.addColorStop(0.3, '#b86bff');
            pg.addColorStop(0.5, '#e8fbff'); pg.addColorStop(0.7, '#b86bff'); pg.addColorStop(1, 'rgba(130, 52, 255, 0)');
            ctx.fillStyle = pg;
            ctx.fillRect(-hw, -245, hw * 2, 245);
          }
        } else if (fx.kind === 'bossPillar') {
          ctx.translate(fx.x, fx.y);
          if (!fx.erupted) {
            // Pulsing crimson-gold ground summoning circle telegraph!
            const wp = 1 - clamp((fx.t - 0.44) / 0.60, 0, 1);
            ctx.globalCompositeOperation = 'screen';
            ctx.strokeStyle = '#ff3858'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.ellipse(0, -2, 42, 10, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = 'rgba(255, 68, 42, ' + (0.20 + wp * 0.48) + ')';
            ctx.beginPath(); ctx.ellipse(0, -2, 42 * wp, 10 * wp, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255, 226, 138, ' + (0.3 + wp * 0.6) + ')'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -24 - wp * 190); ctx.stroke();
          } else {
            // Sky-piercing roaring jagged demon flame geyser pillar!
            const ep = clamp(fx.t / 0.44, 0, 1);
            const hw = (36 * Math.sin(ep * Math.PI * 0.85)) + 6;
            const flick = Math.sin(time * 48 + fx.x) * 8;
            ctx.fillStyle = 'rgba(42, 5, 16, ' + (0.78 * ep) + ')';
            ctx.fillRect(-hw * 1.15, -310, hw * 2.3, 312);
            ctx.globalCompositeOperation = 'screen';
            const pg = ctx.createLinearGradient(-hw, 0, hw, 0);
            pg.addColorStop(0, 'rgba(255, 34, 58, 0)'); pg.addColorStop(0.28, '#ff3428');
            pg.addColorStop(0.5, '#fff5d6'); pg.addColorStop(0.72, '#ff3428'); pg.addColorStop(1, 'rgba(255, 34, 58, 0)');
            ctx.fillStyle = pg;
            ctx.beginPath();
            ctx.moveTo(-hw, 0); ctx.lineTo(-hw * 0.85 + flick, -140); ctx.lineTo(-hw * 0.5, -315);
            ctx.lineTo(hw * 0.5, -315); ctx.lineTo(hw * 0.85 - flick, -140); ctx.lineTo(hw, 0);
            ctx.closePath(); ctx.fill();
          }
        } else if (fx.kind === 'heroKunai') {
          const ang = Math.atan2(fx.vy, fx.vx);
          ctx.translate(fx.x, fx.y); ctx.rotate(ang);
          ctx.globalCompositeOperation = 'lighter';
          if (this._isZiyuan()) {
            // 紫苑专属：发光紫金龙牙灵刺 + 紫电尾焰
            ctx.strokeStyle = 'rgba(196, 82, 255, 0.85)'; ctx.lineWidth = 3.6;
            ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(12, 0); ctx.stroke();
            ctx.fillStyle = '#ffe278';
            ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(-4, -5.2); ctx.lineTo(-10, 0); ctx.lineTo(-4, 5.2); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f2b8ff';
            ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-2, -2.5); ctx.lineTo(-2, 2.5); ctx.closePath(); ctx.fill();
          } else {
            ctx.strokeStyle = 'rgba(255, 72, 108, 0.72)'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(10, 0); ctx.stroke();
            ctx.fillStyle = '#fff5e0';
            ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-2, -3.5); ctx.lineTo(-6, 0); ctx.lineTo(-2, 3.5); ctx.closePath(); ctx.fill();
          }
        } else if (fx.kind === 'heroTalisman') {
          const pulse = 1 + Math.sin(time * 24) * 0.16;
          ctx.translate(fx.x, fx.y); ctx.scale(pulse, pulse);
          ctx.globalCompositeOperation = 'screen';
          if (this._isZiyuan()) {
            // 紫苑专属：旋转紫金菱形龙雷法印（「雷」）
            const tg = ctx.createRadialGradient(0, 0, 2, 0, 0, 38);
            tg.addColorStop(0, 'rgba(204, 88, 255, 0.82)'); tg.addColorStop(1, 'rgba(130, 32, 230, 0)');
            ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            ctx.save(); ctx.rotate(time * 2.2);
            ctx.fillStyle = '#2c0b48'; ctx.strokeStyle = '#ffe278'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(17, 0); ctx.lineTo(0, 17); ctx.lineTo(-17, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
            ctx.fillStyle = '#ffe278'; ctx.font = '900 13px serif'; ctx.textAlign = 'center';
            ctx.fillText('雷', 0, 5);
            ctx.fillStyle = '#f0c8ff'; ctx.font = '800 10px system-ui, sans-serif';
            ctx.fillText('按 I 引爆龙雷', 0, -24);
          } else {
            const tg = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
            tg.addColorStop(0, 'rgba(255, 78, 108, 0.78)'); tg.addColorStop(1, 'rgba(255, 34, 72, 0)');
            ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#fff0d6'; ctx.strokeStyle = '#ff244c'; ctx.lineWidth = 1.8;
            ctx.fillRect(-9, -15, 18, 30); ctx.strokeRect(-9, -15, 18, 30);
            ctx.fillStyle = '#c81034'; ctx.font = '900 13px serif'; ctx.textAlign = 'center';
            ctx.fillText('爆', 0, 5);
            ctx.fillStyle = '#ffe38a'; ctx.font = '800 10px system-ui, sans-serif';
            ctx.fillText('按 I 引爆', 0, -20);
          }
        } else if (fx.kind === 'sakuraMark') {
          ctx.translate(fx.x, fx.y); ctx.rotate((1 - p) * 4.2);
          const r = 10 + p * 18;
          ctx.globalCompositeOperation = 'screen';
          if (this._isZiyuan()) {
            // 紫苑专属：旋转紫金龙火六角印
            ctx.strokeStyle = '#c452ff'; ctx.lineWidth = 3.0;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2;
              if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath(); ctx.stroke();
            ctx.fillStyle = '#ffe278'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
          } else {
            for (let k = 0; k < 5; k++) {
              const a = (k / 5) * Math.PI * 2;
              ctx.save(); ctx.rotate(a);
              ctx.fillStyle = '#ff3860';
              ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(5, -r * 0.7, 0, -r); ctx.quadraticCurveTo(-5, -r * 0.7, 0, -3); ctx.fill();
              ctx.restore();
            }
            ctx.fillStyle = '#fff5e0'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        } else if (fx.kind === 'dashClone') {
          // Real Feiyue Violet Spirit Silhouette + Glowing Katana Glint (replaces purple egg oval!)
          ctx.translate(fx.x, fx.y); ctx.scale(fx.facing, 1);
          ctx.globalAlpha = 0.68 * (0.4 + p * 0.6);
          if (fx.img) {
            ctx.drawImage(fx.img, -this.hooks.rig.AX, -this.hooks.rig.AY, this.hooks.rig.W, this.hooks.rig.H);
          }
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = '#e8c4ff';
          ctx.beginPath(); ctx.moveTo(6, -72); ctx.lineTo(36, -72); ctx.lineTo(6, -69); ctx.lineTo(-24, -72); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'dualPhantomRift') {
          // Hovering Emerald-Cyan Phantom Cross-Rift pulsing before secondary burst!
          ctx.translate(fx.x, fx.y);
          const sc = 0.8 + (1 - p) * 0.45;
          ctx.scale(sc, sc);
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = '#52f0be'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-26, -24); ctx.lineTo(26, 24); ctx.moveTo(-26, 24); ctx.lineTo(26, -24); ctx.stroke();
          ctx.fillStyle = '#eafffa'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        } else if (fx.kind === 'bloodDrainOrb') {
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = 'rgba(216, 112, 255, 0.34)';
          ctx.beginPath(); ctx.arc(fx.x, fx.y, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e496ff';
          ctx.beginPath(); ctx.arc(fx.x, fx.y, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(fx.x, fx.y, 2.5, 0, Math.PI * 2); ctx.fill();
        } else if (fx.kind === 'lightningZap') {
          ctx.translate(fx.x, fx.y);
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = '#58d4ff'; ctx.lineWidth = 3.2 * p;
          ctx.beginPath();
          for (let k = 0; k <= 6; k++) {
            const lx = -58 + k * 20;
            const ly = (k === 0 || k === 6) ? 0 : Math.sin(k * 3.1 + time * 60) * 18;
            if (k === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
          }
          ctx.stroke();
          ctx.strokeStyle = '#fff9d6'; ctx.lineWidth = 1.4 * p; ctx.stroke();
        } else if (fx.kind === 'spearThunderPillar') {
          ctx.translate(fx.x, fx.y);
          if (!fx.erupted) {
            ctx.globalCompositeOperation = 'screen';
            ctx.strokeStyle = '#58d4ff'; ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.ellipse(0, -2, 34, 8, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(255, 232, 124, 0.72)'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -260); ctx.stroke();
          } else {
            const ep = clamp(fx.t / 0.34, 0, 1);
            const hw = 30 * Math.sin(ep * Math.PI * 0.85) + 6;
            ctx.fillStyle = 'rgba(10, 26, 56, ' + (0.72 * ep) + ')';
            ctx.fillRect(-hw * 1.15, -340, hw * 2.3, 342);
            ctx.globalCompositeOperation = 'screen';
            const lg = ctx.createLinearGradient(-hw, 0, hw, 0);
            lg.addColorStop(0, 'rgba(56, 178, 255, 0)'); lg.addColorStop(0.3, '#46c6ff');
            lg.addColorStop(0.5, '#ffffff'); lg.addColorStop(0.7, '#46c6ff'); lg.addColorStop(1, 'rgba(56, 178, 255, 0)');
            ctx.fillStyle = lg;
            ctx.fillRect(-hw, -340, hw * 2, 340);
            // Crackling jagged thunderbolt spine down the pillar!
            ctx.strokeStyle = '#ffe87c'; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let s = 0; s <= 10; s++) {
              const sy = -s * 34;
              const sx = (s === 0 || s === 10) ? 0 : Math.sin(s * 3.7 + time * 55 + fx.x) * (hw * 0.9);
              if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
            }
            ctx.stroke();
          }
        } else if (fx.kind === 'scytheReaperWave') {
          // Giant Piercing Violet-Crimson Hellfire Scythe Crescent Wave!
          ctx.translate(fx.x, fx.y); ctx.scale(fx.facing, 1);
          ctx.fillStyle = 'rgba(34, 4, 42, 0.86)';
          ctx.beginPath();
          ctx.moveTo(-28, -88); ctx.quadraticCurveTo(44, -30, 42, 0); ctx.quadraticCurveTo(44, 30, -28, 88);
          ctx.quadraticCurveTo(8, 28, 2, 0); ctx.quadraticCurveTo(8, -28, -28, -88); ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'screen';
          const rg = ctx.createLinearGradient(-16, -80, 38, 80);
          rg.addColorStop(0, '#c842ff'); rg.addColorStop(0.5, '#ff2e64'); rg.addColorStop(1, '#c842ff');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(-18, -78); ctx.quadraticCurveTo(38, -24, 36, 0); ctx.quadraticCurveTo(38, 24, -18, 78);
          ctx.quadraticCurveTo(16, 20, 12, 0); ctx.quadraticCurveTo(16, -20, -18, -78); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff5f8';
          ctx.beginPath();
          ctx.moveTo(-4, -62); ctx.quadraticCurveTo(33, -15, 32, 0); ctx.quadraticCurveTo(33, 15, -4, 62);
          ctx.quadraticCurveTo(24, 12, 22, 0); ctx.quadraticCurveTo(24, -12, -4, -62); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'crescentWave') {
          // Jagged Sumi-Ink Calligraphic Projectile Blade Wave (replaces banana clip-art!)
          ctx.translate(fx.x, fx.y); ctx.scale(fx.facing, 1);
          ctx.fillStyle = 'rgba(34, 4, 14, 0.80)';
          ctx.beginPath();
          ctx.moveTo(-18, -56); ctx.quadraticCurveTo(26, -18, 24, 0); ctx.quadraticCurveTo(26, 18, -18, 56);
          ctx.quadraticCurveTo(4, 16, -2, 0); ctx.quadraticCurveTo(4, -16, -18, -56); ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = fx.col;
          ctx.beginPath();
          ctx.moveTo(-12, -52); ctx.quadraticCurveTo(24, -14, 22, 0); ctx.quadraticCurveTo(24, 14, -12, 52);
          ctx.quadraticCurveTo(10, 12, 8, 0); ctx.quadraticCurveTo(10, -12, -12, -52); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-2, -44); ctx.quadraticCurveTo(22, -10, 21, 0); ctx.quadraticCurveTo(22, 10, -2, 44);
          ctx.quadraticCurveTo(16, 8, 15, 0); ctx.quadraticCurveTo(16, -8, -2, -44); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'homingDagger') {
          const ang = Math.atan2(fx.vy, fx.vx);
          ctx.translate(fx.x, fx.y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = fx.col; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -4); ctx.lineTo(-6, 0); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'affixFireTrail') {
          const flick = Math.sin(time * 24 + fx.x) * 4;
          ctx.translate(fx.x, fx.y);
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = clamp(p * 1.4, 0, 1);
          ctx.fillStyle = 'rgba(255, 72, 36, 0.32)';
          ctx.beginPath(); ctx.ellipse(0, -6, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff6a28';
          ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-6, -20 - flick); ctx.lineTo(0, -10); ctx.lineTo(8, -24 + flick); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
        } else if (fx.kind === 'affixPhantomSlash') {
          const wp = 1 - p;
          ctx.translate(fx.x, fx.y - 58);
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(196, 104, 255, ' + (0.35 + wp * 0.65) + ')'; ctx.lineWidth = 2.6 + wp * 2;
          ctx.beginPath(); ctx.moveTo(-46, -34); ctx.lineTo(46, 34); ctx.moveTo(-46, 34); ctx.lineTo(46, -34); ctx.stroke();
          ctx.strokeStyle = '#fff2ff'; ctx.lineWidth = 1.2; ctx.stroke();
        } else if (fx.kind === 'ninjaLog') {
          ctx.translate(fx.x, fx.y); ctx.rotate(fx.rot); ctx.globalAlpha = clamp(p * 1.5, 0, 1);
          ctx.fillStyle = '#4c7848'; ctx.strokeStyle = '#122214'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.roundRect(-14, -7, 28, 14, 3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d8e4b8'; ctx.beginPath(); ctx.ellipse(14, 0, 3, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (fx.kind === 'trapArrow') {
          const dir = Math.sign(fx.vx) || 1;
          ctx.translate(fx.x, fx.y); ctx.scale(dir, 1);
          ctx.globalCompositeOperation = 'screen';
          ctx.strokeStyle = 'rgba(255, 198, 92, 0.72)'; ctx.lineWidth = 4.2;
          ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(14, 0); ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = '#ffe89c'; ctx.strokeStyle = '#24080e'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(4, -4.5); ctx.lineTo(-14, -1.8); ctx.lineTo(-14, 1.8); ctx.lineTo(4, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      // 8) Turquoise & Gilded 5x Cell Orbs (zero-shadowBlur batched halos for locked 60FPS!)
      if (this.orbs.length > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(78, 240, 255, 0.24)';
        for (const o of this.orbs) { if ((o.val || 1) < 5) { ctx.beginPath(); ctx.arc(o.x, o.y, 10, 0, Math.PI * 2); ctx.fill(); } }
        ctx.fillStyle = 'rgba(255, 224, 122, 0.30)';
        for (const o of this.orbs) { if ((o.val || 1) >= 5) { ctx.beginPath(); ctx.arc(o.x, o.y, 14, 0, Math.PI * 2); ctx.fill(); } }
        ctx.fillStyle = '#4ef0ff';
        for (const o of this.orbs) { if ((o.val || 1) < 5) { ctx.beginPath(); ctx.arc(o.x, o.y, 4.5, 0, Math.PI * 2); ctx.fill(); } }
        ctx.fillStyle = '#ffe38a';
        for (const o of this.orbs) { if ((o.val || 1) >= 5) { ctx.beginPath(); ctx.arc(o.x, o.y, 6.8, 0, Math.PI * 2); ctx.fill(); } }
        ctx.fillStyle = '#ffffff';
        for (const o of this.orbs) { ctx.beginPath(); ctx.arc(o.x, o.y, (o.val || 1) >= 5 ? 3.0 : 2.0, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
    }

    // LOCKED 60FPS single-blit pre-baked Night-Lit multi-frame sprite + zero-alloc White Hit-Flash!
    _drawLitMultiFrameSprite(ctx, e) {
      const tpl = e.tpl;
      if (tpl.atlas === 'procedural') {
        if (tpl.procKind === 'kamikaze') { this._drawCrimsonKamikaze(ctx, e); return; }
        if (tpl.procKind === 'tengu')    { this._drawUmbrellaTengu(ctx, e); return; }
        if (tpl.procKind === 'maiden')   { this._drawSoulShrineMaiden(ctx, e); return; }
        this._drawCryptBellWraith(ctx, e);
        return;
      }
      if (tpl.atlas === 'ch2Boss' && !this.ch2BossReady) {
        this._drawDragonBrotherFallback(ctx, e);
        return;
      }
      if (tpl.atlas === 'ch2Enemies' && !this.ch2EnemiesReady) {
        this._drawCh2EnemyFallback(ctx, e);
        return;
      }
      const isBoss = tpl.row === -1;
      const isCh2Boss = tpl.atlas === 'ch2Boss';
      const isCh2En = tpl.atlas === 'ch2Enemies';
      const isBiome = tpl.atlas === 'biome';
      const isR34 = tpl.atlas === 'r34';
      const isR44 = tpl.atlas === 'r44';
      const litImg = isCh2Boss
        ? (this.litCh2BossAtlas || this.ch2BossAtlas)
        : (isCh2En
          ? (this.litCh2EnemiesAtlas || this.ch2EnemiesAtlas)
          : (isBoss
            ? (this.litBossAtlas || this.bossAtlas)
            : (isBiome
              ? (this.litBiomeAtlas || this.biomeAtlas)
              : (isR34
                ? (this.litR34Atlas || this.r34Atlas)
                : (isR44 ? (this.litR44Atlas || this.r44Atlas) : (this.litEnemyAtlas || this.enemyAtlas))))));
      if (!litImg || !(litImg.width || litImg.naturalWidth)) return;

      let col = 0;
      if (isBoss) {
        if (e.state === 'stun') col = 4;
        else if (e.state === 'windup' || e.state === 'bossIaiWarn' || e.state === 'bossJump' || e.state === 'bossUltCharge') col = 2;
        else if (e.state === 'strike' || e.state === 'bossIaiDash') col = 3;
        else if (Math.abs(e.vx) > 25 || e.state === 'bossStep') col = 1;
        else col = 0;
      } else if (e.kamikaze) {
        if (e.state === 'kamikazePrime') col = 2;
        else if (e.alerted) col = 1;
        else col = 0;
      } else if (e.maiden) {
        if (e.state === 'strike') col = 2;
        else if (e.state === 'windup' || (e.shieldTargets && e.shieldTargets.length > 0)) col = 1;
        else col = 0;
      } else {
        if (e.state === 'windup' || e.state === 'mirrorStance') col = 1;
        else if (e.state === 'strike' || e.state === 'toadLeap') col = 2;
        else col = 0;
      }

      const sw = isBoss ? 520 : 400;
      const sh = isBoss ? 440 : 400;
      const sx = col * sw;
      const sy = isBoss ? 0 : tpl.row * 400;

      // Per-frame pivot & scale normalization (only Ch1 Boss uses BOSS_FRAME_ADJ; Ch2 atlases are pre-centered!)
      const badj = (isBoss && !isCh2Boss) ? BOSS_FRAME_ADJ[col] : null;
      const eox = isBoss
        ? (badj ? badj.ox : 0)
        : ((isBiome || isR34 || isR44 || isCh2En) ? 0 : ((ENEMY_FRAME_ADJ[tpl.row] && ENEMY_FRAME_ADJ[tpl.row][col]) || 0));
      let dw = tpl.drawW * (badj ? badj.sx : 1);
      let dh = tpl.drawH * (badj ? badj.sy : 1);
      let fy = tpl.footY * (badj ? badj.sy : 1);

      // Kamikaze self-destruct priming danger ring & swelling pulse!
      if (e.kamikaze && e.state === 'kamikazePrime') {
        const tNow = performance.now() * 0.001;
        const pFrac = 1 - clamp(e.stT / e.windupDur, 0, 1);
        const swl = 1 + pFrac * 0.34 + Math.sin(tNow * 45) * 0.08;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const rad = 112 * (1 - pFrac * 0.16);
        ctx.strokeStyle = 'rgba(255, 58, 92, ' + (0.45 + pFrac * 0.55) + ')';
        ctx.lineWidth = 2.4; ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.arc(0, -34, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255, 42, 76, ' + (0.12 + pFrac * 0.22) + ')';
        ctx.beginPath(); ctx.arc(0, -34, rad * pFrac, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        dw *= swl; dh *= swl; fy *= swl;
      }

      // Single hardware-accelerated blit — ZERO per-frame offscreen buffer allocations!
      // Chromatic Impact Split Ghost on heavy crit hits (Dead Cells / Katana ZERO hit-feel!)
      if (e.flash > 0.42 && (e.hitJitter || 0) > 0.45) {
        ctx.save();
        ctx.globalAlpha = 0.36;
        ctx.drawImage(litImg, sx, sy, sw, sh, -dw * 0.5 + eox - 6, -fy, dw, dh);
        ctx.drawImage(litImg, sx, sy, sw, sh, -dw * 0.5 + eox + 6, -fy, dw, dh);
        ctx.restore();
      }
      ctx.drawImage(litImg, sx, sy, sw, sh, -dw * 0.5 + eox, -fy, dw, dh);

      // Umbrella Tengu Spinning Drill Wind-Ring FX during tenguSpin Rush!
      if (e.tengu && e.state === 'strike' && e.moveKind === 'tenguSpin') {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(255, 84, 112, 0.85)'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(54, -74, 14, 38, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(62, -74, 10, 30, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Zero-cost crisp white impact flash blit when struck!
      const isKamikazeFlash = e.kamikaze && e.state === 'kamikazePrime' && Math.sin(performance.now() * 0.05) > 0.3;
      if (e.flash > 0.14 || isKamikazeFlash) {
        const wImg = isCh2Boss
          ? this.whiteCh2BossAtlas
          : (isCh2En ? this.whiteCh2EnemiesAtlas : (isBoss
            ? this.whiteBossAtlas
            : (isBiome ? this.whiteBiomeAtlas : (isR34 ? this.whiteR34Atlas : (isR44 ? this.whiteR44Atlas : this.whiteEnemyAtlas)))));
        if (wImg) {
          ctx.save();
          ctx.globalAlpha = clamp((isKamikazeFlash ? 0.58 : e.flash * 0.82), 0, 0.82);
          ctx.drawImage(wImg, sx, sy, sw, sh, -dw * 0.5 + eox, -fy, dw, dh);
          ctx.restore();
        }
      }
    }

    // 精绘赛璐璐第二章腐化龙族敌人（堕鳞龙卫 / 咒潮巫侍 / 腐渊龙刺 / 堕鳞镇宫龙将·沧玄）
    _drawCh2EnemyFallback(ctx, e) {
      const t = performance.now() * 0.001;
      const kind = e.ch2Kind || 'guard';
      const isElite = kind === 'elite';
      const bob = Math.sin(t * (kind === 'weaver' ? 3.2 : 4.4) + e.x * 0.03) * (kind === 'weaver' ? 6 : 2.5);
      const stride = Math.abs(e.vx) > 20 ? Math.sin(e.walkPh || t * 9) * 8 : 0;
      const wind = (e.state === 'windup' || e.state === 'bossIaiWarn') ? 1 : 0;
      const atk = e.state === 'strike' ? 1 : 0;
      const sc = isElite ? 1.24 : 1.0;

      ctx.save();
      ctx.translate(0, bob);
      ctx.scale(sc, sc);
      const ink = '#150820';

      if (kind === 'weaver') {
        // 咒潮巫侍 · 噬渊灯（浮空深海紫袍龙巫 + 发光噬渊提灯）
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const aura = ctx.createRadialGradient(0, -68, 8, 0, -68, 62);
        aura.addColorStop(0, wind ? 'rgba(130, 245, 255, 0.55)' : 'rgba(156, 76, 255, 0.40)');
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -68, 62, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Flowing robe
        const rg = ctx.createLinearGradient(0, -108, 0, -12);
        rg.addColorStop(0, '#4c267e'); rg.addColorStop(0.55, '#25144a'); rg.addColorStop(1, '#140c2c');
        ctx.fillStyle = rg; ctx.strokeStyle = ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-16, -98); ctx.quadraticCurveTo(-28, -56, -24 + Math.sin(t * 4) * 5, -14);
        ctx.lineTo(24 + Math.sin(t * 4 + 1) * 4, -18); ctx.quadraticCurveTo(22, -62, 14, -98); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Gold dragon trim
        ctx.strokeStyle = '#d8a852'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-8, -94); ctx.lineTo(-4, -22); ctx.moveTo(8, -94); ctx.lineTo(10, -24); ctx.stroke();
        // Head & curved jade dragon horns
        ctx.fillStyle = '#e8d8f0'; ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(2, -110, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4ef2ff'; ctx.beginPath(); ctx.arc(6, -111, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#8ef5ff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-4, -118); ctx.quadraticCurveTo(-18, -138, -8, -146); ctx.moveTo(4, -118); ctx.quadraticCurveTo(18, -138, 12, -144); ctx.stroke();
        // Abyssal Lantern
        const lx = 32 + atk * 12, ly = -74 - wind * 10;
        ctx.strokeStyle = '#d8a852'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, -84); ctx.lineTo(lx, ly - 10); ctx.stroke();
        ctx.fillStyle = wind ? '#84f6ff' : '#c868ff'; ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(lx, ly, 9, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        // 堕鳞龙卫 / 腐渊龙刺 / 堕鳞镇宫龙将·沧玄
        const isStalker = kind === 'stalker';
        // Dragon tail
        ctx.strokeStyle = isStalker ? '#3d1c68' : '#32205e'; ctx.lineWidth = isElite ? 12 : 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-10, -48); ctx.quadraticCurveTo(-40, -30 + Math.sin(t * 4) * 8, -56, -44); ctx.stroke();
        ctx.strokeStyle = '#c89844'; ctx.lineWidth = 2; ctx.stroke();
        // Small tattered dragon wings (for stalker/elite)
        if (isElite || isStalker) {
          const wg = ctx.createLinearGradient(-48, -138, -6, -70);
          wg.addColorStop(0, '#6a2ca8'); wg.addColorStop(1, '#1d0d36');
          ctx.fillStyle = wg; ctx.strokeStyle = ink; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-6, -90); ctx.quadraticCurveTo(-48, -136 - wind * 10, -64, -96);
          ctx.lineTo(-42, -92); ctx.lineTo(-34, -76); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        // Armored legs
        ctx.strokeStyle = ink; ctx.lineWidth = 2;
        ctx.fillStyle = '#251a46';
        ctx.beginPath(); ctx.roundRect(-14 - stride * 0.5, -48, 12, 46, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(4 + stride * 0.5, -48, 12, 46, 4); ctx.fill(); ctx.stroke();
        // Scale-armored torso
        const ag = ctx.createLinearGradient(-18, -104, 18, -44);
        ag.addColorStop(0, isElite ? '#7e38c4' : (isStalker ? '#522284' : '#3a3478'));
        ag.addColorStop(0.55, '#26184a'); ag.addColorStop(1, '#120a24');
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.roundRect(-20, -102, 40, 58, 8); ctx.fill(); ctx.stroke();
        // Gold breastplate crest
        ctx.strokeStyle = isElite ? '#ffd868' : '#7ae8ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-12, -92); ctx.lineTo(0, -72); ctx.lineTo(12, -92); ctx.stroke();
        // Helmet & Dragon horns
        ctx.fillStyle = '#1e1238'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(2, -114, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isElite ? '#ff58b8' : '#63f0ff';
        ctx.beginPath(); ctx.ellipse(9, -114, 4.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e0aa4e'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-4, -124); ctx.quadraticCurveTo(-20, -148, -10, -158); ctx.moveTo(8, -124); ctx.quadraticCurveTo(22, -146, 16, -156); ctx.stroke();
        // Weapon: Corrupted Dragon Halberd / Shadow Claws
        ctx.save();
        ctx.translate(14, -78);
        ctx.rotate(wind ? -1.15 : (atk ? 0.52 : -0.25));
        if (isStalker) {
          ctx.strokeStyle = '#d47cff'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(34, -8); ctx.moveTo(2, 2); ctx.lineTo(38, 2); ctx.moveTo(0, 8); ctx.lineTo(30, 12); ctx.stroke();
        } else {
          ctx.fillStyle = '#381e54'; ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
          ctx.fillRect(-16, -2.5, isElite ? 104 : 84, 5); ctx.strokeRect(-16, -2.5, isElite ? 104 : 84, 5);
          const bl = isElite ? 84 : 66;
          const bg = ctx.createLinearGradient(bl, -16, bl + 28, 12);
          bg.addColorStop(0, '#c868ff'); bg.addColorStop(0.5, '#7ef6ff'); bg.addColorStop(1, '#ffffff');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.moveTo(bl - 6, -4); ctx.lineTo(bl + 26, 0); ctx.lineTo(bl - 6, 4); ctx.quadraticCurveTo(bl + 6, 16, bl - 14, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        // Front Dragon-Scale Tower Shield (guard)
        if (kind === 'guard' && !e.shieldBrokenT) {
          ctx.fillStyle = 'rgba(72, 34, 128, 0.90)'; ctx.strokeStyle = '#7ce8ff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(16, -104, 14, 72, 5); ctx.fill(); ctx.stroke();
        }
      }
      if (e.flash > 0.16) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(e.flash * 0.65, 0, 0.65);
        ctx.fillStyle = '#fff5ff'; ctx.beginPath(); ctx.ellipse(0, -76, 36, 62, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }

    // 精绘赛璐璐最终 Boss：紫苑亲兄长《紫渊堕龙太子 · 沧溟》（断金龙角 · 残破暗紫龙翼 · 紫银长发 · 堕龙金纹戟）
    _drawDragonBrotherFallback(ctx, e) {
      const t = performance.now() * 0.001;
      const p2 = e.phase === 2;
      const hover = Math.sin(t * 2.8) * 5;
      const stun = e.state === 'stun';
      const wind = (e.state === 'windup' || e.state === 'bossIaiWarn' || e.state === 'bossUltCharge' || e.state === 'bossJump') ? 1 : 0;
      const atk = (e.state === 'strike' || e.state === 'bossIaiDash') ? 1 : 0;
      const wingFlap = Math.sin(t * (p2 ? 5.2 : 2.9)) * 0.12 + wind * 0.18;
      const ink = '#14061e';

      ctx.save();
      ctx.translate(0, stun ? 28 : hover);

      // 二阶段血渊龙脉光环
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const aura = ctx.createRadialGradient(0, -104, 16, 0, -104, p2 ? 128 : 96);
      aura.addColorStop(0, p2 ? 'rgba(212, 82, 255, 0.52)' : 'rgba(138, 66, 224, 0.34)');
      aura.addColorStop(0.6, p2 ? 'rgba(255, 62, 138, 0.22)' : 'rgba(64, 168, 255, 0.12)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -104, p2 ? 128 : 96, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 残破暗紫巨型堕龙双翼
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 16, -124);
        ctx.rotate(side * (0.28 + wingFlap));
        const wg = ctx.createLinearGradient(0, -60, side * 110, 40);
        wg.addColorStop(0, p2 ? '#a834e8' : '#642ea8');
        wg.addColorStop(0.55, '#2b124c');
        wg.addColorStop(1, '#140826');
        ctx.fillStyle = wg; ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 58, -76, side * 112, -38);
        ctx.lineTo(side * 96, 6); ctx.lineTo(side * 76, -8); ctx.lineTo(side * 58, 24);
        ctx.lineTo(side * 38, 8); ctx.lineTo(side * 14, 34); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // 金骨翼脉
        ctx.strokeStyle = p2 ? '#ff84ca' : '#d8a852'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(side * 56, -68, side * 108, -36); ctx.stroke();
        ctx.restore();
      }

      // 粗壮紫金堕龙长尾
      ctx.strokeStyle = '#32145a'; ctx.lineWidth = 18; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -62); ctx.bezierCurveTo(-58, -28, -92, -68 + Math.sin(t * 3.4) * 14, -120, -46); ctx.stroke();
      ctx.strokeStyle = '#d9a44c'; ctx.lineWidth = 3.2; ctx.stroke();

      // 战袍下摆 & 龙鳞长腿
      const cg = ctx.createLinearGradient(-34, -108, 34, 0);
      cg.addColorStop(0, '#441a78'); cg.addColorStop(0.5, '#220e3c'); cg.addColorStop(1, '#10061e');
      ctx.fillStyle = cg; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-26, -108); ctx.lineTo(-42, -12); ctx.lineTo(0, -28); ctx.lineTo(26, -12); ctx.lineTo(22, -108); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#241448';
      ctx.beginPath(); ctx.roundRect(-22, -66, 17, 64, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(6, -66, 17, 64, 6); ctx.fill(); ctx.stroke();

      // 黑紫裂纹太子龙铠
      const ag = ctx.createLinearGradient(-28, -142, 28, -72);
      ag.addColorStop(0, p2 ? '#9838dc' : '#58329e'); ag.addColorStop(0.55, '#261448'); ag.addColorStop(1, '#120824');
      ctx.fillStyle = ag; ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-28, -140, 56, 76, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffd872'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-18, -128); ctx.lineTo(0, -96); ctx.lineTo(18, -128); ctx.stroke();
      // 腐化心核
      ctx.fillStyle = p2 ? '#ff428e' : '#c068ff';
      ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(8, -106); ctx.lineTo(0, -94); ctx.lineTo(-8, -106); ctx.closePath(); ctx.fill(); ctx.stroke();

      // 飘逸紫银长发（与紫苑一脉相承的家族特征）
      ctx.fillStyle = '#8b68c8'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-12, -162); ctx.quadraticCurveTo(-52, -132, -66 + Math.sin(t * 4) * 8, -76);
      ctx.quadraticCurveTo(-34, -92, -18, -140); ctx.closePath(); ctx.fill(); ctx.stroke();

      // 头部、红瞳与标志性「断金龙角」
      ctx.fillStyle = '#f2e4ec'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(2, -158, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p2 ? '#ff2a6a' : '#e64cff';
      ctx.beginPath(); ctx.ellipse(10, -158, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      // 左角完整高耸，右角齐半断落（沧溟太子剧情印记！）
      ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 5.0; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, -172); ctx.quadraticCurveTo(-28, -206, -10, -220); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -172); ctx.quadraticCurveTo(22, -188, 22, -196); ctx.stroke();
      ctx.strokeStyle = '#ff487a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(18, -196); ctx.lineTo(26, -196); ctx.stroke();

      // 堕龙雷戟（大幅高举蓄力 / 挥劈）
      ctx.save();
      ctx.translate(22, -108);
      ctx.rotate(stun ? 1.1 : (wind ? -1.25 : (atk ? 0.56 : -0.34)));
      ctx.fillStyle = '#2d124c'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.fillRect(-34, -3.5, 168, 7); ctx.strokeRect(-34, -3.5, 168, 7);
      const hg = ctx.createLinearGradient(112, -24, 158, 24);
      hg.addColorStop(0, '#c05cff'); hg.addColorStop(0.55, '#ffe896'); hg.addColorStop(1, '#ffffff');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.moveTo(118, -5); ctx.lineTo(164, 0); ctx.lineTo(118, 5);
      ctx.quadraticCurveTo(132, 26, 98, 30); ctx.quadraticCurveTo(114, 10, 106, -5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      if (e.flash > 0.14) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(e.flash * 0.68, 0, 0.68);
        ctx.fillStyle = '#fff5ff'; ctx.beginPath(); ctx.ellipse(0, -104, 62, 92, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }

    // Museum-Grade Painterly Oxidized Bronze Bonsho Bell Wraith (沉月悬魂鬼钟 — 双龙蒲牢钮 + 乳钉阵 + 铜绿斑驳!)
    _drawCryptBellWraith(ctx, e) {
      const t = performance.now() * 0.001;
      const swing = (e.state === 'windup' ? Math.sin(t * 28) * 0.22 : (e.state === 'strike' ? -0.24 : Math.sin(t * 3.0 + e.x) * 0.07));
      const f = e.flash > 0.16;
      ctx.save();
      ctx.translate(0, -80);
      ctx.rotate(swing);

      // Rising violet-cyan soul mist plume trailing beneath bell mouth
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const gl = ctx.createRadialGradient(0, 28, 4, 0, 28, 56);
      gl.addColorStop(0, e.state === 'windup' ? 'rgba(205, 255, 255, 0.90)' : 'rgba(168, 96, 255, 0.68)');
      gl.addColorStop(0.5, 'rgba(110, 52, 220, 0.28)');
      gl.addColorStop(1, 'rgba(80, 24, 160, 0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 28, 56, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const wy = 32 + ((t * 24 + i * 11) % 24);
        const wx = Math.sin(t * 4.5 + i * 2.1) * (10 + i * 3);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(196, 130, 255, 0.42)' : 'rgba(112, 240, 255, 0.36)';
        ctx.beginPath(); ctx.ellipse(wx, wy, 7 - i * 1.2, 11, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Cast-bronze Dragon-Head Suspension Crown (蒲牢双龙钮)
      ctx.fillStyle = f ? '#ffffff' : '#3a5452'; ctx.strokeStyle = '#0d0614'; ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-12, -28); ctx.quadraticCurveTo(-16, -44, 0, -45); ctx.quadraticCurveTo(16, -44, 12, -28);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0c0612'; ctx.beginPath(); ctx.ellipse(0, -35, 5, 5.5, 0, 0, Math.PI * 2); ctx.fill();

      // Deep shaded bell mouth interior cavity
      ctx.fillStyle = '#120820';
      ctx.beginPath(); ctx.ellipse(0, 29, 32, 7.5, 0, 0, Math.PI * 2); ctx.fill();

      // Rich layered oxidized verdigris-bronze Bonsho body with specular rim & patina!
      const bg = ctx.createLinearGradient(-34, -30, 34, 28);
      bg.addColorStop(0, f ? '#fff9ee' : '#26383c');
      bg.addColorStop(0.24, f ? '#ffffff' : '#5e847b');
      bg.addColorStop(0.44, f ? '#fff2d2' : '#385258');
      bg.addColorStop(0.78, f ? '#ffd8a8' : '#1d2738');
      bg.addColorStop(1, '#0e111e');
      ctx.fillStyle = bg; ctx.strokeStyle = '#0c0512'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-21, -28); ctx.quadraticCurveTo(0, -36, 21, -28);
      ctx.bezierCurveTo(25, -4, 30, 15, 35, 29);
      ctx.quadraticCurveTo(0, 36, -35, 29);
      ctx.bezierCurveTo(-30, 15, -25, -4, -21, -28);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Verdigris patina bands, vertical panel dividers & 3x3 raised bronze boss studs (乳钉)!
      ctx.strokeStyle = f ? '#ffe48f' : '#89ab9c'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-24, -14); ctx.quadraticCurveTo(0, -10, 24, -14);
      ctx.moveTo(-29, 13); ctx.quadraticCurveTo(0, 18, 29, 13);
      ctx.moveTo(-12, -28); ctx.lineTo(-15, 30);
      ctx.moveTo(12, -28); ctx.lineTo(15, 30);
      ctx.stroke();

      ctx.fillStyle = f ? '#fff5d6' : '#7ba694';
      for (const sx of [-19, -15, 15, 19]) {
        for (const sy of [-22, -18]) {
          ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Glowing ancient lotus striking-boss & ghostly violet spirit kanji (zero shadowBlur!)
      ctx.font = '900 17px serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(184, 104, 255, 0.42)';
      ctx.fillText('呪', 0, 8);
      ctx.fillStyle = e.state === 'windup' ? '#ffffff' : '#d28aff';
      ctx.fillText('呪', 0, 7);

      // 3 Orbiting Aged Cursed Paper Ofuda Talismans with fluttering tails!
      for (let k = 0; k < 3; k++) {
        const ang = t * 2.7 + k * (Math.PI * 2 / 3);
        const depth = Math.sin(ang);
        const ox = Math.cos(ang) * 44;
        const oy = depth * 11 + 4;
        const sc = 0.85 + depth * 0.16;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(sc, sc);
        ctx.rotate(Math.sin(t * 5 + k) * 0.16);
        ctx.fillStyle = '#f2e2be'; ctx.strokeStyle = '#36124d'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.roundRect(-5.5, -12, 11, 24, 1.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9228d8';
        ctx.fillRect(-1.5, -8, 3, 7); ctx.fillRect(-3, 1, 6, 2); ctx.fillRect(-1.5, 4, 3, 5);
        ctx.restore();
      }
      ctx.restore();
    }

    // Museum-Grade Painterly Crimson Kamikaze Bat-Spider (血莲自爆妖蛛 — 6翼血晶蝉翅 + 脉动裂纹硫磺血囊 + 自爆警戒圈!)
    _drawCrimsonKamikaze(ctx, e) {
      const t = performance.now() * 0.001;
      const priming = e.state === 'kamikazePrime';
      const primeFrac = priming ? (1 - clamp(e.stT / e.windupDur, 0, 1)) : 0;
      const swell = priming ? (1 + primeFrac * 0.48 + Math.sin(t * 48) * 0.10) : (1 + Math.sin(t * 9 + e.x) * 0.04);
      const flap = Math.sin(t * (priming ? 42 : 24) + e.x) * 0.55;
      const f = e.flash > 0.16 || (priming && Math.sin(t * 50) > 0.35);

      ctx.save();
      ctx.translate(0, -28);

      // Pulsing danger blast-radius telegraph ring during kamikazePrime!
      if (priming) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const r = 114 * (1 - primeFrac * 0.18);
        ctx.strokeStyle = 'rgba(255, 58, 92, ' + (0.45 + primeFrac * 0.55) + ')';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255, 42, 76, ' + (0.12 + primeFrac * 0.22) + ')';
        ctx.beginPath(); ctx.arc(0, 0, r * primeFrac, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Outer crimson-magma glow
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const ag = ctx.createRadialGradient(0, 0, 4, 0, 0, 42 * swell);
      ag.addColorStop(0, priming ? 'rgba(255, 232, 160, 0.92)' : 'rgba(255, 52, 86, 0.62)');
      ag.addColorStop(1, 'rgba(220, 18, 52, 0)');
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, 0, 42 * swell, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 6 Flapping Obsidian-Crimson Lotus Insect Wings (3 pairs!)
      for (const side of [-1, 1]) {
        for (let w = 0; w < 3; w++) {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(-0.42 + w * 0.34 + flap * (w === 0 ? 1 : 0.72));
          const wg = ctx.createLinearGradient(0, 0, 36 - w * 6, -12);
          wg.addColorStop(0, '#2a0814'); wg.addColorStop(0.55, '#a81838'); wg.addColorStop(1, 'rgba(255, 118, 138, 0.72)');
          ctx.fillStyle = wg; ctx.strokeStyle = '#12040a'; ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(4, -2);
          ctx.quadraticCurveTo(20, -18 + w * 4, 36 - w * 6, -6 + w * 5);
          ctx.quadraticCurveTo(18, 6, 4, 3);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }

      // Chitinous hooked spider legs beneath sac
      ctx.strokeStyle = '#180610'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (const lx of [-10, -4, 4, 10]) {
        ctx.beginPath();
        ctx.moveTo(lx, 10); ctx.lineTo(lx * 1.4, 20); ctx.lineTo(lx * 1.15, 27);
        ctx.stroke();
      }

      // Swelling Pulsing Volatile Magma-Lotus Abdomen Sac!
      ctx.save();
      ctx.scale(swell, swell);
      const sg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 20);
      sg.addColorStop(0, f ? '#ffffff' : '#ffe89c');
      sg.addColorStop(0.42, f ? '#fff2d2' : '#ff2e52');
      sg.addColorStop(0.82, '#7a0c24');
      sg.addColorStop(1, '#260510');
      ctx.fillStyle = sg; ctx.strokeStyle = '#120309'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Dark obsidian lotus carapace ribs & glowing magma fissures
      ctx.strokeStyle = priming ? '#fff8d6' : '#ff8c42'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -8); ctx.lineTo(0, 0); ctx.lineTo(11, -6);
      ctx.moveTo(0, 0); ctx.lineTo(-4, 12);
      ctx.stroke();
      // Obsidian head cowl & 3 fierce crimson-gold demon eyes!
      ctx.fillStyle = '#1e0814';
      ctx.beginPath(); ctx.arc(10, -2, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe87c';
      ctx.beginPath(); ctx.arc(13, -5, 2.2, 0, Math.PI * 2); ctx.arc(15, 0, 2.0, 0, Math.PI * 2); ctx.arc(11, 2, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    // Museum-Grade Painterly Umbrella Tengu (怨伞镰鼬 · 旋刃 — 深靛天狗羽织 + 赤面天狗面具 + 旋转朱漆铁骨和伞!)
    _drawUmbrellaTengu(ctx, e) {
      const t = performance.now() * 0.001;
      const isSpin = e.state === 'strike' && e.moveKind === 'tenguSpin';
      const isWind = (e.state === 'windup' || e.state === 'strike') && e.moveKind === 'tenguWind';
      const f = e.flash > 0.16;
      const stride = Math.abs(e.vx) > 25 ? Math.sin(e.walkPh) * 10 : 0;

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#100612'; ctx.lineWidth = 2.0;

      // Flowing indigo-crimson tattered Tengu Wind-Cloak behind body
      const fl = Math.sin(t * 10 + e.x) * 6;
      const cg = ctx.createLinearGradient(-34, -104, 12, -24);
      cg.addColorStop(0, f ? '#ffffff' : '#261e44');
      cg.addColorStop(0.6, f ? '#fff2d8' : '#18102c');
      cg.addColorStop(1, '#5c0e24');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-6, -98); ctx.quadraticCurveTo(-36 + fl, -74, -44 + fl, -26);
      ctx.lineTo(-24 + fl * 0.5, -34); ctx.lineTo(-16, -20); ctx.lineTo(10, -34);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Agile dark hakama legs & elevated Tengu wooden geta sandals
      ctx.fillStyle = f ? '#fff5e0' : '#1c1830';
      ctx.beginPath(); ctx.roundRect(-14 + stride * 0.5, -42, 11, 36, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(4 - stride * 0.5, -42, 11, 36, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a82238';
      ctx.fillRect(-16 + stride * 0.5, -6, 15, 6); ctx.strokeRect(-16 + stride * 0.5, -6, 15, 6);
      ctx.fillRect(2 - stride * 0.5, -6, 15, 6); ctx.strokeRect(2 - stride * 0.5, -6, 15, 6);

      // Armored Indigo-Crimson Yamabushi Samurai Torso + Gold Tassel Cord (结袈裟)
      const tg = ctx.createLinearGradient(-16, -100, 18, -38);
      tg.addColorStop(0, f ? '#ffffff' : '#3a2c5c'); tg.addColorStop(0.55, f ? '#ffe8d0' : '#221738'); tg.addColorStop(1, '#120b20');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(-16, -94); ctx.lineTo(16, -94); ctx.lineTo(19, -38); ctx.lineTo(-19, -38); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Crimson obi sash & twin gold pom-poms
      ctx.fillStyle = '#a81834'; ctx.fillRect(-18, -56, 36, 11); ctx.strokeRect(-18, -56, 36, 11);
      ctx.fillStyle = '#e8b654';
      ctx.beginPath(); ctx.arc(-9, -78, 4.5, 0, Math.PI * 2); ctx.arc(9, -78, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Iconic Crimson-Faced Long-Nosed Tengu Mask + Sharp Golden Demon Eyes + Black Tokin Cap!
      ctx.fillStyle = f ? '#ffffff' : '#c82038';
      ctx.beginPath(); ctx.ellipse(2, -109, 13, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Signature prominent Tengu long nose
      ctx.beginPath(); ctx.moveTo(10, -110); ctx.lineTo(24, -106); ctx.lineTo(10, -103); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Fierce glowing gold eyes
      ctx.fillStyle = '#ffe87c';
      ctx.beginPath(); ctx.moveTo(4, -114); ctx.lineTo(12, -112); ctx.lineTo(5, -109); ctx.closePath(); ctx.fill();
      // Black lacquered Tokin mountain-priest cap & wild silver-white tengu mane
      ctx.fillStyle = '#181020'; ctx.fillRect(-5, -128, 12, 8); ctx.strokeRect(-5, -128, 12, 8);
      ctx.strokeStyle = '#e2d8e8'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-8, -114); ctx.quadraticCurveTo(-24, -108, -28 + fl * 0.6, -94); ctx.stroke();

      // === Signature Giant Iron-Ribbed Crimson Wagasa Blade-Umbrella! ===
      ctx.save();
      if (isSpin) {
        // Horizontal forward drilling Spinning Blade-Umbrella Rush!
        ctx.translate(34, -68);
        ctx.rotate(Math.PI * 0.5);
        // Spinning motion-blur energy ring!
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(255, 84, 112, 0.85)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, -18, 44, 12, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, -18, 40, 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (isWind) {
        // Raised overhead floating umbrella stance!
        ctx.translate(4, -138);
      } else if (e.state === 'windup') {
        // Coiled forward guard stance
        ctx.translate(22, -74);
        ctx.rotate(1.15);
      } else {
        // Iconic shoulder-rested samurai wagasa stance
        ctx.translate(-6, -98);
        ctx.rotate(-0.42);
      }
      // Lacquered bamboo shaft
      ctx.strokeStyle = '#12050c'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(0, -34); ctx.stroke();
      ctx.strokeStyle = '#d9a448'; ctx.lineWidth = 2.2; ctx.stroke();
      // Broad bladed crimson-and-obsidian Japanese Wagasa dome canopy!
      const ug = ctx.createLinearGradient(-44, -28, 44, -8);
      ug.addColorStop(0, '#5a0c1e'); ug.addColorStop(0.35, f ? '#ffffff' : '#d62244');
      ug.addColorStop(0.55, '#ffe38a'); ug.addColorStop(0.75, '#b81634'); ug.addColorStop(1, '#380814');
      ctx.fillStyle = ug; ctx.strokeStyle = '#10040a'; ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-46, -10);
      ctx.quadraticCurveTo(0, -44, 46, -10);
      ctx.quadraticCurveTo(0, -18, -46, -10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Razor steel-tipped iron umbrella ribs & spinning spin lines
      ctx.strokeStyle = '#ffe59c'; ctx.lineWidth = 1.4;
      const spinOff = isSpin ? ((t * 18) % 1) : 0;
      for (let k = -3; k <= 3; k++) {
        const rx = (k + spinOff * 0.6) * 12;
        ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(clamp(rx, -44, 44), -12); ctx.stroke();
      }
      // Piercing gold finial spear tip
      ctx.fillStyle = '#ffe38a';
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(-4, -28); ctx.lineTo(4, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    // Museum-Grade Painterly Soul Shrine Maiden (绯魂巫女 · 结界织灯 — 浮空玄金巫女袍 + 狐面能剧面具 + 紫金神环 + 御币法杖!)
    _drawSoulShrineMaiden(ctx, e) {
      const t = performance.now() * 0.001;
      const f = e.flash > 0.16;
      const sway = Math.sin(t * 3.4 + e.x * 0.02) * 5;

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#100516'; ctx.lineWidth = 1.9;

      // Ethereal violet-gold floating aura & rotating Sacred Halo Ring behind head!
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const ag = ctx.createRadialGradient(0, -82, 8, 0, -82, 62);
      ag.addColorStop(0, 'rgba(196, 110, 255, 0.58)'); ag.addColorStop(1, 'rgba(110, 32, 210, 0)');
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, -82, 62, 0, Math.PI * 2); ctx.fill();
      ctx.translate(0, -112); ctx.rotate(t * 1.1);
      ctx.strokeStyle = '#e4b2ff'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.fillStyle = '#ffe38a';
        ctx.beginPath(); ctx.arc(Math.cos(a) * 24, Math.sin(a) * 24, 3.0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Long Levitating Tattered Black-Crimson-Gold Shrine Maiden Hakama Robes!
      const rg = ctx.createLinearGradient(-24, -102, 24, -6);
      rg.addColorStop(0, f ? '#ffffff' : '#2d1444');
      rg.addColorStop(0.45, f ? '#fff2e0' : '#781434');
      rg.addColorStop(1, '#180826');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(-14, -96); ctx.lineTo(14, -96);
      ctx.quadraticCurveTo(24 + sway * 0.5, -48, 28 + sway, -12);
      ctx.lineTo(12 + sway * 0.6, -22); ctx.lineTo(0 + sway * 0.4, -6);
      ctx.lineTo(-14 + sway * 0.6, -20); ctx.lineTo(-26 + sway, -10);
      ctx.quadraticCurveTo(-22 + sway * 0.4, -52, -14, -96);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Draped Ivory-Gold Miko Furisode Wide Sleeves
      const sg = ctx.createLinearGradient(-26, -98, 26, -54);
      sg.addColorStop(0, f ? '#ffffff' : '#f4e6d8'); sg.addColorStop(1, f ? '#ffe8d8' : '#b898a8');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-14, -94); ctx.lineTo(-30 + sway * 0.4, -62); ctx.lineTo(-12, -58); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(14, -94); ctx.lineTo(28, -70); ctx.lineTo(14, -62); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold embroidered collar & crimson silk obi cord
      ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, -96); ctx.lineTo(0, -82); ctx.lineTo(10, -96); ctx.stroke();
      ctx.fillStyle = '#c81c42'; ctx.fillRect(-15, -72, 30, 8); ctx.strokeStyle = '#100516'; ctx.lineWidth = 1.6; ctx.strokeRect(-15, -72, 30, 8);

      // Flowing Midnight-Violet Hair & Pale Eerie Kitsune Spirit Mask!
      ctx.fillStyle = '#160922';
      ctx.beginPath();
      ctx.moveTo(-13, -118); ctx.quadraticCurveTo(-24, -96, -20 + sway * 0.7, -64);
      ctx.lineTo(16, -68); ctx.quadraticCurveTo(20, -98, 12, -118); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = f ? '#ffffff' : '#f6ecdf';
      ctx.beginPath(); ctx.ellipse(2, -110, 10.5, 12.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Kitsune fox ears on top of mask + glowing violet spirit slits
      ctx.beginPath(); ctx.moveTo(-7, -120); ctx.lineTo(-10, -133); ctx.lineTo(-1, -122); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -120); ctx.lineTo(11, -133); ctx.lineTo(2, -122); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c458ff';
      ctx.fillRect(0, -112, 4, 2.2); ctx.fillRect(6, -112, 4, 2.2);
      ctx.fillStyle = '#c81838'; ctx.beginPath(); ctx.arc(4, -104, 1.6, 0, Math.PI * 2); ctx.fill();

      // Ornate Gohei Ritual Staff with Fluttering Violet-White Shide Paper Streamers!
      ctx.save();
      ctx.translate(22, -76);
      ctx.rotate(Math.sin(t * 4 + e.x) * 0.08);
      ctx.strokeStyle = '#140618'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 32); ctx.lineTo(0, -34); ctx.stroke();
      ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 2.4; ctx.stroke();
      // Glowing spirit orb crown & zigzag shide paper streamers (zero shadowBlur!)
      ctx.fillStyle = 'rgba(196, 104, 255, 0.35)';
      ctx.beginPath(); ctx.arc(0, -36, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d482ff';
      ctx.beginPath(); ctx.arc(0, -36, 5.5, 0, Math.PI * 2); ctx.fill();
      const shSw = Math.sin(t * 8 + e.x) * 3;
      ctx.fillStyle = '#f8f0ff'; ctx.strokeStyle = '#5c1e86'; ctx.lineWidth = 1.2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 4, -28); ctx.lineTo(side * 12 + shSw, -22);
        ctx.lineTo(side * 6 + shSw, -15); ctx.lineTo(side * 14 + shSw * 1.2, -8);
        ctx.lineTo(side * 7 + shSw, -4); ctx.lineTo(side * 2, -26);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    }

    // AAA Swinging Oxidized Bronze Crescent Guillotine Pendulum (Interlocking Iron Chain + Rotating Gear Hub + Velocity Swoosh!)
    _drawPendulum(ctx, pd, time) {
      const ang = pd.ang || 0;
      const spd = Math.cos(time * (pd.spd || 2.1) + (pd.ph || 0)); // instantaneous angular velocity proxy
      const px = Math.round(pd.x), py = Math.round(pd.y);
      ctx.save();
      ctx.translate(px, py);

      // Ornate rotating clockwork toothed bronze gear pivot hub
      ctx.save();
      ctx.rotate(-ang * 1.4);
      ctx.fillStyle = '#3d2820'; ctx.strokeStyle = '#0e0614'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8f622c';
      for (let t = 0; t < 8; t++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-3, -21, 6, 5);
        ctx.strokeRect(-3, -21, 6, 5);
      }
      ctx.fillStyle = '#251a2e'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8b654'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.rotate(-ang);

      // Velocity-reactive motion-blur slash swoosh arc trailing behind the blade!
      if (Math.abs(spd) > 0.22) {
        const dir = spd > 0 ? 1 : -1;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(255, 198, 128, ' + (Math.abs(spd) * 0.34).toFixed(2) + ')';
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.arc(0, 0, pd.len + 16, Math.PI * 0.5, Math.PI * 0.5 + dir * 0.36 * Math.abs(spd), dir < 0);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 58, 92, ' + (Math.abs(spd) * 0.42).toFixed(2) + ')';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, pd.len + 26, Math.PI * 0.5, Math.PI * 0.5 + dir * 0.44 * Math.abs(spd), dir < 0);
        ctx.stroke();
        ctx.restore();
      }

      // Authentic interlocking wrought-iron chain links (replaces dashed line!)
      const linkStep = 12;
      const chainEnd = Math.max(24, pd.len - 20);
      for (let ly = 14, idx = 0; ly < chainEnd; ly += linkStep, idx++) {
        if (idx % 2 === 0) {
          // Front-facing oval forged iron ring
          ctx.strokeStyle = '#100712'; ctx.lineWidth = 5.4;
          ctx.beginPath(); ctx.ellipse(0, ly, 4.4, 7.2, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#7c748c'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(0, ly, 4.4, 7.2, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 224, 180, 0.42)'; ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.arc(-1.2, ly - 1.5, 3.2, Math.PI * 0.85, Math.PI * 1.65); ctx.stroke();
        } else {
          // Side-on connecting iron link
          ctx.fillStyle = '#100712'; ctx.fillRect(-3.2, ly - 6.5, 6.4, 13);
          ctx.fillStyle = '#605670'; ctx.fillRect(-1.8, ly - 5.5, 3.6, 11);
          ctx.fillStyle = '#b4a8c4'; ctx.fillRect(-1.2, ly - 4.5, 1.2, 9);
        }
      }

      // Heavy forged collar clamp attaching blade to chain
      ctx.translate(0, pd.len);
      ctx.fillStyle = '#2d1c28'; ctx.strokeStyle = '#0e0610'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-14, -22, 28, 22, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a446'; ctx.fillRect(-12, -16, 24, 3);

      // Subtle crimson-gold danger gleam halo
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const gl = ctx.createRadialGradient(0, 6, 6, 0, 6, 58);
      gl.addColorStop(0, 'rgba(255, 196, 120, 0.28)'); gl.addColorStop(0.55, 'rgba(255, 48, 82, 0.14)'); gl.addColorStop(1, 'rgba(255, 42, 74, 0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 6, 58, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Forged Dark-Steel & Carved Bronze Double-Horned Crescent Guillotine Blade!
      const bg = ctx.createLinearGradient(-56, -24, 56, 36);
      bg.addColorStop(0, '#302438'); bg.addColorStop(0.28, '#8a5d2e'); bg.addColorStop(0.5, '#d6a44e'); bg.addColorStop(0.74, '#754b24'); bg.addColorStop(1, '#24182a');
      ctx.fillStyle = bg; ctx.strokeStyle = '#0c0510'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-56, -16);
      ctx.quadraticCurveTo(-24, 4, 0, 2);
      ctx.quadraticCurveTo(24, 4, 56, -16);
      ctx.quadraticCurveTo(44, 30, 0, 36);
      ctx.quadraticCurveTo(-44, 30, -56, -16);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Dark etched steel inner fuller groove & rivets
      ctx.fillStyle = 'rgba(18, 10, 24, 0.56)';
      ctx.beginPath();
      ctx.moveTo(-40, -2); ctx.quadraticCurveTo(0, 12, 40, -2);
      ctx.quadraticCurveTo(28, 20, 0, 23); ctx.quadraticCurveTo(-28, 20, -40, -2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e6b860';
      for (const rx of [-26, -14, 14, 26]) {
        ctx.beginPath(); ctx.arc(rx, 8, 2.1, 0, Math.PI * 2); ctx.fill();
      }

      // Razor bright steel lower cutting bevel + dried blood-crimson edge patina!
      ctx.strokeStyle = '#eef4ff'; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-54, -14); ctx.quadraticCurveTo(-41, 27, 0, 33); ctx.quadraticCurveTo(41, 27, 54, -14);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220, 28, 62, 0.72)'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-36, 14); ctx.quadraticCurveTo(0, 31, 36, 14);
      ctx.stroke();

      // Center gilded demon-eye boss medallion
      ctx.fillStyle = '#1c0c18'; ctx.beginPath(); ctx.arc(0, 5, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2c45a'; ctx.beginPath(); ctx.arc(0, 5, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c81c38'; ctx.beginPath(); ctx.arc(0, 5, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Breakable Vermilion Lacquer Edo Sake Jar (朱漆清酒坛 — 碎裂爆陶片，掉细胞或小团子!)
    _drawPot(ctx, pt) {
      const x = Math.round(pt.x), y = Math.round(pt.y);
      ctx.save();
      ctx.fillStyle = 'rgba(4, 2, 10, 0.45)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
      const pg = ctx.createRadialGradient(x - 4, y - 20, 2, x, y - 16, 18);
      pg.addColorStop(0, '#e85258'); pg.addColorStop(0.55, '#961826'); pg.addColorStop(1, '#360812');
      ctx.fillStyle = pg; ctx.strokeStyle = '#12050a'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 30); ctx.quadraticCurveTo(x - 17, y - 18, x - 11, y);
      ctx.lineTo(x + 11, y); ctx.quadraticCurveTo(x + 17, y - 18, x + 8, y - 30);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Wide ceramic neck lip & hemp rope wrap
      ctx.fillStyle = '#c89444'; ctx.fillRect(x - 9, y - 33, 18, 4.5); ctx.strokeRect(x - 9, y - 33, 18, 4.5);
      ctx.fillStyle = '#f2e0be'; ctx.fillRect(x - 6, y - 22, 12, 11); ctx.strokeRect(x - 6, y - 22, 12, 11);
      ctx.fillStyle = '#6e101c'; ctx.font = '900 8.5px serif'; ctx.textAlign = 'center';
      ctx.fillText('酒', x, y - 13.5);
      ctx.restore();
    }

    // Bubbling Crimson-Violet Toxic Miasma Pool (腐血毒沼 — 冒泡紫红瘴气，敌我同蚀!)
    _drawToxicPool(ctx, tp, time) {
      const x = Math.round(tp.x), y = Math.round(tp.y), w = Math.round(tp.w);
      ctx.save();
      // Recessed stone basin rim & deep glowing toxic liquid
      ctx.fillStyle = '#16061c'; ctx.fillRect(x - 4, y - 3, w + 8, 13);
      const tg = ctx.createLinearGradient(0, y - 4, 0, y + 10);
      tg.addColorStop(0, '#c82468'); tg.addColorStop(0.55, '#681252'); tg.addColorStop(1, '#260824');
      ctx.fillStyle = tg; ctx.fillRect(x, y - 2, w, 10);
      // Rising miasma glow & animated popping bubbles!
      ctx.globalCompositeOperation = 'screen';
      const mg = ctx.createLinearGradient(0, y - 26, 0, y + 2);
      mg.addColorStop(0, 'rgba(182, 52, 168, 0)'); mg.addColorStop(1, 'rgba(218, 46, 118, 0.38)');
      ctx.fillStyle = mg; ctx.fillRect(x, y - 26, w, 28);
      for (let i = 0; i < 6; i++) {
        const ph = (time * 0.9 + i * 0.37) % 1;
        const bx = x + 14 + ((i * 29) % Math.max(20, w - 28));
        const by = y - ph * 14;
        const br = 2.2 + Math.sin(ph * Math.PI) * 3.0;
        ctx.strokeStyle = 'rgba(255, 132, 206, ' + (1 - ph) + ')'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // Bronze Floor Pressure Plate + Carved Demon-Head Wall Dart Shooter (压板壁弩机关 — 敌我皆可踩发!)
    _drawPressureTrap(ctx, tr, time) {
      const px = Math.round(tr.x), py = Math.round(tr.y);
      const sx = Math.round(tr.shooterX), sy = Math.round(tr.shooterY);
      const down = tr.pressT > 0 ? 3.5 : 0;
      const ready = tr.cd <= 0;
      ctx.save();
      // Subtle floor mechanical linkage wire connecting plate to wall demon turret
      ctx.strokeStyle = ready ? 'rgba(232, 178, 86, 0.28)' : 'rgba(120, 96, 128, 0.16)';
      ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(px, py + 2); ctx.lineTo(sx, py + 2); ctx.lineTo(sx, sy + 8); ctx.stroke();
      ctx.setLineDash([]);
      // Floor bronze pressure plate
      ctx.fillStyle = '#241a2c'; ctx.strokeStyle = '#0c050e'; ctx.lineWidth = 1.4;
      ctx.fillRect(px - 26, py - 3, 52, 5);
      ctx.fillStyle = ready ? '#d9a448' : '#6c5a6e';
      ctx.fillRect(px - 22, py - 6.5 + down, 44, 4.5); ctx.strokeRect(px - 22, py - 6.5 + down, 44, 4.5);
      if (ready) {
        ctx.fillStyle = 'rgba(255, 78, 108, ' + (0.5 + 0.4 * Math.sin(time * 7 + px)) + ')';
        ctx.fillRect(px - 6, py - 5.5 + down, 12, 2.5);
      }
      // Carved Bronze Oni-Head Wall Dart Shooter Mounted on Stone Post
      ctx.fillStyle = '#2b2236'; ctx.strokeStyle = '#0e0612'; ctx.lineWidth = 1.6;
      ctx.fillRect(sx - 6, sy, 12, py - sy); ctx.strokeRect(sx - 6, sy, 12, py - sy);
      ctx.save(); ctx.translate(sx, sy); ctx.scale(tr.dir, 1);
      ctx.fillStyle = '#6c4c2a';
      ctx.beginPath(); ctx.roundRect(-14, -14, 28, 28, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a448'; ctx.fillRect(8, -6, 8, 12); ctx.strokeRect(8, -6, 8, 12);
      ctx.fillStyle = ready ? '#ff3458' : '#4a384c';
      ctx.beginPath(); ctx.arc(2, -5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    _drawMetroidvaniaProps(ctx, time) {
      const { hero } = this.hooks;

      // 1) Ornate Edo Gold-Tasseled Grapple Lantern Rings!
      for (const ga of this.grappleAnchors) {
        const isLocked = this.lockTarget && this.lockTarget.kind === 'anchor' && this.lockTarget.ref === ga;
        const bob = Math.sin(time * 3.4 + ga.x * 0.02) * 2.5;
        ctx.save();
        ctx.translate(Math.round(ga.x), Math.round(ga.y + bob));
        // Braided hemp rope from high rafters
        ctx.strokeStyle = 'rgba(168, 128, 72, 0.72)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, -160); ctx.lineTo(0, -12); ctx.stroke();
        // Warm glow halo
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const ag = ctx.createRadialGradient(0, 0, 2, 0, 0, isLocked ? 28 : 18);
        ag.addColorStop(0, isLocked ? 'rgba(255, 228, 138, 0.75)' : 'rgba(255, 178, 86, 0.42)');
        ag.addColorStop(1, 'rgba(255, 110, 40, 0)');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, 0, isLocked ? 28 : 18, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Cast-gold iron grapple ring & fluttering crimson silk tassel
        ctx.strokeStyle = '#18080e'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = isLocked ? '#fff2b2' : '#dda248'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = isLocked ? '#ff385c' : '#9c1e36';
        ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
        const sw = Math.sin(time * 4 + ga.x) * 3;
        ctx.strokeStyle = '#c41e3a'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(sw * 0.5, 19, sw, 26); ctx.stroke();
        ctx.restore();
      }

      // 2) Live Sekiro-Style [C] Diamond Lock-On Reticle
      if (this.lockTarget && !this.dead) {
        const lt = this.lockTarget;
        const pulse = 1 + Math.sin(time * 14) * 0.12;
        ctx.save();
        ctx.translate(Math.round(lt.x), Math.round(lt.y));
        ctx.scale(pulse, pulse);
        ctx.strokeStyle = lt.kind === 'enemy' ? '#ff4d6a' : '#ffe38a'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(18, 0); ctx.lineTo(0, 18); ctx.lineTo(-18, 0); ctx.closePath(); ctx.stroke();
        ctx.fillStyle = 'rgba(14, 5, 18, 0.88)';
        ctx.beginPath(); ctx.roundRect(-10, -34, 20, 15, 4); ctx.fill();
        ctx.fillStyle = lt.kind === 'enemy' ? '#ff8da4' : '#ffe38a';
        ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('C', 0, -23);
        ctx.restore();
      }

      // 3) Painterly Masonry / Carved Timber Breakable Secret Walls with Shimmering Spirit Fissures!
      for (const sw of this.secretWalls) {
        if (!sw.alive) continue;
        const x = Math.round(sw.x - sw.w * 0.5), y = Math.round(sw.y - sw.h);
        const f = sw.flash > 0.15;
        ctx.save();
        const wg = ctx.createLinearGradient(x, y, x + sw.w, y);
        if (sw.style === 'wood') {
          wg.addColorStop(0, f ? '#fff4e0' : '#2e0d14'); wg.addColorStop(0.5, f ? '#ffffff' : '#5e1d26'); wg.addColorStop(1, '#1d070c');
        } else {
          wg.addColorStop(0, f ? '#fff4e0' : '#1b1526'); wg.addColorStop(0.5, f ? '#ffffff' : '#3d334f'); wg.addColorStop(1, '#130e1c');
        }
        ctx.fillStyle = wg; ctx.strokeStyle = '#0d050c'; ctx.lineWidth = 1.8;
        ctx.fillRect(x, y, sw.w, sw.h); ctx.strokeRect(x, y, sw.w, sw.h);
        // Staggered masonry courses / carved lattice slats
        ctx.strokeStyle = 'rgba(8, 3, 12, 0.72)'; ctx.lineWidth = 1.2;
        for (let by = y + 20; by < y + sw.h; by += 20) {
          ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + sw.w, by); ctx.stroke();
          const mx = x + ((Math.round((by - y) / 20) % 2 === 0) ? sw.w * 0.42 : sw.w * 0.65);
          ctx.beginPath(); ctx.moveTo(mx, by - 20); ctx.lineTo(mx, by); ctx.stroke();
        }
        // Shimmering spirit fissure hints pulsing from within the cracks!
        const pulse = 0.48 + Math.sin(time * 4.2 + sw.x) * 0.32;
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(255, 212, 126, ' + pulse + ')'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x + 5, y + 18); ctx.lineTo(x + sw.w - 6, y + 46); ctx.lineTo(x + 7, y + 82); ctx.lineTo(x + sw.w - 5, y + sw.h - 14);
        ctx.moveTo(x + sw.w - 6, y + 46); ctx.lineTo(x + sw.w - 1, y + 58);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 250, 232, ' + (pulse * 0.85) + ')'; ctx.lineWidth = 1.0; ctx.stroke();
        const fan = ctx.createRadialGradient(x + sw.w * 0.5, y + sw.h * 0.5, 4, x + sw.w * 0.5, y + sw.h * 0.5, 58);
        fan.addColorStop(0, 'rgba(255, 224, 134, ' + (0.28 * pulse).toFixed(2) + ')');
        fan.addColorStop(1, 'rgba(255, 198, 92, 0)');
        ctx.fillStyle = fan; ctx.beginPath(); ctx.arc(x + sw.w * 0.5, y + sw.h * 0.5, 58, 0, Math.PI * 2); ctx.fill();
        // Orbiting Golden Guide Fireflies around unbroken Secret Walls (Dead Cells hidden rune hint!)
        for (let fIdx = 0; fIdx < 4; fIdx++) {
          const fa = time * 1.9 + fIdx * 1.57;
          const fx = x + sw.w * 0.5 + Math.cos(fa) * (20 + (fIdx % 2) * 10);
          const fy = y + sw.h * 0.5 + Math.sin(fa * 1.3 + fIdx) * (sw.h * 0.38);
          const fAlpha = 0.55 + 0.45 * Math.sin(time * 6 + fIdx * 2);
          ctx.fillStyle = 'rgba(255, 232, 146, ' + fAlpha.toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 212, 98, ' + (fAlpha * 0.32).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(fx, fy, 7.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.restore();
      }

      // 4) Heavy Wrought-Iron Portcullis Shortcut Gates & Lacquered Mechanical Levers
      for (const g of this.gates) {
        const curH = g.h * (1 - g.openFrac);
        if (curH < 6) continue;
        const x = Math.round(g.x - g.w * 0.5), y = Math.round(g.y - g.h);
        ctx.save();
        ctx.fillStyle = '#1b1624'; ctx.strokeStyle = '#0c0612'; ctx.lineWidth = 1.8;
        ctx.fillRect(x, y, g.w, curH); ctx.strokeRect(x, y, g.w, curH);
        ctx.strokeStyle = '#7c728c'; ctx.lineWidth = 2.4;
        for (let bx = x + 5; bx < x + g.w - 2; bx += 7) {
          ctx.beginPath(); ctx.moveTo(bx, y + 2); ctx.lineTo(bx, y + curH - 4); ctx.stroke();
        }
        for (let hy = y + 26; hy < y + curH - 12; hy += 32) {
          ctx.fillStyle = '#362d42'; ctx.fillRect(x - 1, hy, g.w + 2, 5);
        }
        ctx.fillStyle = '#c89444'; ctx.fillRect(x - 2, y + curH - 9, g.w + 4, 9); ctx.strokeRect(x - 2, y + curH - 9, g.w + 4, 9);
        ctx.restore();
      }
      for (const lv of this.levers) {
        ctx.save();
        ctx.translate(Math.round(lv.x), Math.round(lv.y));
        ctx.fillStyle = '#2d2236'; ctx.strokeStyle = '#100612'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(-16, -11, 32, 11, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c89444'; ctx.fillRect(-12, -8, 24, 3);
        ctx.save();
        ctx.translate(0, -10);
        ctx.rotate(lv.pulled ? 0.65 : -0.65);
        ctx.strokeStyle = '#14080e'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -33); ctx.stroke();
        ctx.strokeStyle = '#dca448'; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.fillStyle = lv.pulled ? '#5effc0' : '#ff385c';
        ctx.beginPath(); ctx.arc(0, -35, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        if (!lv.pulled && Math.abs(hero.x - lv.x) < 110 && Math.abs(hero.y - lv.y) < 100) {
          ctx.fillStyle = 'rgba(14,5,18,0.88)'; ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(-56, -70, 112, 21, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe38a'; ctx.font = '800 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('F/斩 · ' + lv.label, 0, -56);
        }
        ctx.restore();
      }

      // 5) Mossy Stepped-Pedestal Japanese Spirit Teleporter Stone with 3D Orbiting Rune Rings!
      for (const tp of this.teleporters) {
        ctx.save();
        ctx.translate(Math.round(tp.x), Math.round(tp.y));
        // Soft ground spirit spill light
        if (tp.activated) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const fl = ctx.createRadialGradient(0, -4, 4, 0, -4, 56);
          fl.addColorStop(0, 'rgba(96, 238, 255, 0.32)'); fl.addColorStop(1, 'rgba(96, 238, 255, 0)');
          ctx.fillStyle = fl; ctx.beginPath(); ctx.ellipse(0, -2, 56, 12, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(4,2,10,0.52)'; ctx.beginPath(); ctx.ellipse(0, 2, 28, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0e0716'; ctx.lineWidth = 1.6;
        // 2-tier carved stone lotus base
        ctx.fillStyle = '#2a2236'; ctx.beginPath(); ctx.roundRect(-24, -8, 48, 8, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3b324c'; ctx.beginPath(); ctx.roundRect(-18, -15, 36, 7, 2); ctx.fill(); ctx.stroke();
        // Tapered mossy monument obelisk with lotus cap
        const sg = ctx.createLinearGradient(-15, -74, 15, -14);
        sg.addColorStop(0, '#5a4e6e'); sg.addColorStop(0.5, '#322944'); sg.addColorStop(1, '#161022');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(-14, -15); ctx.lineTo(-11, -64); ctx.quadraticCurveTo(0, -78, 11, -64); ctx.lineTo(14, -15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Braided hemp shimenawa collar
        ctx.strokeStyle = '#b88e54'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-12, -52); ctx.quadraticCurveTo(0, -47, 12, -52); ctx.stroke();
        if (tp.activated) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const gl = ctx.createRadialGradient(0, -40, 2, 0, -40, 38);
          gl.addColorStop(0, 'rgba(130, 248, 255, 0.80)'); gl.addColorStop(0.55, 'rgba(99, 212, 255, 0.28)'); gl.addColorStop(1, 'rgba(99, 245, 255, 0)');
          ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -40, 38, 0, Math.PI * 2); ctx.fill();
          // Orbiting tilted arcane ring & rising cyan sparks!
          ctx.strokeStyle = 'rgba(128, 244, 255, 0.65)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(0, -40, 24, 7, Math.sin(time * 1.4) * 0.25, 0, Math.PI * 2); ctx.stroke();
          for (let k = 0; k < 4; k++) {
            const sy = -18 - ((time * 32 + k * 17) % 58);
            const sx = Math.sin(time * 3 + k * 1.8) * 12;
            ctx.fillStyle = '#b4f8ff'; ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        ctx.fillStyle = tp.activated ? '#8af4ff' : '#6c627c';
        ctx.font = '900 14px serif'; ctx.textAlign = 'center';
        ctx.fillText('転', 0, -32);
        if (Math.abs(hero.x - tp.x) < 105 && Math.abs(hero.y - tp.y) < 95) {
          ctx.fillStyle = 'rgba(14,5,18,0.88)'; ctx.strokeStyle = '#7ae8ff'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(-64, -104, 128, 21, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7ae8ff'; ctx.font = '800 10.5px system-ui, sans-serif';
          ctx.fillText('F 打开大地图传送', 0, -90);
        }
        ctx.restore();
      }

      // 6) AAA Dark-Edo Double-Eave Kitsune Merchant Shrine Stall (朱汐月魄行商亭 — 障子深景 + 狐面折扇 + 双层飞檐 + 暖帘提灯!)
      for (const sh of this.shops) {
        const x = Math.round(sh.x), y = Math.round(sh.y);
        const breath = Math.sin(time * 2.6) * 1.8;
        const sw = Math.sin(time * 2.2 + x) * 3.0;
        const fanSw = Math.sin(time * 3.4) * 0.24;
        ctx.save();

        // Warm golden lantern ambient spill on stone floor & interior
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const sl = ctx.createRadialGradient(x, y - 42, 12, x, y - 42, 128);
        sl.addColorStop(0, 'rgba(255, 194, 102, 0.34)');
        sl.addColorStop(0.55, 'rgba(255, 122, 48, 0.14)');
        sl.addColorStop(1, 'rgba(255, 92, 32, 0)');
        ctx.fillStyle = sl; ctx.beginPath(); ctx.arc(x, y - 42, 128, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Deep contact shadow + stepped Edo stone plinth base
        ctx.fillStyle = 'rgba(4,2,10,0.58)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 74, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.6;
        ctx.fillStyle = '#32293e';
        ctx.beginPath(); ctx.roundRect(x - 66, y - 7, 132, 7, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 224, 180, 0.12)'; ctx.fillRect(x - 64, y - 6, 128, 2);

        // Interior warm Shoji screen backdrop & katana/relic display shelf (gives authentic 3D stall depth!)
        const bgS = ctx.createLinearGradient(0, y - 96, 0, y - 28);
        bgS.addColorStop(0, '#2a121b'); bgS.addColorStop(0.55, '#4c2026'); bgS.addColorStop(1, '#1c0a12');
        ctx.fillStyle = bgS; ctx.fillRect(x - 54, y - 96, 108, 72); ctx.strokeRect(x - 54, y - 96, 108, 72);
        // Illuminated amber shoji paper lattice inside back wall
        ctx.fillStyle = 'rgba(255, 206, 128, 0.18)';
        ctx.fillRect(x - 46, y - 88, 92, 48);
        ctx.strokeStyle = 'rgba(34, 12, 18, 0.65)'; ctx.lineWidth = 1.2;
        for (let lx = x - 30; lx <= x + 30; lx += 20) {
          ctx.beginPath(); ctx.moveTo(lx, y - 88); ctx.lineTo(lx, y - 40); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(x - 46, y - 72); ctx.lineTo(x + 46, y - 72); ctx.moveTo(x - 46, y - 56); ctx.lineTo(x + 46, y - 56); ctx.stroke();
        // Mounted ceremonial katana silhouette on rear wall rack
        ctx.strokeStyle = '#d9a446'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(x - 40, y - 62); ctx.lineTo(x - 16, y - 65); ctx.stroke();
        ctx.strokeStyle = '#9e1c34'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x + 18, y - 65); ctx.lineTo(x + 42, y - 62); ctx.stroke();

        // Living Mysterious Kitsune-Mask Merchant NPC behind the counter (hooded indigo kimono + gold-eyed fox mask + swaying folding fan!)
        ctx.save();
        ctx.translate(x + 2, y - 34 + breath);
        ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.5;
        // Flowing indigo-violet haori cloak with gold shoulder trim
        const ng = ctx.createLinearGradient(-22, -26, 22, 14);
        ng.addColorStop(0, '#363b64'); ng.addColorStop(0.5, '#202242'); ng.addColorStop(1, '#101022');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.moveTo(-24, 14); ctx.quadraticCurveTo(-20, -14, -10, -21);
        ctx.lineTo(10, -21); ctx.quadraticCurveTo(20, -14, 24, 14);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Layered crimson kimono collar & gold obijime cord
        ctx.fillStyle = '#a81c36';
        ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(0, -6); ctx.lineTo(10, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-11, -18); ctx.lineTo(0, -4); ctx.lineTo(11, -18); ctx.stroke();
        // Sculpted porcelain Kitsune fox mask with pointed fox ears & glowing golden eyes!
        ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.4;
        ctx.fillStyle = '#f8ecd6';
        ctx.beginPath();
        ctx.moveTo(-9, -30); ctx.lineTo(-10, -41); ctx.lineTo(-3, -34);
        ctx.lineTo(3, -34); ctx.lineTo(10, -41); ctx.lineTo(9, -30);
        ctx.quadraticCurveTo(9, -19, 0, -16); ctx.quadraticCurveTo(-9, -19, -9, -30);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Crimson Kitsune cheek markings & glowing eyes
        ctx.fillStyle = '#c81c38';
        ctx.fillRect(-7, -38, 2.2, 4); ctx.fillRect(4.8, -38, 2.2, 4);
        ctx.beginPath(); ctx.moveTo(-7, -25); ctx.lineTo(-3.5, -23.5); ctx.lineTo(-6.5, -22.5); ctx.fill();
        ctx.beginPath(); ctx.moveTo(7, -25); ctx.lineTo(3.5, -23.5); ctx.lineTo(6.5, -22.5); ctx.fill();
        ctx.fillStyle = '#ffb838';
        ctx.beginPath(); ctx.moveTo(-6, -28.5); ctx.lineTo(-2, -27); ctx.lineTo(-5.5, -26.5); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6, -28.5); ctx.lineTo(2, -27); ctx.lineTo(5.5, -26.5); ctx.fill();
        // Wide conical sedge merchant kasa hat with hanging crimson silk cords
        const hg = ctx.createLinearGradient(0, -52, 0, -32);
        hg.addColorStop(0, '#b8864c'); hg.addColorStop(1, '#5c3c22');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.moveTo(-27, -33); ctx.quadraticCurveTo(0, -52, 27, -33); ctx.quadraticCurveTo(0, -29, -27, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Animated gilded crimson folding fan held by merchant!
        ctx.save();
        ctx.translate(16, -2); ctx.rotate(-0.35 + fanSw);
        ctx.fillStyle = '#b81a38'; ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 13, -1.9, -0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Thick vermilion lacquered corner columns with brass collar ferrules
        ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.6;
        for (const px of [-56, 47]) {
          const pg = ctx.createLinearGradient(x + px, 0, x + px + 9, 0);
          pg.addColorStop(0, '#420d18'); pg.addColorStop(0.5, '#8f1d32'); pg.addColorStop(1, '#260710');
          ctx.fillStyle = pg; ctx.fillRect(x + px, y - 98, 9, 91); ctx.strokeRect(x + px, y - 98, 9, 91);
          ctx.fillStyle = '#dfa848';
          ctx.fillRect(x + px - 1, y - 94, 11, 4);
          ctx.fillRect(x + px - 1, y - 14, 11, 4);
        }

        // Carved cedar lacquer display counter with framed panels & glowing wares!
        const cg = ctx.createLinearGradient(x - 56, y - 34, x + 56, y - 7);
        cg.addColorStop(0, '#6e3a28'); cg.addColorStop(0.5, '#421e18'); cg.addColorStop(1, '#200c10');
        ctx.fillStyle = cg; ctx.fillRect(x - 54, y - 32, 108, 25); ctx.strokeRect(x - 54, y - 32, 108, 25);
        // Gold-inlaid counter lattice front panels
        ctx.strokeStyle = 'rgba(224, 174, 88, 0.52)'; ctx.lineWidth = 1.2;
        ctx.strokeRect(x - 46, y - 27, 40, 15); ctx.strokeRect(x + 6, y - 27, 40, 15);
        // Thick lacquered counter slab
        ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.5;
        ctx.fillStyle = '#9c2236'; ctx.fillRect(x - 58, y - 36, 116, 5); ctx.strokeRect(x - 58, y - 36, 116, 5);
        ctx.fillStyle = '#e8b654'; ctx.fillRect(x - 56, y - 36, 112, 1.6);

        // Glowing shop wares on counter: turquoise moon-soul bottle, ruby flask, gilded scroll & incense burner
        ctx.fillStyle = '#52f0ff'; ctx.beginPath(); ctx.roundRect(x - 42, y - 49, 9, 13, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 40, y - 46, 2, 6);
        ctx.fillStyle = '#ff3d64'; ctx.beginPath(); ctx.roundRect(x - 28, y - 46, 9, 10, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f5e2ba'; ctx.fillRect(x + 20, y - 42, 22, 6); ctx.strokeRect(x + 20, y - 42, 22, 6);
        ctx.fillStyle = '#d9a446'; ctx.fillRect(x + 29, y - 43, 4, 8);

        // Swaying 4-Panel Crimson Noren Cloth Curtains (暖帘) with gold trim!
        const panels = [-46, -22, 2, 26];
        const chars = ['朱', '汐', '商', '行'];
        panels.forEach((px, idx) => {
          ctx.fillStyle = '#8c122a';
          ctx.beginPath();
          ctx.moveTo(x + px, y - 92); ctx.lineTo(x + px + 20, y - 92);
          ctx.lineTo(x + px + 20 + sw * 0.65, y - 69); ctx.lineTo(x + px + sw * 0.65, y - 69);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e6b250';
          ctx.fillRect(x + px + 1 + sw * 0.55, y - 72, 18, 2);
          ctx.fillStyle = '#ffe8a8'; ctx.font = '900 10.5px serif'; ctx.textAlign = 'center';
          ctx.fillText(chars[idx], x + px + 10 + sw * 0.35, y - 77);
        });

        // Double-Tiered Curved Dark-Slate Tiled Edo Pagoda Awning Roof with Gilded Ridge & Upturned Eave Tips!
        const rg = ctx.createLinearGradient(0, y - 122, 0, y - 90);
        rg.addColorStop(0, '#443e58'); rg.addColorStop(0.55, '#201c30'); rg.addColorStop(1, '#100a18');
        ctx.fillStyle = rg;
        // Lower broad curved eave
        ctx.beginPath();
        ctx.moveTo(x - 76, y - 92); ctx.quadraticCurveTo(x - 32, y - 102, x, y - 116);
        ctx.quadraticCurveTo(x + 32, y - 102, x + 76, y - 92);
        ctx.lineTo(x + 64, y - 87); ctx.lineTo(x - 64, y - 87); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Upper carved ridge beam & gilded Oni-gawara finials
        ctx.fillStyle = '#2d283e';
        ctx.beginPath();
        ctx.moveTo(x - 42, y - 112); ctx.quadraticCurveTo(x, y - 122, x + 42, y - 112);
        ctx.lineTo(x + 36, y - 106); ctx.lineTo(x - 36, y - 106); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8b654';
        ctx.fillRect(x - 38, y - 114, 76, 3);
        ctx.beginPath(); ctx.arc(x - 40, y - 113, 3.5, 0, Math.PI * 2); ctx.arc(x + 40, y - 113, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x - 58, y - 92, 116, 2.5);

        // Twin Hanging Glowing Amber Chochin Paper Lanterns on Left & Right Eaves!
        for (const side of [-1, 1]) {
          const lx = x + side * 62 + sw * 0.85, ly = y - 66;
          ctx.strokeStyle = '#240b12'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(x + side * 62, y - 88); ctx.lineTo(lx, ly - 10); ctx.stroke();
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 28);
          lg.addColorStop(0, 'rgba(255, 224, 138, 0.65)'); lg.addColorStop(1, 'rgba(255, 110, 42, 0)');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 28, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#e85232'; ctx.beginPath(); ctx.ellipse(lx, ly, 7.5, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff2ba'; ctx.beginPath(); ctx.ellipse(lx, ly, 4.0, 6.8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#1c0a12'; ctx.fillRect(lx - 4.5, ly - 11, 9, 2.8); ctx.fillRect(lx - 4.5, ly + 8.5, 9, 2.8);
          ctx.strokeStyle = '#d42644'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(lx, ly + 11); ctx.lineTo(lx + sw * 0.4, ly + 19); ctx.stroke();
        }

        if (Math.abs(hero.x - x) < 120 && Math.abs(hero.y - y) < 100) {
          ctx.fillStyle = 'rgba(14,5,18,0.90)'; ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(x - 68, y - 140, 136, 22, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe38a'; ctx.font = '800 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('F · ' + sh.label, x, y - 125);
        }
        ctx.restore();
      }

      // 7) AAA Japanese Torii Pagoda Stairway Gates & Gothic-Edo Stone Crypt Archways!
      for (const d of this.doors) {
        const x = Math.round(d.x), y = Math.round(d.y);
        const near = Math.abs(hero.x - x) < 115 && Math.abs(hero.y - y) < 105;
        const pulse = 0.65 + Math.sin(time * 4.2 + x) * 0.25;
        const sw = Math.sin(time * 2.5 + x * 0.02) * 2.5;
        ctx.save();
        if (d.dir === 'up') {
          // Carved Vermilion Torii Pagoda Gate with Double Curved Slate Eaves, Twin Mini-Lanterns & Golden Stairway Glow!
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const pg = ctx.createRadialGradient(x, y - 54, 8, x, y - 54, 78);
          pg.addColorStop(0, 'rgba(255, 220, 134, ' + (0.52 * pulse) + ')');
          pg.addColorStop(0.55, 'rgba(255, 132, 54, ' + (0.22 * pulse) + ')');
          pg.addColorStop(1, 'rgba(255, 90, 32, 0)');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y - 54, 78, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Carved stone stepped threshold base
          ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.6;
          ctx.fillStyle = '#3a3046';
          ctx.beginPath(); ctx.roundRect(x - 42, y - 6, 84, 6, 2); ctx.fill(); ctx.stroke();

          // Recessed ascending warm-lit stairway corridor inside gate
          const ig = ctx.createLinearGradient(0, y - 92, 0, y - 6);
          ig.addColorStop(0, 'rgba(255, 232, 162, 0.52)');
          ig.addColorStop(0.45, 'rgba(156, 46, 52, 0.68)');
          ig.addColorStop(1, 'rgba(18, 6, 16, 0.94)');
          ctx.fillStyle = ig; ctx.fillRect(x - 26, y - 92, 52, 86);
          // Perspective ascending stone steps with warm edge gleam
          for (let s = 0; s < 5; s++) {
            const sy = y - 14 - s * 14, swid = 44 - s * 6;
            ctx.fillStyle = 'rgba(42, 16, 26, 0.72)'; ctx.fillRect(x - swid * 0.5, sy, swid, 6);
            ctx.fillStyle = 'rgba(255, 224, 152, ' + (0.22 + s * 0.08) + ')'; ctx.fillRect(x - swid * 0.5, sy, swid, 2);
          }
          // Subtle swaying crimson silk curtain valance at top of doorway
          ctx.fillStyle = '#82142a';
          ctx.beginPath();
          ctx.moveTo(x - 25, y - 90); ctx.lineTo(x + 25, y - 90);
          ctx.lineTo(x + 24 + sw * 0.5, y - 74); ctx.quadraticCurveTo(x + sw * 0.4, y - 79, x - 24 + sw * 0.5, y - 74);
          ctx.closePath(); ctx.fill(); ctx.stroke();

          // Fluted Vermilion Gate Pillars with Stone Plinths & Brass Collar Bands
          for (const px of [-34, 24]) {
            const cg = ctx.createLinearGradient(x + px, 0, x + px + 10, 0);
            cg.addColorStop(0, '#440c18'); cg.addColorStop(0.5, '#961e34'); cg.addColorStop(1, '#260710');
            ctx.fillStyle = cg; ctx.fillRect(x + px, y - 96, 10, 90); ctx.strokeRect(x + px, y - 96, 10, 90);
            ctx.fillStyle = '#2d2438'; ctx.fillRect(x + px - 2, y - 14, 14, 8); ctx.strokeRect(x + px - 2, y - 14, 14, 8);
            ctx.fillStyle = '#e4b04e'; ctx.fillRect(x + px - 1, y - 92, 12, 4); ctx.fillRect(x + px - 1, y - 54, 12, 3);
          }

          // Crossbeam lintel (Nuki) + Double-Curved Upturned Dark-Slate Torii Roof + Name Plaque!
          ctx.fillStyle = '#781428'; ctx.fillRect(x - 42, y - 94, 84, 7); ctx.strokeRect(x - 42, y - 94, 84, 7);
          const rg = ctx.createLinearGradient(0, y - 118, 0, y - 92);
          rg.addColorStop(0, '#46405c'); rg.addColorStop(0.6, '#221d32'); rg.addColorStop(1, '#100a18');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(x - 56, y - 96); ctx.quadraticCurveTo(x - 24, y - 104, x, y - 116);
          ctx.quadraticCurveTo(x + 24, y - 104, x + 56, y - 96);
          ctx.lineTo(x + 45, y - 89); ctx.lineTo(x - 45, y - 89); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e8b654'; ctx.fillRect(x - 42, y - 96, 84, 2.5);
          // Central carved gold-framed Torii tablet「昇」
          ctx.fillStyle = '#1b0912'; ctx.strokeStyle = '#e8b654'; ctx.lineWidth = 1.4;
          ctx.fillRect(x - 9, y - 103, 18, 17); ctx.strokeRect(x - 9, y - 103, 18, 17);
          ctx.fillStyle = '#ffe38a'; ctx.font = '900 11px serif'; ctx.textAlign = 'center';
          ctx.fillText('昇', x, y - 90.5);
          // Twin mini glowing vermilion eaves lanterns
          for (const side of [-1, 1]) {
            const lx = x + side * 44 + sw * 0.5, ly = y - 78;
            ctx.fillStyle = '#ff683c'; ctx.beginPath(); ctx.ellipse(lx, ly, 4.5, 6.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff2be'; ctx.beginPath(); ctx.ellipse(lx, ly, 2.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
          }
        } else if (d.dir === 'down') {
          // Carved Gothic-Edo Stone Crypt Archway with Individual Voussoirs, Keystone Seal, Hanging Chains & Violet Mist!
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const pg = ctx.createRadialGradient(x, y - 46, 8, x, y - 46, 74);
          pg.addColorStop(0, 'rgba(182, 112, 255, ' + (0.54 * pulse) + ')');
          pg.addColorStop(0.55, 'rgba(98, 38, 192, ' + (0.24 * pulse) + ')');
          pg.addColorStop(1, 'rgba(64, 18, 140, 0)');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y - 46, 74, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Weathered stone plinth base
          ctx.strokeStyle = '#0e0716'; ctx.lineWidth = 1.6;
          ctx.fillStyle = '#2d243b';
          ctx.beginPath(); ctx.roundRect(x - 40, y - 6, 80, 6, 2); ctx.fill(); ctx.stroke();

          // Deep abyss interior with spiraling dark stairs & swirling violet mist
          const dg = ctx.createLinearGradient(0, y - 88, 0, y - 6);
          dg.addColorStop(0, 'rgba(12, 5, 24, 0.96)');
          dg.addColorStop(0.55, 'rgba(62, 24, 116, 0.70)');
          dg.addColorStop(1, 'rgba(156, 98, 242, 0.42)');
          ctx.fillStyle = dg;
          ctx.beginPath(); ctx.roundRect(x - 26, y - 86, 52, 80, [26, 26, 0, 0]); ctx.fill();
          for (let s = 0; s < 5; s++) {
            const sy = y - 62 + s * 12, swid = 38 - s * 5;
            ctx.fillStyle = 'rgba(20, 10, 34, 0.78)'; ctx.fillRect(x - swid * 0.5, sy, swid, 5);
            ctx.fillStyle = 'rgba(198, 152, 255, ' + (0.18 + s * 0.06) + ')'; ctx.fillRect(x - swid * 0.5, sy, swid, 1.8);
          }

          // Heavy outer stone surround & individual radial masonry voussoir blocks!
          const sg = ctx.createLinearGradient(x - 36, y - 96, x + 36, y);
          sg.addColorStop(0, '#5a4d70'); sg.addColorStop(0.5, '#382e4a'); sg.addColorStop(1, '#1d162a');
          ctx.strokeStyle = sg; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.roundRect(x - 31, y - 90, 62, 84, [31, 31, 0, 0]); ctx.stroke();
          ctx.strokeStyle = '#0e0716'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(x - 36, y - 95, 72, 89, [36, 36, 0, 0]); ctx.stroke();
          ctx.beginPath(); ctx.roundRect(x - 26, y - 85, 52, 79, [26, 26, 0, 0]); ctx.stroke();
          // Radial masonry joint cuts along arch & horizontal jamb courses
          ctx.strokeStyle = 'rgba(10, 5, 18, 0.85)'; ctx.lineWidth = 1.5;
          for (let k = 0; k <= 6; k++) {
            const a = Math.PI + (k / 6) * Math.PI;
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(a) * 26, y - 59 + Math.sin(a) * 26);
            ctx.lineTo(x + Math.cos(a) * 36, y - 59 + Math.sin(a) * 36);
            ctx.stroke();
          }
          for (let jy = y - 54; jy < y - 10; jy += 16) {
            ctx.beginPath();
            ctx.moveTo(x - 36, jy); ctx.lineTo(x - 26, jy);
            ctx.moveTo(x + 26, jy); ctx.lineTo(x + 36, jy);
            ctx.stroke();
          }
          // Carved trapezoidal keystone with glowing violet seal rune
          ctx.fillStyle = '#4c3e64'; ctx.strokeStyle = '#0e0716'; ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x - 9, y - 99); ctx.lineTo(x + 9, y - 99);
          ctx.lineTo(x + 6, y - 82); ctx.lineTo(x - 6, y - 82); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d498ff'; ctx.font = '900 10px serif'; ctx.textAlign = 'center';
          ctx.fillText('冥', x, y - 87);
          // Twin hanging rusted iron chains inside upper arch corners + flickering ghostly blue brazier wisps!
          ctx.strokeStyle = '#6c627e'; ctx.lineWidth = 1.8;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(x + side * 16, y - 78);
            ctx.quadraticCurveTo(x + side * 16 + sw * 0.6, y - 64, x + side * 15 + sw, y - 52);
            ctx.stroke();
            // Miniature flanking soul-fire candles on stone pillars
            const fx = x + side * 36, fy = y - 36;
            ctx.fillStyle = '#241b30'; ctx.fillRect(fx - 3, fy, 6, 12);
            ctx.fillStyle = '#78e6ff'; ctx.beginPath(); ctx.arc(fx, fy - 3 - Math.sin(time * 8 + side) * 1.2, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(fx, fy - 3, 1.4, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          // Soft Luminous East/West Transition Light Veil
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const gx1 = d.dir === 'right' ? x - 44 : x + 44;
          const eg = ctx.createLinearGradient(gx1, 0, x, 0);
          eg.addColorStop(0, 'rgba(255, 214, 134, 0)');
          eg.addColorStop(1, 'rgba(255, 214, 134, ' + (0.28 * pulse) + ')');
          ctx.fillStyle = eg; ctx.fillRect(Math.min(gx1, x), y - 168, 44, 168);
          ctx.restore();
          ctx.fillStyle = 'rgba(255, 228, 152, ' + (0.72 * pulse) + ')';
          ctx.font = '900 18px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(d.dir === 'right' ? '»' : '«', x + (d.dir === 'right' ? -10 : 10), y - 64);
          // Visual Blood-Moon / Dragon-Seal Chains across Boss Gateway
          if ((d.toRoom === 'r10_boss' || d.toRoom === 'd8_brotherboss') && this.sealsBroken < 2) {
            const isD = d.toRoom === 'd8_brotherboss';
            const leftChains = 2 - this.sealsBroken;
            ctx.save();
            for (let c = 0; c < leftChains; c++) {
              const y1 = y - 142 + c * 42, y2 = y - 36 - c * 28;
              ctx.strokeStyle = '#18050c'; ctx.lineWidth = 5.5;
              ctx.beginPath(); ctx.moveTo(x - 36, y1); ctx.lineTo(x + 4, y2); ctx.stroke();
              ctx.strokeStyle = isD ? '#c468ff' : '#ff385c'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 4]); ctx.stroke(); ctx.setLineDash([]);
            }
            ctx.fillStyle = isD ? '#1c0a34' : '#240712'; ctx.strokeStyle = isD ? '#c468ff' : '#ff4d6a'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.roundRect(x - 30, y - 104, 24, 26, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffe38a'; ctx.font = '900 12px serif'; ctx.textAlign = 'center';
            ctx.fillText(isD ? '龙' : '印', x - 18, y - 87);
            ctx.restore();
          }
        }
        // 门牌防遮怪与右上角小地图避让：仅近身展开完整 F·提示；非近身上/下门显示精简徽标
        const vb = this.hooks.getViewBounds ? this.hooks.getViewBounds() : null;
        const hitsMinimap = (wx, wy, padX = 24) => {
          if (!vb || !vb.W) return false;
          const sx = (wx - vb.camX) * vb.zoom + vb.W * 0.5;
          const sy = (wy - vb.camY) * vb.zoom + vb.H * 0.5;
          return (sx + padX > vb.W - 232 && sy - 16 < 118);
        };
        if (near) {
          const hasEnemyNear = this.enemies.some((en) => !en.dead && Math.abs(en.x - x) < 92 && Math.abs(en.y - y) < 110);
          let ly = y - (hasEnemyNear ? 156 : 132);
          ctx.font = '800 10.5px system-ui, sans-serif';
          const lbl = (d.autoEdge ? '' : 'F · ') + d.label;
          const tw = Math.max(106, Math.ceil(ctx.measureText(lbl).width) + 20);
          if (hitsMinimap(x, ly, tw * 0.5)) ly = y - 38;
          let drawX = x;
          if (vb && vb.W) {
            const sx = (x - vb.camX) * vb.zoom + vb.W * 0.5;
            const maxRight = hitsMinimap(x, ly, tw * 0.5) ? (vb.W - 236) : (vb.W - 12);
            const sxClamped = Math.max(tw * 0.5 * vb.zoom + 12, Math.min(maxRight - tw * 0.5 * vb.zoom, sx));
            drawX = (sxClamped - vb.W * 0.5) / vb.zoom + vb.camX;
          }
          ctx.fillStyle = 'rgba(12, 5, 18, 0.92)';
          ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(drawX - tw * 0.5, ly - 14, tw, 21, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe38a'; ctx.textAlign = 'center';
          ctx.fillText(lbl, drawX, ly);
        } else if (d.dir === 'up' || d.dir === 'down') {
          let badgeY = y - 122;
          if (hitsMinimap(x, badgeY, 20)) badgeY = y - 34;
          if (!hitsMinimap(x, badgeY, 20)) {
            ctx.fillStyle = 'rgba(14, 6, 24, 0.78)';
            ctx.strokeStyle = 'rgba(255, 214, 134, 0.50)'; ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.roundRect(x - 16, badgeY, 32, 18, 5); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffe38a'; ctx.font = '850 11px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(d.dir === 'up' ? '↑门' : '↓门', x, badgeY + 13);
          }
        }
        ctx.restore();
      }
    }

    _drawInteractable(ctx, it, time) {
      // AAA Hand-Crafted Edo Temple Props: Mossy Stone Lotus Tsukubai, Crimson Seal Altar, Ornate Lacquer Chests & Silk Scrolls!
      const x = Math.round(it.x), y = Math.round(it.y);
      const bob = Math.sin(time * 3.8 + x) * 3;
      ctx.save();
      ctx.fillStyle = 'rgba(4, 2, 10, 0.52)';
      ctx.beginPath(); ctx.ellipse(x, y + 1, 36, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#12060c'; ctx.lineWidth = 1.5;

      if (it.kind === 'spring') {
        // AAA Mossy Carved Stone Lotus Tsukubai Spring (古苔莲华手水舍) with Curved Bamboo Shishi-Odoshi Spout & Floating Lotus!
        // Stepped carved river-stone pedestal base
        ctx.fillStyle = '#2d2638';
        ctx.beginPath(); ctx.roundRect(x - 34, y - 7, 68, 7, 3); ctx.fill(); ctx.stroke();
        // Curved aged jade-bamboo fountain stand & spout with node rings & hemp twine
        const bmG = ctx.createLinearGradient(x + 18, 0, x + 28, 0);
        bmG.addColorStop(0, '#2a4228'); bmG.addColorStop(0.5, '#547c46'); bmG.addColorStop(1, '#1e301c');
        ctx.fillStyle = bmG;
        ctx.fillRect(x + 19, y - 56, 8, 50); ctx.strokeRect(x + 19, y - 56, 8, 50);
        // Bamboo node segments
        ctx.fillStyle = '#82a868';
        ctx.fillRect(x + 18, y - 42, 10, 2.2); ctx.fillRect(x + 18, y - 24, 10, 2.2);
        // Angled pouring bamboo chute + hemp lashing
        ctx.save();
        ctx.translate(x + 22, y - 48); ctx.rotate(-0.18);
        ctx.fillStyle = '#5c844c';
        ctx.beginPath(); ctx.roundRect(-22, -3.5, 28, 7, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#a8844c'; ctx.fillRect(-3, -4.5, 6, 9); ctx.strokeRect(-3, -4.5, 6, 9);
        ctx.restore();

        // Sculpted stone lotus basin body with carved petals & lush green moss tufts
        const sg = ctx.createLinearGradient(x - 30, y - 30, x + 24, y - 6);
        sg.addColorStop(0, '#6a5d7c'); sg.addColorStop(0.5, '#3b324a'); sg.addColorStop(1, '#1b1526');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(x - 28, y - 26); ctx.lineTo(x + 22, y - 26);
        ctx.quadraticCurveTo(x + 22, y - 10, x + 14, y - 6);
        ctx.lineTo(x - 20, y - 6);
        ctx.quadraticCurveTo(x - 28, y - 10, x - 28, y - 26);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Carved stone lotus petal relief arches along basin flank
        ctx.strokeStyle = 'rgba(218, 206, 240, 0.24)'; ctx.lineWidth = 1.2;
        for (const ox of [-16, -3, 10]) {
          ctx.beginPath(); ctx.arc(x + ox, y - 12, 7, Math.PI, 0); ctx.stroke();
        }
        // Heavy carved stone lip & velvety moss clusters
        ctx.strokeStyle = '#12060c'; ctx.lineWidth = 1.5;
        ctx.fillStyle = '#75688a';
        ctx.beginPath(); ctx.roundRect(x - 31, y - 31, 56, 7, 3.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3d6e44';
        ctx.beginPath(); ctx.ellipse(x - 22, y - 28, 7, 3.2, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 15, y - 10, 6, 3.0, 0.15, 0, Math.PI * 2); ctx.fill();

        if (!it.used) {
          // Soft healing turquoise aura + sparkling waterfall arc + rippling lotus surface!
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const aura = ctx.createRadialGradient(x - 3, y - 32, 4, x - 3, y - 32, 46);
          aura.addColorStop(0, 'rgba(138, 255, 238, 0.56)');
          aura.addColorStop(0.55, 'rgba(64, 218, 204, 0.22)');
          aura.addColorStop(1, 'rgba(42, 180, 190, 0)');
          ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(x - 3, y - 32, 46, 0, Math.PI * 2); ctx.fill();

          // Pouring translucent spring water stream
          ctx.strokeStyle = 'rgba(168, 255, 255, 0.88)'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(x + 2, y - 43); ctx.quadraticCurveTo(x - 2, y - 36, x - 2, y - 28); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();

          // Shimmering basin water surface + concentric splash ripple
          const wg = ctx.createRadialGradient(x - 3, y - 29, 2, x - 3, y - 29, 24);
          wg.addColorStop(0, '#e8ffff'); wg.addColorStop(0.55, '#4ee8d4'); wg.addColorStop(1, 'rgba(48, 210, 200, 0)');
          ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(x - 3, y - 29, 23, 5.5, 0, 0, Math.PI * 2); ctx.fill();
          const ripR = 4 + ((time * 18) % 14);
          ctx.strokeStyle = 'rgba(220, 255, 255, ' + (1 - ripR / 18).toFixed(2) + ')'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(x - 2, y - 29, ripR, ripR * 0.24, 0, 0, Math.PI * 2); ctx.stroke();

          // Rising jade-cyan healing spirit motes
          for (let k = 0; k < 5; k++) {
            const my = y - 34 - ((time * 28 + k * 12) % 48);
            const mx = x - 16 + k * 7.5 + Math.sin(time * 3.2 + k) * 4;
            ctx.fillStyle = k % 2 === 0 ? '#a8ffe0' : '#7ef0ff';
            ctx.beginPath(); ctx.arc(mx, my, 2.0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();

          // Delicate floating pink-white lotus blossom resting on the basin water!
          const lx = x - 13 + Math.sin(time * 2.2) * 1.5, ly = y - 30.5;
          ctx.fillStyle = '#387a4e'; ctx.beginPath(); ctx.ellipse(lx, ly + 1.5, 6.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff98b6';
          ctx.beginPath(); ctx.ellipse(lx - 3, ly - 1, 3.2, 1.8, -0.4, 0, Math.PI * 2); ctx.ellipse(lx + 3, ly - 1, 3.2, 1.8, 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe8f0';
          ctx.beginPath(); ctx.ellipse(lx, ly - 2.2, 2.4, 3.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe072'; ctx.beginPath(); ctx.arc(lx, ly - 1.5, 1.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (it.kind === 'sealAltar') {
        // Grand 3-Tier Carved Crimson-Moon Shrine Altar with Floating Rotating Blood-Jade Wheel!
        ctx.fillStyle = '#24182a'; ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(x - 32, y - 8, 64, 8, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#36223a'; ctx.beginPath(); ctx.roundRect(x - 24, y - 16, 48, 8, 2); ctx.fill(); ctx.stroke();
        // Twin flanking candle lanterns
        for (const cx of [-22, 22]) {
          ctx.fillStyle = '#261420'; ctx.fillRect(x + cx - 3, y - 28, 6, 12);
          ctx.fillStyle = it.used ? '#524456' : '#ffe492'; ctx.beginPath(); ctx.arc(x + cx, y - 31, 3, 0, Math.PI * 2); ctx.fill();
        }
        // Central lacquered shrine pillar
        const pg = ctx.createLinearGradient(x - 14, y - 72, x + 14, y - 16);
        pg.addColorStop(0, '#7c1628'); pg.addColorStop(0.5, '#460c1a'); pg.addColorStop(1, '#1e060e');
        ctx.fillStyle = pg; ctx.fillRect(x - 13, y - 66, 26, 50); ctx.strokeRect(x - 13, y - 66, 26, 50);
        ctx.fillStyle = '#dfa848'; ctx.fillRect(x - 16, y - 68, 32, 4);
        if (!it.used) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          // Vertical blood-moon light column
          const cg = ctx.createLinearGradient(x, y - 220, x, y - 40);
          cg.addColorStop(0, 'rgba(255, 42, 78, 0)'); cg.addColorStop(1, 'rgba(255, 58, 88, 0.34)');
          ctx.fillStyle = cg; ctx.fillRect(x - 22, y - 220, 44, 180);
          const ag = ctx.createRadialGradient(x, y - 86 + bob, 4, x, y - 86 + bob, 44);
          ag.addColorStop(0, 'rgba(255, 84, 108, 0.88)'); ag.addColorStop(1, 'rgba(255, 24, 52, 0)');
          ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(x, y - 86 + bob, 44, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          // Floating spinning sacred crimson seal wheel!
          ctx.save(); ctx.translate(x, y - 86 + bob); ctx.rotate(time * 1.4);
          ctx.strokeStyle = '#ff4264'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
          for (let k = 0; k < 3; k++) {
            const a = (k * Math.PI * 2) / 3;
            ctx.fillStyle = '#ffe38a'; ctx.beginPath(); ctx.arc(Math.cos(a) * 14, Math.sin(a) * 14, 3.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
          ctx.fillStyle = '#ffe38a'; ctx.font = '900 15px serif'; ctx.textAlign = 'center';
          ctx.fillText('印', x, y - 36);
        } else {
          ctx.fillStyle = '#68586e'; ctx.font = '900 14px serif'; ctx.textAlign = 'center';
          ctx.fillText('破', x, y - 36);
        }
      } else if (it.kind === 'relicShrine') {
        // Grand Glowing Crimson-Gold Starter Build Relic Shrine (开局红月流派神龛)!
        const sg = ctx.createLinearGradient(x - 24, y - 54, x + 24, y);
        sg.addColorStop(0, '#5a2232'); sg.addColorStop(1, '#1a0a14');
        ctx.fillStyle = sg; ctx.strokeStyle = '#0e040c'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(x - 26, y - 10, 52, 10, 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(x - 16, y - 44, 32, 34); ctx.strokeRect(x - 16, y - 44, 32, 34);
        ctx.fillStyle = '#e8b654'; ctx.fillRect(x - 22, y - 48, 44, 5); ctx.strokeRect(x - 22, y - 48, 44, 5);
        if (!it.used) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const beam = ctx.createLinearGradient(x, y - 180, x, y - 44);
          beam.addColorStop(0, 'rgba(255, 224, 134, 0)'); beam.addColorStop(1, 'rgba(255, 198, 92, 0.32)');
          ctx.fillStyle = beam; ctx.fillRect(x - 18, y - 180, 36, 136);
          const og = ctx.createRadialGradient(x, y - 68 + bob, 2, x, y - 68 + bob, 26);
          og.addColorStop(0, '#fff9de'); og.addColorStop(0.45, '#ff4d6a'); og.addColorStop(1, 'rgba(255, 36, 72, 0)');
          ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, y - 68 + bob, 26, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#ffe38a'; ctx.font = '900 14px serif'; ctx.textAlign = 'center';
          ctx.fillText('魂', x, y - 63 + bob);
        }
      } else if (it.kind === 'challengeAltar') {
        // AAA Blood-Moon War Trial Monolith (血月死斗试炼碑 — 交叉太刀浮雕 + 燃烧战纹 + 地阵!)
        if (!it.used) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const flr = ctx.createRadialGradient(x, y - 2, 4, x, y - 2, 52);
          flr.addColorStop(0, 'rgba(255, 42, 78, 0.45)'); flr.addColorStop(1, 'rgba(255, 24, 52, 0)');
          ctx.fillStyle = flr; ctx.beginPath(); ctx.ellipse(x, y - 2, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // Stepped stone war plinth & twin crossed iron katana silhouettes behind monolith
        ctx.strokeStyle = '#0c040a'; ctx.lineWidth = 1.8;
        ctx.fillStyle = '#2d2236';
        ctx.beginPath(); ctx.roundRect(x - 32, y - 9, 64, 9, 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = it.used ? '#544a62' : '#c8b8d6'; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(x - 24, y - 64); ctx.lineTo(x + 24, y - 16);
        ctx.moveTo(x + 24, y - 64); ctx.lineTo(x - 24, y - 16);
        ctx.stroke();
        ctx.strokeStyle = '#e6b250'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x - 21, y - 58); ctx.lineTo(x - 15, y - 64);
        ctx.moveTo(x + 21, y - 58); ctx.lineTo(x + 15, y - 64);
        ctx.stroke();
        // Carved jagged obsidian war stele
        const cg = ctx.createLinearGradient(x - 22, y - 88, x + 22, y);
        cg.addColorStop(0, it.used ? '#34293d' : '#6e162a'); cg.addColorStop(0.55, it.used ? '#221a2a' : '#3a0b1a'); cg.addColorStop(1, '#12050e');
        ctx.fillStyle = cg; ctx.strokeStyle = '#0c040a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(x - 18, y - 9); ctx.lineTo(x - 14, y - 74); ctx.lineTo(x, y - 90); ctx.lineTo(x + 14, y - 74); ctx.lineTo(x + 18, y - 9); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = it.used ? 'rgba(138, 124, 152, 0.35)' : 'rgba(255, 198, 108, 0.55)'; ctx.lineWidth = 1.2;
        ctx.strokeRect(x - 10, y - 66, 20, 48);
        if (!it.used) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const bg = ctx.createRadialGradient(x, y - 54 + bob, 4, x, y - 54 + bob, 46);
          bg.addColorStop(0, 'rgba(255, 58, 92, 0.82)'); bg.addColorStop(1, 'rgba(255, 36, 72, 0)');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y - 54 + bob, 46, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#ffe38a'; ctx.font = '900 18px serif'; ctx.textAlign = 'center';
          ctx.fillText('战', x, y - 40);
        } else {
          ctx.fillStyle = '#6c5c74'; ctx.font = '900 15px serif'; ctx.textAlign = 'center';
          ctx.fillText('胜', x, y - 40);
        }
      } else if (it.kind === 'timedVault') {
        // Dead Cells Timed Speedrun Golden Hourglass Vault Gate!
        const openNow = !it.used && this.runTime <= (it.limitSec || 150);
        const sg = ctx.createLinearGradient(x - 28, y - 92, x + 28, y);
        sg.addColorStop(0, openNow ? '#5a3b20' : '#2a2232'); sg.addColorStop(1, '#120a18');
        ctx.fillStyle = sg; ctx.strokeStyle = '#0c050e'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.roundRect(x - 28, y - 88, 56, 88, [26, 26, 0, 0]); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = openNow ? '#f2c256' : '#584c66'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(x - 23, y - 82, 46, 82, [21, 21, 0, 0]); ctx.stroke();
        if (openNow) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const vg = ctx.createRadialGradient(x, y - 44, 4, x, y - 44, 40);
          vg.addColorStop(0, 'rgba(255, 228, 126, 0.72)'); vg.addColorStop(1, 'rgba(255, 168, 42, 0)');
          ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(x, y - 44, 40, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = openNow ? '#ffe38a' : '#7e708c';
        ctx.font = '900 18px serif'; ctx.textAlign = 'center';
        ctx.fillText(it.used ? '启' : (openNow ? '速' : '封'), x, y - 38);
      } else if (it.kind === 'restBench') {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const rg = ctx.createRadialGradient(x - 34, y - 38, 4, x - 34, y - 38, 64);
        rg.addColorStop(0, 'rgba(255, 218, 138, 0.44)'); rg.addColorStop(1, 'rgba(255, 138, 72, 0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x - 34, y - 38, 64, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#120814'; ctx.lineWidth = 1.4;
        ctx.fillStyle = '#4c445c';
        ctx.fillRect(x - 42, y - 7, 16, 7); ctx.strokeRect(x - 42, y - 7, 16, 7);
        ctx.fillRect(x - 37, y - 32, 6, 25); ctx.strokeRect(x - 37, y - 32, 6, 25);
        ctx.fillRect(x - 42, y - 46, 16, 14); ctx.strokeRect(x - 42, y - 46, 16, 14);
        ctx.fillStyle = '#ffe8a8'; ctx.fillRect(x - 38, y - 43, 8, 8);
        ctx.fillStyle = '#383046';
        ctx.beginPath(); ctx.moveTo(x - 48, y - 45); ctx.quadraticCurveTo(x - 34, y - 57, x - 20, y - 45); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3c324a';
        ctx.fillRect(x - 18, y - 16, 9, 16); ctx.strokeRect(x - 18, y - 16, 9, 16);
        ctx.fillRect(x + 15, y - 16, 9, 16); ctx.strokeRect(x + 15, y - 16, 9, 16);
        const bg = ctx.createLinearGradient(x - 26, y - 24, x + 32, y - 14);
        bg.addColorStop(0, '#6e4e58'); bg.addColorStop(0.5, '#4c384e'); bg.addColorStop(1, '#2d2034');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.roundRect(x - 24, y - 23, 56, 8, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9e1c34'; ctx.beginPath(); ctx.roundRect(x - 16, y - 26, 30, 4, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6ec8b4'; ctx.beginPath(); ctx.roundRect(x + 18, y - 30, 8, 7, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff98b6'; ctx.beginPath(); ctx.arc(x + 22, y - 31, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3e6e48'; ctx.beginPath(); ctx.ellipse(x - 18, y - 15, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (it.kind === 'forgeAnvil') {
        // AAA Dark-Edo Master Blacksmith Forge Hearth & Glowing Katana Anvil (朱汐锻刀炉 — 炭火熔炉 + 铁砧赤刃 + 淬火木桶!)
        const flk = Math.sin(time * 14 + x) * 2.5;
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const fg = ctx.createRadialGradient(x - 10, y - 34, 6, x - 10, y - 34, 76);
        fg.addColorStop(0, 'rgba(255, 142, 48, 0.55)'); fg.addColorStop(0.55, 'rgba(255, 68, 28, 0.22)'); fg.addColorStop(1, 'rgba(255, 42, 18, 0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x - 10, y - 34, 76, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#10050c'; ctx.lineWidth = 1.6;
        ctx.fillStyle = '#362c42';
        ctx.beginPath(); ctx.roundRect(x - 42, y - 46, 36, 46, [6, 6, 0, 0]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#180a10';
        ctx.beginPath(); ctx.roundRect(x - 36, y - 34, 24, 22, [10, 10, 2, 2]); ctx.fill();
        ctx.fillStyle = '#ff5424';
        ctx.beginPath(); ctx.ellipse(x - 24, y - 15, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe282';
        ctx.beginPath();
        ctx.moveTo(x - 31, y - 16); ctx.lineTo(x - 27, y - 28 + flk); ctx.lineTo(x - 24, y - 22);
        ctx.lineTo(x - 21 + flk * 0.3, y - 32 - flk); ctx.lineTo(x - 17, y - 16); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 4; k++) {
          const ep = (time * 0.9 + k * 0.25) % 1;
          ctx.fillStyle = k % 2 === 0 ? '#ffe38a' : '#ff6428';
          ctx.beginPath(); ctx.arc(x - 24 + Math.sin(time * 5 + k * 2) * 12, y - 34 - ep * 42, 1.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#4e281e'; ctx.fillRect(x + 4, y - 18, 24, 18); ctx.strokeRect(x + 4, y - 18, 24, 18);
        ctx.fillStyle = '#3c344a';
        ctx.beginPath();
        ctx.moveTo(x - 2, y - 30); ctx.lineTo(x + 36, y - 30); ctx.lineTo(x + 28, y - 24);
        ctx.lineTo(x + 26, y - 18); ctx.lineTo(x + 6, y - 18); ctx.lineTo(x + 8, y - 24);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff6832'; ctx.fillRect(x + 2, y - 34, 28, 3.8);
        ctx.fillStyle = '#fff3b8'; ctx.fillRect(x + 6, y - 33.5, 20, 1.8);
        ctx.fillStyle = '#5a3022'; ctx.fillRect(x + 34, y - 18, 16, 18); ctx.strokeRect(x + 34, y - 18, 16, 18);
        ctx.fillStyle = '#c49244'; ctx.fillRect(x + 34, y - 14, 16, 2.5); ctx.fillRect(x + 34, y - 6, 16, 2.5);
        ctx.fillStyle = '#63f5ff'; ctx.fillRect(x + 36, y - 19, 12, 2.5);
        ctx.fillStyle = '#ffe38a'; ctx.font = '900 12px serif'; ctx.textAlign = 'center';
        ctx.fillText('锻', x - 24, y - 52);
      } else if (it.kind === 'foxGambler') {
        // AAA Roguelike Event Prop: Kitsune Blood Dice Gambling Shrine (妖狐血赌坊 — 摇骰妖狐 + 朱漆赌桌 + 红烛赌灯!)
        const shakeCup = !it.used ? Math.sin(time * 16) * 2.2 : 0;
        if (!it.used) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const fg = ctx.createRadialGradient(x, y - 42, 6, x, y - 42, 66);
          fg.addColorStop(0, 'rgba(255, 206, 108, 0.42)'); fg.addColorStop(0.6, 'rgba(210, 62, 128, 0.16)'); fg.addColorStop(1, 'rgba(255, 42, 78, 0)');
          ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x, y - 42, 66, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // Seated Kitsune Fox Dealer silhouette behind lacquered dice table
        ctx.fillStyle = it.used ? '#2e2436' : '#581228'; ctx.strokeStyle = '#12050c'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x - 20, y - 24); ctx.quadraticCurveTo(x - 16, y - 50, x - 6, y - 54); ctx.lineTo(x + 6, y - 54); ctx.quadraticCurveTo(x + 16, y - 50, x + 20, y - 24); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Porcelain Fox Mask with tall crimson-tipped ears & sly golden eyes
        ctx.fillStyle = it.used ? '#8a7e8e' : '#f8ecd6';
        ctx.beginPath();
        ctx.moveTo(x - 8, y - 62); ctx.lineTo(x - 10, y - 76); ctx.lineTo(x - 3, y - 67);
        ctx.lineTo(x + 3, y - 67); ctx.lineTo(x + 10, y - 76); ctx.lineTo(x + 8, y - 62);
        ctx.quadraticCurveTo(x + 8, y - 52, x, y - 50); ctx.quadraticCurveTo(x - 8, y - 52, x - 8, y - 62);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        if (!it.used) {
          ctx.fillStyle = '#d81e3c'; ctx.fillRect(x - 7, y - 72, 2.2, 4); ctx.fillRect(x + 4.8, y - 72, 2.2, 4);
          ctx.fillStyle = '#ffd24c'; ctx.fillRect(x - 5.5, y - 61, 3.2, 2); ctx.fillRect(x + 2.3, y - 61, 3.2, 2);
        }
        // Lacquered Gambling Low Table (Chabudai) + Shaking Black-Gold Dice Cup + Pair of Ivory Dice!
        const tg = ctx.createLinearGradient(x - 34, y - 28, x + 34, y);
        tg.addColorStop(0, '#78182c'); tg.addColorStop(0.55, '#460c1a'); tg.addColorStop(1, '#1e060e');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.roundRect(x - 34, y - 24, 68, 12, 3); ctx.fill(); ctx.stroke();
        ctx.fillRect(x - 28, y - 12, 7, 12); ctx.strokeRect(x - 28, y - 12, 7, 12);
        ctx.fillRect(x + 21, y - 12, 7, 12); ctx.strokeRect(x + 21, y - 12, 7, 12);
        ctx.fillStyle = '#e8b654'; ctx.fillRect(x - 32, y - 24, 64, 2.2);
        // Shaking lacquer dice cup + twin ivory dice
        ctx.save(); ctx.translate(x - 10 + shakeCup, y - 34); ctx.rotate(shakeCup * 0.08);
        ctx.fillStyle = '#1c0c18'; ctx.beginPath(); ctx.roundRect(-6, -8, 12, 16, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8b654'; ctx.fillRect(-6, -3, 12, 2.5);
        ctx.restore();
        ctx.fillStyle = '#fff5e4';
        ctx.fillRect(x + 6, y - 31, 7, 7); ctx.strokeRect(x + 6, y - 31, 7, 7);
        ctx.fillRect(x + 15, y - 30, 6, 6); ctx.strokeRect(x + 15, y - 30, 6, 6);
        ctx.fillStyle = '#d81c38'; ctx.beginPath(); ctx.arc(x + 9.5, y - 27.5, 1.5, 0, Math.PI * 2); ctx.fill();
        // Hanging mini crimson lantern「赌」
        ctx.fillStyle = it.used ? '#463848' : '#d82242';
        ctx.beginPath(); ctx.ellipse(x + 30, y - 54, 7, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe38a'; ctx.font = '900 9.5px serif'; ctx.textAlign = 'center';
        ctx.fillText('赌', x + 30, y - 51);
      } else if (it.kind === 'bloodAltar') {
        // AAA Roguelike Event Prop: Demon Blood-Moon Chalice Altar (绯月恶魔血杯 — 漆黑石座 + 翻涌血泉 + 血月弯印!)
        if (!it.used) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const bg = ctx.createRadialGradient(x, y - 52, 5, x, y - 52, 62);
          bg.addColorStop(0, 'rgba(255, 42, 78, 0.72)'); bg.addColorStop(0.55, 'rgba(176, 20, 62, 0.25)'); bg.addColorStop(1, 'rgba(120, 10, 42, 0)');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y - 52, 62, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // Stepped obsidian altar base + sculpted serpent-entwined chalice stem
        ctx.fillStyle = '#24182c'; ctx.strokeStyle = '#0c040e'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(x - 30, y - 9, 60, 9, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#382644';
        ctx.beginPath(); ctx.moveTo(x - 16, y - 9); ctx.lineTo(x - 7, y - 40); ctx.lineTo(x + 7, y - 40); ctx.lineTo(x + 16, y - 9); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Ornate wide stone blood chalice bowl
        ctx.fillStyle = '#2c1c36';
        ctx.beginPath(); ctx.moveTo(x - 24, y - 56); ctx.lineTo(x + 24, y - 56); ctx.quadraticCurveTo(x + 18, y - 38, x, y - 38); ctx.quadraticCurveTo(x - 18, y - 38, x - 24, y - 56); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d9a446'; ctx.fillRect(x - 25, y - 58, 50, 3);
        if (!it.used) {
          // Boiling glowing crimson demon blood surface + floating crescent blood-moon sigil!
          ctx.fillStyle = '#ff264c'; ctx.beginPath(); ctx.ellipse(x, y - 56, 21, 5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe38a';
          const my = y - 78 + bob;
          ctx.beginPath(); ctx.arc(x, my, 10, 0.3, Math.PI * 1.7); ctx.arc(x + 4, my - 1, 8, Math.PI * 1.65, 0.35, true); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ff2b52'; ctx.font = '900 11px serif'; ctx.textAlign = 'center';
          ctx.fillText('契', x, y - 20);
        }
      } else if (it.kind === 'duelEvent') {
        // AAA Roguelike Event Prop: Wandering Ronin Spirit Sword Mound (浪人残魂双神碑 — 断刃石冢 + 蓝金剑魂!)
        if (!it.used) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const dg = ctx.createRadialGradient(x, y - 56 + bob, 4, x, y - 56 + bob, 58);
          dg.addColorStop(0, 'rgba(136, 238, 255, 0.58)'); dg.addColorStop(0.55, 'rgba(255, 198, 112, 0.22)'); dg.addColorStop(1, 'rgba(72, 160, 255, 0)');
          ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(x, y - 56 + bob, 58, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // Weathered river-stone samurai cairn mound
        ctx.fillStyle = '#40384e'; ctx.strokeStyle = '#100816'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(x, y - 7, 28, 10, 0, Math.PI, 0); ctx.lineTo(x + 28, y); ctx.lineTo(x - 28, y); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#564c68'; ctx.beginPath(); ctx.ellipse(x - 9, y - 10, 11, 6, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x + 11, y - 9, 10, 5.5, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Slanted ancient gleaming katana planted upright into the stone cairn + fluttering white prayer strip!
        ctx.save(); ctx.translate(x, y - 14); ctx.rotate(0.14);
        ctx.fillStyle = '#dfe8f8'; ctx.fillRect(-2.5, -50, 5, 50); ctx.strokeRect(-2.5, -50, 5, 50);
        ctx.fillStyle = '#e8b654'; ctx.fillRect(-9, -52, 18, 4); ctx.strokeRect(-9, -52, 18, 4);
        ctx.fillStyle = '#781428'; ctx.fillRect(-3.2, -70, 6.4, 18); ctx.strokeRect(-3.2, -70, 6.4, 18);
        if (!it.used) {
          const sw = Math.sin(time * 4.2 + x) * 5;
          ctx.strokeStyle = '#a8f2ff'; ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(3, -52); ctx.quadraticCurveTo(16 + sw, -46, 22 + sw * 1.4, -34); ctx.stroke();
        }
        ctx.restore();
        if (!it.used) {
          ctx.fillStyle = '#9ef4ff'; ctx.font = '900 12px serif'; ctx.textAlign = 'center';
          ctx.fillText('魂', x, y - 88 + bob);
        }
      } else if (it.kind === 'chest' || it.kind === 'cursedChest' || it.kind === 'mimicChest') {
        const isCursed = it.kind === 'cursedChest';
        const isMimic = it.kind === 'mimicChest';
        // Subtle periodic shudder + eerie violet breath slip on unopened Mimic Chests (classic Souls/Dead Cells tell!)
        const mimicShiver = (isMimic && !it.used && Math.sin(time * 2.6) > 0.84) ? Math.sin(time * 58) * 1.8 : 0;
        ctx.save();
        ctx.translate(mimicShiver, 0);
        // Carved Edo stone altar pad beneath treasure chest
        ctx.fillStyle = '#2d2438'; ctx.strokeStyle = '#10060e'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(x - 32, y - 6, 64, 6, 2); ctx.fill(); ctx.stroke();
        const cg = ctx.createLinearGradient(0, y - 44, 0, y - 6);
        cg.addColorStop(0, it.used ? '#3d2830' : (isCursed ? '#741eb2' : '#b81e3e'));
        cg.addColorStop(0.55, it.used ? '#291820' : (isCursed ? '#3c0b62' : '#6b0e22'));
        cg.addColorStop(1, '#1c060e');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.roundRect(x - 27, y - 30, 54, 24, 3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 28, y - 30); ctx.quadraticCurveTo(x, y - 47, x + 28, y - 30); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Ornate hammered brass / amethyst-steel chest bands & corner studs
        ctx.fillStyle = it.used ? '#5c4b3c' : (isCursed ? '#c478ff' : '#e6b250');
        ctx.fillRect(x - 21, y - 38, 5, 32); ctx.fillRect(x + 16, y - 38, 5, 32);
        ctx.fillRect(x - 28, y - 31, 56, 3.8);
        ctx.fillStyle = it.used ? '#44362c' : '#fff0b2';
        for (const sx of [-18.5, 18.5]) {
          ctx.fillRect(x + sx - 1, y - 24, 2, 2); ctx.fillRect(x + sx - 1, y - 13, 2, 2);
        }
        if (isCursed && !it.used) {
          ctx.strokeStyle = '#d482ff'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(x - 26, y - 36); ctx.lineTo(x + 26, y - 9); ctx.moveTo(x + 26, y - 36); ctx.lineTo(x - 26, y - 9); ctx.stroke();
          ctx.fillStyle = '#14041c'; ctx.beginPath(); ctx.ellipse(x, y - 26, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          const blink = Math.abs(Math.sin(time * 2.2)) > 0.12 ? 1 : 0.2;
          ctx.fillStyle = '#ff2850'; ctx.beginPath(); ctx.ellipse(x, y - 26, 6, 3.8 * blink, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff5e0'; ctx.fillRect(x - 0.8, y - 28.5, 1.6, 5.2 * blink);
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const gg = ctx.createRadialGradient(x, y - 28, 3, x, y - 28, 44);
          gg.addColorStop(0, 'rgba(198, 92, 255, 0.62)'); gg.addColorStop(1, 'rgba(120, 24, 210, 0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y - 28, 44, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = it.used ? '#4d3e34' : '#e6b250';
          ctx.beginPath(); ctx.roundRect(x - 7, y - 33, 14, 12, 2); ctx.fill(); ctx.stroke();
          // Faint telltale crimson eye-slit & purple vapor when Mimic shivers!
          if (isMimic && !it.used && Math.sin(time * 2.6) > 0.72) {
            ctx.fillStyle = '#ff2448'; ctx.fillRect(x - 14, y - 30.5, 4, 2); ctx.fillRect(x + 10, y - 30.5, 4, 2);
          }
          if (!it.used) {
            ctx.save(); ctx.globalCompositeOperation = 'screen';
            const gg = ctx.createRadialGradient(x, y - 28, 2, x, y - 28, 34);
            gg.addColorStop(0, isMimic ? 'rgba(255, 182, 138, 0.50)' : 'rgba(255, 228, 138, 0.52)');
            gg.addColorStop(1, 'rgba(255, 196, 80, 0)');
            ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y - 28, 34, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      } else {
        // AAA Carved Edo Stone Pedestal + Twin Incense Candles + Floating Unfurled Silk Scroll (和风秘卷祭坛)!
        const sg = ctx.createLinearGradient(x - 24, y - 40, x + 24, y);
        sg.addColorStop(0, '#605270'); sg.addColorStop(0.55, '#322740'); sg.addColorStop(1, '#160f20');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.roundRect(x - 26, y - 8, 52, 8, 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 16, y - 8); ctx.lineTo(x - 11, y - 36); ctx.lineTo(x + 11, y - 36); ctx.lineTo(x + 16, y - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Carved stone lotus relief lines on pedestal body
        ctx.strokeStyle = 'rgba(224, 210, 240, 0.22)'; ctx.lineWidth = 1.2;
        ctx.strokeRect(x - 7, y - 31, 14, 18);
        // Red-gold lacquer offering tray with upturned corners
        ctx.strokeStyle = '#12060c'; ctx.lineWidth = 1.5;
        ctx.fillStyle = '#941630';
        ctx.beginPath(); ctx.roundRect(x - 23, y - 42, 46, 7, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8b654'; ctx.fillRect(x - 23, y - 42, 46, 2.2);
        // Twin flanking miniature shrine candles
        for (const cx of [-21, 21]) {
          ctx.fillStyle = '#e6d8be'; ctx.fillRect(x + cx - 2, y - 16, 4, 8);
          if (!it.used) {
            ctx.fillStyle = '#ffe082'; ctx.beginPath(); ctx.arc(x + cx, y - 18.5 - Math.sin(time * 9 + cx) * 0.8, 2.4, 0, Math.PI * 2); ctx.fill();
          }
        }
        if (!it.used) {
          const sy = y - 62 + bob;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const beam = ctx.createLinearGradient(x, y - 140, x, y - 40);
          beam.addColorStop(0, 'rgba(255, 224, 132, 0)'); beam.addColorStop(1, 'rgba(255, 198, 92, 0.26)');
          ctx.fillStyle = beam; ctx.fillRect(x - 16, y - 140, 32, 100);
          const ag = ctx.createRadialGradient(x, sy, 2, x, sy, 32);
          ag.addColorStop(0, 'rgba(255, 228, 138, 0.65)'); ag.addColorStop(0.55, 'rgba(255, 68, 98, 0.28)'); ag.addColorStop(1, 'rgba(255, 42, 78, 0)');
          ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(x, sy, 32, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          // Detailed unrolled parchment silk scroll with gold-capped rollers & crimson brocade border
          ctx.fillStyle = '#f6e4be'; ctx.strokeStyle = '#38121a'; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.roundRect(x - 16, sy - 10, 32, 20, 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#b81a38'; ctx.fillRect(x - 16, sy - 10, 32, 3.4); ctx.fillRect(x - 16, sy + 6.6, 32, 3.4);
          ctx.fillStyle = '#52221a';
          ctx.fillRect(x - 19, sy - 12, 4.2, 24); ctx.strokeRect(x - 19, sy - 12, 4.2, 24);
          ctx.fillRect(x + 14.8, sy - 12, 4.2, 24); ctx.strokeRect(x + 14.8, sy - 12, 4.2, 24);
          ctx.fillStyle = '#e8b654';
          ctx.fillRect(x - 19, sy - 13, 4.2, 3); ctx.fillRect(x - 19, sy + 10, 4.2, 3);
          ctx.fillRect(x + 14.8, sy - 13, 4.2, 3); ctx.fillRect(x + 14.8, sy + 10, 4.2, 3);
          ctx.fillStyle = '#a8142e'; ctx.font = '900 10.5px serif'; ctx.textAlign = 'center';
          ctx.fillText('秘', x, sy + 3.8);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    drawWorldPrompts(ctx, time) {
      if (!this.active || !this.interactables || !this.interactables.length) return;
      const hero = this.hooks && this.hooks.hero;
      if (!hero) return;
      let best = null, bestD = Infinity;
      for (const it of this.interactables) {
        if (!it || it.used) continue;
        if (it.behindWall) {
          const w = this.secretWalls.find((s) => s.id === it.behindWall);
          if (w && w.alive) continue;
        }
        const dx = Math.abs(hero.x - it.x);
        const dy = Math.abs(hero.y - it.y);
        if (dx < 118 && dy < 115) {
          const d = dx + dy * 0.6;
          if (d < bestD) { bestD = d; best = it; }
        }
      }
      if (!best) return;
      const x = Math.round(best.x), y = Math.round(best.y);
      const bob = Math.sin(time * 3.8 + x) * 3;
      const lbl = 'F · ' + best.label;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.shadowBlur = 0;
      ctx.font = '800 11px system-ui, sans-serif';
      const tw = Math.max(116, Math.ceil(ctx.measureText(lbl).width) + 22);
      const py = y - 114 + bob;
      ctx.fillStyle = 'rgba(14, 5, 18, 0.94)';
      ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(x - tw * 0.5, py - 15, tw, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe38a'; ctx.textAlign = 'center';
      ctx.fillText(lbl, x, py - 0.5);
      ctx.restore();
    }

    _drawCrate(ctx, cr) {
      // Slatted Cedar Palace Supply Crate with Plank Grain & Hammered Iron Corner Rivets!
      const x = Math.round(cr.x), y = Math.round(cr.y);
      ctx.save();
      ctx.fillStyle = 'rgba(4, 2, 10, 0.48)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      const wg = ctx.createLinearGradient(x - 18, y - 36, x + 18, y);
      wg.addColorStop(0, '#784630'); wg.addColorStop(0.55, '#4c261b'); wg.addColorStop(1, '#241012');
      ctx.fillStyle = wg; ctx.strokeStyle = '#12060a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(x - 18, y - 36, 36, 36, 3); ctx.fill(); ctx.stroke();
      // Horizontal cedar plank lines & diagonal brace
      ctx.strokeStyle = '#2b1210'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 17, y - 24); ctx.lineTo(x + 17, y - 24);
      ctx.moveTo(x - 17, y - 12); ctx.lineTo(x + 17, y - 12);
      ctx.moveTo(x - 14, y - 32); ctx.lineTo(x + 14, y - 4);
      ctx.stroke();
      // Outer wooden frame & hammered brass corner brackets
      ctx.strokeStyle = '#8f583a'; ctx.lineWidth = 2.0;
      ctx.strokeRect(x - 15.5, y - 33.5, 31, 31);
      ctx.fillStyle = '#c49042';
      for (const [bx, by] of [[-17,-35],[12,-35],[-17,-6],[12,-6]]) ctx.fillRect(x + bx, y + by, 5, 5);
      ctx.restore();
    }

    _drawOilBrazier(ctx, br, time) {
      // Detailed Wrought-Iron Japanese Temple Fire Brazier (鉄篝火台 — replaces cartoon red ball!)
      const x = Math.round(br.x), y = Math.round(br.y);
      const flk = Math.sin(time * 13 + x) * 3.5;
      const flk2 = Math.cos(time * 17 + x * 0.5) * 2.8;
      ctx.save();
      // Warm ground firelight spill
      ctx.globalCompositeOperation = 'screen';
      const gl = ctx.createRadialGradient(x, y - 4, 4, x, y - 4, 62);
      gl.addColorStop(0, 'rgba(255, 118, 48, 0.28)'); gl.addColorStop(1, 'rgba(255, 62, 24, 0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(x, y - 2, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Curved wrought-iron tripod legs + cross brace
      ctx.strokeStyle = '#12080d'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 18, y); ctx.quadraticCurveTo(x - 10, y - 16, x - 9, y - 34);
      ctx.moveTo(x + 18, y); ctx.quadraticCurveTo(x + 10, y - 16, x + 9, y - 34);
      ctx.moveTo(x, y - 2); ctx.lineTo(x, y - 34);
      ctx.stroke();
      ctx.strokeStyle = '#3b2b38'; ctx.lineWidth = 2.0; ctx.stroke();

      // Hammered iron fire-basket bowl with glowing ember slats
      const bg = ctx.createLinearGradient(x - 20, y - 48, x + 20, y - 30);
      bg.addColorStop(0, '#463544'); bg.addColorStop(0.5, '#241824'); bg.addColorStop(1, '#120a14');
      ctx.fillStyle = bg; ctx.strokeStyle = '#0e060c'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 21, y - 46); ctx.lineTo(x + 21, y - 46);
      ctx.lineTo(x + 14, y - 31); ctx.lineTo(x - 14, y - 31);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Glowing magma coal lattice inside iron cage
      ctx.fillStyle = '#ff6a28';
      for (const ox of [-10, 0, 10]) ctx.fillRect(x + ox - 2.5, y - 42, 5, 6);
      ctx.fillStyle = '#c48f3e'; ctx.fillRect(x - 22, y - 48, 44, 3);

      // Multi-tongue painterly animated brazier flame!
      ctx.globalCompositeOperation = 'screen';
      const fg = ctx.createLinearGradient(x, y - 82, x, y - 44);
      fg.addColorStop(0, '#ffe89c'); fg.addColorStop(0.45, '#ff5824'); fg.addColorStop(1, '#a6102c');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 46);
      ctx.lineTo(x - 10, y - 62 + flk2); ctx.lineTo(x - 4, y - 55);
      ctx.lineTo(x + flk * 0.4, y - 78 - flk);
      ctx.lineTo(x + 6, y - 56); ctx.lineTo(x + 12, y - 64 - flk2);
      ctx.lineTo(x + 14, y - 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff9df';
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 46); ctx.lineTo(x + flk * 0.25, y - 64 - flk * 0.6); ctx.lineTo(x + 6, y - 46); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Calligraphic Muramasa / Nine Sols Sumi-Ink Enemy Slash Arc (matches Feiyue's blade VFX quality!)
    _drawEnemySlashArc(ctx, e, p) {
      const env = Math.pow(clamp(p, 0, 1), 0.72);
      if (env <= 0.04) return;
      const rx = e.boss ? 166 : (e.elite ? 132 : 90);
      const ry = e.boss ? 126 : (e.elite ? 94 : 62);
      const cy = e.moveKind === 'antiAir' ? -e.h * 0.82 : -e.h * 0.54;
      const a0 = e.moveKind === 'antiAir' ? -2.35 : -1.55;
      const a1 = e.moveKind === 'antiAir' ? -0.22 : 0.72;
      const tail = a0 + (a1 - a0) * (1 - p) * 0.55;
      const head = a1;

      const buildArc = (radScale, maxTh) => {
        const steps = 20;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const f = i / steps, a = tail + (head - tail) * f;
          const x = 14 + Math.cos(a) * rx * radScale, y = cy + Math.sin(a) * ry * radScale;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        for (let i = steps; i >= 0; i--) {
          const f = i / steps, a = tail + (head - tail) * f;
          const prof = Math.pow(f, 1.3) * Math.pow(1 - f, 0.45) * 2.55;
          const th = clamp(prof, 0, 1) * maxTh * env;
          ctx.lineTo(14 + Math.cos(a) * (rx * radScale - th * 1.1), cy + Math.sin(a) * (ry * radScale - th));
        }
        ctx.closePath();
      };

      ctx.save();
      // Archetype-tailored Sumi-Ink backing & blade color (Bamboo Ninja = Jade Poison, Bronze Golem = Molten Amber, Others = Crimson!)
      const inkCol = e.ninja ? '#0b3826' : (e.golem ? '#3d240b' : '#3b0514');
      const coreCol = e.ninja ? '#44e69a' : (e.golem ? '#f0a63a' : (e.boss ? '#ff3448' : '#e61c42'));
      ctx.globalAlpha = env * 0.78;
      ctx.fillStyle = inkCol;
      buildArc(1.03, e.boss ? 42 : (e.golem ? 34 : 28)); ctx.fill();

      // Blazing elemental core + razor white leading edge
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = env * 0.94;
      ctx.fillStyle = coreCol;
      buildArc(1.0, e.boss ? 24 : (e.golem ? 20 : 16)); ctx.fill();
      ctx.fillStyle = '#fff5e0';
      buildArc(1.0, e.boss ? 7.5 : 5.0); ctx.fill();
      ctx.restore();
    }

    // ==================== Commercial Dark-Edo Action HUD (Hades × Dead Cells × Sekiro) ====================
    drawOverlayHud(ctx, W, H) {
      if (!this.active) return;
      const room = this.currentRoom();
      const bc = this._curBcTier();
      const t = performance.now() * 0.001;
      const hpFrac = clamp(this.stats.hp / Math.max(1, this.stats.maxHp), 0, 1);
      const rallyFrac = clamp(this.stats.rallyHp / Math.max(1, this.stats.maxHp), 0, 1);
      const isLowHp = hpFrac <= 0.30;
      const isUnmatched = this.rankScore >= 175;

      // ---- 1) TOP-LEFT: Ornate Circular Feiyue Medallion + Slanted Katana-Blade HP Bar & Jade/Ruby Resources ----
      ctx.save();
      const cx = 42, cy = 42, r = 24;
      // Soft dark atmospheric backing behind top-left HUD (NO clunky box rectangle!)
      const bgFade = ctx.createLinearGradient(12, 16, 336, 16);
      bgFade.addColorStop(0, 'rgba(8, 3, 12, 0.72)');
      bgFade.addColorStop(0.75, 'rgba(8, 3, 12, 0.42)');
      bgFade.addColorStop(1, 'rgba(8, 3, 12, 0)');
      ctx.fillStyle = bgFade;
      ctx.beginPath(); ctx.roundRect(14, 16, 322, 54, 27); ctx.fill();

      // Slanted Katana-Edge HP Bar extending right from the Portrait Medallion
      const bx = 66, by = 24, bw = 236, bh = 15, slant = 9;
      const traceBladeBar = (x0, y0, w0, h0) => {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + w0, y0);
        ctx.lineTo(x0 + w0 - slant, y0 + h0);
        ctx.lineTo(x0, y0 + h0);
        ctx.closePath();
      };
      // Bar dark trough
      traceBladeBar(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(20, 7, 15, 0.92)';
      ctx.fill();
      // Clip rally & current HP cleanly inside slanted blade contour
      ctx.save();
      traceBladeBar(bx, by, bw, bh);
      ctx.clip();
      if (rallyFrac > 0) {
        ctx.fillStyle = '#ff9c38';
        ctx.fillRect(bx, by, bw * rallyFrac, bh);
      }
      if (hpFrac > 0) {
        const hg = ctx.createLinearGradient(bx, by, bx + bw * hpFrac, by);
        hg.addColorStop(0, '#9c0d28');
        hg.addColorStop(0.6, '#e62448');
        hg.addColorStop(1, '#ff6884');
        ctx.fillStyle = hg;
        ctx.fillRect(bx, by, bw * hpFrac, bh);
        // Subtle glossy upper katana bevel gleam
        ctx.fillStyle = 'rgba(255, 240, 232, 0.24)';
        ctx.fillRect(bx, by, bw * hpFrac, 4);
      }
      ctx.restore();
      // Ornate gold outer edge of slanted HP bar
      traceBladeBar(bx, by, bw, bh);
      ctx.strokeStyle = this.curseKillsLeft > 0 ? '#d46bff' : (this.parryRiposteT > 0 ? '#ffe38a' : 'rgba(236, 192, 108, 0.68)');
      ctx.lineWidth = (this.curseKillsLeft > 0 || this.parryRiposteT > 0) ? 1.8 : 1.25;
      ctx.stroke();

      // HP Value + Status Tag right on the bar
      ctx.font = '850 10.5px system-ui, sans-serif';
      ctx.fillStyle = '#fff8f2'; ctx.textAlign = 'left';
      const stTag = this.curseKillsLeft > 0
        ? ('  ☠诅咒(' + this.curseKillsLeft + '杀)')
        : (this.parryRiposteT > 0 ? '  ⚡见切!' : (this.shieldT > 0 ? '  🛡霸体' : ''));
      ctx.fillText(Math.ceil(this.stats.hp) + ' / ' + this.stats.maxHp + stTag, bx + 10, by + 11.2);
      ctx.textAlign = 'right'; ctx.fillStyle = '#f2d6a0'; ctx.font = '800 9.5px system-ui, sans-serif';
      ctx.fillText((bc.bc === 0 ? '初阶' : (bc.bc + '阶')) + ' · ' + (room ? room.code : ''), bx + bw - 12, by + 11);

      // Resource Row beneath HP Bar: Ruby Flask Orbs + Cells + Seals + No-Hit Streak
      const ry = 54;
      const lowFlaskPulse = (isLowHp && this.stats.flasks > 0) ? (0.5 + 0.5 * Math.sin(t * 10)) : 0;
      for (let i = 0; i < this.stats.maxFlasks; i++) {
        const fx = bx + 11 + i * 16;
        const filled = i < this.stats.flasks;
        ctx.beginPath(); ctx.arc(fx, ry - 3, filled ? (5.2 + lowFlaskPulse * 1.4) : 5.2, 0, Math.PI * 2);
        if (filled) {
          const fg = ctx.createRadialGradient(fx - 1.5, ry - 4.5, 1, fx, ry - 3, 5.5);
          fg.addColorStop(0, '#ffd4de'); fg.addColorStop(0.5, '#ff345c'); fg.addColorStop(1, '#8c0c24');
          ctx.fillStyle = fg; ctx.fill();
          ctx.strokeStyle = lowFlaskPulse > 0.2 ? '#ffffff' : '#ffe29c'; ctx.lineWidth = lowFlaskPulse > 0.2 ? 1.6 : 1.1; ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(24, 12, 22, 0.75)'; ctx.fill();
          ctx.strokeStyle = 'rgba(236, 192, 108, 0.30)'; ctx.lineWidth = 1.0; ctx.stroke();
        }
      }
      const resX = bx + 18 + this.stats.maxFlasks * 16;
      ctx.textAlign = 'left'; ctx.font = '800 11px system-ui, sans-serif';
      if (lowFlaskPulse > 0.2) {
        const px = bx + bw + 8, py = by;
        ctx.save();
        ctx.fillStyle = 'rgba(128, 12, 34, 0.92)';
        ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(px, py, 66, bh, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff5d4'; ctx.font = '900 9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('R 回血', px + 33, py + 10.6);
        ctx.restore();
      }
      ctx.fillStyle = '#63f5ff'; ctx.fillText('💠 ' + this.cells, resX, ry);
      ctx.fillStyle = '#ff728a'; ctx.fillText('🔥 印' + this.sealsBroken + '/2', resX + 52, ry);
      ctx.fillStyle = this.noHitStreak >= 5 ? '#ffe38a' : '#d8c2ce';
      ctx.fillText('⚡×' + this.noHitStreak, resX + 108, ry);
      if (this.activeRelic) {
        ctx.fillStyle = this.activeRelic.col; ctx.font = '850 10.5px system-ui, sans-serif';
        ctx.fillText(this.activeRelic.icon + this.activeRelic.short, resX + 150, ry);
      }
      if (this.activeDuos && this.activeDuos.length > 0) {
        const d0 = this.activeDuos[this.activeDuos.length - 1];
        ctx.fillStyle = d0.col; ctx.font = '900 10px system-ui, sans-serif';
        ctx.fillText('✦' + d0.short, resX + 198, ry);
      }

      // 紫苑专属：血条下方紫金「龙魂仪」能量槽（≥40% 可按 V 爆发化龙）
      if (this._isZiyuan()) {
        const dg = clamp(this.hooks.hero.dragonGauge || 0, 0, 100);
        const isD = !!this.hooks.hero.dragonForm;
        const dxBar = bx, dyBar = 66, dwBar = 186, dhBar = 9;
        ctx.fillStyle = 'rgba(18, 6, 34, 0.86)';
        ctx.beginPath(); ctx.roundRect(dxBar, dyBar, dwBar, dhBar, 5); ctx.fill();
        const fillW = (dwBar - 2) * (dg / 100);
        if (fillW > 1) {
          const dGrad = ctx.createLinearGradient(dxBar, 0, dxBar + dwBar, 0);
          if (isD) { dGrad.addColorStop(0, '#c026d3'); dGrad.addColorStop(0.55, '#f59e0b'); dGrad.addColorStop(1, '#fff3b0'); }
          else if (dg >= 40) { dGrad.addColorStop(0, '#7c24e8'); dGrad.addColorStop(0.65, '#d858ff'); dGrad.addColorStop(1, '#ffe078'); }
          else { dGrad.addColorStop(0, '#4c1d95'); dGrad.addColorStop(1, '#9333ea'); }
          ctx.fillStyle = dGrad;
          ctx.beginPath(); ctx.roundRect(dxBar + 1, dyBar + 1, fillW, dhBar - 2, 4); ctx.fill();
        }
        // 40% 化龙阈值刻度线
        ctx.strokeStyle = 'rgba(255, 224, 128, 0.72)'; ctx.lineWidth = 1.2;
        const tx40 = dxBar + dwBar * 0.4;
        ctx.beginPath(); ctx.moveTo(tx40, dyBar); ctx.lineTo(tx40, dyBar + dhBar); ctx.stroke();
        ctx.strokeStyle = isD ? '#ffe078' : (dg >= 40 ? '#e888ff' : 'rgba(200, 148, 255, 0.42)');
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(dxBar, dyBar, dwBar, dhBar, 5); ctx.stroke();
        ctx.textAlign = 'left'; ctx.font = '900 9.5px system-ui, sans-serif';
        ctx.fillStyle = isD ? '#ffe38a' : (dg >= 40 ? '#f0c8ff' : '#bda0d8');
        ctx.fillText(isD ? ('🐉 真龙解放 ' + Math.round(dg) + '% · [V] 解龙') : (dg >= 40 ? ('🐉 龙魂 ' + Math.round(dg) + '% · 按[V]化龙!') : ('🐉 龙魂 ' + Math.round(dg) + '% / 40%')), dxBar + 4, dyBar + 20);
      }

      // Circular Hero Portrait Medallion (drawn LAST on top so it cleanly overlaps bar start!)
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#18091a'; ctx.fill();
      if (this.heroPortrait && this.heroPortrait.complete && this.heroPortrait.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2); ctx.clip();
        const iw = this.heroPortrait.naturalWidth, ih = this.heroPortrait.naturalHeight;
        const pSrc = this.heroPortrait.getAttribute('src') || '';
        const isDragonPort = pSrc.indexOf('ziyuan-dragon-portrait') !== -1;
        const side = Math.min(iw, ih) * (isDragonPort ? 0.56 : 0.72);
        const sy = ih * (isDragonPort ? 0.09 : 0.04);
        ctx.drawImage(this.heroPortrait, (iw - side) * 0.5, sy, side, side, cx - r, cy - r, r * 2, r * 2);
        ctx.restore();
      }
      // Double Edo Gold-Crimson Ring (pulses crimson on low HP, glows gold on S/SS Unmatched Rank!)
      const ringCol = isLowHp ? ('rgba(255, 42, 78, ' + (0.65 + 0.35 * Math.sin(t * 10)) + ')') : (isUnmatched ? '#ffe38a' : '#e6b85e');
      ctx.strokeStyle = '#14050c'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = ringCol; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 245, 224, 0.45)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(cx, cy, r - 3.5, -Math.PI * 0.8, Math.PI * 0.2); ctx.stroke();
      ctx.restore();
      ctx.restore();

      // ---- 2) BOTTOM-LEFT: Dead Cells Signature Dual-Tier Weapon & Skill Action Bar ----
      ctx.save();
      const baseX = 16;
      const wState = this.hooks.getWeaponState ? this.hooks.getWeaponState() : null;
      const kanjiMap = this._isZiyuan()
        ? { katana: '爪', dual: '尾', scythe: '翼', spear: '鳞' }
        : { katana: '刀', dual: '刃', scythe: '镰', spear: '枪' };

      // Tier A (Bottom): 4 Primary Weapon Slots (1 太刀 / 2 双刃 / 3 血镰 / 4 雷枪)
      const slotW = 58, slotH = 42, slotGap = 6;
      const wY = H - 54;
      if (wState && wState.list) {
        wState.list.forEach((wp, idx) => {
          const isAct = wState.current && wState.current.id === wp.id;
          const gear = this.getWeaponGear(wp.id);
          const hasRarity = gear.rarity > 0;
          const borderCol = isAct ? (hasRarity ? gear.tierDef.col : wp.col) : (hasRarity ? gear.tierDef.col : 'rgba(236, 192, 108, 0.24)');
          const sx = baseX + idx * (slotW + slotGap);
          ctx.save();
          // Chamfered corner dark lacquer card
          ctx.beginPath();
          ctx.moveTo(sx + 6, wY); ctx.lineTo(sx + slotW, wY);
          ctx.lineTo(sx + slotW, wY + slotH - 6); ctx.lineTo(sx + slotW - 6, wY + slotH);
          ctx.lineTo(sx, wY + slotH); ctx.lineTo(sx, wY + 6); ctx.closePath();
          ctx.fillStyle = isAct ? 'rgba(32, 16, 36, 0.92)' : 'rgba(10, 5, 16, 0.72)';
          ctx.fill();
          if (isAct || hasRarity) {
            ctx.strokeStyle = hasRarity ? gear.tierDef.col : wp.col;
            ctx.globalAlpha = isAct ? 0.30 : 0.16;
            ctx.lineWidth = isAct ? 5.0 : 3.2;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          ctx.strokeStyle = borderCol;
          ctx.lineWidth = isAct ? 2.0 : (hasRarity ? 1.4 : 1.0);
          ctx.stroke();

          // Keycap Badge top-left
          ctx.fillStyle = isAct ? wp.col : 'rgba(236, 192, 108, 0.55)';
          ctx.font = '900 9.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'left';
          ctx.fillText(wp.key || String(idx + 1), sx + 5, wY + 11);

          // Rarity Level Badge top-right (+1 / +2 / +3)
          if (hasRarity) {
            ctx.fillStyle = gear.tierDef.col;
            ctx.font = '900 9px ui-monospace, Consolas, monospace'; ctx.textAlign = 'right';
            ctx.fillText(gear.tierDef.tag, sx + slotW - 4, wY + 11);
          }

          // Calligraphic Weapon Kanji Seal Center
          ctx.textAlign = 'center';
          ctx.font = '900 17px "Noto Serif SC", Georgia, serif';
          ctx.fillStyle = isAct ? '#fff9ee' : (hasRarity ? gear.tierDef.col : '#8b7788');
          ctx.fillText(kanjiMap[wp.id] || '刀', sx + slotW * 0.5 + 3, wY + 23);

          // Weapon Short Name Bottom
          ctx.font = (isAct ? '850' : '700') + ' 9.5px system-ui, sans-serif';
          ctx.fillStyle = isAct ? (hasRarity ? gear.tierDef.col : wp.col) : '#a4909e';
          ctx.fillText(wp.short, sx + slotW * 0.5, wY + 37);
          ctx.restore();
        });
      }

      // Tier B (Above Weapons): 4 Compact Ninja Skill Slots (C 钩锁 / U 苦无 / I 爆符 / Q 大招)
      const hasTal = this.delayedFx.some((f) => f.kind === 'heroTalisman');
      const isZ = this._isZiyuan();
      const isD = isZ && !!(this.hooks.hero && this.hooks.hero.dragonForm);
      const skills = [
        { key: 'C', name: isZ ? '龙索' : '钩锁', ready: this.grappleCD <= 0, cdFrac: clamp(this.grappleCD / 1.55, 0, 1), sub: this.grappleCD <= 0 ? (this.lockTarget ? '锁定' : '就绪') : this.grappleCD.toFixed(1), col: isZ ? '#d898ff' : '#ffe38a' },
        { key: 'U', name: isZ ? '龙牙' : '苦无', ready: this.kunaiCharges > 0, cdFrac: this.kunaiCharges > 0 ? 0 : clamp(1 - this.kunaiRegenT / 2.2, 0, 1), sub: this.kunaiCharges + '/' + this.kunaiMax, col: isZ ? '#e2a8ff' : '#ff8da4' },
        { key: 'I', name: isZ ? '龙雷' : '爆符', ready: hasTal || this.talismanCD <= 0, cdFrac: hasTal ? 0 : clamp(this.talismanCD / 5.2, 0, 1), sub: hasTal ? '引爆!' : (this.talismanCD <= 0 ? '就绪' : this.talismanCD.toFixed(1)), col: hasTal ? '#ffe278' : '#d482ff' },
        { key: 'Q', name: isZ ? (isD ? '龙息' : '龙阵') : '大招', ready: this.iaiCD <= 0, cdFrac: clamp(this.iaiCD / (4.6 * this.stats.iaiCdMult), 0, 1), sub: this.iaiCD <= 0 ? '就绪' : this.iaiCD.toFixed(1), col: isD ? '#ffe278' : (isZ ? '#c868ff' : '#63f5ff') },
      ];
      const skY = wY - 30;
      skills.forEach((sk, idx) => {
        const sx = baseX + idx * (slotW + slotGap);
        ctx.fillStyle = sk.ready ? 'rgba(18, 9, 26, 0.80)' : 'rgba(8, 4, 12, 0.72)';
        ctx.beginPath(); ctx.roundRect(sx, skY, slotW, 24, 5); ctx.fill();
        if (sk.cdFrac > 0.01) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
          ctx.beginPath(); ctx.roundRect(sx, skY + 24 * (1 - sk.cdFrac), slotW, 24 * sk.cdFrac, 4); ctx.fill();
        }
        ctx.strokeStyle = sk.ready ? sk.col : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = sk.ready ? 1.15 : 0.8;
        ctx.beginPath(); ctx.roundRect(sx, skY, slotW, 24, 5); ctx.stroke();

        ctx.textAlign = 'left'; ctx.font = '850 9px system-ui, sans-serif';
        ctx.fillStyle = sk.ready ? sk.col : '#746674';
        ctx.fillText(sk.key + ' ' + sk.name, sx + 5, skY + 11);
        ctx.textAlign = 'right'; ctx.font = '750 8.5px ui-monospace, Consolas, monospace';
        ctx.fillStyle = sk.ready ? '#fff5ea' : '#807080';
        ctx.fillText(sk.sub, sx + slotW - 4, skY + 20);
      });

      // Subtle Current-Weapon Passive & Random Affix Line cleanly above the Action Bar
      if (wState && wState.current && wState.current.desc) {
        const curGear = this.getWeaponGear(wState.current.id);
        const rTag = curGear.rarity > 0 ? (' [' + curGear.tierDef.name + curGear.tierDef.tag + ']') : '';
        const afTag = curGear.affixes.length > 0 ? (' · ' + curGear.affixes.map((a) => a.short).join(' ')) : (' · ' + wState.current.desc);
        const txt = '◆ ' + wState.current.name + rTag + afTag;
        ctx.textAlign = 'left'; ctx.font = '750 10px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
        ctx.fillText(txt, baseX + 3, skY - 6);
        ctx.fillStyle = curGear.rarity > 0 ? curGear.tierDef.col : wState.current.col;
        ctx.fillText(txt, baseX + 2, skY - 7);
      }
      ctx.restore();

      // ---- 3) TOP-RIGHT: Translucent Edo Gold-Corner 2D Mini-Map ----
      this._draw2DMiniMap(ctx, W, room);

      // ---- 4.5) Moon-Viewing Rest Bench Poetic Lore Plaque (Hollow Knight Bench Calm Mood!) ----
      if (this.benchSit && !this.mapOpen && !this.paused) {
        const a = clamp(this.benchSit.t / 0.5, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        const bw = 460, bh = 58, bx = (W - bw) * 0.5, by = 78;
        const lg = ctx.createLinearGradient(bx, by, bx + bw, by);
        lg.addColorStop(0, 'rgba(12, 4, 16, 0)');
        lg.addColorStop(0.18, 'rgba(16, 6, 22, 0.86)');
        lg.addColorStop(0.82, 'rgba(16, 6, 22, 0.86)');
        lg.addColorStop(1, 'rgba(12, 4, 16, 0)');
        ctx.fillStyle = lg; ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = 'rgba(255, 224, 152, 0.45)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(bx + 60, by + 2); ctx.lineTo(bx + bw - 60, by + 2); ctx.moveTo(bx + 60, by + bh - 2); ctx.lineTo(bx + bw - 60, by + bh - 2); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe8b8'; ctx.font = '800 13.5px "Noto Serif SC", Georgia, serif';
        ctx.fillText('「 ' + this.benchSit.quote + ' 」', W * 0.5, by + 26);
        ctx.fillStyle = '#c8b2c2'; ctx.font = '650 10.5px system-ui, sans-serif';
        ctx.fillText('🍵 静赏血月回复生命中 · 任意移动或跳跃起身', W * 0.5, by + 46);
        ctx.restore();
      }

      // ---- 4) TOP-CENTER: Sekiro / Hades Grand Boss Vitality & Posture Bar (Zero Bottom Overlap!) ----
      if (this.bossRef && !this.bossRef.dead && this.bossRef.alerted) {
        const b = this.bossRef;
        const bbw = 380;
        const bbx = (W - bbw) * 0.5, bby = 30;
        ctx.save();
        ctx.fillStyle = 'rgba(10, 3, 12, 0.78)';
        ctx.beginPath(); ctx.roundRect(bbx - 14, bby - 20, bbw + 28, 46, 8); ctx.fill();
        ctx.strokeStyle = b.phase === 2 ? '#ff385c' : 'rgba(236, 192, 108, 0.55)'; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.fillStyle = b.phase === 2 ? '#ff647e' : '#ffe38a'; ctx.font = '900 11.5px "Noto Serif SC", Georgia, serif'; ctx.textAlign = 'left';
        ctx.fillText('☠ ' + b.name + (b.phase === 2 ? ' · 业火狂化' : ''), bbx, bby - 5);
        ctx.textAlign = 'right'; ctx.fillStyle = '#f0d8e0'; ctx.font = '750 10.5px ui-monospace, Consolas, monospace';
        ctx.fillText(Math.max(0, Math.ceil(b.hp)) + ' / ' + b.maxHp, bbx + bbw, bby - 5);
        ctx.fillStyle = '#240812'; ctx.beginPath(); ctx.roundRect(bbx, bby + 2, bbw, 10, 3); ctx.fill();
        const bg = ctx.createLinearGradient(bbx, bby, bbx + bbw, bby);
        bg.addColorStop(0, '#9e0e2c'); bg.addColorStop(1, b.phase === 2 ? '#ff5436' : '#ff385c');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(bbx, bby + 2, bbw * clamp(b.hp / b.maxHp, 0, 1), 10, 3); ctx.fill();
        ctx.fillStyle = '#241a0d'; ctx.fillRect(bbx, bby + 15, bbw, 3.5);
        ctx.fillStyle = '#ffd966'; ctx.fillRect(bbx, bby + 15, bbw * clamp(1 - b.poise / b.poiseMax, 0, 1), 3.5);
        ctx.restore();
      }

      if (this.slowMoT > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(154, 62, 224, ' + clamp(this.slowMoT * 0.45, 0, 0.16) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Milestone Honor Ribbon Toast (Combo 15/30/50, Relic Chosen, Speedrun Vault!)
      if (this.milestoneT > 0.02 && !this.mapOpen && !this.paused) {
        const ma = this.milestoneT > 2.2 ? (2.6 - this.milestoneT) / 0.4 : Math.min(1, this.milestoneT / 0.5);
        ctx.save();
        ctx.globalAlpha = clamp(ma, 0, 1);
        const mw = 350, mh = 44, mx = (W - mw) * 0.5, my = 16;
        const mg = ctx.createLinearGradient(mx, my, mx + mw, my);
        mg.addColorStop(0, 'rgba(14,5,18,0)'); mg.addColorStop(0.18, 'rgba(22,8,24,0.88)');
        mg.addColorStop(0.82, 'rgba(22,8,24,0.88)'); mg.addColorStop(1, 'rgba(14,5,18,0)');
        ctx.fillStyle = mg; ctx.fillRect(mx, my, mw, mh);
        ctx.strokeStyle = this.milestoneCol; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(mx + 44, my + 1); ctx.lineTo(mx + mw - 44, my + 1); ctx.moveTo(mx + 44, my + mh - 1); ctx.lineTo(mx + mw - 44, my + mh - 1); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = this.milestoneCol; ctx.font = '900 13.5px "Noto Serif SC", Georgia, serif';
        ctx.fillText(this.milestoneText, W * 0.5, my + 19);
        ctx.fillStyle = '#e8d4de'; ctx.font = '700 10px system-ui, sans-serif';
        ctx.fillText(this.milestoneSub, W * 0.5, my + 35);
        ctx.restore();
      }

      // 兄妹情感剧情电影横幅（皇兄二阶段 & 斩杀收尾）
      if (this.bossDialogue && !this.mapOpen && !this.paused) {
        const dl = this.bossDialogue;
        const a = Math.min(1, dl.t / 0.45, (dl.max - dl.t) / 0.35 + 0.05);
        ctx.save();
        ctx.globalAlpha = clamp(a, 0, 1);
        const dw = 600, dh = dl.reply ? 68 : 48, dx = (W - dw) * 0.5, dy = H - 146;
        const dg = ctx.createLinearGradient(dx, dy, dx + dw, dy);
        dg.addColorStop(0, 'rgba(10, 4, 22, 0)');
        dg.addColorStop(0.14, 'rgba(14, 5, 28, 0.90)');
        dg.addColorStop(0.86, 'rgba(14, 5, 28, 0.90)');
        dg.addColorStop(1, 'rgba(10, 4, 22, 0)');
        ctx.fillStyle = dg; ctx.fillRect(dx, dy, dw, dh);
        ctx.strokeStyle = dl.col; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(dx + 68, dy + 1); ctx.lineTo(dx + dw - 68, dy + 1); ctx.moveTo(dx + 68, dy + dh - 1); ctx.lineTo(dx + dw - 68, dy + dh - 1); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = dl.col; ctx.font = '850 13px "Noto Serif SC", Georgia, serif';
        ctx.fillText(dl.speaker + '：' + dl.line, W * 0.5, dy + 25);
        if (dl.reply) {
          ctx.fillStyle = '#ffe8b8'; ctx.font = '850 12.5px "Noto Serif SC", Georgia, serif';
          ctx.fillText(dl.replySpeaker + '：' + dl.reply, W * 0.5, dy + 50);
        }
        ctx.restore();
      }

      if (this.mapOpen) this._drawFullWorldMap(ctx, W, H);
      if (this.paused) this._drawPauseOverlay(ctx, W, H);
      if (this.dead) this._drawDefeatSummary(ctx, W, H);
    }

    _drawPauseOverlay(ctx, W, H) {
      const w = this._worldDef();
      const totalR = w ? w.roomList.length : 11;
      const visCnt = Object.keys(this.visitedRooms).length;
      const clrCnt = Object.keys(this.clearedRooms || {}).length;
      const mm = Math.floor(this.runTime / 60), ss = Math.floor(this.runTime % 60);
      const tStr = (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
      const bw = 540, bh = 336, ox = (W - bw) * 0.5, oy = (H - bh) * 0.5;

      ctx.save();
      ctx.fillStyle = 'rgba(6, 2, 10, 0.78)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(16, 7, 22, 0.97)';
      ctx.strokeStyle = 'rgba(236, 192, 108, 0.62)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(ox, oy, bw, bh, 14); ctx.fill(); ctx.stroke();
      // Gold L-brackets
      ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 2.4;
      const cL = 16;
      ctx.beginPath();
      ctx.moveTo(ox, oy + cL); ctx.lineTo(ox, oy); ctx.lineTo(ox + cL, oy);
      ctx.moveTo(ox + bw - cL, oy); ctx.lineTo(ox + bw, oy); ctx.lineTo(ox + bw, oy + cL);
      ctx.moveTo(ox, oy + bh - cL); ctx.lineTo(ox, oy + bh); ctx.lineTo(ox + cL, oy + bh);
      ctx.moveTo(ox + bw - cL, oy + bh); ctx.lineTo(ox + bw, oy + bh); ctx.lineTo(ox + bw, oy + bh - cL);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe38a'; ctx.font = '900 22px "Noto Serif SC", Georgia, serif';
      ctx.fillText('演 武 暂 停  ·  本 局 构 筑', W * 0.5, oy + 38);
      ctx.fillStyle = '#bba4b2'; ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillText('按 ESC / P 键随时恢复战斗 · 探索 ' + visCnt + '/' + totalR + ' 房 · 肃清 ★' + clrCnt + ' · 耗时 ' + tStr, W * 0.5, oy + 58);

      // Core Stat Cards (4 cols)
      const statCards = [
        ['全伤倍率', Math.round(this.stats.dmgMult * 100) + '%', '#ff6e8e'],
        ['暴击增幅', '+' + Math.round((0.42 + this.stats.critBonus) * 100) + '%', '#ffe38a'],
        ['斩杀 / 连击', this.kills + ' / ' + this.maxCombo, '#7ae8ff'],
        [this.chapterId === 'ch2' ? '龙渊封印' : '红月封印', this.sealsBroken + ' / 2', this.chapterId === 'ch2' ? '#c878ff' : '#ff8c42'],
      ];
      statCards.forEach(([k, v, col], idx) => {
        const sx = ox + 22 + idx * 126, sy = oy + 74;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.strokeStyle = 'rgba(236, 192, 108, 0.16)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(sx, sy, 118, 46, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#a892a2'; ctx.font = '700 10px system-ui, sans-serif';
        ctx.fillText(k, sx + 59, sy + 17);
        ctx.fillStyle = col; ctx.font = '900 14px system-ui, sans-serif';
        ctx.fillText(v, sx + 59, sy + 36);
      });

      // Active Starter Relic & Unlocked Scrolls
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f2d6a0'; ctx.font = '800 11.5px system-ui, sans-serif';
      ctx.fillText('◆ 开局红月圣物：', ox + 24, oy + 144);
      if (this.activeRelic) {
        ctx.fillStyle = this.activeRelic.col; ctx.font = '850 12px system-ui, sans-serif';
        ctx.fillText(this.activeRelic.icon + ' ' + this.activeRelic.title + ' — ' + this.activeRelic.desc, ox + 128, oy + 144);
      } else {
        ctx.fillStyle = '#8b7888'; ctx.font = '700 11px system-ui, sans-serif';
        ctx.fillText('尚未择取（可在【朱汐正门枢纽】按 F 择取红月流派神龛）', ox + 128, oy + 144);
      }

      ctx.fillStyle = '#f2d6a0'; ctx.font = '800 11.5px system-ui, sans-serif';
      ctx.fillText('◆ 本局已激活秘卷（' + this.unlockedPerks.length + ' 枚）：', ox + 24, oy + 172);
      if (this.unlockedPerks.length === 0) {
        ctx.fillStyle = '#8b7888'; ctx.font = '700 11px system-ui, sans-serif';
        ctx.fillText('探索卷轴石台、诅咒宝箱、无伤10斩赏金或击败精英将可获得强力红月秘卷', ox + 24, oy + 196);
      } else {
        this.unlockedPerks.slice(0, 8).forEach((pk, idx) => {
          const px = ox + 24 + (idx % 4) * 124, py = oy + 184 + Math.floor(idx / 4) * 32;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.strokeStyle = pk.col; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(px, py, 118, 24, 5); ctx.fill(); ctx.stroke();
          ctx.textAlign = 'center'; ctx.fillStyle = pk.col; ctx.font = '800 10.5px system-ui, sans-serif';
          ctx.fillText(pk.title, px + 59, py + 15.5);
        });
      }

      // 3 Action Buttons (Resume / World Map / Restart)
      const btnY = oy + bh - 56, btnH = 36, btnW = 152, gap = 14;
      const startX = ox + (bw - (btnW * 3 + gap * 2)) * 0.5;
      const btns = [
        ['▶ 继续闯关 (ESC)', '#e63656', '#fff5ea'],
        ['🗺 查看大地图 (M)', '#2b5f7a', '#a6f6ff'],
        ['↺ 重新开局', '#3a2234', '#f0d8e0'],
      ];
      btns.forEach(([txt, bg, fg], idx) => {
        const bx0 = startX + idx * (btnW + gap);
        ctx.fillStyle = bg; ctx.strokeStyle = 'rgba(236, 192, 108, 0.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(bx0, btnY, btnW, btnH, 8); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.fillStyle = fg; ctx.font = '850 12.5px system-ui, sans-serif';
        ctx.fillText(txt, bx0 + btnW * 0.5, btnY + 22.5);
      });
      ctx.restore();
    }

    _drawDefeatSummary(ctx, W, H) {
      const w = this._worldDef();
      const totalR = w ? w.roomList.length : 11;
      const visCnt = Object.keys(this.visitedRooms).length;
      const clrCnt = Object.keys(this.clearedRooms || {}).length;
      const mm = Math.floor(this.runTime / 60), ss = Math.floor(this.runTime % 60);
      const timeStr = (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
      const bw = 440, bh = 258, ox = (W - bw) * 0.5, oy = (H - bh) * 0.5;
      ctx.save();
      ctx.fillStyle = 'rgba(8, 2, 10, 0.72)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(18, 6, 22, 0.96)';
      ctx.strokeStyle = '#ff385c'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.roundRect(ox, oy, bw, bh, 14); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff4d6a'; ctx.font = '900 26px "Noto Serif SC", Georgia, serif';
      ctx.fillText('月 落 轮 回', W * 0.5, oy + 46);
      ctx.fillStyle = '#d9c4d0'; ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.fillText('本局收获的 💠 ' + this.cells + ' 月魄已永久存入祭坛（当前余额 💠 ' + (this.meta.bank || 0) + '）', W * 0.5, oy + 70);

      const items = [
        ['探索进度', visCnt + ' / ' + totalR + ' 房', '#7ae8ff'],
        ['区域肃清', '★ ' + clrCnt + ' 房', '#ffe38a'],
        ['总斩杀数', this.kills + ' 敌', '#ff8da4'],
        ['最高连击', this.maxCombo + ' 连', '#d482ff'],
        [this.chapterId === 'ch2' ? '龙渊封印' : '血月封印', this.sealsBroken + ' / 2', this.chapterId === 'ch2' ? '#c878ff' : '#ff647e'],
        ['本局耗时', timeStr, '#e8d8e0'],
      ];
      items.forEach(([k, v, col], idx) => {
        const cx = ox + 30 + (idx % 3) * 130, cy = oy + 92 + Math.floor(idx / 3) * 56;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.beginPath(); ctx.roundRect(cx, cy, 120, 46, 8); ctx.fill();
        ctx.fillStyle = '#a892a0'; ctx.font = '700 10px system-ui, sans-serif';
        ctx.fillText(k, cx + 60, cy + 17);
        ctx.fillStyle = col; ctx.font = '900 14px system-ui, sans-serif';
        ctx.fillText(v, cx + 60, cy + 36);
      });
      ctx.fillStyle = '#ffe38a'; ctx.font = '850 12.5px system-ui, sans-serif';
      ctx.fillText('按 R 键或点击画面立即重启轮回  ·  点右上角「💠 月魄祭坛」永久强化', W * 0.5, oy + bh - 20);
      ctx.restore();
    }

    _draw2DMiniMap(ctx, W, curRoom) {
      const w = this._worldDef();
      if (!w) return;
      const mw = 204, mh = 92, mx = W - mw - 14, my = 14;
      const cellW = 36, cellH = 16, ox = mx + 12, oy = my + 12;

      ctx.save();
      // Translucent Dark-Edo Scroll Backing + Ornate Golden Corner Brackets (NO heavy generic rectangle!)
      ctx.fillStyle = 'rgba(9, 4, 15, 0.68)';
      ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(236, 192, 108, 0.18)'; ctx.lineWidth = 1.0; ctx.stroke();
      // Ornate L-shaped Edo Gold Corner Brackets
      ctx.strokeStyle = 'rgba(236, 192, 108, 0.78)'; ctx.lineWidth = 1.6;
      const cL = 10;
      ctx.beginPath();
      ctx.moveTo(mx, my + cL); ctx.lineTo(mx, my); ctx.lineTo(mx + cL, my);
      ctx.moveTo(mx + mw - cL, my); ctx.lineTo(mx + mw, my); ctx.lineTo(mx + mw, my + cL);
      ctx.moveTo(mx, my + mh - cL); ctx.lineTo(mx, my + mh); ctx.lineTo(mx + cL, my + mh);
      ctx.moveTo(mx + mw - cL, my + mh); ctx.lineTo(mx + mw, my + mh); ctx.lineTo(mx + mw, my + mh - cL);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 214, 134, 0.36)'; ctx.lineWidth = 1.6;
      for (const [idA, idB] of w.edges) {
        const a = w.rooms[idA], b = w.rooms[idB];
        if (!a || !b) continue;
        if (!this.visitedRooms[idA] && !this.visitedRooms[idB]) continue;
        ctx.beginPath();
        ctx.moveTo(ox + a.gridX * cellW + 14, oy + a.gridY * cellH + 6);
        ctx.lineTo(ox + b.gridX * cellW + 14, oy + b.gridY * cellH + 6);
        ctx.stroke();
      }

      for (const r of w.roomList) {
        const rx = ox + r.gridX * cellW, ry = oy + r.gridY * cellH, rw = 28, rh = 12;
        const vis = !!this.visitedRooms[r.id];
        const isCur = r.id === this.currentRoomId;
        ctx.fillStyle = isCur ? '#5effc0' : (vis ? r.col : 'rgba(120, 104, 136, 0.25)');
        ctx.globalAlpha = isCur ? 1 : (vis ? 0.72 : 0.45);
        ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 2.5); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isCur ? '#ffffff' : 'rgba(20, 8, 24, 0.9)'; ctx.lineWidth = isCur ? 1.5 : 1.0;
        ctx.stroke();
        if (r.isBossRoom) {
          ctx.fillStyle = '#ff2b52'; ctx.beginPath(); ctx.arc(rx + rw * 0.5, ry + rh * 0.5, 2.4, 0, Math.PI * 2); ctx.fill();
        } else if (this.clearedRooms && this.clearedRooms[r.id]) {
          ctx.fillStyle = '#ffe38a'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('★', rx + rw * 0.5, ry + rh - 2.2);
        } else if (r.hasSealAltar) {
          ctx.fillStyle = '#ffe38a'; ctx.beginPath(); ctx.arc(rx + rw * 0.5, ry + rh * 0.5, 2.0, 0, Math.PI * 2); ctx.fill();
        }
      }

      const visCnt = Object.keys(this.visitedRooms).length;
      const mm = Math.floor(this.runTime / 60), ss = Math.floor(this.runTime % 60);
      const tStr = (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
      const underSpeed = this.runTime <= 150;
      ctx.font = '750 9.5px system-ui, sans-serif'; ctx.fillStyle = '#d9c6d0'; ctx.textAlign = 'left';
      ctx.fillText('🗺 ' + visCnt + '/' + w.roomList.length + '房', mx + 10, my + mh - 7);
      ctx.fillStyle = underSpeed ? '#7ae8ff' : '#9c8b98'; ctx.textAlign = 'center';
      ctx.fillText('⏱ ' + tStr, mx + mw * 0.50, my + mh - 7);
      ctx.fillStyle = '#ffe38a'; ctx.textAlign = 'right';
      ctx.fillText('M 大地图', mx + mw - 10, my + mh - 7);
      ctx.restore();
    }

    _drawFullWorldMap(ctx, W, H) {
      const w = this._worldDef();
      if (!w) return;
      const t = performance.now() * 0.001;
      const boxW = 720, boxH = 420, ox = (W - boxW) * 0.5, oy = (H - boxH) * 0.5;
      const cellW = 124, cellH = 68, gx0 = ox + 64, gy0 = oy + 84;

      ctx.save();
      ctx.fillStyle = 'rgba(6, 2, 12, 0.84)';
      ctx.fillRect(0, 0, W, H);

      // Ornate Dark-Edo Star-Chart Scroll Frame + Subtle Grid + Gold Corner Brackets
      const bgG = ctx.createLinearGradient(ox, oy, ox, oy + boxH);
      bgG.addColorStop(0, 'rgba(22, 9, 28, 0.97)');
      bgG.addColorStop(1, 'rgba(11, 5, 18, 0.98)');
      ctx.fillStyle = bgG;
      ctx.strokeStyle = 'rgba(236, 192, 108, 0.52)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(ox, oy, boxW, boxH, 12); ctx.fill(); ctx.stroke();

      // Subtle Edo Architectural Map Grid
      ctx.strokeStyle = 'rgba(236, 192, 108, 0.05)'; ctx.lineWidth = 1;
      for (let gx = ox + 36; gx < ox + boxW; gx += 36) { ctx.beginPath(); ctx.moveTo(gx, oy + 70); ctx.lineTo(gx, oy + boxH - 46); ctx.stroke(); }
      for (let gy = oy + 76; gy < oy + boxH - 46; gy += 34) { ctx.beginPath(); ctx.moveTo(ox + 18, gy); ctx.lineTo(ox + boxW - 18, gy); ctx.stroke(); }

      // Ornate Golden Corner Brackets
      ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 2.4;
      const cL = 18;
      ctx.beginPath();
      ctx.moveTo(ox, oy + cL); ctx.lineTo(ox, oy); ctx.lineTo(ox + cL, oy);
      ctx.moveTo(ox + boxW - cL, oy); ctx.lineTo(ox + boxW, oy); ctx.lineTo(ox + boxW, oy + cL);
      ctx.moveTo(ox, oy + boxH - cL); ctx.lineTo(ox, oy + boxH); ctx.lineTo(ox + cL, oy + boxH);
      ctx.moveTo(ox + boxW - cL, oy + boxH); ctx.lineTo(ox + boxW, oy + boxH); ctx.lineTo(ox + boxW, oy + boxH - cL);
      ctx.stroke();

      const isCh2Map = this.chapterId === 'ch2';
      ctx.textAlign = 'left';
      ctx.fillStyle = isCh2Map ? '#d8a8ff' : '#ffe38a'; ctx.font = '900 18px "Noto Serif SC", Georgia, serif';
      ctx.fillText(isCh2Map ? '🗺 紫渊堕龙宫 · 深渊立体绘卷大地图' : '🗺 朱汐宫 · 四层立体绘卷大地图', ox + 22, oy + 34);
      const visCnt = Object.keys(this.visitedRooms).length;
      const clrCnt = Object.keys(this.clearedRooms || {}).length;
      ctx.fillStyle = '#cbb6c8'; ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillText('已探索 ' + visCnt + '/' + w.roomList.length + ' 房  ·  已肃清 ★' + clrCnt + (isCh2Map ? '  ·  龙渊封印 ' : '  ·  血月封印 ') + this.sealsBroken + '/2  ·  点击已探索房传送', ox + 22, oy + 56);
      // Explicit clickable Close button inside World Map modal
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(255, 224, 152, 0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(ox + boxW - 108, oy + 14, 92, 28, 6); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffe38a'; ctx.font = '800 11px system-ui, sans-serif';
      ctx.fillText('× 关闭 (M)', ox + boxW - 62, oy + 32);

      const tierNames = isCh2Map ? ['高空礁塔', '龙宫主层', '沉渊龙窖'] : ['云霄高塔', '宫殿主层', '地下一层', '最深地宫'];
      ctx.font = '750 10px system-ui, sans-serif'; ctx.fillStyle = 'rgba(236, 192, 108, 0.60)'; ctx.textAlign = 'right';
      tierNames.forEach((tn, row) => ctx.fillText(tn, gx0 - 12, gy0 + row * cellH + 28));

      for (const [idA, idB] of w.edges) {
        const a = w.rooms[idA], b = w.rooms[idB];
        if (!a || !b) continue;
        const ax = gx0 + a.gridX * cellW + 52, ay = gy0 + a.gridY * cellH + 24;
        const bx = gx0 + b.gridX * cellW + 52, by = gy0 + b.gridY * cellH + 24;
        const known = this.visitedRooms[idA] || this.visitedRooms[idB];
        ctx.save();
        ctx.strokeStyle = known ? 'rgba(236, 192, 108, 0.72)' : 'rgba(140, 120, 160, 0.24)';
        ctx.lineWidth = known ? 3.0 : 1.5;
        if (!known) ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.restore();
      }

      for (const r of w.roomList) {
        const rx = gx0 + r.gridX * cellW, ry = gy0 + r.gridY * cellH, rw = 104, rh = 48;
        const vis = !!this.visitedRooms[r.id];
        const isCur = r.id === this.currentRoomId;
        if (isCur) {
          ctx.save();
          ctx.strokeStyle = 'rgba(94, 255, 192, ' + (0.45 + 0.35 * Math.sin(t * 6)) + ')';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(rx - 3, ry - 3, rw + 6, rh + 6, 10); ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = isCur ? 'rgba(24, 88, 72, 0.96)' : (vis ? 'rgba(34, 18, 46, 0.94)' : 'rgba(20, 12, 28, 0.78)');
        ctx.strokeStyle = isCur ? '#5effc0' : (vis ? r.col : 'rgba(150, 132, 168, 0.32)');
        ctx.lineWidth = isCur ? 2.2 : 1.3;
        ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 8); ctx.fill(); ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = isCur ? '#ffffff' : (vis ? '#fff2e4' : '#8b7b94');
        ctx.font = '850 11px system-ui, sans-serif';
        ctx.fillText(vis ? r.name : ('? ' + r.code + '未知'), rx + rw * 0.5, ry + 20);

        const tags = [];
        if (isCur) tags.push('●当前');
        if (this.clearedRooms && this.clearedRooms[r.id]) tags.push('★肃清');
        if (r.isBossRoom) tags.push('☠Boss');
        else if (r.tier) tags.push('★'.repeat(r.tier));
        if (r.hasSealAltar) tags.push('🔥封印');
        if (r.hasForge) tags.push('🔨锻炉');
        if (r.hasShop) tags.push('🛒行商');
        if (r.hasCursedChest) tags.push('☠诅咒');
        if (r.eventTag) tags.push(r.eventTag);
        ctx.font = '700 9.5px system-ui, sans-serif';
        ctx.fillStyle = isCur ? '#8cffbe' : (vis ? r.col : '#685b74');
        ctx.fillText(tags.slice(0, 2).join(' '), rx + rw * 0.5, ry + 37);
      }

      // Dynamic Smart Route Guidance Banner at Map Bottom!
      const tip = isCh2Map
        ? (this.sealsBroken < 2
          ? '🎯 推荐路线：★龙门枢纽/秘宝阁 择圣物 → ↑★★珊瑚塔/龙骨云廊（龙印①） → ↓★★★龙骸窖/咒血龙池（龙印②）→ 镇魂殿与皇兄宝座！'
          : '🎯 双龙印已破！直冲东侧【★★★★龙卫镇魂殿】→ 踏入【☠紫渊堕龙宝座】直面皇兄《沧溟》！')
        : (this.sealsBroken < 2
          ? '🎯 难度递升路线：先在 ★正门/工坊 择圣物 → ↑★★高塔/云梢（封印①）发育 → ↓★★★古窖/血池（封印②）→ ★★★★地宫与天守！'
          : '🎯 双印已破！推荐路线：速冲东侧【★★★★赤甲精英结界厅】（2:30内可开速通宝门）→ 直抵【☠血月天守御殿】斩首鬼门将！');
      ctx.fillStyle = 'rgba(236, 192, 108, 0.12)';
      ctx.beginPath(); ctx.roundRect(ox + 22, oy + boxH - 42, boxW - 44, 26, 6); ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe38a'; ctx.font = '800 11px system-ui, sans-serif';
      ctx.fillText(tip, ox + boxW * 0.5, oy + boxH - 25);
      ctx.restore();
    }
  }

  global.FeiyueCombatArena = CombatArena;
})(window);
