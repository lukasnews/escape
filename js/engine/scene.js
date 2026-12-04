import * as THREE from 'three';
import { RoomEnvironment } from '../../vendor/three/RoomEnvironment.js';
import { PROPS } from './props.js';
import { roughenPlane } from './organic.js';
import './props2.js';
import { wallTexture, floorTexture, glowTexture, setAnisotropy } from './textures.js';
import { check } from './logic.js';
import { clockFace } from '../content/art.js';

const FACE12 = clockFace(12, 0, { size: 512 });

// Richtungen der vier Wände (0 = vorne/Norden, dann im Uhrzeigersinn)
const DIRS = [new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)];
const RIGHTS = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1)];

const PASS_THROUGH = new Set(['vines', 'cobweb', 'moths', 'steam', 'birdsky', 'jellyfish', 'stalactites', 'incense', 'net']);

export class Scene3D {
  constructor(canvas, { quality = 'high' } = {}) {
    this.canvas = canvas;
    this.quality = quality;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.applyQuality();
    setAnisotropy(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.05, 60);
    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.raycaster = new THREE.Raycaster();
    this.timer = new THREE.Timer();
    this.elapsed = 0;
    this.yaw = 0;
    this.targetYaw = 0;
    this.wall = 0;
    this.mouse = new THREE.Vector2(0, 0);
    this.parallax = new THREE.Vector2(0, 0);
    this.zoom = 0;
    this.hovered = null;
    this.hotspots = false;
    this.paused = false;
    this.onFrame = null;
    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  applyQuality() {
    const dpr = window.devicePixelRatio || 1;
    this.renderer.setPixelRatio(this.quality === 'low' ? Math.min(dpr, 1) : Math.min(dpr, 2));
    this.renderer.shadowMap.enabled = this.quality !== 'low';
  }

  setQuality(q) {
    this.quality = q;
    this.applyQuality();
    this.resize();
    if (this.room) this.loadRoom(this.room, this.state);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.fitFov();
    this.camera.updateProjectionMatrix();
  }

  fitFov() {
    if (!this.room) return;
    const [W, D] = this.room.env.size;
    const wallW = Math.max(W, D);
    const dist = Math.max(W, D) / 2 + this.back;
    // Horizontales Sichtfeld so wählen, dass die Wand fast ganz sichtbar ist
    const portrait = this.camera.aspect < 1;
    const hfov = 2 * Math.atan((wallW * 0.5 * (portrait ? 0.82 : 1.1)) / dist);
    let vfov = 2 * Math.atan(Math.tan(hfov / 2) / this.camera.aspect);
    vfov = THREE.MathUtils.clamp(vfov, THREE.MathUtils.degToRad(42), THREE.MathUtils.degToRad(portrait ? 104 : 78));
    this.camera.fov = THREE.MathUtils.radToDeg(vfov);
  }

  dispose() {
    if (!this.root) return;
    this.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) m.dispose();
      }
    });
    this.scene.remove(this.root);
    this.root = null;
  }

  loadRoom(room, state) {
    this.dispose();
    this.room = room;
    this.state = state;
    const env = room.env;
    const [W, D, H] = env.size;
    this.W = W;
    this.D = D;
    this.H = H;
    this.back = Math.min(1.5, D / 2 - 0.6);
    this.fitFov();
    this.camera.updateProjectionMatrix();
    const root = new THREE.Group();
    this.root = root;
    this.scene.add(root);
    this.scene.background = new THREE.Color(env.fog || '#000');
    this.scene.fog = new THREE.FogExp2(env.fog || '#000', 0.028);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.22;
    this.renderer.toneMappingExposure = env.exposure || 1;
    this.ticks = [];
    this.updates = [];
    this.objects = new Map(); // id -> group
    this.allObjects = [];

    // --- Raumhülle ---
    const wt = {};
    const wallMat = (len) => {
      if (!wt[len]) {
        const { map, bump } = wallTexture(env.wall, len, H);
        wt[len] = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.5, roughness: 0.88, metalness: env.wall.type === 'metal' || env.wall.type === 'panels' ? 0.25 : 0 });
        if (['forest', 'desert', 'mountains'].includes(env.wall.type)) Object.assign(wt[len], { bumpScale: 0, emissive: new THREE.Color('#ffffff'), emissiveMap: map, emissiveIntensity: env.wall.glow ?? 0.35 });
      }
      return wt[len];
    };
    for (let i = 0; i < 4; i++) {
      const len = i % 2 ? D : W;
      const dist = i % 2 ? W / 2 : D / 2;
      const rough = env.rough || 0;
      const m = new THREE.Mesh(rough ? new THREE.PlaneGeometry(len, H, Math.ceil(len * 10), Math.ceil(H * 10)) : new THREE.PlaneGeometry(len, H), wallMat(len));
      if (rough) roughenPlane(m, rough, 1.4, i + 1);
      m.position.copy(DIRS[i]).multiplyScalar(dist);
      m.position.y = H / 2;
      m.rotation.y = -i * (Math.PI / 2);
      m.receiveShadow = true;
      root.add(m);
    }
    if (env.trim) {
      const tm = new THREE.MeshStandardMaterial({ color: env.trim === true ? '#2a1a10' : env.trim, roughness: 0.5 });
      for (let i = 0; i < 4; i++) {
        const len = i % 2 ? D : W;
        const dist = i % 2 ? W / 2 : D / 2;
        for (const [hh, dd, yy] of [[0.12, 0.03, 0.06], [0.14, 0.08, H - 0.07], [0.03, 0.1, H - 0.16]]) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(len, hh, dd), tm);
          b.position.copy(DIRS[i]).multiplyScalar(dist - dd / 2);
          b.position.y = yy;
          b.rotation.y = -i * (Math.PI / 2);
          b.receiveShadow = true;
          root.add(b);
        }
      }
    }
    const ft = floorTexture(env.floor, W, D);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: ft.map, bumpMap: ft.bump, bumpScale: 1.2, roughness: env.floor.type === 'parquet' ? 0.45 : 0.8, metalness: env.floor.type === 'grating' ? 0.4 : 0 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);
    const ct = floorTexture(env.ceiling, W, D);
    if (env.ceiling.type === 'dome') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(W, D) * 0.72, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ map: ct.map, side: THREE.BackSide, roughness: 1, emissive: '#ffffff', emissiveMap: ct.map, emissiveIntensity: 0.35 })
      );
      ct.map.repeat.set(3, 2);
      dome.position.y = H - 0.01;
      dome.scale.y = 0.55;
      root.add(dome);
      // Kranz
      const ring = new THREE.Mesh(new THREE.BoxGeometry(W, 0.25, D), new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.6 }));
      ring.position.y = H;
      ring.scale.set(1, 1, 1);
      void ring;
    } else {
      const rough = env.rough || 0;
      const ceil = new THREE.Mesh(rough ? new THREE.PlaneGeometry(W, D, Math.ceil(W * 8), Math.ceil(D * 8)) : new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: ct.map, bumpMap: ct.bump, bumpScale: 1, roughness: 0.95, emissive: env.ceiling.type === 'stars' ? '#ffffff' : '#000000', emissiveMap: env.ceiling.type === 'stars' ? ct.map : null, emissiveIntensity: 0.12 }));
      if (rough) roughenPlane(ceil, rough * 1.8, 1.1, 9);
      ceil.rotation.x = Math.PI / 2;
      ceil.position.y = H;
      root.add(ceil);
    }

    // --- Licht ---
    const amb = env.ambient ?? 0.3;
    this.hemi = new THREE.HemisphereLight('#fff1dc', '#2a2018', amb * 1.6);
    root.add(this.hemi);
    this.envLights = [];
    let shadowUsed = false;
    for (const l of env.lights || []) {
      const L = new THREE.PointLight(l.color, l.intensity * 1.4, (l.dist || 10) * 1.4, 1.2);
      L.position.set(...l.pos);
      if (l.shadow && this.quality !== 'low' && (!shadowUsed || l.when)) {
        L.castShadow = true;
        L.shadow.mapSize.set(this.quality === 'high' ? 1024 : 512, this.quality === 'high' ? 1024 : 512);
        L.shadow.bias = -0.002;
        L.shadow.normalBias = 0.02;
        L.shadow.radius = 4;
        shadowUsed = true;
      }
      L.userData.base = l.intensity * 1.4;
      L.userData.when = l.when;
      root.add(L);
      this.envLights.push(L);
    }

    // --- Props ---
    const self = this;
    const ctx = {
      W,
      D,
      H,
      lights: [],
      first: true,
      faceSvg12: FACE12,
      cond: (c) => check(c, self.state),
      viewSvg: (id) => {
        const v = room.views[id];
        if (!v) throw new Error('Ansicht fehlt: ' + id);
        return v.svg;
      },
      tick: (fn) => self.ticks.push(fn),
      update: (fn) => self.updates.push(fn),
    };
    for (const o of room.objects) {
      const builder = PROPS[o.prop];
      if (!builder) {
        console.warn('Unbekannter Prop', o.prop);
        continue;
      }
      const p = { ...(o.p || {}) };
      if (o.prop === 'pipes' && p.vertical) p._y = o.at.y || 0;
      let g;
      try {
        g = builder(p, ctx);
      } catch (e) {
        console.error('Fehler beim Bauen von', o.prop, e);
        continue;
      }
      this.place(g, o.at);
      if (!o.id && PASS_THROUGH.has(o.prop)) g.traverse((m) => (m.userData.noPick = true));
      g.traverse((m) => {
        if (m.isMesh) {
          m.castShadow = !g.userData.noShadowCast && !(o.at && o.at.ceiling) && !(m.material && m.material.transparent);
          m.receiveShadow = true;
        }
      });
      g.userData.def = o;
      root.add(g);
      this.allObjects.push(g);
      if (o.id) {
        g.userData.objId = o.id;
        this.objects.set(o.id, g);
        if (o.rules) this.prepareHighlight(g);
      }
    }
    // Prop-Lichter in schwacher Qualität reduzieren
    if (this.quality === 'low') ctx.lights.forEach((L, i) => i > 3 && (L.visible = false));

    // --- Partikel ---
    if (env.particles === 'dust' && this.quality !== 'low') this.addDust(root, W, D, H, '#ffe8c0');
    if (env.particles === 'snow' && this.quality !== 'low') this.addDust(root, W, D, H, '#cfe6ff', 0.5);
    if (env.particles === 'spores' && this.quality !== 'low') this.addDust(root, W, D, H, '#80f0ff', 0.6);
    if (env.particles === 'stars' && this.quality !== 'low') this.addDust(root, W, D, H, '#b0c0ff', 0.6);

    // Hotspot-Marker
    this.markers = new THREE.Group();
    root.add(this.markers);
    for (const [, g] of this.objects) {
      if (!g.userData.def.rules) continue;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffd36a', transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.scale.set(0.22, 0.22, 1);
      sp.userData.target = g;
      sp.userData.noPick = true;
      this.markers.add(sp);
    }
    this.markers.visible = this.hotspots;

    ctx.first = true;
    this.ctx = ctx;
    this.refresh();
    ctx.first = false;
    this.setWall(0, true);
    this.timer.update();
  }

  place(g, at) {
    const { W, D, H } = this;
    if (at.ceiling) {
      g.position.set(at.x || 0, H, at.z || 0);
      return;
    }
    if (at.floor) {
      g.position.set(at.x || 0, 0, at.z || 0);
      return;
    }
    const i = at.wall;
    const dist = i % 2 ? W / 2 : D / 2;
    const pos = DIRS[i].clone().multiplyScalar(dist - (at.z || 0)).add(RIGHTS[i].clone().multiplyScalar(at.x || 0));
    pos.y = at.y || 0;
    g.position.copy(pos);
    g.rotation.y = -i * (Math.PI / 2);
  }

  prepareHighlight(g) {
    const mats = new Set();
    g.traverse((m) => {
      if (m.isMesh && m.material && m.material.isMeshStandardMaterial) mats.add(m.material);
    });
    g.userData.hl = [...mats].map((m) => ({ m, e: m.emissive.clone(), i: m.emissiveIntensity }));
  }

  setHighlight(g, on) {
    if (!g || !g.userData.hl) return;
    for (const { m, e, i } of g.userData.hl) {
      if (on) {
        m.emissive.copy(e).add(new THREE.Color(0.16, 0.11, 0.04));
        m.emissiveIntensity = Math.max(i, 1);
      } else {
        m.emissive.copy(e);
        m.emissiveIntensity = i;
      }
    }
  }

  addDust(root, W, D, H, color, size = 1) {
    const n = 260;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * W * 0.95;
      pos[i * 3 + 1] = Math.random() * H;
      pos[i * 3 + 2] = (Math.random() - 0.5) * D * 0.95;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: 0.025 * size, map: glowTexture(), color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    const pts = new THREE.Points(geo, mat);
    pts.userData.noPick = true;
    root.add(pts);
    this.ticks.push((t, dt) => {
      const a = geo.attributes.position.array;
      for (let i = 0; i < n; i++) {
        a[i * 3] += Math.sin(t * 0.3 + i) * dt * 0.02;
        a[i * 3 + 1] += (Math.sin(t * 0.2 + i * 1.7) * 0.5 - 0.1) * dt * 0.03;
        if (a[i * 3 + 1] < 0) a[i * 3 + 1] = H;
        a[i * 3 + 2] += Math.cos(t * 0.25 + i) * dt * 0.02;
      }
      geo.attributes.position.needsUpdate = true;
    });
  }

  // Zustand hat sich geändert → Sichtbarkeit, Lichter, Props aktualisieren
  refresh() {
    if (!this.room) return;
    for (const g of this.allObjects) {
      const o = g.userData.def;
      g.visible = check(o.show, this.state);
    }
    for (const L of this.envLights) {
      const on = !L.userData.when || check(L.userData.when, this.state);
      L.userData.on = on;
      L.intensity = on ? L.userData.base : 0;
    }
    for (const fn of this.updates) fn(this.state);
    if (this.hovered && !this.hovered.visible) {
      this.setHighlight(this.hovered, false);
      this.hovered = null;
    }
  }

  setWall(i, instant = false) {
    this.wall = ((i % 4) + 4) % 4;
    // kürzeste Drehung
    let t = -i * (Math.PI / 2);
    while (t - this.yaw > Math.PI) t -= Math.PI * 2;
    while (t - this.yaw < -Math.PI) t += Math.PI * 2;
    this.targetYaw = t;
    if (instant) {
      this.yaw = t;
      this.updateCamera();
    }
  }

  updateCamera() {
    const yaw = this.yaw - this.parallax.x * 0.06;
    const pitch = this.parallax.y * 0.04 - 0.06;
    const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const sw = this.room && this.room.env.sway && !this.noSway ? this.room.env.sway : 0;
    const t = this.elapsed || 0;
    this.camera.position.set(-dir.x * this.back, 1.6 + Math.sin(t * 0.9) * sw * 2, -dir.z * this.back);
    this.camera.rotation.set(pitch + Math.sin(t * 0.45 + 1) * sw * 0.4, yaw, Math.sin(t * 0.6) * sw, 'YXZ');
    this.camera.updateMatrixWorld();
  }

  turn(d) {
    this.setWall(this.wall + d);
  }

  setPointer(nx, ny) {
    this.mouse.set(nx, ny);
  }

  // Objekt unter dem Mauszeiger (normalisierte Koordinaten -1..1)
  pick(nx, ny) {
    if (!this.root) return null;
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const hits = this.raycaster.intersectObject(this.root, true);
    for (const h of hits) {
      const o = h.object;
      if (o.userData.noPick || o.isSprite || o.isPoints || o.isLight) continue;
      if (o.material && (o.material.blending === THREE.AdditiveBlending || (o.material.transparent && o.material.opacity < 0.2))) continue;
      // sichtbar?
      let a = o;
      let visible = true;
      let target = null;
      while (a) {
        if (!a.visible) visible = false;
        if (!target && a.userData.objId && a.userData.def.rules) target = a;
        a = a.parent;
      }
      if (!visible) continue;
      return target;
    }
    return null;
  }

  hover(nx, ny) {
    const g = nx === null ? null : this.pick(nx, ny);
    if (g !== this.hovered) {
      this.setHighlight(this.hovered, false);
      this.hovered = g;
      this.setHighlight(g, true);
    }
    return g;
  }

  setHotspots(on) {
    this.hotspots = on;
    if (this.markers) this.markers.visible = on;
  }

  // Bildschirmposition eines Objekts (für Tests)
  screenPos(id) {
    const g = this.objects.get(id);
    if (!g) return null;
    const box = new THREE.Box3().setFromObject(g);
    const c = box.getCenter(new THREE.Vector3());
    c.project(this.camera);
    return { x: c.x, y: c.y, z: c.z };
  }

  screenRect(id) {
    const g = this.objects.get(id);
    if (!g) return null;
    const box = new THREE.Box3().setFromObject(g);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(this.camera);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    return { x0: Math.max(-1, x0), x1: Math.min(1, x1), y0: Math.max(-1, y0), y1: Math.min(1, y1) };
  }

  wallOf(id) {
    const o = this.room.objects.find((x) => x.id === id);
    return o && o.at && typeof o.at.wall === 'number' ? o.at.wall : null;
  }

  frame() {
    this.timer.update();
    const dt = Math.min(0.1, this.timer.getDelta());
    this.elapsed += dt;
    const t = this.elapsed;
    if (!this.room) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 6);
    this.parallax.lerp(this.mouse, Math.min(1, dt * 3));
    this.updateCamera();
    for (const fn of this.ticks) fn(t, dt);
    if (this.markers && this.markers.visible) {
      const s = 0.18 + Math.sin(t * 4) * 0.04;
      for (const sp of this.markers.children) {
        const g = sp.userData.target;
        sp.visible = g.visible;
        if (!g.visible) continue;
        const box = new THREE.Box3().setFromObject(g);
        box.getCenter(sp.position);
        sp.scale.set(s, s, 1);
      }
    }
    if (!this.paused) this.renderer.render(this.scene, this.camera);
    if (this.onFrame) this.onFrame(t, dt);
  }
}
