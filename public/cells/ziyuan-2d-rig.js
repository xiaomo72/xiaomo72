/* ============================================================================
 * 血月轮回 · 紫苑（Ziyuan）60FPS Vanillaware 双形态 Live2D 分层骨骼引擎 (2d-r59)
 * 对标《胧村正》《龙之皇冠》与绯月 feiyue-2d-rig.js 顶配架构：
 * - 主角光感提纯 + 顶前月光高光边 + scale=0.535（在暗夜朱汐宫中与绯月同样醒目立体）
 * - 60FPS Live2D 活体待机：人态双段羽化高马尾随风轻拂 / 真龙双翼呼吸起伏 + 龙尾缓摆
 * - 60FPS Vanillaware 分层奔跑：
 *     * 人态：双段 S 曲线甩尾马尾 + 广袖 + 金龙裙摆 + 前臂 + 双骨瓷白绑带高跟动画腿
 *     * 真龙：强劲振翅拍击 + 波浪甩尾 + 紫纱流带 + 龙爪臂 + 双骨紫鳞金爪动画腿
 * - 60FPS 世界空间 Verlet 物理双丝绸飘带 + 长发飘梢（零漂浮断层）
 * - 三段式打击编排 + 紫金八瓣踏空龙莲 + 自然眨眼 + 四相常驻视觉显现（精绘赤金逆鳞）
 * - 零正值 shadowBlur，60FPS 丝滑满帧
 * ========================================================================== */
