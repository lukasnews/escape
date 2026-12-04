import { F, svg, text, paper, clockFace, painting, bird, planetSym, moon, symSvg } from './art.js';

const DIGITS = '0123456789'.split('');
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// ---------------------------------------------------------------------------
// Gemeinsame Gestaltung
// ---------------------------------------------------------------------------
const plate = (w, h, label) =>
  `<rect x="${w / 2 - 46}" y="${h - 46}" width="92" height="34" rx="5" fill="#c9a23a" stroke="#6b4f12" stroke-width="3"/><text x="${w / 2}" y="${h - 21}" font-family="${F.title}" font-size="24" font-weight="700" text-anchor="middle" fill="#3b2a06">${label}</text>`;

const VILLA_ENV = (extra = {}) => ({
  size: [6.4, 6.4, 3.4],
  wall: { type: 'wallpaper', base: '#4a1f22', accent: '#6e3a2c', wainscot: '#3a2414' },
  floor: { type: 'parquet', base: '#6a4326' },
  ceiling: { type: 'plaster', base: '#cfc3ad' },
  fog: '#100a07',
  ambient: 0.32,
  exposure: 1.05,
  particles: 'dust',
  trim: '#2e1c10',
  ...extra,
});

// ---------------------------------------------------------------------------
// Raum 1: Die Eingangshalle
// ---------------------------------------------------------------------------
const bild1 = painting(
  600,
  450,
  `<rect y="300" width="600" height="150" fill="#2f5d7a"/>
   <path d="M0 300 Q150 290 300 302 T600 298 V320 H0 Z" fill="#5c87a3" opacity="0.6"/>
   <path d="M420 320 L440 140 L470 140 L490 320 Z" fill="#efe9dc" stroke="#555" stroke-width="2"/>
   <rect x="436" y="190" width="38" height="22" fill="#b33"/><rect x="432" y="250" width="46" height="22" fill="#b33"/>
   <rect x="434" y="112" width="42" height="30" fill="#333"/><circle cx="455" cy="126" r="10" fill="#ffe680"/>
   <path d="M380 330 Q455 300 540 330 L540 360 L380 360 Z" fill="#3a3a32"/>
   ${bird(120, 120, 1.1)}${bird(190, 90, 0.9)}${bird(250, 150, 1)}${bird(90, 200, 0.8)}${bird(300, 70, 0.8)}
   ${plate(600, 450, 'I')}`,
  { sky: ['#9cc3dd', '#f4e1b8'] }
);

const bild2 = painting(
  600,
  450,
  `<path d="M0 260 Q150 220 320 250 T600 240 V450 H0 Z" fill="#567a3a"/>
   <path d="M0 330 Q200 300 400 330 T600 320 V450 H0 Z" fill="#3f6129"/>
   ${[60, 140, 520, 470].map((x, i) => `<rect x="${x - 6}" y="${210 + i * 8}" width="12" height="60" fill="#4a3220"/><circle cx="${x}" cy="${200 + i * 8}" r="${38 + i * 3}" fill="#2e5225"/>`).join('')}
   <path d="M230 300 L230 240 L290 210 L350 240 L350 300 Z" fill="#c9a77c" stroke="#5a3a20" stroke-width="3"/><path d="M220 244 L290 200 L360 244" fill="none" stroke="#7a2a1a" stroke-width="10"/>
   <rect x="280" y="262" width="22" height="38" fill="#5a3a20"/>
   ${bird(250, 110, 1.2)}${bird(330, 140, 1)}
   ${plate(600, 450, 'II')}`,
  { sky: ['#8fb0c9', '#f1d9a8'] }
);

const bild3 = painting(
  600,
  450,
  `<path d="M0 320 L110 170 L190 260 L300 110 L400 240 L470 180 L600 300 V450 H0 Z" fill="#6c7a8a"/>
   <path d="M270 150 L300 110 L330 150 L315 145 L300 158 L285 146 Z" fill="#fff"/>
   <path d="M90 200 L110 170 L130 200 L118 196 L110 206 L100 196 Z" fill="#fff"/>
   <path d="M0 360 Q300 320 600 360 V450 H0 Z" fill="#4c5f3a"/>
   ${bird(60, 90, 0.7)}${bird(110, 70, 0.8)}${bird(160, 95, 0.7)}${bird(410, 60, 0.9)}${bird(460, 90, 0.8)}${bird(520, 70, 0.7)}${bird(380, 120, 0.7)}${bird(560, 125, 0.6)}
   ${plate(600, 450, 'III')}`,
  { sky: ['#b7c7d6', '#f6e3c6'] }
);

const zettel1 = paper(
  520,
  420,
  'old',
  text(
    [
      'Liebe Erbin, lieber Erbe,',
      '',
      'meine Bilder hüten den Code',
      'des Schlüsselkastens.',
      'Zähle die Vögel auf jedem Bild',
      'und lies die Zahlen in der Reihenfolge',
      'der Messingschilder.',
      '                          – A. K.',
    ],
    { x: 40, y: 62, size: 30, font: F.hand, lh: 1.25 }
  )
);

const keyboxFront = svg(
  200,
  260,
  `<rect width="200" height="260" fill="#5c3a1e"/><rect x="14" y="14" width="172" height="232" fill="none" stroke="#2a1a0a" stroke-width="6"/>
   <text x="100" y="70" font-family="${F.title}" font-size="22" text-anchor="middle" fill="#d8b860">SCHLÜSSEL</text>
   <rect x="40" y="130" width="120" height="50" rx="6" fill="#222" stroke="#c9a23a" stroke-width="4"/>
   ${[0, 1, 2].map((i) => `<rect x="${52 + i * 34}" y="138" width="28" height="34" fill="#ddd"/><text x="${66 + i * 34}" y="164" font-family="${F.mono}" font-size="22" text-anchor="middle" fill="#222">0</text>`).join('')}`
);

