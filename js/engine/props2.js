// Themen-Requisiten für die Kapitel 4–18 (Schiff, Turm, Tiefsee, Dschungel, Zirkus, Zug, Garten,
// Raumschiff, Moorwald, Kloster, Runenhalle, Museum, Wilder Westen, Höhle, Luftschiff).
import * as THREE from 'three';
import { PROPS, std, MAT, box, cyl, sph, plane, lathe, torus, group, flame, lampLight, animate, svgMat, condOrBool } from './props.js';
import { blobGeo, tube, taperTube, leafRosette, foliageCloud, sway, pot, hangingCloth, emitter, flyers, eye, fur, nextSeed } from './organic.js';
import { svgTexture, fabricTex, noiseTex, glowTexture } from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rough = (c, r = 0.7, m = 0) => std(c, r, m, { map: noiseTex('#ffffff', 0.12) });
const glowSprite = (parent, color, size, x = 0, y = 0, z = 0, opacity = 0.6) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity }));
  s.scale.set(size, size, 1);
  s.position.set(x, y, z);
  s.userData.noPick = true;
  parent.add(s);
  return s;
};
// Klappe/Deckel animiert öffnen
const opener = (c, cond, fn, speed = 2) => {
  if (!cond) return;
  const set = animate(c, fn, speed);
  c.update(() => set(condOrBool(c, cond) ? 1 : 0));
};
const showIf = (c, obj, cond) => cond && c.update(() => (obj.visible = condOrBool(c, cond)));

