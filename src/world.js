import * as THREE from 'three';

const MAP = 280;
const HALF = MAP / 2;

const BLUE = new THREE.Color('#4aa6d8');
const RED = new THREE.Color('#df6268');
const STONE = new THREE.Color('#9a9a8d');

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvasTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeGroundDetailTexture() {
  const rand = rng(101);
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#d2d8c6';
    ctx.fillRect(0, 0, s, s);
    // Fine per-pixel grain, kept near-white so vertex colours drive the biome tint.
    const img = ctx.getImageData(0, 0, s, s);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (rand() - 0.5) * 34;
      img.data[i] = Math.max(0, Math.min(255, img.data[i] + v));
      img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + v));
      img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + v * 0.8));
    }
    ctx.putImageData(img, 0, 0);
    // Dirt patches.
    for (let i = 0; i < 70; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const r = 8 + rand() * 34;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(126,110,82,${0.09 + rand() * 0.13})`);
      g.addColorStop(1, 'rgba(126,110,82,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Grass blades and small stones.
    for (let i = 0; i < 9000; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const len = 1.5 + rand() * 4.5;
      ctx.strokeStyle = rand() > 0.5
        ? `rgba(74,104,66,${0.08 + rand() * 0.18})`
        : `rgba(176,190,150,${0.08 + rand() * 0.16})`;
      ctx.lineWidth = 0.6 + rand() * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 2.5, y - len);
      ctx.stroke();
    }
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(90,88,76,${0.12 + rand() * 0.22})`;
      ctx.beginPath();
      ctx.arc(rand() * s, rand() * s, 0.5 + rand() * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function makeLaneTexture() {
  const rand = rng(7);
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#9c8f70';
    ctx.fillRect(0, 0, s, s);
    // Irregular worn paving stones.
    const cell = 34;
    for (let y = -cell; y < s + cell; y += cell) {
      for (let x = -cell; x < s + cell; x += cell) {
        const ox = (rand() - 0.5) * 9;
        const oy = (rand() - 0.5) * 9;
        const w = cell * (0.72 + rand() * 0.24);
        const h = cell * (0.6 + rand() * 0.26);
        const shade = 0.78 + rand() * 0.34;
        ctx.fillStyle = `rgba(${Math.round(176 * shade)},${Math.round(163 * shade)},${Math.round(132 * shade)},0.82)`;
        ctx.beginPath();
        ctx.moveTo(x + ox + rand() * 4, y + oy + rand() * 4);
        ctx.lineTo(x + ox + w - rand() * 4, y + oy + rand() * 3);
        ctx.lineTo(x + ox + w - rand() * 5, y + oy + h - rand() * 5);
        ctx.lineTo(x + ox + rand() * 5, y + oy + h - rand() * 3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(58,54,43,0.24)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
    // Worn tracks running along the lane.
    for (const cx of [s * 0.3, s * 0.7]) {
      const g = ctx.createLinearGradient(cx - 34, 0, cx + 34, 0);
      g.addColorStop(0, 'rgba(70,64,48,0)');
      g.addColorStop(0.5, 'rgba(70,64,48,0.16)');
      g.addColorStop(1, 'rgba(70,64,48,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 34, 0, 68, s);
    }
    for (let i = 0; i < 7000; i++) {
      ctx.fillStyle = rand() > 0.5
        ? `rgba(232,218,182,${0.04 + rand() * 0.14})`
        : `rgba(48,44,36,${0.04 + rand() * 0.15})`;
      ctx.beginPath();
      ctx.arc(rand() * s, rand() * s, 0.4 + rand() * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 28; i++) {
      ctx.strokeStyle = `rgba(52,48,38,${0.12 + rand() * 0.18})`;
      ctx.lineWidth = 0.7 + rand();
      ctx.beginPath();
      let x = rand() * s;
      let y = rand() * s;
      ctx.moveTo(x, y);
      for (let j = 0; j < 5; j++) {
        x += (rand() - 0.5) * 26;
        y += (rand() - 0.5) * 26;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
}

function makeRiverTexture() {
  const rand = rng(19);
  return canvasTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#0d3442');
    g.addColorStop(0.25, '#1b5a69');
    g.addColorStop(0.5, '#2a7d88');
    g.addColorStop(0.75, '#1b5a69');
    g.addColorStop(1, '#0d3442');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    // Caustic-like interwoven ripples.
    for (let i = 0; i < 420; i++) {
      const y = rand() * s;
      const x = rand() * s;
      const w = 16 + rand() * 120;
      ctx.strokeStyle = rand() > 0.65
        ? `rgba(198,248,238,${0.04 + rand() * 0.16})`
        : `rgba(18,72,86,${0.05 + rand() * 0.16})`;
      ctx.lineWidth = 0.6 + rand() * 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + w * 0.3, y - 7, x + w * 0.7, y + 7, x + w, y);
      ctx.stroke();
    }
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = `rgba(219,255,249,${0.04 + rand() * 0.18})`;
      ctx.fillRect(rand() * s, rand() * s, 0.8 + rand() * 2.6, 10 + rand() * 52);
    }
  });
}

function makeWaterNormalTexture() {
  return canvasTexture(256, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const i = (y * s + x) * 4;
        const nx = Math.sin(x * 0.14 + Math.sin(y * 0.05) * 1.8) * 0.55
          + Math.sin(x * 0.31 - y * 0.07) * 0.18;
        const ny = Math.cos(y * 0.12 + Math.sin(x * 0.06) * 1.6) * 0.5
          + Math.cos(y * 0.27 + x * 0.05) * 0.2;
        img.data[i] = Math.round((nx * 0.5 + 0.5) * 255);
        img.data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        img.data[i + 2] = 255;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  });
}

function curveFrom(points) {
  return new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.35
  );
}

const midCurve = curveFrom([[-110, -110], [-66, -66], [-30, -30], [0, 0], [30, 30], [66, 66], [110, 110]]);
const topCurve = curveFrom([[-110, -110], [-107, -52], [-110, 10], [-101, 74], [-62, 105], [10, 108], [110, 110]]);
const botCurve = curveFrom([[-110, -110], [-52, -107], [10, -110], [74, -101], [105, -62], [108, 10], [110, 110]]);
const riverCurve = curveFrom([
  [-112, 108], [-92, 88], [-74, 64], [-58, 40], [-34, 20], [-10, 4],
  [14, -10], [40, -30], [64, -52], [86, -80], [112, -110],
]);
const lanes = [midCurve, topCurve, botCurve];

const laneSamples = lanes.map((c) => c.getSpacedPoints(90));
const riverSamples = riverCurve.getSpacedPoints(110);

function minDistSq(x, z, samples) {
  let best = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const dx = x - samples[i].x;
    const dz = z - samples[i].z;
    const d = dx * dx + dz * dz;
    if (d < best) best = d;
  }
  return best;
}

function laneDist(x, z) {
  let best = Infinity;
  for (let i = 0; i < laneSamples.length; i++) {
    const d = minDistSq(x, z, laneSamples[i]);
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

function riverDist(x, z) {
  return Math.sqrt(minDistSq(x, z, riverSamples));
}

function terrainNoise(x, z) {
  return (
    Math.sin(x * 0.041) * Math.cos(z * 0.036) * 2.6 +
    Math.sin(x * 0.105 + z * 0.072) * 0.95 +
    Math.cos(z * 0.087 - x * 0.048) * 0.7
  );
}

function heightAt(x, z) {
  const n = terrainNoise(x, z);
  if (laneDist(x, z) < 10) return n * 0.12;
  if (riverDist(x, z) < 15) return -0.75 + n * 0.08;
  if (Math.hypot(x + 110, z + 110) < 32 || Math.hypot(x - 110, z - 110) < 32) return 0.15;
  return n;
}

function makeRibbon(curve, width, yOffset, material, repeatScale = 12, lateral = 0) {
  const n = 180;
  const positions = [];
  const uvs = [];
  const indices = [];
  const length = curve.getLength();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    const px = -tan.z;
    const pz = tan.x;
    const taper = 0.92 + 0.08 * Math.sin(t * Math.PI);
    const w = width * taper * 0.5;
    const y = heightAt(p.x + px * lateral, p.z + pz * lateral) + yOffset;
    positions.push(p.x + px * (lateral + w), y, p.z + pz * (lateral + w));
    positions.push(p.x + px * (lateral - w), y, p.z + pz * (lateral - w));
    const v = (t * length) / repeatScale;
    uvs.push(0, v, 1, v);
    if (i < n) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function createTerrain() {
  const geo = new THREE.PlaneGeometry(MAP, MAP, 168, 168);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const grassA = new THREE.Color('#5c8a5a');
  const grassB = new THREE.Color('#3a6046');
  const grassC = new THREE.Color('#779468');
  const riverEdge = new THREE.Color('#3a6c63');
  const blueTint = new THREE.Color('#28546b');
  const redTint = new THREE.Color('#6b353d');
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const n = terrainNoise(x, z);
    pos.setY(i, heightAt(x, z));

    const h = (n + 2.2) / 4.4;
    c.copy(grassB).lerp(grassA, THREE.MathUtils.clamp(h, 0, 1));
    if (n > 0.8) c.lerp(grassC, Math.min((n - 0.8) * 0.4, 0.5));

    const rd = riverDist(x, z);
    if (rd < 24) c.lerp(riverEdge, (24 - rd) / 24 * 0.75);
    const b = Math.hypot(x + 110, z + 110);
    const r = Math.hypot(x - 110, z - 110);
    if (b < 38) c.lerp(blueTint, (38 - b) / 38 * 0.8);
    if (r < 38) c.lerp(redTint, (38 - r) / 38 * 0.8);
    const lane = laneDist(x, z);
    if (lane < 14) c.lerp(new THREE.Color('#6b674e'), (14 - lane) / 14 * 0.4);

    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const detail = makeGroundDetailTexture();
  detail.repeat.set(26, 26);
  const mat = new THREE.MeshStandardMaterial({
    map: detail,
    vertexColors: true,
    roughness: 0.98,
    metalness: 0,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function createSky(scene) {
  const geo = new THREE.SphereGeometry(600, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vWorld = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vWorld;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      void main() {
        vec3 dir = normalize(vWorld);
        float h = dir.y;
        vec3 low = vec3(0.22, 0.20, 0.25);
        vec3 mid = vec3(0.11, 0.14, 0.23);
        vec3 high = vec3(0.025, 0.045, 0.10);
        vec3 col = mix(low, mid, smoothstep(-0.08, 0.32, h));
        col = mix(col, high, smoothstep(0.20, 0.90, h));
        float horizon = pow(max(0.0, 1.0 - abs(h - 0.01) * 5.0), 3.0);
        col += vec3(0.18, 0.09, 0.07) * horizon;

        vec2 cell = floor(vec2(atan(dir.z, dir.x) * 92.0, h * 190.0));
        float star = step(0.9955, hash(cell));
        float twinkle = 0.65 + 0.35 * hash(cell + 17.0);
        col += vec3(0.75, 0.84, 1.0) * star * twinkle * smoothstep(0.06, 0.34, h);

        vec3 moonDir = normalize(vec3(-0.48, 0.46, 0.74));
        float md = dot(dir, moonDir);
        col += vec3(0.95, 0.96, 1.0) * smoothstep(0.9982, 0.9994, md) * 1.7;
        col += vec3(0.36, 0.42, 0.60) * smoothstep(0.965, 0.999, md) * 0.34;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(geo, mat);
  sky.frustumCulled = false;
  scene.add(sky);
  return sky;
}

function makeStoneTexture(seed = 33) {
  const rand = rng(seed);
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#b9b6ab';
    ctx.fillRect(0, 0, s, s);
    const rowH = 32;
    for (let row = 0; row < s / rowH + 1; row++) {
      const offset = row % 2 ? -24 : 0;
      for (let x = offset; x < s + 32; x += 48) {
        const y = row * rowH;
        const shade = 0.82 + rand() * 0.3;
        ctx.fillStyle = `rgba(${Math.round(190 * shade)},${Math.round(186 * shade)},${Math.round(172 * shade)},0.92)`;
        ctx.fillRect(x + 1, y + 1, 46, rowH - 2);
        ctx.strokeStyle = 'rgba(70,70,64,0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, 46, rowH - 2);
      }
    }
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(40,40,36,0.07)';
      ctx.fillRect(rand() * s, rand() * s, 1 + rand() * 2, 1 + rand() * 2);
    }
  });
}

function createTower(team, x, z) {
  const group = new THREE.Group();
  const color = team === 'blue' ? BLUE : RED;
  const stoneTex = makeStoneTexture(team === 'blue' ? 33 : 47);
  stoneTex.repeat.set(4, 3);
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: '#c9c6ba', roughness: 0.92 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#4f5557', roughness: 0.9, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#b99a5e', roughness: 0.5, metalness: 0.55 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: color.clone().lerp(new THREE.Color('#ffffff'), 0.25),
    emissive: color, emissiveIntensity: 1.7, roughness: 0.18, metalness: 0.2,
  });
  const windowMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2, roughness: 0.4 });

  group.position.set(x, heightAt(x, z), z);

  // Stepped plinth.
  for (const [r1, r2, h, y] of [[6.4, 6.8, 0.4, 0.2], [5.6, 6.1, 0.5, 0.65], [4.6, 5.2, 1.3, 1.55]]) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 12), stoneMat);
    step.position.y = y;
    step.castShadow = step.receiveShadow = true;
    group.add(step);
  }

  // Tapered fluted shaft built as a lathe for a smoother silhouette.
  const shaftProfile = [
    new THREE.Vector2(2.55, 0), new THREE.Vector2(2.35, 2.4),
    new THREE.Vector2(2.15, 5.0), new THREE.Vector2(1.98, 7.6),
    new THREE.Vector2(1.82, 10.2), new THREE.Vector2(1.72, 11.4),
  ];
  const shaft = new THREE.Mesh(new THREE.LatheGeometry(shaftProfile, 14), stoneMat);
  shaft.position.y = 1.7;
  shaft.castShadow = true;
  group.add(shaft);

  // Vertical stone ribs and horizontal bands.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 10.4, 0.34), darkMat);
    rib.position.set(Math.sin(a) * 2.16, 6.9, Math.cos(a) * 2.16);
    rib.rotation.y = a;
    rib.castShadow = true;
    group.add(rib);
  }
  for (const h of [3.4, 6.4, 9.4, 11.3]) {
    const r = 2.42 - (h - 3.4) * 0.07;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, 0.42, 14), darkMat);
    band.position.y = h;
    band.castShadow = true;
    group.add(band);
  }

  // Arched glowing windows.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.9, 0.24), darkMat);
    frame.position.set(Math.sin(a) * 2.1, 5.2, Math.cos(a) * 2.1);
    frame.rotation.y = a;
    group.add(frame);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 6, 12, Math.PI), darkMat);
    arch.position.set(Math.sin(a) * 2.1, 6.15, Math.cos(a) * 2.1);
    arch.rotation.y = a;
    group.add(arch);
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.5, 0.1), windowMat);
    light.position.set(Math.sin(a) * 2.22, 5.15, Math.cos(a) * 2.22);
    light.rotation.y = a;
    group.add(light);
  }

  const runeBand = new THREE.Mesh(
    new THREE.TorusGeometry(2.0, 0.09, 6, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 })
  );
  runeBand.rotation.x = Math.PI / 2;
  runeBand.position.y = 8.1;
  group.add(runeBand);
  const runes = [];
  for (let i = 0; i < 6; i++) {
    const r = new THREE.Mesh(new THREE.TetrahedronGeometry(0.2, 0), windowMat);
    group.add(r);
    runes.push(r);
  }

  // Crenellated crown and braziers.
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 2.3, 1.0, 14), stoneMat);
  crown.position.y = 13.0;
  crown.castShadow = true;
  group.add(crown);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.9), stoneMat);
    merlon.position.set(Math.sin(a) * 2.55, 14.0, Math.cos(a) * 2.55);
    merlon.rotation.y = a;
    merlon.castShadow = true;
    group.add(merlon);
  }
  for (const side of [-1, 1]) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.3, 0.5, 8), trimMat);
    bowl.position.set(side * 2.5, 14.2, 0);
    group.add(bowl);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.9, 6), windowMat);
    flame.position.set(side * 2.5, 14.85, 0);
    group.add(flame);
  }

  // Floating crystal with concentric halos.
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), glowMat);
  orb.scale.set(0.9, 1.25, 0.9);
  orb.position.y = 15.7;
  group.add(orb);
  const orbCore = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
  orbCore.position.y = 15.7;
  group.add(orbCore);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.11, 8, 36), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.65 }));
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 15.7;
  group.add(halo);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.06, 6, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4 }));
  halo2.rotation.x = Math.PI / 2.6;
  halo2.position.y = 15.7;
  group.add(halo2);

  // Team banner on a finial pole.
  const flagCanvas = document.createElement('canvas');
  flagCanvas.width = 96;
  flagCanvas.height = 144;
  const fctx = flagCanvas.getContext('2d');
  fctx.fillStyle = team === 'blue' ? '#2b6794' : '#923a42';
  fctx.fillRect(0, 0, 96, 144);
  fctx.strokeStyle = 'rgba(238,222,182,0.9)';
  fctx.lineWidth = 4;
  fctx.beginPath();
  fctx.moveTo(48, 28); fctx.lineTo(72, 72); fctx.lineTo(48, 116); fctx.lineTo(24, 72);
  fctx.closePath(); fctx.stroke();
  fctx.lineWidth = 2;
  fctx.beginPath(); fctx.moveTo(48, 44); fctx.lineTo(60, 72); fctx.lineTo(48, 100); fctx.lineTo(36, 72);
  fctx.closePath(); fctx.stroke();
  const flagTex = new THREE.CanvasTexture(flagCanvas);
  flagTex.colorSpace = THREE.SRGBColorSpace;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 6.0, 5, 6), new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.9 }));
  flag.position.set(3.2, 8.4, 0);
  group.add(flag);
  const flagGeo = flag.geometry;
  const flagBase = flagGeo.attributes.position.array.slice();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 8.5, 8), darkMat);
  pole.position.set(1.35, 8.2, 0);
  group.add(pole);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 6), trimMat);
  finial.position.set(1.35, 12.8, 0);
  group.add(finial);

  group.userData.animate = (t) => {
    orb.rotation.y = t * 0.65;
    orb.position.y = 15.7 + Math.sin(t * 1.7 + x) * 0.2;
    orbCore.scale.setScalar(1 + Math.sin(t * 2.1 + z) * 0.12);
    halo.rotation.z = t * 0.45;
    halo2.rotation.y = t * 0.7;
    runeBand.rotation.z = -t * 0.2;
    runes.forEach((r, i) => {
      const a = t * 0.35 + (i / runes.length) * Math.PI * 2;
      r.position.set(Math.sin(a) * 2.05, 8.1 + Math.sin(t * 1.2 + i) * 0.35, Math.cos(a) * 2.05);
      r.rotation.set(t * 0.5 + i, t * 0.4, 0);
    });
    flag.rotation.y = Math.sin(t * 1.3 + z * 0.1) * 0.13;
    const fp = flagGeo.attributes.position.array;
    for (let i = 0; i < fp.length; i += 3) {
      const bx = flagBase[i];
      const by = flagBase[i + 1];
      fp[i + 2] = flagBase[i + 2] + Math.sin(t * 3.2 + by * 0.9 + bx * 0.6) * (0.18 + (bx + 2) * 0.06);
    }
    flagGeo.attributes.position.needsUpdate = true;
    flagGeo.computeVertexNormals();
  };
  return group;
}

