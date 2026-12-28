/* ============================================================================
 * 绯月细胞 · True 3D Humanoid VRM/GLB Side-Scroller Engine (Dead Cells / Bloodstained Pipeline)
 * - Powered by Three.js + @pixiv/three-vrm (100% locally vendored, zero CDN dependency)
 * - Drives ANY standard VRM 0.x / VRM 1.0 / rigged GLB humanoid skeleton at 60 FPS
 * - Real VRM SpringBone hair & skirt physics + facial expressions (blink, battle glare, hurt)
 * - Auto-socketed 3D Crimson Katana & Lacquered Scabbard + projected 3D blade-tip ribbon trail
 * - Dual AAA render pipelines:
 *     1) 'toon'      : Bloodstained / Guilty Gear crisp anime cel-shaded 3D (三渲二)
 *     2) 'deadcells' : Authentic Dead Cells 3D-to-2D real-time pixelation + silhouette outline
 * - Drag-and-drop / file picker import for custom .vrm / .glb models with IndexedDB persistence
 * ========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { dressStarterVRMAsFeiyue } from './feiyue-3d-costume.js?v=3d3';

const ACTION_META = {
  idle:     { name: '待机呼吸 · IDLE',           dur: 2.00, loop: true },
  run:      { name: '疾跑前倾 · RUN',            dur: 0.48, loop: true },
  jump:     { name: '跃起踏莲 · JUMP',           dur: 0.92, loop: true },
  wall:     { name: '贴墙滑行 · WALL SLIDE',     dur: 0.60, loop: true },
  roll:     { name: '敏捷翻滚 · ROLL (iFrame)',  dur: 0.36, loop: false, iframe: [0.02, 0.80] },
  slash1:   { name: '绯月斩Ⅰ · 拔刀横斩',         dur: 0.30, loop: false, hit: [0.22, 0.62], dmg: 26, crit: false, box: { x: 14, y: -136, w: 132, h: 98 } },
  slash2:   { name: '绯月斩Ⅱ · 回身斜挑',         dur: 0.32, loop: false, hit: [0.22, 0.64], dmg: 32, crit: false, box: { x: 12, y: -158, w: 136, h: 118 } },
  slash3:   { name: '绯月斩Ⅲ · 红月暴击重劈',     dur: 0.44, loop: false, hit: [0.32, 0.68], dmg: 68, crit: true,  box: { x: 10, y: -168, w: 152, h: 148 } },
  airSlash: { name: '空月斩 · AIR SLASH',        dur: 0.28, loop: false, hit: [0.18, 0.66], dmg: 28, crit: false, box: { x: 12, y: -140, w: 128, h: 108 } },
  slam:     { name: '空中下砸 · 震地红莲',        dur: 0.52, loop: false, hit: [0.14, 0.86], dmg: 52, crit: true,  box: { x: -94, y: -70, w: 188, h: 78 } },
  parry:    { name: '红蝶弹反 · PARRY',          dur: 0.38, loop: false, parryWin: [0.04, 0.62], box: { x: 10, y: -146, w: 76, h: 130 } },
  iai:      { name: '红月居合 · 瞬步拔刀斩',      dur: 0.66, loop: false, hit: [0.26, 0.66], dmg: 85, crit: true,  box: { x: -36, y: -146, w: 234, h: 114 } },
  flask:    { name: '饮朱汐血瓶 · FLASK',         dur: 0.80, loop: false },
  hurt:     { name: '受击硬直 · HURT',           dur: 0.32, loop: false },
};

const CELL = { W: 320, H: 300, AX: 160, AY: 262 };
const FRUSTUM_H = 2.75; // meters visible vertically in 300px logical buffer -> 1.65m hero ≈ 180px tall (with head at ~164px)
const FRUSTUM_W = FRUSTUM_H * (CELL.W / CELL.H);
const MODEL_TARGET_H = 1.56; // crisp 170px adult heroine height in 960x540 stage

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function easeOut(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

// ---------------- IndexedDB Local Persistence for Custom Imported .vrm / .glb ----------------
const DB_NAME = 'crimson-cells-3d-db';
const DB_STORE = 'models';

function openModelDB() {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) { reject(e); }
  });
}

async function saveStoredModel(name, arrayBuffer) {
  try {
    const db = await openModelDB();
    await new Promise((res, rej) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put({ name, data: arrayBuffer, savedAt: Date.now() }, 'custom');
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  } catch { /* ignore quota/private-mode errors */ }
}

async function loadStoredModel() {
  try {
    const db = await openModelDB();
    return await new Promise((res, rej) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const r = tx.objectStore(DB_STORE).get('custom');
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => rej(r.error);
    });
  } catch { return null; }
}

async function clearStoredModel() {
  try {
    const db = await openModelDB();
    await new Promise((res, rej) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete('custom');
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  } catch { /* ignore */ }
}

// ---------------- 3D Crimson Katana & Lacquered Scabbard Factory ----------------
function createCrimsonKatana() {
  const group = new THREE.Group();
  group.name = 'FeiyueKatana3D';

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c766, metalness: 0.82, roughness: 0.24, emissive: 0x3b2205, emissiveIntensity: 0.25 });
  const hiltMat = new THREE.MeshStandardMaterial({ color: 0x8a1024, metalness: 0.15, roughness: 0.65 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xeef4ff, metalness: 0.90, roughness: 0.16, emissive: 0x260812, emissiveIntensity: 0.18 });
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xff3b5c });

  // Hilt (tsuka) extending along -Y from grip center (0,0,0)
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.26, 8), hiltMat);
  hilt.position.set(0, -0.10, 0);
  group.add(hilt);

  // Gold pommel cap
  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.016, 0.03, 8), goldMat);
  pommel.position.set(0, -0.23, 0);
  group.add(pommel);

  // Ornate golden butterfly tsuba handguard
  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 12), goldMat);
  tsuba.scale.set(1.15, 1, 0.72);
  tsuba.position.set(0, 0.035, 0);
  group.add(tsuba);

  // Slightly curved gleaming steel blade extending along +Y (+0.04 -> +1.02)
  const bladeLen = 0.96;
  const bladeGeo = new THREE.BoxGeometry(0.008, bladeLen, 0.030, 1, 10, 1);
  const pos = bladeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i); // -bladeLen/2 .. +bladeLen/2
    const f = (y + bladeLen * 0.5) / bladeLen;
    // Gentle katana sori curve + tapered kissaki tip
    const curveZ = f * f * 0.055;
    const z = pos.getZ(i) * (f > 0.86 ? lerp(1, 0.08, (f - 0.86) / 0.14) : lerp(1, 0.78, f));
    pos.setZ(i, z + curveZ);
  }
  bladeGeo.computeVertexNormals();
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.set(0, 0.04 + bladeLen * 0.5, 0);
  group.add(blade);

  // Luminous crimson hamon edge strip
  const edgeGeo = new THREE.BoxGeometry(0.010, bladeLen * 0.94, 0.007, 1, 10, 1);
  const epos = edgeGeo.attributes.position;
  for (let i = 0; i < epos.count; i++) {
    const y = epos.getY(i);
    const f = (y + bladeLen * 0.47) / (bladeLen * 0.94);
    epos.setZ(i, epos.getZ(i) + f * f * 0.055 + 0.015 * lerp(1, 0.55, f));
  }
  edgeGeo.computeVertexNormals();
  const edge = new THREE.Mesh(edgeGeo, edgeMat);
  edge.position.set(0, 0.04 + bladeLen * 0.49, 0);
  edge.name = 'bladeEdge';
  group.add(edge);

  // Helper markers for exact 3D-to-2D blade ribbon trail projection!
  const baseMarker = new THREE.Object3D();
  baseMarker.position.set(0, 0.14, 0.01);
  group.add(baseMarker);

  const tipMarker = new THREE.Object3D();
  tipMarker.position.set(0, 1.00, 0.06);
  group.add(tipMarker);

  return { group, baseMarker, tipMarker, edgeMat, bladeMat };
}

function createCrimsonScabbard() {
  const group = new THREE.Group();
  group.name = 'FeiyueScabbard3D';
  const sayaMat = new THREE.MeshStandardMaterial({ color: 0x8f0d22, metalness: 0.35, roughness: 0.25, emissive: 0x26040b, emissiveIntensity: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c766, metalness: 0.85, roughness: 0.24 });
  const hiltMat = new THREE.MeshStandardMaterial({ color: 0x7a0d1f, roughness: 0.65 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.017, 0.92, 10), sayaMat);
  body.position.set(0, -0.34, 0);
  group.add(body);

  for (const ry of [0.10, -0.12, -0.78]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.045, 10), goldMat);
    band.position.set(0, ry, 0);
    group.add(band);
  }

  // Sheathed hilt (hidden whenever katana is drawn!)
  const sheathedHilt = new THREE.Group();
  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.050, 0.014, 12), goldMat);
  tsuba.scale.set(1.1, 1, 0.72);
  tsuba.position.set(0, 0.135, 0);
  sheathedHilt.add(tsuba);
  const tsuka = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.24, 8), hiltMat);
  tsuka.position.set(0, 0.26, 0);
  sheathedHilt.add(tsuka);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.016, 0.03, 8), goldMat);
  cap.position.set(0, 0.38, 0);
  sheathedHilt.add(cap);
  group.add(sheathedHilt);

  return { group, sheathedHilt };
}

