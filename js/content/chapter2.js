import { F, svg, text, paper, screen } from './art.js';

const DIGITS = '0123456789'.split('');
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const STATION_ENV = (extra = {}) => ({
  size: [6.4, 6.4, 3.0],
  wall: { type: 'panels', base: '#8a949c', accent: '#5d666e' },
  floor: { type: 'grating', base: '#3a3f44' },
  ceiling: { type: 'panels', base: '#6a737a' },
  fog: '#0a0e12',
  ambient: 0.3,
  exposure: 1.0,
  particles: 'snow',
  ...extra,
});

const postit = (lines, size = 34) => paper(400, 400, 'postit', text(lines, { x: 30, y: 80, size, font: F.hand, lh: 1.25, color: '#1a1a6a' }));

// ---------------------------------------------------------------------------
// Raum 1: Die Schleuse
// ---------------------------------------------------------------------------
const spindFront = (num, locked) =>
  svg(
    220,
    560,
    `<rect width="220" height="560" fill="#5b7a8c"/><rect x="8" y="8" width="204" height="544" fill="none" stroke="#2d3d46" stroke-width="4"/>
     ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="60" y="${40 + i * 14}" width="100" height="6" rx="3" fill="#2d3d46"/>`).join('')}
     <rect x="70" y="150" width="80" height="34" rx="4" fill="#eee" stroke="#333" stroke-width="2"/><text x="110" y="176" font-family="${F.mono}" font-size="24" text-anchor="middle" fill="#222">${num}</text>
     ${locked ? `<rect x="150" y="270" width="46" height="60" rx="6" fill="#222"/><rect x="156" y="282" width="34" height="14" fill="#ccc"/><rect x="156" y="300" width="34" height="14" fill="#ccc"/>` : `<rect x="165" y="280" width="14" height="50" rx="4" fill="#2d3d46"/>`}
     ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="60" y="${470 + i * 12}" width="100" height="5" rx="2" fill="#2d3d46"/>`).join('')}`
  );

const spindView = svg(
  700,
  560,
  `<rect width="700" height="560" fill="#2a3238"/>` +
    `<g transform="translate(60 0)">${spindFront('418', true).replace(/<\/?svg[^>]*>/g, '').replace(/<defs><\/defs>/, '')}</g>` +
    `<g transform="translate(330 90) rotate(4)"><rect width="300" height="300" fill="#fff59a"/>${text(['Mein Code =', 'meine Spindnummer', 'rückwärts.', '– Jonas'], { x: 22, y: 70, size: 31, font: F.hand, color: '#1a1a6a', lh: 1.3 })}</g>`
);

const aussen = (() => {
  let g = `<rect width="800" height="600" fill="#6d7e8e"/><rect width="800" height="600" fill="url(#sky)"/>`;
  g += `<path d="M0 420 Q200 390 400 410 T800 400 V600 H0 Z" fill="#e8eef2"/>`;
  const tank = (x, label, num, col) =>
    `<rect x="${x}" y="230" width="230" height="190" rx="40" fill="${col}" stroke="#333" stroke-width="4"/><rect x="${x + 20}" y="420" width="20" height="40" fill="#444"/><rect x="${x + 190}" y="420" width="20" height="40" fill="#444"/>
     <text x="${x + 115}" y="300" font-family="${F.sans}" font-size="34" font-weight="800" text-anchor="middle" fill="#111">${label}</text>
     <text x="${x + 115}" y="372" font-family="${F.mono}" font-size="58" text-anchor="middle" fill="#111">${num}</text>
     <path d="M${x + 10} 238 Q${x + 115} 215 ${x + 220} 238" stroke="#fff" stroke-width="12" fill="none" opacity="0.9"/>`;
  g += tank(90, 'WASSER', '2268', '#6fa6c9');
  g += tank(480, 'DIESEL', '7305', '#d9a23a');
  let seed = 5;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 160; i++) g += `<circle cx="${rnd() * 800}" cy="${rnd() * 600}" r="${rnd() * 3 + 1}" fill="#fff" opacity="${0.4 + rnd() * 0.5}"/>`;
  return svg(800, 600, g, `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d4c5c"/><stop offset="1" stop-color="#a9b8c4"/></linearGradient>`);
})();

const roomA = {
  id: 'c2r1',
  title: 'Die Schleuse',
  intro: 'Das Schott schließt sich hinter dir. Nur ein rotes Notlicht glimmt. Der Strom ist ausgefallen.',
  auftrag: 'Die Innentür der Schleuse führt in die Station – doch ohne Strom bleibt ihr Tastenfeld dunkel. Bei den Spinden findest du vielleicht Ersatzteile.',
  outro: 'Warme Luft schlägt dir entgegen. Hinter der Schleuse liegen die Quartiere der Crew – verlassen, als wären alle überstürzt aufgebrochen.',
  env: STATION_ENV({
    lights: [
      { pos: [0, 2.7, 0], color: '#ff3020', intensity: 6, dist: 10, shadow: true, when: '!strom' },
      { pos: [0, 2.7, 0], color: '#e8f4ff', intensity: 14, dist: 12, shadow: true, when: 'strom' },
    ],
  }),
  items: {
    sicherung: { name: 'Sicherung', icon: 'sicherung', desc: 'Eine 16-Ampere-Sicherung.' },
  },
  views: {
    spind: { title: 'Spind 418', svg: spindView },
    postit_tuer: { title: 'Notiz an der Tür', svg: postit(['Türcode =', 'Nummer des', 'Treibstofftanks!', '(Nicht schon wieder', 'vergessen, Jonas!)'], 36) },
    aussen: { title: 'Blick durch das Bullauge', svg: aussen },
  },
  locks: {
    spind: { type: 'dial', title: 'Zahlenschloss an Spind 418', wheels: 3, alphabet: DIGITS, code: '814', clues: ['spind'], style: 'steel', solve: [['give', 'sicherung'], ['say', 'Das Schloss springt auf. Zwischen Handschuhen liegt eine Ersatzsicherung – Jonas war offenbar auf Stromausfälle vorbereitet.']] },
    tuer: { type: 'keypad', title: 'Tastenfeld der Innentür', length: 4, code: '7305', clues: ['postit_tuer', 'aussen'], style: 'station', solve: [['set', 'tuer_offen'], ['sound', 'hiss'], ['say', 'Zischend gleitet die Innentür zur Seite.'], ['exit']] },
  },
  objects: [
    { id: 'tuer', name: 'Innentür', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'metal', deco: 'keypad', open: 'tuer_offen', w: 1.3 }, rules: [
      { if: 'strom', do: [['lock', 'tuer']] },
      { do: [['say', 'Das Tastenfeld ist dunkel. Ohne Strom geht hier nichts.']] },
    ] },
    { id: 'notiz', name: 'Notiz', prop: 'paper', at: { wall: 0, x: -0.9, y: 1.35, z: 0.02 }, p: { w: 0.2, h: 0.2, art: 'postit_tuer' }, rules: [{ do: [['view', 'postit_tuer']] }] },
    { id: 'bullauge', name: 'Bullauge', prop: 'porthole', at: { wall: 1, x: 0, y: 1.15 }, p: { r: 0.45, art: 'aussen', frost: '!strom' }, rules: [
      { if: 'strom', do: [['view', 'aussen']] },
      { do: [['say', 'Das Bullauge ist komplett vereist. Man sieht nichts.']] },
    ] },
    { prop: 'bench', at: { wall: 1, x: 0, z: 0.25 } },
    { prop: 'pipes', at: { wall: 1, x: 0, y: 2.6 }, p: { len: 6.2, color: '#a0472a' } },
    { id: 'aussentuer', name: 'Außenschott', prop: 'door', at: { wall: 2, x: 0 }, p: { style: 'hatch', w: 1.4 }, rules: [{ do: [['say', 'Draußen tobt ein Schneesturm mit minus 40 Grad. Zurück ist keine Option.']] }] },
    { prop: 'parkas', at: { wall: 2, x: 2.1, y: 1.0 } },
    { id: 'spind416', name: 'Spind 416', prop: 'box', at: { wall: 3, x: -2.2, z: 0 }, p: { w: 0.55, h: 1.9, d: 0.5, mat: 'metal', color: '#5b7a8c', front: spindFront('416', false) }, rules: [{ do: [['say', 'Spind 416 ist offen. Nur ein paar alte Wollsocken.']] }] },
    { id: 'spind417', name: 'Spind 417', prop: 'box', at: { wall: 3, x: -1.62, z: 0 }, p: { w: 0.55, h: 1.9, d: 0.5, mat: 'metal', color: '#5b7a8c', front: spindFront('417', false) }, rules: [{ do: [['say', 'Spind 417: leer, bis auf ein zerlesenes Taschenbuch.']] }] },
    { id: 'spind418', name: 'Spind 418', prop: 'box', at: { wall: 3, x: -1.04, z: 0 }, p: { w: 0.55, h: 1.9, d: 0.5, mat: 'metal', color: '#5b7a8c', front: spindFront('418', true), frontOpen: 'ok:spind' }, rules: [
      { if: '!ok:spind', do: [['view', 'spind'], ['lock', 'spind']] },
      { do: [['say', 'Der Spind ist leer.']] },
    ] },
    { id: 'sicherungskasten', name: 'Sicherungskasten', prop: 'fusebox', at: { wall: 3, x: 1.3, y: 1.0 }, p: { on: 'strom' }, rules: [
      { use: 'sicherung', do: [['take', 'sicherung'], ['set', 'strom'], ['sound', 'power'], ['say', 'Du setzt die Sicherung ein. Mit einem Brummen springen die Lichter an! Die Heizung beginnt zu summen.']] },
      { if: 'strom', do: [['say', 'Alle Sicherungen sitzen. Der Strom läuft.']] },
      { do: [['say', 'Im Sicherungskasten fehlt die Hauptsicherung. Ein leerer Steckplatz mit der Aufschrift „16A“.']] },
    ] },
    { prop: 'tubelight', at: { ceiling: true }, p: { on: 'strom' } },
    { prop: 'steam', at: { wall: 1, x: 1.6, y: 2.55, z: 0.15 }, p: { n: 14 } },
  ],
  hints: [
    { until: 'ok:spind', text: ['Einer der Spinde ist verschlossen. Lies die Notiz daran.', 'Auf dem Spind steht seine Nummer.', '418 rückwärts gelesen: 814.'] },
    { until: 'strom', text: ['Wofür braucht man eine Sicherung?', 'Der Sicherungskasten hängt an der Wand.', 'Wähle die Sicherung aus und klicke auf den Sicherungskasten.'] },
    { until: 'ok:tuer', text: ['Jetzt, wo die Heizung läuft – schau dich noch einmal um. Und lies die Notiz an der Tür.', 'Durch das Bullauge siehst du zwei Tanks. Diesel ist Treibstoff.', 'Der Code ist 7305.'] },
  ],
  solution: [['click', 'spind418'], ['code', 'spind', '814'], ['use', 'sicherung', 'sicherungskasten'], ['click', 'bullauge'], ['click', 'notiz'], ['click', 'tuer'], ['code', 'tuer', '7305']],
};

