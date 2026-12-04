import { F, svg, text, paper, stone, glyph, symSvg } from './art.js';
import { BEAM_LEVEL, beamWeg } from './beam.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const TOMB_ENV = (extra = {}) => ({
  size: [6.6, 6.6, 3.6],
  wall: { type: 'sandstone', base: '#b89466', accent: '#8a6a42' },
  floor: { type: 'stonefloor', base: '#8a7350' },
  ceiling: { type: 'stars', base: '#1a2a5a' },
  fog: '#0d0804',
  ambient: 0.16,
  exposure: 1.1,
  particles: 'dust',
  rough: 0.18,
  ...extra,
});

const GOLD = '#e3b341';
const INK = '#2a1a0a';
const symAlphabet = (ids, labels) => ids.map((id) => ({ id, label: labels[id], svg: symSvg(`<rect width="64" height="64" fill="#cbb084"/>` + glyph[id](6, 6, 52, '#3a2410')) }));
const GLYPH_NAMES = { sonne: 'Sonne', auge: 'Auge', ankh: 'Ankh', feder: 'Feder', skarabaeus: 'Skarabäus', schlange: 'Schlange', mensch: 'Mensch', pavian: 'Pavian', schakal: 'Schakal', falke: 'Falke' };

// ---------------------------------------------------------------------------
// Raum 1: Der Vorraum
// ---------------------------------------------------------------------------
const relief = (() => {
  const seq = [
    ['ibis', false], ['sonne', true], ['wasser', false], ['falke', false], ['auge', true], ['schilf', false], ['loewe', false], ['feder', true], ['eule', false],
  ];
  let g = '';
  seq.forEach(([id, gold], i) => {
    const x = 30 + i * 105;
    g += `<rect x="${x - 6}" y="70" width="100" height="120" fill="#000" opacity="0.05"/>`;
    g += glyph[id](x, 80, 90, gold ? GOLD : '#5a3a1a', 1);
    if (gold) g += glyph[id](x, 80, 90, GOLD, 1).replace(/fill="#e3b341"/g, 'fill="#e3b341" filter="url(#gl)"');
  });
  g += `<rect x="10" y="40" width="${seq.length * 105 + 20}" height="180" fill="none" stroke="#5a3a1a" stroke-width="5"/>`;
  return stone(seq.length * 105 + 40, 260, g, { base: '#c9a878', dark: '#7a5a32' }).replace('<defs>', `<defs><filter id="gl"><feGaussianBlur stdDeviation="2"/></filter>`);
})();
const notizbuch1 = paper(
  700,
  620,
  'old',
  text(
    [
      '<tspan font-weight="700">Notizen – Prof. Edith Marlow</tspan>',
      '',
      'Hieroglyphen schrieb man von links nach rechts',
      'ODER von rechts nach links. Der Trick:',
      'Menschen und Tiere blicken immer zum',
      'Anfang der Zeile!',
      '',
      'Am Eingang ein Relief mit drei vergoldeten',
      'Zeichen – sicher der Schlüssel zur Steintür.',
    ],
    { x: 40, y: 64, size: 29, font: F.hand, lh: 1.35 }
  )
);
const vorraum = {
  id: 'c3r1',
  title: 'Der Vorraum',
  intro: 'Hinter dir ist der Gang eingestürzt. Staub rieselt von der Decke. Vor dir: eine schwere Steintür.',
  auftrag: 'Der Weg zurück ist verschüttet – nur die Steintür führt weiter. Ohne Licht kommst du hier nicht weit: An der Wand steckt eine Fackel.',
  outro: 'Die Steintür gleitet zur Seite. Dahinter öffnet sich eine hohe Halle, in der vier Götter auf dich warten.',
  env: TOMB_ENV({ lights: [{ pos: [0, 3.0, 0], color: '#ff9a40', intensity: 4, dist: 10, shadow: true }] }),
  items: {
    fackel: { name: 'Fackel', icon: 'fackel', desc: 'Eine brennende Fackel.' },
    notizbuch: { name: 'Notizbuch', icon: 'notizbuch', desc: 'Das Notizbuch von Professorin Marlow.', view: 'notizbuch' },
    skarabaeus: { name: 'Skarabäus', icon: 'skarabaeus', desc: 'Ein Skarabäus aus blauem Stein, so groß wie eine Hand.' },
  },
  views: {
    relief: { title: 'Relief', svg: relief },
    notizbuch: { title: 'Notizbuch der Professorin', svg: notizbuch1 },
  },
  locks: {
    tuer: {
      type: 'dial',
      title: 'Steintür – drei Symbolringe',
      wheels: 3,
      alphabet: symAlphabet(['sonne', 'auge', 'ankh', 'feder', 'skarabaeus', 'schlange'], GLYPH_NAMES),
      code: ['feder', 'auge', 'sonne'],
      clues: ['relief', 'notizbuch'],
      style: 'stone',
      solve: [['set', 'tuer_offen'], ['sound', 'stone'], ['say', 'Feder, Auge, Sonne – ein tiefes Grollen, und die Steintür gleitet zur Seite!'], ['exit']],
    },
  },
  objects: [
    { id: 'tuer', name: 'Steintür', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'stone', w: 1.5, h: 2.5, open: 'tuer_offen', scarab: 'skarab_drin' }, rules: [
      { use: 'skarabaeus', do: [['take', 'skarabaeus'], ['set', 'skarab_drin'], ['sound', 'stone'], ['say', 'Der Skarabäus passt genau in die Vertiefung. Klick! Drei steinerne Symbolringe springen hervor.']] },
      { if: 'skarab_drin', do: [['lock', 'tuer']] },
      { do: [['say', 'Eine massive Steintür. In der Mitte eine Vertiefung in Form eines Käfers.']] },
    ] },
    { prop: 'pillar', at: { wall: 0, x: -2.2, z: 0.3 }, p: { style: 'egypt' } },
    { prop: 'pillar', at: { wall: 0, x: 2.2, z: 0.3 }, p: { style: 'egypt' } },
    { id: 'relief', name: 'Relief', prop: 'panel', at: { wall: 1, x: 0.3, y: 1.3 }, p: { w: 3.2, h: 0.84, art: 'relief', frame: 'stone' }, rules: [{ do: [['view', 'relief']] }] },
    { id: 'fackel', name: 'Fackel', prop: 'torch', at: { wall: 1, x: -2.3, y: 1.5 }, p: { lit: true }, show: '!fackel_genommen', rules: [
      { do: [['set', 'fackel_genommen'], ['give', 'fackel'], ['say', 'Du nimmst die Fackel aus der Halterung.']] },
    ] },
    { prop: 'torchholder', at: { wall: 1, x: -2.3, y: 1.5 } },
    { prop: 'rubble', at: { wall: 2, x: 0, z: 0.2 } },
    { id: 'notizbuch', name: 'Notizbuch', prop: 'book', at: { wall: 2, x: 1.2, y: 0.02, z: 0.9 }, show: '!buch_genommen', p: { color: '#4a5a2a' }, rules: [
      { do: [['set', 'buch_genommen'], ['give', 'notizbuch'], ['say', 'Das Notizbuch der Professorin! Sie muss es beim Einsturz verloren haben.']] },
    ] },
    { id: 'nische', name: 'Dunkle Nische', prop: 'niche', at: { wall: 3, x: 0.5, y: 0.9 }, rules: [
      { use: 'fackel', if: '!skarab_gefunden', do: [['set', 'skarab_gefunden'], ['give', 'skarabaeus'], ['say', 'Im Fackelschein funkelt etwas Blaues: ein steinerner Skarabäus!']] },
      { use: 'fackel', do: [['say', 'Die Nische ist jetzt leer.']] },
      { if: '!skarab_gefunden', do: [['say', 'Eine tiefe Nische in der Wand. Darin ist es pechschwarz.']] },
      { do: [['say', 'Eine leere Nische.']] },
    ] },
    { prop: 'urn', at: { wall: 3, x: -1.6, z: 0.4 }, p: { h: 0.7 } },
    { prop: 'urn', at: { wall: 3, x: 2.2, z: 0.4 }, p: { h: 0.55, color: '#6a3a1a' } },
    { prop: 'torch', at: { wall: 2, x: -2.3, y: 1.5 }, p: { lit: true } },
    { prop: 'snake', at: { wall: 3, x: -0.6, z: 0.9 } },
    { prop: 'cobweb', at: { wall: 1, x: -3.25, y: 3.58 } },
    { prop: 'boulders', at: { wall: 1, x: 2.4, z: 0.3 }, p: { n: 4, r: 0.15, color: '#b08a5a' } },
  ],
  hints: [
    { until: 'fackel_genommen', text: ['Hier ist es sehr dunkel. Was spendet Licht?', 'An der Wand steckt eine Fackel in einer Halterung.', 'Klicke auf die Fackel neben dem Relief.'] },
    { until: 'skarab_gefunden', text: ['Wo ist es so dunkel, dass du nichts erkennst?', 'Die dunkle Nische in der Wand.', 'Wähle die Fackel aus und klicke auf die Nische.'] },
    { until: 'skarab_drin', text: ['Die Steintür hat eine Vertiefung.', 'Ihre Form erinnert an einen Käfer …', 'Wähle den Skarabäus aus und klicke auf die Steintür.'] },
    { until: 'ok:tuer', text: ['Am Boden liegt das Notizbuch der Professorin. Lies es und schau dir das Relief an.', 'Die Tiere im Relief blicken nach rechts – also beginnt die Zeile rechts.', 'Von rechts gelesen: Feder – Auge – Sonne.'] },
  ],
  solution: [['click', 'fackel'], ['use', 'fackel', 'nische'], ['use', 'skarabaeus', 'tuer'], ['click', 'notizbuch'], ['inspect', 'notizbuch'], ['click', 'relief'], ['click', 'tuer'], ['code', 'tuer', ['feder', 'auge', 'sonne']]],
};