function createNexus(team, x, z) {
  const group = new THREE.Group();
  const color = team === 'blue' ? BLUE : RED;
  group.position.set(x, heightAt(x, z) + 0.15, z);

  const stoneTex = makeStoneTexture(team === 'blue' ? 61 : 73);
  stoneTex.repeat.set(3, 2);
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex, color: '#5c6470', roughness: 0.9 });
  const darkStone = new THREE.MeshStandardMaterial({ color: '#39404b', roughness: 0.9 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: color.clone().lerp(new THREE.Color('#ffffff'), 0.3),
    emissive: color, emissiveIntensity: 1.5, roughness: 0.18, metalness: 0.25,
  });

  for (const [r1, r2, h, y] of [[10.5, 11, 0.5, 0.25], [9.2, 9.8, 0.7, 0.85], [7.6, 8.2, 1.4, 1.9]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), stone);
    p.position.y = y;
    p.castShadow = p.receiveShadow = true;
    group.add(p);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 4.5, 8), darkStone);
    pillar.position.set(Math.sin(a) * 8.2, 3.6, Math.cos(a) * 8.2);
    pillar.castShadow = true;
    group.add(pillar);
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glowMat);
    cap.position.set(Math.sin(a) * 8.2, 6.2, Math.cos(a) * 8.2);
    group.add(cap);
  }

  const rings = [];
  for (const [r, y, op] of [[6.6, 2.7, 0.85], [5.2, 3.4, 0.6], [3.9, 4.1, 0.45]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.16, 8, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    group.add(ring);
    rings.push(ring);
  }

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(4.6, 0), glowMat);
  crystal.scale.set(0.72, 1.55, 0.72);
  crystal.position.y = 7.4;
  crystal.castShadow = true;
  group.add(crystal);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
  inner.position.y = 7.4;
  group.add(inner);

  const shards = [];
  for (let i = 0; i < 8; i++) {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), glowMat);
    group.add(shard);
    shards.push(shard);
  }
  const light = new THREE.PointLight(color, 2.6, 95, 2);
  light.position.y = 8;
  group.add(light);

  group.userData.animate = (t) => {
    crystal.rotation.y = t * 0.3;
    crystal.position.y = 7.4 + Math.sin(t * 1.1) * 0.32;
    inner.scale.setScalar(1 + Math.sin(t * 1.7) * 0.1);
    rings.forEach((r, i) => { r.rotation.z = t * (i % 2 ? -0.25 : 0.22); });
    shards.forEach((s, i) => {
      const a = t * 0.5 + (i / shards.length) * Math.PI * 2;
      s.position.set(Math.cos(a) * 6.4, 5.0 + Math.sin(t * 1.5 + i) * 1.3, Math.sin(a) * 6.4);
      s.rotation.set(t * 0.7 + i, t * 0.5, 0);
    });
  };
  return group;
}