// ---------------------------------------------------------------------------
// Raum 2: Die Quartiere
// ---------------------------------------------------------------------------
function bunkSvg(nums, labels, uv, uvTexts, title) {
  let g = `<rect width="800" height="600" fill="#2b3036"/>`;
  g += `<text x="400" y="50" font-family="${F.sans}" font-size="28" font-weight="700" text-anchor="middle" fill="#cfd6dc">${title}</text>`;
  // Obere und untere Koje
  [0, 1].forEach((row) => {
    const y = row === 0 ? 90 : 340;
    const num = nums[row];
    g += `<rect x="60" y="${y}" width="680" height="220" rx="8" fill="#3c4650" stroke="#151a1e" stroke-width="6"/>`;
    g += `<rect x="90" y="${y + 120}" width="620" height="70" rx="12" fill="#6f87a0"/><rect x="100" y="${y + 100}" width="150" height="40" rx="14" fill="#e8e8e8"/>`;
    g += `<rect x="90" y="${y + 20}" width="620" height="78" fill="${uv ? '#2e2850' : '#d9d3c4'}" opacity="0.92"/>`;
    g += `<rect x="640" y="${y + 30}" width="70" height="40" rx="4" fill="#111"/><text x="675" y="${y + 59}" font-family="${F.mono}" font-size="26" text-anchor="middle" fill="#ffd34a">${num}</text>`;
    if (labels[row]) g += `<rect x="430" y="${y + 34}" width="180" height="46" rx="4" fill="#fff"/><text x="520" y="${y + 66}" font-family="${F.hand}" font-size="34" text-anchor="middle" fill="#123">${labels[row]}</text>`;
    if (uv) g += `<text x="115" y="${y + 74}" font-family="${F.hand}" font-size="42" text-anchor="start" fill="#e4ff5a" style="filter:url(#glow)">${uvTexts[row]}</text>`;
  });
  return svg(800, 600, g, `<filter id="glow"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
}
const KOJEN = {
  kojeA: { nums: ['2', '1'], labels: ['', 'Jonas'], uv: ['0815', 'Jonas war hier'], title: 'Stockbett A – Kojen 1 (unten) und 2 (oben)' },
  kojeB: { nums: ['4', '3'], labels: ['', ''], uv: ['2917', ':-)'], title: 'Stockbett B – Kojen 3 (unten) und 4 (oben)' },
  kojeC: { nums: ['6', '5'], labels: ['', 'Lea'], uv: ['5381', 'Lea + Tomás'], title: 'Stockbett C am Fenster – Kojen 5 (unten) und 6 (oben)' },
};
const kojeViews = {};
for (const [id, k] of Object.entries(KOJEN)) {
  kojeViews[id] = { title: k.title, svg: bunkSvg(k.nums, k.labels, false, k.uv, k.title), reveal: { item: 'uv', mode: 'uv', svg: bunkSvg(k.nums, k.labels, true, k.uv, k.title), label: 'UV-Lampe benutzen' } };
}
const brief = paper(
  680,
  640,
  'blue',
  text(
    [
      'Liebe Sanna,',
      'die Kommandantin Ines ist streng, aber herzlich.',
      'Sie schläft immer oben – unten wird ihr',
      'schwindelig, sagt sie. Am Fenster zieht es',
      'ihr zu sehr, und über Jonas will sie auf',
      'keinen Fall liegen – der schnarcht wie ein Walross.',
      '',
      'Ihren Tresorcode hat sie übrigens mit dem',
      'UV-Stift an ihre Koje gekritzelt, damit',
      'sie ihn nicht vergisst. Typisch Ines!',
      '                          Deine Mira',
    ],
    { x: 36, y: 64, size: 28, font: F.hand, lh: 1.3, color: '#1a2a5a' }
  )
);
const roomB = {
  id: 'c2r2',
  title: 'Die Quartiere',
  intro: 'Sechs Kojen, ungemachte Betten, ein halbvoller Kaffeebecher. Wo ist die Besatzung?',
  auftrag: 'Die Tür zum Labor öffnet nur eine Schlüsselkarte des Kommandos. Auf dem Schreibtisch liegt ein Brief – und jemand hat hier eine Lampe vergessen.',
  outro: 'Die Karte der Kommandantin öffnet die Tür ins Labor. Kühles Neonlicht empfängt dich.',
  env: STATION_ENV({
    wall: { type: 'panels', base: '#8c8f86', accent: '#6a6d64' },
    floor: { type: 'rubber', base: '#3a4048' },
    lights: [{ pos: [0, 2.7, 0], color: '#ffe9c8', intensity: 9, dist: 11, shadow: true }],
    ambient: 0.25,
  }),
  items: {
    uvleer: { name: 'UV-Lampe (leer)', icon: 'uvleer', desc: 'Eine UV-Taschenlampe. Das Batteriefach ist leer.' },
    batterien: { name: 'Batterien', icon: 'batterien', desc: 'Zwei Mignon-Batterien.' },
    uv: { name: 'UV-Lampe', icon: 'uv', desc: 'Eine funktionierende UV-Taschenlampe. Macht unsichtbare Tinte sichtbar.' },
    karte: { name: 'Schlüsselkarte', icon: 'karte', desc: 'Schlüsselkarte der Kommandantin: „I. Halvorsen – CMD“.' },
  },
  views: { ...kojeViews, brief: { title: 'Brief auf dem Schreibtisch', svg: brief } },
  locks: {
    tresor: { type: 'keypad', title: 'Tresor der Kommandantin', length: 4, code: '2917', clues: ['brief', 'kojeB+'], style: 'station', solve: [['give', 'karte'], ['sound', 'mech'], ['say', 'Der Tresor piept und öffnet sich. Darin: die Schlüsselkarte der Kommandantin – sie öffnet bestimmt mehr als nur einen Tresor.']] },
  },
  combos: [{ a: 'uvleer', b: 'batterien', do: [['take', 'uvleer'], ['take', 'batterien'], ['give', 'uv'], ['say', 'Batterien rein – die UV-Lampe leuchtet violett.']] }],
  objects: [
    { id: 'tuer', name: 'Tür mit Kartenleser', prop: 'door', at: { wall: 0, x: 0.3 }, p: { style: 'metal', deco: 'card', open: 'tuer_offen', w: 1.2 }, rules: [
      { use: 'karte', do: [['take', 'karte'], ['set', 'tuer_offen'], ['sound', 'hiss'], ['say', 'Das Lämpchen springt auf Grün. Die Tür gleitet auf.'], ['exit']] },
      { do: [['say', 'Ein Kartenleser mit rotem Lämpchen: „Zugang nur für Kommando“.']] },
    ] },
    { prop: 'poster', at: { wall: 0, x: -1.9, y: 1.3 }, p: { w: 0.7, h: 0.95, kind: 'aurora' } },
    { id: 'kojeA', name: 'Stockbett A', prop: 'bunk', at: { wall: 1, x: -1.55, z: 0.02 }, p: { nums: ['1', '2'] }, rules: [{ do: [['view', 'kojeA']] }] },
    { id: 'kojeB', name: 'Stockbett B', prop: 'bunk', at: { wall: 1, x: 1.55, z: 0.02 }, p: { nums: ['3', '4'] }, rules: [{ do: [['view', 'kojeB']] }] },
    { id: 'tresor', name: 'Wandtresor', prop: 'safe', at: { wall: 2, x: -1.6, y: 1.0 }, p: { open: 'ok:tresor' }, rules: [
      { if: '!ok:tresor', do: [['lock', 'tresor']] },
      { do: [['say', 'Der Tresor ist leer.']] },
    ] },
    { id: 'schreibtisch', name: 'Schreibtisch', prop: 'desk', at: { wall: 2, x: 1.2, z: 0.05 }, p: { w: 1.6, d: 0.7, color: '#7d8a92', metal: true }, rules: [
      { if: '!uv_genommen', do: [['set', 'uv_genommen'], ['give', 'uvleer'], ['say', 'In der Schublade liegt eine UV-Taschenlampe. Das Batteriefach ist leer.']] },
      { do: [['say', 'Die Schublade ist leer.']] },
    ] },
    { id: 'brief', name: 'Brief', prop: 'paper', at: { wall: 2, x: 0.9, y: 0.76, z: 0.35 }, p: { w: 0.3, h: 0.28, art: 'brief', flat: true }, rules: [{ do: [['view', 'brief']] }] },
    { prop: 'mug', at: { wall: 2, x: 1.6, y: 0.76, z: 0.3 } },
    { id: 'kojeC', name: 'Stockbett C', prop: 'bunk', at: { wall: 3, x: 0.9, z: 0.02 }, p: { nums: ['5', '6'] }, rules: [{ do: [['view', 'kojeC']] }] },
    { prop: 'porthole', at: { wall: 3, x: 0.9, y: 1.55 }, p: { r: 0.3, night: true } },
    { prop: 'nightstand', at: { wall: 3, x: -0.6, z: 0.05 } },
    { id: 'wecker', name: 'Wecker', prop: 'alarmclock', at: { wall: 3, x: -0.6, y: 0.55, z: 0.25 }, rules: [
      { if: '!batt_genommen', do: [['set', 'batt_genommen'], ['give', 'batterien'], ['say', 'Ein Wecker, der 06:00 anzeigt. Du nimmst die Batterien heraus – der Wecker wird es verschmerzen.']] },
      { do: [['say', 'Der Wecker ist ohne Batterien.']] },
    ] },
    { prop: 'locker2', at: { wall: 3, x: -2.2, z: 0 } },
    { prop: 'tubelight', at: { ceiling: true }, p: { on: true } },
    { prop: 'monstera', at: { wall: 0, x: 2.5, z: 0.4 }, p: { potColor: '#c84a2a' } },
    { prop: 'steam', at: { wall: 2, x: 1.6, y: 0.86, z: 0.3 }, p: { n: 8, size: 0.03, rise: 0.08, opacity: 0.18 } },
  ],
  hints: [
    { until: 'uv_genommen', text: ['Durchsuche die Möbel.', 'Im Schreibtisch liegt etwas.', 'Klicke auf den Schreibtisch.'] },
    { until: 'has:uv', text: ['Die UV-Lampe braucht Strom.', 'Der Wecker auf dem Nachttisch läuft mit Batterien.', 'Nimm die Batterien aus dem Wecker. Wähle dann die Lampe aus und klicke im Inventar auf die Batterien.'] },
    { until: 'ok:tresor', text: ['Lies Miras Brief – welche Koje gehört Ines?', 'Ines schläft oben (2, 4 oder 6), nicht am Fenster (nicht 6) und nicht über Jonas (nicht 2).', 'Ines schläft in Koje 4. Leuchte Stockbett B mit der UV-Lampe an: 2917.'] },
    { until: 'tuer_offen', text: ['Die Schlüsselkarte öffnet die Tür.', 'Benutze die Karte mit dem Kartenleser.', 'Wähle die Schlüsselkarte aus und klicke auf die Tür.'] },
  ],
  solution: [['click', 'schreibtisch'], ['click', 'wecker'], ['combine', 'uvleer', 'batterien'], ['click', 'brief'], ['reveal', 'kojeB'], ['click', 'tresor'], ['code', 'tresor', '2917'], ['use', 'karte', 'tuer']],
};

// ---------------------------------------------------------------------------
// Raum 3: Das Labor
// ---------------------------------------------------------------------------
const PSE = [
  [1, 'H', 0, 0], [2, 'He', 17, 0],
  [3, 'Li', 0, 1], [4, 'Be', 1, 1], [5, 'B', 12, 1], [6, 'C', 13, 1], [7, 'N', 14, 1], [8, 'O', 15, 1], [9, 'F', 16, 1], [10, 'Ne', 17, 1],
  [11, 'Na', 0, 2], [12, 'Mg', 1, 2], [13, 'Al', 12, 2], [14, 'Si', 13, 2], [15, 'P', 14, 2], [16, 'S', 15, 2], [17, 'Cl', 16, 2], [18, 'Ar', 17, 2],
  [19, 'K', 0, 3], [20, 'Ca', 1, 3], [26, 'Fe', 7, 3], [29, 'Cu', 10, 3], [30, 'Zn', 11, 3],
];
const pse = (() => {
  let g = `<rect width="1000" height="460" fill="#f2f4f2"/>`;
  g += text(['Periodensystem der Elemente (Ausschnitt)'], { x: 500, y: 48, size: 30, font: F.sans, anchor: 'middle', weight: 700, color: '#234' });
  for (const [n, s, c, r] of PSE) {
    const x = 20 + c * 53.5;
    const y = 80 + r * 88;
    const col = r === 0 && c === 0 ? '#ffd6d6' : c <= 1 ? '#ffe1b8' : c >= 12 && c < 17 ? '#d8f0d0' : c === 17 ? '#d8e4ff' : '#e8e0f4';
    g += `<rect x="${x}" y="${y}" width="50" height="82" fill="${col}" stroke="#567" stroke-width="1.5"/>`;
    g += `<text x="${x + 6}" y="${y + 20}" font-family="${F.sans}" font-size="15" fill="#333">${n}</text>`;
    g += `<text x="${x + 25}" y="${y + 60}" font-family="${F.sans}" font-size="28" font-weight="700" text-anchor="middle" fill="#123">${s}</text>`;
  }
  return svg(1000, 460, g);
})();
// Bakterienformen
const shape = {
  kugel: (x, y, c) => [[0, 0], [26, 8], [10, 30], [-18, 22], [36, 36]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="11" fill="${c}" stroke="#222" stroke-width="2"/>`).join(''),
  staebchen: (x, y, c) => [[0, 0, 20], [10, 30, -30], [40, 10, 70]].map(([a, b, r]) => `<rect x="${x + a - 24}" y="${y + b - 8}" width="48" height="16" rx="8" fill="${c}" stroke="#222" stroke-width="2" transform="rotate(${r} ${x + a} ${y + b})"/>`).join(''),
  spirale: (x, y, c) => [0, 34].map((o) => `<path d="M ${x - 30} ${y + o} q 10 -16 20 0 t 20 0 t 20 0 t 20 0" fill="none" stroke="${c === 'none' ? '#555' : c}" stroke-width="7" stroke-linecap="round"/><path d="M ${x - 30} ${y + o} q 10 -16 20 0 t 20 0 t 20 0 t 20 0" fill="none" stroke="#222" stroke-width="1"/>`).join(''),
  komma: (x, y, c) => [[0, 0, 0], [30, 24, 60], [-10, 34, 200]].map(([a, b, r]) => `<path d="M ${x + a - 14} ${y + b + 8} Q ${x + a} ${y + b - 18} ${x + a + 16} ${y + b - 4} Q ${x + a + 2} ${y + b - 6} ${x + a - 14} ${y + b + 8} Z" fill="${c}" stroke="#222" stroke-width="2" transform="rotate(${r} ${x + a} ${y + b})"/>`).join(''),
  stern: (x, y, c) => [[0, 0], [34, 24]].map(([a, b]) => `<path d="M ${x + a} ${y + b - 16} L ${x + a + 5} ${y + b - 5} L ${x + a + 16} ${y + b} L ${x + a + 5} ${y + b + 5} L ${x + a} ${y + b + 16} L ${x + a - 5} ${y + b + 5} L ${x + a - 16} ${y + b} L ${x + a - 5} ${y + b - 5} Z" fill="${c}" stroke="#222" stroke-width="2"/>`).join(''),
  wuerfel: (x, y, c) => [[0, 0], [24, 0], [0, 24], [24, 24]].map(([a, b]) => `<rect x="${x + a - 10}" y="${y + b - 10}" width="20" height="20" rx="3" fill="${c}" stroke="#222" stroke-width="2"/>`).join(''),
};
const FARBEN = { rot: '#d0302a', gruen: '#2fa04a', blau: '#2a5fd0', gelb: '#e8c51e', violett: '#8a3ac0', orange: '#ee8420' };
const faerbetabelle = (() => {
  let g = `<rect width="900" height="620" fill="#fbfbf7"/><rect x="6" y="6" width="888" height="608" fill="none" stroke="#567" stroke-width="4"/>`;
  g += text(['Färbetabelle – Bakterienformen'], { x: 450, y: 60, size: 34, font: F.sans, anchor: 'middle', weight: 700, color: '#234' });
  const rows = [['kugel', 'Kokken (Kugeln)', 'violett'], ['staebchen', 'Stäbchen', 'rot'], ['spirale', 'Spirillen (Spiralen)', 'gruen'], ['komma', 'Vibrionen (Kommas)', 'gelb'], ['stern', 'Sternbakterien', 'blau'], ['wuerfel', 'Sarcinen (Päckchen)', 'orange']];
  rows.forEach(([s, n, f], i) => {
    const y = 100 + i * 84;
    g += `<rect x="40" y="${y}" width="820" height="76" rx="8" fill="${i % 2 ? '#eef2f4' : '#fff'}"/>`;
    g += shape[s](110, y + 24, FARBEN[f]);
    g += `<text x="230" y="${y + 48}" font-family="${F.sans}" font-size="28" fill="#123">${n}</text>`;
    g += `<rect x="600" y="${y + 18}" width="40" height="40" rx="6" fill="${FARBEN[f]}"/><text x="656" y="${y + 48}" font-family="${F.sans}" font-size="28" fill="#123">färbt ${f === 'gruen' ? 'grün' : f}</text>`;
  });
  return svg(900, 620, g);
})();
const mikroskop = (() => {
  let g = `<rect width="700" height="700" fill="#000"/><circle cx="350" cy="350" r="330" fill="#e8ead8"/>`;
  g += `<line x1="350" y1="30" x2="350" y2="670" stroke="#999" stroke-width="2"/><line x1="30" y1="350" x2="670" y2="350" stroke="#999" stroke-width="2"/>`;
  const pos = [[220, 210, 'staebchen', 1], [480, 210, 'spirale', 2], [210, 470, 'kugel', 3], [470, 470, 'komma', 4]];
  for (const [x, y, s, n] of pos) {
    g += shape[s](x, y, '#cfcfc0');
    g += `<text x="${x - 70}" y="${y - 50}" font-family="${F.sans}" font-size="40" font-weight="800" fill="#333">${n}</text>`;
  }
  g += `<rect x="140" y="572" width="420" height="30" rx="4" fill="#e8ead8"/><text x="350" y="594" font-family="${F.mono}" font-size="17" text-anchor="middle" fill="#333">Probe 7 – ungefärbt – Reihenfolge 1 → 4</text>`;
  g += `<circle cx="350" cy="350" r="330" fill="none" stroke="#000" stroke-width="30" opacity="0.5"/>`;
  return svg(700, 700, g);
})();
const roomC = {
  id: 'c2r3',
  title: 'Das Labor',
  intro: 'Kühles Neonlicht, Reagenzgläser, ein Mikroskop. Auf dem Boden eine zerbrochene Petrischale.',
  auftrag: 'Die Sicherheitstür des Labors verlangt eine Farbfolge. Am Kühlschrank klebt eine Notiz – fang dort an.',
  outro: 'Die Sicherheitstür gleitet beiseite. Dahinter rauscht und knistert es: der Funkraum.',
  env: STATION_ENV({
    wall: { type: 'tiles', base: '#dfe6e4', accent: '#b8c4c2' },
    floor: { type: 'tiles', base: '#9aa6a8' },
    lights: [{ pos: [0, 2.7, 0], color: '#eafcff', intensity: 8, dist: 12, shadow: true }],
    ambient: 0.22, exposure: 0.85,
  }),
  items: {
    objekttraeger: { name: 'Objektträger', icon: 'objekttraeger', desc: 'Ein Glasplättchen mit einer Probe: „Probe 7“.' },
  },
  views: {
    pse: { title: 'Periodensystem', svg: pse },
    kuehlzettel: { title: 'Notiz am Kühlschrank', svg: postit(['Kühlschrank-Code:', '', '  C · O · N'], 42) },
    faerbetabelle: { title: 'Färbetabelle', svg: faerbetabelle },
    mikroskop: { title: 'Blick durchs Mikroskop', svg: mikroskop },
    tuernotiz: { title: 'Schild an der Tür', svg: paper(560, 300, 'white', text(['SICHERHEITSTÜR', 'Freigabe: Färbereihe von Probe 7', '(Farben in der Reihenfolge 1 → 4)'], { x: 280, y: 90, size: 30, font: F.sans, anchor: 'middle', lh: 1.6 })) },
  },
  locks: {
    kuehlschrank: { type: 'keypad', title: 'Kühlschrank-Schloss', length: 3, code: '687', clues: ['kuehlzettel', 'pse'], style: 'station', solve: [['give', 'objekttraeger'], ['say', 'Der Kühlschrank öffnet sich mit einem Zischen. Zwischen Proben liegt ein Objektträger mit der Aufschrift „Probe 7“ – Zeit für einen genaueren Blick.']] },
    tuer: {
      type: 'sequence',
      mode: 'buttons',
      title: 'Farbcode der Sicherheitstür',
      length: 4,
      buttons: Object.entries(FARBEN).map(([id, color]) => ({ id, label: id === 'gruen' ? 'grün' : id, color })),
      code: ['rot', 'gruen', 'violett', 'gelb'],
      clues: ['mikroskop', 'faerbetabelle', 'tuernotiz'],
      solve: [['set', 'tuer_offen'], ['sound', 'hiss'], ['say', 'Vier grüne Lämpchen – die Sicherheitstür öffnet sich.'], ['exit']],
    },
  },
  objects: [
    { id: 'tuer', name: 'Sicherheitstür', prop: 'door', at: { wall: 0, x: 0.6 }, p: { style: 'metal', deco: 'colors', open: 'tuer_offen', w: 1.2 }, rules: [{ do: [['view', 'tuernotiz'], ['lock', 'tuer']] }] },
    { prop: 'hazard', at: { wall: 0, x: -1.6, y: 1.5 } },
    { prop: 'labbench', at: { wall: 1, x: 0, z: 0.02 } },
    { id: 'mikroskop', name: 'Mikroskop', prop: 'microscope', at: { wall: 1, x: -0.6, y: 0.92, z: 0.35 }, p: { slide: 'traeger_drin' }, rules: [
      { use: 'objekttraeger', do: [['take', 'objekttraeger'], ['set', 'traeger_drin'], ['say', 'Du legst den Objektträger unter das Mikroskop.']] },
      { if: 'traeger_drin', do: [['view', 'mikroskop']] },
      { do: [['say', 'Ein Mikroskop. Der Objekttisch ist leer.']] },
    ] },
    { prop: 'flasks', at: { wall: 1, x: 0.8, y: 0.92, z: 0.3 } },
    { id: 'tabelle', name: 'Färbetabelle', prop: 'panel', at: { wall: 1, x: 0, y: 1.75 }, p: { w: 1.2, h: 0.83, art: 'faerbetabelle', frame: 'metal' }, rules: [{ do: [['view', 'faerbetabelle']] }] },
    { id: 'kuehlschrank', name: 'Kühlschrank', prop: 'fridge', at: { wall: 2, x: -1.4, z: 0.02 }, p: { open: 'ok:kuehlschrank' }, rules: [
      { if: '!ok:kuehlschrank', do: [['lock', 'kuehlschrank']] },
      { do: [['say', 'Nur noch Proben, die du lieber nicht anfasst.']] },
    ] },
    { id: 'kuehlzettel', name: 'Notiz', prop: 'paper', at: { wall: 2, x: -1.15, y: 1.45, z: 0.69 }, p: { w: 0.16, h: 0.16, art: 'kuehlzettel' }, show: '!ok:kuehlschrank', rules: [{ do: [['view', 'kuehlzettel']] }] },
    { id: 'pse', name: 'Periodensystem', prop: 'panel', at: { wall: 2, x: 1.1, y: 1.3 }, p: { w: 2.0, h: 0.92, art: 'pse', frame: 'metal' }, rules: [{ do: [['view', 'pse']] }] },
    { prop: 'labbench', at: { wall: 3, x: 0, z: 0.02 }, p: { sink: true } },
    { prop: 'shelfchem', at: { wall: 3, x: 0, y: 1.5 } },
    { prop: 'tubelight', at: { ceiling: true }, p: { on: true } },
    { prop: 'aquarium', at: { wall: 0, x: -2.35 }, p: { w: 0.8, colors: ['#e0e0e0', '#ff8a40'] } },
  ],
  hints: [
    { until: 'ok:kuehlschrank', text: ['Am Kühlschrank klebt eine Notiz mit Buchstaben.', 'C, O und N sind chemische Elemente. Das Periodensystem verrät ihre Ordnungszahlen.', 'C = 6, O = 8, N = 7 → 687.'] },
    { until: 'traeger_drin', text: ['Was macht man mit einem Objektträger?', 'Er gehört unter das Mikroskop.', 'Wähle den Objektträger aus und klicke auf das Mikroskop.'] },
    { until: 'ok:tuer', text: ['Die Probe ist ungefärbt. Die Färbetabelle verrät, welche Form welche Farbe bekommt.', '1 = Stäbchen, 2 = Spirale, 3 = Kugeln, 4 = Kommas.', 'Rot – Grün – Violett – Gelb.'] },
  ],
  solution: [['click', 'kuehlzettel'], ['click', 'pse'], ['click', 'kuehlschrank'], ['code', 'kuehlschrank', '687'], ['use', 'objekttraeger', 'mikroskop'], ['click', 'mikroskop'], ['click', 'tabelle'], ['click', 'tuer'], ['code', 'tuer', ['rot', 'gruen', 'violett', 'gelb']]],
};