// ---------------------------------------------------------------------------
// Raum 2: Die Halle der Götter
// ---------------------------------------------------------------------------
const raetselwand = stone(
  900,
  520,
  text(['Die Gaben der Götter'], { x: 450, y: 70, size: 40, font: F.title, anchor: 'middle', color: INK }) +
    text(
      ['Dem Herrn der Schrift: die Rolle.', 'Der Herrin der Wahrheit: was leichter ist als ein Herz.', 'Der Herrin des Lebens: das Zeichen des Lebens.', 'Dem Herrn der Flut: das Gefäß des Wassers.', '', 'Wenn alle vier beschenkt sind, öffnet sich der Weg.'],
      { x: 450, y: 150, size: 30, font: F.serif, anchor: 'middle', lh: 1.45, color: INK }
    ) +
    `<text x="450" y="500" font-family="${F.serif}" font-size="20" text-anchor="middle" fill="${INK}" font-style="italic">(Übersetzung mit Bleistift darunter gekritzelt – E.M.)</text>`,
  { base: '#d2b486', dark: '#7a5a32' }
);
const notizen2 = paper(
  720,
  640,
  'old',
  text(
    [
      '<tspan font-weight="700">Götter des Grabes (E.M.)</tspan>',
      '',
      'Thot – ibisköpfig, Gott der Weisheit und Schrift.',
      'Maat – Göttin der Wahrheit. Mit ihrer Feder',
      '    wird beim Totengericht das Herz gewogen.',
      'Isis – Herrin des Lebens und der Magie.',
      'Hapi – Gott der Nilflut.',
      '',
      'Zahlen: Strich = 1, Bogen = 10,',
      '    Seilspirale = 100, Lotosblüte = 1000.',
    ],
    { x: 40, y: 64, size: 28, font: F.hand, lh: 1.38 }
  )
);
const zahltruhe = (() => {
  let g = '';
  const signs = [['num1000', 2], ['num100', 3], ['num10', 1], ['num1', 5]];
  let x = 40;
  for (const [s, n] of signs) {
    for (let i = 0; i < n; i++) {
      g += glyph[s](x, 90, 80, INK);
      x += s === 'num1' ? 44 : 78;
    }
    x += 26;
  }
  return stone(x + 30, 260, `<rect x="16" y="50" width="${x - 2}" height="160" fill="none" stroke="${INK}" stroke-width="4"/>` + g, { base: '#a07848', dark: '#5a3a1a' });
})();
const plaque = (name) => stone(400, 140, `<text x="200" y="95" font-family="${F.title}" font-size="56" font-weight="700" text-anchor="middle" fill="${INK}">${name}</text>`, { base: '#c9a878', dark: '#7a5a32' });