function createInhibitor(team, x, z) {
  const group = new THREE.Group();
  const color = team === 'blue' ? BLUE : RED;
  group.position.set(x, heightAt(x, z), z);
  const mat = new THREE.MeshStandardMaterial({ color: '#666e72', roughness: 0.85 });
  const glowMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.35, roughness: 0.2 });
  for (const [r1, r2, h, y] of [[4.2, 4.6, 0.4, 0.2], [3.5, 3.9, 1.1, 0.85]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 10), mat);
    b.position.y = y;
    b.castShadow = true;
    group.add(b);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 3.4, 8), mat);
    pillar.position.set(Math.sin(a) * 2.5, 2.6, Math.cos(a) * 2.5);
    pillar.castShadow = true;
    group.add(pillar);
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), glowMat);
    tip.position.set(Math.sin(a) * 2.5, 4.5, Math.cos(a) * 2.5);
    group.add(tip);
  }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.42, 8, 24, Math.PI), mat);
  arch.position.y = 1.4;
  group.add(arch);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.65, 0), glowMat);
  core.scale.set(0.8, 1.3, 0.8);
  core.position.y = 3.3;
  group.add(core);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.07, 6, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }));
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 3.3;
  group.add(halo);
  group.userData.animate = (t) => {
    core.rotation.y = t * 0.6;
    core.position.y = 3.3 + Math.sin(t * 1.3 + x) * 0.16;
    halo.rotation.z = t * 0.4;
  };
  return group;
}