// ---------------- 3D Humanoid Pose Library (VRM Normalized Bone Euler Coordinates!) ----------------
// In VRM 1.0 Normalized Humanoid Space (character facing +Z, +Y up, +X = character's LEFT):
// - Arms rest in T-pose along +X (left arm) and -X (right arm).
//   * leftUpperArm  rotZ < 0 lowers arm down to side; rotY > 0 swings forward (+Z).
//   * rightUpperArm rotZ > 0 lowers arm down to side; rotY < 0 swings forward (+Z).
//   * leftLowerArm  rotY > 0 bends elbow forward (+Z).
//   * rightLowerArm rotY < 0 bends elbow forward (+Z).
// - Legs rest straight down along -Y.
//   * upperLeg rotX > 0 lifts thigh FORWARD (+Z); rotX < 0 extends thigh BACKWARD (-Z).
//   * lowerLeg rotX < 0 bends knee BACKWARD (-Z).
// - Spine / Chest / Head:
//   * rotX > 0 leans/nods FORWARD (+Z); rotY > 0 twists toward character's LEFT (+X).
const BONE_NAMES = [
  'hips', 'spine', 'chest', 'upperChest', 'neck', 'head',
  'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand',
  'rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand',
  'leftUpperLeg', 'leftLowerLeg', 'leftFoot',
  'rightUpperLeg', 'rightLowerLeg', 'rightFoot',
];

function neutral3DPose() {
  return {
    rootX: 0, rootY: 0, rootYaw: 0.74, rootRoll: 0, // ~42° classic 3/4 front-right Bloodstained/Guilty Gear hero angle!
    hips:          [0.02, -0.10, 0.02],
    spine:         [0.03,  0.06, -0.02],
    chest:         [0.02,  0.08, 0.0],
    neck:          [-0.02, -0.06, 0.0],
    head:          [-0.02, -0.16, 0.03], // Gentle turn toward viewer & forward so anime face/eyes shine!
    // Left arm relaxed naturally close to far hip
    leftUpperArm:  [0.08,  0.14, -1.42],
    leftLowerArm:  [0.10,  0.42,  0.0],
    leftHand:      [0.0,   0.0,  -0.08],
    // Right arm poised gracefully with bent elbow near waist/katana hilt (no stiff straight dangle!)
    rightUpperArm: [0.14, -0.14,  1.38],
    rightLowerArm: [0.22, -0.82,  0.12],
    rightHand:     [0.12,  0.0,   0.12],
    // Graceful contrapposto stance (right leg slightly forward, left supporting)
    leftUpperLeg:  [-0.10,  0.06, -0.05],
    leftLowerLeg:  [-0.06,  0.0,   0.0],
    leftFoot:      [ 0.12,  0.0,   0.0],
    rightUpperLeg: [ 0.16, -0.08,  0.05],
    rightLowerLeg: [-0.18,  0.0,   0.0],
    rightFoot:     [ 0.02,  0.0,   0.0],
    drawn: false,
    swordRot: [0.22, 0.0, 0.0],
    trailOn: false,
    trailHot: false,
    eyeMode: 'open',
    parryWard: 0,
    flaskAmt: 0,
    glint: 0,
    sheathGlint: 0,
    slamAura: 0,
  };
}

function blend3DPose(a, b, t) {
  const out = {
    rootX: lerp(a.rootX, b.rootX, t),
    rootY: lerp(a.rootY, b.rootY, t),
    rootYaw: lerp(a.rootYaw, b.rootYaw, t),
    rootRoll: lerp(a.rootRoll, b.rootRoll, t),
    drawn: b.drawn,
    swordRot: lerp3(a.swordRot, b.swordRot, t),
    trailOn: b.trailOn,
    trailHot: b.trailHot,
    eyeMode: b.eyeMode,
    parryWard: b.parryWard,
    flaskAmt: b.flaskAmt,
    glint: b.glint,
    sheathGlint: b.sheathGlint,
    slamAura: b.slamAura,
  };
  for (const k of ['hips','spine','chest','neck','head','leftUpperArm','leftLowerArm','leftHand','rightUpperArm','rightLowerArm','rightHand','leftUpperLeg','leftLowerLeg','leftFoot','rightUpperLeg','rightLowerLeg','rightFoot']) {
    out[k] = lerp3(a[k], b[k], t);
  }
  return out;
}