const gods = [
  ['thot', 'Thot', 'ibis', 'papyrus', { wall: 0, x: -2.1 }],
  ['maat', 'Maat', 'frau_feder', 'feder', { wall: 0, x: 2.1 }],
  ['isis', 'Isis', 'frau_thron', 'ankh', { wall: 2, x: -1.8 }],
  ['hapi', 'Hapi', 'mann', 'krug', { wall: 2, x: 1.8 }],
];
const ALL_GIFTS = gods.map(([id]) => 'gabe_' + id).join('&');
const halle = {
  id: 'c3r2',
  title: 'Die Halle der Götter',
  intro: 'Vier Götterstatuen blicken auf dich herab. Ihre steinernen Hände sind leer.',
  auftrag: 'Die versiegelte Tür öffnet sich erst, wenn alle vier Götter ihre Gaben erhalten haben. Die Inschrift an der Wand verrät, was sie sich wünschen.',
  outro: 'Die Augen der Götter glühen, und die Tür gibt den Weg frei. Im nächsten Raum wartet eine gewaltige Waage.',
  env: TOMB_ENV({
    size: [7.0, 7.0, 4.0],
    lights: [{ pos: [0, 3.4, 0], color: '#ffa050', intensity: 5, dist: 12, shadow: true }],
    ambient: 0.2,
  }),
  items: {
    papyrus: { name: 'Papyrusrolle', icon: 'papyrus', desc: 'Eine eng beschriebene Papyrusrolle.' },
    krug: { name: 'Wasserkrug', icon: 'krug', desc: 'Ein Tonkrug, noch halb mit Wasser gefüllt.' },
    feder: { name: 'Weiße Feder', icon: 'feder', desc: 'Eine lange, weiße Straußenfeder.' },
    ankh_oben: { name: 'Ankh-Oberteil', icon: 'ankh_oben', desc: 'Der obere Teil eines goldenen Ankh. Unten ist ein Gewinde.' },
    ankh_unten: { name: 'Ankh-Stab', icon: 'ankh_unten', desc: 'Ein goldener Stab mit Gewinde oben.' },
    ankh: { name: 'Ankh', icon: 'ankh', desc: 'Das goldene Ankh – Zeichen des Lebens.' },
    notizen: { name: 'Notizen', icon: 'notizbuch', desc: 'Lose Seiten aus dem Notizbuch der Professorin.', view: 'notizen' },
  },
  views: {
    raetsel: { title: 'Inschrift an der Wand', svg: raetselwand },
    notizen: { title: 'Notizen der Professorin', svg: notizen2 },
    zahlen: { title: 'Deckel der Truhe', svg: zahltruhe },
    ...Object.fromEntries(gods.map(([id, n]) => ['schild_' + id, { title: 'Sockel', svg: plaque(n) }])),
  },
  locks: {
    truhe: { type: 'dial', title: 'Truhe – Zahlenschloss', wheels: 4, alphabet: '0123456789'.split(''), code: '2315', clues: ['zahlen', 'notizen'], style: 'stone', solve: [['give', 'feder'], ['give', 'ankh_oben'], ['sound', 'stone'], ['say', 'Der Deckel hebt sich knirschend. Darin liegen eine weiße Feder und ein goldenes Bruchstück – passt es vielleicht zu etwas anderem Goldenem?']] },
  },
  combos: [{ a: 'ankh_oben', b: 'ankh_unten', do: [['take', 'ankh_oben'], ['take', 'ankh_unten'], ['give', 'ankh'], ['say', 'Du schraubst die beiden Teile zusammen: ein vollständiges Ankh!']] }],
  objects: [
    { id: 'tuer', name: 'Versiegelte Tür', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'stone', w: 1.4, h: 2.6, open: 'tuer_offen' }, rules: [
      { if: ALL_GIFTS, do: [['set', 'tuer_offen'], ['sound', 'stone'], ['say', 'Die Augen aller vier Statuen leuchten – die Tür öffnet sich!'], ['exit']] },
      { do: [['say', 'Die Tür ist versiegelt. Kein Griff, kein Schloss – nur vier Kerben, die zu den Statuen zeigen.']] },
    ] },
    ...gods.map(([id, name, kind, gift, at]) => ({
      id: 'statue_' + id,
      name: 'Statue: ' + name,
      prop: 'statue',
      at: { ...at, z: 0.4 },
      p: { kind, gift: 'gabe_' + id, giftItem: gift, label: name },
      wrongUse: `${name} rührt sich nicht. Diese Gabe scheint nicht die richtige zu sein.`,
      rules: [
        { use: gift, do: [['take', gift], ['set', 'gabe_' + id], ['sound', 'stone'], ['say', `Du legst die Gabe in die Hände von ${name}. ${id === 'thot' || id === 'hapi' ? 'Seine' : 'Ihre'} Augen beginnen golden zu glühen.`]] },
        { if: 'gabe_' + id, do: [['say', `${name} hält die Gabe in den Händen.`]] },
        { do: [['view', 'schild_' + id], ['say', `Auf dem Sockel steht: ${name.toUpperCase()}.`]] },
      ],
    })),
    { id: 'raetsel', name: 'Inschrift', prop: 'panel', at: { wall: 2, x: 0, y: 1.3 }, p: { w: 1.9, h: 1.1, art: 'raetsel', frame: 'stone' }, rules: [{ do: [['view', 'raetsel']] }] },
    { id: 'truhe', name: 'Steintruhe', prop: 'chest', at: { wall: 1, x: 0.2, z: 0.45 }, p: { open: 'ok:truhe', color: '#8a6a42', stone: true, lidArt: 'zahlen' }, rules: [
      { if: '!ok:truhe', do: [['view', 'zahlen'], ['lock', 'truhe']] },
      { do: [['say', 'Die Truhe ist leer.']] },
    ] },
    { id: 'notizen', name: 'Lose Blätter', prop: 'paper', at: { wall: 1, x: -1.6, y: 0.02, z: 0.9 }, p: { w: 0.3, h: 0.26, art: 'notizen', flat: true }, show: '!notizen_genommen', rules: [{ do: [['set', 'notizen_genommen'], ['give', 'notizen'], ['say', 'Lose Blätter aus dem Notizbuch der Professorin. Sie war also hier!']] }] },
    { prop: 'torch', at: { wall: 1, x: -2.6, y: 1.6 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 1, x: 2.6, y: 1.6 }, p: { lit: true } },
    { id: 'korb', name: 'Korb', prop: 'basket', at: { wall: 3, x: -1.3, z: 0.5 }, rules: [
      { if: '!papyrus_genommen', do: [['set', 'papyrus_genommen'], ['give', 'papyrus'], ['say', 'Im Korb liegt eine Papyrusrolle.']] },
      { do: [['say', 'Der Korb ist leer.']] },
    ] },
    { id: 'krug', name: 'Krug', prop: 'urn', at: { wall: 3, x: 1.3, z: 0.5 }, p: { h: 0.6, color: '#b5663a' }, show: '!krug_genommen', rules: [
      { do: [['set', 'krug_genommen'], ['give', 'krug'], ['give', 'ankh_unten'], ['say', 'Du hebst den Wasserkrug hoch – darunter liegt ein goldener Stab!']] },
    ] },
    { prop: 'pillar', at: { wall: 3, x: 0, z: 0.4 }, p: { style: 'egypt' } },
    { prop: 'torch', at: { wall: 3, x: -2.6, y: 1.6 }, p: { lit: true } },
    { prop: 'incense', at: { wall: 3, x: 0.6, z: 0.5 } },
    { prop: 'cobweb', at: { wall: 2, x: 3.45, y: 3.98 }, p: { mirror: true } },
    { prop: 'palm', at: { wall: 1, x: -2.2, z: 0.5 }, p: { potColor: '#b06a3a', h: 1.5 } },
  ],
  hints: [
    { until: 'notizen_genommen', text: ['Auf dem Boden liegt etwas Weißes.', 'Die losen Blätter vor der Truhe.', 'Klicke auf die Blätter am Boden.'] },
    { until: 'ok:truhe', text: ['Der Truhendeckel zeigt Zeichen. Die Notizen erklären ägyptische Zahlen.', 'Zähle: Lotosblüten = Tausender, Spiralen = Hunderter, Bögen = Zehner, Striche = Einer.', '2 Lotosblüten, 3 Spiralen, 1 Bogen, 5 Striche → 2315.'] },
    { until: 'has:ankh|gabe_isis', text: ['Zwei goldene Teile …', 'Unter dem Krug lag ein Stab, in der Truhe ein Oberteil.', 'Wähle das Ankh-Oberteil aus und klicke im Inventar auf den Ankh-Stab.'] },
    { until: ALL_GIFTS, text: ['Lies die Inschrift und die Notizen der Professorin.', 'Thot = Schrift, Maat = Wahrheit (Feder), Isis = Leben (Ankh), Hapi = Nilflut (Wasser).', 'Papyrus → Thot, Feder → Maat, Ankh → Isis, Krug → Hapi.'] },
    { until: 'tuer_offen', text: ['Alle Götter sind beschenkt.', 'Die versiegelte Tür …', 'Klicke auf die versiegelte Tür.'] },
  ],
  solution: [['click', 'notizen'], ['inspect', 'notizen'], ['click', 'truhe'], ['code', 'truhe', '2315'], ['click', 'krug'], ['combine', 'ankh_oben', 'ankh_unten'], ['click', 'korb'], ['click', 'raetsel'], ['use', 'papyrus', 'statue_thot'], ['use', 'feder', 'statue_maat'], ['use', 'ankh', 'statue_isis'], ['use', 'krug', 'statue_hapi'], ['click', 'tuer']],
};
// Hinweis-Bedingungen unterstützen kein ODER – dritter Tipp daher vereinfacht:
halle.hints[2].until = 'gabe_isis';