const P2 = {
  // ------------------------------------------------------------------ Schiff
  shipwheel(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood(p.color || '#6a3a1a', 0.5);
    const r = p.r || 0.45;
    if (!p.wall) {
      box(g, 0.22, 0.95, 0.2, MAT.wood('#4a2a12'), 0, 0, -0.05);
    }
    const w = group(g, 0, p.wall ? 0 : 1.05, p.wall ? 0.08 : 0.08);
    torus(w, r, 0.035, wm, 0, 0, 0, 40);
    torus(w, r * 0.32, 0.04, wm, 0, 0, 0, 24);
    cyl(w, 0.07, 0.07, 0.1, MAT.brass(), 0, -0.05, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const s = group(w, 0, 0, 0);
      s.rotation.z = a;
      cyl(s, 0.018, 0.022, r * 1.3, wm, 0, 0, 0, 8);
      lathe(s, [[0, 0], [0.03, 0.02], [0.035, 0.08], [0.02, 0.14], [0, 0.16]], wm, 0, r * 1.02, 0, 10);
    }
    const ph = nextSeed() * 10;
    c.tick((t) => (w.rotation.z = Math.sin(t * 0.3 + ph) * 0.15));
    return g;
  },

  cannon(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood('#4a2a12');
    box(g, 0.55, 0.22, 0.9, wm, 0, 0.12, 0);
    for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.32]) {
      const wh = cyl(g, 0.13, 0.13, 0.06, wm, x, 0.13, z, 16);
      wh.rotation.z = Math.PI / 2;
      wh.position.y = 0.13;
    }
    const iron = std('#1e1e20', 0.45, 0.85);
    const barrel = lathe(g, [[0, -0.05], [0.17, -0.05], [0.18, 0.05], [0.16, 0.15], [0.14, 0.7], [0.15, 0.95], [0.12, 0.97], [0.09, 0.96], [0.08, 0.5], [0, 0.5]], iron, 0, 0.42, -0.3, 24);
    barrel.rotation.x = Math.PI / 2 - 0.08;
    sph(g, 0.15, iron, 0, 0.42, -0.36, 16);
    if (p.balls) for (let i = 0; i < 3; i++) sph(g, 0.07, iron, 0.45 + (i % 2) * 0.14, 0.07 + (i === 2 ? 0.11 : 0), 0.3 + (i === 2 ? 0.07 : 0), 12);
    return g;
  },

  anchor(p) {
    const g = new THREE.Group();
    const m = std('#2a2a2c', 0.6, 0.7, { map: noiseTex('#ffffff', 0.25) });
    const s = p.s || 1;
    const a = group(g, 0, 0, 0.12);
    a.scale.setScalar(s);
    cyl(a, 0.04, 0.04, 1.1, m, 0, 0.15, 0, 12);
    const bar = cyl(a, 0.03, 0.03, 0.6, m, 0, 0, 0, 10);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.05, 0);
    torus(a, 0.08, 0.025, m, 0, 1.33, 0, 16);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 28, Math.PI), m);
    arc.rotation.z = Math.PI;
    arc.position.y = 0.55;
    a.add(arc);
    for (const d of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), m);
      f.position.set(d * 0.42, 0.62, 0);
      f.rotation.z = -d * 0.5;
      a.add(f);
    }
    if (p.rope !== false) tube(g, [V(0, 1.45, 0.12), V(0.15, 1.6, 0.1), V(0.3, 1.4, 0.08), V(0.45, 1.0, 0.06), V(0.5, 0.3, 0.1)], 0.025, std('#a8885a', 0.95), 24, 6);
    return g;
  },

  hammock(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.8;
    const curve = new THREE.CatmullRomCurve3([V(-w / 2, 1.5, 0.35), V(-w / 4, 0.95, 0.35), V(0, 0.85, 0.35), V(w / 4, 0.95, 0.35), V(w / 2, 1.5, 0.35)]);
    const geo = new THREE.TubeGeometry(curve, 30, 0.28, 10, false);
    geo.scale(1, 0.35, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) * 1 + 0.6);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, std('#ffffff', 0.95, 0, { map: fabricTex(p.color || '#c8b48a', 'stripes'), side: THREE.DoubleSide }));
    const hg = group(g, 0, 0, 0);
    hg.add(m);
    for (const d of [-1, 1]) tube(g, [V(d * w / 2, 1.1, 0.35), V(d * (w / 2 + 0.15), 1.6, 0.2), V(d * (w / 2 + 0.2), 2.1, 0.02)], 0.012, std('#9a8058', 0.95), 10, 5);
    if (p.blanket !== false) {
      const b = new THREE.Mesh(blobGeo(0.2, 0.3, 3, nextSeed()), std('#ffffff', 0.95, 0, { map: fabricTex('#6a2a2a', 'plain') }));
      b.scale.set(1.4, 0.35, 0.7);
      b.position.set(0.2, 0.98, 0.35);
      hg.add(b);
    }
    if (p.sleeper) {
      const head = group(hg, -w / 2 + 0.42, 1.12, 0.35);
      sph(head, 0.11, std('#e0b090', 0.6), 0, 0, 0, 16);
      sph(head, 0.035, std('#c07a60', 0.5), 0.02, -0.01, 0.1, 8);
      const hat = new THREE.Mesh(blobGeo(0.1, 0.25, 3, nextSeed(), 14, 10), std('#f4f2ea', 0.9));
      hat.scale.set(1.1, 1.3, 1.1);
      hat.position.set(-0.06, 0.1, 0);
      hat.rotation.z = 0.8;
      head.add(hat);
      const body = new THREE.Mesh(blobGeo(0.25, 0.2, 2.5, nextSeed(), 20, 12), std('#ffffff', 0.95, 0, { map: fabricTex('#7a5a3a', 'plain') }));
      body.scale.set(2.4, 0.55, 0.9);
      body.position.set(0.05, 1.0, 0.35);
      hg.add(body);
      const zz = emitter(hg, c, { count: 4, color: '#ffffff', size: 0.04, rise: 0.08, spread: 0.02, life: 3, opacity: 0.5, drift: 0.05, grow: 1 });
      zz.position.set(-w / 2 + 0.5, 1.25, 0.4);
    }
    const ph = nextSeed() * 10;
    c.tick((t) => (hg.rotation.x = Math.sin(t * 0.6 + ph) * 0.03));
    return g;
  },

  bottleship(p) {
    const g = new THREE.Group();
    // Holzständer
    box(g, 0.4, 0.04, 0.14, MAT.wood('#5a3416'), 0, 0, 0);
    const b = group(g, 0, 0.13, 0);
    const glass = std('#bfe0d8', 0.05, 0.1, { transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    const bt = lathe(b, [[0, -0.2], [0.09, -0.2], [0.095, -0.18], [0.095, 0.12], [0.06, 0.18], [0.03, 0.2], [0.03, 0.27], [0, 0.27]], glass, 0, 0, 0, 24);
    bt.rotation.z = Math.PI / 2;
    cyl(b, 0.028, 0.028, 0.03, MAT.wood('#8a6030'), -0.28, -0.015, 0).rotation.z = Math.PI / 2;
    const ship = group(b, 0, -0.07, 0);
    box(ship, 0.2, 0.035, 0.05, MAT.wood('#3a1e0a'), 0, 0, 0);
    for (const x of [-0.05, 0.04]) {
      cyl(ship, 0.004, 0.004, 0.11, MAT.wood('#2a1808'), x, 0.03, 0, 6);
      plane(ship, 0.06, 0.06, std('#f0e6cc', 0.9, 0, { side: THREE.DoubleSide }), x, 0.09, 0.006);
    }
    plane(ship, 0.04, 0.025, std(p.flag || '#111', 0.9, 0, { side: THREE.DoubleSide }), -0.03, 0.135, 0.004);
    return g;
  },

  mast(p, c) {
    const g = new THREE.Group();
    const h = p.h || 3.4;
    cyl(g, 0.11, 0.14, h, MAT.wood('#6a4422', 0.6), 0, 0, 0.2, 16);
    torus(g, 0.15, 0.03, MAT.iron(), 0, 0.7, 0.2, 16).rotation.x = Math.PI / 2;
    torus(g, 0.13, 0.03, MAT.iron(), 0, 2.2, 0.2, 16).rotation.x = Math.PI / 2;
    for (const d of [-1, 1]) tube(g, [V(0, h - 0.3, 0.2), V(d * 0.6, h * 0.5, 0.4), V(d * 1.2, 0.05, 0.6)], 0.014, std('#a8885a', 0.95), 16, 5);
    // aufgerollte Leine
    for (let i = 0; i < 5; i++) torus(g, 0.16 - i * 0.012, 0.022, std('#b09060', 0.95), 0.35, 0.03 + i * 0.035, 0.45, 18).rotation.x = Math.PI / 2;
    return g;
  },

  // Laterne mit hin- und herschwingender Bewegung (Seegang)
  swinglamp(p, c) {
    const g = new THREE.Group();
    const L = p.len || 0.5;
    cyl(g, 0.01, 0.01, 0.04, MAT.iron(), 0, -0.04, 0);
    const s = group(g, 0, -0.02, 0);
    tube(s, [V(0, 0, 0), V(0, -L, 0)], 0.006, MAT.iron(), 4, 4);
    const lamp = group(s, 0, -L - 0.32, 0);
    const brass = MAT.brass();
    cyl(lamp, 0.09, 0.1, 0.03, brass);
    cyl(lamp, 0.07, 0.07, 0.2, MAT.glass('#ffe0a0', 0.35), 0, 0.03, 0, 16);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      cyl(lamp, 0.006, 0.006, 0.2, brass, Math.cos(a) * 0.075, 0.03, Math.sin(a) * 0.075, 5);
    }
    lathe(lamp, [[0.09, 0], [0.06, 0.07], [0.02, 0.1], [0.02, 0.12], [0, 0.12]], brass, 0, 0.23, 0, 16);
    torus(lamp, 0.03, 0.006, brass, 0, 0.37, 0, 10);
    flame(lamp, c, 0, 0.06, 0, { size: 0.05, color: p.color || '#ffb050', light: true, intensity: p.intensity || 2.2, dist: p.dist || 7 });
    const ph = nextSeed() * 10;
    c.tick((t) => (s.rotation.z = Math.sin(t * 0.8 + ph) * (p.amp || 0.1)));
    return g;
  },

  // ------------------------------------------------------------------ Alchemie / Magie
  crystalball(p, c) {
    const g = new THREE.Group();
    const base = MAT.brass();
    lathe(g, [[0, 0], [0.13, 0], [0.12, 0.03], [0.06, 0.08], [0.09, 0.13], [0, 0.13]], base, 0, 0, 0, 24);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      tube(g, [V(Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05), V(Math.cos(a) * 0.11, 0.18, Math.sin(a) * 0.11), V(Math.cos(a) * 0.08, 0.24, Math.sin(a) * 0.08)], 0.008, base, 8, 5);
    }
    const col = p.color || '#8a6aff';
    const ball = sph(g, 0.14, std(col, 0.05, 0.1, { transparent: true, opacity: 0.55, emissive: new THREE.Color(col), emissiveIntensity: 0.4 }), 0, 0.26, 0, 32);
    const core = glowSprite(g, col, 0.35, 0, 0.26, 0, 0.7);
    const L = lampLight(g, c, 0, 0.3, 0.1, col, 1.2, 3);
    const lit = p.lit === undefined ? true : p.lit;
    c.update(() => {
      const on = condOrBool(c, lit);
      core.visible = on;
      L.intensity = on ? 1.2 : 0;
      ball.material.emissiveIntensity = on ? 0.5 : 0.02;
    });
    c.tick((t) => core.material.opacity = 0.5 + Math.sin(t * 1.7) * 0.2);
    return g;
  },

  alembic(p, c) {
    const g = new THREE.Group();
    const glass = (col) => std(col, 0.05, 0.1, { transparent: true, opacity: 0.45, emissive: new THREE.Color(col), emissiveIntensity: 0.25 });
    // Ständer + Brenner
    cyl(g, 0.12, 0.14, 0.02, MAT.iron());
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      cyl(g, 0.008, 0.008, 0.22, MAT.iron(), Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1, 6);
    }
    flame(g, c, 0, 0.05, 0, { size: 0.03, color: '#60a0ff', light: false });
    // Kolben
    lathe(g, [[0, 0], [0.09, 0.02], [0.13, 0.12], [0.1, 0.22], [0.035, 0.27], [0.03, 0.36], [0, 0.36]], glass(p.color || '#40d080'), 0, 0.2, 0, 24);
    tube(g, [V(0, 0.55, 0), V(0.12, 0.62, 0), V(0.35, 0.5, 0), V(0.5, 0.3, 0)], 0.012, glass('#d8f0ff'), 20, 6);
    lathe(g, [[0, 0], [0.07, 0.01], [0.09, 0.08], [0.06, 0.15], [0.03, 0.18], [0, 0.18]], glass(p.color2 || '#e0a020'), 0.5, 0.12, 0, 20);
    box(g, 0.18, 0.12, 0.18, MAT.wood('#4a2a12'), 0.5, 0, 0);
    emitter(g, c, { count: 10, color: p.color || '#80ffb0', size: 0.05, rise: 0.05, spread: 0.04, life: 3, opacity: 0.3, additive: true }).position.set(0, 0.55, 0);
    return g;
  },

  hourglass(p, c) {
    const g = new THREE.Group();
    const s = p.s || 1;
    const h = group(g);
    h.scale.setScalar(s);
    const wood = MAT.wood('#4a2a12');
    cyl(h, 0.13, 0.13, 0.03, wood, 0, 0, 0);
    cyl(h, 0.13, 0.13, 0.03, wood, 0, 0.47, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      lathe(h, [[0.012, 0], [0.018, 0.1], [0.012, 0.22], [0.018, 0.34], [0.012, 0.44]], wood, Math.cos(a) * 0.105, 0.03, Math.sin(a) * 0.105, 8);
    }
    lathe(h, [[0, 0], [0.08, 0.02], [0.09, 0.1], [0.05, 0.18], [0.012, 0.22], [0.05, 0.26], [0.09, 0.34], [0.08, 0.42], [0, 0.44]], std('#e8f0f0', 0.05, 0.1, { transparent: true, opacity: 0.3 }), 0, 0.03, 0, 24);
    const sand = std(p.color || '#e0b860', 0.9);
    const top = lathe(h, [[0, 0], [0.07, 0.01], [0.075, 0.04], [0.04, 0.0]], sand, 0, 0.3, 0, 18);
    const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.08, 18), sand);
    bottom.position.y = 0.1;
    h.add(bottom);
    const stream = cyl(h, 0.003, 0.003, 0.18, sand, 0, 0.1, 0, 5);
    c.tick((t) => {
      const k = (t * 0.03) % 1;
      top.scale.set(1 - k * 0.6, 1 - k * 0.8, 1 - k * 0.6);
      bottom.scale.set(0.6 + k * 0.4, 0.5 + k * 0.5, 0.6 + k * 0.4);
      stream.visible = k < 0.97;
    });
    return g;
  },

  // Kräuterbündel, die von der Decke/einem Balken hängen
  herbs(p, c) {
    const g = new THREE.Group();
    const n = p.n || 5;
    const w = p.w || 1.4;
    const beam = box(g, w + 0.2, 0.08, 0.08, MAT.wood('#3a2210'), 0, -0.08, 0);
    void beam;
    const cols = ['#5a7a32', '#7a8a3a', '#8a5a7a', '#a08a3a', '#4a6a3a', '#6a4a2a'];
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + 0.5) * (w / n);
      const b = group(g, x, -0.08, 0);
      const L = 0.15 + ((i * 37) % 10) / 50;
      tube(b, [V(0, 0, 0), V(0, -L, 0)], 0.004, std('#a08860', 0.95), 4, 4);
      const bunch = group(b, 0, -L, 0);
      bunch.rotation.x = Math.PI;
      leafRosette(bunch, 9, { len: 0.22, wid: 0.04, color: cols[i % cols.length], lift: 0.15, curl: 0.1, shape: 'blade', spread: 0.1 });
      torus(bunch, 0.02, 0.006, std('#c03020', 0.8), 0, 0.01, 0, 8).rotation.x = Math.PI / 2;
      sway(c, b, 0.04, 0.5 + i * 0.1);
    }
    return g;
  },

  broom(p) {
    const g = new THREE.Group();
    const b = group(g, 0, 0, 0.12);
    b.rotation.z = p.lean ?? 0.15;
    taperTube(b, [V(0, 0.3, 0), V(0.01, 0.9, 0.01), V(-0.01, 1.5, 0)], 0.022, 0.016, MAT.wood('#6a4a2a'), 12, 6);
    const tw = std('#b89858', 0.95);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const r = 0.03 + (i % 3) * 0.02;
      tube(b, [V(0, 0.36, 0), V(Math.cos(a) * r, 0.2, Math.sin(a) * r), V(Math.cos(a) * r * 1.8, 0.0, Math.sin(a) * r * 1.8)], 0.004, tw, 4, 3);
    }
    torus(b, 0.035, 0.008, std('#5a3a1a', 0.9), 0, 0.32, 0, 10).rotation.x = Math.PI / 2;
    return g;
  },

  // ------------------------------------------------------------------ Tiefsee
  divehelmet(p) {
    const g = new THREE.Group();
    const cu = std('#b87333', 0.35, 0.85, { map: noiseTex('#ffffff', 0.18) });
    const brass = MAT.brass();
    box(g, 0.5, 0.06, 0.4, MAT.wood('#3a2210'));
    lathe(g, [[0, 0.06], [0.24, 0.06], [0.26, 0.1], [0.2, 0.14]], cu, 0, 0, 0, 24);
    const head = sph(g, 0.2, cu, 0, 0.32, 0, 28);
    head.scale.y = 1.1;
    for (const [x, y, z, r] of [[0, 0.32, 0.19, 0.08], [0.18, 0.32, 0.05, 0.05], [-0.18, 0.32, 0.05, 0.05]]) {
      const ring = torus(g, r, 0.018, brass, x, y, z, 20);
      ring.lookAt(V(x * 3, y, z * 3 + (z > 0.1 ? 1 : 0)));
      const gl = sph(g, r * 0.95, std('#1a2a30', 0.05, 0.3), x, y, z - 0.02, 16);
      gl.scale.z = 0.4;
      gl.lookAt(V(x * 3, y, z * 3 + 1));
    }
    for (let i = 0; i < 3; i++) cyl(g, 0.006, 0.006, 0.06, brass, -0.07 + i * 0.07, 0.29, 0.23, 6).rotation.z = Math.PI / 2;
    return g;
  },

  bubbles(p, c) {
    const g = new THREE.Group();
    emitter(g, c, { count: p.n || 26, color: '#bfefff', size: 0.04, rise: 0.4, spread: p.spread || 0.4, life: 5, opacity: 0.6, additive: true, drift: 0.1, grow: 0.3 });
    return g;
  },

  // ------------------------------------------------------------------ Dschungel / Höhle
  idol(p, c) {
    const g = new THREE.Group();
    const s = p.s || 1;
    const col = p.color || '#7a7a62';
    const sm = std('#ffffff', 0.95, 0, { map: noiseTex(col, 0.3) });
    const head = new THREE.Mesh(blobGeo(0.4, 0.12, 2.5, nextSeed(), 30, 20), sm);
    head.scale.set(0.9 * s, 1.25 * s, 0.8 * s);
    head.position.y = 0.5 * s;
    g.add(head);
    const f = group(g, 0, 0.5 * s, 0.3 * s);
    f.scale.setScalar(s);
    // Brauen, Nase, Mund
    const dark = std('#ffffff', 0.95, 0, { map: noiseTex('#4a4a3a', 0.3) });
    box(f, 0.5, 0.07, 0.08, sm, 0, 0.14, 0.02);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 4), sm);
    nose.position.set(0, 0.0, 0.05);
    nose.rotation.x = -0.3;
    f.add(nose);
    box(f, 0.32, 0.06, 0.06, dark, 0, -0.2, 0.0);
    for (const d of [-1, 1]) {
      const e = sph(f, 0.07, dark, d * 0.14, 0.07, 0.0, 14);
      e.scale.z = 0.4;
      if (p.eyes) {
        const gem = sph(f, 0.04, std(p.eyes, 0.2, 0.1, { emissive: new THREE.Color(p.eyes), emissiveIntensity: 1.2 }), d * 0.14, 0.07, 0.03, 12);
        showIf(c, gem, p.eyesOn);
      }
    }
    // Moos
    if (p.moss !== false) {
      const moss = new THREE.Mesh(blobGeo(0.3, 0.5, 4, nextSeed(), 20, 12), std('#4a6a2a', 1));
      moss.scale.set(1.1 * s, 0.3 * s, 0.9 * s);
      moss.position.set(0, 0.95 * s, 0);
      g.add(moss);
    }
    return g;
  },

  totem(p, c) {
    const g = new THREE.Group();
    const cols = p.colors || ['#a03a2a', '#2a6a8a', '#d8a030', '#3a7a3a'];
    const n = cols.length;
    const wood = (cl) => std('#ffffff', 0.8, 0, { map: noiseTex(cl, 0.2) });
    for (let i = 0; i < n; i++) {
      const y = i * 0.45;
      const seg = new THREE.Mesh(blobGeo(0.22, 0.06, 3, nextSeed(), 20, 12), wood(cols[i]));
      seg.scale.set(1, 1.0, 0.95);
      seg.position.y = y + 0.22;
      g.add(seg);
      for (const d of [-1, 1]) {
        const e = sph(g, 0.045, std('#f0e8d0', 0.5), d * 0.08, y + 0.28, 0.19, 10);
        e.scale.z = 0.5;
        sph(g, 0.022, std('#111', 0.3), d * 0.08, y + 0.28, 0.21, 8);
      }
      box(g, 0.16, 0.03, 0.04, std('#1a1008', 0.8), 0, y + 0.12, 0.19);
    }
    if (p.wings !== false) for (const d of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5, 4), wood('#d8a030'));
      w.rotation.z = d * Math.PI / 2;
      w.position.set(d * 0.42, n * 0.45 - 0.2, 0);
      w.scale.z = 0.2;
      g.add(w);
    }
    return g;
  },

  waterfall(p, c) {
    const g = new THREE.Group();
    const w = p.w || 0.8;
    const h = p.h || 2.6;
    const can = document.createElement('canvas');
    can.width = 64;
    can.height = 256;
    const x = can.getContext('2d');
    for (let i = 0; i < 160; i++) {
      x.fillStyle = `rgba(${200 + Math.random() * 55},${230 + Math.random() * 25},255,${0.15 + Math.random() * 0.35})`;
      x.fillRect(Math.random() * 64, Math.random() * 256, 1 + Math.random() * 3, 10 + Math.random() * 40);
    }
    const tex = new THREE.CanvasTexture(can);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.85, color: '#cfefff', emissive: '#3a6a80', emissiveIntensity: 0.4, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
    const geo = new THREE.PlaneGeometry(w, h, 6, 10);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 4) * 0.03 + (1 - (pos.getY(i) / h + 0.5)) * 0.15);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, h / 2, 0.08);
    g.add(m);
    c.tick((t) => (tex.offset.y = t * 0.9));
    if (p.on !== undefined) c.update(() => (m.visible = condOrBool(c, p.on)));
    // Becken + Felsen
    const pool = new THREE.Mesh(new THREE.CircleGeometry(w * 0.9, 28), std('#2a6a7a', 0.08, 0.2, { emissive: new THREE.Color('#103a4a'), emissiveIntensity: 0.5 }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.02, 0.6);
    pool.scale.y = 0.7;
    g.add(pool);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI;
      const r = new THREE.Mesh(blobGeo(0.14 + (i % 3) * 0.05, 0.4, 3, nextSeed(), 14, 10), std('#ffffff', 0.9, 0, { map: noiseTex('#6a6a5a', 0.3) }));
      r.position.set(Math.cos(a) * w * 0.95, 0.06, 0.6 + Math.sin(a) * w * 0.6);
      r.scale.y = 0.6;
      g.add(r);
    }
    emitter(g, c, { count: 18, color: '#e8f8ff', size: 0.2, rise: 0.12, spread: w, life: 3, opacity: 0.18, drift: 0.1 }).position.set(0, 0.05, 0.35);
    return g;
  },

  minecart(p, c) {
    const g = new THREE.Group();
    const iron = std('#4a3a30', 0.6, 0.6, { map: noiseTex('#ffffff', 0.25) });
    // Schienen
    for (const x of [-0.28, 0.28]) box(g, 0.04, 0.04, 2.2, MAT.iron(), x, 0, 0.4);
    for (let i = 0; i < 6; i++) box(g, 0.8, 0.04, 0.1, MAT.wood('#3a2a1a'), 0, -0.01, -0.5 + i * 0.36);
    const cart = group(g, 0, 0.1, 0.4);
    const geo = new THREE.CylinderGeometry(0.42, 0.32, 0.4, 4, 1, true);
    const body = new THREE.Mesh(geo, std('#5a4030', 0.6, 0.5, { map: noiseTex('#ffffff', 0.25), side: THREE.DoubleSide }));
    body.rotation.y = Math.PI / 4;
    body.position.y = 0.32;
    body.scale.z = 1.3;
    cart.add(body);
    box(cart, 0.44, 0.03, 0.6, iron, 0, 0.11, 0);
    for (const x of [-0.28, 0.28]) for (const z of [-0.2, 0.2]) cyl(cart, 0.08, 0.08, 0.04, iron, x, 0.02, z, 14).rotation.z = Math.PI / 2;
    if (p.ore !== false) {
      for (let i = 0; i < 6; i++) {
        const r = new THREE.Mesh(blobGeo(0.08, 0.5, 4, nextSeed(), 10, 8), std(i % 3 ? '#4a4a4a' : p.ore || '#d8a830', 0.6, i % 3 ? 0 : 0.8));
        r.position.set((i % 3 - 1) * 0.12, 0.5, (Math.floor(i / 3) - 0.5) * 0.18);
        cart.add(r);
      }
    }
    return g;
  },

  glowpool(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#30d0c0';
    const r = p.r || 0.8;
    const water = new THREE.Mesh(new THREE.CircleGeometry(r, 40), std(col, 0.05, 0.2, { emissive: new THREE.Color(col), emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.03;
    g.add(water);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rk = new THREE.Mesh(blobGeo(0.12 + (i % 4) * 0.03, 0.45, 3, nextSeed(), 12, 8), std('#ffffff', 0.9, 0, { map: noiseTex(p.rock || '#4a4a52', 0.3) }));
      rk.position.set(Math.cos(a) * r, 0.04, Math.sin(a) * r);
      rk.scale.y = 0.55;
      g.add(rk);
    }
    const L = lampLight(g, c, 0, 0.4, 0, col, 2.5, 4);
    flyers(g, c, { count: 6, color: col, radius: r * 0.8, size: 0.03, glow: true, height: 0.4 });
    c.tick((t) => (L.intensity = 2.2 + Math.sin(t * 1.3) * 0.4));
    return g;
  },

  // ------------------------------------------------------------------ Zirkus
  circusball(p, c) {
    const g = new THREE.Group();
    const r = p.r || 0.32;
    const cols = p.colors || ['#d02a2a', '#f0d030', '#2a6ad0', '#f0f0f0'];
    const can = document.createElement('canvas');
    can.width = 256;
    can.height = 64;
    const x = can.getContext('2d');
    for (let i = 0; i < 8; i++) {
      x.fillStyle = cols[i % cols.length];
      x.fillRect(i * 32, 0, 32, 64);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), std('#ffffff', 0.35, 0, { map: new THREE.CanvasTexture(can) }));
    ball.position.y = r;
    g.add(ball);
    const ph = nextSeed() * 10;
    c.tick((t) => (ball.rotation.y = t * 0.2 + ph));
    if (p.star) {
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), MAT.gold());
      st.position.y = r * 2 + 0.06;
      g.add(st);
    }
    return g;
  },

  podium(p, c) {
    const g = new THREE.Group();
    const r = p.r || 0.4;
    const h = p.h || 0.5;
    const cols = p.colors || ['#c0242a', '#f0e8d0'];
    const can = document.createElement('canvas');
    can.width = 256;
    can.height = 64;
    const x = can.getContext('2d');
    for (let i = 0; i < 12; i++) {
      x.fillStyle = cols[i % 2];
      x.beginPath();
      x.moveTo(i * 21.3, 0);
      x.lineTo(i * 21.3 + 21.3, 0);
      x.lineTo(i * 21.3 + 10.6, 64);
      x.fill();
    }
    cyl(g, r, r * 1.05, h, std('#ffffff', 0.5, 0, { map: new THREE.CanvasTexture(can) }), 0, 0, 0, 32);
    torus(g, r, 0.03, MAT.gold(), 0, h, 0, 32).rotation.x = Math.PI / 2;
    torus(g, r * 1.05, 0.03, MAT.gold(), 0, 0.03, 0, 32).rotation.x = Math.PI / 2;
    return g;
  },

  // Lichterkette (an der Wand oder unter der Decke)
  bulbs(p, c) {
    const g = new THREE.Group();
    const w = p.w || 3;
    const n = p.n || 12;
    const sag = p.sag ?? 0.3;
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      pts.push(V(-w / 2 + u * w, -Math.sin(u * Math.PI) * sag, 0.05));
    }
    tube(g, pts, 0.006, std('#222', 0.8), 40, 4);
    const cols = p.colors || ['#ffd060', '#ff6040', '#60c0ff', '#80ff80', '#ff80d0'];
    const bulbs = [];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const col = cols[i % cols.length];
      const b = sph(g, 0.03, std(col, 0.3, 0, { emissive: new THREE.Color(col), emissiveIntensity: 1.5 }), -w / 2 + u * w, -Math.sin(u * Math.PI) * sag - 0.04, 0.05, 10);
      bulbs.push(b);
    }
    if (p.light !== false) lampLight(g, c, 0, -sag, 0.3, '#ffd8a0', 1.2, 4);
    c.tick((t) => bulbs.forEach((b, i) => (b.material.emissiveIntensity = 1 + Math.sin(t * 2 + i * 1.3) * 0.6)));
    return g;
  },

  balloons(p, c) {
    const g = new THREE.Group();
    const cols = p.colors || ['#e03030', '#f0c020', '#3070e0', '#30b050', '#e050a0'];
    const n = p.n || 5;
    for (let i = 0; i < n; i++) {
      const b = group(g, (i - (n - 1) / 2) * 0.12, 0, 0.1);
      const H = 1.3 + ((i * 7) % 5) * 0.08;
      tube(b, [V(0, 0, 0), V(0.03, H * 0.5, 0.02), V(0, H, 0)], 0.003, std('#ddd', 0.8), 10, 3);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), std(cols[i % cols.length], 0.25, 0.05));
      bl.scale.y = 1.2;
      bl.position.y = H + 0.15;
      b.add(bl);
      b.rotation.z = (i - (n - 1) / 2) * 0.12;
      sway(c, b, 0.05, 0.6 + i * 0.13);
    }
    if (p.weight !== false) box(g, 0.12, 0.08, 0.12, MAT.gold(), 0, 0, 0.1);
    return g;
  },

  jackbox(p, c) {
    const g = new THREE.Group();
    const s = 0.36;
    const cols = ['#d02a2a', '#2a6ad0', '#f0c020', '#30a050'];
    const faces = cols.map((col) => std(col, 0.5));
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), [faces[0], faces[1], faces[2], faces[2], faces[3], faces[0]]);
    m.position.y = s / 2;
    g.add(m);
    const handle = group(g, s / 2 + 0.02, s / 2, 0);
    cyl(handle, 0.012, 0.012, 0.08, MAT.steel(), 0.04, 0, 0, 6).rotation.z = Math.PI / 2;
    cyl(handle, 0.01, 0.01, 0.08, MAT.steel(), 0.08, 0, 0, 6);
    sph(handle, 0.02, std('#c02020', 0.4), 0.08, 0.09, 0, 8);
    const lidPivot = group(g, 0, s, -s / 2);
    box(lidPivot, s, 0.02, s, std('#f0c020', 0.5), 0, 0, s / 2);
    const clown = group(g, 0, s, 0);
    // Feder + Kopf
    const spring = [];
    for (let i = 0; i < 12; i++) spring.push(V(Math.cos(i * 1.6) * 0.04, i * 0.02, Math.sin(i * 1.6) * 0.04));
    tube(clown, spring, 0.006, MAT.steel(), 40, 4);
    sph(clown, 0.09, std('#f8e8d8', 0.5), 0, 0.3, 0, 16);
    sph(clown, 0.025, std('#e02020', 0.3), 0, 0.3, 0.09, 8);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 12), std('#3050d0', 0.5));
    hat.position.y = 0.44;
    clown.add(hat);
    for (const d of [-1, 1]) sph(clown, 0.05, std('#f08020', 0.9), d * 0.08, 0.32, -0.02, 10);
    clown.visible = false;
    opener(c, p.open, (v) => {
      lidPivot.rotation.x = -v * 2;
      clown.visible = v > 0.05;
      clown.scale.y = Math.max(0.01, v);
    }, 3);
    return g;
  },

  // ------------------------------------------------------------------ Zug
  trainseat(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.6;
    const col = p.color || '#7a1a2a';
    const fab = std('#ffffff', 0.95, 0, { map: fabricTex(col, 'velvet') });
    const wood = MAT.wood('#4a2412', 0.5);
    box(g, w, 0.4, 0.55, wood, 0, 0, 0.28);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.12, 0.5, 8, 1, 4), fab);
    seat.position.set(0, 0.46, 0.3);
    g.add(seat);
    for (let i = 0; i < 2; i++) {
      const cush = new THREE.Mesh(blobGeo(0.2, 0.08, 3, nextSeed(), 16, 10), fab);
      cush.scale.set((w / 2 - 0.08) / 0.2, 1.4, 0.35);
      cush.position.set((i - 0.5) * (w / 2), 0.88, 0.1);
      g.add(cush);
    }
    box(g, w, 1.0, 0.08, wood, 0, 0.4, 0.0);
    box(g, 0.06, 0.25, 0.5, wood, -w / 2, 0.45, 0.28);
    box(g, 0.06, 0.25, 0.5, wood, w / 2, 0.45, 0.28);
    return g;
  },

  luggagerack(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.8;
    const brass = MAT.brass();
    for (const z of [0.05, 0.4]) {
      const r = cyl(g, 0.015, 0.015, w, brass, 0, 0, z, 8);
      r.rotation.z = Math.PI / 2;
      r.position.y = 0;
    }
    for (let i = 0; i < 14; i++) box(g, 0.01, 0.01, 0.38, brass, -w / 2 + (i / 13) * w, -0.005, 0.22);
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) tube(g, [V(x, 0, 0.4), V(x, 0.15, 0.2), V(x, 0.2, 0.0)], 0.012, brass, 10, 5);
    return g;
  },

  suitcase(p, c) {
    const g = new THREE.Group();
    const w = p.w || 0.6;
    const h = p.h || 0.4;
    const d = p.d || 0.2;
    const col = p.color || '#6a3a1a';
    const leather = std('#ffffff', 0.6, 0, { map: noiseTex(col, 0.14) });
    const stand = !!p.stand;
    const s = group(g, 0, 0, 0);
    if (!stand) s.rotation.x = -Math.PI / 2, s.position.set(0, d / 2, h / 2 - d / 2 + 0.1);
    const bot = box(s, w, h, d * 0.55, leather, 0, 0, -d * 0.22);
    void bot;
    const lid = group(s, 0, 0, d * 0.06);
    box(lid, w, h, d * 0.45, leather, 0, 0, d * 0.22);
    for (const x of [-w * 0.3, w * 0.3]) box(lid, 0.04, h + 0.01, 0.01, std('#3a2010', 0.7), x, -0.005, d * 0.45);
    for (const x of [-w * 0.35, w * 0.35]) box(s, 0.05, 0.04, 0.03, MAT.brass(), x, h - 0.04, d * 0.3);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), std('#2a1808', 0.6));
    hd.position.set(0, h, 0);
    s.add(hd);
    if (p.sticker) plane(lid, 0.14, 0.1, std(p.sticker, 0.8), w * 0.15, h * 0.6, d * 0.451);
    if (p.open) {
      lid.position.z = d * 0.06;
      const pivot = new THREE.Group();
      pivot.position.set(0, h, d * 0.06);
      s.add(pivot);
      lid.position.set(0, -h, 0);
      pivot.add(lid);
      opener(c, p.open, (v) => (pivot.rotation.x = -v * 1.6));
    }
    return g;
  },

  // Fenster mit vorbeiziehender Landschaft (Zug)
  trainwindow(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.4;
    const h = p.h || 0.9;
    const night = !!p.night;
    const can = document.createElement('canvas');
    can.width = 1024;
    can.height = 256;
    const x = can.getContext('2d');
    const sky = x.createLinearGradient(0, 0, 0, 256);
    if (night) {
      sky.addColorStop(0, '#060a20');
      sky.addColorStop(1, '#1a2048');
    } else {
      sky.addColorStop(0, '#8ab8e8');
      sky.addColorStop(1, '#f0d8b0');
    }
    x.fillStyle = sky;
    x.fillRect(0, 0, 1024, 256);
    if (night) for (let i = 0; i < 120; i++) {
      x.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`;
      x.fillRect(Math.random() * 1024, Math.random() * 130, 1.5, 1.5);
    }
    if (night) {
      x.fillStyle = '#f8f0d0';
      x.beginPath();
      x.arc(780, 50, 18, 0, 7);
      x.fill();
    }
    const hill = (yb, amp, col, f) => {
      x.fillStyle = col;
      x.beginPath();
      x.moveTo(0, 256);
      for (let i = 0; i <= 1024; i += 8) x.lineTo(i, yb - Math.abs(Math.sin((i / 1024) * Math.PI * f)) * amp - Math.sin(i * 0.05) * 6);
      x.lineTo(1024, 256);
      x.fill();
    };
    hill(170, 70, night ? '#141a30' : '#7a98a8', 3);
    hill(200, 40, night ? '#0c1020' : '#5a7a4a', 5);
    for (let i = 0; i < 40; i++) {
      const tx = (i / 40) * 1024 + Math.random() * 10;
      x.fillStyle = night ? '#05080f' : '#2a4a22';
      x.beginPath();
      x.moveTo(tx, 236);
      x.lineTo(tx + 10, 190 - Math.random() * 30);
      x.lineTo(tx + 20, 236);
      x.fill();
    }
    if (night) for (let i = 0; i < 6; i++) {
      x.fillStyle = '#ffd070';
      x.fillRect(100 + i * 160, 205, 4, 3);
    }
    x.fillStyle = night ? '#030408' : '#3a3a2a';
    x.fillRect(0, 236, 1024, 20);
    const tex = new THREE.CanvasTexture(can);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(0.35, 1);
    const view = plane(g, w, h, new THREE.MeshBasicMaterial({ map: tex }), 0, h / 2, 0.01);
    c.tick((t) => (tex.offset.x = t * (p.speed || 0.05)));
    const frame = MAT.wood('#4a2412', 0.45);
    box(g, w + 0.16, 0.08, 0.1, frame, 0, -0.08, 0.03);
    box(g, w + 0.16, 0.08, 0.06, frame, 0, h, 0.02);
    box(g, 0.08, h, 0.06, frame, -w / 2 - 0.04, 0, 0.02);
    box(g, 0.08, h, 0.06, frame, w / 2 + 0.04, 0, 0.02);
    box(g, w, 0.03, 0.04, frame, 0, h * 0.62, 0.02);
    plane(g, w, h, MAT.glass('#d0e8ff', 0.08), 0, h / 2, 0.025);
    if (p.curtains !== false) {
      const cm = std('#ffffff', 0.95, 0, { map: fabricTex(p.curtain || '#7a1a2a', 'velvet'), side: THREE.DoubleSide });
      for (const d of [-1, 1]) {
        const cg = group(g, d * (w / 2 + 0.05), h + 0.1, 0.07);
        hangingCloth(cg, c, 0.3, h + 0.2, cm, { folds: 3, depth: 0.04, swing: 0.012, gather: 0.3 });
      }
    }
    if (!night) lampLight(g, c, 0, h / 2, 0.6, '#ffe8c8', 1.6, 4);
    return g;
  },

  // ------------------------------------------------------------------ Garten
  wateringcan(p) {
    const g = new THREE.Group();
    const m = std(p.color || '#3a7a5a', 0.4, 0.6);
    lathe(g, [[0, 0], [0.12, 0], [0.13, 0.02], [0.12, 0.25], [0.08, 0.27], [0, 0.27]], m, 0, 0, 0, 24);
    taperTube(g, [V(0.1, 0.05, 0), V(0.25, 0.2, 0), V(0.34, 0.33, 0)], 0.025, 0.012, m, 12, 8);
    cyl(g, 0.04, 0.02, 0.05, m, 0.355, 0.32, 0, 12).rotation.z = -0.8;
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 16, Math.PI), m);
    h.position.set(-0.03, 0.27, 0);
    g.add(h);
    return g;
  },

  planter(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.4;
    const wood = MAT.wood('#6a4a2a');
    box(g, w, 0.45, 0.45, wood, 0, 0, 0.25);
    box(g, w - 0.06, 0.02, 0.4, std('#2a1c10', 1), 0, 0.44, 0.25);
    const kinds = p.kinds || ['flowers', 'fern', 'flowers'];
    kinds.forEach((k, i) => {
      const col = (p.colors || [])[i];
      const sub = PROPS[k]({ ...(p.sub || {}), pot: false, noPot: true, color: col, ...(col && k === 'flowers' ? { colors: [col] } : {}) }, c);
      const sc = p.scale || 0.6;
      sub.position.set(-w / 2 + (i + 0.5) * (w / kinds.length), 0.45 - (k === 'flowers' ? 0.29 * sc : 0), 0.25);
      sub.scale.setScalar(sc);
      g.add(sub);
    });
    return g;
  },

  beehive(p, c) {
    const g = new THREE.Group();
    const straw = std('#ffffff', 0.95, 0, { map: noiseTex('#c8a050', 0.25) });
    for (let i = 0; i < 6; i++) {
      const r = 0.25 - Math.pow(i / 6, 2) * 0.2;
      const t = torus(g, r, 0.045, straw, 0, 0.05 + i * 0.075, 0, 24);
      t.rotation.x = Math.PI / 2;
    }
    sph(g, 0.06, straw, 0, 0.48, 0, 12);
    box(g, 0.06, 0.04, 0.02, std('#1a1008', 1), 0, 0.03, 0.24);
    flyers(g, c, { count: 5, color: '#e8c030', radius: 0.35, size: 0.02, wings: '#ffffff', height: 0.3 });
    return g;
  },

  // ------------------------------------------------------------------ Raumschiff
  cryopod(p, c) {
    const g = new THREE.Group();
    const shell = std('#d8dde2', 0.3, 0.5);
    const pod = group(g, 0, 0, 0.35);
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.2, 8, 20), shell);
    back.scale.z = 0.5;
    back.position.set(0, 1.05, -0.05);
    pod.add(back);
    const col = p.color || '#60d0ff';
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.1, 8, 20), std(col, 0.2, 0, { emissive: new THREE.Color(col), emissiveIntensity: 0.25, transparent: true, opacity: 0.5 }));
    inner.scale.z = 0.4;
    inner.position.set(0, 1.05, 0.03);
    pod.add(inner);
    const lidPivot = group(pod, 0.35, 0, 0.12);
    const lid = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 1.15, 8, 20, 1), std('#c8f0ff', 0.05, 0.2, { transparent: true, opacity: 0.25 }));
    lid.scale.z = 0.25;
    lid.position.set(-0.35, 1.05, 0);
    lidPivot.add(lid);
    box(pod, 0.8, 0.15, 0.5, shell, 0, 0, 0);
    box(pod, 0.2, 0.08, 0.02, std('#111', 0.3, 0, { emissive: new THREE.Color(col), emissiveIntensity: 0.8 }), 0, 0.04, 0.25);
    emitter(pod, c, { count: 14, color: '#e0f8ff', size: 0.15, rise: 0.06, spread: 0.6, life: 4, opacity: 0.2 }).position.set(0, 0.15, 0.3);
    lampLight(pod, c, 0, 1.1, 0.3, col, 1.2, 2.5);
    opener(c, p.open, (v) => (lidPivot.rotation.y = v * 1.8));
    return g;
  },

  // Fenster ins All mit rotierendem Planeten
  spacewindow(p, c) {
    const g = new THREE.Group();
    const w = p.w || 2.6;
    const h = p.h || 1.4;
    const stars = document.createElement('canvas');
    stars.width = 1024;
    stars.height = 512;
    const x = stars.getContext('2d');
    x.fillStyle = '#02030a';
    x.fillRect(0, 0, 1024, 512);
    const neb = x.createRadialGradient(300, 200, 10, 300, 200, 300);
    neb.addColorStop(0, 'rgba(120,60,200,0.35)');
    neb.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = neb;
    x.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 600; i++) {
      x.fillStyle = `rgba(255,255,255,${Math.random()})`;
      const s = Math.random() < 0.05 ? 2.5 : 1.2;
      x.fillRect(Math.random() * 1024, Math.random() * 512, s, s);
    }
    const st = new THREE.CanvasTexture(stars);
    st.wrapS = THREE.RepeatWrapping;
    st.repeat.set(0.5, 1);
    const bg = plane(g, w, h, new THREE.MeshBasicMaterial({ map: st }), 0, h / 2, 0.012);
    c.tick((t) => (st.offset.x = t * 0.003));
    // Planet
    const pc = document.createElement('canvas');
    pc.width = 512;
    pc.height = 256;
    const y = pc.getContext('2d');
    const base = p.planet || ['#c86a3a', '#e8b070', '#8a3a1a'];
    for (let i = 0; i < 256; i += 4) {
      y.fillStyle = base[Math.floor((Math.sin(i * 0.11) + Math.sin(i * 0.031) + 2) * 0.75) % base.length];
      y.fillRect(0, i, 512, 4);
    }
    for (let i = 0; i < 30; i++) {
      y.fillStyle = 'rgba(255,255,255,0.12)';
      y.beginPath();
      y.ellipse(Math.random() * 512, Math.random() * 256, 30 + Math.random() * 40, 4 + Math.random() * 6, 0, 0, 7);
      y.fill();
    }
    const planet = new THREE.Mesh(new THREE.SphereGeometry(h * 0.36, 40, 24), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(pc), roughness: 0.9 }));
    planet.position.set(w * 0.22, h * 0.5, 0.03);
    planet.scale.z = 0.06;
    planet.userData.noPick = true;
    g.add(planet);
    const sun = new THREE.DirectionalLight('#fff0e0', 2.2);
    sun.position.set(-1.5, 0.8, 0.6);
    sun.target = planet;
    g.add(sun);
    if (p.ring !== false) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(h * 0.44, h * 0.6, 48), new THREE.MeshBasicMaterial({ color: '#e8d0a0', transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
      ring.scale.y = 0.25;
      ring.rotation.z = 0.25;
      ring.position.copy(planet.position);
      ring.position.z = 0.05;
      ring.userData.noPick = true;
      g.add(ring);
    }
    c.tick((t) => (planet.rotation.y = t * 0.05));
    // Rahmen (Sechseck-Optik)
    const frame = std('#3a4048', 0.4, 0.7);
    box(g, w + 0.3, 0.2, 0.16, frame, 0, -0.2, 0.06);
    box(g, w + 0.3, 0.2, 0.16, frame, 0, h, 0.06);
    box(g, 0.15, h, 0.16, frame, -w / 2 - 0.075, 0, 0.06);
    box(g, 0.15, h, 0.16, frame, w / 2 + 0.075, 0, 0.06);
    for (let i = 1; i < 3; i++) box(g, 0.04, h, 0.04, frame, -w / 2 + (i * w) / 3, 0, 0.1);
    plane(g, w, h, MAT.glass('#a0c0ff', 0.06), 0, h / 2, 0.1);
    return g;
  },

  hologram(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#40e0ff';
    cyl(g, 0.25, 0.3, 0.12, std('#2a3038', 0.4, 0.6));
    const ring = torus(g, 0.2, 0.012, std(col, 0.3, 0, { emissive: new THREE.Color(col), emissiveIntensity: 2 }), 0, 0.12, 0, 32);
    ring.rotation.x = Math.PI / 2;
    const hm = new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.55 });
    const shape = p.shape === 'ship' ? new THREE.ConeGeometry(0.12, 0.4, 6, 3) : new THREE.IcosahedronGeometry(0.22, 1);
    const holo = new THREE.Mesh(shape, hm);
    holo.position.y = 0.55;
    if (p.shape === 'ship') holo.rotation.z = Math.PI / 2;
    holo.userData.noPick = true;
    g.add(holo);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    cone.position.y = 0.4;
    cone.userData.noPick = true;
    g.add(cone);
    lampLight(g, c, 0, 0.6, 0.2, col, 1.2, 3);
    c.tick((t) => {
      holo.rotation.y = t * 0.6;
      hm.opacity = 0.45 + Math.sin(t * 9) * 0.05 + (Math.random() < 0.02 ? -0.3 : 0);
    });
    showIf(c, holo, p.on);
    showIf(c, cone, p.on);
    return g;
  },

  robot(p, c) {
    const g = new THREE.Group();
    const shell = std(p.color || '#e8e4dc', 0.35, 0.3);
    const dark = std('#2a2e34', 0.4, 0.6);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.2, 8, 20), shell);
    body.position.y = 0.32;
    g.add(body);
    const head = group(g, 0, 0.62, 0);
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), shell);
    hm.scale.set(1.2, 0.9, 1);
    head.add(hm);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 12, -1, 2, 1.1, 0.8), std('#0a0e14', 0.1, 0.3));
    visor.scale.set(1.22, 0.92, 1.03);
    head.add(visor);
    const ecol = p.eyes || '#40e0ff';
    const eyes = [-1, 1].map((d) => sph(head, 0.022, std(ecol, 0.3, 0, { emissive: new THREE.Color(ecol), emissiveIntensity: 2.5 }), d * 0.05, 0.01, 0.135, 10));
    const ant = cyl(head, 0.006, 0.006, 0.12, dark, 0, 0.1, 0, 6);
    void ant;
    const tip = sph(head, 0.02, std('#ff4040', 0.3, 0, { emissive: new THREE.Color('#ff4040'), emissiveIntensity: 2 }), 0, 0.23, 0, 8);
    for (const d of [-1, 1]) {
      const arm = group(g, d * 0.2, 0.42, 0);
      tube(arm, [V(0, 0, 0), V(d * 0.06, -0.12, 0.03), V(d * 0.05, -0.24, 0.08)], 0.025, dark, 10, 6);
      sph(arm, 0.04, shell, d * 0.05, -0.26, 0.09, 10);
      arm.rotation.x = -0.2;
    }
    cyl(g, 0.12, 0.16, 0.12, dark, 0, 0.0, 0, 20);
    const awake = p.awake === undefined ? true : p.awake;
    const ph = nextSeed() * 10;
    c.tick((t) => {
      const on = condOrBool(c, awake);
      head.rotation.y = on ? Math.sin(t * 0.5 + ph) * 0.5 : 0;
      head.rotation.x = on ? Math.sin(t * 0.8) * 0.06 : 0.35;
      eyes.forEach((e) => (e.material.emissiveIntensity = on ? (Math.sin(t * 3) > 0.97 ? 0 : 2.5) : 0));
      tip.material.emissiveIntensity = on ? 1 + Math.sin(t * 4) : 0;
    });
    return g;
  },

  // ------------------------------------------------------------------ Kloster
  gong(p, c) {
    const g = new THREE.Group();
    const wood = MAT.wood('#5a1a10', 0.5);
    const r = p.r || 0.45;
    for (const d of [-1, 1]) box(g, 0.1, 1.6, 0.1, wood, d * (r + 0.2), 0, 0.2);
    const top = box(g, 2 * r + 0.7, 0.1, 0.12, wood, 0, 1.6, 0.2);
    void top;
    const gg = group(g, 0, 1.55, 0.2);
    for (const d of [-1, 1]) tube(gg, [V(d * 0.15, 0, 0), V(d * 0.12, -0.1, 0)], 0.006, std('#a08050', 0.9), 4, 4);
    const disc = lathe(gg, [[0, 0], [r, 0.0], [r, 0.04], [r * 0.95, 0.06], [r * 0.3, 0.03], [r * 0.25, 0.06], [0, 0.06]], std('#c89a40', 0.3, 0.9), 0, -0.1 - r, 0, 40);
    disc.rotation.x = Math.PI / 2;
    const ph = nextSeed() * 10;
    c.tick((t) => (gg.rotation.x = Math.sin(t * 0.7 + ph) * 0.02));
    // Schlegel
    if (p.mallet !== false) {
      const ml = group(g, r + 0.35, 0.2, 0.4);
      taperTube(ml, [V(0, 0, 0), V(0, 0.6, 0)], 0.02, 0.018, MAT.wood('#6a4a2a'), 4, 6);
      const head = new THREE.Mesh(blobGeo(0.07, 0.1, 3, nextSeed(), 14, 10), std('#e8e0c8', 0.95));
      head.position.y = 0.62;
      ml.add(head);
      ml.rotation.z = 0.15;
      showIf(c, ml, p.malletShow);
    }
    return g;
  },

  bell(p, c) {
    const g = new THREE.Group();
    const r = p.r || 0.25;
    const m = std(p.color || '#a07830', 0.35, 0.85);
    const b = group(g, 0, 0, 0);
    tube(b, [V(0, 0, 0), V(0, -0.15, 0)], 0.015, MAT.iron(), 4, 6);
    lathe(b, [[0, 0], [r * 0.45, 0], [r * 0.55, -r * 0.4], [r * 0.7, -r * 1.2], [r, -r * 1.7], [r * 1.05, -r * 1.85], [r * 0.95, -r * 1.85], [r * 0.6, -r * 1.2], [r * 0.4, -r * 0.4], [0, -r * 0.05]], m, 0, -0.15, 0, 32);
    sph(b, r * 0.15, MAT.iron(), 0, -0.15 - r * 1.6, 0, 10);
    const ph = nextSeed() * 10;
    c.tick((t) => (b.rotation.z = Math.sin(t * 0.9 + ph) * 0.03));
    if (p.rope !== false) tube(g, [V(r * 0.6, -0.15 - r * 1.6, 0), V(r * 0.7, -1.2, 0.05), V(r * 0.6, -2.0, 0.08)], 0.012, std('#b09060', 0.95), 12, 5);
    return g;
  },

  // Reihe Gebetsmühlen in einem Holzrahmen; drehen sich langsam
  prayerwheel(p, c) {
    const g = new THREE.Group();
    const n = p.n || 5;
    const sp = 0.32;
    const wood = MAT.wood('#5a1a10', 0.5);
    const W = n * sp + 0.1;
    box(g, W, 0.08, 0.3, wood, 0, 0.55, 0);
    box(g, W, 0.08, 0.3, wood, 0, 1.45, 0);
    for (const d of [-1, 1]) box(g, 0.08, 1.5, 0.3, wood, d * W / 2, 0, 0);
    const gold = std('#d0a040', 0.3, 0.9);
    const cols = p.colors || ['#b02a1a', '#2a5ab0', '#2a8a3a', '#d8b030', '#e8e0d0', '#8a2a8a'];
    const wheels = [];
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + 0.05 + sp * (i + 0.5);
      cyl(g, 0.012, 0.012, 0.82, MAT.iron(), x, 0.6, 0, 6);
      const wg = group(g, x, 0.7, 0);
      lathe(wg, [[0, 0], [0.12, 0], [0.13, 0.03], [0.13, 0.57], [0.12, 0.6], [0, 0.6]], std(cols[i % cols.length], 0.5, 0.2), 0, 0, 0, 24);
      for (const y of [0.04, 0.3, 0.56]) torus(wg, 0.132, 0.012, gold, 0, y, 0, 24).rotation.x = Math.PI / 2;
      if (p.symbols && p.symbols[i]) {
        const tex = svgTexture(p.symbols[i], 200);
        const m = std('#ffffff', 0.6, 0, { map: tex, transparent: true });
        for (let k = 0; k < 4; k++) {
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), m);
          const a = (k / 4) * Math.PI * 2;
          pl.position.set(Math.sin(a) * 0.135, 0.42, Math.cos(a) * 0.135);
          pl.rotation.y = a;
          wg.add(pl);
        }
      }
      wheels.push(wg);
    }
    c.tick((t, dt) => wheels.forEach((w, i) => (w.rotation.y += (dt || 0.016) * (0.25 + (i % 3) * 0.08))));
    return g;
  },

  // Sitzende Figur auf Lotussockel; gesture: bowl | teach | earth | protect
  buddha(p, c) {
    const g = new THREE.Group();
    const s = p.s || 1;
    const b = group(g, 0, 0, 0);
    b.scale.setScalar(s);
    const m = std(p.color || '#c89a40', 0.35, 0.8);
    const robe = std(p.robe || p.color || '#c89a40', 0.45, 0.6);
    // Lotussockel
    lathe(b, [[0, 0], [0.34, 0], [0.36, 0.05], [0.3, 0.12], [0, 0.12]], std('#8a2a1a', 0.6), 0, 0, 0, 24);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pet = new THREE.Mesh(blobGeo(0.07, 0.3, 3, i * 0.17 + 0.1, 10, 8), std('#e8a0a0', 0.6));
      pet.scale.set(0.7, 0.45, 1.2);
      pet.position.set(Math.sin(a) * 0.32, 0.13, Math.cos(a) * 0.32);
      pet.rotation.y = a;
      b.add(pet);
    }
    // gekreuzte Beine
    const legs = new THREE.Mesh(blobGeo(0.3, 0.12, 3, 0.4, 20, 14), robe);
    legs.scale.set(1, 0.32, 0.7);
    legs.position.set(0, 0.2, 0.04);
    b.add(legs);
    // Rumpf
    lathe(b, [[0, 0], [0.17, 0], [0.19, 0.12], [0.17, 0.3], [0.12, 0.38], [0.05, 0.42], [0, 0.42]], robe, 0, 0.2, 0, 20);
    // Kopf
    sph(b, 0.1, m, 0, 0.72, 0, 18);
    sph(b, 0.06, m, 0, 0.82, -0.01, 12);
    sph(b, 0.03, m, 0, 0.88, -0.01, 10);
    for (const d of [-1, 1]) {
      const ear = new THREE.Mesh(blobGeo(0.025, 0.2, 2, 0.3), m);
      ear.scale.set(0.5, 1.6, 0.8);
      ear.position.set(d * 0.1, 0.69, 0);
      b.add(ear);
    }
    // Arme je nach Geste
    const arm = (pts, r = 0.035) => taperTube(b, pts.map(([x, y, z]) => V(x, y, z)), r, r * 0.85, robe, 10, 8);
    const hand = (x, y, z) => sph(b, 0.04, m, x, y, z, 10);
    const ges = p.gesture || 'bowl';
    // linker Arm (Betrachter rechts) liegt immer im Schoß
    arm([[0.17, 0.55, 0], [0.2, 0.38, 0.08], [0.06, 0.3, 0.2]]);
    hand(0.04, 0.3, 0.2);
    if (ges === 'bowl') {
      arm([[-0.17, 0.55, 0], [-0.2, 0.38, 0.08], [-0.06, 0.3, 0.2]]);
      hand(-0.04, 0.3, 0.2);
      lathe(b, [[0, 0], [0.06, 0.005], [0.09, 0.05], [0.085, 0.055], [0.055, 0.012], [0, 0.01]], std('#3a2a1a', 0.5, 0.3), 0, 0.33, 0.21, 16);
    } else if (ges === 'teach') {
      arm([[-0.17, 0.55, 0], [-0.24, 0.4, 0.08], [-0.2, 0.58, 0.16]]);
      hand(-0.2, 0.62, 0.17);
    } else if (ges === 'earth') {
      arm([[-0.17, 0.55, 0], [-0.22, 0.38, 0.1], [-0.24, 0.16, 0.22]]);
      hand(-0.24, 0.14, 0.24);
    } else {
      arm([[-0.17, 0.55, 0], [-0.22, 0.42, 0.14], [-0.2, 0.55, 0.26]]);
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.02), m);
      pl.position.set(-0.2, 0.6, 0.27);
      b.add(pl);
    }
    if (p.halo !== false) {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 40), std('#ffd060', 0.3, 0.9, { emissive: new THREE.Color('#ffb030'), emissiveIntensity: 0.4 }));
      halo.position.set(0, 0.74, -0.08);
      b.add(halo);
    }
    return g;
  },

  // ------------------------------------------------------------------ Nordisch
  anvil(p) {
    const g = new THREE.Group();
    const iron = std('#3a3a40', 0.45, 0.8);
    cyl(g, 0.22, 0.26, 0.45, MAT.wood('#5a3a20'), 0, 0, 0, 14);
    box(g, 0.22, 0.1, 0.18, iron, 0, 0.45, 0);
    box(g, 0.16, 0.12, 0.14, iron, 0, 0.55, 0);
    box(g, 0.42, 0.1, 0.16, iron, 0, 0.67, 0);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 14), iron);
    horn.rotation.z = Math.PI / 2;
    horn.position.set(0.33, 0.73, 0);
    g.add(horn);
    return g;
  },

  bellows(p, c) {
    const g = new THREE.Group();
    const wood = MAT.wood('#6a4424', 0.6);
    const pump = group(g, 0, 0.5, 0);
    const shape = new THREE.Shape();
    shape.moveTo(-0.3, -0.25);
    shape.quadraticCurveTo(0.05, -0.32, 0.3, -0.06);
    shape.lineTo(0.3, 0.06);
    shape.quadraticCurveTo(0.05, 0.32, -0.3, 0.25);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
    const top = new THREE.Mesh(geo, wood);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.1;
    const bot = new THREE.Mesh(geo, wood);
    bot.rotation.x = -Math.PI / 2;
    bot.position.y = -0.1;
    pump.add(top, bot);
    const leather = new THREE.Mesh(blobGeo(0.28, 0.12, 3, nextSeed(), 20, 12), std('#7a4a2a', 0.85));
    leather.scale.set(1.1, 0.35, 0.9);
    pump.add(leather);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), std('#1a0a04', 1));
    hole.position.set(-0.05, 0, 0.255);
    pump.add(hole);
    showIf(c, hole, p.torn);
    taperTube(pump, [V(0.3, 0, 0), V(0.6, -0.05, 0)], 0.03, 0.015, std('#8a6a3a', 0.4, 0.8), 6, 8);
    box(pump, 0.08, 0.03, 0.06, wood, -0.38, 0.16, 0);
    for (const y of [-0.5, -0.1]) box(g, 0.5, 0.05, 0.05, wood, 0, 0.5 + y * 0.6, 0.25);
    cyl(g, 0.03, 0.03, 0.4, wood, -0.2, 0, 0.2, 6);
    cyl(g, 0.03, 0.03, 0.4, wood, 0.2, 0, 0.2, 6);
    c.tick((t) => {
      const on = p.on ? c.cond(p.on) : false;
      const k = on ? (Math.sin(t * 3) + 1) / 2 : 0.6;
      top.position.y = 0.04 + k * 0.08;
      leather.scale.y = 0.18 + k * 0.2;
    });
    return g;
  },

  longship(p, c) {
    const g = new THREE.Group();
    const L = p.len || 4.4;
    const wood = MAT.wood(p.color || '#6a4424', 0.65);
    const curve = (side, k) => {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const x = (t - 0.5) * L;
        const end = Math.pow(Math.abs(t - 0.5) * 2, 3);
        const y = 0.12 + k * 0.14 + end * (0.7 + k * 0.25);
        const z = side * (0.08 + (1 - end) * (0.18 + k * 0.17));
        pts.push(V(x, y, z));
      }
      return new THREE.CatmullRomCurve3(pts);
    };
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const geo = new THREE.TubeGeometry(curve(side, k), 48, 0.075, 4, false);
        const m = new THREE.Mesh(geo, wood);
        m.scale.y = 0.95;
        g.add(m);
      }
    }
    // Kiel und Steven
    tube(g, [V(-L / 2, 0.82, 0), V(-L * 0.45, 0.3, 0), V(0, 0.05, 0), V(L * 0.45, 0.3, 0), V(L / 2, 0.82, 0)], 0.05, wood, 40, 6);
    // Drachenkopf
    const neck = [V(L / 2, 0.8, 0), V(L / 2 + 0.12, 1.15, 0), V(L / 2 + 0.06, 1.45, 0), V(L / 2 + 0.22, 1.58, 0)];
    taperTube(g, neck, 0.08, 0.05, wood, 20, 8);
    const head = new THREE.Mesh(blobGeo(0.1, 0.2, 3, nextSeed(), 14, 10), wood);
    head.scale.set(1.8, 0.8, 0.8);
    head.position.set(L / 2 + 0.3, 1.6, 0);
    g.add(head);
    eye(head, 0.04, 0.04, 0.06, 0.018, '#e8c040');
    eye(head, 0.04, 0.04, -0.06, 0.018, '#e8c040');
    // Heck-Spirale
    taperTube(g, [V(-L / 2, 0.8, 0), V(-L / 2 - 0.15, 1.2, 0), V(-L / 2 + 0.05, 1.45, 0), V(-L / 2 + 0.15, 1.3, 0)], 0.07, 0.03, wood, 20, 8);
    // Schilde an der Reling (Betrachterseite)
    const cols = p.shields || ['#c82a1a', '#e8d8a0', '#2a5ab0', '#e8c030'];
    const nS = Math.round(L * 2);
    for (let i = 0; i < nS; i++) {
      const x = (i / (nS - 1) - 0.5) * L * 0.7;
      const sh = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), std(cols[i % cols.length], 0.6, 0, { side: THREE.DoubleSide }));
      sh.position.set(x, 0.72, 0.44);
      g.add(sh);
      sph(g, 0.035, std('#a08040', 0.3, 0.9), x, 0.72, 0.45, 8);
    }
    // Mast und Segel
    if (p.mast !== false) {
      cyl(g, 0.05, 0.06, 3.0, wood, 0, 0.1, 0, 8);
      cyl(g, 0.035, 0.035, 2.2, wood, 0, 2.6, 0, 6).rotation.x = Math.PI / 2;
      const sc = document.createElement('canvas');
      sc.width = 128;
      sc.height = 128;
      const x = sc.getContext('2d');
      for (let i = 0; i < 8; i++) {
        x.fillStyle = i % 2 ? '#e8dcc0' : '#b02a1a';
        x.fillRect(i * 16, 0, 16, 128);
      }
      const tex = new THREE.CanvasTexture(sc);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5, 12, 8), std('#ffffff', 0.9, 0, { map: tex, side: THREE.DoubleSide }));
      const sp = sail.geometry.attributes.position;
      for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.cos((sp.getX(i) / 2.1) * Math.PI) * 0.18);
      sail.geometry.computeVertexNormals();
      sail.rotation.y = Math.PI / 2;
      sail.position.set(0.02, 1.85, 0);
      g.add(sail);
      const ph = nextSeed() * 5;
      c.tick((t) => (sail.rotation.y = Math.PI / 2 + Math.sin(t * 0.5 + ph) * 0.05));
    }
    return g;
  },

  oar(p) {
    const g = new THREE.Group();
    const L = p.len || 2.2;
    const wood = MAT.wood(p.color || '#8a6440', 0.6);
    cyl(g, 0.025, 0.03, L, wood, 0, 0, 0, 8);
    const blade = box(g, 0.16, 0.6, 0.025, wood, 0, L - 0.05, 0);
    void blade;
    if (p.svg) plane(g, 0.14, 0.14, svgMat(svgTexture(p.svg, 200)), 0, L + 0.25, 0.014);
    return g;
  },

  rainbow(p, c) {
    const g = new THREE.Group();
    const r = p.r || 1.8;
    const cols = p.colors || ['#e02020', '#f08020', '#f0d020', '#30b040', '#2a70e0', '#8a3ad0'];
    const mats = [];
    cols.forEach((col, i) => {
      const m = std(col, 0.4, 0, { emissive: new THREE.Color(col), emissiveIntensity: 0.3, transparent: true, opacity: 0.8 });
      mats.push(m);
      const tor = new THREE.Mesh(new THREE.TorusGeometry(r - i * 0.09, 0.045, 8, 64, Math.PI), m);
      g.add(tor);
    });
    c.update(() => {
      const on = p.on ? c.cond(p.on) : true;
      mats.forEach((m) => (m.emissiveIntensity = on ? 1.1 : 0.25));
    });
    return g;
  },

  mjolnir(p, c) {
    const g = new THREE.Group();
    const iron = std('#6a6a74', 0.35, 0.9);
    const head = group(g, 0, 0.32, 0);
    box(head, 0.3, 0.16, 0.16, iron, 0, 0, 0);
    for (const d of [-1, 1]) box(head, 0.04, 0.18, 0.18, iron, d * 0.15, -0.01, 0);
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.035, 0.008, 40, 6), std('#d0a040', 0.3, 0.9));
    knot.position.set(0, 0.08, 0.085);
    head.add(knot);
    cyl(g, 0.025, 0.025, 0.24, MAT.wood('#4a2a14'), 0, 0.0, 0, 8);
    torus(g, 0.03, 0.008, std('#7a4a2a', 0.8), 0, 0.02, 0, 10).rotation.x = Math.PI / 2;
    head.rotation.z = 0;
    const glow = glowSprite(g, '#80c0ff', 0.7, 0, 0.32, 0, 0.35);
    c.tick((t) => {
      if (glow) glow.material.opacity = 0.2 + Math.sin(t * 2) * 0.12;
    });
    return g;
  },

  // ------------------------------------------------------------------ Museum
  // Dinosaurierskelett (T-Rex-artig) auf Sockel, Blick nach +x
  dino(p, c) {
    const g = new THREE.Group();
    const s = p.s || 1;
    const k = group(g, 0, 0, 0);
    k.scale.setScalar(s);
    const bone = std('#d8ccb0', 0.7, 0, { map: noiseTex('#ffffff', 0.12) });
    const iron = MAT.iron();
    box(k, 3.4, 0.12, 0.9, MAT.stone('#5a5650'), 0, 0, 0);
    // Wirbelsäule: Schwanz – Rücken – Hals
    const spinePts = [V(-1.9, 1.0, 0), V(-1.2, 1.4, 0), V(-0.4, 1.75, 0), V(0.3, 1.85, 0), V(0.8, 1.9, 0), V(1.05, 2.2, 0), V(1.25, 2.4, 0)];
    const spine = new THREE.CatmullRomCurve3(spinePts);
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      const pt = spine.getPoint(t);
      const r = 0.035 + Math.sin(t * Math.PI) * 0.05;
      const v = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), bone);
      v.position.copy(pt);
      v.scale.set(1.2, 0.9, 1);
      k.add(v);
      if (i % 2 === 0 && t > 0.25 && t < 0.8) {
        const sp = cyl(k, 0.012, 0.02, 0.12 + Math.sin(t * Math.PI) * 0.1, bone, pt.x, pt.y, 0, 5);
        void sp;
      }
    }
    // Rippen
    for (let i = 0; i < 9; i++) {
      const t = 0.42 + i * 0.035;
      const pt = spine.getPoint(t);
      const len = 0.35 + Math.sin(((i + 1) / 10) * Math.PI) * 0.25;
      for (const d of [-1, 1]) tube(k, [pt.clone(), V(pt.x + 0.04, pt.y - len * 0.4, d * 0.26), V(pt.x + 0.08, pt.y - len, d * 0.18)], 0.014, bone, 10, 5);
    }
    // Becken und Beine
    const hip = spine.getPoint(0.36);
    const pelvis = new THREE.Mesh(blobGeo(0.16, 0.25, 3, 0.3, 14, 10), bone);
    pelvis.scale.set(1.6, 0.8, 0.9);
    pelvis.position.copy(hip).add(V(0, -0.12, 0));
    k.add(pelvis);
    for (const d of [-1, 1]) {
      taperTube(k, [V(hip.x, hip.y - 0.15, d * 0.18), V(hip.x + 0.25, hip.y - 0.65, d * 0.22), V(hip.x - 0.05, hip.y - 1.15, d * 0.2), V(hip.x + 0.08, 0.16, d * 0.2)], 0.06, 0.035, bone, 16, 8);
      for (const tz of [-0.06, 0, 0.06]) taperTube(k, [V(hip.x + 0.08, 0.16, d * 0.2 + tz), V(hip.x + 0.3, 0.13, d * 0.2 + tz * 2)], 0.02, 0.008, bone, 4, 5);
    }
    // Ärmchen
    const chest = spine.getPoint(0.72);
    for (const d of [-1, 1]) taperTube(k, [V(chest.x, chest.y - 0.25, d * 0.15), V(chest.x + 0.15, chest.y - 0.45, d * 0.2), V(chest.x + 0.25, chest.y - 0.4, d * 0.2)], 0.025, 0.012, bone, 8, 5);
    // Schädel mit Kiefer
    const skull = group(k, 1.3, 2.4, 0);
    const cran = new THREE.Mesh(blobGeo(0.2, 0.3, 3, 0.77, 18, 12), bone);
    cran.scale.set(2.2, 1.1, 0.9);
    cran.position.set(0.22, 0.02, 0);
    skull.add(cran);
    const jaw = group(skull, 0, -0.12, 0);
    const jm = new THREE.Mesh(blobGeo(0.14, 0.25, 3, 0.31, 14, 10), bone);
    jm.scale.set(2.6, 0.5, 0.8);
    jm.position.set(0.3, -0.04, 0);
    jaw.add(jm);
    for (let i = 0; i < 9; i++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 5), bone);
      tooth.position.set(0.05 + i * 0.07, -0.13, 0.11);
      tooth.rotation.x = Math.PI;
      skull.add(tooth);
    }
    const eyeHole = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), std('#1a1410', 1));
    eyeHole.position.set(0.1, 0.12, 0.185);
    skull.add(eyeHole);
    c.tick((t) => (jaw.rotation.z = -0.12 - Math.max(0, Math.sin(t * 0.4)) * 0.06));
    // Stützstangen
    for (const x of [-1.1, 0.4, 1.0]) cyl(k, 0.015, 0.015, spine.getPoint(x < 0 ? 0.15 : x < 0.8 ? 0.5 : 0.85).y, iron, x, 0.12, 0, 6);
    return g;
  },

  steamengine(p, c) {
    const g = new THREE.Group();
    const iron = std('#2a3a2e', 0.5, 0.6);
    const brass = MAT.brass();
    box(g, 2.6, 0.4, 1.0, MAT.stone('#6a4a3a'), 0, 0, 0);
    // Kessel liegend
    const boiler = cyl(g, 0.42, 0.42, 1.5, iron, -0.4, 0.82, 0, 28);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(-0.4, 0.82, 0);
    for (const x of [-1.05, -0.65, -0.25, 0.15]) {
      const band = torus(g, 0.425, 0.015, brass, x, 0.82, 0, 28);
      band.rotation.y = Math.PI / 2;
    }
    sph(g, 0.42, iron, -1.15, 0.82, 0, 20).scale.set(0.3, 1, 1);
    cyl(g, 0.1, 0.12, 1.4, iron, -0.9, 1.2, 0, 16);
    torus(g, 0.12, 0.02, brass, -0.9, 2.6, 0, 16).rotation.x = Math.PI / 2;
    // Zylinder + Kolben
    const cylr = cyl(g, 0.14, 0.14, 0.5, iron, 0.55, 0.62, 0, 16);
    cylr.rotation.z = Math.PI / 2;
    cylr.position.set(0.55, 0.62, 0);
    const rod = cyl(g, 0.025, 0.025, 0.5, MAT.steel('#a8aeb4'), 0.95, 0.62, 0, 8);
    rod.rotation.z = Math.PI / 2;
    // Schwungrad
    const fw = group(g, 1.0, 0.95, 0.42);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 48), std('#8a2a1a', 0.5, 0.4));
    fw.add(rim);
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.08, 0.03), std('#8a2a1a', 0.5, 0.4));
      sp.rotation.z = (i / 8) * Math.PI;
      fw.add(sp);
    }
    fw.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 16).rotateX(Math.PI / 2), brass));
    box(g, 0.12, 0.95, 0.12, iron, 1.0, 0, 0.42);
    // Dampfwölkchen am Schornstein
    const top = group(g, -0.9, 2.65, 0);
    emitter(top, c, { count: 14, color: '#e8e8e8', size: 0.12, rise: 0.25, spread: 0.06, life: 4, opacity: 0.2, grow: 3 });
    c.tick((t) => {
      fw.rotation.z = -t * 0.8;
      rod.position.x = 0.95 + Math.sin(t * 0.8) * 0.12;
    });
    return g;
  },

  starprojector(p, c) {
    const g = new THREE.Group();
    const dark = std('#1a1c24', 0.35, 0.7);
    cyl(g, 0.3, 0.4, 0.12, dark, 0, 0, 0, 20);
    cyl(g, 0.08, 0.1, 1.1, dark, 0, 0.12, 0, 12);
    const arm = group(g, 0, 1.3, 0);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 12), dark);
    beam.rotation.z = Math.PI / 2 - 0.4;
    arm.add(beam);
    const dots = [];
    for (const d of [-1, 1]) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), dark);
      const pos = V(Math.cos(0.4) * 0.6 * d, Math.sin(0.4) * 0.6 * d, 0);
      ball.position.copy(pos);
      arm.add(ball);
      for (let i = 0; i < 26; i++) {
        const u = Math.random() * Math.PI * 2;
        const v = Math.acos(2 * Math.random() - 1);
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.014, 6), std('#ffffff', 1, 0, { emissive: new THREE.Color('#d0e0ff'), emissiveIntensity: 1 }));
        const n = V(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u));
        dot.position.copy(pos).add(n.clone().multiplyScalar(0.242));
        dot.lookAt(pos.clone().add(n.multiplyScalar(2)));
        arm.add(dot);
        dots.push(dot.material);
      }
    }
    c.tick((t) => {
      arm.rotation.y = t * 0.15;
      const on = p.on ? c.cond(p.on) : true;
      dots.forEach((m, i) => (m.emissiveIntensity = on ? 0.6 + Math.sin(t * 2 + i) * 0.4 : 0.1));
    });
    return g;
  },

  // ------------------------------------------------------------------ Wilder Westen
  jailbars(p, c) {
    const g = new THREE.Group();
    const w = p.w || 2.4;
    const h = p.h || 2.6;
    const iron = MAT.iron();
    for (const y of [0.05, h * 0.5, h - 0.05]) box(g, w, 0.06, 0.06, iron, 0, y - 0.03, 0);
    const n = Math.round(w / 0.16);
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + (i / n) * w;
      cyl(g, 0.018, 0.018, h, iron, x, 0, 0, 8);
    }
    if (p.door !== undefined) {
      const lock = box(g, 0.12, 0.16, 0.08, std('#3a3a40', 0.4, 0.8), p.door + 0.38, h * 0.45, 0.02);
      void lock;
    }
    return g;
  },

  counter(p) {
    const g = new THREE.Group();
    const w = p.w || 2.4;
    const wood = MAT.wood(p.color || '#5a3418', 0.45);
    box(g, w, 1.0, 0.55, wood, 0, 0, 0);
    box(g, w + 0.1, 0.06, 0.7, MAT.wood('#3a2010', 0.3), 0, 1.0, -0.05);
    for (let i = 0; i < Math.floor(w / 0.6); i++) box(g, 0.5, 0.75, 0.02, MAT.wood('#4a2a14', 0.5), -w / 2 + 0.33 + i * 0.6, 0.12, 0.28);
    const rail = cyl(g, 0.025, 0.025, w, MAT.brass(), 0, 0.15, 0.36, 10);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.15, 0.36);
    return g;
  },

  rails(p) {
    const g = new THREE.Group();
    const L = p.len || 4;
    const steel = MAT.steel('#6a6a70');
    for (const z of [-0.3, 0.3]) box(g, L, 0.05, 0.05, steel, 0, 0.06, z);
    for (let i = 0; i < Math.floor(L / 0.45); i++) box(g, 0.14, 0.05, 0.9, MAT.wood('#4a3420', 0.8), -L / 2 + 0.2 + i * 0.45, 0, 0);
    return g;
  },

  cowboyhat(p) {
    const g = new THREE.Group();
    const m = std(p.color || '#6a4a2a', 0.8);
    lathe(g, [[0, 0], [0.22, 0], [0.26, 0.03], [0.24, 0.04], [0.13, 0.03], [0.12, 0.13], [0.06, 0.15], [0, 0.12]], m, 0, 0, 0, 28);
    torus(g, 0.125, 0.012, std('#2a1a10', 0.6), 0, 0.045, 0, 24).rotation.x = Math.PI / 2;
    return g;
  },

  morsekey(p, c) {
    const g = new THREE.Group();
    const wood = MAT.wood('#5a3418', 0.5);
    const brass = MAT.brass();
    box(g, 0.36, 0.04, 0.2, wood, 0, 0, 0);
    box(g, 0.24, 0.015, 0.03, brass, 0.02, 0.07, 0);
    for (const x of [-0.08, 0.06]) cyl(g, 0.012, 0.012, 0.06, brass, x, 0.04, 0, 8);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.02, 16), std('#111', 0.3));
    knob.position.set(0.14, 0.095, 0);
    g.add(knob);
    // Papierstreifen-Rolle
    cyl(g, 0.05, 0.05, 0.05, std('#e8e0d0', 0.8), -0.25, 0.08, 0, 20).rotation.x = Math.PI / 2;
    const tape = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.025), std('#f0e8d8', 0.8, 0, { side: THREE.DoubleSide }));
    tape.rotation.x = -Math.PI / 2;
    tape.position.set(-0.45, 0.005, 0.06);
    g.add(tape);
    c.tick((t) => (knob.position.y = 0.095 - (Math.sin(t * 9) > 0.7 ? 0.008 : 0)));
    return g;
  },

  paperlantern(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#e84a2a';
    const L = p.len || 0.4;
    tube(g, [V(0, 0, 0), V(0, -L, 0)], 0.004, std('#222', 0.9), 4, 4);
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push([0.04 + Math.sin(t * Math.PI) * 0.17, -t * 0.45]);
    }
    const lan = group(g, 0, -L, 0);
    lathe(lan, pts.map(([a, b]) => [a, b]), std(col, 0.9, 0, { emissive: new THREE.Color(col), emissiveIntensity: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.95 }), 0, 0, 0, 20);
    for (let i = 1; i < 6; i++) torus(lan, 0.04 + Math.sin((i / 6) * Math.PI) * 0.17, 0.004, std('#2a1a10', 0.8), 0, -(i / 6) * 0.45, 0, 20).rotation.x = Math.PI / 2;
    cyl(lan, 0.05, 0.05, 0.03, std('#1a1a1a', 0.6), 0, -0.47, 0, 12);
    tube(lan, [V(0, -0.48, 0), V(0, -0.62, 0)], 0.01, std(p.tassel || '#e8c030', 0.9), 4, 4);
    if (p.light !== false) lampLight(lan, c, 0, -0.22, 0, col === '#e84a2a' ? '#ffa070' : col, 1.2, 4);
    sway(c, g, 0.03, 0.5);
    return g;
  },

  // Sitzende Figur (stilisiert, aus Rundformen)
  sage(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#c09040';
    const m = p.stone ? std('#ffffff', 0.9, 0, { map: noiseTex(col, 0.25) }) : std(col, 0.35, 0.8);
    const s = p.s || 1;
    const f = group(g);
    f.scale.setScalar(s);
    // Sockel (Lotus)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const leaf = new THREE.Mesh(blobGeo(0.12, 0.1, 3, nextSeed(), 12, 8), m);
      leaf.scale.set(0.6, 0.4, 1.2);
      leaf.position.set(Math.cos(a) * 0.34, 0.08, Math.sin(a) * 0.34);
      leaf.rotation.y = -a;
      f.add(leaf);
    }
    cyl(f, 0.38, 0.4, 0.12, m, 0, 0.02, 0, 24);
    const legs = new THREE.Mesh(blobGeo(0.3, 0.08, 2, nextSeed(), 22, 14), m);
    legs.scale.set(1.2, 0.35, 0.8);
    legs.position.y = 0.24;
    f.add(legs);
    const body = new THREE.Mesh(blobGeo(0.22, 0.06, 2, nextSeed(), 22, 14), m);
    body.scale.set(1, 1.4, 0.75);
    body.position.y = 0.55;
    f.add(body);
    sph(f, 0.13, m, 0, 0.94, 0.01, 20);
    sph(f, 0.06, m, 0, 1.08, -0.01, 12);
    for (const d of [-1, 1]) {
      tube(f, [V(d * 0.2, 0.72, 0), V(d * 0.25, 0.5, 0.08), V(d * 0.08, 0.36, 0.18)], 0.05, m, 10, 8);
      sph(f, 0.04, m, d * 0.13, 0.93, 0, 8).scale.set(0.4, 1.4, 0.6);
    }
    if (p.glow) {
      const halo = glowSprite(f, p.glow, 0.9, 0, 0.95, -0.1, 0.35);
      c.tick((t) => (halo.material.opacity = 0.3 + Math.sin(t) * 0.08));
    }
    return g;
  },

  // ------------------------------------------------------------------ Runenhalle
  shield(p, c) {
    const g = new THREE.Group();
    const r = p.r || 0.38;
    const cols = p.colors || ['#a02a20', '#e8d8b0'];
    const can = document.createElement('canvas');
    can.width = can.height = 256;
    const x = can.getContext('2d');
    const n = p.parts || 4;
    for (let i = 0; i < n; i++) {
      x.fillStyle = cols[i % cols.length];
      x.beginPath();
      x.moveTo(128, 128);
      x.arc(128, 128, 128, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2);
      x.fill();
    }
    if (p.rune) {
      x.strokeStyle = '#1a1008';
      x.lineWidth = 10;
      x.font = 'bold 120px serif';
      x.fillStyle = '#1a1008';
      x.textAlign = 'center';
      x.fillText(p.rune, 128, 170);
    }
    const tex = new THREE.CanvasTexture(can);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 40), [std('#5a3a1a', 0.8), std('#ffffff', 0.7, 0, { map: tex }), std('#3a2410', 0.8)]);
    d.rotation.x = Math.PI / 2;
    d.position.set(0, 0, 0.04);
    g.add(d);
    const boss = sph(g, r * 0.2, std('#8a8a8a', 0.35, 0.85), 0, 0, 0.06, 16);
    boss.scale.z = 0.6;
    torus(g, r, 0.02, std('#5a5a5a', 0.4, 0.8), 0, 0, 0.06, 40);
    return g;
  },

  weapons(p, c) {
    const g = new THREE.Group();
    const iron = std('#8a8e94', 0.3, 0.85);
    const wood = MAT.wood('#5a3a1a');
    // Axt
    const ax = group(g, -0.3, 0, 0.06);
    ax.rotation.z = 0.5;
    taperTube(ax, [V(0, -0.5, 0), V(0, 0.5, 0)], 0.022, 0.02, wood, 4, 6);
    const blade = new THREE.Shape();
    blade.moveTo(0, 0);
    blade.quadraticCurveTo(0.2, 0.05, 0.25, 0.2);
    blade.quadraticCurveTo(0.12, 0.08, 0.25, -0.12);
    blade.quadraticCurveTo(0.18, -0.02, 0, -0.06);
    const bm = new THREE.Mesh(new THREE.ExtrudeGeometry(blade, { depth: 0.015, bevelEnabled: false }), iron);
    bm.position.set(0.01, 0.38, -0.007);
    ax.add(bm);
    // Speer
    const sp = group(g, 0.3, 0, 0.06);
    sp.rotation.z = -0.5;
    taperTube(sp, [V(0, -0.7, 0), V(0, 0.6, 0)], 0.018, 0.016, wood, 4, 6);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 4), iron);
    tip.position.y = 0.7;
    tip.scale.z = 0.3;
    sp.add(tip);
    return g;
  },

  runestone(p, c) {
    const g = new THREE.Group();
    const h = p.h || 1.6;
    const sm = std('#ffffff', 0.95, 0, { map: noiseTex(p.color || '#7a7a74', 0.28) });
    const geo = blobGeo(0.5, 0.15, 1.8, nextSeed(), 30, 22);
    const st = new THREE.Mesh(geo, sm);
    st.scale.set(0.85, h / 1.0, 0.28);
    st.position.y = h / 2;
    g.add(st);
    if (p.art || p.svg) {
      const tex = svgTexture(p.svg || c.viewSvg(p.art), 700);
      const m = std('#ffffff', 0.9, 0, { map: tex, transparent: true, emissive: new THREE.Color(p.glow ? '#40c0ff' : '#000000'), emissiveMap: tex, emissiveIntensity: p.glow ? 0.8 : 0 });
      plane(g, 0.62, h * 0.7, m, 0, h * 0.5, 0.19);
      if (p.glowOn) {
        c.update(() => (m.emissiveIntensity = c.cond(p.glowOn) ? 1.0 : 0));
      }
    }
    const moss = new THREE.Mesh(blobGeo(0.3, 0.5, 4, nextSeed(), 16, 10), std('#4a6a2a', 1));
    moss.scale.set(1.3, 0.3, 0.6);
    moss.position.y = 0.05;
    g.add(moss);
    return g;
  },

  drinkinghorn(p) {
    const g = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push(V(Math.sin(t * 1.4) * 0.18, t * 0.3 + 0.08, 0));
    }
    taperTube(g, pts, 0.008, 0.05, std('#d8c8a0', 0.4), 20, 12);
    for (let i = 0; i < 3; i++) {
      const t = 0.3 + i * 0.3;
      torus(g, 0.02 + t * 0.03, 0.006, MAT.gold(), Math.sin(t * 1.4) * 0.18, t * 0.3 + 0.08, 0, 14).rotation.y = Math.PI / 2;
    }
    box(g, 0.3, 0.03, 0.12, MAT.wood('#4a2a12'), 0.05, 0, 0);
    return g;
  },

  furs(p) {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(p.w || 1.6, p.d || 1.1, 30, 20);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.hypot(x / ((p.w || 1.6) / 2), y / ((p.d || 1.1) / 2));
      pos.setZ(i, Math.max(0, 1 - r) * 0.03 + Math.sin(x * 9) * Math.cos(y * 7) * 0.008);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, fur(p.color || '#8a6a48'));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.01;
    g.add(m);
    return g;
  },

  longtable(p, c) {
    const g = new THREE.Group();
    const w = p.w || 2.4;
    const wood = MAT.wood('#5a3a1a', 0.7);
    const top = new THREE.Mesh(blobGeo(0.5, 0.03, 2, nextSeed(), 24, 6), wood);
    top.scale.set(w, 0.08, 1.4);
    top.position.y = 0.78;
    g.add(top);
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) for (const z of [-0.25, 0.25]) taperTube(g, [V(x, 0, z), V(x, 0.76, z)], 0.06, 0.05, wood, 2, 8);
    if (p.feast !== false) {
      for (let i = 0; i < 4; i++) {
        const x = -w / 2 + 0.4 + i * (w - 0.8) / 3;
        lathe(g, [[0, 0], [0.12, 0], [0.16, 0.03], [0.16, 0.035], [0, 0.035]], std('#8a8a80', 0.5, 0.6), x, 0.82, 0.1, 20);
        const fr = new THREE.Mesh(blobGeo(0.05, 0.2, 4, nextSeed(), 10, 8), std(['#c03020', '#d8a030', '#6a9a2a', '#8a3a6a'][i], 0.6));
        fr.position.set(x, 0.88, 0.1);
        g.add(fr);
      }
      flame(g, c, 0, 0.94, 0, { size: 0.03, color: '#ffb050', light: true, intensity: 1.2, dist: 4 });
      cyl(g, 0.03, 0.03, 0.12, std('#f0e8d0', 0.6), 0, 0.82, 0, 10);
    }
    return g;
  },

  // ------------------------------------------------------------------ Museum
  vitrine(p, c) {
    const g = new THREE.Group();
    const w = p.w || 0.7;
    const d = p.d || 0.55;
    const ped = std(p.color || '#2a2420', 0.5);
    box(g, w, 0.9, d, ped);
    box(g, w + 0.04, 0.03, d + 0.04, MAT.brass(), 0, 0.9, 0);
    const lid = group(g, 0, 0.93, 0);
    const glass = MAT.glass('#e0f0ff', 0.18);
    const H = p.h || 0.55;
    box(lid, w, H, d, glass, 0, 0, 0);
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) box(lid, 0.02, H, 0.02, MAT.brass(), x, 0, z);
    box(lid, w + 0.02, 0.02, d + 0.02, MAT.brass(), 0, H, 0);
    // Inhalt
    if (p.content) {
      const inner = PROPS[p.content.prop] ? PROPS[p.content.prop]({ ...(p.content.p || {}) }, c) : null;
      if (inner) {
        inner.position.y = 0.93;
        inner.scale.setScalar(p.content.s || 1);
        g.add(inner);
        showIf(c, inner, p.content.show);
      }
    }
    lampLight(g, c, 0, 0.93 + H + 0.3, 0.2, '#fff4e0', 0.8, 1.5);
    opener(c, p.open, (v) => (lid.position.y = 0.93 + v * (H + 0.25)));
    return g;
  },

  pedestal(p, c) {
    const g = new THREE.Group();
    const m = p.stone === false ? std(p.color || '#f0ece4', 0.5) : std('#ffffff', 0.6, 0, { map: noiseTex(p.color || '#e8e4dc', 0.08) });
    const h = p.h || 1.0;
    box(g, 0.5, 0.08, 0.5, m);
    box(g, 0.4, h - 0.16, 0.4, m, 0, 0.08, 0);
    box(g, 0.5, 0.08, 0.5, m, 0, h - 0.08, 0);
    if (p.on) {
      const it = PROPS[p.on.prop]({ ...(p.on.p || {}) }, c);
      it.position.y = h;
      it.scale.setScalar(p.on.s || 1);
      g.add(it);
      showIf(c, it, p.on.show);
    }
    return g;
  },

  // Dinosaurier-Skelett (stilisiert)
  skeleton(p, c) {
    const g = new THREE.Group();
    const bone = std('#e8dcc0', 0.75, 0, { map: noiseTex('#ffffff', 0.1) });
    const s = p.s || 1;
    const k = group(g);
    k.scale.setScalar(s);
    const spine = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      spine.push(V(-1.4 + t * 2.8, 1.2 + Math.sin(t * Math.PI) * 0.35 - (t > 0.8 ? (t - 0.8) * 1.5 : 0) + (t < 0.2 ? (0.2 - t) * -1.5 : 0), 0));
    }
    const curve = new THREE.CatmullRomCurve3(spine);
    for (let i = 0; i < 30; i++) {
      const pt = curve.getPoint(i / 29);
      const v = sph(k, 0.05 - Math.abs(i / 29 - 0.55) * 0.05, bone, pt.x, pt.y, 0, 8);
      v.scale.set(0.7, 1.4, 0.9);
    }
    // Rippen
    for (let i = 8; i < 20; i++) {
      const pt = curve.getPoint(i / 29);
      const len = 0.45 - Math.abs(i - 14) * 0.04;
      for (const d of [-1, 1]) tube(k, [V(pt.x, pt.y, 0), V(pt.x + 0.05, pt.y - len * 0.4, d * 0.2), V(pt.x + 0.08, pt.y - len, d * 0.08)], 0.012, bone, 10, 5);
    }
    // Schädel
    const sk = new THREE.Mesh(blobGeo(0.18, 0.15, 3, nextSeed(), 18, 12), bone);
    sk.scale.set(1.7, 0.9, 0.7);
    const head = curve.getPoint(1);
    sk.position.set(head.x + 0.2, head.y + 0.05, 0);
    k.add(sk);
    for (const d of [-1, 1]) sph(k, 0.04, std('#1a1408', 0.9), head.x + 0.25, head.y + 0.1, d * 0.11, 8);
    const jaw = tube(k, [V(head.x + 0.05, head.y - 0.05, 0), V(head.x + 0.3, head.y - 0.15, 0), V(head.x + 0.45, head.y - 0.08, 0)], 0.025, bone, 10, 6);
    void jaw;
    // Beine
    for (const [x, z] of [[-0.4, 0.15], [-0.4, -0.15], [0.45, 0.15], [0.45, -0.15]]) {
      tube(k, [V(x, 1.2, z), V(x + 0.1, 0.7, z), V(x - 0.05, 0.25, z), V(x + 0.05, 0.02, z)], 0.04, bone, 16, 6);
    }
    // Stützen
    for (const x of [-0.6, 0.7]) cyl(k, 0.012, 0.012, 1.2, MAT.iron(), x, 0, 0, 6);
    box(k, 3.2, 0.08, 0.8, std('#2a2a2a', 0.6), 0, 0, 0);
    return g;
  },

  armor(p, c) {
    const g = new THREE.Group();
    const st = std('#b8bcc4', 0.25, 0.9);
    box(g, 0.5, 0.1, 0.4, MAT.wood('#3a2210'));
    for (const d of [-1, 1]) {
      taperTube(g, [V(d * 0.09, 0.1, 0), V(d * 0.1, 0.5, 0.02), V(d * 0.11, 0.95, 0)], 0.055, 0.07, st, 10, 12);
      sph(g, 0.07, st, d * 0.1, 0.5, 0.03, 12);
    }
    const torso = lathe(g, [[0, 0], [0.18, 0.0], [0.17, 0.1], [0.2, 0.3], [0.22, 0.45], [0.12, 0.5], [0, 0.5]], st, 0, 0.95, 0, 24);
    torso.scale.z = 0.75;
    for (const d of [-1, 1]) {
      const sh = sph(g, 0.1, st, d * 0.24, 1.4, 0, 14);
      sh.scale.set(1, 0.7, 1);
      taperTube(g, [V(d * 0.27, 1.38, 0), V(d * 0.3, 1.1, 0.05), V(d * 0.28, 0.85, 0.12)], 0.05, 0.04, st, 10, 10);
      sph(g, 0.05, st, d * 0.28, 0.83, 0.13, 10);
    }
    const helm = lathe(g, [[0, 0], [0.12, 0.0], [0.13, 0.12], [0.12, 0.22], [0.06, 0.29], [0, 0.3]], st, 0, 1.48, 0, 24);
    void helm;
    box(g, 0.16, 0.02, 0.02, std('#111', 0.5), 0, 1.62, 0.125);
    if (p.plume !== false) {
      const pl = new THREE.Mesh(blobGeo(0.08, 0.3, 4, nextSeed(), 12, 8), std(p.plume || '#b02020', 0.9));
      pl.scale.set(0.5, 1.4, 1.6);
      pl.position.set(0, 1.85, -0.05);
      g.add(pl);
    }
    // Schwert
    const sw = group(g, 0.36, 0.2, 0.15);
    box(sw, 0.04, 0.85, 0.01, st, 0, 0.1, 0);
    box(sw, 0.18, 0.03, 0.03, MAT.brass(), 0, 0.95, 0);
    box(sw, 0.03, 0.15, 0.03, MAT.wood('#3a2210'), 0, 0.98, 0);
    return g;
  },

  stanchion(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.6;
    const brass = MAT.brass();
    for (const x of [-w / 2, w / 2]) {
      cyl(g, 0.14, 0.15, 0.03, brass, x, 0, 0, 20);
      cyl(g, 0.025, 0.025, 0.9, brass, x, 0, 0, 10);
      sph(g, 0.04, brass, x, 0.93, 0, 12);
    }
    tube(g, [V(-w / 2, 0.88, 0), V(-w / 4, 0.72, 0), V(0, 0.68, 0), V(w / 4, 0.72, 0), V(w / 2, 0.88, 0)], 0.025, std('#8a1a1a', 0.8), 20, 8);
    return g;
  },

  // ------------------------------------------------------------------ Wilder Westen
  cactus(p, c) {
    const g = new THREE.Group();
    const col = p.color || '#4a7a3a';
    const m = std('#ffffff', 0.7, 0, { map: noiseTex(col, 0.12) });
    const h = p.h || 1.4;
    const ribbed = (r, len) => {
      const geo = new THREE.CapsuleGeometry(r, len, 6, 14);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const a = Math.atan2(pos.getZ(i), pos.getX(i));
        const k = 1 + Math.cos(a * 7) * 0.08;
        pos.setX(i, pos.getX(i) * k);
        pos.setZ(i, pos.getZ(i) * k);
      }
      geo.computeVertexNormals();
      return geo;
    };
    if (p.pot) pot(g, '#b05a2a', 0.2, 0.3);
    const y0 = p.pot ? 0.28 : 0;
    const trunk = new THREE.Mesh(ribbed(0.13, h - 0.26), m);
    trunk.position.y = y0 + h / 2;
    g.add(trunk);
    for (const [d, y, l] of [[-1, h * 0.45, 0.35], [1, h * 0.6, 0.28]]) {
      const arm = new THREE.Mesh(ribbed(0.08, l), m);
      arm.position.set(d * 0.25, y0 + y + l / 2, 0);
      g.add(arm);
      const join = new THREE.Mesh(ribbed(0.075, 0.12), m);
      join.rotation.z = Math.PI / 2;
      join.position.set(d * 0.17, y0 + y, 0);
      g.add(join);
    }
    if (p.flower) sph(g, 0.05, std('#e8508a', 0.6), 0, y0 + h + 0.02, 0, 10);
    return g;
  },

  wagonwheel(p) {
    const g = new THREE.Group();
    const r = p.r || 0.55;
    const wood = MAT.wood('#6a4422');
    const w = group(g, 0, r, 0.06);
    w.rotation.z = p.rot || 0.2;
    torus(w, r, 0.04, wood, 0, 0, 0, 40);
    torus(w, r + 0.02, 0.015, MAT.iron(), 0, 0, 0, 40);
    cyl(w, 0.08, 0.08, 0.1, wood, 0, -0.05, 0, 16).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      const s = group(w);
      s.rotation.z = (i / 12) * Math.PI * 2;
      cyl(s, 0.015, 0.02, r, wood, 0, 0, 0, 6);
    }
    return g;
  },

  bar(p, c) {
    const g = new THREE.Group();
    const w = p.w || 2.4;
    const wood = MAT.wood('#5a2e14', 0.45);
    box(g, w, 1.05, 0.55, wood, 0, 0, 0.3);
    box(g, w + 0.1, 0.05, 0.65, MAT.wood('#3a1a08', 0.3), 0, 1.05, 0.3);
    for (let i = 0; i < 5; i++) box(g, (w - 0.2) / 5 - 0.06, 0.7, 0.02, MAT.wood('#4a2410'), -w / 2 + 0.1 + (i + 0.5) * ((w - 0.2) / 5), 0.15, 0.58);
    const rail = cyl(g, 0.02, 0.02, w, MAT.brass(), 0, 0.15, 0.66, 8);
    rail.rotation.z = Math.PI / 2;
    rail.position.y = 0.15;
    // Gläser
    for (let i = 0; i < 3; i++) cyl(g, 0.03, 0.025, 0.09, MAT.glass('#e8d080', 0.5), -0.4 + i * 0.35, 1.1, 0.3, 12);
    return g;
  },

  bottles(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.4;
    const rows = p.rows || 2;
    const cols = p.colors || ['#2a6a2a', '#6a2a1a', '#c09030', '#2a3a6a', '#7a1a4a', '#d8d0b0'];
    for (let r = 0; r < rows; r++) {
      box(g, w, 0.03, 0.22, MAT.wood('#4a2a12'), 0, r * 0.45, 0.11);
      const n = Math.floor(w / 0.13);
      for (let i = 0; i < n; i++) {
        if ((i * 7 + r * 3) % 5 === 4) continue;
        const col = cols[(i * 3 + r * 5) % cols.length];
        const h = 0.18 + ((i * 13 + r) % 4) * 0.04;
        const tall = (i + r) % 3 === 0;
        lathe(g, [[0, 0], [0.04, 0], [0.045, 0.02], [0.045, h * 0.6], [tall ? 0.015 : 0.03, h * 0.8], [0.013, h], [0.016, h + 0.02], [0, h + 0.02]], std(col, 0.1, 0.1, { transparent: true, opacity: 0.8 }), -w / 2 + 0.07 + i * 0.13, r * 0.45 + 0.03, 0.11, 14);
      }
    }
    return g;
  },

  // Hängeschild mit Bild/Schrift (svg)
  sign(p, c) {
    const g = new THREE.Group();
    const w = p.w || 0.9;
    const h = p.h || 0.4;
    const s = group(g, 0, 0, p.hang ? 0.35 : 0.02);
    if (p.hang) {
      box(g, 0.04, 0.04, 0.45, MAT.iron(), 0, 0.1, 0.22);
      for (const d of [-1, 1]) tube(s, [V(d * w * 0.4, 0.1, 0), V(d * w * 0.4, -0.05, 0)], 0.005, MAT.iron(), 3, 4);
      s.position.y = -0.05;
    }
    const tex = svgTexture(p.svg || c.viewSvg(p.art), 800);
    box(s, w + 0.04, h + 0.04, 0.03, MAT.wood(p.color || '#4a2a12'), 0, -h - 0.07, 0);
    plane(s, w, h, std('#ffffff', 0.8, 0, { map: tex }), 0, -h / 2 - 0.05, 0.017);
    if (p.hang) sway(c, s, 0.015, 0.6);
    return g;
  },

  // ------------------------------------------------------------------ Luftschiff
  propeller(p, c) {
    const g = new THREE.Group();
    const r = p.r || 0.6;
    const hub = group(g, 0, 0, 0.12);
    cyl(g, 0.12, 0.14, 0.12, MAT.brass(), 0, -0.06, 0.06, 16).rotation.x = Math.PI / 2;
    for (let i = 0; i < (p.n || 4); i++) {
      const b = group(hub);
      b.rotation.z = (i / (p.n || 4)) * Math.PI * 2;
      const blade = new THREE.Mesh(blobGeo(0.1, 0.1, 2, nextSeed(), 14, 10), MAT.wood('#8a5a2a', 0.4));
      blade.scale.set(0.8, r * 5, 0.15);
      blade.position.y = r * 0.5;
      blade.rotation.y = 0.4;
      b.add(blade);
    }
    sph(hub, 0.07, MAT.brass(), 0, 0, 0.03, 12);
    const speed = p.speed ?? 2;
    const on = p.on === undefined ? true : p.on;
    c.tick((t, dt) => {
      if (condOrBool(c, on)) hub.rotation.z += dt * speed;
    });
    return g;
  },

  // Brücken-Telegraf (Maschinentelegraf)
  telegraph(p, c) {
    const g = new THREE.Group();
    const brass = MAT.brass();
    lathe(g, [[0, 0], [0.14, 0], [0.1, 0.05], [0.06, 0.15], [0.06, 0.85], [0, 0.85]], brass, 0, 0, 0.15, 20);
    const head = group(g, 0, 1.05, 0.15);
    const dial = cyl(head, 0.22, 0.22, 0.12, brass, 0, -0.06, 0, 32);
    dial.rotation.x = Math.PI / 2;
    dial.position.y = 0;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), std('#ffffff', 0.6, 0, { map: svgTexture(p.svg || c.viewSvg(p.art), 512) }));
    face.position.z = 0.062;
    head.add(face);
    const lever = group(head, 0, 0, 0.08);
    box(lever, 0.025, 0.24, 0.02, std('#222', 0.4, 0.6), 0, 0, 0);
    sph(lever, 0.03, std('#d8d0c0', 0.4), 0, 0.25, 0, 10);
    const ph = nextSeed() * 6;
    c.tick((t) => (lever.rotation.z = p.angle !== undefined ? p.angle : Math.sin(t * 0.2 + ph) * 0.6));
    return g;
  },

  // Fenster mit vorbeiziehenden Wolken
  skywindow(p, c) {
    const g = new THREE.Group();
    const w = p.w || 2.2;
    const h = p.h || 1.3;
    const can = document.createElement('canvas');
    can.width = 1024;
    can.height = 512;
    const x = can.getContext('2d');
    const sky = x.createLinearGradient(0, 0, 0, 512);
    const sunset = !!p.sunset;
    sky.addColorStop(0, sunset ? '#3a2a6a' : '#3a7ad0');
    sky.addColorStop(0.6, sunset ? '#e8806a' : '#a8d0f0');
    sky.addColorStop(1, sunset ? '#ffd08a' : '#e8f0f8');
    x.fillStyle = sky;
    x.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 26; i++) {
      const cx = Math.random() * 1024;
      const cy = 200 + Math.random() * 300;
      for (let k = 0; k < 8; k++) {
        const gr = x.createRadialGradient(cx + k * 18, cy - Math.sin(k) * 12, 2, cx + k * 18, cy - Math.sin(k) * 12, 40 + Math.random() * 30);
        gr.addColorStop(0, sunset ? 'rgba(255,220,200,0.9)' : 'rgba(255,255,255,0.9)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = gr;
        x.fillRect(cx - 100, cy - 100, 400, 200);
      }
    }
    const tex = new THREE.CanvasTexture(can);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(0.5, 1);
    const v = plane(g, w, h, new THREE.MeshBasicMaterial({ map: tex }), 0, h / 2, 0.012);
    c.tick((t) => (tex.offset.x = t * 0.008));
    const brass = MAT.brass();
    const r = p.round;
    if (r) {
      v.geometry = new THREE.CircleGeometry(h / 2, 40);
      torus(g, h / 2, 0.06, brass, 0, h / 2, 0.0, 40);
    } else {
      const fr = MAT.wood('#4a2a12', 0.5);
      box(g, w + 0.14, 0.07, 0.12, fr, 0, -0.07, 0);
      box(g, w + 0.14, 0.07, 0.12, fr, 0, h, 0);
      box(g, 0.07, h, 0.12, fr, -w / 2 - 0.035, 0, 0);
      box(g, 0.07, h, 0.12, fr, w / 2 + 0.035, 0, 0);
      for (let i = 1; i < 3; i++) box(g, 0.03, h, 0.03, brass, -w / 2 + (i * w) / 3, 0, 0.02);
    }
    if (p.birds !== false) {
      const b = PROPS.birdsky ? PROPS.birdsky({ w: w * 0.8, h: h * 0.6, noSky: true }, c) : null;
      if (b) {
        b.position.set(0, h * 0.2, 0.03);
        b.traverse((m) => (m.userData.noPick = true));
        g.add(b);
      }
    }
    lampLight(g, c, 0, h / 2, 0.8, sunset ? '#ffc890' : '#e8f0ff', 1.8, 5);
    return g;
  },
};


// Gitterwand mit Tür (Zelle, Käfig)
P2.bars = (p, c) => {
  const g = new THREE.Group();
  const w = p.w || 4;
  const h = p.h || 2.4;
  const iron = std('#2e2c2a', 0.55, 0.75, { map: noiseTex('#ffffff', 0.25) });
  const dw = p.doorW || 0.9;
  const dx = p.doorX || 0;
  const bar = (parent, x, hh) => cyl(parent, 0.018, 0.018, hh, iron, x, 0, 0, 8);
  for (let x = -w / 2 + 0.09; x < w / 2; x += 0.18) if (Math.abs(x - dx) > dw / 2 + 0.03) bar(g, x, h);
  for (const y of [0.05, h * 0.5, h - 0.05]) {
    for (const [a, b] of [[-w / 2, dx - dw / 2 - 0.03], [dx + dw / 2 + 0.03, w / 2]]) {
      if (b - a > 0.05) box(g, b - a, 0.05, 0.04, iron, (a + b) / 2, y - 0.025, 0);
    }
  }
  // Tür
  const pivot = group(g, dx - dw / 2, 0, 0);
  for (let x = 0.09; x < dw; x += 0.18) bar(pivot, x, h - 0.06);
  for (const y of [0.05, h * 0.5, h - 0.1]) box(pivot, dw, 0.05, 0.04, iron, dw / 2, y - 0.025, 0);
  // Schloss + Kette
  const lk = group(pivot, dw - 0.06, h * 0.5 - 0.05, 0.03);
  box(lk, 0.12, 0.16, 0.05, iron, 0, -0.08, 0);
  if (p.chain) {
    const chain = group(lk, 0.06, 0, 0.03);
    for (let i = 0; i < 6; i++) {
      const t = torus(chain, 0.025, 0.007, iron, 0.03 + i * 0.03, -Math.sin(i * 0.6) * 0.04, 0, 10);
      t.rotation.y = i % 2 ? Math.PI / 2 : 0;
    }
    const pad = group(lk, 0.22, -0.12, 0.04);
    box(pad, 0.1, 0.1, 0.04, MAT.brass(), 0, -0.05, 0);
    torus(pad, 0.035, 0.008, MAT.steel(), 0, 0.02, 0, 12);
    showIf(c, chain, p.chain);
    showIf(c, pad, p.chain);
  }
  opener(c, p.open, (v) => (pivot.rotation.y = -v * 1.5), 1.5);
  return g;
};

// Blick aufs Meer über einer Reling (Oberdeck, Strand)
P2.seaview = (p, c) => {
  const g = new THREE.Group();
  const w = p.w || 5;
  const h = p.h || 2.6;
  const night = p.night !== false;
  const can = document.createElement('canvas');
  can.width = 1024;
  can.height = 512;
  const x = can.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, night ? '#050a1e' : '#4a8ad0');
  sky.addColorStop(1, night ? '#1a2a50' : '#e8d8b0');
  x.fillStyle = sky;
  x.fillRect(0, 0, 1024, 300);
  if (night) {
    for (let i = 0; i < 300; i++) {
      x.fillStyle = `rgba(255,255,255,${Math.random() * 0.9})`;
      x.fillRect(Math.random() * 1024, Math.random() * 280, 1.6, 1.6);
    }
    const mg = x.createRadialGradient(p.moonX || 760, 90, 10, p.moonX || 760, 90, 90);
    mg.addColorStop(0, 'rgba(255,250,220,0.5)');
    mg.addColorStop(1, 'rgba(255,250,220,0)');
    x.fillStyle = mg;
    x.fillRect(0, 0, 1024, 300);
    x.fillStyle = '#fff8e0';
    x.beginPath();
    x.arc(p.moonX || 760, 90, 26, 0, 7);
    x.fill();
  }
  if (p.island) {
    x.fillStyle = night ? '#0a0f1a' : '#3a5a3a';
    x.beginPath();
    x.moveTo(120, 300);
    x.quadraticCurveTo(200, 230, 260, 260);
    x.quadraticCurveTo(320, 200, 400, 300);
    x.fill();
  }
  x.fillStyle = night ? '#0a1430' : '#2a6a9a';
  x.fillRect(0, 300, 1024, 212);
  for (let i = 0; i < 900; i++) {
    const yy = 300 + Math.pow(Math.random(), 1.6) * 212;
    x.fillStyle = night ? `rgba(180,200,255,${Math.random() * 0.35})` : `rgba(255,255,255,${Math.random() * 0.4})`;
    x.fillRect(Math.random() * 1024, yy, 6 + (yy - 300) * 0.12, 1.5);
  }
  const tex = new THREE.CanvasTexture(can);
  tex.wrapS = THREE.RepeatWrapping;
  const view = plane(g, w, h, new THREE.MeshBasicMaterial({ map: tex }), 0, h / 2 + (p.y0 || 0.4), 0.012);
  view.userData.noPick = true;
  c.tick((t) => (tex.offset.x = Math.sin(t * 0.15) * 0.01 + t * 0.002));
  // Reling
  if (p.rail !== false) {
    const wood = MAT.wood('#5a3a1e', 0.6);
    box(g, w, 1.0, 0.12, wood, 0, 0, 0.1);
    box(g, w, 0.08, 0.22, MAT.wood('#3a2410', 0.5), 0, 1.0, 0.12);
    for (let i = 0; i <= Math.floor(w / 0.6); i++) box(g, 0.08, 1.0, 0.06, MAT.wood('#3a2410'), -w / 2 + i * 0.6, 0, 0.19);
  }
  return g;
};


// Beiboot an Davits (hängt an der Reling)
P2.rowboat = (p, c) => {
  const g = new THREE.Group();
  const L = p.len || 2.4;
  const hull = group(g, 0, p.y ?? 1.3, 0.55);
  const geo = new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const wood = std('#ffffff', 0.7, 0, { map: noiseTex(p.color || '#7a4a24', 0.2), side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, wood);
  m.scale.set(L, 0.7, 0.75);
  hull.add(m);
  torus(hull, 0.5, 0.025, MAT.wood('#3a2010'), 0, 0, 0, 40).scale.set(L, 0.75, 1);
  hull.children[hull.children.length - 1].rotation.x = Math.PI / 2;
  for (const x of [-0.4, 0.3]) box(hull, 0.18, 0.03, 0.7, MAT.wood('#5a3a1a'), x * L * 0.6, -0.08, 0);
  // Davits + Leinen
  for (const d of [-1, 1]) {
    tube(g, [V(d * L * 0.42, 0.9, 0.05), V(d * L * 0.44, 2.2, 0.15), V(d * L * 0.4, 2.5, 0.55)], 0.04, MAT.wood('#3a2410'), 12, 8);
    tube(g, [V(d * L * 0.4, 2.45, 0.55), V(d * L * 0.36, (p.y ?? 1.3) + 0.02, 0.55)], 0.01, std('#b09060', 0.95), 4, 4);
  }
  if (p.lashed) {
    const ropes = group(hull);
    for (const x of [-0.35, 0, 0.35]) {
      const r = torus(ropes, 0.42, 0.012, std('#c0a070', 0.95), x * L * 0.9, -0.05, 0, 20);
      r.rotation.y = Math.PI / 2;
      r.scale.set(1, 0.7, 1.1);
    }
    showIf(c, ropes, p.lashed);
  }
  if (p.cover !== false) {
    const tarp = new THREE.Mesh(blobGeo(0.5, 0.15, 3, nextSeed(), 24, 10), std('#ffffff', 0.95, 0, { map: fabricTex('#6a6a5a', 'plain') }));
    tarp.scale.set(L * 0.8, 0.15, 0.6);
    tarp.position.y = 0.02;
    hull.add(tarp);
  }
  const ph = nextSeed() * 10;
  c.tick((t) => (hull.rotation.x = Math.sin(t * 0.7 + ph) * 0.02));
  return g;
};

// Flaggenleine: Signalwimpel schräg vom Mast herab (Farben von oben nach unten)
P2.flagline = (p, c) => {
  const g = new THREE.Group();
  const cols = p.colors || ['#e8c020', '#2050c0', '#c02020', '#f0f0f0'];
  const top = V(p.x0 ?? -0.8, p.y0 ?? 3.2, 0.25);
  const bot = V(p.x1 ?? 1.2, p.y1 ?? 1.0, 0.35);
  tube(g, [top, bot], 0.006, std('#ddd', 0.8), 4, 4);
  // unsichtbare, breite Klickfläche entlang der Leine (die Leine selbst ist sehr dünn)
  const hit = tube(g, [top.clone().add(V(0, -0.16, 0)), bot.clone().add(V(0, -0.16, 0))], 0.22, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 4, 8);
  if (hit) hit.userData.noShadowCast = true;
  cyl(g, 0.06, 0.08, p.y0 ?? 3.2, MAT.wood('#5a3a1a'), top.x, 0, 0.2, 12);
  cols.forEach((col, i) => {
    const t = (i + 0.6) / (cols.length + 0.4);
    const pos = top.clone().lerp(bot, t);
    const f = group(g, pos.x, pos.y, pos.z);
    const geo = new THREE.PlaneGeometry(0.42, 0.3, 6, 1);
    geo.translate(0, -0.16, 0);
    const fl = new THREE.Mesh(geo, std(col, 0.85, 0, { side: THREE.DoubleSide }));
    f.add(fl);
    const pos2 = geo.attributes.position;
    const base = Float32Array.from(pos2.array);
    const ph = i * 1.3;
    c.tick((tt) => {
      for (let k = 0; k < pos2.count; k++) pos2.setZ(k, Math.sin(tt * 2.2 + ph + base[k * 3] * 6) * 0.03);
      pos2.needsUpdate = true;
    });
  });
  return g;
};


// Apothekerglas mit Etikett (svg) und farbigem Inhalt
P2.jar = (p, c) => {
  const g = new THREE.Group();
  const h = p.h || 0.26;
  const r = p.r || 0.08;
  lathe(g, [[0, 0], [r, 0], [r * 1.05, h * 0.1], [r * 1.05, h * 0.8], [r * 0.7, h * 0.9], [r * 0.7, h]], std('#e8f0f0', 0.05, 0.1, { transparent: true, opacity: 0.35 }), 0, 0, 0, 24);
  cyl(g, r * 0.95, r * 0.95, h * 0.6, std(p.color || '#8a6a3a', 0.8), 0, 0.01, 0, 20);
  lathe(g, [[0, 0], [r * 0.8, 0], [r * 0.85, 0.03], [r * 0.4, 0.06], [0, 0.07]], MAT.wood('#5a3a1a'), 0, h, 0, 16);
  if (p.svg || p.art) {
    const tex = svgTexture(p.svg || c.viewSvg(p.art), 256);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.07, r * 1.07, h * 0.42, 24, 1, true, -0.9, 1.8), std('#ffffff', 0.8, 0, { map: tex }));
    lab.position.y = h * 0.45;
    g.add(lab);
  }
  return g;
};

// Großer alchemistischer Ofen (Athanor) mit Glaskuppel
P2.athanor = (p, c) => {
  const g = new THREE.Group();
  const brick = std('#ffffff', 0.9, 0, { map: noiseTex('#8a4a32', 0.25) });
  const base = lathe(g, [[0, 0], [0.75, 0], [0.7, 0.2], [0.6, 1.0], [0.62, 1.1], [0.5, 1.15], [0, 1.15]], brick, 0, 0, 0, 24);
  void base;
  const fireCol = p.calm ? '#ff9a40' : '#ff5a20';
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), std(fireCol, 0.4, 0, { emissive: new THREE.Color(fireCol), emissiveIntensity: 2.5 }));
  win.position.set(0, 0.45, 0.7);
  win.rotation.x = -0.1;
  g.add(win);
  torus(g, 0.17, 0.03, MAT.iron(), 0, 0.45, 0.69, 20);
  const L = lampLight(g, c, 0, 0.6, 1.0, '#ff6a20', 3, 6);
  // Glaskuppel
  const dome = sph(g, 0.45, std('#d8f0ff', 0.05, 0.2, { transparent: true, opacity: 0.25 }), 0, 1.15, 0, 32);
  dome.scale.y = 1.2;
  const liquid = sph(g, 0.4, std(p.color || '#40ff90', 0.2, 0, { emissive: new THREE.Color(p.color || '#40ff90'), emissiveIntensity: 0.8, transparent: true, opacity: 0.6 }), 0, 1.05, 0, 24);
  liquid.scale.set(1, 0.45, 1);
  const bub = emitter(g, c, { count: 16, color: p.color || '#a0ffc0', size: 0.05, rise: 0.12, spread: 0.5, life: 2.5, opacity: 0.5, additive: true });
  bub.position.y = 1.05;
  // Rohre
  for (const d of [-1, 1]) tube(g, [V(d * 0.4, 1.4, 0), V(d * 0.8, 1.9, -0.1), V(d * 1.1, 2.6, -0.3)], 0.05, MAT.brass(), 16, 8);
  const calm = p.calm;
  c.tick((t) => {
    const on = !condOrBool(c, calm);
    L.intensity = on ? 3 + Math.sin(t * 13) * 1.2 + Math.sin(t * 7) * 0.8 : 1.6 + Math.sin(t * 2) * 0.2;
    liquid.scale.y = 0.45 + (on ? Math.sin(t * 6) * 0.05 : 0);
    win.material.emissiveIntensity = on ? 2.5 + Math.sin(t * 9) : 1.2;
  });
  return g;
};

// Himmelbett mit Vorhängen
P2.bed = (p, c) => {
  const g = new THREE.Group();
  const w = p.w || 1.6;
  const L = p.len || 2.0;
  const wood = MAT.wood('#4a2412', 0.5);
  box(g, w, 0.35, L, wood, 0, 0.1, L / 2);
  const mat = new THREE.Mesh(blobGeo(0.5, 0.04, 2, nextSeed(), 24, 10), std('#f0e8d8', 0.9));
  mat.scale.set(w * 0.95, 0.25, L * 0.95);
  mat.position.set(0, 0.5, L / 2);
  g.add(mat);
  const blanket = new THREE.Mesh(blobGeo(0.5, 0.1, 3, nextSeed(), 24, 12), std('#ffffff', 0.95, 0, { map: fabricTex(p.color || '#2a3a6a', 'damask', '#c9a23a') }));
  blanket.scale.set(w * 1.0, 0.22, L * 0.65);
  blanket.position.set(0, 0.56, L * 0.62);
  g.add(blanket);
  for (const x of [-w * 0.25, w * 0.25]) {
    const pil = new THREE.Mesh(blobGeo(0.2, 0.15, 3, nextSeed(), 16, 10), std('#f4f0e8', 0.9));
    pil.scale.set(1.6, 0.5, 0.9);
    pil.position.set(x, 0.66, 0.25);
    g.add(pil);
  }
  box(g, w + 0.1, 1.1, 0.08, wood, 0, 0.1, 0.02);
  for (const x of [-w / 2, w / 2]) for (const z of [0.04, L]) cyl(g, 0.04, 0.05, 2.3, wood, x, 0, z, 12);
  box(g, w + 0.1, 0.12, 0.08, wood, 0, 2.25, L);
  box(g, 0.08, 0.12, L, wood, -w / 2, 2.25, L / 2);
  box(g, 0.08, 0.12, L, wood, w / 2, 2.25, L / 2);
  const cm = std('#ffffff', 0.95, 0, { map: fabricTex(p.curtain || '#6a1a2a', 'velvet'), side: THREE.DoubleSide });
  for (const x of [-w / 2 - 0.02, w / 2 + 0.02]) {
    const cg = group(g, x, 2.25, L - 0.15);
    cg.rotation.y = Math.PI / 2;
    hangingCloth(cg, c, 0.5, 2.1, cm, { folds: 3, depth: 0.05, swing: 0.01, gather: 0.3 });
  }
  return g;
};

// Lesepult mit aufgeschlagenem Buch (svg)
P2.lectern = (p, c) => {
  const g = new THREE.Group();
  const wood = MAT.wood('#5a3418', 0.5);
  cyl(g, 0.22, 0.26, 0.05, wood, 0, 0, 0.25, 16);
  lathe(g, [[0.05, 0], [0.07, 0.3], [0.05, 0.6], [0.07, 0.9]], wood, 0, 0.05, 0.25, 12);
  const top = group(g, 0, 1.0, 0.25);
  top.rotation.x = 0.45;
  box(top, 0.6, 0.04, 0.42, wood, 0, -0.04, 0);
  const tex = svgTexture(p.svg || c.viewSvg(p.art), 700);
  const page = plane(top, 0.54, 0.38, std('#ffffff', 0.85, 0, { map: tex }), 0, 0.02, 0);
  page.rotation.x = -Math.PI / 2;
  return g;
};

// Spieluhr mit drehender Figur
P2.musicbox = (p, c) => {
  const g = new THREE.Group();
  const wood = MAT.wood('#6a2a1a', 0.35);
  box(g, 0.32, 0.14, 0.22, wood, 0, 0, 0);
  box(g, 0.34, 0.02, 0.24, MAT.gold(), 0, 0.14, 0);
  const fig = group(g, 0, 0.16, 0);
  cyl(fig, 0.06, 0.07, 0.02, MAT.gold(), 0, 0, 0, 16);
  const dress = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 16), std(p.color || '#e0a0c0', 0.5));
  dress.position.y = 0.08;
  fig.add(dress);
  sph(fig, 0.025, std('#f0d8c0', 0.5), 0, 0.17, 0, 10);
  const key = group(g, 0.17, 0.07, 0);
  cyl(key, 0.008, 0.008, 0.05, MAT.gold(), 0.02, 0, 0, 6).rotation.z = Math.PI / 2;
  torus(key, 0.025, 0.006, MAT.gold(), 0.06, 0, 0, 10).rotation.y = Math.PI / 2;
  const on = p.on;
  c.tick((t, dt) => {
    if (condOrBool(c, on)) {
      fig.rotation.y += dt * 1.5;
      key.rotation.x -= dt * 0.8;
    }
  });
  return g;
};

// Gelegentlich gebrauchte Kleinteile
P2.coins = (p) => {
  const g = new THREE.Group();
  for (let i = 0; i < (p.n || 14); i++) {
    const a = i * 2.4;
    const r = Math.sqrt(i) * 0.04;
    const cn = cyl(g, 0.03, 0.03, 0.008, MAT.gold(), Math.cos(a) * r, (i % 4) * 0.008, Math.sin(a) * r, 16);
    cn.rotation.x = (i % 3) * 0.2;
  }
  return g;
};


// Kleiner Öl-/Spiritusbrenner mit Dreifuß (p.lit: Bedingung)
P2.burner = (p, c) => {
  const g = new THREE.Group();
  lathe(g, [[0, 0], [0.07, 0], [0.08, 0.02], [0.06, 0.07], [0.02, 0.09], [0.015, 0.11], [0, 0.11]], MAT.brass(), 0, 0, 0, 20);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const l = cyl(g, 0.006, 0.006, 0.28, MAT.iron(), Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1, 6);
    l.rotation.z = Math.cos(a) * -0.12;
    l.rotation.x = Math.sin(a) * 0.12;
  }
  torus(g, 0.1, 0.008, MAT.iron(), 0, 0.27, 0, 20).rotation.x = Math.PI / 2;
  const fl = flame(g, c, 0, 0.11, 0, { size: 0.07, intensity: 1.0, dist: 2.5, color: '#6aa0ff' });
  c.update(() => fl.userData.setOn(condOrBool(c, p.lit)));
  return g;
};

// Glutbecken mit glühenden Kohlen
P2.brazier = (p, c) => {
  const g = new THREE.Group();
  const iron = MAT.iron();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const l = cyl(g, 0.02, 0.015, 0.5, iron, Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22, 6);
    l.rotation.z = Math.cos(a) * -0.2;
    l.rotation.x = Math.sin(a) * 0.2;
  }
  lathe(g, [[0, 0.42], [0.2, 0.44], [0.32, 0.56], [0.34, 0.6], [0.31, 0.6]], std('#2a2624', 0.6, 0.6, { side: THREE.DoubleSide }), 0, 0, 0, 28);
  const coalMat = std('#2a0a04', 0.8, 0, { emissive: new THREE.Color('#ff4a10'), emissiveIntensity: 1.2 });
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const r = 0.06 + (i % 5) * 0.045;
    const m = new THREE.Mesh(blobGeo(0.05, 0.5, 8, nextSeed(), 10, 8), coalMat);
    m.position.set(Math.cos(a) * r, 0.55 + (i % 3) * 0.015, Math.sin(a) * r);
    g.add(m);
  }
  const L = lampLight(g, c, 0, 0.8, 0, '#ff6a20', 1.6, 4);
  const em = group(g, 0, 0.62, 0);
  flyers(em, c, { count: 8, glow: true, color: '#ff8a30', radius: 0.2, size: 0.008, speed: 2 });
  c.tick((t) => {
    coalMat.emissiveIntensity = 1.0 + Math.sin(t * 3) * 0.25 + Math.sin(t * 7.3) * 0.15;
    L.intensity = 1.4 + Math.sin(t * 5) * 0.3;
  });
  return g;
};


// Rundumleuchte / Warnlampe (p.color, p.on: Bedingung, Standard an)
P2.beacon = (p, c) => {
  const g = new THREE.Group();
  const col = p.color || '#ff2a20';
  box(g, 0.16, 0.04, 0.12, MAT.steel('#444'), 0, 0, 0.06);
  cyl(g, 0.07, 0.07, 0.03, MAT.steel('#333'), 0, 0.04, 0.08, 16);
  const glass = sph(g, 0.065, std(col, 0.2, 0, { emissive: new THREE.Color(col), emissiveIntensity: 1.6, transparent: true, opacity: 0.85 }), 0, 0.1, 0.08, 16);
  glass.scale.y = 1.3;
  const L = lampLight(g, c, 0, 0.12, 0.3, col, 1.4, 4);
  const on = p.on === undefined ? true : p.on;
  c.tick((t) => {
    const lit = condOrBool(c, on);
    const k = lit ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
    glass.material.emissiveIntensity = lit ? 0.6 + k * 2 : 0.1;
    L.intensity = lit ? 0.4 + k * 1.6 : 0;
  });
  return g;
};


// Kleiner Steinhaufen (durchsuchbares Geröll)
P2.stoneheap = (p, c) => {
  const g = new THREE.Group();
  const sm = MAT.stone(p.color || '#8a8266');
  const n = p.n || 9;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4;
    const r = (i / n) * 0.35;
    const s = 0.08 + ((i * 37) % 10) / 70;
    const m = new THREE.Mesh(blobGeo(s, 0.8, 3, nextSeed(), 12, 9), sm);
    m.position.set(Math.cos(a) * r, s * 0.7 + (i < 3 ? 0.12 : 0), 0.3 + Math.sin(a) * r * 0.7);
    g.add(m);
  }
  return g;
};


// Zylinderhut des Zauberers, optional mit Kaninchen (p.rabbit: Bedingung)
P2.tophat = (p, c) => {
  const g = new THREE.Group();
  const black = std('#151418', 0.6);
  cyl(g, 0.2, 0.2, 0.015, black, 0, 0, 0, 32);
  const crown = lathe(g, [[0, 0.01], [0.12, 0.01], [0.125, 0.2], [0.13, 0.22], [0, 0.22]], black, 0, 0, 0, 32);
  void crown;
  cyl(g, 0.127, 0.127, 0.04, std('#a01a2a', 0.5), 0, 0.025, 0, 32);
  if (p.rabbit !== undefined) {
    const r = group(g, 0, 0.18, 0);
    const fur = std('#f4f2ee', 0.9);
    sph(r, 0.07, fur, 0, 0.06, 0, 16);
    for (const sx of [-1, 1]) {
      const e = sph(r, 0.022, fur, sx * 0.03, 0.17, 0, 10);
      e.scale.y = 3;
    }
    sph(r, 0.01, std('#e05070', 0.4), 0, 0.06, 0.068, 8);
    for (const sx of [-1, 1]) sph(r, 0.008, std('#111', 0.3), sx * 0.025, 0.08, 0.06, 6);
    c.update(() => (r.visible = condOrBool(c, p.rabbit)));
    c.tick((t) => (r.position.y = 0.18 + Math.max(0, Math.sin(t * 2)) * 0.02));
  }
  return g;
};

// Kostümständer: Stange mit hängenden Kostümen (p.items: [{color, w, h, tag}])
P2.costumerack = (p, c) => {
  const g = new THREE.Group();
  const items = p.items || [{ color: '#a02a2a' }, { color: '#2a4aa0' }, { color: '#e0c040' }];
  const w = p.w || 2.0;
  const H = p.h || 1.75;
  const metal = MAT.brass();
  for (const sx of [-1, 1]) {
    cyl(g, 0.02, 0.02, H, metal, sx * w / 2, 0, 0, 10);
    box(g, 0.05, 0.03, 0.5, MAT.steel('#3a3a3a'), sx * w / 2, 0, 0);
  }
  const bar = cyl(g, 0.016, 0.016, w, metal, 0, H, 0, 10);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, H, 0);
  const step = w / (items.length + 1);
  items.forEach((it, i) => {
    const x = -w / 2 + step * (i + 1);
    const cg = group(g, x, H - 0.06, 0);
    torus(cg, 0.025, 0.004, MAT.steel('#999'), 0, 0.05, 0);
    box(cg, 0.3, 0.012, 0.012, MAT.wood('#6a4a2a'), 0, 0, 0);
    const mat = std('#ffffff', 0.9, 0, { map: fabricTex(it.color, it.pattern || 'velvet'), side: THREE.DoubleSide });
    hangingCloth(cg, c, it.w || step * 0.8, it.h || 1.1, mat, { folds: 4, depth: 0.04, swing: 0.012, bottomFlare: it.flare ?? 0.4 });
    if (it.tag) {
      const tg = group(cg, step * 0.25, -0.12, 0.08);
      const m = std('#ffffff', 0.8, 0, { map: svgTexture(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="160"><rect width="128" height="160" rx="12" fill="#f4ecd8" stroke="#8a6a3a" stroke-width="8"/><text x="64" y="118" font-family="Georgia" font-size="100" text-anchor="middle" fill="#2a1a10">${it.tag}</text></svg>`, 128) });
      box(tg, 0.08, 0.1, 0.004, m, 0, -0.05, 0);
    }
  });
  return g;
};