const room1 = {
  id: 'c1r1',
  title: 'Die Eingangshalle',
  intro: 'Die schwere Haustür fällt hinter dir ins Schloss. Staub tanzt im Licht des Kronleuchters. Irgendwo tickt eine Uhr.',
  auftrag: 'Finde den Weg aus der Eingangshalle in den Flur – die Tür dorthin ist abgeschlossen. Ein alter Mantel an der Garderobe wäre ein guter Anfang.',
  outro: 'Knarrend schwingt die Tür auf. Dahinter riecht es nach altem Papier und Leder – Anselms Bibliothek.',
  env: VILLA_ENV({ lights: [{ pos: [0, 2.9, 0], color: '#ffcf8a', intensity: 14, dist: 12, shadow: true }] }),
  items: {
    lampe: { name: 'Taschenlampe', icon: 'lampe', desc: 'Eine alte, aber funktionierende Taschenlampe.' },
    zettel: { name: 'Zettel', icon: 'zettel', desc: 'Ein vergilbter Zettel mit Großonkel Anselms Handschrift.', view: 'zettel' },
    schluessel: { name: 'Messingschlüssel', icon: 'schluessel', desc: 'Ein schwerer Schlüssel aus Messing.' },
  },
  views: {
    bild1: { title: 'Gemälde mit Schild „I“', svg: bild1 },
    bild2: { title: 'Gemälde mit Schild „II“', svg: bild2 },
    bild3: { title: 'Gemälde mit Schild „III“', svg: bild3 },
    zettel: { title: 'Zettel', svg: zettel1 },
  },
  locks: {
    kasten: {
      type: 'dial',
      title: 'Schlüsselkasten',
      wheels: 3,
      alphabet: DIGITS,
      code: '528',
      clues: ['zettel', 'bild1', 'bild2', 'bild3'],
      solve: [['give', 'schluessel'], ['say', 'Klick! Der Kasten springt auf. Darin hängt ein Messingschlüssel – er glänzt genau wie das Schlüsselloch der Flurtür.']],
    },
  },
  objects: [
    {
      id: 'tuer',
      name: 'Tür zum Flur',
      prop: 'door',
      at: { wall: 0, x: 0 },
      p: { style: 'wood', deco: 'keyhole', open: 'tuer_offen' },
      rules: [
        { use: 'schluessel', do: [['take', 'schluessel'], ['set', 'tuer_offen'], ['sound', 'door'], ['say', 'Der Schlüssel dreht sich knirschend. Die Tür ist offen!'], ['exit']] },
        { do: [['say', 'Abgeschlossen. Das Schlüsselloch glänzt messingfarben.']] },
      ],
    },
    { id: 'b3', name: 'Gemälde', prop: 'panel', at: { wall: 0, x: -2.05, y: 1.25 }, p: { w: 1.1, h: 0.82, art: 'bild3', frame: 'gold' }, rules: [{ do: [['view', 'bild3']] }] },
    { id: 'kasten', name: 'Schlüsselkasten', prop: 'box', at: { wall: 0, x: 1.75, y: 1.15, z: 0 }, p: { w: 0.4, h: 0.52, d: 0.14, mat: 'wood', color: '#5c3a1e', front: keyboxFront, frontOpen: 'ok:kasten' }, rules: [
      { if: '!ok:kasten', do: [['lock', 'kasten']] },
      { do: [['say', 'Der Schlüsselkasten ist leer.']] },
    ] },
    { id: 'b1', name: 'Gemälde', prop: 'panel', at: { wall: 1, x: 0, y: 1.45 }, p: { w: 1.1, h: 0.82, art: 'bild1', frame: 'gold' }, rules: [{ do: [['view', 'bild1']] }] },
    {
      id: 'kommode',
      name: 'Kommode',
      prop: 'dresser',
      at: { wall: 1, x: 0, z: 0.05 },
      p: { w: 1.5, h: 0.95, d: 0.5, color: '#4a2c16', legs: 0.14 },
      rules: [
        { use: 'lampe', if: '!zettel_gefunden', do: [['set', 'zettel_gefunden'], ['give', 'zettel'], ['say', 'Im Lichtkegel glitzert etwas unter der Kommode: ein zusammengefalteter Zettel!']] },
        { use: 'lampe', do: [['say', 'Unter der Kommode liegt nur noch Staub.']] },
        { if: '!zettel_gefunden', do: [['say', 'Unter der Kommode liegt etwas – aber dort ist es stockdunkel.']] },
        { do: [['say', 'Die Schubladen der Kommode sind leer.']] },
      ],
    },
    { prop: 'vase', at: { wall: 1, x: -0.45, y: 0.95, z: 0.25 }, p: { color: '#2a4a6a', h: 0.4 } },
    {
      id: 'haustuer',
      name: 'Haustür',
      prop: 'door',
      at: { wall: 2, x: 0 },
      p: { style: 'wood', deco: 'keyhole', color: '#3a2210', w: 1.3 },
      rules: [{ do: [['say', 'Die Haustür ist hinter dir ins Schloss gefallen. Kein Weg zurück.']] }],
    },
    {
      id: 'garderobe',
      name: 'Garderobe',
      prop: 'coatrack',
      at: { wall: 2, x: 1.9, z: 0.35 },
      rules: [
        { if: '!mantel_leer', do: [['set', 'mantel_leer'], ['give', 'lampe'], ['say', 'In der Tasche des alten Mantels steckt eine Taschenlampe.']] },
        { do: [['say', 'Ein alter Wollmantel. Die Taschen sind leer.']] },
      ],
    },
    { prop: 'umbrella', at: { wall: 2, x: -1.9, z: 0.3 } },
    { id: 'b2', name: 'Gemälde', prop: 'panel', at: { wall: 3, x: 0.9, y: 1.45 }, p: { w: 1.1, h: 0.82, art: 'bild2', frame: 'gold' }, rules: [{ do: [['view', 'bild2']] }] },
    { prop: 'sidetable', at: { wall: 3, x: -1.2, z: 0.3 }, p: { color: '#3a2414' } },
    { prop: 'candle', at: { wall: 3, x: -1.2, y: 0.8, z: 0.5 }, p: { lit: true } },
    { prop: 'plant', at: { wall: 3, x: 2.3, z: 0.4 } },
    { prop: 'chandelier', at: { ceiling: true } },
    { prop: 'rug', at: { floor: true }, p: { w: 3.2, d: 2.2, color: '#6b1f1f', border: '#c9a23a' } },
    { prop: 'cat', at: { wall: 3, x: 0.6, z: 0.75 }, p: { color: '#c8803a' } },
    { prop: 'cobweb', at: { wall: 0, x: -3.15, y: 3.38 } },
    { prop: 'flowers', at: { wall: 1, x: 0.5, y: 0.95, z: 0.25 } },
  ],
  hints: [
    { until: 'mantel_leer', text: ['Schau dich um – manche Dinge in der Halle wurden lange nicht mehr benutzt.', 'An der Garderobe hängt noch ein Mantel.', 'Klicke auf die Garderobe: Im Mantel steckt eine Taschenlampe.'] },
    { until: 'zettel_gefunden', text: ['Wo ist es so dunkel, dass man Licht braucht?', 'Unter der Kommode liegt etwas.', 'Wähle die Taschenlampe im Inventar aus und klicke dann auf die Kommode.'] },
    { until: 'ok:kasten', text: ['Lies den Zettel genau (im Inventar auswählen und „Ansehen“).', 'Es gibt drei Gemälde mit Messingschildern I, II und III. Zähle auf jedem die Vögel.', 'Bild I: 5 Vögel, Bild II: 2 Vögel, Bild III: 8 Vögel – Code 528.'] },
    { until: 'tuer_offen', text: ['Du hast einen Schlüssel – wo passt er?', 'Die Tür an der Stirnseite hat ein Messing-Schlüsselloch.', 'Wähle den Messingschlüssel aus und klicke auf die Tür zum Flur.'] },
  ],
  solution: [['click', 'garderobe'], ['use', 'lampe', 'kommode'], ['inspect', 'zettel'], ['click', 'b1'], ['click', 'b2'], ['click', 'b3'], ['click', 'kasten'], ['code', 'kasten', '528'], ['use', 'schluessel', 'tuer']],
};

// ---------------------------------------------------------------------------
// Raum 2: Die Bibliothek
// ---------------------------------------------------------------------------
function bookshelfSvg() {
  // 3 Regalböden mit Buchrücken; 4 farbige Bände mit Nummern
  const browns = ['#5a3a22', '#3b2616', '#6e4a2c', '#2a2420', '#4d3a2a', '#7a5a3a', '#1e1a18', '#5f4630', '#3a3a3a', '#8a6a48'];
  const special = { '0-6': ['#c0262d', 'Bd. 7'], '1-3': ['#1f4fa8', 'Bd. 2'], '1-11': ['#2c8a3a', 'Bd. 4'], '2-8': ['#e3c21a', 'Bd. 9'] };
  let out = `<rect width="900" height="640" fill="#2a170c"/>`;
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let s = 0; s < 3; s++) {
    const y0 = 30 + s * 200;
    out += `<rect x="0" y="${y0 + 170}" width="900" height="22" fill="#4a2a14"/>`;
    let x = 30;
    for (let b = 0; x < 860; b++) {
      const key = `${s}-${b}`;
      const w = 34 + Math.floor(rnd() * 22);
      const h = 120 + Math.floor(rnd() * 45);
      const sp = special[key];
      const col = sp ? sp[0] : browns[Math.floor(rnd() * browns.length)];
      out += `<rect x="${x}" y="${y0 + 170 - h}" width="${w}" height="${h}" fill="${col}" stroke="#110a05" stroke-width="2"/>`;
      out += `<rect x="${x + 3}" y="${y0 + 170 - h + 14}" width="${w - 6}" height="5" fill="#c9a23a" opacity="0.7"/><rect x="${x + 3}" y="${y0 + 160}" width="${w - 6}" height="4" fill="#c9a23a" opacity="0.6"/>`;
      if (sp) out += `<text x="${x + w / 2}" y="${y0 + 170 - h / 2}" font-family="${F.title}" font-size="17" font-weight="700" fill="${sp[0] === '#e3c21a' ? '#2a2000' : '#fff4d0'}" text-anchor="middle" transform="rotate(-90 ${x + w / 2} ${y0 + 170 - h / 2})">${sp[1]}</text>`;
      x += w + 3;
    }
  }
  return svg(900, 640, out);
}