// ---------------------------------------------------------------------------
// Raum 4: Der Funkraum
// ---------------------------------------------------------------------------
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
export const MORSE_WORD = 'POLAR';
const morsetabelle = (() => {
  let g = `<rect width="900" height="620" fill="#f6f2e4"/><rect x="6" y="6" width="888" height="608" fill="none" stroke="#333" stroke-width="4"/>`;
  g += text(['Internationales Morsealphabet'], { x: 450, y: 56, size: 34, font: F.sans, anchor: 'middle', weight: 700, color: '#222' });
  Object.entries(MORSE).forEach(([l, c], i) => {
    const col = Math.floor(i / 9);
    const row = i % 9;
    const x = 60 + col * 290;
    const y = 110 + row * 56;
    g += `<text x="${x}" y="${y}" font-family="${F.sans}" font-size="32" font-weight="700" fill="#222">${l}</text>`;
    let cx = x + 50;
    for (const s of c) {
      g += s === '.' ? `<circle cx="${cx + 6}" cy="${y - 11}" r="6" fill="#222"/>` : `<rect x="${cx}" y="${y - 16}" width="30" height="10" rx="3" fill="#222"/>`;
      cx += s === '.' ? 22 : 42;
    }
  });
  return svg(900, 620, g);
})();
const morsestreifen = (() => {
  let g = `<rect width="1000" height="300" fill="#1b1f24"/>`;
  g += text(['Empfangen auf 144,8 MHz (Endlosschleife):'], { x: 40, y: 50, size: 26, font: F.mono, color: '#9fe8b8' });
  g += `<rect x="20" y="100" width="960" height="110" fill="#f2ecd8"/>`;
  let x = 50;
  for (const ch of MORSE_WORD) {
    for (const s of MORSE[ch]) {
      g += s === '.' ? `<circle cx="${x + 7}" cy="155" r="8" fill="#1a1a1a"/>` : `<rect x="${x}" y="149" width="40" height="13" rx="4" fill="#1a1a1a"/>`;
      x += s === '.' ? 28 : 54;
    }
    x += 22;
    g += `<line x1="${x}" y1="118" x2="${x}" y2="192" stroke="#b33" stroke-width="3"/>`;
    x += 30;
  }
  g += text(['(Rote Striche: Pause zwischen Buchstaben)'], { x: 40, y: 260, size: 22, font: F.mono, color: '#8a9aa8' });
  return svg(1000, 300, g);
})();
const logbuch = paper(
  680,
  600,
  'white',
  text(
    [
      '<tspan font-weight="700">Funk-Logbuch Station Nordlicht</tspan>',
      '',
      '02.12. 08:00  Wetterbericht an Basis. OK.',
      '02.12. 20:00  Sturmwarnung empfangen.',
      '03.12. 07:40  Kontakt mit Versorgungsschiff.',
      '',
      'Notiz: Wir funken immer auf der Frequenz,',
      'die auf Pavels Lieblingstasse steht.',
      'Sein ältester Witz. Seufz.',
      '',
      '04.12. 03:12  Notsignal automatisch gesendet …',
    ],
    { x: 36, y: 64, size: 22, font: F.mono, lh: 1.6, color: '#223' }
  )
);
const tasse = svg(
  500,
  460,
  `<rect width="500" height="460" fill="#2a3036"/><path d="M110 80 H350 V360 Q350 420 290 420 H170 Q110 420 110 360 Z" fill="#f3f3f0" stroke="#999" stroke-width="4"/><path d="M350 150 Q440 150 440 240 Q440 320 350 320" fill="none" stroke="#f3f3f0" stroke-width="30"/>
   <text x="230" y="170" font-family="${F.sans}" font-size="30" font-weight="700" text-anchor="middle" fill="#c22">PAVEL</text>
   <text x="230" y="250" font-family="${F.mono}" font-size="44" text-anchor="middle" fill="#222">144,8</text>
   <text x="230" y="300" font-family="${F.sans}" font-size="26" text-anchor="middle" fill="#222">MHz</text>
   <text x="230" y="350" font-family="${F.hand}" font-size="23" text-anchor="middle" fill="#555">„Immer auf Sendung“</text>`
);
const roomD = {
  id: 'c2r4',
  title: 'Der Funkraum',
  intro: 'Funkgeräte, Kabelsalat und ein Stapel Kaffeetassen. Hier wurde das letzte Notsignal gesendet.',
  auftrag: 'Die Tür des Funkraums hat ein Buchstabenschloss – vielleicht verrät der Funk, wie es aufgeht. Doch das Funkgerät ist tot; im Werkzeugkasten findest du Hilfe.',
  outro: 'Das Morsewort öffnet die Tür. Ein tiefes Brummen fehlt – im Maschinenraum steht der Generator still.',
  env: STATION_ENV({
    wall: { type: 'panels', base: '#6f7a72', accent: '#4f5a52' },
    lights: [{ pos: [0, 2.7, 0], color: '#fff2d8', intensity: 9, dist: 11, shadow: true }],
    ambient: 0.28,
  }),
  items: {
    seitenschneider: { name: 'Seitenschneider', icon: 'seitenschneider', desc: 'Schneidet Kabel und Kabelbinder.' },
    kabel: { name: 'Antennenkabel', icon: 'kabel', desc: 'Ein Koaxialkabel mit zwei Steckern.' },
  },
  views: { morsetabelle: { title: 'Morsealphabet', svg: morsetabelle }, morse: { title: 'Papierstreifen des Morseschreibers', svg: morsestreifen }, logbuch: { title: 'Funk-Logbuch', svg: logbuch }, tasse: { title: 'Kaffeetasse', svg: tasse } },
  locks: {
    frequenz: {
      type: 'dial',
      title: 'Frequenz einstellen (MHz)',
      wheels: 4,
      alphabet: DIGITS,
      sep: { 3: ',' },
      code: '1448',
      clues: ['logbuch', 'tasse'],
      style: 'station',
      solve: [['set', 'frequenz_ok'], ['sound', 'morse'], ['say', 'Rauschen – dann ein regelmäßiges Piepen! Der Morseschreiber beginnt, einen Papierstreifen zu bedrucken.'], ['view', 'morse']],
    },
    tuer: { type: 'dial', title: 'Codeschloss der Tür', wheels: 5, alphabet: LETTERS, code: MORSE_WORD, clues: ['morse', 'morsetabelle'], style: 'station', solve: [['set', 'tuer_offen'], ['sound', 'hiss'], ['say', 'POLAR – das Codewort der Station. Die Tür entriegelt sich.'], ['exit']] },
  },
  objects: [
    { id: 'tuer', name: 'Tür mit Buchstabenschloss', prop: 'door', at: { wall: 0, x: -1.4 }, p: { style: 'metal', deco: 'letters', open: 'tuer_offen', w: 1.2 }, rules: [{ do: [['lock', 'tuer']] }] },
    { prop: 'rack', at: { wall: 0, x: 1.3, z: 0.02 } },
    { prop: 'desk', at: { wall: 1, x: 0, z: 0.05 }, p: { w: 2.4, d: 0.8, color: '#5d666e', metal: true } },
    { id: 'funkgeraet', name: 'Funkgerät', prop: 'radio', at: { wall: 1, x: -0.4, y: 0.76, z: 0.25 }, p: { on: 'frequenz_ok' }, rules: [
      { use: 'kabel', do: [['take', 'kabel'], ['set', 'verbunden'], ['say', 'Du verbindest das Funkgerät mit der Antennenbuchse. Die Anzeige leuchtet auf: „Frequenz wählen“.']] },
      { if: 'frequenz_ok', do: [['sound', 'morse'], ['view', 'morse']] },
      { if: 'verbunden', do: [['lock', 'frequenz']] },
      { do: [['say', 'Das Funkgerät rauscht nicht einmal. Das Antennenkabel fehlt.']] },
    ] },
    { id: 'tasse', name: 'Kaffeetasse', prop: 'mug', at: { wall: 1, x: 0.75, y: 0.76, z: 0.3 }, p: { color: '#f3f3f0' }, rules: [{ do: [['view', 'tasse']] }] },
    { id: 'morsetabelle', name: 'Morsetabelle', prop: 'panel', at: { wall: 1, x: 0.4, y: 1.75 }, p: { w: 1.2, h: 0.83, art: 'morsetabelle', frame: 'metal' }, rules: [{ do: [['view', 'morsetabelle']] }] },
    { prop: 'chair', at: { wall: 1, x: -0.4, z: 1.0 }, p: { office: true } },
    { id: 'werkzeugkasten', name: 'Werkzeugkasten', prop: 'toolbox', at: { wall: 2, x: -1.6, y: 0, z: 0.35 }, rules: [
      { if: '!zange_genommen', do: [['set', 'zange_genommen'], ['give', 'seitenschneider'], ['say', 'Im Werkzeugkasten liegt ein Seitenschneider.']] },
      { do: [['say', 'Schraubenschlüssel, Isolierband – nichts Brauchbares mehr.']] },
    ] },
    { id: 'kiste', name: 'Transportkiste', prop: 'crate', at: { wall: 2, x: 0.6, z: 0.45 }, p: { s: 0.8, straps: '!kiste_offen', lid: 'kiste_offen' }, rules: [
      { use: 'seitenschneider', if: '!kiste_offen', do: [['set', 'kiste_offen'], ['give', 'kabel'], ['say', 'Knips! Die Kabelbinder fallen ab. In der Kiste liegt ein Antennenkabel.']] },
      { if: '!kiste_offen', do: [['say', 'Die Kiste ist mit dicken Kabelbindern verschlossen.']] },
      { do: [['say', 'Die Kiste ist leer.']] },
    ] },
    { prop: 'crate', at: { wall: 2, x: 1.7, z: 0.4 }, p: { s: 0.6 } },
    { prop: 'table', at: { wall: 3, x: 0.3, z: 0.4 }, p: { w: 1.4, d: 0.7, h: 0.76, color: '#5d666e', metal: true } },
    { id: 'logbuch', name: 'Logbuch', prop: 'paper', at: { wall: 3, x: 0.3, y: 0.76, z: 0.7 }, p: { w: 0.36, h: 0.3, art: 'logbuch', flat: true }, rules: [{ do: [['view', 'logbuch']] }] },
    { prop: 'antenna', at: { wall: 1, x: -1.3, y: 1.2 } },
    { prop: 'map', at: { wall: 3, x: 0.3, y: 1.6 }, p: { w: 1.4, h: 0.9 } },
    { prop: 'tubelight', at: { ceiling: true }, p: { on: true } },
    { prop: 'steam', at: { wall: 1, x: 0.75, y: 0.88, z: 0.3 }, p: { n: 8, size: 0.03, rise: 0.08, opacity: 0.18 } },
    { prop: 'fern', at: { wall: 3, x: -2.5, z: 0.4 } },
  ],
  hints: [
    { until: 'zange_genommen', text: ['Werkzeug könnte nützlich sein.', 'Schau in den Werkzeugkasten.', 'Klicke auf den Werkzeugkasten.'] },
    { until: 'kiste_offen', text: ['Was hält der Seitenschneider nicht aus?', 'Die Transportkiste ist mit Kabelbindern verschlossen.', 'Wähle den Seitenschneider aus und klicke auf die Kiste.'] },
    { until: 'verbunden', text: ['Das Funkgerät hat kein Antennenkabel.', 'Verbinde das Kabel mit dem Funkgerät.', 'Wähle das Antennenkabel aus und klicke auf das Funkgerät.'] },
    { until: 'frequenz_ok', text: ['Welche Frequenz? Das Logbuch weiß es.', 'Pavels Lieblingstasse steht auf dem Funktisch.', 'Stelle 144,8 ein (1-4-4-8).'] },
    { until: 'ok:tuer', text: ['Der Papierstreifen zeigt Punkte und Striche.', 'Übersetze jeden Buchstaben mit der Morsetabelle.', 'Die Nachricht lautet POLAR.'] },
  ],
  solution: [['click', 'werkzeugkasten'], ['use', 'seitenschneider', 'kiste'], ['use', 'kabel', 'funkgeraet'], ['click', 'logbuch'], ['click', 'tasse'], ['click', 'funkgeraet'], ['code', 'frequenz', '1448'], ['click', 'morsetabelle'], ['click', 'tuer'], ['code', 'tuer', 'POLAR']],
};

