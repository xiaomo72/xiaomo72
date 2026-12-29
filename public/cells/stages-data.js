/* ============================================================================
 * 绯月细胞 · Stage 1: 朱汐宫全境 (6800px × 960px 3-Tier Interconnected Metroidvania Map)
 * 6 Interconnected Multi-Elevation Zones with Upper/Mid/Lower Branches, Grapple Anchors,
 * Breakable Secret Walls, Lever-Operated Shortcut Gates & Dead-Cells Teleporter Shrines:
 *   1) ① 朱汐正门 (0 ~ 1100)     — Courtyard + High Rooftop Grapple Loft + Secret Wall #1
 *   2) ② 血竹三阁 (1100 ~ 2420)  — 3-Tier Vertical Forest (Canopy Grapple Route / Mid Attic / Lower Spikes)
 *   3) ③ 沉月古窖 (2420 ~ 3820)  — Deep Sunken Vault (y=632) + Hanging Bridges + Lever #1 + Secret Wall #2
 *   4) ④ 幽渊暗渠 (3820 ~ 4960)  — True Non-Linear Branch! Lower Deep Catacomb Vault (y=760) vs Upper Grapple Roofline (y=310) + Lever #2
 *   5) ⑤ 精英结界 (4960 ~ 5840)  — Sealed Trial Hall with Overhead Grapple Beams + Healing Spring
 *   6) ⑥ 血月天守 (5840 ~ 6800)  — Grand Torii Boss Roof Arena with High Grapple Rafters vs 《绯铠鬼门将》
 * ========================================================================== */
