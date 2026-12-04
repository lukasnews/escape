// SVG-Hilfsfunktionen für Nahansichten, Wandbilder und Inventar-Icons.
// Dieselben SVGs werden als 3D-Texturen und als Nahansicht verwendet.

export const F = {
  hand: "Caveat, 'Segoe Print', 'Comic Sans MS', cursive",
  serif: "'EB Garamond', Garamond, Georgia, serif",
  title: "Cinzel, 'Trajan Pro', Georgia, serif",
  mono: "'Special Elite', 'Courier New', monospace",
  sans: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function svg(w, h, inner, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${inner}</svg>`;
}

// Mehrzeiliger Text
export function text(lines, { x = 40, y = 60, size = 28, lh = 1.35, font = F.serif, color = '#2b1d12', anchor = 'start', weight = 400, style = '' } = {}) {
  return lines
    .map((l, i) => `<text x="${x}" y="${y + i * size * lh}" font-family="${font}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}" xml:space="preserve" ${style}>${l}</text>`)
    .join('');
}

let uid = 0;
const nid = (p) => `${p}${++uid}`;

// Papier-Hintergründe
export function paper(w, h, kind = 'old', inner = '') {
  const id = nid('p');
  const looks = {
    old: { a: '#efe0bf', b: '#d9c193', edge: '#a88a5a' },
    white: { a: '#fbfaf6', b: '#ebe7dc', edge: '#c9c2b0' },
    postit: { a: '#fff59a', b: '#f2dc55', edge: '#d4b836' },
    blue: { a: '#e9f1f7', b: '#cfdde8', edge: '#9db3c4' },
    papyrus: { a: '#e8d39a', b: '#c9ab62', edge: '#8f6f33' },
  }[kind];
  const defs = `
    <radialGradient id="${id}g" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="${looks.a}"/><stop offset="1" stop-color="${looks.b}"/></radialGradient>
    <filter id="${id}n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${uid}"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
  let deco = '';
  if (kind === 'papyrus') {
    for (let i = 0; i < w; i += 14) deco += `<line x1="${i}" y1="0" x2="${i + 3}" y2="${h}" stroke="#a88845" stroke-opacity="0.18" stroke-width="3"/>`;
    for (let i = 0; i < h; i += 18) deco += `<line x1="0" y1="${i}" x2="${w}" y2="${i + 2}" stroke="#a88845" stroke-opacity="0.12" stroke-width="2"/>`;
  }
  return svg(
    w,
    h,
    `<rect width="${w}" height="${h}" fill="url(#${id}g)"/>${deco}<rect width="${w}" height="${h}" filter="url(#${id}n)"/><rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="none" stroke="${looks.edge}" stroke-opacity="0.6" stroke-width="4"/>${inner}`,
    defs
  );
}

// Analoges Zifferblatt
export function clockFace(hour, minute, { size = 400, face = '#f3ead2', ring = '#6b4a1f', roman = true, label = '' } = {}) {
  const c = size / 2;
  const R = size * 0.46;
  let ticks = '';
  const romans = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    const r1 = R * (big ? 0.86 : 0.91);
    const r2 = R * 0.95;
    ticks += `<line x1="${c + Math.sin(a) * r1}" y1="${c - Math.cos(a) * r1}" x2="${c + Math.sin(a) * r2}" y2="${c - Math.cos(a) * r2}" stroke="#222" stroke-width="${big ? size * 0.012 : size * 0.005}"/>`;
  }
  let nums = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = R * 0.72;
    const t = roman ? romans[i] : String(i === 0 ? 12 : i);
    nums += `<text x="${c + Math.sin(a) * r}" y="${c - Math.cos(a) * r + size * 0.03}" font-family="${F.title}" font-size="${size * (roman ? 0.075 : 0.09)}" text-anchor="middle" fill="#1d1d1d">${t}</text>`;
  }
  const ha = ((hour % 12) + minute / 60) * 30;
  const ma = minute * 6;
  const hand = (ang, len, w, col) =>
    `<g transform="rotate(${ang} ${c} ${c})"><path d="M ${c - w} ${c + len * 0.15} L ${c - w * 0.5} ${c - len} L ${c} ${c - len - w * 1.4} L ${c + w * 0.5} ${c - len} L ${c + w} ${c + len * 0.15} Z" fill="${col}"/></g>`;
  return svg(
    size,
    size,
    `<circle cx="${c}" cy="${c}" r="${c - 2}" fill="${ring}"/>
     <circle cx="${c}" cy="${c}" r="${R}" fill="${face}" stroke="#3a2a10" stroke-width="${size * 0.01}"/>
     ${ticks}${nums}
     ${label ? `<text x="${c}" y="${c + R * 0.38}" font-family="${F.serif}" font-style="italic" font-size="${size * 0.05}" text-anchor="middle" fill="#5a4020">${label}</text>` : ''}
     ${hand(ha, R * 0.45, size * 0.022, '#111')}
     ${hand(ma, R * 0.68, size * 0.014, '#111')}
     <circle cx="${c}" cy="${c}" r="${size * 0.025}" fill="#b8892e" stroke="#111" stroke-width="2"/>`
  );
}

