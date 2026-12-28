/* ============================================================================
 * 绯月细胞 · True 3D Feiyue Sculpted Body & Crimson Kimono Costume Builder
 * Transforms the open-license VRM 1.0 starter mannequin into a faithful 3D Feiyue:
 * - Hides baggy casual T-shirt / gym shorts / flat sneakers
 * - Builds smooth 3D anatomical off-shoulder bare bust, cinched hourglass waist & curvy hips
 * - Paints 1024x1024 Peony/Plum/Gold-Cloud ivory silk brocade, crimson obi brocade,
 *   ruby-gradient anime iris, and espresso-to-crimson SpringBone hair gradient
 * - Skin-weights off-shoulder kimono bodice, butterfly obi + rear bow, open-slit flowing
 *   peony skirt, draped furisode sleeves, sheer thigh-high stockings + gold garters,
 *   and heeled crimson-cuffed samurai boots directly onto the VRM skeleton!
 * - Attaches sculpted 3D High Hair Bun + Gold-Filigree Crimson Butterfly Hairpin +
 *   gold pearl tassels & red teardrop earrings to the head bone!
 * ========================================================================== */
import * as THREE from 'three';

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

// ---------------- Smooth 4-Step Anime Toon Gradient Map ----------------
function createAnimeToonGradient() {
  const data = new Uint8Array([
    105, 105, 105, 255,
    172, 172, 172, 255,
    228, 228, 228, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

// ---------------- High-Res Procedural Anime Brocade & Eye/Hair Textures ----------------
function createPeonySilkTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const c = cv.getContext('2d');

  // Warm ivory-cream silk base with subtle woven silk sheen
  const bg = c.createLinearGradient(0, 0, 512, 512);
  bg.addColorStop(0, '#fff7f0');
  bg.addColorStop(0.5, '#f8ebe3');
  bg.addColorStop(1, '#f0dcd4');
  c.fillStyle = bg;
  c.fillRect(0, 0, 512, 512);

  // Subtle gold cloud scrollwork
  c.strokeStyle = 'rgba(216, 162, 74, 0.55)';
  c.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const cx = (i * 97 + 40) % 480 + 16;
    const cy = (i * 131 + 30) % 470 + 20;
    c.beginPath();
    c.arc(cx, cy, 18, 0.2, Math.PI * 1.45);
    c.arc(cx + 22, cy - 6, 14, Math.PI * 0.85, Math.PI * 2.15);
    c.stroke();
  }

  // Delicate dark-plum cherry branches
  c.strokeStyle = 'rgba(92, 26, 36, 0.65)';
  c.lineWidth = 2.6;
  const branches = [
    [20, 440, 140, 320, 260, 240],
    [260, 490, 340, 360, 460, 290],
    [40, 180, 160, 110, 280, 80],
    [300, 190, 410, 130, 495, 75],
  ];
  for (const b of branches) {
    c.beginPath();
    c.moveTo(b[0], b[1]);
    c.quadraticCurveTo(b[2], b[3], b[4], b[5]);
    c.stroke();
  }

  // Lush crimson peony & plum blossoms
  const drawFlower = (x, y, r, petals) => {
    c.save();
    c.translate(x, y);
    for (let layer = 0; layer < 2; layer++) {
      const lr = layer === 0 ? r : r * 0.62;
      for (let k = 0; k < petals; k++) {
        const a = (k / petals) * Math.PI * 2 + layer * 0.45;
        const px = Math.cos(a) * lr * 0.58;
        const py = Math.sin(a) * lr * 0.58;
        const g = c.createRadialGradient(px, py, 1, px, py, lr * 0.55);
        g.addColorStop(0, layer === 0 ? '#e8384f' : '#ff7b8e');
        g.addColorStop(0.65, '#b8182e');
        g.addColorStop(1, '#7a0c1c');
        c.fillStyle = g;
        c.beginPath();
        c.arc(px, py, lr * 0.50, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.fillStyle = '#ffe594';
    c.beginPath(); c.arc(0, 0, r * 0.24, 0, Math.PI * 2); c.fill();
    c.restore();
  };

  const blooms = [
    [95, 365, 28, 6], [190, 290, 20, 5], [350, 375, 32, 7], [435, 315, 22, 5],
    [135, 135, 26, 6], [235, 95, 18, 5], [390, 145, 30, 6], [465, 95, 19, 5],
    [270, 220, 24, 6], [60, 245, 17, 5], [440, 445, 25, 6], [160, 455, 22, 5],
  ];
  for (const [x, y, r, p] of blooms) drawFlower(x, y, r, p);

  // Crimson & gold silk collar lapel trim at TOP edge (v≈1 -> y=0..34) AND bottom hem (v≈0 -> y=482..512)!
  c.fillStyle = '#9e1026';
  c.fillRect(0, 0, 512, 34);
  c.fillStyle = '#f2c86b';
  c.fillRect(0, 32, 512, 6);

  c.fillStyle = '#9c1226';
  c.fillRect(0, 486, 512, 26);
  c.fillStyle = '#e8ba62';
  c.fillRect(0, 481, 512, 6);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createObiBrocadeTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#8a1024');
  g.addColorStop(0.14, '#2c0b14');
  g.addColorStop(0.50, '#46101e');
  g.addColorStop(0.86, '#2c0b14');
  g.addColorStop(1, '#8a1024');
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 256);

  // Antique gold embroidery bands & floral filigree
  c.fillStyle = '#e8ba62';
  c.fillRect(0, 28, 512, 6);
  c.fillRect(0, 222, 512, 6);

  c.strokeStyle = 'rgba(244, 198, 102, 0.72)';
  c.lineWidth = 2.5;
  for (let x = 24; x < 512; x += 64) {
    c.beginPath();
    c.arc(x, 128, 26, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = 'rgba(184, 24, 48, 0.65)';
    c.beginPath(); c.arc(x, 128, 14, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffe594';
    c.beginPath(); c.arc(x, 128, 5, 0, Math.PI * 2); c.fill();
  }

  // Crimson braided center obijime cord
  c.fillStyle = '#c81c36';
  c.fillRect(0, 120, 512, 16);
  c.strokeStyle = '#ffd978';
  c.lineWidth = 2;
  for (let x = 0; x < 512; x += 14) {
    c.beginPath(); c.moveTo(x, 120); c.lineTo(x + 8, 136); c.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createFeiyueHairGradientTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 512;
  const c = cv.getContext('2d');
  // VRoid hair strand UV: top (y=0) = roots -> bottom (y=512) = fiery crimson tips!
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, '#1c070f');
  g.addColorStop(0.42, '#2d0a15');
  g.addColorStop(0.68, '#5e1022');
  g.addColorStop(0.86, '#b81834');
  g.addColorStop(1.00, '#e62442');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 512);

  // Delicate vertical silky hair strand highlights & depth lines
  for (let x = 0; x < 256; x += 4) {
    const bright = (x * 17) % 11 === 0;
    c.fillStyle = bright ? 'rgba(255, 168, 184, 0.14)' : 'rgba(12, 2, 6, 0.18)';
    c.fillRect(x, 0, bright ? 2 : 1, 512);
  }
  // Subtle glossy angel-ring highlight band near crown
  const halo = c.createLinearGradient(0, 85, 0, 155);
  halo.addColorStop(0, 'rgba(255, 190, 200, 0)');
  halo.addColorStop(0.5, 'rgba(255, 170, 185, 0.22)');
  halo.addColorStop(1, 'rgba(255, 190, 200, 0)');
  c.fillStyle = halo;
  c.fillRect(0, 85, 256, 70);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createRubyIrisTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(128, 142, 16, 128, 128, 118);
  g.addColorStop(0, '#ff728c');
  g.addColorStop(0.32, '#e81e42');
  g.addColorStop(0.68, '#8a0a22');
  g.addColorStop(1, '#2a040d');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);

  // Dark upper iris crescent shadow + crisp pupil + luminous lower ruby ring
  c.fillStyle = 'rgba(24, 2, 10, 0.72)';
  c.beginPath(); c.ellipse(128, 72, 105, 58, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1b030a';
  c.beginPath(); c.arc(128, 128, 36, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255, 145, 165, 0.85)';
  c.lineWidth = 10;
  c.beginPath(); c.arc(128, 142, 62, 0.25, Math.PI - 0.25); c.stroke();
  // Twin catchlights
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(94, 96, 17, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(162, 158, 9, 0, Math.PI * 2); c.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------- Nearest-Vertex Weight Transfer (Blender Data Transfer in JS!) ----------------
function findSkeletonAndBodySkin(model) {
  let bodyMesh = null;
  let hairMesh = null;
  let faceMesh = null;
  model.traverse((obj) => {
    if (!obj.isSkinnedMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const names = mats.map((m) => (m && m.name ? m.name : '')).join(' ');
    if (names.includes('Body_00_SKIN')) bodyMesh = obj;
    if (names.includes('Hair_00_HAIR')) hairMesh = obj;
    if (names.includes('Face_00_SKIN')) faceMesh = obj;
  });
  return { bodyMesh, hairMesh, faceMesh };
}

function getBoneIndex(skeleton, nameRegex) {
  if (!skeleton || !skeleton.bones) return 0;
  for (let i = 0; i < skeleton.bones.length; i++) {
    if (nameRegex.test(skeleton.bones[i].name)) return i;
  }
  return 0;
}

function assignSmoothHumanoidWeights(geo, skeleton, mode) {
  const pos = geo.attributes.position;
  const n = pos.count;
  const idx = new Uint16Array(n * 4);
  const wgt = new Float32Array(n * 4);

  const bHips   = getBoneIndex(skeleton, /J_Bip_C_Hips|Hips/i);
  const bSpine  = getBoneIndex(skeleton, /J_Bip_C_Spine|Spine$/i);
  const bChest  = getBoneIndex(skeleton, /J_Bip_C_Chest|Chest$/i);
  const bUChest = getBoneIndex(skeleton, /J_Bip_C_UpperChest|UpperChest/i) || bChest;
  const bNeck   = getBoneIndex(skeleton, /J_Bip_C_Neck|Neck/i);
  const bLUpLeg = getBoneIndex(skeleton, /J_Bip_L_UpperLeg|LeftUpperLeg/i);
  const bRUpLeg = getBoneIndex(skeleton, /J_Bip_R_UpperLeg|RightUpperLeg/i);
  const bLLoLeg = getBoneIndex(skeleton, /J_Bip_L_LowerLeg|LeftLowerLeg/i);
  const bRLoLeg = getBoneIndex(skeleton, /J_Bip_R_LowerLeg|RightLowerLeg/i);
  const bLFoot  = getBoneIndex(skeleton, /J_Bip_L_Foot|LeftFoot/i);
  const bRFoot  = getBoneIndex(skeleton, /J_Bip_R_Foot|RightFoot/i);
  const bLUpArm = getBoneIndex(skeleton, /J_Bip_L_UpperArm|LeftUpperArm/i);
  const bRUpArm = getBoneIndex(skeleton, /J_Bip_R_UpperArm|RightUpperArm/i);
  const bLLoArm = getBoneIndex(skeleton, /J_Bip_L_LowerArm|LeftLowerArm/i);
  const bRLoArm = getBoneIndex(skeleton, /J_Bip_R_LowerArm|RightLowerArm/i);

  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    let i0 = bHips, w0 = 1, i1 = 0, w1 = 0, i2 = 0, w2 = 0;

    if (mode === 'torso') {
      if (y < 0.96) {
        const t = smoothstep(0.84, 0.96, y);
        i0 = bHips; w0 = 1 - t; i1 = bSpine; w1 = t;
      } else if (y < 1.12) {
        const t = smoothstep(0.96, 1.12, y);
        i0 = bSpine; w0 = 1 - t; i1 = bChest; w1 = t;
      } else if (y < 1.28) {
        const t = smoothstep(1.12, 1.28, y);
        i0 = bChest; w0 = 1 - t; i1 = bUChest; w1 = t;
      } else {
        const t = smoothstep(1.28, 1.37, y);
        i0 = bUChest; w0 = 1 - t; i1 = bNeck; w1 = t;
      }
    } else if (mode === 'obi') {
      const t = smoothstep(0.92, 1.08, y);
      i0 = bHips; w0 = 1 - t * 0.65; i1 = bSpine; w1 = t * 0.65;
    } else if (mode === 'skirt') {
      // Smooth hip-to-leg skirt skinning so skirt parts follow strides gracefully!
      const legMix = smoothstep(0.90, 0.56, y) * 0.72;
      const sideMix = smoothstep(-0.04, 0.04, x); // 1 = left (+X), 0 = right (-X)
      i0 = bHips;   w0 = 1 - legMix;
      i1 = bLUpLeg; w1 = legMix * sideMix;
      i2 = bRUpLeg; w2 = legMix * (1 - sideMix);
    } else if (mode === 'sleeveL') {
      const t = smoothstep(0.28, 0.44, x);
      i0 = bLUpArm; w0 = 1 - t; i1 = bLLoArm; w1 = t;
    } else if (mode === 'sleeveR') {
      const t = smoothstep(-0.28, -0.44, x);
      i0 = bRUpArm; w0 = 1 - t; i1 = bRLoArm; w1 = t;
    } else if (mode === 'leg') {
      const isL = x >= 0;
      const up = isL ? bLUpLeg : bRUpLeg;
      const lo = isL ? bLLoLeg : bRLoLeg;
      const ft = isL ? bLFoot  : bRFoot;
      if (y > 0.48) {
        i0 = up; w0 = 1;
      } else if (y > 0.39) {
        const t = smoothstep(0.48, 0.39, y);
        i0 = up; w0 = 1 - t; i1 = lo; w1 = t;
      } else if (y > 0.12) {
        i0 = lo; w0 = 1;
      } else {
        const t = smoothstep(0.12, 0.06, y);
        i0 = lo; w0 = 1 - t; i1 = ft; w1 = t;
      }
    }

    const sum = w0 + w1 + w2 || 1;
    idx[i * 4] = i0; idx[i * 4 + 1] = i1; idx[i * 4 + 2] = i2; idx[i * 4 + 3] = 0;
    wgt[i * 4] = w0 / sum; wgt[i * 4 + 1] = w1 / sum; wgt[i * 4 + 2] = w2 / sum; wgt[i * 4 + 3] = 0;
  }

  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wgt, 4));
}

// ---------------- Parametric 3D Anatomical Sculptors ----------------

// 1) Sculpted 3D Curvaceous Female Upper Torso + Voluptuous Bust + Slender Waist
function buildSculptedFeiyueBodyTorso() {
  const segR = 40, segY = 34;
  const yMin = 0.80, yMax = 1.355;
  const geo = new THREE.CylinderGeometry(1, 1, yMax - yMin, segR, segY, true);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i); // -(H/2)..+(H/2)
    const uz = pos.getZ(i);
    const ang = Math.atan2(ux, uz); // 0 = +Z front, +-PI = -Z back, +PI/2 = +X left
    const y = uy + (yMin + yMax) * 0.5;

    // Base feminine hourglass cross-section radii (rx = half-width, rz = half-depth)
    let rx, rz, zShift = 0;
    if (y < 0.94) {
      // Curvy hips & pelvis (y: 0.80..0.94)
      const f = (y - 0.80) / 0.14;
      rx = 0.148 - f * 0.028 + Math.sin(f * Math.PI) * 0.018;
      rz = 0.102 - f * 0.018 + Math.sin(f * Math.PI) * 0.012;
      // Sculpted buttocks curve on back (-Z)
      const backBell = Math.max(0, -Math.cos(ang));
      zShift -= backBell * Math.sin(clamp((y - 0.78) / 0.17, 0, 1) * Math.PI) * 0.032;
    } else if (y < 1.07) {
      // Cinched slender hourglass waist (y: 0.94..1.07)
      const f = (y - 0.94) / 0.13;
      const pinch = Math.sin(f * Math.PI);
      rx = 0.120 - pinch * 0.018 + f * 0.008;
      rz = 0.084 - pinch * 0.010 + f * 0.008;
    } else if (y < 1.28) {
      // Ribcage expanding gently to graceful bare shoulders (y: 1.07..1.28)
      const f = (y - 1.07) / 0.21;
      rx = 0.128 + Math.sin(f * Math.PI * 0.75) * 0.024;
      rz = 0.092 + Math.sin(f * Math.PI * 0.6) * 0.006;
    } else {
      // Graceful shoulder-to-neck collarbone taper (y: 1.28..1.355)
      const f = (y - 1.28) / 0.075;
      rx = 0.146 * (1 - f * 0.62);
      rz = 0.086 * (1 - f * 0.44);
      zShift -= f * 0.018;
    }

    let x = Math.sin(ang) * rx;
    let z = Math.cos(ang) * rz + zShift;

    // Sculpted 3D Bilateral Voluptuous Anime Bust (y: 1.07..1.26, front +Z!)
    if (z > 0.01 && y > 1.05 && y < 1.28) {
      const bxL = (x - 0.064) / 0.070;
      const bxR = (x + 0.064) / 0.070;
      const by  = (y - 1.158) / 0.076;
      const dL = Math.max(0, 1 - (bxL * bxL + by * by));
      const dR = Math.max(0, 1 - (bxR * bxR + by * by));
      const mound = (Math.pow(dL, 1.35) + Math.pow(dR, 1.35));
      // Natural teardrop gravity droop + lush forward projection + subtle cleavage dip at x=0!
      z += mound * 0.068;
      // Subtle lift/drop contour
      const yShift = -mound * 0.010;
      pos.setXYZ(i, x, y + yShift, z);
      continue;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// 2) Off-Shoulder Wrap Kimono Bodice (Hugs sculpted bust with deep graceful V-neckline showing bare shoulders & cleavage!)
function buildOffShoulderKimonoBodice(torsoGeo) {
  const geo = torsoGeo.clone();
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv  = geo.attributes.uv;

  // Clip vertices above the off-shoulder V-wrap neckline by pulling them neatly onto the neckline contour!
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = nrm.getX(i), ny = nrm.getY(i), nz = nrm.getZ(i);
    const ang = Math.atan2(x, z);

    // Off-shoulder neckline curve: drops into alluring V-cleavage at front (ang≈0), wraps gracefully around shoulders (~1.24)
    const frontFactor = Math.pow(Math.max(0, Math.cos(ang)), 1.6);
    const neckLineY = 1.255 - frontFactor * 0.145; // 1.255 on back/shoulders -> 1.110 at center cleavage V!
    const hemY = 0.94;

    if (y > neckLineY) {
      // Collapse cleanly onto neckline border with slight rolled collar thickness!
      const over = clamp((y - neckLineY) / 0.12, 0, 1);
      y = neckLineY;
      const thick = 0.007 + over * 0.004;
      x += nx * thick; z += nz * thick;
    } else if (y < hemY) {
      y = hemY;
      x += nx * 0.005; z += nz * 0.005;
    } else {
      x += nx * 0.008; z += nz * 0.008;
    }
    pos.setXYZ(i, x, y, z);
    uv.setXY(i, (ang / (Math.PI * 2) + 0.5) * 2.0, clamp((y - hemY) / (1.26 - hemY), 0, 1));
  }
  geo.computeVertexNormals();
  return geo;
}

// 3) Ornate Cinched Butterfly Obi Sash (Wraps boldly OUTSIDE kimono bodice & skirt waist!)
function buildButterflyObi() {
  const geo = new THREE.CylinderGeometry(0.146, 0.158, 0.165, 36, 8, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ang = Math.atan2(x, z);
    const f = (y + 0.0825) / 0.165; // 0 bottom -> 1 top
    const pinch = 1 - Math.sin(f * Math.PI) * 0.07;
    x *= pinch;
    z = z * 0.94 * pinch;
    if (Math.cos(ang) < 0) z -= Math.abs(Math.cos(ang)) * 0.010;
    pos.setXYZ(i, x, y + 0.985, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// 4) Curvy Hip-Wrap + Open-Front Split Flowing Peony Kimono Skirt
// Upper hip band wraps cleanly across pelvis, opening smoothly over bare upper thighs!
function buildOpenSlitKimonoSkirt() {
  const slitHalf = 0.42;
  const thetaStart = slitHalf;
  const thetaLen = Math.PI * 2 - slitHalf * 2;
  const segR = 38, segY = 20;
  const h = 0.62; // y: 0.34..0.96
  const geo = new THREE.CylinderGeometry(0.132, 0.255, h, segR, segY, true, thetaStart, thetaLen);
  const pos = geo.attributes.position;
  const uv  = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const f = (h * 0.5 - y) / h; // 0 waist -> 1 bottom hem
    let ang = Math.atan2(x, z);

    // Keep upper pelvis hip-wrap smoothly draped until below f = 0.32, then open gracefully over thighs!
    const slitOpen = smoothstep(0.30, 0.54, f);
    if (slitOpen < 0.99) {
      const sign = ang >= 0 ? 1 : -1;
      const absA = Math.abs(ang);
      const tEdge = smoothstep(slitHalf + 0.48, slitHalf, absA);
      ang = sign * (absA - (1 - slitOpen) * slitHalf * tEdge * 0.98);
    }

    const hipCurve = f < 0.28
      ? (1.00 + Math.sin((f / 0.28) * Math.PI * 0.65) * 0.18)
      : (1.14 + Math.pow((f - 0.28) / 0.72, 1.15) * 0.48);

    const backFactor = Math.max(0, -Math.cos(ang));
    const foldWave = Math.sin(ang * 7.0) * 0.012 * f;
    const rx = (0.132 * hipCurve + foldWave);
    const rz = (0.104 * hipCurve + backFactor * 0.058 * f + foldWave);

    x = Math.sin(ang) * rx;
    z = Math.cos(ang) * rz - backFactor * 0.034 * f;
    const worldY = 0.96 - f * (0.48 + backFactor * 0.20);
    pos.setXYZ(i, x, worldY, z);
    uv.setXY(i, (ang / (Math.PI * 2) + 0.5) * 1.6, 1 - f);
  }
  geo.computeVertexNormals();
  return geo;
}

// 5) Draped Off-Shoulder Furisode Kimono Sleeve (Left or Right!)
function buildFurisodeSleeve(isLeft) {
  const sign = isLeft ? 1 : -1;
  // Cylinder aligned along X axis (shoulder x≈0.14 -> forearm x≈0.44)
  const len = 0.30;
  const geo = new THREE.CylinderGeometry(0.058, 0.095, len, 22, 10, true);
  geo.rotateZ(isLeft ? -Math.PI / 2 : Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) + sign * (0.145 + len * 0.5);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const f = clamp((Math.abs(x) - 0.145) / len, 0, 1); // 0 shoulder -> 1 cuff
    // Graceful hanging furisode sleeve drape hanging downward (-Y) toward the cuff!
    if (y < 0) {
      y *= (1.15 + f * 1.45);
    }
    y += 1.245 - f * 0.015;
    z -= 0.012;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// 6) Extract Skin-Tight Overlay SkinnedMesh directly from Body_00_SKIN's exact leg vertices!
// Used for Sheer Thigh-High Stockings (with Gold Garter) & Sleek Heeled Samurai Boots!
function extractBodyOverlayGeo(bodyMesh, yMin, yMax, offsetNrm, xMaxAbs = 0.22) {
  const srcGeo = bodyMesh.geometry;
  const srcPos = srcGeo.attributes.position;
  const srcNrm = srcGeo.attributes.normal;
  const srcSkinI = srcGeo.attributes.skinIndex;
  const srcSkinW = srcGeo.attributes.skinWeight;
  const srcIdx = srcGeo.index;
  const prim0 = srcGeo.groups && srcGeo.groups[0] ? srcGeo.groups[0] : { start: 0, count: srcIdx.count };

  const vertMap = new Map();
  const outPos = [], outNrm = [], outUv = [], outSI = [], outSW = [], outIdx = [];

  const getOrAdd = (vi) => {
    if (vertMap.has(vi)) return vertMap.get(vi);
    const x = srcPos.getX(vi), y = srcPos.getY(vi), z = srcPos.getZ(vi);
    const nx = srcNrm.getX(vi), ny = srcNrm.getY(vi), nz = srcNrm.getZ(vi);
    const ni = outPos.length / 3;
    outPos.push(x + nx * offsetNrm, y + ny * offsetNrm, z + nz * offsetNrm);
    outNrm.push(nx, ny, nz);
    const ang = Math.atan2(x, z);
    outUv.push(ang / (Math.PI * 2) + 0.5, clamp((y - yMin) / Math.max(0.01, yMax - yMin), 0, 1));
    outSI.push(srcSkinI.getX(vi), srcSkinI.getY(vi), srcSkinI.getZ(vi), srcSkinI.getW(vi));
    outSW.push(srcSkinW.getX(vi), srcSkinW.getY(vi), srcSkinW.getZ(vi), srcSkinW.getW(vi));
    vertMap.set(vi, ni);
    return ni;
  };

  for (let t = prim0.start; t < prim0.start + prim0.count; t += 3) {
    const a = srcIdx.getX(t), b = srcIdx.getX(t + 1), c = srcIdx.getX(t + 2);
    const ya = srcPos.getY(a), yb = srcPos.getY(b), yc = srcPos.getY(c);
    const ym = (ya + yb + yc) / 3;
    const xm = Math.abs((srcPos.getX(a) + srcPos.getX(b) + srcPos.getX(c)) / 3);
    if (ym >= yMin && ym <= yMax && xm <= xMaxAbs) {
      outIdx.push(getOrAdd(a), getOrAdd(b), getOrAdd(c));
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(outNrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(outUv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(outSI, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(outSW, 4));
  g.setIndex(outIdx);
  return g;
}

// 7) 3D Sculpted High Hair Bun + Ornate Gold-Filigree Crimson Butterfly Hairpin + Earrings!
function buildHeadOrnaments(toonGrad) {
  const group = new THREE.Group();
  group.name = 'FeiyueHeadOrnaments3D';

  const hairBunMat = new THREE.MeshToonMaterial({ color: 0x2a0c16, gradientMap: toonGrad });
  const crimMat    = new THREE.MeshStandardMaterial({ color: 0xd61c38, metalness: 0.25, roughness: 0.32, emissive: 0x420612, emissiveIntensity: 0.35 });
  const goldMat    = new THREE.MeshStandardMaterial({ color: 0xf7cf72, metalness: 0.85, roughness: 0.22, emissive: 0x4a2c06, emissiveIntensity: 0.30 });

  // Lush high hair bun perched cleanly at BACK-TOP of crown (normalized head bone: +Y up, -Z back, +X left!)
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.076, 18, 14), hairBunMat);
  bun.scale.set(1.02, 1.12, 0.94);
  bun.position.set(0, 0.225, -0.095);
  group.add(bun);

  // Crimson silk ribbon & gold filigree ring wrapping the bun base
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.010, 8, 22), crimMat);
  ring.rotation.set(Math.PI * 0.42, 0, 0);
  ring.position.set(0, 0.185, -0.082);
  group.add(ring);

  const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.005, 8, 22), goldMat);
  goldRing.rotation.set(Math.PI * 0.42, 0, 0);
  goldRing.position.set(0, 0.194, -0.082);
  group.add(goldRing);

  // Ornate 3D Gold-Filigree Crimson Butterfly Hairpin on right-side crown facing camera in 3/4 view!
  const bfly = new THREE.Group();
  bfly.position.set(-0.074, 0.205, -0.052);
  bfly.rotation.set(0.16, -0.68, 0.24);

  const makeWing = (sx, sy, ox, oy, rz) => {
    const wg = new THREE.Group();
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), crimMat);
    wing.scale.set(sx, sy, 0.18);
    wing.position.set(ox, oy, 0);
    wing.rotation.z = rz;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 6, 16), goldMat);
    rim.scale.set(sx, sy, 0.6);
    rim.position.set(ox, oy, 0.002);
    rim.rotation.z = rz;
    wg.add(wing, rim);
    return wg;
  };
  bfly.add(
    makeWing(1.25, 0.85, -0.034,  0.022,  0.42),
    makeWing(1.25, 0.85,  0.034,  0.022, -0.42),
    makeWing(0.88, 0.72, -0.026, -0.024, -0.35),
    makeWing(0.88, 0.72,  0.026, -0.024,  0.35),
  );
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.005, 0.056, 8), goldMat);
  bfly.add(body);

  // Twin dangling gold-pearl & crimson silk tassels
  const tasselGroup = new THREE.Group();
  tasselGroup.name = 'FeiyueHairTassels';
  for (const [tx, len] of [[-0.016, 0.095], [0.008, 0.075]]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, len, 6), goldMat);
    cord.position.set(tx, -0.025 - len * 0.5, 0);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), goldMat);
    bead.position.set(tx, -0.025 - len, 0);
    const drop = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.034, 8), crimMat);
    drop.rotation.x = Math.PI;
    drop.position.set(tx, -0.042 - len, 0);
    tasselGroup.add(cord, bead, drop);
  }
  bfly.add(tasselGroup);
  group.add(bfly);

  // Twin Red Teardrop Gold Earrings
  for (const sx of [-0.072, 0.072]) {
    const ear = new THREE.Group();
    ear.position.set(sx, 0.068, -0.005);
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 8), goldMat);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), crimMat);
    gem.scale.set(0.8, 1.45, 0.8);
    gem.position.y = -0.016;
    ear.add(stud, gem);
    group.add(ear);
  }

  return { group, tasselGroup };
}