// ---------------------------------------------------------------------------
// Raum 3: Die Kammer der Waage
// ---------------------------------------------------------------------------
const spuren = (() => {
  // Wandmalerei: Fußspuren von "Eingang" zur Waage, vorbei an Symbolen
  let g = text(['Folge den Schritten der Königin zur Waage.'], { x: 500, y: 56, size: 32, font: F.serif, anchor: 'middle', color: INK, style: 'font-style="italic"' });
  const path = [[90, 640], [90, 520], [260, 520], [260, 380], [120, 380], [120, 200], [430, 200], [430, 470], [620, 470], [620, 300], [820, 300], [820, 140], [920, 140]];
  g += `<path d="M ${path.map((p) => p.join(' ')).join(' L ')}" fill="none" stroke="#8a6a42" stroke-width="44" stroke-linejoin="round" opacity="0.45"/>`;
  // Fußspuren entlang des Weges
  for (let i = 0; i < path.length - 1; i++) {
    const [x1, y1] = path[i];
    const [x2, y2] = path[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 90;
    for (let d = 20; d < len - 10; d += 40) {
      const t = d / len;
      const side = (Math.round(d / 40) % 2 ? 1 : -1) * 8;
      const x = x1 + (x2 - x1) * t + (Math.cos((ang * Math.PI) / 180) * side);
      const y = y1 + (y2 - y1) * t + (Math.sin((ang * Math.PI) / 180) * side);
      g += `<ellipse cx="${x}" cy="${y}" rx="5" ry="9" fill="${INK}" transform="rotate(${ang} ${x} ${y})"/>`;
    }
  }
  // Symbole: auf dem Weg (ankh, schlange, auge, skarabaeus) und daneben (sonne, feder)
  const syms = [['ankh', 260, 450], ['schlange', 120, 290], ['auge', 430, 330], ['skarabaeus', 720, 300], ['sonne', 340, 640], ['feder', 880, 470]];
  for (const [id, x, y] of syms) {
    g += `<circle cx="${x}" cy="${y}" r="46" fill="#d8bc8a" stroke="${INK}" stroke-width="3"/>` + glyph[id](x - 36, y - 36, 72, '#7a1a10');
  }
  g += text(['EINGANG'], { x: 90, y: 690, size: 26, font: F.title, anchor: 'middle', color: INK });
  // Waage am Ziel
  g += `<g transform="translate(940 110)"><line x1="0" y1="-50" x2="0" y2="40" stroke="${INK}" stroke-width="6"/><line x1="-40" y1="-40" x2="40" y2="-40" stroke="${INK}" stroke-width="6"/><path d="M-55 -10 Q-40 10 -25 -10 Z M25 -10 Q40 10 55 -10 Z" fill="${INK}"/><line x1="-40" y1="-40" x2="-40" y2="-12" stroke="${INK}" stroke-width="2"/><line x1="40" y1="-40" x2="40" y2="-12" stroke="${INK}" stroke-width="2"/></g>`;
  return stone(1000, 720, g, { base: '#d2b486', dark: '#7a5a32' });
})();
const herzkrug = stone(
  600,
  420,
  `<path d="M220 60 H380 L370 100 Q470 160 440 280 Q420 380 300 380 Q180 380 160 280 Q130 160 230 100 Z" fill="#b5663a" stroke="${INK}" stroke-width="5"/>` +
    `<path d="M300 210 L265 175 Q250 150 272 140 Q290 136 300 155 Q310 136 328 140 Q350 150 335 175 Z" fill="#7a1a10"/>` +
    glyph.num10(215, 240, 70, INK) + glyph.num1(285, 240, 70, INK) + glyph.num1(320, 240, 70, INK) + glyph.num1(355, 240, 70, INK) +
    text(['Das Herz der Königin'], { x: 300, y: 412, size: 26, font: F.serif, anchor: 'middle', color: INK }),
  { base: '#c9a878', dark: '#7a5a32' }
);
const waage = {
  id: 'c3r3',
  title: 'Die Kammer der Waage',
  intro: 'In der Mitte der Kammer steht eine gewaltige Waage. Auf einer Schale ruht ein Krug mit einem Herz darauf.',
  auftrag: 'Die Tür dieser Kammer hängt an der großen Waage – bring sie ins Gleichgewicht. Dafür brauchst du die richtigen Gewichte; die Wandmalerei zeigt dir den Weg zur ersten Truhe.',
  outro: 'Die Waage kommt zur Ruhe, das Seil spannt sich, die Tür hebt sich. Dahinter: die Sargkammer der Sonnenkönigin.',
  env: TOMB_ENV({ lights: [{ pos: [0, 3.2, 0], color: '#ff9a40', intensity: 4.5, dist: 11, shadow: true }] }),
  items: {
    fackel: { name: 'Fackel', icon: 'fackel', desc: 'Eine brennende Fackel.' },
    gewicht3: { name: 'Gewicht „3“', icon: 'gewicht3', desc: 'Ein Bronzegewicht: 3 Deben.' },
    gewicht4: { name: 'Gewicht „4“', icon: 'gewicht4', desc: 'Ein Bronzegewicht: 4 Deben.' },
    gewicht6: { name: 'Gewicht „6“', icon: 'gewicht6', desc: 'Ein Bronzegewicht: 6 Deben.' },
    gewicht11: { name: 'Gewicht „11“', icon: 'gewicht11', desc: 'Ein schweres Bronzegewicht: 11 Deben.' },
  },
  views: {
    spuren: { title: 'Wandmalerei', svg: spuren },
    herz: { title: 'Krug auf der Waage', svg: herzkrug },
  },
  locks: {
    truhe: {
      type: 'dial',
      title: 'Steintruhe – vier Symbolringe',
      wheels: 4,
      alphabet: symAlphabet(['sonne', 'auge', 'ankh', 'feder', 'skarabaeus', 'schlange'], GLYPH_NAMES),
      code: ['ankh', 'schlange', 'auge', 'skarabaeus'],
      clues: ['spuren'],
      style: 'stone',
      solve: [['give', 'gewicht3'], ['give', 'gewicht6'], ['sound', 'stone'], ['say', 'Die Truhe öffnet sich: zwei Bronzegewichte! Ob sie allein die Waage ins Gleichgewicht bringen?']],
    },
    waage: {
      type: 'subset',
      title: 'Die Waage',
      target: 13,
      weights: [
        { item: 'gewicht3', value: 3 },
        { item: 'gewicht4', value: 4 },
        { item: 'gewicht6', value: 6 },
        { item: 'gewicht11', value: 11 },
      ],
      code: ['gewicht3', 'gewicht4', 'gewicht6'],
      needItems: ['gewicht3', 'gewicht4', 'gewicht6'],
      clues: [],
      solve: [['set', 'waage_ok'], ['take', 'gewicht3'], ['take', 'gewicht4'], ['take', 'gewicht6'], ['sound', 'stone'], ['say', 'Die Waage kommt ins Gleichgewicht. Ein Mechanismus rastet ein – die Tür öffnet sich!'], ['exit']],
    },
  },
  objects: [
    { id: 'tuer', name: 'Steintür', prop: 'door', at: { wall: 0, x: 1.6 }, p: { style: 'stone', w: 1.3, h: 2.5, open: 'waage_ok' }, rules: [{ do: [['say', 'Die Tür ist mit der Waage verbunden – ein Seil läuft von ihr zur Decke.']] }] },
    { id: 'waage', name: 'Große Waage', prop: 'scale', at: { wall: 0, x: -1.0, z: 0.9 }, rules: [
      { do: [['view', 'herz'], ['lock', 'waage']] },
    ] },
    { id: 'kobra', name: 'Kobra-Statue', prop: 'cobra', at: { wall: 1, x: -0.6, z: 0.35 }, p: { webs: '!netz_weg' }, rules: [
      { use: 'fackel', if: '!netz_weg', do: [['set', 'netz_weg'], ['give', 'gewicht4'], ['sound', 'fire'], ['say', 'Die Spinnweben verbrennen knisternd. Im Maul der Kobra liegt ein Bronzegewicht!']] },
      { if: '!netz_weg', do: [['say', 'Eine steinerne Kobra. Ihr Maul ist dicht mit klebrigen Spinnweben verhangen – da drin glänzt etwas.']] },
      { do: [['say', 'Das Maul der Kobra ist leer.']] },
    ] },
    { id: 'fackel', name: 'Fackel', prop: 'torch', at: { wall: 1, x: 1.8, y: 1.5 }, p: { lit: true }, show: '!fackel_genommen', rules: [{ do: [['set', 'fackel_genommen'], ['give', 'fackel'], ['say', 'Du nimmst die Fackel aus der Halterung.']] }] },
    { prop: 'torchholder', at: { wall: 1, x: 1.8, y: 1.5 } },
    { id: 'spuren', name: 'Wandmalerei', prop: 'panel', at: { wall: 2, x: -0.6, y: 1.0 }, p: { w: 2.2, h: 1.58, art: 'spuren', frame: 'stone' }, rules: [{ do: [['view', 'spuren']] }] },
    { id: 'regal', name: 'Krugregal', prop: 'jarshelf', at: { wall: 2, x: 2.0, z: 0.05 }, rules: [
      { if: '!g11_genommen', do: [['set', 'g11_genommen'], ['give', 'gewicht11'], ['say', 'In einem der Krüge liegt ein schweres Bronzegewicht.']] },
      { do: [['say', 'Nur noch leere Krüge.']] },
    ] },
    { id: 'truhe', name: 'Steintruhe', prop: 'chest', at: { wall: 3, x: 0, z: 0.45 }, p: { open: 'ok:truhe', color: '#8a6a42', stone: true }, rules: [
      { if: '!ok:truhe', do: [['lock', 'truhe']] },
      { do: [['say', 'Die Truhe ist leer.']] },
    ] },
    { prop: 'torch', at: { wall: 3, x: -2.4, y: 1.6 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 0, x: 2.8, y: 1.6 }, p: { lit: true } },
    { prop: 'pillar', at: { wall: 3, x: 2.4, z: 0.3 }, p: { style: 'egypt' } },
    { prop: 'cobweb', at: { wall: 2, x: -3.25, y: 3.58 } },
    { prop: 'boulders', at: { wall: 1, x: 2.5, z: 0.3 }, p: { n: 5, r: 0.14, color: '#b08a5a' } },
    { prop: 'skull', at: { wall: 3, x: -1.4, z: 0.5 }, p: { ry: 0.6 } },
  ],
  hints: [
    { until: 'ok:truhe', text: ['Die Truhe hat vier Symbolringe. Die Wandmalerei zeigt einen Weg.', 'Folge den Fußspuren vom Eingang zur Waage. Welche Symbole liegen auf dem Weg?', 'Ankh – Schlange – Auge – Skarabäus.'] },
    { until: 'fackel_genommen', text: ['Feuer kann nützlich sein.', 'Eine Fackel steckt in einer Halterung an der Wand.', 'Klicke auf die Fackel.'] },
    { until: 'netz_weg', text: ['Wo ist etwas eingesponnen?', 'Das Maul der Kobra ist voller Spinnweben.', 'Wähle die Fackel aus und klicke auf die Kobra.'] },
    { until: 'waage_ok', text: ['Das Herz auf dem Krug wiegt 13 Deben (ein Bogen = 10, drei Striche = 3).', 'Lege Gewichte auf die Waage, bis sie im Gleichgewicht ist. Nicht jedes Gewicht wird gebraucht.', '3 + 4 + 6 = 13.'] },
  ],
  solution: [['click', 'spuren'], ['click', 'truhe'], ['code', 'truhe', ['ankh', 'schlange', 'auge', 'skarabaeus']], ['click', 'fackel'], ['use', 'fackel', 'kobra'], ['click', 'regal'], ['click', 'waage'], ['code', 'waage', ['gewicht3', 'gewicht4', 'gewicht6']]],
};

// ---------------------------------------------------------------------------
// Raum 4: Die Sargkammer
// ---------------------------------------------------------------------------
const kanopenNotiz = paper(
  720,
  560,
  'old',
  text(
    [
      '<tspan font-weight="700">Die vier Horussöhne (E.M.)</tspan>',
      '',
      'Sie bewachen in den Kanopenkrügen die',
      'Eingeweide – und die vier Himmelsrichtungen:',
      '',
      'Amset (Menschenkopf) – Süden',
      'Hapi (Pavianskopf) – Norden',
      'Duamutef (Schakalkopf) – Osten',
      'Kebechsenuef (Falkenkopf) – Westen',
    ],
    { x: 40, y: 64, size: 29, font: F.hand, lh: 1.36 }
  )
);
const zeichentafel = (() => {
  const signs = [['schilf', 'I'], ['korb', 'K'], ['eule', 'M'], ['wasser', 'N'], ['mund', 'R'], ['hornviper', 'F'], ['brot', 'T'], ['loewe', 'L']];
  let g = text(['Lautzeichen (E.M.)'], { x: 450, y: 60, size: 36, font: F.title, anchor: 'middle', color: INK });
  signs.forEach(([s, l], i) => {
    const x = 60 + (i % 4) * 210;
    const y = 100 + Math.floor(i / 4) * 170;
    g += glyph[s](x, y, 100, INK, -1) + `<text x="${x + 150}" y="${y + 70}" font-family="${F.serif}" font-size="54" font-weight="700" text-anchor="middle" fill="#7a1a10">${l}</text>`;
  });
  g += text(['Achtung: Die Ägypter schrieben keine Vokale!', 'Kartuschen liest man von oben nach unten.'], { x: 450, y: 470, size: 28, font: F.hand, anchor: 'middle', color: INK, lh: 1.4 });
  return paper(900, 540, 'papyrus', g);
})();
const kartusche = stone(
  420,
  760,
  `<rect x="90" y="60" width="240" height="640" rx="120" fill="#f0c860" fill-opacity="0.35" stroke="${INK}" stroke-width="10"/><line x1="90" y1="730" x2="330" y2="730" stroke="${INK}" stroke-width="10"/>` +
    glyph.wasser(130, 110, 160, INK) + glyph.hornviper(130, 250, 160, INK) + glyph.mund(130, 400, 160, INK) + glyph.brot(130, 530, 160, INK),
  { base: '#e8c880', dark: '#a07838' }
);
const kanopenAlphabet = symAlphabet(['mensch', 'pavian', 'schakal', 'falke'], GLYPH_NAMES);
const sargkammer = {
  id: 'c3r4',
  title: 'Die Sargkammer',
  intro: 'Ein goldener Sarkophag, ein Sternenhimmel an der Decke – und durch einen schmalen Schacht fällt ein einzelner Sonnenstrahl.',
  auftrag: 'Der einzige Ausweg führt über den Sonnenaltar. Dazu musst du das Geheimnis der Königin lüften – die Notizen der Professorin am Boden helfen beim Start.',
  outro: 'Licht flutet die Kammer, und ein Gang öffnet sich hinaus in die Wüste. Am Ende glaubst du eine vertraute Stimme zu hören.',
  env: TOMB_ENV({
    size: [7.0, 7.0, 4.2],
    wall: { type: 'painted', base: '#c9a878', accent: '#2a6a7a' },
    lights: [
      { pos: [0, 3.6, 0], color: '#ff9a40', intensity: 4, dist: 12, shadow: true },
      { pos: [-2.6, 3.2, 0.5], color: '#fff2c0', intensity: 5, dist: 6, when: 'ok:spiegel' },
    ],
    ambient: 0.16,
  }),
  items: {
    spiegel: { name: 'Bronzespiegel', icon: 'spiegel', desc: 'Ein polierter Bronzespiegel auf einem Stiel.' },
    sonnenherz: { name: 'Sonnenherz', icon: 'sonnenherz', desc: 'Ein goldenes Herz mit einer Sonne darin. Es fühlt sich warm an.' },
  },
  views: {
    notiz: { title: 'Notizen der Professorin', svg: kanopenNotiz },
    zeichen: { title: 'Zeichentafel der Professorin', svg: zeichentafel },
    kartusche: { title: 'Lichtkartusche', svg: kartusche },
    nische: {
      title: 'Kanopennische',
      svg: stone(
        900,
        400,
        ['N', 'O', 'S', 'W'].map((d, i) => `<rect x="${40 + i * 215}" y="60" width="180" height="280" fill="#5a3a1a" opacity="0.5"/><text x="${130 + i * 215}" y="380" font-family="${F.title}" font-size="40" font-weight="700" text-anchor="middle" fill="${INK}">${d}</text>`).join('') +
          text(['Nord · Ost · Süd · West'], { x: 450, y: 40, size: 28, font: F.serif, anchor: 'middle', color: INK }),
        { base: '#c9a878', dark: '#7a5a32' }
      ),
    },
  },
  locks: {
    kanopen: {
      type: 'dial',
      title: 'Kanopennische – Krüge drehen',
      wheels: 4,
      alphabet: kanopenAlphabet,
      wheelLabels: ['Norden', 'Osten', 'Süden', 'Westen'],
      code: ['pavian', 'schakal', 'mensch', 'falke'],
      clues: ['notiz', 'nische'],
      style: 'stone',
      solve: [['give', 'spiegel'], ['sound', 'stone'], ['say', 'Ein Klicken – hinter den Krügen öffnet sich ein Fach. Darin: ein polierter Bronzespiegel. Am Spiegelgestell unter dem Lichtschacht ist eine Halterung frei.']],
    },
    spiegel: { type: 'beam', title: 'Spiegel ausrichten', level: BEAM_LEVEL, clues: [], solve: [['set', 'licht'], ['sound', 'chime'], ['say', 'Der Sonnenstrahl springt von Spiegel zu Spiegel und trifft die goldene Scheibe. An der Wand erscheint im Licht eine Kartusche!']] },
    sarg: { type: 'dial', title: 'Sarkophag – Name der Königin', wheels: 4, alphabet: LETTERS, code: 'NFRT', clues: ['kartusche', 'zeichen'], style: 'stone', solve: [['give', 'sonnenherz'], ['sound', 'stone'], ['say', 'Mit einem tiefen Seufzen hebt sich der Deckel. Auf der Brust der Königin liegt ein goldenes Herz – das Sonnenherz!']] },
  },
  objects: [
    { id: 'altar', name: 'Sonnenaltar', prop: 'altar', at: { wall: 0, x: 0, z: 0.3 }, p: { lit: 'altar_an' }, rules: [
      { use: 'sonnenherz', do: [['take', 'sonnenherz'], ['set', 'altar_an'], ['sound', 'chime'], ['say', 'Du setzt das Sonnenherz in den Altar. Gleißendes Licht – die Wand dahinter gleitet zur Seite. Frische Luft! Ein Gang führt hinaus in die Wüste.'], ['exit']] },
      { do: [['say', 'Ein Altar mit einer herzförmigen Vertiefung in einer goldenen Sonnenscheibe.']] },
    ] },
    { id: 'sarg', name: 'Sarkophag', prop: 'sarcophagus', at: { wall: 2, x: 0, z: 1.0 }, p: { open: 'ok:sarg' }, rules: [
      { if: '!ok:sarg', do: [['lock', 'sarg']] },
      { do: [['say', 'Die Königin ruht in Frieden.']] },
    ] },
    { id: 'nische', name: 'Kanopennische', prop: 'canopic', at: { wall: 1, x: -0.2, y: 0.9 }, rules: [
      { if: '!ok:kanopen', do: [['view', 'nische'], ['lock', 'kanopen']] },
      { do: [['say', 'Die vier Krüge stehen in ihren Himmelsrichtungen.']] },
    ] },
    { id: 'spiegelgestell', name: 'Spiegelgestell', prop: 'mirrorrig', at: { wall: 3, x: -1.6, z: 0.5 }, p: { full: 'spiegel_drin', beam: 'licht' }, rules: [
      { use: 'spiegel', do: [['take', 'spiegel'], ['set', 'spiegel_drin'], ['say', 'Du setzt den Spiegel in die leere Halterung. Jetzt lassen sich alle Spiegel drehen.']] },
      { if: 'spiegel_drin&!licht', do: [['lock', 'spiegel']] },
      { if: 'licht', do: [['say', 'Der Sonnenstrahl wandert von Spiegel zu Spiegel.']] },
      { do: [['say', 'Ein Gestell mit mehreren drehbaren Spiegeln unter einem Lichtschacht. Eine Halterung ist leer.']] },
    ] },
    { id: 'kartusche', name: 'Kartusche im Licht', prop: 'panel', at: { wall: 3, x: 1.2, y: 1.2 }, p: { w: 0.62, h: 1.12, art: 'kartusche', frame: 'none', glow: 0.8 }, show: 'licht', rules: [{ do: [['view', 'kartusche']] }] },
    { id: 'zeichen', name: 'Zeichentafel', prop: 'paper', at: { wall: 2, x: -2.4, y: 1.3, z: 0.02 }, p: { w: 0.7, h: 0.42, art: 'zeichen' }, rules: [{ do: [['view', 'zeichen']] }] },
    { id: 'notiz', name: 'Notizen', prop: 'paper', at: { wall: 1, x: 1.8, y: 0.02, z: 0.8 }, p: { w: 0.32, h: 0.26, art: 'notiz', flat: true }, rules: [{ do: [['view', 'notiz']] }] },
    { prop: 'torch', at: { wall: 1, x: -2.8, y: 1.7 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 2, x: 2.8, y: 1.7 }, p: { lit: true } },
    { prop: 'pillar', at: { wall: 0, x: -2.6, z: 0.4 }, p: { style: 'egypt' } },
    { prop: 'pillar', at: { wall: 0, x: 2.6, z: 0.4 }, p: { style: 'egypt' } },
    { prop: 'treasure', at: { wall: 1, x: 1.6, z: 0.4 } },
    { prop: 'lightshaft', at: { ceiling: true }, p: { x: -2.4, z: 0.3, on: 'licht' } },
    { prop: 'incense', at: { wall: 1, x: 0.95, z: 0.5 } },
    { prop: 'cobweb', at: { wall: 3, x: 3.45, y: 4.18 }, p: { mirror: true } },
    { prop: 'candles', at: { wall: 0, x: -1.4, z: 0.4 }, p: { n: 6, color: '#e8d8a0' } },
  ],
  hints: [
    { until: 'ok:kanopen', text: ['In der Nische stehen vier Krüge mit Köpfen. Die Notizen der Professorin helfen.', 'Jeder Horussohn bewacht eine Himmelsrichtung. Die Nische ist mit N, O, S, W beschriftet.', 'Norden: Pavian, Osten: Schakal, Süden: Mensch, Westen: Falke.'] },
    { until: 'spiegel_drin', text: ['Wo fehlt ein Spiegel?', 'Am Spiegelgestell unter dem Lichtschacht ist eine Halterung leer.', 'Wähle den Bronzespiegel aus und klicke auf das Spiegelgestell.'] },
    { until: 'licht', text: ['Lenke den Sonnenstrahl auf die goldene Scheibe.', 'Klicke auf die Spiegel, um sie zu drehen. Der Strahl wird an jedem Spiegel um 90° abgelenkt.', beamWeg(BEAM_LEVEL)] },
    { until: 'ok:sarg', text: ['Die Kartusche im Licht enthält einen Namen. Die Zeichentafel übersetzt.', 'Von oben nach unten: Wasserlinie, Hornviper, Mund, Brot.', 'N – F – R – T.'] },
    { until: 'altar_an', text: ['Das Sonnenherz gehört an einen besonderen Ort.', 'Der Altar hat eine herzförmige Vertiefung.', 'Wähle das Sonnenherz aus und klicke auf den Altar.'] },
  ],
  solution: [['click', 'notiz'], ['click', 'nische'], ['code', 'kanopen', ['pavian', 'schakal', 'mensch', 'falke']], ['use', 'spiegel', 'spiegelgestell'], ['click', 'spiegelgestell'], ['code', 'spiegel', 'BEAM'], ['click', 'kartusche'], ['click', 'zeichen'], ['click', 'sarg'], ['code', 'sarg', 'NFRT'], ['use', 'sonnenherz', 'altar']],
};

export default {
  id: 'c3',
  title: 'Das Grab der Sonnenkönigin',
  subtitle: 'Kapitel III',
  theme: 'tomb',
  prolog: [
    'Tal der Könige, Ägypten, im Jahr 1923.',
    'Als Assistenz von Professorin Edith Marlow hast du das verschollene Grab der Königin Neferet gefunden – der „Sonnenkönigin“. Die Professorin ist schon am Morgen vorausgegangen und nicht zurückgekehrt.',
    'Du folgst ihr in die Tiefe. Da bebt der Boden. Hinter dir stürzt der Gang ein – und deine Laterne zerbricht.',
    'Der einzige Weg hinaus führt weiter hinein – durch die Steintür vor dir …',
  ],
  epilog: 'Am Ende des Gangs wartet Professorin Marlow – staubig, aber wohlauf. „Ich wusste, dass du die Rätsel der Königin lösen würdest!“ Gemeinsam tretet ihr hinaus in die Abendsonne. Das Grab der Sonnenkönigin hat sein Geheimnis preisgegeben.',
  rooms: [vorraum, halle, waage, sargkammer],
};
