import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Procedural textures — no external assets are required.
// ---------------------------------------------------------------------------

function rng(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeRobeTexture() {
  return makeTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#182847');
    g.addColorStop(0.45, '#253761');
    g.addColorStop(1, '#0d172c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    const rand = rng(7);
    for (let i = 0; i < 6500; i++) {
      ctx.fillStyle = rand() > 0.85
        ? `rgba(218,181,106,${0.02 + rand() * 0.05})`
        : `rgba(120,155,205,${0.02 + rand() * 0.05})`;
      ctx.fillRect(rand() * s, rand() * s, 1 + rand() * 2, 1 + rand() * 3);
    }
    ctx.strokeStyle = 'rgba(8,14,28,0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < s; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, s);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(214,177,104,0.5)';
    ctx.lineWidth = 1.3;
    for (let col = 0; col < 10; col++) {
      const cx = col * 51.2 + 25.6;
      for (let row = 0; row < 4; row++) {
        const cy = row * 128 + 76;
        ctx.beginPath();
        ctx.moveTo(cx - 13, cy + 14);
        ctx.bezierCurveTo(cx - 21, cy - 6, cx - 4, cy - 22, cx, cy - 4);
        ctx.bezierCurveTo(cx + 4, cy - 22, cx + 21, cy - 6, cx + 13, cy + 14);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy + 7, 3.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    for (const y of [12, s - 16]) {
      ctx.fillStyle = 'rgba(202,165,94,0.36)';
      ctx.fillRect(0, y, s, 2);
      ctx.strokeStyle = 'rgba(224,192,124,0.45)';
      ctx.lineWidth = 1;
      for (let x = 0; x < s; x += 26) {
        ctx.beginPath();
        ctx.moveTo(x, y + 8);
        ctx.lineTo(x + 13, y + 15);
        ctx.lineTo(x + 26, y + 8);
        ctx.stroke();
      }
    }
  });
}

function makeMetalTexture() {
  return makeTexture(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#aeb9c9');
    g.addColorStop(0.5, '#6f7d92');
    g.addColorStop(1, '#4d5a6e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    const rand = rng(19);
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(15,22,34,0.08)';
      ctx.fillRect(rand() * s, rand() * s, 1 + rand() * 7, 1);
    }
    ctx.strokeStyle = 'rgba(27,36,52,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.5, 22 + i * 23, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(217,180,106,0.45)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(s * 0.5 + Math.cos(a) * 68, s * 0.5 + Math.sin(a) * 68, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

function makeCloakTexture() {
  return makeTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#26364e');
    g.addColorStop(0.55, '#18263a');
    g.addColorStop(1, '#0c1524');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    const rand = rng(31);
    for (let i = 0; i < 4800; i++) {
      ctx.fillStyle = rand() > 0.7 ? 'rgba(90,140,170,0.045)' : 'rgba(0,0,0,0.1)';
      ctx.fillRect(rand() * s, rand() * s, 1 + rand() * 3, 2 + rand() * 12);
    }
    ctx.strokeStyle = 'rgba(180,142,82,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, s - 20, s - 20);
    for (let i = 0; i < 8; i++) {
      const x = (i + 0.5) * (s / 8);
      ctx.beginPath();
      ctx.moveTo(x, s - 24);
      ctx.bezierCurveTo(x - 14, s - 68, x + 16, s - 110, x, s - 150);
      ctx.stroke();
    }
  });
}

function makeWoodTexture() {
  return makeTexture(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#432e20');
    g.addColorStop(0.5, '#785334');
    g.addColorStop(1, '#38261a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    const rand = rng(43);
    for (let i = 0; i < 130; i++) {
      const x = rand() * s;
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(20,13,8,0.2)' : 'rgba(210,170,120,0.12)';
      ctx.lineWidth = 0.6 + rand() * 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let y = 0; y <= s; y += 24) ctx.lineTo(x + Math.sin(y * 0.05 + i) * 5, y);
      ctx.stroke();
    }
  });
}

const TEX = {
  robe: makeRobeTexture(),
  metal: makeMetalTexture(),
  cloak: makeCloakTexture(),
  wood: makeWoodTexture(),
};

const MAT = {
  robe: new THREE.MeshStandardMaterial({
    map: TEX.robe, color: '#eef2ff', roughness: 0.88, metalness: 0.05, side: THREE.DoubleSide,
  }),
  robeDark: new THREE.MeshStandardMaterial({
    map: TEX.robe, color: '#8492bd', roughness: 0.94, side: THREE.DoubleSide,
  }),
  teal: new THREE.MeshStandardMaterial({
    map: TEX.robe, color: '#4f9fa8', roughness: 0.9, side: THREE.DoubleSide,
  }),
  cloak: new THREE.MeshStandardMaterial({
    map: TEX.cloak, color: '#ccd6e8', roughness: 0.97, side: THREE.DoubleSide,
  }),
  cloakLining: new THREE.MeshStandardMaterial({ color: '#5f2b39', roughness: 0.96, side: THREE.DoubleSide }),
  gold: new THREE.MeshStandardMaterial({
    color: '#cda65f', metalness: 0.7, roughness: 0.36, emissive: '#593a13', emissiveIntensity: 0.18,
  }),
  steel: new THREE.MeshStandardMaterial({
    map: TEX.metal, color: '#d6deec', metalness: 0.76, roughness: 0.36,
  }),
  steelDark: new THREE.MeshStandardMaterial({ color: '#354154', metalness: 0.66, roughness: 0.48 }),
  leather: new THREE.MeshStandardMaterial({ color: '#453126', roughness: 0.9 }),
  wood: new THREE.MeshStandardMaterial({ map: TEX.wood, color: '#dbc7a9', roughness: 0.9 }),
  shadow: new THREE.MeshStandardMaterial({ color: '#060a11', roughness: 1 }),
  glow: new THREE.MeshStandardMaterial({
    color: '#8fd8f5', emissive: '#2da9ee', emissiveIntensity: 0.82, roughness: 0.22, metalness: 0.08,
  }),
  glowCore: new THREE.MeshBasicMaterial({ color: '#e2faff' }),
  glowSoft: new THREE.MeshBasicMaterial({
    color: '#6fd6ff', transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false,
  }),
};

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

function addFolds(geo, amount = 0.08, freq = 10) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = p.getY(i);
    const a = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const fold = (
      Math.sin(a * freq + y * 0.8) + 0.4 * Math.sin(a * (freq + 5) - y * 1.3)
    ) * amount * Math.min(1, r / 0.6);
    p.setX(i, x + Math.cos(a) * fold);
    p.setZ(i, z + Math.sin(a) * fold);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function tube(points, radius, mat, tubular = 28) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, tubular, radius, 6, false), mat);
}