function createBase(team, cx, cz) {
  const group = new THREE.Group();
  const color = team === 'blue' ? BLUE : RED;
  const y = heightAt(cx, cz);
  group.position.set(cx, y, cz);

  const stoneTex = makeStoneTexture(team === 'blue' ? 91 : 103);
  stoneTex.repeat.set(8, 8);
  const platformMat = new THREE.MeshStandardMaterial({
    map: stoneTex, color: color.clone().lerp(STONE, 0.8), roughness: 0.92,
  });
  for (const [r1, r2, h, y] of [[33, 34, 0.5, 0.1], [31, 32, 0.8, 0.65]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 48), platformMat);
    p.position.y = y;
    p.receiveShadow = true;
    group.add(p);
  }

  // Runes engraved in the platform floor.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 2.4), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35 }));
    rune.position.set(Math.sin(a) * 24, 1.12, Math.cos(a) * 24);
    rune.rotation.y = a;
    group.add(rune);
  }

  const wallMat = new THREE.MeshStandardMaterial({ color: '#697174', roughness: 0.9 });
  const outward = Math.sign(cx) || 1;
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * 0.44 + (i / 12) * Math.PI * 0.88;
    const wx = Math.sin(a) * 31 * -outward;
    const wz = Math.cos(a) * 31 * -outward;
    if (wx * cx + wz * cz < 0) continue;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.0, 2.4), wallMat);
    seg.position.set(wx, 3.0, wz);
    seg.rotation.y = -a;
    seg.castShadow = seg.receiveShadow = true;
    group.add(seg);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.5, 2.8), platformMat);
    cap.position.set(wx, 5.7, wz);
    cap.rotation.y = -a;
    group.add(cap);
    for (const side of [-1, 1]) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 2.6), wallMat);
      merlon.position.set(wx + Math.cos(a) * side * 2.2, 6.4, wz - Math.sin(a) * side * 2.2);
      merlon.rotation.y = -a;
      group.add(merlon);
    }
  }

  const fx = outward * 16;
  const fz = outward * 16;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(9, 9.8, 0.75, 32), platformMat);
  basin.position.set(fx, 1.3, fz);
  group.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.2, 0.18, 32), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, roughness: 0.2 }));
  water.position.set(fx, 1.75, fz);
  group.add(water);
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.08, 32), new THREE.MeshBasicMaterial({ color: '#d6f7f2', transparent: true, opacity: 0.5 }));
  glow.position.set(fx, 1.86, fz);
  group.add(glow);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 5.2, 8), platformMat);
    pillar.position.set(fx + Math.sin(a) * 7.6, 4.4, fz + Math.cos(a) * 7.6);
    pillar.castShadow = true;
    group.add(pillar);
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2 }));
    cap.position.set(fx + Math.sin(a) * 7.6, 7.3, fz + Math.cos(a) * 7.6);
    group.add(cap);
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 18, 20, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.set(fx, 10.5, fz);
  group.add(beam);

  return group;
}

function createBridge() {
  const group = new THREE.Group();
  group.position.set(0, heightAt(0, 0) + 0.05, 0);
  group.rotation.y = Math.PI / 4;
  const mat = new THREE.MeshStandardMaterial({ color: '#8b8879', roughness: 0.9, flatShading: true });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(23, 1.1, 40), mat);
  deck.position.y = 0.05;
  deck.castShadow = deck.receiveShadow = true;
  group.add(deck);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, 40), mat);
    rail.position.set(side * 11.2, 1.2, 0);
    rail.castShadow = true;
    group.add(rail);
    for (let i = -3; i <= 3; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.1), mat);
      post.position.set(side * 11.2, 1.5, i * 5.6);
      group.add(post);
    }
  }
  return group;
}