// 8) 3D Front Golden Butterfly Obi Clasp + Sculpted Rear Crimson-Gold Obi Bow
function buildObiAccessories(obiTex) {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf7cf72, metalness: 0.85, roughness: 0.22, emissive: 0x4a2c06, emissiveIntensity: 0.25 });
  const crimMat = new THREE.MeshStandardMaterial({ color: 0xb8162e, metalness: 0.2, roughness: 0.42, map: obiTex });

  // Front Golden Butterfly Obi Clasp (flush on outer front of obi!)
  const clasp = new THREE.Group();
  clasp.position.set(0, 0.015, 0.140);
  for (const [sx, sy, ox, oy, rz] of [
    [1.1, 0.78, -0.026, 0.014, 0.35],
    [1.1, 0.78,  0.026, 0.014, -0.35],
    [0.8, 0.65, -0.020, -0.016, -0.30],
    [0.8, 0.65,  0.020, -0.016,  0.30],
  ]) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), goldMat);
    w.scale.set(sx, sy, 0.22);
    w.position.set(ox, oy, 0);
    w.rotation.z = rz;
    clasp.add(w);
  }
  // Hanging crimson silk waist tassels from clasp
  for (const tx of [-0.014, 0.014]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.085, 6), crimMat);
    cord.position.set(tx, -0.055, 0.004);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.032, 8), crimMat);
    tip.rotation.x = Math.PI;
    tip.position.set(tx, -0.105, 0.004);
    clasp.add(cord, tip);
  }
  group.add(clasp);

  // Voluminous Sculpted 3D Rear Crimson-Gold Obi Bow (帯結び!)
  const bow = new THREE.Group();
  bow.position.set(0, 0.01, -0.144);
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.045), crimMat);
  bow.add(knot);
  for (const sx of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 12), crimMat);
    loop.scale.set(1.15, 0.78, 0.42);
    loop.position.set(sx * 0.075, 0.012, -0.015);
    loop.rotation.set(0.1, sx * 0.35, sx * -0.18);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.014), crimMat);
    tail.position.set(sx * 0.042, -0.095, -0.012);
    tail.rotation.set(0.18, 0, sx * 0.22);
    bow.add(loop, tail);
  }
  group.add(bow);

  return group;
}