function makeCapeGeometry(width, height) {
  const geo = new THREE.PlaneGeometry(width, height, 16, 14);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const u = x / width + 0.5;
    const v = y / height + 0.5;
    // Narrow at the shoulders, wide and ragged at the hem.
    p.setX(i, x * (0.58 + 0.42 * (1 - v)));
    let ny = y;
    if (v < 0.22) {
      ny += (Math.sin(u * 21) * 0.5 + Math.sin(u * 39 + 1.2) * 0.28) * 0.3 * ((0.22 - v) / 0.22);
    }
    p.setY(i, ny);
    p.setZ(i, -0.14 * Math.pow(1 - v, 2) - 0.08 * Math.abs(x) + Math.sin(u * Math.PI * 6) * 0.055 * (1 - v));
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------------------------------------------------------------------------
// Character
// ---------------------------------------------------------------------------

export function createSummoner() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // --- Slim layered robe and front panel ----------------------------------
  const robeProfile = [
    [0.98, 0.28], [0.93, 0.5], [0.84, 0.88], [0.74, 1.26],
    [0.66, 1.66], [0.59, 2.02], [0.53, 2.36], [0.48, 2.62],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const robe = new THREE.Mesh(addFolds(new THREE.LatheGeometry(robeProfile, 32), 0.075, 11), MAT.robe);
  robe.castShadow = true;
  body.add(robe);

  const underProfile = [
    [0.84, 0.25], [0.77, 0.7], [0.68, 1.3], [0.59, 1.92], [0.51, 2.5],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const underRobe = new THREE.Mesh(addFolds(new THREE.LatheGeometry(underProfile, 26), 0.055, 9), MAT.teal);
  body.add(underRobe);

  const panelGeo = new THREE.PlaneGeometry(0.98, 2.05, 8, 10);
  const pp = panelGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i);
    const y = pp.getY(i);
    pp.setZ(i, 0.09 * Math.cos(x * 2.8) + 0.035 * Math.sin(y * 2.4));
  }
  panelGeo.computeVertexNormals();
  const panel = new THREE.Mesh(panelGeo, MAT.robe);
  panel.position.set(0, 1.28, 0.72);
  panel.castShadow = true;
  body.add(panel);
  for (const side of [-1, 1]) {
    body.add(tube([
      [side * 0.49, 0.32, 0.74], [side * 0.48, 0.95, 0.79],
      [side * 0.46, 1.55, 0.77], [side * 0.42, 2.25, 0.66],
    ], 0.028, MAT.gold));
  }
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 8, 36), MAT.gold);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.3;
  body.add(hem);

  // --- Torso, collar and chest ornament -----------------------------------
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.72, 20, 1, true), MAT.robe);
  chest.position.y = 2.55;
  chest.castShadow = true;
  body.add(chest);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.34, 20, 1, true), MAT.robeDark);
  collar.position.y = 2.96;
  body.add(collar);
  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.042, 6, 24), MAT.gold);
  collarTrim.rotation.x = Math.PI / 2;
  collarTrim.position.y = 3.11;
  body.add(collarTrim);

  for (const side of [-1, 1]) {
    body.add(tube([
      [side * 0.5, 2.98, 0.24], [side * 0.32, 2.78, 0.52], [0, 2.53, 0.61],
    ], 0.042, MAT.gold));
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.04), MAT.leather);
    strap.position.set(side * 0.24, 2.58, 0.57);
    strap.rotation.z = side * 0.62;
    body.add(strap);
  }
  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), MAT.glow);
  chestGem.position.set(0, 2.54, 0.63);
  body.add(chestGem);
  const chestGemGlow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), MAT.glowSoft);
  chestGemGlow.position.copy(chestGem.position);
  body.add(chestGemGlow);

  // --- Belt, pouches, chains and hanging charms ---------------------------
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.29, 24), MAT.steelDark);
  belt.position.y = 1.82;
  body.add(belt);
  for (const y of [1.68, 1.96]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.034, 6, 28), MAT.gold);
    t.rotation.x = Math.PI / 2;
    t.position.y = y;
    body.add(t);
  }
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.4, 0.13), MAT.gold);
  buckle.position.set(0, 1.82, 0.7);
  body.add(buckle);
  const buckleRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 18), MAT.steelDark);
  buckleRing.position.set(0, 1.82, 0.78);
  body.add(buckleRing);
  const buckleGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), MAT.glow);
  buckleGem.position.set(0, 1.82, 0.8);
  body.add(buckleGem);

  const danglers = [];
  for (const side of [-1, 1]) {
    const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8), MAT.leather);
    pouch.scale.set(1, 0.8, 0.55);
    pouch.position.set(side * 0.5, 1.5, 0.54);
    body.add(pouch);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.08), MAT.steelDark);
    flap.position.set(side * 0.5, 1.62, 0.66);
    body.add(flap);
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), MAT.gold);
    stud.position.set(side * 0.5, 1.6, 0.71);
    body.add(stud);

    body.add(tube([
      [side * 0.63, 1.76, 0.42], [side * 0.68, 1.4, 0.52],
      [side * 0.6, 1.08, 0.58], [side * 0.52, 0.92, 0.6],
    ], 0.022, MAT.gold, 22));
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), MAT.glow);
    gem.position.set(side * 0.52, 0.92, 0.6);
    body.add(gem);
    danglers.push(gem);
  }
  for (let i = 0; i < 3; i++) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), i === 1 ? MAT.glow : MAT.gold);
    gem.position.set(-0.13 + i * 0.13, 1.35 - (i % 2) * 0.1, 0.68);
    body.add(gem);
    danglers.push(gem);
  }

  // --- Hood, face void, subtle glowing eyes --------------------------------
  const hood = new THREE.Group();
  hood.position.y = 3.2;
  body.add(hood);

  const hoodOuter = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 12), MAT.robe);
  hoodOuter.scale.set(1.04, 1.1, 1.02);
  hoodOuter.castShadow = true;
  hood.add(hoodOuter);
  const hoodPeak = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.95, 10), MAT.robeDark);
  hoodPeak.position.set(0, 0.5, -0.2);
  hoodPeak.rotation.x = -0.28;
  hoodPeak.castShadow = true;
  hood.add(hoodPeak);
  for (const side of [-1, 1]) {
    const flap = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8), MAT.robeDark);
    flap.scale.set(0.5, 1.45, 0.6);
    flap.position.set(side * 0.44, -0.16, 0.24);
    flap.rotation.z = side * 0.14;
    hood.add(flap);
  }

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), MAT.shadow);
  face.scale.set(1, 1.06, 0.62);
  face.position.z = 0.22;
  hood.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.028, 8, 24), MAT.steelDark);
  rim.position.set(0, 0.01, 0.36);
  rim.rotation.x = -0.08;
  hood.add(rim);
  const rimInner = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.014, 6, 24), MAT.gold);
  rimInner.position.set(0, 0.01, 0.38);
  hood.add(rimInner);

  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), MAT.steelDark);
  mask.scale.set(1, 0.55, 0.5);
  mask.position.set(0, -0.18, 0.39);
  hood.add(mask);
  const maskTrim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 16, Math.PI), MAT.gold);
  maskTrim.position.set(0, -0.1, 0.43);
  hood.add(maskTrim);

  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), MAT.glow);
    eye.scale.set(1.35, 0.5, 0.35);
    eye.position.set(side * 0.14, 0.06, 0.43);
    hood.add(eye);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 8, 6),
      MAT.glowSoft.clone()
    );
    halo.scale.set(1.5, 0.7, 0.4);
    halo.position.copy(eye.position);
    hood.add(halo);
    eyes.push(halo);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.06), MAT.steelDark);
    brow.position.set(side * 0.14, 0.15, 0.42);
    brow.rotation.z = side * -0.16;
    hood.add(brow);
  }
  const foreheadGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), MAT.glow);
  foreheadGem.position.set(0, 0.31, 0.42);
  hood.add(foreheadGem);

  // --- Angular shoulder armour --------------------------------------------
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 0.34, 8), MAT.steel);
    shoulder.position.set(side * 0.72, 2.84, 0);
    shoulder.rotation.z = side * Math.PI / 2;
    shoulder.scale.set(1, 1, 0.85);
    shoulder.castShadow = true;
    body.add(shoulder);

    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), MAT.steel);
    upper.scale.set(1.1, 0.5, 0.9);
    upper.position.set(side * 0.8, 3.0, 0);
    body.add(upper);

    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 12), MAT.gold);
    medallion.rotation.z = Math.PI / 2;
    medallion.position.set(side * 1.0, 2.86, 0.07);
    body.add(medallion);
    const medallionCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), MAT.glow);
    medallionCore.position.set(side * 1.05, 2.86, 0.07);
    body.add(medallionCore);

    for (let i = 0; i < 3; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.085 - i * 0.014, 0.34 - i * 0.05, 5), MAT.gold);
      spike.position.set(side * (0.58 + i * 0.15), 3.08 - i * 0.05, 0);
      spike.rotation.z = side * -0.34;
      body.add(spike);
    }
    for (let i = 0; i < 3; i++) {
      const scale = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), MAT.steelDark);
      scale.scale.set(1.2, 0.42, 0.8);
      scale.position.set(side * (0.56 + i * 0.14), 2.64, 0.22 - i * 0.2);
      body.add(scale);
    }
  }

  // --- Sleeves, bracers and hands -----------------------------------------
  const arms = [];
  let palmOrb;
  const palmMotes = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.72, 2.63, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.31, 1.25, 12), MAT.robe);
    sleeve.position.y = -0.62;
    sleeve.rotation.z = side * 0.14;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.26, 0.48, 10), MAT.steelDark);
    bracer.position.set(side * 0.07, -0.94, 0.02);
    pivot.add(bracer);
    const bracerRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.034, 6, 16), MAT.gold);
    bracerRing.rotation.x = Math.PI / 2;
    bracerRing.position.set(side * 0.07, -0.72, 0.02);
    pivot.add(bracerRing);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.leather);
    hand.position.set(side * 0.1, -1.3, 0.08);
    pivot.add(hand);
    body.add(pivot);
    arms.push(pivot);

    if (side === -1) {
      palmOrb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), MAT.glow);
      palmOrb.position.set(-0.1, -1.48, 0.16);
      pivot.add(palmOrb);
      const palmRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 5, 18), MAT.glowSoft);
      palmRing.position.copy(palmOrb.position);
      palmRing.rotation.x = Math.PI / 2;
      pivot.add(palmRing);
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.045, 0), MAT.glow);
        pivot.add(m);
        palmMotes.push({ mesh: m, ring: palmRing, index: i });
      }
    }
  }

  // --- Legs and armoured boots --------------------------------------------
  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.28, 0.78, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.86, 10), MAT.robeDark);
    leg.position.y = -0.42;
    leg.castShadow = true;
    pivot.add(leg);
    const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.46, 8), MAT.steelDark);
    greave.position.y = -0.64;
    pivot.add(greave);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.62), MAT.steelDark);
    boot.position.set(0, -0.72, 0.13);
    boot.castShadow = true;
    pivot.add(boot);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), MAT.steel);
    toe.scale.set(1, 0.55, 1.35);
    toe.position.set(0, -0.74, 0.36);
    pivot.add(toe);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.03, 5, 14), MAT.gold);
    strap.rotation.x = Math.PI / 2;
    strap.position.y = -0.56;
    pivot.add(strap);
    body.add(pivot);
    legs.push(pivot);
  }

  // --- Tattered layered cloak ---------------------------------------------
  const capes = [];
  const capeGroup = new THREE.Group();
  capeGroup.position.set(0, 2.72, -0.82);
  body.add(capeGroup);
  const capeGeo = makeCapeGeometry(2.15, 2.5);
  const capeBase = capeGeo.attributes.position.array.slice();
  const cape = new THREE.Mesh(capeGeo, MAT.cloak);
  cape.name = 'cape';
  cape.position.y = -1.25;
  cape.castShadow = true;
  capeGroup.add(cape);
  capes.push({ geo: capeGeo, base: capeBase, offset: 0 });

  const liningGeo = makeCapeGeometry(1.98, 2.38);
  const liningBase = liningGeo.attributes.position.array.slice();
  const lining = new THREE.Mesh(liningGeo, MAT.cloakLining);
  lining.name = 'capeLining';
  lining.position.set(0, -1.19, 0.06);
  capeGroup.add(lining);
  capes.push({ geo: liningGeo, base: liningBase, offset: 0.5 });

  capeGroup.add(tube([
    [-0.92, 0.02, 0.1], [-0.48, 0.1, 0.16], [0, 0.14, 0.18],
    [0.48, 0.1, 0.16], [0.92, 0.02, 0.1],
  ], 0.055, MAT.gold, 24));
  const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), MAT.glow);
  clasp.position.set(0, 0.14, 0.22);
  capeGroup.add(clasp);

  // --- Carved staff and floating crystal ----------------------------------
  const staff = new THREE.Group();
  staff.position.set(0.98, 0.72, 0.2);
  staff.rotation.z = -0.11;
  body.add(staff);

  const shaftProfile = [
    [0.11, 0], [0.1, 0.3], [0.13, 0.75], [0.1, 1.25],
    [0.13, 1.8], [0.1, 2.35], [0.14, 2.8], [0.16, 3.0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const shaft = new THREE.Mesh(new THREE.LatheGeometry(shaftProfile, 12), MAT.wood);
  shaft.castShadow = true;
  staff.add(shaft);
  const vinePoints = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = t * Math.PI * 6;
    vinePoints.push([Math.cos(a) * 0.145, 0.25 + t * 2.5, Math.sin(a) * 0.145]);
  }
  staff.add(tube(vinePoints, 0.02, MAT.gold, 70));
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.45, 10), MAT.leather);
  grip.position.y = 0.32;
  staff.add(grip);

  const head = new THREE.Group();
  head.position.y = 3.05;
  staff.add(head);
  const headBase = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.25, 0.26, 10), MAT.steel);
  head.add(headBase);
  const headRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 18), MAT.gold);
  headRing.rotation.x = Math.PI / 2;
  headRing.position.y = 0.13;
  head.add(headRing);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.72, 6), MAT.gold);
    claw.position.set(Math.sin(a) * 0.36, 0.42, Math.cos(a) * 0.36);
    claw.rotation.set(Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42);
    head.add(claw);
  }
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), MAT.glow);
  crystal.scale.set(0.82, 1.35, 0.82);
  crystal.position.y = 0.76;
  head.add(crystal);
  const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), MAT.glowCore);
  crystalCore.scale.set(0.7, 1.4, 0.7);
  crystalCore.position.y = 0.76;
  head.add(crystalCore);
  const crystalGlow = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8), MAT.glowSoft);
  crystalGlow.position.y = 0.76;
  head.add(crystalGlow);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.024, 6, 28), MAT.glowSoft);
  ringA.rotation.x = Math.PI / 2.3;
  ringA.position.y = 0.76;
  head.add(ringA);
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(0.44, 0.018, 6, 24),
    new THREE.MeshBasicMaterial({ color: '#c8f4ff', transparent: true, opacity: 0.45 })
  );
  ringB.rotation.y = Math.PI / 3;
  ringB.position.y = 0.76;
  head.add(ringB);

  const motes = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05, 0), MAT.glow);
    head.add(m);
    motes.push(m);
  }
  const staffLight = new THREE.PointLight('#63d4ff', 0.85, 18, 2);
  staffLight.position.y = 0.76;
  head.add(staffLight);

  // Grounding contact shadow.
  const contact = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 28),
    new THREE.MeshBasicMaterial({ color: '#04080d', transparent: true, opacity: 0.34, depthWrite: false })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.05;
  root.add(contact);

  let phase = 0;

  return {
    group: root,
    height: 4.4,
    update(dt, moveAmount, sprinting) {
      phase += dt * (sprinting ? 13 : 8.5) * Math.max(moveAmount, 0.12);
      const swing = Math.sin(phase) * 0.66 * moveAmount;
      legs[0].rotation.x = swing;
      legs[1].rotation.x = -swing;
      arms[0].rotation.x = -swing * 0.5;
      arms[1].rotation.x = swing * 0.38;
      body.position.y = Math.abs(Math.sin(phase)) * 0.09 * moveAmount;
      body.rotation.z = Math.sin(phase) * 0.022 * moveAmount;
      hood.rotation.z = Math.sin(phase * 0.5) * 0.016;
      staff.rotation.z = -0.11 + Math.sin(phase) * 0.035 * moveAmount;

      for (const c of capes) {
        const p = c.geo.attributes.position.array;
        for (let i = 0; i < p.length; i += 3) {
          const bx = c.base[i];
          const by = c.base[i + 1];
          const influence = Math.max(0, (-by + 1.25) / 2.5);
          p[i + 2] = c.base[i + 2]
            + Math.sin(phase * 0.8 + by * 1.0 + bx * 0.8 + c.offset) * 0.3 * influence
            - moveAmount * 0.42 * influence;
          p[i] = bx + Math.sin(phase * 0.6 + by * 0.75 + c.offset) * 0.05 * influence;
        }
        c.geo.attributes.position.needsUpdate = true;
        c.geo.computeVertexNormals();
      }
      capeGroup.rotation.x = -0.05 - moveAmount * 0.14;

      danglers.forEach((d, i) => {
        d.rotation.y += dt * (0.6 + i * 0.13);
        d.position.y += Math.sin(phase * 0.7 + i) * dt * 0.018;
      });
      chestGem.rotation.y += dt * 0.7;
      foreheadGem.rotation.y -= dt * 0.5;
      eyes.forEach((e, i) => { e.material.opacity = 0.14 + Math.sin(phase * 0.5 + i) * 0.04; });

      palmOrb.scale.setScalar(1 + Math.sin(phase * 1.3) * 0.12);
      palmMotes.forEach(({ mesh, ring, index }) => {
        const a = phase * 1.1 + (index / 3) * Math.PI * 2;
        mesh.position.set(Math.cos(a) * 0.24, -1.48 + Math.sin(a * 1.3) * 0.1, 0.16 + Math.sin(a) * 0.13);
        mesh.rotation.set(phase + index, phase * 0.7, 0);
        ring.rotation.z += dt * 0.9;
      });

      crystal.rotation.y += dt * 1.1;
      crystalCore.rotation.y -= dt * 0.8;
      crystal.position.y = 0.76 + Math.sin(phase * 0.8) * 0.05;
      crystalCore.position.y = crystal.position.y;
      crystalGlow.position.y = crystal.position.y;
      ringA.rotation.z += dt * 0.8;
      ringB.rotation.x += dt * 0.6;
      staffLight.intensity = 0.8 + Math.sin(phase * 1.4) * 0.2;
      motes.forEach((m, i) => {
        const a = phase * 0.65 + (i / motes.length) * Math.PI * 2;
        m.position.set(
          Math.cos(a) * 0.52,
          0.76 + Math.sin(phase + i * 1.1) * 0.3,
          Math.sin(a) * 0.52
        );
        m.rotation.set(phase + i, phase * 0.6, 0);
      });
      contact.material.opacity = 0.34 - body.position.y * 0.5;
    },
  };
}
