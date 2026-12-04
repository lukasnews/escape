// Organische, lebendige Requisiten: Pflanzen, Felsen, Stoffe, Tiere, Partikel.
// Wird in PROPS eingehängt (siehe Ende der Datei).
import * as THREE from 'three';
import { PROPS, std, MAT, box, cyl, sph, lathe, torus, group, flame, lampLight } from './props.js';
import { glowTexture, noiseTex, fabricTex, svgTexture } from './textures.js';

// ---------------------------------------------------------------------------
// Rauschen
// ---------------------------------------------------------------------------
function hash3(x, y, z) {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}
const sstep = (t) => t * t * (3 - 2 * t);
export function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = sstep(x - xi), yf = sstep(y - yi), zf = sstep(z - zi);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz);
  return L(
    L(L(c(0, 0, 0), c(1, 0, 0), xf), L(c(0, 1, 0), c(1, 1, 0), xf), yf),
    L(L(c(0, 0, 1), c(1, 0, 1), xf), L(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf
  );
}
export function fbm(x, y, z, oct = 3) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    v += a * vnoise(x * f, y * f, z * f);
    f *= 2.03;
    a *= 0.5;
  }
  return v / (1 - Math.pow(0.5, oct));
}

let seedCounter = 1;
const nextSeed = () => (seedCounter = (seedCounter * 16807) % 2147483647) / 2147483647;
function rng(seed) {
  let s = Math.floor(seed * 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// Kugel/Geometrie radial verformen (glatt, ohne Risse an Nähten)
function blobGeo(r, amp, freq, seed, wSeg = 28, hSeg = 18) {
  const geo = new THREE.SphereGeometry(r, wSeg, hSeg);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * freq + seed * 13, v.y * freq + seed * 7, v.z * freq + seed * 3) - 0.5;
    v.multiplyScalar(1 + n * amp);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function tube(parent, pts, r, mat, seg = 32, rseg = 8) {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : new THREE.Vector3(...q))));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rseg, false), mat);
  parent.add(m);
  return m;
}

// Spitz zulaufende Röhre (Schwänze, Tentakel, Ranken)
function taperTube(parent, pts, r0, r1, mat, seg = 32, rseg = 8) {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : new THREE.Vector3(...q))));
  const geo = new THREE.TubeGeometry(curve, seg, 1, rseg, false);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const c = curve.getPointAt(t);
    const r = r0 + (r1 - r0) * t;
    for (let j = 0; j <= rseg; j++) {
      const k = i * (rseg + 1) + j;
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  parent.add(m);
  return m;
}

// ---------------------------------------------------------------------------
// Blätter
// ---------------------------------------------------------------------------
let leafTexCache = {};
function leafTex(color) {
  if (leafTexCache[color]) return leafTexCache[color];
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 64, 0);
  const base = new THREE.Color(color);
  const dark = base.clone().multiplyScalar(0.7).getStyle();
  const light = base.clone().lerp(new THREE.Color('#e8ffb0'), 0.15).getStyle();
  gr.addColorStop(0, dark);
  gr.addColorStop(0.5, light);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 128);
  g.strokeStyle = 'rgba(230,255,190,0.45)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(32, 128);
  g.lineTo(32, 0);
  g.stroke();
  g.lineWidth = 1;
  for (let y = 120; y > 8; y -= 12) {
    g.beginPath();
    g.moveTo(32, y);
    g.quadraticCurveTo(44, y - 6, 62, y - 16);
    g.moveTo(32, y);
    g.quadraticCurveTo(20, y - 6, 2, y - 16);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  leafTexCache[color] = t;
  return t;
}

// Einzelnes, gewölbtes Blatt (Basis im Ursprung, wächst entlang +y)
function leafGeo(len, wid, { curl = 0.3, fold = 0.25, shape = 'oval', segs = 8 } = {}) {
  const geo = new THREE.PlaneGeometry(wid, len, 4, segs);
  geo.translate(0, len / 2, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    const y = p.getY(i);
    const v = y / len;
    let wf;
    if (shape === 'blade') wf = (1 - v) * 0.9 + 0.1 * Math.sin(Math.PI * v);
    else if (shape === 'heart') wf = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, v * 1.05))), 0.6) * (1.1 - 0.3 * v);
    else wf = Math.pow(Math.max(0, Math.sin(Math.PI * v)), 0.75);
    x *= wf;
    const z = -curl * len * v * v - Math.abs(x) * fold * 2;
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}
const leafMat = (color) => std('#ffffff', 0.62, 0, { map: leafTex(color), side: THREE.DoubleSide });

// Blattbüschel an einem Punkt
function leafRosette(parent, n, { len = 0.35, wid = 0.12, color = '#3f7a32', lift = 0.6, curl = 0.35, shape = 'oval', spread = 0.4, seed = nextSeed() } = {}) {
  const R = rng(seed);
  const mat = leafMat(color);
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const L = len * (0.75 + R() * 0.5);
    const m = new THREE.Mesh(leafGeo(L, wid * (0.8 + R() * 0.4), { curl: curl * (0.7 + R() * 0.6), shape }), mat);
    const a = (i / n) * Math.PI * 2 + R() * 0.5;
    m.rotation.order = 'YXZ';
    m.rotation.y = a;
    m.rotation.x = -(Math.PI / 2 - lift) * (0.6 + R() * 0.6) * spread * 2;
    m.position.y = R() * 0.03;
    m.castShadow = true;
    g.add(m);
  }
  parent.add(g);
  return g;
}

// Laubwolke: Kern-Klumpen + viele einzelne Blätter (InstancedMesh)
function foliageCloud(parent, { clumps = 8, color = '#3f7230', spread = [1.4, 0.7, 1], size = 0.4, seed = 0.5, leafSize = 0.11 } = {}) {
  const R = rng(seed);
  const core = std(new THREE.Color(color).multiplyScalar(0.55).getStyle(), 1);
  const centers = [];
  for (let i = 0; i < clumps; i++) {
    const r = size * (0.7 + R() * 0.5);
    const c = new THREE.Vector3((R() - 0.5) * spread[0], (R() - 0.3) * spread[1], (R() - 0.5) * spread[2]);
    const m = new THREE.Mesh(blobGeo(r * 0.8, 0.5, 2 / r, R(), 16, 10), core);
    m.position.copy(c);
    parent.add(m);
    centers.push([c, r]);
  }
  const n = clumps * 90;
  const inst = new THREE.InstancedMesh(leafGeo(leafSize, leafSize * 0.6, { curl: 0.2 }), leafMat(color), n);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const [c, r] = centers[i % clumps];
    const dir = new THREE.Vector3(R() - 0.5, R() - 0.35, R() - 0.5).normalize();
    dummy.position.copy(c).addScaledVector(dir, r * (0.8 + R() * 0.3));
    dummy.lookAt(dummy.position.clone().add(dir));
    dummy.rotateX(Math.PI / 2 + (R() - 0.5));
    dummy.rotateY(R() * 6);
    const s = 0.8 + R() * 0.6;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    inst.setColorAt(i, col.setHSL(0.25 + (R() - 0.5) * 0.06, 0.45, 0.35 + R() * 0.25));
  }
  inst.castShadow = true;
  parent.add(inst);
  return inst;
}

// Wiegen im Wind
function sway(c, obj, amp = 0.03, speed = 1) {
  const s = nextSeed() * 10;
  const r0 = obj.rotation.clone();
  c.tick((t) => {
    obj.rotation.z = r0.z + Math.sin(t * speed + s) * amp;
    obj.rotation.x = r0.x + Math.sin(t * speed * 0.7 + s * 2) * amp * 0.6;
  });
}

function pot(g, color = '#9a4a2a', r = 0.18, h = 0.36) {
  lathe(g, [[0, 0], [r * 0.75, 0], [r * 0.9, h * 0.5], [r, h * 0.95], [r * 1.08, h], [r * 1.08, h * 1.06], [r * 0.95, h * 1.06], [r * 0.9, h * 0.9]], std(color, 0.85), 0, 0, 0, 28);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.92, 20), std('#2a1c10', 1));
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = h * 0.95;
  g.add(soil);
  return h * 0.95;
}