// ---------------- Main Entry: Dress Starter VRM Into True 3D Feiyue! ----------------
export function dressStarterVRMAsFeiyue(vrm, model) {
  const { bodyMesh, hairMesh } = findSkeletonAndBodySkin(model);
  if (!bodyMesh) return null;

  const skeleton = bodyMesh.skeleton;
  const toonGrad = createAnimeToonGradient();
  const peonyTex = createPeonySilkTexture();
  const obiTex   = createObiBrocadeTexture();
  const irisTex  = createRubyIrisTexture();
  const hairTex  = createFeiyueHairGradientTexture();

  // 1) Hide baggy white T-shirt, gym shorts & flat sneakers cleanly (make transparent & invisible)!
  const mats = Array.isArray(bodyMesh.material) ? bodyMesh.material : [bodyMesh.material];
  for (const m of mats) {
    if (!m) continue;
    const n = (m.name || '').toLowerCase();
    if (n.includes('top') || n.includes('bottom') || n.includes('shoe')) {
      m.transparent = true;
      m.opacity = 0;
      m.depthWrite = false;
      m.visible = false;
    }
  }

  // 2) Upgrade Eyes to Feiyue's Luminous Ruby-Crimson Gradient Iris & Warm Eyeliner!
  model.traverse((obj) => {
    if (!obj.isMesh) return;
    const ms = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of ms) {
      if (!m) continue;
      const n = (m.name || '').toLowerCase();
      if (n.includes('iris')) {
        m.map = irisTex;
        if (m.color) m.color.setHex(0xffffff);
        if (m.shadeColorFactor) m.shadeColorFactor.setHex(0xb81430);
        m.needsUpdate = true;
      } else if (n.includes('hair')) {
        // Glossy deep obsidian-to-fiery-crimson Feiyue silk hair gradient texture!
        m.map = hairTex;
        if (m.color) m.color.setHex(0xffffff);
        if (m.shadeColorFactor) m.shadeColorFactor.setHex(0x6e0c1e);
        m.needsUpdate = true;
      }
    }
  });

  // 3) Apply Obsidian-to-Crimson Hair Gradient Texture onto SpringBone Hair & Back Hair cleanly!
  if (hairMesh) {
    const hMats = Array.isArray(hairMesh.material) ? hairMesh.material : [hairMesh.material];
    for (const m of hMats) {
      if (!m) continue;
      m.map = hairTex;
      m.vertexColors = false;
      if (m.color) m.color.setHex(0xffffff);
      if (m.shadeColorFactor) m.shadeColorFactor.setHex(0x6e0c1e);
      m.needsUpdate = true;
    }
  }

  // 4) Build Sculpted 3D Feiyue SkinnedMesh Garments & Anatomical Bust/Hips!
  const costumeGroup = new THREE.Group();
  costumeGroup.name = 'FeiyueCostume3D';

  const makeSkinned = (geo, mat, weightMode) => {
    if (weightMode) assignSmoothHumanoidWeights(geo, skeleton, weightMode);
    const sm = new THREE.SkinnedMesh(geo, mat);
    sm.bind(skeleton, bodyMesh.bindMatrix);
    sm.frustumCulled = false;
    costumeGroup.add(sm);
    return sm;
  };

  // Skin-matched warm porcelain material for sculpted bare shoulders, collarbone & voluptuous bust
  const skinMat = new THREE.MeshToonMaterial({ color: 0xfbd3c4, gradientMap: toonGrad });
  const torsoGeo = buildSculptedFeiyueBodyTorso();
  makeSkinned(torsoGeo, skinMat, 'torso');

  // Off-shoulder peony silk kimono bodice
  const kimonoMat = new THREE.MeshToonMaterial({
    map: peonyTex,
    color: 0xffffff,
    gradientMap: toonGrad,
    side: THREE.DoubleSide,
  });
  const bodiceGeo = buildOffShoulderKimonoBodice(torsoGeo);
  makeSkinned(bodiceGeo, kimonoMat, 'torso');

  // Cinched Dark-Crimson & Gold Butterfly Obi Sash
  const obiMat = new THREE.MeshToonMaterial({
    map: obiTex,
    color: 0xffffff,
    gradientMap: toonGrad,
  });
  makeSkinned(buildButterflyObi(), obiMat, 'obi');

  // Open-Front Split Flowing Peony Kimono Skirt (Outer Ivory Peony + Inner Crimson Lining)
  const skirtOuterGeo = buildOpenSlitKimonoSkirt();
  makeSkinned(skirtOuterGeo, kimonoMat, 'skirt');
  const skirtInnerMat = new THREE.MeshToonMaterial({ color: 0x8f0f24, gradientMap: toonGrad, side: THREE.BackSide });
  makeSkinned(skirtOuterGeo.clone(), skirtInnerMat, 'skirt');

  // Draped Off-Shoulder Floral Furisode Sleeves (Left & Right)
  makeSkinned(buildFurisodeSleeve(true),  kimonoMat, 'sleeveL');
  makeSkinned(buildFurisodeSleeve(false), kimonoMat, 'sleeveR');

  // Skin-Tight Sheer Espresso-Crimson Thigh-High Stockings + Gold Lace Garter Band (y: 0.16..0.60)
  const sockCv = document.createElement('canvas');
  sockCv.width = 64; sockCv.height = 256;
  const sc = sockCv.getContext('2d');
  const sg = sc.createLinearGradient(0, 0, 0, 256);
  sg.addColorStop(0, '#ffe48f');    // Top gold lace garter
  sg.addColorStop(0.05, '#a8142a'); // Crimson ribbon band
  sg.addColorStop(0.09, '#ffe48f'); // Lower gold lace edge
  sg.addColorStop(0.11, '#4c1e2a'); // Translucent sheer upper stocking
  sg.addColorStop(0.55, '#2b0e18');
  sg.addColorStop(1, '#1a070e');
  sc.fillStyle = sg;
  sc.fillRect(0, 0, 64, 256);
  const sockTex = new THREE.CanvasTexture(sockCv);
  sockTex.colorSpace = THREE.SRGBColorSpace;
  const sockMat = new THREE.MeshToonMaterial({ map: sockTex, gradientMap: toonGrad });
  const sockGeo = extractBodyOverlayGeo(bodyMesh, 0.15, 0.59, 0.0022, 0.22);
  makeSkinned(sockGeo, sockMat, null);

  // Sleek Dark-Maroon Heeled Samurai Battle Boots with Crimson-Gold Folded Cuff (y: 0.00..0.22)
  const bootCv = document.createElement('canvas');
  bootCv.width = 64; bootCv.height = 256;
  const bc = bootCv.getContext('2d');
  bc.fillStyle = '#260812';
  bc.fillRect(0, 0, 64, 256);
  // Crimson folded cuff + gold trim at top of boot (y near 1 -> canvas top)
  bc.fillStyle = '#b0142c';
  bc.fillRect(0, 0, 64, 46);
  bc.fillStyle = '#f2c86b';
  bc.fillRect(0, 0, 64, 8);
  bc.fillRect(0, 42, 64, 8);
  // Gold ankle crisscross accent
  bc.strokeStyle = '#e8b95a'; bc.lineWidth = 4;
  bc.beginPath();
  bc.moveTo(10, 62); bc.lineTo(54, 118);
  bc.moveTo(54, 62); bc.lineTo(10, 118);
  bc.stroke();
  const bootTex = new THREE.CanvasTexture(bootCv);
  bootTex.colorSpace = THREE.SRGBColorSpace;
  const bootMat = new THREE.MeshStandardMaterial({ map: bootTex, metalness: 0.25, roughness: 0.35 });
  const bootGeo = extractBodyOverlayGeo(bodyMesh, -0.02, 0.22, 0.0048, 0.22);
  makeSkinned(bootGeo, bootMat, null);

  // Add costume SkinnedMeshes to bodyMesh's parent so they share identical world transform
  (bodyMesh.parent || model).add(costumeGroup);

  // 5) Attach 3D High Hair Bun + Gold-Filigree Butterfly Hairpin + Earrings to NORMALIZED Head Bone (+Y up, -Z back)!
  let tasselGroup = null;
  const headBone = vrm.humanoid ? (vrm.humanoid.getNormalizedBoneNode('head') || vrm.humanoid.getRawBoneNode('head')) : null;
  if (headBone) {
    const ornaments = buildHeadOrnaments(toonGrad);
    headBone.add(ornaments.group);
    tasselGroup = ornaments.tasselGroup;
  }

  // 6) Attach 3D Front Golden Butterfly Clasp & Sculpted Rear Obi Bow to NORMALIZED Spine Bone (+Z front, -Z back)!
  const spineBone = vrm.humanoid ? (vrm.humanoid.getNormalizedBoneNode('spine') || vrm.humanoid.getRawBoneNode('spine')) : null;
  if (spineBone) {
    const obiAcc = buildObiAccessories(obiTex);
    spineBone.add(obiAcc);
  }

  return { costumeGroup, tasselGroup };
}