function eval3DPose(action, u, opts = {}) {
  const t = clamp(u, 0, 1);
  const p = neutral3DPose();
  const vy = opts.vy || 0;
  const parryFlash = opts.parryFlash || 0;

  if (action === 'idle') {
    const b = Math.sin(t * Math.PI * 2);
    const b2 = Math.sin(t * Math.PI * 2 - 0.7);
    p.rootY = b * 0.012;
    p.spine = [0.03 + b * 0.024, 0.06, -0.02];
    p.chest = [0.02 + b * 0.022, 0.08, 0];
    p.head  = [-0.02 - b2 * 0.025, -0.16 + b2 * 0.035, 0.03];
    p.leftUpperArm  = [0.08 + b * 0.02, 0.14, -1.42 + b * 0.02];
    p.leftLowerArm  = [0.10, 0.42 + b2 * 0.03, 0];
    p.rightUpperArm = [0.14 + b * 0.02, -0.14, 1.38 - b * 0.02];
    p.rightLowerArm = [0.22, -0.82 - b2 * 0.035, 0.12];
  } else if (action === 'run') {
    const ph = t * Math.PI * 2;
    const s = Math.sin(ph), c = Math.cos(ph);
    p.rootYaw = 1.18; // Sleek 3/4 side sprint!
    p.rootX = 0.05;
    p.rootY = -0.07 + Math.abs(s) * 0.075;
    p.hips  = [0.14, s * 0.18, 0];
    p.spine = [0.22 + Math.sin(ph * 2) * 0.03, -s * 0.14, 0];
    p.chest = [0.16, -s * 0.18, 0];
    p.head  = [-0.26, 0.14, 0];
    p.leftUpperLeg  = [ s * 0.82, 0, -0.04];
    p.leftLowerLeg  = [-Math.max(0.10, (c < 0 ? -c * 1.25 : 0.14)), 0, 0];
    p.leftFoot      = [-s * 0.25, 0, 0];
    p.rightUpperLeg = [-s * 0.82, 0,  0.04];
    p.rightLowerLeg = [-Math.max(0.10, (c > 0 ?  c * 1.25 : 0.14)), 0, 0];
    p.rightFoot     = [ s * 0.25, 0, 0];
    p.leftUpperArm  = [-s * 0.65, -s * 0.25, -1.16];
    p.leftLowerArm  = [0, 0.72 + Math.max(0, -s) * 0.45, 0];
    p.rightUpperArm = [ s * 0.65, -s * 0.25,  1.16];
    p.rightLowerArm = [0, -0.72 - Math.max(0, s) * 0.45, 0];
    p.eyeMode = 'sharp';
  } else if (action === 'jump') {
    const phase = opts.preview ? t : (vy < -50 ? 0.20 : vy > 60 ? 0.80 : 0.50);
    const lotus = (opts.doubleJumpSpin || 0) > 0 || (opts.preview && t > 0.35 && t < 0.65);
    p.rootYaw = 1.24;
    if (lotus) {
      const k = opts.preview ? Math.sin(((t - 0.35) / 0.30) * Math.PI) : Math.sin(opts.doubleJumpSpin * Math.PI);
      p.rootY = 0.06 + k * 0.08;
      p.rootYaw = 1.24 + k * 0.65;
      p.spine = [0.14, 0.18, 0]; p.chest = [0.10, 0.22, 0]; p.head = [-0.10, 0.16, 0];
      p.rightUpperLeg = [1.05, 0, 0.08]; p.rightLowerLeg = [-1.42, 0, 0];
      p.leftUpperLeg  = [-0.35, 0, -0.08]; p.leftLowerLeg = [-0.88, 0, 0];
      p.leftUpperArm  = [-0.45, 0.35, -0.68]; p.leftLowerArm = [0, 0.62, 0];
      p.rightUpperArm = [0.35, -0.55, 0.85];  p.rightLowerArm = [0, -0.82, 0];
      p.eyeMode = 'sharp';
    } else if (phase < 0.48) {
      p.rootY = 0.04;
      p.spine = [0.12, 0.08, 0]; p.head = [-0.08, 0.15, 0];
      p.rightUpperLeg = [0.88, 0, 0.06]; p.rightLowerLeg = [-1.18, 0, 0];
      p.leftUpperLeg  = [-0.26, 0, -0.06]; p.leftLowerLeg = [-0.55, 0, 0];
      p.leftUpperArm  = [-0.25, 0.35, -0.92]; p.leftLowerArm = [0, 0.65, 0];
      p.rightUpperArm = [0.22, -0.40, 1.04];  p.rightLowerArm = [0, -0.78, 0];
    } else {
      p.rootY = 0.02;
      p.spine = [0.06, 0.08, 0]; p.head = [0.06, 0.14, 0];
      p.rightUpperLeg = [0.42, 0, 0.08]; p.rightLowerLeg = [-0.72, 0, 0];
      p.leftUpperLeg  = [-0.14, 0, -0.08]; p.leftLowerLeg = [-0.62, 0, 0];
      p.leftUpperArm  = [-0.45, -0.15, -0.58]; p.leftLowerArm = [0, 0.45, 0];
      p.rightUpperArm = [-0.45, 0.15, 0.58];   p.rightLowerArm = [0, -0.45, 0];
    }
  } else if (action === 'wall') {
    p.rootYaw = 1.44;
    p.rootX = 0.10; p.rootY = -0.03;
    p.spine = [-0.14, -0.16, 0]; p.head = [0.10, -0.22, 0];
    p.rightUpperLeg = [0.95, 0, 0.08]; p.rightLowerLeg = [-1.32, 0, 0];
    p.leftUpperLeg  = [0.35, 0, -0.06]; p.leftLowerLeg = [-0.95, 0, 0];
    p.rightUpperArm = [-0.75, -0.78, 0.62]; p.rightLowerArm = [0, -0.82, 0];
    p.leftUpperArm  = [0.25, 0.15, -1.10];  p.leftLowerArm = [0, 0.48, 0];
    p.eyeMode = 'sharp';
  } else if (action === 'roll') {
    const tuck = Math.sin(clamp(t / 0.85, 0, 1) * Math.PI);
    p.rootYaw = 1.42;
    p.rootY = lerp(0, -0.28, tuck);
    p.rootRoll = -easeOut(t) * Math.PI * 2;
    p.spine = [0.68 * tuck, 0, 0]; p.chest = [0.45 * tuck, 0, 0]; p.head = [0.38 * tuck, 0, 0];
    p.leftUpperLeg  = [1.45 * tuck, 0, -0.08]; p.leftLowerLeg  = [-2.05 * tuck, 0, 0];
    p.rightUpperLeg = [1.55 * tuck, 0,  0.08]; p.rightLowerLeg = [-2.10 * tuck, 0, 0];
    p.leftUpperArm  = [0.85 * tuck, 0.65 * tuck, -0.95]; p.leftLowerArm  = [0, 1.45 * tuck, 0];
    p.rightUpperArm = [0.85 * tuck, -0.65 * tuck, 0.95]; p.rightLowerArm = [0, -1.45 * tuck, 0];
    p.eyeMode = 'sharp';
  } else if (action === 'slash1') {
    p.drawn = t > 0.10;
    p.rootYaw = 1.28;
    p.eyeMode = t < 0.72 ? 'flash' : 'sharp';
    if (t < 0.22) {
      const k = easeInOut(t / 0.22);
      p.rootX = -0.10 * k; p.rootY = -0.14 * k;
      p.hips = [0.16 * k, -0.45 * k, 0]; p.spine = [0.24 * k, -0.35 * k, 0]; p.chest = [0.14 * k, -0.35 * k, 0];
      p.head = [-0.18 * k, 0.55 * k, 0];
      p.rightUpperLeg = [0.68 * k, 0, 0.08]; p.rightLowerLeg = [-0.72 * k, 0, 0];
      p.leftUpperLeg  = [-0.45 * k, 0, -0.08]; p.leftLowerLeg = [-0.36 * k, 0, 0];
      p.rightUpperArm = [0.25, 0.55 * k, 0.75]; p.rightLowerArm = [0, -1.15 * k, 0];
      p.leftUpperArm  = [0.35, 0.65 * k, -1.05]; p.leftLowerArm = [0, 0.75 * k, 0];
      p.swordRot = [1.15, 0, -0.4];
    } else if (t < 0.62) {
      const k = easeOut((t - 0.22) / 0.40);
      p.rootX = lerp(-0.10, 0.20, k); p.rootY = -0.14;
      p.hips  = [0.14, lerp(-0.45, 0.42, k), 0];
      p.spine = [0.20, lerp(-0.35, 0.40, k), 0];
      p.chest = [0.14, lerp(-0.35, 0.48, k), 0];
      p.head  = [-0.14, lerp(0.55, -0.32, k), 0];
      p.rightUpperLeg = [0.76, 0, 0.08]; p.rightLowerLeg = [-0.82, 0, 0];
      p.leftUpperLeg  = [-0.56, 0, -0.08]; p.leftLowerLeg = [-0.26, 0, 0];
      // Wide dramatic horizontal katana sweep across the body!
      p.rightUpperArm = [lerp(0.20, -0.10, k), lerp(0.75, -1.55, k), lerp(0.50, 0.12, k)];
      p.rightLowerArm = [0, lerp(-1.10, -0.22, k), 0];
      p.rightHand     = [lerp(0.2, 0.9, k), 0, 0.1];
      p.leftUpperArm  = [-0.25, -0.35, -0.95]; p.leftLowerArm = [0, 0.55, 0];
      p.swordRot = [lerp(1.1, 1.55, k), 0, lerp(-0.3, 0.2, k)];
      p.trailOn = true;
    } else {
      const k = smooth((t - 0.62) / 0.38);
      p.rootX = lerp(0.20, 0.02, k); p.rootY = lerp(-0.14, 0, k);
      p.hips = [lerp(0.14, 0.03, k), lerp(0.42, -0.14, k), 0];
      p.spine = [lerp(0.20, 0.04, k), lerp(0.40, 0.10, k), 0];
      p.chest = [lerp(0.14, 0.03, k), lerp(0.48, 0.16, k), 0];
      p.rightUpperArm = [lerp(-0.10, 0.18, k), lerp(-1.55, -0.44, k), lerp(0.12, 1.16, k)];
      p.rightLowerArm = [0, lerp(-0.22, -0.68, k), 0];
      p.swordRot = [lerp(1.55, 0.45, k), 0, 0];
      if (t > 0.84) p.sheathGlint = (t - 0.84) / 0.16;
    }
  } else if (action === 'slash2') {
    p.drawn = true; p.rootYaw = 1.24; p.eyeMode = t < 0.70 ? 'flash' : 'sharp';
    if (t < 0.20) {
      const k = smooth(t / 0.20);
      p.rootY = -0.16 * k; p.spine = [0.28 * k, 0.35 * k, 0];
      p.rightUpperArm = [0.65 * k, -1.05 * k, 0.88]; p.rightLowerArm = [0, -0.55, 0];
      p.swordRot = [1.45, 0, 0.35];
    } else if (t < 0.62) {
      const k = easeOut((t - 0.20) / 0.42);
      p.rootX = lerp(-0.06, 0.18, k); p.rootY = lerp(-0.16, 0.05, k);
      p.spine = [lerp(0.28, -0.14, k), lerp(0.35, -0.42, k), 0];
      p.chest = [lerp(0.18, -0.12, k), lerp(0.32, -0.45, k), 0];
      p.rightUpperLeg = [0.65, 0, 0.08]; p.rightLowerLeg = [-0.52, 0, 0];
      p.leftUpperLeg  = [-0.42, 0, -0.08]; p.leftLowerLeg = [-0.28, 0, 0];
      // Soaring upward diagonal uppercut slash!
      p.rightUpperArm = [lerp(0.68, -0.95, k), lerp(-1.15, 0.45, k), lerp(0.95, -0.45, k)];
      p.rightLowerArm = [0, lerp(-0.55, -0.18, k), 0];
      p.leftUpperArm  = [-0.20, 0.35, -0.95]; p.leftLowerArm = [0, 0.65, 0];
      p.swordRot = [lerp(1.5, 0.65, k), 0, lerp(0.35, -0.35, k)];
      p.trailOn = true;
    } else {
      const k = smooth((t - 0.62) / 0.38);
      p.rootX = lerp(0.18, 0.02, k); p.rootY = lerp(0.05, 0, k);
      p.rightUpperArm = [lerp(-0.95, 0.18, k), lerp(0.45, -0.44, k), lerp(-0.45, 1.16, k)];
      p.swordRot = [lerp(0.65, 0.35, k), 0, 0];
    }
  } else if (action === 'slash3') {
    p.drawn = true; p.rootYaw = 1.28; p.eyeMode = t < 0.78 ? 'flash' : 'sharp';
    if (t < 0.32) {
      const k = easeInOut(t / 0.32);
      p.rootX = -0.10 * k; p.rootY = 0.04 * k;
      p.spine = [-0.20 * k, -0.22 * k, 0]; p.chest = [-0.18 * k, -0.20 * k, 0];
      p.rightUpperLeg = [0.42 * k, 0, 0.08]; p.rightLowerLeg = [-0.42 * k, 0, 0];
      p.leftUpperLeg  = [-0.28 * k, 0, -0.08];
      // Overhead Crimson Moon heavy raise!
      p.rightUpperArm = [-0.55 * k, -0.35 * k, lerp(1.16, -1.25, k)];
      p.rightLowerArm = [0, -0.45 * k, 0];
      p.leftUpperArm  = [-0.45 * k, 0.55 * k, lerp(-1.24, 1.05, k)];
      p.leftLowerArm  = [0, 0.55 * k, 0];
      p.swordRot = [lerp(0.3, -0.25, k), 0, 0];
      p.glint = Math.sin(k * Math.PI);
    } else if (t < 0.66) {
      const k = easeOut((t - 0.32) / 0.34);
      p.rootX = lerp(-0.10, 0.26, k); p.rootY = lerp(0.04, -0.22, k);
      p.hips  = [0.18, lerp(-0.20, 0.32, k), 0];
      p.spine = [lerp(-0.20, 0.42, k), lerp(-0.22, 0.32, k), 0];
      p.chest = [lerp(-0.18, 0.34, k), lerp(-0.20, 0.35, k), 0];
      p.head  = [-0.30 * k, 0.10, 0];
      p.rightUpperLeg = [0.92, 0, 0.08]; p.rightLowerLeg = [-0.95, 0, 0];
      p.leftUpperLeg  = [-0.62, 0, -0.08]; p.leftLowerLeg = [-0.35, 0, 0];
      // Devastating downward heavy cleave!
      p.rightUpperArm = [lerp(-0.55, 0.95, k), lerp(-0.35, -0.85, k), lerp(-1.25, 0.85, k)];
      p.rightLowerArm = [0, lerp(-0.45, -0.18, k), 0];
      p.leftUpperArm  = [lerp(-0.45, 0.55, k), lerp(0.55, 0.45, k), lerp(1.05, -0.95, k)];
      p.swordRot = [lerp(-0.25, 1.65, k), 0, 0];
      p.trailOn = true; p.trailHot = true;
    } else {
      const k = smooth((t - 0.66) / 0.34);
      p.rootX = lerp(0.26, 0.02, k); p.rootY = lerp(-0.22, 0, k);
      p.spine = [lerp(0.42, 0.04, k), lerp(0.32, 0.10, k), 0];
      p.rightUpperLeg = [lerp(0.92, 0.20, k), 0, 0.06]; p.rightLowerLeg = [lerp(-0.95, -0.22, k), 0, 0];
      p.leftUpperLeg  = [lerp(-0.62, -0.14, k), 0, -0.06];
      p.rightUpperArm = [lerp(0.95, 0.18, k), lerp(-0.85, -0.44, k), lerp(0.85, 1.16, k)];
      p.swordRot = [lerp(1.65, 0.35, k), 0, 0];
      if (t > 0.80) p.sheathGlint = (t - 0.80) / 0.20;
    }
  } else if (action === 'airSlash') {
    p.drawn = true; p.rootYaw = 1.28; p.eyeMode = 'flash';
    const k = easeOut(clamp((t - 0.10) / 0.55, 0, 1));
    p.rootY = 0.04;
    p.spine = [lerp(-0.14, 0.30, k), lerp(-0.45, 0.50, k), 0];
    p.rightUpperLeg = [0.85, 0, 0.08]; p.rightLowerLeg = [-1.15, 0, 0];
    p.leftUpperLeg  = [-0.28, 0, -0.08]; p.leftLowerLeg = [-0.68, 0, 0];
    p.rightUpperArm = [lerp(-0.45, 0.72, k), lerp(0.35, -1.45, k), lerp(-0.75, 0.68, k)];
    p.rightLowerArm = [0, -0.25, 0];
    p.swordRot = [lerp(0.25, 1.55, k), 0, 0];
    p.trailOn = t > 0.12 && t < 0.68;
  } else if (action === 'slam') {
    p.drawn = true; p.rootYaw = 1.32; p.eyeMode = 'flash';
    const landed = opts.preview ? (t > 0.42) : !!opts.slamLanded;
    if (!landed) {
      p.rootY = opts.preview ? lerp(0.45, -0.12, easeOut(t / 0.42)) : 0.05;
      p.spine = [0.24, 0, 0];
      p.rightUpperLeg = [0.95, 0, 0.08]; p.rightLowerLeg = [-1.25, 0, 0];
      p.leftUpperLeg  = [-0.25, 0, -0.08]; p.leftLowerLeg = [-0.85, 0, 0];
      p.rightUpperArm = [0.85, -0.55, 0.85]; p.rightLowerArm = [0, -0.25, 0];
      p.leftUpperArm  = [0.85,  0.55, -0.85]; p.leftLowerArm = [0,  0.25, 0];
      p.swordRot = [2.65, 0, 0];
      p.slamAura = 1; p.trailOn = true; p.trailHot = true;
    } else {
      const k = opts.preview ? smooth((t - 0.42) / 0.58) : easeOut(t);
      p.rootY = lerp(-0.28, -0.08, k);
      p.spine = [lerp(0.48, 0.12, k), 0, 0];
      p.rightUpperLeg = [1.05, 0, 0.08]; p.rightLowerLeg = [-1.20, 0, 0];
      p.leftUpperLeg  = [-0.55, 0, -0.08]; p.leftLowerLeg = [-0.55, 0, 0];
      p.rightUpperArm = [0.95, -0.45, 0.88]; p.swordRot = [2.45, 0, 0];
      p.slamAura = Math.max(0, 1 - k * 1.6);
    }
  } else if (action === 'parry') {
    p.drawn = true; p.rootYaw = 1.18; p.eyeMode = 'flash';
    const k = t < 0.18 ? easeOut(t / 0.18) : 1 - smooth((t - 0.64) / 0.36);
    p.rootX = -0.08 * k; p.rootY = -0.10 * k;
    p.spine = [-0.10 * k, 0.22 * k, 0]; p.chest = [-0.08 * k, 0.25 * k, 0];
    p.rightUpperLeg = [0.58 * k, 0, 0.08]; p.rightLowerLeg = [-0.62 * k, 0, 0];
    p.leftUpperLeg  = [-0.38 * k, 0, -0.08];
    p.rightUpperArm = [-0.25 * k, -1.15 * k, lerp(1.16, 0.48, k)];
    p.rightLowerArm = [0, -1.15 * k, 0];
    p.leftUpperArm  = [0.15 * k, 0.72 * k, lerp(-1.24, -0.82, k)];
    p.leftLowerArm  = [0, 0.85 * k, 0];
    p.swordRot = [0.35 + parryFlash * 0.35, 0, -0.45];
    p.parryWard = clamp(k + parryFlash * 0.9, 0, 1.5);
  } else if (action === 'iai') {
    p.rootYaw = 1.34; p.eyeMode = 'flash';
    if (t < 0.26) {
      const k = easeInOut(t / 0.26);
      p.drawn = false; p.rootX = -0.12 * k; p.rootY = -0.26 * k;
      p.spine = [0.46 * k, -0.28 * k, 0]; p.chest = [0.28 * k, -0.25 * k, 0]; p.head = [-0.38 * k, 0.28 * k, 0];
      p.rightUpperLeg = [0.95 * k, 0, 0.08]; p.rightLowerLeg = [-1.15 * k, 0, 0];
      p.leftUpperLeg  = [-0.55 * k, 0, -0.08]; p.leftLowerLeg = [-0.48 * k, 0, 0];
      p.rightUpperArm = [0.45 * k, -0.85 * k, 0.92]; p.rightLowerArm = [0, -1.25 * k, 0];
      p.leftUpperArm  = [0.35 * k, 0.55 * k, -1.05]; p.leftLowerArm = [0, 0.95 * k, 0];
      p.glint = k;
    } else if (t < 0.56) {
      const k = easeOut((t - 0.26) / 0.30);
      p.drawn = true; p.rootX = opts.preview ? lerp(-0.12, 0.34, k) : 0.18; p.rootY = -0.22;
      p.spine = [0.42, lerp(-0.28, 0.52, k), 0]; p.chest = [0.24, lerp(-0.25, 0.55, k), 0]; p.head = [-0.34, -0.22, 0];
      p.rightUpperLeg = [1.02, 0, 0.08]; p.rightLowerLeg = [-1.05, 0, 0];
      p.leftUpperLeg  = [-0.68, 0, -0.08]; p.leftLowerLeg = [-0.32, 0, 0];
      p.rightUpperArm = [0.10, lerp(0.55, -1.62, k), lerp(0.55, 0.15, k)];
      p.rightLowerArm = [0, -0.20, 0];
      p.leftUpperArm  = [-0.35, -0.45, -0.88];
      p.swordRot = [1.55, 0, 0];
      p.trailOn = true; p.trailHot = true;
    } else {
      const k = smooth((t - 0.56) / 0.44);
      p.drawn = k < 0.42;
      p.rootX = opts.preview ? lerp(0.34, 0.02, k) : lerp(0.18, 0, k);
      p.rootY = lerp(-0.22, 0, k);
      p.spine = [lerp(0.42, 0.04, k), lerp(0.52, 0.10, k), 0];
      p.rightUpperLeg = [lerp(1.02, 0.20, k), 0, 0.06]; p.rightLowerLeg = [lerp(-1.05, -0.22, k), 0, 0];
      p.leftUpperLeg  = [lerp(-0.68, -0.14, k), 0, -0.06];
      p.rightUpperArm = [lerp(0.10, 0.18, k), lerp(-1.62, -0.44, k), lerp(0.15, 1.16, k)];
      p.rightLowerArm = [0, lerp(-0.20, -0.68, k), 0];
      p.sheathGlint = Math.sin(clamp((k - 0.25) / 0.58, 0, 1) * Math.PI);
    }
  } else if (action === 'flask') {
    const d = Math.sin(clamp((t - 0.12) / 0.68, 0, 1) * Math.PI);
    p.spine = [-0.10 * d, 0.10, 0]; p.head = [-0.22 * d, 0.22, 0];
    p.eyeMode = d > 0.30 ? 'close' : 'open';
    p.rightUpperArm = [lerp(0.18, -0.55, d), lerp(-0.44, -0.95, d), lerp(1.16, 0.55, d)];
    p.rightLowerArm = [0, lerp(-0.68, -1.65, d), 0];
    p.flaskAmt = d;
  } else if (action === 'hurt') {
    const k = Math.sin(t * Math.PI);
    p.rootX = -0.12 * k; p.rootY = -0.05 * k;
    p.spine = [-0.36 * k, 0.12, 0]; p.chest = [-0.26 * k, 0.12, 0]; p.head = [-0.28 * k, 0.15, 0];
    p.eyeMode = 'hurt';
    p.rightUpperArm = [-0.35 * k, 0.35 * k, 0.62]; p.leftUpperArm = [-0.35 * k, -0.35 * k, -0.62];
  }

  return p;
}