// ---------------------------------------------------------------------------
// Stoff
// ---------------------------------------------------------------------------
// Hängendes Tuch mit Falten (oben befestigt), wiegt sanft
function hangingCloth(parent, c, w, h, mat, { folds = 6, depth = 0.06, swing = 0.02, gather = 0, bottomFlare = 0.4 } = {}) {
  const sx = Math.max(12, folds * 4);
  const geo = new THREE.PlaneGeometry(w, h, sx, 14);
  geo.translate(0, -h / 2, 0);
  const p = geo.attributes.position;
  const base = Float32Array.from(p.array);
  const ph = nextSeed() * 10;
  const shape = (t) => {
    for (let i = 0; i < p.count; i++) {
      const x0 = base[i * 3];
      const y0 = base[i * 3 + 1];
      const v = -y0 / h; // 0 oben, 1 unten
      const u = x0 / w + 0.5;
      const fd = depth * (0.6 + v * bottomFlare);
      let z = Math.sin(u * folds * Math.PI * 2) * fd + Math.sin(u * folds * 4.7 + 1) * fd * 0.25;
      let x = x0 * (1 - gather * (1 - v));
      z += Math.sin(t * 0.9 + ph + u * 3) * swing * v * v;
      x += Math.sin(t * 0.7 + ph) * swing * 0.5 * v * v;
      p.setXYZ(i, x, y0, z + fd);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };
  shape(0);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  parent.add(m);
  if (swing > 0) {
    let k = 0;
    c.tick((t) => {
      if (k++ % 3 === 0 && m.visible) shape(t);
    });
  }
  return m;
}

// ---------------------------------------------------------------------------
// Partikel (Rauch, Dampf, Blasen, Glühwürmchen)
// ---------------------------------------------------------------------------
function emitter(parent, c, { count = 24, color = '#ffffff', size = 0.25, rise = 0.35, spread = 0.08, life = 4, opacity = 0.35, additive = false, drift = 0.05, grow = 2 } = {}) {
  const g = new THREE.Group();
  parent.add(g);
  const mat = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  const parts = [];
  for (let i = 0; i < count; i++) {
    const s = new THREE.Sprite(mat.clone());
    s.userData.noPick = true;
    g.add(s);
    parts.push({ s, age: (i / count) * life, ox: (Math.random() - 0.5) * spread, oz: (Math.random() - 0.5) * spread, ph: Math.random() * 6 });
  }
  c.tick((t, dt) => {
    for (const q of parts) {
      q.age += dt;
      if (q.age > life) {
        q.age -= life;
        q.ox = (Math.random() - 0.5) * spread;
        q.oz = (Math.random() - 0.5) * spread;
      }
      const k = q.age / life;
      q.s.position.set(q.ox + Math.sin(t * 0.8 + q.ph) * drift * k, k * rise * life, q.oz + Math.cos(t * 0.6 + q.ph) * drift * k);
      const sc = size * (1 + k * grow);
      q.s.scale.set(sc, sc, 1);
      q.s.material.opacity = opacity * Math.sin(Math.PI * k);
    }
  });
  return g;
}

function flyers(parent, c, { count = 6, color = '#fff2c0', radius = 0.35, size = 0.03, speed = 1.6, glow = false, wings = '#d8c8a0', height = 0 } = {}) {
  const g = group(parent, 0, height, 0);
  const items = [];
  for (let i = 0; i < count; i++) {
    const f = new THREE.Group();
    if (glow) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.scale.set(size * 4, size * 4, 1);
      s.userData.noPick = true;
      f.add(s);
    } else {
      const wm = std(wings, 0.8, 0, { side: THREE.DoubleSide });
      for (const d of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.CircleGeometry(size, 8, 0, Math.PI), wm);
        w.rotation.z = (d * Math.PI) / 2;
        w.userData.noPick = true;
        w.userData.d = d;
        f.add(w);
      }
    }
    g.add(f);
    items.push({ f, ph: Math.random() * 10, r: radius * (0.5 + Math.random() * 0.7), sp: speed * (0.6 + Math.random() * 0.8), h: Math.random() * radius });
  }
  c.tick((t) => {
    for (const q of items) {
      const a = t * q.sp + q.ph;
      q.f.position.set(Math.cos(a) * q.r, q.h + Math.sin(a * 2.3) * 0.08, Math.sin(a * 1.3) * q.r);
      q.f.rotation.y = -a;
      q.f.children.forEach((w) => {
        if (w.userData.d) w.rotation.y = w.userData.d * Math.abs(Math.sin(t * 28 + q.ph)) * 1.1;
      });
    }
  });
  return g;
}

// ---------------------------------------------------------------------------
// Tiere
// ---------------------------------------------------------------------------
const fur = (c) => std(c, 0.95, 0, { map: noiseTex('#ffffff', 0.18) });

function eye(parent, x, y, z, r, color = '#d8c040') {
  const e = sph(parent, r, std(color, 0.2, 0, { emissive: color, emissiveIntensity: 0.15 }), x, y, z, 12);
  sph(e, r * 0.55, std('#050505', 0.1), 0, 0, r * 0.6, 10).scale.set(0.5, 1, 0.5);
  return e;
}