// Bilderrahmen-Gemälde: Himmel + Landschaft + beliebiger Inhalt
export function painting(w, h, inner, { sky = ['#7aa3c4', '#e8d2a6'], ground = '#4c5a35' } = {}) {
  const id = nid('pt');
  return svg(
    w,
    h,
    `<rect width="${w}" height="${h}" fill="url(#${id}s)"/>${inner}
     <rect width="${w}" height="${h}" filter="url(#${id}f)" opacity="0.5"/>`,
    `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
     <filter id="${id}f"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3"/><feColorMatrix values="0 0 0 0 0.2 0 0 0 0 0.15 0 0 0 0 0.1 0 0 0 0.35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`
  );
}

export function bird(x, y, s = 1, col = '#222') {
  return `<path d="M ${x - 18 * s} ${y} Q ${x - 9 * s} ${y - 11 * s} ${x} ${y} Q ${x + 9 * s} ${y - 11 * s} ${x + 18 * s} ${y} Q ${x + 9 * s} ${y - 5 * s} ${x} ${y + 3 * s} Q ${x - 9 * s} ${y - 5 * s} ${x - 18 * s} ${y} Z" fill="${col}"/>`;
}

// Bildschirm (Station)
export function screen(w, h, inner, { bg = '#03140f', glow = '#36f0a0' } = {}) {
  const id = nid('sc');
  let scan = '';
  for (let y = 0; y < h; y += 4) scan += `<rect x="0" y="${y}" width="${w}" height="1.4" fill="#000" opacity="0.25"/>`;
  return svg(
    w,
    h,
    `<rect width="${w}" height="${h}" fill="${bg}"/><rect width="${w}" height="${h}" fill="url(#${id}v)"/>${inner}${scan}`,
    `<radialGradient id="${id}v" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="${glow}" stop-opacity="0.10"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>`
  );
}

// Steinrelief-Hintergrund (Grab)
export function stone(w, h, inner, { base = '#c8ab7a', dark = '#8a6d45' } = {}) {
  const id = nid('st');
  return svg(
    w,
    h,
    `<rect width="${w}" height="${h}" fill="${base}"/><rect width="${w}" height="${h}" filter="url(#${id}f)"/>${inner}`,
    `<filter id="${id}f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="4" seed="${uid}"/><feColorMatrix values="0 0 0 0 ${parseInt(dark.slice(1, 3), 16) / 255} 0 0 0 0 ${parseInt(dark.slice(3, 5), 16) / 255} 0 0 0 0 ${parseInt(dark.slice(5, 7), 16) / 255} 0 0 0 0.55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`
  );
}

