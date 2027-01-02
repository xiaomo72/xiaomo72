/* ============================================================================
 * 绯月细胞 · Stage 1: 朱汐宫立体大迷宫 (11-Room 4-Tier 2D Metroidvania World!)
 * Total explorable world span: ~19,200px across 11 deeply interconnected rooms
 * arranged on a genuine 5-column × 4-row 2D grid (NOT a 1D straight line!):
 *
 *   Row 0 (Sky / Tower):      [R2 望月高塔] ═══ [R3 血竹云梢·印①] ──┐
 *                                  ║                   ║            │
 *   Row 1 (Main Palace):  [R0 藏书工坊] ═ [R1 朱汐正门] ═ [R4 血竹幽径] ═ [R9 精英结界] ═ [R10 血月天守]
 *                                  │           ║                   ║            ▲
 *   Row 2 (Subterranean): [R6 幽渊宝库] ═ [R5 沉月古窖] ═ [R7 深渊血池·印②] ───┘ (捷径升井!)
 *                                              ║                   ║
 *   Row 3 (Deepest Crypt):                     └─── [R8 咒钟地宫·试炼房] ───┘
 * ========================================================================== */
(function (global) {
  'use strict';

  function flatFloor(y) { return () => y; }

  function slopedFloor(yLeft, x1, x2, yRight) {
    return (x) => {
      if (x <= x1) return yLeft;
      if (x >= x2) return yRight;
      const t = (x - x1) / (x2 - x1);
      return Math.round(yLeft + (yRight - yLeft) * t);
    };
  }

  function basinFloor(yOuter, x1, x2, yDeep, x3, x4) {
    return (x) => {
      if (x < x1) return yOuter;
      if (x < x2) return yOuter + Math.round(((x - x1) / (x2 - x1)) * (yDeep - yOuter));
      if (x < x3) return yDeep;
      if (x < x4) return yDeep - Math.round(((x - x3) / (x4 - x3)) * (yDeep - yOuter));
      return yOuter;
    };
  }

  const ROOMS = {
    // ==================== ROW 1, COL 0: 绯樱藏书工坊 (West Safe Wing · Shop & Secret Start) ====================
    r0_workshop: {
      id: 'r0_workshop', code: '西翼', name: '绯樱藏书工坊', tier: 1, tierTag: '★ 序幕安全区',
      sub: '西翼秘阁 · 行商、朱汐锻刀炉（升阶/重铸/双重祝福）与妖狐赌坊',
      gridX: 0, gridY: 1, col: '#ff9eb8', biome: 'workshop', bgm: 'palace', bgmTitle: '绯樱夜月 · 藏书工坊（和风重混）',
      worldW: 1360, worldMinY: 0, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasShop: true, hasForge: true, hasTeleporter: true, eventTag: '🎲赌坊',
      platforms: [
        { x: 140, y: 330, w: 240, style: 'palace' },
        { x: 520, y: 265, w: 260, style: 'palace' },
        { x: 890, y: 342, w: 220, style: 'palace' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_r0_1', x: 430, y: 215 },
        { id: 'ga_r0_2', x: 840, y: 215 },
      ],
      secretWalls: [
        { id: 'sw_r0_book', x: 260, y: 472, w: 28, h: 130, hp: 2, maxHp: 2, style: 'wood', label: '藏书暗壁' },
      ],
      gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_r0', x: 1080, y: 472, name: '藏书工坊石碑', activated: false }],
      shops: [{ id: 'shop_r0', x: 640, y: 472, label: '朱汐月魄行商' }],
      braziers: [{ x: 460, y: 472 }],
      crates: [
        { x: 350, y: 472, drop: 'cells' },
        { x: 650, y: 265, drop: 'cells' },
        { x: 980, y: 342, drop: 'food' },
      ],
      pots: [
        { x: 520, y: 472 },
        { x: 920, y: 472 },
      ],
      interactables: [
        { id: 'shrine_r0_sec', kind: 'shrine',     x: 155, y: 472, label: '暗壁秘藏卷轴', behindWall: 'sw_r0_book' },
        { id: 'spring_r0',     kind: 'spring',     x: 185, y: 330, label: '工坊净手灵泉' },
        { id: 'forge_r0',      kind: 'forgeAnvil', x: 825, y: 472, label: '🔥 朱汐锻刀炉（升阶/重铸/双重祝福）' },
        { id: 'gamble_r0',     kind: 'foxGambler', x: 650, y: 265, label: '🎲 妖狐血赌坊（豪赌神器/掀桌）' },
      ],
      doors: [
        { id: 'east', x: 1295, y: 472, dir: 'right', toRoom: 'r1_gate', toDoor: 'west', label: '→ 朱汐正门枢纽', autoEdge: true },
      ],
      spawns: [
        { type: 'palaceRonin', x: 1020, y: 472, pMin: 940, pMax: 1180 },
      ],
      lanterns: [{ x: 240, y: 310 }, { x: 640, y: 310 }, { x: 1060, y: 310 }],
    },

    // ==================== ROW 1, COL 1: 朱汐正门枢纽 (Central 4-Way Crossroads!) ====================
    r1_gate: {
      id: 'r1_gate', code: '枢纽', name: '朱汐正门枢纽', tier: 1, tierTag: '★ 序幕热身',
      sub: '四向十字中庭 · ←工坊 / →血竹幽径 / ↑望月高塔 / ↓沉月古窖',
      gridX: 1, gridY: 1, col: '#ff6e8e', biome: 'palace', bgm: 'palace', bgmTitle: '绯樱夜月 · 朱汐正门（和风重混）',
      worldW: 1960, worldMinY: -40, worldMaxY: 580, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasTeleporter: true, eventTag: '⚔剑魂',
      platforms: [
        { x: 260,  y: 338, w: 220, style: 'palace' },
        { x: 520,  y: 266, w: 118, style: 'palace' }, // Smooth stepping eave up to Tower Gate!
        { x: 650,  y: 330, w: 240, style: 'palace' },
        { x: 820,  y: 196, w: 300, style: 'palace' }, // Upper tower gate balcony!
        { x: 1180, y: 336, w: 240, style: 'palace' },
        { x: 1520, y: 356, w: 210, style: 'palace' },
      ],
      pillars: [{ x: 750, y: 196, w: 26, h: 140 }],
      grappleAnchors: [
        { id: 'ga_r1_1', x: 560,  y: 225 },
        { id: 'ga_r1_2', x: 1150, y: 210 },
        { id: 'ga_r1_3', x: 1470, y: 245 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_r1', x: 430, y: 472, name: '朱汐正门石碑', activated: true }],
      shops: [],
      braziers: [{ x: 760, y: 472 }, { x: 1420, y: 472 }],
      hangingBraziers: [
        { x: 1320, y: 232, chainTop: 80 },
      ],
      slamFloors: [
        { id: 'sf_r1', x: 1465, y: 472, w: 96, rarity: 1 },
      ],
      signposts: [
        { x: 170,  y: 472, lines: ['← 藏书工坊', '行商 · 秘藏'] },
        { x: 1770, y: 472, lines: ['→ 血竹幽径', '忍鬼 · 云梢'] },
      ],
      crates: [
        { x: 340, y: 472, drop: 'cells' },
        { x: 1290, y: 336, drop: 'food' },
      ],
      pots: [
        { x: 600, y: 472 },
        { x: 1120, y: 472 },
        { x: 1520, y: 472 },
      ],
      interactables: [
        { id: 'relic_start', kind: 'relicShrine', x: 525, y: 472, label: '⛩ 择取开局红月圣物（流派三选一）' },
        { id: 'duel_r1',     kind: 'duelEvent',   x: 690, y: 472, label: '⚔ 浪人残魂碑（修罗剑决/明王金身）' },
        { id: 'shrine_r1',   kind: 'shrine',      x: 350, y: 338, label: '正门初阶卷轴' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 472, dir: 'left',  toRoom: 'r0_workshop', toDoor: 'east',   label: '← 绯樱藏书工坊（商贩）', autoEdge: true },
        { id: 'up',   x: 970,  y: 196, dir: 'up',    toRoom: 'r2_tower',    toDoor: 'bottom', label: '↑ 攀登 · 望月高塔' },
        { id: 'down', x: 1030, y: 472, dir: 'down',  toRoom: 'r5_cellar',   toDoor: 'up',     label: '↓ 下潜 · 沉月古窖' },
        { id: 'east', x: 1895, y: 472, dir: 'right', toRoom: 'r4_bamboo',   toDoor: 'west',   label: '→ 血竹幽径', autoEdge: true },
      ],
      // Tier 1 Pacing: 3 well-spaced starter foes (Ronin -> Pyro Gremlin Bombardier -> East Hound) for crisp warm-up!
      spawns: [
        { type: 'palaceRonin',   x: 840,  y: 472, pMin: 680,  pMax: 1020 },
        { type: 'pyroGremlin',   x: 1290, y: 336, pMin: 1190, pMax: 1410 },
        { type: 'crimsonHound',  x: 1610, y: 472, pMin: 1420, pMax: 1790 },
      ],
      lanterns: [{ x: 240, y: 320 }, { x: 640, y: 320 }, { x: 1030, y: 320 }, { x: 1480, y: 320 }, { x: 1780, y: 320 }],
    },

    // ==================== ROW 0, COL 1: 望月高塔 (True Vertical Climb Tower!) ====================
    r2_tower: {
      id: 'r2_tower', code: '高塔', name: '望月高塔', tier: 2, tierTag: '★★ 进阶探索',
      sub: '四层纵深钟楼竖塔 · 蹬墙、升降梯与钩锁直冲云霄',
      gridX: 1, gridY: 0, col: '#ffd982', biome: 'tower', bgm: 'palace', bgmTitle: '望月高塔 · 绯月扶摇（和风重混）',
      worldW: 1440, worldMinY: -360, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472), eventTag: '📦伪匣',
      platforms: [
        // 1st -> 4th vertical tower floors!
        { x: 160, y: 342, w: 320, style: 'attic' },
        { x: 640, y: 330, w: 280, style: 'palace', moveAxis: 'y', amp: 76, spd: 1.7, ph: 0 },
        { x: 960, y: 240, w: 330, style: 'attic' },
        { x: 260, y: 150, w: 360, style: 'attic' },
        { x: 720, y: 48,  w: 280, style: 'palace', moveAxis: 'x', amp: 95, spd: 1.45, ph: 0.5 },
        { x: 180, y: -76, w: 340, style: 'tenshu' },
        { x: 540, y: -112, w: 125, style: 'crumble', crumble: true },
        { x: 680, y: -150, w: 620, style: 'tenshu' }, // Tower Summit Bridge leading East to Canopy!
      ],
      pillars: [
        { x: 540, y: -76, w: 26, h: 240 },
        { x: 1020, y: 48, w: 26, h: 192 },
      ],
      grappleAnchors: [
        { id: 'ga_r2_1', x: 560, y: 240 },
        { id: 'ga_r2_2', x: 860, y: 120 },
        { id: 'ga_r2_3', x: 460, y: 10 },
        { id: 'ga_r2_4', x: 620, y: -175 },
        { id: 'ga_r2_5', x: 760, y: -185 },
      ],
      jumpPads: [
        { x: 520, y: 472, power: 790 },
        { x: 1180, y: 240, power: 760 },
      ],
      updrafts: [
        { x: 615, yTop: -165, yBot: 472, w: 86 },
      ],
      pogoBells: [
        { id: 'pb_r2_1', x: 540, y: 215, chainTop: 60 },
        { id: 'pb_r2_2', x: 605, y: -168, chainTop: -310 },
      ],
      secretWalls: [
        { id: 'sw_r2_top', x: 295, y: -76, w: 28, h: 124, hp: 2, maxHp: 2, style: 'wood', label: '塔顶秘壁' },
      ],
      gates: [], levers: [], spikes: [], teleporters: [], shops: [],
      braziers: [{ x: 350, y: 150 }, { x: 980, y: -150 }],
      pendulums: [
        { x: 960, y: -305, len: 138, amp: 0.72, spd: 2.05, ph: 0 },
      ],
      crates: [{ x: 1120, y: 240, drop: 'cells' }, { x: 430, y: 342, drop: 'food' }],
      pots: [{ x: 260, y: 342 }, { x: 1050, y: -150 }],
      interactables: [
        { id: 'chest_r2_sec', kind: 'chest',      x: 225,  y: -76, label: '望月塔顶秘宝', behindWall: 'sw_r2_top' },
        { id: 'mimic_r2',     kind: 'mimicChest', x: 1150, y: 240, label: '望月朱金秘匣' },
      ],
      doors: [
        { id: 'bottom', x: 720,  y: 472,  dir: 'down',  toRoom: 'r1_gate',   toDoor: 'up',   label: '↓ 返回 · 朱汐正门枢纽' },
        { id: 'east',   x: 1255, y: -150, dir: 'right', toRoom: 'r3_canopy', toDoor: 'west', label: '→ 血竹云梢（封印祭坛①）' },
      ],
      // Tier 2 Pacing: 1 distinct foe per vertical tower floor (introduces Mirror Dancer on 3rd floor!)
      spawns: [
        { type: 'lanternArcher', x: 310,  y: 342,  pMin: 180, pMax: 450 },
        { type: 'bambooNinja',   x: 1060, y: 240,  pMin: 980, pMax: 1240 },
        { type: 'mirrorDancer',  x: 440,  y: 150,  pMin: 280, pMax: 590 },
        { type: 'umbrellaTengu', x: 860,  y: -150, pMin: 710, pMax: 1180 },
      ],
      lanterns: [{ x: 320, y: 260 }, { x: 1080, y: 160 }, { x: 400, y: 60 }, { x: 920, y: -210 }],
    },

    // ==================== ROW 0, COL 2: 血竹云梢 (Sky Canopy + First Blood-Moon Seal Altar!) ====================
    r3_canopy: {
      id: 'r3_canopy', code: '云梢', name: '血竹云梢天桥', tier: 2, tierTag: '★★ 进阶探索',
      sub: '树冠高空忍道 · 血月封印祭坛① 与飞檐钩锁捷径',
      gridX: 2, gridY: 0, col: '#7ce8a8', biome: 'bamboo', bgm: 'bamboo', bgmTitle: '血竹云梢 · 太鼓疾风（重混版）',
      worldW: 2040, worldMinY: -40, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasSealAltar: true, hasTeleporter: true,
      platforms: [
        { x: 140,  y: 310, w: 320, style: 'bamboo' },
        { x: 560,  y: 235, w: 300, style: 'bamboo', moveAxis: 'y', amp: 56, spd: 1.8, ph: 0.4 },
        { x: 960,  y: 176, w: 360, style: 'attic'  }, // High Seal Altar Shrine Platform!
        { x: 1420, y: 268, w: 340, style: 'bamboo' },
        { x: 640,  y: 368, w: 260, style: 'bamboo' },
        { x: 1180, y: 368, w: 175, style: 'crumble', crumble: true },
      ],
      pillars: [{ x: 1365, y: 176, w: 26, h: 200 }],
      grappleAnchors: [
        { id: 'ga_r3_1', x: 500,  y: 185 },
        { id: 'ga_r3_2', x: 900,  y: 130 },
        { id: 'ga_r3_3', x: 1370, y: 145 },
        { id: 'ga_r3_4', x: 1760, y: 205 },
      ],
      jumpPads: [
        { x: 450, y: 472, power: 760 },
        { x: 1450, y: 472, power: 760 },
      ],
      secretWalls: [],
      gates: [
        { id: 'gate_r3_short', x: 1860, y: 472, w: 26, h: 150, open: false, openFrac: 0, label: '云梢直降捷径闸' },
      ],
      levers: [
        { id: 'lev_r3_short', x: 1775, y: 472, gateId: 'gate_r3_short', pulled: false, label: '开启云梢单向捷径' },
      ],
      pogoBells: [
        { id: 'pb_r3_1', x: 575,  y: 382, chainTop: 240 },
        { id: 'pb_r3_2', x: 655,  y: 368, chainTop: 240 },
        { id: 'pb_r3_3', x: 1235, y: 382, chainTop: 200 },
        { id: 'pb_r3_4', x: 1320, y: 368, chainTop: 200 },
      ],
      spikes: [{ x: 520, y: 472, w: 180 }, { x: 1180, y: 472, w: 180 }],
      teleporters: [{ id: 'tp_r3', x: 260, y: 472, name: '血竹云梢石碑', activated: false }],
      shops: [],
      braziers: [{ x: 1040, y: 176 }, { x: 1620, y: 472 }],
      crates: [{ x: 760, y: 368, drop: 'food' }, { x: 1520, y: 268, drop: 'cells' }],
      interactables: [
        { id: 'seal_canopy', kind: 'sealAltar', x: 1140, y: 176, label: '血月封印祭坛① · 云梢之印' },
        { id: 'shrine_r3',   kind: 'shrine',    x: 1595, y: 268, label: '云梢秘传卷轴' },
        { id: 'bench_r3',    kind: 'restBench', x: 1715, y: 268, label: '🍵 云梢观月石凳', quote: '绯月悬梢，竹雨洗刃。百鬼未歇，且饮半盏残茶。' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 310, dir: 'left',  toRoom: 'r2_tower',  toDoor: 'east',  label: '← 返回 · 望月高塔' },
        { id: 'down', x: 840,  y: 472, dir: 'down',  toRoom: 'r4_bamboo', toDoor: 'up',    label: '↓ 跃下 · 血竹幽径' },
        { id: 'east', x: 1970, y: 472, dir: 'right', toRoom: 'r9_elite',  toDoor: 'upper', label: '→ 空降突入 · 精英结界上层', autoEdge: true },
      ],
      // Tier 2 Sky Canopy: 4 spaced aerial & agile foes guarding Seal Altar ① (introduces Pyro Gremlin & Miasma Toad!)
      spawns: [
        { type: 'bambooNinja',     x: 340,  y: 310, pMin: 160,  pMax: 440 },
        { type: 'pyroGremlin',     x: 740,  y: 368, pMin: 650,  pMax: 880 },
        { type: 'cryptBellWraith', x: 1540, y: 268, pMin: 1440, pMax: 1730 },
        { type: 'miasmaToad',      x: 1620, y: 472, pMin: 1420, pMax: 1860 },
      ],
      lanterns: [{ x: 280, y: 240 }, { x: 860, y: 260 }, { x: 1140, y: 120 }, { x: 1640, y: 210 }],
    },

    // ==================== ROW 1, COL 2: 血竹幽径 (Main Mid Forest & East Hub) ====================
    r4_bamboo: {
      id: 'r4_bamboo', code: '竹径', name: '血竹幽径', tier: 2, tierTag: '★★ 进阶探索',
      sub: '翠雾竹海 · 竹影忍鬼伏击圈 · ↑云梢 / ↓深渊血池 / →精英结界',
      gridX: 2, gridY: 1, col: '#58d68d', biome: 'bamboo', bgm: 'bamboo', bgmTitle: '血竹幽径 · 太鼓疾风（重混版）',
      worldW: 2120, worldMinY: -40, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      platforms: [
        { x: 240,  y: 344, w: 220, style: 'bamboo', moveAxis: 'y', amp: 60, spd: 1.85, ph: 0 },
        { x: 540,  y: 256, w: 360, style: 'attic'  },
        { x: 1040, y: 256, w: 360, style: 'attic'  },
        { x: 920,  y: 368, w: 150, style: 'bamboo' },
        { x: 1520, y: 332, w: 260, style: 'bamboo' },
      ],
      pillars: [{ x: 960, y: 256, w: 26, h: 120 }],
      grappleAnchors: [
        { id: 'ga_r4_1', x: 480,  y: 210 },
        { id: 'ga_r4_2', x: 980,  y: 175 },
        { id: 'ga_r4_3', x: 1480, y: 215 },
      ],
      secretWalls: [],
      gates: [
        { id: 'gate_r4_east', x: 1860, y: 472, w: 26, h: 156, open: false, openFrac: 0, label: '东翼结界铁闸' },
      ],
      levers: [
        { id: 'lev_r4_attic', x: 1320, y: 256, gateId: 'gate_r4_east', pulled: false, label: '血竹东闸机关' },
      ],
      spikes: [{ x: 640, y: 472, w: 130 }, { x: 1240, y: 472, w: 130 }],
      teleporters: [], shops: [],
      braziers: [{ x: 520, y: 472 }, { x: 1580, y: 472 }],
      hangingBraziers: [
        { x: 960,  y: 204, chainTop: 60 },
        { x: 1620, y: 210, chainTop: 60 },
      ],
      slamFloors: [
        { id: 'sf_r4', x: 990, y: 472, w: 100, rarity: 2 },
      ],
      pressureTraps: [
        { id: 'pt_r4_1', x: 870, y: 472, shooterX: 1170, shooterY: 426, dir: -1, cd: 0, pressT: 0 },
      ],
      signposts: [
        { x: 185, y: 472, lines: ['← 正门枢纽'] },
        { x: 1930, y: 472, lines: ['→ 精英结界厅', '2:30 速通门'] },
      ],
      crates: [{ x: 740, y: 256, drop: 'cells' }, { x: 1640, y: 332, drop: 'food' }],
      pots: [{ x: 460, y: 472 }, { x: 1460, y: 472 }],
      interactables: [
        { id: 'chal_r4',  kind: 'challengeAltar', x: 1490, y: 472, label: '⚔ 血月死斗试炼碑（双波精锐·大赏）' },
        { id: 'chest_r4', kind: 'chest',          x: 1590, y: 332, label: '竹海绯月宝箱' },
        { id: 'bench_r4', kind: 'restBench',      x: 1735, y: 332, label: '🍵 竹海赏樱石凳', quote: '竹海深处无归途，唯有剑鸣伴寒雨。' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 472, dir: 'left',  toRoom: 'r1_gate',   toDoor: 'east', label: '← 返回 · 朱汐正门枢纽', autoEdge: true },
        { id: 'up',   x: 700,  y: 256, dir: 'up',    toRoom: 'r3_canopy', toDoor: 'down', label: '↑ 攀上 · 血竹云梢' },
        { id: 'down', x: 1120, y: 472, dir: 'down',  toRoom: 'r7_abyss',  toDoor: 'up',   label: '↓ 深入 · 深渊血池暗渠' },
        { id: 'east', x: 2055, y: 472, dir: 'right', toRoom: 'r9_elite',  toDoor: 'west', label: '→ 精英结界大殿', autoEdge: true },
      ],
      // Tier 2 Bamboo Forest: 4 evenly-spaced foes (Miasma Toad + Mirror Dancer + Kamikaze + Umbrella Tengu!)
      spawns: [
        { type: 'miasmaToad',      x: 420,  y: 472, pMin: 220,  pMax: 600 },
        { type: 'crimsonKamikaze', x: 880,  y: 295, pMin: 640,  pMax: 1140 },
        { type: 'mirrorDancer',    x: 1200, y: 256, pMin: 1060, pMax: 1360 },
        { type: 'umbrellaTengu',   x: 1620, y: 472, pMin: 1420, pMax: 1820 },
      ],
      lanterns: [{ x: 280, y: 320 }, { x: 720, y: 170 }, { x: 1180, y: 170 }, { x: 1680, y: 320 }],
    },

    // ==================== ROW 2, COL 1: 沉月古窖 (Underground Level 1 Hub!) ====================
    r5_cellar: {
      id: 'r5_cellar', code: '古窖', name: '沉月古窖', tier: 3, tierTag: '★★★ 深渊高危',
      sub: '地下一层枢纽 · 青铜镇窖巨偶 · ←幽渊宝库 / →深渊血池 / ↓咒钟地宫',
      gridX: 1, gridY: 2, col: '#c468ff', biome: 'clocktower', bgm: 'cellar', bgmTitle: '沉月暗窖 · 幽渊石窟（暗调版）',
      worldW: 2020, worldMinY: 0, worldMaxY: 700, baseFloorY: 590,
      getFloorY: basinFloor(472, 220, 380, 590, 1640, 1800),
      hasTeleporter: true, eventTag: '🩸血杯',
      platforms: [
        { x: 460,  y: 452, w: 230, style: 'cellar' },
        { x: 820,  y: 382, w: 280, style: 'clocktower' },
        { x: 680,  y: 510, w: 165, style: 'cellar', moveAxis: 'x', amp: 95, spd: 1.5, ph: 0.4 },
        { x: 1220, y: 446, w: 260, style: 'clocktower' },
      ],
      pillars: [{ x: 1135, y: 382, w: 26, h: 208 }],
      grappleAnchors: [
        { id: 'ga_r5_1', x: 760,  y: 310 },
        { id: 'ga_r5_2', x: 1180, y: 300 },
        { id: 'ga_r5_3', x: 1560, y: 365 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_r5', x: 520, y: 590, name: '沉月古窖石碑', activated: false }],
      shops: [],
      braziers: [{ x: 820, y: 590 }, { x: 1380, y: 590 }],
      hangingBraziers: [
        { x: 760,  y: 288, chainTop: 110 },
        { x: 1320, y: 296, chainTop: 110 },
      ],
      hangingBells: [
        { x: 735,  y: 392, chainTop: 160 },
        { x: 1465, y: 365, chainTop: 160 },
      ],
      slamFloors: [
        { id: 'sf_r5', x: 435, y: 590, w: 96, rarity: 2 },
      ],
      pendulums: [
        { x: 1155, y: 382, len: 186, amp: 0.78, spd: 1.9, ph: 0.5 },
      ],
      pressureTraps: [
        { id: 'pt_r5_1', x: 880, y: 590, shooterX: 590, shooterY: 546, dir: 1, cd: 0, pressT: 0 },
      ],
      toxicPools: [
        { x: 1185, y: 590, w: 120 },
      ],
      signposts: [
        { x: 175,  y: 472, lines: ['← 幽渊宝库', '☠ 诅咒宝箱'] },
        { x: 1835, y: 472, lines: ['→ 深渊血池', '🔥 封印祭坛②'] },
      ],
      crates: [{ x: 640, y: 590, drop: 'food' }, { x: 960, y: 382, drop: 'cells' }],
      pots: [{ x: 710, y: 590 }, { x: 1460, y: 590 }],
      interactables: [
        { id: 'blood_r5',  kind: 'bloodAltar', x: 565,  y: 452, label: '🩸 绯月恶魔血杯（立契/血咒/净化）' },
        { id: 'spring_r5', kind: 'spring',     x: 1350, y: 446, label: '古窖寒泉' },
      ],
      doors: [
        { id: 'up',   x: 960,  y: 382, dir: 'up',    toRoom: 'r1_gate',  toDoor: 'down', label: '↑ 返回 · 朱汐正门枢纽' },
        { id: 'west', x: 72,   y: 472, dir: 'left',  toRoom: 'r6_vault', toDoor: 'east', label: '← 幽渊宝库（诅咒宝箱）', autoEdge: true },
        { id: 'down', x: 1020, y: 590, dir: 'down',  toRoom: 'r8_crypt', toDoor: 'west', label: '↓ 深入地底 · 咒钟地宫试炼' },
        { id: 'east', x: 1955, y: 472, dir: 'right', toRoom: 'r7_abyss', toDoor: 'west', label: '→ 深渊血池（封印祭坛②）', autoEdge: true },
      ],
      // Tier 3 Subterranean Hub: 5 foes — introduces Blood-Chain Warden + Shield Maiden + Bronze Golem + Bell Wraith!
      spawns: [
        { type: 'clockGolem',       x: 760,  y: 590, pMin: 580,  pMax: 980 },
        { type: 'soulShrineMaiden', x: 960,  y: 382, pMin: 830,  pMax: 1080 },
        { type: 'crimsonKamikaze',  x: 1140, y: 465, pMin: 900,  pMax: 1380 },
        { type: 'cryptBellWraith',  x: 1350, y: 446, pMin: 1240, pMax: 1460 },
        { type: 'chainWarden',      x: 1480, y: 590, pMin: 1240, pMax: 1620, affix: 'flame' },
      ],
      lanterns: [{ x: 340, y: 380 }, { x: 820, y: 440 }, { x: 1280, y: 440 }, { x: 1720, y: 380 }],
    },

    // ==================== ROW 2, COL 0: 幽渊宝库 (West Subterranean Treasure & Cursed Chest Room!) ====================
    r6_vault: {
      id: 'r6_vault', code: '宝库', name: '幽渊藏宝骨库', tier: 3, tierTag: '★★★ 深渊高危',
      sub: '高危秘宝支线 · 裂纹密墙、拉杆铁闸与【绯月诅咒宝箱】',
      gridX: 0, gridY: 2, col: '#f2b84b', biome: 'vault', bgm: 'cellar', bgmTitle: '幽渊宝库 · 沉月秘窟（暗调版）',
      worldW: 1520, worldMinY: 0, worldMaxY: 600, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasCursedChest: true,
      platforms: [
        { x: 180, y: 320, w: 320, style: 'clocktower' },
        { x: 640, y: 270, w: 280, style: 'cellar', moveAxis: 'x', amp: 70, spd: 1.5, ph: 0 },
        { x: 1020, y: 332, w: 250, style: 'clocktower' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_r6_1', x: 540, y: 205 },
        { id: 'ga_r6_2', x: 960, y: 205 },
      ],
      secretWalls: [
        { id: 'sw_r6_gold', x: 260, y: 472, w: 30, h: 136, hp: 2, maxHp: 2, style: 'stone', label: '骨库裂纹密墙' },
      ],
      gates: [
        { id: 'gate_r6_cursed', x: 480, y: 472, w: 26, h: 150, open: false, openFrac: 0, label: '宝库诅咒铁闸' },
      ],
      levers: [
        { id: 'lev_r6', x: 320, y: 320, gateId: 'gate_r6_cursed', pulled: false, label: '开启宝库铁闸' },
      ],
      spikes: [{ x: 740, y: 472, w: 140 }],
      teleporters: [], shops: [],
      braziers: [{ x: 640, y: 472 }, { x: 1020, y: 472 }],
      hangingBells: [
        { x: 1085, y: 255, chainTop: 70 },
      ],
      crates: [{ x: 1120, y: 332, drop: 'cells' }, { x: 940, y: 472, drop: 'food' }],
      pots: [{ x: 600, y: 472 }, { x: 1260, y: 472 }],
      interactables: [
        { id: 'cursed_r6',  kind: 'cursedChest',    x: 365, y: 472, label: '☠ 绯月诅咒宝箱（双倍奖励）' },
        { id: 'chal_r6',    kind: 'challengeAltar', x: 960, y: 472, label: '⚔ 骨库血战试炼碑（双波精锐·大赏）' },
        { id: 'shrine_r6',  kind: 'shrine',         x: 145, y: 472, label: '密墙黄金卷轴', behindWall: 'sw_r6_gold' },
      ],
      doors: [
        { id: 'east', x: 1455, y: 472, dir: 'right', toRoom: 'r5_cellar', toDoor: 'west', label: '→ 返回 · 沉月古窖', autoEdge: true },
      ],
      spawns: [
        { type: 'chainWarden',      x: 1080, y: 472, pMin: 910,  pMax: 1320 },
        { type: 'soulShrineMaiden', x: 1140, y: 332, pMin: 1030, pMax: 1250 },
        { type: 'pyroGremlin',      x: 780,  y: 270, pMin: 660,  pMax: 900 },
        { type: 'crimsonKamikaze',  x: 680,  y: 350, pMin: 540,  pMax: 880 },
        { type: 'mirrorDancer',     x: 340,  y: 320, pMin: 200,  pMax: 480 },
      ],
      lanterns: [{ x: 320, y: 310 }, { x: 780, y: 310 }, { x: 1220, y: 310 }],
    },

    // ==================== ROW 2, COL 2: 深渊血池暗渠 (Seal Altar ② + Shortcut Lift to Elite!) ====================
    r7_abyss: {
      id: 'r7_abyss', code: '暗渠', name: '深渊血池暗渠', tier: 3, tierTag: '★★★ 深渊高危',
      sub: '地下深渊枢纽 · 血月封印祭坛② · 打通捷径升井直抵精英厅',
      gridX: 2, gridY: 2, col: '#5ee8ff', biome: 'vault', bgm: 'cellar', bgmTitle: '幽渊暗渠 · 沉月深井（暗调版）',
      worldW: 2140, worldMinY: 0, worldMaxY: 740, baseFloorY: 620,
      getFloorY: basinFloor(472, 200, 380, 620, 1740, 1920),
      hasSealAltar: true, hasTeleporter: true, eventTag: '📦伪匣',
      platforms: [
        { x: 460,  y: 472, w: 230, style: 'clocktower' },
        { x: 780,  y: 380, w: 280, style: 'clocktower' },
        { x: 960,  y: 525, w: 170, style: 'cellar', moveAxis: 'x', amp: 95, spd: 1.55, ph: 0.2 },
        { x: 1220, y: 425, w: 280, style: 'clocktower' },
        { x: 1090, y: 518, w: 145, style: 'crumble', crumble: true },
        { x: 1580, y: 500, w: 145, style: 'clocktower', moveAxis: 'y', amp: 92, spd: 1.5, ph: 0.8 },
      ],
      pillars: [{ x: 1140, y: 380, w: 26, h: 240 }],
      grappleAnchors: [
        { id: 'ga_r7_1', x: 720,  y: 315 },
        { id: 'ga_r7_2', x: 1150, y: 310 },
        { id: 'ga_r7_3', x: 1560, y: 335 },
      ],
      jumpPads: [
        { x: 580, y: 620, power: 780 },
        { x: 1680, y: 620, power: 780 },
      ],
      updrafts: [
        { x: 1755, yTop: 410, yBot: 620, w: 90 },
      ],
      pogoBells: [
        { id: 'pb_r7_1', x: 845,  y: 515, chainTop: 380 },
        { id: 'pb_r7_2', x: 925,  y: 505, chainTop: 380 },
        { id: 'pb_r7_3', x: 1515, y: 515, chainTop: 380 },
        { id: 'pb_r7_4', x: 1595, y: 505, chainTop: 380 },
      ],
      secretWalls: [],
      gates: [
        { id: 'gate_r7_short', x: 1965, y: 472, w: 26, h: 150, open: false, openFrac: 0, label: '深渊升井捷径闸' },
      ],
      levers: [
        { id: 'lev_r7_short', x: 1890, y: 472, gateId: 'gate_r7_short', pulled: false, label: '开启深渊单向捷径' },
      ],
      spikes: [{ x: 640, y: 620, w: 130 }, { x: 1320, y: 620, w: 130 }],
      teleporters: [{ id: 'tp_r7', x: 455, y: 620, name: '深渊暗渠石碑', activated: false }],
      shops: [],
      braziers: [{ x: 920, y: 620 }, { x: 1520, y: 620 }],
      pendulums: [
        { x: 980,  y: 416, len: 184, amp: 0.78, spd: 2.0, ph: 0.2 },
        { x: 1420, y: 425, len: 178, amp: 0.74, spd: 1.8, ph: 1.7 },
      ],
      pressureTraps: [
        { id: 'pt_r7_1', x: 1180, y: 620, shooterX: 1560, shooterY: 576, dir: -1, cd: 0, pressT: 0 },
      ],
      toxicPools: [
        { x: 810,  y: 620, w: 140 },
        { x: 1485, y: 620, w: 140 },
      ],
      signposts: [
        { x: 400,  y: 620, lines: ['↓ 咒钟地宫', '★★★★ 死斗试炼'] },
        { x: 1815, y: 472, lines: ['→ 精英结界厅', '升降捷径直抵'] },
      ],
      crates: [{ x: 540, y: 472, drop: 'cells' }, { x: 1360, y: 425, drop: 'food' }],
      interactables: [
        { id: 'seal_abyss', kind: 'sealAltar',  x: 1080, y: 620, label: '血月封印祭坛② · 幽渊之印' },
        { id: 'mimic_r7',   kind: 'mimicChest', x: 1360, y: 425, label: '幽渊黄金秘宝箱' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 472, dir: 'left',  toRoom: 'r5_cellar', toDoor: 'east',  label: '← 返回 · 沉月古窖', autoEdge: true },
        { id: 'up',   x: 910,  y: 380, dir: 'up',    toRoom: 'r4_bamboo', toDoor: 'down',  label: '↑ 攀回 · 血竹幽径' },
        { id: 'down', x: 1240, y: 620, dir: 'down',  toRoom: 'r8_crypt',  toDoor: 'east',  label: '↓ 深潜 · 咒钟地宫试炼' },
        { id: 'east', x: 2075, y: 472, dir: 'right', toRoom: 'r9_elite',  toDoor: 'lower', label: '↑ 升降捷径 · 直抵精英结界', autoEdge: true },
      ],
      spawns: [
        { type: 'chainWarden',      x: 840,  y: 620, pMin: 780,  pMax: 1120 },
        { type: 'soulShrineMaiden', x: 1080, y: 478, pMin: 940,  pMax: 1260 },
        { type: 'cryptBellWraith',  x: 900,  y: 380, pMin: 800,  pMax: 1040 },
        { type: 'pyroGremlin',      x: 1350, y: 425, pMin: 1240, pMax: 1480 },
        { type: 'crimsonKamikaze',  x: 1480, y: 465, pMin: 1260, pMax: 1680 },
        { type: 'miasmaToad',       x: 1560, y: 620, pMin: 1460, pMax: 1710, affix: 'storm' },
      ],
      lanterns: [{ x: 360, y: 420 }, { x: 880, y: 480 }, { x: 1360, y: 480 }, { x: 1800, y: 420 }],
    },

    // ==================== ROW 3, COL 2: 咒钟地宫试炼房 (Deepest Underground Optional Gauntlet!) ====================
    r8_crypt: {
      id: 'r8_crypt', code: '地宫', name: '咒钟地宫 · 死斗试炼', tier: 4, tierTag: '★★★★ 终极死斗',
      sub: '最深层古窖斗技场 · 肃清重甲与鬼钟合击即获双秘宝！',
      gridX: 2, gridY: 3, col: '#b66bff', biome: 'crypt', bgm: 'elite', bgmTitle: '咒钟地宫 · 幽冥死斗（重混版）',
      worldW: 1620, worldMinY: 0, worldMaxY: 600, baseFloorY: 472,
      getFloorY: flatFloor(472),
      platforms: [
        { x: 240,  y: 332, w: 220, style: 'clocktower' },
        { x: 660,  y: 266, w: 300, style: 'clocktower' },
        { x: 1140, y: 332, w: 220, style: 'clocktower' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_r8_1', x: 540,  y: 205 },
        { id: 'ga_r8_2', x: 1060, y: 205 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [], teleporters: [], shops: [],
      braziers: [{ x: 480, y: 472 }, { x: 1140, y: 472 }],
      hangingBells: [
        { x: 560,  y: 230, chainTop: 60 },
        { x: 1060, y: 230, chainTop: 60 },
      ],
      crates: [{ x: 810, y: 266, drop: 'food' }],
      pots: [{ x: 320, y: 472 }, { x: 1300, y: 472 }],
      interactables: [
        { id: 'shrine_r8_1', kind: 'shrine', x: 740, y: 266, label: '地宫试炼卷轴' },
        { id: 'chest_r8_2',  kind: 'chest',  x: 880, y: 266, label: '咒钟秘藏宝箱' },
      ],
      doors: [
        { id: 'west', x: 110,  y: 472, dir: 'up', toRoom: 'r5_cellar', toDoor: 'down', label: '↑ 返回 · 沉月古窖' },
        { id: 'east', x: 1510, y: 472, dir: 'up', toRoom: 'r7_abyss',  toDoor: 'down', label: '↑ 升至 · 深渊血池暗渠' },
      ],
      // Tier 4 Deepest Crypt Gauntlet: 7-enemy high-intensity arena battle showcasing full r44 roster!
      spawns: [
        { type: 'clockGolem',       x: 620,  y: 472, pMin: 340,  pMax: 920 },
        { type: 'chainWarden',      x: 1080, y: 472, pMin: 780,  pMax: 1340, affix: 'flame' },
        { type: 'soulShrineMaiden', x: 810,  y: 266, pMin: 680,  pMax: 940 },
        { type: 'mirrorDancer',     x: 450,  y: 472, pMin: 240,  pMax: 780,  affix: 'phantom' },
        { type: 'miasmaToad',       x: 1020, y: 472, pMin: 760,  pMax: 1320 },
        { type: 'pyroGremlin',      x: 340,  y: 332, pMin: 255,  pMax: 445 },
        { type: 'cryptBellWraith',  x: 1240, y: 332, pMin: 1155, pMax: 1345 },
      ],
      lanterns: [{ x: 360, y: 310 }, { x: 810, y: 260 }, { x: 1260, y: 310 }],
    },

    // ==================== ROW 1, COL 3: 精英结界大殿 (Mid-Boss Hall + Boss Prep Shrine!) ====================
    r9_elite: {
      id: 'r9_elite', code: '结界', name: '赤甲精英结界厅', tier: 4, tierTag: '★★★★ 御前强阵',
      sub: '三路汇合御前试炼 · 击败《赤甲执戟鬼将》开启天守御殿',
      gridX: 3, gridY: 1, col: '#ff9642', biome: 'palace', bgm: 'elite', bgmTitle: '赤甲鬼将 · 武士战鼓（重混版）',
      worldW: 1780, worldMinY: -20, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasTeleporter: true, hasShop: true, hasForge: true, eventTag: '🩸血杯',
      platforms: [
        { x: 280,  y: 326, w: 220, style: 'palace' },
        { x: 960,  y: 326, w: 220, style: 'palace' },
        { x: 1340, y: 346, w: 220, style: 'palace' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_r9_1', x: 560,  y: 195 },
        { id: 'ga_r9_2', x: 900,  y: 195 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_r9', x: 1590, y: 472, name: '天守御前石碑', activated: false }],
      shops: [{ id: 'shop_r9', x: 1365, y: 472, label: '御前月魄行商' }],
      braziers: [{ x: 680, y: 472 }, { x: 860, y: 472 }],
      hangingBraziers: [
        { x: 780, y: 218, chainTop: 60 },
      ],
      crates: [{ x: 200, y: 472, drop: 'food' }, { x: 1440, y: 346, drop: 'cells' }],
      interactables: [
        { id: 'timed_r9',  kind: 'timedVault', x: 255,  y: 472, limitSec: 150, label: '⏱ 2:30 疾风速通宝门' },
        { id: 'forge_r9',  kind: 'forgeAnvil', x: 1495, y: 472, label: '🔥 御前锻刀炉（升阶传说/双重祝福）' },
        { id: 'blood_r9',  kind: 'bloodAltar', x: 1380, y: 346, label: '🩸 御前恶魔血杯（决战前赌命强化）' },
        { id: 'spring_r9', kind: 'spring',     x: 1660, y: 472, label: '御前朱汐灵泉' },
      ],
      arenas: {
        elite: { id: 'elite', triggerX: 360, sealL: 160, sealR: 1240, title: '⚔ 精英结界 · 朱汐执戟鬼将' },
      },
      doors: [
        { id: 'west',  x: 72,   y: 472, dir: 'left',  toRoom: 'r4_bamboo', toDoor: 'east', label: '← 返回 · 血竹幽径', autoEdge: true },
        { id: 'upper', x: 120,  y: 326, dir: 'up',    toRoom: 'r3_canopy', toDoor: 'east', label: '↑ 返回 · 血竹云梢' },
        { id: 'lower', x: 185,  y: 472, dir: 'down',  toRoom: 'r7_abyss',  toDoor: 'east', label: '↓ 升降捷径 · 深渊血池' },
        { id: 'east',  x: 1715, y: 472, dir: 'right', toRoom: 'r10_boss',  toDoor: 'west', label: '→ 血月天守御殿（关底 Boss）', autoEdge: true },
      ],
      // Tier 4 Mid-Boss Hall: Elite Halberd General + Mutated Storm Shinobi + Bell Wraith + Kamikaze!
      spawns: [
        { type: 'palaceElite',     x: 820,  y: 472, pMin: 260, pMax: 1180, arenaId: 'elite' },
        { type: 'bambooNinja',     x: 380,  y: 326, pMin: 295, pMax: 485,  arenaId: 'elite', affix: 'storm' },
        { type: 'cryptBellWraith', x: 1060, y: 326, pMin: 975, pMax: 1165, arenaId: 'elite' },
        { type: 'crimsonKamikaze', x: 640,  y: 265, pMin: 340, pMax: 1080, arenaId: 'elite' },
      ],
      lanterns: [{ x: 340, y: 310 }, { x: 760, y: 310 }, { x: 1120, y: 310 }, { x: 1540, y: 310 }],
    },

    // ==================== ROW 1, COL 4: 血月天守御殿 (Final Boss Arena!) ====================
    r10_boss: {
      id: 'r10_boss', code: '天守', name: '血月天守御殿', tier: 4, tierTag: '☠ 关底终战',
      sub: '第一关终战 · 《绯铠鬼门将 · 业火修罗》与高梁钩锁空战',
      gridX: 4, gridY: 1, col: '#ff2b52', biome: 'tenshu', bgm: 'boss', bgmTitle: '业火修罗 · 血月太鼓决战',
      worldW: 1360, worldMinY: -20, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      isBossRoom: true,
      platforms: [
        { x: 200, y: 326, w: 205, style: 'tenshu' },
        { x: 945, y: 326, w: 205, style: 'tenshu' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_r10_1', x: 460, y: 195 },
        { id: 'ga_r10_2', x: 890, y: 195 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [], teleporters: [], shops: [],
      braziers: [{ x: 340, y: 472 }, { x: 1010, y: 472 }],
      crates: [{ x: 140, y: 472, drop: 'food' }],
      interactables: [],
      arenas: {
        boss: { id: 'boss', triggerX: 280, sealL: 80, sealR: 1310, title: '☠ 关底 Boss · 绯铠鬼门将 · 业火修罗' },
      },
      doors: [
        { id: 'west', x: 64, y: 472, dir: 'left', toRoom: 'r9_elite', toDoor: 'east', label: '← 返回 · 精英结界厅', autoEdge: true },
      ],
      spawns: [
        { type: 'palaceBoss', x: 1020, y: 472, pMin: 160, pMax: 1260, arenaId: 'boss' },
      ],
      lanterns: [{ x: 280, y: 320 }, { x: 680, y: 320 }, { x: 1080, y: 320 }],
    },
  };

  // Ordered room list & explicit connections for 2D Metroidvania Map rendering!
  const ROOM_LIST = Object.values(ROOMS);
  const WORLD_EDGES = [
    ['r0_workshop', 'r1_gate'],
    ['r1_gate', 'r2_tower'],
    ['r1_gate', 'r4_bamboo'],
    ['r1_gate', 'r5_cellar'],
    ['r2_tower', 'r3_canopy'],
    ['r3_canopy', 'r4_bamboo'],
    ['r3_canopy', 'r9_elite'],
    ['r4_bamboo', 'r7_abyss'],
    ['r4_bamboo', 'r9_elite'],
    ['r5_cellar', 'r6_vault'],
    ['r5_cellar', 'r7_abyss'],
    ['r5_cellar', 'r8_crypt'],
    ['r7_abyss', 'r8_crypt'],
    ['r7_abyss', 'r9_elite'],
    ['r9_elite', 'r10_boss'],
  ];

  const BC_TIERS = [
    { bc: 0, name: '初阶 · 初入朱汐', hpMult: 1.00, dmgMult: 1.00, cellMult: 1.00, desc: '11 房间 4 层立体大迷宫 · 紧凑硬核平衡' },
    { bc: 1, name: '一阶 · 猩红苦难', hpMult: 1.35, dmgMult: 1.28, cellMult: 1.45, desc: '敌血+35% · 攻+28% · 月魄×1.45' },
    { bc: 2, name: '二阶 · 血月修罗', hpMult: 1.75, dmgMult: 1.55, cellMult: 2.00, desc: '敌血+75% · 攻+55% · 月魄×2.0' },
    { bc: 3, name: '三阶 · 绝境血月', hpMult: 2.25, dmgMult: 1.85, cellMult: 2.80, desc: '敌血×2.25 · 攻+85% · 月魄×2.8' },
  ];

  // ==================== CHAPTER 2: 紫渊堕龙宫 (9-Room Corrupted Dragon Clan Labyrinth!) ====================
  const CH2_ROOMS = {
    // ROW 1, COL 0: 龙宫秘宝阁 (West Safe Sanctuary)
    d0_sanctuary: {
      id: 'd0_sanctuary', code: '秘阁', name: '龙宫秘宝阁', tier: 1, tierTag: '★ 龙渊安全区',
      sub: '紫渊西翼 · 龙宫行商、紫渊淬龙炉、深渊赌坊与古脉暗壁',
      chapterId: 'ch2', gridX: 0, gridY: 1, col: '#b68cff', biome: 'dragon_palace', bgm: 'dragon_palace', bgmTitle: '紫渊残歌 · 龙宫秘阁',
      worldW: 1380, worldMinY: 0, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasShop: true, hasForge: true, hasTeleporter: true, eventTag: '🎲赌坊',
      platforms: [
        { x: 140, y: 332, w: 240, style: 'dragon_jade' },
        { x: 520, y: 266, w: 260, style: 'dragon_jade' },
        { x: 890, y: 342, w: 220, style: 'dragon_jade' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_d0_1', x: 430, y: 215 },
        { id: 'ga_d0_2', x: 840, y: 215 },
      ],
      secretWalls: [
        { id: 'sw_d0_coral', x: 260, y: 472, w: 28, h: 130, hp: 2, maxHp: 2, style: 'stone', label: '珊瑚裂纹暗壁' },
      ],
      gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_d0', x: 1080, y: 472, name: '龙宫秘阁石碑', activated: false }],
      shops: [{ id: 'shop_d0', x: 640, y: 472, label: '龙宫月魄行商' }],
      braziers: [{ x: 460, y: 472 }],
      crates: [
        { x: 350, y: 472, drop: 'cells' },
        { x: 650, y: 266, drop: 'cells' },
        { x: 980, y: 342, drop: 'food' },
      ],
      pots: [{ x: 520, y: 472 }, { x: 920, y: 472 }],
      interactables: [
        { id: 'shrine_d0_sec', kind: 'shrine',     x: 155, y: 472, label: '古老龙脉暗壁卷轴', behindWall: 'sw_d0_coral' },
        { id: 'spring_d0',     kind: 'spring',     x: 185, y: 332, label: '净渊灵泉' },
        { id: 'forge_d0',      kind: 'forgeAnvil', x: 825, y: 472, label: '🔥 紫渊淬龙炉（升阶/重铸/双重祝福）' },
        { id: 'gamble_d0',     kind: 'foxGambler', x: 650, y: 266, label: '🎲 深渊血赌坊（豪赌神器/掀桌）' },
      ],
      doors: [
        { id: 'east', x: 1315, y: 472, dir: 'right', toRoom: 'd1_dragongate', toDoor: 'west', label: '→ 紫渊龙门枢纽', autoEdge: true },
      ],
      spawns: [
        { type: 'corruptedScaleGuard', x: 1040, y: 472, pMin: 950, pMax: 1200 },
      ],
      lanterns: [{ x: 240, y: 308 }, { x: 640, y: 308 }, { x: 1060, y: 308 }],
    },

    // ROW 1, COL 1: 紫渊龙门枢纽 (Chapter 2 Central 4-Way Crossroads!)
    d1_dragongate: {
      id: 'd1_dragongate', code: '龙门', name: '紫渊龙门枢纽', tier: 1, tierTag: '★ 龙宫序幕',
      sub: '四向沉渊中庭 · ←秘宝阁 / →腐潮龙廊 / ↑珊瑚潮汐塔 / ↓沉渊龙骸窖',
      chapterId: 'ch2', gridX: 1, gridY: 1, col: '#c074ff', biome: 'dragon_palace', bgm: 'dragon_palace', bgmTitle: '紫渊堕龙宫 · 沉渊龙门',
      worldW: 1960, worldMinY: -40, worldMaxY: 580, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasTeleporter: true, eventTag: '⚔龙魂',
      platforms: [
        { x: 260,  y: 338, w: 220, style: 'dragon_jade' },
        { x: 520,  y: 266, w: 120, style: 'dragon_coral' },
        { x: 650,  y: 330, w: 240, style: 'dragon_jade' },
        { x: 820,  y: 196, w: 300, style: 'dragon_throne' },
        { x: 1180, y: 336, w: 240, style: 'dragon_jade' },
        { x: 1520, y: 356, w: 210, style: 'dragon_coral' },
      ],
      pillars: [{ x: 750, y: 196, w: 26, h: 140 }],
      grappleAnchors: [
        { id: 'ga_d1_1', x: 560,  y: 225 },
        { id: 'ga_d1_2', x: 1150, y: 210 },
        { id: 'ga_d1_3', x: 1470, y: 245 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_d1', x: 430, y: 472, name: '紫渊龙门石碑', activated: true }],
      shops: [],
      braziers: [{ x: 760, y: 472 }, { x: 1420, y: 472 }],
      hangingBraziers: [{ x: 1320, y: 232, chainTop: 80 }],
      slamFloors: [{ id: 'sf_d1', x: 1465, y: 472, w: 96, rarity: 2 }],
      signposts: [
        { x: 170,  y: 472, lines: ['← 龙宫秘宝阁', '行商 · 淬龙炉'] },
        { x: 1770, y: 472, lines: ['→ 腐潮龙廊', '龙骸 · 堕血池'] },
      ],
      crates: [{ x: 340, y: 472, drop: 'cells' }, { x: 1290, y: 336, drop: 'food' }],
      pots: [{ x: 600, y: 472 }, { x: 1120, y: 472 }, { x: 1520, y: 472 }],
      interactables: [
        { id: 'relic_d1',  kind: 'relicShrine', x: 525, y: 472, label: '⛩ 择取龙渊圣物（流派三选一）' },
        { id: 'duel_d1',   kind: 'duelEvent',   x: 690, y: 472, label: '⚔ 龙族残魂碑（修罗试炼/金鳞护体）' },
        { id: 'shrine_d1', kind: 'shrine',      x: 350, y: 338, label: '龙门初阶卷轴' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 472, dir: 'left',  toRoom: 'd0_sanctuary',     toDoor: 'east',   label: '← 龙宫秘宝阁（商贩）', autoEdge: true },
        { id: 'up',   x: 970,  y: 196, dir: 'up',    toRoom: 'd2_coralspire',    toDoor: 'bottom', label: '↑ 攀登 · 珊瑚潮汐塔' },
        { id: 'down', x: 1030, y: 472, dir: 'down',  toRoom: 'd5_abyssalcavern', toDoor: 'up',     label: '↓ 下潜 · 沉渊龙骸窖' },
        { id: 'east', x: 1895, y: 472, dir: 'right', toRoom: 'd4_corruptedhall', toDoor: 'west',   label: '→ 腐潮龙廊', autoEdge: true },
      ],
      spawns: [
        { type: 'corruptedScaleGuard', x: 860,  y: 472, pMin: 700,  pMax: 1060 },
        { type: 'abyssalTideWeaver',   x: 1290, y: 336, pMin: 1180, pMax: 1420 },
        { type: 'blightDragonStalker', x: 1620, y: 472, pMin: 1440, pMax: 1800 },
      ],
      lanterns: [{ x: 240, y: 320 }, { x: 640, y: 320 }, { x: 1030, y: 320 }, { x: 1480, y: 320 }, { x: 1780, y: 320 }],
    },

    // ROW 0, COL 1: 珊瑚潮汐塔 (Vertical Coral Spire!)
    d2_coralspire: {
      id: 'd2_coralspire', code: '礁塔', name: '珊瑚潮汐塔', tier: 2, tierTag: '★★ 潮汐竖塔',
      sub: '深渊荧光珊瑚竖塔 · 潮汐升流、升降玉台与悬钟直抵龙骨云廊',
      chapterId: 'ch2', gridX: 1, gridY: 0, col: '#6cf0ff', biome: 'dragon_coral', bgm: 'dragon_coral', bgmTitle: '珊瑚潮汐塔 · 渊潮回响',
      worldW: 1460, worldMinY: -360, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472), eventTag: '📦伪匣',
      platforms: [
        { x: 160, y: 342, w: 320, style: 'dragon_coral' },
        { x: 640, y: 330, w: 280, style: 'dragon_jade', moveAxis: 'y', amp: 76, spd: 1.7, ph: 0 },
        { x: 960, y: 240, w: 330, style: 'dragon_coral' },
        { x: 260, y: 150, w: 360, style: 'dragon_coral' },
        { x: 720, y: 48,  w: 280, style: 'dragon_jade', moveAxis: 'x', amp: 95, spd: 1.45, ph: 0.5 },
        { x: 180, y: -76, w: 340, style: 'dragon_throne' },
        { x: 540, y: -112, w: 125, style: 'crumble', crumble: true },
        { x: 680, y: -150, w: 640, style: 'dragon_throne' },
      ],
      pillars: [
        { x: 540, y: -76, w: 26, h: 240 },
        { x: 1020, y: 48, w: 26, h: 192 },
      ],
      grappleAnchors: [
        { id: 'ga_d2_1', x: 560, y: 240 },
        { id: 'ga_d2_2', x: 860, y: 120 },
        { id: 'ga_d2_3', x: 460, y: 10 },
        { id: 'ga_d2_4', x: 620, y: -175 },
        { id: 'ga_d2_5', x: 760, y: -185 },
      ],
      jumpPads: [{ x: 520, y: 472, power: 790 }, { x: 1180, y: 240, power: 760 }],
      updrafts: [{ x: 615, yTop: -165, yBot: 472, w: 88 }],
      pogoBells: [
        { id: 'pb_d2_1', x: 540, y: 215, chainTop: 60 },
        { id: 'pb_d2_2', x: 605, y: -168, chainTop: -310 },
      ],
      secretWalls: [
        { id: 'sw_d2_top', x: 295, y: -76, w: 28, h: 124, hp: 2, maxHp: 2, style: 'stone', label: '塔顶珊瑚秘壁' },
      ],
      gates: [], levers: [], spikes: [], teleporters: [], shops: [],
      braziers: [{ x: 350, y: 150 }, { x: 980, y: -150 }],
      pendulums: [{ x: 960, y: -305, len: 138, amp: 0.72, spd: 2.05, ph: 0 }],
      crates: [{ x: 1120, y: 240, drop: 'cells' }, { x: 430, y: 342, drop: 'food' }],
      pots: [{ x: 260, y: 342 }, { x: 1050, y: -150 }],
      interactables: [
        { id: 'chest_d2_sec', kind: 'chest',      x: 225,  y: -76, label: '潮汐塔顶龙宝', behindWall: 'sw_d2_top' },
        { id: 'mimic_d2',     kind: 'mimicChest', x: 1150, y: 240, label: '幽蓝珊瑚秘匣' },
      ],
      doors: [
        { id: 'bottom', x: 720,  y: 472,  dir: 'down',  toRoom: 'd1_dragongate', toDoor: 'up',   label: '↓ 返回 · 紫渊龙门枢纽' },
        { id: 'east',   x: 1275, y: -150, dir: 'right', toRoom: 'd3_bonebridge', toDoor: 'west', label: '→ 龙骨云廊（龙印①）' },
      ],
      spawns: [
        { type: 'abyssalTideWeaver',   x: 310,  y: 342,  pMin: 180, pMax: 450 },
        { type: 'blightDragonStalker', x: 1060, y: 240,  pMin: 980, pMax: 1240 },
        { type: 'corruptedScaleGuard', x: 440,  y: 150,  pMin: 280, pMax: 590 },
        { type: 'abyssalTideWeaver',   x: 920,  y: -150, pMin: 710, pMax: 1180, affix: 'storm' },
      ],
      lanterns: [{ x: 320, y: 260 }, { x: 1080, y: 160 }, { x: 400, y: 60 }, { x: 920, y: -210 }],
    },

    // ROW 0, COL 2: 龙骨云廊 (Seal Altar ① + Brother Lore Bench!)
    d3_bonebridge: {
      id: 'd3_bonebridge', code: '龙骨', name: '龙骨云廊', tier: 2, tierTag: '★★ 潮汐之印',
      sub: '先祖龙肋高空天桥 · 紫渊封印祭坛① 与直降镇魂殿捷径闸',
      chapterId: 'ch2', gridX: 2, gridY: 0, col: '#b894ff', biome: 'dragon_coral', bgm: 'dragon_coral', bgmTitle: '龙骨云廊 · 沧溟旧梦',
      worldW: 2040, worldMinY: -40, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasSealAltar: true, hasTeleporter: true,
      platforms: [
        { x: 140,  y: 310, w: 320, style: 'dragon_coral' },
        { x: 560,  y: 235, w: 300, style: 'dragon_jade', moveAxis: 'y', amp: 56, spd: 1.8, ph: 0.4 },
        { x: 960,  y: 176, w: 360, style: 'dragon_throne' },
        { x: 1420, y: 268, w: 340, style: 'dragon_coral' },
        { x: 640,  y: 368, w: 260, style: 'dragon_jade' },
        { x: 1180, y: 368, w: 175, style: 'crumble', crumble: true },
      ],
      pillars: [{ x: 1365, y: 176, w: 26, h: 200 }],
      grappleAnchors: [
        { id: 'ga_d3_1', x: 500,  y: 185 },
        { id: 'ga_d3_2', x: 900,  y: 130 },
        { id: 'ga_d3_3', x: 1370, y: 145 },
        { id: 'ga_d3_4', x: 1760, y: 205 },
      ],
      jumpPads: [{ x: 450, y: 472, power: 760 }, { x: 1450, y: 472, power: 760 }],
      secretWalls: [],
      gates: [{ id: 'gate_d3_short', x: 1860, y: 472, w: 26, h: 150, open: false, openFrac: 0, label: '龙骨直降捷径闸' }],
      levers: [{ id: 'lev_d3_short', x: 1775, y: 472, gateId: 'gate_d3_short', pulled: false, label: '开启龙骨单向捷径' }],
      pogoBells: [
        { id: 'pb_d3_1', x: 575,  y: 382, chainTop: 240 },
        { id: 'pb_d3_2', x: 655,  y: 368, chainTop: 240 },
        { id: 'pb_d3_3', x: 1235, y: 382, chainTop: 200 },
      ],
      spikes: [{ x: 520, y: 472, w: 180 }, { x: 1180, y: 472, w: 180 }],
      teleporters: [{ id: 'tp_d3', x: 260, y: 472, name: '龙骨云廊石碑', activated: false }],
      shops: [],
      braziers: [{ x: 1040, y: 176 }, { x: 1620, y: 472 }],
      crates: [{ x: 760, y: 368, drop: 'food' }, { x: 1520, y: 268, drop: 'cells' }],
      interactables: [
        { id: 'seal_d_tide', kind: 'sealAltar', x: 1140, y: 176, label: '紫渊封印祭坛① · 潮汐之印' },
        { id: 'shrine_d3',   kind: 'shrine',    x: 1595, y: 268, label: '先祖龙骨卷轴' },
        { id: 'bench_d3',    kind: 'restBench', x: 1715, y: 268, label: '🍵 观渊古石凳', quote: '沧溟皇兄曾独自镇守此桥三百载，直至血月蚀碎他的逆鳞。' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 310, dir: 'left',  toRoom: 'd2_coralspire',    toDoor: 'east',  label: '← 返回 · 珊瑚潮汐塔' },
        { id: 'down', x: 840,  y: 472, dir: 'down',  toRoom: 'd4_corruptedhall', toDoor: 'up',    label: '↓ 跃下 · 腐潮龙廊' },
        { id: 'east', x: 1970, y: 472, dir: 'right', toRoom: 'd7_dragonelite',   toDoor: 'upper', label: '→ 空降突入 · 龙卫镇魂殿上层', autoEdge: true },
      ],
      spawns: [
        { type: 'blightDragonStalker', x: 340,  y: 310, pMin: 160,  pMax: 440 },
        { type: 'corruptedScaleGuard', x: 740,  y: 368, pMin: 650,  pMax: 880 },
        { type: 'abyssalTideWeaver',   x: 1540, y: 268, pMin: 1440, pMax: 1730 },
        { type: 'corruptedScaleGuard', x: 1620, y: 472, pMin: 1420, pMax: 1860, affix: 'frost' },
      ],
      lanterns: [{ x: 280, y: 240 }, { x: 860, y: 260 }, { x: 1140, y: 120 }, { x: 1640, y: 210 }],
    },

    // ROW 1, COL 2: 腐潮龙廊 (Corrupted Colonnade Hub)
    d4_corruptedhall: {
      id: 'd4_corruptedhall', code: '龙廊', name: '腐潮龙廊', tier: 2, tierTag: '★★ 腐渊主廊',
      sub: '沉没玉柱回廊 · 腐血毒池与龙鳞卫阵 · ↑云廊 / ↓龙池 / →镇魂殿',
      chapterId: 'ch2', gridX: 2, gridY: 1, col: '#9a58ff', biome: 'dragon_palace', bgm: 'dragon_palace', bgmTitle: '腐潮龙廊 · 堕鳞悲歌',
      worldW: 2120, worldMinY: -40, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      platforms: [
        { x: 240,  y: 344, w: 220, style: 'dragon_jade', moveAxis: 'y', amp: 60, spd: 1.85, ph: 0 },
        { x: 540,  y: 256, w: 360, style: 'dragon_throne' },
        { x: 1040, y: 256, w: 360, style: 'dragon_throne' },
        { x: 920,  y: 368, w: 150, style: 'dragon_coral' },
        { x: 1520, y: 332, w: 260, style: 'dragon_jade' },
      ],
      pillars: [{ x: 960, y: 256, w: 26, h: 120 }],
      grappleAnchors: [
        { id: 'ga_d4_1', x: 480,  y: 210 },
        { id: 'ga_d4_2', x: 980,  y: 175 },
        { id: 'ga_d4_3', x: 1480, y: 215 },
      ],
      secretWalls: [],
      gates: [{ id: 'gate_d4_east', x: 1860, y: 472, w: 26, h: 156, open: false, openFrac: 0, label: '镇魂东翼玉闸' }],
      levers: [{ id: 'lev_d4_east', x: 1320, y: 256, gateId: 'gate_d4_east', pulled: false, label: '龙廊东闸机关' }],
      spikes: [{ x: 640, y: 472, w: 130 }, { x: 1240, y: 472, w: 130 }],
      toxicPools: [{ x: 860, y: 472, w: 120 }],
      pressureTraps: [{ id: 'pt_d4_1', x: 810, y: 472, shooterX: 1170, shooterY: 426, dir: -1, cd: 0, pressT: 0 }],
      teleporters: [], shops: [],
      braziers: [{ x: 520, y: 472 }, { x: 1580, y: 472 }],
      hangingBraziers: [{ x: 960, y: 204, chainTop: 60 }, { x: 1620, y: 210, chainTop: 60 }],
      slamFloors: [{ id: 'sf_d4', x: 990, y: 472, w: 100, rarity: 2 }],
      signposts: [
        { x: 185, y: 472, lines: ['← 龙门枢纽'] },
        { x: 1930, y: 472, lines: ['→ 龙卫镇魂殿', '2:30 速通门'] },
      ],
      crates: [{ x: 740, y: 256, drop: 'cells' }, { x: 1640, y: 332, drop: 'food' }],
      pots: [{ x: 460, y: 472 }, { x: 1460, y: 472 }],
      interactables: [
        { id: 'chal_d4',  kind: 'challengeAltar', x: 1490, y: 472, label: '⚔ 紫渊死斗试炼碑（双波龙卫·大赏）' },
        { id: 'chest_d4', kind: 'chest',          x: 1590, y: 332, label: '腐潮龙鳞宝箱' },
        { id: 'bench_d4', kind: 'restBench',      x: 1735, y: 332, label: '🍵 赏渊龙纹凳', quote: '曾经珠帘映月的紫渊祖庭，如今只剩幽潮与低吼。' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 472, dir: 'left',  toRoom: 'd1_dragongate',  toDoor: 'east', label: '← 返回 · 紫渊龙门枢纽', autoEdge: true },
        { id: 'up',   x: 700,  y: 256, dir: 'up',    toRoom: 'd3_bonebridge',  toDoor: 'down', label: '↑ 攀上 · 龙骨云廊' },
        { id: 'down', x: 1120, y: 472, dir: 'down',  toRoom: 'd6_bloodpool',   toDoor: 'up',   label: '↓ 深入 · 咒血龙池' },
        { id: 'east', x: 2055, y: 472, dir: 'right', toRoom: 'd7_dragonelite', toDoor: 'west', label: '→ 龙卫镇魂殿', autoEdge: true },
      ],
      spawns: [
        { type: 'corruptedScaleGuard', x: 420,  y: 472, pMin: 220,  pMax: 600 },
        { type: 'blightDragonStalker', x: 900,  y: 256, pMin: 560,  pMax: 900 },
        { type: 'abyssalTideWeaver',   x: 1200, y: 256, pMin: 1060, pMax: 1360 },
        { type: 'blightDragonStalker', x: 1620, y: 472, pMin: 1420, pMax: 1820, affix: 'phantom' },
      ],
      lanterns: [{ x: 280, y: 320 }, { x: 720, y: 170 }, { x: 1180, y: 170 }, { x: 1680, y: 320 }],
    },

    // ROW 2, COL 1: 沉渊龙骸窖 (Subterranean Dragon Bone Basin!)
    d5_abyssalcavern: {
      id: 'd5_abyssalcavern', code: '龙骸', name: '沉渊龙骸窖', tier: 3, tierTag: '★★★ 深渊龙窖',
      sub: '历代紫渊先祖沉眠之地 · 诅咒宝箱、堕龙血杯与巨钟摆刃',
      chapterId: 'ch2', gridX: 1, gridY: 2, col: '#b04cff', biome: 'dragon_abyss', bgm: 'dragon_abyss', bgmTitle: '沉渊龙骸 · 幽蓝古窖',
      worldW: 2000, worldMinY: 0, worldMaxY: 700, baseFloorY: 590,
      getFloorY: basinFloor(472, 220, 380, 590, 1620, 1780),
      hasTeleporter: true, hasCursedChest: true, eventTag: '🩸血杯',
      platforms: [
        { x: 460,  y: 452, w: 230, style: 'dragon_coral' },
        { x: 820,  y: 382, w: 280, style: 'dragon_jade' },
        { x: 680,  y: 510, w: 165, style: 'dragon_coral', moveAxis: 'x', amp: 95, spd: 1.5, ph: 0.4 },
        { x: 1220, y: 446, w: 260, style: 'dragon_jade' },
      ],
      pillars: [{ x: 1135, y: 382, w: 26, h: 208 }],
      grappleAnchors: [
        { id: 'ga_d5_1', x: 760,  y: 310 },
        { id: 'ga_d5_2', x: 1180, y: 300 },
        { id: 'ga_d5_3', x: 1560, y: 365 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_d5', x: 520, y: 590, name: '龙骸古窖石碑', activated: false }],
      shops: [],
      braziers: [{ x: 820, y: 590 }, { x: 1380, y: 590 }],
      hangingBells: [{ x: 735, y: 392, chainTop: 160 }, { x: 1465, y: 365, chainTop: 160 }],
      pendulums: [{ x: 1155, y: 382, len: 186, amp: 0.78, spd: 1.9, ph: 0.5 }],
      toxicPools: [{ x: 1185, y: 590, w: 120 }],
      crates: [{ x: 640, y: 590, drop: 'food' }, { x: 960, y: 382, drop: 'cells' }],
      pots: [{ x: 710, y: 590 }, { x: 1460, y: 590 }],
      interactables: [
        { id: 'blood_d5',  kind: 'bloodAltar',  x: 565,  y: 452, label: '🩸 堕龙血杯（立契/血咒/净化）' },
        { id: 'cursed_d5', kind: 'cursedChest', x: 1005, y: 590, label: '☠ 龙骸诅咒秘匣（双倍奖励）' },
        { id: 'spring_d5', kind: 'spring',      x: 1350, y: 446, label: '深渊寒泉' },
      ],
      doors: [
        { id: 'up',   x: 960,  y: 382, dir: 'up',    toRoom: 'd1_dragongate', toDoor: 'down', label: '↑ 返回 · 紫渊龙门枢纽' },
        { id: 'east', x: 1935, y: 472, dir: 'right', toRoom: 'd6_bloodpool',  toDoor: 'west', label: '→ 咒血龙池（龙印②）', autoEdge: true },
      ],
      spawns: [
        { type: 'clockGolem',          x: 760,  y: 590, pMin: 560,  pMax: 980 },
        { type: 'abyssalTideWeaver',   x: 960,  y: 382, pMin: 830,  pMax: 1080 },
        { type: 'blightDragonStalker', x: 1350, y: 446, pMin: 1240, pMax: 1460 },
        { type: 'corruptedScaleGuard', x: 1480, y: 590, pMin: 1240, pMax: 1600, affix: 'flame' },
      ],
      lanterns: [{ x: 340, y: 380 }, { x: 820, y: 440 }, { x: 1280, y: 440 }, { x: 1720, y: 380 }],
    },

    // ROW 2, COL 2: 咒血龙池 (Seal Altar ② + Shortcut Lift to Dragon Elite!)
    d6_bloodpool: {
      id: 'd6_bloodpool', code: '龙池', name: '咒血龙池', tier: 3, tierTag: '★★★ 堕血之印',
      sub: '被血月浸染的龙王血池 · 紫渊封印祭坛② · 潮汐升流直抵镇魂殿',
      chapterId: 'ch2', gridX: 2, gridY: 2, col: '#ff52b8', biome: 'dragon_abyss', bgm: 'dragon_abyss', bgmTitle: '咒血龙池 · 渊底潮鸣',
      worldW: 2140, worldMinY: 0, worldMaxY: 740, baseFloorY: 620,
      getFloorY: basinFloor(472, 200, 380, 620, 1740, 1920),
      hasSealAltar: true, hasTeleporter: true, eventTag: '📦伪匣',
      platforms: [
        { x: 460,  y: 472, w: 230, style: 'dragon_jade' },
        { x: 780,  y: 380, w: 280, style: 'dragon_throne' },
        { x: 960,  y: 525, w: 170, style: 'dragon_coral', moveAxis: 'x', amp: 95, spd: 1.55, ph: 0.2 },
        { x: 1220, y: 425, w: 280, style: 'dragon_jade' },
        { x: 1090, y: 518, w: 145, style: 'crumble', crumble: true },
        { x: 1580, y: 500, w: 145, style: 'dragon_jade', moveAxis: 'y', amp: 92, spd: 1.5, ph: 0.8 },
      ],
      pillars: [{ x: 1140, y: 380, w: 26, h: 240 }],
      grappleAnchors: [
        { id: 'ga_d6_1', x: 720,  y: 315 },
        { id: 'ga_d6_2', x: 1150, y: 310 },
        { id: 'ga_d6_3', x: 1560, y: 335 },
      ],
      jumpPads: [{ x: 580, y: 620, power: 780 }, { x: 1680, y: 620, power: 780 }],
      updrafts: [{ x: 1755, yTop: 410, yBot: 620, w: 92 }],
      pogoBells: [
        { id: 'pb_d6_1', x: 845,  y: 515, chainTop: 380 },
        { id: 'pb_d6_2', x: 1515, y: 515, chainTop: 380 },
      ],
      secretWalls: [],
      gates: [{ id: 'gate_d6_short', x: 1965, y: 472, w: 26, h: 150, open: false, openFrac: 0, label: '龙池升流捷径闸' }],
      levers: [{ id: 'lev_d6_short', x: 1890, y: 472, gateId: 'gate_d6_short', pulled: false, label: '开启龙池单向捷径' }],
      spikes: [{ x: 640, y: 620, w: 130 }, { x: 1320, y: 620, w: 130 }],
      teleporters: [{ id: 'tp_d6', x: 455, y: 620, name: '咒血龙池石碑', activated: false }],
      shops: [],
      braziers: [{ x: 920, y: 620 }, { x: 1520, y: 620 }],
      pendulums: [{ x: 980, y: 416, len: 184, amp: 0.78, spd: 2.0, ph: 0.2 }],
      toxicPools: [{ x: 810, y: 620, w: 140 }, { x: 1485, y: 620, w: 140 }],
      signposts: [{ x: 1815, y: 472, lines: ['→ 龙卫镇魂殿', '升流捷径直抵'] }],
      crates: [{ x: 540, y: 472, drop: 'cells' }, { x: 1360, y: 425, drop: 'food' }],
      interactables: [
        { id: 'seal_d_blood', kind: 'sealAltar',  x: 1080, y: 620, label: '紫渊封印祭坛② · 堕血之印' },
        { id: 'mimic_d6',     kind: 'mimicChest', x: 1360, y: 425, label: '血渊秘藏宝箱' },
      ],
      doors: [
        { id: 'west', x: 72,   y: 472, dir: 'left',  toRoom: 'd5_abyssalcavern', toDoor: 'east',  label: '← 返回 · 沉渊龙骸窖', autoEdge: true },
        { id: 'up',   x: 910,  y: 380, dir: 'up',    toRoom: 'd4_corruptedhall', toDoor: 'down',  label: '↑ 攀回 · 腐潮龙廊' },
        { id: 'east', x: 2075, y: 472, dir: 'right', toRoom: 'd7_dragonelite',   toDoor: 'lower', label: '↑ 潮汐升流 · 直抵龙卫镇魂殿', autoEdge: true },
      ],
      spawns: [
        { type: 'corruptedScaleGuard', x: 840,  y: 620, pMin: 780,  pMax: 1120 },
        { type: 'abyssalTideWeaver',   x: 900,  y: 380, pMin: 800,  pMax: 1040 },
        { type: 'blightDragonStalker', x: 1350, y: 425, pMin: 1240, pMax: 1480, affix: 'storm' },
        { type: 'miasmaToad',          x: 1560, y: 620, pMin: 1460, pMax: 1710 },
      ],
      lanterns: [{ x: 360, y: 420 }, { x: 880, y: 480 }, { x: 1360, y: 480 }, { x: 1800, y: 420 }],
    },

    // ROW 1, COL 3: 龙卫镇魂殿 (Elite Boss Hall + Final Prep!)
    d7_dragonelite: {
      id: 'd7_dragonelite', code: '镇魂', name: '龙卫镇魂殿', tier: 4, tierTag: '★★★★ 龙将试炼',
      sub: '三路汇合御前强阵 · 击败《堕鳞镇宫龙将 · 沧玄》直面皇兄宝座',
      chapterId: 'ch2', gridX: 3, gridY: 1, col: '#ff70c8', biome: 'dragon_palace', bgm: 'dragon_elite', bgmTitle: '镇宫龙将 · 紫渊战鼓',
      worldW: 1780, worldMinY: -20, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      hasTeleporter: true, hasShop: true, hasForge: true, eventTag: '🩸血杯',
      platforms: [
        { x: 280,  y: 326, w: 220, style: 'dragon_jade' },
        { x: 960,  y: 326, w: 220, style: 'dragon_jade' },
        { x: 1340, y: 346, w: 220, style: 'dragon_throne' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_d7_1', x: 560, y: 195 },
        { id: 'ga_d7_2', x: 900, y: 195 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [],
      teleporters: [{ id: 'tp_d7', x: 1590, y: 472, name: '宝座御前石碑', activated: false }],
      shops: [{ id: 'shop_d7', x: 1365, y: 472, label: '御前龙魄行商' }],
      braziers: [{ x: 680, y: 472 }, { x: 860, y: 472 }],
      hangingBraziers: [{ x: 780, y: 218, chainTop: 60 }],
      crates: [{ x: 200, y: 472, drop: 'food' }, { x: 1440, y: 346, drop: 'cells' }],
      interactables: [
        { id: 'timed_d7',  kind: 'timedVault', x: 255,  y: 472, limitSec: 150, label: '⏱ 2:30 破渊速通宝门' },
        { id: 'forge_d7',  kind: 'forgeAnvil', x: 1495, y: 472, label: '🔥 御前淬龙炉（升阶传说/双重祝福）' },
        { id: 'blood_d7',  kind: 'bloodAltar', x: 1380, y: 346, label: '🩸 御前堕龙血杯（决战前赌命强化）' },
        { id: 'spring_d7', kind: 'spring',     x: 1660, y: 472, label: '御前净渊灵泉' },
      ],
      arenas: {
        elite: { id: 'elite', triggerX: 360, sealL: 160, sealR: 1240, title: '⚔ 镇魂结界 · 堕鳞镇宫龙将 · 沧玄' },
      },
      doors: [
        { id: 'west',  x: 72,   y: 472, dir: 'left',  toRoom: 'd4_corruptedhall', toDoor: 'east', label: '← 返回 · 腐潮龙廊', autoEdge: true },
        { id: 'upper', x: 120,  y: 326, dir: 'up',    toRoom: 'd3_bonebridge',    toDoor: 'east', label: '↑ 返回 · 龙骨云廊' },
        { id: 'lower', x: 185,  y: 472, dir: 'down',  toRoom: 'd6_bloodpool',     toDoor: 'east', label: '↓ 升流捷径 · 咒血龙池' },
        { id: 'east',  x: 1715, y: 472, dir: 'right', toRoom: 'd8_brotherboss',   toDoor: 'west', label: '→ 紫渊堕龙宝座（最终 Boss · 皇兄）', autoEdge: true },
      ],
      spawns: [
        { type: 'dragonElite',         x: 820,  y: 472, pMin: 260, pMax: 1180, arenaId: 'elite' },
        { type: 'blightDragonStalker', x: 380,  y: 326, pMin: 295, pMax: 485,  arenaId: 'elite', affix: 'storm' },
        { type: 'abyssalTideWeaver',   x: 1060, y: 326, pMin: 975, pMax: 1165, arenaId: 'elite' },
      ],
      lanterns: [{ x: 340, y: 310 }, { x: 760, y: 310 }, { x: 1120, y: 310 }, { x: 1540, y: 310 }],
    },

    // ROW 1, COL 4: 紫渊堕龙宝座 (Chapter 2 Final Boss — Ziyuan's Corrupted Brother!)
    d8_brotherboss: {
      id: 'd8_brotherboss', code: '宝座', name: '紫渊堕龙宝座', tier: 4, tierTag: '☠ 皇兄终战',
      sub: '第二章终战 · 紫苑之兄《紫渊堕龙太子 · 沧溟》',
      chapterId: 'ch2', gridX: 4, gridY: 1, col: '#d858ff', biome: 'dragon_throne', bgm: 'dragon_boss', bgmTitle: '血渊堕龙 · 沧溟终战',
      worldW: 1380, worldMinY: -20, worldMaxY: 560, baseFloorY: 472,
      getFloorY: flatFloor(472),
      isBossRoom: true,
      platforms: [
        { x: 200, y: 326, w: 205, style: 'dragon_throne' },
        { x: 965, y: 326, w: 205, style: 'dragon_throne' },
      ],
      pillars: [],
      grappleAnchors: [
        { id: 'ga_d8_1', x: 460, y: 195 },
        { id: 'ga_d8_2', x: 910, y: 195 },
      ],
      secretWalls: [], gates: [], levers: [], spikes: [], teleporters: [], shops: [],
      braziers: [{ x: 340, y: 472 }, { x: 1030, y: 472 }],
      crates: [{ x: 140, y: 472, drop: 'food' }],
      interactables: [],
      arenas: {
        boss: { id: 'boss', triggerX: 280, sealL: 80, sealR: 1320, title: '☠ 最终 Boss · 紫渊堕龙太子 · 沧溟' },
      },
      doors: [
        { id: 'west', x: 64, y: 472, dir: 'left', toRoom: 'd7_dragonelite', toDoor: 'east', label: '← 返回 · 龙卫镇魂殿', autoEdge: true },
      ],
      spawns: [
        { type: 'dragonBrotherBoss', x: 1040, y: 472, pMin: 160, pMax: 1280, arenaId: 'boss' },
      ],
      lanterns: [{ x: 280, y: 320 }, { x: 690, y: 320 }, { x: 1100, y: 320 }],
    },
  };

  const CH2_ROOM_LIST = Object.values(CH2_ROOMS);
  const CH2_EDGES = [
    ['d0_sanctuary', 'd1_dragongate'],
    ['d1_dragongate', 'd2_coralspire'],
    ['d1_dragongate', 'd4_corruptedhall'],
    ['d1_dragongate', 'd5_abyssalcavern'],
    ['d2_coralspire', 'd3_bonebridge'],
    ['d3_bonebridge', 'd4_corruptedhall'],
    ['d3_bonebridge', 'd7_dragonelite'],
    ['d4_corruptedhall', 'd6_bloodpool'],
    ['d4_corruptedhall', 'd7_dragonelite'],
    ['d5_abyssalcavern', 'd6_bloodpool'],
    ['d6_bloodpool', 'd7_dragonelite'],
    ['d7_dragonelite', 'd8_brotherboss'],
  ];

  // Backward-compatible exports + Multi-Chapter Registry!
  const CHAPTERS = {
    ch1: {
      id: 'ch1', num: '第一章', name: '朱汐宫', fullTitle: '第一章 · 朱汐宫',
      startRoom: 'r1_gate', rooms: ROOMS, roomList: ROOM_LIST, edges: WORLD_EDGES,
      themeCol: '#ff4d6a', bossName: '绯铠鬼门将 · 业火修罗',
      totalWidthPx: ROOM_LIST.reduce((s, r) => s + r.worldW, 0),
    },
    ch2: {
      id: 'ch2', num: '第二章', name: '紫渊堕龙宫', fullTitle: '第二章 · 紫渊堕龙宫',
      startRoom: 'd1_dragongate', rooms: CH2_ROOMS, roomList: CH2_ROOM_LIST, edges: CH2_EDGES,
      themeCol: '#b65cff', bossName: '紫渊堕龙太子 · 沧溟',
      totalWidthPx: CH2_ROOM_LIST.reduce((s, r) => s + r.worldW, 0),
    },
  };

  global.FEIYUE_CHAPTERS = CHAPTERS;
  global.FEIYUE_WORLD = CHAPTERS.ch1;
  global.FEIYUE_STAGE1 = ROOMS.r1_gate;
  global.FEIYUE_STAGES = ROOM_LIST.concat(CH2_ROOM_LIST);
  global.FEIYUE_BC_TIERS = BC_TIERS;
})(window);