// Sandsack / Getreidesack (p.color, p.s Größe, p.label)
P2.sack = (p, c) => {
  const g = new THREE.Group();
  const s = p.s || 0.3;
  const mat = std('#ffffff', 0.95, 0, { map: fabricTex(p.color || '#c8b080', 'plain') });
  const body = new THREE.Mesh(blobGeo(s * 0.55, 0.15, 2 / (s * 0.55), p.seed || nextSeed()), mat);
  body.scale.set(1, 1.15, 0.8);
  body.position.y = s * 0.6;
  body.castShadow = true;
  g.add(body);
  cyl(g, s * 0.12, s * 0.2, s * 0.25, mat, 0, s * 1.15, 0, 10);
  torus(g, s * 0.13, 0.012, MAT.fabric('#5a4a2a'), 0, s * 1.22, 0).rotation.x = Math.PI / 2;
  if (p.label) {
    const m = std('#ffffff', 0.9, 0, { map: svgTexture(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="96"><rect width="128" height="96" fill="#e8dcc0"/><text x="64" y="70" font-family="Georgia" font-weight="700" font-size="58" text-anchor="middle" fill="#2a1a0a">${p.label}</text></svg>`, 128), transparent: false });
    box(g, s * 0.6, s * 0.45, 0.004, m, 0, s * 0.42, s * 0.46);
  }
  return g;
};

// Schmuckkassette mit Klappdeckel (p.color, p.open)
P2.casket = (p, c) => {
  const g = new THREE.Group();
  const w = p.w || 0.3, h = p.h || 0.12, d = p.d || 0.2;
  const m = std('#ffffff', 0.45, 0.1, { map: noiseTex(p.color || '#2a1a3a', 0.1) });
  box(g, w, h, d, m, 0, 0, 0);
  plane(g, w * 0.9, d * 0.9, std(p.inner || '#8a1a2a', 0.9), 0, h + 0.001, 0).rotation.x = -Math.PI / 2;
  const piv = group(g, 0, h, -d / 2);
  box(piv, w + 0.01, 0.04, d + 0.01, m, 0, 0, d / 2);
  box(piv, w * 0.6, 0.006, d * 0.6, MAT.gold(), 0, 0.04, d / 2);
  box(g, 0.04, 0.04, 0.01, MAT.gold(), 0, h - 0.03, d / 2 + 0.005);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) sph(g, 0.012, MAT.gold(), sx * (w / 2 - 0.02), 0, sz * (d / 2 - 0.02), 8);
  if (p.gem) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), std('#e8f4ff', 0.05, 0.2, { transparent: true, opacity: 0.85, emissive: '#6a9ac0', emissiveIntensity: 0.4 }));
    gem.position.set(0, h + 0.03, 0);
    gem.visible = false;
    g.add(gem);
    c.update(() => (gem.visible = c.cond(p.open)));
    c.tick((t) => (gem.rotation.y = t));
  }
  if (p.open) opener(c, p.open, (v) => (piv.rotation.x = -v * 1.7));
  return g;
};

// Blecheimer (p.full = Bedingung für Wasser)
P2.bucket = (p, c) => {
  const g = new THREE.Group();
  const m = MAT.steel(p.color || '#8a8e94');
  const b = lathe(g, [[0, 0], [0.12, 0], [0.15, 0.28], [0.14, 0.28], [0.11, 0.01], [0, 0.01]], m, 0, 0, 0, 24);
  void b;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.006, 6, 24, Math.PI), MAT.steel('#666'));
  handle.position.y = 0.28;
  g.add(handle);
  if (p.full) {
    const w = cyl(g, 0.14, 0.14, 0.005, std('#3a6a9a', 0.1, 0.1, { transparent: true, opacity: 0.85 }), 0, 0.24, 0, 24);
    c.update(() => (w.visible = c.cond(p.full)));
  }
  return g;
};

// Hund (p.color, p.lying)
P2.dog = (p, c) => {
  const g = new THREE.Group();
  const col = p.color || '#7a5a3a';
  const m = std(col, 0.85);
  const dark = std(p.dark || '#3a2a1a', 0.8);
  const lying = !!p.lying;
  const by = lying ? 0.18 : 0.42;
  const body = new THREE.Mesh(blobGeo(0.22, 0.08, 3, nextSeed(), 20, 14), m);
  body.scale.set(1.7, 1.0, 1.05);
  body.position.set(0, by, 0);
  body.castShadow = true;
  g.add(body);
  const head = group(g, 0.38, by + (lying ? 0.08 : 0.2), 0.0);
  const skull = new THREE.Mesh(blobGeo(0.12, 0.05, 3, nextSeed(), 16, 12), m);
  skull.castShadow = true;
  head.add(skull);
  const snout = new THREE.Mesh(blobGeo(0.07, 0.04, 3, nextSeed(), 12, 8), m);
  snout.scale.set(1.4, 0.8, 0.9);
  snout.position.set(0.13, -0.04, 0);
  head.add(snout);
  sph(head, 0.025, std('#111', 0.3), 0.22, -0.03, 0, 10);
  for (const sz of [-1, 1]) {
    sph(head, 0.016, std('#111', 0.2), 0.08, 0.04, sz * 0.07, 8);
    const ear = new THREE.Mesh(blobGeo(0.06, 0.05, 3, nextSeed(), 10, 8), dark);
    ear.scale.set(0.6, 1.3, 0.3);
    ear.position.set(-0.03, 0.02, sz * 0.11);
    ear.rotation.x = sz * 0.4;
    head.add(ear);
  }
  if (lying) {
    for (const sz of [-1, 1]) {
      const paw = new THREE.Mesh(blobGeo(0.05, 0.03, 3, nextSeed(), 10, 8), m);
      paw.scale.set(2.6, 0.7, 0.9);
      paw.position.set(0.35, 0.04, sz * 0.1);
      g.add(paw);
    }
  } else {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.035, 0.03, 0.34, m, sx * 0.22, 0, sz * 0.11, 10);
  }
  const tail = group(g, -0.36, by + 0.08, 0);
  tube(tail, [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.1, 0.06, 0), new THREE.Vector3(-0.18, 0.16, 0)], 0.022, m, 8, 5);
  g.scale.setScalar(p.s || 1);
  const ph = nextSeed() * 6;
  c.tick((t) => {
    tail.rotation.y = Math.sin(t * (lying ? 1.5 : 6) + ph) * 0.4;
    head.rotation.z = Math.sin(t * 0.7 + ph) * 0.05;
    body.scale.y = 1.0 + Math.sin(t * 2.2) * 0.02;
  });
  return g;
};

// Feuerbüchse einer Dampflok: Kesselrückwand mit runder Feuertür und Glut
P2.firebox = (p, c) => {
  const g = new THREE.Group();
  const iron = MAT.iron ? MAT.iron() : MAT.steel('#2a2a2a');
  box(g, 1.6, 1.4, 0.5, iron, 0, 0, 0.25);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) sph(g, 0.02, MAT.steel('#555'), -0.7 + i * 0.35, 0.15 + k * 0.38, 0.505, 6);
  const door = cyl(g, 0.3, 0.3, 0.06, iron, 0, 0.55, 0.52, 28);
  door.rotation.x = Math.PI / 2;
  door.position.set(0, 0.55, 0.53);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.22, 28), MAT.emissive ? MAT.emissive('#ff6a1a', 2.4) : std('#ff6a1a', 0.5));
  glow.position.set(0, 0.55, 0.565);
  g.add(glow);
  for (const sx of [-1, 1]) box(g, 0.05, 0.05, 0.06, MAT.brass(), sx * 0.34, 0.55, 0.53);
  const l = new THREE.PointLight('#ff7a2a', 1.6, 3.5);
  l.position.set(0, 0.6, 0.9);
  g.add(l);
  c.tick((t) => (l.intensity = 1.4 + Math.sin(t * 9) * 0.2 + Math.sin(t * 23) * 0.15));
  // Manometer & Leitungen
  tube(g, [V(-0.7, 1.4, 0.4), V(-0.7, 1.7, 0.4), V(-0.2, 1.9, 0.3)], 0.03, MAT.brass(), 12, 6);
  tube(g, [V(0.7, 1.4, 0.4), V(0.7, 1.8, 0.35), V(0.3, 2.0, 0.3)], 0.03, MAT.copper ? MAT.copper() : MAT.brass(), 12, 6);
  return g;
};

// Sonnenuhr auf Säule; Schatten erscheint, wenn p.lit erfüllt ist (Winkel p.angle in Grad, 0 = 12 Uhr)
P2.sundial = (p, c) => {
  const g = new THREE.Group();
  const st = MAT.stone(p.color || '#b8ae98');
  lathe(g, [[0, 0], [0.2, 0], [0.2, 0.06], [0.12, 0.1], [0.1, 0.7], [0.16, 0.76], [0.16, 0.8], [0, 0.8]], st, 0, 0, 0, 24);
  const disc = cyl(g, 0.3, 0.3, 0.04, MAT.brass(), 0, 0.8, 0, 40);
  void disc;
  for (let i = 0; i < 13; i++) {
    const a = (-90 + i * 15) * (Math.PI / 180);
    box(g, 0.012, 0.004, 0.06, std('#3a2a10', 0.6), Math.sin(a) * 0.24, 0.842, -Math.cos(a) * 0.24, -a);
  }
  const gn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 3), MAT.brass());
  gn.scale.set(0.12, 1, 1);
  gn.rotation.x = Math.PI / 2;
  gn.position.set(0, 0.88, 0.02);
  g.add(gn);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.24), std('#1a1408', 1, 0, { transparent: true, opacity: 0.65 }));
  sh.rotation.x = -Math.PI / 2;
  const holder = group(g, 0, 0.843, 0);
  holder.add(sh);
  sh.position.set(0, 0, -0.12);
  holder.rotation.y = -((p.angle || 0) * Math.PI) / 180;
  if (p.lit) c.update(() => (holder.visible = c.cond(p.lit)));
  return g;
};

// Frosch (p.color, p.s Größe) – atmet mit der Kehle
P2.frog = (p, c) => {
  const g = new THREE.Group();
  const m = std(p.color || '#4a8a3a', 0.5, 0.05);
  const body = new THREE.Mesh(blobGeo(0.08, 0.06, 3, nextSeed(), 16, 10), m);
  body.scale.set(1.2, 0.75, 1.0);
  body.position.y = 0.06;
  g.add(body);
  const throat = sph(g, 0.035, std('#e8e0a0', 0.5), 0.07, 0.04, 0, 10);
  for (const sz of [-1, 1]) {
    const eye = sph(g, 0.024, m, 0.05, 0.11, sz * 0.04, 10);
    void eye;
    sph(g, 0.014, std('#111', 0.2), 0.065, 0.118, sz * 0.045, 8);
    const leg = new THREE.Mesh(blobGeo(0.04, 0.05, 3, nextSeed(), 10, 8), m);
    leg.scale.set(1.6, 0.6, 0.8);
    leg.position.set(-0.05, 0.03, sz * 0.07);
    g.add(leg);
  }
  if (p.pad !== false) {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20, 0.3, Math.PI * 1.85), std('#2a6a2a', 0.6, 0, { side: THREE.DoubleSide }));
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.005;
    g.add(pad);
  }
  g.scale.setScalar(p.s || 1);
  const ph = nextSeed() * 6;
  c.tick((t) => throat.scale.setScalar(1 + Math.max(0, Math.sin(t * 3 + ph)) * 0.6));
  return g;
};

// Ziehbrunnen aus Feldsteinen mit Dach und Seilwinde
P2.well = (p, c) => {
  const g = new THREE.Group();
  const st = MAT.stone(p.color || '#7a7468');
  const r = p.r || 0.5;
  const ring = lathe(g, [[r - 0.12, 0], [r, 0], [r + 0.03, 0.5], [r - 0.02, 0.75], [r - 0.12, 0.75], [r - 0.12, 0]], st, 0, 0, 0, 28);
  void ring;
  const water = new THREE.Mesh(new THREE.CircleGeometry(r - 0.12, 28), std('#0a1a1a', 0.1, 0.2));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.3;
  g.add(water);
  const wood = MAT.wood('#4a3018', 0.8);
  for (const sx of [-1, 1]) box(g, 0.08, 1.5, 0.08, wood, sx * (r + 0.02), 0.5, 0);
  const axle = cyl(g, 0.04, 0.04, r * 2 + 0.1, wood, 0, 1.55, 0, 10);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 1.55, 0);
  cyl(g, 0.005, 0.005, 1.2, std('#a08060', 0.9), 0, 0.35, 0, 4);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(r + 0.35, 0.5, 4), MAT.wood('#5a3a1a', 0.85));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.2;
  roof.scale.z = 0.6;
  g.add(roof);
  return g;
};

// Vogelscheuche aus Stroh und Stoff
P2.scarecrow = (p, c) => {
  const g = new THREE.Group();
  const wood = MAT.wood('#5a3a1a', 0.85);
  box(g, 0.06, 1.8, 0.06, wood, 0, 0, 0);
  box(g, 1.0, 0.05, 0.05, wood, 0, 1.3, 0);
  const coat = std('#ffffff', 0.95, 0, { map: fabricTex(p.color || '#6a4a7a', 'plain') });
  const body = lathe(g, [[0.01, 0], [0.24, 0], [0.2, 0.45], [0.16, 0.6], [0.05, 0.62]], coat, 0, 0.75, 0, 16);
  body.scale.z = 0.6;
  for (const sx of [-1, 1]) {
    const arm = cyl(g, 0.06, 0.05, 0.42, coat, sx * 0.3, 1.3, 0, 10);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(sx * 0.3, 1.3, 0);
  }
  const straw = std('#d8b860', 0.95);
  const head = new THREE.Mesh(blobGeo(0.14, 0.12, 3, nextSeed(), 14, 10), std('#e8d8a8', 0.9));
  head.position.y = 1.55;
  g.add(head);
  for (let i = 0; i < 10; i++) box(g, 0.01, 0.12, 0.01, straw, Math.sin(i) * 0.18 * (i % 2 ? 1 : -1), 1.2, Math.cos(i) * 0.05);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 14), std('#3a2a1a', 0.9));
  hat.position.y = 1.78;
  hat.rotation.z = 0.15;
  g.add(hat);
  cyl(g, 0.24, 0.24, 0.01, std('#3a2a1a', 0.9), 0, 1.64, 0, 18);
  for (const sx of [-1, 1]) sph(g, 0.018, std('#111', 0.3), sx * 0.05, 1.57, 0.12, 8);
  const ph = nextSeed() * 6;
  c.tick((t) => (g.rotation.z = Math.sin(t * 0.7 + ph) * 0.015));
  return g;
};

Object.assign(PROPS, P2);
export default P2;