function createEdgeRocks() {
  const rand = rng(211);
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color: '#8a8778', roughness: 1, flatShading: true });
  const samples = [];
  for (const curve of lanes) {
    for (let i = 4; i < 64; i++) {
      const t = i / 68;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t).normalize();
      const px = -tan.z;
      const pz = tan.x;
      for (const side of [-1, 1]) {
        if (rand() > 0.62) continue;
        samples.push([p.x + px * side * (9.5 + rand() * 2), p.z + pz * side * (9.5 + rand() * 2)]);
      }
    }
  }
  for (let i = 3; i < 72; i++) {
    const t = i / 75;
    const p = riverCurve.getPoint(t);
    const tan = riverCurve.getTangent(t).normalize();
    const px = -tan.z;
    const pz = tan.x;
    for (const side of [-1, 1]) {
      if (rand() > 0.55) continue;
      samples.push([p.x + px * side * (16 + rand() * 3), p.z + pz * side * (16 + rand() * 3)]);
    }
  }
  const mesh = new THREE.InstancedMesh(geo, mat, samples.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  samples.forEach(([x, z], i) => {
    const s = 0.35 + rand() * 0.9;
    dummy.position.set(x, heightAt(x, z) + s * 0.35, z);
    dummy.rotation.set(rand() * 0.5, rand() * Math.PI * 2, rand() * 0.5);
    dummy.scale.set(s * (0.8 + rand() * 0.7), s * (0.5 + rand() * 0.5), s * (0.8 + rand() * 0.7));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    col.setHSL(0.11, 0.08 + rand() * 0.08, 0.34 + rand() * 0.22);
    mesh.setColorAt(i, col);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function createRockWalls() {
  const rand = rng(307);
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color: '#6e746e', roughness: 1, flatShading: true });
  const clusters = [
    [-88, 0], [0, 88], [88, 0], [0, -88],
    [-58, 52], [58, -52], [-52, -58], [52, 58],
    [-24, 88], [24, -88], [-88, -24], [88, 24],
  ];
  const perCluster = 14;
  const mesh = new THREE.InstancedMesh(geo, mat, clusters.length * perCluster);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let k = 0;
  clusters.forEach(([cx, cz]) => {
    for (let i = 0; i < perCluster; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 8;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      if (laneDist(x, z) < 15 || riverDist(x, z) < 18) continue;
      const h = 2.5 + rand() * 5.5;
      const w = 1.2 + rand() * 2.4;
      dummy.position.set(x, heightAt(x, z) + h * 0.32, z);
      dummy.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
      dummy.scale.set(w, h, w * (0.7 + rand() * 0.5));
      dummy.updateMatrix();
      mesh.setMatrixAt(k, dummy.matrix);
      col.setHSL(0.24 + rand() * 0.08, 0.06 + rand() * 0.08, 0.28 + rand() * 0.16);
      mesh.setColorAt(k, col);
      k++;
    }
  });
  mesh.count = k;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function createTrees() {
  const rand = rng(31);
  const trunkGeo = new THREE.CylinderGeometry(0.38, 0.72, 5.2, 6);
  const pineGeo = new THREE.ConeGeometry(3.0, 6.6, 7);
  const broadGeo = new THREE.IcosahedronGeometry(2.9, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#40372e', roughness: 1, flatShading: true });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#2f5540', roughness: 1, flatShading: true });
  const broadMat = new THREE.MeshStandardMaterial({ color: '#3c6b48', roughness: 1, flatShading: true });

  const pineCount = 150;
  const broadCount = 70;
  const pines = new THREE.InstancedMesh(trunkGeo, trunkMat, pineCount);
  const pineLayers = new THREE.InstancedMesh(pineGeo, pineMat, pineCount * 3);
  const broads = new THREE.InstancedMesh(trunkGeo, trunkMat, broadCount);
  const broadCrowns = new THREE.InstancedMesh(broadGeo, broadMat, broadCount * 4);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  const spots = [];
  let guard = 0;
  while (spots.length < pineCount + broadCount && guard++ < 12000) {
    const x = (rand() * 2 - 1) * 134;
    const z = (rand() * 2 - 1) * 134;
    if (laneDist(x, z) < 17 || riverDist(x, z) < 21) continue;
    if (Math.hypot(x + 110, z + 110) < 42 || Math.hypot(x - 110, z - 110) < 42) continue;
    spots.push([x, z]);
  }

  let pinePlaced = 0;
  let broadPlaced = 0;
  spots.forEach(([x, z], idx) => {
    const isPine = idx < pineCount;
    const s = 0.75 + rand() * 0.85;
    const y = heightAt(x, z);
    const trunk = isPine ? pines : broads;
    const ti = isPine ? pinePlaced++ : broadPlaced++;
    dummy.position.set(x, y + 2.6 * s, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunk.setMatrixAt(ti, dummy.matrix);

    if (isPine) {
      for (let layer = 0; layer < 3; layer++) {
        const ls = s * (1 - layer * 0.18);
        dummy.position.set(x, y + (8.2 - layer * 3.1) * s, z);
        dummy.rotation.set(0, rand() * Math.PI * 2, 0);
        dummy.scale.set(ls, ls * (0.85 + rand() * 0.2), ls);
        dummy.updateMatrix();
        pineLayers.setMatrixAt(pinePlaced * 3 + layer - 3, dummy.matrix);
        col.setHSL(0.33 + rand() * 0.06, 0.24 + rand() * 0.14, 0.14 + rand() * 0.11);
        pineLayers.setColorAt(pinePlaced * 3 + layer - 3, col);
      }
    } else {
      for (let c = 0; c < 4; c++) {
        const a = (c / 4) * Math.PI * 2 + rand() * 0.7;
        const r = 1.3 + rand() * 1.5;
        const cs = s * (0.75 + rand() * 0.45);
        dummy.position.set(x + Math.cos(a) * r, y + (8.4 + (rand() - 0.5) * 2.6) * s, z + Math.sin(a) * r);
        dummy.rotation.set(rand(), rand() * Math.PI * 2, rand());
        dummy.scale.set(cs, cs * (0.85 + rand() * 0.3), cs);
        dummy.updateMatrix();
        broadCrowns.setMatrixAt(broadPlaced * 4 + c - 4, dummy.matrix);
        col.setHSL(0.29 + rand() * 0.08, 0.28 + rand() * 0.16, 0.18 + rand() * 0.13);
        broadCrowns.setColorAt(broadPlaced * 4 + c - 4, col);
      }
    }
  });
  pines.count = pinePlaced;
  broads.count = broadPlaced;
  pineLayers.count = pinePlaced * 3;
  broadCrowns.count = broadPlaced * 4;
  [pines, pineLayers, broads, broadCrowns].forEach((m) => { m.castShadow = true; });
  return [pines, pineLayers, broads, broadCrowns];
}

function createBrush() {
  const spots = [
    [-78, -24], [-68, 26], [-30, 62], [24, 78], [72, 66], [82, 20],
    [62, -62], [28, -78], [-26, -66], [-76, -62], [-44, 8], [44, -8],
    [-14, 42], [16, -40], [-96, 48], [96, -48],
  ];
  const rand = rng(53);
  const geo = new THREE.ConeGeometry(0.85, 3.2, 5);
  const mat = new THREE.MeshStandardMaterial({
    color: '#4e9159',
    emissive: '#204a30',
    emissiveIntensity: 0.35,
    roughness: 1,
    flatShading: true,
    transparent: true,
    opacity: 0.94,
  });
  const perPatch = 26;
  const blades = new THREE.InstancedMesh(geo, mat, spots.length * perPatch);
  const flowerGeo = new THREE.SphereGeometry(0.16, 6, 4);
  const flowerMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#4a3a20', emissiveIntensity: 0.3, roughness: 0.9 });
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, spots.length * 5);
  const patchBaseGeo = new THREE.CircleGeometry(6, 20);
  const patchMat = new THREE.MeshBasicMaterial({ color: '#204b32', transparent: true, opacity: 0.45, depthWrite: false });
  const bases = new THREE.InstancedMesh(patchBaseGeo, patchMat, spots.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let k = 0;
  let fi = 0;
  spots.forEach(([cx, cz], pi) => {
    dummy.position.set(cx, heightAt(cx, cz) + 0.12, cz);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bases.setMatrixAt(pi, dummy.matrix);
    for (let i = 0; i < perPatch; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 5.2;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      const s = 0.65 + rand() * 0.8;
      dummy.position.set(x, heightAt(x, z) + 1.5 * s, z);
      dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      blades.setMatrixAt(k, dummy.matrix);
      col.setHSL(0.31 + rand() * 0.08, 0.4, 0.22 + rand() * 0.16);
      blades.setColorAt(k, col);
      k++;
    }
    for (let i = 0; i < 5; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 4.8;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      dummy.position.set(x, heightAt(x, z) + 1.9 + rand() * 0.7, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.setScalar(0.7 + rand() * 0.8);
      dummy.updateMatrix();
      flowers.setMatrixAt(fi, dummy.matrix);
      col.setHSL(rand() > 0.5 ? 0.95 : 0.13, 0.5, 0.72 + rand() * 0.2);
      flowers.setColorAt(fi, col);
      fi++;
    }
  });
  blades.userData.sway = true;
  return [bases, blades, flowers];
}

function createMonster(kind, x, z) {
  const group = new THREE.Group();
  group.position.set(x, heightAt(x, z), z);
  const animatedParts = {};

  const palette = {
    blue: { body: '#54799a', accent: '#2f5775', eye: '#8be8ff', scale: 1.35 },
    red: { body: '#a5574e', accent: '#7d3b36', eye: '#ffb36b', scale: 1.35 },
    wolf: { body: '#5c626a', accent: '#3d424a', eye: '#ffe08a', scale: 1.0 },
    raptor: { body: '#8a7550', accent: '#5f5037', eye: '#ffe07d', scale: 0.9 },
    golem: { body: '#777b74', accent: '#555a55', eye: '#ffd88a', scale: 1.15 },
    scuttle: { body: '#3c8d96', accent: '#27636b', eye: '#d6ffff', scale: 1.0 },
    baron: { body: '#7f89a6', accent: '#505a78', eye: '#c9a8ff', scale: 2.4 },
    dragon: { body: '#a35c42', accent: '#6c3829', eye: '#ffb14f', scale: 2.4 },
  }[kind];

  const mat = new THREE.MeshStandardMaterial({ color: palette.body, roughness: 0.9, flatShading: true });
  const accent = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.95, flatShading: true });
  const glow = new THREE.MeshStandardMaterial({ color: palette.eye, emissive: palette.eye, emissiveIntensity: 1.7, roughness: 0.25 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: palette.eye });
  const s = palette.scale;

  if (kind === 'blue' || kind === 'red') {
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9 * s, 0), mat);
    body.position.y = 2.1 * s;
    body.scale.set(1.05, 0.9, 1);
    body.castShadow = true;
    group.add(body);
    animatedParts.body = body;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.0 * s, 0), glow);
    core.position.set(0, 2.1 * s, 1.5 * s);
    group.add(core);
    animatedParts.core = core;
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * s, 0), accent);
      arm.position.set(side * 2.0 * s, 1.9 * s, 0);
      arm.scale.set(0.8, 1.2, 0.8);
      arm.castShadow = true;
      group.add(arm);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.36 * s, 1.5 * s, 5), accent);
      horn.position.set(side * 0.9 * s, 3.6 * s, 0);
      horn.rotation.z = side * -0.4;
      group.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 8, 6), eyeMat);
      eye.position.set(side * 0.55 * s, 2.8 * s, 1.45 * s);
      group.add(eye);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.45 * s, 1.6 * s, 6), accent);
      leg.position.set(side * 0.85 * s, 0.75 * s, 0);
      group.add(leg);
    }
    for (let i = 0; i < 4; i++) {
      const orb = new THREE.Mesh(new THREE.TetrahedronGeometry(0.32 * s, 0), glow);
      group.add(orb);
      (animatedParts.orbs ||= []).push(orb);
    }
  } else if (kind === 'wolf') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.85 * s, 1.5 * s, 4, 8), mat);
    body.rotation.z = Math.PI / 2;
    body.position.y = 1.4 * s;
    body.castShadow = true;
    group.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.0 * s, 0.85 * s, 1.1 * s), mat);
    head.position.set(0, 1.75 * s, 1.25 * s);
    group.add(head);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.4 * s, 0.9 * s, 6), accent);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 1.6 * s, 1.85 * s);
    group.add(snout);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 0.7 * s, 5), accent);
      ear.position.set(side * 0.35 * s, 2.35 * s, 1.2 * s);
      group.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 8, 6), eyeMat);
      eye.position.set(side * 0.3 * s, 1.9 * s, 1.78 * s);
      group.add(eye);
      for (const zz of [-0.7, 0.8]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.22 * s, 1.3 * s, 6), mat);
        leg.position.set(side * 0.55 * s, 0.65 * s, zz * s);
        group.add(leg);
      }
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32 * s, 1.6 * s, 6), accent);
    tail.rotation.x = -1.0;
    tail.position.set(0, 1.9 * s, -1.3 * s);
    group.add(tail);
    animatedParts.tail = tail;
  } else if (kind === 'raptor') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 10, 8), mat);
    body.scale.set(0.85, 1, 0.95);
    body.position.y = 1.8 * s;
    body.castShadow = true;
    group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.55 * s, 8, 6), mat);
    head.position.set(0, 2.8 * s, 0.45 * s);
    group.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.22 * s, 0.8 * s, 5), accent);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 2.7 * s, 1.0 * s);
    group.add(beak);
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.5 * s, 0.18 * s, 1.0 * s), accent);
      wing.position.set(side * 1.2 * s, 2.1 * s, 0);
      wing.rotation.z = side * 0.3;
      group.add(wing);
      (animatedParts.wings ||= []).push(wing);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12 * s, 8, 6), eyeMat);
      eye.position.set(side * 0.3 * s, 2.9 * s, 0.85 * s);
      group.add(eye);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.14 * s, 1.1 * s, 5), accent);
      leg.position.set(side * 0.45 * s, 0.6 * s, 0);
      group.add(leg);
    }
    for (let i = 0; i < 3; i++) {
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 1.4 * s, 5), accent);
      feather.rotation.x = -1.2;
      feather.position.set((i - 1) * 0.35 * s, 1.9 * s, -1.1 * s);
      group.add(feather);
    }
  } else if (kind === 'golem') {
    for (let i = 0; i < 2; i++) {
      const ox = (i === 0 ? -1 : 1) * 1.1 * s;
      const body = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35 * s - i * 0.2, 0), i ? accent : mat);
      body.position.set(ox, 1.5 * s, 0);
      body.castShadow = true;
      group.add(body);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17 * s, 8, 6), eyeMat);
      eye.position.set(ox, 1.7 * s, 1.15 * s);
      group.add(eye);
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.36 * s, 0.9 * s, 6), accent);
        leg.position.set(ox + side * 0.5 * s, 0.45 * s, 0);
        group.add(leg);
      }
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55 * s, 0), glow);
    core.position.y = 2.3 * s;
    group.add(core);
    animatedParts.core = core;
  } else if (kind === 'scuttle') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1.5 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), mat);
    shell.position.y = 1.2 * s;
    shell.scale.set(1.2, 0.8, 1);
    shell.castShadow = true;
    group.add(shell);
    const shellRim = new THREE.Mesh(new THREE.TorusGeometry(1.5 * s, 0.14 * s, 6, 24), accent);
    shellRim.rotation.x = Math.PI / 2;
    shellRim.position.y = 1.2 * s;
    shellRim.scale.set(1.2, 1, 1);
    group.add(shellRim);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 8, 6), eyeMat);
      eye.position.set(side * 0.5 * s, 1.8 * s, 0.9 * s);
      group.add(eye);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.06 * s, 0.7 * s, 5), accent);
      stalk.position.set(side * 0.5 * s, 1.5 * s, 0.9 * s);
      group.add(stalk);
      const clawArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.16 * s, 1.1 * s, 6), accent);
      clawArm.position.set(side * 1.7 * s, 1.0 * s, 0.8 * s);
      clawArm.rotation.z = side * -0.6;
      group.add(clawArm);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.5 * s, 0.9 * s, 6), mat);
      claw.position.set(side * 2.25 * s, 1.35 * s, 1.2 * s);
      claw.rotation.z = side * -1.2;
      group.add(claw);
      (animatedParts.claws ||= []).push(claw);
      for (let i = 0; i < 3; i++) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.11 * s, 1.0 * s, 5), accent);
        leg.position.set(side * (1.0 + i * 0.35) * s, 0.5 * s, -0.6 * s + i * 0.5 * s);
        leg.rotation.z = side * 0.5;
        group.add(leg);
      }
    }
  } else if (kind === 'baron') {
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0 * s, 1), mat);
    body.scale.set(1.1, 0.9, 1.25);
    body.position.y = 2.8 * s;
    body.castShadow = true;
    group.add(body);
    animatedParts.body = body;
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.5 * s, 1.2 * s, 1.4 * s), accent);
    head.position.set(0, 3.3 * s, 2.0 * s);
    group.add(head);
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.35 * s, 1.9 * s, 6), accent);
      horn.position.set(side * 0.7 * s, 4.4 * s, 1.9 * s);
      horn.rotation.z = side * -0.35;
      group.add(horn);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.5 * s, 2.1 * s, 7), accent);
      leg.position.set(side * 1.3 * s, 1.05 * s, 0.9 * s);
      group.add(leg);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 8, 6), eyeMat);
      eye.position.set(side * 0.42 * s, 3.5 * s, 2.65 * s);
      group.add(eye);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.9 * s, 0), glow);
    core.position.set(0, 3.1 * s, 2.7 * s);
    group.add(core);
    animatedParts.core = core;
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(new THREE.TetrahedronGeometry(0.32 * s, 0), glow);
      group.add(orb);
      (animatedParts.orbs ||= []).push(orb);
    }
  } else if (kind === 'dragon') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.7 * s, 14, 10), mat);
    body.scale.set(0.9, 0.95, 1.5);
    body.position.y = 2.4 * s;
    body.castShadow = true;
    group.add(body);
    animatedParts.body = body;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * s, 0.9 * s, 1.8 * s, 8), mat);
    neck.position.set(0, 3.3 * s, 1.8 * s);
    neck.rotation.x = 0.5;
    group.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.2 * s, 0.9 * s, 1.4 * s), accent);
    head.position.set(0, 4.1 * s, 2.6 * s);
    group.add(head);
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.0 * s, 0.18 * s, 1.8 * s), accent);
      wing.position.set(side * 2.1 * s, 3.1 * s, -0.2 * s);
      wing.rotation.z = side * 0.2;
      group.add(wing);
      (animatedParts.wings ||= []).push(wing);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.25 * s, 1.1 * s, 5), accent);
      horn.position.set(side * 0.45 * s, 4.7 * s, 2.3 * s);
      horn.rotation.x = -0.4;
      group.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 8, 6), eyeMat);
      eye.position.set(side * 0.35 * s, 4.2 * s, 3.25 * s);
      group.add(eye);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 1.5 * s, 6), accent);
      leg.position.set(side * 0.9 * s, 0.85 * s, 0.8 * s);
      group.add(leg);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.6 * s, 3.4 * s, 7), mat);
    tail.rotation.x = -1.35;
    tail.position.set(0, 2.0 * s, -2.8 * s);
    group.add(tail);
    animatedParts.tail = tail;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.7 * s, 0), glow);
    core.position.set(0, 2.4 * s, 2.2 * s);
    group.add(core);
    animatedParts.core = core;
  }

  group.userData.animate = (t) => {
    group.rotation.y = Math.sin(t * 0.4 + x) * 0.3;
    if (animatedParts.body) {
      const baseY = kind === 'wolf' ? 1.4 : kind === 'baron' ? 2.8 : kind === 'dragon' ? 2.4 : 2.1;
      animatedParts.body.position.y = baseY * s + Math.sin(t * 1.6 + z) * 0.12;
    }
    if (animatedParts.core) animatedParts.core.rotation.y = t * 1.1;
    if (animatedParts.orbs) animatedParts.orbs.forEach((o, i) => {
      const a = t * 0.8 + i * Math.PI / 2;
      o.position.set(Math.cos(a) * 2.6 * s, 2.2 * s + Math.sin(t * 1.8 + i) * 0.8 * s, Math.sin(a) * 2.6 * s);
      o.rotation.set(t + i, t * 0.7, 0);
    });
    if (animatedParts.tail) animatedParts.tail.rotation.z = Math.sin(t * 2.2) * 0.3;
    if (animatedParts.wings) animatedParts.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.3 + Math.sin(t * 3) * 0.25); });
    if (animatedParts.claws) animatedParts.claws.forEach((c, i) => { c.rotation.z = (i ? 1 : -1) * (1.2 + Math.sin(t * 2.4 + i) * 0.18); });
  };
  return group;
}

