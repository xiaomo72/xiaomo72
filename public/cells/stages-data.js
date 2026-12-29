/* ============================================================================
 * 绯月细胞 · 4 Hand-Crafted Biomes & Dead Cells Campaign Data (2d-r7)
 * 1) 朱汐宫回廊 (palace)     — Crimson Palace Corridor + Explodable Oil Braziers
 * 2) 血竹荒林   (bamboo)     — Blood Bamboo Forest + Toxic Mist Surge + Shadow Ninjas
 * 3) 沉月钟楼   (clocktower) — Sunken Moon Clocktower + Moving Platforms + Soul Bells + Pendulums
 * 4) 血月天守阁 (tenshu)     — Blood Moon Keep Rooftop + Sky Lightning + Crimson Shogun Final Boss
 * ========================================================================== */
(function (global) {
  'use strict';

  const STAGES = [
    {
      id: 'palace',
      index: 0,
      shortName: '① 朱汐宫',
      title: '第一关 · 朱汐宫回廊',
      subtitle: '绯月灯阵 · 火油爆燃',
      featureTag: '🔥 火油宫灯连锁爆燃',
      bgSrc: './assets/stage-palace-bg.jpg?v=2d1',
      shFrac: 1.0,
      worldW: 1840,
      mirrorTile: true,
      themeCol: '#ff4d6a',
      mistCol: 'rgba(42, 20, 50, 0.26)',
      petalCol: '#e83d5e',
      fgPetalCol: '#ff5978',
      particleKind: 'petal',
      platformStyle: 'palace',
      moonSpots: [
        { x: 576,  y: 86, r: 175 },
        { x: 1310, y: 86, r: 175 },
      ],
      lanterns: [
        { x: 238,  y: 334 },
        { x: 480,  y: 334 },
        { x: 724,  y: 334 },
        { x: 1196, y: 334 },
        { x: 1440, y: 334 },
        { x: 1660, y: 334 },
      ],
      platforms: [
        { x: 162,  y: 344, w: 192 },
        { x: 564,  y: 292, w: 204 },
        { x: 992,  y: 342, w: 196 },
        { x: 1390, y: 296, w: 196 },
      ],
      braziers: [425, 920, 1430],
      hazards: {
        toxicMist: false,
        soulBells: [],
        pendulums: [],
        moonLightning: false,
      },
      waves: [
        { label: '回廊伏兵', enemies: ['ashRonin', 'ashRonin', 'lanternBow'] },
        { label: '守将 · 赤甲鬼武士', enemies: ['oniSamurai', 'ashRonin', 'lanternBow'] },
      ],
    },
    {
      id: 'bamboo',
      index: 1,
      shortName: '② 血竹林',
      title: '第二关 · 血竹荒林',
      subtitle: '雾夜竹桥 · 妖雾暗忍',
      featureTag: '☣ 妖雾漫桥 · 暗竹鬼忍',
      bgSrc: './assets/stage-bamboo-bg.jpg?v=2d7',
      shFrac: 0.89,
      worldW: 1960,
      mirrorTile: true,
      themeCol: '#5be6b0',
      mistCol: 'rgba(18, 44, 52, 0.34)',
      petalCol: '#d93829',
      fgPetalCol: '#ff6442',
      particleKind: 'leaf',
      platformStyle: 'bamboo',
      moonSpots: [
        { x: 568,  y: 88, r: 168 },
        { x: 1350, y: 88, r: 168 },
      ],
      lanterns: [
        { x: 130,  y: 256 },
        { x: 280,  y: 274 },
        { x: 660,  y: 284 },
        { x: 840,  y: 266 },
        { x: 1180, y: 274 },
        { x: 1520, y: 284 },
        { x: 1790, y: 260 },
      ],
      platforms: [
        { x: 145,  y: 350, w: 186 },
        { x: 455,  y: 278, w: 196 },
        { x: 820,  y: 346, w: 192 },
        { x: 1180, y: 276, w: 204 },
        { x: 1545, y: 346, w: 194 },
      ],
      braziers: [650, 1380],
      hazards: {
        toxicMist: true,
        soulBells: [],
        pendulums: [],
        moonLightning: false,
      },
      waves: [
        { label: '竹影忍众', enemies: ['shadowNinja', 'ashRonin', 'lanternBow', 'shadowNinja'] },
        { label: '荒林死斗 · 鬼武与暗忍', enemies: ['oniSamurai', 'shadowNinja', 'shadowNinja', 'lanternBow'] },
      ],
    },
    {
      id: 'clocktower',
      index: 2,
      shortName: '③ 沉月钟楼',
      title: '第三关 · 沉月钟楼',
      subtitle: '古铜齿轮 · 镇魂巨钟',
      featureTag: '🔔 敲钟震晕 · 移动铜台与钟摆',
      bgSrc: './assets/stage-clocktower-bg.jpg?v=2d7',
      shFrac: 1.0,
      worldW: 2080,
      mirrorTile: true,
      themeCol: '#f2be56',
      mistCol: 'rgba(34, 16, 48, 0.30)',
      petalCol: '#ffd982',
      fgPetalCol: '#ff9c54',
      particleKind: 'mote',
      platformStyle: 'clocktower',
      moonSpots: [
        { x: 702,  y: 154, r: 155 },
        { x: 1218, y: 154, r: 155 },
      ],
      lanterns: [
        { x: 164,  y: 152 },
        { x: 344,  y: 142 },
        { x: 618,  y: 154 },
        { x: 904,  y: 152 },
        { x: 1280, y: 154 },
        { x: 1560, y: 142 },
        { x: 1840, y: 152 },
      ],
      platforms: [
        { x: 148,  y: 350, w: 185 },
        { x: 468,  y: 292, w: 174, moveAxis: 'y', amp: 54, spd: 1.4, ph: 0 },
        { x: 848,  y: 312, w: 196, moveAxis: 'x', amp: 76, spd: 1.1, ph: 1.2 },
        { x: 1295, y: 292, w: 174, moveAxis: 'y', amp: 54, spd: 1.5, ph: 2.5 },
        { x: 1640, y: 348, w: 194 },
      ],
      braziers: [1040],
      hazards: {
        toxicMist: false,
        soulBells: [
          { x: 695,  y: 214, cd: 0, ringT: 0 },
          { x: 1495, y: 214, cd: 0, ringT: 0 },
        ],
        pendulums: [
          { pivotX: 556,  pivotY: 20, len: 392, amp: 0.52, spd: 1.55, ph: 0.2 },
          { pivotX: 1385, pivotY: 20, len: 392, amp: 0.52, spd: 1.55, ph: 2.4 },
        ],
        moonLightning: false,
      },
      waves: [
        { label: '钟楼铁卫', enemies: ['oniSamurai', 'shadowNinja', 'lanternBow', 'ashRonin'] },
        { label: '双煞镇塔 · 善用镇魂钟!', enemies: ['oniSamurai', 'oniSamurai', 'shadowNinja', 'lanternBow'] },
      ],
    },
    {
      id: 'tenshu',
      index: 3,
      shortName: '④ 天守阁',
      title: '第四关 · 血月天守阁',
      subtitle: '终焉玉阶 · 血樱修罗决战',
      featureTag: '⚡ 血月天雷 · 终极 Boss 决战',
      bgSrc: './assets/stage-tenshu-bg.jpg?v=2d7',
      shFrac: 1.0,
      worldW: 1560,
      mirrorTile: false,
      themeCol: '#ff284c',
      mistCol: 'rgba(48, 8, 22, 0.28)',
      petalCol: '#ff4264',
      fgPetalCol: '#ffae42',
      particleKind: 'ember',
      platformStyle: 'tenshu',
      moonSpots: [
        { x: 780, y: 124, r: 245 },
      ],
      lanterns: [
        { x: 150,  y: 342 },
        { x: 1410, y: 342 },
      ],
      platforms: [
        { x: 205,  y: 328, w: 196 },
        { x: 1158, y: 328, w: 196 },
      ],
      braziers: [420, 1140],
      hazards: {
        toxicMist: false,
        soulBells: [],
        pendulums: [],
        moonLightning: true,
      },
      waves: [
        { label: '终焉决战 · 血樱修罗', enemies: ['crimsonBoss'], isFinalBoss: true },
      ],
    },
  ];

  const BC_TIERS = [
    { bc: 0, name: '0BC · 初入朱汐', hpMult: 1.00, dmgMult: 1.00, cellMult: 1.0, desc: '标准战役体验' },
    { bc: 1, name: '1BC · 猩红苦难', hpMult: 1.28, dmgMult: 1.20, cellMult: 1.4, desc: '敌血+28% · 攻+20% · 细胞×1.4' },
    { bc: 2, name: '2BC · 血月修罗', hpMult: 1.60, dmgMult: 1.42, cellMult: 1.9, desc: '敌血+60% · 攻+42% · 细胞×1.9' },
    { bc: 3, name: '3BC · 绝境绯月', hpMult: 2.00, dmgMult: 1.68, cellMult: 2.5, desc: '敌血×2 · 攻+68% · 细胞×2.5' },
  ];

  global.FEIYUE_STAGES = STAGES;
  global.FEIYUE_BC_TIERS = BC_TIERS;
})(window);
