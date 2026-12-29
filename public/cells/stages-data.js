/* ============================================================================
 * 绯月细胞 · Stage 1: 朱汐宫全境 (5200px Multi-Elevation Dead Cells Level Blueprint)
 * 5 Distinct Interconnected Architectural Zones:
 *   1) 朱汐正门庭院   (x:    0 ~ 1100, floor 472) — Patrol intro, secret scroll loft, crates
 *   2) 断廊双层阁楼   (x: 1100 ~ 2260, floor 472 + upper attic 266) — 2-story combat, spike pits, wall-jump shaft
 *   3) 下沉血池地窖   (x: 2260 ~ 3320, sunken floor 632!) — Real 160px drop, stone vault, hanging catwalks, cursed chest
 *   4) 赤甲精英结界厅 (x: 3320 ~ 4220, floor 472) — Sealed crimson barrier fight vs 赤甲执戟精英 + archer balconies
 *   5) 朱汐大殿Boss厅 (x: 4220 ~ 5200, floor 472) — Grand Torii entrance & Stage 1 Final Boss 《绯铠鬼门将 · 业火修罗》
 * ========================================================================== */
(function (global) {
  'use strict';

  function getPalaceFloorY(x) {
    if (x < 2260) return 472;
    if (x < 2440) {
      // Smooth 4-step stone staircase descending from 472 -> 632
      const t = (x - 2260) / 180;
      return 472 + Math.round(t * 160);
    }
    if (x < 3140) return 632; // Deep subterranean blood-pool cellar!
    if (x < 3320) {
      // Smooth stone staircase ascending back from 632 -> 472
      const t = (x - 3140) / 180;
      return 632 - Math.round(t * 160);
    }
    return 472;
  }

  const STAGE_1_PALACE = {
    id: 'palace',
    index: 0,
    shortName: '第一图 · 朱汐宫全境',
    title: '第一关 · 朱汐宫全境',
    subtitle: '五区立体探索 · 正门 / 双层阁楼 / 血池地窖 / 精英结界 / 鬼门将大殿',
    featureTag: '🗺 5200px 五区立体大地图 · 实景巡逻 · 宝箱祭坛 · 关底 Boss',
    bgSrc: './assets/stage-palace-bg.jpg?v=2d1',
    worldW: 5200,
    worldMinY: 0,
    worldMaxY: 730,
    wallL: 42,
    wallR: 5158,
    baseFloorY: 472,
    getFloorY: getPalaceFloorY,

    zones: [
      { id: 'gate',    name: '① 朱汐正门', x1: 0,    x2: 1100, spawnX: 180,  spawnY: 472, col: '#ff6e8e', sub: '绯樱石阶 · 宫廷哨卫与隐藏阁台', biome: 'palace',     bgm: 'palace', bgmTitle: '绯樱夜月 · 朱汐正门（和风重混）' },
      { id: 'attic',   name: '② 血竹双阁', x1: 1100, x2: 2260, spawnX: 1160, spawnY: 472, col: '#7ce8a8', sub: '血竹幽径 · 竹影忍鬼伏击与高低双路线', biome: 'bamboo',     bgm: 'bamboo', bgmTitle: '血竹幽径 · 太鼓疾风（重混版）' },
      { id: 'cellar',  name: '③ 沉月地窖', x1: 2260, x2: 3320, spawnX: 2470, spawnY: 632, col: '#c468ff', sub: '沉月古窖 · 青铜巨偶与悬魂鬼钟', biome: 'clocktower', bgm: 'cellar', bgmTitle: '沉月暗窖 · 幽渊石窟（暗调版）' },
      { id: 'elite',   name: '④ 精英结界', x1: 3320, x2: 4220, spawnX: 3390, spawnY: 472, col: '#ff9642', sub: '红月封印厅 · 赤甲鬼将与忍鬼鬼钟合击', biome: 'palace',     bgm: 'elite',  bgmTitle: '赤甲鬼将 · 武士战鼓（重混版）' },
      { id: 'boss',    name: '⑤ 血月天守', x1: 4220, x2: 5200, spawnX: 4320, spawnY: 472, col: '#ff2b52', sub: '血月天守御殿 · 关底《绯铠鬼门将》', biome: 'tenshu',     bgm: 'boss',   bgmTitle: '业火修罗 · 血月太鼓决战' },
    ],

    // Multi-elevation platforms + Moving Elevators & Gliding Crypt Catwalks for genuine non-linear vertical traversal!
    platforms: [
      // Zone 1: Courtyard secret scroll loft & mid eave
      { x: 68,   y: 318, w: 196, style: 'palace' },
      { x: 520,  y: 342, w: 220, style: 'palace' },
      { x: 890,  y: 368, w: 155, style: 'palace' },

      // Zone 2 (Blood Bamboo Dual-Route): Vertical Lift + High Bamboo Canopy Route vs Low Spike Courtyard!
      { x: 1090, y: 356, w: 122, style: 'bamboo', moveAxis: 'y', amp: 56, spd: 1.85, ph: 0.0 }, // Vertical bamboo pulley lift!
      { x: 1225, y: 264, w: 390, style: 'attic'  }, // High route west canopy gallery
      { x: 1735, y: 264, w: 395, style: 'attic'  }, // High route east canopy gallery (Scroll Shrine!)
      { x: 1565, y: 372, w: 145, style: 'bamboo' }, // Mid bridge between high & low routes
      { x: 2110, y: 358, w: 132, style: 'bamboo' },

      // Zone 3 (Sunken Clocktower Cellar): Gliding Horizontal Crypt Bridge + Multi-Level Catwalks!
      { x: 2490, y: 494, w: 215, style: 'cellar' },
      { x: 2790, y: 438, w: 245, style: 'cellar' },
      { x: 2680, y: 552, w: 152, style: 'cellar', moveAxis: 'x', amp: 88, spd: 1.45, ph: 0.7 }, // Gliding crypt ferry!
      { x: 3060, y: 520, w: 145, style: 'cellar', moveAxis: 'y', amp: 46, spd: 1.65, ph: 1.2 }, // Exit vertical lift!

      // Zone 4: Elite Trial Hall flanking archer watch balconies
      { x: 3420, y: 330, w: 190, style: 'palace' },
      { x: 3915, y: 330, w: 190, style: 'palace' },

      // Zone 5: Blood-Moon Tenshu Boss Roof flanking gilded eaves
      { x: 4355, y: 332, w: 190, style: 'palace' },
      { x: 4865, y: 332, w: 190, style: 'palace' },
    ],

    // Climbable / wall-jumpable architectural pillars (gives Feiyue's wall-slide real level traversal value!)
    pillars: [
      { x: 1630, y: 264, w: 26, h: 112 },
      { x: 3115, y: 472, w: 26, h: 160 },
    ],

    // Floor spike pits in Zone 2 lower corridor (encourages jumping or taking the 2nd-floor attic route!)
    spikes: [
      { x: 1405, y: 472, w: 120 },
      { x: 1850, y: 472, w: 120 },
    ],

    // Destructible Crimson Oil Lantern Braziers placed tactically near enemy packs & boss arena
    braziers: [
      { x: 645,  y: 472 },
      { x: 1335, y: 472 },
      { x: 2045, y: 472 },
      { x: 2660, y: 632 },
      { x: 2980, y: 632 },
      { x: 3760, y: 472 },
      { x: 4475, y: 472 },
      { x: 4935, y: 472 },
    ],

    // Destructible wooden crates & wine jars dropping healing dango & turquoise cells!
    crates: [
      { x: 365,  y: 472, drop: 'cells' },
      { x: 830,  y: 472, drop: 'food'  },
      { x: 1465, y: 264, drop: 'cells' },
      { x: 2540, y: 632, drop: 'food'  },
      { x: 3035, y: 632, drop: 'cells' },
      { x: 3375, y: 472, drop: 'food'  },
      { x: 4295, y: 472, drop: 'food'  },
    ],

    // Interactive Golden Scroll Shrines & Cursed/Crimson Treasure Chests (press F to claim!)
    interactables: [
      { id: 'shrine_gate',   kind: 'shrine', x: 155,  y: 318, label: '隐藏卷轴祭坛' },
      { id: 'shrine_attic',  kind: 'shrine', x: 1995, y: 264, label: '阁楼黄金卷轴' },
      { id: 'chest_cellar',  kind: 'chest',  x: 2825, y: 632, label: '地窖绯月宝箱' },
      { id: 'fountain_boss', kind: 'spring', x: 4160, y: 472, label: '朱汐回血灵泉' },
    ],

    // Sealed Arena Trigger Zones (Elite Hall + Boss Throne Hall!)
    arenas: {
      elite: {
        id: 'elite',
        triggerX: 3440,
        sealL: 3328,
        sealR: 4195,
        title: '⚔ 精英结界 · 朱汐执戟鬼将',
      },
      boss: {
        id: 'boss',
        triggerX: 4330,
        sealL: 4230,
        sealR: 5158,
        title: '☠ 关底 Boss · 绯铠鬼门将 · 业火修罗',
      },
    },

    // Pre-placed biome-exclusive enemies living naturally across the entire 5200px level!
    spawns: [
      // Zone 1 (朱汐正门): Palace Gate Garrison
      { type: 'palaceRonin',     x: 560,  y: 472, pMin: 430,  pMax: 760,  zone: 'gate' },
      { type: 'lanternArcher',   x: 645,  y: 342, pMin: 540,  pMax: 720,  zone: 'gate' },
      { type: 'crimsonHound',    x: 910,  y: 472, pMin: 760,  pMax: 1055, zone: 'gate' },

      // Zone 2 (血竹双阁): Blood Bamboo Shinobi Ambush Ecosystem!
      { type: 'bambooNinja',     x: 1320, y: 472, pMin: 1165, pMax: 1410, zone: 'attic' },
      { type: 'bambooNinja',     x: 1465, y: 264, pMin: 1255, pMax: 1595, zone: 'attic' },
      { type: 'crimsonHound',    x: 1690, y: 472, pMin: 1550, pMax: 1830, zone: 'attic' },
      { type: 'bambooNinja',     x: 1915, y: 264, pMin: 1755, pMax: 2095, zone: 'attic' },
      { type: 'bambooNinja',     x: 2085, y: 472, pMin: 1980, pMax: 2210, zone: 'attic' },

      // Zone 3 (沉月地窖): Sunken Crypt Clockwork Golems & Floating Soul-Bell Wraiths!
      { type: 'clockGolem',      x: 2640, y: 632, pMin: 2475, pMax: 2845, zone: 'cellar' },
      { type: 'cryptBellWraith', x: 2610, y: 494, pMin: 2510, pMax: 2690, zone: 'cellar' },
      { type: 'cryptBellWraith', x: 2915, y: 438, pMin: 2810, pMax: 3025, zone: 'cellar' },
      { type: 'clockGolem',      x: 2985, y: 632, pMin: 2780, pMax: 3115, zone: 'cellar' },

      // Zone 4 (精英结界): Sealed Elite Trial Hall (Crimson Halberd Elite + Shinobi & Bell Wraith support!)
      { type: 'palaceElite',     x: 3820, y: 472, pMin: 3420, pMax: 4120, zone: 'elite', arenaId: 'elite' },
      { type: 'bambooNinja',     x: 3515, y: 330, pMin: 3435, pMax: 3595, zone: 'elite', arenaId: 'elite' },
      { type: 'cryptBellWraith', x: 4010, y: 330, pMin: 3930, pMax: 4090, zone: 'elite', arenaId: 'elite' },

      // Zone 5 (血月天守): Final Boss Grand Throne Hall
      { type: 'palaceBoss',      x: 4860, y: 472, pMin: 4280, pMax: 5110, zone: 'boss',  arenaId: 'boss' },
    ],

    lanterns: [
      { x: 238,  y: 334 }, { x: 480,  y: 334 }, { x: 724,  y: 334 },
      { x: 1196, y: 334 }, { x: 1440, y: 172 }, { x: 1680, y: 334 }, { x: 1960, y: 172 },
      { x: 2560, y: 430 }, { x: 2860, y: 430 }, { x: 3120, y: 430 },
      { x: 3540, y: 334 }, { x: 3770, y: 334 }, { x: 4010, y: 334 },
      { x: 4440, y: 334 }, { x: 4710, y: 334 }, { x: 4980, y: 334 },
    ],
  };

  const BC_TIERS = [
    { bc: 0, name: '0BC · 初入朱汐', hpMult: 1.00, dmgMult: 1.00, cellMult: 1.0, desc: '标准大地图探索' },
    { bc: 1, name: '1BC · 猩红苦难', hpMult: 1.30, dmgMult: 1.22, cellMult: 1.4, desc: '敌血+30% · 攻+22% · 细胞×1.4' },
    { bc: 2, name: '2BC · 血月修罗', hpMult: 1.65, dmgMult: 1.45, cellMult: 1.9, desc: '敌血+65% · 攻+45% · 细胞×1.9' },
    { bc: 3, name: '3BC · 绝境绯月', hpMult: 2.05, dmgMult: 1.72, cellMult: 2.6, desc: '敌血×2 · 攻+72% · 细胞×2.6' },
  ];

  global.FEIYUE_STAGE1 = STAGE_1_PALACE;
  global.FEIYUE_STAGES = [STAGE_1_PALACE];
  global.FEIYUE_BC_TIERS = BC_TIERS;
})(window);