// Fisch (entlang +x schwimmend)
function fishMesh(len, color, fin) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push(new THREE.Vector2(Math.sin(Math.PI * t) * len * 0.22 * (1 - t * 0.35), (t - 0.5) * len));
  }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), std(color, 0.35, 0.2));
  body.rotation.z = -Math.PI / 2;
  body.scale.set(1, 1, 0.55);
  g.add(body);
  const tail = new THREE.Shape();
  tail.moveTo(0, 0);
  tail.quadraticCurveTo(-len * 0.25, len * 0.22, -len * 0.32, len * 0.24);
  tail.lineTo(-len * 0.22, 0);
  tail.lineTo(-len * 0.32, -len * 0.24);
  tail.quadraticCurveTo(-len * 0.25, -len * 0.22, 0, 0);
  const tm = new THREE.Mesh(new THREE.ShapeGeometry(tail), std(fin || color, 0.5, 0, { side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
  const tg = group(g, -len * 0.45, 0, 0);
  tg.add(tm);
  g.userData.tail = tg;
  const e = sph(g, len * 0.045, std('#111', 0.1), len * 0.32, len * 0.05, len * 0.08, 8);
  sph(g, len * 0.045, std('#111', 0.1), len * 0.32, len * 0.05, -len * 0.08, 8);
  void e;
  g.traverse((o) => (o.userData.noPick = true));
  return g;
}

// ---------------------------------------------------------------------------
// Prop-Sammlung
// ---------------------------------------------------------------------------
export const ORGANIC = {
  // --- Felsen & Steine -----------------------------------------------------
  rock(p) {
    const g = new THREE.Group();
    const r = p.r || 0.35;
    const m = new THREE.Mesh(blobGeo(r, 0.7, 2.2 / r, nextSeed()), MAT.stone(p.color || '#7a6a58'));
    m.scale.set(1, p.flat || 0.7, 1);
    m.position.y = r * (p.flat || 0.7) * 0.75;
    m.rotation.y = nextSeed() * 6;
    g.add(m);
    return g;
  },

  // Eingestürzter Gang (ersetzt die alte, kantige Variante)
  rubble(p) {
    const g = new THREE.Group();
    const R = rng(0.37);
    const sm = MAT.stone(p.color || '#9a7a50');
    const back = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.2, 36, 32), sm);
    const bp = back.geometry.attributes.position;
    for (let i = 0; i < bp.count; i++) bp.setZ(i, fbm(bp.getX(i) * 2, bp.getY(i) * 2, 3) * 0.35);
    back.geometry.computeVertexNormals();
    back.position.set(0, 1.6, 0.05);
    g.add(back);
    for (let i = 0; i < 34; i++) {
      const s = 0.14 + R() * 0.42;
      const m = new THREE.Mesh(blobGeo(s, 0.9, 2.2 / s, R(), 16, 12), sm);
      const x = (R() - 0.5) * 4.2;
      const h = Math.max(0, 1.7 - Math.abs(x) * 0.55) * R();
      m.position.set(x, s * 0.55 + h, 0.15 + R() * 0.8);
      m.rotation.set(R() * 3, R() * 3, R() * 3);
      m.scale.y = 0.72;
      g.add(m);
    }
    // Staubrinnsal
    return g;
  },

  boulders(p) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const n = p.n || 6;
    for (let i = 0; i < n; i++) {
      const r = (p.r || 0.25) * (0.5 + R());
      const m = new THREE.Mesh(blobGeo(r, 0.8, 2.5 / r, R()), MAT.stone(p.color || '#6e604e'));
      m.scale.set(1, 0.65 + R() * 0.3, 0.9);
      m.position.set((R() - 0.5) * (p.w || 1.2), r * 0.5, (R() - 0.3) * (p.d || 0.6));
      m.rotation.set(R(), R() * 6, R());
      g.add(m);
    }
    return g;
  },

  stalactites(p, c) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const n = p.n || 14;
    const mat = MAT.stone(p.color || '#8a7a68');
    for (let i = 0; i < n; i++) {
      const len = 0.2 + R() * (p.len || 0.7);
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push(new THREE.Vector2(Math.max(0.004, (1 - t) ** 1.6 * (0.05 + len * 0.09) * (1 + 0.25 * Math.sin(t * 9 + i))), -t * len));
      }
      const m = new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(), 9), mat);
      m.position.set((R() - 0.5) * (p.w || c.W * 0.8), 0, (R() - 0.5) * (p.d || c.D * 0.8));
      g.add(m);
      if (R() > 0.7) {
        // Tropfen
        const d = sph(g, 0.008, std('#cfe8ff', 0.05, 0.2, { transparent: true, opacity: 0.8 }), m.position.x, -len, m.position.z, 6);
        d.userData.noPick = true;
        const ph = R() * 5;
        c.tick((t) => {
          const k = ((t * 0.35 + ph) % 1);
          d.position.y = -len - k * k * 2.4;
          d.visible = k < 0.95;
        });
      }
    }
    g.userData.noShadowCast = true;
    return g;
  },

  crystals(p) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const col = p.color || '#8ad8ff';
    const mat = std(col, 0.08, 0.1, { transparent: true, opacity: 0.82, emissive: col, emissiveIntensity: 0.35 });
    for (let i = 0; i < (p.n || 9); i++) {
      const h = (p.h || 0.5) * (0.4 + R() * 0.9);
      const r = h * 0.14;
      const geo = new THREE.CylinderGeometry(0, r, h * 0.25, 6);
      geo.translate(0, h * 0.875, 0);
      const shaft = new THREE.CylinderGeometry(r, r * 1.05, h * 0.75, 6);
      shaft.translate(0, h * 0.375, 0);
      const cg = new THREE.Group();
      cg.add(new THREE.Mesh(geo, mat), new THREE.Mesh(shaft, mat));
      cg.position.set((R() - 0.5) * 0.4, 0, (R() - 0.5) * 0.3);
      cg.rotation.set((R() - 0.5) * 0.9, R() * 6, (R() - 0.5) * 0.9);
      g.add(cg);
    }
    const L = new THREE.PointLight(col, 0.8, 2.5, 2);
    L.position.y = 0.4;
    g.add(L);
    g.userData.noShadowCast = true;
    return g;
  },

  // --- Pflanzen --------------------------------------------------------------
  fern(p, c) {
    const g = new THREE.Group();
    const h = p.pot === false ? 0 : pot(g, p.potColor);
    const top = group(g, 0, h, 0);
    const R = rng(nextSeed());
    const mat = leafMat(p.color || '#3e7a30');
    for (let i = 0; i < (p.n || 11); i++) {
      const frond = group(top, 0, 0, 0);
      const len = (p.size || 0.6) * (0.7 + R() * 0.5);
      // gefiederter Wedel: viele kleine Blättchen entlang einer Kurve
      const a = (i / (p.n || 11)) * Math.PI * 2 + R();
      frond.rotation.y = a;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        pts.push(new THREE.Vector3(0, Math.sin(t * 1.3) * len * 0.6, t * len));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      for (let k = 1; k < 14; k++) {
        const t = k / 14;
        const pos = curve.getPointAt(t);
        const tan = curve.getTangentAt(t);
        for (const d of [-1, 1]) {
          const lf = new THREE.Mesh(leafGeo(len * 0.22 * (1 - t * 0.7), 0.035, { curl: 0.1, shape: 'blade' }), mat);
          lf.position.copy(pos);
          lf.lookAt(pos.clone().add(new THREE.Vector3(d, 0, 0)));
          lf.rotateX(Math.PI / 2 - 0.3);
          lf.rotateY(Math.atan2(tan.y, tan.z) * 0.5);
          frond.add(lf);
        }
      }
      tube(frond, pts, 0.005, std('#355a22', 0.8), 12, 4);
      sway(c, frond, 0.02, 0.8 + R());
    }
    return g;
  },

  palm(p, c) {
    const g = new THREE.Group();
    const h0 = p.pot === false ? 0 : pot(g, p.potColor || '#7a5a3a', 0.24, 0.42);
    const H = p.h || 1.6;
    const R = rng(nextSeed());
    const trunkPts = [[0, h0, 0], [0.04, h0 + H * 0.4, 0.02], [0.02, h0 + H * 0.8, -0.02], [0.06, h0 + H, 0]];
    taperTube(g, trunkPts, 0.07, 0.04, std('#7a5a38', 0.95, 0, { map: noiseTex('#ffffff', 0.3) }), 20, 10);
    const crown = group(g, 0.06, h0 + H, 0);
    const mat = leafMat(p.color || '#3f7f2a');
    for (let i = 0; i < 9; i++) {
      const fr = group(crown, 0, 0, 0);
      fr.rotation.y = (i / 9) * Math.PI * 2 + R() * 0.4;
      const len = 0.9 + R() * 0.4;
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push(new THREE.Vector3(0, Math.sin(t * 2.2) * len * 0.3 - t * t * len * 0.25, t * len));
      }
      const cv = new THREE.CatmullRomCurve3(pts);
      for (let k = 2; k < 18; k++) {
        const t = k / 18;
        const pos = cv.getPointAt(t);
        for (const d of [-1, 1]) {
          const lf = new THREE.Mesh(leafGeo(0.32 * (1 - t * 0.5), 0.045, { curl: 0.3, shape: 'blade' }), mat);
          lf.position.copy(pos);
          lf.rotation.set(-0.9 - t * 0.6, d * 1.25, 0);
          fr.add(lf);
        }
      }
      tube(fr, pts, 0.008, std('#4a6a2a'), 10, 4);
      sway(c, fr, 0.03, 0.6 + R() * 0.5);
    }
    return g;
  },

  monstera(p, c) {
    const g = new THREE.Group();
    const h0 = p.pot === false ? 0 : pot(g, p.potColor || '#d8d0c0', 0.2, 0.38);
    const R = rng(nextSeed());
    const mat = leafMat(p.color || '#2f6a2a');
    for (let i = 0; i < (p.n || 8); i++) {
      const st = group(g, 0, h0, 0);
      const a = (i / (p.n || 8)) * Math.PI * 2 + R();
      const len = (p.size || 0.75) * (0.6 + R() * 0.5);
      const tip = new THREE.Vector3(Math.cos(a) * len * 0.5, len * (0.6 + R() * 0.4), Math.sin(a) * len * 0.5);
      tube(st, [[0, 0, 0], [tip.x * 0.3, tip.y * 0.7, tip.z * 0.3], tip], 0.008, std('#3a6a2a'), 10, 5);
      const lf = new THREE.Mesh(leafGeo(len * 0.55, len * 0.45, { curl: 0.25, fold: 0.15, shape: 'heart' }), mat);
      lf.position.copy(tip);
      lf.rotation.order = 'YXZ';
      lf.rotation.y = -a + Math.PI / 2;
      lf.rotation.x = -0.6 - R() * 0.6;
      st.add(lf);
      sway(c, st, 0.025, 0.7 + R());
    }
    return g;
  },

  // Blumen in Vase
  flowers(p, c) {
    const g = new THREE.Group();
    const vc = p.vase || '#2a4a6a';
    lathe(g, [[0, 0], [0.07, 0], [0.1, 0.08], [0.08, 0.2], [0.05, 0.27], [0.06, 0.3], [0.055, 0.3]], std(vc, 0.2, 0.1), 0, 0, 0, 24);
    const R = rng(nextSeed());
    const cols = p.colors || ['#e0304a', '#f2c040', '#f4f0f0', '#c060c0'];
    for (let i = 0; i < (p.n || 7); i++) {
      const a = R() * Math.PI * 2;
      const r = 0.05 + R() * 0.1;
      const top = new THREE.Vector3(Math.cos(a) * r, 0.5 + R() * 0.22, Math.sin(a) * r);
      const st = group(g, 0, 0, 0);
      tube(st, [[0, 0.28, 0], [top.x * 0.4, 0.4, top.z * 0.4], top], 0.004, std('#3a6a2a'), 8, 4);
      const head = group(st, top.x, top.y, top.z);
      const col = cols[i % cols.length];
      const pm = std(col, 0.55, 0, { side: THREE.DoubleSide });
      for (let k = 0; k < 6; k++) {
        const pe = new THREE.Mesh(leafGeo(0.05, 0.035, { curl: -0.5, shape: 'oval' }), pm);
        pe.rotation.order = 'YXZ';
        pe.rotation.y = (k / 6) * Math.PI * 2;
        pe.rotation.x = -1.1;
        head.add(pe);
      }
      sph(head, 0.014, std('#e8c040', 0.6), 0, 0.01, 0, 8);
      head.lookAt(top.clone().multiplyScalar(3).add(new THREE.Vector3(0, 2, 0)));
      const lf = new THREE.Mesh(leafGeo(0.08, 0.03, { curl: 0.2 }), leafMat('#3a7a2a'));
      lf.position.set(top.x * 0.5, 0.36, top.z * 0.5);
      lf.rotation.set(-0.8, a, 0);
      st.add(lf);
      sway(c, st, 0.015, 1 + R());
    }
    return g;
  },

  // Herabhängende Ranken an der Wand (oben befestigt)
  vines(p, c) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const w = p.w || 2;
    const top = p.top ?? c.H - 0.05;
    const mat = leafMat(p.color || '#3a7a2e');
    const stem = std('#4a5a2a', 0.85);
    for (let i = 0; i < (p.n || 7); i++) {
      const x = (R() - 0.5) * w;
      const len = (p.len || 1.4) * (0.4 + R() * 0.8);
      const st = group(g, x, top, 0.03);
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push(new THREE.Vector3(Math.sin(t * 5 + i) * 0.06, -t * len, 0.02 + Math.sin(t * 3 + i) * 0.04 + t * 0.06));
      }
      tube(st, pts, 0.006, stem, 24, 4);
      const cv = new THREE.CatmullRomCurve3(pts);
      for (let k = 0; k < Math.floor(len * 14); k++) {
        const t = R();
        const pos = cv.getPointAt(t);
        const lf = new THREE.Mesh(leafGeo(0.06 + R() * 0.05, 0.05 + R() * 0.03, { curl: 0.2, shape: 'heart' }), mat);
        lf.position.copy(pos);
        lf.rotation.set(-0.3 + R() * 0.6 - Math.PI, R() * 2 - 1, R() * 2 - 1);
        st.add(lf);
      }
      if (p.flowers && R() > 0.5) sph(st, 0.022, std(p.flowers, 0.5, 0, { emissive: p.flowers, emissiveIntensity: 0.2 }), pts[8].x, pts[8].y + 0.03, pts[8].z, 8);
      sway(c, st, 0.02, 0.5 + R() * 0.6);
    }
    g.userData.noShadowCast = true;
    return g;
  },

  // Baum (für Wald, Gewächshaus, Dschungel)
  tree(p, c) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const H = p.h || 2.6;
    const bark = std('#ffffff', 0.95, 0, { map: noiseTex(p.bark || '#5a4030', 0.35) });
    taperTube(g, [[0, 0, 0], [0.05, H * 0.35, 0.02], [-0.04, H * 0.7, 0], [0.02, H * 0.9, 0]], p.r || 0.16, 0.05, bark, 24, 12);
    // Wurzeln
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + R();
      taperTube(g, [[0, 0.25, 0], [Math.cos(a) * 0.2, 0.08, Math.sin(a) * 0.2], [Math.cos(a) * 0.4, -0.02, Math.sin(a) * 0.4]], 0.07, 0.01, bark, 10, 6);
    }
    const foliage = std(p.leaves || '#3a6a2a', 0.9, 0, { map: noiseTex('#ffffff', 0.4) });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + R();
      const end = new THREE.Vector3(Math.cos(a) * 0.7, H * (0.75 + R() * 0.2), Math.sin(a) * 0.5);
      taperTube(g, [[0, H * 0.55, 0], [end.x * 0.5, end.y * 0.95, end.z * 0.5], end], 0.06, 0.02, bark, 12, 6);
    }
    const crown = group(g, 0, H * 0.9, 0);
    foliageCloud(crown, { clumps: p.clumps || 8, color: p.leaves || '#3f7230', spread: [1.5, 0.75, 1.0], size: 0.42, seed: R() });
    sway(c, crown, 0.012, 0.4);
    return g;
  },

  mushrooms(p) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const col = p.color || '#c03a2a';
    for (let i = 0; i < (p.n ?? 6); i++) {
      const s = (p.size || 0.12) * (0.5 + R());
      const x = (R() - 0.5) * 0.5;
      const z = (R() - 0.5) * 0.3;
      lathe(g, [[0, 0], [s * 0.18, 0], [s * 0.14, s * 0.6], [s * 0.16, s * 0.75]], std('#efe6d0', 0.8), x, 0, z, 10);
      const cap = lathe(g, [[0, s * 1.05], [s * 0.3, s * 1.0], [s * 0.5, s * 0.85], [s * 0.55, s * 0.7], [s * 0.15, s * 0.72], [0, s * 0.72]], std(col, 0.5, 0, p.glow ? { emissive: col, emissiveIntensity: 0.6 } : {}), x, 0, z, 16);
      cap.rotation.z = (R() - 0.5) * 0.4;
      if (!p.glow) for (let k = 0; k < 4; k++) sph(cap, s * 0.06, std('#fff', 0.6), Math.cos(k * 1.7) * s * 0.3, s * 0.95, Math.sin(k * 1.7) * s * 0.3, 6);
    }
    if (p.glow) lampLight(g, { lights: [] }, 0, 0.15, 0, col, 0.6, 2, 2);
    return g;
  },

  // --- Stoff -----------------------------------------------------------------
  curtains(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.6;
    const h = p.h || 2.4;
    const top = p.top || h + 0.15;
    const col = p.color || '#7a1a22';
    cyl(g, 0.02, 0.02, w + 0.5, MAT.brass(), 0, top, 0.12).rotation.z = Math.PI / 2;
    g.children[g.children.length - 1].position.set(0, top, 0.12);
    const mat = std('#ffffff', 0.92, 0, { map: fabricTex(col, p.pattern || 'velvet'), side: THREE.DoubleSide });
    for (const d of [-1, 1]) {
      const cg = group(g, d * (w / 2 - w * 0.12), top - 0.02, 0.12);
      hangingCloth(cg, c, w * 0.38, h, mat, { folds: 5, depth: 0.05, swing: 0.025, gather: p.tied ? 0.45 : 0.1 });
      if (p.tied) torus(cg, 0.04, 0.012, MAT.brass(), d * -0.02, -h * 0.62, 0.08);
    }
    if (p.valance !== false) {
      const vg = group(g, 0, top + 0.02, 0.14);
      hangingCloth(vg, c, w + 0.3, 0.28, mat, { folds: 9, depth: 0.03, swing: 0 });
    }
    return g;
  },

  // Wandbehang / Fahne mit Bild
  banner(p, c) {
    const g = new THREE.Group();
    const w = p.w || 0.8;
    const h = p.h || 1.4;
    cyl(g, 0.018, 0.018, w + 0.16, MAT.wood('#3a2414'), 0, h, 0.04).rotation.z = Math.PI / 2;
    g.children[0].position.set(0, h, 0.04);
    const mat = p.art
      ? std('#ffffff', 0.9, 0, { map: svgTexture(c.viewSvg(p.art), 512), side: THREE.DoubleSide })
      : p.svg
        ? std('#ffffff', 0.9, 0, { map: svgTexture(p.svg, 512), side: THREE.DoubleSide })
        : std('#ffffff', 0.92, 0, { map: fabricTex(p.color || '#6a1a1a', 'plain', p.border || '#c9a23a'), side: THREE.DoubleSide });
    const cg = group(g, 0, h - 0.01, 0.05);
    hangingCloth(cg, c, w, h * 0.92, mat, { folds: 3, depth: 0.012, swing: 0.012, bottomFlare: 0.1 });
    return g;
  },

  // Tuch über einem Möbelstück (Geisterstimmung)
  sheet(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.2, h = p.h || 1, d = p.d || 0.6;
    const geo = new THREE.BoxGeometry(w, h, d, 16, 10, 8);
    const pp = geo.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      let x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i);
      const v = (y + h / 2) / h;
      const n = fbm(x * 3, y * 3, z * 3) - 0.5;
      const flare = (1 - v) * 0.12;
      x *= 1 + flare + n * 0.08;
      z *= 1 + flare + n * 0.08;
      if (v > 0.98) y += n * 0.04;
      pp.setXYZ(i, x, y + h / 2, z + d / 2 + 0.02);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, std('#ffffff', 0.95, 0, { map: fabricTex(p.color || '#d8d4c8', 'plain') }));
    g.add(m);
    return g;
  },

  cushions(p) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const cols = p.colors || ['#8a2a2a', '#c9a23a', '#2a4a6a', '#5a2a5a'];
    for (let i = 0; i < (p.n || 4); i++) {
      const m = new THREE.Mesh(blobGeo(0.22, 0.25, 4, R(), 18, 12), std('#ffffff', 0.95, 0, { map: fabricTex(cols[i % cols.length], i % 2 ? 'damask' : 'plain') }));
      m.scale.set(1, 0.42, 0.85);
      m.position.set((i - (p.n || 4) / 2 + 0.5) * 0.38 + (R() - 0.5) * 0.1, 0.09 + (i % 2) * 0.05, (R() - 0.5) * 0.2);
      m.rotation.set((R() - 0.5) * 0.4, R(), (R() - 0.5) * 0.4);
      g.add(m);
    }
    return g;
  },

  cobweb(p, c) {
    const g = new THREE.Group();
    const s = p.s || 0.7;
    const mat = new THREE.LineBasicMaterial({ color: '#e8e8e0', transparent: true, opacity: 0.4 });
    const pts = [];
    // Speichen von der Ecke (oben links an der Wand, in den Raum hinein)
    const spokes = 7;
    const end = (k) => {
      const a = (k / (spokes - 1)) * (Math.PI / 2);
      return new THREE.Vector3(Math.cos(a) * s, -Math.sin(a) * s, 0.02 + Math.sin(a * 2) * 0.05);
    };
    for (let k = 0; k < spokes; k++) pts.push(new THREE.Vector3(0, 0, 0), end(k));
    for (let r = 1; r <= 6; r++) {
      for (let k = 0; k < spokes - 1; k++) {
        const a = end(k).multiplyScalar(r / 6.5);
        const b = end(k + 1).multiplyScalar(r / 6.5);
        const mid = a.clone().add(b).multiplyScalar(0.5).multiplyScalar(0.94);
        pts.push(a, mid, mid, b);
      }
    }
    const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mat);
    l.userData.noPick = true;
    g.add(l);
    if (p.mirror) g.scale.x = -1;
    // Spinne am Faden
    const sp = group(g, s * 0.45, -s * 0.3, 0.04);
    sph(sp, 0.018, std('#111', 0.6), 0, 0, 0, 8);
    sph(sp, 0.012, std('#111', 0.6), 0, 0.02, 0, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      tube(sp, [[0, 0, 0], [Math.cos(a) * 0.03, 0.015, Math.sin(a) * 0.015], [Math.cos(a) * 0.045, -0.02, Math.sin(a) * 0.02]], 0.002, std('#111'), 4, 3);
    }
    const thread = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0)]), mat);
    sp.add(thread);
    c.tick((t) => {
      const y = -s * 0.3 - (Math.sin(t * 0.3) * 0.5 + 0.5) * 0.25;
      sp.position.y = y;
      thread.scale.y = -y - s * 0.3 + 0.3;
    });
    g.userData.noShadowCast = true;
    return g;
  },

  // Seilrolle / Tau
  rope(p) {
    const g = new THREE.Group();
    const pts = [];
    const turns = p.turns || 5;
    for (let i = 0; i <= turns * 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 0.12 + (i / (turns * 24)) * 0.12;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.03 + (i % 24 === 0 ? 0 : 0) + Math.floor(i / 24) * 0.012, Math.sin(a) * r));
    }
    tube(g, pts, 0.022, std('#b89a64', 0.95, 0, { map: noiseTex('#ffffff', 0.25) }), turns * 40, 6);
    return g;
  },

  // Fischernetz an der Wand
  net(p) {
    const g = new THREE.Group();
    const w = p.w || 1.6, h = p.h || 1.2;
    const pts = [];
    const n = 12;
    const sag = (u, v) => new THREE.Vector3((u - 0.5) * w * (1 - 0.15 * v), -v * h + Math.sin(u * Math.PI) * 0.15 * v, 0.03 + Math.sin(u * Math.PI) * 0.12 * v);
    for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) {
      pts.push(sag(i / n, j / n), sag(i / n, (j + 1) / n));
      pts.push(sag(j / n, i / n), sag((j + 1) / n, i / n));
    }
    const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#c8b080' }));
    l.position.y = h + (p.y0 || 0);
    l.userData.noPick = true;
    g.add(l);
    for (let k = 0; k < 4; k++) sph(g, 0.06, std('#d8a040', 0.3, 0.3), (k / 3 - 0.5) * w * 0.8, h * 0.4 + (k % 2) * 0.3, 0.1, 10);
    return g;
  },

  // --- Tiere -----------------------------------------------------------------
  cat(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#3a3a3c';
    const m = fur(col);
    const body = new THREE.Mesh(blobGeo(0.2, 0.15, 4, nextSeed()), m);
    body.scale.set(1.2, 0.55, 0.95);
    body.position.y = 0.1;
    g.add(body);
    const head = group(g, 0.2, 0.12, 0.12);
    const hm = new THREE.Mesh(blobGeo(0.085, 0.1, 6, nextSeed(), 18, 12), m);
    hm.scale.set(1, 0.85, 0.95);
    head.add(hm);
    for (const d of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 4), m);
      ear.position.set(0.01, 0.07, d * 0.045);
      ear.rotation.x = d * 0.25;
      head.add(ear);
      // geschlossene Augen
      const lid = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 4, 8, Math.PI), std('#111'));
      lid.position.set(0.075, 0.015, d * 0.035);
      lid.rotation.set(0, Math.PI / 2, Math.PI);
      head.add(lid);
    }
    sph(head, 0.01, std('#d08090', 0.5), 0.085, -0.01, 0, 6);
    head.rotation.z = -0.3;
    const tailPts = [[-0.22, 0.06, 0], [-0.25, 0.04, 0.15], [-0.1, 0.03, 0.26], [0.1, 0.03, 0.26]];
    const tail = group(g, 0, 0, 0);
    taperTube(tail, tailPts, 0.03, 0.018, m, 16, 6);
    const paws = [[0.18, 0.02, 0.2], [0.24, 0.02, 0.16]];
    paws.forEach((q) => sph(g, 0.035, m, ...q, 8).scale.set(1.3, 0.6, 1));
    const ph = nextSeed() * 10;
    c.tick((t) => {
      const b = 1 + Math.sin(t * 1.6 + ph) * 0.03;
      body.scale.set(1.2, 0.55 * b, 0.95 * b);
      tail.rotation.y = Math.sin(t * 0.5 + ph) * Math.max(0, Math.sin(t * 0.21)) * 0.25;
      head.rotation.y = Math.sin(t * 0.13 + ph) * 0.12;
    });
    return g;
  },

  parrot(p, c) {
    const g = new THREE.Group();
    // Ständer
    const by = p.stand === false ? 0 : 1.29;
    if (p.stand !== false) {
      cyl(g, 0.12, 0.15, 0.04, MAT.wood('#3a2414'));
      cyl(g, 0.015, 0.015, 1.25, MAT.wood('#5a3a20'));
      const bar = cyl(g, 0.012, 0.012, 0.4, MAT.wood('#5a3a20'), 0, 1.25, 0);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 1.27, 0);
    }
    const bird = group(g, 0, by, 0);
    if (p.s) bird.scale.setScalar(p.s);
    const col = p.color || '#d0282a';
    const bm = std(col, 0.6);
    const body = new THREE.Mesh(blobGeo(0.07, 0.1, 6, nextSeed(), 18, 12), bm);
    body.scale.set(0.8, 1.5, 0.85);
    body.position.y = 0.1;
    body.rotation.z = 0.15;
    bird.add(body);
    const head = group(bird, 0.02, 0.22, 0);
    sph(head, 0.05, bm, 0, 0, 0, 14);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 8), std('#e8e0c8', 0.4));
    beak.rotation.z = -Math.PI / 2 - 0.6;
    beak.position.set(0.05, -0.01, 0);
    head.add(beak);
    eye(head, 0.025, 0.012, 0.035, 0.009, '#f0f0e0');
    eye(head, 0.025, 0.012, -0.035, 0.009, '#f0f0e0');
    for (const d of [-1, 1]) {
      const w = new THREE.Mesh(leafGeo(0.17, 0.08, { curl: 0.1 }), std(p.wing || '#2a5ad0', 0.6, 0, { side: THREE.DoubleSide }));
      w.position.set(-0.01, 0.17, d * 0.055);
      w.rotation.set(0, 0, Math.PI - 0.25);
      bird.add(w);
    }
    const tail = new THREE.Mesh(leafGeo(0.22, 0.05, { curl: 0.05, shape: 'blade' }), std(p.wing || '#2a5ad0', 0.6, 0, { side: THREE.DoubleSide }));
    tail.position.set(-0.04, 0.04, 0);
    tail.rotation.z = Math.PI - 0.2;
    bird.add(tail);
    const ph = nextSeed() * 10;
    c.tick((t) => {
      const k = Math.sin(t * 0.9 + ph);
      head.rotation.y = Math.round(k * 2) * 0.35;
      head.rotation.z = Math.max(0, Math.sin(t * 2.7 + ph)) * 0.2;
      bird.position.y = by + Math.abs(Math.sin(t * 0.6)) * 0.008;
    });
    return g;
  },

  owl(p, c) {
    const g = new THREE.Group();
    const m = fur(p.color || '#8a6a48');
    const body = new THREE.Mesh(blobGeo(0.11, 0.12, 5, nextSeed()), m);
    body.scale.set(1, 1.4, 0.9);
    body.position.y = 0.15;
    g.add(body);
    const head = group(g, 0, 0.33, 0.01);
    const hm = new THREE.Mesh(blobGeo(0.09, 0.08, 6, nextSeed()), m);
    hm.scale.set(1.1, 0.9, 0.9);
    head.add(hm);
    const face = std('#e8d8b8', 0.9);
    const lids = [];
    for (const d of [-1, 1]) {
      const disk = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), face);
      disk.position.set(d * 0.042, 0, 0.078);
      head.add(disk);
      const e = eye(head, d * 0.042, 0, 0.085, 0.022, '#f0a020');
      e.rotation.y = 0;
      const lid = sph(head, 0.024, m, d * 0.042, 0, 0.083, 12);
      lid.scale.set(1, 0.05, 0.6);
      lids.push(lid);
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 5), m);
      tuft.position.set(d * 0.06, 0.08, 0.01);
      tuft.rotation.z = -d * 0.4;
      head.add(tuft);
    }
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 6), std('#3a3020'));
    beak.rotation.x = Math.PI;
    beak.position.set(0, -0.025, 0.09);
    head.add(beak);
    const ph = nextSeed() * 10;
    c.tick((t) => {
      const blink = (t + ph) % 4.3 < 0.15 ? 1 : 0.05;
      lids.forEach((l) => l.scale.set(1, blink, 0.6));
      const look = Math.sin(t * 0.25 + ph);
      head.rotation.y = Math.abs(look) > 0.7 ? Math.sign(look) * 0.9 : 0;
    });
    return g;
  },

  aquarium(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.0, h = p.h || 0.55, d = p.d || 0.4;
    const y0 = p.y0 ?? 0;
    if (p.stand !== false) box(g, w + 0.06, 0.8, d + 0.06, MAT.wood('#2a1a10'), 0, 0, d / 2 + 0.03);
    const base = p.stand !== false ? 0.8 : y0;
    const tank = group(g, 0, base, d / 2 + 0.03);
    const water = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.9, d), std('#2a8aa8', 0.1, 0, { transparent: true, opacity: 0.35, emissive: '#0a4a6a', emissiveIntensity: 0.4 }));
    water.position.y = h * 0.45;
    tank.add(water);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, h, d + 0.01), MAT.glass('#dff4ff', 0.12));
    glass.position.y = h / 2;
    tank.add(glass);
    box(tank, w + 0.02, 0.02, d + 0.02, MAT.black(), 0, h, 0);
    // Kies & Pflanzen
    const gravel = new THREE.Mesh(blobGeo(0.5, 0.3, 6, nextSeed(), 20, 8), std('#c8b088', 1));
    gravel.scale.set(w * 0.95, 0.06, d * 1.8);
    gravel.position.y = 0;
    tank.add(gravel);
    for (let i = 0; i < 5; i++) {
      const wg = group(tank, (i / 4 - 0.5) * w * 0.8, 0.02, (i % 2 - 0.5) * d * 0.4);
      for (let k = 0; k < 3; k++) {
        const lf = new THREE.Mesh(leafGeo(h * (0.4 + Math.random() * 0.4), 0.03, { shape: 'blade', curl: 0.1 }), leafMat('#2a8a3a'));
        lf.rotation.y = k * 2;
        wg.add(lf);
      }
      sway(c, wg, 0.1, 1.2);
    }
    const fishes = [];
    const cols = p.colors || ['#ff8a20', '#f0d040', '#3ab0e0', '#e04060', '#ffffff'];
    for (let i = 0; i < (p.n ?? 6); i++) {
      const f = fishMesh(0.08 + Math.random() * 0.05, cols[i % cols.length], null);
      tank.add(f);
      fishes.push({ f, ph: Math.random() * 10, sp: 0.3 + Math.random() * 0.4, y: h * (0.2 + Math.random() * 0.55) });
    }
    c.tick((t) => {
      for (const q of fishes) {
        const a = t * q.sp + q.ph;
        const x = Math.sin(a) * w * 0.38;
        const z = Math.sin(a * 0.7) * d * 0.25;
        const dx = Math.cos(a);
        q.f.position.set(x, q.y + Math.sin(a * 2) * 0.02, z);
        q.f.rotation.y = dx > 0 ? 0 : Math.PI;
        q.f.userData.tail.rotation.y = Math.sin(t * 9 + q.ph) * 0.4;
      }
    });
    const bub = group(tank, w * 0.35, 0.03, 0);
    emitter(bub, c, { count: 10, color: '#e8fbff', size: 0.012, rise: 0.14, spread: 0.03, life: 3.5, opacity: 0.8, grow: 0.3, drift: 0.01 });
    lampLight(tank, c, 0, h + 0.1, 0, '#8ae0ff', 0.6, 2, 2);
    return g;
  },

  // Fenster ins Meer (für Unterwasserräume), mit Fischschwarm und Tang
  seawindow(p, c) {
    const g = new THREE.Group();
    const r = p.r || 0.8;
    const y = p.y || 1.5;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 16, 48), MAT.steel('#6a747c'));
    ring.position.set(0, y, 0.08);
    g.add(ring);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      sph(g, 0.022, MAT.steel('#8a949c'), Math.cos(a) * (r + 0.04), y + Math.sin(a) * (r + 0.04), 0.15, 8);
    }
    // Meer als gemalte Tiefe
    const cv = document.createElement('canvas');
    cv.width = cv.height = 512;
    const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, p.top || '#1a6a8a');
    gr.addColorStop(0.6, p.mid || '#0a3550');
    gr.addColorStop(1, p.bottom || '#03141f');
    x.fillStyle = gr;
    x.fillRect(0, 0, 512, 512);
    x.globalAlpha = 0.12;
    x.fillStyle = '#bfefff';
    for (let i = 0; i < 6; i++) {
      x.beginPath();
      const x0 = 60 + i * 80;
      x.moveTo(x0, 0);
      x.lineTo(x0 + 30, 0);
      x.lineTo(x0 + 120, 512);
      x.lineTo(x0 + 50, 512);
      x.fill();
    }
    x.globalAlpha = 0.5;
    x.fillStyle = '#04202c';
    for (let i = 0; i < 9; i++) {
      x.beginPath();
      const x0 = i * 60 + 10;
      x.moveTo(x0, 512);
      x.quadraticCurveTo(x0 + 30, 380, x0 + 10, 260 + (i % 3) * 40);
      x.quadraticCurveTo(x0 + 40, 380, x0 + 26, 512);
      x.fill();
    }
    x.globalAlpha = 1;
    x.fillStyle = '#05161e';
    x.beginPath();
    x.moveTo(0, 512);
    for (let i = 0; i <= 16; i++) x.lineTo(i * 32, 470 - Math.sin(i * 1.3) * 18 - (i % 4) * 6);
    x.lineTo(512, 512);
    x.fill();
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sea = new THREE.Mesh(new THREE.CircleGeometry(r, 48), std('#ffffff', 1, 0, { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.9 }));
    sea.position.set(0, y, 0.02);
    g.add(sea);
    const fishes = [];
    const cols = p.colors || ['#9ad0e0', '#e0c060', '#c8d8e0', '#e08a50'];
    for (let i = 0; i < (p.n || 10); i++) {
      const f = fishMesh(0.06 + Math.random() * 0.05, cols[i % cols.length]);
      f.scale.z = 0.4;
      g.add(f);
      fishes.push({ f, ph: Math.random() * 10, sp: 0.06 + Math.random() * 0.06, yy: (Math.random() - 0.5) * r * 1.2, dir: Math.random() > 0.5 ? 1 : -1 });
    }
    c.tick((t) => {
      for (const q of fishes) {
        const k = (((t * q.sp + q.ph) % 1) * 2 - 1) * q.dir;
        const fx = k * r;
        const fy = q.yy + Math.sin(t * 0.8 + q.ph) * 0.05;
        q.f.position.set(fx, y + fy, 0.04);
        q.f.rotation.y = q.dir > 0 ? 0 : Math.PI;
        q.f.visible = Math.hypot(fx, fy) < r * 0.9;
        q.f.userData.tail.rotation.y = Math.sin(t * 8 + q.ph) * 0.4;
      }
    });
    const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 40), std('#9ad8ff', 0.02, 0.3, { transparent: true, opacity: 0.1 }));
    glass.position.set(0, y, 0.07);
    g.add(glass);
    lampLight(g, c, 0, y, 0.6, '#4ab8ff', 1.2, 4, 2);
    g.userData.noShadowCast = true;
    return g;
  },

  jellyfish(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#c890ff';
    const R = rng(nextSeed());
    const items = [];
    for (let i = 0; i < (p.n || 3); i++) {
      const j = group(g, (R() - 0.5) * 0.6, 0.4 + R() * 0.8, (R() - 0.5) * 0.3);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(col, 0.2, 0, { transparent: true, opacity: 0.55, emissive: col, emissiveIntensity: 0.8, side: THREE.DoubleSide }));
      j.add(bell);
      const tents = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const tg = group(j, Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05);
        taperTube(tg, [[0, 0, 0], [0.02, -0.12, 0], [-0.02, -0.25, 0.01], [0.01, -0.38, 0]], 0.006, 0.001, std(col, 0.3, 0, { transparent: true, opacity: 0.5, emissive: col, emissiveIntensity: 0.6 }), 12, 4);
        tents.push(tg);
      }
      j.traverse((o) => (o.userData.noPick = true));
      items.push({ j, bell, tents, ph: R() * 10, y0: j.position.y });
    }
    c.tick((t) => {
      for (const q of items) {
        const pulse = Math.sin(t * 2 + q.ph);
        q.bell.scale.set(1 + pulse * 0.08, 1 - pulse * 0.12, 1 + pulse * 0.08);
        q.j.position.y = q.y0 + Math.sin(t * 0.5 + q.ph) * 0.15;
        q.tents.forEach((tg, k) => (tg.rotation.z = Math.sin(t * 1.5 + k + q.ph) * 0.2));
      }
    });
    const L = new THREE.PointLight(col, 0.5, 2.5, 2);
    L.position.y = 0.8;
    g.add(L);
    g.userData.noShadowCast = true;
    return g;
  },

  snake(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#4a7a2a';
    const m = std('#ffffff', 0.5, 0.1, { map: noiseTex(col, 0.35) });
    const N = 40;
    const len = p.len || 1.2;
    const curve = (t, time) => {
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const a = u * Math.PI * 3.2;
        const r = 0.22 * (1 - u * 0.5);
        pts.push(new THREE.Vector3(Math.cos(a + time * 0.2) * r, 0.03 + (u > 0.85 ? (u - 0.85) * 1.4 : 0), Math.sin(a + time * 0.2) * r));
      }
      return pts;
    };
    void len;
    const geoFor = (time) => {
      const cv = new THREE.CatmullRomCurve3(curve(0, time));
      const geo = new THREE.TubeGeometry(cv, 60, 1, 8, false);
      const pp = geo.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const cc = cv.getPointAt(u);
        const r = 0.028 * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.08)) + 0.004;
        for (let j = 0; j <= 8; j++) {
          const k = i * 9 + j;
          v.fromBufferAttribute(pp, k).sub(cc).multiplyScalar(r).add(cc);
          pp.setXYZ(k, v.x, v.y, v.z);
        }
      }
      geo.computeVertexNormals();
      return { geo, cv };
    };
    let { geo, cv } = geoFor(0);
    const body = new THREE.Mesh(geo, m);
    g.add(body);
    const head = group(g, 0, 0, 0);
    const hm = sph(head, 0.035, m, 0, 0, 0, 12);
    hm.scale.set(1.5, 0.8, 1);
    eye(head, 0.03, 0.015, 0.02, 0.008, '#e0c020');
    eye(head, 0.03, 0.015, -0.02, 0.008, '#e0c020');
    const tongue = tube(head, [[0.05, 0, 0], [0.09, 0, 0], [0.11, 0.0, 0.01]], 0.002, std('#c02020'), 4, 3);
    let k = 0;
    c.tick((t) => {
      if (k++ % 4 === 0) {
        const r = geoFor(t);
        body.geometry.dispose();
        body.geometry = r.geo;
        cv = r.cv;
      }
      const pt = cv.getPointAt(1);
      const tan = cv.getTangentAt(1);
      head.position.copy(pt);
      head.rotation.y = Math.atan2(-tan.z, tan.x);
      tongue.visible = Math.sin(t * 6) > 0.6;
    });
    return g;
  },

  // Motten/Glühwürmchen/Schmetterlinge
  moths(p, c) {
    const g = new THREE.Group();
    flyers(g, c, { count: p.n || 5, radius: p.r || 0.3, glow: !!p.glow, color: p.color || '#c8ff80', wings: p.wings || '#d8c8a0', size: p.size || 0.025, speed: p.speed || 1.8 });
    g.userData.noShadowCast = true;
    return g;
  },

  // Vögel, die draußen vor einem Fenster vorbeiziehen (als Silhouetten)
  birdsky(p, c) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const birds = [];
    const m = std('#202020', 1, 0, { side: THREE.DoubleSide });
    for (let i = 0; i < (p.n || 4); i++) {
      const b = new THREE.Group();
      for (const d of [-1, 1]) {
        const w = new THREE.Mesh(leafGeo(0.08, 0.03, { curl: 0 }), m);
        w.rotation.z = d * Math.PI / 2;
        w.userData.d = d;
        b.add(w);
      }
      g.add(b);
      birds.push({ b, ph: R() * 10, y: R() * (p.h || 0.6), sp: 0.08 + R() * 0.05 });
    }
    c.tick((t) => {
      for (const q of birds) {
        const k = ((t * q.sp + q.ph) % 1) * 2 - 1;
        q.b.position.set(k * (p.w || 1) * 0.5, q.y + Math.sin(t + q.ph) * 0.03, 0);
        q.b.children.forEach((w) => (w.rotation.x = Math.sin(t * 8 + q.ph) * 0.6 * w.userData.d));
        q.b.visible = Math.abs(k) < 0.98;
      }
    });
    g.traverse((o) => (o.userData.noPick = true));
    return g;
  },

  // --- Rauch, Dampf, Feuer ---------------------------------------------------
  steam(p, c) {
    const g = new THREE.Group();
    emitter(g, c, { count: p.n || 18, color: p.color || '#e8eef4', size: p.size || 0.12, rise: p.rise || 0.3, spread: 0.06, life: p.life || 3.5, opacity: p.opacity || 0.22, drift: 0.12, grow: 2.5 });
    return g;
  },

  incense(p, c) {
    const g = new THREE.Group();
    lathe(g, [[0, 0], [0.06, 0], [0.07, 0.03], [0.05, 0.05], [0, 0.05]], MAT.brass());
    cyl(g, 0.002, 0.002, 0.22, std('#6a2a1a'), 0, 0.04, 0, 4).rotation.z = 0.15;
    const tip = group(g, 0.016, 0.255, 0);
    sph(tip, 0.004, MAT.emissive('#ff6a20', 2), 0, 0, 0, 6);
    emitter(tip, c, { count: 22, color: '#d8d8e0', size: 0.03, rise: 0.12, spread: 0.01, life: 5, opacity: 0.25, drift: 0.04, grow: 3 });
    return g;
  },

  campfire(p, c) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const m = new THREE.Mesh(blobGeo(0.09, 0.6, 12, R(), 12, 8), MAT.stone('#6a5a4a'));
      m.position.set(Math.cos(a) * 0.32, 0.04, Math.sin(a) * 0.32);
      g.add(m);
    }
    for (let i = 0; i < 4; i++) {
      const lg = cyl(g, 0.035, 0.04, 0.5, MAT.wood('#4a3020'), 0, 0.05, 0, 8);
      lg.rotation.set(Math.PI / 2 - 0.3, (i / 4) * Math.PI * 2, 0);
      lg.position.set(0, 0.12, 0);
    }
    const lit = p.lit === undefined ? true : p.lit;
    const f = flame(g, c, 0, 0.1, 0, { size: 0.28, intensity: 3, dist: 6, color: '#ff8a30' });
    const sm = group(g, 0, 0.5, 0);
    emitter(sm, c, { count: 16, color: '#555', size: 0.12, rise: 0.35, spread: 0.08, life: 4, opacity: 0.2, grow: 3 });
    const ember = group(g, 0, 0.2, 0);
    flyers(ember, c, { count: 6, glow: true, color: '#ff8a30', radius: 0.2, size: 0.008, speed: 2.5 });
    c.update(() => {
      const on = typeof lit === 'string' ? c.cond(lit) : lit;
      f.userData.setOn(on);
      sm.visible = ember.visible = on;
    });
    return g;
  },

  // Kessel mit blubbernder, leuchtender Flüssigkeit
  cauldron(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#3ad04a';
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      cyl(g, 0.02, 0.02, 0.18, MAT.iron(), Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2, 6);
    }
    lathe(g, [[0, 0.1], [0.2, 0.12], [0.3, 0.3], [0.29, 0.5], [0.26, 0.56], [0.28, 0.58], [0.25, 0.58]], std('#1a1a1c', 0.5, 0.6), 0, 0, 0, 32);
    const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.255, 28), std(col, 0.2, 0, { emissive: col, emissiveIntensity: 0.45 }));
    liquid.rotation.x = -Math.PI / 2;
    liquid.position.y = 0.52;
    g.add(liquid);
    const bubbles = [];
    for (let i = 0; i < 7; i++) {
      const b = sph(g, 0.03, std(col, 0.2, 0, { emissive: col, emissiveIntensity: 0.5 }), 0, 0.52, 0, 10);
      b.userData.noPick = true;
      bubbles.push({ b, ph: Math.random() * 3, x: (Math.random() - 0.5) * 0.3, z: (Math.random() - 0.5) * 0.3 });
    }
    c.tick((t) => {
      for (const q of bubbles) {
        const k = ((t * 0.8 + q.ph) % 1);
        q.b.position.set(q.x, 0.52, q.z);
        q.b.scale.setScalar(Math.sin(k * Math.PI) * 1.2 + 0.01);
      }
    });
    const st = group(g, 0, 0.6, 0);
    emitter(st, c, { count: 14, color: col, size: 0.1, rise: 0.25, spread: 0.2, life: 3, opacity: 0.18, grow: 2 });
    lampLight(g, c, 0, 0.8, 0, col, 1.6, 4, 2);
    if (p.fire !== false) {
      const fl = flame(g, c, 0, 0.0, 0, { size: 0.16, intensity: 1.2, dist: 3 });
      if (typeof p.fire === 'string') c.update(() => fl.userData.setOn(c.cond(p.fire)));
    }
    return g;
  },

  // Kerzengruppe mit tropfendem Wachs
  candles(p, c) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const wax = std(p.color || '#efe6cc', 0.55, 0, { emissive: '#ffcf8a', emissiveIntensity: 0.08 });
    for (let i = 0; i < (p.n || 5); i++) {
      const h = 0.08 + R() * 0.25;
      const r = 0.025 + R() * 0.02;
      const x = (R() - 0.5) * (p.w || 0.35);
      const z = (R() - 0.5) * 0.15;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        pts.push(new THREE.Vector2(r * (1 + (t < 0.15 ? (0.15 - t) * 3 : 0) + 0.1 * Math.sin(t * 17 + i)), t * h));
      }
      pts.push(new THREE.Vector2(r * 0.85, h + 0.005), new THREE.Vector2(0, h - 0.005));
      lathe(g, pts, wax, x, 0, z, 14);
      cyl(g, 0.0015, 0.0015, 0.015, std('#111'), x, h, z, 4);
      flame(g, c, x, h + 0.012, z, { size: 0.03, light: i === 0, intensity: 0.9, dist: 3 });
    }
    return g;
  },

  // Knochen/Schädel (Piraten, Gruft)
  skull(p) {
    const g = new THREE.Group();
    const m = std(p.color || '#e8dcc0', 0.7);
    const cr = new THREE.Mesh(blobGeo(0.09, 0.08, 6, nextSeed()), m);
    cr.scale.set(0.9, 0.95, 1.1);
    cr.position.y = 0.09;
    g.add(cr);
    const jaw = sph(g, 0.055, m, 0, 0.035, 0.035, 14);
    jaw.scale.set(1, 0.6, 1);
    for (const d of [-1, 1]) {
      const e = sph(g, 0.024, std('#120c08', 1), d * 0.034, 0.09, 0.08, 10);
      e.scale.set(1, 1.1, 0.5);
    }
    const n = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.025, 3), std('#120c08'));
    n.rotation.x = Math.PI;
    n.position.set(0, 0.06, 0.098);
    g.add(n);
    g.rotation.y = p.ry || 0;
    return g;
  },

  // Holzfässer-Stapel mit Taubändern
  barrels(p) {
    const g = new THREE.Group();
    const mk = (x, y, z, lay) => {
      const b = group(g, x, y, z);
      lathe(b, [[0, 0], [0.22, 0], [0.26, 0.15], [0.27, 0.3], [0.26, 0.45], [0.22, 0.6], [0, 0.6]], MAT.wood('#7a5230'), 0, 0, 0, 24);
      for (const yy of [0.08, 0.52]) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.01, 6, 28), MAT.iron());
        t.rotation.x = Math.PI / 2;
        t.position.y = yy;
        b.add(t);
      }
      if (lay) {
        b.children.forEach((ch) => (ch.position.y -= 0.3));
        b.rotation.z = Math.PI / 2;
      }
    };
    mk(-0.28, 0, 0.3);
    mk(0.28, 0, 0.3);
    if (p.n !== 2) mk(0, 0.87, 0.3, true);
    return g;
  },

  // Laterne mit Glühwürmchen oder Kerze
  lantern(p, c) {
    const g = new THREE.Group();
    const y = p.hang ? -0.4 : 0;
    const L = group(g, 0, y, p.hang ? 0 : 0);
    if (p.hang) {
      const ch = cyl(g, 0.004, 0.004, 0.4, MAT.iron(), 0, -0.4, 0, 4);
      void ch;
    }
    cyl(L, 0.08, 0.09, 0.02, MAT.iron());
    cyl(L, 0.07, 0.07, 0.2, MAT.glass('#ffe8b0', 0.25), 0, 0.02, 0, 12);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      cyl(L, 0.006, 0.006, 0.2, MAT.iron(), Math.cos(a) * 0.072, 0.02, Math.sin(a) * 0.072, 4);
    }
    lathe(L, [[0.09, 0.22], [0.05, 0.28], [0.012, 0.3], [0, 0.3]], MAT.iron(), 0, 0, 0, 12);
    torus(L, 0.03, 0.005, MAT.iron(), 0, 0.33, 0);
    if (p.fireflies) {
      flyers(group(L, 0, 0.08, 0), c, { count: 6, glow: true, color: '#d8ff6a', radius: 0.04, size: 0.007, speed: 2 });
      lampLight(L, c, 0, 0.12, 0, '#c8ff6a', 0.8, 3, 2);
    } else if (p.lit !== false) flame(L, c, 0, 0.05, 0, { size: 0.04, intensity: p.intensity || 1.4, dist: 5 });
    return g;
  },

  // Bild/Buch-Stapel unordentlich (organischer als Kästen: leicht gedreht)
  bookpile(p) {
    const g = new THREE.Group();
    const R = rng(nextSeed());
    const cols = ['#6b2a1e', '#2a4a3a', '#3a2a5a', '#7a5a20', '#1e3a5a', '#5a1a2a'];
    let y = 0;
    for (let i = 0; i < (p.n ?? 6); i++) {
      const w = 0.22 + R() * 0.1, h = 0.03 + R() * 0.03, d = 0.16 + R() * 0.05;
      const b = box(g, w, h, d, std(cols[i % cols.length], 0.8), (R() - 0.5) * 0.04, y, 0, (R() - 0.5) * 0.6);
      box(g, w - 0.01, h * 0.8, d - 0.008, std('#efe6cc', 0.9), b.position.x + 0.005, y + h * 0.1, 0.004, b.rotation.y);
      y += h;
    }
    return g;
  },

  // Bunter Teppich mit Wellen (statt flach)
  rugwave(p) {
    const g = new THREE.Group();
    const w = p.w || 2.2, d = p.d || 1.4;
    const geo = new THREE.PlaneGeometry(w, d, 40, 24);
    const pp = geo.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i);
      const z = Math.max(0, fbm(x * 1.5 + 3, y * 1.5, 1) - 0.55) * 0.12 + Math.max(0, Math.sin(x * 3 + 1) * 0.015);
      pp.setZ(i, z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, std('#ffffff', 0.98, 0, { map: fabricTex(p.color || '#7a1a1a', p.pattern || 'damask', p.border || '#c9a23a'), side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.005;
    g.add(m);
    return g;
  },
};

Object.assign(PROPS, ORGANIC);

// ---------------------------------------------------------------------------
// Raumhülle verformen (Höhle, Grabkammer, Dschungel)
// ---------------------------------------------------------------------------
export function roughenPlane(mesh, amp, freq, seed = 1, inward = new THREE.Vector3(0, 0, 1)) {
  const geo = mesh.geometry;
  const p = geo.attributes.position;
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const edge = 0.35;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const n = fbm(x * freq + seed * 17, y * freq + seed * 5, seed * 3, 4);
    const ex = Math.min(x - bb.min.x, bb.max.x - x, y - bb.min.y, bb.max.y - y);
    const k = sstep(Math.min(1, Math.max(0, ex / edge)));
    // nur nach außen (weg vom Raum) verschieben, damit Requisiten frei bleiben
    p.setZ(i, p.getZ(i) - n * amp * k);
  }
  geo.computeVertexNormals();
  void inward;
}

export { blobGeo, tube, taperTube, leafGeo, leafMat, leafRosette, foliageCloud, sway, pot, hangingCloth, emitter, flyers, fishMesh, eye, fur, rng, nextSeed };