// ---------- Hieroglyphen (vereinfachte Zeichnungen) ----------
// Jede Funktion zeichnet ein Zeichen in eine Box der Größe s an (x,y) (obere linke Ecke).
export const glyph = {
  sonne: (x, y, s, c) => `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * 0.3}" fill="none" stroke="${c}" stroke-width="${s * 0.08}"/><circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * 0.07}" fill="${c}"/>`,
  auge: (x, y, s, c) => `<path d="M ${x + s * 0.1} ${y + s * 0.45} Q ${x + s * 0.5} ${y + s * 0.15} ${x + s * 0.9} ${y + s * 0.45} Q ${x + s * 0.5} ${y + s * 0.7} ${x + s * 0.1} ${y + s * 0.45} Z" fill="none" stroke="${c}" stroke-width="${s * 0.07}"/><circle cx="${x + s * 0.5}" cy="${y + s * 0.44}" r="${s * 0.1}" fill="${c}"/><path d="M ${x + s * 0.45} ${y + s * 0.62} L ${x + s * 0.4} ${y + s * 0.9} M ${x + s * 0.6} ${y + s * 0.6} Q ${x + s * 0.75} ${y + s * 0.85} ${x + s * 0.88} ${y + s * 0.75}" stroke="${c}" stroke-width="${s * 0.06}" fill="none"/>`,
  ankh: (x, y, s, c) => `<ellipse cx="${x + s / 2}" cy="${y + s * 0.25}" rx="${s * 0.16}" ry="${s * 0.18}" fill="none" stroke="${c}" stroke-width="${s * 0.08}"/><path d="M ${x + s * 0.2} ${y + s * 0.47} H ${x + s * 0.8} M ${x + s / 2} ${y + s * 0.43} V ${y + s * 0.95}" stroke="${c}" stroke-width="${s * 0.09}"/>`,
  feder: (x, y, s, c) => `<path d="M ${x + s * 0.45} ${y + s * 0.95} Q ${x + s * 0.3} ${y + s * 0.5} ${x + s * 0.55} ${y + s * 0.05} Q ${x + s * 0.75} ${y + s * 0.5} ${x + s * 0.55} ${y + s * 0.95} Z" fill="${c}" opacity="0.9"/><path d="M ${x + s * 0.5} ${y + s * 0.95} Q ${x + s * 0.5} ${y + s * 0.5} ${x + s * 0.56} ${y + s * 0.1}" stroke="#000" stroke-opacity="0.35" stroke-width="${s * 0.03}" fill="none"/>`,
  skarabaeus: (x, y, s, c) => `<ellipse cx="${x + s / 2}" cy="${y + s * 0.58}" rx="${s * 0.22}" ry="${s * 0.28}" fill="${c}"/><circle cx="${x + s / 2}" cy="${y + s * 0.24}" r="${s * 0.11}" fill="${c}"/><path d="M ${x + s * 0.3} ${y + s * 0.45} L ${x + s * 0.12} ${y + s * 0.35} M ${x + s * 0.7} ${y + s * 0.45} L ${x + s * 0.88} ${y + s * 0.35} M ${x + s * 0.3} ${y + s * 0.7} L ${x + s * 0.12} ${y + s * 0.85} M ${x + s * 0.7} ${y + s * 0.7} L ${x + s * 0.88} ${y + s * 0.85}" stroke="${c}" stroke-width="${s * 0.06}"/><line x1="${x + s / 2}" y1="${y + s * 0.34}" x2="${x + s / 2}" y2="${y + s * 0.85}" stroke="#000" stroke-opacity="0.35" stroke-width="${s * 0.03}"/>`,
  schlange: (x, y, s, c) => `<path d="M ${x + s * 0.1} ${y + s * 0.8} Q ${x + s * 0.3} ${y + s * 0.55} ${x + s * 0.5} ${y + s * 0.8} Q ${x + s * 0.7} ${y + s * 1.0} ${x + s * 0.8} ${y + s * 0.6} L ${x + s * 0.8} ${y + s * 0.25}" fill="none" stroke="${c}" stroke-width="${s * 0.09}" stroke-linecap="round"/><ellipse cx="${x + s * 0.8}" cy="${y + s * 0.22}" rx="${s * 0.12}" ry="${s * 0.08}" fill="${c}"/>`,
  // Vögel / Tiere – Blickrichtung nach links (dir=-1) oder rechts (dir=1)
  ibis: (x, y, s, c, dir = 1) => flip(x, s, dir, `<ellipse cx="${x + s * 0.4}" cy="${y + s * 0.5}" rx="${s * 0.22}" ry="${s * 0.14}" fill="${c}"/><path d="M ${x + s * 0.58} ${y + s * 0.45} Q ${x + s * 0.68} ${y + s * 0.2} ${x + s * 0.72} ${y + s * 0.2} Q ${x + s * 0.9} ${y + s * 0.3} ${x + s * 0.95} ${y + s * 0.55}" fill="none" stroke="${c}" stroke-width="${s * 0.05}"/><path d="M ${x + s * 0.35} ${y + s * 0.62} L ${x + s * 0.33} ${y + s * 0.95} M ${x + s * 0.45} ${y + s * 0.62} L ${x + s * 0.48} ${y + s * 0.95}" stroke="${c}" stroke-width="${s * 0.04}"/>`),
  falke: (x, y, s, c, dir = 1) => flip(x, s, dir, `<path d="M ${x + s * 0.2} ${y + s * 0.75} L ${x + s * 0.35} ${y + s * 0.4} Q ${x + s * 0.55} ${y + s * 0.2} ${x + s * 0.7} ${y + s * 0.25} L ${x + s * 0.82} ${y + s * 0.32} L ${x + s * 0.7} ${y + s * 0.36} Q ${x + s * 0.65} ${y + s * 0.6} ${x + s * 0.55} ${y + s * 0.75} Z" fill="${c}"/><path d="M ${x + s * 0.45} ${y + s * 0.75} L ${x + s * 0.43} ${y + s * 0.95} M ${x + s * 0.55} ${y + s * 0.75} L ${x + s * 0.57} ${y + s * 0.95}" stroke="${c}" stroke-width="${s * 0.04}"/>`),
  eule: (x, y, s, c, dir = 1) => flip(x, s, dir, `<ellipse cx="${x + s * 0.5}" cy="${y + s * 0.58}" rx="${s * 0.2}" ry="${s * 0.3}" fill="${c}"/><circle cx="${x + s * 0.58}" cy="${y + s * 0.25}" r="${s * 0.14}" fill="${c}"/><path d="M ${x + s * 0.4} ${y + s * 0.88} L ${x + s * 0.4} ${y + s * 0.97} M ${x + s * 0.58} ${y + s * 0.88} L ${x + s * 0.58} ${y + s * 0.97}" stroke="${c}" stroke-width="${s * 0.04}"/>`),
  loewe: (x, y, s, c, dir = 1) => flip(x, s, dir, `<path d="M ${x + s * 0.08} ${y + s * 0.55} Q ${x + s * 0.1} ${y + s * 0.4} ${x + s * 0.25} ${y + s * 0.45} L ${x + s * 0.7} ${y + s * 0.45} Q ${x + s * 0.72} ${y + s * 0.28} ${x + s * 0.84} ${y + s * 0.3} Q ${x + s * 0.97} ${y + s * 0.38} ${x + s * 0.9} ${y + s * 0.52} L ${x + s * 0.82} ${y + s * 0.62} L ${x + s * 0.82} ${y + s * 0.85} L ${x + s * 0.74} ${y + s * 0.85} L ${x + s * 0.72} ${y + s * 0.65} L ${x + s * 0.3} ${y + s * 0.65} L ${x + s * 0.27} ${y + s * 0.85} L ${x + s * 0.19} ${y + s * 0.85} L ${x + s * 0.2} ${y + s * 0.6} Z" fill="${c}"/>`),
  wasser: (x, y, s, c) => `<path d="M ${x + s * 0.05} ${y + s * 0.5} ${Array.from({ length: 6 }, (_, i) => `L ${x + s * (0.05 + (i + 0.5) * 0.15)} ${y + s * 0.42} L ${x + s * (0.05 + (i + 1) * 0.15)} ${y + s * 0.5}`).join(' ')}" fill="none" stroke="${c}" stroke-width="${s * 0.06}"/>`,
  hornviper: (x, y, s, c) => `<path d="M ${x + s * 0.05} ${y + s * 0.7} Q ${x + s * 0.3} ${y + s * 0.6} ${x + s * 0.55} ${y + s * 0.7} Q ${x + s * 0.75} ${y + s * 0.78} ${x + s * 0.82} ${y + s * 0.55} Q ${x + s * 0.85} ${y + s * 0.4} ${x + s * 0.95} ${y + s * 0.45}" fill="none" stroke="${c}" stroke-width="${s * 0.09}" stroke-linecap="round"/><path d="M ${x + s * 0.8} ${y + s * 0.45} L ${x + s * 0.76} ${y + s * 0.3} M ${x + s * 0.88} ${y + s * 0.43} L ${x + s * 0.9} ${y + s * 0.28}" stroke="${c}" stroke-width="${s * 0.04}"/>`,
  mund: (x, y, s, c) => `<path d="M ${x + s * 0.08} ${y + s * 0.5} Q ${x + s * 0.5} ${y + s * 0.25} ${x + s * 0.92} ${y + s * 0.5} Q ${x + s * 0.5} ${y + s * 0.75} ${x + s * 0.08} ${y + s * 0.5} Z" fill="${c}"/>`,
  brot: (x, y, s, c) => `<path d="M ${x + s * 0.2} ${y + s * 0.7} Q ${x + s * 0.5} ${y + s * 0.2} ${x + s * 0.8} ${y + s * 0.7} Z" fill="${c}"/>`,
  schilf: (x, y, s, c) => `<path d="M ${x + s * 0.5} ${y + s * 0.95} L ${x + s * 0.5} ${y + s * 0.15} M ${x + s * 0.5} ${y + s * 0.2} Q ${x + s * 0.7} ${y + s * 0.25} ${x + s * 0.62} ${y + s * 0.5} Q ${x + s * 0.55} ${y + s * 0.4} ${x + s * 0.5} ${y + s * 0.45}" fill="${c}" stroke="${c}" stroke-width="${s * 0.06}"/>`,
  korb: (x, y, s, c) => `<path d="M ${x + s * 0.15} ${y + s * 0.55} Q ${x + s * 0.5} ${y + s * 0.95} ${x + s * 0.85} ${y + s * 0.55} Z" fill="${c}"/>`,
  // Zahlzeichen
  num1: (x, y, s, c) => `<rect x="${x + s * 0.44}" y="${y + s * 0.15}" width="${s * 0.12}" height="${s * 0.7}" rx="${s * 0.04}" fill="${c}"/>`,
  num10: (x, y, s, c) => `<path d="M ${x + s * 0.2} ${y + s * 0.85} L ${x + s * 0.2} ${y + s * 0.45} Q ${x + s * 0.5} ${y + s * 0.05} ${x + s * 0.8} ${y + s * 0.45} L ${x + s * 0.8} ${y + s * 0.85}" fill="none" stroke="${c}" stroke-width="${s * 0.1}"/>`,
  num100: (x, y, s, c) => `<path d="M ${x + s * 0.5} ${y + s * 0.9} L ${x + s * 0.5} ${y + s * 0.55} M ${x + s * 0.5} ${y + s * 0.55} m -${s * 0.02} 0 a ${s * 0.22} ${s * 0.22} 0 1 1 ${s * 0.04} 0 a ${s * 0.14} ${s * 0.14} 0 1 0 -${s * 0.04} -${s * 0.12}" fill="none" stroke="${c}" stroke-width="${s * 0.08}" stroke-linecap="round"/>`,
  num1000: (x, y, s, c) => `<path d="M ${x + s * 0.5} ${y + s * 0.95} L ${x + s * 0.5} ${y + s * 0.5}" stroke="${c}" stroke-width="${s * 0.07}"/><path d="M ${x + s * 0.5} ${y + s * 0.5} Q ${x + s * 0.25} ${y + s * 0.4} ${x + s * 0.28} ${y + s * 0.12} Q ${x + s * 0.42} ${y + s * 0.3} ${x + s * 0.5} ${y + s * 0.08} Q ${x + s * 0.58} ${y + s * 0.3} ${x + s * 0.72} ${y + s * 0.12} Q ${x + s * 0.75} ${y + s * 0.4} ${x + s * 0.5} ${y + s * 0.5} Z" fill="${c}"/><path d="M ${x + s * 0.5} ${y + s * 0.72} Q ${x + s * 0.3} ${y + s * 0.75} ${x + s * 0.22} ${y + s * 0.6}" stroke="${c}" stroke-width="${s * 0.05}" fill="none"/>`,
  // Kopfformen der Kanopen
  mensch: (x, y, s, c) => `<ellipse cx="${x + s / 2}" cy="${y + s * 0.45}" rx="${s * 0.22}" ry="${s * 0.28}" fill="${c}"/><path d="M ${x + s * 0.26} ${y + s * 0.3} L ${x + s * 0.2} ${y + s * 0.85} L ${x + s * 0.32} ${y + s * 0.85} Z M ${x + s * 0.74} ${y + s * 0.3} L ${x + s * 0.8} ${y + s * 0.85} L ${x + s * 0.68} ${y + s * 0.85} Z" fill="${c}"/>`,
  pavian: (x, y, s, c) => `<circle cx="${x + s / 2}" cy="${y + s * 0.42}" r="${s * 0.26}" fill="${c}"/><ellipse cx="${x + s / 2}" cy="${y + s * 0.62}" rx="${s * 0.15}" ry="${s * 0.13}" fill="${c}" stroke="#000" stroke-opacity="0.3"/><circle cx="${x + s * 0.27}" cy="${y + s * 0.32}" r="${s * 0.08}" fill="${c}"/><circle cx="${x + s * 0.73}" cy="${y + s * 0.32}" r="${s * 0.08}" fill="${c}"/>`,
  schakal: (x, y, s, c) => `<path d="M ${x + s * 0.3} ${y + s * 0.85} L ${x + s * 0.3} ${y + s * 0.45} L ${x + s * 0.28} ${y + s * 0.08} L ${x + s * 0.42} ${y + s * 0.32} L ${x + s * 0.58} ${y + s * 0.32} L ${x + s * 0.72} ${y + s * 0.08} L ${x + s * 0.7} ${y + s * 0.45} L ${x + s * 0.55} ${y + s * 0.75} L ${x + s * 0.7} ${y + s * 0.85} Z" fill="${c}"/>`,
};

