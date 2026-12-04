// Kapitel XII – Die Hexe vom Moorwald
import { F, svg, text, esc, I } from './art.js';
import { note, typed, addIcons, ico, pickup, search, looker, locked, useOn, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const MOOR_ENV = (extra = {}) => ({
  size: [6.0, 6.0, 3.2],
  wall: { type: 'wood', base: '#3a2a1a' },
  floor: { type: 'planks', base: '#3a2a1a' },
  ceiling: { type: 'beams', base: '#2a1a10' },
  fog: '#0a0e08',
  ambient: 0.16,
  exposure: 1.0,
  particles: 'dust',
  trim: '#5a4a2a',
  ...extra,
});
const OUT_ENV = (extra = {}) => MOOR_ENV({ wall: { type: 'forest', base: '#1a2418' }, floor: { type: 'stonefloor', base: '#3a3a28' }, ceiling: { type: 'stars', base: '#060a10' }, fog: '#0c140c', trim: null, ...extra });
const INK = '#2a1e10';
const pergament = (w, h, inner) => svg(w, h, `<rect width="${w}" height="${h}" fill="#e8dcb8"/><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="#7a5a2a" stroke-width="3" stroke-dasharray="2 6"/>${inner}`);

addIcons({
  silberknopf: ico.coin('#c8ccd4', ''),
  wollmaus: I(`<ellipse cx="30" cy="38" rx="18" ry="12" fill="#a8a0a0" stroke="#555" stroke-width="2"/><circle cx="46" cy="32" r="7" fill="#a8a0a0" stroke="#555" stroke-width="2"/><path d="M12 40 Q2 44 6 54" stroke="#c02040" stroke-width="3" fill="none"/><circle cx="48" cy="30" r="1.5" fill="#111"/>`),
  hexenschluessel: ico.key('#6a6a5a'),
  trank: ico.flask('#80e040'),
  runenzettel: ico.scroll('#d8c890'),
  seil: ico.tool('rope'),
  haken: ico.tool('hook'),
  enterhaken: I(`<ellipse cx="22" cy="44" rx="14" ry="10" fill="none" stroke="#b09060" stroke-width="5"/><path d="M36 40 L52 14 Q58 8 56 18 M52 14 Q44 10 46 20" stroke="#888" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  gartenschluessel: ico.key('#8a6a3a', 'square'),
  ...Object.fromEntries([2, 3, 5, 8, 13].map((n) => ['zutat' + n, I(`<path d="M24 8 H40 V16 Q52 22 52 36 V54 Q52 58 48 58 H16 Q12 58 12 54 V36 Q12 22 24 16 Z" fill="#6a4a8a" fill-opacity="0.8" stroke="#2a1a3a" stroke-width="2"/><rect x="16" y="32" width="32" height="18" fill="#e8dcb8"/><text x="32" y="46" font-family="${F.serif}" font-size="14" font-weight="700" text-anchor="middle" fill="#2a1a0a">${n} oz</text>`)])),
  heimtrank: ico.flask('#ffd040'),
});

// ===========================================================================
// Raum 1: Der Moorpfad
// ===========================================================================
const PFAD = [['stern', 'mond', 'pilz', 'blatt'], ['blatt', 'pilz', 'mond', 'stern'], ['pilz', 'mond', 'stern', 'blatt']];
const PFAD_NAME = { stern: 'Stern', mond: 'Mond', pilz: 'Pilz', blatt: 'Blatt' };
const PFAD_CODE = PFAD.flat().map((k) => (k === 'mond' || k === 'blatt' ? '1' : '0')).join('');
const wegschild = pergament(640, 420, `<text x="320" y="70" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#3a2a10">Wer hier wandert, gib acht!</text>
  ${text(['Auf Mond und Blatt, da trägt der Grund,', 'bei Stern und Pilz versinkst du im Schlund.', '', 'Und wer zur Hütte will hinein:', 'Der Rabe will bestochen sein.'].map(esc), { x: 320, y: 150, size: 30, font: F.hand, color: INK, anchor: 'middle', lh: 1.35 })}`);
const steinplan = pergament(760, 520, `<text x="380" y="60" font-family="${F.title}" font-size="32" text-anchor="middle" fill="#3a2a10">Die Trittsteine vor der Hütte</text>
  ${PFAD.map((r, y) => r.map((k, x) => `<ellipse cx="${150 + x * 155}" cy="${150 + y * 130}" rx="62" ry="44" fill="#6a6a5a" stroke="#2a2a1a" stroke-width="3"/><text x="${150 + x * 155}" y="${162 + y * 130}" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#f0e8c8">${PFAD_NAME[k]}</text>`).join('')).join('')}
  <text x="380" y="500" font-family="${F.serif}" font-size="22" font-style="italic" text-anchor="middle" fill="#3a2a10">(eingeritzte Zeichen auf jedem Stein)</text>`);

const moorpfad = {
  id: 'c12r1',
  title: 'Der Moorpfad',
  intro: 'Nebel kriecht über das Moor, Glühwürmchen tanzen. Vor dir steht eine schiefe Hütte. Zwischen dir und ihrer Tür: blubbernder Morast und ein paar Trittsteine. Auf dem Türriegel sitzt ein Rabe.',
  auftrag: 'Du willst in die Hütte – doch zwischen dir und der Tür liegt Morast, und auf dem Riegel sitzt ein Rabe. Am Weg steht ein Schild.',
  outro: 'Die Tür knarrt hinter dir zu. Drinnen riecht es nach Kräutern und Rauch – die Küche der Hexe.',
  env: OUT_ENV({ ambient: 0.14, lights: [{ pos: [0, 2.6, 0], color: '#a8c0ff', intensity: 1.8, dist: 10, shadow: true }, { pos: [0.6, 1.6, -2.2], color: '#ffb060', intensity: 1.6, dist: 4 }] }),
  items: { silberknopf: { name: 'Silberknopf', icon: 'silberknopf', desc: 'Ein glänzender Silberknopf.' } },
  views: { wegschild: { title: 'Wegschild', svg: wegschild }, steinplan: { title: 'Trittsteine', svg: steinplan } },
  locks: {
    pfad: { type: 'switches', title: 'Trittsteine über den Morast', rows: 3, cols: 4, look: 'rune', cells: PFAD.flat().map((k) => PFAD_NAME[k]), code: PFAD_CODE, clues: ['wegschild'],
      hint: 'Klicke die Steine an, auf die du treten willst.',
      solve: [['sound', 'stone'], ['if', 'rabe_weg', [['say', 'Stein für Stein balancierst du über den Morast – trockenen Fußes bis vor die Hüttentür.'], ...EXIT_FX('Du ziehst den Riegel zurück und trittst ein.')], [['say', 'Stein für Stein balancierst du über den Morast bis vor die Tür. Nur der Rabe auf dem Riegel funkelt dich noch an.']]]] },
  },
  objects: [
    { id: 'tuer', name: 'Hüttentür', prop: 'door', at: { wall: 0, x: 0.6 }, p: { style: 'wood', color: '#3a2a14', open: 'raus' }, rules: [
      { if: 'ok:pfad&rabe_weg', do: EXIT_FX('Du ziehst den Riegel zurück und trittst ein.') },
      { if: '!ok:pfad', do: [['say', 'Zwischen dir und der Tür liegt der Morast. Über die Trittsteine – aber welche tragen?']] },
      { do: [['say', 'Der Rabe hockt auf dem Riegel und hackt nach deiner Hand.']] },
    ] },
    { id: 'rabe', name: 'Rabe', prop: 'parrot', at: { wall: 0, x: 1.1, y: 1.5, z: 0.2 }, show: '!rabe_weg', p: { color: '#1a1a22', wing: '#0e0e16', stand: false, s: 1.6 }, rules: [
      { use: 'silberknopf', do: [['take', 'silberknopf'], ['set', 'rabe_weg'], ['sound', 'chime'], ['say', 'Der Rabe beäugt den Knopf, krächzt zufrieden, schnappt ihn und flattert davon. Der Riegel ist frei.'], ['if', 'ok:pfad', EXIT_FX('Du ziehst den Riegel zurück und trittst ein.')]] },
      { do: [['say', 'Kraaah! Der Rabe sitzt auf dem Türriegel. Seine Augen funkeln gierig – Raben lieben Glänzendes.']] },
    ] },
    { prop: 'box', at: { wall: 0, x: 1.1, y: 1.4, z: 0.1 }, p: { w: 0.3, h: 0.06, d: 0.2, color: '#3a2a14' } },
    { id: 'steine', name: 'Trittsteine', prop: 'boulders', at: { wall: 0, x: -0.2, z: 0.75 }, p: { color: '#7a7a6a', n: 7, w: 2.4, d: 0.5, r: 0.26 }, rules: [{ if: '!ok:pfad', do: [['view', 'steinplan'], ['lock', 'pfad']] }, { do: [['say', 'Die Steine tragen.']] }] },
    { prop: 'glowpool', at: { wall: 0, x: -0.6, z: 1.0 }, p: { r: 0.8, color: '#2a3a1a' } },
    looker('wegschild', 'Wegschild', 'sign', { wall: 1, x: 0.8, y: 1.0 }, 'wegschild', { w: 0.8, h: 0.52, svg: wegschild }),
    { prop: 'box', at: { wall: 1, x: 0.8, y: 0, z: 0.05 }, p: { w: 0.08, h: 1.1, d: 0.08, color: '#4a3018' } },
    { prop: 'tree', at: { wall: 1, x: -1.6, z: 0.6 }, p: { h: 3.0 } },
    search('schilf', 'Schilf', 'fern', { wall: 2, x: 0.4, z: 0.4 }, 'silberknopf', 'Zwischen den Schilfhalmen glitzert etwas: ein Silberknopf!', 'Nur Schilf und Matsch.', { size: 1.2, color: '#5a6a2a', pot: false }),
    { prop: 'fern', at: { wall: 2, x: -1.0, z: 0.5 }, p: { size: 1.0, color: '#4a5a2a', pot: false } },
    { prop: 'lantern', at: { wall: 2, x: 1.8, y: 0, z: 0.4 }, p: { lit: true, fireflies: true } },
    { prop: 'tree', at: { wall: 3, x: 0.8, z: 0.6 }, p: { h: 3.0 } },
    { prop: 'mushrooms', at: { wall: 3, x: -1.2, z: 0.3 }, p: { glow: true, n: 6 } },
    { prop: 'moths', at: { wall: 3, x: 0, y: 1.4, z: 1.2 }, p: { n: 8, glow: true, color: '#d0ff80' } },
  ],
  hints: [
    hint('seen:wegschild', 'Am Weg steht ein Schild.', 'Klicke auf das Wegschild.', 'Ein Reim über Steine und einen Raben.'),
    hint('ok:pfad', 'Welche Steine tragen? Der Reim sagt es.', 'Mond und Blatt tragen, Stern und Pilz nicht.', 'Klicke alle Steine mit Mond oder Blatt an.'),
    hint('has:silberknopf|rabe_weg', 'Der Rabe liebt Glänzendes.', 'Im Schilf glitzert etwas.', 'Durchsuche das Schilf.'),
    hint('rabe_weg', 'Besteche den Raben.', 'Benutze den Silberknopf am Raben.', 'Wähle den Knopf und klicke auf den Raben.'),
  ],
  solution: [['click', 'wegschild'], ['click', 'steine'], ['code', 'pfad', PFAD_CODE], ['click', 'schilf'], ['use', 'silberknopf', 'rabe']],
};

// ===========================================================================
// Raum 2: Die Hexenküche
// ===========================================================================
const ZUTAT = {
  kroete: ['Krötenschleim', (c = '#5a8a2a') => `<path d="M50 20 Q70 50 64 78 Q50 88 36 78 Q30 50 50 20 Z" fill="${c}"/><circle cx="44" cy="54" r="5" fill="#c8e0a0"/>`],
  spinne: ['Spinnennetz', () => `<g stroke="#ddd" stroke-width="2" fill="none">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M50 50 L${50 + Math.cos(i) * 40} ${50 + Math.sin(i) * 40}"/>`).join('')}<circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="36"/></g>`],
  feder: ['Rabenfeder', () => `<path d="M76 16 Q34 30 24 84 Q58 60 76 16 Z" fill="#2a2a48" stroke="#9a9ac8" stroke-width="2"/><path d="M24 84 L64 32" stroke="#c8c8e8" stroke-width="2"/>`],
  pilz: ['Fliegenpilz', () => `<path d="M20 52 Q50 8 80 52 Z" fill="#d02020"/><circle cx="38" cy="38" r="4" fill="#fff"/><circle cx="58" cy="32" r="5" fill="#fff"/><circle cx="66" cy="46" r="3" fill="#fff"/><rect x="42" y="52" width="16" height="30" rx="5" fill="#f0e8d0"/>`],
  mond: ['Mondwasser', () => `<path d="M36 22 H64 V34 Q78 42 78 60 Q78 84 50 84 Q22 84 22 60 Q22 42 36 34 Z" fill="#a8c8ff" fill-opacity="0.7" stroke="#4a6a9a" stroke-width="3"/><path d="M56 50 A10 10 0 1 1 46 62 A8 8 0 1 0 56 50 Z" fill="#fff8c0"/>`],
  alraune: ['Alraune', () => `<path d="M50 30 Q66 40 60 62 L66 84 M50 30 Q34 40 40 62 L34 84 M42 56 L28 50 M58 56 L72 50" stroke="#a07a4a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M50 30 Q40 10 30 14 M50 30 Q56 8 66 12 M50 30 V10" stroke="#3a8a2a" stroke-width="5" fill="none"/>`],
};
const zsym = (k) => svg(100, 100, `<rect width="100" height="100" rx="12" fill="#2a2018"/>${ZUTAT[k][1]()}`);
const REZEPT = ['kroete', 'feder', 'mond', 'alraune'];
const ORDER2 = ['pilz', 'mond', 'kroete', 'alraune', 'spinne', 'feder'];
const rezept = pergament(700, 560, `<text x="350" y="70" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#3a2a10">Trank gegen Dornen</text>
  ${text(['Zuerst, was die Kröte im Teiche verlor,', 'dann, was der Rabe vom Himmel warf,', 'dann, was im Mondschein im Eimer stand,', 'zuletzt die Wurzel, die schreit, wenn man zieht.', '', 'Kein Pilz! Kein Netz! Sonst knallt es.'].map(esc), { x: 350, y: 150, size: 28, font: F.hand, color: INK, anchor: 'middle', lh: 1.4 })}`);
const regal = svg(900, 520, `<rect width="900" height="520" fill="#2a1a10"/>${[0, 1].map((r) => `<rect x="20" y="${230 + r * 240}" width="860" height="20" fill="#5a3a1a"/>`).join('')}
  ${ORDER2.map((k, i) => {
    const x = 40 + (i % 3) * 290;
    const y = 20 + Math.floor(i / 3) * 240;
    return `<g transform="translate(${x + 60} ${y + 20}) scale(1.6)">${ZUTAT[k][1]()}</g><rect x="${x + 30}" y="${y + 172}" width="220" height="40" rx="6" fill="#e8dcb8"/><text x="${x + 140}" y="${y + 202}" font-family="${F.hand}" font-size="28" text-anchor="middle" fill="${INK}">${ZUTAT[k][0]}</text>`;
  }).join('')}`);

const kueche = {
  id: 'c12r2',
  title: 'Die Hexenküche',
  intro: 'Ein Kessel blubbert über glimmender Glut, Kräuterbündel hängen von der Decke. Die Hintertür ist von Dornenranken überwuchert – und verriegelt. Auf einem Kissen schläft eine schwarze Katze.',
  auftrag: 'Die Hintertür ist von Dornen überwuchert und verriegelt. An der Wand hängt ein Rezept – und der Kessel blubbert schon.',
  outro: 'Hinter der Hintertür führt ein enger Flur in eine Stube voller Bücher. Eine Eule beobachtet dich vom Balken aus.',
  env: MOOR_ENV({ lights: [{ pos: [0, 2.6, 0], color: '#ffb070', intensity: 2.4, dist: 8, shadow: true }, { pos: [-1.6, 0.8, -1.6], color: '#60ff60', intensity: 1.2, dist: 4 }] }),
  items: { wollmaus: { name: 'Wollmaus', icon: 'wollmaus', desc: 'Ein Katzenspielzeug aus Wolle.' }, hexenschluessel: { name: 'Eiserner Schlüssel', icon: 'hexenschluessel', desc: 'Lag unter der Katze.' }, trank: { name: 'Grüner Trank', icon: 'trank', desc: 'Er zischt leise.' } },
  views: { rezept: { title: 'Rezept', svg: rezept }, regal: { title: 'Zutatenregal', svg: regal } },
  locks: {
    kessel: { type: 'sequence', mode: 'buttons', title: 'Hexenkessel – Zutaten der Reihe nach', length: 4, buttons: Object.keys(ZUTAT).map((id) => ({ id, label: zsym(id), svg: true })), code: REZEPT, clues: ['rezept', 'regal'],
      solve: [['give', 'trank'], ['sound', 'chime'], ['say', 'Der Kessel färbt sich giftgrün und spuckt eine Dampfwolke. Du füllst den zischenden Trank in ein Fläschchen – Dornen dürften ihn nicht mögen.']] },
  },
  objects: [
    { id: 'hintertuer', name: 'Hintertür', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', color: '#3a2a14', open: 'raus' }, rules: [
      { use: 'trank', do: [['take', 'trank'], ['set', 'dornen_weg'], ['sound', 'hiss'], ['say', 'Du gießt den Trank über die Ranken. Sie zischen, schrumpeln und fallen zu Staub.'], ['if', 'riegel_auf', EXIT_FX('Die Hintertür schwingt auf.')]] },
      { use: 'hexenschluessel', if: 'dornen_weg', do: [['take', 'hexenschluessel'], ['set', 'riegel_auf'], ...EXIT_FX('Der Schlüssel dreht sich knirschend. Die Hintertür schwingt auf.')] },
      { use: 'hexenschluessel', do: [['say', 'Die Dornen sind zu dicht – du kommst nicht ans Schloss.']] },
      { if: '!dornen_weg', do: [['say', 'Dornenranken, dick wie Daumen, überwuchern die Tür.']] },
      { do: [['say', 'Das Schloss ist frei. Eisern und alt.']] },
    ] },
    { prop: 'vines', at: { wall: 0, x: 0.8, y: 0 }, show: '!dornen_weg', p: { w: 1.4, n: 16, color: '#3a4a1a', top: 2.4 } },
    { id: 'kessel', name: 'Hexenkessel', prop: 'cauldron', at: { wall: 1, x: 0, z: 0.6 }, p: { fire: true, color: '#3aa02a' }, rules: [{ if: '!ok:kessel', do: [['lock', 'kessel']] }, { do: [['say', 'Der Kessel blubbert zufrieden.']] }] },
    looker('rezept', 'Rezept', 'paper', { wall: 1, x: -1.6, y: 1.3, z: 0.02 }, 'rezept', { w: 0.5, h: 0.4, svg: rezept }),
    { id: 'regal', name: 'Zutatenregal', prop: 'bookshelf', at: { wall: 2, x: 0, z: 0.05 }, p: { w: 1.6, h: 1.8 }, rules: [{ do: [['view', 'regal']] }] },
    { prop: 'jar', at: { wall: 2, x: -0.4, y: 1.2, z: 0.25 }, p: { color: '#5a8a2a' } },
    { prop: 'jar', at: { wall: 2, x: 0.4, y: 1.2, z: 0.25 }, p: { color: '#a8c8ff' } },
    { id: 'katze', name: 'Schwarze Katze', prop: 'cat', at: { wall: 3, x: 0.6, y: 0.74, z: 0.4 }, show: '!katze_weg', p: { color: '#2a2a2e' }, rules: [
      { use: 'wollmaus', do: [['take', 'wollmaus'], ['set', 'katze_weg'], ['give', 'hexenschluessel'], ['sound', 'chime'], ['say', 'Die Katze reißt die Augen auf, springt der Wollmaus hinterher – und gibt den Blick auf ihr Kissen frei. Darunter: ein eiserner Schlüssel!']] },
      { do: [['say', 'Die Katze faucht, als du nach dem Kissen greifst. Unter ihr glänzt etwas Eisernes.']] },
    ] },
    { prop: 'chest', at: { wall: 3, x: 0.6, z: 0.4 }, p: { color: '#4a3018' } },
    { prop: 'cat', at: { wall: 3, x: -1.6, z: 0.6 }, show: 'katze_weg', p: { color: '#1a1a1a' } },
    search('korb', 'Nähkorb', 'basket', { wall: 3, x: -0.8, y: 0, z: 0.4 }, 'wollmaus', 'Zwischen Garnknäueln liegt eine Wollmaus.', 'Garn und Nadeln.'),
    { prop: 'herbs', at: { ceiling: true, x: 0, z: 0.4 }, p: { w: 2.0, n: 7 } },
    { prop: 'broom', at: { wall: 0, x: -1.6, z: 0.15 }, p: { lean: true } },
    { prop: 'candles', at: { wall: 1, x: 1.6, z: 0.4 }, p: { n: 3 } },
    { prop: 'cobweb', at: { wall: 2, x: 2.0, y: 2.6 } },
  ],
  hints: [
    hint('ok:kessel', 'Das Rezept hängt an der Wand. Die Zutaten haben im Kessel Bilder statt Namen.', 'Im Regal siehst du, welches Bild zu welcher Zutat gehört.', 'Krötenschleim, Rabenfeder, Mondwasser, Alraune.'),
    hint('dornen_weg', 'Die Dornen müssen weg.', 'Ein Trank gegen Dornen …', 'Benutze den grünen Trank an der Hintertür.'),
    hint('has:hexenschluessel|riegel_auf', 'Die Katze liegt auf etwas.', 'Katzen jagen gern. Im Nähkorb liegt etwas.', 'Gib der Katze die Wollmaus.'),
    hint('raus', 'Der Schlüssel gehört in die Hintertür.', 'Benutze ihn an der Tür.', 'Wähle den Schlüssel und klicke auf die Hintertür.'),
  ],
  solution: [['click', 'rezept'], ['click', 'regal'], ['click', 'kessel'], ['code', 'kessel', REZEPT], ['use', 'trank', 'hintertuer'], ['click', 'korb'], ['use', 'wollmaus', 'katze'], ['use', 'hexenschluessel', 'hintertuer']],
};

// ===========================================================================
// Raum 3: Die Hexenstube
// ===========================================================================
const MOND = {
  neu: ['Neumond', (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1a1a2a" stroke="#8a8aa0" stroke-width="2"/>`],
  zsichel: ['zunehmende Sichel', (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1a1a2a" stroke="#8a8aa0" stroke-width="2"/><path d="M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${r * 0.6} ${r} 0 0 0 ${cx} ${cy - r} Z" fill="#f4ecc0"/>`],
  zhalb: ['zunehmender Halbmond', (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1a1a2a" stroke="#8a8aa0" stroke-width="2"/><path d="M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} Z" fill="#f4ecc0"/>`],
  voll: ['Vollmond', (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f4ecc0" stroke="#8a8aa0" stroke-width="2"/>`],
  ahalb: ['abnehmender Halbmond', (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1a1a2a" stroke="#8a8aa0" stroke-width="2"/><path d="M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} Z" fill="#f4ecc0"/>`],
  asichel: ['abnehmende Sichel', (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1a1a2a" stroke="#8a8aa0" stroke-width="2"/><path d="M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} A${r * 0.6} ${r} 0 0 1 ${cx} ${cy - r} Z" fill="#f4ecc0"/>`],
};
const phase = (d) => {
  const a = (d - 2 + 29.5) % 29.5;
  return a < 1.5 || a > 28 ? 'neu' : a < 6.5 ? 'zsichel' : a < 12.5 ? 'zhalb' : a < 17.5 ? 'voll' : a < 23.5 ? 'ahalb' : 'asichel';
};
const msym = (k) => ({ id: k, label: MOND[k][0], svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#0a0e1a"/>${MOND[k][1](50, 50, 32)}`) });
const TAGE = [6, 17, 27];
const MOND_CODE = TAGE.map(phase);
const mondkalender = svg(900, 720, `<rect width="900" height="720" fill="#0e1424"/><text x="450" y="60" font-family="${F.title}" font-size="38" text-anchor="middle" fill="#e8dcb8">Mondkalender · Lenzmond (März)</text>
  ${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => `<text x="${110 + i * 115}" y="112" font-family="${F.serif}" font-size="24" text-anchor="middle" fill="#a8a0c0">${d}</text>`).join('')}
  ${Array.from({ length: 31 }, (_, i) => {
    const d = i + 1;
    const col = (i + 3) % 7;
    const rowN = Math.floor((i + 3) / 7);
    const x = 110 + col * 115;
    const y = 170 + rowN * 106;
    return `<rect x="${x - 52}" y="${y - 40}" width="104" height="96" rx="8" fill="#1a2238" stroke="#3a4a6a"/><text x="${x - 42}" y="${y - 18}" font-family="${F.serif}" font-size="20" fill="#c8c0e0">${d}</text>${MOND[phase(d)][1](x + 12, y + 14, 24)}`;
  }).join('')}`);
const tagebuch = pergament(680, 520, `<text x="340" y="66" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#3a2a10">Mein Tagebuch</text>
  ${text(['6. März: Habe Mauz im Moor gefunden,', '   ein winziges schwarzes Fellbündel.', '17. März: Krah frisst mir aus der Hand!', '27. März: Endlich – der große Kupferkessel.', '', 'Mein Zauberbuch öffnet sich nur mit den', 'Monden dieser drei Tage.'].map(esc), { x: 50, y: 140, size: 28, font: F.hand, color: INK, lh: 1.35 })}`);
const RUNEN = {
  A: 'M30 90 V10 L70 40 M30 50 L70 80', B: 'M30 90 V10 L65 30 L30 50 L65 70 L30 90', E: 'M25 90 V10 L50 40 L75 10 V90', L: 'M35 90 V10 L70 35',
  M: 'M25 90 V10 L75 60 M75 90 V10 L25 60', N: 'M50 90 V10 M30 35 L70 65', O: 'M50 10 L78 45 L50 80 L22 45 Z M30 90 L50 80 L70 90', R: 'M30 90 V10 L68 30 L30 50 L68 90',
  S: 'M30 20 L55 45 L35 60 L70 85', T: 'M50 90 V10 M25 35 L50 10 L75 35', H: 'M30 90 V10 M70 90 V10 M30 40 L70 60', K: 'M35 90 V10 M35 45 L70 15 M35 45 L70 75',
};
const rune = (ch, x, y, s = 1, col = INK) => `<path d="${RUNEN[ch]}" transform="translate(${x} ${y}) scale(${s})" stroke="${col}" stroke-width="${7 / s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const ZAUBERWORT = 'NEBEL';
const runentafel = svg(860, 520, `<rect width="860" height="520" fill="#4a3a2a"/><rect x="14" y="14" width="832" height="492" fill="#6a5a44" stroke="#2a1a0a" stroke-width="6"/><text x="430" y="70" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#f0e0b8">Runentafel</text>
  ${Object.keys(RUNEN).map((ch, i) => {
    const x = 60 + (i % 6) * 130;
    const y = 110 + Math.floor(i / 6) * 190;
    return `<rect x="${x}" y="${y}" width="110" height="160" rx="10" fill="#e8dcb8"/>${rune(ch, x + 15, y + 10, 0.8)}<text x="${x + 55}" y="${y + 148}" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="${INK}">${ch}</text>`;
  }).join('')}`);
const runenzettel = pergament(700, 340, `<text x="350" y="60" font-family="${F.hand}" font-size="30" text-anchor="middle" fill="#3a2a10">Das Wort, das die Tür öffnet:</text>${ZAUBERWORT.split('').map((ch, i) => rune(ch, 70 + i * 120, 110, 1, '#5a1a1a')).join('')}`);
const buchdeckel = svg(500, 640, `<rect width="500" height="640" rx="20" fill="#3a1a2a"/><rect x="30" y="30" width="440" height="580" rx="12" fill="none" stroke="#c9a23a" stroke-width="6"/>${[0, 1, 2].map((i) => `<circle cx="${150 + i * 100}" cy="200" r="36" fill="#1a1a2a" stroke="#c9a23a" stroke-width="4"/><circle cx="${150 + i * 100}" cy="192" r="7" fill="#c9a23a"/><path d="M${146 + i * 100} 196 h8 l3 20 h-14 Z" fill="#c9a23a"/>`).join('')}<text x="250" y="380" font-family="${F.title}" font-size="44" text-anchor="middle" fill="#c9a23a">Grimoire</text><text x="250" y="440" font-family="${F.serif}" font-size="26" text-anchor="middle" fill="#c9a23a">der Moorhexe</text>`);

const stube = {
  id: 'c12r3',
  title: 'Die Hexenstube',
  intro: 'Bücherstapel bis zur Decke, eine Eule auf dem Balken, ein Zauberbuch mit drei Mondschlössern auf einem Lesepult. Die Tür nach draußen trägt seltsame Zeichen.',
  auftrag: 'Die Runentür will ein gesprochenes Wort – und das steht wohl im verschlossenen Zauberbuch. Das Tagebuch der Hexe ist ein guter Anfang.',
  outro: 'Nebel wallt um deine Füße, als du hinaustrittst. Vor dir liegt der Garten der Hexe, silbern im Mondlicht.',
  env: MOOR_ENV({ wall: { type: 'wood', base: '#2a1e14' }, lights: [{ pos: [0, 2.6, 0], color: '#ffc080', intensity: 2.2, dist: 8, shadow: true }, { pos: [1.4, 1.2, -1.6], color: '#a080ff', intensity: 0.8, dist: 4 }] }),
  items: { runenzettel: { name: 'Zettel mit Runen', icon: 'runenzettel', desc: 'Lag im Zauberbuch.', view: 'runenzettel' } },
  views: { mondkalender: { title: 'Mondkalender', svg: mondkalender }, tagebuch: { title: 'Tagebuch', svg: tagebuch }, runentafel: { title: 'Runentafel', svg: runentafel }, runenzettel: { title: 'Zettel mit Runen', svg: runenzettel }, buchdeckel: { title: 'Zauberbuch', svg: buchdeckel } },
  locks: {
    grimoire: { type: 'dial', title: 'Zauberbuch – drei Mondschlösser', wheels: 3, alphabet: Object.keys(MOND).map(msym), code: MOND_CODE, clues: ['tagebuch', 'mondkalender'],
      solve: [['give', 'runenzettel'], ['sound', 'chime'], ['say', 'Die drei Schlösser springen auf. Zwischen den Seiten liegt ein Zettel mit Runen – dieselben Zeichen wie an der Tür.']] },
    tuer: { type: 'text', title: 'Runentür – sprich das Wort', length: 5, code: ZAUBERWORT, clues: ['runenzettel', 'runentafel'],
      solve: EXIT_FX('Kaum hast du das Wort gesprochen, wallt Nebel auf – und die Tür öffnet sich lautlos in den Hexengarten.', 'chime') },
  },
  objects: [
    { id: 'tuer', name: 'Runentür', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', color: '#2a1a10', open: 'raus' }, rules: [{ if: '!ok:tuer', do: [['lock', 'tuer']] }] },
    looker('runentafel', 'Runentafel', 'paper', { wall: 0, x: -1.4, y: 1.3, z: 0.02 }, 'runentafel', { w: 0.86, h: 0.52, svg: runentafel }),
    { id: 'grimoire', name: 'Zauberbuch', prop: 'lectern', at: { wall: 1, x: 0, z: 0.4 }, p: { art: 'buchdeckel' }, rules: [{ if: '!ok:grimoire', do: [['lock', 'grimoire']] }, { do: [['say', 'Das Zauberbuch liegt offen. Die Seiten sind leer – bis auf Zeichnungen von Kröten.']] }] },
    looker('kalender', 'Mondkalender', 'paper', { wall: 1, x: 1.7, y: 1.3, z: 0.02 }, 'mondkalender', { w: 0.6, h: 0.48, svg: mondkalender }),
    { prop: 'bookpile', at: { wall: 1, x: -1.6, z: 0.3 }, p: { n: 9 } },
    { prop: 'bookshelf', at: { wall: 2, x: 0.6, z: 0.05 }, p: { w: 1.6, h: 2.2 } },
    looker('tagebuch', 'Tagebuch', 'book', { wall: 2, x: -1.4, y: 0.8, z: 0.32 }, 'tagebuch', { color: '#5a2a3a' }),
    { prop: 'sidetable', at: { wall: 2, x: -1.4, z: 0.05 }, p: { color: '#3a2414' } },
    { prop: 'owl', at: { wall: 3, x: 0, y: 2.3, z: 0.3 } },
    { prop: 'box', at: { wall: 3, x: 0, y: 2.25, z: 0.2 }, p: { w: 2.6, h: 0.08, d: 0.25, color: '#3a2414' } },
    { prop: 'armchair', at: { wall: 3, x: -0.8, z: 0.4 }, p: { color: '#4a2a3a' } },
    { prop: 'fireplace', at: { wall: 3, x: 1.2, z: 0.05 }, p: { lit: true } },
    { prop: 'skull', at: { wall: 2, x: -1.15, y: 0.8, z: 0.28 } },
    { prop: 'candles', at: { wall: 1, x: -0.6, z: 0.3 }, p: { n: 2 } },
    { prop: 'cobweb', at: { wall: 0, x: 2.2, y: 2.6 } },
  ],
  hints: [
    hint('seen:tagebuch', 'Das Zauberbuch hat drei Mondschlösser.', 'Im Tagebuch der Hexe stehen drei wichtige Tage.', 'Klicke auf das Tagebuch.'),
    hint('ok:grimoire', 'Wie stand der Mond an diesen Tagen? Der Mondkalender hängt an der Wand.', 'Schau beim 6., 17. und 27. März nach.', 'Zunehmende Sichel – Vollmond – abnehmende Sichel.'),
    hint('ok:tuer', 'Der Zettel aus dem Buch ist in Runen geschrieben.', 'Übersetze ihn mit der Runentafel neben der Tür.', 'Das Wort heißt NEBEL.'),
  ],
  solution: [['click', 'tagebuch'], ['click', 'kalender'], ['click', 'grimoire'], ['code', 'grimoire', MOND_CODE], ['inspect', 'runenzettel'], ['click', 'runentafel'], ['click', 'tuer'], ['code', 'tuer', ZAUBERWORT]],
};

// ===========================================================================
// Raum 4: Der Hexengarten
// ===========================================================================
const FROESCHE = [['gelb', '#d8c030', 0.9, -1.5], ['gruen', '#4a8a3a', 1.7, -0.6], ['braun', '#8a6a3a', 1.3, 0.6], ['blau', '#3a6ab0', 2.1, 1.6]];
const FNAME = { gelb: 'Gelber Frosch', gruen: 'Grüner Frosch', braun: 'Brauner Frosch', blau: 'Blauer Frosch' };
const CHOR = [...FROESCHE].sort((a, b) => a[2] - b[2]).map((f) => f[0]);
const froschSym = (col) => svg(100, 100, `<rect width="100" height="100" rx="12" fill="#1a2a1a"/><ellipse cx="50" cy="60" rx="30" ry="20" fill="${col}"/><circle cx="36" cy="40" r="10" fill="${col}"/><circle cx="64" cy="40" r="10" fill="${col}"/><circle cx="36" cy="38" r="4" fill="#111"/><circle cx="64" cy="38" r="4" fill="#111"/><path d="M38 66 Q50 72 62 66" stroke="#111" stroke-width="3" fill="none"/>`);
const torschild = pergament(600, 360, `<text x="300" y="66" font-family="${F.title}" font-size="32" text-anchor="middle" fill="#3a2a10">Gartentor</text>
  ${text(['Ich öffne mich, wenn der Froschchor singt –', 'vom kleinsten Sänger bis zum größten.', '', 'Und abgeschlossen bin ich auch.', 'Mein Schlüssel? Der liegt tief im Brunnen.'].map(esc), { x: 300, y: 130, size: 26, font: F.hand, color: INK, anchor: 'middle', lh: 1.35 })}`);

const garten = {
  id: 'c12r4',
  title: 'Der Hexengarten',
  intro: 'Ein verwilderter Garten im Mondlicht. Frösche quaken an einem Teich, eine Vogelscheuche starrt dich an, in der Ecke steht ein alter Brunnen. Das Gartentor ist verschlossen.',
  auftrag: 'Das Gartentor ist doppelt gesichert: mit einem Froschschloss und einem Schlüssel. Lies zuerst das Schild am Tor.',
  outro: 'Ein schmaler Pfad führt hinunter zum Moorsee. Zwischen den Bäumen schimmern große Steine im Kreis.',
  env: OUT_ENV({ ambient: 0.16, lights: [{ pos: [0, 2.8, 0], color: '#b0c8ff', intensity: 2.0, dist: 10, shadow: true }, { pos: [-1.2, 0.6, 1.4], color: '#80ff80', intensity: 0.8, dist: 4 }] }),
  items: { seil: { name: 'Seil', icon: 'seil', desc: 'Ein langes Hanfseil.' }, haken: { name: 'Eisenhaken', icon: 'haken', desc: 'Ein großer Eisenhaken.' }, enterhaken: { name: 'Seil mit Haken', icon: 'enterhaken', desc: 'Damit kann man etwas angeln.' }, gartenschluessel: { name: 'Gartenschlüssel', icon: 'gartenschluessel', desc: 'Nass, aber er glänzt.' } },
  views: { torschild: { title: 'Schild am Tor', svg: torschild } },
  combos: [{ a: 'seil', b: 'haken', do: [['take', 'seil'], ['take', 'haken'], ['give', 'enterhaken'], ['sound', 'click'], ['say', 'Du knotest den Haken an das Seil.']] }],
  locks: {
    chor: { type: 'sequence', mode: 'buttons', title: 'Froschschloss am Tor', length: 4, buttons: FROESCHE.map(([id, col]) => ({ id, label: froschSym(col), svg: true })), code: CHOR, clues: ['torschild'],
      solve: gateSolve('schluessel_drin', 'Quak – quaak – quaaak – QUAAAK! Das Froschschloss springt auf. Bleibt nur noch das Schlüsselloch.', 'Das Gartentor knarrt auf. Ein schmaler Pfad führt hinunter zum Moorsee.', 'chime') },
  },
  objects: [
    gate({ id: 'tor', name: 'Gartentor', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', color: '#4a3a20' }, lock: 'chor', item: 'gartenschluessel', flag: 'schluessel_drin',
      useMsg: 'Der Schlüssel dreht sich. Jetzt fehlt noch der Froschchor.', needItemMsg: 'Der Chor hat gesungen – aber das Tor ist noch abgeschlossen.', exitMsg: 'Das Gartentor knarrt auf. Ein schmaler Pfad führt hinunter zum Moorsee.',
      pre: [{ if: '!seen:torschild', do: [['view', 'torschild']] }] }),
    ...FROESCHE.map(([id, col, s, x]) => ({ id: 'frosch_' + id, name: FNAME[id], prop: 'frog', at: { wall: 1, x, z: 0.55 }, p: { color: col, s }, rules: [{ do: [['say', `${FNAME[id]}: „Quak.“ ${s < 1.2 ? 'Ein ganz kleiner.' : s < 1.6 ? 'Mittelgroß.' : s < 2 ? 'Ziemlich groß.' : 'Ein richtiger Brocken!'}`]] }] })),
    { prop: 'glowpool', at: { wall: 1, x: 0, z: 1.0 }, p: { r: 0.9, color: '#1a3a2a' } },
    { id: 'brunnen', name: 'Brunnen', prop: 'well', at: { wall: 2, x: -0.8, z: 0.7 }, rules: [
      { use: 'enterhaken', if: '!has:gartenschluessel&!schluessel_drin', do: [['give', 'gartenschluessel'], ['sound', 'click'], ['say', 'Du lässt den Haken hinab, angelst ein wenig – und ziehst einen tropfnassen Schlüssel herauf!']] },
      { use: 'seil', do: [['say', 'Nur ein Seil – daran bleibt nichts hängen.']] },
      { if: '!has:gartenschluessel&!schluessel_drin', do: [['say', 'Tief unten im Wasser glitzert etwas Metallisches. Viel zu tief für deinen Arm.']] },
      { do: [['say', 'Ein alter Brunnen.']] },
    ] },
    search('vogelscheuche', 'Vogelscheuche', 'scarecrow', { wall: 3, x: 0.8, z: 0.6 }, 'seil', 'Du löst das Seil, das der Vogelscheuche als Gürtel dient.', 'Sie starrt dich vorwurfsvoll an.', { color: '#6a3a5a' }),
    search('schuppen', 'Werkzeugkiste', 'chest', { wall: 3, x: -1.4, z: 0.3 }, 'haken', 'Unter rostigen Gartenscheren liegt ein großer Eisenhaken.', 'Rostiges Gartenwerkzeug.', { color: '#4a3a20' }),
    { prop: 'planter', at: { wall: 2, x: 1.4, z: 0.1 }, p: { w: 1.4, kinds: ['mushrooms', 'flowers', 'fern'], colors: [undefined, '#a060e0'] } },
    { prop: 'tree', at: { wall: 0, x: -1.6, z: 0.6 }, p: { h: 2.9 } },
    { prop: 'lantern', at: { wall: 0, x: -0.4, y: 0, z: 0.4 }, p: { lit: true, fireflies: true } },
    { prop: 'moths', at: { wall: 2, x: 0, y: 1.6, z: 1.2 }, p: { n: 8, glow: true, color: '#d0ff80' } },
  ],
  hints: [
    hint('seen:torschild', 'Am Tor hängt ein Schild.', 'Klicke auf das Gartentor.', 'Ein Froschchor und ein Schlüssel im Brunnen.'),
    hint('ok:chor', 'Am Teich sitzen vier Frösche unterschiedlicher Größe.', 'Vom kleinsten zum größten: Klicke sie an, sie verraten ihre Größe.', 'Gelb – Braun – Grün – Blau.'),
    hint('has:enterhaken|has:gartenschluessel|schluessel_drin', 'Der Schlüssel liegt tief im Brunnen.', 'Du brauchst ein Seil und einen Haken. Die Vogelscheuche trägt einen Gürtel, in der Werkzeugkiste liegt ein Haken.', 'Seil und Haken im Inventar kombinieren.'),
    hint('has:gartenschluessel|schluessel_drin', 'Jetzt angeln!', 'Benutze das Seil mit Haken am Brunnen.', 'Wähle das Seil mit Haken und klicke auf den Brunnen.'),
    hint('schluessel_drin', 'Der Schlüssel gehört ins Gartentor.', 'Benutze ihn am Tor.', 'Wähle den Gartenschlüssel und klicke auf das Tor.'),
  ],
  solution: [['click', 'tor'], ['click', 'frosch_gelb'], ['click', 'tor'], ['code', 'chor', CHOR], ['click', 'vogelscheuche'], ['click', 'schuppen'], ['combine', 'seil', 'haken'], ['use', 'enterhaken', 'brunnen'], ['use', 'gartenschluessel', 'tor']],
};

// ===========================================================================
// Raum 5: Der Steinkreis am Moorsee
// ===========================================================================
const ZEICHEN = ['110', '010', '011'];
const SPIEGEL = ZEICHEN.map((r) => r.split('').reverse().join(''));
const STEIN_CODE = ZEICHEN.join('');
const spiegelung = svg(700, 560, `<defs><linearGradient id="see" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1a2a"/><stop offset="1" stop-color="#1a2a3a"/></linearGradient></defs><rect width="700" height="560" fill="url(#see)"/>
  ${Array.from({ length: 10 }, (_, i) => `<path d="M${40 + i * 60} ${120 + (i % 3) * 140} q30 -6 60 0" stroke="#4a6a8a" stroke-width="2" fill="none" opacity="0.5"/>`).join('')}
  ${SPIEGEL.map((r, y) => r.split('').map((v, x) => `<circle cx="${230 + x * 120}" cy="${150 + y * 120}" r="38" fill="${v === '1' ? '#d0f0ff' : '#2a3a4a'}" opacity="${v === '1' ? 0.85 : 0.6}" stroke="#6a8aaa" stroke-width="3"/>`).join('')).join('')}
  <text x="350" y="530" font-family="${F.serif}" font-size="24" font-style="italic" text-anchor="middle" fill="#8ab0d0">Das Spiegelbild der leuchtenden Steine im See</text>`);
const letzterBrief = pergament(720, 600, `<text x="360" y="66" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#3a2a10">An den Gast in meinem Haus</text>
  ${text(['Du hast es weit gebracht! Nun nach Hause:', '', '1. Entzünde die Steine im Kreis so, wie sie', '   in jener Nacht leuchteten. Der See hat', '   es sich gemerkt – doch er zeigt alles', '   seitenverkehrt.', '', '2. Brau den Heimtrank: Zutaten von genau', '   zwei Dutzend Unzen in den Kessel.', '', '3. Trink im Kreis – und wach zu Hause auf.', '                           – Die Moorhexe'].map(esc), { x: 50, y: 130, size: 26, font: F.hand, color: INK, lh: 1.3 })}`);
const ZUTATEN = [2, 3, 5, 8, 13];
const RUNE_SVG = svg(200, 300, `<path d="M100 40 V260 M60 90 L100 40 L140 90 M60 180 L140 220" stroke="#c0f0ff" stroke-width="14" fill="none" stroke-linecap="round"/>`);
const HEIM = [3, 8, 13];

const steinkreis = {
  id: 'c12r5',
  title: 'Der Steinkreis am Moorsee',
  intro: 'Neun moosbewachsene Steine im Kreis, dahinter der schwarze Moorsee. Auf einem flachen Stein: ein kleiner Kessel, daneben ein Brief. Hier endet der Weg der Hexe.',
  auftrag: 'Hier endet der Weg der Hexe – und hier beginnt dein Heimweg. Ihr Brief neben dem Kessel erklärt, was zu tun ist.',
  outro: 'Das Moor, die Hütte, die Hexe – alles verschwimmt in warmem, goldenem Licht.',
  env: OUT_ENV({ size: [6.4, 6.4, 3.4], ambient: 0.14, lights: [{ pos: [0, 3.0, 0], color: '#a8c0ff', intensity: 2.0, dist: 10, shadow: true }, { pos: [0, 1.0, 0], color: '#c0f0ff', intensity: 2.4, dist: 6, when: 'ok:steine' }] }),
  items: { ...Object.fromEntries(ZUTATEN.map((n) => ['zutat' + n, { name: `Zutatenfläschchen (${n} oz)`, icon: 'zutat' + n, desc: `Aufschrift: ${n} Unzen.` }])), heimtrank: { name: 'Heimtrank', icon: 'heimtrank', desc: 'Er leuchtet golden.' } },
  views: { spiegelung: { title: 'Spiegelung im See', svg: spiegelung }, brief: { title: 'Brief der Hexe', svg: letzterBrief } },
  locks: {
    steine: { type: 'switches', title: 'Steinkreis – entzünde die Steine', rows: 3, cols: 3, look: 'rune', code: STEIN_CODE, clues: ['brief', 'spiegelung'], hint: 'Ein Klick entzündet einen Stein (so, wie du vom Ufer aus auf den Kreis blickst).',
      solve: [['sound', 'chime'], ['say', 'Die Steine glühen in kaltem, blauem Licht, der Kreis summt. Jetzt fehlt nur noch der Trank, von dem der Brief spricht.']] },
    kessel: { type: 'subset', title: 'Kleiner Kessel – Heimtrank', unit: 'oz', target: 24, weights: ZUTATEN.map((n) => ({ item: 'zutat' + n, value: n })), code: HEIM.map((n) => 'zutat' + n), needItems: HEIM.map((n) => 'zutat' + n), clues: ['brief'],
      solve: [...HEIM.map((n) => ['take', 'zutat' + n]), ['give', 'heimtrank'], ['sound', 'chime'], ['say', 'Der Trank im Kessel wird golden und duftet nach frischem Brot und Zuhause. Du füllst ihn ab.']] },
  },
  objects: [
    { id: 'kreis', name: 'Steinkreis', prop: 'boulders', at: { wall: 0, x: 0, z: 1.2 }, p: { color: '#6a7a5a', n: 9, w: 3.0, d: 1.4, r: 0.3 }, rules: [
      { use: 'heimtrank', if: 'ok:steine', do: [['take', 'heimtrank'], ...EXIT_FX('Du stellst dich in die Mitte des leuchtenden Kreises und trinkst. Warm, golden, schwindelig … und dann: dein eigenes Bett, Morgenlicht, Vogelgezwitscher.', 'success')] },
      { use: 'heimtrank', do: [['say', 'Laut Brief musst du erst die Steine entzünden.']] },
      { if: '!ok:steine', do: [['lock', 'steine']] },
      { do: [['say', 'Der Kreis leuchtet. Jetzt fehlt nur noch der Heimtrank.']] },
    ] },
    { prop: 'runestone', at: { wall: 0, x: -1.6, z: 0.6 }, p: { h: 1.5, svg: RUNE_SVG, glow: true, glowOn: 'ok:steine' } },
    { prop: 'runestone', at: { wall: 0, x: 1.6, z: 0.6 }, p: { h: 1.5, svg: RUNE_SVG, glow: true, glowOn: 'ok:steine' } },
    { id: 'see', name: 'Moorsee', prop: 'glowpool', at: { wall: 1, x: 0, z: 1.0 }, p: { r: 1.4, color: '#0a2a3a' }, rules: [{ do: [['view', 'spiegelung']] }] },
    { prop: 'fern', at: { wall: 1, x: -2.0, z: 0.4 }, p: { size: 1.1, color: '#4a5a2a', pot: false } },
    { prop: 'tree', at: { wall: 1, x: 2.0, z: 0.5 }, p: { h: 3.0 } },
    { id: 'kessel', name: 'Kleiner Kessel', prop: 'cauldron', at: { wall: 2, x: 0, z: 0.6 }, p: { fire: true, color: '#d8b040' }, rules: [{ if: '!ok:kessel', do: [['lock', 'kessel']] }, { do: [['say', 'Der Kessel ist leer.']] }] },
    looker('brief', 'Brief der Hexe', 'paper', { wall: 2, x: -1.4, y: 0.55, z: 0.4 }, 'brief', { flat: true, w: 0.36, h: 0.3, svg: letzterBrief }),
    { prop: 'rock', at: { wall: 2, x: -1.4, z: 0.4 }, p: { color: '#6a6a5a', r: 0.4, flat: 0.5 } },
    pickup('zutat2', 'Fläschchen', 'jar', { wall: 2, x: 1.2, y: 0, z: 0.3 }, 'zutat2', 'Ein Fläschchen: 2 Unzen.', { color: '#6a4a8a', h: 0.18 }),
    pickup('zutat3', 'Fläschchen', 'jar', { wall: 2, x: 1.6, y: 0, z: 0.3 }, 'zutat3', 'Ein Fläschchen: 3 Unzen.', { color: '#6a4a8a', h: 0.18 }),
    search('wurzel', 'Hohler Baumstumpf', 'rock', { wall: 3, x: -1.2, z: 0.4 }, 'zutat5', 'Im hohlen Stumpf versteckt: ein Fläschchen mit 5 Unzen.', 'Nur Moos.', { color: '#5a4a2a', r: 0.35 }),
    pickup('zutat8', 'Fläschchen', 'jar', { wall: 3, x: 0.4, y: 0, z: 0.4 }, 'zutat8', 'Ein Fläschchen: 8 Unzen.', { color: '#6a4a8a', h: 0.2 }),
    search('beutel', 'Lederbeutel am Ast', 'sack', { wall: 3, x: 1.6, y: 1.2, z: 0.3 }, 'zutat13', 'Im Beutel klirrt ein großes Fläschchen: 13 Unzen.', 'Leer.', { s: 0.28, color: '#6a4a2a' }),
    { prop: 'tree', at: { wall: 3, x: 1.9, z: 0.6 }, p: { h: 2.8 } },
    { prop: 'mushrooms', at: { wall: 3, x: -0.4, z: 0.3 }, p: { glow: true, n: 5 } },
    { prop: 'moths', at: { wall: 0, x: 0, y: 1.6, z: 1.4 }, p: { n: 10, glow: true, color: '#c0f0ff' } },
  ],
  hints: [
    hint('seen:brief', 'Die Hexe hat einen Brief hinterlassen.', 'Er liegt auf einem Stein neben dem Kessel.', 'Lies den Brief.'),
    hint('ok:steine', 'Der See zeigt die Steine – aber seitenverkehrt.', 'Spiegele das Bild aus dem See links-rechts.', 'Oben: links und Mitte. Mitte: Mitte. Unten: Mitte und rechts.'),
    hint('ok:kessel', 'Zwei Dutzend Unzen = 24. Sammle die Fläschchen.', 'Eins steckt im hohlen Baumstumpf, eins im Beutel am Ast.', '3 + 8 + 13 = 24.'),
    hint('raus', 'Steine leuchten, Trank ist fertig.', 'Trink ihn im Kreis.', 'Benutze den Heimtrank am Steinkreis.'),
  ],
  solution: [['click', 'brief'], ['click', 'see'], ['click', 'kreis'], ['code', 'steine', STEIN_CODE], ['click', 'zutat2'], ['click', 'zutat3'], ['click', 'wurzel'], ['click', 'zutat8'], ['click', 'beutel'], ['click', 'kessel'], ['code', 'kessel', HEIM.map((n) => 'zutat' + n)], ['use', 'heimtrank', 'kreis']],
};

export default {
  id: 'c12',
  title: 'Die Hexe vom Moorwald',
  subtitle: 'Kapitel XII',
  theme: 'forest',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="#0a120e"/><circle cx="300" cy="44" r="22" fill="#f4ecc0"/><circle cx="300" cy="44" r="40" fill="#f4ecc0" opacity="0.12"/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 55} 170 L${i * 55 + 25} ${60 + (i % 3) * 20} L${i * 55 + 50} 170 Z" fill="#0e1e14"/>`).join('')}
    <path d="M150 150 V110 L190 84 L230 110 V150 Z" fill="#2a1e14"/><path d="M144 112 L190 76 L238 112" stroke="#3a2a1a" stroke-width="8" fill="none"/><rect x="180" y="124" width="18" height="26" fill="#ffb060"/><rect x="206" y="114" width="12" height="12" fill="#ffb060"/>
    <path d="M0 150 Q100 140 200 152 T400 148 V170 H0 Z" fill="#1a2418"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${30 + i * 32}" cy="${120 + (i % 4) * 8}" r="1.6" fill="#d0ff80"/>`).join('')}</svg>`,
  prolog: [
    'Du hast dich beim Pilzesammeln verlaufen. Die Sonne ist längst untergegangen, und vor dir liegt nur noch Moor.',
    'Da: ein warmes Licht zwischen den Bäumen. Eine Hütte. Vielleicht wohnt dort jemand, der dir den Weg zeigt.',
    'Die Leute im Dorf erzählen von einer Hexe im Moorwald. Aber das sind doch nur Geschichten … oder? Du machst dich auf den Weg über das Moor zur Hütte.',
  ],
  epilog: 'Du schlägst die Augen auf. Dein Zimmer, dein Bett, Morgensonne. Ein Traum? Auf dem Nachttisch liegt ein Silberknopf – und daneben eine schwarze Feder. Vom Fensterbrett krächzt ein Rabe, als wolle er sagen: Gern geschehen.',
  rooms: [moorpfad, kueche, stube, garten, steinkreis],
};