function createObjectivePit(kind, x, z) {
  const group = new THREE.Group();
  group.position.set(x, heightAt(x, z), z);
  const isBaron = kind === 'baron';
  const accent = isBaron ? '#9a76e0' : '#e88a42';
  const stone = new THREE.MeshStandardMaterial({ color: '#414b47', roughness: 0.95, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: '#16232a', roughness: 1 });

  const bed = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 19.5, 0.4, 32), dark);
  bed.position.y = -0.12;
  bed.receiveShadow = true;
  group.add(bed);

  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(16.5, 40),
    new THREE.MeshStandardMaterial({
      color: isBaron ? '#2d4a6b' : '#2b5a55',
      emissive: isBaron ? '#4a2c7a' : '#7a3c1c',
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88,
    })
  );
  pond.rotation.x = -Math.PI / 2;
  pond.position.y = 0.16;
  group.add(pond);

  const rand = rng(isBaron ? 77 : 91);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 18 + rand() * 3;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8 + rand() * 1.8, 0), stone);
    rock.position.set(Math.cos(a) * r, 0.4 + rand() * 0.5, Math.sin(a) * r);
    rock.rotation.set(rand(), rand() * Math.PI, rand());
    rock.scale.set(1, 0.8 + rand() * 0.6, 1);
    rock.castShadow = true;
    group.add(rock);
  }

  const runeMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.75 });
  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(14.5, 0.22, 6, 48), runeMat);
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.y = 0.24;
  group.add(runeRing);
  const glyphs = [];
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Mesh(new THREE.TetrahedronGeometry(0.6, 0), runeMat);
    group.add(g);
    glyphs.push(g);
  }
  const light = new THREE.PointLight(accent, 1.6, 65, 2);
  light.position.y = 3;
  group.add(light);

  group.userData.animate = (t) => {
    runeRing.rotation.z = t * (isBaron ? 0.12 : -0.15);
    light.intensity = 1.4 + Math.sin(t * 1.5) * 0.3;
    glyphs.forEach((g, i) => {
      const a = t * (isBaron ? 0.2 : -0.2) + (i / glyphs.length) * Math.PI * 2;
      g.position.set(Math.cos(a) * 14.5, 0.6 + Math.sin(t * 1.4 + i) * 0.4, Math.sin(a) * 14.5);
      g.rotation.y = t + i;
    });
  };
  return group;
}

