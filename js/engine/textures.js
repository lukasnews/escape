import * as THREE from 'three';

// Prozedurale Texturen auf Canvas-Basis
let maxAniso = 4;
export function setAnisotropy(a) {
  maxAniso = a;
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTex(c, { repeat = [1, 1], srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = maxAniso;
  return t;
}

// Pseudo-Zufall mit Seed
function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const hex = (c) => new THREE.Color(c);
function shade(col, f) {
  const c = hex(col);
  if (f > 0) c.lerp(new THREE.Color(1, 1, 1), f);
  else c.lerp(new THREE.Color(0, 0, 0), -f);
  return '#' + c.getHexString();
}

function speckle(ctx, w, h, n, r, alpha, rand, light = false) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = light ? `rgba(255,255,255,${alpha * rand()})` : `rgba(0,0,0,${alpha * rand()})`;
    ctx.fillRect(rand() * w, rand() * h, r * rand() + 0.5, r * rand() + 0.5);
  }
}

function grain(ctx, x, y, w, h, base, rand, vertical = false, density = 1) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const lines = Math.floor((vertical ? w : h) * 0.6 * density);
  for (let i = 0; i < lines; i++) {
    const a = 0.04 + rand() * 0.1;
    ctx.strokeStyle = rand() > 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,220,180,${a * 0.6})`;
    ctx.lineWidth = 0.5 + rand() * 1.5;
    ctx.beginPath();
    if (vertical) {
      const px = x + rand() * w;
      ctx.moveTo(px, y);
      ctx.bezierCurveTo(px + (rand() - 0.5) * 6, y + h * 0.3, px + (rand() - 0.5) * 6, y + h * 0.7, px + (rand() - 0.5) * 4, y + h);
    } else {
      const py = y + rand() * h;
      ctx.moveTo(x, py);
      ctx.bezierCurveTo(x + w * 0.3, py + (rand() - 0.5) * 6, x + w * 0.7, py + (rand() - 0.5) * 6, x + w, py + (rand() - 0.5) * 4);
    }
    ctx.stroke();
  }
  // Astlöcher
  if (rand() > 0.6) {
    const kx = x + rand() * w;
    const ky = y + rand() * h;
    const g = ctx.createRadialGradient(kx, ky, 0, kx, ky, 6 + rand() * 8);
    g.addColorStop(0, 'rgba(40,20,5,0.5)');
    g.addColorStop(1, 'rgba(40,20,5,0)');
    ctx.fillStyle = g;
    ctx.fillRect(kx - 20, ky - 20, 40, 40);
  }
}

// ---------------------------------------------------------------------------
// Wandtexturen: liefern eine Textur für eine ganze Wand (Breite w, Höhe h in Metern)
// ---------------------------------------------------------------------------
export function wallTexture(spec, wM, hM) {
  const ppm = 200; // Pixel pro Meter
  const W = Math.min(2048, Math.round(wM * ppm));
  const H = Math.min(1024, Math.round(hM * ppm));
  const sx = W / wM;
  const sy = H / hM;
  const [c, ctx] = canvas(W, H);
  const [b, bctx] = canvas(W, H); // Bump
  const rand = rng(42);
  const base = spec.base;
  const acc = spec.accent || shade(base, -0.2);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);

  switch (spec.type) {
    case 'wallpaper': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      // Damast-Muster
      const tw = 0.3 * sx;
      const th = 0.44 * sy;
      const motif = (ox, cy) => {
        ctx.beginPath();
        ctx.moveTo(ox, cy - th * 0.4);
        ctx.bezierCurveTo(ox + tw * 0.3, cy - th * 0.2, ox + tw * 0.2, cy + th * 0.12, ox, cy + th * 0.34);
        ctx.bezierCurveTo(ox - tw * 0.2, cy + th * 0.12, ox - tw * 0.3, cy - th * 0.2, ox, cy - th * 0.4);
        ctx.fill();
        ctx.stroke();
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(ox, cy + th * 0.1);
          ctx.bezierCurveTo(ox + d * tw * 0.42, cy + th * 0.05, ox + d * tw * 0.45, cy - th * 0.28, ox + d * tw * 0.26, cy - th * 0.3);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ox + d * tw * 0.26, cy - th * 0.3, tw * 0.035, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(ox, cy - th * 0.02, tw * 0.07, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fill();
        ctx.fillStyle = acc;
      };
      ctx.fillStyle = acc;
      ctx.strokeStyle = acc;
      ctx.lineWidth = Math.max(2, tw * 0.025);
      ctx.globalAlpha = 0.42;
      for (let y = -th, row = 0; y < H + th; y += th, row++) {
        for (let x = -tw; x < W + tw; x += tw) {
          motif(x + (row % 2 ? tw / 2 : 0), y + th / 2);
        }
      }
      ctx.globalAlpha = 1;
      // vertikale Streifen
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      for (let x = 0; x < W; x += tw / 2) ctx.fillRect(x, 0, 2, H);
      speckle(ctx, W, H, 6000, 2, 0.08, rand);
      // Altersflecken
      for (let i = 0; i < 18; i++) {
        const x = rand() * W;
        const y = rand() * H;
        const r = 30 + rand() * 120;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(30,15,5,0.12)');
        g.addColorStop(1, 'rgba(30,15,5,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      if (spec.wainscot) {
        const wh = 0.95 * sy;
        const y0 = H - wh;
        for (let x = 0; x < W; x += 0.12 * sx) grain(ctx, x, y0, 0.12 * sx, wh, spec.wainscot, rand, true, 0.3);
        ctx.fillStyle = spec.wainscot;
        ctx.globalAlpha = 0.7;
        ctx.fillRect(0, y0, W, wh);
        ctx.globalAlpha = 1;
        for (let x = 0; x < W; x += 0.12 * sx) grain(ctx, x, y0, 0.12 * sx, wh, 'rgba(0,0,0,0)', rand, true, 0.4);
        // Paneele
        const pw = 0.8 * sx;
        for (let x = 0.1 * sx; x < W - 0.2 * sx; x += pw) {
          ctx.strokeStyle = 'rgba(0,0,0,0.45)';
          ctx.lineWidth = 4;
          ctx.strokeRect(x + 10, y0 + 0.12 * sy, pw - 20, wh - 0.28 * sy);
          ctx.strokeStyle = 'rgba(255,220,170,0.12)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 14, y0 + 0.12 * sy + 4, pw - 28, wh - 0.28 * sy - 8);
          bctx.strokeStyle = '#404040';
          bctx.lineWidth = 6;
          bctx.strokeRect(x + 10, y0 + 0.12 * sy, pw - 20, wh - 0.28 * sy);
        }
        // Leiste
        ctx.fillStyle = shade(spec.wainscot, -0.3);
        ctx.fillRect(0, y0 - 0.05 * sy, W, 0.06 * sy);
        ctx.fillStyle = 'rgba(255,220,170,0.2)';
        ctx.fillRect(0, y0 - 0.05 * sy, W, 3);
        bctx.fillStyle = '#c0c0c0';
        bctx.fillRect(0, y0 - 0.05 * sy, W, 0.06 * sy);
        // Fußleiste
        ctx.fillStyle = shade(spec.wainscot, -0.4);
        ctx.fillRect(0, H - 0.12 * sy, W, 0.12 * sy);
      }
      // Stuckleiste oben
      ctx.fillStyle = 'rgba(240,230,210,0.85)';
      ctx.fillRect(0, 0, W, 0.08 * sy);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, 0.08 * sy, W, 4);
      break;
    }
    case 'wood': {
      for (let x = 0; x < W; x += 0.18 * sx) {
        grain(ctx, x, 0, 0.18 * sx, H, shade(base, (rand() - 0.5) * 0.09), rand, true, 0.6);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(x, 0, 3, H);
        bctx.fillStyle = '#303030';
        bctx.fillRect(x, 0, 4, H);
      }
      // waagrechte Leisten
      for (const yy of [0.9, hM - 0.12]) {
        ctx.fillStyle = shade(base, -0.35);
        ctx.fillRect(0, H - yy * sy, W, 0.07 * sy);
        bctx.fillStyle = '#d0d0d0';
        bctx.fillRect(0, H - yy * sy, W, 0.07 * sy);
      }
      break;
    }
    case 'brick': {
      ctx.fillStyle = '#5a4a40';
      ctx.fillRect(0, 0, W, H);
      const bw = 0.24 * sx;
      const bh = 0.075 * sy;
      bctx.fillStyle = '#404040';
      bctx.fillRect(0, 0, W, H);
      for (let y = 0, row = 0; y < H; y += bh, row++) {
        for (let x = row % 2 ? -bw / 2 : 0; x < W; x += bw) {
          ctx.fillStyle = shade(base, (rand() - 0.5) * 0.35);
          ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
          bctx.fillStyle = '#a0a0a0';
          bctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        }
      }
      speckle(ctx, W, H, 20000, 2, 0.15, rand);
      // Putzreste
      for (let i = 0; i < 10; i++) {
        ctx.globalAlpha = 0.05 + rand() * 0.07;
        ctx.fillStyle = rand() > 0.5 ? '#d8cfc0' : '#1a1210';
        ctx.beginPath();
        ctx.ellipse(rand() * W, rand() * H, 80 + rand() * 160, 40 + rand() * 80, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'panels':
    case 'metal': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      const pw = (spec.type === 'metal' ? 1.0 : 1.2) * sx;
      const ph = (spec.type === 'metal' ? 0.75 : hM / 3) * sy;
      for (let y = 0; y < H; y += ph) {
        for (let x = 0; x < W; x += pw) {
          const g = ctx.createLinearGradient(x, y, x + pw, y + ph);
          g.addColorStop(0, shade(base, 0.08 + (rand() - 0.5) * 0.06));
          g.addColorStop(1, shade(base, -0.1 + (rand() - 0.5) * 0.06));
          ctx.fillStyle = g;
          ctx.fillRect(x + 3, y + 3, pw - 6, ph - 6);
          ctx.strokeStyle = 'rgba(0,0,0,0.55)';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
          bctx.strokeStyle = '#202020';
          bctx.lineWidth = 6;
          bctx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
          // Nieten
          ctx.fillStyle = shade(base, -0.3);
          for (const [rx, ry] of [[12, 12], [pw - 12, 12], [12, ph - 12], [pw - 12, ph - 12]]) {
            ctx.beginPath();
            ctx.arc(x + rx, y + ry, 4, 0, Math.PI * 2);
            ctx.fill();
            bctx.fillStyle = '#ffffff';
            bctx.beginPath();
            bctx.arc(x + rx, y + ry, 4, 0, Math.PI * 2);
            bctx.fill();
          }
          if (spec.type === 'panels' && rand() > 0.7) {
            // Lüftungsschlitze
            ctx.fillStyle = 'rgba(0,0,0,0.4)';
            for (let k = 0; k < 6; k++) ctx.fillRect(x + pw * 0.3, y + ph * 0.3 + k * 10, pw * 0.4, 4);
          }
        }
      }
      speckle(ctx, W, H, 8000, 2, 0.12, rand);
      // Schmutzspuren
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = `rgba(40,30,20,${0.05 + rand() * 0.08})`;
        const x = rand() * W;
        ctx.fillRect(x, rand() * H, 2 + rand() * 4, 30 + rand() * 120);
      }
      // Warnstreifen unten
      if (spec.type === 'metal') {
        const yy = H - 0.18 * sy;
        for (let x = -40; x < W; x += 40) {
          ctx.fillStyle = '#d8b020';
          ctx.beginPath();
          ctx.moveTo(x, yy);
          ctx.lineTo(x + 20, yy);
          ctx.lineTo(x + 40, H);
          ctx.lineTo(x + 20, H);
          ctx.fill();
        }
      }
      break;
    }
    case 'tiles': {
      ctx.fillStyle = '#9aa4a4';
      ctx.fillRect(0, 0, W, H);
      const t = 0.2 * sx;
      bctx.fillStyle = '#303030';
      bctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += t) for (let x = 0; x < W; x += t) {
        ctx.fillStyle = shade(base, (rand() - 0.5) * 0.06);
        ctx.fillRect(x + 2, y + 2, t - 4, t - 4);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(x + 3, y + 3, t - 8, 3);
        bctx.fillStyle = '#a0a0a0';
        bctx.fillRect(x + 2, y + 2, t - 4, t - 4);
      }
      break;
    }
    case 'cave': {
      // Natürlicher Fels: Flecken, Schichtbänder, Risse – keine Quader
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) {
        const x = rand() * W, y = rand() * H, r = (0.15 + rand() * 0.6) * Math.min(sx, sy);
        const s0 = (rand() - 0.5) * 0.3;
        for (const [c2, col] of [[ctx, shade(base, s0)], [bctx, s0 > 0 ? 'rgba(220,220,220,' : 'rgba(40,40,40,']]) {
          const g = c2.createRadialGradient(x, y, 0, x, y, r);
          if (c2 === ctx) { g.addColorStop(0, col); g.addColorStop(1, col + '00'); }
          else { g.addColorStop(0, col + '0.5)'); g.addColorStop(1, col + '0)'); }
          c2.fillStyle = g;
          c2.beginPath();
          c2.ellipse(x, y, r * (1 + rand()), r, rand() * 0.6 - 0.3, 0, Math.PI * 2);
          c2.fill();
        }
      }
      // Schichtbänder
      for (let i = 0; i < 9; i++) {
        let y = rand() * H;
        ctx.strokeStyle = `rgba(${rand() > 0.5 ? '255,240,220' : '0,0,0'},${0.05 + rand() * 0.08})`;
        ctx.lineWidth = 4 + rand() * 18;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= W; x += 40) {
          y += (rand() - 0.5) * 14;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      speckle(ctx, W, H, 50000, 2.5, 0.16, rand);
      speckle(ctx, W, H, 12000, 2, 0.12, rand, true);
      speckle(bctx, W, H, 40000, 3, 0.35, rand);
      ctx.strokeStyle = 'rgba(10,8,12,0.3)';
      bctx.strokeStyle = 'rgba(0,0,0,0.6)';
      for (let i = 0; i < 12; i++) {
        const lw = 1 + rand() * 2.5;
        let x = rand() * W;
        let y = rand() * H;
        const pts = [[x, y]];
        for (let k = 0; k < 8; k++) {
          x += (rand() - 0.5) * 70;
          y += (rand() - 0.3) * 50;
          pts.push([x, y]);
        }
        for (const c2 of [ctx, bctx]) {
          c2.lineWidth = lw;
          c2.beginPath();
          pts.forEach(([px, py], k) => (k ? c2.lineTo(px, py) : c2.moveTo(px, py)));
          c2.stroke();
        }
      }
      break;
    }
    case 'sandstone':
    case 'painted': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      const bw = 0.9 * sx;
      const bh = 0.45 * sy;
      bctx.fillStyle = '#404040';
      bctx.fillRect(0, 0, W, H);
      for (let y = 0, row = 0; y < H; y += bh, row++) {
        for (let x = row % 2 ? -bw * 0.4 : 0; x < W; x += bw) {
          const g = ctx.createLinearGradient(x, y, x, y + bh);
          const s0 = (rand() - 0.5) * 0.12;
          g.addColorStop(0, shade(base, s0 + 0.05));
          g.addColorStop(1, shade(base, s0 - 0.08));
          ctx.fillStyle = g;
          ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
          bctx.fillStyle = `rgb(${150 + rand() * 40},${150 + rand() * 40},${150 + rand() * 40})`;
          bctx.fillRect(x + 4, y + 4, bw - 8, bh - 8);
        }
      }
      speckle(ctx, W, H, 40000, 2.5, 0.14, rand);
      speckle(ctx, W, H, 8000, 2, 0.1, rand, true);
      speckle(bctx, W, H, 30000, 3, 0.3, rand);
      // Risse
      ctx.strokeStyle = 'rgba(40,25,10,0.35)';
      for (let i = 0; i < 14; i++) {
        ctx.lineWidth = 1 + rand() * 1.5;
        ctx.beginPath();
        let x = rand() * W;
        let y = rand() * H;
        ctx.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (rand() - 0.5) * 60;
          y += rand() * 40;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      if (spec.type === 'painted') {
        // Farbige Bänder mit Ornamenten
        const band = (yy, hh, col) => {
          ctx.fillStyle = col;
          ctx.fillRect(0, yy, W, hh);
          ctx.fillStyle = '#e3b341';
          for (let x = 0; x < W; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, yy + hh / 2);
            ctx.lineTo(x + 10, yy + 4);
            ctx.lineTo(x + 20, yy + hh / 2);
            ctx.lineTo(x + 10, yy + hh - 4);
            ctx.fill();
          }
        };
        band(0.25 * sy, 0.12 * sy, acc);
        band(H - 0.5 * sy, 0.1 * sy, '#7a2a1a');
        // Sterne
      }
      break;
    }
    case 'forest':
    case 'mountains':
    case 'desert': {
      // Außenkulisse: Himmel mit Sternen, gestaffelte Silhouetten, Bodennebel
      const desert = spec.type === 'desert';
      const mount = spec.type === 'mountains';
      const sky = spec.sky || (desert ? '#2a3a6a' : '#0c1628');
      const hor = spec.horizon || (desert ? '#e09060' : '#2a3a40');
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, shade(sky, -0.2));
      g.addColorStop(0.55, sky);
      g.addColorStop(0.85, hor);
      g.addColorStop(1, base);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      if (spec.stars !== false) {
        for (let i = 0; i < W * 0.12; i++) {
          ctx.fillStyle = `rgba(255,250,230,${0.3 + rand() * 0.7})`;
          const r = rand() < 0.08 ? 1.8 : 0.9;
          ctx.beginPath();
          ctx.arc(rand() * W, rand() * H * 0.55, r, 0, 7);
          ctx.fill();
        }
      }
      const layers = mount ? [[0.22, 0.2], [0.42, 0.45], [0.66, 0.75]] : desert ? [[0.62, 0.35], [0.74, 0.6], [0.86, 0.85]] : [[0.38, 0.45], [0.5, 0.7], [0.62, 0.92]];
      layers.forEach(([top, dark], li) => {
        const col = shade(base, -dark * 0.6);
        ctx.fillStyle = col;
        const yb = H;
        const yt = top * H;
        if (mount) {
          ctx.beginPath();
          ctx.moveTo(0, yb);
          const pts = [];
          let x = -40;
          let up = true;
          while (x < W + 60) {
            const y = yt + (up ? 0 : 0.18 + rand() * 0.14) * H * (1 - li * 0.25) + rand() * 30;
            pts.push([x, y]);
            x += 50 + rand() * 120;
            up = !up;
          }
          pts.forEach(([px, py]) => ctx.lineTo(px, py));
          ctx.lineTo(W, yb);
          ctx.fill();
          if (li === 0) {
            // Schneekappen auf den fernen Gipfeln
            ctx.fillStyle = 'rgba(235,240,250,0.75)';
            for (let i = 1; i < pts.length - 1; i++) {
              const [px, py] = pts[i];
              if (py > pts[i - 1][1] || py > pts[i + 1][1]) continue;
              const [lx, ly] = pts[i - 1];
              const [rx, ry] = pts[i + 1];
              const k = 0.22;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + (lx - px) * k, py + (ly - py) * k);
              ctx.lineTo(px + (rx - px) * k * 0.5, py + (ly - py) * k * 0.9);
              ctx.lineTo(px + (rx - px) * k, py + (ry - py) * k);
              ctx.fill();
            }
          }
          const mg = ctx.createLinearGradient(0, H * (top + 0.05), 0, H);
          mg.addColorStop(0, 'rgba(200,205,215,0)');
          mg.addColorStop(1, `rgba(200,205,215,${spec.mist ?? 0.35})`);
          ctx.fillStyle = mg;
          ctx.fillRect(0, H * (top + 0.05), W, H);
          return;
        }
        if (desert) {
          ctx.beginPath();
          ctx.moveTo(0, yb);
          for (let x = 0; x <= W; x += 12) ctx.lineTo(x, yt + Math.sin(x / (120 + li * 60) + li * 2) * 18 * (li + 1) + Math.sin(x / 37) * 4);
          ctx.lineTo(W, yb);
          ctx.fill();
          return;
        }
        const n = Math.round(W / (70 - li * 15));
        for (let i = 0; i < n; i++) {
          const x = rand() * W;
          const h = (H - yt) * (0.75 + rand() * 0.5);
          const top0 = H - h;
          const tw = 10 + li * 5;
          ctx.fillRect(x - tw / 2, top0 + h * 0.3, tw, h);
          if (rand() < 0.6) {
            // Nadelbaum
            const wB = h * (0.32 + rand() * 0.1);
            for (let k = 0; k < 5; k++) {
              const ky = top0 + (k / 5) * h * 0.85;
              const kw = wB * (0.25 + k * 0.17);
              ctx.beginPath();
              ctx.moveTo(x, ky);
              ctx.lineTo(x - kw, ky + h * 0.24);
              ctx.lineTo(x + kw, ky + h * 0.24);
              ctx.fill();
            }
          } else {
            // Laubbaum: Kronenklumpen
            for (let k = 0; k < 9; k++) {
              ctx.beginPath();
              ctx.arc(x + (rand() - 0.5) * h * 0.45, top0 + h * 0.08 + rand() * h * 0.32, h * (0.09 + rand() * 0.08), 0, 7);
              ctx.fill();
            }
          }
        }
        // Nebel zwischen den Ebenen
        const mg = ctx.createLinearGradient(0, H * (top + 0.1), 0, H);
        mg.addColorStop(0, 'rgba(160,190,200,0)');
        mg.addColorStop(1, `rgba(160,190,200,${spec.mist ?? 0.12})`);
        ctx.fillStyle = mg;
        ctx.fillRect(0, H * (top + 0.1), W, H);
      });
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, W, H);
      break;
    }
    default: {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      speckle(ctx, W, H, 10000, 2, 0.1, rand);
    }
  }
  return { map: toTex(c), bump: toTex(b, { srgb: false }) };
}

// ---------------------------------------------------------------------------
// Böden und Decken: kachelbare Texturen (1 Wiederholung = tile Meter)
// ---------------------------------------------------------------------------
export function floorTexture(spec, wM, dM) {
  const S = 1024;
  const [c, ctx] = canvas(S, S);
  const [b, bctx] = canvas(S, S);
  const rand = rng(7);
  const base = spec.base;
  let tile = 2; // Meter pro Textur-Kachel
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, S, S);
  switch (spec.type) {
    case 'parquet': {
      // Fischgrät (lückenlos kachelbar: Periode 8 Brettbreiten)
      tile = 1.4;
      const bw = S / 32;
      const bl = bw * 4;
      ctx.fillStyle = '#24160b';
      ctx.fillRect(0, 0, S, S);
      for (let k = -40; k < 40; k++) {
        for (let j = -12; j < 12; j++) {
          const ox = (k + 4 * j) * bw;
          const oy = (k - 4 * j) * bw;
          if (ox > S + bl || oy > S + bl || ox < -2 * bl || oy < -2 * bl) continue;
          for (const [x, y, w, h, vert] of [[ox, oy, bl, bw, false], [ox, oy + bw, bw, bl, true]]) {
            const col = shade(base, (rand() - 0.5) * 0.28);
            for (const dx of [0, -S, S]) for (const dy of [0, -S, S]) {
              const X = x + dx, Y = y + dy;
              if (X > S || Y > S || X + w < 0 || Y + h < 0) continue;
              grain(ctx, X + 1, Y + 1, w - 2, h - 2, col, rand, vert, 0.5);
            }
          }
        }
      }
      speckle(ctx, S, S, 6000, 2, 0.12, rand);
      break;
    }
    case 'planks': {
      tile = 2.4;
      const pw = S / 8;
      for (let x = 0; x < S; x += pw) {
        let y = -rand() * 400;
        while (y < S) {
          const len = 300 + rand() * 500;
          grain(ctx, x, y, pw, len, shade(base, (rand() - 0.5) * 0.12), rand, true, 0.8);
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(x, y, pw, 3);
          bctx.fillStyle = '#303030';
          bctx.fillRect(x, y, pw, 4);
          y += len;
        }
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(x, 0, 3, S);
        bctx.fillStyle = '#303030';
        bctx.fillRect(x, 0, 4, S);
        // Nägel
        ctx.fillStyle = 'rgba(20,20,20,0.6)';
        for (let y2 = 40; y2 < S; y2 += 256) {
          ctx.fillRect(x + 10, y2, 4, 4);
          ctx.fillRect(x + pw - 14, y2, 4, 4);
        }
      }
      break;
    }
    case 'grating': {
      tile = 1.2;
      ctx.fillStyle = shade(base, -0.4);
      ctx.fillRect(0, 0, S, S);
      bctx.fillStyle = '#202020';
      bctx.fillRect(0, 0, S, S);
      const p = S / 4;
      for (let y = 0; y < S; y += p) for (let x = 0; x < S; x += p) {
        ctx.fillStyle = shade(base, (rand() - 0.5) * 0.1);
        ctx.fillRect(x + 4, y + 4, p - 8, p - 8);
        bctx.fillStyle = '#909090';
        bctx.fillRect(x + 4, y + 4, p - 8, p - 8);
        // Riffelblech-Muster
        for (let yy = y + 14; yy < y + p - 10; yy += 22) for (let xx = x + 14; xx < x + p - 10; xx += 22) {
          const o = ((yy - y) / 22) % 2 ? 11 : 0;
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.save();
          ctx.translate(xx + o, yy);
          ctx.rotate(((yy / 22) % 2 ? 1 : -1) * 0.7);
          ctx.fillRect(-7, -2, 14, 4);
          ctx.restore();
          bctx.fillStyle = '#d0d0d0';
          bctx.fillRect(xx + o - 6, yy - 2, 12, 4);
        }
      }
      speckle(ctx, S, S, 20000, 2, 0.2, rand);
      break;
    }
    case 'rubber': {
      tile = 1.5;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      for (let y = 16; y < S; y += 32) for (let x = 16; x < S; x += 32) {
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = '#c0c0c0';
        bctx.beginPath();
        bctx.arc(x, y, 8, 0, Math.PI * 2);
        bctx.fill();
      }
      speckle(ctx, S, S, 10000, 2, 0.15, rand);
      break;
    }
    case 'tiles': {
      tile = 1.2;
      ctx.fillStyle = '#555';
      ctx.fillRect(0, 0, S, S);
      const t = S / 4;
      for (let y = 0; y < S; y += t) for (let x = 0; x < S; x += t) {
        ctx.fillStyle = shade(base, (rand() - 0.5) * 0.12);
        ctx.fillRect(x + 3, y + 3, t - 6, t - 6);
        bctx.fillStyle = '#a0a0a0';
        bctx.fillRect(x + 3, y + 3, t - 6, t - 6);
      }
      speckle(ctx, S, S, 8000, 2, 0.12, rand);
      break;
    }
    case 'stonefloor': {
      tile = 2.4;
      ctx.fillStyle = shade(base, -0.4);
      ctx.fillRect(0, 0, S, S);
      bctx.fillStyle = '#303030';
      bctx.fillRect(0, 0, S, S);
      const t = S / 4;
      for (let y = 0; y < S; y += t) for (let x = 0; x < S; x += t * 1.0) {
        const g = ctx.createLinearGradient(x, y, x + t, y + t);
        const s0 = (rand() - 0.5) * 0.2;
        g.addColorStop(0, shade(base, s0 + 0.06));
        g.addColorStop(1, shade(base, s0 - 0.06));
        ctx.fillStyle = g;
        ctx.fillRect(x + 4, y + 4, t - 8, t - 8);
        bctx.fillStyle = `rgb(${140 + rand() * 50},${140 + rand() * 50},${140 + rand() * 50})`;
        bctx.fillRect(x + 5, y + 5, t - 10, t - 10);
      }
      speckle(ctx, S, S, 40000, 3, 0.15, rand);
      speckle(ctx, S, S, 10000, 2, 0.1, rand, true);
      // Sand
      for (let i = 0; i < 12; i++) {
        const x = rand() * S;
        const y = rand() * S;
        const r = 60 + rand() * 150;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(210,180,120,0.35)');
        g.addColorStop(1, 'rgba(210,180,120,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      break;
    }
    // --- Decken ---
    case 'plaster': {
      tile = 3;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      speckle(ctx, S, S, 30000, 2, 0.06, rand);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 6;
      ctx.strokeRect(40, 40, S - 80, S - 80);
      ctx.strokeRect(70, 70, S - 140, S - 140);
      break;
    }
    case 'beams': {
      tile = 2;
      ctx.fillStyle = '#d0c4b0';
      ctx.fillRect(0, 0, S, S);
      speckle(ctx, S, S, 20000, 2, 0.08, rand);
      for (let x = 0; x < S; x += S / 2) {
        grain(ctx, x, 0, S / 7, S, base, rand, true);
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(x + S / 7, 0, 10, S);
        bctx.fillStyle = '#e0e0e0';
        bctx.fillRect(x, 0, S / 7, S);
      }
      break;
    }
    case 'dome':
    case 'stars': {
      tile = spec.type === 'stars' ? 1.5 : 4;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      if (spec.type === 'dome') {
        for (let i = 0; i < 900; i++) {
          ctx.fillStyle = `rgba(255,255,240,${0.3 + rand() * 0.7})`;
          const r = rand() * 1.8 + 0.3;
          ctx.beginPath();
          ctx.arc(rand() * S, rand() * S, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // ägyptische fünfzackige Sterne
        speckle(ctx, S, S, 20000, 2, 0.15, rand);
        ctx.fillStyle = '#e8c44a';
        for (let y = 40; y < S; y += 110) for (let x = 40 + ((y / 110) % 2) * 55; x < S; x += 110) {
          ctx.save();
          ctx.translate(x, y);
          ctx.beginPath();
          for (let k = 0; k < 10; k++) {
            const r = k % 2 ? 7 : 20;
            const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
            ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }
    case 'panels': {
      tile = 2;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      const p = S / 2;
      for (let y = 0; y < S; y += p) for (let x = 0; x < S; x += p) {
        ctx.fillStyle = shade(base, (rand() - 0.5) * 0.08);
        ctx.fillRect(x + 4, y + 4, p - 8, p - 8);
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 6;
        ctx.strokeRect(x + 2, y + 2, p - 4, p - 4);
        // Lüftungsgitter
        if (rand() > 0.5) {
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          for (let k = 0; k < 8; k++) ctx.fillRect(x + p * 0.25, y + p * 0.3 + k * 18, p * 0.5, 8);
        }
      }
      speckle(ctx, S, S, 10000, 2, 0.12, rand);
      break;
    }
    default:
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
  }
  const rep = [wM / tile, dM / tile];
  return { map: toTex(c, { repeat: rep }), bump: toTex(b, { repeat: rep, srgb: false }) };
}

// ---------------------------------------------------------------------------
// Material-Texturen (kleine, kachelbare Holz-/Metall-/Steintexturen)
// ---------------------------------------------------------------------------
const matCache = new Map();
export function woodTex(color = '#5a3a20') {
  const key = 'wood' + color;
  if (matCache.has(key)) return matCache.get(key);
  const [c, ctx] = canvas(512, 512);
  const rand = rng(color.length * 13 + parseInt(color.slice(1), 16) % 1000);
  for (let x = 0; x < 512; x += 128) grain(ctx, x, 0, 128, 512, shade(color, (rand() - 0.5) * 0.12), rand, true, 1.2);
  const t = toTex(c);
  matCache.set(key, t);
  return t;
}
export function stoneTex(color = '#a08060') {
  const key = 'stone' + color;
  if (matCache.has(key)) return matCache.get(key);
  const [c, ctx] = canvas(512, 512);
  const rand = rng(99);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 512);
  speckle(ctx, 512, 512, 25000, 2.5, 0.18, rand);
  speckle(ctx, 512, 512, 6000, 2, 0.12, rand, true);
  for (let i = 0; i < 10; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 30 + rand() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const t = toTex(c);
  matCache.set(key, t);
  return t;
}
export function noiseTex(color = '#888888', amount = 0.15) {
  const key = 'noise' + color + amount;
  if (matCache.has(key)) return matCache.get(key);
  const [c, ctx] = canvas(256, 256);
  const rand = rng(5);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);
  speckle(ctx, 256, 256, 6000, 2, amount, rand);
  speckle(ctx, 256, 256, 2000, 2, amount * 0.6, rand, true);
  const t = toTex(c);
  matCache.set(key, t);
  return t;
}
export function fabricTex(color = '#6b1f1f', pattern = 'plain', border = null) {
  const key = 'fab' + color + pattern + border;
  if (matCache.has(key)) return matCache.get(key);
  const [c, ctx] = canvas(1024, 1024);
  const rand = rng(3);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1024; i += 3) {
    ctx.fillStyle = `rgba(0,0,0,${0.04 + rand() * 0.05})`;
    ctx.fillRect(0, i, 1024, 1);
    ctx.fillRect(i, 0, 1, 1024);
  }
  if (pattern === 'velvet') {
    for (let x = 0; x < 1024; x += 64) {
      const g = ctx.createLinearGradient(x, 0, x + 64, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.25)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.10)');
      g.addColorStop(1, 'rgba(0,0,0,0.25)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 64, 1024);
    }
  } else if (pattern === 'damask') {
    ctx.fillStyle = shade(color, 0.18);
    ctx.globalAlpha = 0.5;
    for (let y = 0; y < 1024; y += 128) for (let x = (y / 128) % 2 ? 64 : 0; x < 1024 + 64; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y + 10);
      ctx.quadraticCurveTo(x + 40, y + 64, x, y + 118);
      ctx.quadraticCurveTo(x - 40, y + 64, x, y + 10);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'stripes') {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let x = 0; x < 1024; x += 128) ctx.fillRect(x, 0, 40, 1024);
  }
  if (border) {
    // Orientteppich-Muster
    ctx.strokeStyle = border;
    ctx.lineWidth = 26;
    ctx.strokeRect(50, 50, 924, 924);
    ctx.lineWidth = 8;
    ctx.strokeRect(100, 100, 824, 824);
    ctx.fillStyle = border;
    ctx.globalAlpha = 0.8;
    ctx.save();
    ctx.translate(512, 512);
    for (let k = 0; k < 8; k++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.ellipse(0, 150, 40, 120, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 70, 0, Math.PI * 2);
    ctx.fillStyle = shade(color, -0.4);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 0.5;
    for (let x = 140; x < 900; x += 60) {
      ctx.fillStyle = border;
      ctx.fillRect(x, 120, 20, 20);
      ctx.fillRect(x, 884, 20, 20);
      ctx.fillRect(120, x, 20, 20);
      ctx.fillRect(884, x, 20, 20);
    }
    ctx.globalAlpha = 1;
  }
  speckle(ctx, 1024, 1024, 20000, 2, 0.08, rand);
  const t = toTex(c);
  matCache.set(key, t);
  return t;
}

// ---------------------------------------------------------------------------
// SVG → Textur (asynchron, Platzhalter bis geladen)
// ---------------------------------------------------------------------------
const svgCache = new Map();
export function svgTexture(svgStr, maxSize = 1024) {
  if (svgCache.has(svgStr)) return svgCache.get(svgStr);
  const m = svgStr.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const w = m ? parseFloat(m[1]) : 512;
  const h = m ? parseFloat(m[2]) : 512;
  const scale = Math.min(maxSize / w, maxSize / h, 2);
  const [c, ctx] = canvas(Math.max(2, Math.round(w * scale)), Math.max(2, Math.round(h * scale)));
  ctx.fillStyle = '#777';
  ctx.fillRect(0, 0, c.width, c.height);
  const tex = toTex(c);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    tex.needsUpdate = true;
  };
  img.onerror = (e) => console.warn('SVG-Textur konnte nicht geladen werden', e);
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  svgCache.set(svgStr, tex);
  return tex;
}

// Leuchtpunkt-Sprite (für Flammen, Partikel, Hotspots)
let glowTex = null;
export function glowTexture() {
  if (glowTex) return glowTex;
  const [c, ctx] = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

// Flammen-Textur
let flameTex = null;
export function flameTexture() {
  if (flameTex) return flameTex;
  const [c, ctx] = canvas(64, 128);
  const g = ctx.createRadialGradient(32, 90, 2, 32, 80, 50);
  g.addColorStop(0, 'rgba(255,255,230,1)');
  g.addColorStop(0.3, 'rgba(255,200,80,0.95)');
  g.addColorStop(0.7, 'rgba(255,90,10,0.5)');
  g.addColorStop(1, 'rgba(255,40,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(32, 2);
  ctx.bezierCurveTo(52, 50, 62, 90, 32, 126);
  ctx.bezierCurveTo(2, 90, 12, 50, 32, 2);
  ctx.fill();
  flameTex = new THREE.CanvasTexture(c);
  flameTex.colorSpace = THREE.SRGBColorSpace;
  return flameTex;
}