const MAPW = 1400;
const MAPH = 760;
const proj = (lon, lat) => [((lon + 180) / 360) * MAPW, ((80 - lat) / 140) * MAPH];
const poly = (pts) => 'M ' + pts.map(([lo, la]) => proj(lo, la).map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z';
const CONT = [
  [[-168, 66], [-140, 70], [-95, 72], [-78, 62], [-60, 52], [-67, 44], [-76, 35], [-81, 25], [-90, 29], [-97, 26], [-97, 18], [-88, 15], [-78, 8], [-84, 10], [-92, 14], [-105, 20], [-112, 30], [-118, 33], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60]],
  [[-78, 8], [-60, 10], [-50, 0], [-35, -6], [-39, -15], [-43, -23], [-48, -28], [-58, -38], [-65, -42], [-68, -55], [-73, -50], [-75, -40], [-71, -20], [-81, -5], [-80, 2]],
  [[-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [5, 53], [8, 55], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [60, 70], [80, 73], [100, 77], [140, 72], [180, 68], [170, 60], [160, 58], [142, 50], [140, 40], [128, 35], [122, 30], [120, 22], [108, 20], [105, 10], [100, 13], [98, 8], [92, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [52, 30], [48, 30], [35, 36], [28, 37], [26, 40], [22, 37], [20, 40], [16, 38], [12, 44], [8, 44], [3, 42], [-5, 36]],
  [[-17, 21], [-10, 30], [-6, 35], [10, 37], [20, 32], [32, 31], [34, 28], [43, 12], [51, 12], [40, -2], [40, -15], [35, -25], [28, -33], [20, -35], [17, -28], [12, -15], [13, -5], [8, 4], [-8, 4], [-15, 10]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [116, -35]],
  [[-5, 50], [1, 51], [-0.5, 54], [-2, 57], [-5, 58], [-6, 56], [-3, 54], [-5, 52]],
  [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [139, 42], [136, 36], [131, 34]],
  [[-50, 60], [-20, 65], [-22, 72], [-30, 80], [-60, 80], [-70, 76], [-55, 66]],
];
// [Name, lon, lat, Beschriftung links?, Nummer (nur unter der Lupe)]
const CITIES = [
  ['Edinburgh', -3.2, 55.9, true, 4],
  ['Amsterdam', 4.9, 52.4, false, 1],
  ['Paris', 2.35, 48.9, true, 0],
  ['Wien', 16.4, 48.2, false, 0],
  ['Neapel', 14.3, 40.9, false, 2],
  ['Kairo', 31.2, 30.0, false, 3],
  ['Rio de Janeiro', -43.2, -22.9, false, 5],
  ['New York', -74, 40.7, true, 0],
  ['Tokio', 139.7, 35.7, true, 0],
  ['Kapstadt', 18.4, -33.9, false, 0],
  ['Bombay', 72.9, 19.1, false, 0],
];
function worldMap(secret) {
  let g = `<rect width="${MAPW}" height="${MAPH}" fill="#e6d3a3"/><rect width="${MAPW}" height="${MAPH}" fill="#c9b27a" opacity="0.25"/>`;
  for (let lon = -180; lon <= 180; lon += 30) g += `<line x1="${proj(lon, 0)[0]}" y1="0" x2="${proj(lon, 0)[0]}" y2="${MAPH}" stroke="#8a6f3e" stroke-opacity="0.35" stroke-width="1.5"/>`;
  for (let lat = -60; lat <= 80; lat += 20) g += `<line x1="0" y1="${proj(0, lat)[1]}" x2="${MAPW}" y2="${proj(0, lat)[1]}" stroke="#8a6f3e" stroke-opacity="0.35" stroke-width="1.5"/>`;
  for (const c of CONT) g += `<path d="${poly(c)}" fill="#b89a5c" stroke="#5a4320" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const [n, lo, la, left, num] of CITIES) {
    const [x, y] = proj(lo, la);
    g += `<circle cx="${x}" cy="${y}" r="4.5" fill="#7a1a10"/>`;
    g += `<text x="${left ? x - 9 : x + 9}" y="${y + 5}" font-family="${F.serif}" font-size="15" font-style="italic" text-anchor="${left ? 'end' : 'start'}" fill="#2a1a08">${n}</text>`;
    if (num) {
      if (secret) g += `<circle cx="${x}" cy="${y - 13}" r="5" fill="#fff8e0" stroke="#7a1a10" stroke-width="0.8"/><text x="${x}" y="${y - 10.6}" font-family="${F.sans}" font-size="7" font-weight="700" text-anchor="middle" fill="#7a1a10">${num}</text>`;
      else g += `<circle cx="${x}" cy="${y - 13}" r="1.6" fill="#7a1a10" opacity="0.7"/>`;
    }
  }
  g += `<rect x="40" y="${MAPH - 120}" width="420" height="88" rx="6" fill="#efe2bf" stroke="#5a4320" stroke-width="3"/>`;
  g += text(['Die Reisen des A. Kessler', 'Nur ein geschärfter Blick erkennt ihre Reihenfolge.'], { x: 60, y: MAPH - 82, size: 22, font: F.serif, lh: 1.5 });
  g += `<rect x="6" y="6" width="${MAPW - 12}" height="${MAPH - 12}" fill="none" stroke="#5a4320" stroke-width="6"/>`;
  return svg(MAPW, MAPH, g);
}

const tagebuch = paper(
  640,
  560,
  'old',
  text(
    [
      '<tspan font-weight="700">12. März</tspan>',
      'Endlich sind meine vier Lieblingsbände',
      'in farbiges Leder gebunden. Im Regal stehen',
      'sie, wie es ihnen gefällt – doch ich lese sie',
      'stets in der Reihenfolge der Farben',
      'des Regenbogens.',
      '',
      'Ihre Bandnummern, in dieser Reihenfolge,',
      'öffnen meinen Schreibtisch.',
    ],
    { x: 46, y: 70, size: 30, font: F.hand, lh: 1.32 }
  )
);

const portrait = painting(
  480,
  600,
  `<rect width="480" height="600" fill="#2b1d14"/>
   <ellipse cx="240" cy="560" rx="200" ry="170" fill="#1d1410"/>
   <rect x="190" y="320" width="100" height="90" fill="#e8d8c0"/>
   <ellipse cx="240" cy="250" rx="85" ry="105" fill="#d9b48f"/>
   <path d="M160 220 Q170 120 240 125 Q310 120 320 220 Q300 170 240 165 Q180 170 160 220 Z" fill="#cfcfcf"/>
   <path d="M190 300 Q240 340 290 300 Q270 360 240 362 Q210 360 190 300 Z" fill="#dcdcdc"/>
   <circle cx="208" cy="240" r="9" fill="#2a2a2a"/><circle cx="272" cy="240" r="9" fill="#2a2a2a"/>
   <circle cx="272" cy="240" r="24" fill="none" stroke="#c9a23a" stroke-width="3"/>
   <path d="M120 600 Q130 420 240 410 Q350 420 360 600 Z" fill="#1d1410"/>
   ${plate(480, 600, 'A. K.')}`,
  { sky: ['#3a2a1c', '#2b1d14'] }
);

const room2 = {
  id: 'c1r2',
  title: 'Die Bibliothek',
  intro: 'Bücher bis unter die Decke. Es riecht nach Leder, Staub und kaltem Kaminfeuer.',
  auftrag: 'Die Tür der Bibliothek hat ein Buchstabenschloss. Anselm hat bestimmt Spuren hinterlassen – vielleicht dort, wo er am liebsten gelesen hat.',
  outro: 'Das Buchstabenschloss gibt nach. Aus dem Nebenraum dringt leises Ticken – unzählige Uhren, die noch immer laufen.',
  env: VILLA_ENV({
    wall: { type: 'wood', base: '#3a2414', accent: '#2a180c' },
    floor: { type: 'parquet', base: '#5a3820' },
    lights: [{ pos: [0, 2.9, 0], color: '#ffc98a', intensity: 9, dist: 12, shadow: true }],
  }),
  items: {
    tagebuch: { name: 'Tagebuch', icon: 'buch', desc: 'Anselms Tagebuch. Ein Eselsohr markiert eine Seite.', view: 'tagebuch' },
    lupe: { name: 'Lupe', icon: 'lupe', desc: 'Eine schwere Lupe mit Messinggriff.' },
  },
  views: {
    regal: { title: 'Bücherregal', svg: bookshelfSvg() },
    tagebuch: { title: 'Tagebuch – markierte Seite', svg: tagebuch },
    karte: {
      title: 'Weltkarte',
      svg: worldMap(false),
      reveal: { item: 'lupe', mode: 'lens', svg: worldMap(true), label: 'Lupe benutzen' },
    },
    portrait: { title: 'Porträt', svg: portrait },
  },
  locks: {
    schublade: {
      type: 'dial',
      title: 'Schreibtischschublade',
      wheels: 4,
      alphabet: DIGITS,
      code: '7942',
      clues: ['regal', 'tagebuch'],
      solve: [['give', 'lupe'], ['say', 'Die Schublade gleitet auf. Darin liegt Anselms Lupe – manche Dinge in diesem Raum sind wohl zu klein für das bloße Auge.']],
    },
    tuer: {
      type: 'dial',
      title: 'Buchstabenschloss der Tür',
      wheels: 5,
      alphabet: LETTERS,
      code: 'ANKER',
      clues: ['karte+'],
      solve: [['set', 'tuer_offen'], ['sound', 'door'], ['say', 'ANKER – nach all seinen Reisen hat Anselm hier seinen Anker geworfen. Die Tür schwingt auf!'], ['exit']],
    },
  },
  objects: [
    { id: 'tuer', name: 'Tür mit Buchstabenschloss', prop: 'door', at: { wall: 0, x: 1.7 }, p: { style: 'wood', deco: 'letters', open: 'tuer_offen' }, rules: [{ do: [['lock', 'tuer']] }] },
    { id: 'karte', name: 'Weltkarte', prop: 'panel', at: { wall: 0, x: -1.15, y: 1.0 }, p: { w: 1.9, h: 1.03, art: 'karte', frame: 'wood' }, rules: [{ do: [['view', 'karte']] }] },
    { id: 'regal', name: 'Bücherregal', prop: 'bookshelf', at: { wall: 1, x: 0, z: 0.02 }, p: { w: 3.4, h: 2.7, d: 0.4, art: 'regal' }, rules: [{ do: [['view', 'regal']] }] },
    { prop: 'ladder', at: { wall: 1, x: 2.2, z: 0.45 } },
    { prop: 'fireplace', at: { wall: 2, x: 0 }, p: { lit: false } },
    { id: 'portrait', name: 'Porträt', prop: 'panel', at: { wall: 2, x: 0, y: 1.6 }, p: { w: 0.66, h: 0.82, art: 'portrait', frame: 'gold' }, rules: [{ do: [['view', 'portrait'], ['say', 'Großonkel Anselm. Er scheint dich durch sein Monokel zu mustern.']] }] },
    {
      id: 'sessel',
      name: 'Lesesessel',
      prop: 'armchair',
      at: { wall: 2, x: -2.0, z: 0.6 },
      p: { color: '#5a1a1a' },
      rules: [
        { if: '!tagebuch_genommen', do: [['set', 'tagebuch_genommen'], ['give', 'tagebuch'], ['say', 'Zwischen den Polstern steckt ein in Leder gebundenes Tagebuch.']] },
        { do: [['say', 'Ein bequemer, abgewetzter Sessel.']] },
      ],
    },
    { prop: 'globe', at: { wall: 2, x: 2.0, z: 0.5 } },
    {
      id: 'schreibtisch',
      name: 'Schreibtisch',
      prop: 'desk',
      at: { wall: 3, x: 0, z: 0.1 },
      p: { w: 1.8, d: 0.8, color: '#3d2414', lockDrawer: true, open: 'ok:schublade' },
      rules: [
        { if: '!ok:schublade', do: [['lock', 'schublade']] },
        { do: [['say', 'Die Schublade ist leer.']] },
      ],
    },
    { prop: 'desklamp', at: { wall: 3, x: -0.6, y: 0.78, z: 0.3 } },
    { prop: 'books', at: { wall: 3, x: 0.55, y: 0.78, z: 0.3 } },
    { prop: 'chair', at: { wall: 3, x: 0, z: 1.05 }, p: { color: '#3d2414' } },
    { prop: 'rug', at: { floor: true }, p: { w: 3.0, d: 2.0, color: '#1f3a4a', border: '#b08a3a' } },
    { prop: 'fern', at: { wall: 0, x: -2.6, z: 0.4 } },
    { prop: 'bookpile', at: { wall: 3, x: 1.9, z: 0.45 } },
    { prop: 'cobweb', at: { wall: 1, x: 3.15, y: 3.38 }, p: { mirror: true } },
    { prop: 'candles', at: { wall: 2, x: 2.6, z: 0.35 }, p: { n: 4 } },
  ],
  hints: [
    { until: 'tagebuch_genommen', text: ['Wo würde ein Bücherfreund ein persönliches Buch liegen lassen?', 'Schau dir den Lesesessel am Kamin an.', 'Klicke auf den Sessel – dort steckt das Tagebuch.'] },
    { until: 'ok:schublade', text: ['Lies die markierte Seite im Tagebuch und betrachte das Regal.', 'Vier Bände sind farbig und haben Nummern. Regenbogen: Rot – Orange – Gelb – Grün – Blau – Violett.', 'Rot = 7, Gelb = 9, Grün = 4, Blau = 2 → 7942.'] },
    { until: 'ok:tuer', text: ['Die Lupe zeigt Dinge, die zu klein für das bloße Auge sind.', 'Öffne die Weltkarte und benutze dort die Lupe. Neben fünf Städten stehen winzige Zahlen.', '1 Amsterdam, 2 Neapel, 3 Kairo, 4 Edinburgh, 5 Rio – die Anfangsbuchstaben ergeben ANKER.'] },
  ],
  solution: [['click', 'sessel'], ['inspect', 'tagebuch'], ['click', 'regal'], ['click', 'schreibtisch'], ['code', 'schublade', '7942'], ['reveal', 'karte'], ['click', 'tuer'], ['code', 'tuer', 'ANKER']],
};

// ---------------------------------------------------------------------------
// Raum 3: Die Werkstatt
// ---------------------------------------------------------------------------
const clockSizes = { uhr_w: ['Winzige Wanduhr', 6, 0.15], uhr_k: ['Kleine Wanduhr', 2, 0.23], uhr_m: ['Mittelgroße Wanduhr', 9, 0.31], uhr_g: ['Große Wanduhr', 5, 0.43] };
const clockViews = {};
for (const [id, [title, h, r]] of Object.entries(clockSizes)) {
  clockViews[id] = { title, svg: clockFace(h, 0, { size: 420, ring: id === 'uhr_g' ? '#3a2a14' : id === 'uhr_w' ? '#b08a30' : '#6b4a1f', roman: id !== 'uhr_k', label: title.split(' ')[0] }) };
}
const uhrzettel = paper(
  560,
  380,
  'old',
  text(
    ['Meine Werkstatt schläft nie.', 'Vier Wanduhren wachen über sie.', 'Ihre Stundenzeiger öffnen die Tür –', 'von der kleinsten bis zur größten.', '                          – A. K.'],
    { x: 40, y: 70, size: 32, font: F.hand, lh: 1.32 }
  )
);
const keypadFront = svg(
  180,
  260,
  `<rect width="180" height="260" rx="10" fill="#2b2b2b" stroke="#c9a23a" stroke-width="5"/><rect x="20" y="18" width="140" height="40" fill="#0d1a10"/>
   ${[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map((n, i) => `<rect x="${24 + (i % 3) * 46}" y="${72 + Math.floor(i / 3) * 44}" width="38" height="36" rx="5" fill="#d9cfb5"/><text x="${43 + (i % 3) * 46}" y="${97 + Math.floor(i / 3) * 44}" font-family="${F.sans}" font-size="20" text-anchor="middle" fill="#222">${n}</text>`).join('')}`
);

const room3 = {
  id: 'c1r3',
  title: 'Die Werkstatt',
  intro: 'Überall Zahnräder, Federn und halbfertige Uhrwerke. Hier hat Anselm Tag und Nacht gearbeitet.',
  auftrag: 'Die Tür der Werkstatt verlangt einen Zahlencode. Anselms Uhrwerk steht still – auf der Werkbank findest du sicher etwas Brauchbares.',
  outro: 'Hinter der Werkstatt führt ein schmaler Flur weiter. Von irgendwoher klingt eine verstimmte Melodie.',
  env: VILLA_ENV({
    wall: { type: 'brick', base: '#6a3a28', accent: '#4a2a1c' },
    floor: { type: 'planks', base: '#4a3424' },
    ceiling: { type: 'beams', base: '#3a2a1e' },
    lights: [{ pos: [0, 2.9, 0], color: '#ffd9a0', intensity: 11, dist: 12, shadow: true }],
  }),
  items: {
    zahnrad: { name: 'Zahnrad', icon: 'zahnrad', desc: 'Ein Messingzahnrad mit zehn Zähnen.' },
    pendel: { name: 'Pendel', icon: 'pendel', desc: 'Ein Uhrpendel mit goldener Scheibe.' },
    uhrzettel: { name: 'Karte aus der Standuhr', icon: 'zettel', desc: 'Eine Karte mit Anselms Handschrift.', view: 'uhrzettel' },
  },
  views: { ...clockViews, uhrzettel: { title: 'Karte aus der Standuhr', svg: uhrzettel } },
  locks: {
    tuer: { type: 'keypad', title: 'Tastenfeld der Tür', length: 4, code: '6295', clues: ['uhrzettel', 'uhr_w', 'uhr_k', 'uhr_m', 'uhr_g'], solve: [['set', 'tuer_offen'], ['sound', 'door'], ['say', 'Ein Piepen, dann ein Klacken – vier Uhren, eine Tür. Die Werkstatt lässt dich gehen.'], ['exit']] },
  },
  objects: [
    { id: 'tuer', name: 'Tür mit Tastenfeld', prop: 'door', at: { wall: 0, x: 1.8 }, p: { style: 'wood', deco: 'keypad', open: 'tuer_offen' }, rules: [{ do: [['lock', 'tuer']] }] },
    {
      id: 'uhrwerk',
      name: 'Großes Uhrwerk',
      prop: 'gearwork',
      at: { wall: 0, x: -1.1, y: 0.75 },
      p: { running: 'werk_laeuft' },
      rules: [
        { use: 'zahnrad', do: [['take', 'zahnrad'], ['set', 'werk_laeuft'], ['give', 'pendel'], ['sound', 'mech'], ['say', 'Das Zahnrad passt genau! Das Uhrwerk setzt sich ratternd in Bewegung, eine Klappe springt auf. Darin liegt ein Pendel – fehlt das nicht irgendwo?']] },
        { if: '!werk_laeuft', do: [['say', 'Ein riesiges Uhrwerk. In der Mitte fehlt ein Zahnrad – die Lücke ist deutlich zu sehen.']] },
        { do: [['say', 'Das Uhrwerk tickt zufrieden vor sich hin.']] },
      ],
    },
    { id: 'uhr_k', name: 'Wanduhr', prop: 'wallclock', at: { wall: 0, x: 1.8, y: 2.72 }, p: { r: 0.23, art: 'uhr_k' }, rules: [{ do: [['view', 'uhr_k']] }] },
    {
      id: 'werkbank',
      name: 'Werkbank',
      prop: 'workbench',
      at: { wall: 1, x: -0.2, z: 0.05 },
      rules: [
        { if: '!zahnrad_genommen', do: [['set', 'zahnrad_genommen'], ['give', 'zahnrad'], ['say', 'Zwischen Feilen und Schraubendrehern liegt ein Messingzahnrad.']] },
        { do: [['say', 'Feilen, Zangen, winzige Schrauben – nichts mehr, was du brauchst.']] },
      ],
    },
    { prop: 'toolwall', at: { wall: 1, x: -0.2, y: 1.25 } },
    { id: 'uhr_w', name: 'Wanduhr', prop: 'wallclock', at: { wall: 1, x: 1.75, y: 1.9 }, p: { r: 0.15, art: 'uhr_w' }, rules: [{ do: [['view', 'uhr_w']] }] },
    {
      id: 'standuhr',
      name: 'Standuhr',
      prop: 'grandfather',
      at: { wall: 2, x: -1.6, z: 0.05 },
      p: { running: 'standuhr_laeuft' },
      rules: [
        { use: 'pendel', do: [['take', 'pendel'], ['set', 'standuhr_laeuft'], ['give', 'uhrzettel'], ['sound', 'chime'], ['say', 'Du hängst das Pendel ein. Die Standuhr beginnt zu schlagen – und aus einem Geheimfach im Sockel fällt eine Karte!']] },
        { if: '!standuhr_laeuft', do: [['say', 'Eine prächtige Standuhr. Sie steht still – das Pendel fehlt.']] },
        { do: [['say', 'Die Standuhr tickt gleichmäßig.']] },
      ],
    },
    { id: 'uhr_m', name: 'Wanduhr', prop: 'wallclock', at: { wall: 2, x: 1.1, y: 1.85 }, p: { r: 0.31, art: 'uhr_m' }, rules: [{ do: [['view', 'uhr_m']] }] },
    { prop: 'crate', at: { wall: 2, x: 2.3, z: 0.4 }, p: { s: 0.6 } },
    { id: 'uhr_g', name: 'Wanduhr', prop: 'wallclock', at: { wall: 3, x: 0.3, y: 1.8 }, p: { r: 0.43, art: 'uhr_g' }, rules: [{ do: [['view', 'uhr_g']] }] },
    { prop: 'cabinet', at: { wall: 3, x: -1.9, z: 0.02 }, p: { w: 1.0, h: 2.0, d: 0.45, color: '#4a3020' } },
    { prop: 'stool', at: { wall: 1, x: 0.6, z: 1.1 } },
    { prop: 'hanglamp', at: { ceiling: true } },
    { prop: 'cat', at: { wall: 3, x: 1.4, z: 0.55 }, p: { color: '#2a2a2c' } },
    { prop: 'cobweb', at: { wall: 3, x: -3.15, y: 3.38 } },
    { prop: 'rope', at: { wall: 2, x: 0.3, z: 0.45 } },
  ],
  hints: [
    { until: 'zahnrad_genommen', text: ['Wo arbeitet ein Uhrmacher?', 'Auf der Werkbank liegt allerlei Kleinkram.', 'Klicke auf die Werkbank, um das Zahnrad zu nehmen.'] },
    { until: 'werk_laeuft', text: ['In welchem Mechanismus fehlt ein Zahnrad?', 'Das große Uhrwerk an der Wand hat eine Lücke.', 'Wähle das Zahnrad aus und klicke auf das große Uhrwerk.'] },
    { until: 'standuhr_laeuft', text: ['Welche Uhr steht still, weil ihr etwas fehlt?', 'Die Standuhr braucht ein Pendel.', 'Wähle das Pendel aus und klicke auf die Standuhr.'] },
    { until: 'ok:tuer', text: ['Lies die Karte aus der Standuhr. Wie viele Wanduhren hängen im Raum?', 'Vier Wanduhren in vier Größen – lies nur die Stundenzeiger, von klein nach groß.', 'Winzig: 6, klein: 2, mittel: 9, groß: 5 → 6295.'] },
  ],
  solution: [['click', 'werkbank'], ['use', 'zahnrad', 'uhrwerk'], ['use', 'pendel', 'standuhr'], ['inspect', 'uhrzettel'], ['click', 'uhr_w'], ['click', 'uhr_k'], ['click', 'uhr_m'], ['click', 'uhr_g'], ['click', 'tuer'], ['code', 'tuer', '6295']],
};

// ---------------------------------------------------------------------------
// Raum 4: Das Musikzimmer
// ---------------------------------------------------------------------------
// Violinschlüssel-System: Linien E4 G4 H4 D5 F5 (von unten). y-Positionen
function staff(x0, y0, w, gap) {
  return [0, 1, 2, 3, 4].map((i) => `<line x1="${x0}" y1="${y0 + i * gap}" x2="${x0 + w}" y2="${y0 + i * gap}" stroke="#333" stroke-width="2"/>`).join('');
}
// Notenposition: Schritt 0 = E4 (unterste Linie), 1 = F4, 2 = G4 ... ; y = unterste Linie - Schritt*gap/2
const STEP = { D4: -1, E4: 0, F4: 1, G4: 2, A4: 3, H4: 4, C5: 5, D5: 6, E5: 7, F5: 8, G5: 9 };
function note(x, step, bottomY, gap, col = '#111') {
  const y = bottomY - (step * gap) / 2;
  let ledger = '';
  if (step <= -2) ledger = `<line x1="${x - 18}" y1="${bottomY + gap}" x2="${x + 18}" y2="${bottomY + gap}" stroke="#333" stroke-width="2"/>`;
  const stemUp = step < 4;
  return `${ledger}<ellipse cx="${x}" cy="${y}" rx="${gap * 0.62}" ry="${gap * 0.45}" transform="rotate(-20 ${x} ${y})" fill="${col}"/><line x1="${stemUp ? x + gap * 0.56 : x - gap * 0.56}" y1="${y}" x2="${stemUp ? x + gap * 0.56 : x - gap * 0.56}" y2="${stemUp ? y - gap * 3.3 : y + gap * 3.3}" stroke="${col}" stroke-width="2.5"/>`;
}
const clef = (x, y, s) => `<text x="${x}" y="${y}" font-family="serif" font-size="${s}" fill="#222">&#x1D11E;</text>`;
// Eigener gezeichneter Violinschlüssel (falls Schrift fehlt)
const gclef = (x, top, gap) => `<path d="M ${x + 14} ${top + gap * 5.6} Q ${x + 2} ${top + gap * 5.2} ${x + 6} ${top + gap * 4.3} Q ${x + 12} ${top + gap * 3.6} ${x + 22} ${top + gap * 4.1} Q ${x + 30} ${top + gap * 4.8} ${x + 22} ${top + gap * 5.4} Q ${x + 10} ${top + gap * 5.8} ${x + 4} ${top + gap * 4.6} Q ${x - 2} ${top + gap * 3} ${x + 16} ${top + gap * 1.6} Q ${x + 28} ${top + gap * 0.4} ${x + 22} ${top - gap * 0.9} Q ${x + 16} ${top - gap * 1.2} ${x + 14} ${top + gap * 0.4} L ${x + 18} ${top + gap * 6.2} Q ${x + 18} ${top + gap * 7} ${x + 10} ${top + gap * 6.8}" fill="none" stroke="#222" stroke-width="3.2" stroke-linecap="round"/>`;
void clef;

function sheet(withNotes) {
  const gap = 18;
  const top = 150;
  const bottom = top + 4 * gap;
  let g = text(['Für das Klavier'], { x: 320, y: 70, size: 34, font: F.serif, anchor: 'middle', style: 'font-style="italic"' });
  g += staff(50, top, 540, gap) + gclef(60, top, gap);
  g += `<line x1="590" y1="${top}" x2="590" y2="${bottom}" stroke="#333" stroke-width="2"/>`;
  g += staff(50, top + 150, 540, gap) + gclef(60, top + 150, gap);
  if (withNotes) {
    const col = '#6b3a12';
    g += note(190, STEP.D5, bottom, gap, col) + note(290, STEP.A4, bottom, gap, col) + note(390, STEP.C5, bottom, gap, col) + note(490, STEP.H4, bottom, gap, col);
  }
  g += text(['– A. K.'], { x: 520, y: 470, size: 26, font: F.hand });
  return paper(640, 500, withNotes ? 'old' : 'white', g);
}

function notenlehre() {
  const gap = 22;
  const top = 160;
  const bottom = top + 4 * gap;
  const names = ['D', 'E', 'F', 'G', 'A', 'H', 'C', 'D', 'E', 'F', 'G'];
  const steps = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  let g = `<rect width="900" height="560" fill="#f4ecd8"/><rect x="10" y="10" width="880" height="540" fill="none" stroke="#5a4320" stroke-width="4"/>`;
  g += text(['Notenlehre für Anfänger'], { x: 450, y: 80, size: 40, font: F.title, anchor: 'middle', color: '#3a2a10' });
  g += staff(40, top, 820, gap) + gclef(50, top, gap);
  steps.forEach((s, i) => {
    const x = 150 + i * 66;
    g += note(x, s, bottom, gap);
    if (s === -1) g += ''; // D4 hängt unter der Linie
    g += `<text x="${x}" y="${bottom + 110}" font-family="${F.serif}" font-size="34" font-weight="600" text-anchor="middle" fill="#7a1a10">${names[i]}</text>`;
  });
  g += text(['(Im Deutschen heißt die Note zwischen A und C „H“.)'], { x: 450, y: 420, size: 24, font: F.serif, anchor: 'middle', style: 'font-style="italic"' });
  // Mini-Klaviatur
  const keys = ['C', 'D', 'E', 'F', 'G', 'A', 'H'];
  keys.forEach((k, i) => {
    g += `<rect x="${300 + i * 44}" y="440" width="42" height="90" fill="#fff" stroke="#222" stroke-width="2"/><text x="${321 + i * 44}" y="520" font-family="${F.sans}" font-size="18" text-anchor="middle" fill="#333">${k}</text>`;
  });
  [0, 1, 3, 4, 5].forEach((i) => (g += `<rect x="${330 + i * 44}" y="440" width="26" height="55" fill="#111"/>`));
  return svg(900, 560, g);
}

const room4 = {
  id: 'c1r4',
  title: 'Das Musikzimmer',
  intro: 'Ein Flügel? Nein – ein altes Klavier, daneben ein Grammophon. Die Vorhänge sind zurückgebunden, nur der Mond scheint herein.',
  auftrag: 'Der Ausgang ist mit einem schweren eisernen Schloss gesichert. Auf dem Klavier liegt ein Notenblatt – aber kein einziger Ton steht darauf.',
  outro: 'Die schmale Treppe knarrt unter deinen Schritten. Oben, unter der Kuppel, wartet das Herzstück von Anselms Haus.',
  env: VILLA_ENV({
    wall: { type: 'wallpaper', base: '#1f3a33', accent: '#2f5a4a', wainscot: '#2a1c10' },
    floor: { type: 'parquet', base: '#5a3a22' },
    ambient: 0.26,
    lights: [{ pos: [0, 2.9, 0.4], color: '#ffd6a0', intensity: 7, dist: 10, shadow: true }],
  }),
  items: {
    streichhoelzer: { name: 'Streichhölzer', icon: 'streichhoelzer', desc: 'Eine Schachtel Streichhölzer. Noch gut gefüllt.' },
    notenblatt: { name: 'Leeres Notenblatt', icon: 'notenblatt', desc: 'Ein Notenblatt ohne Noten. Es riecht seltsam nach Zitrone.', view: 'notenblatt' },
    notenblatt2: { name: 'Notenblatt', icon: 'notenblatt2', desc: 'Durch die Wärme sind braune Noten erschienen.', view: 'notenblatt2' },
    eisenschluessel: { name: 'Eiserner Schlüssel', icon: 'eisenschluessel', desc: 'Ein schwerer, eiserner Schlüssel.' },
  },
  views: {
    notenblatt: { title: 'Notenblatt', svg: sheet(false) },
    notenblatt2: { title: 'Notenblatt (erwärmt)', svg: sheet(true) },
    notenlehre: { title: 'Lehrtafel', svg: notenlehre() },
  },
  locks: {
    klavier: {
      type: 'sequence',
      mode: 'piano',
      title: 'Klavier',
      length: 4,
      buttons: ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C', 'D', 'E', 'F', 'G'].map((n) => ({ id: n, label: n })),
      code: ['D', 'A', 'C', 'H'],
      clues: ['notenblatt2', 'notenlehre'],
      solve: [['give', 'eisenschluessel'], ['sound', 'mech'], ['say', 'Kaum ist der letzte Ton verklungen, springt eine Klappe im Klavierdeckel auf. Darin: ein eiserner Schlüssel – groß genug für ein ebenso großes Schlüsselloch.']],
    },
  },
  objects: [
    { id: 'tuer', name: 'Tür', prop: 'door', at: { wall: 0, x: -1.9 }, p: { style: 'wood', deco: 'keyhole', open: 'tuer_offen' }, rules: [
      { use: 'eisenschluessel', do: [['take', 'eisenschluessel'], ['set', 'tuer_offen'], ['sound', 'door'], ['say', 'Der eiserne Schlüssel passt. Eine schmale Treppe führt nach oben – unters Dach.'], ['exit']] },
      { do: [['say', 'Die Tür ist verschlossen. Das Schlüsselloch ist groß und aus Eisen.']] },
    ] },
    { id: 'klavier', name: 'Klavier', prop: 'piano', at: { wall: 0, x: 0.9, z: 0.02 }, rules: [
      { if: '!ok:klavier', do: [['lock', 'klavier']] },
      { do: [['say', 'Die Klappe im Klavier ist leer.']] },
    ] },
    { id: 'blatt', name: 'Notenblatt', prop: 'paper', at: { wall: 0, x: 0.9, y: 1.32, z: 0.33 }, p: { w: 0.32, h: 0.24, art: 'notenblatt', tilt: -70 }, show: '!blatt_genommen', rules: [
      { do: [['set', 'blatt_genommen'], ['give', 'notenblatt'], ['say', 'Ein Notenblatt – aber ohne eine einzige Note. Seltsam.']] },
    ] },
    { id: 'kamin', name: 'Kamin', prop: 'fireplace', at: { wall: 1, x: 0 }, p: { lit: false }, rules: [
      { if: '!hoelzer_genommen', do: [['set', 'hoelzer_genommen'], ['give', 'streichhoelzer'], ['say', 'Auf dem Kaminsims liegt eine Schachtel Streichhölzer.']] },
      { do: [['say', 'Der Kamin ist kalt. Nur Asche.']] },
    ] },
    { prop: 'panel', at: { wall: 1, x: 0, y: 1.75 }, p: { w: 0.9, h: 0.6, frame: 'gold', svg: painting(600, 400, `<path d="M0 300 Q300 200 600 300 V400 H0 Z" fill="#2a3a20"/><circle cx="460" cy="110" r="50" fill="#f4e8b0"/>`, { sky: ['#0f1a33', '#3a4a6a'] }) } },
    { id: 'lehre', name: 'Lehrtafel', prop: 'panel', at: { wall: 2, x: -0.4, y: 1.45 }, p: { w: 1.4, h: 0.87, art: 'notenlehre', frame: 'wood' }, rules: [{ do: [['view', 'notenlehre']] }] },
    { prop: 'sidetable', at: { wall: 2, x: 1.9, z: 0.3 }, p: { color: '#2a1a0c' } },
    { id: 'grammo', name: 'Grammophon', prop: 'gramophone', at: { wall: 2, x: 1.9, y: 0.78, z: 0.3 }, rules: [{ do: [['sound', 'crackle'], ['say', 'Die Nadel kratzt über eine alte Platte: „Walzer unter dem Dach“. Hübsch, aber nicht hilfreich.']] }] },
    { prop: 'table', at: { wall: 3, x: 0, z: 0.5 }, p: { w: 1.2, d: 0.7, h: 0.76, color: '#3a2414' } },
    { id: 'leuchter', name: 'Kerzenleuchter', prop: 'candelabra', at: { wall: 3, x: 0, y: 0.76, z: 0.85 }, p: { lit: 'kerze_an' }, rules: [
      { use: 'streichhoelzer', if: '!kerze_an', do: [['set', 'kerze_an'], ['sound', 'match'], ['say', 'Du zündest die drei Kerzen an. Warmes Licht erfüllt den Raum.']] },
      { use: 'streichhoelzer', do: [['say', 'Die Kerzen brennen bereits.']] },
      { use: 'notenblatt', if: 'kerze_an', do: [['take', 'notenblatt'], ['give', 'notenblatt2'], ['say', 'Du hältst das Blatt vorsichtig über die Flammen. Braune Notenköpfe erscheinen – Geheimtinte aus Zitronensaft!']] },
      { use: 'notenblatt', do: [['say', 'Die Kerzen brennen ja gar nicht.']] },
      { if: 'kerze_an', do: [['say', 'Die Kerzen flackern warm.']] },
      { do: [['say', 'Ein dreiarmiger Kerzenleuchter. Die Kerzen sind nicht angezündet.']] },
    ] },
    { prop: 'window', at: { wall: 3, x: -1.9, y: 0.9 }, p: { w: 1.0, h: 1.6, night: true, curtains: '#4a1a22' } },
    { prop: 'window', at: { wall: 3, x: 1.9, y: 0.9 }, p: { w: 1.0, h: 1.6, night: true, curtains: '#4a1a22' } },
    { prop: 'chandelier', at: { ceiling: true }, p: { dim: true } },
    { prop: 'rug', at: { floor: true }, p: { w: 3.4, d: 2.4, color: '#3a1830', border: '#b08a3a' } },
    { prop: 'curtains', at: { wall: 3, x: -1.9, y: 0 }, p: { w: 1.5, h: 2.5, tied: true, color: '#6a1a2a' } },
    { prop: 'curtains', at: { wall: 3, x: 1.9, y: 0 }, p: { w: 1.5, h: 2.5, tied: true, color: '#6a1a2a' } },
    { prop: 'flowers', at: { wall: 3, x: 0.48, y: 0.76, z: 0.3 }, p: { colors: ['#f0f0f0', '#e8c0d0'] } },
    { prop: 'monstera', at: { wall: 1, x: 2.5, z: 0.4 } },
  ],
  hints: [
    { until: 'blatt_genommen', text: ['Auf dem Klavier liegt etwas.', 'Das Notenblatt auf dem Klavier kannst du mitnehmen.', 'Klicke auf das Notenblatt über den Tasten.'] },
    { until: 'hoelzer_genommen', text: ['Der Raum ist ziemlich dunkel. Womit macht man Feuer?', 'Am Kamin findest du etwas Nützliches.', 'Klicke auf den Kamin – auf dem Sims liegen Streichhölzer.'] },
    { until: 'kerze_an', text: ['Wo könntest du die Streichhölzer benutzen?', 'Auf dem Tisch steht ein Kerzenleuchter.', 'Wähle die Streichhölzer aus und klicke auf den Kerzenleuchter.'] },
    { until: 'has:notenblatt2', text: ['Das Notenblatt riecht nach Zitrone … ein alter Trick für Geheimtinte.', 'Geheimtinte aus Zitronensaft wird durch Wärme sichtbar.', 'Wähle das leere Notenblatt aus und klicke auf den brennenden Kerzenleuchter.'] },
    { until: 'ok:klavier', text: ['Kannst du die Noten lesen? Die Lehrtafel hilft.', 'Vergleiche die Höhe jeder Note mit der Lehrtafel und spiele sie dann auf dem Klavier.', 'Die Noten sind D – A – C – H. (Spiel sie auf dem Klavier.)'] },
    { until: 'tuer_offen', text: ['Der Schlüssel aus dem Klavier …', 'Er passt in eine Tür.', 'Wähle den eisernen Schlüssel aus und klicke auf die Tür.'] },
  ],
  solution: [['click', 'blatt'], ['click', 'kamin'], ['use', 'streichhoelzer', 'leuchter'], ['use', 'notenblatt', 'leuchter'], ['inspect', 'notenblatt2'], ['click', 'lehre'], ['click', 'klavier'], ['code', 'klavier', ['D', 'A', 'C', 'H']], ['use', 'eisenschluessel', 'tuer']],
};

// ---------------------------------------------------------------------------
// Raum 5: Das Observatorium
// ---------------------------------------------------------------------------
const PL = { merkur: 'Merkur', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', sonne: 'Sonne', mond: 'Mond' };
const planetAlphabet = ['sonne', 'mond', 'merkur', 'venus', 'mars', 'jupiter', 'saturn'].map((id) => ({ id, label: PL[id], svg: symSvg(planetSym(id, 6, 6, 52, '#3a2508')) }));
const moonAlphabet = [
  { id: 'neu', label: 'Neumond' },
  { id: 'zu', label: 'zunehmender Halbmond' },
  { id: 'voll', label: 'Vollmond' },
  { id: 'ab', label: 'abnehmender Halbmond' },
].map((m) => ({ ...m, svg: symSvg(moon(m.id, 32, 32, 24)) }));

const tablett = (() => {
  let g = `<rect width="700" height="420" rx="20" fill="#4a2c14"/><rect x="20" y="20" width="660" height="380" rx="14" fill="#2a170a"/>`;
  g += text(['Die Planeten des Modells – abgefallen.'], { x: 350, y: 70, size: 30, font: F.serif, anchor: 'middle', color: '#e8d8a8', style: 'font-style="italic"' });
  const pls = [
    ['saturn', '#d8c08a', 34],
    ['merkur', '#a8a8a8', 18],
    ['mars', '#c2502a', 22],
    ['venus', '#e8d0a0', 26],
  ];
  pls.forEach(([id, col, r], i) => {
    const x = 120 + i * 155;
    g += `<circle cx="${x}" cy="210" r="${r}" fill="${col}" stroke="#000" stroke-opacity="0.4" stroke-width="3"/>`;
    if (id === 'saturn') g += `<ellipse cx="${x}" cy="210" rx="${r * 1.8}" ry="${r * 0.45}" fill="none" stroke="#e8d8a8" stroke-width="5"/>`;
    g += `<rect x="${x - 40}" y="280" width="80" height="80" rx="8" fill="#e8d8a8"/>` + planetSym(id, x - 36, 284, 72, '#2a1a08');
  });
  return svg(700, 420, g);
})();

// Sternbilder (Koordinaten in einer 200x200-Box)
const CONST = {
  wagen: { name: 'Großer Wagen', time: '9:15', stars: [[10, 60], [50, 70], [85, 85], [115, 100], [125, 150], [185, 150], [190, 100]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  kassiopeia: { name: 'Kassiopeia', time: '3:25', stars: [[10, 60], [55, 130], [100, 80], [145, 140], [190, 70]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  orion: { name: 'Orion', time: '7:50', stars: [[55, 20], [145, 30], [85, 100], [100, 98], [115, 96], [60, 180], [150, 170]], lines: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
  schwan: { name: 'Schwan', time: '10:40', stars: [[100, 15], [100, 75], [100, 125], [100, 190], [35, 65], [165, 90]], lines: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]] },
  leier: { name: 'Leier', time: '1:05', stars: [[100, 20], [85, 75], [115, 80], [80, 160], [110, 165]], lines: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] },
  loewe: { name: 'Löwe', time: '5:30', stars: [[60, 30], [35, 45], [30, 80], [55, 105], [65, 140], [150, 120], [185, 150], [150, 165]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 7], [4, 5], [5, 6], [6, 7]] },
};
function constellation(c, x, y, s, { lines = true, col = '#fff6c8' } = {}) {
  let g = '';
  if (lines) for (const [a, b] of c.lines) g += `<line x1="${x + (c.stars[a][0] * s) / 200}" y1="${y + (c.stars[a][1] * s) / 200}" x2="${x + (c.stars[b][0] * s) / 200}" y2="${y + (c.stars[b][1] * s) / 200}" stroke="#9fb6e8" stroke-width="2" opacity="0.7"/>`;
  for (const [sx, sy] of c.stars) g += `<circle cx="${x + (sx * s) / 200}" cy="${y + (sy * s) / 200}" r="${s / 40}" fill="${col}"/>`;
  return g;
}
const sternkarte = (() => {
  let g = `<rect width="1000" height="760" fill="#0d1630"/>`;
  let seed = 3;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 160; i++) g += `<circle cx="${rnd() * 1000}" cy="${rnd() * 760}" r="${rnd() * 1.4 + 0.3}" fill="#fff" opacity="${0.3 + rnd() * 0.4}"/>`;
  g += text(['Anselms Himmelsuhr'], { x: 500, y: 64, size: 40, font: F.title, anchor: 'middle', color: '#e8d8a8' });
  g += text(['Jedes Sternbild hat seine Stunde. Das Herz der Zeit schlägt zur Stunde des Sternbilds, das mein Fernrohr zeigt.'], { x: 500, y: 100, size: 19, font: F.serif, anchor: 'middle', color: '#c9b88a', style: 'font-style="italic"' });
  Object.values(CONST).forEach((c, i) => {
    const x = 60 + (i % 3) * 310;
    const y = 130 + Math.floor(i / 3) * 280;
    g += `<rect x="${x - 10}" y="${y}" width="280" height="250" rx="10" fill="#14214a" stroke="#6a7ab0" stroke-width="2"/>`;
    g += constellation(c, x + 40, y + 15, 180);
    g += `<text x="${x + 130}" y="${y + 228}" font-family="${F.serif}" font-size="24" text-anchor="middle" fill="#e8d8a8">${c.name} – ${c.time} Uhr</text>`;
  });
  return svg(1000, 760, g);
})();
const planetentafel = (() => {
  let g = `<rect width="760" height="520" fill="#efe2bf"/><rect x="8" y="8" width="744" height="504" fill="none" stroke="#5a4320" stroke-width="4"/>`;
  g += text(['Die Wandelsterne'], { x: 380, y: 64, size: 38, font: F.title, anchor: 'middle', color: '#3a2a10' });
  g += text(['Mittlerer Abstand zur Sonne'], { x: 380, y: 100, size: 22, font: F.serif, anchor: 'middle', color: '#5a4320', style: 'font-style="italic"' });
  const rows = [['merkur', 'Merkur', '0,39'], ['venus', 'Venus', '0,72'], ['mond', 'Erde (mit Mond)', '1,00'], ['mars', 'Mars', '1,52'], ['jupiter', 'Jupiter', '5,20'], ['saturn', 'Saturn', '9,54']];
  // absichtlich nicht nach Abstand sortiert aufgelistet
  const order = [4, 1, 5, 0, 3, 2];
  order.forEach((ri, i) => {
    const [id, n, d] = rows[ri];
    const y = 130 + i * 62;
    g += planetSym(id, 120, y, 50, '#2a1a08');
    g += `<text x="200" y="${y + 36}" font-family="${F.serif}" font-size="30" fill="#2a1a08">${n}</text><text x="620" y="${y + 36}" font-family="${F.serif}" font-size="30" text-anchor="end" fill="#2a1a08">${d} AE</text>`;
  });
  return svg(760, 520, g);
})();
const fernrohr = (() => {
  let g = `<rect width="700" height="700" fill="#000"/><circle cx="350" cy="350" r="330" fill="#0a1430"/>`;
  let seed = 11;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 320;
    g += `<circle cx="${350 + Math.cos(a) * r}" cy="${350 + Math.sin(a) * r}" r="${rnd() * 1.3 + 0.4}" fill="#cfd8ff" opacity="${0.25 + rnd() * 0.35}"/>`;
  }
  g += constellation(CONST.schwan, 170, 160, 380, { lines: false, col: '#fffbe0' }).replace(/r="9.5"/g, 'r="8"');
  g += `<circle cx="350" cy="350" r="330" fill="none" stroke="#000" stroke-width="40" opacity="0.6"/>`;
  return svg(700, 700, g, '');
})();
const kalender = (() => {
  let g = `<rect width="640" height="620" fill="#f3ead2"/><rect x="0" y="0" width="640" height="96" fill="#7a1a10"/>`;
  g += text(['Oktober 1897'], { x: 320, y: 64, size: 44, font: F.title, anchor: 'middle', color: '#f3ead2' });
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  days.forEach((d, i) => (g += `<text x="${60 + i * 86}" y="136" font-family="${F.serif}" font-size="24" font-weight="600" text-anchor="middle" fill="#3a2a10">${d}</text>`));
  const marks = { 2: 'voll', 9: 'ab', 16: 'neu', 24: 'zu' };
  // 1. Oktober 1897 war ein Freitag
  for (let d = 1; d <= 31; d++) {
    const idx = d + 3;
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const x = 60 + col * 86;
    const y = 190 + row * 80;
    g += `<text x="${x}" y="${y}" font-family="${F.serif}" font-size="28" text-anchor="middle" fill="#2a1a08">${d}</text>`;
    if (marks[d]) {
      g += `<circle cx="${x}" cy="${y - 10}" r="30" fill="none" stroke="#b3261e" stroke-width="3.5"/>`;
      g += moon(marks[d], x + 26, y + 18, 13, '#f3d77a', '#2a2f45');
    }
  }
  g += text(['Meine Beobachtungsnächte'], { x: 320, y: 600, size: 26, font: F.hand, anchor: 'middle', color: '#7a1a10' });
  return svg(640, 620, g);
})();
const astroFace = (() => {
  let g = `<rect width="500" height="500" fill="#14213d"/>`;
  g += `<circle cx="250" cy="250" r="235" fill="#1a2a55" stroke="#c9a23a" stroke-width="10"/>`;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    g += `<line x1="${250 + Math.sin(a) * 190}" y1="${250 - Math.cos(a) * 190}" x2="${250 + Math.sin(a) * 225}" y2="${250 - Math.cos(a) * 225}" stroke="#c9a23a" stroke-width="${i % 2 ? 2 : 5}"/>`;
  }
  g += `<circle cx="250" cy="250" r="150" fill="#0d1630" stroke="#c9a23a" stroke-width="4"/>`;
  g += planetSym('sonne', 200, 200, 100, '#f3c94a');
  g += `<circle cx="340" cy="250" r="22" fill="#e8e0c8"/>`;
  g += `<text x="250" y="440" font-family="${F.title}" font-size="26" text-anchor="middle" fill="#c9a23a">COR TEMPORIS</text>`;
  return svg(500, 500, g);
})();

const room5 = {
  id: 'c1r5',
  title: 'Das Observatorium',
  intro: 'Unter der Kuppel steht ein großes Fernrohr. An der Wand: eine prächtige astronomische Uhr – das „Herz der Zeit“.',
  auftrag: 'Hier schlägt das „Herz der Zeit“ – doch die astronomische Uhr steht still. Neben dem Planetenmodell liegen die abgefallenen Planeten.',
  outro: 'Die Uhr schlägt zehnmal, und das Haus scheint aufzuatmen. Du hast Anselms letztes Rätsel gelöst.',
  env: VILLA_ENV({
    size: [6.6, 6.6, 3.8],
    wall: { type: 'wood', base: '#2a2030', accent: '#1a1420' },
    floor: { type: 'planks', base: '#3a2a20' },
    ceiling: { type: 'dome', base: '#141a33' },
    fog: '#05070f',
    ambient: 0.22,
    lights: [{ pos: [0, 3.2, 0], color: '#a8b8ff', intensity: 5, dist: 12, shadow: true }, { pos: [-2, 2.2, 1.5], color: '#ffc080', intensity: 4, dist: 6 }],
    particles: 'stars',
  }),
  items: {
    linse: { name: 'Linse', icon: 'linse', desc: 'Eine geschliffene Fernrohrlinse.' },
    aufzieh: { name: 'Aufziehschlüssel', icon: 'aufzieh', desc: 'Ein verzierter Schlüssel zum Aufziehen großer Uhren.' },
  },
  views: {
    tablett: { title: 'Tablett neben dem Planetenmodell', svg: tablett },
    planeten: { title: 'Tafel: Die Wandelsterne', svg: planetentafel },
    sternkarte: { title: 'Sternkarte', svg: sternkarte },
    fernrohr: { title: 'Blick durch das Fernrohr', svg: fernrohr },
    kalender: { title: 'Mondkalender', svg: kalender },
    truhe: { title: 'Truhe', svg: paper(560, 260, 'old', text(['Ordne die Planeten des Modells,', 'von der Sonne aus nach außen.'], { x: 280, y: 110, size: 34, font: F.hand, anchor: 'middle' })) },
  },
  locks: {
    truhe: {
      type: 'dial',
      title: 'Truhe mit Planetenschloss',
      note: 'Ordne die Planeten des Modells, von der Sonne aus nach außen.',
      wheels: 4,
      alphabet: planetAlphabet,
      code: ['merkur', 'venus', 'mars', 'saturn'],
      clues: ['tablett', 'planeten'],
      solve: [['give', 'linse'], ['say', 'Die Truhe öffnet sich. Auf rotem Samt liegt eine Fernrohrlinse – das Fernrohr wartet schon darauf.']],
    },
    kommode: {
      type: 'dial',
      title: 'Kommode mit Mondschloss',
      note: 'Die Nächte meiner Beobachtungen – der Reihe nach.',
      wheels: 4,
      alphabet: moonAlphabet,
      code: ['voll', 'ab', 'neu', 'zu'],
      clues: ['kalender'],
      solve: [['give', 'aufzieh'], ['say', 'Die Schublade öffnet sich. Darin liegt ein verzierter Aufziehschlüssel – für eine sehr große, sehr stille Uhr.']],
    },
    herz: {
      type: 'clock',
      title: 'Herz der Zeit – Zeiger stellen',
      wheels: 2,
      alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']],
      code: ['10', '40'],
      clues: ['fernrohr', 'sternkarte'],
      solve: [['set', 'herz_offen'], ['sound', 'chime'], ['say', 'Die Uhr schlägt zehnmal. Das Zifferblatt öffnet sich wie eine Blüte – darin pulsiert ein goldenes Herz aus Zahnrädern. Das Herz der Zeit!'], ['exit']],
    },
  },
  objects: [
    { id: 'herz', name: 'Herz der Zeit', prop: 'astroclock', at: { wall: 0, x: 0, z: 0.02 }, p: { face: astroFace, open: 'herz_offen' }, rules: [
      { use: 'aufzieh', do: [['take', 'aufzieh'], ['set', 'aufgezogen'], ['sound', 'mech'], ['say', 'Du ziehst die Uhr auf. Sie beginnt zu ticken – jetzt lassen sich die Zeiger verstellen.']] },
      { if: 'aufgezogen', do: [['lock', 'herz']] },
      { do: [['say', 'Die astronomische Uhr steht still. Unter dem Zifferblatt ist ein kleines Aufzugsloch.']] },
    ] },
    { prop: 'pillar', at: { wall: 0, x: -2.4, z: 0.2 }, p: { style: 'wood' } },
    { prop: 'pillar', at: { wall: 0, x: 2.4, z: 0.2 }, p: { style: 'wood' } },
    { id: 'fernrohr', name: 'Fernrohr', prop: 'telescope', at: { wall: 1, x: 0, z: 1.2 }, p: { lens: 'linse_drin' }, rules: [
      { use: 'linse', do: [['take', 'linse'], ['set', 'linse_drin'], ['say', 'Die Linse rastet im Okular ein.']] },
      { if: 'linse_drin', do: [['view', 'fernrohr'], ['say', 'Ein Sternbild füllt das Blickfeld.']] },
      { do: [['say', 'Ein großes Messingfernrohr. Im Okular fehlt die Linse.']] },
    ] },
    { prop: 'window', at: { wall: 1, x: 0, y: 1.7 }, p: { w: 2.2, h: 1.6, night: true, round: true } },
    { id: 'karte', name: 'Sternkarte', prop: 'panel', at: { wall: 2, x: -1.4, y: 1.2 }, p: { w: 1.6, h: 1.22, art: 'sternkarte', frame: 'gold' }, rules: [{ do: [['view', 'sternkarte']] }] },
    { id: 'kalender', name: 'Kalender', prop: 'panel', at: { wall: 2, x: 1.5, y: 1.45 }, p: { w: 0.62, h: 0.6, art: 'kalender', frame: 'none' }, rules: [{ do: [['view', 'kalender']] }] },
    { id: 'kommode', name: 'Kommode', prop: 'dresser', at: { wall: 2, x: 1.5, z: 0.05 }, p: { w: 1.2, h: 0.95, d: 0.5, color: '#2a1a14', moonlock: true, open: 'ok:kommode' }, rules: [
      { if: '!ok:kommode', do: [['lock', 'kommode']] },
      { do: [['say', 'Die Schublade ist leer.']] },
    ] },
    { prop: 'table', at: { wall: 3, x: -1.0, z: 0.4 }, p: { w: 1.3, d: 0.8, h: 0.8, color: '#3a2414' } },
    { id: 'modell', name: 'Planetenmodell', prop: 'orrery', at: { wall: 3, x: -1.2, y: 0.8, z: 0.75 }, rules: [{ do: [['say', 'Ein Planetenmodell aus Messing. Die Ringe sind leer – die Planeten liegen auf dem Tablett daneben.'], ['view', 'tablett']] }] },
    { id: 'tablett', name: 'Tablett', prop: 'tray', at: { wall: 3, x: -0.55, y: 0.8, z: 0.7 }, rules: [{ do: [['view', 'tablett']] }] },
    { id: 'tafel', name: 'Tafel', prop: 'panel', at: { wall: 3, x: -1.0, y: 1.55 }, p: { w: 1.1, h: 0.75, art: 'planeten', frame: 'wood' }, rules: [{ do: [['view', 'planeten']] }] },
    { id: 'truhe', name: 'Truhe', prop: 'chest', at: { wall: 3, x: 1.6, z: 0.4 }, p: { open: 'ok:truhe', color: '#4a2a14' }, rules: [
      { if: '!ok:truhe', do: [['lock', 'truhe']] },
      { do: [['say', 'Die Truhe ist leer.']] },
    ] },
    { prop: 'rug', at: { floor: true }, p: { w: 3.0, d: 3.0, color: '#1a2448', border: '#c9a23a', round: true } },
    { prop: 'owl', at: { wall: 0, x: -2.4, y: 3.05, z: 0.25 } },
    { prop: 'fern', at: { wall: 1, x: -2.5, z: 0.4 } },
    { prop: 'cobweb', at: { wall: 2, x: 3.25, y: 3.78 }, p: { mirror: true } },
  ],
  hints: [
    { until: 'ok:truhe', text: ['Die Truhe hat ein Schloss mit Planetensymbolen. Welche Planeten gehören zum Modell?', 'Auf dem Tablett liegen vier Planeten. Die Tafel verrät, wie weit sie von der Sonne entfernt sind.', 'Merkur – Venus – Mars – Saturn.'] },
    { until: 'linse_drin', text: ['Was fehlt dem Fernrohr?', 'Die Linse aus der Truhe gehört ins Fernrohr.', 'Wähle die Linse aus und klicke auf das Fernrohr.'] },
    { until: 'ok:kommode', text: ['Die Kommode hat ein Schloss mit Mondphasen. Wo siehst du Mondphasen?', 'Der Kalender zeigt vier markierte Nächte. Trage ihre Mondphasen der Reihe nach ein.', 'Vollmond – abnehmender Halbmond – Neumond – zunehmender Halbmond.'] },
    { until: 'aufgezogen', text: ['Die astronomische Uhr steht still.', 'Große Uhren muss man aufziehen.', 'Wähle den Aufziehschlüssel aus und klicke auf das Herz der Zeit.'] },
    { until: 'herz_offen', text: ['Schau durch das Fernrohr und vergleiche mit der Sternkarte.', 'Das Fernrohr zeigt ein kreuzförmiges Sternbild.', 'Der Schwan – 10:40 Uhr. Stelle die Zeiger des Herzens der Zeit darauf.'] },
  ],
  solution: [['click', 'modell'], ['click', 'tafel'], ['click', 'truhe'], ['code', 'truhe', ['merkur', 'venus', 'mars', 'saturn']], ['use', 'linse', 'fernrohr'], ['click', 'fernrohr'], ['click', 'karte'], ['click', 'kalender'], ['click', 'kommode'], ['code', 'kommode', ['voll', 'ab', 'neu', 'zu']], ['use', 'aufzieh', 'herz'], ['click', 'herz'], ['code', 'herz', ['10', '40']]],
};

export default {
  id: 'c1',
  title: 'Das Vermächtnis des Uhrmachers',
  subtitle: 'Kapitel I',
  theme: 'villa',
  prolog: [
    'Grauwald, Herbst 1899.',
    'Dein Großonkel Anselm Kessler, der berühmteste Uhrmacher des Landes, ist gestorben. Ihr habt euch kaum gekannt – umso überraschter bist du, als der Notar dir sein Haus vermacht.',
    'Dazu ein Brief, in zittriger Handschrift: „Mein Haus ist mein letztes Werk. Wer mein Erbe will, muss es verstehen. Finde das Herz der Zeit. – A. K.“',
    'Kaum hast du die Eingangshalle betreten, fällt die Tür hinter dir ins Schloss … Der einzige Weg führt tiefer ins Haus – zuerst durch die Tür zum Flur.',
  ],
  epilog: 'Das Herz der Zeit schlägt in deinen Händen. Hinter der Uhr öffnet sich eine verborgene Tür ins Freie – und in einem Fach liegt Anselms Testament: „Wer geduldig ist, dem gehört die Zeit.“ Das Haus gehört nun dir.',
  rooms: [room1, room2, room3, room4, room5],
};