function createMinion(team, kind = 'melee') {
  const group = new THREE.Group();
  const color = team === 'blue' ? BLUE : RED;
  const metal = new THREE.MeshStandardMaterial({ color: '#9a9b91', roughness: 0.55, metalness: 0.4 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#565d61', roughness: 0.6, metalness: 0.35 });
  const teamMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const skin = new THREE.MeshStandardMaterial({ color: '#d4bd9d', roughness: 0.9 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#fff3cf' });
  const body = new THREE.Group();
  group.add(body);

  const scale = kind === 'siege' ? 1.6 : kind === 'ranged' ? 0.9 : 1;
  group.scale.setScalar(scale);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.15, 8), teamMat);
  torso.position.y = 0.85;
  torso.castShadow = true;
  body.add(torso);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 0.38), metal);
  chest.position.set(0, 1.05, 0.28);
  body.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 7), skin);
  head.position.y = 1.68;
  body.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.37, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), metal);
  helmet.position.y = 1.72;
  body.add(helmet);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), eyeMat);
    eye.position.set(side * 0.14, 1.68, 0.3);
    body.add(eye);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.62, 6), darkMetal);
    leg.position.set(side * 0.22, 0.28, 0);
    body.add(leg);
  }

  if (kind === 'melee') {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.05, 0.14), teamMat);
    shield.position.set(-0.56, 1.0, 0.24);
    shield.rotation.z = -0.18;
    body.add(shield);
    const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 5, 14), metal);
    shieldRim.position.set(-0.56, 1.0, 0.33);
    body.add(shieldRim);
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 0.1), metal);
    sword.position.set(0.55, 1.35, 0.1);
    sword.rotation.z = 0.3;
    body.add(sword);
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.09), darkMetal);
    hilt.position.set(0.44, 0.72, 0.1);
    hilt.rotation.z = 0.3;
    body.add(hilt);
  } else if (kind === 'ranged') {
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.7, 8), teamMat);
    hood.position.y = 1.95;
    body.add(hood);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 5, 14, Math.PI * 1.2), metal);
    bow.position.set(0.55, 1.15, 0.2);
    bow.rotation.set(0, Math.PI / 2, 0.4);
    body.add(bow);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), new THREE.MeshBasicMaterial({ color: '#e8e0c8' }));
    string.position.set(0.55, 1.15, 0.2);
    string.rotation.z = 0.4;
    body.add(string);
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 7), darkMetal);
    quiver.position.set(-0.45, 1.25, -0.2);
    quiver.rotation.z = -0.35;
    body.add(quiver);
  } else {
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 0.9), metal);
    shoulders.position.y = 1.4;
    body.add(shoulders);
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 1.8, 10), darkMetal);
    cannon.rotation.x = Math.PI / 2;
    cannon.position.set(0.35, 1.15, 0.85);
    body.add(cannon);
    const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 6, 16), metal);
    muzzle.position.set(0.35, 1.15, 1.75);
    body.add(muzzle);
    const wheels = [];
    for (const side of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 10), darkMetal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side * 0.72, 0.42, 0);
      body.add(wheel);
      wheels.push(wheel);
    }
    group.userData.wheels = wheels;
  }

  group.userData.body = body;
  return group;
}

