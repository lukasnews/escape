import * as THREE from 'three';
import { woodTex, stoneTex, noiseTex, fabricTex, svgTexture, glowTexture, flameTexture } from './textures.js';

// Koordinaten eines Props: Ursprung = Mitte unten an der Wandfläche, +z zeigt in den Raum, +x nach rechts.

// ---------------------------------------------------------------------------
// Hilfen
// ---------------------------------------------------------------------------
const std = (color, roughness = 0.7, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const MAT = {
  wood: (color = '#5a3a20', rough = 0.6) => std('#ffffff', rough, 0, { map: woodTex(color) }),
  brass: () => std('#c9a23a', 0.32, 0.9),
  gold: () => std('#e8b830', 0.25, 1.0),
  iron: () => std('#3a3a3c', 0.55, 0.7),
  steel: (c = '#9aa3ad') => std(c, 0.4, 0.75),
  paint: (c, r = 0.55) => std(c, r, 0.2, { map: noiseTex('#ffffff', 0.08) }),
  stone: (c = '#a08060') => std('#ffffff', 0.92, 0, { map: stoneTex(c) }),
  fabric: (c) => std('#ffffff', 0.95, 0, { map: fabricTex(c) }),
  glass: (c = '#cfe8f0', o = 0.3) => std(c, 0.05, 0.1, { transparent: true, opacity: o }),
  black: () => std('#0a0a0a', 0.9, 0),
  emissive: (c, i = 1.5) => std(c, 0.5, 0, { emissive: new THREE.Color(c), emissiveIntensity: i }),
  plastic: (c) => std(c, 0.4, 0.05),
  ceramic: (c = '#f3f3f0') => std(c, 0.25, 0.05),
};

function box(parent, w, h, d, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  if (ry) m.rotation.y = ry;
  parent.add(m);
  return m;
}
function cyl(parent, rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}
function sph(parent, r, mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function plane(parent, w, h, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function lathe(parent, pts, mat, x = 0, y = 0, z = 0, seg = 32) {
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function torus(parent, r, t, mat, x = 0, y = 0, z = 0, seg = 32) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, seg), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
const svgMat = (tex, extra = {}) => std('#ffffff', 0.8, 0, { map: tex, ...extra });

function gearShape(r, teeth, depth) {
  const s = new THREE.Shape();
  const n = teeth * 2;
  for (let i = 0; i <= n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const rr = i % 2 ? r : r + depth;
    if (i === 0) s.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr);
    s.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr);
    s.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.25, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return s;
}
function gear(parent, r, teeth, mat, x, y, z, thick = 0.03) {
  const g = new THREE.ExtrudeGeometry(gearShape(r, teeth, r * 0.18), { depth: thick, bevelEnabled: false });
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// Flamme mit Licht
function flame(parent, c, x, y, z, { size = 0.06, light = true, color = '#ffb347', intensity = 1.2, dist = 4 } = {}) {
  const g = group(parent, x, y, z);
  const sm = new THREE.SpriteMaterial({ map: flameTexture(), color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const fl = new THREE.Sprite(sm);
  fl.scale.set(size, size * 2, 1);
  fl.position.y = size * 0.8;
  g.add(fl);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
  gl.scale.set(size * 6, size * 6, 1);
  gl.position.y = size * 0.8;
  g.add(gl);
  let L = null;
  if (light) {
    L = new THREE.PointLight(color, intensity, dist, 1.6);
    L.position.y = size * 1.5;
    g.add(L);
    c.lights.push(L);
  }
  const seed = Math.random() * 100;
  g.userData.base = intensity;
  c.tick((t) => {
    const f = 0.82 + 0.18 * Math.sin(t * 11 + seed) * Math.sin(t * 7.3 + seed * 2) + 0.06 * Math.sin(t * 23 + seed);
    fl.scale.set(size * (0.9 + 0.1 * f), size * 2 * f, 1);
    if (L) L.intensity = g.visible ? g.userData.base * f * (g.userData.on === false ? 0 : 1) : 0;
  });
  g.userData.setOn = (on) => {
    g.userData.on = on;
    fl.visible = gl.visible = on;
    if (L) L.intensity = on ? g.userData.base : 0;
  };
  return g;
}

function lampLight(parent, c, x, y, z, color, intensity, dist = 6, decay = 1.5) {
  const L = new THREE.PointLight(color, intensity, dist, decay);
  L.position.set(x, y, z);
  parent.add(L);
  c.lights.push(L);
  return L;
}

// Bedingung oder fester Wert
const condOrBool = (c, v) => (typeof v === 'string' ? c.cond(v) : v !== false && v !== undefined ? !!v : false);

// Animierter Wert (für Türen, Deckel …)
function animate(c, fn, speed = 3) {
  let cur = 0;
  let target = 0;
  c.tick((t, dt) => {
    if (Math.abs(cur - target) > 0.0005) {
      cur += (target - cur) * Math.min(1, dt * speed);
      fn(cur);
    }
  });
  return (v, instant) => {
    target = v;
    if (instant) {
      cur = v;
      fn(cur);
    }
  };
}

function frameAround(parent, w, h, t, mat, z = 0.02, depth = 0.05) {
  box(parent, w + 2 * t, t, depth, mat, 0, h, z);
  box(parent, w + 2 * t, t, depth, mat, 0, -t, z);
  box(parent, t, h, depth, mat, -w / 2 - t / 2, 0, z);
  box(parent, t, h, depth, mat, w / 2 + t / 2, 0, z);
}

// Gemeinsame SVGs für kleine Details
const keypadSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 180" width="120" height="180"><rect width="120" height="180" rx="10" fill="#222"/><rect x="12" y="12" width="96" height="28" fill="#0c2a18"/>${[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map((n, i) => `<rect x="${14 + (i % 3) * 32}" y="${50 + Math.floor(i / 3) * 31}" width="26" height="25" rx="4" fill="#ccc"/><text x="${27 + (i % 3) * 32}" y="${68 + Math.floor(i / 3) * 31}" font-family="Arial" font-size="15" text-anchor="middle" fill="#222">${n}</text>`).join('')}</svg>`;
const lettersSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90" width="200" height="90"><rect width="200" height="90" rx="10" fill="#7a5a20"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${14 + i * 36}" y="18" width="30" height="54" rx="4" fill="#efe2bf"/><text x="${29 + i * 36}" y="55" font-family="Georgia" font-size="28" text-anchor="middle" fill="#222">A</text>`).join('')}</svg>`;
const colorsSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 200" width="140" height="200"><rect width="140" height="200" rx="10" fill="#222"/>${['#d0302a', '#2fa04a', '#2a5fd0', '#e8c51e', '#8a3ac0', '#ee8420'].map((col, i) => `<circle cx="${40 + (i % 2) * 60}" cy="${40 + Math.floor(i / 2) * 60}" r="22" fill="${col}"/>`).join('')}</svg>`;

// ---------------------------------------------------------------------------
// Prop-Bibliothek
// ---------------------------------------------------------------------------
export const PROPS = {
  door(p, c) {
    const g = new THREE.Group();
    const style = p.style || 'wood';
    const w = p.w || (style === 'stone' ? 1.5 : 1.1);
    const h = p.h || (style === 'stone' ? 2.5 : style === 'hatch' ? 2.0 : 2.25);
    // dunkle Öffnung
    plane(g, w, h, MAT.black(), 0, h / 2, 0.004);
    const leafPivot = group(g, -w / 2, 0, 0.03);
    let leaf;
    if (style === 'wood') {
      const fm = MAT.wood(p.color ? p.color : '#3a2210', 0.5);
      frameAround(g, w, h, 0.09, MAT.wood('#2a1608'), 0.03, 0.08);
      g.children.slice(-4).forEach((m) => (m.position.y += 0));
      leaf = group(leafPivot, w / 2, 0, 0);
      box(leaf, w, h, 0.06, fm);
      for (const yy of [0.25, 1.25]) {
        box(leaf, w * 0.72, 0.8, 0.02, MAT.wood(p.color ? p.color : '#4a2c14'), 0, yy, 0.035);
      }
      cyl(leaf, 0.03, 0.03, 0.02, MAT.brass(), w * 0.38, 1.0, 0.05).rotation.x = Math.PI / 2;
      sph(leaf, 0.035, MAT.brass(), w * 0.38, 1.05, 0.09);
    } else if (style === 'metal') {
      frameAround(g, w, h, 0.1, MAT.steel('#6a737a'), 0.03, 0.1);
      leaf = group(leafPivot, w / 2, 0, 0);
      box(leaf, w, h, 0.07, MAT.paint('#7d8a92', 0.45));
      box(leaf, w * 0.8, 0.12, 0.02, MAT.paint('#d8b020'), 0, 0.1, 0.04);
      box(leaf, 0.3, 0.4, 0.02, MAT.glass('#203040', 0.8), 0, 1.45, 0.04);
      box(leaf, 0.04, 0.35, 0.05, MAT.steel(), w * 0.4, 0.9, 0.05);
    } else if (style === 'hatch') {
      // rundes Schott
      const ring = torus(g, Math.min(w, h) / 2, 0.08, MAT.steel('#5a6168'), 0, h / 2 + 0.1, 0.06);
      void ring;
      leaf = group(leafPivot, w / 2, 0, 0.02);
      const disc = cyl(leaf, Math.min(w, h) / 2 - 0.02, Math.min(w, h) / 2 - 0.02, 0.08, MAT.paint('#6a737a', 0.5), 0, h / 2 + 0.1 - 0.04, 0, 32);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(0, h / 2 + 0.1, 0);
      const wheel = torus(leaf, 0.22, 0.025, MAT.paint('#c22', 0.4), 0, h / 2 + 0.1, 0.08);
      for (let i = 0; i < 4; i++) {
        const s = box(leaf, 0.44, 0.03, 0.03, MAT.paint('#c22', 0.4), 0, h / 2 + 0.085, 0.08);
        s.rotation.z = (i * Math.PI) / 4;
      }
      c.tick((t) => (wheel.rotation.z = 0));
    } else if (style === 'stone') {
      // Steintür mit Rahmen und Gravuren
      const sm = MAT.stone('#b89466');
      box(g, w + 0.5, 0.35, 0.3, sm, 0, h, 0.05);
      box(g, 0.25, h, 0.25, sm, -w / 2 - 0.12, 0, 0.05);
      box(g, 0.25, h, 0.25, sm, w / 2 + 0.12, 0, 0.05);
      leaf = group(leafPivot, w / 2, 0, 0);
      box(leaf, w, h, 0.18, MAT.stone('#a8865a'));
      // Gravur-Bänder
      box(leaf, w * 0.8, 0.04, 0.01, MAT.stone('#6a4a2a'), 0, h * 0.8, 0.095);
      box(leaf, w * 0.8, 0.04, 0.01, MAT.stone('#6a4a2a'), 0, h * 0.2, 0.095);
      // Skarabäus-Vertiefung
      const rec = cyl(leaf, 0.14, 0.14, 0.02, MAT.black(), 0, h * 0.55, 0.09);
      rec.rotation.x = Math.PI / 2;
      rec.scale.z = 1.3;
      if (p.scarab) {
        const sc = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12), std('#1f7a8c', 0.3, 0.4));
        sc.scale.set(0.8, 1.1, 0.5);
        sc.position.set(0, h * 0.55, 0.11);
        leaf.add(sc);
        const rings = group(leaf, 0, h * 0.32, 0.1);
        for (let i = 0; i < 3; i++) {
          const r = cyl(rings, 0.1, 0.1, 0.06, MAT.stone('#c9a878'), (i - 1) * 0.24, 0, 0, 16);
          r.rotation.x = Math.PI / 2;
        }
        c.update(() => {
          sc.visible = c.cond(p.scarab);
          rings.visible = sc.visible;
        });
      }
    }
    // Dekor (Schlösser)
    const deco = p.deco;
    if (deco === 'keypad' || deco === 'colors') {
      const svg = deco === 'keypad' ? keypadSvg : colorsSvg;
      const kp = group(g, w / 2 + 0.28, 1.15, 0.03);
      box(kp, 0.17, 0.25, 0.04, MAT.steel('#333'));
      plane(kp, 0.15, 0.22, std('#fff', 0.5, 0, { map: svgTexture(svg, 256), emissive: '#ffffff', emissiveMap: svgTexture(svg, 256), emissiveIntensity: 0.25 }), 0, 0.125, 0.021);
    } else if (deco === 'letters') {
      const kp = group(g, w * 0.25, 1.05, 0.12);
      box(kp, 0.3, 0.14, 0.05, MAT.brass());
      plane(kp, 0.27, 0.12, svgMat(svgTexture(lettersSvg, 256)), 0, 0.07, 0.026);
      leafPivot.add(kp);
      kp.position.set(w * 0.85, 1.05, 0.04);
    } else if (deco === 'card') {
      const kp = group(g, w / 2 + 0.25, 1.1, 0.03);
      box(kp, 0.12, 0.2, 0.05, MAT.plastic('#222'));
      const led = sph(kp, 0.012, MAT.emissive('#ff2020', 3), 0, 0.17, 0.03);
      box(kp, 0.08, 0.01, 0.01, MAT.black(), 0, 0.08, 0.026);
      c.update(() => {
        const o = p.open && c.cond(p.open);
        led.material.color.set(o ? '#20ff40' : '#ff2020');
        led.material.emissive.set(o ? '#20ff40' : '#ff2020');
      });
    } else if (deco === 'keyhole') {
      const kp = group(leaf || g, w * 0.38, 0.88, 0.04);
      box(kp, 0.07, 0.14, 0.01, MAT.brass());
      box(kp, 0.012, 0.04, 0.012, MAT.black(), 0, 0.04, 0.006);
    }
    // Öffnen
    if (p.open) {
      const set = animate(c, (v) => {
        if (style === 'metal') leafPivot.position.x = -w / 2 - v * (w * 0.95);
        else if (style === 'stone') leafPivot.position.y = v * (h * 0.95);
        else leafPivot.rotation.y = -v * 1.75;
      }, 1.6);
      c.update(() => set(c.cond(p.open) ? 1 : 0));
    }
    return g;
  },

  panel(p, c) {
    const g = new THREE.Group();
    const w = p.w;
    const h = p.h;
    const svg = p.svg || c.viewSvg(p.art);
    const tex = svgTexture(svg, 1400);
    const mat = svgMat(tex, { roughness: 0.75 });
    if (p.glow) {
      mat.emissive = new THREE.Color('#ffffff');
      mat.emissiveMap = tex;
      mat.emissiveIntensity = p.glow;
    }
    const frame = p.frame || 'none';
    const fz = frame === 'none' ? 0.012 : 0.03;
    if (p.round) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 48), mat);
      disc.position.set(0, h / 2, fz + 0.012);
      g.add(disc);
      if (frame !== 'none') torus(g, w / 2, 0.03, frame === 'gold' ? MAT.gold() : MAT.wood('#3a2210'), 0, h / 2, fz);
      else cyl(g, w / 2 + 0.01, w / 2 + 0.01, 0.02, MAT.wood('#5a4320'), 0, h / 2, 0.01).rotation.x = Math.PI / 2;
      return g;
    }
    plane(g, w, h, mat, 0, h / 2, fz + 0.011);
    if (frame === 'none') {
      box(g, w, h, 0.01, std('#222', 0.9), 0, 0, 0.002);
    } else {
      const t = frame === 'stone' ? 0.1 : 0.06;
      const fmat = frame === 'gold' ? MAT.gold() : frame === 'metal' ? MAT.steel('#5a6168') : frame === 'stone' ? MAT.stone('#9a7a50') : MAT.wood('#3a2210');
      if (frame === 'gold') fmat.roughness = 0.4;
      box(g, w, h, 0.02, std('#111', 0.9), 0, 0, 0.005);
      frameAround(g, w, h, t, fmat, 0.0, 0.06);
      g.children.slice(-4).forEach((m) => (m.position.y += 0));
      // Rahmen nach oben verschieben (frameAround nutzt y=0 als Unterkante der Fläche)
    }
    return g;
  },

  box(p, c) {
    const g = new THREE.Group();
    const m = p.mat === 'metal' ? MAT.paint(p.color || '#777', 0.45) : p.mat === 'stone' ? MAT.stone(p.color) : MAT.wood(p.color || '#5a3a1e');
    box(g, p.w, p.h, p.d - 0.02, m, 0, 0, 0);
    // Innenraum
    plane(g, p.w * 0.9, p.h * 0.9, MAT.black(), 0, p.h / 2, p.d / 2 - 0.009);
    const pivot = group(g, -p.w / 2, 0, p.d / 2 - 0.005);
    const front = box(pivot, p.w, p.h, 0.015, m, p.w / 2, 0, 0);
    void front;
    if (p.front) plane(pivot, p.w * 0.999, p.h * 0.999, svgMat(svgTexture(p.front, 600), { roughness: p.mat === 'metal' ? 0.45 : 0.7, metalness: p.mat === 'metal' ? 0.25 : 0 }), p.w / 2, p.h / 2, 0.009);
    if (p.frontOpen) {
      const set = animate(c, (v) => (pivot.rotation.y = -v * 1.9), 2);
      c.update(() => set(c.cond(p.frontOpen) ? 1 : 0));
    }
    return g;
  },

  dresser(p, c) {
    const g = new THREE.Group();
    const { w, h, d } = p;
    const legs = p.legs || 0.12;
    const wm = MAT.wood(p.color || '#4a2c16', 0.5);
    for (const sx of [-1, 1]) for (const sz of [0.05, d - 0.05]) cyl(g, 0.03, 0.02, legs, wm, sx * (w / 2 - 0.06), 0, sz, 10);
    box(g, w, h - legs, d - 0.02, wm, 0, legs, d / 2 - 0.01);
    box(g, w + 0.06, 0.04, d + 0.04, MAT.wood(p.color || '#4a2c16', 0.35), 0, h, d / 2);
    const rows = 3;
    const dh = (h - legs - 0.08) / rows;
    let top = null;
    for (let r = 0; r < rows; r++) {
      const dr = group(g, 0, legs + 0.04 + r * dh, d - 0.01);
      box(dr, w - 0.08, dh - 0.03, 0.025, MAT.wood(p.color || '#4a2c16', 0.45), 0, 0, 0);
      for (const sx of [-0.25, 0.25]) {
        const hd = cyl(dr, 0.022, 0.022, 0.03, MAT.brass(), sx * w, dh / 2 - 0.02, 0.025, 12);
        hd.rotation.x = Math.PI / 2;
      }
      if (r === rows - 1) top = dr;
    }
    if (p.moonlock && top) {
      const lk = box(top, 0.12, 0.06, 0.02, MAT.brass(), 0, dh / 2 - 0.05, 0.02);
      void lk;
    }
    if (p.open && top) {
      const z0 = top.position.z;
      const set = animate(c, (v) => (top.position.z = z0 + v * 0.3), 3);
      c.update(() => set(c.cond(p.open) ? 1 : 0));
    }
    return g;
  },

  vase(p) {
    const g = new THREE.Group();
    const h = p.h || 0.4;
    lathe(g, [[0, 0], [0.07, 0], [0.09, h * 0.2], [0.11, h * 0.5], [0.06, h * 0.85], [0.07, h]], std(p.color || '#2a4a6a', 0.2, 0.1));
    for (let i = 0; i < 5; i++) {
      const s = cyl(g, 0.004, 0.004, h * 0.6, std('#3a5a2a', 0.8), 0, h * 0.9, 0, 6);
      s.rotation.z = (i - 2) * 0.25;
      sph(g, 0.04, std(['#c22', '#e8c', '#fff', '#e8a', '#c44'][i], 0.8), Math.sin((i - 2) * 0.25) * -h * 0.6 * 0.5, h * 1.45, 0, 10);
    }
    return g;
  },

  coatrack(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood('#3a2210');
    cyl(g, 0.03, 0.035, 1.85, wm, 0, 0, 0, 12);
    for (let i = 0; i < 4; i++) {
      const f = box(g, 0.32, 0.04, 0.04, wm, 0, 0.02, 0, (i * Math.PI) / 2);
      f.position.x = Math.cos((i * Math.PI) / 2) * 0.14;
      f.position.z = -Math.sin((i * Math.PI) / 2) * 0.14;
    }
    sph(g, 0.04, wm, 0, 1.88, 0);
    // Mantel
    const coat = lathe(g, [[0.01, 0], [0.24, 0], [0.22, 0.4], [0.17, 0.85], [0.12, 1.05], [0.05, 1.12]], MAT.fabric('#2a2a3a'), 0, 0.55, 0.12, 24);
    coat.scale.z = 0.6;
    // Hut
    cyl(g, 0.18, 0.18, 0.015, MAT.fabric('#1a1a1a'), 0.0, 1.8, 0.05);
    cyl(g, 0.1, 0.11, 0.14, MAT.fabric('#1a1a1a'), 0.0, 1.81, 0.05);
    return g;
  },

  umbrella() {
    const g = new THREE.Group();
    cyl(g, 0.15, 0.13, 0.5, MAT.brass(), 0, 0, 0);
    for (const [x, col, r] of [[-0.05, '#1a1a40', 0.15], [0.06, '#5a1a1a', -0.12]]) {
      const u = group(g, x, 0.05, 0);
      u.rotation.z = r;
      cyl(u, 0.01, 0.01, 0.9, MAT.iron(), 0, 0, 0, 6);
      lathe(u, [[0.0, 0], [0.08, 0.15], [0.05, 0.55], [0.01, 0.7]], MAT.fabric(col), 0, 0.25, 0, 8);
      torus(u, 0.05, 0.012, MAT.wood('#3a2210'), 0.05, 0.95, 0, 12).rotation.y = Math.PI / 2;
    }
    return g;
  },

  sidetable(p) {
    const g = new THREE.Group();
    const wm = MAT.wood(p.color || '#3a2414', 0.45);
    cyl(g, 0.3, 0.3, 0.03, wm, 0, 0.77, 0.3);
    cyl(g, 0.03, 0.04, 0.75, wm, 0, 0.02, 0.3, 10);
    for (let i = 0; i < 3; i++) {
      const f = box(g, 0.3, 0.03, 0.05, wm, 0, 0, 0.3, (i * Math.PI * 2) / 3);
      f.position.x = Math.cos((i * Math.PI * 2) / 3) * 0.13;
      f.position.z = 0.3 - Math.sin((i * Math.PI * 2) / 3) * 0.13;
    }
    return g;
  },

  candle(p, c) {
    const g = new THREE.Group();
    cyl(g, 0.06, 0.07, 0.03, MAT.brass(), 0, 0, 0);
    cyl(g, 0.022, 0.022, 0.18, std('#efe6d0', 0.6), 0, 0.03, 0);
    const f = flame(g, c, 0, 0.21, 0, { size: 0.05, intensity: 0.8, dist: 3.5 });
    c.update(() => f.userData.setOn(condOrBool(c, p.lit)));
    return g;
  },

  plant() {
    const g = new THREE.Group();
    lathe(g, [[0, 0], [0.16, 0], [0.22, 0.4], [0.24, 0.42]], std('#8a4a2a', 0.8));
    const leafMat = std('#2f5a2a', 0.7, 0, { side: THREE.DoubleSide });
    for (let i = 0; i < 14; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6), leafMat);
      l.scale.set(0.35, 1.6, 0.12);
      const a = (i / 14) * Math.PI * 2;
      const t = 0.3 + (i % 3) * 0.25;
      l.position.set(Math.cos(a) * 0.12, 0.55 + (i % 3) * 0.12, Math.sin(a) * 0.12);
      l.rotation.set(Math.sin(a) * t, a, -Math.cos(a) * t);
      g.add(l);
    }
    return g;
  },

  chandelier(p, c) {
    const g = new THREE.Group();
    const H = c.H;
    cyl(g, 0.008, 0.008, 0.7, MAT.brass(), 0, -0.7, 0, 6);
    const ring = group(g, 0, -0.85, 0);
    torus(ring, 0.42, 0.02, MAT.brass(), 0, 0, 0).rotation.x = Math.PI / 2;
    sph(ring, 0.1, MAT.brass(), 0, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * 0.42;
      const z = Math.sin(a) * 0.42;
      cyl(ring, 0.03, 0.025, 0.05, MAT.brass(), x, 0.01, z, 10);
      cyl(ring, 0.014, 0.014, 0.1, std('#f4efe0', 0.5), x, 0.06, z, 8);
      flame(ring, c, x, 0.16, z, { size: 0.035, light: false });
    }
    // Kristalle
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.025), std('#ffffff', 0.05, 0.2, { transparent: true, opacity: 0.7, emissive: '#ffe8b0', emissiveIntensity: 0.4 }));
      cr.position.set(Math.cos(a) * 0.36, -0.09, Math.sin(a) * 0.36);
      cr.scale.y = 1.8;
      ring.add(cr);
    }
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffcf8a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: p.dim ? 0.25 : 0.45 }));
    gl.scale.set(1.6, 1.6, 1);
    gl.position.y = 0.05;
    ring.add(gl);
    void H;
    return g;
  },

  rug(p) {
    const g = new THREE.Group();
    const mat = std('#ffffff', 0.95, 0, { map: fabricTex(p.color, 'rug', p.border) });
    const geo = p.round ? new THREE.CircleGeometry(p.w / 2, 48) : new THREE.PlaneGeometry(p.w, p.d);
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.006;
    g.add(m);
    g.userData.noShadowCast = true;
    return g;
  },

  bookshelf(p) {
    const g = new THREE.Group();
    const { w = 1.4, h = 2.2, d = 0.35 } = p;
    const wm = MAT.wood('#3a2210', 0.55);
    box(g, w, h, 0.03, wm, 0, 0, 0.015);
    box(g, 0.05, h, d, wm, -w / 2 + 0.025, 0, d / 2);
    box(g, 0.05, h, d, wm, w / 2 - 0.025, 0, d / 2);
    box(g, w + 0.1, 0.08, d + 0.05, wm, 0, h, d / 2);
    const shelves = 5;
    const sh = (h - 0.1) / shelves;
    const cols = ['#5a3a22', '#3b2616', '#6e4a2c', '#2a2420', '#4d3a2a', '#7a5a3a', '#1e1a18', '#5f4630', '#3a3a3a', '#8a6a48', '#6b1f1f', '#1f3a2a'];
    const special = ['#c0262d', '#1f4fa8', '#2c8a3a', '#e3c21a'];
    let seed = 3;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mats = cols.map((c2) => std(c2, 0.8));
    const sMats = special.map((c2) => std(c2, 0.6));
    let sp = 0;
    for (let s = 0; s < shelves; s++) {
      const y = 0.05 + s * sh;
      box(g, w - 0.1, 0.025, d - 0.02, wm, 0, y, d / 2);
      let x = -w / 2 + 0.08;
      while (x < w / 2 - 0.12) {
        const bw = 0.025 + rnd() * 0.035;
        const bh = sh * (0.6 + rnd() * 0.3);
        const isSp = sp < 4 && rnd() > 0.93 && s > 0;
        const m = new THREE.Mesh(geo, isSp ? sMats[sp++] : mats[Math.floor(rnd() * mats.length)]);
        m.scale.set(bw, bh, d * (0.7 + rnd() * 0.2));
        const lean = rnd() > 0.92 ? 0.15 : 0;
        m.position.set(x + bw / 2, y + 0.025 + bh / 2, d * 0.5);
        m.rotation.z = lean;
        g.add(m);
        x += bw + 0.003 + (lean ? 0.03 : 0);
        if (rnd() > 0.96) x += 0.08;
      }
    }
    return g;
  },

  ladder() {
    const g = new THREE.Group();
    const wm = MAT.wood('#4a2c14');
    const l = group(g, 0, 0, 0);
    l.rotation.x = -0.22;
    for (const sx of [-0.2, 0.2]) box(l, 0.04, 2.6, 0.04, wm, sx, 0, 0);
    for (let y = 0.25; y < 2.5; y += 0.3) box(l, 0.4, 0.03, 0.04, wm, 0, y, 0);
    l.position.z = 0.55;
    return g;
  },

  fireplace(p, c) {
    const g = new THREE.Group();
    const sm = std('#ffffff', 0.35, 0, { map: stoneTex('#d8d0c4') });
    box(g, 1.7, 1.15, 0.45, sm, 0, 0, 0.225);
    box(g, 1.95, 0.08, 0.55, sm, 0, 1.15, 0.27);
    box(g, 0.95, 0.75, 0.05, MAT.black(), 0, 0.12, 0.43);
    box(g, 1.1, 0.12, 0.3, std('#3a3a3a', 0.9), 0, 0, 0.6);
    for (let i = 0; i < 3; i++) {
      const lg = cyl(g, 0.05, 0.05, 0.6, MAT.wood('#3a2210'), -0.1 + i * 0.1, 0.18, 0.32 + (i % 2) * 0.03, 10);
      lg.rotation.z = Math.PI / 2;
      lg.rotation.y = (i - 1) * 0.3;
    }
    // Kaminbesteck und Dekor auf dem Sims
    cyl(g, 0.012, 0.012, 0.6, MAT.iron(), 0.98, 0, 0.5, 6);
    for (const x of [-0.6, 0.6]) {
      cyl(g, 0.05, 0.06, 0.04, MAT.brass(), x, 1.23, 0.3);
      cyl(g, 0.015, 0.015, 0.2, MAT.brass(), x, 1.27, 0.3);
    }
    if (p.lit) flame(g, c, 0, 0.25, 0.32, { size: 0.3, intensity: 3, dist: 6, color: '#ff8030' });
    return g;
  },

  armchair(p) {
    const g = new THREE.Group();
    const fm = MAT.fabric(p.color || '#5a1a1a');
    const wm = MAT.wood('#2a1608');
    for (const sx of [-0.33, 0.33]) for (const sz of [-0.3, 0.3]) cyl(g, 0.03, 0.025, 0.15, wm, sx, 0, sz, 8);
    const seat = box(g, 0.8, 0.22, 0.75, fm, 0, 0.15, 0);
    seat.geometry = new THREE.BoxGeometry(0.8, 0.22, 0.75, 2, 2, 2);
    box(g, 0.8, 0.85, 0.2, fm, 0, 0.15, -0.32);
    for (const sx of [-0.4, 0.4]) {
      box(g, 0.14, 0.4, 0.75, fm, sx, 0.15, 0);
      const r = cyl(g, 0.08, 0.08, 0.75, fm, sx, 0.55, 0, 14);
      r.rotation.x = Math.PI / 2;
      r.position.set(sx, 0.55, 0);
    }
    box(g, 0.66, 0.12, 0.6, MAT.fabric('#6a2424'), 0, 0.37, 0.05);
    sph(g, 0.4, fm, 0, 1.02, -0.32).scale.set(1, 0.35, 0.28);
    return g;
  },

  globe(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood('#3a2210');
    for (let i = 0; i < 3; i++) {
      const lg = cyl(g, 0.02, 0.02, 0.7, wm, 0, 0, 0, 8);
      lg.rotation.z = 0.25;
      lg.rotation.y = (i * Math.PI * 2) / 3;
      lg.position.set(Math.cos((i * Math.PI * 2) / 3) * 0.12, 0.35, Math.sin((i * Math.PI * 2) / 3) * 0.12);
    }
    torus(g, 0.32, 0.015, MAT.brass(), 0, 1.0, 0).rotation.y = Math.PI / 2;
    // Globus-Textur
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 256;
    const x = cv.getContext('2d');
    x.fillStyle = '#c9b887';
    x.fillRect(0, 0, 512, 256);
    x.fillStyle = '#8a6f3e';
    for (const [cx, cy, rx, ry] of [[120, 80, 60, 40], [150, 170, 30, 50], [270, 70, 50, 30], [280, 140, 35, 50], [390, 80, 80, 40], [430, 180, 35, 20]]) {
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, 0.3, 0, Math.PI * 2);
      x.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    const gl = sph(g, 0.3, std('#ffffff', 0.4, 0, { map: t }), 0, 1.0, 0, 32);
    gl.rotation.z = 0.4;
    c.tick((tt) => (gl.rotation.y = tt * 0.05));
    return g;
  },

  desk(p, c) {
    const g = new THREE.Group();
    const w = p.w || 1.6;
    const d = p.d || 0.75;
    const h = 0.76;
    const wm = p.metal ? MAT.paint(p.color || '#7d8a92', 0.45) : MAT.wood(p.color || '#3d2414', 0.45);
    box(g, w, 0.05, d, wm, 0, h - 0.05, d / 2);
    const ped = w * 0.28;
    for (const sx of [-1, 1]) {
      box(g, ped, h - 0.05, d - 0.06, wm, sx * (w / 2 - ped / 2), 0, d / 2);
      for (let i = 0; i < 3; i++) {
        const dy = 0.06 + i * 0.22;
        box(g, ped - 0.04, 0.19, 0.02, wm, sx * (w / 2 - ped / 2), dy, d - 0.02);
        box(g, 0.08, 0.015, 0.02, MAT.brass(), sx * (w / 2 - ped / 2), dy + 0.12, d);
      }
    }
    // Mittelschublade
    const dr = group(g, 0, h - 0.17, d - 0.03);
    box(dr, w - 2 * ped - 0.04, 0.1, 0.03, wm, 0, 0, 0);
    if (p.lockDrawer) {
      box(dr, 0.12, 0.05, 0.02, MAT.brass(), 0, 0.025, 0.025);
    } else box(dr, 0.1, 0.015, 0.02, MAT.brass(), 0, 0.05, 0.02);
    if (p.open) {
      const set = animate(c, (v) => (dr.position.z = d - 0.03 + v * 0.3), 3);
      c.update(() => set(c.cond(p.open) ? 1 : 0));
    }
    return g;
  },

  desklamp(p, c) {
    const g = new THREE.Group();
    cyl(g, 0.08, 0.09, 0.03, MAT.brass(), 0, 0, 0);
    cyl(g, 0.01, 0.01, 0.35, MAT.brass(), 0, 0.03, 0, 8);
    const sh = cyl(g, 0.06, 0.06, 0.3, std('#1f5a3a', 0.2, 0.1, { emissive: '#0a3a1a', emissiveIntensity: 0.4 }), 0, 0.33, 0.05, 16);
    sh.rotation.z = Math.PI / 2;
    sh.scale.set(1, 1, 0.6);
    sh.position.set(0, 0.4, 0.05);
    lampLight(g, c, 0, 0.32, 0.1, '#ffe0a0', 1.2, 3);
    return g;
  },

  books() {
    const g = new THREE.Group();
    const cols = ['#6b1f1f', '#2a3a5a', '#3a2a1a', '#4a4a2a'];
    for (let i = 0; i < 4; i++) {
      const b = box(g, 0.28 - i * 0.02, 0.045, 0.2, std(cols[i], 0.8), 0, i * 0.045, 0);
      b.rotation.y = (i - 1.5) * 0.15;
    }
    return g;
  },

  chair(p) {
    const g = new THREE.Group();
    if (p.office) {
      const m = MAT.plastic('#222');
      cyl(g, 0.03, 0.03, 0.4, MAT.steel(), 0, 0.05, 0, 8);
      for (let i = 0; i < 5; i++) {
        const l = box(g, 0.3, 0.03, 0.04, MAT.steel('#333'), 0, 0.03, 0, (i * Math.PI * 2) / 5);
        l.position.x = Math.cos((i * Math.PI * 2) / 5) * 0.15;
        l.position.z = -Math.sin((i * Math.PI * 2) / 5) * 0.15;
      }
      box(g, 0.48, 0.08, 0.46, m, 0, 0.45, 0);
      box(g, 0.46, 0.55, 0.06, m, 0, 0.55, -0.22);
      return g;
    }
    const wm = MAT.wood(p.color || '#3d2414');
    for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) box(g, 0.04, 0.45, 0.04, wm, sx, 0, sz);
    box(g, 0.46, 0.04, 0.46, wm, 0, 0.45, 0);
    for (const sx of [-0.2, 0.2]) box(g, 0.04, 0.5, 0.04, wm, sx, 0.49, -0.2);
    box(g, 0.44, 0.12, 0.03, wm, 0, 0.82, -0.2);
    g.rotation.y = Math.PI;
    return g;
  },

  gearwork(p, c) {
    const g = new THREE.Group();
    box(g, 1.7, 1.3, 0.05, MAT.wood('#2a1608', 0.6), 0, 0, 0.025);
    frameAround(g, 1.7, 1.3, 0.06, MAT.brass(), 0.03, 0.06);
    const bm = MAT.brass();
    const cm = std('#b87333', 0.35, 0.9);
    const gears = [];
    const defs = [[-0.5, 0.75, 0.28, 18, bm, 1], [-0.05, 0.85, 0.16, 11, cm, -1.7], [0.32, 0.62, 0.24, 15, bm, 1.2], [0.55, 1.0, 0.12, 8, cm, -2.4], [-0.2, 0.35, 0.2, 13, cm, -1.4], [0.6, 0.3, 0.14, 9, bm, 2]];
    defs.forEach(([x, y, r, t, m, sp], i) => {
      const ge = gear(g, r, t, m, x, y, 0.06 + (i % 2) * 0.035);
      ge.userData.sp = sp;
      gears.push(ge);
      cyl(g, 0.02, 0.02, 0.06, MAT.iron(), x, y, 0.08, 8).rotation.x = Math.PI / 2;
    });
    // Fehlendes Zahnrad (Lücke)
    const missing = gear(g, 0.16, 11, bm, -0.05, 0.85, 0.06);
    missing.visible = false;
    gears[1].visible = false;
    torus(g, 0.03, 0.01, MAT.iron(), -0.05, 0.85, 0.08);
    // Pendel/Zeiger
    const hand = box(g, 0.02, 0.4, 0.01, MAT.iron(), 0.0, 0.2, 0.12);
    void hand;
    let run = false;
    c.update(() => {
      run = c.cond(p.running);
      gears[1].visible = run;
    });
    c.tick((t, dt) => {
      if (!run) return;
      gears.forEach((ge) => (ge.rotation.z += dt * 0.6 * ge.userData.sp));
    });
    return g;
  },

  wallclock(p, c) {
    const g = new THREE.Group();
    const r = p.r;
    const tex = svgTexture(c.viewSvg(p.art), 512);
    const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 48), svgMat(tex, { roughness: 0.4 }));
    face.position.set(0, r, 0.045);
    g.add(face);
    cyl(g, r, r, 0.04, MAT.wood('#3a2414'), 0, r, 0.02, 48).rotation.x = Math.PI / 2;
    torus(g, r, r * 0.06, MAT.brass(), 0, r, 0.045, 48);
    // Glas
    const gl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 32), std('#ffffff', 0.02, 0, { transparent: true, opacity: 0.08 }));
    gl.position.set(0, r, 0.06);
    g.add(gl);
    g.position.y = -r;
    const outer = new THREE.Group();
    outer.add(g);
    return outer;
  },

  workbench(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood('#6a4a2a', 0.7);
    box(g, 2.2, 0.08, 0.8, wm, 0, 0.86, 0.4);
    for (const sx of [-1.0, 1.0]) for (const sz of [0.08, 0.72]) box(g, 0.08, 0.86, 0.08, wm, sx, 0, sz);
    box(g, 2.0, 0.03, 0.7, wm, 0, 0.2, 0.4);
    // Schraubstock
    box(g, 0.2, 0.12, 0.15, MAT.paint('#3a5a7a'), -0.85, 0.94, 0.7);
    box(g, 0.2, 0.08, 0.04, MAT.iron(), -0.85, 1.0, 0.8);
    // Werkzeuge und Kleinkram
    for (let i = 0; i < 6; i++) {
      const t = box(g, 0.18, 0.012, 0.02, MAT.steel(), -0.3 + i * 0.12, 0.94, 0.5 + (i % 2) * 0.1, i * 0.4);
      void t;
    }
    gear(g, 0.06, 8, MAT.brass(), 0.5, 0.95, 0.45).rotation.x = -Math.PI / 2;
    gear(g, 0.04, 7, std('#b87333', 0.35, 0.9), 0.62, 0.95, 0.55).rotation.x = -Math.PI / 2;
    cyl(g, 0.06, 0.06, 0.08, MAT.brass(), 0.8, 0.94, 0.35);
    // Lupenlampe
    cyl(g, 0.01, 0.01, 0.5, MAT.iron(), 0.95, 0.94, 0.2, 6);
    const lamp = cyl(g, 0.1, 0.06, 0.08, std('#2a2a2a', 0.5, 0.3, { emissive: '#ffd080', emissiveIntensity: 0.3 }), 0.8, 1.38, 0.35, 16);
    lamp.rotation.z = 0.6;
    lampLight(g, c, 0.7, 1.2, 0.45, '#ffe0b0', 1.0, 2.5);
    return g;
  },

  toolwall(p) {
    const g = new THREE.Group();
    box(g, 2.0, 0.9, 0.03, std('#ffffff', 0.9, 0, { map: noiseTex('#a88a60', 0.2) }), 0, 0, 0.015);
    const sm = MAT.steel();
    const wm = MAT.wood('#5a3a20');
    // Hämmer, Zangen, Feilen
    for (let i = 0; i < 9; i++) {
      const x = -0.85 + i * 0.21;
      if (i % 3 === 0) {
        box(g, 0.03, 0.35, 0.025, wm, x, 0.3, 0.04);
        box(g, 0.12, 0.05, 0.04, sm, x, 0.62, 0.04);
      } else if (i % 3 === 1) {
        box(g, 0.02, 0.4, 0.015, sm, x, 0.35, 0.04);
      } else {
        const a = box(g, 0.025, 0.3, 0.015, std('#a02020', 0.5), x - 0.02, 0.25, 0.04);
        a.rotation.z = 0.1;
        const b = box(g, 0.025, 0.3, 0.015, std('#a02020', 0.5), x + 0.02, 0.25, 0.04);
        b.rotation.z = -0.1;
      }
    }
    return g;
  },

  grandfather(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood('#4a2810', 0.4);
    box(g, 0.62, 0.45, 0.4, wm, 0, 0, 0.2);
    box(g, 0.5, 1.15, 0.32, wm, 0, 0.45, 0.2);
    box(g, 0.6, 0.6, 0.38, wm, 0, 1.6, 0.2);
    // Krone
    box(g, 0.66, 0.06, 0.42, wm, 0, 2.2, 0.2);
    const crown = cyl(g, 0.3, 0.3, 0.4, wm, 0, 2.26, 0.2, 24, true);
    crown.scale.set(1, 0.6, 0.6);
    crown.rotation.z = Math.PI / 2;
    crown.geometry = new THREE.CylinderGeometry(0.3, 0.3, 0.4, 24, 1, false, 0, Math.PI);
    crown.rotation.set(0, 0, Math.PI / 2);
    crown.position.set(0, 2.26, 0.2);
    crown.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    // Ziffernblatt
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), svgMat(svgTexture(c.faceSvg12, 512), { roughness: 0.4 }));
    face.position.set(0, 1.9, 0.395);
    g.add(face);
    torus(g, 0.22, 0.015, MAT.brass(), 0, 1.9, 0.395);
    // Glasfenster vorne
    plane(g, 0.32, 0.95, MAT.black(), 0, 1.0, 0.362);
    const glass = plane(g, 0.32, 0.95, std('#d0e8f0', 0.05, 0, { transparent: true, opacity: 0.15 }), 0, 1.0, 0.37);
    void glass;
    // Pendel
    const pend = group(g, 0, 1.45, 0.34);
    box(pend, 0.012, 0.8, 0.01, MAT.brass(), 0, -0.8, 0);
    const disc = cyl(pend, 0.08, 0.08, 0.015, MAT.gold(), 0, -0.86, 0.0, 24);
    disc.rotation.x = Math.PI / 2;
    // Gewichte
    for (const x of [-0.08, 0.08]) cyl(g, 0.025, 0.025, 0.25, MAT.brass(), x, 1.1, 0.3, 12);
    let run = false;
    c.update(() => {
      run = c.cond(p.running);
      pend.visible = run;
    });
    c.tick((t) => {
      if (run) pend.rotation.z = Math.sin(t * Math.PI) * 0.18;
    });
    return g;
  },

  crate(p, c) {
    const g = new THREE.Group();
    const s = p.s || 0.6;
    const wm = MAT.wood(p.color || '#8a6a3a', 0.85);
    box(g, s, s * 0.9, s, wm, 0, 0, 0);
    const dm = MAT.wood('#5a4020', 0.85);
    for (const zz of [s / 2 + 0.005, -s / 2 - 0.005]) {
      box(g, s, 0.06, 0.02, dm, 0, 0.02, zz);
      box(g, s, 0.06, 0.02, dm, 0, s * 0.9 - 0.08, zz);
      const diag = box(g, s * 1.2, 0.06, 0.02, dm, 0, s * 0.42, zz);
      diag.rotation.z = 0.72;
    }
    const lid = group(g, 0, s * 0.9, -s / 2);
    box(lid, s + 0.02, 0.04, s + 0.02, MAT.wood(p.color || '#8a6a3a', 0.8), 0, 0, s / 2);
    if (p.straps) {
      const st = group(g, 0, 0, 0);
      for (const x of [-s * 0.25, s * 0.25]) {
        box(st, 0.03, 0.005, s + 0.03, MAT.plastic('#111'), x, s * 0.9 + 0.04, 0);
        box(st, 0.03, s * 0.9, 0.005, MAT.plastic('#111'), x, 0, s / 2 + 0.012);
      }
      c.update(() => (st.visible = c.cond(p.straps)));
    }
    if (p.lid) {
      const set = animate(c, (v) => (lid.rotation.x = -v * 1.9), 2);
      c.update(() => set(c.cond(p.lid) ? 1 : 0));
    }
    const o = new THREE.Group();
    o.add(g);
    g.position.z = s / 2;
    return o;
  },

  cabinet(p) {
    const g = new THREE.Group();
    const wm = MAT.wood(p.color || '#4a3020', 0.5);
    box(g, p.w, p.h, p.d, wm, 0, 0, p.d / 2);
    box(g, p.w + 0.06, 0.06, p.d + 0.04, wm, 0, p.h, p.d / 2);
    for (const sx of [-1, 1]) {
      box(g, p.w / 2 - 0.04, p.h - 0.12, 0.02, MAT.wood(p.color || '#4a3020', 0.4), (sx * p.w) / 4, 0.06, p.d + 0.005);
      sph(g, 0.02, MAT.brass(), sx * 0.05, p.h / 2, p.d + 0.03, 10);
    }
    return g;
  },

  stool() {
    const g = new THREE.Group();
    const wm = MAT.wood('#5a3a20');
    cyl(g, 0.2, 0.2, 0.04, wm, 0, 0.6, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const l = cyl(g, 0.02, 0.025, 0.62, wm, Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13, 8);
      l.rotation.x = Math.sin(a) * 0.12;
      l.rotation.z = -Math.cos(a) * 0.12;
    }
    return g;
  },

  hanglamp(p, c) {
    const g = new THREE.Group();
    cyl(g, 0.006, 0.006, 0.8, MAT.iron(), 0, -0.8, 0, 6);
    lathe(g, [[0.02, 0], [0.05, -0.02], [0.25, -0.2], [0.26, -0.22]], std('#2a3a2a', 0.4, 0.5, { side: THREE.DoubleSide }), 0, -0.78, 0);
    sph(g, 0.06, MAT.emissive('#fff2c0', 3), 0, -0.95, 0, 12);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffd9a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
    gl.scale.set(0.8, 0.8, 1);
    gl.position.y = -0.98;
    g.add(gl);
    return g;
  },

  piano(p, c) {
    const g = new THREE.Group();
    const wm = std('#120a06', 0.18, 0.1, { map: woodTex('#1a0e08') });
    box(g, 1.5, 1.3, 0.55, wm, 0, 0, 0.275);
    box(g, 1.56, 0.05, 0.6, wm, 0, 1.3, 0.3);
    box(g, 1.4, 0.06, 0.25, wm, 0, 0.7, 0.65);
    // Tasten
    const kc = document.createElement('canvas');
    kc.width = 512;
    kc.height = 64;
    const k = kc.getContext('2d');
    k.fillStyle = '#f4f0e4';
    k.fillRect(0, 0, 512, 64);
    for (let i = 0; i <= 21; i++) {
      k.fillStyle = '#888';
      k.fillRect((i * 512) / 21, 0, 1.5, 64);
    }
    for (let i = 0; i < 21; i++) {
      if ([0, 1, 3, 4, 5].includes(i % 7) && i < 20) {
        k.fillStyle = '#111';
        k.fillRect(((i + 0.65) * 512) / 21, 0, (0.7 * 512) / 21, 38);
      }
    }
    const kt = new THREE.CanvasTexture(kc);
    kt.colorSpace = THREE.SRGBColorSpace;
    const keys = plane(g, 1.3, 0.16, std('#fff', 0.3, 0, { map: kt }), 0, 0.765, 0.7);
    keys.rotation.x = -Math.PI / 2;
    box(g, 1.4, 0.18, 0.04, wm, 0, 0.76, 0.42);
    // Notenpult
    const st = box(g, 0.7, 0.3, 0.02, wm, 0, 1.0, 0.56);
    st.rotation.x = -0.25;
    // Beine
    for (const sx of [-0.65, 0.65]) cyl(g, 0.04, 0.035, 0.7, wm, sx, 0, 0.68, 12);
    // Kerzenhalter
    for (const sx of [-0.6, 0.6]) {
      cyl(g, 0.03, 0.03, 0.12, MAT.brass(), sx, 1.0, 0.6, 8);
    }
    box(g, 1.0, 0.05, 0.4, wm, 0, 0, 1.1);
    return g;
  },

  paper(p, c) {
    const g = new THREE.Group();
    const svg = p.svg || c.viewSvg(p.art);
    const m = plane(g, p.w, p.h, svgMat(svgTexture(svg, 768), { side: THREE.DoubleSide, roughness: 0.9 }), 0, 0, 0.004);
    if (p.flat) {
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0.004, 0);
    } else if (p.tilt) {
      m.rotation.x = (p.tilt * Math.PI) / 180 + Math.PI / 2;
      m.position.set(0, p.h / 2, 0);
      m.rotation.x = -((90 + p.tilt) * Math.PI) / 180 + Math.PI / 2;
      m.rotation.x = -0.35;
    } else m.position.y = p.h / 2;
    g.userData.noShadowCast = true;
    return g;
  },

  gramophone(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood('#4a2810', 0.4);
    box(g, 0.4, 0.15, 0.4, wm, 0, 0, 0);
    const pl = cyl(g, 0.17, 0.17, 0.01, std('#111', 0.3), 0, 0.15, 0, 32);
    c.tick((t) => (pl.rotation.y = t * 2));
    const arm = cyl(g, 0.01, 0.01, 0.3, MAT.brass(), 0.15, 0.15, -0.1, 6);
    arm.rotation.z = 1.2;
    const horn = lathe(g, [[0.015, 0], [0.03, 0.2], [0.08, 0.35], [0.22, 0.45], [0.24, 0.46]], std('#c9a23a', 0.3, 0.9, { side: THREE.DoubleSide }), 0.12, 0.2, -0.12, 32);
    horn.rotation.z = -0.9;
    horn.rotation.y = 0.5;
    return g;
  },

  table(p) {
    const g = new THREE.Group();
    const h = p.h || 0.76;
    const m = p.metal ? MAT.paint(p.color || '#5d666e', 0.45) : MAT.wood(p.color || '#3a2414', 0.45);
    box(g, p.w, 0.05, p.d, m, 0, h - 0.05, p.d / 2);
    for (const sx of [-1, 1]) for (const sz of [0.06, p.d - 0.06]) box(g, 0.05, h - 0.05, 0.05, m, sx * (p.w / 2 - 0.06), 0, sz);
    if (!p.metal) box(g, p.w - 0.1, 0.08, 0.02, m, 0, h - 0.13, p.d - 0.05);
    return g;
  },

  candelabra(p, c) {
    const g = new THREE.Group();
    const bm = MAT.brass();
    cyl(g, 0.09, 0.11, 0.03, bm, 0, 0, 0);
    cyl(g, 0.015, 0.02, 0.32, bm, 0, 0.03, 0, 10);
    const arms = box(g, 0.36, 0.015, 0.015, bm, 0, 0.3, 0);
    void arms;
    const flames = [];
    for (const x of [-0.18, 0, 0.18]) {
      const yy = x === 0 ? 0.38 : 0.31;
      cyl(g, 0.028, 0.02, 0.03, bm, x, yy, 0, 10);
      cyl(g, 0.016, 0.016, 0.16, std('#f4efe0', 0.5), x, yy + 0.03, 0, 8);
      flames.push(flame(g, c, x, yy + 0.19, 0, { size: 0.04, intensity: x === 0 ? 1.6 : 0, dist: 5, light: x === 0 }));
    }
    c.update(() => flames.forEach((f) => f.userData.setOn(condOrBool(c, p.lit))));
    return g;
  },

  window(p, c) {
    const g = new THREE.Group();
    const { w, h } = p;
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 512;
    const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, p.night ? '#0a1430' : '#9cc3dd');
    gr.addColorStop(1, p.night ? '#24345a' : '#f4e1b8');
    x.fillStyle = gr;
    x.fillRect(0, 0, 256, 512);
    if (p.night) {
      for (let i = 0; i < 120; i++) {
        x.fillStyle = `rgba(255,255,255,${Math.random()})`;
        x.fillRect(Math.random() * 256, Math.random() * 400, 1.5, 1.5);
      }
      x.fillStyle = '#f4ecc8';
      x.beginPath();
      x.arc(180, 90, 26, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = '#0d1530';
      x.beginPath();
      x.moveTo(0, 512);
      for (let i = 0; i <= 8; i++) x.lineTo(i * 32, 420 - Math.random() * 70);
      x.lineTo(256, 512);
      x.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    const mat = std('#ffffff', 0.2, 0, { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.9 });
    const fm = MAT.wood('#2a1a10', 0.5);
    if (p.round) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, h) / 2, 48), mat);
      disc.position.set(0, h / 2, 0.01);
      g.add(disc);
      torus(g, Math.min(w, h) / 2, 0.06, fm, 0, h / 2, 0.03, 48);
      for (let i = 0; i < 4; i++) {
        const b = box(g, Math.min(w, h), 0.04, 0.04, fm, 0, h / 2 - 0.02, 0.03);
        b.rotation.z = (i * Math.PI) / 4;
      }
      return g;
    }
    plane(g, w, h, mat, 0, h / 2, 0.01);
    frameAround(g, w, h, 0.08, fm, 0.03, 0.08);
    box(g, 0.04, h, 0.04, fm, 0, 0, 0.04);
    box(g, w, 0.04, 0.04, fm, 0, h * 0.62, 0.04);
    box(g, w + 0.3, 0.06, 0.2, fm, 0, -0.08, 0.1);
    if (p.curtains) {
      const cm = std('#ffffff', 0.95, 0, { map: fabricTex(p.curtains), side: THREE.DoubleSide });
      for (const sx of [-1, 1]) {
        const geo = new THREE.PlaneGeometry(0.45, h + 0.5, 12, 1);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 30) * 0.04);
        geo.computeVertexNormals();
        const cu = new THREE.Mesh(geo, cm);
        cu.position.set(sx * (w / 2 + 0.1), h / 2 + 0.15, 0.12);
        g.add(cu);
      }
      cyl(g, 0.015, 0.015, w + 0.9, MAT.brass(), 0, h + 0.4, 0.14, 8).rotation.z = Math.PI / 2;
      g.children[g.children.length - 1].position.set(0, h + 0.42, 0.14);
    }
    return g;
  },

  astroclock(p, c) {
    const g = new THREE.Group();
    const wm = MAT.wood('#2a1408', 0.35);
    box(g, 1.5, 0.9, 0.5, wm, 0, 0, 0.25);
    box(g, 1.3, 1.5, 0.4, wm, 0, 0.9, 0.2);
    box(g, 1.6, 0.12, 0.55, wm, 0, 2.4, 0.27);
    const top = cyl(g, 0.5, 0.5, 0.4, wm, 0, 2.5, 0.2, 32);
    top.geometry = new THREE.CylinderGeometry(0.6, 0.6, 0.45, 32, 1, false, -Math.PI / 2, Math.PI);
    top.rotation.set(Math.PI / 2, 0, 0);
    top.position.set(0, 2.52, 0.22);
    for (const sx of [-0.7, 0.7]) {
      cyl(g, 0.05, 0.05, 1.5, MAT.gold(), sx, 0.9, 0.42, 16);
      sph(g, 0.08, MAT.gold(), sx, 2.5, 0.42, 16);
    }
    sph(g, 0.1, MAT.gold(), 0, 3.1, 0.25, 16);
    // Zifferblatt in zwei Hälften (öffnet sich)
    const tex = svgTexture(p.face, 1024);
    const halves = [];
    for (const side of [0, 1]) {
      const pv = group(g, side ? 0.5 : -0.5, 1.65, 0.405);
      const geo = new THREE.CircleGeometry(0.5, 48, side ? Math.PI / 2 : -Math.PI / 2, Math.PI);
      const uv = geo.attributes.uv;
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 1.0 + 0.5, pos.getY(i) / 1.0 + 0.5);
      const m = new THREE.Mesh(geo, svgMat(tex, { roughness: 0.4, metalness: 0.2 }));
      m.rotation.z = 0;
      m.position.x = side ? -0.5 : 0.5;
      pv.add(m);
      halves.push(pv);
    }
    torus(g, 0.5, 0.035, MAT.gold(), 0, 1.65, 0.41, 64);
    // Zeiger (drehbar)
    const hands = group(g, 0, 1.65, 0.43);
    const hh = box(hands, 0.03, 0.26, 0.01, MAT.gold(), 0, 0, 0);
    const mh = box(hands, 0.02, 0.38, 0.01, MAT.gold(), 0, 0, 0.012);
    // Goldenes Herz (verborgen)
    const heart = group(g, 0, 1.65, 0.2);
    const hs = new THREE.Shape();
    hs.moveTo(0, -0.18);
    hs.bezierCurveTo(-0.05, -0.12, -0.2, -0.02, -0.2, 0.08);
    hs.bezierCurveTo(-0.2, 0.18, -0.06, 0.2, 0, 0.1);
    hs.bezierCurveTo(0.06, 0.2, 0.2, 0.18, 0.2, 0.08);
    hs.bezierCurveTo(0.2, -0.02, 0.05, -0.12, 0, -0.18);
    const hm = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), std('#ffcc40', 0.25, 1, { emissive: '#ff9a00', emissiveIntensity: 0.8 }));
    heart.add(hm);
    const hl = lampLight(heart, c, 0, 0, 0.4, '#ffb030', 0, 5);
    heart.visible = false;
    let open = false;
    const set = animate(c, (v) => {
      halves[0].rotation.y = -v * 1.6;
      halves[1].rotation.y = v * 1.6;
      hands.visible = v < 0.1;
      heart.visible = v > 0.05;
      hl.intensity = v * 4;
    }, 1.2);
    c.update(() => {
      open = c.cond(p.open);
      set(open ? 1 : 0);
    });
    c.tick((t) => {
      if (!open) {
        hh.rotation.z = -t * 0.02;
        mh.rotation.z = -t * 0.25;
        hh.position.set(Math.sin(hh.rotation.z) * -0.12, Math.cos(hh.rotation.z) * 0.12, 0);
        mh.position.set(Math.sin(mh.rotation.z) * -0.18, Math.cos(mh.rotation.z) * 0.18, 0.012);
      } else heart.rotation.y = Math.sin(t) * 0.4;
    });
    return g;
  },

  pillar(p) {
    const g = new THREE.Group();
    if (p.style === 'egypt') {
      const sm = MAT.stone('#c2a070');
      box(g, 0.6, 0.15, 0.6, sm, 0, 0, 0);
      cyl(g, 0.24, 0.27, 3.2, sm, 0, 0.15, 0, 20);
      lathe(g, [[0.24, 0], [0.38, 0.3], [0.42, 0.45], [0.0, 0.45]], sm, 0, 3.3, 0, 20);
      box(g, 0.7, 0.12, 0.7, sm, 0, 3.75, 0);
      for (const y of [0.6, 1.8, 2.9]) {
        const b = cyl(g, 0.255, 0.26, 0.14, std('#2a6a7a', 0.8), 0, y, 0, 20);
        void b;
        cyl(g, 0.257, 0.262, 0.04, std('#a8302a', 0.8), 0, y + 0.14, 0, 20);
      }
      return g;
    }
    const wm = MAT.wood('#3a2210', 0.5);
    box(g, 0.35, 0.2, 0.35, wm, 0, 0, 0);
    cyl(g, 0.12, 0.14, 3.2, wm, 0, 0.2, 0, 16);
    box(g, 0.35, 0.15, 0.35, wm, 0, 3.4, 0);
    return g;
  },

  telescope(p, c) {
    const g = new THREE.Group();
    const bm = MAT.brass();
    const wm = MAT.wood('#3a2210');
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const l = cyl(g, 0.025, 0.03, 1.25, wm, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 8);
      l.rotation.x = Math.sin(a) * 0.25;
      l.rotation.z = -Math.cos(a) * 0.25;
    }
    sph(g, 0.06, bm, 0, 1.22, 0);
    const tube = group(g, 0, 1.28, 0);
    tube.rotation.x = -0.65;
    const t1 = cyl(tube, 0.11, 0.09, 1.5, bm, 0, 0, 0, 24);
    t1.rotation.x = Math.PI / 2;
    t1.position.set(0, 0, -0.2);
    const t2 = cyl(tube, 0.06, 0.06, 0.3, MAT.iron(), 0, 0, 0, 16);
    t2.rotation.x = Math.PI / 2;
    t2.position.set(0, 0, 0.65);
    torus(tube, 0.115, 0.012, MAT.iron(), 0, 0, -0.95);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), std('#a8d8ee', 0.05, 0.2, { emissive: '#406080', emissiveIntensity: 0.6 }));
    lens.position.set(0, 0, 0.805);
    tube.add(lens);
    c.update(() => (lens.visible = c.cond(p.lens)));
    return g;
  },

  orrery(p, c) {
    const g = new THREE.Group();
    const bm = MAT.brass();
    cyl(g, 0.16, 0.2, 0.06, MAT.wood('#2a1608'), 0, 0, 0, 24);
    cyl(g, 0.015, 0.015, 0.35, bm, 0, 0.06, 0, 8);
    const sun = sph(g, 0.07, std('#ffcc44', 0.3, 0.3, { emissive: '#ff9900', emissiveIntensity: 0.8 }), 0, 0.45, 0, 20);
    void sun;
    const rings = group(g, 0, 0.45, 0);
    [0.13, 0.19, 0.25, 0.33].forEach((r, i) => {
      const t = torus(rings, r, 0.004, bm, 0, 0, 0, 48);
      t.rotation.x = Math.PI / 2;
      const arm = box(rings, r, 0.006, 0.006, bm, r / 2, -0.003, 0);
      arm.rotation.y = i * 1.4;
      arm.position.set(Math.cos(i * 1.4) * r * 0.5, -0.003, -Math.sin(i * 1.4) * r * 0.5);
      cyl(rings, 0.01, 0.01, 0.03, bm, Math.cos(i * 1.4) * r, -0.015, -Math.sin(i * 1.4) * r, 6);
    });
    c.tick((t) => (rings.rotation.y = t * 0.1));
    return g;
  },

  tray(p, c) {
    const g = new THREE.Group();
    box(g, 0.38, 0.03, 0.24, MAT.wood('#4a2c14', 0.4), 0, 0, 0);
    [['#d8c08a', 0.045], ['#a8a8a8', 0.025], ['#c2502a', 0.03], ['#e8d0a0', 0.035]].forEach(([col, r], i) => {
      const s = sph(g, r, std(col, 0.5), -0.13 + i * 0.087, 0.03 + r, 0, 16);
      if (i === 0) torus(g, r * 1.7, 0.006, std('#e8d8a8', 0.5), s.position.x, s.position.y, 0, 24).rotation.x = 1.3;
    });
    return g;
  },

  chest(p, c) {
    const g = new THREE.Group();
    const stone = p.stone;
    const m = stone ? MAT.stone(p.color || '#8a6a42') : MAT.wood(p.color || '#4a2a14', 0.55);
    const w = stone ? 1.2 : 1.0;
    const d = stone ? 0.6 : 0.55;
    const h = stone ? 0.55 : 0.5;
    box(g, w, h, d, m, 0, 0, 0);
    plane(g, w * 0.94, d * 0.9, MAT.black(), 0, h + 0.001, 0).rotation.x = -Math.PI / 2;
    const lid = group(g, 0, h, -d / 2);
    if (stone) box(lid, w + 0.04, 0.1, d + 0.04, m, 0, 0, d / 2);
    else {
      const top = cyl(lid, d / 2 + 0.02, d / 2 + 0.02, w + 0.02, m, 0, 0, d / 2, 24);
      top.geometry = new THREE.CylinderGeometry(d / 2 + 0.02, d / 2 + 0.02, w + 0.02, 24, 1, false, 0, Math.PI);
      top.rotation.set(0, 0, Math.PI / 2);
      top.position.set(0, 0, d / 2);
      // Bänder
      for (const x of [-w * 0.35, w * 0.35]) {
        box(g, 0.05, h + 0.01, d + 0.01, MAT.iron(), x, 0, 0);
        const b = cyl(lid, d / 2 + 0.03, d / 2 + 0.03, 0.05, MAT.iron(), x, 0, d / 2, 24);
        b.geometry = new THREE.CylinderGeometry(d / 2 + 0.03, d / 2 + 0.03, 0.05, 24, 1, false, 0, Math.PI);
        b.rotation.set(0, 0, Math.PI / 2);
        b.position.set(x, 0, d / 2);
      }
      box(g, 0.12, 0.14, 0.03, MAT.brass(), 0, h - 0.16, d / 2 + 0.01);
    }
    if (p.lidArt) {
      const la = plane(lid, w * 0.8, w * 0.8 * 0.24, svgMat(svgTexture(c.viewSvg(p.lidArt), 512)), 0, 0.101, d / 2);
      la.rotation.x = -Math.PI / 2;
      // Seitlich sichtbar machen: zusätzlich an der Front
      plane(g, w * 0.8, w * 0.8 * 0.24, svgMat(svgTexture(c.viewSvg(p.lidArt), 512)), 0, h * 0.55, d / 2 + 0.002);
    }
    if (stone) {
      plane(g, w * 0.5, 0.18, MAT.stone('#6a4a2a'), 0, h * 0.25, d / 2 + 0.001);
    }
    const set = animate(c, (v) => (lid.rotation.x = -v * (stone ? 0.5 : 1.8)), 2);
    if (p.open) c.update(() => set(c.cond(p.open) ? 1 : 0));
    const o = new THREE.Group();
    g.position.z = d / 2;
    o.add(g);
    return o;
  },

  porthole(p, c) {
    const g = new THREE.Group();
    const r = p.r;
    let mat;
    if (p.art) {
      const tex = svgTexture(c.viewSvg(p.art), 512);
      mat = std('#ffffff', 0.1, 0, { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.6 });
    } else mat = std('#0a1020', 0.1, 0, { emissive: '#18284a', emissiveIntensity: 0.8 });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 40), mat);
    disc.position.set(0, r, 0.02);
    g.add(disc);
    torus(g, r + 0.04, 0.06, MAT.steel('#5a6168'), 0, r, 0.05, 40);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      sph(g, 0.018, MAT.steel(), Math.cos(a) * (r + 0.04), r + Math.sin(a) * (r + 0.04), 0.11, 8);
    }
    if (p.frost) {
      const fc = document.createElement('canvas');
      fc.width = fc.height = 256;
      const x = fc.getContext('2d');
      x.fillStyle = '#dfefff';
      x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 300; i++) {
        x.strokeStyle = `rgba(255,255,255,${Math.random()})`;
        x.beginPath();
        const sx = Math.random() * 256;
        const sy = Math.random() * 256;
        x.moveTo(sx, sy);
        x.lineTo(sx + (Math.random() - 0.5) * 40, sy + (Math.random() - 0.5) * 40);
        x.stroke();
      }
      const ft = new THREE.CanvasTexture(fc);
      ft.colorSpace = THREE.SRGBColorSpace;
      const fm = std('#ffffff', 0.6, 0, { map: ft, transparent: true, opacity: 1, emissive: '#405060', emissiveIntensity: 0.3 });
      const frost = new THREE.Mesh(new THREE.CircleGeometry(r, 40), fm);
      frost.position.set(0, r, 0.03);
      g.add(frost);
      const set = animate(c, (v) => {
        fm.opacity = v;
        frost.visible = v > 0.01;
      }, 0.8);
      c.update(() => set(c.cond(p.frost) ? 1 : 0, c.first));
    }
    g.position.y = -r;
    const o = new THREE.Group();
    o.add(g);
    return o;
  },

  bench(p = {}) {
    const g = new THREE.Group();
    const top = p.color ? MAT.wood(p.color, 0.5) : MAT.paint('#5b7a8c', 0.5);
    const leg = p.color ? MAT.wood(p.color, 0.5) : MAT.steel('#555');
    box(g, 1.6, 0.05, 0.4, top, 0, 0.42, 0.2);
    for (const sx of [-0.7, 0.7]) box(g, 0.05, 0.42, 0.35, leg, sx, 0, 0.2);
    return g;
  },

  pipes(p) {
    const g = new THREE.Group();
    const m = MAT.paint(p.color || '#a0472a', 0.4);
    if (p.vertical) {
      // senkrechte Leitung vom Boden zur Decke, hinter dem Manometer
      const y0 = -(p._y || 0);
      cyl(g, 0.05, 0.05, 4, m, 0.0, y0, 0.07, 16);
      return g;
    }
    const len = p.len || 6;
    for (const [dz, r, col] of [[0.08, 0.06, m], [0.2, 0.04, MAT.steel('#6a737a')]]) {
      const pp = cyl(g, r, r, len, col, 0, 0, dz, 16);
      pp.rotation.z = Math.PI / 2;
      pp.position.set(0, r, dz);
    }
    for (let x = -len / 2 + 0.4; x < len / 2; x += 1.2) {
      const cl = torus(g, 0.065, 0.012, MAT.steel(), x, 0.06, 0.08, 16);
      cl.rotation.y = Math.PI / 2;
    }
    return g;
  },

  parkas() {
    const g = new THREE.Group();
    box(g, 0.9, 0.06, 0.06, MAT.steel(), 0, 0.85, 0.03);
    ['#d8501a', '#c22a2a', '#d8501a'].forEach((col, i) => {
      const x = -0.3 + i * 0.3;
      const pk = lathe(g, [[0.01, 0], [0.2, 0], [0.19, 0.5], [0.14, 0.82], [0.05, 0.88]], MAT.fabric(col), x, 0.0, 0.16, 16);
      pk.scale.z = 0.55;
      sph(g, 0.1, MAT.fabric('#e8e0d0'), x, 0.86, 0.17, 10).scale.set(1.2, 0.6, 0.7);
    });
    return g;
  },

  fusebox(p, c) {
    const g = new THREE.Group();
    box(g, 0.55, 0.75, 0.16, MAT.paint('#8a949c', 0.45), 0, 0, 0.08);
    plane(g, 0.47, 0.67, std('#2a2e33', 0.7), 0, 0.375, 0.161);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
      const missing = r === 1 && k === 2;
      const f = box(g, 0.06, 0.12, 0.04, std(missing ? '#111' : '#e9e4d8', 0.5), -0.16 + k * 0.08, 0.12 + r * 0.2, 0.17);
      if (missing) {
        const nf = box(g, 0.06, 0.12, 0.04, std('#e9e4d8', 0.5), -0.16 + k * 0.08, 0.12 + r * 0.2, 0.172);
        c.update(() => (nf.visible = c.cond(p.on)));
      }
      void f;
    }
    // Warnschild
    plane(g, 0.12, 0.1, MAT.emissive('#d8b020', 0.2), 0.18, 0.66, 0.162);
    const led = sph(g, 0.015, MAT.emissive('#ff2020', 2), -0.2, 0.68, 0.17, 10);
    c.update(() => {
      const on = c.cond(p.on);
      led.material.color.set(on ? '#20ff40' : '#ff2020');
      led.material.emissive.set(on ? '#20ff40' : '#ff2020');
    });
    return g;
  },

  tubelight(p, c) {
    const g = new THREE.Group();
    const mats = [];
    for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) {
      box(g, 1.3, 0.05, 0.22, MAT.steel('#cfd6dc'), x, -0.06, z);
      const tm = MAT.emissive('#e8f4ff', 2.0);
      mats.push(tm);
      const t = cyl(g, 0.025, 0.025, 1.2, tm, x, -0.09, z, 10);
      t.rotation.z = Math.PI / 2;
      t.position.set(x, -0.09, z);
    }
    let flick = 0;
    c.update(() => {
      const on = condOrBool(c, p.on);
      mats.forEach((m) => (m.emissiveIntensity = on ? 2 : 0.05));
      if (on && typeof p.on === 'string') flick = 1;
    });
    c.tick((t, dt) => {
      if (flick > 0) {
        flick -= dt;
        mats.forEach((m) => (m.emissiveIntensity = Math.random() > 0.5 ? 2 : 0.1));
        if (flick <= 0) mats.forEach((m) => (m.emissiveIntensity = 2));
      }
    });
    return g;
  },

  poster(p) {
    const g = new THREE.Group();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061226"/><stop offset="1" stop-color="#12304a"/></linearGradient></defs><rect width="300" height="400" fill="url(#a)"/><path d="M0 120 Q80 60 150 140 T300 90 L300 200 Q200 160 150 230 T0 210 Z" fill="#30ff9a" opacity="0.35"/><path d="M0 160 Q100 110 160 180 T300 150" stroke="#80ffc8" stroke-width="6" fill="none" opacity="0.5"/><path d="M0 330 L60 280 L110 310 L170 260 L230 300 L300 270 V400 H0 Z" fill="#dfe8f0"/><text x="150" y="380" font-family="Arial" font-size="26" font-weight="700" text-anchor="middle" fill="#123">SVALBARD</text></svg>`;
    plane(g, p.w, p.h, svgMat(svgTexture(svg, 512)), 0, p.h / 2, 0.01);
    return g;
  },

  bunk(p, c) {
    const g = new THREE.Group();
    const sm = MAT.steel('#7d8a92');
    const L = 2.0;
    const D = 0.9;
    for (const sx of [-L / 2, L / 2]) for (const sz of [0.05, D]) box(g, 0.05, 2.0, 0.05, sm, sx, 0, sz);
    const cols = ['#6f87a0', '#7a6f8a'];
    [0.35, 1.3].forEach((y, i) => {
      box(g, L, 0.06, D, sm, 0, y, D / 2);
      box(g, L - 0.1, 0.14, D - 0.1, MAT.fabric(cols[i]), 0, y + 0.06, D / 2);
      box(g, 0.45, 0.1, 0.35, MAT.fabric('#e8e8e8'), -L / 2 + 0.3, y + 0.2, D / 2 - 0.1);
      // Nummernschild
      const num = p.nums ? p.nums[i] : '';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60" width="100" height="60"><rect width="100" height="60" fill="#111"/><text x="50" y="45" font-family="monospace" font-size="42" text-anchor="middle" fill="#ffd34a">${num}</text></svg>`;
      plane(g, 0.12, 0.07, std('#fff', 0.5, 0, { map: svgTexture(svg, 128), emissive: '#ffffff', emissiveMap: svgTexture(svg, 128), emissiveIntensity: 0.4 }), L / 2 - 0.15, y - 0.06, D + 0.03);
    });
    box(g, L, 0.04, 0.04, sm, 0, 1.7, D);
    // Leiter
    for (let y = 0.5; y < 1.3; y += 0.22) box(g, 0.4, 0.03, 0.03, sm, L / 2 - 0.3, y, D + 0.02);
    return g;
  },

  safe(p, c) {
    const g = new THREE.Group();
    box(g, 0.6, 0.6, 0.06, MAT.steel('#4a5258'), 0, 0, 0.03);
    plane(g, 0.5, 0.5, MAT.black(), 0, 0.3, 0.061);
    const pv = group(g, -0.25, 0, 0.065);
    box(pv, 0.5, 0.5, 0.05, MAT.steel('#6a737a'), 0.25, 0.05, 0);
    const kp = plane(pv, 0.15, 0.22, std('#fff', 0.5, 0, { map: svgTexture(keypadSvg, 256), emissive: '#fff', emissiveMap: svgTexture(keypadSvg, 256), emissiveIntensity: 0.25 }), 0.25, 0.3, 0.026);
    void kp;
    box(pv, 0.04, 0.15, 0.04, MAT.steel(), 0.43, 0.22, 0.04);
    const set = animate(c, (v) => (pv.rotation.y = -v * 1.8), 2);
    c.update(() => set(c.cond(p.open) ? 1 : 0));
    return g;
  },

  mug(p) {
    const g = new THREE.Group();
    const m = MAT.ceramic(p.color || '#f3f3f0');
    lathe(g, [[0, 0], [0.04, 0], [0.042, 0.1], [0.038, 0.1], [0.036, 0.01], [0, 0.01]], m, 0, 0, 0, 24);
    torus(g, 0.025, 0.007, m, 0.045, 0.055, 0, 12).rotation.y = 0;
    const cof = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), std('#3a2010', 0.2));
    cof.rotation.x = -Math.PI / 2;
    cof.position.y = 0.08;
    g.add(cof);
    return g;
  },

  nightstand() {
    const g = new THREE.Group();
    box(g, 0.45, 0.55, 0.4, MAT.paint('#7d8a92', 0.5), 0, 0, 0.2);
    box(g, 0.4, 0.2, 0.02, MAT.paint('#6a7780', 0.5), 0, 0.3, 0.41);
    return g;
  },

  alarmclock(p, c) {
    const g = new THREE.Group();
    box(g, 0.16, 0.08, 0.07, MAT.plastic('#222'), 0, 0, 0);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 70" width="160" height="70"><rect width="160" height="70" fill="#110000"/><text x="80" y="54" font-family="monospace" font-size="46" text-anchor="middle" fill="#ff3020">06:00</text></svg>`;
    plane(g, 0.13, 0.055, std('#fff', 0.5, 0, { map: svgTexture(svg, 256), emissive: '#ffffff', emissiveMap: svgTexture(svg, 256), emissiveIntensity: 0.8 }), 0, 0.04, 0.036);
    return g;
  },

  locker2() {
    const g = new THREE.Group();
    for (const x of [-0.28, 0.28]) {
      box(g, 0.54, 1.9, 0.5, MAT.paint('#6f8a6a', 0.5), x, 0, 0.25);
      for (let i = 0; i < 5; i++) box(g, 0.3, 0.015, 0.01, MAT.black(), x, 1.6 + i * 0.04, 0.505);
      box(g, 0.03, 0.12, 0.03, MAT.steel(), x + 0.18, 0.95, 0.51);
    }
    return g;
  },

  hazard() {
    const g = new THREE.Group();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 360" width="300" height="360"><rect width="300" height="360" fill="#f2d21a"/><rect x="10" y="10" width="280" height="340" fill="none" stroke="#111" stroke-width="8"/><g transform="translate(150 150)" fill="#111">${[0, 120, 240].map((a) => `<g transform="rotate(${a})"><circle cy="-48" r="40"/><circle cy="-60" r="28" fill="#f2d21a"/></g>`).join('')}<circle r="22" fill="#f2d21a"/><circle r="14"/></g><text x="150" y="320" font-family="Arial" font-size="34" font-weight="900" text-anchor="middle" fill="#111">BIOHAZARD</text></svg>`;
    plane(g, 0.5, 0.6, svgMat(svgTexture(svg, 512)), 0, 0.3, 0.01);
    return g;
  },

  labbench(p, c) {
    const g = new THREE.Group();
    box(g, 3.0, 0.88, 0.7, MAT.paint('#e8ecec', 0.5), 0, 0, 0.35);
    box(g, 3.1, 0.05, 0.78, std('#2a2e33', 0.3, 0.1), 0, 0.88, 0.39);
    for (let i = 0; i < 4; i++) {
      box(g, 0.68, 0.36, 0.02, MAT.paint('#d8dcdc', 0.5), -1.1 + i * 0.73, 0.4, 0.71);
      box(g, 0.2, 0.02, 0.03, MAT.steel(), -1.1 + i * 0.73, 0.7, 0.73);
    }
    if (p.sink) {
      box(g, 0.6, 0.02, 0.45, MAT.steel('#bcc4ca'), 0.6, 0.93, 0.35);
      const tap = cyl(g, 0.015, 0.015, 0.35, MAT.steel(), 0.6, 0.93, 0.15, 8);
      void tap;
      const sp = cyl(g, 0.012, 0.012, 0.18, MAT.steel(), 0.6, 1.25, 0.24, 8);
      sp.rotation.x = Math.PI / 2;
      sp.position.set(0.6, 1.27, 0.23);
    }
    return g;
  },

  microscope(p, c) {
    const g = new THREE.Group();
    const m = std('#e8ecef', 0.35, 0.1);
    const dm = std('#222', 0.4, 0.3);
    box(g, 0.2, 0.04, 0.26, m, 0, 0, 0);
    const arm = box(g, 0.06, 0.38, 0.06, m, 0, 0.04, -0.08);
    arm.rotation.x = 0.15;
    box(g, 0.16, 0.02, 0.14, dm, 0, 0.16, 0.02);
    const tube = cyl(g, 0.03, 0.03, 0.22, dm, 0, 0.26, 0.02, 16);
    tube.rotation.x = -0.4;
    tube.position.set(0, 0.36, 0.0);
    cyl(g, 0.012, 0.015, 0.06, MAT.steel(), 0, 0.18, 0.02, 10);
    const slide = box(g, 0.1, 0.005, 0.035, MAT.glass('#cfeaf4', 0.6), 0, 0.18, 0.02);
    c.update(() => (slide.visible = c.cond(p.slide)));
    const light = sph(g, 0.012, MAT.emissive('#fff8e0', 2), 0, 0.15, 0.02, 8);
    void light;
    return g;
  },

  flasks() {
    const g = new THREE.Group();
    const cols = ['#40ff90', '#ff4080', '#40a0ff', '#ffd040'];
    cols.forEach((col, i) => {
      const x = -0.3 + i * 0.2;
      lathe(g, [[0, 0], [0.07, 0], [0.075, 0.04], [0.02, 0.16], [0.02, 0.24], [0.025, 0.25]], MAT.glass('#e0f4ff', 0.25), x, 0, 0, 20);
      lathe(g, [[0, 0], [0.065, 0], [0.06, 0.05], [0.0, 0.07]], std(col, 0.2, 0, { emissive: col, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), x, 0.005, 0, 20);
    });
    // Reagenzglasständer
    box(g, 0.4, 0.04, 0.1, MAT.wood('#8a6a3a'), 0.55, 0, 0);
    for (let i = 0; i < 5; i++) cyl(g, 0.012, 0.012, 0.16, std(['#ff4040', '#40ff40', '#4040ff', '#ffff40', '#ff40ff'][i], 0.2, 0, { transparent: true, opacity: 0.7 }), 0.39 + i * 0.08, 0.02, 0, 8);
    return g;
  },

  fridge(p, c) {
    const g = new THREE.Group();
    const m = MAT.paint('#eef0f0', 0.35);
    box(g, 0.75, 1.85, 0.6, m, 0, 0, 0.3);
    plane(g, 0.68, 1.75, std('#cfe8f0', 0.4, 0, { emissive: '#a0d0e0', emissiveIntensity: 0.4 }), 0, 0.95, 0.601);
    const pv = group(g, -0.375, 0, 0.6);
    box(pv, 0.75, 1.8, 0.05, m, 0.375, 0.03, 0.025);
    box(pv, 0.03, 0.6, 0.04, MAT.steel(), 0.68, 0.7, 0.07);
    plane(pv, 0.13, 0.19, std('#fff', 0.5, 0, { map: svgTexture(keypadSvg, 256), emissive: '#fff', emissiveMap: svgTexture(keypadSvg, 256), emissiveIntensity: 0.3 }), 0.55, 1.2, 0.052);
    plane(pv, 0.3, 0.06, MAT.emissive('#2a6aff', 0.6), 0.3, 1.7, 0.052);
    const set = animate(c, (v) => (pv.rotation.y = -v * 1.7), 2);
    c.update(() => set(c.cond(p.open) ? 1 : 0));
    // Proben im Inneren
    for (let i = 0; i < 6; i++) cyl(g, 0.03, 0.03, 0.12, std(['#ff6060', '#60c0ff', '#90ff90'][i % 3], 0.2, 0, { emissive: ['#ff6060', '#60c0ff', '#90ff90'][i % 3], emissiveIntensity: 0.3 }), -0.25 + i * 0.1, 1.2, 0.4, 10);
    box(g, 0.68, 0.02, 0.5, MAT.glass(), 0, 1.18, 0.3);
    return g;
  },

  shelfchem() {
    const g = new THREE.Group();
    for (const y of [0, 0.45]) {
      box(g, 2.4, 0.03, 0.3, MAT.steel('#bcc4ca'), 0, y, 0.15);
      for (let i = 0; i < 10; i++) {
        const col = ['#8a3a1a', '#2a6a3a', '#e8e8e8', '#3a3a8a', '#aa8a2a'][(i + y * 10) % 5];
        const h = 0.15 + ((i * 7) % 5) * 0.03;
        if (i % 3 === 0) lathe(g, [[0, 0], [0.05, 0], [0.05, h * 0.7], [0.02, h * 0.85], [0.02, h]], std(col, 0.2, 0, { transparent: true, opacity: 0.8 }), -1.05 + i * 0.23, y + 0.03, 0.15, 14);
        else cyl(g, 0.045, 0.045, h, std(col, 0.3), -1.05 + i * 0.23, y + 0.03, 0.15, 14);
      }
    }
    return g;
  },

  rack(p, c) {
    const g = new THREE.Group();
    box(g, 0.7, 2.0, 0.6, MAT.paint('#1e2226', 0.4), 0, 0, 0.3);
    const leds = [];
    for (let i = 0; i < 12; i++) {
      box(g, 0.6, 0.12, 0.01, std('#2a3036', 0.3, 0.5), 0, 0.2 + i * 0.14, 0.605);
      for (let k = 0; k < 4; k++) {
        const l = sph(g, 0.008, MAT.emissive(k % 2 ? '#30ff60' : '#ffb020', 2.5), 0.2 + k * 0.025, 0.26 + i * 0.14, 0.612, 6);
        leds.push(l);
      }
    }
    c.tick((t) => leds.forEach((l, i) => (l.visible = Math.sin(t * (3 + (i % 7)) + i) > -0.3)));
    return g;
  },

  radio(p, c) {
    const g = new THREE.Group();
    box(g, 0.7, 0.4, 0.35, MAT.paint('#4a5248', 0.45), 0, 0, 0);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 400" width="700" height="400"><rect width="700" height="400" fill="#3a4238"/><rect x="40" y="40" width="380" height="120" rx="8" fill="#081a10"/>${[0, 1, 2].map((i) => `<circle cx="${110 + i * 140}" cy="290" r="50" fill="#222"/><circle cx="${110 + i * 140}" cy="290" r="38" fill="#555"/><rect x="${106 + i * 140}" y="245" width="8" height="30" fill="#ddd"/>`).join('')}<circle cx="570" cy="110" r="70" fill="#1a1a1a"/><circle cx="570" cy="110" r="64" fill="#2a2a2a" stroke="#555" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<line x1="510" y1="${70 + i * 11}" x2="630" y2="${70 + i * 11}" stroke="#111" stroke-width="3"/>`).join('')}<rect x="480" y="230" width="180" height="120" rx="6" fill="#e8e0c8"/><text x="570" y="300" font-family="monospace" font-size="28" text-anchor="middle" fill="#333">MORSE</text></svg>`;
    plane(g, 0.69, 0.39, svgMat(svgTexture(svg, 700), { metalness: 0.2 }), 0, 0.2, 0.176);
    const disp = plane(g, 0.37, 0.115, MAT.emissive('#30ff90', 0.05), -0.12, 0.29, 0.178);
    const lamp = sph(g, 0.015, MAT.emissive('#ff3030', 0.2), 0.3, 0.36, 0.18, 8);
    let on = false;
    c.update(() => {
      on = c.cond(p.on);
      disp.material.emissiveIntensity = on ? 0.9 : 0.05;
    });
    c.tick((t) => {
      if (!on) return;
      const ph = (t * 6) % 20;
      lamp.material.emissiveIntensity = ph < 1 || (ph > 2 && ph < 5) || (ph > 6 && ph < 9) ? 3 : 0.2;
    });
    // Antennenkabel-Buchse
    cyl(g, 0.02, 0.02, 0.05, MAT.brass(), 0.36, 0.1, 0, 8).rotation.z = Math.PI / 2;
    return g;
  },

  toolbox() {
    const g = new THREE.Group();
    box(g, 0.5, 0.25, 0.25, MAT.paint('#c22a2a', 0.4), 0, 0, 0);
    box(g, 0.52, 0.05, 0.27, MAT.paint('#a01a1a', 0.4), 0, 0.25, 0);
    box(g, 0.25, 0.03, 0.03, MAT.steel('#333'), 0, 0.33, 0);
    return g;
  },

  antenna() {
    const g = new THREE.Group();
    box(g, 0.25, 0.25, 0.06, MAT.paint('#d8dcdc', 0.4), 0, 0, 0.03);
    cyl(g, 0.025, 0.025, 0.05, MAT.brass(), 0, 0.12, 0.08, 10).rotation.x = Math.PI / 2;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60" width="200" height="60"><rect width="200" height="60" fill="#fff"/><text x="100" y="40" font-family="Arial" font-size="28" font-weight="700" text-anchor="middle" fill="#222">ANT</text></svg>`;
    plane(g, 0.18, 0.05, svgMat(svgTexture(svg, 256)), 0, 0.2, 0.061);
    return g;
  },

  map(p) {
    const g = new THREE.Group();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 450" width="700" height="450"><rect width="700" height="450" fill="#cfe2f0"/><path d="M200 80 L320 60 L420 100 L470 200 L430 300 L350 380 L260 360 L210 260 L170 160 Z" fill="#eef2f0" stroke="#567" stroke-width="3"/><path d="M480 120 L560 110 L600 170 L560 220 L500 200 Z" fill="#eef2f0" stroke="#567" stroke-width="3"/><circle cx="330" cy="230" r="10" fill="#d22"/><text x="345" y="236" font-family="Arial" font-size="20" fill="#123">Station Nordlicht</text><text x="350" y="430" font-family="Arial" font-size="28" font-weight="700" text-anchor="middle" fill="#234">SPITZBERGEN</text></svg>`;
    plane(g, p.w, p.h, svgMat(svgTexture(svg, 700)), 0, p.h / 2, 0.012);
    box(g, p.w + 0.04, p.h + 0.04, 0.01, std('#ddd', 0.6), 0, -0.02, 0.003);
    return g;
  },

  gauge(p, c) {
    const g = new THREE.Group();
    const tex = svgTexture(c.viewSvg(p.art), 512);
    cyl(g, 0.16, 0.16, 0.08, MAT.paint(p.color, 0.35), 0, 0.16, 0.08, 32).rotation.x = Math.PI / 2;
    g.children[g.children.length - 1].position.set(0, 0.16, 0.1);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.15, 40), svgMat(tex, { roughness: 0.3 }));
    face.position.set(0, 0.16, 0.145);
    g.add(face);
    g.position.y = -0.16;
    const o = new THREE.Group();
    o.add(g);
    return o;
  },

  generator(p, c) {
    const g = new THREE.Group();
    const body = group(g, 0, 0, 0);
    const m = MAT.paint('#3a6a4a', 0.45);
    box(body, 2.6, 0.2, 1.2, MAT.steel('#333'), 0, 0, 0.6);
    box(body, 1.6, 1.1, 1.0, m, -0.4, 0.2, 0.6);
    const cy = cyl(body, 0.45, 0.45, 0.9, MAT.paint('#c8a020', 0.45), 0.85, 0.65, 0.6, 32);
    cy.rotation.z = Math.PI / 2;
    cy.position.set(0.85, 0.75, 0.6);
    for (let i = 0; i < 8; i++) {
      const f = cyl(body, 0.47, 0.47, 0.03, MAT.steel('#555'), 0.5 + i * 0.1, 0.75, 0.6, 32);
      f.rotation.z = Math.PI / 2;
      f.position.set(0.48 + i * 0.1, 0.75, 0.6);
    }
    cyl(body, 0.08, 0.08, 1.6, MAT.steel('#555'), -0.9, 1.3, 0.3, 12);
    // Bedienfeld
    box(body, 0.6, 0.45, 0.06, MAT.paint('#222', 0.5), -0.4, 0.7, 1.12);
    const lampK = sph(body, 0.03, MAT.emissive('#ff2020', 2), -0.55, 1.0, 1.16, 10);
    const lampT = sph(body, 0.03, MAT.emissive('#ff2020', 2), -0.25, 1.0, 1.16, 10);
    const key = box(body, 0.03, 0.08, 0.03, MAT.paint('#d22', 0.4), -0.4, 0.8, 1.16);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220" width="300" height="220"><rect width="300" height="220" fill="#222"/><text x="75" y="40" font-family="Arial" font-size="20" fill="#eee" text-anchor="middle">KÜHLUNG</text><text x="225" y="40" font-family="Arial" font-size="20" fill="#eee" text-anchor="middle">TREIBSTOFF</text><circle cx="150" cy="150" r="30" fill="#444" stroke="#aaa" stroke-width="3"/><text x="150" y="210" font-family="Arial" font-size="18" fill="#eee" text-anchor="middle">START</text></svg>`;
    plane(body, 0.58, 0.43, svgMat(svgTexture(svg, 300)), -0.4, 0.925, 1.152);
    let on = false;
    c.update(() => {
      on = c.cond(p.on);
      key.visible = on;
      const k = c.cond('ok:ventile');
      const t = c.cond('pumpe_ok');
      lampK.material.color.set(k ? '#20ff40' : '#ff2020');
      lampK.material.emissive.set(k ? '#20ff40' : '#ff2020');
      lampT.material.color.set(t ? '#20ff40' : '#ff2020');
      lampT.material.emissive.set(t ? '#20ff40' : '#ff2020');
    });
    c.tick((t) => {
      body.position.x = on ? Math.sin(t * 90) * 0.003 : 0;
    });
    return g;
  },

  valvepanel(p, c) {
    const g = new THREE.Group();
    box(g, 2.0, 1.0, 0.08, MAT.steel('#4a5258'), 0, 0, 0.04);
    const cols = ['#2a5fd0', '#c8302a', '#e0b81e', '#2fa04a'];
    const wheels = [];
    cols.forEach((col, i) => {
      const x = -0.72 + i * 0.48;
      cyl(g, 0.05, 0.05, 1.4, MAT.paint(col, 0.4), x, -0.4, 0.15, 12);
      const w = torus(g, 0.14, 0.025, MAT.paint(col, 0.35), x, 0.55, 0.25, 24);
      for (let k = 0; k < 3; k++) {
        const s = box(g, 0.28, 0.02, 0.02, MAT.paint(col, 0.35), x, 0.54, 0.25);
        s.rotation.z = (k * Math.PI) / 3;
        wheels.push(s);
      }
      wheels.push(w);
      cyl(g, 0.04, 0.04, 0.12, MAT.steel(), x, 0.55, 0.15, 10).rotation.x = Math.PI / 2;
    });
    const lamp = sph(g, 0.04, MAT.emissive('#ff2020', 2), 0.85, 0.9, 0.1, 10);
    c.update(() => {
      const ok = c.cond(p.done);
      lamp.material.color.set(ok ? '#20ff40' : '#ff2020');
      lamp.material.emissive.set(ok ? '#20ff40' : '#ff2020');
    });
    return g;
  },

  pump(p, c) {
    const g = new THREE.Group();
    box(g, 0.6, 0.12, 0.5, MAT.steel('#333'), 0, 0, 0.25);
    cyl(g, 0.15, 0.17, 0.9, MAT.paint('#c8302a', 0.4), 0, 0.12, 0.25, 20);
    cyl(g, 0.12, 0.12, 0.05, MAT.steel(), 0, 1.02, 0.25, 20);
    // Anzeige
    const gz = cyl(g, 0.08, 0.08, 0.03, MAT.steel(), 0, 0.7, 0.42, 20);
    gz.rotation.x = Math.PI / 2;
    const lev = group(g, 0, 1.07, 0.25);
    box(lev, 0.03, 0.6, 0.03, MAT.steel(), 0, 0, 0);
    box(lev, 0.1, 0.08, 0.05, MAT.paint('#d22', 0.4), 0, 0.6, 0);
    lev.rotation.z = 0.5;
    box(g, 0.04, 0.05, 0.04, MAT.steel('#222'), 0, 1.04, 0.25);
    c.update(() => (lev.visible = c.cond(p.lever)));
    cyl(g, 0.04, 0.04, 2.2, MAT.paint('#c8302a', 0.4), 0.2, 1.05, 0.1, 10);
    return g;
  },

  barrel(p) {
    const g = new THREE.Group();
    const m = MAT.paint(p.color || '#8a2a1a', 0.5);
    lathe(g, [[0, 0], [0.28, 0], [0.3, 0.45], [0.28, 0.9], [0, 0.9]], m, 0, 0, 0, 24);
    for (const y of [0.15, 0.45, 0.75]) torus(g, 0.3, 0.012, MAT.steel('#444'), 0, y, 0, 24).rotation.x = Math.PI / 2;
    return g;
  },

  cagelamp(p, c) {
    const g = new THREE.Group();
    for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) {
      cyl(g, 0.12, 0.12, 0.05, MAT.steel('#444'), x, -0.05, z, 12);
      sph(g, 0.08, MAT.emissive('#ffd9a0', 2.2), x, -0.14, z, 12);
      for (let i = 0; i < 4; i++) {
        const b = box(g, 0.01, 0.15, 0.01, MAT.steel('#333'), x + Math.cos((i * Math.PI) / 2) * 0.1, -0.22, z + Math.sin((i * Math.PI) / 2) * 0.1);
        void b;
      }
    }
    return g;
  },

  bigwindow(p, c) {
    const g = new THREE.Group();
    const { w, h } = p;
    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 384;
    const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 384);
    gr.addColorStop(0, '#020610');
    gr.addColorStop(1, '#0a1a2a');
    x.fillStyle = gr;
    x.fillRect(0, 0, 1024, 384);
    for (let i = 0; i < 400; i++) {
      x.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`;
      x.fillRect(Math.random() * 1024, Math.random() * 300, 1.5, 1.5);
    }
    x.fillStyle = '#c8d4e0';
    x.beginPath();
    x.moveTo(0, 384);
    for (let i = 0; i <= 16; i++) x.lineTo(i * 64, 300 - Math.random() * 60);
    x.lineTo(1024, 384);
    x.fill();
    const bt = new THREE.CanvasTexture(cv);
    bt.colorSpace = THREE.SRGBColorSpace;
    plane(g, w, h, std('#fff', 0.2, 0, { map: bt, emissive: '#fff', emissiveMap: bt, emissiveIntensity: 1 }), 0, h / 2, 0.01);
    // Nordlicht (animiert)
    const ac = document.createElement('canvas');
    ac.width = 512;
    ac.height = 256;
    const a = ac.getContext('2d');
    for (let k = 0; k < 3; k++) {
      const gg = a.createLinearGradient(0, 40, 0, 220);
      gg.addColorStop(0, 'rgba(120,80,255,0)');
      gg.addColorStop(0.4, 'rgba(60,255,160,0.55)');
      gg.addColorStop(1, 'rgba(60,255,160,0)');
      a.fillStyle = gg;
      a.beginPath();
      a.moveTo(0, 160 + k * 15);
      for (let i = 0; i <= 512; i += 16) a.lineTo(i, 120 + Math.sin(i / 60 + k) * 50 + k * 10);
      for (let i = 512; i >= 0; i -= 16) a.lineTo(i, 200 + Math.sin(i / 50 + k * 2) * 20);
      a.fill();
    }
    const at = new THREE.CanvasTexture(ac);
    at.colorSpace = THREE.SRGBColorSpace;
    at.wrapS = THREE.RepeatWrapping;
    const am = new THREE.MeshBasicMaterial({ map: at, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const au = plane(g, w, h * 0.8, am, 0, h * 0.55, 0.02);
    void au;
    c.tick((t) => {
      at.offset.x = t * 0.01;
      am.opacity = 0.75 + 0.25 * Math.sin(t * 0.7);
    });
    // Rahmen und Sprossen
    const fm = MAT.steel('#3a4148');
    frameAround(g, w, h, 0.12, fm, 0.03, 0.12);
    for (let i = 1; i < 4; i++) box(g, 0.06, h, 0.06, fm, -w / 2 + (i * w) / 4, 0, 0.06);
    return g;
  },

  console(p, c) {
    const g = new THREE.Group();
    const w = p.w || 2.4;
    const m = MAT.paint('#3a4550', 0.4);
    box(g, w, 0.8, 0.6, m, 0, 0, 0.3);
    const top = box(g, w, 0.06, 0.7, m, 0, 0.8, 0.35);
    top.rotation.x = 0.25;
    // Bildschirme und Knöpfe
    for (let i = 0; i < 3; i++) {
      const s = plane(g, w * 0.25, 0.25, MAT.emissive(['#3cff9a', '#ff4040', '#3cc8ff'][i], 0.5), -w / 3 + (i * w) / 3, 0.92, 0.32);
      s.rotation.x = -Math.PI / 2 + 0.25;
    }
    for (let i = 0; i < 14; i++) {
      const b = box(g, 0.04, 0.02, 0.04, MAT.emissive(['#ff3030', '#30ff60', '#ffd030', '#3080ff'][i % 4], 1.2), -w / 2 + 0.2 + i * (w - 0.4) / 13, 0.86, 0.6);
      void b;
    }
    // Schlüsselschalter
    const ks = group(g, w * 0.32, 0.6, 0.61);
    cyl(ks, 0.05, 0.05, 0.03, MAT.steel(), 0, 0, 0, 16).rotation.x = Math.PI / 2;
    const key = box(ks, 0.03, 0.08, 0.03, MAT.paint('#d22', 0.4), 0, -0.02, 0.03);
    const kp = plane(ks, 0.15, 0.22, std('#fff', 0.5, 0, { map: svgTexture(keypadSvg, 256), emissive: '#fff', emissiveMap: svgTexture(keypadSvg, 256), emissiveIntensity: 0.05 }), 0.2, -0.05, 0.002);
    c.update(() => {
      const k = c.cond(p.keyIn);
      key.visible = k;
      kp.material.emissiveIntensity = k ? 0.6 : 0.05;
    });
    return g;
  },

  computer(p, c) {
    const g = new THREE.Group();
    const tex = svgTexture(c.viewSvg(p.art), 800);
    box(g, 0.1, 0.25, 0.1, MAT.plastic('#333'), 0, 0, 0);
    box(g, 0.62, 0.42, 0.05, MAT.plastic('#2a2a2a'), 0, 0.22, 0);
    plane(g, 0.58, 0.36, std('#fff', 0.3, 0, { map: tex, emissive: '#fff', emissiveMap: tex, emissiveIntensity: 0.9 }), 0, 0.43, 0.026);
    box(g, 0.5, 0.02, 0.16, MAT.plastic('#3a3a3a'), 0, 0, 0.25);
    lampLight(g, c, 0, 0.45, 0.4, '#40ffa0', 0.6, 2.5);
    return g;
  },

  monitorwall(p, c) {
    const g = new THREE.Group();
    const tex = svgTexture(c.viewSvg(p.art), 1024);
    box(g, 2.2, 1.45, 0.08, MAT.plastic('#1a1a1a'), 0, 0, 0.04);
    plane(g, 2.1, 1.37, std('#fff', 0.3, 0, { map: tex, emissive: '#fff', emissiveMap: tex, emissiveIntensity: 0.9 }), 0, 0.725, 0.082);
    box(g, 0.04, 1.4, 0.02, MAT.plastic('#1a1a1a'), 0, 0.02, 0.09);
    box(g, 2.1, 0.04, 0.02, MAT.plastic('#1a1a1a'), 0, 0.7, 0.09);
    lampLight(g, c, 0, 0.7, 0.6, '#a0c8ff', 1.0, 3);
    return g;
  },

  pinboard() {
    const g = new THREE.Group();
    box(g, 1.2, 0.8, 0.03, std('#ffffff', 0.95, 0, { map: noiseTex('#b08a5a', 0.3) }), 0, 0, 0.015);
    const cols = ['#fff59a', '#ffffff', '#ffb0c0', '#b0e0ff', '#fff59a'];
    cols.forEach((col, i) => {
      const n = plane(g, 0.22, 0.2, std(col, 0.9), -0.4 + (i % 3) * 0.4, 0.2 + Math.floor(i / 3) * 0.38, 0.032);
      n.rotation.z = (i - 2) * 0.08;
      sph(g, 0.012, MAT.plastic('#d22'), n.position.x, n.position.y + 0.08, 0.04, 8);
    });
    return g;
  },

  coffee() {
    const g = new THREE.Group();
    box(g, 0.8, 0.9, 0.5, MAT.paint('#7d8a92', 0.5), 0, 0, 0.25);
    box(g, 0.35, 0.45, 0.35, MAT.plastic('#222'), 0, 0.9, 0.2);
    sph(g, 0.012, MAT.emissive('#30ff60', 2), 0.12, 1.28, 0.38, 8);
    lathe(g, [[0, 0], [0.04, 0], [0.042, 0.1], [0, 0.1]], MAT.ceramic('#c22'), 0.25, 0.9, 0.3, 16);
    return g;
  },

  torch(p, c) {
    const g = new THREE.Group();
    const st = group(g, 0, 0, 0.12);
    st.rotation.x = 0.35;
    cyl(st, 0.03, 0.02, 0.45, MAT.wood('#3a2210'), 0, -0.2, 0, 10);
    cyl(st, 0.045, 0.035, 0.1, std('#2a1a0a', 0.9), 0, 0.2, 0, 10);
    const f = flame(st, c, 0, 0.3, 0, { size: 0.16, intensity: 2.2, dist: 6, color: '#ff8a30' });
    c.update(() => f.userData.setOn(condOrBool(c, p.lit)));
    return g;
  },

  torchholder() {
    const g = new THREE.Group();
    box(g, 0.06, 0.25, 0.03, MAT.iron(), 0, -0.25, 0.015);
    const r = torus(g, 0.05, 0.012, MAT.iron(), 0, -0.1, 0.1, 12);
    r.rotation.x = Math.PI / 2 - 0.35;
    box(g, 0.02, 0.02, 0.1, MAT.iron(), 0, -0.12, 0.05);
    return g;
  },

  rubble() {
    const g = new THREE.Group();
    const sm = MAT.stone('#9a7a50');
    let seed = 1;
    const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 40; i++) {
      const s = 0.15 + r() * 0.45;
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), sm);
      const x = (r() - 0.5) * 4.5;
      const h = Math.max(0, 1.8 - Math.abs(x) * 0.5) * r();
      m.position.set(x, s * 0.6 + h, r() * 0.9);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.scale.y = 0.7;
      g.add(m);
    }
    const back = box(g, 3.5, 3.2, 0.3, sm, 0, 0, 0.1);
    void back;
    return g;
  },

  book(p) {
    const g = new THREE.Group();
    const b = box(g, 0.24, 0.05, 0.18, std(p.color || '#4a5a2a', 0.8), 0, 0, 0);
    b.rotation.y = 0.4;
    const pg = box(g, 0.22, 0.04, 0.17, std('#efe6d0', 0.9), 0.006, 0.005, 0);
    pg.rotation.y = 0.4;
    return g;
  },

  niche(p) {
    const g = new THREE.Group();
    const sm = MAT.stone('#9a7a50');
    box(g, 0.9, 0.12, 0.3, sm, 0, 0.8, 0.15);
    box(g, 0.9, 0.12, 0.3, sm, 0, -0.12, 0.15);
    box(g, 0.12, 0.92, 0.3, sm, -0.39, -0.12, 0.15);
    box(g, 0.12, 0.92, 0.3, sm, 0.39, -0.12, 0.15);
    box(g, 0.66, 0.8, 0.02, MAT.black(), 0, 0, 0.01);
    box(g, 0.66, 0.02, 0.28, MAT.black(), 0, 0, 0.14);
    return g;
  },

  urn(p) {
    const g = new THREE.Group();
    const h = p.h || 0.6;
    lathe(g, [[0, 0], [0.12, 0], [0.2, h * 0.3], [0.22, h * 0.5], [0.15, h * 0.85], [0.09, h * 0.9], [0.12, h], [0.1, h]], std(p.color || '#a0602a', 0.7), 0, 0, 0, 24);
    torus(g, 0.21, 0.012, std('#2a2a6a', 0.7), 0, h * 0.5, 0, 24).rotation.x = Math.PI / 2;
    return g;
  },

  statue(p, c) {
    const g = new THREE.Group();
    const sm = MAT.stone('#c2a070');
    const paint = (col) => std(col, 0.8);
    box(g, 0.8, 0.5, 0.8, sm, 0, 0, 0);
    // Namensschild
    const plate = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80" width="300" height="80"><rect width="300" height="80" fill="#a8865a"/><text x="150" y="58" font-family="Georgia" font-size="46" font-weight="700" text-anchor="middle" fill="#2a1a0a">${p.label}</text></svg>`;
    plane(g, 0.5, 0.13, svgMat(svgTexture(plate, 300)), 0, 0.3, 0.402);
    const body = group(g, 0, 0.5, 0);
    // Rumpf/Gewand
    lathe(body, [[0, 0], [0.25, 0], [0.24, 0.6], [0.22, 1.0], [0.26, 1.2], [0.2, 1.35], [0.08, 1.42], [0, 1.42]], sm, 0, 0, 0, 20);
    lathe(body, [[0.252, 0.3], [0.245, 0.6], [0.225, 1.0]], paint('#e8e0c8'), 0, 0, 0, 20);
    // Halskragen
    torus(body, 0.18, 0.05, paint('#2a6a7a'), 0, 1.3, 0.02, 20).rotation.x = Math.PI / 2;
    // Arme nach vorn, Hände offen
    for (const sx of [-1, 1]) {
      const arm = cyl(body, 0.05, 0.045, 0.45, sm, sx * 0.24, 0.85, 0.15, 10);
      arm.rotation.x = Math.PI / 2 - 0.2;
      arm.position.set(sx * 0.2, 1.0, 0.2);
    }
    box(body, 0.32, 0.04, 0.16, sm, 0, 0.95, 0.42);
    // Kopf
    const head = group(body, 0, 1.45, 0);
    const kind = p.kind;
    if (kind === 'ibis') {
      sph(head, 0.13, paint('#1a1a1a'), 0, 0.12, 0);
      const beak = cyl(head, 0.015, 0.03, 0.42, paint('#1a1a1a'), 0, 0, 0, 8);
      beak.rotation.x = Math.PI / 2 + 0.6;
      beak.position.set(0, 0.0, 0.25);
    } else {
      sph(head, 0.14, std('#b0703a', 0.7), 0, 0.14, 0);
      // Perücke
      const wig = sph(head, 0.17, paint('#111'), 0, 0.16, -0.03);
      wig.scale.set(1, 1.1, 1);
      box(head, 0.36, 0.3, 0.1, paint('#111'), 0, -0.1, -0.05);
      if (kind === 'frau_feder') {
        const f = box(head, 0.06, 0.32, 0.02, paint('#f4f0e0'), 0, 0.3, 0);
        f.rotation.x = -0.15;
      } else if (kind === 'frau_thron') {
        box(head, 0.18, 0.1, 0.1, paint('#c2a070'), 0, 0.33, 0);
        box(head, 0.12, 0.12, 0.08, paint('#c2a070'), 0.03, 0.43, 0);
      } else {
        // Hapi: Papyruspflanzen auf dem Kopf
        for (let i = -1; i <= 1; i++) {
          const s = cyl(head, 0.01, 0.01, 0.25, paint('#3a6a2a'), i * 0.05, 0.28, 0, 6);
          s.rotation.z = i * 0.3;
          sph(head, 0.04, paint('#4a8a3a'), i * 0.12, 0.52, 0, 8);
        }
      }
    }
    // Augen (glühen bei Gabe)
    const eyeMat = MAT.emissive('#ffcc40', 0);
    for (const sx of [-0.05, 0.05]) sph(head, 0.018, eyeMat, sx, 0.15, 0.13, 8);
    // Gabe in den Händen
    const gift = group(body, 0, 1.0, 0.42);
    const it = p.giftItem;
    if (it === 'papyrus') {
      const r = cyl(gift, 0.04, 0.04, 0.3, std('#e0c88c', 0.8), 0, 0.03, 0, 12);
      r.rotation.z = Math.PI / 2;
      r.position.y = 0.05;
    } else if (it === 'feder') {
      const f = box(gift, 0.05, 0.35, 0.015, std('#f4f0e0', 0.8), 0, 0, 0);
      f.rotation.x = -0.3;
    } else if (it === 'ankh') {
      torus(gift, 0.05, 0.015, MAT.gold(), 0, 0.28, 0, 16);
      box(gift, 0.03, 0.22, 0.03, MAT.gold(), 0, 0, 0);
      box(gift, 0.16, 0.03, 0.03, MAT.gold(), 0, 0.2, 0);
    } else if (it === 'krug') {
      lathe(gift, [[0, 0], [0.06, 0], [0.09, 0.08], [0.05, 0.16], [0.06, 0.2]], std('#b5663a', 0.7), 0, 0.02, 0, 16);
    }
    const glow = lampLight(g, c, 0, 2.2, 0.5, '#ffcc40', 0, 3);
    c.update(() => {
      const on = c.cond(p.gift);
      gift.visible = on;
      eyeMat.emissiveIntensity = on ? 4 : 0;
      glow.intensity = on ? 1.2 : 0;
    });
    return g;
  },

  basket() {
    const g = new THREE.Group();
    const m = std('#ffffff', 0.9, 0, { map: noiseTex('#b08a4a', 0.35) });
    lathe(g, [[0, 0], [0.2, 0], [0.26, 0.3], [0.27, 0.32], [0.25, 0.32], [0.24, 0.3], [0.18, 0.02], [0, 0.02]], m, 0, 0, 0, 24);
    for (let y = 0.05; y < 0.3; y += 0.05) torus(g, 0.21 + y * 0.18, 0.008, std('#8a6a3a', 0.9), 0, y, 0, 24).rotation.x = Math.PI / 2;
    return g;
  },

  scale(p, c) {
    const g = new THREE.Group();
    const gm = MAT.gold();
    const sm = MAT.stone('#8a6a42');
    box(g, 1.4, 0.2, 0.6, sm, 0, 0, 0);
    cyl(g, 0.06, 0.08, 1.8, gm, 0, 0.2, 0, 16);
    const beam = group(g, 0, 2.0, 0);
    box(beam, 1.6, 0.05, 0.05, gm, 0, -0.025, 0);
    const pans = [];
    for (const sx of [-0.78, 0.78]) {
      const pv = group(beam, sx, 0, 0);
      for (let i = 0; i < 3; i++) {
        const ch = cyl(pv, 0.005, 0.005, 0.8, gm, Math.cos((i * Math.PI * 2) / 3) * 0.15, -0.8, Math.sin((i * Math.PI * 2) / 3) * 0.15, 4);
        ch.rotation.z = -Math.cos((i * Math.PI * 2) / 3) * 0.18;
        ch.rotation.x = Math.sin((i * Math.PI * 2) / 3) * 0.18;
      }
      lathe(pv, [[0, 0], [0.25, 0.02], [0.27, 0.07]], std('#e8b830', 0.25, 1, { side: THREE.DoubleSide }), 0, -0.85, 0, 24);
      pans.push(pv);
    }
    // Krug mit Herz auf der linken Schale
    lathe(pans[0], [[0, 0], [0.08, 0], [0.11, 0.1], [0.06, 0.22], [0.08, 0.26]], std('#b5663a', 0.7), 0, -0.83, 0, 16);
    sph(pans[0], 0.05, std('#a01a1a', 0.5), 0, -0.52, 0, 12);
    const set = animate(c, (v) => {
      const a = 0.2 * (1 - v);
      beam.rotation.z = a;
      pans.forEach((pv) => (pv.rotation.z = -a));
    }, 1);
    set(0, true);
    c.update(() => set(c.cond('waage_ok') ? 1 : 0));
    return g;
  },

  cobra(p, c) {
    const g = new THREE.Group();
    const sm = MAT.stone('#7a6a4a');
    box(g, 0.6, 0.3, 0.6, MAT.stone('#9a7a50'), 0, 0, 0);
    torus(g, 0.2, 0.08, sm, 0, 0.38, 0, 24).rotation.x = Math.PI / 2;
    torus(g, 0.14, 0.07, sm, 0, 0.5, 0, 24).rotation.x = Math.PI / 2;
    const neck = cyl(g, 0.06, 0.08, 0.7, sm, 0, 0.5, 0.05, 12);
    void neck;
    const hood = sph(g, 0.2, std('#ffffff', 0.85, 0, { map: stoneTex('#8a7a50') }), 0, 1.15, 0.05, 20);
    hood.scale.set(1, 1.3, 0.25);
    const head = sph(g, 0.1, sm, 0, 1.38, 0.15, 14);
    head.scale.set(1, 0.7, 1.4);
    // Maul (dunkel)
    const mouth = sph(g, 0.05, MAT.black(), 0, 1.33, 0.27, 10);
    mouth.scale.set(1.3, 0.6, 0.5);
    for (const sx of [-0.04, 0.04]) sph(g, 0.015, MAT.emissive('#ff3030', 1.5), sx, 1.41, 0.26, 8);
    // Spinnweben
    const webs = group(g, 0, 0, 0);
    const wc = document.createElement('canvas');
    wc.width = wc.height = 256;
    const x = wc.getContext('2d');
    x.strokeStyle = 'rgba(255,255,255,0.8)';
    x.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      x.beginPath();
      x.moveTo(128, 128);
      x.lineTo(128 + Math.cos((i / 12) * Math.PI * 2) * 128, 128 + Math.sin((i / 12) * Math.PI * 2) * 128);
      x.stroke();
    }
    for (let r = 15; r < 128; r += 15) {
      x.beginPath();
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        x.lineTo(128 + Math.cos(a) * r * (0.9 + Math.random() * 0.2), 128 + Math.sin(a) * r * (0.9 + Math.random() * 0.2));
      }
      x.stroke();
    }
    const wt = new THREE.CanvasTexture(wc);
    const wm = new THREE.MeshBasicMaterial({ map: wt, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.9 });
    for (const [px, py, pz, ry] of [[0, 1.33, 0.32, 0], [0.12, 1.3, 0.25, 0.8], [-0.12, 1.3, 0.25, -0.8]]) {
      const wbm = plane(webs, 0.35, 0.35, wm, px, py, pz);
      wbm.rotation.y = ry;
    }
    c.update(() => (webs.visible = c.cond(p.webs)));
    return g;
  },

  jarshelf() {
    const g = new THREE.Group();
    const sm = MAT.stone('#9a7a50');
    for (const y of [0, 0.7, 1.4]) box(g, 1.6, 0.08, 0.45, sm, 0, y, 0.225);
    for (const x of [-0.78, 0.78]) box(g, 0.08, 1.5, 0.45, sm, x, 0, 0.225);
    const cols = ['#a0602a', '#8a4a20', '#c08040', '#6a3a1a'];
    for (const y of [0.08, 0.78]) for (let i = 0; i < 4; i++) {
      const h = 0.35 + (i % 2) * 0.12;
      lathe(g, [[0, 0], [0.08, 0], [0.13, h * 0.4], [0.08, h * 0.85], [0.06, h], [0.08, h]], std(cols[(i + y * 10) % 4 | 0], 0.75), -0.55 + i * 0.37, y, 0.22, 16);
    }
    return g;
  },

  altar(p, c) {
    const g = new THREE.Group();
    const sm = MAT.stone('#b89466');
    box(g, 1.6, 0.9, 0.8, sm, 0, 0, 0.4);
    box(g, 1.8, 0.1, 0.9, sm, 0, 0.9, 0.45);
    // Sonnenscheibe
    const disc = cyl(g, 0.6, 0.6, 0.08, std('#e8b830', 0.3, 1, { emissive: '#ff9a00', emissiveIntensity: 0.1 }), 0, 1.7, 0.15, 48);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(0, 1.75, 0.15);
    for (let i = 0; i < 16; i++) {
      const r = box(g, 0.05, 0.3, 0.04, MAT.gold(), 0, 0, 0.15);
      const a = (i / 16) * Math.PI * 2;
      r.position.set(Math.sin(a) * 0.78, 1.75 + Math.cos(a) * 0.78 - 0.15, 0.15);
      r.rotation.z = -a;
    }
    // Herzvertiefung
    const hole = sph(g, 0.1, MAT.black(), 0, 1.75, 0.2, 12);
    hole.scale.set(1, 1, 0.3);
    const heart = sph(g, 0.1, std('#c2161f', 0.3, 0.2, { emissive: '#ff4000', emissiveIntensity: 1.5 }), 0, 1.75, 0.22, 16);
    heart.scale.set(1, 1, 0.5);
    const L = lampLight(g, c, 0, 1.8, 0.8, '#ffd070', 0, 8);
    c.update(() => {
      const on = c.cond(p.lit);
      heart.visible = on;
      disc.material.emissiveIntensity = on ? 1.5 : 0.1;
      L.intensity = on ? 6 : 0;
    });
    return g;
  },

  sarcophagus(p, c) {
    const g = new THREE.Group();
    const gm = std('#d8a830', 0.3, 0.9);
    const bm = std('#1e4a8a', 0.5, 0.2);
    box(g, 2.3, 0.3, 1.0, MAT.stone('#8a6a42'), 0, 0, 0);
    const base = box(g, 2.1, 0.6, 0.8, gm, 0, 0.3, 0);
    void base;
    for (let i = 0; i < 8; i++) box(g, 0.08, 0.6, 0.01, bm, -0.9 + i * 0.26, 0.3, 0.405);
    const lid = group(g, 0, 0.9, 0);
    const lb = box(lid, 2.1, 0.22, 0.8, gm, 0, 0, 0);
    void lb;
    // Gesicht und Arme
    const face = sph(lid, 0.2, gm, -0.75, 0.25, 0, 20);
    face.scale.set(1, 0.6, 1);
    const wig = sph(lid, 0.26, bm, -0.82, 0.22, 0, 20);
    wig.scale.set(1, 0.5, 1.15);
    for (let i = 0; i < 6; i++) box(lid, 0.06, 0.03, 0.7, i % 2 ? bm : gm, -0.4 + i * 0.12, 0.22, 0);
    // Gekreuzte Arme
    const a1 = box(lid, 0.6, 0.06, 0.08, gm, -0.25, 0.24, 0.1);
    a1.rotation.y = 0.5;
    const a2 = box(lid, 0.6, 0.06, 0.08, gm, -0.25, 0.24, -0.1);
    a2.rotation.y = -0.5;
    const set = animate(c, (v) => {
      lid.position.z = v * 0.9;
      lid.rotation.x = v * 0.15;
      lid.position.y = 0.9 - v * 0.2;
    }, 1);
    c.update(() => set(c.cond(p.open) ? 1 : 0));
    // Mumie innen
    const mum = box(g, 1.7, 0.1, 0.5, std('#c8b890', 0.95), 0, 0.82, 0);
    void mum;
    const o = new THREE.Group();
    o.add(g);
    g.position.z = 0.5;
    return o;
  },

  canopic(p, c) {
    const g = new THREE.Group();
    const sm = MAT.stone('#9a7a50');
    box(g, 2.0, 0.1, 0.4, sm, 0, 0, 0.2);
    box(g, 2.0, 0.1, 0.4, sm, 0, 0.8, 0.2);
    box(g, 2.0, 0.8, 0.02, MAT.black(), 0, 0.1, 0.01);
    for (const x of [-0.95, 0.95]) box(g, 0.1, 0.9, 0.4, sm, x, 0, 0.2);
    const heads = ['mensch', 'pavian', 'schakal', 'falke'];
    heads.forEach((h, i) => {
      const x = -0.68 + i * 0.45;
      lathe(g, [[0, 0], [0.09, 0], [0.13, 0.2], [0.1, 0.38], [0.07, 0.4]], std('#e8dcc0', 0.6), x, 0.1, 0.2, 16);
      const hd = group(g, x, 0.55, 0.2);
      const col = '#c8a878';
      if (h === 'mensch') {
        sph(hd, 0.08, std(col, 0.6), 0, 0, 0, 14);
        box(hd, 0.18, 0.15, 0.06, std('#2a4a8a', 0.6), 0, -0.1, -0.03);
      } else if (h === 'pavian') {
        sph(hd, 0.09, std('#8a7a6a', 0.7), 0, 0, 0, 14);
        sph(hd, 0.05, std('#6a5a4a', 0.7), 0, -0.03, 0.07, 10);
      } else if (h === 'schakal') {
        sph(hd, 0.075, std('#222', 0.6), 0, 0, 0, 14);
        const sn = cyl(hd, 0.02, 0.04, 0.12, std('#222', 0.6), 0, -0.02, 0.08, 8);
        sn.rotation.x = Math.PI / 2;
        for (const sx of [-0.04, 0.04]) {
          const e = cyl(hd, 0.0, 0.025, 0.1, std('#222', 0.6), sx, 0.05, 0, 6);
          void e;
        }
      } else {
        sph(hd, 0.08, std('#3a5a8a', 0.6), 0, 0, 0, 14);
        const bk = cyl(hd, 0.0, 0.03, 0.08, std('#e8b830', 0.4), 0, -0.02, 0.08, 8);
        bk.rotation.x = Math.PI / 2 + 0.5;
      }
    });
    // Himmelsrichtungen
    ['N', 'O', 'S', 'W'].forEach((d, i) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="60" height="60"><rect width="60" height="60" fill="#c9a878"/><text x="30" y="44" font-family="Georgia" font-size="40" font-weight="700" text-anchor="middle" fill="#2a1a0a">${d}</text></svg>`;
      plane(g, 0.08, 0.08, svgMat(svgTexture(svg, 64)), -0.68 + i * 0.45, 0.05, 0.402);
    });
    return g;
  },

  mirrorrig(p, c) {
    const g = new THREE.Group();
    const sm = MAT.stone('#9a7a50');
    box(g, 1.6, 0.25, 1.0, sm, 0, 0, 0.5);
    const gm = MAT.gold();
    const mirrors = [];
    const pos = [[-0.5, 0.25], [0, 0.5], [0.5, 0.25], [-0.25, 0.8], [0.35, 0.8]];
    pos.forEach(([x, z], i) => {
      cyl(g, 0.015, 0.015, 0.5, gm, x, 0.25, z, 8);
      const mm = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), std('#e8eef2', 0.05, 1));
      mm.position.set(x, 0.85, z);
      mm.rotation.y = i * 0.7;
      g.add(mm);
      torus(g, 0.12, 0.012, gm, x, 0.85, z, 24).rotation.y = i * 0.7;
      mirrors.push(mm);
    });
    const beamMat = new THREE.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    const beams = group(g, 0, 0, 0);
    const pts = [[-0.5, 0.25], [0, 0.5], [0.5, 0.25], [0.35, 0.8], [-0.25, 0.8]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i];
      const [x2, z2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const b = cyl(beams, 0.012, 0.012, len, beamMat, (x1 + x2) / 2, 0.85, (z1 + z2) / 2, 6);
      b.rotation.z = Math.PI / 2;
      b.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      b.position.set((x1 + x2) / 2, 0.85, (z1 + z2) / 2);
    }
    const up = cyl(beams, 0.015, 0.015, 3.2, beamMat, -0.5, 0.85, 0.25, 6);
    void up;
    c.update(() => {
      mirrors[1].visible = c.cond(p.full);
      beams.visible = c.cond(p.beam);
    });
    return g;
  },

  treasure() {
    const g = new THREE.Group();
    const gm = MAT.gold();
    for (let i = 0; i < 30; i++) {
      const cn = cyl(g, 0.04, 0.04, 0.01, gm, (Math.random() - 0.5) * 0.8, Math.random() * 0.15, Math.random() * 0.5, 12);
      cn.rotation.set(Math.random(), Math.random(), Math.random());
    }
    lathe(g, [[0, 0], [0.1, 0], [0.15, 0.2], [0.08, 0.4], [0.1, 0.45]], gm, -0.4, 0, 0.1, 20);
    lathe(g, [[0, 0], [0.08, 0], [0.12, 0.15], [0.06, 0.3]], std('#2a6a7a', 0.4, 0.3), 0.4, 0, 0.15, 20);
    box(g, 0.5, 0.3, 0.3, MAT.wood('#6a4a1a'), 0.1, 0, -0.05);
    return g;
  },

  lightshaft(p, c) {
    const g = new THREE.Group();
    const x = p.x || 0;
    const z = p.z || 0;
    box(g, 0.6, 0.02, 0.6, MAT.emissive('#fff8d8', 2), x, -0.03, z);
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.55, c.H, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    cone.position.set(x, -c.H / 2, z);
    g.add(cone);
    c.update(() => (cone.material.opacity = c.cond(p.on) ? 0.16 : 0.07));
    g.userData.noShadowCast = true;
    return g;
  },
};

export { std, MAT, box, cyl, sph, plane, lathe, torus, group, gear, flame, lampLight, animate, frameAround, svgMat, condOrBool };