(function (global) {
  'use strict';

  function getPalaceFloorY(x) {
    // Zone 1 & Zone 2: Palace Courtyard & Blood Bamboo Valley (y = 472)
    if (x < 2420) return 472;
    // Descend stone stairs into Zone 3 Sunken Moon Cellar (472 -> 632)
    if (x < 2600) return 472 + Math.round(((x - 2420) / 180) * 160);
    // Zone 3 Sunken Moon Cellar Floor (y = 632)
    if (x < 3820) return 632;
    // Descend deeper stone stairs into Zone 4 Abyssal Aqueduct Catacomb (632 -> 760!)
    if (x < 3980) return 632 + Math.round(((x - 3820) / 160) * 128);
    // Zone 4 Deep Catacomb Floor (y = 760)
    if (x < 4740) return 760;
    // Grand ascending stairway back up to Zone 5 Elite Hall (760 -> 472)
    if (x < 4960) return 760 - Math.round(((x - 4740) / 220) * 288);
    // Zone 5 Elite Hall & Zone 6 Blood-Moon Tenshu Boss Roof (y = 472)
    return 472;
  }

  const STAGE_1_PALACE = {
    id: 'palace',
    index: 0,
    shortName: '第一图 · 朱汐宫全境',
    title: '第一关 · 朱汐宫全境',
    subtitle: '6800px 三层立体非直线探索 · 钩锁飞檐 / 暗渠分支 / 破墙秘室 / 机关捷径 / 传送石碑',
    featureTag: '🗺 6800px 三层立体互联大地图 · 忍丝钩锁 · 破墙秘室 · 机关闸门 · 传送石碑',
    bgSrc: './assets/stage-palace-bg.jpg?v=2d1',
    worldW: 6800,
    worldMinY: -40,
    worldMaxY: 885,
    wallL: 42,
    wallR: 6758,
    baseFloorY: 472,
    getFloorY: getPalaceFloorY,

    zones: [
      { id: 'gate',     name: '① 朱汐正门', x1: 0,    x2: 1100, spawnX: 180,  spawnY: 472, col: '#ff6e8e', sub: '绯樱石阶 · 钩锁飞檐与裂纹秘墙', biome: 'palace',     bgm: 'palace', bgmTitle: '绯樱夜月 · 朱汐正门（和风重混）' },
      { id: 'attic',    name: '② 血竹三阁', x1: 1100, x2: 2420, spawnX: 1165, spawnY: 472, col: '#7ce8a8', sub: '血竹云梢 · 上中下三层路线与竹影忍鬼', biome: 'bamboo',     bgm: 'bamboo', bgmTitle: '血竹幽径 · 太鼓疾风（重混版）' },
      { id: 'cellar',   name: '③ 沉月古窖', x1: 2420, x2: 3820, spawnX: 2630, spawnY: 632, col: '#c468ff', sub: '下沉古窖 · 青铜巨偶、机关拉杆与秘墙', biome: 'clocktower', bgm: 'cellar', bgmTitle: '沉月暗窖 · 幽渊石窟（暗调版）' },
      { id: 'catacomb', name: '④ 幽渊暗渠', x1: 3820, x2: 4960, spawnX: 3995, spawnY: 760, col: '#5ee8ff', sub: '双线分支 · 深渊暗渠宝库 / 高空飞檐捷径', biome: 'clocktower', bgm: 'cellar', bgmTitle: '幽渊暗渠 · 沉月深井（暗调版）' },
      { id: 'elite',    name: '⑤ 精英结界', x1: 4960, x2: 5840, spawnX: 5030, spawnY: 472, col: '#ff9642', sub: '红月封印厅 · 赤甲鬼将立体结界战', biome: 'palace',     bgm: 'elite',  bgmTitle: '赤甲鬼将 · 武士战鼓（重混版）' },
      { id: 'boss',     name: '⑥ 血月天守', x1: 5840, x2: 6800, spawnX: 5940, spawnY: 472, col: '#ff2b52', sub: '血月天守御殿 · 关底《绯铠鬼门将》', biome: 'tenshu',     bgm: 'boss',   bgmTitle: '业火修罗 · 血月太鼓决战' },
    ],

    // 3-Tier Interconnected Platforms (Upper Rooflines y~150-265 | Mid Galleries y~310-490 | Deep Catacomb Bridges y~540-670)
    platforms: [
      // Zone 1 (朱汐正门): Courtyard + High Grapple Roofline Secret Attic!
      { x: 68,   y: 318, w: 196, style: 'palace' },
      { x: 350,  y: 175, w: 235, style: 'palace' }, // Upper rooftop secret route (grapple up!)
      { x: 520,  y: 342, w: 220, style: 'palace' },
      { x: 840,  y: 342, w: 235, style: 'palace' }, // Leads to Secret Wall #1 hidden alcove!

      // Zone 2 (血竹三阁): TRUE 3-Tier Vertical Forest (Canopy / Mid Gallery / Lower Valley)
      { x: 1110, y: 352, w: 122, style: 'bamboo', moveAxis: 'y', amp: 64, spd: 1.85, ph: 0.0 }, // Vertical bamboo pulley lift
      { x: 1260, y: 274, w: 365, style: 'attic'  }, // Mid-tier west gallery
      { x: 1440, y: 146, w: 290, style: 'bamboo' }, // UPPER CANOPY ROUTE #1 (Grapple / Wall-jump!)
      { x: 1850, y: 146, w: 310, style: 'bamboo' }, // UPPER CANOPY ROUTE #2 (Golden Scroll Reward!)
      { x: 1765, y: 274, w: 380, style: 'attic'  }, // Mid-tier east gallery
      { x: 1625, y: 374, w: 135, style: 'bamboo' }, // Mid bridge
      { x: 2180, y: 342, w: 170, style: 'bamboo', moveAxis: 'y', amp: 58, spd: 1.70, ph: 1.1 }, // East elevator between Canopy & Floor

      // Zone 3 (沉月古窖): Multi-Tier Sunken Vault + Gliding Ferries + Secret Vault Alcove
      { x: 2630, y: 492, w: 220, style: 'cellar' },
      { x: 2940, y: 422, w: 265, style: 'clocktower' }, // Upper clockwork bridge with Lever #1!
      { x: 2810, y: 552, w: 156, style: 'cellar', moveAxis: 'x', amp: 95, spd: 1.45, ph: 0.6 }, // Gliding crypt ferry
      { x: 3270, y: 486, w: 215, style: 'cellar' },
      { x: 3525, y: 525, w: 245, style: 'clocktower' }, // Upper ledge over Secret Wall #2 vault!
      { x: 3210, y: 332, w: 210, style: 'clocktower' }, // High rafter grapple loft!

      // Zone 4 (幽渊暗渠): True Dual-Path Non-Linear Split!
      // --- UPPER ROOFLINE GRAPPLE SHORTCUT PATH (y = 310 ~ 410) ---
      { x: 3920, y: 412, w: 210, style: 'clocktower' },
      { x: 4220, y: 312, w: 270, style: 'clocktower' }, // High vaulted catwalk (bypass abyss OR drop-slam!)
      { x: 4585, y: 356, w: 240, style: 'clocktower' }, // Leads straight into Zone 5 upper balcony!
      // --- MID SUSPENSION BRIDGES (y = 540 ~ 620) ---
      { x: 4060, y: 608, w: 165, style: 'cellar', moveAxis: 'x', amp: 85, spd: 1.55, ph: 0.2 },
      { x: 4320, y: 540, w: 230, style: 'cellar' },
      { x: 4615, y: 610, w: 135, style: 'clocktower', moveAxis: 'y', amp: 92, spd: 1.50, ph: 0.9 }, // Deep catacomb lift up to Zone 5!
      // --- LOWER ABYSSAL VAULT TREASURY (y = 760 floor + gated treasure loft y = 656) ---
      { x: 4460, y: 658, w: 135, style: 'cellar' },

      // Zone 5 (精英结界): Elite Trial Hall Flanking Archer/Wraith Balconies
      { x: 5045, y: 326, w: 195, style: 'palace' },
      { x: 5535, y: 326, w: 195, style: 'palace' },

      // Zone 6 (血月天守): Blood-Moon Tenshu Boss Roof Flanking Gilded Eaves
      { x: 5980, y: 328, w: 195, style: 'tenshu' },
      { x: 6485, y: 328, w: 195, style: 'tenshu' },
    ],

    // Climbable / wall-jumpable vertical architectural shafts!
    pillars: [
      { x: 1690, y: 146, w: 26, h: 228 }, // Tall Bamboo Canopy wall-jump shaft!
      { x: 3165, y: 422, w: 26, h: 210 }, // Sunken Cellar vertical shaft!
      { x: 4520, y: 312, w: 26, h: 228 }, // Catacomb split vertical shaft!
    ],

    // Sekiro / Hollow Knight Overhead Grapple Lantern Anchors (Press C to zip & sling across vertical tiers!)
    grappleAnchors: [
      { id: 'ga_gate1',  x: 315,  y: 205 }, // Courtyard -> Rooftop Secret Loft
      { id: 'ga_gate2',  x: 745,  y: 210 }, // Rooftop -> East Gallery
      { id: 'ga_bam1',   x: 1365, y: 175 }, // Bamboo Mid -> Upper Canopy West
      { id: 'ga_bam2',   x: 1795, y: 165 }, // Canopy West -> Canopy East
      { id: 'ga_bam3',   x: 2265, y: 215 }, // Canopy East -> Crypt Entrance
      { id: 'ga_cel1',   x: 2880, y: 365 }, // Sunken Cellar -> Upper Clockwork Bridge
      { id: 'ga_cel2',   x: 3340, y: 295 }, // Cellar High Rafters
      { id: 'ga_cat1',   x: 4165, y: 265 }, // Catacomb Upper Grapple Line #1
      { id: 'ga_cat2',   x: 4535, y: 270 }, // Catacomb Upper Grapple Line #2
      { id: 'ga_cat3',   x: 4390, y: 475 }, // Catacomb Deep Abyss Escape Anchor
      { id: 'ga_el1',    x: 5270, y: 195 }, // Elite Hall Overhead Swing Beam West
      { id: 'ga_el2',    x: 5510, y: 195 }, // Elite Hall Overhead Swing Beam East
      { id: 'ga_boss1',  x: 6180, y: 205 }, // Boss Tenshu High Rafter West (dodge Ultimates!)
      { id: 'ga_boss2',  x: 6490, y: 205 }, // Boss Tenshu High Rafter East
    ],

    // Dead Cells / Hollow Knight Breakable Cracked Secret Walls (slash 2x to shatter & reveal hidden loot!)
    secretWalls: [
      { id: 'sw_gate',   x: 985,  y: 342, w: 28, h: 128, hp: 2, maxHp: 2, style: 'wood',  label: '裂纹朱壁' },
      { id: 'sw_cellar', x: 3560, y: 632, w: 30, h: 132, hp: 2, maxHp: 2, style: 'stone', label: '裂纹古墙' },
      { id: 'sw_cat',    x: 4680, y: 760, w: 30, h: 136, hp: 2, maxHp: 2, style: 'stone', label: '暗渠密墙' },
    ],

    // Metroidvania Lever-Operated Iron Shortcut / Treasury Gates!
    gates: [
      { id: 'gate_cellar_vault', x: 3440, y: 632, w: 24, h: 144, open: false, openFrac: 0, label: '古窖秘库铁闸' },
      { id: 'gate_cat_shortcut', x: 4795, y: 356, w: 24, h: 138, open: false, openFrac: 0, label: '飞檐捷径铁门' },
    ],
    levers: [
      { id: 'lev_cellar', x: 3060, y: 422, gateId: 'gate_cellar_vault', pulled: false, label: '古窖宝库机关' },
      { id: 'lev_cat',    x: 4520, y: 760, gateId: 'gate_cat_shortcut', pulled: false, label: '暗渠捷径机关' },
    ],

    // Dead Cells Interconnected Teleporter Shrines (Walk past to activate, press F to warp between activated stones!)
    teleporters: [
      { id: 'tp_gate',   x: 245,  y: 472, name: '朱汐正门石碑', activated: true  },
      { id: 'tp_bamboo', x: 1210, y: 472, name: '血竹林石碑',   activated: false },
      { id: 'tp_cellar', x: 2650, y: 632, name: '沉月古窖石碑', activated: false },
      { id: 'tp_cat',    x: 4040, y: 760, name: '幽渊暗渠石碑', activated: false },
      { id: 'tp_elite',  x: 5760, y: 472, name: '天守御前石碑', activated: false },
    ],

    // Floor spike pits (rewarding upper canopy / grapple / wall-jump traversal!)
    spikes: [
      { x: 1410, y: 472, w: 124 },
      { x: 1890, y: 472, w: 128 },
      { x: 4180, y: 760, w: 120 },
    ],

    // Destructible Crimson Oil Lantern Braziers
    braziers: [
      { x: 645,  y: 472 },
      { x: 1345, y: 472 },
      { x: 2110, y: 472 },
      { x: 2820, y: 632 },
      { x: 3190, y: 632 },
      { x: 4380, y: 760 },
      { x: 5380, y: 472 },
      { x: 6110, y: 472 },
      { x: 6560, y: 472 },
    ],

    // Destructible wooden crates & wine jars
    crates: [
      { x: 365,  y: 472, drop: 'cells' },
      { x: 470,  y: 175, drop: 'cells' },
      { x: 830,  y: 472, drop: 'food'  },
      { x: 1525, y: 274, drop: 'cells' },
      { x: 1580, y: 146, drop: 'food'  },
      { x: 2720, y: 632, drop: 'food'  },
      { x: 3340, y: 632, drop: 'cells' },
      { x: 4120, y: 760, drop: 'food'  },
      { x: 4445, y: 540, drop: 'cells' },
      { x: 5005, y: 472, drop: 'food'  },
      { x: 5915, y: 472, drop: 'food'  },
    ],

    // Rich Non-Linear Exploration Rewards: Secret Scrolls, Gated Vault Chests & Healing Springs!
    interactables: [
      { id: 'shrine_gate_roof', kind: 'shrine', x: 425,  y: 175, label: '飞檐秘藏卷轴' },
      { id: 'chest_gate_sec',   kind: 'chest',  x: 1038, y: 342, label: '秘墙绯月宝箱', behindWall: 'sw_gate' },
      { id: 'shrine_canopy',    kind: 'shrine', x: 2055, y: 146, label: '竹冠黄金卷轴' },
      { id: 'chest_cellar_sec', kind: 'chest',  x: 3645, y: 632, label: '古窖秘室宝箱', behindWall: 'sw_cellar' },
      { id: 'shrine_cat_vault', kind: 'shrine', x: 4740, y: 760, label: '暗渠秘室卷轴', behindWall: 'sw_cat' },
      { id: 'chest_cat_upper',  kind: 'chest',  x: 4355, y: 312, label: '飞檐绝顶宝箱' },
      { id: 'fountain_cat',     kind: 'spring', x: 3505, y: 632, label: '古窖灵泉' },
      { id: 'fountain_boss',    kind: 'spring', x: 5805, y: 472, label: '朱汐御前灵泉' },
    ],

    // Sealed Arena Trigger Zones (Elite Hall + Boss Throne Hall)
    arenas: {
      elite: {
        id: 'elite',
        triggerX: 5080,
        sealL: 4970,
        sealR: 5820,
        title: '⚔ 精英结界 · 朱汐执戟鬼将',
      },
      boss: {
        id: 'boss',
        triggerX: 5960,
        sealL: 5855,
        sealR: 6758,
        title: '☠ 关底 Boss · 绯铠鬼门将 · 业火修罗',
      },
    },

    // Rich 6-Zone Biome-Specific Enemy Ecosystem across all 3 Vertical Tiers!
    spawns: [
      // Zone 1 (朱汐正门): Palace Gate Garrison
      { type: 'palaceRonin',     x: 560,  y: 472, pMin: 430,  pMax: 760,  zone: 'gate' },
      { type: 'lanternArcher',   x: 645,  y: 342, pMin: 540,  pMax: 720,  zone: 'gate' },
      { type: 'crimsonHound',    x: 910,  y: 472, pMin: 760,  pMax: 1055, zone: 'gate' },

      // Zone 2 (血竹三阁): 3-Tier Bamboo Shinobi Ambush Forest!
      { type: 'bambooNinja',     x: 1320, y: 472, pMin: 1165, pMax: 1410, zone: 'attic' },
      { type: 'bambooNinja',     x: 1465, y: 274, pMin: 1275, pMax: 1605, zone: 'attic' },
      { type: 'bambooNinja',     x: 1965, y: 146, pMin: 1865, pMax: 2135, zone: 'attic' }, // Canopy ambusher!
      { type: 'crimsonHound',    x: 1715, y: 472, pMin: 1555, pMax: 1870, zone: 'attic' },
      { type: 'bambooNinja',     x: 1920, y: 274, pMin: 1785, pMax: 2125, zone: 'attic' },
      { type: 'bambooNinja',     x: 2195, y: 472, pMin: 2040, pMax: 2380, zone: 'attic' },

      // Zone 3 (沉月古窖): Sunken Crypt Clockwork Golems & Floating Soul-Bell Wraiths!
      { type: 'clockGolem',      x: 2790, y: 632, pMin: 2635, pMax: 2980, zone: 'cellar' },
      { type: 'cryptBellWraith', x: 2740, y: 492, pMin: 2645, pMax: 2835, zone: 'cellar' },
      { type: 'cryptBellWraith', x: 3080, y: 422, pMin: 2960, pMax: 3190, zone: 'cellar' },
      { type: 'clockGolem',      x: 3260, y: 632, pMin: 3040, pMax: 3420, zone: 'cellar' },
      { type: 'bambooNinja',     x: 3360, y: 486, pMin: 3280, pMax: 3470, zone: 'cellar' },

      // Zone 4 (幽渊暗渠): Non-Linear Dual-Route Abyssal Garrison!
      { type: 'bambooNinja',     x: 4345, y: 312, pMin: 4240, pMax: 4470, zone: 'catacomb' }, // Upper roofline guard
      { type: 'cryptBellWraith', x: 4410, y: 540, pMin: 4330, pMax: 4540, zone: 'catacomb' }, // Mid bridge wraith
      { type: 'clockGolem',      x: 4120, y: 760, pMin: 3995, pMax: 4290, zone: 'catacomb' }, // Lower abyssal golem #1
      { type: 'clockGolem',      x: 4480, y: 760, pMin: 4310, pMax: 4655, zone: 'catacomb' }, // Lower abyssal golem #2
      { type: 'bambooNinja',     x: 4695, y: 356, pMin: 4600, pMax: 4780, zone: 'catacomb' }, // Shortcut gate guard

      // Zone 5 (精英结界): Sealed Elite Trial Hall
      { type: 'palaceElite',     x: 5420, y: 472, pMin: 5050, pMax: 5750, zone: 'elite', arenaId: 'elite' },
      { type: 'bambooNinja',     x: 5140, y: 326, pMin: 5060, pMax: 5225, zone: 'elite', arenaId: 'elite' },
      { type: 'cryptBellWraith', x: 5625, y: 326, pMin: 5550, pMax: 5715, zone: 'elite', arenaId: 'elite' },

      // Zone 6 (血月天守): Final Boss Grand Throne Hall
      { type: 'palaceBoss',      x: 6460, y: 472, pMin: 5910, pMax: 6710, zone: 'boss',  arenaId: 'boss' },
    ],

    lanterns: [
      { x: 238,  y: 334 }, { x: 480,  y: 334 }, { x: 724,  y: 334 },
      { x: 1210, y: 334 }, { x: 1460, y: 172 }, { x: 1760, y: 334 }, { x: 2040, y: 172 },
      { x: 2680, y: 430 }, { x: 3040, y: 430 }, { x: 3420, y: 430 },
      { x: 4050, y: 520 }, { x: 4420, y: 460 }, { x: 4690, y: 560 },
      { x: 5140, y: 334 }, { x: 5400, y: 334 }, { x: 5660, y: 334 },
      { x: 6040, y: 334 }, { x: 6340, y: 334 }, { x: 6620, y: 334 },
    ],
  };

  const BC_TIERS = [
    { bc: 0, name: '0BC · 初入朱汐', hpMult: 1.00, dmgMult: 1.00, cellMult: 1.0, desc: '6800px 三层立体大地图' },
    { bc: 1, name: '1BC · 猩红苦难', hpMult: 1.30, dmgMult: 1.22, cellMult: 1.4, desc: '敌血+30% · 攻+22% · 细胞×1.4' },
    { bc: 2, name: '2BC · 血月修罗', hpMult: 1.65, dmgMult: 1.45, cellMult: 1.9, desc: '敌血+65% · 攻+45% · 细胞×1.9' },
    { bc: 3, name: '3BC · 绝境绯月', hpMult: 2.05, dmgMult: 1.72, cellMult: 2.6, desc: '敌血×2 · 攻+72% · 细胞×2.6' },
  ];

  global.FEIYUE_STAGE1 = STAGE_1_PALACE;
  global.FEIYUE_STAGES = [STAGE_1_PALACE];
  global.FEIYUE_BC_TIERS = BC_TIERS;
})(window);