(function (global) {
  'use strict';

  const HUMAN  = { cols: 4, cw: 420, ch: 380, footX: 210, footY: 358, scale: 0.535 };
  const DRAGON = { cols: 4, cw: 520, ch: 440, footX: 260, footY: 412, scale: 0.535 };

  const FH = {
    idle: 0, run0: 1, run1: 2, jump: 3,
    fall: 4, dash: 5, atk1: 6, atk2: 7,
    atk3: 8, airAtk: 9, ult: 8, parry: 10, hurt: 11,
  };
  const FD = {
    idle: 0, run0: 1, run1: 2, jump: 3, fall: 3,
    airAtk: 4, dash: 5, atk1: 6, atk2: 7,
    atk3: 8, ult: 9, parry: 10, hurt: 11,
  };

  // 按 scale=0.535 精确对齐的双眼相对脚底坐标
  const EYES = {
    human:  { x: 9.7, y: -135.7, skin: '#fce2d8', w: 12.5 },
    dragon: { x: 7.4, y: -133.0, skin: '#f7d8de', w: 11.5 },
  };

  const ASPECT_PALETTES = {
    katana: {
      id: 'katana', ch: '爪', name: '龙爪·裂魂',
      core: '#a834ea', edge: '#f2bcff', glow: '#b44cff', accent: '#ffe078',
      ink1: 'rgba(28, 4, 48, 0.88)', afterimage: '#9c32e4', slashCol: '#c452ff', slashAccent: '#ffe078',
    },
    dual: {
      id: 'dual', ch: '尾', name: '龙尾·碎岳',
      core: '#e08218', edge: '#ffefa0', glow: '#ffaa38', accent: '#d878ff',
      ink1: 'rgba(46, 18, 4, 0.88)', afterimage: '#cc7a1c', slashCol: '#ffb444', slashAccent: '#e898ff',
    },
    scythe: {
      id: 'scythe', ch: '翼', name: '龙翼·御空',
      core: '#6448ee', edge: '#b8f0ff', glow: '#7c88ff', accent: '#ffe090',
      ink1: 'rgba(14, 10, 48, 0.88)', afterimage: '#5e4aee', slashCol: '#88a0ff', slashAccent: '#c4f4ff',
    },
    spear: {
      id: 'spear', ch: '鳞', name: '逆鳞·焚渊',
      core: '#cc2068', edge: '#ffacc8', glow: '#ff3c88', accent: '#ffe280',
      ink1: 'rgba(46, 4, 28, 0.88)', afterimage: '#cc2e70', slashCol: '#ff4e94', slashAccent: '#ffe688',
    },
  };

  const VFX_THEMES = {
    crimson: { id: 'crimson', afterimage: '#9c32e4', slashCol: '#c452ff', slashAccent: '#ffe078' },
    violet:  { id: 'violet',  afterimage: '#8f34e8', slashCol: '#a64dff', slashAccent: '#7cf5ff' },
    solar:   { id: 'solar',   afterimage: '#d98a1e', slashCol: '#ffb838', slashAccent: '#fff0a0' },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }

  // 通用离屏多边形裁剪工具（从指定图集格中提取无损高清部件）
  function clipAtlasPoly(img, col, row, cw, ch, pts) {
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const g = c.getContext('2d');
    g.beginPath();
    pts.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
    g.closePath();
    g.clip();
    g.drawImage(img, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
    return c;
  }

  function makeCoreCut(img, col, row, cw, ch, erasePolys) {
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const g = c.getContext('2d');
    g.drawImage(img, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (const poly of erasePolys) {
      g.beginPath();
      poly.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
      g.closePath();
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  function splitFeathered(src, cw, ch, x0, y0, x1, y1) {
    const root = document.createElement('canvas');
    root.width = cw; root.height = ch;
    const gr = root.getContext('2d');
    gr.drawImage(src, 0, 0);
    gr.globalCompositeOperation = 'destination-in';
    const g1 = gr.createLinearGradient(x0, y0, x1, y1);
    g1.addColorStop(0, 'rgba(0,0,0,0)'); g1.addColorStop(1, 'rgba(0,0,0,1)');
    gr.fillStyle = g1; gr.fillRect(0, 0, cw, ch);
    gr.globalCompositeOperation = 'source-over';

    const tip = document.createElement('canvas');
    tip.width = cw; tip.height = ch;
    const gt = tip.getContext('2d');
    gt.drawImage(src, 0, 0);
    gt.globalCompositeOperation = 'destination-in';
    const g2 = gt.createLinearGradient(x0, y0, x1, y1);
    g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    gt.fillStyle = g2; gt.fillRect(0, 0, cw, ch);
    gt.globalCompositeOperation = 'source-over';
    return { root, tip };
  }

  class Ziyuan2DRig {
    constructor() {
      this.W = 312;
      this.H = 276;
      this.AX = 156;
      this.AY = 248;
      this.DPR = 2;

      this.buf = document.createElement('canvas');
      this.buf.width = this.W * this.DPR;
      this.buf.height = this.H * this.DPR;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = 'high';

      this.prevBuf = document.createElement('canvas');
      this.prevBuf.width = this.W * this.DPR;
      this.prevBuf.height = this.H * this.DPR;
      this.pBctx = this.prevBuf.getContext('2d');

      this.pixW = 132;
      this.pixH = 116;
      this.pixCanvas = document.createElement('canvas');
      this.pixCanvas.width = this.pixW;
      this.pixCanvas.height = this.pixH;
      this.pctx = this.pixCanvas.getContext('2d', { willReadFrequently: true });

      this.renderStyle = 'hd2d';
      this.vfxTheme = 'crimson';
      this.weaponStyle = 'katana';
      this.dragonForm = false;
      this.morphT = 0;
      this.transformBurstT = 0;
      this.sealFlash = { t: 0, ch: '爪', col: '#c452ff' };
      this.gliding = false;
      this.breathing = false;
      this.t = 0;
      this.lastWorld = { x: 0, y: 0, facing: 1 };

      // 60FPS 世界空间 Verlet 物理双飘带 + 长发飘梢
      this.ribbonMain = Array.from({ length: 7 }, () => ({ x: 0, y: 0, init: false }));
      this.ribbonSub  = Array.from({ length: 5 }, () => ({ x: 0, y: 0, init: false }));
      this.hairTail   = Array.from({ length: 6 }, () => ({ x: 0, y: 0, init: false }));

      this.embers = Array.from({ length: 7 }, (_, i) => ({
        phase: i * 0.94,
        rx: 24 + (i % 3) * 15,
        spd: 0.62 + (i % 3) * 0.14,
        sz: 1.8 + (i % 2) * 0.9,
      }));

      this.humanLive = null;
      this.dragonLive = null;

      this.humanAtlas = new Image();
      this.humanAtlas.decoding = 'async';
      this.humanReady = false;
      this.humanAtlas.onload = () => {
        this.humanReady = true;
        this.humanLive = this._bakeHumanLiveParts(this.humanAtlas);
      };
      this.humanAtlas.src = './assets/ziyuan-human-atlas.png?v=2d58';

      this.dragonAtlas = new Image();
      this.dragonAtlas.decoding = 'async';
      this.dragonReady = false;
      this.dragonAtlas.onload = () => {
        this.dragonReady = true;
        this.dragonLive = this._bakeDragonLiveParts(this.dragonAtlas);
      };
      this.dragonAtlas.src = './assets/ziyuan-dragon-atlas.png?v=2d58';

      this.curState = this._emptyState(FH.idle);
    }

    // ==================== 预烘焙双形态 Live2D 分层部件 ====================
    _bakeHumanLiveParts(img) {
      const { cw, ch } = HUMAN;
      // 1) 待机左后垂落高马尾（2 段羽化微风轻拂）
      const idleHairEx = [[92, 74], [186, 74], [186, 134], [176, 198], [166, 276], [92, 276]];
      const idleHairCut = [[92, 74], [176, 74], [176, 130], [166, 196], [158, 276], [92, 276]];
      const idleHairSp = splitFeathered(clipAtlasPoly(img, 0, 0, cw, ch, idleHairEx), cw, ch, 0, 192, 0, 152);
      const idleCore = makeCoreCut(img, 0, 0, cw, ch, [idleHairCut]);

      // 2) 奔跑分层拆解 (run0 col=1, row=0)
      const tailEx   = [[68, 92], [244, 92], [244, 168], [68, 168]];
      const tailCut  = [[68, 92], [230, 92], [230, 162], [68, 162]];
      const sleeveEx = [[110, 164], [208, 164], [208, 222], [110, 222]];
      const sleeveCut= [[110, 164], [198, 164], [198, 218], [110, 218]];
      const skirtEx  = [[64, 216], [210, 216], [210, 316], [64, 316]];
      const skirtCut = [[64, 218], [198, 218], [198, 306], [64, 306]];
      const armEx    = [[282, 168], [348, 168], [348, 250], [282, 250]];
      const armCut   = [[294, 174], [348, 174], [348, 250], [294, 250]];
      // 干净擦除静态双腿，交给 60FPS 生物力学双骨动画腿
      const legsCut  = [[64, 264], [292, 264], [292, 370], [64, 370]];

      const runTailSp = splitFeathered(clipAtlasPoly(img, 1, 0, cw, ch, tailEx), cw, ch, 150, 0, 184, 0);
      return {
        idleCore,
        idleHairRoot: idleHairSp.root,
        idleHairTip:  idleHairSp.tip,
        runCore:   makeCoreCut(img, 1, 0, cw, ch, [tailCut, sleeveCut, skirtCut, armCut, legsCut]),
        runTailRoot: runTailSp.root,
        runTailTip:  runTailSp.tip,
        runSleeve: clipAtlasPoly(img, 1, 0, cw, ch, sleeveEx),
        runSkirt:  clipAtlasPoly(img, 1, 0, cw, ch, skirtEx),
        runArm:    clipAtlasPoly(img, 1, 0, cw, ch, armEx),
      };
    }

    _bakeDragonLiveParts(img) {
      const { cw, ch } = DRAGON;
      // 1) 待机：左龙翼、右龙翼、紫鳞龙尾三大活体部位（8px 内侧重叠绝对零裂缝！）
      const wLEx  = [[112, 114], [244, 114], [244, 270], [220, 310], [112, 310]];
      const wLCut = [[112, 114], [232, 114], [232, 262], [210, 302], [112, 302]];
      const wREx  = [[298, 114], [426, 114], [426, 310], [320, 310], [298, 270]];
      const wRCut = [[310, 114], [426, 114], [426, 302], [330, 302], [310, 262]];
      const tlEx  = [[132, 286], [238, 286], [238, 408], [132, 408]];
      const tlCut = [[132, 294], [224, 294], [224, 404], [132, 404]];

      // 2) 奔跑分层拆解 (run0 col=1, row=0)
      const rWingEx  = [[92, 158], [298, 158], [298, 266], [92, 266]];
      const rWingCut = [[92, 158], [284, 158], [284, 258], [92, 258]];
      const rTailEx  = [[84, 260], [256, 260], [256, 316], [84, 316]];
      const rTailCut = [[84, 266], [240, 266], [240, 312], [84, 312]];
      const rArmEx   = [[336, 246], [398, 246], [398, 306], [336, 306]];
      const rArmCut  = [[346, 252], [398, 252], [398, 306], [346, 306]];
      const rLegsCut = [[84, 316], [404, 316], [404, 430], [84, 430]];

      return {
        idleCore:  makeCoreCut(img, 0, 0, cw, ch, [wLCut, wRCut, tlCut]),
        idleWingL: clipAtlasPoly(img, 0, 0, cw, ch, wLEx),
        idleWingR: clipAtlasPoly(img, 0, 0, cw, ch, wREx),
        idleTail:  clipAtlasPoly(img, 0, 0, cw, ch, tlEx),
        runCore:   makeCoreCut(img, 1, 0, cw, ch, [rWingCut, rTailCut, rArmCut, rLegsCut]),
        runWing:   clipAtlasPoly(img, 1, 0, cw, ch, rWingEx),
        runTail:   clipAtlasPoly(img, 1, 0, cw, ch, rTailEx),
        runArm:    clipAtlasPoly(img, 1, 0, cw, ch, rArmEx),
      };
    }

    _drawPart(bc, part, spec, pxAtlas, pyAtlas, rot, skewX = 0, skewY = 0) {
      const s = spec.scale;
      const px = (pxAtlas - spec.footX) * s;
      const py = (pyAtlas - spec.footY) * s;
      const dx = -spec.footX * s;
      const dy = -spec.footY * s;
      bc.save();
      bc.translate(px, py);
      if (rot) bc.rotate(rot);
      if (skewX || skewY) bc.transform(1, skewY, skewX, 1, 0, 0);
      bc.drawImage(part, dx - px, dy - py, spec.cw * s, spec.ch * s);
      bc.restore();
    }

    // ==================== 60FPS 生物力学双骨动画腿（柔滑曲面 + 手绘龙鳞立体光影） ====================
    _drawHumanRunLeg(bc, hx, hy, p, amp, isRear) {
      const aThigh = -0.06 + Math.sin(p) * 0.68 * amp;
      const kneeFlex = (0.22 + 0.52 * (1 - Math.cos(p - 0.58))) * (0.55 + 0.45 * amp);
      const aShin = aThigh - kneeFlex;
      const h0x = hx, h0y = hy - 7;
      const L1 = 36.0, L2 = 30.5;
      const kx = h0x + Math.sin(aThigh) * L1, ky = h0y + Math.cos(aThigh) * L1;
      const ax = kx + Math.sin(aShin) * L2,  ay = ky + Math.cos(aShin) * L2;
      const tfx = Math.cos(aThigh), tfy = -Math.sin(aThigh);
      const sfx = Math.cos(aShin),  sfy = -Math.sin(aShin);
      let bfx = tfx + sfx, bfy = tfy + sfy;
      const bl = Math.hypot(bfx, bfy) || 1; bfx /= bl; bfy /= bl;
      const rHip = 8.4, rKnee = 5.6, rCalf = 5.9, rAnk = 3.2;
      const cmx = lerp(kx, ax, 0.36), cmy = lerp(ky, ay, 0.36);

      bc.save();
      const legHi  = isRear ? '#e6c8c4' : '#fff0ea';
      const legMid = isRear ? '#d6b2b0' : '#f7d8cc';
      const legShd = isRear ? '#b48d94' : '#d6a8aa';
      const g = bc.createLinearGradient(h0x + tfx * 7, h0y, ax - sfx * 4, ay);
      g.addColorStop(0, legMid); g.addColorStop(0.32, legHi); g.addColorStop(0.75, legMid); g.addColorStop(1, legShd);
      bc.fillStyle = g; bc.strokeStyle = '#1b0b24'; bc.lineWidth = 1.4; bc.lineJoin = 'round';
      bc.beginPath();
      bc.moveTo(h0x + tfx * rHip, h0y + tfy * rHip);
      bc.quadraticCurveTo(lerp(h0x, kx, 0.52) + tfx * 7.6, lerp(h0y, ky, 0.52) + tfy * 7.6, kx + bfx * rKnee, ky + bfy * rKnee);
      bc.quadraticCurveTo(lerp(kx, cmx, 0.5) + sfx * rCalf, lerp(ky, cmy, 0.5) + sfy * rCalf, cmx + sfx * rCalf * 0.90, cmy + sfy * rCalf * 0.90);
      bc.lineTo(ax + sfx * rAnk, ay + sfy * rAnk);
      bc.lineTo(ax - sfx * rAnk, ay - sfy * rAnk);
      bc.quadraticCurveTo(cmx - sfx * rCalf * 1.18, cmy - sfy * rCalf * 1.18, kx - bfx * (rKnee * 0.92), ky - bfy * (rKnee * 0.92));
      bc.quadraticCurveTo(lerp(h0x, kx, 0.55) - tfx * 7.0, lerp(h0y, ky, 0.55) - tfy * 7.0, h0x - tfx * rHip, h0y - tfy * rHip);
      bc.closePath(); bc.fill(); bc.stroke();

      // 圆柱柔和肌肤高光条
      bc.strokeStyle = isRear ? 'rgba(255,236,230,0.22)' : 'rgba(255,252,248,0.48)'; bc.lineWidth = 1.8; bc.lineCap = 'round';
      bc.beginPath(); bc.moveTo(lerp(h0x, kx, 0.22) + tfx * 2.2, lerp(h0y, ky, 0.22) + tfy * 2.2);
      bc.lineTo(lerp(h0x, kx, 0.85) + tfx * 1.6, lerp(h0y, ky, 0.85) + tfy * 1.6); bc.stroke();

      // 绯金大腿饰链
      const gx = lerp(h0x, kx, 0.42), gy = lerp(h0y, ky, 0.42);
      bc.strokeStyle = '#f2c86c'; bc.lineWidth = 1.5;
      bc.beginPath(); bc.moveTo(gx - tfx * 6.6, gy - tfy * 6.6); bc.lineTo(gx + tfx * 6.6, gy + tfy * 6.6); bc.stroke();

      // 蓝金绑带高跟鞋
      bc.save(); bc.translate(ax, ay); bc.rotate(-(aShin + 0.12));
      bc.fillStyle = '#262b68'; bc.strokeStyle = '#1b0b24'; bc.lineWidth = 1.3;
      bc.beginPath(); bc.moveTo(-4, -1); bc.lineTo(10.5, 3); bc.lineTo(9.5, 6.8); bc.lineTo(-4.2, 5.6); bc.closePath(); bc.fill(); bc.stroke();
      bc.fillStyle = '#f2c86c'; bc.fillRect(-3.8, 4.5, 2.2, 5.2);
      bc.strokeStyle = '#d42e4e'; bc.lineWidth = 1.25;
      bc.beginPath(); bc.moveTo(-3, -2); bc.lineTo(3, -1); bc.stroke();
      bc.restore();
      bc.restore();
    }

    _drawDragonRunLeg(bc, hx, hy, p, amp, isRear) {
      const aThigh = -0.02 + Math.sin(p) * 0.72 * amp;
      const kneeFlex = (0.24 + 0.54 * (1 - Math.cos(p - 0.55))) * (0.55 + 0.45 * amp);
      const aShin = aThigh - kneeFlex;
      const h0x = hx, h0y = hy - 8;
      const L1 = 36.0, L2 = 30.0;
      const kx = h0x + Math.sin(aThigh) * L1, ky = h0y + Math.cos(aThigh) * L1;
      const ax = kx + Math.sin(aShin) * L2,  ay = ky + Math.cos(aShin) * L2;
      const tfx = Math.cos(aThigh), tfy = -Math.sin(aThigh);
      const sfx = Math.cos(aShin),  sfy = -Math.sin(aShin);
      let bfx = tfx + sfx, bfy = tfy + sfy;
      const bl = Math.hypot(bfx, bfy) || 1; bfx /= bl; bfy /= bl;
      // 更丰满柔和的龙姬大腿与小腿弧度（彻底消除细瘪折角膝盖！）
      const rHip = 8.8, rKnee = 6.0, rCalf = 6.2, rAnk = 3.3;
      const cmx = lerp(kx, ax, 0.36), cmy = lerp(ky, ay, 0.36);

      bc.save();
      const g = bc.createLinearGradient(h0x + tfx * 7, h0y, ax - sfx * 5, ay);
      if (isRear) { g.addColorStop(0, '#3e1e62'); g.addColorStop(0.42, '#7442ae'); g.addColorStop(0.78, '#552a88'); g.addColorStop(1, '#2f1450'); }
      else        { g.addColorStop(0, '#5a2b96'); g.addColorStop(0.36, '#b882f2'); g.addColorStop(0.72, '#7f44c4'); g.addColorStop(1, '#461f7c'); }
      bc.fillStyle = g; bc.strokeStyle = '#1b0b24'; bc.lineWidth = 1.45; bc.lineJoin = 'round';
      bc.beginPath();
      bc.moveTo(h0x + tfx * rHip, h0y + tfy * rHip);
      bc.quadraticCurveTo(lerp(h0x, kx, 0.52) + tfx * 7.8, lerp(h0y, ky, 0.52) + tfy * 7.8, kx + bfx * rKnee, ky + bfy * rKnee);
      bc.quadraticCurveTo(lerp(kx, cmx, 0.5) + sfx * rCalf, lerp(ky, cmy, 0.5) + sfy * rCalf, cmx + sfx * rCalf * 0.90, cmy + sfy * rCalf * 0.90);
      bc.lineTo(ax + sfx * rAnk, ay + sfy * rAnk);
      bc.lineTo(ax - sfx * rAnk, ay - sfy * rAnk);
      bc.quadraticCurveTo(cmx - sfx * rCalf * 1.18, cmy - sfy * rCalf * 1.18, kx - bfx * (rKnee * 0.92), ky - bfy * (rKnee * 0.92));
      bc.quadraticCurveTo(lerp(h0x, kx, 0.55) - tfx * 7.2, lerp(h0y, ky, 0.55) - tfy * 7.2, h0x - tfx * rHip, h0y - tfy * rHip);
      bc.closePath(); bc.fill(); bc.stroke();

      // 手绘菱形紫金龙鳞高光纹路（告别扁平色块！）
      bc.save(); bc.clip();
      bc.strokeStyle = isRear ? 'rgba(218, 178, 255, 0.28)' : 'rgba(248, 224, 255, 0.44)';
      bc.lineWidth = 0.9;
      for (const frac of [0.22, 0.44, 0.66, 0.84]) {
        const sx = lerp(h0x, kx, frac), sy = lerp(h0y, ky, frac);
        bc.beginPath();
        bc.moveTo(sx - tfx * 7, sy - tfy * 7);
        bc.quadraticCurveTo(sx + tfx * 1, sy + tfy * 1 + 4, sx + tfx * 7, sy + tfy * 7);
        bc.stroke();
      }
      for (const frac of [0.24, 0.52, 0.78]) {
        const sx = lerp(kx, ax, frac), sy = lerp(ky, ay, frac);
        bc.beginPath();
        bc.moveTo(sx - sfx * 5, sy - sfy * 5);
        bc.quadraticCurveTo(sx + sfx * 1, sy + sfy * 1 + 3.5, sx + sfx * 5, sy + sfy * 5);
        bc.stroke();
      }
      // 圆柱前缘高光带
      bc.strokeStyle = isRear ? 'rgba(255,228,176,0.22)' : 'rgba(255,238,196,0.52)';
      bc.lineWidth = 2.0; bc.lineCap = 'round';
      bc.beginPath(); bc.moveTo(lerp(h0x, kx, 0.16) + tfx * 2.6, lerp(h0y, ky, 0.16) + tfy * 2.6);
      bc.lineTo(lerp(h0x, kx, 0.88) + tfx * 2.0, lerp(h0y, ky, 0.88) + tfy * 2.0); bc.stroke();
      bc.restore();

      // 鎏金龙鳞护膝 + 胫骨护脊
      bc.fillStyle = isRear ? '#b89248' : '#ffe28a'; bc.strokeStyle = '#1b0b24'; bc.lineWidth = 1.0;
      bc.beginPath(); bc.moveTo(kx + bfx * 5.2, ky + bfy * 5.2); bc.lineTo(kx + bfx * 1.5 - tfy * 3.5, ky + bfy * 1.5 + tfx * 3.5);
      bc.lineTo(kx + bfx * 1.5 + tfy * 3.5, ky + bfy * 1.5 - tfx * 3.5); bc.closePath(); bc.fill(); bc.stroke();
      bc.strokeStyle = isRear ? '#c8a052' : '#ffe088'; bc.lineWidth = 1.8; bc.lineCap = 'round';
      bc.beginPath(); bc.moveTo(kx + bfx * 4.4, ky + bfy * 4.4); bc.lineTo(ax + sfx * 2.4, ay + sfy * 2.4); bc.stroke();

      // 金爪龙靴
      bc.save(); bc.translate(ax, ay); bc.rotate(-(aShin + 0.14));
      bc.fillStyle = '#4e247e'; bc.strokeStyle = '#1b0b24'; bc.lineWidth = 1.3;
      bc.beginPath(); bc.moveTo(-4.2, -1); bc.lineTo(11.5, 2.5); bc.lineTo(10.5, 6.8); bc.lineTo(-4.2, 5.6); bc.closePath(); bc.fill(); bc.stroke();
      bc.fillStyle = '#ffe088';
      bc.beginPath(); bc.moveTo(9.5, 2.5); bc.lineTo(15.0, 5.5); bc.lineTo(8.8, 6.8); bc.closePath(); bc.fill();
      bc.fillRect(-3.6, 4.5, 2.2, 5.2);
      bc.restore();
      bc.restore();
    }

    _drawDragonRunVeil(bc, ph, amp) {
      const sw = Math.sin(ph * 2 - 0.4) * 6 * amp;
      bc.save();
      const g = bc.createLinearGradient(-16, -54, -46, -12);
      g.addColorStop(0, 'rgba(176, 114, 248, 0.72)'); g.addColorStop(0.6, 'rgba(218, 174, 255, 0.44)'); g.addColorStop(1, 'rgba(130, 60, 210, 0.14)');
      bc.fillStyle = g; bc.strokeStyle = 'rgba(255, 224, 148, 0.55)'; bc.lineWidth = 1.1;
      bc.beginPath();
      bc.moveTo(-8, -56);
      bc.bezierCurveTo(-24 - sw * 0.4, -40, -48 - sw * 0.9, -24, -42 - sw, -14);
      bc.bezierCurveTo(-28 - sw * 0.5, -18, -14, -28, -2, -46);
      bc.closePath(); bc.fill(); bc.stroke();
      bc.restore();
    }

    _emptyState(frame) {
      return {
        frame, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1,
        smoothRun: false, runPhase: 0, runSpd: 1,
        dragonStep: 0, dashLines: 0, fallWind: 0, flaskAura: 0,
        glint: 0, sheathGlint: 0, parryWard: 0, slamAura: 0,
        slashKind: null, slashP: 0, action: 'idle', u: 0,
      };
    }

    setRenderStyle(style) { this.renderStyle = style === 'deadcells' ? 'deadcells' : 'hd2d'; }
    setVfxTheme(id) { this.vfxTheme = VFX_THEMES[id] ? id : 'crimson'; }
    setWeaponStyle(id) {
      const next = ASPECT_PALETTES[id] ? id : 'katana';
      if (this.weaponStyle !== next) {
        const p = ASPECT_PALETTES[next];
        this.sealFlash = { t: 0.44, ch: p.ch, col: p.slashCol };
      }
      this.weaponStyle = next;
    }

    setDragonForm(on, withBurst = false) {
      const next = !!on;
      if (next !== this.dragonForm) {
        if (withBurst) {
          this.pBctx.clearRect(0, 0, this.prevBuf.width, this.prevBuf.height);
          this.pBctx.drawImage(this.buf, 0, 0);
          this.pBctx.globalCompositeOperation = 'source-atop';
          this.pBctx.fillStyle = next ? 'rgba(220, 128, 255, 0.85)' : 'rgba(255, 224, 148, 0.85)';
          this.pBctx.fillRect(0, 0, this.prevBuf.width, this.prevBuf.height);
          this.pBctx.globalCompositeOperation = 'source-over';
          this.morphT = 0.30;
          this.transformBurstT = 0.48;
        }
        this.resetPhysics(this.lastWorld.x, this.lastWorld.y, this.lastWorld.facing);
      }
      this.dragonForm = next;
    }

    getVfxPalette() {
      const asp = ASPECT_PALETTES[this.weaponStyle] || ASPECT_PALETTES.katana;
      if (this.dragonForm) return { ...asp, slashAccent: '#ffe278', afterimage: '#9632e8' };
      return asp;
    }
    _getWeaponPalette() { return this.getVfxPalette(); }

    resetPhysics(worldX, worldY, facing = 1) {
      const f = facing >= 0 ? 1 : -1;
      const wx = worldX || this.lastWorld.x || 0;
      const wy = worldY || this.lastWorld.y || 0;
      this.lastWorld = { x: wx, y: wy, facing: f };
      const snap = (nodes, sx, sy, segLen) => {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = sx - f * i * segLen * 0.82;
          nodes[i].y = sy + i * segLen * 0.44;
          nodes[i].init = true;
        }
      };
      snap(this.ribbonMain, wx - f * 12, wy - 82, 11.0);
      snap(this.ribbonSub,  wx - f * 9,  wy - 77, 9.5);
      snap(this.hairTail,   wx - f * 17, wy - 130, 9.0);
      this.transformBurstT = 0;
      this.morphT = 0;
    }

    _stepSilkChain(nodes, ax, ay, facing, vx, vy, dt, time, segLen, phaseOff) {
      if (!nodes[0].init || Math.hypot(nodes[0].x - ax, nodes[0].y - ay) > 140) {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = ax - facing * i * segLen * 0.72;
          nodes[i].y = ay + i * segLen * 0.56 + Math.sin(i * 0.9) * 4;
          nodes[i].init = true;
        }
        return;
      }
      nodes[0].x = ax; nodes[0].y = ay;
      const spd = Math.hypot(vx, vy);
      // 柔和自然 S 波浪布料物理（告别水平硬直尖刺！）
      const windX = -facing * (36 + Math.min(168, Math.abs(vx) * 0.42));
      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i], prev = nodes[i - 1];
        const waveAmp = (52 + Math.min(118, spd * 0.24)) * (0.55 + i * 0.14);
        const flutter = Math.sin(time * (6.4 + Math.min(7.0, spd * 0.014)) - i * 1.15 + phaseOff) * waveAmp;
        n.x += windX * dt * 0.72;
        n.y += (116 + flutter - vy * 0.20) * dt;
        const dx = n.x - prev.x, dy = n.y - prev.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        n.x = prev.x + (dx / dist) * segLen;
        n.y = prev.y + (dy / dist) * segLen;
      }
    }

    updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
      const dtC = Math.min(0.035, Math.max(0.004, dt || 0.016));
      this.t = time || (this.t + dtC);
      this.lastWorld = { x: worldX, y: worldY, facing: facing >= 0 ? 1 : -1 };
      if (this.morphT > 0) this.morphT = Math.max(0, this.morphT - dtC);
      if (this.transformBurstT > 0) this.transformBurstT = Math.max(0, this.transformBurstT - dtC);
      if (this.sealFlash.t > 0) this.sealFlash.t = Math.max(0, this.sealFlash.t - dtC);
      this.gliding = !!(this.dragonForm && opts.gliding);
      this.breathing = !!(action === 'iai' && this.dragonForm);

      const st = this._evalFrame(action, u, Object.assign({ vx, vy }, opts));
      this.curState = st;

      const f = facing >= 0 ? 1 : -1;
      const offX = (st.ox || 0) * f, offY = st.oy || 0;
      const ax = worldX - f * (this.dragonForm ? 11 : 12) + offX;
      const ay = worldY - (this.dragonForm ? 86 : 82) + offY;
      this._stepSilkChain(this.ribbonMain, ax, ay, f, vx, vy, dtC, this.t, 11.0, 0);
      this._stepSilkChain(this.ribbonSub,  ax + f * 3, ay + 4, f, vx, vy, dtC, this.t, 9.5, 1.8);
      const hx = worldX - f * (this.dragonForm ? 12 : 17) + offX;
      const hy = worldY - (this.dragonForm ? 118 : 126) + offY;
      this._stepSilkChain(this.hairTail,   hx, hy, f, vx, vy, dtC, this.t, 9.0, 3.0);
    }

    _evalFrame(action, u, opts = {}) {
      const dragon = this.dragonForm;
      const FM = dragon ? FD : FH;
      const t = clamp(u || 0, 0, 1);
      const vx = opts.vx || 0, vy = opts.vy || 0;
      const landT = opts.landT || 0, stopT = opts.stopT || 0, turnT = opts.turnT || 0;
      const parryFlash = opts.parryFlash || 0;
      const st = this._emptyState(FM.idle);
      st.action = action; st.u = t;

      if (action === 'idle') {
        st.frame = FM.idle;
        const b = Math.sin(this.t * (dragon ? 2.1 : 2.3));
        st.sy = 1 + b * 0.008;
        st.sx = 1 - b * 0.003;
        if (dragon) st.oy = -b * 1.1;
        if (stopT > 0.01) {
          const sk = clamp(stopT / 0.11, 0, 1);
          st.rot = -0.055 * sk; st.ox = 3.5 * sk; st.sx *= 1 + sk * 0.04; st.sy *= 1 - sk * 0.04;
        }
        if (landT > 0.01) {
          const lk = clamp(landT / 0.12, 0, 1);
          st.sx *= 1 + lk * 0.10; st.sy *= 1 - lk * 0.09; st.oy += lk * 4.5;
        }
      } else if (action === 'run') {
        // 100% 连续 60FPS Vanillaware 分层奔跑（告别 2 帧翻页卡顿！）
        st.frame = FM.run0;
        st.smoothRun = true;
        const ph = t * Math.PI * 2;
        const spdFrac = opts.preview ? 1.0 : clamp(Math.abs(vx) / 340, 0.25, 1.0);
        const startRamp = opts.preview ? 1.0 : clamp(1 - (opts.startT || 0) / 0.11, 0.25, 1.0);
        st.runPhase = ph;
        st.runSpd = spdFrac;
        const lift = Math.pow(Math.abs(Math.sin(ph - 0.35)), 1.45);
        st.oy = (-4.8 * lift + 1.0) * spdFrac;
        const slopeTilt = clamp((opts.slopeAng || 0) * 0.55, -0.18, 0.18);
        st.rot = ((dragon ? 0.048 : 0.042) + Math.sin(ph * 2 - 0.5) * 0.015) * spdFrac * startRamp + slopeTilt;
        st.sx = 1 + (0.016 + Math.sin(ph * 2) * 0.008) * spdFrac;
        st.sy = 1 - (0.012 + Math.sin(ph * 2) * 0.008) * spdFrac;
        if (turnT > 0.01) {
          const tk = clamp(turnT / 0.11, 0, 1);
          st.smoothRun = false; st.frame = FM.idle;
          st.rot = -0.08 * tk; st.sx = 1 - 0.06 * tk; st.sy = 1 + 0.05 * tk;
        }
        if (landT > 0.01) {
          const lk = clamp(landT / 0.11, 0, 1);
          st.sx *= 1 + lk * 0.08; st.sy *= 1 - lk * 0.07; st.oy += lk * 3.5;
        }
      } else if (action === 'jump') {
        const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.36 && t < 0.70);
        if (this.gliding) {
          st.frame = FM.fall;
          const hover = Math.sin(this.t * 5.8);
          st.oy = hover * 3.8; st.rot = 0.07;
          st.sx = 1.03 - hover * 0.015; st.sy = 1 + hover * 0.025;
          st.fallWind = 0.45;
        } else if (lotus) {
          const p = opts.preview ? clamp((t - 0.36) / 0.34, 0, 1) : clamp(1 - opts.doubleJumpSpin, 0, 1);
          const arc = Math.sin(p * Math.PI);
          st.frame = p < 0.5 ? FM.jump : FM.fall;
          st.oy = -7 - arc * 6; st.rot = lerp(-0.12, 0.04, easeOutCubic(p));
          st.sx = 1 - arc * 0.05; st.sy = 1 + arc * 0.07;
          st.dragonStep = 1 - p;
        } else {
          const effVy = opts.preview ? lerp(-560, 600, t) : vy;
          const rise = clamp(-effVy / 620, 0, 1), drop = clamp(effVy / 680, 0, 1);
          st.frame = effVy > 70 ? FM.fall : FM.jump;
          st.sx = 1 - rise * 0.05 - drop * 0.035;
          st.sy = 1 + rise * 0.07 + drop * 0.05;
          st.rot = (-0.04 * rise + 0.065 * drop) + clamp(vx / 360, -1, 1) * 0.05;
          st.fallWind = drop > 0.48 ? (drop - 0.48) / 0.52 : 0;
        }
      } else if (action === 'wall') {
        st.frame = FM.fall; st.ox = 4; st.rot = -0.05; st.sx = 0.98; st.sy = 1.02;
      } else if (action === 'roll') {
        if (t < 0.78) {
          const k = Math.sin((t / 0.78) * Math.PI);
          st.frame = FM.dash; st.ox = k * 11; st.oy = k * 2.5; st.rot = 0.09 * k;
          st.sx = 1 + k * 0.08; st.sy = 1 - k * 0.06; st.dashLines = k;
        } else {
          const bk = (t - 0.78) / 0.22;
          st.frame = FM.idle; st.ox = lerp(8, 0, easeOut(bk));
          st.rot = lerp(-0.06, 0, easeOut(bk)); st.sx = lerp(1.06, 1.0, easeOut(bk)); st.sy = lerp(0.95, 1.0, easeOut(bk));
        }
      } else if (action === 'slash1') {
        if (t < 0.14) {
          const k = easeOut(t / 0.14);
          st.frame = FM.idle; st.ox = -6 * k; st.oy = 2 * k; st.rot = -0.05 * k; st.sx = 1 + 0.04 * k; st.sy = 1 - 0.04 * k;
        } else {
          const p = (t - 0.14) / 0.86, s = easeOutCubic(p);
          st.frame = FM.atk1; st.ox = lerp(dragon ? 18 : 15, 2, s); st.rot = lerp(0.06, 0, s);
          st.sx = p < 0.25 ? lerp(1.08, 1.0, p / 0.25) : 1.0; st.sy = p < 0.25 ? lerp(0.95, 1.0, p / 0.25) : 1.0;
          if (t < 0.74) { st.slashKind = 'slash1'; st.slashP = (t - 0.14) / 0.60; }
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'slash2') {
        if (t < 0.14) {
          const k = easeOut(t / 0.14);
          st.frame = FM.atk1; st.ox = -4 * k; st.oy = 3 * k; st.rot = 0.05 * k;
        } else {
          const p = (t - 0.14) / 0.86, s = easeOutCubic(p);
          st.frame = FM.atk2; st.ox = lerp(dragon ? 16 : 12, 2, s);
          st.oy = -Math.sin(Math.pow(p, 0.72) * Math.PI) * (dragon ? 6 : 10); st.rot = lerp(-0.06, 0, s);
          st.sx = p < 0.26 ? lerp(0.96, 1.0, p / 0.26) : 1.0; st.sy = p < 0.26 ? lerp(1.06, 1.0, p / 0.26) : 1.0;
          if (t < 0.74) { st.slashKind = 'slash2'; st.slashP = (t - 0.14) / 0.60; }
        }
      } else if (action === 'slash3') {
        if (t < 0.24) {
          const k = easeOut(t / 0.24);
          st.frame = FM.atk2; st.ox = -7 * k; st.oy = -7 * k; st.rot = -0.08 * k; st.glint = Math.sin(k * Math.PI);
        } else {
          const p = (t - 0.24) / 0.76, s = easeOutCubic(p);
          st.frame = FM.atk3; st.ox = lerp(dragon ? 22 : 17, 3, s); st.rot = lerp(0.08, 0, s);
          st.sx = p < 0.24 ? lerp(1.09, 1.0, p / 0.24) : 1.0; st.sy = p < 0.24 ? lerp(0.93, 1.0, p / 0.24) : 1.0;
          if (t < 0.82) { st.slashKind = 'slash3'; st.slashP = (t - 0.24) / 0.58; }
          if (t > 0.84) st.sheathGlint = Math.sin(((t - 0.84) / 0.16) * Math.PI);
        }
      } else if (action === 'airSlash') {
        if (t < 0.12) { st.frame = FM.jump; st.oy = -6; st.rot = -0.08; }
        else if (t < 0.82) {
          const p = (t - 0.12) / 0.70;
          st.frame = FM.airAtk; st.oy = -5; st.rot = lerp(dragon ? 0.14 : 0.08, 0, easeOutCubic(p));
          if (t < 0.78) { st.slashKind = 'airSlash'; st.slashP = p; }
        } else { st.frame = FM.fall; st.oy = -4; }
      } else if (action === 'slam') {
        const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
        if (!landed) {
          st.frame = FM.airAtk; st.oy = -6; st.rot = dragon ? 0.24 : 0.16;
          st.sx = 0.94; st.sy = 1.08; st.slamAura = 1; st.slashKind = 'slam'; st.slashP = t;
        } else {
          const k = clamp((t - 0.42) / 0.58, 0, 1);
          st.frame = k < 0.72 ? FM.atk3 : FM.idle;
          st.sy = lerp(0.88, 1.0, easeOutCubic(k)); st.sx = lerp(1.10, 1.0, easeOutCubic(k));
          st.oy = lerp(5, 0, easeOut(k)); st.slamAura = Math.max(0, 1 - k * 2.4);
        }
      } else if (action === 'parry') {
        st.frame = FM.parry;
        const k = t < 0.14 ? easeOut(t / 0.14) : 1 - clamp((t - 0.64) / 0.36, 0, 1);
        const rec = parryFlash > 0.05 ? parryFlash : 0;
        st.ox = 2 - rec * 8; st.rot = -rec * 0.06;
        st.sx = 0.98 + rec * 0.05; st.sy = 1.02 - rec * 0.04;
        st.parryWard = clamp(k + rec * 0.95, 0, 1.5);
      } else if (action === 'iai') {
        if (t < 0.16) {
          const k = easeOut(t / 0.16);
          st.frame = dragon ? FM.ult : FM.idle;
          st.ox = -7 * k; st.oy = 3 * k; st.sx = 1 + 0.05 * k; st.sy = 1 - 0.05 * k; st.glint = k;
        } else if (t < 0.88) {
          st.frame = FM.ult; st.ox = dragon ? 5 : 6; st.sx = 1.04; st.sy = 0.99;
          st.slashKind = 'iai'; st.slashP = (t - 0.16) / 0.72;
          if (dragon) st.dashLines = 0.55;
        } else {
          const k = (t - 0.88) / 0.12;
          st.frame = FM.idle; st.ox = lerp(5, 0, easeOut(k)); st.sheathGlint = Math.sin(k * Math.PI);
        }
      } else if (action === 'flask') {
        const sip = Math.sin(clamp((t - 0.12) / 0.70, 0, 1) * Math.PI);
        st.frame = FM.idle; st.rot = -0.04 * sip; st.sy = 1 + 0.015 * sip; st.flaskAura = sip;
      } else if (action === 'hurt') {
        const k = Math.sin(t * Math.PI);
        st.frame = FM.hurt; st.ox = -10 * k; st.rot = -0.10 * k; st.sx = 1 + 0.05 * k; st.sy = 1 - 0.05 * k;
      }
      return st;
    }

    // ==================== 60FPS 世界空间 Verlet 丝绸腰带与飘发 ====================
    _drawWorldSilkRibbons(ctx) {
      const dragon = this.dragonForm;
      const asp = this.weaponStyle || 'katana';
      const trimCol = asp === 'dual' ? '#ffe078' : (asp === 'scythe' ? '#a8e4ff' : (asp === 'spear' ? '#ff96c0' : '#f2c870'));

      const drawRibbon = (nodes, wBase, c0, c1, c2, strokeCol, alpha = 1) => {
        if (!nodes[0].init) return;
        const left = [], right = [];
        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i], nxt = nodes[Math.min(nodes.length - 1, i + 1)], prv = nodes[Math.max(0, i - 1)];
          const tx = nxt.x - prv.x, ty = nxt.y - prv.y, l = Math.hypot(tx, ty) || 1;
          const nx = -ty / l, ny = tx / l, f = i / (nodes.length - 1);
          const halfW = wBase * (1 - f * 0.72) * (i === nodes.length - 1 ? 0.35 : 1);
          left.push([p.x + nx * halfW, p.y + ny * halfW]);
          right.push([p.x - nx * halfW, p.y - ny * halfW]);
        }
        ctx.save(); ctx.globalAlpha = alpha;
        const g = ctx.createLinearGradient(nodes[0].x, nodes[0].y, nodes[nodes.length - 1].x, nodes[nodes.length - 1].y);
        g.addColorStop(0, c0); g.addColorStop(0.6, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g; ctx.strokeStyle = strokeCol; ctx.lineWidth = 1.25; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(left[0][0], left[0][1]);
        for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
        for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = trimCol; ctx.globalAlpha = alpha * 0.72; ctx.lineWidth = 0.95;
        ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
        ctx.stroke(); ctx.restore();
      };

      if (dragon) {
        drawRibbon(this.ribbonSub,  4.6, 'rgba(138, 68, 224, 0.80)', 'rgba(190, 124, 255, 0.68)', 'rgba(108, 38, 178, 0.44)', '#240b38', 0.90);
        drawRibbon(this.ribbonMain, 6.0, 'rgba(164, 84, 240, 0.84)', 'rgba(220, 152, 255, 0.72)', 'rgba(122, 42, 188, 0.48)', '#1e0830', 0.94);
      } else {
        drawRibbon(this.ribbonSub,  4.4, '#7d102c', '#b61c40', '#580a22', '#1b0b24', 0.94);
        drawRibbon(this.ribbonMain, 5.8, '#a8183c', '#e2325c', '#6a0e2c', '#1b0b24', 0.96);
      }

      const hn = this.hairTail;
      if (hn[0].init) {
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const layers = dragon
          ? [[0, 6.4, '#1d0930'], [3, 3.8, '#7a2ec8'], [-2, 2.3, '#c872ff']]
          : [[0, 6.2, '#190a2b'], [3, 3.6, '#5a2ca4'], [-2, 2.1, '#a66cf4']];
        for (const [offY, w0, col] of layers) {
          const g = ctx.createLinearGradient(hn[0].x, hn[0].y, hn[hn.length - 1].x, hn[hn.length - 1].y);
          g.addColorStop(0, '#1e0c34'); g.addColorStop(0.55, col); g.addColorStop(1, dragon ? '#dc8cff' : '#b274f8');
          ctx.strokeStyle = g; ctx.lineWidth = w0;
          ctx.beginPath(); ctx.moveTo(hn[0].x, hn[0].y + offY);
          for (let i = 1; i < hn.length; i++) {
            const p = hn[i - 1], c = hn[i];
            ctx.quadraticCurveTo(p.x, p.y + offY, (p.x + c.x) * 0.5, (p.y + c.y) * 0.5 + offY);
          }
          ctx.lineTo(hn[hn.length - 1].x, hn[hn.length - 1].y + offY);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // ==================== 四相无兵器常驻显现（多层赤金精绘逆鳞） ====================
    _drawBodyAspectBack(ctx, st, time) {
      const asp = this.weaponStyle || 'katana';
      if (asp === 'scythe') {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const flap = Math.sin(time * 4.2) * 0.08;
        if (!this.dragonForm) {
          for (const side of [-1, 1]) {
            ctx.save(); ctx.translate(-4 + side * 6, -100); ctx.scale(side, 1); ctx.rotate(-0.34 + flap);
            const wg = ctx.createLinearGradient(0, 0, -52, -30);
            wg.addColorStop(0, 'rgba(130, 148, 255, 0.60)'); wg.addColorStop(0.6, 'rgba(100, 72, 238, 0.36)'); wg.addColorStop(1, 'rgba(100, 72, 238, 0)');
            ctx.fillStyle = wg;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-28, -36, -60, -26);
            ctx.quadraticCurveTo(-38, -6, -45, 9); ctx.quadraticCurveTo(-19, 2, 0, 15); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(200, 240, 255, 0.68)'; ctx.lineWidth = 1.25;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-28, -36, -60, -26); ctx.stroke();
            ctx.restore();
          }
        } else {
          for (const [wx, wy] of [[-62, -158], [41, -160]]) {
            const pulse = 0.55 + Math.sin(time * 5 + wx) * 0.25;
            this._drawGlintStar(ctx, wx, wy, 10 * pulse + 4, '#fffef0', '#88b4ff', pulse);
          }
        }
        ctx.restore();
      } else if (asp === 'dual') {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(255, 190, 72, 0.68)'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
        ctx.beginPath();
        const sway = Math.sin(time * 4.5) * 9;
        ctx.moveTo(-10, -52); ctx.bezierCurveTo(-50, -44 + sway, -72, -24 - sway, -46, -8 + sway * 0.4);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(220, 128, 255, 0.58)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
      } else if (asp === 'spear') {
        this._drawOrbitingScales(ctx, time, true);
      }
    }

    _drawBodyAspectFront(ctx, st, time) {
      const asp = this.weaponStyle || 'katana';
      if (asp === 'katana') {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const px = this.dragonForm ? 28 : 24, py = this.dragonForm ? -79 : -74;
        const p = 0.48 + Math.sin(time * 5.2) * 0.20;
        const g = ctx.createRadialGradient(px, py, 1, px, py, 14);
        g.addColorStop(0, 'rgba(255, 240, 180, ' + (p * 0.74) + ')');
        g.addColorStop(0.5, 'rgba(196, 82, 255, ' + (p * 0.44) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (asp === 'spear') {
        this._drawOrbitingScales(ctx, time, false);
      }
    }

    _drawOrbitingScales(ctx, time, backPass) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const ang = time * 2.2 + (i * Math.PI * 2) / 3;
        const z = Math.sin(ang);
        if (backPass ? z >= 0 : z < 0) continue;
        const ox = Math.cos(ang) * (this.dragonForm ? 48 : 41);
        const oy = -81 + z * 12 + Math.sin(time * 3.8 + i) * 4;
        const sc = 0.80 + (z + 1) * 0.16;
        ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.rotate(Math.sin(time * 3 + i) * 0.14);
        // 淡金拖尾火花
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(255, 200, 96, 0.34)';
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        // 外层深紫黑墨线 + 多层赤金金属斜面渐变逆鳞
        const sg = ctx.createLinearGradient(-6, -9, 6, 9);
        sg.addColorStop(0, '#ff8cb4'); sg.addColorStop(0.45, '#d41c64'); sg.addColorStop(1, '#5c082a');
        ctx.fillStyle = sg; ctx.strokeStyle = '#1b0b24'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(0, -9.5); ctx.lineTo(5.8, 0); ctx.lineTo(0, 9.5); ctx.lineTo(-5.8, 0); ctx.closePath();
        ctx.stroke(); ctx.fill();
        ctx.strokeStyle = '#ffe688'; ctx.lineWidth = 1.25; ctx.stroke();
        // 左亮右暗斜面高光
        ctx.fillStyle = 'rgba(255, 240, 198, 0.72)';
        ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.lineTo(-3.2, 0); ctx.lineTo(0, 6.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(1.8, 0); ctx.lineTo(0, 3.5); ctx.lineTo(-1.8, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    _renderDeadCellsPixelPass() {
      const pw = this.pixW, ph = this.pixH, pc = this.pctx;
      pc.clearRect(0, 0, pw, ph); pc.imageSmoothingEnabled = true; pc.drawImage(this.buf, 0, 0, pw, ph);
      const img = pc.getImageData(0, 0, pw, ph), d = img.data, alphaSnap = new Uint8Array(pw * ph);
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        if (d[i + 3] < 95) { d[i + 3] = 0; alphaSnap[p] = 0; }
        else {
          d[i] = Math.min(255, Math.round(d[i] / 26) * 26);
          d[i + 1] = Math.min(255, Math.round(d[i + 1] / 26) * 26);
          d[i + 2] = Math.min(255, Math.round(d[i + 2] / 26) * 26);
          d[i + 3] = 255; alphaSnap[p] = 1;
        }
      }
      for (let y = 1; y < ph - 1; y++) {
        for (let x = 1; x < pw - 1; x++) {
          const p = y * pw + x;
          if (alphaSnap[p] === 0 && (alphaSnap[p - 1] || alphaSnap[p + 1] || alphaSnap[p - pw] || alphaSnap[p + pw])) {
            const i = p * 4; d[i] = 27; d[i + 1] = 11; d[i + 2] = 36; d[i + 3] = 255;
          }
        }
      }
      pc.putImageData(img, 0, 0);
      const bc = this.bctx;
      bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0); bc.clearRect(0, 0, this.W, this.H);
      bc.imageSmoothingEnabled = false; bc.drawImage(this.pixCanvas, 0, 0, this.W, this.H); bc.imageSmoothingEnabled = true;
    }

    // ==================== 变宽弧刃 / 爪裂 / 星芒 / 雷弧 / 地阵 / 曲面护盾 ====================
    _drawTaperedRibbonArc(ctx, cx, cy, r, a0, a1, maxW, pal, alpha, flipBulge = 1) {
      const segs = 18, outer = [], inner = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, a = a0 + (a1 - a0) * f;
        const env = Math.pow(Math.sin(f * Math.PI), 0.78) * (0.72 + 0.28 * Math.sin(f * Math.PI * 0.7)), w = maxW * env;
        outer.push([cx + Math.cos(a) * (r + w * (flipBulge > 0 ? 0.72 : 0.28)), cy + Math.sin(a) * (r + w * (flipBulge > 0 ? 0.72 : 0.28))]);
        inner.push([cx + Math.cos(a) * (r - w * (flipBulge > 0 ? 0.28 : 0.72)), cy + Math.sin(a) * (r - w * (flipBulge > 0 ? 0.28 : 0.72))]);
      }
      const trace = (po, pi) => {
        ctx.beginPath(); ctx.moveTo(po[0][0], po[0][1]);
        for (let i = 1; i < po.length; i++) ctx.lineTo(po[i][0], po[i][1]);
        for (let i = pi.length - 1; i >= 0; i--) ctx.lineTo(pi[i][0], pi[i][1]); ctx.closePath();
      };
      ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = pal.ink1; trace(outer, inner); ctx.fill();
      ctx.globalCompositeOperation = 'screen';
      const inner2 = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, a = a0 + (a1 - a0) * f;
        inner2.push([cx + Math.cos(a) * (r - maxW * 0.42 * Math.pow(Math.sin(f * Math.PI), 0.85)), cy + Math.sin(a) * (r - maxW * 0.42 * Math.pow(Math.sin(f * Math.PI), 0.85))]);
      }
      ctx.fillStyle = pal.slashCol; trace(outer, inner2); ctx.fill();
      const eo = [], ei = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, a = a0 + (a1 - a0) * f, env = Math.pow(Math.sin(f * Math.PI), 0.95), w = maxW * 0.24 * env;
        const ro = r + maxW * (flipBulge > 0 ? 0.62 : 0.18) * env;
        eo.push([cx + Math.cos(a) * (ro + w * 0.4), cy + Math.sin(a) * (ro + w * 0.4)]);
        ei.push([cx + Math.cos(a) * (ro - w * 0.8), cy + Math.sin(a) * (ro - w * 0.8)]);
      }
      ctx.fillStyle = pal.slashAccent; trace(eo, ei); ctx.fill();
      const midA = a0 + (a1 - a0) * 0.62;
      ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, r + maxW * 0.85, midA - 0.22, midA + 0.16); ctx.stroke(); ctx.restore();
    }

    _drawOrganicClawSlash(ctx, x1, y1, x2, y2, curveOff, maxW, col, accent, ink, alpha) {
      const segs = 14, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      const pO = [], pI = [], cO = [], cI = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs, arch = Math.sin(f * Math.PI) * curveOff + Math.sin(f * Math.PI * 2) * (curveOff * 0.18);
        const bx = x1 + dx * f + nx * arch, by = y1 + dy * f + ny * arch;
        const w = maxW * Math.pow(Math.sin(f * Math.PI), 0.72), cw = w * 0.40;
        pO.push([bx + nx * w, by + ny * w]); pI.push([bx - nx * w, by - ny * w]);
        cO.push([bx + nx * cw, by + ny * cw]); cI.push([bx - nx * cw, by - ny * cw]);
      }
      const fill = (a, b) => {
        ctx.beginPath(); ctx.moveTo(a[0][0], a[0][1]);
        for (let i = 1; i < a.length; i++) ctx.lineTo(a[i][0], a[i][1]);
        for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]); ctx.closePath(); ctx.fill();
      };
      ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = ink; fill(pO, pI);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = col; fill(pO.map((p, i) => [(p[0] + cO[i][0]) * 0.5, (p[1] + cO[i][1]) * 0.5]), pI.map((p, i) => [(p[0] + cI[i][0]) * 0.5, (p[1] + cI[i][1]) * 0.5]));
      ctx.fillStyle = accent; fill(cO, cI); ctx.restore();
    }

    _drawGlintStar(ctx, x, y, size, coreCol, haloCol, alpha = 1) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(alpha * 0.42, 0, 1); ctx.fillStyle = haloCol;
      ctx.beginPath(); ctx.arc(x, y, size * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = clamp(alpha, 0, 1); ctx.fillStyle = coreCol;
      ctx.beginPath(); ctx.moveTo(x - size, y); ctx.lineTo(x - 1.6, y - 1.6); ctx.lineTo(x, y - size * 0.72);
      ctx.lineTo(x + 1.6, y - 1.6); ctx.lineTo(x + size, y); ctx.lineTo(x + 1.6, y + 1.6);
      ctx.lineTo(x, y + size * 0.72); ctx.lineTo(x - 1.6, y + 1.6); ctx.closePath(); ctx.fill(); ctx.restore();
    }

    _drawLightningArc(ctx, x1, y1, x2, y2, segs, amp, col, w) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const f = i / segs, j = Math.sin(this.t * 48 + i * 7.1) * amp;
        ctx.lineTo(x1 + dx * f + nx * j, y1 + dy * f + ny * j);
      }
      ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    }

    _drawDragonGroundRune(ctx) {
      ctx.save(); ctx.translate(0, -2); ctx.scale(1, 0.25); ctx.globalCompositeOperation = 'screen';
      const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 66);
      rg.addColorStop(0, 'rgba(196, 86, 255, 0.30)'); rg.addColorStop(0.6, 'rgba(255, 206, 92, 0.12)'); rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(this.t * 0.65); ctx.strokeStyle = 'rgba(216, 128, 255, 0.48)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 224, 128, 0.44)'; ctx.lineWidth = 1.3;
      for (let k = 0; k < 2; k++) { ctx.save(); ctx.rotate((k * Math.PI) / 4); ctx.strokeRect(-32, -32, 64, 64); ctx.restore(); }
      ctx.restore();
    }

    _drawCurvedDragonWard(ctx, x, y, rx, ry, pal, flash, alpha) {
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(alpha, 0, 1);
      const pulse = 1 + Math.sin(this.t * 22) * 0.04 + flash * 0.22;
      const g = ctx.createLinearGradient(x - 10, y - ry, x + 22, y + ry);
      g.addColorStop(0, 'rgba(255, 232, 156, 0)');
      g.addColorStop(0.28, flash > 0.2 ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 218, 128, 0.56)');
      g.addColorStop(0.58, pal.slashCol); g.addColorStop(1, 'rgba(128, 28, 224, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x - 16, y, rx * pulse, ry * pulse, 0.18, -1.06, 1.06);
      ctx.ellipse(x - 26, y, (rx - 10) * pulse, (ry - 10) * pulse, 0.18, 1.06, -1.06, true);
      ctx.closePath(); ctx.fill();
      this._drawGlintStar(ctx, x + 8, y - 4, (flash > 0.2 ? 26 : 12) * pulse, '#fffdf0', flash > 0.2 ? '#ffe38a' : pal.slashCol, alpha);
      ctx.restore();
    }

    _drawBodyVfx(ctx, st, pal, opts = {}) {
      const dragon = this.dragonForm;
      if (this.transformBurstT > 0) {
        const bp = 1 - this.transformBurstT / 0.48;
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = (1 - bp) * 0.92;
        ctx.strokeStyle = '#d858ff'; ctx.lineWidth = 8 * (1 - bp) + 1.4;
        ctx.beginPath(); ctx.arc(0, -82, 28 + bp * 176, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffe280'; ctx.lineWidth = 3.8 * (1 - bp) + 0.8;
        ctx.beginPath(); ctx.arc(0, -82, 16 + bp * 118, 0, Math.PI * 2); ctx.stroke();
        this._drawGlintStar(ctx, 0, -84, 36 * (1 - bp) + 10, '#fffce8', '#d858ff', 1 - bp);
        ctx.restore();
      }
      if (st.dashLines > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
        for (let k = 0; k < 4; k++) {
          const ly = -30 - k * 30, off = ((this.t * 290 + k * 46) % 48);
          ctx.globalAlpha = st.dashLines * 0.46; ctx.strokeStyle = k % 2 === 0 ? pal.slashCol : '#ffe278';
          ctx.lineWidth = k === 1 ? 2.2 : 1.4;
          ctx.beginPath(); ctx.moveTo(-22 - off, ly); ctx.lineTo(-86 - off, ly); ctx.stroke();
        }
        ctx.restore();
      }
      if (st.fallWind > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.fallWind * 0.46;
        ctx.strokeStyle = dragon ? 'rgba(220, 168, 255, 0.82)' : 'rgba(246, 224, 255, 0.72)'; ctx.lineWidth = 1.4;
        for (const [fx, fy, fl] of [[-30, -120, 42], [30, -104, 48], [-12, -150, 36]]) {
          const sh = ((this.t * 360 + fx * 3) % 40) - 20;
          ctx.beginPath(); ctx.moveTo(fx, fy + sh); ctx.lineTo(fx, fy + sh - fl); ctx.stroke();
        }
        ctx.restore();
      }
      if (st.flaskAura > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.flaskAura * 0.78;
        const hg = ctx.createRadialGradient(0, -82, 8, 0, -82, 58);
        hg.addColorStop(0, 'rgba(130, 255, 208, 0.34)'); hg.addColorStop(1, 'rgba(184, 76, 255, 0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -82, 58, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 7; k++) {
          const mx = Math.sin(this.t * 5 + k * 1.9) * 26, my = -18 - ((this.t * 88 + k * 23) % 126);
          ctx.fillStyle = k % 2 === 0 ? '#a4ffd8' : '#ffe38a'; ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (st.slamAura > 0.05) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = st.slamAura * 0.78;
        ctx.strokeStyle = pal.slashAccent; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-38, -128); ctx.lineTo(0, -14); ctx.lineTo(38, -128); ctx.stroke(); ctx.restore();
      }
      if (st.parryWard > 0.05) {
        this._drawCurvedDragonWard(ctx, dragon ? 48 : 36, -90, dragon ? 36 : 28, dragon ? 68 : 52, pal, opts.parryFlash || 0, Math.min(1, st.parryWard));
      }
      if (st.glint > 0.05) this._drawGlintStar(ctx, -8 + st.ox, -90 + st.oy, 10 + st.glint * 22, '#fffbe6', pal.slashCol);
      if (st.sheathGlint > 0.05) this._drawGlintStar(ctx, 10 + st.ox, -79 + st.oy, 9 + st.sheathGlint * 18, '#ffffff', '#ffe48f');

      if (!st.slashKind) return;
      const p = clamp(st.slashP, 0, 1), a = Math.sin(p * Math.PI);
      if (st.slashKind === 'slash1') {
        if (dragon) {
          this._drawOrganicClawSlash(ctx, 20 + p * 18, -110, 118 + p * 26, -82, -18, 6.4 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 24 + p * 20, -92,  128 + p * 30, -68, -14, 7.8 * a + 1.5, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 22 + p * 18, -70,  120 + p * 26, -50, -12, 7.0 * a + 1.2, pal.slashCol, '#fff5cc', pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 18 + p * 16, -52,  104 + p * 22, -34, -10, 5.4 * a + 1.0, pal.slashCol, pal.slashAccent, pal.ink1, a * 0.9);
          this._drawGlintStar(ctx, 78 + p * 22, -77, 16 * a + 6, '#fffdf0', pal.slashAccent, a);
        } else {
          this._drawTaperedRibbonArc(ctx, 24, -84, 56 + p * 18, -0.92, 0.72, 11 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 38 + p * 16, -84, 30 + p * 12, -1.18, 1.18, 5.8 * a + 1, { ...pal, slashCol: pal.slashAccent }, a * 0.85, 1);
          this._drawGlintStar(ctx, 50 + p * 14, -86, 14 * a + 4, '#ffffff', pal.slashAccent, a);
        }
      } else if (st.slashKind === 'slash2') {
        if (dragon) {
          this._drawTaperedRibbonArc(ctx, 6, -58, 84 + p * 24, -1.65 + p * 0.4, 0.92 + p * 0.25, 19 * a + 3, pal, a * 0.95, 1);
          this._drawLightningArc(ctx, 26, -120, 108 + p * 26, -26, 6, 12, '#ffe888', 2.4 * a + 0.5);
        } else {
          this._drawTaperedRibbonArc(ctx, 20, -76, 62 + p * 14, -1.25, 0.36, 11.5 * a + 2, pal, a * 0.92, 1);
          this._drawTaperedRibbonArc(ctx, 24, -72, 48 + p * 12, -1.05, 0.48, 6.8 * a + 1.2, { ...pal, slashCol: '#ff68a8' }, a * 0.82, -1);
        }
      } else if (st.slashKind === 'slash3') {
        if (dragon) {
          this._drawOrganicClawSlash(ctx, 16, -136, 134 + p * 24, -28, -16, 11 * a + 2, pal.slashCol, pal.slashAccent, pal.ink1, a);
          this._drawOrganicClawSlash(ctx, 16, -30,  134 + p * 24, -134, 16, 11 * a + 2, pal.slashAccent, '#fffef0', pal.ink1, a);
          this._drawGlintStar(ctx, 72 + p * 12, -82, 27 * a + 8, '#ffffff', '#ffe078', a);
        } else {
          this._drawTaperedRibbonArc(ctx, 26, -84, 68 + p * 20, -1.25, 1.15, 13.5 * a + 2, pal, a * 0.94, 1);
          this._drawLightningArc(ctx, 26, -84, 114 + p * 28, -60, 6, 10, '#ffe278', 2.2 * a + 0.4);
          this._drawLightningArc(ctx, 26, -84, 108 + p * 24, -110, 6, 10, pal.slashCol, 2.0 * a + 0.4);
          this._drawGlintStar(ctx, 60 + p * 16, -84, 22 * a + 6, '#ffffff', pal.slashAccent, a);
        }
      } else if (st.slashKind === 'airSlash' || st.slashKind === 'slam') {
        this._drawTaperedRibbonArc(ctx, 14, -58, (dragon ? 72 : 58) + p * 14, -0.42, 1.48, (dragon ? 12.5 : 10) * a + 2, pal, a * 0.92, 1);
      } else if (st.slashKind === 'iai') {
        if (dragon) {
          const len = 256 + p * 192;
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.94;
          const baseX = 36, baseY = -107;
          const g = ctx.createLinearGradient(baseX, baseY, baseX + len, baseY);
          g.addColorStop(0, '#fffce0'); g.addColorStop(0.24, '#e072ff'); g.addColorStop(1, 'rgba(130, 32, 230, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          const steps = 16;
          for (let i = 0; i <= steps; i++) {
            const f = i / steps, w = (10 + f * 33) + Math.sin(this.t * 42 + i * 1.9) * (3 + f * 6);
            if (i === 0) ctx.moveTo(baseX, baseY - w); else ctx.lineTo(baseX + len * f, baseY - w);
          }
          for (let i = steps; i >= 0; i--) {
            const f = i / steps, w = (10 + f * 33) + Math.cos(this.t * 40 + i * 2.1) * (3 + f * 6);
            ctx.lineTo(baseX + len * f, baseY + w);
          }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff9df';
          ctx.beginPath(); ctx.moveTo(baseX, baseY - 5.5); ctx.lineTo(baseX + len * 0.85, baseY - 10.5); ctx.lineTo(baseX + len * 0.85, baseY + 10.5); ctx.lineTo(baseX, baseY + 5.5); ctx.closePath(); ctx.fill();
          for (const ph of [0, Math.PI]) {
            ctx.strokeStyle = ph === 0 ? '#ffe688' : '#e898ff'; ctx.lineWidth = ph === 0 ? 2.5 : 2.1;
            ctx.beginPath();
            for (let i = 0; i <= 22; i++) {
              const f = i / 22, yOff = Math.sin(f * Math.PI * 5 - this.t * 32 + ph) * (10 + f * 23);
              if (i === 0) ctx.moveTo(baseX + 2, baseY + yOff); else ctx.lineTo(baseX + 2 + len * f * 0.92, baseY + yOff);
            }
            ctx.stroke();
          }
          ctx.strokeStyle = '#ffe89a'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(baseX + 4, baseY, 9.5, 25 + p * 12, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else {
          this._drawTaperedRibbonArc(ctx, 22, -86, 46 + p * 46, -Math.PI, Math.PI * 0.9, 11 * a + 2, pal, a * 0.92, 1);
          this._drawGlintStar(ctx, 22, -86, 27 * a + 8, '#ffffff', '#ffe280', a);
        }
      }
    }

    draw(ctx, x, y, facing, action, u, opts = {}) {
      const dragon = this.dragonForm;
      const spec = dragon ? DRAGON : HUMAN;
      const atlas = dragon ? this.dragonAtlas : this.humanAtlas;
      const isReady = dragon ? this.dragonReady : this.humanReady;
      const live = dragon ? this.dragonLive : this.humanLive;
      const pal = this.getVfxPalette();
      const st = this.curState && this.curState.action === action ? this.curState : this._evalFrame(action, u, opts);
      this.curState = st;
      const time = opts.time || this.t;

      // 离屏高清合成（支持 60FPS Live2D 活体待机 + Vanillaware 分层奔跑 + 静态高精度战斗帧）
      const bc = this.bctx;
      bc.setTransform(1, 0, 0, 1, 0, 0);
      bc.clearRect(0, 0, this.buf.width, this.buf.height);
      bc.save();
      bc.scale(this.DPR, this.DPR);
      bc.translate(this.AX + st.ox, this.AY + st.oy);
      if (st.rot) bc.rotate(st.rot);
      bc.scale(st.sx * (opts.squashX || 1), st.sy * (opts.squashY || 1));
      bc.imageSmoothingEnabled = true;
      bc.imageSmoothingQuality = 'high';

      if (isReady) {
        if (st.smoothRun && live) {
          const ph = st.runPhase;
          const amp = 0.45 + 0.55 * (st.runSpd || 1);
          if (!dragon) {
            // ===== 人形态 60FPS Vanillaware 分层奔跑 =====
            this._drawHumanRunLeg(bc, -3.5, -62, ph + Math.PI, amp, true);
            this._drawPart(bc, live.runSleeve, spec, 198, 178, Math.sin(ph * 2 + 0.7) * 0.12 * amp, 0, Math.cos(ph * 2) * 0.05 * amp);
            this._drawPart(bc, live.runSkirt,  spec, 198, 232, Math.sin(ph * 2 + 0.2) * 0.13 * amp, 0, Math.sin(ph * 2 - 0.6) * 0.06 * amp);
            this._drawHumanRunLeg(bc,  3.5, -60, ph, amp, false);
            // 2 段羽化 S 曲线高马尾
            const t1 = Math.sin(ph * 2 - 0.5) * 0.11 * amp;
            const t2 = Math.sin(ph * 2 - 1.55) * 0.15 * amp;
            const s = spec.scale, rx = (236 - spec.footX) * s, ry = (128 - spec.footY) * s;
            const mx = (166 - 236) * s, my = (134 - 128) * s;
            bc.save(); bc.translate(rx, ry); bc.rotate(t1);
            bc.drawImage(live.runTailRoot, -spec.footX * s - rx, -spec.footY * s - ry, spec.cw * s, spec.ch * s);
            bc.translate(mx, my); bc.rotate(t2);
            bc.drawImage(live.runTailTip, -spec.footX * s - rx - mx, -spec.footY * s - ry - my, spec.cw * s, spec.ch * s);
            bc.restore();
            bc.drawImage(live.runCore, -spec.footX * s, -spec.footY * s, spec.cw * s, spec.ch * s);
            this._drawPart(bc, live.runArm, spec, 292, 186, -Math.sin(ph) * 0.24 * amp, Math.sin(ph * 2 - 0.7) * 0.06 * amp, 0);
          } else {
            // ===== 真龙形态 60FPS Vanillaware 大幅振翅疾驰 =====
            this._drawPart(bc, live.runWing, spec, 286, 224, Math.sin(ph * 2 - 0.3) * 0.22 * amp, 0, Math.cos(ph * 2) * 0.08 * amp);
            this._drawPart(bc, live.runTail, spec, 246, 286, Math.sin(ph * 2 - 0.8) * 0.15 * amp, 0, Math.sin(ph * 2 - 1.2) * 0.05 * amp);
            this._drawDragonRunVeil(bc, ph, amp);
            this._drawDragonRunLeg(bc, -3.5, -60, ph + Math.PI, amp, true);
            this._drawDragonRunLeg(bc,  3.5, -58, ph, amp, false);
            bc.drawImage(live.runCore, -spec.footX * spec.scale, -spec.footY * spec.scale, spec.cw * spec.scale, spec.ch * spec.scale);
            this._drawPart(bc, live.runArm, spec, 344, 260, -Math.sin(ph) * 0.24 * amp, 0, 0);
          }
        } else if (st.action === 'idle' && st.frame === (dragon ? FD.idle : FH.idle) && live) {
          // ===== 60FPS Live2D 活体待机（真龙双翼呼吸起伏 + 龙尾缓摆 / 人态高马尾微风轻拂） =====
          const s = spec.scale;
          if (!dragon) {
            const h1 = Math.sin(time * 2.3) * 0.052;
            const h2 = Math.sin(time * 2.3 - 1.2) * 0.082;
            const rx = (182 - spec.footX) * s, ry = (100 - spec.footY) * s;
            const mx = (156 - 182) * s, my = (172 - 100) * s;
            bc.save(); bc.translate(rx, ry); bc.rotate(h1);
            bc.drawImage(live.idleHairRoot, -spec.footX * s - rx, -spec.footY * s - ry, spec.cw * s, spec.ch * s);
            bc.translate(mx, my); bc.rotate(h2);
            bc.drawImage(live.idleHairTip, -spec.footX * s - rx - mx, -spec.footY * s - ry - my, spec.cw * s, spec.ch * s);
            bc.restore();
            bc.drawImage(live.idleCore, -spec.footX * s, -spec.footY * s, spec.cw * s, spec.ch * s);
          } else {
            const wingBreath = Math.sin(time * 2.1) * 0.068;
            const tailSway   = Math.sin(time * 1.75 - 0.8) * 0.075;
            this._drawPart(bc, live.idleWingL, spec, 238, 210,  wingBreath, 0,  wingBreath * 0.22);
            this._drawPart(bc, live.idleWingR, spec, 304, 210, -wingBreath, 0, -wingBreath * 0.22);
            this._drawPart(bc, live.idleTail,  spec, 230, 326,  tailSway,   0,  tailSway * 0.16);
            bc.drawImage(live.idleCore, -spec.footX * s, -spec.footY * s, spec.cw * s, spec.ch * s);
          }
          this._drawEyeBlink(bc, dragon, time);
        } else {
          // 高精度完整单pass动作帧（跳跃/攻击/龙息/弹反/受击）
          const col = st.frame % spec.cols, row = Math.floor(st.frame / spec.cols);
          bc.drawImage(atlas, col * spec.cw, row * spec.ch, spec.cw, spec.ch, -spec.footX * spec.scale, -spec.footY * spec.scale, spec.cw * spec.scale, spec.ch * spec.scale);
          if (st.frame === (dragon ? FD.idle : FH.idle)) this._drawEyeBlink(bc, dragon, time);
        }
      } else {
        bc.fillStyle = '#5a2ca0'; bc.beginPath(); bc.ellipse(0, -72, 28, 66, 0, 0, Math.PI * 2); bc.fill();
      }
      bc.restore();

      // 绯月同款红月顶缘高光 + 暖灯笼渐变 + 脚底接地 AO
      if (opts.palaceLighting && isReady) {
        const warm = opts.lanternWarmth || 0;
        bc.save(); bc.scale(this.DPR, this.DPR); bc.globalCompositeOperation = 'source-atop';
        const lg = bc.createLinearGradient(0, 22, 0, this.AY);
        lg.addColorStop(0,    'rgba(255, 146, 192, ' + (0.10 + warm * 0.05) + ')');
        lg.addColorStop(0.50, 'rgba(30, 12, 36, 0.00)');
        lg.addColorStop(0.84, 'rgba(18, 8, 28, 0.11)');
        lg.addColorStop(1,    'rgba(10, 4, 18, 0.24)');
        bc.fillStyle = lg; bc.fillRect(0, 0, this.W, this.H);
        if (warm > 0.06) {
          const wg = bc.createRadialGradient(this.AX + 14, this.AY - 96, 8, this.AX, this.AY - 80, 142);
          wg.addColorStop(0, 'rgba(255, 200, 118, ' + (warm * 0.16) + ')'); wg.addColorStop(1, 'rgba(255, 132, 56, 0)');
          bc.fillStyle = wg; bc.fillRect(0, 0, this.W, this.H);
        }
        bc.restore();
      }

      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.save(); bc.scale(this.DPR, this.DPR); bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.54) + ')' : 'rgba(255, 92, 118, ' + (hf * 0.58) + ')';
        bc.fillRect(0, 0, this.W, this.H); bc.restore();
      }

      if (this.renderStyle === 'deadcells' && isReady) this._renderDeadCellsPixelPass();

      if (!opts.preview) this._drawWorldSilkRibbons(ctx);

      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(facing, 1);

      if (dragon) this._drawDragonGroundRune(ctx);
      this._drawBodyAspectBack(ctx, st, time);

      if (st.dragonStep > 0.04) {
        const lp = st.dragonStep, rad = 24 + (1 - lp) * 36;
        ctx.save(); ctx.translate(0, -6); ctx.scale(1, 0.34); ctx.rotate((1 - lp) * 1.5);
        ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = lp * 0.90;
        for (let k = 0; k < 8; k++) {
          ctx.save(); ctx.rotate((k / 8) * Math.PI * 2);
          ctx.fillStyle = k % 2 === 0 ? '#b84cff' : '#ffe38a';
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(6, -rad * 0.65, 0, -rad); ctx.quadraticCurveTo(-6, -rad * 0.65, 0, -4); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      const mp = this.morphT / 0.30;
      if (mp > 0.01) {
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = mp * 0.85;
        const sc = 1 + (1 - mp) * 0.14; ctx.scale(sc, sc);
        ctx.drawImage(this.prevBuf, -this.AX, -this.AY, this.W, this.H); ctx.restore();
      }

      if (this.renderStyle === 'deadcells') ctx.imageSmoothingEnabled = false;
      if (mp > 0.01) {
        ctx.save(); ctx.globalAlpha = 1 - mp * 0.55;
        const scIn = 0.94 + (1 - mp) * 0.06; ctx.scale(scIn, scIn);
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H); ctx.restore();
      } else {
        ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      }
      ctx.imageSmoothingEnabled = true;

      this._drawBodyAspectFront(ctx, st, time);

      if (dragon) {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < this.embers.length; i++) {
          const e = this.embers[i], prog = (time * e.spd + e.phase) % 1;
          ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.65; ctx.fillStyle = i % 2 === 0 ? '#e078ff' : '#ffe278';
          ctx.beginPath(); ctx.arc(Math.sin(time * 2.1 + e.phase * 4) * e.rx, -18 - prog * 154, e.sz, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      this._drawBodyVfx(ctx, st, pal, opts);

      if (this.sealFlash.t > 0.01) {
        const sf = clamp(this.sealFlash.t / 0.44, 0, 1), sc = 0.80 + (1 - sf) * 0.46;
        ctx.save(); ctx.scale(facing, 1); ctx.translate(facing * -44, -120 - (1 - sf) * 14); ctx.scale(sc, sc);
        ctx.globalAlpha = Math.sin(sf * Math.PI * 0.85); ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = this.sealFlash.col; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = this.sealFlash.col; ctx.font = '900 25px "Noto Serif SC", Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(this.sealFlash.ch, 0, 1);
        ctx.restore();
      }
      ctx.restore();
      return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
    }

    _drawEyeBlink(bc, dragon, time) {
      const cyc = time % 4.1;
      if (cyc <= 3.98) return;
      const ep = dragon ? EYES.dragon : EYES.human;
      bc.fillStyle = ep.skin;
      bc.fillRect(ep.x - ep.w * 0.5, ep.y - 2.0, ep.w, 3.8);
      bc.strokeStyle = '#1b0b24'; bc.lineWidth = 1.25;
      bc.beginPath();
      bc.moveTo(ep.x - ep.w * 0.45, ep.y - 0.2);
      bc.quadraticCurveTo(ep.x, ep.y + 1.8, ep.x + ep.w * 0.45, ep.y - 0.3);
      bc.stroke();
    }

    drawFloorReflection(ctx, x, floorY, heroY, facing) {
      const dist = Math.max(0, floorY - heroY);
      if (dist > 165) return;
      const alpha = (1 - dist / 165) * (this.dragonForm ? 0.24 : 0.17);
      ctx.save(); ctx.beginPath(); ctx.rect(x - 175, floorY, 350, 72); ctx.clip();
      ctx.translate(x, floorY + 2); ctx.scale(facing < 0 ? -1 : 1, -0.32);
      ctx.globalAlpha = alpha; ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
      ctx.restore();
    }
  }

  global.ZiyuanRig = Ziyuan2DRig;
  global.Ziyuan2DRig = Ziyuan2DRig;
})(window);