function flip(x, s, dir, g) {
  return dir < 0 ? `<g transform="translate(${2 * x + s} 0) scale(-1 1)">${g}</g>` : g;
}

// ---------- Inventar-Icons ----------
export const I = (inner, defs = '') => svg(64, 64, inner, defs);
export const icons = {
  lampe: I(`<rect x="10" y="26" width="30" height="14" rx="3" fill="#3a3f47" stroke="#111" stroke-width="2"/><path d="M40 22 L54 16 L54 50 L40 44 Z" fill="#7d8792" stroke="#111" stroke-width="2"/><ellipse cx="54" cy="33" rx="3" ry="17" fill="#fff6b0"/><rect x="18" y="29" width="6" height="8" rx="2" fill="#c23"/>`),
  zettel: I(`<path d="M14 8 H44 L52 16 V56 H14 Z" fill="#f4ead0" stroke="#7a6640" stroke-width="2"/><path d="M44 8 V16 H52" fill="#e0d2a8" stroke="#7a6640" stroke-width="2"/><path d="M20 24 H44 M20 31 H46 M20 38 H40 M20 45 H44" stroke="#5a4a30" stroke-width="2"/>`),
  schluessel: I(`<circle cx="18" cy="32" r="11" fill="none" stroke="#c9a23a" stroke-width="6"/><path d="M29 32 H56 M48 32 V42 M54 32 V40" stroke="#c9a23a" stroke-width="6" stroke-linecap="round"/><circle cx="18" cy="32" r="11" fill="none" stroke="#7d5f12" stroke-width="1"/>`),
  eisenschluessel: I(`<circle cx="18" cy="32" r="11" fill="none" stroke="#6a6e75" stroke-width="6"/><path d="M29 32 H56 M48 32 V44 M54 32 V42" stroke="#6a6e75" stroke-width="6" stroke-linecap="round"/>`),
  lupe: I(`<circle cx="26" cy="26" r="15" fill="#bfe3f2" fill-opacity="0.6" stroke="#8a6a2a" stroke-width="5"/><path d="M37 37 L54 54" stroke="#4a2f14" stroke-width="8" stroke-linecap="round"/><path d="M18 20 Q22 15 28 15" stroke="#fff" stroke-width="3" fill="none"/>`),
  buch: I(`<rect x="12" y="10" width="38" height="46" rx="3" fill="#6b2a1e" stroke="#2a0f08" stroke-width="2"/><rect x="16" y="10" width="34" height="46" fill="none" stroke="#c9a23a" stroke-width="1.5"/><text x="32" y="38" font-family="${F.title}" font-size="12" text-anchor="middle" fill="#e0c060">A.K.</text>`),
  zahnrad: I(`<g transform="translate(32 32)">${Array.from({ length: 10 }, (_, i) => `<rect x="-4" y="-26" width="8" height="10" fill="#c9a23a" transform="rotate(${i * 36})"/>`).join('')}<circle r="18" fill="#c9a23a" stroke="#7d5f12" stroke-width="2"/><circle r="6" fill="#2a2a2a"/></g>`),
  pendel: I(`<line x1="32" y1="4" x2="32" y2="42" stroke="#8a6a2a" stroke-width="4"/><circle cx="32" cy="48" r="12" fill="#d8b04a" stroke="#7d5f12" stroke-width="2"/><circle cx="28" cy="44" r="3" fill="#fff4c0"/>`),
  streichhoelzer: I(`<rect x="10" y="20" width="44" height="28" rx="2" fill="#b3261e" stroke="#4a0d08" stroke-width="2"/><rect x="14" y="24" width="36" height="20" fill="#f0d890"/><path d="M22 34 L44 34" stroke="#5a3a1a" stroke-width="3"/><circle cx="45" cy="34" r="3" fill="#7a1a10"/>`),
  notenblatt: I(`<rect x="12" y="8" width="40" height="48" fill="#f4ead0" stroke="#7a6640" stroke-width="2"/>${[18, 22, 26, 30, 34].map((y) => `<line x1="16" y1="${y}" x2="48" y2="${y}" stroke="#555" stroke-width="1"/>`).join('')}${[40, 44, 48].map((y) => `<line x1="16" y1="${y}" x2="48" y2="${y}" stroke="#555" stroke-width="1"/>`).join('')}`),
  notenblatt2: I(`<rect x="12" y="8" width="40" height="48" fill="#ecd9ae" stroke="#7a6640" stroke-width="2"/>${[18, 22, 26, 30, 34].map((y) => `<line x1="16" y1="${y}" x2="48" y2="${y}" stroke="#555" stroke-width="1"/>`).join('')}<ellipse cx="22" cy="28" rx="3" ry="2.3" fill="#6b3a12"/><ellipse cx="30" cy="22" rx="3" ry="2.3" fill="#6b3a12"/><ellipse cx="38" cy="32" rx="3" ry="2.3" fill="#6b3a12"/><ellipse cx="46" cy="24" rx="3" ry="2.3" fill="#6b3a12"/>`),
  linse: I(`<ellipse cx="32" cy="32" rx="22" ry="22" fill="#a8d8ee" fill-opacity="0.7" stroke="#b08a30" stroke-width="5"/><path d="M20 24 Q26 16 34 16" stroke="#fff" stroke-width="3" fill="none"/>`),
  aufzieh: I(`<path d="M10 22 Q10 10 22 10 H30 Q34 10 34 16 V22 Q34 28 28 28 H22 Q10 28 10 22 Z" fill="#c9a23a" stroke="#7d5f12" stroke-width="2"/><rect x="28" y="16" width="10" height="6" fill="#c9a23a"/><rect x="36" y="14" width="18" height="10" rx="1" fill="#8a6a2a" stroke="#3a2a0a" stroke-width="2"/><rect x="44" y="16" width="6" height="6" fill="#2a1a0a"/>`),
  sicherung: I(`<rect x="22" y="8" width="20" height="48" rx="4" fill="#e9e4d8" stroke="#555" stroke-width="2"/><rect x="22" y="8" width="20" height="10" rx="3" fill="#9aa3ad"/><rect x="22" y="46" width="20" height="10" rx="3" fill="#9aa3ad"/><text x="32" y="36" font-family="${F.sans}" font-size="11" text-anchor="middle" fill="#c22" font-weight="700">16A</text>`),
  uvleer: I(`<rect x="8" y="24" width="34" height="16" rx="4" fill="#2d2f38" stroke="#111" stroke-width="2"/><rect x="42" y="20" width="14" height="24" rx="3" fill="#4a3a7a" stroke="#111" stroke-width="2"/><rect x="14" y="28" width="16" height="8" rx="2" fill="#555"/>`),
  uv: I(`<rect x="8" y="24" width="34" height="16" rx="4" fill="#2d2f38" stroke="#111" stroke-width="2"/><rect x="42" y="20" width="14" height="24" rx="3" fill="#8a5cff" stroke="#111" stroke-width="2"/><ellipse cx="58" cy="32" rx="4" ry="12" fill="#c9a0ff" opacity="0.9"/><rect x="14" y="28" width="16" height="8" rx="2" fill="#3c3"/>`),
  batterien: I(`<rect x="12" y="14" width="16" height="40" rx="3" fill="#222" stroke="#000"/><rect x="12" y="14" width="16" height="14" rx="3" fill="#d4a017"/><rect x="17" y="10" width="6" height="5" fill="#999"/><rect x="36" y="14" width="16" height="40" rx="3" fill="#222" stroke="#000"/><rect x="36" y="14" width="16" height="14" rx="3" fill="#d4a017"/><rect x="41" y="10" width="6" height="5" fill="#999"/>`),
  karte: I(`<rect x="6" y="14" width="52" height="34" rx="4" fill="#e8eef3" stroke="#334" stroke-width="2"/><rect x="6" y="20" width="52" height="7" fill="#2a3a4a"/><rect x="12" y="32" width="12" height="10" rx="2" fill="#d4a017"/><text x="44" y="42" font-family="${F.sans}" font-size="8" text-anchor="middle" fill="#334" font-weight="700">CMD</text>`),
  objekttraeger: I(`<rect x="6" y="24" width="52" height="16" rx="1" fill="#cfeaf4" fill-opacity="0.8" stroke="#6a8a9a" stroke-width="2"/><rect x="10" y="26" width="12" height="12" fill="#fff" stroke="#999"/><circle cx="40" cy="32" r="5" fill="#b55" opacity="0.6"/>`),
  seitenschneider: I(`<path d="M30 30 L12 8 M34 30 L52 8" stroke="#9aa3ad" stroke-width="7" stroke-linecap="round"/><path d="M30 32 Q20 46 14 58 M34 32 Q44 46 50 58" stroke="#c22" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="32" cy="31" r="4" fill="#555"/>`),
  kabel: I(`<path d="M8 44 Q20 10 32 32 T56 22" stroke="#222" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="50" y="16" width="10" height="12" rx="2" fill="#c9a23a"/><rect x="4" y="40" width="10" height="12" rx="2" fill="#c9a23a"/>`),
  startschluessel: I(`<rect x="6" y="20" width="24" height="24" rx="6" fill="#d22" stroke="#600" stroke-width="2"/><circle cx="14" cy="32" r="4" fill="#600"/><path d="M30 32 H58 M50 32 V40 M56 32 V38" stroke="#9aa3ad" stroke-width="6" stroke-linecap="round"/>`),
  hebel: I(`<rect x="28" y="6" width="8" height="44" rx="3" fill="#9aa3ad" stroke="#333" stroke-width="2"/><rect x="20" y="4" width="24" height="10" rx="4" fill="#d22" stroke="#600" stroke-width="2"/><rect x="24" y="48" width="16" height="12" rx="2" fill="#555"/>`),
  fackel: I(`<path d="M28 60 L24 26 H40 L36 60 Z" fill="#6b4220" stroke="#2a1508" stroke-width="2"/><path d="M32 4 Q44 16 38 26 H26 Q20 16 32 4 Z" fill="#ff9a1f"/><path d="M32 12 Q38 20 34 26 H30 Q26 20 32 12 Z" fill="#ffe38a"/>`),
  skarabaeus: I(`<g>${glyph.skarabaeus(4, 4, 56, '#1f7a8c')}</g>`),
  notizbuch: I(`<rect x="12" y="8" width="40" height="48" rx="3" fill="#4a5a2a" stroke="#1a2008" stroke-width="2"/><rect x="12" y="8" width="8" height="48" fill="#2f3a18"/><text x="36" y="36" font-family="${F.serif}" font-size="10" text-anchor="middle" fill="#e8d8a8">E.M.</text>`),
  feder: I(glyph.feder(4, 4, 56, '#e8e2d0').replace('opacity="0.9"', 'stroke="#8a8270" stroke-width="2"')),
  ankh_oben: I(`<ellipse cx="32" cy="22" rx="10" ry="12" fill="none" stroke="#d4a72c" stroke-width="6"/><path d="M14 38 H50 M32 34 V44" stroke="#d4a72c" stroke-width="7"/><path d="M28 44 L32 48 L36 44" stroke="#8a6a12" stroke-width="2" fill="none"/>`),
  ankh_unten: I(`<path d="M32 10 V56" stroke="#d4a72c" stroke-width="7"/><path d="M28 10 L32 6 L36 10" stroke="#8a6a12" stroke-width="2" fill="none"/>`),
  ankh: I(glyph.ankh(4, 2, 58, '#d4a72c')),
  krug: I(`<path d="M22 12 H42 L40 20 Q54 30 48 46 Q44 58 32 58 Q20 58 16 46 Q10 30 24 20 Z" fill="#b5663a" stroke="#5a2a10" stroke-width="2"/><path d="M18 36 H46" stroke="#e8c070" stroke-width="3"/>`),
  papyrus: I(`<rect x="14" y="10" width="36" height="44" fill="#e0c88c" stroke="#8f6f33" stroke-width="2"/><ellipse cx="14" cy="32" rx="5" ry="22" fill="#c9ab62" stroke="#8f6f33" stroke-width="2"/><ellipse cx="50" cy="32" rx="5" ry="22" fill="#c9ab62" stroke="#8f6f33" stroke-width="2"/><path d="M22 20 H42 M22 28 H40 M22 36 H42" stroke="#5a3a1a" stroke-width="2"/>`),
  gewicht: (n) => I(`<path d="M16 54 L20 22 H44 L48 54 Z" fill="#8a8f96" stroke="#333" stroke-width="2"/><rect x="26" y="12" width="12" height="12" rx="5" fill="none" stroke="#333" stroke-width="4"/><text x="32" y="46" font-family="${F.title}" font-size="18" font-weight="700" text-anchor="middle" fill="#1a1a1a">${n}</text>`),
  spiegel: I(`<ellipse cx="32" cy="28" rx="18" ry="22" fill="#d8e6ec" stroke="#b08a30" stroke-width="5"/><path d="M22 18 Q28 10 36 12" stroke="#fff" stroke-width="3" fill="none"/><rect x="29" y="50" width="6" height="12" fill="#b08a30"/>`),
  sonnenherz: I(`<g transform="translate(32 32)">${Array.from({ length: 12 }, (_, i) => `<path d="M-3 -18 L0 -29 L3 -18 Z" fill="#ffcf3a" transform="rotate(${i * 30})"/>`).join('')}<circle r="17" fill="#e8a000" stroke="#8a5a00" stroke-width="2"/><path d="M0 7 L-9 -2 Q-12 -9 -6 -10 Q-2 -10 0 -6 Q2 -10 6 -10 Q12 -9 9 -2 Z" fill="#c2161f"/></g>`),
};