function createFireflies() {
  const rand = rng(77);
  const count = 260;
  const positions = new Float32Array(count * 3);
  const base = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    base[i * 3] = (rand() * 2 - 1) * 124;
    base[i * 3 + 1] = 1.5 + rand() * 9;
    base[i * 3 + 2] = (rand() * 2 - 1) * 124;
    positions.set(base.subarray(i * 3, i * 3 + 3), i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const sprite = canvasTexture(64, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  const mat = new THREE.PointsMaterial({
    color: '#ffdca0',
    map: sprite,
    size: 0.85,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geo, mat);
  points.userData.update = (t) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      p[j] = base[j] + Math.sin(t * 0.35 + i) * 2.2;
      p[j + 1] = base[j + 1] + Math.sin(t * 0.7 + i * 1.7) * 1.4;
      p[j + 2] = base[j + 2] + Math.cos(t * 0.4 + i * 0.8) * 2.0;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return points;
}

export function buildWorld(scene) {
  createSky(scene);

  scene.fog = new THREE.FogExp2('#0e1520', 0.0021);

  const ambient = new THREE.HemisphereLight('#9fc0e8', '#4a5c3e', 1.05);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight('#dfe6ff', 1.7);
  moon.position.set(-90, 130, 70);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.left = -150;
  moon.shadow.camera.right = 150;
  moon.shadow.camera.top = 150;
  moon.shadow.camera.bottom = -150;
  moon.shadow.camera.near = 10;
  moon.shadow.camera.far = 400;
  moon.shadow.bias = -0.0004;
  scene.add(moon);

  const warm = new THREE.DirectionalLight('#e6a06f', 0.42);
  warm.position.set(100, 60, -80);
  scene.add(warm);

  scene.add(createTerrain());

  const laneTex = makeLaneTexture();
  const laneMat = new THREE.MeshStandardMaterial({
    map: laneTex,
    color: '#efe4c8',
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
  const laneEdgeMat = new THREE.MeshStandardMaterial({
    color: '#5b5442', roughness: 1, transparent: true, opacity: 0.62,
  });
  for (const curve of lanes) {
    scene.add(makeRibbon(curve, 19.5, 0.04, laneEdgeMat, 12));
    scene.add(makeRibbon(curve, 16.5, 0.09, laneMat, 12));
  }
  scene.add(createEdgeRocks());
  scene.add(createRockWalls());

  const riverTex = makeRiverTexture();
  const waterNormal = makeWaterNormalTexture();
  waterNormal.colorSpace = THREE.NoColorSpace;
  const bedMat = new THREE.MeshStandardMaterial({ color: '#113743', roughness: 1 });
  scene.add(makeRibbon(riverCurve, 34, -0.22, bedMat, 18));
  const waterMat = new THREE.MeshStandardMaterial({
    map: riverTex,
    normalMap: waterNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    color: '#b5ece5',
    transparent: true,
    opacity: 0.92,
    roughness: 0.14,
    metalness: 0.32,
    emissive: '#104b58',
    emissiveIntensity: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const water = makeRibbon(riverCurve, 30, 0.16, waterMat, 18);
  scene.add(water);

  const foamMat = new THREE.MeshBasicMaterial({
    color: '#c8f5ed', transparent: true, opacity: 0.3, depthWrite: false,
  });
  const foamA = makeRibbon(riverCurve, 1.4, 0.22, foamMat, 9, 12.5);
  const foamB = makeRibbon(riverCurve, 1.4, 0.22, foamMat, 9, -12.5);
  scene.add(foamA, foamB);

  const animated = [];
  scene.add(createBridge());
  scene.add(createBase('blue', -110, -110));
  scene.add(createBase('red', 110, 110));

  const baronPit = createObjectivePit('baron', 64, -52);
  const dragonPit = createObjectivePit('dragon', -74, 64);
  scene.add(baronPit, dragonPit);
  animated.push(baronPit, dragonPit);

  const nexusBlue = createNexus('blue', -110, -110);
  const nexusRed = createNexus('red', 110, 110);
  scene.add(nexusBlue, nexusRed);
  animated.push(nexusBlue, nexusRed);

  const towerSpecs = [
    ['blue', -107, -52], ['blue', -110, 10], ['blue', -101, 74],
    ['blue', -66, -66], ['blue', -30, -30], ['blue', -6, -6],
    ['blue', -52, -107], ['blue', 10, -110], ['blue', 74, -101],
    ['red', 107, 52], ['red', 110, -10], ['red', 101, -74],
    ['red', 66, 66], ['red', 30, 30], ['red', 6, 6],
    ['red', 52, 107], ['red', -10, 110], ['red', -74, 101],
  ];
  const towers = [];
  towerSpecs.forEach(([team, x, z]) => {
    const t = createTower(team, x, z);
    scene.add(t);
    animated.push(t);
    towers.push({ team, x, z });
  });

  const inhibitorSpecs = [
    ['blue', -86, -86], ['blue', -112, -84], ['blue', -84, -112],
    ['red', 86, 86], ['red', 112, 84], ['red', 84, 112],
  ];
  inhibitorSpecs.forEach(([team, x, z]) => {
    const inh = createInhibitor(team, x, z);
    scene.add(inh);
    animated.push(inh);
  });

  createTrees().forEach((m) => scene.add(m));
  createBrush().forEach((m) => scene.add(m));

  const camps = [
    ['blue', 44, -48], ['blue', -44, 48],
    ['red', -38, -62], ['red', 38, 62],
    ['wolf', 52, -70], ['wolf', -52, 70],
    ['raptor', -20, -58], ['raptor', 20, 58],
    ['golem', -72, -24], ['golem', 72, 24],
    ['scuttle', -10, 4], ['scuttle', 14, -10],
    ['baron', 64, -52], ['dragon', -74, 64],
  ];
  camps.forEach(([kind, x, z]) => {
    const m = createMonster(kind, x, z);
    scene.add(m);
    animated.push(m);
  });

  const minions = [];
  [midCurve, topCurve, botCurve].forEach((curve, laneIndex) => {
    for (const team of ['blue', 'red']) {
      for (let i = 0; i < 4; i++) {
        const kind = i === 3 ? 'siege' : i === 1 ? 'ranged' : 'melee';
        const m = createMinion(team, kind);
        scene.add(m);
        minions.push({
          mesh: m,
          curve,
          team,
          t: ((i / 4 + (team === 'red' ? 0.17 : 0)) + laneIndex * 0.08) % 1,
          speed: 0.0075 + (i % 2) * 0.001,
          phase: i * 2.1 + laneIndex,
        });
      }
    }
  });

  const fireflies = createFireflies();
  scene.add(fireflies);

  return {
    heightAt,
    laneDist,
    riverDist,
    curves: { midCurve, topCurve, botCurve, riverCurve },
    bases: { blue: [-110, -110], red: [110, 110] },
    towers,
    update(t, dt) {
      waterMat.map.offset.y = -t * 0.035;
      waterNormal.offset.x = t * 0.012;
      waterNormal.offset.y = -t * 0.018;
      foamMat.opacity = 0.24 + Math.sin(t * 1.5) * 0.07;
      animated.forEach((o) => o.userData.animate && o.userData.animate(t));
      fireflies.userData.update(t);
      minions.forEach((m) => {
        const dir = m.team === 'blue' ? 1 : -1;
        m.t += m.speed * dt * dir;
        if (m.t > 1) m.t -= 1;
        if (m.t < 0) m.t += 1;
        const p = m.curve.getPointAt(m.t);
        const tan = m.curve.getTangentAt(m.t).multiplyScalar(dir);
        m.mesh.position.set(p.x, heightAt(p.x, p.z) + 0.05, p.z);
        m.mesh.rotation.y = Math.atan2(tan.x, tan.z);
        m.mesh.userData.body.position.y = Math.abs(Math.sin(t * 8 + m.phase)) * 0.09;
        if (m.mesh.userData.wheels) m.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * 4; });
      });
    },
  };
}