// ---------------- Main 3D Rig Class (Drop-In Compatible with stage.js!) ----------------
class Feiyue3DRig {
  constructor() {
    this.W = CELL.W;
    this.H = CELL.H;
    this.AX = CELL.AX;
    this.AY = CELL.AY;
    this.DPR = 2; // 640x600 HiDPI crisp WebGL render

    // Output 2D buffer read by stage.js (for lighting, ghosts, floor reflection)
    this.buf = document.createElement('canvas');
    this.buf.width = this.W * this.DPR;
    this.buf.height = this.H * this.DPR;
    this.bctx = this.buf.getContext('2d');
    this.bctx.imageSmoothingEnabled = true;
    this.bctx.imageSmoothingQuality = 'high';

    // Dead Cells authentic 3D-to-2D pixelation intermediate buffer (~106x100 px -> 60px hero sprite!)
    this.pixW = 112;
    this.pixH = 105;
    this.pixCanvas = document.createElement('canvas');
    this.pixCanvas.width = this.pixW;
    this.pixCanvas.height = this.pixH;
    this.pctx = this.pixCanvas.getContext('2d', { willReadFrequently: true });

    // WebGL Renderer + Orthographic 2.5D Side-View Scene
    this.glCanvas = document.createElement('canvas');
    this.glCanvas.width = this.W * this.DPR;
    this.glCanvas.height = this.H * this.DPR;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.glCanvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.W * this.DPR, this.H * this.DPR, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    // Place camera so feet at world y=0 land cleanly at logical AY=262 (from bottom: 300-262 = 38px)
    // NOTE: OrthographicCamera top/bottom are in CAMERA-LOCAL space, so do NOT add camCenterY twice!
    const camCenterY = FRUSTUM_H * 0.5 - FRUSTUM_H * ((this.H - this.AY) / this.H);
    this.camCenterY = camCenterY;
    this.camera = new THREE.OrthographicCamera(
      -FRUSTUM_W * 0.5, FRUSTUM_W * 0.5,
      FRUSTUM_H * 0.5, -FRUSTUM_H * 0.5,
      0.1, 20
    );
    this.camera.position.set(0, camCenterY, 5.2);
    this.camera.lookAt(0, camCenterY, 0);

    // Dramatic Anime / Bloodstained 3-Point Crimson Moon Lighting
    this.ambientLight = new THREE.HemisphereLight(0xffe6ee, 0x261228, 1.35);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1e8, 1.45);
    this.keyLight.position.set(2.4, 3.6, 3.2);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xff3864, 1.85);
    this.rimLight.position.set(-2.6, 2.2, -2.4);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.DirectionalLight(0x98b4ff, 0.55);
    this.fillLight.position.set(-1.5, 1.0, 2.2);
    this.scene.add(this.fillLight);

    // Character root & weapons
    this.heroRoot = new THREE.Group();
    this.scene.add(this.heroRoot);

    this.katana = createCrimsonKatana();
    this.scabbard = createCrimsonScabbard();
    this.flaskMesh = this._createFlaskMesh();

    // State
    this.vrm = null;
    this.rawModel = null;
    this.mixer = null;
    this.genericBones = null;
    this.modelName = '加载中...';
    this.isCustomModel = false;
    this.feiyueTintOn = true;
    this.renderStyle = 'toon'; // 'toon' | 'deadcells'
    this.ready = false;
    this.loadError = '';
    this.onModelChange = null;

    this.curPose = neutral3DPose();
    this.fromPose = neutral3DPose();
    this.lastAction = 'idle';
    this.blendT = 1;
    this.blinkTimer = 3.0;
    this.blinkAmt = 0;

    this.bladeTrail = [];
    this.lastBladeSample = null;
    this._tmpBase = new THREE.Vector3();
    this._tmpTip = new THREE.Vector3();
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this._baseYaw = 0;

    this.loader = new GLTFLoader();
    this.loader.register((parser) => new VRMLoaderPlugin(parser));

    this.feiyueCostume = null;
    this.tasselGroup = null;
    this.timeSec = 0;

    // Boot: load persisted custom model from IndexedDB if present, else official starter VRM
    this._bootLoad();
  }

  _createFlaskMesh() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xff264e, emissive: 0xc81236, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.022, 0.045, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe490, metalness: 0.8, roughness: 0.25 })
    );
    neck.position.y = 0.06;
    g.add(body, neck);
    g.visible = false;
    return g;
  }

  async _bootLoad() {
    const stored = await loadStoredModel();
    if (stored && stored.data) {
      try {
        await this.loadFromArrayBuffer(stored.data, stored.name || '自定义绯月.vrm', false);
        return;
      } catch (e) {
        console.warn('Stored custom model failed to load, falling back to starter:', e);
      }
    }
    await this.loadFromUrl('./assets/models/starter-feiyue.vrm', '绯月 3D（雕塑和服·蝶簪·黑丝战靴）', false);
  }

  _clearCurrentModel() {
    if (this.katana.group.parent) this.katana.group.parent.remove(this.katana.group);
    if (this.scabbard.group.parent) this.scabbard.group.parent.remove(this.scabbard.group);
    if (this.flaskMesh.parent) this.flaskMesh.parent.remove(this.flaskMesh);
    if (this.rawModel) {
      this.heroRoot.remove(this.rawModel);
      VRMUtils.deepDispose(this.rawModel);
      this.rawModel = null;
    }
    this.vrm = null;
    this.mixer = null;
    this.genericBones = null;
  }

  async loadFromUrl(url, displayName = 'VRM 模型', isCustom = false) {
    this.ready = false;
    this.loadError = '';
    this._notify();
    const gltf = await new Promise((resolve, reject) => {
      this.loader.load(url, resolve, undefined, reject);
    });
    this._mountGltf(gltf, displayName, isCustom);
  }

  async loadFromArrayBuffer(buf, displayName = '自定义模型', persist = true) {
    this.ready = false;
    this.loadError = '';
    this._notify();
    const gltf = await new Promise((resolve, reject) => {
      this.loader.parse(buf.slice(0), '', resolve, reject);
    });
    this._mountGltf(gltf, displayName, true);
    if (persist) await saveStoredModel(displayName, buf);
  }

  async resetToStarter() {
    await clearStoredModel();
    await this.loadFromUrl('./assets/models/starter-feiyue.vrm', '绯月 3D（雕塑和服·蝶簪·黑丝战靴）', false);
  }

  setRenderStyle(style) {
    this.renderStyle = style === 'deadcells' ? 'deadcells' : 'toon';
  }

  setFeiyueTint(on) {
    this.feiyueTintOn = !!on;
    if (this.rawModel && !this.isCustomModel) {
      this._applyStarterFeiyuePalette(this.rawModel, this.feiyueTintOn);
    }
  }

  _notify() {
    if (typeof this.onModelChange === 'function') {
      this.onModelChange({
        ready: this.ready,
        name: this.modelName,
        isCustom: this.isCustomModel,
        isVrm: !!this.vrm,
        error: this.loadError,
      });
    }
  }

  _mountGltf(gltf, displayName, isCustom) {
    this._clearCurrentModel();
    const vrm = gltf.userData && gltf.userData.vrm ? gltf.userData.vrm : null;
    const model = vrm ? vrm.scene : gltf.scene;

    if (vrm) {
      VRMUtils.removeUnnecessaryVertices(model);
      VRMUtils.combineSkeletons(model);
      if (vrm.meta && vrm.meta.metaVersion === '0') {
        VRMUtils.rotateVRM0(vrm);
      }
      // Disable frustum culling so skinned parts never pop out during slashes
      model.traverse((obj) => { obj.frustumCulled = false; });
      this.vrm = vrm;
    } else {
      model.traverse((obj) => { obj.frustumCulled = false; });
      this.genericBones = this._mapGenericBones(model);
      if (gltf.animations && gltf.animations.length > 0) {
        this.mixer = new THREE.AnimationMixer(model);
        this.mixer.clipAction(gltf.animations[0]).play();
      }
    }

    // Normalize scale & align feet cleanly to y = 0!
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const h = Math.max(0.05, size.y);
    const scale = MODEL_TARGET_H / h;
    model.scale.setScalar(scale);
    model.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(model);
    const center = new THREE.Vector3();
    box2.getCenter(center);
    model.position.set(-center.x, -box2.min.y, -center.z);

    this.rawModel = model;
    this.heroRoot.add(model);

    // Dress built-in VRM into full 3D Feiyue (sculpted bust/hips, off-shoulder peony kimono, butterfly obi, stockings, heeled boots, hairpin)!
    this.feiyueCostume = null;
    this.tasselGroup = null;
    if (!isCustom && this.vrm) {
      this._captureOrigMaterialColors(model);
      const res = dressStarterVRMAsFeiyue(this.vrm, model);
      if (res) {
        this.feiyueCostume = res.costumeGroup;
        this.tasselGroup = res.tasselGroup;
      }
    }

    // Socket 3D Crimson Katana to Right Hand & Lacquered Scabbard to Left Hip!
    this._socketWeapons(scale);

    this.modelName = displayName;
    this.isCustomModel = isCustom;
    this.ready = true;
    this._notify();
  }

  _captureOrigMaterialColors(model) {
    model.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || m.userData._origSaved) continue;
        m.userData._origSaved = true;
        if (m.color) m.userData._origColor = m.color.clone();
        if (m.shadeColorFactor) m.userData._origShade = m.shadeColorFactor.clone();
      }
    });
  }

  _applyStarterFeiyuePalette(model, enable) {
    model.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || !m.userData._origSaved) continue;
        const n = (m.name || '').toLowerCase();
        if (!enable) {
          if (m.color && m.userData._origColor) m.color.copy(m.userData._origColor);
          if (m.shadeColorFactor && m.userData._origShade) m.shadeColorFactor.copy(m.userData._origShade);
          m.needsUpdate = true;
          continue;
        }
        // Tasteful Feiyue Crimson Moon tint on starter VRM materials
        if (n.includes('hair')) {
          if (m.color) m.color.setHex(0x3a121b); // Deep espresso-crimson hair
          if (m.shadeColorFactor) m.shadeColorFactor.setHex(0x8c182c);
        } else if (n.includes('iris')) {
          if (m.color) m.color.setHex(0xff2b4e); // Glowing ruby eyes
          if (m.shadeColorFactor) m.shadeColorFactor.setHex(0x880a22);
        } else if (n.includes('top')) {
          if (m.color) m.color.setHex(0xfff2e8); // Ivory silk kimono top
          if (m.shadeColorFactor) m.shadeColorFactor.setHex(0xd48e92);
        } else if (n.includes('bottom')) {
          if (m.color) m.color.setHex(0x9e162c); // Crimson skirt
          if (m.shadeColorFactor) m.shadeColorFactor.setHex(0x4a0816);
        } else if (n.includes('shoe')) {
          if (m.color) m.color.setHex(0x330d18); // Dark maroon battle boots
          if (m.shadeColorFactor) m.shadeColorFactor.setHex(0x1a060c);
        }
        m.needsUpdate = true;
      }
    });
  }

  _mapGenericBones(model) {
    const map = {};
    const patterns = {
      hips: /hips|pelvis|root/i,
      spine: /^.*spine$|^.*spine1?$/i,
      chest: /spine2|chest|upperchest/i,
      neck: /neck/i,
      head: /head/i,
      leftUpperArm: /(left|l_|\bl\b).*(upper.?arm|arm|shoulder_?2)/i,
      leftLowerArm: /(left|l_|\bl\b).*(fore.?arm|lower.?arm|elbow)/i,
      leftHand: /(left|l_|\bl\b).*hand/i,
      rightUpperArm: /(right|r_|\br\b).*(upper.?arm|arm|shoulder_?2)/i,
      rightLowerArm: /(right|r_|\br\b).*(fore.?arm|lower.?arm|elbow)/i,
      rightHand: /(right|r_|\br\b).*hand/i,
      leftUpperLeg: /(left|l_|\bl\b).*(up.?leg|thigh|upper.?leg)/i,
      leftLowerLeg: /(left|l_|\bl\b).*(leg|shin|calf|lower.?leg)/i,
      leftFoot: /(left|l_|\bl\b).*foot/i,
      rightUpperLeg: /(right|r_|\br\b).*(up.?leg|thigh|upper.?leg)/i,
      rightLowerLeg: /(right|r_|\br\b).*(leg|shin|calf|lower.?leg)/i,
      rightFoot: /(right|r_|\br\b).*foot/i,
    };
    model.traverse((o) => {
      if (!o.isBone) return;
      for (const [k, re] of Object.entries(patterns)) {
        if (!map[k] && re.test(o.name)) map[k] = o;
      }
    });
    return Object.keys(map).length >= 5 ? map : null;
  }

  _getBone(name) {
    if (this.vrm && this.vrm.humanoid) {
      return this.vrm.humanoid.getNormalizedBoneNode(name);
    }
    if (this.genericBones) return this.genericBones[name] || null;
    return null;
  }

  _getRawBone(name) {
    if (this.vrm && this.vrm.humanoid) {
      return this.vrm.humanoid.getRawBoneNode(name) || this.vrm.humanoid.getNormalizedBoneNode(name);
    }
    if (this.genericBones) return this.genericBones[name] || null;
    return null;
  }

  _socketWeapons(modelScale) {
    const invS = 1 / Math.max(0.01, modelScale);
    const rHand = this._getRawBone('rightHand');
    if (rHand) {
      this.katana.group.scale.setScalar(invS * 0.92);
      this.katana.group.position.set(-0.04 * invS, -0.02 * invS, 0.02 * invS);
      this.katana.group.rotation.set(0.15, 0, -Math.PI * 0.5);
      rHand.add(this.katana.group);

      this.flaskMesh.scale.setScalar(invS);
      this.flaskMesh.position.set(-0.05 * invS, -0.02 * invS, 0.04 * invS);
      rHand.add(this.flaskMesh);
    }
    const hips = this._getRawBone('hips');
    if (hips) {
      // Iconic diagonal samurai waist scabbard carry (hilt angled up-forward, tip sweeping down-back!)
      this.scabbard.group.scale.setScalar(invS * 0.90);
      this.scabbard.group.position.set(0.145 * invS, -0.02 * invS, 0.02 * invS);
      this.scabbard.group.rotation.set(0.72, 0.16, 0.24);
      hips.add(this.scabbard.group);
    }
  }

  _applyPoseToSkeleton(p, dt) {
    // Root offset, facing yaw, and roll somersault
    this.heroRoot.position.set(p.rootX, p.rootY, 0);
    this.heroRoot.rotation.set(0, p.rootYaw, 0);
    if (this.rawModel && Math.abs(p.rootRoll) > 0.001) {
      // Spin cleanly around hip center (~0.78m) during roll
      const cy = 0.78;
      this.heroRoot.position.y += cy;
      this.heroRoot.rotation.set(0, p.rootYaw, p.rootRoll);
      const offX = -Math.sin(p.rootRoll) * cy;
      const offY = -Math.cos(p.rootRoll) * cy;
      this.heroRoot.position.x += offX;
      this.heroRoot.position.y += offY;
    }

    if (this.vrm && this.vrm.humanoid) {
      for (const name of BONE_NAMES) {
        const vec = p[name];
        if (!vec) continue;
        const b = this.vrm.humanoid.getNormalizedBoneNode(name);
        if (b) {
          this._euler.set(vec[0], vec[1], vec[2], 'YXZ');
          b.quaternion.setFromEuler(this._euler);
        }
      }

      // Natural curled anime fingers on both hands (firm sword-grip fist on right hand when drawn!)
      const rCurl = p.drawn ? 1.18 : 0.34;
      const lCurl = 0.28;
      for (const side of ['left', 'right']) {
        const sign = side === 'left' ? -1 : 1;
        const curl = side === 'right' ? rCurl : lCurl;
        for (const f of ['Index', 'Middle', 'Ring', 'Little']) {
          for (const seg of ['Proximal', 'Intermediate', 'Distal']) {
            const fb = this.vrm.humanoid.getNormalizedBoneNode(side + f + seg);
            if (fb) fb.rotation.set(0, 0, sign * curl * (seg === 'Proximal' ? 0.95 : 0.80));
          }
        }
        const th = this.vrm.humanoid.getNormalizedBoneNode(side + 'ThumbProximal');
        if (th) th.rotation.set(0, -sign * curl * 0.45, sign * curl * 0.28);
      }

      // Gentle swaying gold pearl hairpin tassels
      if (this.tasselGroup) {
        this.tasselGroup.rotation.z = Math.sin(this.timeSec * 4.4) * 0.14;
        this.tasselGroup.rotation.x = Math.cos(this.timeSec * 3.8) * 0.08;
      }

      // Facial expressions (blink, battle glare, hurt wince, relaxed flask heal)
      if (this.vrm.expressionManager) {
        const em = this.vrm.expressionManager;
        const blinkV = p.eyeMode === 'close' ? 1.0 : this.blinkAmt;
        em.setValue('blink', clamp(blinkV, 0, 1));
        em.setValue('angry', p.eyeMode === 'flash' ? 0.82 : p.eyeMode === 'sharp' ? 0.35 : 0);
        em.setValue('sad', p.eyeMode === 'hurt' ? 0.85 : 0);
        em.setValue('relaxed', p.eyeMode === 'close' ? 0.75 : 0);
      }

      // Update VRM humanoid + 22 SpringBones real-time hair & skirt physics!
      this.vrm.update(Math.min(0.05, Math.max(0.001, dt)));
    } else if (this.mixer) {
      this.mixer.update(Math.min(0.05, dt));
    } else if (this.genericBones) {
      for (const [name, b] of Object.entries(this.genericBones)) {
        const vec = p[name];
        if (vec && b) b.rotation.set(vec[0], vec[1], vec[2]);
      }
    }

    // Katana draw/sheath visibility + dynamic angle + glowing crimson edge during heavy hits
    this.katana.group.visible = !!p.drawn;
    this.scabbard.sheathedHilt.visible = !p.drawn;
    this.flaskMesh.visible = p.flaskAmt > 0.08;
    if (p.drawn) {
      this.katana.group.rotation.set(p.swordRot[0], p.swordRot[1], -Math.PI * 0.5 + p.swordRot[2]);
      this.katana.edgeMat.color.setHex(p.trailHot ? 0xffe596 : 0xff3b5c);
    }
  }

  // Project 3D world point -> 2D stage coordinates relative to hero (worldX, worldY, facing)
  _projectToStage(vec3, worldX, worldY, facing) {
    const v = vec3.clone().project(this.camera);
    const lx = (v.x * 0.5) * this.W;            // relative to AX
    const ly = -(v.y * 0.5) * this.H + (this.H * 0.5 - this.AY); // relative to AY (feet = 0)
    return {
      x: worldX + lx * facing,
      y: worldY + ly,
    };
  }

  updatePhysics(worldX, worldY, facing, vx, vy, action, u, dt, time, opts = {}) {
    if (action !== this.lastAction) {
      this.fromPose = blend3DPose(this.curPose, this.curPose, 0);
      this.lastAction = action;
      this.blendT = (action === 'roll' || action === 'parry' || action === 'hurt') ? 0.45 : 0;
    }
    this.blendT = Math.min(1, this.blendT + dt / 0.09);
    const target = eval3DPose(action, u, {
      vy, doubleJumpSpin: opts.doubleJumpSpin, slamLanded: opts.slamLanded,
      parryFlash: opts.parryFlash, preview: opts.preview,
    });
    this.curPose = this.blendT < 1 ? blend3DPose(this.fromPose, target, easeOut(this.blendT)) : target;

    // Natural blink timer
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) { this.blinkTimer = 3.1 + Math.random() * 2.8; this.blinkAmt = 1.0; }
    if (this.blinkAmt > 0) this.blinkAmt = Math.max(0, this.blinkAmt - dt * 7.5);

    this.timeSec = time || (this.timeSec + dt);
    if (this.ready) {
      // Feed gentle horizontal velocity impulse to VRM SpringBones so hair/skirt trail dynamically!
      if (this.vrm && this.vrm.springBoneManager) {
        const wind = clamp(-(vx * facing) / 140, -2.5, 2.5);
        for (const j of this.vrm.springBoneManager.joints) {
          if (j.settings) {
            j.settings.gravityDir.set(wind * 0.45, -1, -0.18).normalize();
          }
        }
      }
      this._applyPoseToSkeleton(this.curPose, dt);
      this.scene.updateMatrixWorld(true);
    }

    // Real 3D Katana Tip -> 2D Stage Curved Blade-Ribbon Trail!
    const p = this.curPose;
    if (this.ready && p.drawn && p.trailOn) {
      this.katana.baseMarker.getWorldPosition(this._tmpBase);
      this.katana.tipMarker.getWorldPosition(this._tmpTip);
      const b2 = this._projectToStage(this._tmpBase, worldX, worldY, facing);
      const t2 = this._projectToStage(this._tmpTip,  worldX, worldY, facing);
      const maxLife = p.trailHot ? 0.22 : 0.16;

      const prev = this.lastBladeSample;
      if (prev && prev.facing === facing) {
        const steps = 4;
        for (let s = 1; s <= steps; s++) {
          const f = s / steps;
          this.bladeTrail.unshift({
            bx: lerp(prev.bx, b2.x, f), by: lerp(prev.by, b2.y, f),
            tx: lerp(prev.tx, t2.x, f), ty: lerp(prev.ty, t2.y, f),
            hot: p.trailHot, life: maxLife * (0.78 + 0.22 * f), max: maxLife,
          });
        }
      } else {
        this.bladeTrail.unshift({ bx: b2.x, by: b2.y, tx: t2.x, ty: t2.y, hot: p.trailHot, life: maxLife, max: maxLife });
      }
      this.lastBladeSample = { bx: b2.x, by: b2.y, tx: t2.x, ty: t2.y, facing };
      if (this.bladeTrail.length > 28) this.bladeTrail.length = 28;
    } else {
      this.lastBladeSample = null;
    }
    for (let i = this.bladeTrail.length - 1; i >= 0; i--) {
      this.bladeTrail[i].life -= dt;
      if (this.bladeTrail[i].life <= 0) this.bladeTrail.splice(i, 1);
    }
  }

  _renderDeadCellsPixelPass() {
    // Authentic Dead Cells 3D-to-2D Pipeline: downsample live 3D frame -> crisp pixel quantization + 1px dark silhouette outline!
    const pw = this.pixW, ph = this.pixH;
    const pc = this.pctx;
    pc.clearRect(0, 0, pw, ph);
    pc.imageSmoothingEnabled = true;
    pc.drawImage(this.glCanvas, 0, 0, pw, ph);

    const img = pc.getImageData(0, 0, pw, ph);
    const d = img.data;
    const alphaSnap = new Uint8Array(pw * ph);

    // 1) Crisp alpha threshold + rich stylized Dead Cells color quantization (6-level per channel)
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      if (d[i + 3] < 95) {
        d[i + 3] = 0;
        alphaSnap[p] = 0;
      } else {
        d[i]     = Math.min(255, Math.round(d[i] / 28) * 28);
        d[i + 1] = Math.min(255, Math.round(d[i + 1] / 28) * 28);
        d[i + 2] = Math.min(255, Math.round(d[i + 2] / 28) * 28);
        d[i + 3] = 255;
        alphaSnap[p] = 1;
      }
    }

    // 2) Authentic 1px deep-plum Dead Cells silhouette outline around opaque pixels
    for (let y = 1; y < ph - 1; y++) {
      for (let x = 1; x < pw - 1; x++) {
        const p = y * pw + x;
        if (alphaSnap[p] === 0) {
          if (alphaSnap[p - 1] || alphaSnap[p + 1] || alphaSnap[p - pw] || alphaSnap[p + pw]) {
            const i = p * 4;
            d[i] = 24; d[i + 1] = 8; d[i + 2] = 18; d[i + 3] = 255;
          }
        }
      }
    }
    pc.putImageData(img, 0, 0);

    // Blit crisp nearest-neighbor pixelated sprite onto main rig buffer!
    const bc = this.bctx;
    bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
    bc.clearRect(0, 0, this.W, this.H);
    bc.imageSmoothingEnabled = false;
    bc.drawImage(this.pixCanvas, 0, 0, this.W, this.H);
    bc.imageSmoothingEnabled = true;
  }

  draw(ctx, worldX, worldY, facing, action, u, opts = {}) {
    const p = this.curPose;
    const time = opts.time || 0;
    const bc = this.bctx;

    bc.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
    bc.globalCompositeOperation = 'source-over';
    bc.clearRect(0, 0, this.W, this.H);

    this.timeSec = time || (this.timeSec + dt);
    if (this.ready) {
      // Dynamic Palace Moon / Lantern lighting sync
      const warm = opts.lanternWarmth || 0;
      this.rimLight.intensity = opts.rimLight !== false ? (1.85 + warm * 0.45) : 0.25;
      this.keyLight.color.setHex(opts.palaceLighting ? 0xffe6dc : 0xffffff);
      this.ambientLight.intensity = opts.palaceLighting ? 1.25 : 1.55;

      // Apply subtle squash & stretch on root
      const sx = opts.squashX || 1, sy = opts.squashY || 1;
      this.heroRoot.scale.set(sx, sy, sx);
      this.renderer.render(this.scene, this.camera);
      this.heroRoot.scale.set(1, 1, 1);

      if (this.renderStyle === 'deadcells') {
        this._renderDeadCellsPixelPass();
      } else {
        bc.imageSmoothingEnabled = true;
        bc.drawImage(this.glCanvas, 0, 0, this.W, this.H);
      }

      // World-integrated Palace subtle shadow gradient & hit/parry flashes
      if (opts.palaceLighting) {
        bc.save();
        bc.globalCompositeOperation = 'source-atop';
        const lg = bc.createLinearGradient(0, 82, 0, this.AY);
        lg.addColorStop(0, 'rgba(255, 110, 138, ' + (0.06 + warm * 0.05) + ')');
        lg.addColorStop(0.55, 'rgba(26, 12, 34, 0.08)');
        lg.addColorStop(1, 'rgba(12, 6, 20, 0.20)');
        bc.fillStyle = lg;
        bc.fillRect(0, 0, this.W, this.H);
        bc.restore();
      }

      const hf = opts.hurtFlash || 0, pf = opts.parryFlash || 0;
      if (hf > 0.05 || pf > 0.05) {
        bc.save();
        bc.globalCompositeOperation = 'source-atop';
        bc.fillStyle = pf > hf ? 'rgba(255, 228, 138, ' + (pf * 0.52) + ')' : 'rgba(255, 96, 120, ' + (hf * 0.56) + ')';
        bc.fillRect(0, 0, this.W, this.H);
        bc.restore();
      }
    } else {
      // Crisp loading indicator while 3D VRM initializes (~0.3s)
      bc.fillStyle = 'rgba(255, 220, 170, 0.9)';
      bc.font = '700 13px system-ui, sans-serif';
      bc.textAlign = 'center';
      bc.fillText(this.loadError ? ('模型加载失败: ' + this.loadError) : '3D 骨骼模型加载中...', this.AX, this.AY - 78);
    }

    // Blit onto 2D stage
    ctx.save();
    ctx.translate(Math.round(worldX), Math.round(worldY));
    ctx.scale(facing, 1);
    if (this.renderStyle === 'deadcells') ctx.imageSmoothingEnabled = false;
    if (opts.rimLight !== false) {
      ctx.shadowColor = 'rgba(255, 68, 108, 0.34)';
      ctx.shadowBlur = this.renderStyle === 'deadcells' ? 4 : 9;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = -1.5;
    }
    ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
    ctx.shadowBlur = 0;
    ctx.imageSmoothingEnabled = true;

    const pf = opts.parryFlash || 0;
    if (p.parryWard > 0.05) this._drawParryWard(ctx, p.parryWard, time, pf);
    if (p.glint > 0.05) this._drawGlintStar(ctx, -10, -86, 9 + p.glint * 20, '#fff8d6', '#ff4264');
    if (p.sheathGlint > 0.05) this._drawGlintStar(ctx, -9, -84, 9 + p.sheathGlint * 20, '#ffffff', '#ffe48f');
    if (p.slamAura > 0.05) this._drawSlamAura(ctx, p.slamAura, time);
    ctx.restore();

    // Real 3D Blade-Tip Ribbon Trail
    this._drawBladeRibbonTrail(ctx);
    return { spriteCanvas: this.buf, footX: this.AX, footY: this.AY };
  }

  drawFloorReflection(ctx, worldX, floorY, heroY, facing) {
    if (!this.ready) return;
    const dist = Math.max(0, floorY - heroY);
    if (dist > 175) return;
    const alpha = 0.18 * (1 - dist / 175);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, floorY, 2000, 84); ctx.clip();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(worldX), floorY + dist * 0.30);
    ctx.scale(facing, -0.44);
    ctx.drawImage(this.buf, -this.AX, -this.AY, this.W, this.H);
    ctx.restore();
  }

  _drawBladeRibbonTrail(ctx) {
    const tr = this.bladeTrail;
    if (tr.length < 2) return;
    ctx.save();
    for (let i = 0; i < tr.length - 1; i++) {
      const a = tr[i], b = tr[i + 1];
      const frac = clamp(a.life / a.max, 0, 1) * (1 - i / tr.length);
      if (frac <= 0.02) continue;

      ctx.globalAlpha = frac * 0.88;
      ctx.fillStyle = a.hot ? '#e8193c' : '#b81030';
      ctx.beginPath();
      ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty);
      ctx.lineTo(b.bx, b.by); ctx.lineTo(a.bx, a.by);
      ctx.closePath(); ctx.fill();

      const amx = lerp(a.tx, a.bx, 0.30), amy = lerp(a.ty, a.by, 0.30);
      const bmx = lerp(b.tx, b.bx, 0.30), bmy = lerp(b.ty, b.by, 0.30);
      ctx.fillStyle = a.hot ? '#ffe38a' : '#ff7b96';
      ctx.beginPath();
      ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty);
      ctx.lineTo(bmx, bmy); ctx.lineTo(amx, amy);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = a.hot ? 2.6 : 1.8;
      ctx.beginPath(); ctx.moveTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty); ctx.stroke();
    }
    ctx.restore();
  }

  _drawParryWard(ctx, strength, time, flash) {
    ctx.save();
    const x = 44, y = -94;
    const pulse = 1 + Math.sin(time * 22) * 0.06 + flash * 0.35;
    ctx.globalAlpha = clamp(strength * 0.92, 0, 1);
    ctx.shadowColor = flash > 0.2 ? '#ffffff' : '#ffcf66'; ctx.shadowBlur = 16;
    ctx.strokeStyle = flash > 0.2 ? '#ffffff' : '#ffe38a'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(x - 14, y, 28 * pulse, 58 * pulse, 0, -1.05, 1.05); ctx.stroke();
    ctx.strokeStyle = '#ff385c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(x - 17, y, 24 * pulse, 50 * pulse, 0, -0.95, 0.95); ctx.stroke();

    const w = 15 * pulse;
    ctx.fillStyle = flash > 0.2 ? '#ffffff' : '#ff4668';
    ctx.beginPath();
    ctx.moveTo(x + 12, y);
    ctx.quadraticCurveTo(x + 12 + w, y - w * 1.1, x + 12 + w * 1.2, y - 2);
    ctx.quadraticCurveTo(x + 12 + w * 0.8, y + w * 0.9, x + 12, y + 2);
    ctx.moveTo(x + 12, y);
    ctx.quadraticCurveTo(x + 12 - w, y - w * 1.1, x + 12 - w * 1.2, y - 2);
    ctx.quadraticCurveTo(x + 12 - w * 0.8, y + w * 0.9, x + 12, y + 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe89c'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.restore();
  }

  _drawGlintStar(ctx, x, y, size, coreCol, haloCol) {
    ctx.save();
    ctx.shadowColor = haloCol; ctx.shadowBlur = 12;
    ctx.fillStyle = haloCol;
    ctx.beginPath();
    ctx.moveTo(x - size, y); ctx.lineTo(x - 2, y - 2); ctx.lineTo(x, y - size);
    ctx.lineTo(x + 2, y - 2); ctx.lineTo(x + size, y); ctx.lineTo(x + 2, y + 2);
    ctx.lineTo(x, y + size); ctx.lineTo(x - 2, y + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = coreCol;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _drawSlamAura(ctx, alpha, time) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha * 0.82, 0, 1);
    const flick = Math.sin(time * 38) * 4;
    ctx.fillStyle = '#cf1638';
    ctx.beginPath();
    ctx.moveTo(0, 8); ctx.lineTo(-32 - flick, -84); ctx.lineTo(0, -168); ctx.lineTo(32 + flick, -84);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe59c';
    ctx.beginPath();
    ctx.moveTo(0, 4); ctx.lineTo(-14, -74); ctx.lineTo(0, -136); ctx.lineTo(14, -74);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

window.FeiyueRig = Feiyue3DRig;
window.FEIYUE_ACTIONS = ACTION_META;
window.FEIYUE_CELL = CELL;
window.dispatchEvent(new CustomEvent('feiyue-3d-ready'));