// ---------------------------------------------------------------------------
// Raum 5: Der Maschinenraum
// ---------------------------------------------------------------------------
const LEITUNG = { rot: ['#c8302a', 4], blau: ['#2a5fd0', 2], gelb: ['#e0b81e', 1], gruen: ['#2fa04a', 5] };
const gauge = (name, [col, soll]) => {
  let g = `<rect width="500" height="500" fill="#2a2e33"/><circle cx="250" cy="250" r="220" fill="${col}"/><circle cx="250" cy="250" r="196" fill="#f4f1e8"/>`;
  for (let i = 0; i <= 5; i++) {
    const a = (-120 + i * 48) * (Math.PI / 180);
    g += `<line x1="${250 + Math.sin(a) * 150}" y1="${250 - Math.cos(a) * 150}" x2="${250 + Math.sin(a) * 185}" y2="${250 - Math.cos(a) * 185}" stroke="#222" stroke-width="6"/>`;
    g += `<text x="${250 + Math.sin(a) * 120}" y="${262 - Math.cos(a) * 120}" font-family="${F.sans}" font-size="36" font-weight="700" text-anchor="middle" fill="#222">${i}</text>`;
  }
  const sa = (-120 + soll * 48) * (Math.PI / 180);
  g += `<path d="M ${250 + Math.sin(sa - 0.12) * 196} ${250 - Math.cos(sa - 0.12) * 196} L ${250 + Math.sin(sa) * 160} ${250 - Math.cos(sa) * 160} L ${250 + Math.sin(sa + 0.12) * 196} ${250 - Math.cos(sa + 0.12) * 196} Z" fill="#d22"/>`;
  g += `<text x="${250 + Math.sin(sa) * 228}" y="${262 - Math.cos(sa) * 228}" font-family="${F.sans}" font-size="22" font-weight="800" text-anchor="middle" fill="#fff">SOLL</text>`;
  g += `<g transform="rotate(-120 250 250)"><path d="M 244 260 L 250 90 L 256 260 Z" fill="#111"/></g><circle cx="250" cy="250" r="16" fill="#333"/>`;
  g += `<text x="250" y="350" font-family="${F.sans}" font-size="26" font-weight="700" text-anchor="middle" fill="#333">LEITUNG ${name.toUpperCase()}</text><text x="250" y="380" font-family="${F.sans}" font-size="20" text-anchor="middle" fill="#666">bar</text>`;
  return svg(500, 500, g);
};
const gaugeViews = {};
for (const [n, v] of Object.entries(LEITUNG)) gaugeViews['mano_' + n] = { title: `Manometer Leitung ${n === 'gruen' ? 'Grün' : n[0].toUpperCase() + n.slice(1)}`, svg: gauge(n === 'gruen' ? 'grün' : n, v) };
const ventilschild = paper(620, 300, 'white', text(['KÜHLKREISLAUF', 'Jedes Ventil auf den SOLL-Wert', 'seiner Leitung stellen (siehe Manometer).'], { x: 310, y: 90, size: 30, font: F.sans, anchor: 'middle', lh: 1.6 }));
const wartung = paper(
  640,
  560,
  'white',
  text(
    [
      '<tspan font-weight="700">Wartungsbuch Generator G-2 (2088)</tspan>',
      '',
      '03.09.  Ölfilter gewechselt – P.',
      '17.11.  Generator geprüft, alles ok – P.',
      '28.06.  Pumpe geschmiert – J.',
      '09.10.  Ventile kontrolliert – P.',
      '22.04.  Keilriemen erneuert – T.',
      '',
      'Spindcode = Tag + Monat der letzten',
      'Wartung des Jahres (Einträge nicht',
      'nach Datum sortiert!)',
      '(sonst vergesse ich ihn. – Pavel)',
    ],
    { x: 36, y: 64, size: 23, font: F.mono, lh: 1.5, color: '#223' }
  )
);
const roomE = {
  id: 'c2r5',
  title: 'Der Maschinenraum',
  intro: 'Rohre, Ventile und ein schweigender Generator. Ohne ihn bleibt die Station tot.',
  auftrag: 'Ohne Generator bleibt das Schott zur Kommandozentrale verriegelt. Er braucht Kühlung, Treibstoff und einen Startschlüssel – das Wartungsbuch auf dem Tisch ist ein guter Anfang.',
  outro: 'Mit dem Generator erwacht die ganze Station. Das Schott gibt den Weg in die Kommandozentrale frei.',
  env: STATION_ENV({
    size: [7.0, 7.0, 3.4],
    wall: { type: 'metal', base: '#5a5f63', accent: '#3a3f43' },
    floor: { type: 'grating', base: '#2a2e32' },
    lights: [
      { pos: [0, 3.0, 0], color: '#ffb070', intensity: 7, dist: 12, shadow: true, when: '!generator' },
      { pos: [0, 3.0, 0], color: '#f0f6ff', intensity: 15, dist: 14, shadow: true, when: 'generator' },
    ],
    ambient: 0.25,
  }),
  items: {
    startschluessel: { name: 'Startschlüssel', icon: 'startschluessel', desc: 'Ein roter Schlüssel mit der Aufschrift „G-2 START“.' },
    hebel: { name: 'Pumpenhebel', icon: 'hebel', desc: 'Ein abnehmbarer Hebel mit rotem Griff.' },
  },
  views: { ...gaugeViews, ventilschild: { title: 'Schild am Ventilpanel', svg: ventilschild }, wartung: { title: 'Wartungsbuch', svg: wartung } },
  locks: {
    spind: { type: 'dial', title: 'Spind des Chefingenieurs', wheels: 4, alphabet: DIGITS, code: '1711', clues: ['wartung'], style: 'steel', solve: [['give', 'startschluessel'], ['say', 'Der Spind öffnet sich. An einem Haken hängt der rote Startschlüssel – aber springt der Generator auch ohne Kühlung und Treibstoff an?']] },
    ventile: {
      type: 'dial',
      title: 'Ventilpanel',
      wheels: 4,
      alphabet: '012345'.split(''),
      wheelLabels: ['Blau', 'Rot', 'Gelb', 'Grün'],
      wheelColors: ['#2a5fd0', '#c8302a', '#e0b81e', '#2fa04a'],
      code: '2415',
      clues: ['ventilschild', 'mano_rot', 'mano_blau', 'mano_gelb', 'mano_gruen'],
      style: 'valves',
      solve: [['sound', 'hiss'], ['say', 'Zischend strömt Kühlwasser durch die Leitungen. Eine grüne Lampe leuchtet: „KÜHLUNG OK“.']],
    },
  },
  objects: [
    { id: 'schott', name: 'Schott', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'hatch', w: 1.5, open: 'generator' }, rules: [
      { if: 'generator', do: [['exit']] },
      { do: [['say', 'Das schwere Schott ist elektrisch verriegelt. Ohne Generator kein Durchkommen.']] },
    ] },
    { id: 'mano_gruen', name: 'Manometer', prop: 'gauge', at: { wall: 0, x: -2.2, y: 1.6 }, p: { color: '#2fa04a', art: 'mano_gruen' }, rules: [{ do: [['view', 'mano_gruen']] }] },
    { prop: 'pipes', at: { wall: 0, x: -2.2, y: 1.6 }, p: { vertical: true, color: '#2fa04a' } },
    { id: 'generator', name: 'Generator', prop: 'generator', at: { wall: 1, x: 0, z: 0.3 }, p: { on: 'generator' }, rules: [
      { use: 'startschluessel', if: 'ok:ventile&pumpe_ok', do: [['take', 'startschluessel'], ['set', 'generator'], ['sound', 'power'], ['say', 'Der Generator hustet, stottert – und läuft! Überall gehen die Lichter an. Das Schott entriegelt sich.']] },
      { use: 'startschluessel', if: '!ok:ventile', do: [['say', 'Ein Warnton: „KÜHLKREISLAUF NICHT BEREIT“. Der Generator startet nicht.']] },
      { use: 'startschluessel', do: [['say', 'Ein Warnton: „KEIN TREIBSTOFFDRUCK“. Der Generator startet nicht.']] },
      { if: 'generator', do: [['say', 'Der Generator brummt kraftvoll.']] },
      { do: [['say', 'Ein großer Dieselgenerator. Am Bedienfeld: ein Zündschloss und zwei Warnlampen – „Kühlung“ und „Treibstoff“.']] },
    ] },
    { id: 'mano_rot', name: 'Manometer', prop: 'gauge', at: { wall: 1, x: -2.4, y: 1.7 }, p: { color: '#c8302a', art: 'mano_rot' }, rules: [{ do: [['view', 'mano_rot']] }] },
    { prop: 'pipes', at: { wall: 1, x: -2.4, y: 1.7 }, p: { vertical: true, color: '#c8302a' } },
    { prop: 'pipes', at: { wall: 1, x: 0, y: 2.9 }, p: { len: 6.8, color: '#6a6f73' } },
    { id: 'ventile', name: 'Ventilpanel', prop: 'valvepanel', at: { wall: 2, x: -0.6, y: 0.9 }, p: { done: 'ok:ventile' }, rules: [
      { if: '!ok:ventile', do: [['view', 'ventilschild'], ['lock', 'ventile']] },
      { do: [['say', 'Die Ventile sind richtig eingestellt. „KÜHLUNG OK“.']] },
    ] },
    { id: 'mano_gelb', name: 'Manometer', prop: 'gauge', at: { wall: 2, x: 1.0, y: 2.0 }, p: { color: '#e0b81e', art: 'mano_gelb' }, rules: [{ do: [['view', 'mano_gelb']] }] },
    { prop: 'pipes', at: { wall: 2, x: 1.0, y: 2.0 }, p: { vertical: true, color: '#e0b81e' } },
    { id: 'spind', name: 'Spind „Chefingenieur“', prop: 'box', at: { wall: 2, x: 2.3, z: 0 }, p: { w: 0.6, h: 1.9, d: 0.5, mat: 'metal', color: '#7a5a3a', front: spindFront('CHEF', true), frontOpen: 'ok:spind' }, rules: [
      { if: '!ok:spind', do: [['lock', 'spind']] },
      { do: [['say', 'Der Spind ist leer – bis auf einen ölverschmierten Overall.']] },
    ] },
    { id: 'pumpe', name: 'Treibstoffpumpe', prop: 'pump', at: { wall: 3, x: -1.5, z: 0.25 }, p: { lever: 'pumpe_ok' }, rules: [
      { use: 'hebel', do: [['take', 'hebel'], ['set', 'pumpe_ok'], ['sound', 'mech'], ['say', 'Du steckst den Hebel auf und pumpst kräftig. Die Nadel der Treibstoffanzeige steigt. Lampe „Treibstoff“: grün.']] },
      { if: 'pumpe_ok', do: [['say', 'Die Pumpe hat Druck aufgebaut.']] },
      { do: [['say', 'Eine Handpumpe für den Treibstoff. Der Hebel fehlt – nur ein leerer Vierkant.']] },
    ] },
    { id: 'mano_blau', name: 'Manometer', prop: 'gauge', at: { wall: 3, x: 0.2, y: 1.8 }, p: { color: '#2a5fd0', art: 'mano_blau' }, rules: [{ do: [['view', 'mano_blau']] }] },
    { prop: 'pipes', at: { wall: 3, x: 0.2, y: 1.8 }, p: { vertical: true, color: '#2a5fd0' } },
    { prop: 'table', at: { wall: 3, x: 1.5, z: 0.35 }, p: { w: 1.2, d: 0.6, h: 0.8, color: '#4a4f53', metal: true } },
    { id: 'wartung', name: 'Wartungsbuch', prop: 'paper', at: { wall: 3, x: 1.3, y: 0.8, z: 0.6 }, p: { w: 0.32, h: 0.28, art: 'wartung', flat: true }, rules: [{ do: [['view', 'wartung']] }] },
    { id: 'kiste', name: 'Werkzeugkiste', prop: 'crate', at: { wall: 3, x: 2.6, z: 0.45 }, p: { s: 0.55, color: '#7a6a3a' }, rules: [
      { if: '!hebel_genommen', do: [['set', 'hebel_genommen'], ['give', 'hebel'], ['say', 'Unter ein paar Lappen liegt ein Hebel mit rotem Griff.']] },
      { do: [['say', 'Nur noch ölige Lappen.']] },
    ] },
    { prop: 'barrel', at: { wall: 0, x: 2.4, z: 0.4 } },
    { prop: 'barrel', at: { wall: 0, x: 1.8, z: 0.35 }, p: { color: '#2a4a8a' } },
    { prop: 'cagelamp', at: { ceiling: true } },
    { prop: 'steam', at: { wall: 1, x: 1.4, y: 2.75, z: 0.2 } },
    { prop: 'steam', at: { wall: 0, x: -2.2, y: 2.9, z: 0.15 }, p: { n: 12 } },
  ],
  hints: [
    { until: 'ok:spind', text: ['Der Spind des Chefingenieurs hat ein Zahlenschloss. Wer schreibt hier Dinge auf?', 'Das Wartungsbuch verrät die Regel. Welche Wartung war die letzte im Jahr?', 'Die letzte Wartung war am 17.11. → 1711.'] },
    { until: 'pumpe_ok', text: ['Die Pumpe hat keinen Hebel.', 'Durchsuche die Werkzeugkiste.', 'Nimm den Hebel aus der Kiste und benutze ihn mit der Pumpe.'] },
    { until: 'ok:ventile', text: ['Am Ventilpanel hängt ein Schild. Wo sind die Manometer?', 'Jede Farbe hat ein Manometer an einer anderen Wand. Die rote Markierung zeigt den SOLL-Wert.', 'Blau 2, Rot 4, Gelb 1, Grün 5.'] },
    { until: 'generator', text: ['Alles bereit? Dann starte den Generator.', 'Der Startschlüssel gehört ins Zündschloss.', 'Wähle den Startschlüssel aus und klicke auf den Generator.'] },
    { until: '', text: ['Das Schott ist entriegelt.', 'Klicke auf das Schott.', 'Klicke auf das Schott, um weiterzugehen.'] },
  ],
  solution: [['click', 'wartung'], ['click', 'spind'], ['code', 'spind', '1711'], ['click', 'kiste'], ['use', 'hebel', 'pumpe'], ['click', 'mano_rot'], ['click', 'mano_blau'], ['click', 'mano_gelb'], ['click', 'mano_gruen'], ['click', 'ventile'], ['code', 'ventile', '2415'], ['use', 'startschluessel', 'generator'], ['click', 'schott']],
};