// ---------- Astronomische Symbole (als Pfade, damit keine Schrift nötig ist) ----------
export function planetSym(name, x, y, s, c = '#222') {
  const w = s * 0.08;
  const cx = x + s / 2;
  const st = `stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"`;
  switch (name) {
    case 'sonne':
      return `<circle cx="${cx}" cy="${y + s / 2}" r="${s * 0.3}" ${st}/><circle cx="${cx}" cy="${y + s / 2}" r="${s * 0.06}" fill="${c}"/>`;
    case 'mond':
      return `<path d="M ${cx + s * 0.05} ${y + s * 0.15} A ${s * 0.32} ${s * 0.32} 0 1 0 ${cx + s * 0.05} ${y + s * 0.85} A ${s * 0.24} ${s * 0.3} 0 1 1 ${cx + s * 0.05} ${y + s * 0.15} Z" fill="${c}"/>`;
    case 'merkur':
      return `<path d="M ${cx - s * 0.17} ${y + s * 0.08} A ${s * 0.17} ${s * 0.13} 0 0 0 ${cx + s * 0.17} ${y + s * 0.08}" ${st}/><circle cx="${cx}" cy="${y + s * 0.38}" r="${s * 0.16}" ${st}/><path d="M ${cx} ${y + s * 0.54} V ${y + s * 0.92} M ${cx - s * 0.14} ${y + s * 0.76} H ${cx + s * 0.14}" ${st}/>`;
    case 'venus':
      return `<circle cx="${cx}" cy="${y + s * 0.33}" r="${s * 0.21}" ${st}/><path d="M ${cx} ${y + s * 0.54} V ${y + s * 0.94} M ${cx - s * 0.16} ${y + s * 0.76} H ${cx + s * 0.16}" ${st}/>`;
    case 'mars':
      return `<circle cx="${cx - s * 0.08}" cy="${y + s * 0.6}" r="${s * 0.22}" ${st}/><path d="M ${cx + s * 0.08} ${y + s * 0.44} L ${cx + s * 0.34} ${y + s * 0.16} M ${cx + s * 0.12} ${y + s * 0.16} H ${cx + s * 0.34} V ${y + s * 0.38}" ${st}/>`;
    case 'jupiter':
      return `<path d="M ${cx - s * 0.28} ${y + s * 0.28} Q ${cx - s * 0.2} ${y + s * 0.1} ${cx - s * 0.04} ${y + s * 0.18} Q ${cx + s * 0.06} ${y + s * 0.3} ${cx - s * 0.3} ${y + s * 0.66} H ${cx + s * 0.32} M ${cx + s * 0.16} ${y + s * 0.12} V ${y + s * 0.9}" ${st}/>`;
    case 'saturn':
      return `<path d="M ${cx - s * 0.14} ${y + s * 0.08} V ${y + s * 0.62} M ${cx - s * 0.28} ${y + s * 0.24} H ${cx + s * 0.04} M ${cx - s * 0.14} ${y + s * 0.52} Q ${cx + s * 0.05} ${y + s * 0.3} ${cx + s * 0.2} ${y + s * 0.5} Q ${cx + s * 0.3} ${y + s * 0.65} ${cx + s * 0.12} ${y + s * 0.8} Q ${cx + s * 0.04} ${y + s * 0.9} ${cx + s * 0.2} ${y + s * 0.92}" ${st}/>`;
  }
  return '';
}

// Mondphase: 'neu', 'zu' (zunehmender Halbmond, rechts hell), 'voll', 'ab' (abnehmender Halbmond, links hell)
export function moon(phase, cx, cy, r, lit = '#f3e7b3', dark = '#2a2f45') {
  const base = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${dark}" stroke="#888" stroke-width="${r * 0.06}"/>`;
  if (phase === 'neu') return base;
  if (phase === 'voll') return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${lit}" stroke="#888" stroke-width="${r * 0.06}"/>`;
  const sweep = phase === 'zu' ? 1 : 0;
  return base + `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweep} ${cx} ${cy + r} Z" fill="${lit}"/>`;
}

// Kleine Symbol-Grafik für Schloss-Räder (ganzes SVG)
export function symSvg(inner, s = 64) {
  return svg(s, s, inner);
}