// ---------------------------------------------------------------------------
// Raum 6: Die Kommandozentrale
// ---------------------------------------------------------------------------
const scheibe = (() => {
  const A = LETTERS;
  let g = `<rect width="700" height="700" fill="#2a2e33"/><circle cx="350" cy="350" r="330" fill="#c9b27a" stroke="#5a4320" stroke-width="6"/><circle cx="350" cy="350" r="250" fill="#e8dcb8" stroke="#5a4320" stroke-width="4"/><circle cx="350" cy="350" r="170" fill="#c9b27a" stroke="#5a4320" stroke-width="4"/>`;
  A.forEach((l, i) => {
    const a = (i / 26) * Math.PI * 2;
    g += `<text x="${350 + Math.sin(a) * 290}" y="${362 - Math.cos(a) * 290}" font-family="${F.serif}" font-size="34" font-weight="700" text-anchor="middle" fill="#2a1a08">${l}</text>`;
    // innerer Ring: verschlüsselt (+3)
    g += `<text x="${350 + Math.sin(a) * 210}" y="${360 - Math.cos(a) * 210}" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#7a1a10">${A[(i + 3) % 26]}</text>`;
  });
  g += text(['außen: Klartext', 'innen: Geheimtext (+3)'], { x: 350, y: 340, size: 24, font: F.serif, anchor: 'middle', lh: 1.5 });
  return svg(700, 700, g);
})();
const terminalLogin = screen(800, 500, text(['STATION NORDLICHT – HUGIN OS 4.2', '', 'Benutzer: halvorsen', 'Passwort: ______', '', 'Zugriff gesperrt. Kommando-Login erforderlich.'], { x: 40, y: 70, size: 30, font: F.mono, color: '#36f0a0', lh: 1.4 }));
const terminalMsg = screen(
  900,
  560,
  text(
    [
      'HUGIN OS – KOMMANDO-ZUGRIFF',
      '',
      '!! QUARANTÄNE-SPERRE AKTIV (Fehlalarm Sensor 3) !!',
      '',
      'OVERRIDE-PROTOKOLL:',
      ' 1. Kommandoschlüssel in die Hauptkonsole stecken.',
      ' 2. Bestätigungscode eingeben:',
      '    Die Ziffern der vier Kameras – in der Reihenfolge,',
      '    in der man die Räume beim Rundgang betritt',
      '    (siehe Lageplan).',
    ],
    { x: 36, y: 62, size: 27, font: F.mono, color: '#36f0a0', lh: 1.4 }
  )
);
const camFeed = (x, y, label, room, digit) => {
  let g = `<rect x="${x}" y="${y}" width="440" height="270" fill="#0e1418"/>`;
  g += `<rect x="${x + 30}" y="${y + 60}" width="380" height="170" fill="#28323a"/><rect x="${x + 30}" y="${y + 200}" width="380" height="30" fill="#1b2328"/>`;
  g += `<text x="${x + 220}" y="${y + 180}" font-family="${F.sans}" font-size="110" font-weight="900" text-anchor="middle" fill="#d8dde0" opacity="0.85">${digit}</text>`;
  g += `<text x="${x + 14}" y="${y + 30}" font-family="${F.mono}" font-size="22" fill="#e8f0f0">${label} · ${room}</text>`;
  g += `<circle cx="${x + 420}" cy="${y + 22}" r="8" fill="#e33"/>`;
  return g;
};
const kameras = screen(
  920,
  600,
  camFeed(10, 10, 'CAM 1', 'FUNKRAUM', 8) + camFeed(470, 10, 'CAM 2', 'SCHLEUSE', 5) + camFeed(10, 320, 'CAM 3', 'MASCHINENRAUM', 3) + camFeed(470, 320, 'CAM 4', 'LABOR', 1),
  { glow: '#a0c8ff' }
);
const lageplan = (() => {
  let g = `<rect width="900" height="600" fill="#eef1f3"/><rect x="6" y="6" width="888" height="588" fill="none" stroke="#345" stroke-width="4"/>`;
  g += text(['Lageplan – Besucherrundgang'], { x: 450, y: 56, size: 32, font: F.sans, anchor: 'middle', weight: 700, color: '#234' });
  const R = [
    ['Schleuse', 60, 380, 1], ['Quartiere', 60, 120, 2], ['Labor', 340, 120, 3], ['Funkraum', 620, 120, 4], ['Maschinenraum', 620, 380, 5], ['Kommando-\nzentrale', 340, 380, 6],
  ];
  for (const [n, x, y, i] of R) {
    g += `<rect x="${x}" y="${y}" width="220" height="150" rx="8" fill="#fff" stroke="#345" stroke-width="3"/>`;
    n.split('\n').forEach((t, k) => (g += `<text x="${x + 110}" y="${y + 80 + k * 30}" font-family="${F.sans}" font-size="26" text-anchor="middle" fill="#234">${t}</text>`));
    g += `<circle cx="${x + 30}" cy="${y + 30}" r="20" fill="#d22"/><text x="${x + 30}" y="${y + 39}" font-family="${F.sans}" font-size="24" font-weight="700" text-anchor="middle" fill="#fff">${i}</text>`;
  }
  const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d22" stroke-width="5" marker-end="url(#ar)"/>`;
  g += arrow(170, 380, 170, 280) + arrow(280, 195, 330, 195) + arrow(560, 195, 610, 195) + arrow(730, 270, 730, 370) + arrow(620, 455, 570, 455);
  return svg(900, 600, g, `<marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#d22"/></marker>`);
})();
const roomF = {
  id: 'c2r6',
  title: 'Die Kommandozentrale',
  intro: 'Durch das große Panoramafenster tanzt grünes Nordlicht. Auf allen Bildschirmen blinkt: QUARANTÄNE.',
  auftrag: 'Heb die Quarantäne auf und befreie die Station. Das Terminal will ein Passwort – am Monitor klebt eine Notiz.',
  outro: 'Überall öffnen sich die Türen, und erleichterte Stimmen hallen durch die Gänge. Station Nordlicht lebt wieder.',
  env: STATION_ENV({
    size: [7.0, 7.0, 3.2],
    wall: { type: 'panels', base: '#4a5560', accent: '#2f3a44' },
    floor: { type: 'rubber', base: '#2a3038' },
    lights: [
      { pos: [0, 2.9, 0], color: '#bfe0ff', intensity: 7, dist: 12, shadow: true },
      { pos: [0, 2.0, -3.0], color: '#3cff9a', intensity: 6, dist: 8 },
    ],
    ambient: 0.22,
  }),
  items: {
    schluessel_a: { name: 'Kommandoschlüssel', icon: 'startschluessel', desc: 'Ein Schlüssel mit der Gravur „CMD OVERRIDE“.' },
  },
  views: {
    postit: { title: 'Notiz am Monitor', svg: postit(['Passwort,', 'mit Cäsars Hilfe', 'um 3 verschoben:', '', '   DXURUD'], 36) },
    scheibe: { title: 'Chiffrierscheibe', svg: scheibe },
    terminal: { title: 'Terminal', svg: terminalLogin },
    terminal_msg: { title: 'Terminal – Kommando-Zugriff', svg: terminalMsg },
    kameras: { title: 'Überwachungsmonitore', svg: kameras },
    lageplan: { title: 'Lageplan', svg: lageplan },
  },
  locks: {
    login: { type: 'text', title: 'Kommando-Login (Passwort)', length: 6, code: 'AURORA', clues: ['postit', 'scheibe'], style: 'terminal', solve: [['give', 'schluessel_a'], ['sound', 'beep'], ['say', 'ZUGRIFF GEWÄHRT. Mit einem Klicken öffnet sich eine Schublade unter dem Terminal – darin liegt der Kommandoschlüssel.'], ['view', 'terminal_msg']] },
    konsole: { type: 'keypad', title: 'Hauptkonsole – Bestätigungscode', length: 4, code: '5183', clues: ['terminal_msg', 'kameras', 'lageplan'], style: 'station', solve: [['set', 'override'], ['sound', 'power'], ['say', 'OVERRIDE AKZEPTIERT. Quarantäne aufgehoben. Überall öffnen sich die Türen – und aus dem Funk ertönen erleichterte Stimmen: Die Crew hatte sich im Notbunker verschanzt!'], ['exit']] },
  },
  objects: [
    { prop: 'bigwindow', at: { wall: 0, x: 0, y: 0.9 }, p: { w: 5.6, h: 1.8, aurora: true } },
    { id: 'konsole', name: 'Hauptkonsole', prop: 'console', at: { wall: 0, x: 0, z: 0.4 }, p: { w: 2.6, keyIn: 'key_in' }, rules: [
      { use: 'schluessel_a', do: [['take', 'schluessel_a'], ['set', 'key_in'], ['sound', 'beep'], ['say', 'Du steckst den Kommandoschlüssel ein und drehst ihn. Ein Tastenfeld leuchtet auf: „BESTÄTIGUNGSCODE“.']] },
      { if: 'key_in', do: [['lock', 'konsole']] },
      { do: [['say', 'Die Hauptkonsole. Ein Schlüsselschalter mit der Aufschrift „CMD OVERRIDE“ – der Schlüssel fehlt.']] },
    ] },
    { id: 'terminal', name: 'Terminal', prop: 'computer', at: { wall: 1, x: -0.5, y: 0.76, z: 0.3 }, p: { art: 'terminal' }, rules: [
      { if: 'ok:login', do: [['view', 'terminal_msg']] },
      { do: [['view', 'terminal'], ['lock', 'login']] },
    ] },
    { prop: 'desk', at: { wall: 1, x: -0.3, z: 0.05 }, p: { w: 2.0, d: 0.8, color: '#5d666e', metal: true } },
    { id: 'postit', name: 'Notiz', prop: 'paper', at: { wall: 1, x: 0.25, y: 1.05, z: 0.32 }, p: { w: 0.12, h: 0.12, art: 'postit' }, rules: [{ do: [['view', 'postit']] }] },
    { prop: 'chair', at: { wall: 1, x: -0.4, z: 1.0 }, p: { office: true } },
    { id: 'kameras', name: 'Überwachungsmonitore', prop: 'monitorwall', at: { wall: 2, x: -1.0, y: 1.1 }, p: { art: 'kameras' }, rules: [{ do: [['view', 'kameras']] }] },
    { id: 'lageplan', name: 'Lageplan', prop: 'panel', at: { wall: 2, x: 1.9, y: 1.3 }, p: { w: 1.2, h: 0.8, art: 'lageplan', frame: 'metal' }, rules: [{ do: [['view', 'lageplan']] }] },
    { id: 'scheibe', name: 'Chiffrierscheibe', prop: 'panel', at: { wall: 3, x: -1.0, y: 1.4 }, p: { w: 0.7, h: 0.7, art: 'scheibe', frame: 'none', round: true }, rules: [{ do: [['view', 'scheibe']] }] },
    { prop: 'pinboard', at: { wall: 3, x: 1.0, y: 1.3 } },
    { prop: 'coffee', at: { wall: 3, x: 1.0, y: 0, z: 0.3 } },
    { prop: 'tubelight', at: { ceiling: true }, p: { on: true } },
    { prop: 'steam', at: { wall: 3, x: 1.0, y: 1.0, z: 0.35 }, p: { n: 8, size: 0.03, rise: 0.08, opacity: 0.18 } },
    { prop: 'monstera', at: { wall: 1, x: -2.9, z: 0.4 } },
  ],
  hints: [
    { until: 'ok:login', text: ['Das Terminal will ein Passwort. Am Monitor klebt eine Notiz.', 'Die Chiffrierscheibe übersetzt: Suche jeden Buchstaben im inneren Ring und lies den äußeren ab.', 'DXURUD wird zu AURORA.'] },
    { until: 'key_in', text: ['Du hast einen Kommandoschlüssel.', 'Er gehört in die Hauptkonsole vor dem Fenster.', 'Wähle den Kommandoschlüssel aus und klicke auf die Hauptkonsole.'] },
    { until: 'ok:konsole', text: ['Lies die Terminal-Nachricht. Welche Kamera zeigt welchen Raum?', 'Der Lageplan zeigt die Rundgang-Reihenfolge: Schleuse, Quartiere, Labor, Funkraum, Maschinenraum. Quartiere haben keine Kamera.', 'Schleuse 5, Labor 1, Funkraum 8, Maschinenraum 3 → 5183.'] },
  ],
  solution: [['click', 'postit'], ['click', 'scheibe'], ['click', 'terminal'], ['code', 'login', 'AURORA'], ['use', 'schluessel_a', 'konsole'], ['click', 'kameras'], ['click', 'lageplan'], ['click', 'konsole'], ['code', 'konsole', '5183']],
};

export default {
  id: 'c2',
  title: 'Station Nordlicht',
  subtitle: 'Kapitel II',
  theme: 'station',
  prolog: [
    'Spitzbergen, 7. Dezember 2088. Polarnacht.',
    'Seit drei Tagen schweigt die Forschungsstation „Nordlicht“. Das letzte Lebenszeichen: ein automatisches Notsignal, mitten in der Nacht.',
    'Man schickt dich per Schneemobil hin, um die Technik zu überprüfen. Der Sturm ist so heftig, dass das Schneemobil sofort wieder umkehren muss.',
    'Die Außenschleuse öffnet sich für dich – und verriegelt hinter dir. Die Stationssoftware HUGIN meldet nur ein Wort: QUARANTÄNE. Du musst ins Innere der Station – zuerst durch die Schleuse.',
  ],
  epilog: 'Die sechsköpfige Crew taucht aus dem Notbunker auf – ein defekter Sensor hatte Fehlalarm ausgelöst und HUGIN alle Türen verriegelt. Kommandantin Ines Halvorsen drückt dir einen Becher heißen Kakao in die Hand: „Willkommen auf Nordlicht. Du bleibst doch zum Abendessen?“',
  rooms: [roomA, roomB, roomC, roomD, roomE, roomF],
};
