// Kapitel V – Der Turm des Alchemisten
import { F, svg, text, esc, I, planetSym } from './art.js';
import { DIGITS, note, plaque, addIcons, ico, pickup, search, looker, locked, useOn, gate, EXIT_FX, hint } from './kit.js';
// Wie gateSolve, aber die Zwischenmeldung erscheint nur, solange das zweite Schloss noch zu ist.
const gateStep = (flag, msg, exitMsg, sound = 'door') => [['if', flag, EXIT_FX(exitMsg, sound), [['say', msg]]]];


const TOWER_ENV = (extra = {}) => ({
  size: [5.6, 5.6, 2.9],
  wall: { type: 'sandstone', base: '#6e6458', accent: '#4e463c' },
  floor: { type: 'stonefloor', base: '#4a4440' },
  ceiling: { type: 'beams', base: '#2e2016' },
  fog: '#0b0807',
  ambient: 0.15,
  exposure: 1.0,
  particles: 'dust',
  rough: 0.14,
  ...extra,
});
const INK = '#2b1d12';

// ---------- Zeichen ----------
const mark = (paths, c, w = 7) => `<g stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${inner}</g>`;

// Kräuterzeichen
const HMARK = {
  kreis: (c) => mark(`<circle cx="50" cy="50" r="32"/>`, c) + `<circle cx="50" cy="50" r="8" fill="${c}"/>`,
  dreieck: (c) => mark(`<path d="M50 16 L86 80 H14 Z"/>`, c),
  kreuz: (c) => mark(`<circle cx="50" cy="50" r="34"/><path d="M50 22 V78 M22 50 H78"/>`, c),
  mond: (c) => mark(`<path d="M62 14 A36 36 0 1 0 62 86 A28 30 0 1 1 62 14 Z"/>`, c),
  stern: (c) => mark(`<path d="M50 12 L60 40 L90 40 L66 58 L75 88 L50 70 L25 88 L34 58 L10 40 L40 40 Z"/>`, c),
  welle: (c) => mark(`<path d="M10 38 Q22 22 34 38 T58 38 T82 38 T94 34 M10 66 Q22 50 34 66 T58 66 T82 66 T94 62"/>`, c),
  spirale: (c) => mark(`<path d="M50 50 m0 -4 a4 4 0 1 1 -4 4 a10 10 0 0 1 10 -10 a16 16 0 0 1 16 16 a22 22 0 0 1 -22 22 a28 28 0 0 1 -28 -28 a34 34 0 0 1 34 -34"/>`, c),
  raute: (c) => mark(`<path d="M50 10 L86 50 L50 90 L14 50 Z"/>`, c) + `<circle cx="50" cy="50" r="8" fill="${c}"/>`,
  pfeil: (c) => mark(`<path d="M50 88 V16 M30 36 L50 14 L70 36 M30 70 H70"/>`, c),
};
const HERBS = [
  ['weide', 'Weidenrinde', 'senkt das Fieber und stillt den Schmerz', 'spirale'],
  ['baldrian', 'Baldrian', 'schenkt tiefen, ruhigen Schlaf', 'welle'],
  ['maedesuess', 'Mädesüß', 'kühlt den Körper, wenn das Fieber brennt', 'stern'],
  ['salbei', 'Salbei', 'hilft bei Halsweh und Heiserkeit', 'dreieck'],
  ['kamille', 'Kamille', 'beruhigt den Magen', 'kreis'],
  ['holunder', 'Holunderblüte', 'treibt das Fieber mit dem Schweiß hinaus', 'mond'],
  ['thymian', 'Thymian', 'löst den festsitzenden Husten', 'raute'],
  ['lavendel', 'Lavendel', 'vertreibt Unruhe und böse Träume', 'kreuz'],
  ['ringelblume', 'Ringelblume', 'lässt Wunden schneller heilen', 'pfeil'],
];
const herbSym = (key, c = '#2a1a0a') => svg(100, 100, HMARK[key](c));
const HERB_LOCK = ['kreuz', 'stern', 'kreis', 'spirale', 'pfeil', 'welle', 'raute', 'mond', 'dreieck'];
const FEVER = ['spirale', 'stern', 'mond'];
const HERB_CODE = HERB_LOCK.map((k) => (FEVER.includes(k) ? '1' : '0')).join('');

// Stoffzeichen (Labor)
const SMARK = {
  schwefel: (c) => mark(`<path d="M50 10 L80 50 H20 Z M50 50 V90 M32 72 H68"/>`, c),
  salz: (c) => mark(`<circle cx="50" cy="50" r="34"/><path d="M16 50 H84"/>`, c),
  quecksilber: (c) => planetSym('merkur', 0, 0, 100, c),
  antimon: (c) => mark(`<circle cx="50" cy="62" r="26"/><path d="M50 36 V8 M36 20 H64"/>`, c),
  vitriol: (c) => mark(`<circle cx="50" cy="50" r="34"/><path d="M50 10 V90"/>`, c) + `<circle cx="32" cy="50" r="6" fill="${c}"/>`,
  arsen: (c) => mark(`<path d="M20 86 L50 14 L80 86 M30 62 H70"/><circle cx="50" cy="40" r="6"/>`, c),
};
const STOFFE = { schwefel: 'Schwefel', salz: 'Salz', quecksilber: 'Quecksilber', antimon: 'Antimon', vitriol: 'Vitriol', arsen: 'Arsen' };
const JAR_ORDER = ['salz', 'arsen', 'schwefel', 'vitriol', 'antimon', 'quecksilber'];
const stoffSym = (key, c = '#2a1a0a') => svg(100, 100, SMARK[key](c));
const jarLabel = (key) => svg(200, 140, `<rect width="200" height="140" fill="#efe4c4"/><rect x="6" y="6" width="188" height="128" fill="none" stroke="#7a5a2a" stroke-width="3"/>${at(55, 25, 90, SMARK[key]('#3a2210'))}`);

// Elemente
const EMARK = {
  feuer: (c) => mark(`<path d="M50 14 L86 82 H14 Z"/>`, c),
  wasser: (c) => mark(`<path d="M50 86 L86 18 H14 Z"/>`, c),
  luft: (c) => mark(`<path d="M50 14 L86 82 H14 Z M24 56 H76"/>`, c),
  erde: (c) => mark(`<path d="M50 86 L86 18 H14 Z M24 44 H76"/>`, c),
};
const ELEMENTE = { feuer: 'Feuer', wasser: 'Wasser', luft: 'Luft', erde: 'Erde' };

// Tierkreis
const ZOD = [
  ['widder', 'Widder', '21.3. – 20.4.', `<path d="M50 88 V46 Q46 16 28 20 Q12 24 18 42 M50 46 Q54 16 72 20 Q88 24 82 42"/>`],
  ['stier', 'Stier', '21.4. – 20.5.', `<circle cx="50" cy="62" r="22"/><path d="M16 16 Q22 40 50 40 Q78 40 84 16"/>`],
  ['zwillinge', 'Zwillinge', '21.5. – 21.6.', `<path d="M22 16 Q50 28 78 16 M22 84 Q50 72 78 84 M38 22 V78 M62 22 V78"/>`],
  ['krebs', 'Krebs', '22.6. – 22.7.', `<circle cx="30" cy="38" r="11"/><path d="M30 27 Q62 10 88 32"/><circle cx="70" cy="62" r="11"/><path d="M70 73 Q38 90 12 68"/>`],
  ['loewe', 'Löwe', '23.7. – 23.8.', `<circle cx="30" cy="60" r="13"/><path d="M42 56 Q38 18 62 18 Q84 20 76 46 Q68 70 82 80 Q90 84 94 74"/>`],
  ['jungfrau', 'Jungfrau', '24.8. – 23.9.', `<path d="M12 30 V76 M12 40 Q22 24 32 40 V76 M32 40 Q42 24 52 40 V76 M52 40 Q62 24 72 40 V62 Q72 86 56 86 M72 56 Q90 56 88 72"/>`],
  ['waage', 'Waage', '24.9. – 23.10.', `<path d="M14 82 H86 M14 64 H34 Q28 32 50 30 Q72 32 66 64 H86"/>`],
  ['skorpion', 'Skorpion', '24.10. – 22.11.', `<path d="M12 30 V76 M12 40 Q22 24 32 40 V76 M32 40 Q42 24 52 40 V72 Q54 84 70 84 H86 M78 76 L88 84 L78 92"/>`],
  ['schuetze', 'Schütze', '23.11. – 21.12.', `<path d="M16 84 L82 18 M56 18 H82 V44 M32 52 L48 68"/>`],
  ['steinbock', 'Steinbock', '22.12. – 20.1.', `<path d="M12 26 L28 72 L44 26 V62 Q48 86 66 80 Q82 72 72 58 Q60 50 56 70 Q52 84 40 88"/>`],
  ['wassermann', 'Wassermann', '21.1. – 19.2.', `<path d="M10 42 L24 30 L38 42 L52 30 L66 42 L80 30 L92 40 M10 70 L24 58 L38 70 L52 58 L66 70 L80 58 L92 68"/>`],
  ['fische', 'Fische', '20.2. – 20.3.', `<path d="M24 12 Q46 50 24 88 M76 12 Q54 50 76 88 M28 50 H72"/>`],
];
const zodSym = (i, c = '#2a1a0a') => svg(100, 100, mark(ZOD[i][3], c, 7));

addIcons({
  zange: I(`<path d="M14 54 L34 30 M26 58 L38 34" stroke="#555" stroke-width="6" stroke-linecap="round"/><path d="M34 30 L50 10 M38 34 L54 14" stroke="#888" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="32" r="4" fill="#333"/>`),
  hering: I(`<path d="M8 32 Q24 16 44 26 L56 16 V48 L44 38 Q24 48 8 32 Z" fill="#a8b4bc" stroke="#445" stroke-width="2"/><circle cx="16" cy="30" r="2.5" fill="#111"/>`),
  knauf: I(`<circle cx="32" cy="26" r="16" fill="#c9a23a" stroke="#6a4a10" stroke-width="3"/><rect x="26" y="40" width="12" height="18" fill="#8a6a2a"/><path d="M24 20 Q28 14 36 14" stroke="#fff" stroke-opacity="0.6" stroke-width="3" fill="none"/>`),
  lehrlingsnotiz: ico.note('#f0e4c0'),
  zuendhoelzer: I(`<rect x="10" y="20" width="44" height="26" rx="3" fill="#a02a20" stroke="#3a0a08" stroke-width="2"/><rect x="10" y="28" width="44" height="10" fill="#e8d8a8"/><path d="M40 14 L54 6" stroke="#e8c890" stroke-width="3"/><circle cx="54" cy="6" r="3" fill="#c02020"/>`),
  phiole_blau: ico.flask('#3a6ad0'),
  phiole_gelb: ico.flask('#e8c030'),
  phiole_gruen: ico.flask('#3ad060'),
  ...Object.fromEntries(Object.keys(SMARK).map((k) => ['pulver_' + k, I(`<path d="M12 40 Q32 20 52 40 Q52 56 32 56 Q12 56 12 40 Z" fill="#e8e0d0" stroke="#666" stroke-width="2"/>${at(20, 4, 24, SMARK[k]('#6a4a20'))}`)])),
  gedichtband: ico.book('#2a4a3a', 'VERSE'),
  fensterstange: I(`<path d="M8 56 L50 14" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/><path d="M50 14 Q58 6 56 18" stroke="#888" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  kristallschluessel: ico.key('#8ad8ff'),
  tagebuchseite_a: ico.note('#efe2bc', '#3a3a7a'),
  tagebuchseite_b: ico.note('#efe2bc', '#3a3a7a'),
  turmschluessel: ico.key('#9a8a6a', 'square'),
  linse: I(`<ellipse cx="32" cy="32" rx="20" ry="22" fill="#bfe6f6" fill-opacity="0.7" stroke="#8a6a2a" stroke-width="5"/><path d="M24 20 Q20 28 22 36" stroke="#fff" stroke-width="3" fill="none"/>`),
  sternschluessel: I(`<path d="M18 8 L22 18 L33 18 L24 25 L28 36 L18 29 L8 36 L12 25 L3 18 L14 18 Z" fill="#e8c840" stroke="#6a5010" stroke-width="2"/><path d="M26 30 L56 56 M48 48 L54 42 M52 52 L58 46" stroke="#e8c840" stroke-width="5" stroke-linecap="round"/>`),
  handschuh: ico.tool('glove'),
  gew4: I(`<path d="M18 56 L22 22 H42 L46 56 Z" fill="#7a7f88" stroke="#222" stroke-width="2"/><rect x="26" y="12" width="12" height="12" rx="6" fill="none" stroke="#444" stroke-width="3"/><text x="32" y="47" font-family="${F.serif}" font-size="16" font-weight="700" text-anchor="middle" fill="#111">4</text>`),
  gew7: I(`<path d="M16 56 L21 20 H43 L48 56 Z" fill="#8a6a3a" stroke="#222" stroke-width="2"/><rect x="26" y="10" width="12" height="12" rx="6" fill="none" stroke="#444" stroke-width="3"/><text x="32" y="47" font-family="${F.serif}" font-size="16" font-weight="700" text-anchor="middle" fill="#111">7</text>`),
  gew10: I(`<path d="M14 56 L20 18 H44 L50 56 Z" fill="#6a6e75" stroke="#222" stroke-width="2"/><rect x="26" y="8" width="12" height="12" rx="6" fill="none" stroke="#444" stroke-width="3"/><text x="32" y="46" font-family="${F.serif}" font-size="15" font-weight="700" text-anchor="middle" fill="#111">10</text>`),
  gew15: I(`<path d="M12 58 L18 16 H46 L52 58 Z" fill="#5a4a3a" stroke="#222" stroke-width="2"/><rect x="26" y="6" width="12" height="12" rx="6" fill="none" stroke="#444" stroke-width="3"/><text x="32" y="46" font-family="${F.serif}" font-size="15" font-weight="700" text-anchor="middle" fill="#eee">15</text>`),
});

const parchment = (w, h, inner, bg = '#ecdcb0') => svg(w, h, `<defs><radialGradient id="pg" cx="50%" cy="45%" r="70%"><stop offset="0.6" stop-color="${bg}"/><stop offset="1" stop-color="#b89a5a"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#pg)"/>${inner}`);

// ===========================================================================
// Raum 1: Der Kräuterkeller
// ===========================================================================
const kraeuterbuch = parchment(900, 640, `
  <text x="450" y="64" font-family="${F.title}" font-size="40" text-anchor="middle" fill="${INK}">Herbarium – was die Kräuter vermögen</text>
  <path d="M450 90 V610" stroke="#8a6a3a" stroke-width="2"/>
  ${HERBS.map(([, name, eff], i) => {
    const col = i < 5 ? 0 : 1;
    const row = i < 5 ? i : i - 5;
    const x = col ? 480 : 40;
    const y = 140 + row * 100;
    return `<text x="${x}" y="${y}" font-family="${F.serif}" font-size="30" font-weight="700" fill="${INK}">${esc(name)}</text><text x="${x}" y="${y + 34}" font-family="${F.hand}" font-size="24" fill="#4a3a22">${esc(eff)}</text>`;
  }).join('')}`);
const schubladen = svg(900, 640, `<rect width="900" height="640" fill="#3a2414"/>
  ${HERBS.map(([, name, , sym], i) => {
    const x = 40 + (i % 3) * 280;
    const y = 30 + Math.floor(i / 3) * 200;
    return `<rect x="${x}" y="${y}" width="260" height="180" rx="6" fill="#6a4422" stroke="#1e1006" stroke-width="5"/><rect x="${x + 70}" y="${y + 14}" width="120" height="100" fill="#e8d8b0" stroke="#5a3a1a" stroke-width="3"/>${at(x + 90, y + 20, 80, HMARK[sym]('#3a2210'))}
      <text x="${x + 130}" y="${y + 150}" font-family="${F.hand}" font-size="28" text-anchor="middle" fill="#f0e0b8">${esc(name)}</text><circle cx="${x + 130}" cy="${y + 166}" r="6" fill="#c9a23a"/>`;
  }).join('')}`);
const lehrlingsnotiz = note(['Lieber Lehrling,', '', 'der Meister glüht vor Fieber und hat sich', 'oben im Turm eingeschlossen. Ich laufe', 'ins Dorf zum Bader.', '', 'Die Kellertür öffnet nur, wer die drei', 'Kräuter gegen das Fieber auf ihrem', 'Schloss drückt. Den Knauf hat die Katze', 'wieder einmal verschleppt …', '', '                                   – Berta'], { w: 600, size: 28 });

const keller = {
  id: 'c5r1',
  title: 'Der Kräuterkeller',
  intro: 'Es riecht nach Erde, Salz und getrockneten Blüten. Von oben dringt ein dumpfes Grollen herab – der große Ofen des Meisters.',
  auftrag: 'Die Kellertür führt hinauf in den Turm – sie verlangt ein Kräuterschloss und ihren Türknauf. Berta, die Magd, hat dir eine Notiz an den Balken neben der Tür gesteckt.',
  outro: 'Die Wendeltreppe windet sich nach oben. Aus dem ersten Stock riecht es nach Schwefel – das Laboratorium des Meisters.',
  env: TOWER_ENV({ size: [5.4, 5.4, 2.7], ambient: 0.13, ceiling: { type: 'beams', base: '#2a1c12' }, lights: [{ pos: [-1.2, 2.3, -1.0], color: '#ffb060', intensity: 3.4, dist: 8, shadow: true }, { pos: [1.4, 2.1, 1.4], color: '#ffd0a0', intensity: 1.4, dist: 6 }] }),
  items: {
    zange: { name: 'Zange', icon: 'zange', desc: 'Eine rostige Beißzange.' },
    hering: { name: 'Salzhering', icon: 'hering', desc: 'Ein eingelegter Hering. Riecht kräftig.' },
    knauf: { name: 'Türknauf', icon: 'knauf', desc: 'Ein Türknauf aus Messing, etwas angekaut.' },
    lehrlingsnotiz: { name: 'Bertas Notiz', icon: 'lehrlingsnotiz', desc: 'Eine Nachricht der Magd.', view: 'lehrlingsnotiz' },
  },
  views: {
    kraeuterbuch: { title: 'Herbarium', svg: kraeuterbuch },
    schubladen: { title: 'Kräuterschrank', svg: schubladen },
    lehrlingsnotiz: { title: 'Bertas Notiz', svg: lehrlingsnotiz },
  },
  locks: {
    kraeuter: {
      type: 'switches', title: 'Kellertür – Kräuterschloss', rows: 3, cols: 3, look: 'tile',
      cells: HERB_LOCK.map((k) => ({ id: k, svg: herbSym(k, '#e8d8b0') })),
      code: HERB_CODE, clues: ['lehrlingsnotiz', 'kraeuterbuch', 'schubladen'],
      hint: 'Drücke die Zeichen der richtigen Kräuter. Ein zweiter Klick setzt ein Feld zurück.',
      solve: gateStep('knauf_dran', 'Drei Zeichen leuchten auf, im Schloss klackt ein Riegel. Nur – ohne Knauf bekommst du die Tür nicht auf.', 'Du drehst den Knauf – die Tür schwingt auf. Eine Wendeltreppe führt nach oben.'),
    },
  },
  objects: [
    gate({ id: 'tuer', name: 'Kellertür', prop: 'door', at: { wall: 0, x: 1.4 }, p: { style: 'wood', deco: 'letters', color: '#3a2414' }, lock: 'kraeuter', item: 'knauf', flag: 'knauf_dran',
      useMsg: 'Du steckst den Knauf auf den Vierkant. Er sitzt!', needItemMsg: 'Das Schloss ist offen – aber ohne Knauf bekommst du die Tür nicht auf.', exitMsg: 'Du drehst den Knauf – die Tür schwingt auf. Eine Wendeltreppe führt nach oben.' }),
    pickup('notiz', 'Notiz an der Tür', 'paper', { wall: 0, x: 0.3, y: 1.45, z: 0.01 }, 'lehrlingsnotiz', 'Eine Notiz, mit einer Nadel an den Balken gesteckt.', { w: 0.32, h: 0.24, svg: lehrlingsnotiz }),
    { id: 'herbarium', name: 'Herbarium', prop: 'lectern', at: { wall: 1, x: 1.4, z: 0.3 }, p: { svg: kraeuterbuch }, rules: [{ do: [['view', 'kraeuterbuch']] }] },
    { id: 'schrank', name: 'Kräuterschrank', prop: 'cabinet', at: { wall: 1, x: -0.6, z: 0.05 }, p: { w: 1.2, h: 1.7, d: 0.45, color: '#5a3a1c' }, rules: [{ do: [['view', 'schubladen']] }] },
    { prop: 'herbs', at: { wall: 1, x: -0.6, y: 2.35, z: 0.1 }, p: { w: 1.6, n: 7 } },
    { prop: 'herbs', at: { wall: 3, x: 0.2, y: 2.35, z: 0.1 }, p: { w: 2.2, n: 9 } },
    search('sack', 'Jutesack', 'cushions', { wall: 2, x: 1.6, z: 0.3 }, 'zange', 'Unter alten Kartoffeln liegt eine rostige Zange.', 'Nur noch schrumpelige Kartoffeln.', { colors: ['#8a7048', '#7a6038'], n: 1 }),
    { id: 'fass', name: 'Pökelfass', prop: 'barrel', at: { wall: 2, x: -0.4, z: 0.4 }, p: { color: '#4a2e18' }, rules: [
      { use: 'zange', if: '!found_fass', do: [['set', 'found_fass'], ['take', 'zange'], ['give', 'hering'], ['sound', 'mech'], ['say', 'Du kneifst den Draht durch und hebst den Deckel. Salzlake – und ein dicker Hering. Den nimmst du.']] },
      { if: '!found_fass', do: [['say', 'Ein Fass mit Pökellake. Der Deckel ist mit dickem Draht festgezurrt.']] },
      { do: [['say', 'Nur noch Lake.']] },
    ] },
    { prop: 'barrels', at: { wall: 2, x: -1.7, z: 0.45 }, p: { n: 2 } },
    { prop: 'bench', at: { wall: 3, x: 1.2, z: 0.3 }, p: { color: '#4a2e18' } },
    { id: 'katze', name: 'Fauchende Katze', prop: 'cat', at: { wall: 3, x: 1.25, y: 0.62, z: 0.3 }, show: '!katze_weg', p: { color: '#2a2622' }, rules: [
      { use: 'hering', do: [['take', 'hering'], ['set', 'katze_weg'], ['sound', 'pickup'], ['say', 'Die Katze schnappt sich den Hering und verzieht sich damit unter die Treppe.']] },
      { do: [['say', 'Eine schwarze Katze liegt im Korb und faucht dich an. Sie bewacht etwas …']] },
    ] },
    { id: 'korb', name: 'Weidenkorb', prop: 'basket', at: { wall: 3, x: 1.0, y: 0.45, z: 0.3 }, rules: [
      { if: '!katze_weg', do: [['say', 'Sobald du die Hand ausstreckst, faucht die Katze. Keine Chance.']] },
      { if: '!found_korb', do: [['set', 'found_korb'], ['give', 'knauf'], ['say', 'Unter dem Kissen im Korb liegt der angekaute Türknauf!']] },
      { do: [['say', 'Nur Katzenhaare.']] },
    ] },
    { prop: 'cat', at: { wall: 2, x: -2.2, z: 0.5 }, show: 'katze_weg', p: { color: '#2a2622' } },
    { prop: 'jar', at: { wall: 2, x: -0.55, y: 0.92, z: 0.45 }, p: { color: '#6a8a3a' } },
    { prop: 'crate', at: { wall: 3, x: -1.2, z: 0.35 }, p: { s: 0.7 } },
    { prop: 'jar', at: { wall: 3, x: -1.3, y: 0.7, z: 0.35 }, p: { color: '#a06a2a', h: 0.3 } },
    { prop: 'jar', at: { wall: 3, x: -1.05, y: 0.7, z: 0.3 }, p: { color: '#c0c060', h: 0.22 } },
    { prop: 'candles', at: { wall: 1, x: 1.4, y: 1.0, z: 0.1 }, p: { n: 1 } },
    { prop: 'mushrooms', at: { wall: 0, x: -1.9, z: 0.2 } },
    { prop: 'cobweb', at: { wall: 0, x: -2.65, y: 2.68 } },
    { prop: 'cobweb', at: { wall: 2, x: 2.65, y: 2.68 }, p: { mirror: true } },
    { prop: 'lantern', at: { wall: 0, x: -0.6, y: 1.9, z: 0.15 }, p: { hang: true } },
    { prop: 'broom', at: { wall: 0, x: -1.2, z: 0.15 } },
  ],
  hints: [
    hint('has:lehrlingsnotiz', 'An der Tür steckt ein Zettel.', 'Er ist mit einer Nadel an den Balken gesteckt.', 'Klicke auf die Notiz neben der Tür.'),
    hint('ok:kraeuter', 'Welche drei Kräuter helfen gegen Fieber?', 'Das Herbarium nennt die Wirkung, der Kräuterschrank zeigt die Zeichen.', 'Weidenrinde (Spirale), Mädesüß (Stern), Holunderblüte (Mondsichel).'),
    hint('found_sack', 'Den Knauf hat die Katze. Sie mag sicher etwas zu fressen. Fang beim Jutesack an.', 'Im Sack steckt Werkzeug.', 'Klicke auf den Jutesack.'),
    hint('found_fass', 'Das Pökelfass ist mit Draht verschlossen.', 'Die Zange kneift Draht durch.', 'Benutze die Zange am Pökelfass.'),
    hint('katze_weg', 'Katzen lieben Fisch.', 'Gib der Katze den Hering.', 'Benutze den Hering an der Katze.'),
    hint('found_korb', 'Die Katze ist weg. Was hat sie bewacht?', 'Schau in den Weidenkorb.', 'Klicke auf den Weidenkorb.'),
    hint('knauf_dran', 'Der Knauf gehört an die Tür.', 'Benutze ihn an der Kellertür.', 'Wähle den Türknauf und klicke auf die Kellertür.'),
  ],
  solution: [['click', 'notiz'], ['inspect', 'lehrlingsnotiz'], ['click', 'herbarium'], ['click', 'schrank'], ['click', 'sack'], ['use', 'zange', 'fass'], ['use', 'hering', 'katze'], ['click', 'korb'], ['use', 'knauf', 'tuer'], ['click', 'tuer'], ['code', 'kraeuter', HERB_CODE]],
};

// ===========================================================================
// Raum 2: Das Laboratorium
// ===========================================================================
const METALLE = [['sonne', 'Gold'], ['mond', 'Silber'], ['merkur', 'Quecksilber'], ['venus', 'Kupfer'], ['mars', 'Eisen'], ['jupiter', 'Zinn'], ['saturn', 'Blei']];
const metalltafel = svg(900, 600, `<rect width="900" height="600" fill="#1e2420"/><rect x="14" y="14" width="872" height="572" fill="none" stroke="#8a7a5a" stroke-width="6"/>
  <text x="450" y="74" font-family="${F.title}" font-size="40" text-anchor="middle" fill="#e8e0c8">Die sieben Metalle</text>
  ${METALLE.map(([p, m], i) => {
    const col = i < 4 ? 0 : 1;
    const row = i < 4 ? i : i - 4;
    const x = col ? 500 : 90;
    const y = 120 + row * 112;
    return `${planetSym(p, x, y, 80, '#e8e0c8')}<text x="${x + 110}" y="${y + 54}" font-family="${F.hand}" font-size="38" fill="#e8e0c8">${m}</text>`;
  }).join('')}`);
const WOCHE = [['Sonntag', 'sonne'], ['Montag', 'mond'], ['Dienstag', 'mars'], ['Mittwoch', 'merkur'], ['Donnerstag', 'jupiter'], ['Freitag', 'venus'], ['Samstag', 'saturn']];
const wochenkalender = parchment(900, 560, `
  <text x="450" y="60" font-family="${F.title}" font-size="36" text-anchor="middle" fill="${INK}">Die Woche und ihre Gestirne</text>
  ${WOCHE.map(([d, p], i) => {
    const x = 30 + i * 122;
    return `<rect x="${x}" y="100" width="112" height="420" rx="8" fill="#f4e8c8" stroke="#8a6a3a" stroke-width="3"/>
      <text x="${x + 56}" y="170" font-family="${F.title}" font-size="58" text-anchor="middle" fill="#8a2a1a">${i + 1}</text>
      ${planetSym(p, x + 16, 220, 80, INK)}
      <text x="${x + 56}" y="380" font-family="${F.serif}" font-size="${d.length > 8 ? 19 : 22}" text-anchor="middle" fill="${INK}">${d}</text>`;
  }).join('')}
  <text x="450" y="548" font-family="${F.hand}" font-size="22" text-anchor="middle" fill="#5a4a30">Jeder Tag gehört einem der sieben Wandelsterne.</text>`);
const schrankzettel = note(['Blaues Vitriol – nur für den Meister!', '', 'Das Schloss merkt sich vier Metalle:', '', '   Kupfer · Eisen · Zinn · Blei', '', 'Doch es kennt keine Metalle,', 'nur die Tage der Woche.'], { w: 560, size: 28 });
const rezepte = parchment(820, 620, `
  <text x="410" y="62" font-family="${F.title}" font-size="38" text-anchor="middle" fill="${INK}">Essenzen</text>
  ${text(['Grüne Essenz (öffnet die Tür nach oben):', '  Blaues Vitriol und Gelber Schwefelgeist', '  zu gleichen Teilen vermischen.', '', 'Gelber Schwefelgeist:', '  Ein Löffel Schwefel in den Kolben,', '  über der Flamme destillieren.', '  Kein anderes Pulver – sonst stinkt es', '  eine Woche lang!', '', 'Blaues Vitriol: im Eisenschrank.'].map(esc), { x: 50, y: 130, size: 28, font: F.hand, color: INK, lh: 1.35 })}`);
const stofftafel = svg(900, 540, `<rect width="900" height="540" fill="#2a1a10"/><rect x="12" y="12" width="876" height="516" fill="none" stroke="#c9a23a" stroke-width="4"/>
  <text x="450" y="66" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#c9a23a">Zeichen der Stoffe</text>
  ${Object.keys(SMARK).map((k, i) => {
    const x = 70 + (i % 3) * 280;
    const y = 110 + Math.floor(i / 3) * 210;
    return `${at(x + 40, y, 110, SMARK[k]('#e8d8b0'))}<text x="${x + 95}" y="${y + 160}" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#e8d8b0">${STOFFE[k]}</text>`;
  }).join('')}`);

const labor = {
  id: 'c5r2',
  title: 'Das Laboratorium',
  intro: 'Kolben, Retorten, rußgeschwärzte Tische. Die Tür nach oben hat kein Schloss – nur eine leere Glasschale mit grünem Rand.',
  auftrag: 'Die Tür nach oben öffnet sich nur, wenn du ihre Glasschale füllst. Das Rezeptbuch auf dem Lesepult verrät, womit.',
  outro: 'Hinter der Tür führt eine knarrende Treppe weiter. Oben riecht es nach altem Papier und Kerzenwachs – die Bibliothek.',
  env: TOWER_ENV({ size: [6.0, 5.6, 2.9], ambient: 0.15, lights: [{ pos: [0, 2.5, -0.6], color: '#ffc080', intensity: 3.6, dist: 9, shadow: true }, { pos: [-2.0, 2.0, 1.6], color: '#80ffb0', intensity: 0.8, dist: 5 }] }),
  items: {
    zuendhoelzer: { name: 'Zündhölzer', icon: 'zuendhoelzer', desc: 'Eine Schachtel Zündhölzer.' },
    phiole_blau: { name: 'Blaues Vitriol', icon: 'phiole_blau', desc: 'Eine Phiole mit tiefblauer Flüssigkeit.' },
    phiole_gelb: { name: 'Gelber Schwefelgeist', icon: 'phiole_gelb', desc: 'Eine Phiole mit leuchtend gelber Flüssigkeit.' },
    phiole_gruen: { name: 'Grüne Essenz', icon: 'phiole_gruen', desc: 'Grün wie junges Laub. Sie leuchtet sacht.' },
    ...Object.fromEntries(Object.keys(SMARK).map((k) => ['pulver_' + k, { name: 'Pulver (Glas mit Zeichen)', icon: 'pulver_' + k, desc: 'Ein Löffel Pulver aus einem der Apothekergläser.' }])),
  },
  views: {
    metalltafel: { title: 'Die sieben Metalle', svg: metalltafel },
    wochenkalender: { title: 'Wochentafel', svg: wochenkalender },
    schrankzettel: { title: 'Zettel am Eisenschrank', svg: schrankzettel },
    rezepte: { title: 'Rezeptbuch', svg: rezepte },
    stofftafel: { title: 'Zeichen der Stoffe', svg: stofftafel },
  },
  locks: {
    eisenschrank: { type: 'dial', title: 'Eisenschrank', wheels: 4, alphabet: DIGITS, code: '6357', clues: ['schrankzettel', 'metalltafel', 'wochenkalender'], preView: 'schrankzettel',
      solve: [['give', 'phiole_blau'], ['sound', 'unlock'], ['say', 'Die Schranktür schwingt auf. Zwischen leeren Gläsern steht eine Phiole mit Blauem Vitriol – die erste Hälfte der Grünen Essenz.']] },
  },
  combos: [{ a: 'phiole_blau', b: 'phiole_gelb', do: [['take', 'phiole_blau'], ['take', 'phiole_gelb'], ['give', 'phiole_gruen'], ['sound', 'chime'], ['say', 'Du gießt beides zusammen. Es zischt, schäumt – und färbt sich leuchtend grün!']] }],
  objects: [
    { id: 'tuer', name: 'Tür mit Glasschale', prop: 'door', at: { wall: 0, x: -1.6 }, p: { style: 'wood', color: '#2e1c10', open: 'raus' }, rules: [
      { use: 'phiole_gruen', do: [['take', 'phiole_gruen'], ...EXIT_FX('Du gießt die grüne Essenz in die Schale. Sie leuchtet auf, ein Riegel gleitet zur Seite – die Tür öffnet sich.', 'chime')] },
      { do: [['say', 'Über der Glasschale steht eingebrannt: „Nur wer das Grün des Lebens bringt, steigt hinauf.“']] },
    ] },
    { id: 'rezeptbuch', name: 'Rezeptbuch', prop: 'lectern', at: { wall: 0, x: 0.4, z: 0.3 }, p: { svg: rezepte }, rules: [{ do: [['view', 'rezepte']] }] },
    looker('metalltafel', 'Tafel der Metalle', 'panel', { wall: 0, x: 1.7, y: 1.1 }, 'metalltafel', { w: 1.2, h: 0.8, art: 'metalltafel', frame: 'wood' }),
    locked('eisenschrank', 'Eisenschrank', 'cabinet', { wall: 1, x: 1.6, z: 0.05 }, 'eisenschrank', 'Der Schrank ist leer.', { w: 0.9, h: 1.8, d: 0.5, color: '#4a4e55' }, { preView: 'schrankzettel' }),
    looker('wochentafel', 'Wochentafel', 'panel', { wall: 1, x: -0.4, y: 1.1 }, 'wochenkalender', { w: 1.3, h: 0.8, art: 'wochenkalender', frame: 'wood' }),
    { prop: 'table', at: { wall: 1, x: -0.6, z: 0.4 }, p: { w: 1.6, d: 0.7, h: 0.8, color: '#4a2e18' } },
    { prop: 'flasks', at: { wall: 1, x: -1.1, y: 0.8, z: 0.4 } },
    { prop: 'skull', at: { wall: 1, x: -0.1, y: 0.8, z: 0.45 } },
    // Destille mit Brenner
    { prop: 'table', at: { wall: 2, x: 0.8, z: 0.4 }, p: { w: 1.8, d: 0.8, h: 0.8, color: '#3a2414' } },
    useOn('brenner', 'Brenner', 'burner', { wall: 2, x: 0.55, y: 0.8, z: 0.45 }, 'zuendhoelzer', [['sound', 'fire'], ['set', 'brenner_an'], ['say', 'Du entzündest den Brenner. Eine kleine blaue Flamme züngelt unter dem Kolben.']], 'Ein kleiner Brenner neben der Destille. Er ist aus.', { lit: 'brenner_an' }, { after: [['say', 'Der Brenner brennt.']] }),
    { id: 'destille', name: 'Destille', prop: 'alembic', at: { wall: 2, x: 1.2, y: 0.8, z: 0.45 }, rules: [
      { use: 'pulver_schwefel', if: 'brenner_an', do: [['take', 'pulver_schwefel'], ['give', 'phiole_gelb'], ['sound', 'hiss'], ['say', 'Der Schwefel schmilzt, dampft und tropft als leuchtend gelber Geist in die Vorlage. Du füllst ihn in eine Phiole – fehlt nur noch sein blaues Gegenstück.']] },
      ...Object.keys(SMARK).filter((k) => k !== 'schwefel').map((k) => ({ use: 'pulver_' + k, if: 'brenner_an', do: [['take', 'pulver_' + k], ['sound', 'hiss'], ['say', 'Es zischt, beißender Qualm steigt auf – und im Kolben bleibt nur grauer Schlamm. Das war das falsche Pulver.']] })),
      { if: '!brenner_an', do: [['say', 'Ein Kolben mit langem Hals. Darunter ein Brenner – kalt.']] },
      { do: [['say', 'Die Flamme wärmt den Kolben. Fehlt nur noch das richtige Pulver.']] },
    ] },
    // Apothekerregal
    { prop: 'box', at: { wall: 3, x: 0, y: 1.2, z: 0.18 }, p: { w: 2.4, h: 0.05, d: 0.36, color: '#4a2e18' } },
    { prop: 'box', at: { wall: 3, x: 0, y: 1.75, z: 0.18 }, p: { w: 2.4, h: 0.05, d: 0.36, color: '#4a2e18' } },
    ...JAR_ORDER.map((k, i) => ({
      id: 'glas_' + k, name: 'Apothekerglas', prop: 'jar', at: { wall: 3, x: -0.95 + i * 0.38, y: 1.225, z: 0.2 }, p: { h: 0.3, r: 0.09, color: ['#e8e4d8', '#c8c0a8', '#e8d040', '#4a7ad0', '#6a6e75', '#b8bcc4'][i], svg: jarLabel(k) },
      rules: [
        { if: `!has:pulver_${k}`, do: [['give', 'pulver_' + k], ['sound', 'pickup'], ['say', 'Du nimmst einen Löffel Pulver aus dem Glas.']] },
        { do: [['say', 'Davon hast du schon einen Löffel.']] },
      ],
    })),
    ...['#5a7a3a', '#8a4a2a', '#c0a060', '#3a5a7a'].map((c, i) => ({ prop: 'jar', at: { wall: 3, x: -0.8 + i * 0.5, y: 1.775, z: 0.2 }, p: { h: 0.22 + (i % 2) * 0.06, r: 0.07, color: c } })),
    looker('stofftafel', 'Zeichen der Stoffe', 'panel', { wall: 3, x: 0, y: 2.05 }, 'stofftafel', { w: 1.0, h: 0.6, art: 'stofftafel', frame: 'wood' }),
    search('pult', 'Schreibpult', 'desk', { wall: 2, x: -1.6, z: 0.05 }, 'zuendhoelzer', 'In der Schublade klappert eine Schachtel Zündhölzer.', 'Nur noch Federkiele und Tintenflecke.', { w: 1.2, d: 0.6, color: '#4a2a14' }),
    { prop: 'books', at: { wall: 2, x: -1.8, y: 0.78, z: 0.2 } },
    { prop: 'candles', at: { wall: 2, x: -1.2, y: 0.78, z: 0.25 }, p: { n: 2 } },
    { prop: 'owl', at: { wall: 1, x: 1.6, y: 1.85, z: 0.25 } },
    { prop: 'steam', at: { wall: 2, x: 1.2, y: 1.3, z: 0.45 } },
    { prop: 'herbs', at: { wall: 0, x: 1.7, y: 2.4, z: 0.1 }, p: { w: 1.2, n: 5 } },
    { prop: 'cobweb', at: { wall: 0, x: 2.95, y: 2.88 }, p: { mirror: true } },
  ],
  hints: [
    hint('seen:rezepte', 'Auf dem Lesepult liegt ein Rezeptbuch.', 'Es erklärt, was die Tür will.', 'Klicke auf das Rezeptbuch.'),
    hint('ok:eisenschrank', 'Am Eisenschrank hängt ein Zettel mit vier Metallen.', 'Die Metalltafel gibt jedem Metall ein Gestirn, die Wochentafel jedem Gestirn einen Tag mit Nummer.', 'Kupfer = Venus = Freitag (6), Eisen = Mars = Dienstag (3), Zinn = Jupiter = Donnerstag (5), Blei = Saturn = Samstag (7).'),
    hint('brenner_an', 'Die Destille braucht Hitze.', 'Im Schreibpult liegen Zündhölzer.', 'Benutze die Zündhölzer am Brenner.'),
    hint('has:phiole_gelb|has:phiole_gruen', 'Welches Pulver gehört in den Kolben?', 'Die Tafel „Zeichen der Stoffe“ über dem Regal hilft.', 'Schwefel: Dreieck auf einem Kreuz. Nimm Pulver aus diesem Glas und benutze es an der Destille.'),
    hint('has:phiole_gruen', 'Zwei Phiolen, eine Farbe gesucht.', 'Blau und Gelb …', 'Kombiniere die beiden Phiolen im Inventar.'),
    hint('raus', 'Die Glasschale an der Tür wartet.', 'Nur das Grün des Lebens …', 'Benutze die grüne Essenz an der Tür.'),
  ],
  solution: [['click', 'rezeptbuch'], ['click', 'eisenschrank'], ['click', 'metalltafel'], ['click', 'wochentafel'], ['click', 'eisenschrank'], ['code', 'eisenschrank', '6357'], ['click', 'pult'], ['use', 'zuendhoelzer', 'brenner'], ['click', 'stofftafel'], ['click', 'glas_schwefel'], ['use', 'pulver_schwefel', 'destille'], ['combine', 'phiole_blau', 'phiole_gelb'], ['use', 'phiole_gruen', 'tuer']],
};

// ===========================================================================
// Raum 3: Die Bibliothek der Elemente
// ===========================================================================
const SPIEGEL_LEVEL = {
  cols: 6,
  rows: 5,
  src: { x: 0, y: -1, dx: 0, dy: 1 },
  grid: ['M.M..M', '.X.M..', 'M.M.M.', '.X.X..', 'M...MT'],
  start: ['/', '/', '\\', '/', '/', '\\', '/', '/', '\\'],
};
const elementbuch = parchment(900, 600, `
  <text x="450" y="64" font-family="${F.title}" font-size="40" text-anchor="middle" fill="${INK}">Die vier Elemente</text>
  ${['feuer', 'luft', 'wasser', 'erde'].map((k, i) => {
    const x = 60 + i * 205;
    return `<rect x="${x}" y="120" width="170" height="380" rx="10" fill="#f4e8c8" stroke="#8a6a3a" stroke-width="3"/>${at(x + 25, 160, 120, EMARK[k]('#5a1a10'))}<text x="${x + 85}" y="350" font-family="${F.serif}" font-size="34" text-anchor="middle" fill="${INK}">${ELEMENTE[k]}</text>
      <text x="${x + 85}" y="400" font-family="${F.hand}" font-size="22" text-anchor="middle" fill="#5a4a30">${{ feuer: 'heiß · trocken', luft: 'heiß · feucht', wasser: 'kalt · feucht', erde: 'kalt · trocken' }[k]}</text>`;
  }).join('')}
  <text x="450" y="560" font-family="${F.hand}" font-size="24" text-anchor="middle" fill="#5a4a30">Was aufsteigt, zeigt nach oben. Was sinkt, zeigt nach unten.</text>`);
const gedicht = parchment(760, 640, `
  <text x="380" y="60" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">Die Ordnung der Tür</text>
  ${text(['Zuerst: Ich fließe ohne Füße', 'und trage doch die schwersten Schiffe.', '', 'Dann: Ich trage Wälder, Berge, Städte –', 'und auch dich, seit deinem ersten Schritt.', '', 'Dann: Ich fresse alles und werde nie satt.', 'Gib mir zu trinken, und ich sterbe.', '', 'Zuletzt: Du siehst mich nie,', 'doch ohne mich lebst du keine Minute.'].map(esc), { x: 60, y: 130, size: 28, font: F.hand, color: INK, lh: 1.35 })}`);
const ELEM_BTN = [['erde', '#e8dcc0'], ['feuer', '#e8dcc0'], ['luft', '#e8dcc0'], ['wasser', '#e8dcc0']];

const bibliothek = {
  id: 'c5r3',
  title: 'Die Bibliothek der Elemente',
  intro: 'Regale bis unter die Decke. Durch die Ritzen eines Fensterladens fällt ein schmaler Lichtstreif auf einen Tisch voller Spiegel.',
  auftrag: 'Die Tür zum nächsten Stockwerk hat ein Elementschloss und ein gläsernes Schlüsselloch. Schau dir zuerst an, was die Zeichen der Elemente bedeuten – und was der Tisch voller Spiegel wohl soll.',
  outro: 'Eine schmale Stiege führt zu den Privaträumen des Meisters. Die Tür zu seinem Schlafgemach steht nur angelehnt.',
  env: TOWER_ENV({ size: [6.0, 6.0, 3.1], wall: { type: 'wood', base: '#4a2e18' }, floor: { type: 'parquet', base: '#5a3a1e' }, trim: '#2a1608', ambient: 0.15, lights: [{ pos: [0, 2.6, 0], color: '#ffc890', intensity: 3.6, dist: 10, shadow: true }, { pos: [2.4, 2.4, 0.6], color: '#fff0d0', intensity: 2.2, dist: 6, when: 'laden_auf' }] }),
  items: {
    gedichtband: { name: 'Gedichtband', icon: 'gedichtband', desc: 'Ein dünner Band, ein Lesezeichen steckt darin.', view: 'gedicht' },
    fensterstange: { name: 'Fensterstange', icon: 'fensterstange', desc: 'Eine lange Stange mit Haken – für hohe Fenster.' },
    kristallschluessel: { name: 'Kristallschlüssel', icon: 'kristallschluessel', desc: 'Ein Schlüssel aus klarem Kristall.' },
  },
  views: {
    elementbuch: { title: 'Die vier Elemente', svg: elementbuch },
    gedicht: { title: 'Gedichtband – Lesezeichen', svg: gedicht },
  },
  locks: {
    elemente: {
      type: 'sequence', mode: 'buttons', title: 'Elementschloss', length: 4,
      buttons: ELEM_BTN.map(([id, color]) => ({ id, label: svg(100, 100, EMARK[id]('#1a1208')), color, svg: true })),
      code: ['wasser', 'erde', 'feuer', 'luft'], clues: ['gedicht', 'elementbuch'],
      solve: gateStep('kristall_drin', 'Die vier Zeichen glühen nacheinander auf, das Schloss gibt nach. Im gläsernen Schlüsselloch fehlt aber noch ein Schlüssel.', 'Mit einem Klirren dreht sich der Kristallschlüssel. Die Tür gleitet auf.'),
    },
    spiegel: { type: 'beam', title: 'Spiegeltisch', level: SPIEGEL_LEVEL, clues: [], solve: [['give', 'kristallschluessel'], ['sound', 'chime'], ['say', 'Der Lichtstrahl trifft die Kristallkugel am Ende des Tischs. Sie zerfällt in Scherben – darin liegt ein Schlüssel aus Kristall, klar wie das Schlüsselloch der Tür!']] },
  },
  objects: [
    gate({ id: 'tuer', name: 'Tür mit Elementschloss', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', deco: 'letters', color: '#2a1608' }, lock: 'elemente', item: 'kristallschluessel', flag: 'kristall_drin',
      useMsg: 'Der Kristallschlüssel gleitet ins Schloss. Jetzt fehlt noch die Reihenfolge der Elemente.', needItemMsg: 'Das Elementschloss ist gelöst, aber im Türschloss fehlt noch ein Schlüssel – das Schlüsselloch schimmert wie Glas.', exitMsg: 'Mit einem Klirren dreht sich der Kristallschlüssel. Die Tür gleitet auf.' }),
    { prop: 'bookshelf', at: { wall: 0, x: -1.9, z: 0.05 }, p: { w: 1.6, h: 2.8 } },
    { prop: 'bookshelf', at: { wall: 0, x: 1.9, z: 0.05 }, p: { w: 1.6, h: 2.8 } },
    { id: 'elementbuch', name: 'Buch der Elemente', prop: 'lectern', at: { wall: 1, x: -1.5, z: 0.3 }, p: { svg: elementbuch }, rules: [{ do: [['view', 'elementbuch']] }] },
    { prop: 'window', at: { wall: 1, x: 0.8, y: 1.3 }, p: { w: 1.0, h: 1.4 } },
    { id: 'laden', name: 'Fensterladen', prop: 'box', at: { wall: 1, x: 0.8, y: 1.3, z: 0.08 }, show: '!laden_auf', p: { w: 1.1, h: 1.5, d: 0.05, color: '#3a2a1a' }, rules: [
      { use: 'fensterstange', do: [['take', 'fensterstange'], ['set', 'laden_auf'], ['sound', 'mech'], ['say', 'Mit der Stange hakst du den Riegel aus. Der Laden schwingt auf – Sonnenlicht flutet herein!']] },
      { do: [['say', 'Der Fensterladen ist geschlossen. Der Riegel sitzt ganz oben – viel zu hoch für dich.']] },
    ] },
    { prop: 'lightshaft', at: { ceiling: true }, show: 'laden_auf', p: { x: 1.6, z: 0.8, on: 'laden_auf' } },
    { id: 'spiegeltisch', name: 'Spiegeltisch', prop: 'mirrorrig', at: { wall: 2, x: 0.6, z: 0.3 }, p: { full: true, beam: 'ok:spiegel' }, rules: [
      { if: '!laden_auf', do: [['say', 'Ein Tisch voller drehbarer Spiegel, am Ende eine Kristallkugel. Doch hier ist es zu dunkel – ohne Sonnenlicht nützen die Spiegel nichts.']] },
      { if: '!ok:spiegel', do: [['lock', 'spiegel']] },
      { do: [['say', 'Die Spiegel lenken das Sonnenlicht in die zerbrochene Kugel.']] },
    ] },
    search('regal', 'Bücherregal', 'bookshelf', { wall: 3, x: 1.2, z: 0.05 }, 'gedichtband', 'Ein dünner Gedichtband steht verkehrt herum – darin steckt ein Lesezeichen.', 'Lauter dicke Folianten.', { w: 1.6, h: 2.8 }),
    { prop: 'bookshelf', at: { wall: 3, x: -1.0, z: 0.05 }, p: { w: 1.6, h: 2.8 } },
    { prop: 'ladder', at: { wall: 3, x: -0.1, z: 0.25 } },
    pickup('stange', 'Fensterstange', 'box', { wall: 2, x: -1.6, y: 1.5, z: 0.04 }, 'fensterstange', 'Du nimmst die lange Fensterstange von den Haken.', { w: 1.5, h: 0.07, d: 0.07, color: '#6a4a2a' }),
    { prop: 'box', at: { wall: 2, x: -2.2, y: 1.42, z: 0.03 }, p: { w: 0.05, h: 0.12, d: 0.08, color: '#333' } },
    { prop: 'box', at: { wall: 2, x: -1.0, y: 1.42, z: 0.03 }, p: { w: 0.05, h: 0.12, d: 0.08, color: '#333' } },
    { prop: 'globe', at: { wall: 2, x: -1.8, z: 0.5 } },
    { prop: 'bookpile', at: { wall: 1, x: -0.4, z: 0.3 } },
    { prop: 'owl', at: { wall: 0, x: -1.9, y: 2.82, z: 0.2 } },
    { prop: 'rugwave', at: { floor: true, x: 0, z: 0.3 }, p: { w: 2.4, d: 1.6, color: '#5a1a1a' } },
    { prop: 'candles', at: { wall: 1, x: -1.5, y: 1.05, z: 0.45 }, p: { n: 1 } },
  ],
  hints: [
    hint('seen:elementbuch', 'Das Schloss zeigt nur Zeichen. Was bedeuten sie?', 'Auf dem Lesepult liegt ein Buch.', 'Klicke auf das Buch der Elemente.'),
    hint('has:gedichtband', 'Die Reihenfolge steht irgendwo geschrieben.', 'Ein Buch im Regal steht verkehrt herum.', 'Klicke auf das Bücherregal rechts.'),
    hint('ok:elemente', 'Löse die vier Rätsel im Gedichtband.', 'Fließt und trägt Schiffe … trägt Wälder … frisst alles … unsichtbar.', 'Wasser, Erde, Feuer, Luft.'),
    hint('has:fensterstange', 'Für die Spiegel braucht es Licht. Der Fensterladen ist zu hoch.', 'An der Wand hängt eine Stange mit Haken.', 'Klicke auf die Fensterstange.'),
    hint('laden_auf', 'Öffne den Fensterladen.', 'Die Stange erreicht den Riegel.', 'Benutze die Fensterstange am Fensterladen.'),
    hint('ok:spiegel', 'Jetzt fällt Licht auf den Spiegeltisch.', 'Lenke den Strahl über die Spiegel zur Kugel rechts unten.', 'Der Weg: rechts, runter, rechts, runter, rechts.'),
    hint('kristall_drin', 'Der Kristallschlüssel gehört in die Tür.', 'Benutze ihn an der Tür.', 'Wähle den Kristallschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'elementbuch'], ['click', 'regal'], ['inspect', 'gedichtband'], ['click', 'tuer'], ['code', 'elemente', ['wasser', 'erde', 'feuer', 'luft']], ['click', 'stange'], ['use', 'fensterstange', 'laden'], ['click', 'spiegeltisch'], ['code', 'spiegel', 'BEAM'], ['use', 'kristallschluessel', 'tuer']],
};

// ===========================================================================
// Raum 4: Das Schlafgemach
// ===========================================================================
const page = (date, lines) => parchment(720, 520, `<text x="40" y="64" font-family="${F.serif}" font-size="30" font-weight="700" fill="#3a3a7a">${esc(date)}</text>
  ${text(lines.map(esc), { x: 40, y: 124, size: 28, font: F.hand, color: '#2a2a5a', lh: 1.35 })}`, '#efe2bc');
const tagebuch = svg(1000, 600, `<rect width="1000" height="600" fill="#3a1e10"/><rect x="20" y="20" width="470" height="560" fill="#efe2bc"/><rect x="510" y="20" width="470" height="560" fill="#efe2bc"/><path d="M500 20 V580" stroke="#5a3a1a" stroke-width="6"/>
  <text x="50" y="80" font-family="${F.serif}" font-size="28" font-weight="700" fill="#3a3a7a">2. März</text>
  ${text(['Gestern Nacht ist mir', 'der Durchbruch gelungen:', 'Der Athanor hält die', 'Hitze nun von selbst.', '', 'Die Melodie für meine Tür', 'verstecke ich hier: die', 'ersten Buchstaben meiner', 'Einträge, Tag für Tag.'].map(esc), { x: 50, y: 130, size: 27, font: F.hand, color: '#2a2a5a', lh: 1.35 })}
  <text x="540" y="80" font-family="${F.serif}" font-size="28" font-weight="700" fill="#3a3a7a">19. März</text>
  ${text(['Alles ist bereit. Morgen', 'beginne ich das Große', 'Werk. Wenn nur dieses', 'Fieber nicht wäre …'].map(esc), { x: 540, y: 130, size: 27, font: F.hand, color: '#2a2a5a', lh: 1.35 })}
  <path d="M490 140 l-14 6 l14 6 l-14 6 l14 6 l-14 6 l14 6 l-14 6 l14 6" stroke="#8a6a3a" stroke-width="2" fill="none"/>
  <text x="250" y="560" font-family="${F.hand}" font-size="20" text-anchor="middle" fill="#8a6a3a">(zwei Seiten sind herausgerissen)</text>`);
const seiteA = page('14. März', ['Heute habe ich zum ersten Mal', 'den Stein in der Hand gehalten.', 'Er ist warm wie ein schlafendes', 'Tier.']);
const seiteB = page('9. März', ['Erst jetzt begreife ich, warum', 'mein alter Lehrer immer sagte:', '„Die Hitze ist der Schlüssel –', 'und zugleich die Gefahr.“']);
const almanach = parchment(820, 600, `
  <text x="410" y="60" font-family="${F.title}" font-size="36" text-anchor="middle" fill="${INK}">Almanach – Sonnenaufgang</text>
  <path d="M120 100 H740 M120 150 H740" stroke="#8a6a3a" stroke-width="2"/>
  <text x="200" y="135" font-family="${F.serif}" font-size="28" fill="${INK}">Tag</text><text x="440" y="135" font-family="${F.serif}" font-size="28" fill="${INK}">Die Sonne geht auf um</text>
  ${[['1. März', '6 Uhr 55'], ['11. März', '6 Uhr 35'], ['21. März', '6 Uhr 15'], ['1. April', '5 Uhr 55'], ['11. April', '5 Uhr 35']].map(([d, t], i) => `<text x="200" y="${205 + i * 70}" font-family="${F.hand}" font-size="32" fill="${INK}">${d}</text><text x="480" y="${205 + i * 70}" font-family="${F.hand}" font-size="32" fill="${INK}">${t}</text>`).join('')}`);
const schranknotiz = note(['Mein Schrank kennt meine Gewohnheit:', '', 'Ich stehe auf, wenn die Sonne aufgeht.', 'Genau zweieinhalb Stunden später', 'beginne ich mit der Arbeit.', '', 'Zu dieser Stunde öffnet er sich.'], { w: 600, size: 28 });
const kalender = svg(300, 380, `<rect width="300" height="380" fill="#f4efe0"/><rect width="300" height="90" fill="#8a1a1a"/><text x="150" y="62" font-family="${F.title}" font-size="44" text-anchor="middle" fill="#fff">MÄRZ</text>
  <text x="150" y="270" font-family="${F.title}" font-size="170" text-anchor="middle" fill="#222">21</text><text x="150" y="340" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#555">Frühlingsanfang</text>
  ${Array.from({ length: 6 }, (_, i) => `<circle cx="${40 + i * 44}" cy="14" r="6" fill="#ccc"/>`).join('')}`);

const schlafgemach = {
  id: 'c5r4',
  title: 'Das Schlafgemach',
  intro: 'Ein Himmelbett, zerwühlt, als wäre jemand in großer Eile aufgestanden. Auf dem Nachttisch steht eine Spieluhr.',
  auftrag: 'Die Tür nach oben verlangt eine Melodie auf dem Glockenspiel und den Turmschlüssel. Das Tagebuch auf dem Lesepult verrät, wo der Meister die Melodie versteckt hat.',
  outro: 'Über eine steile Leiter kletterst du unter die Kuppel des Turms. Gemalte Sterne funkeln über dir – das Planetarium.',
  env: TOWER_ENV({ size: [5.6, 5.6, 2.9], wall: { type: 'wallpaper', base: '#4a2a3a', accent: '#6a3a4a' }, floor: { type: 'parquet', base: '#4a2a16' }, trim: '#2a1608', ambient: 0.15, lights: [{ pos: [-1.0, 2.4, -0.6], color: '#ffc080', intensity: 3.4, dist: 9, shadow: true }, { pos: [1.8, 1.2, 1.8], color: '#ff9a50', intensity: 1.6, dist: 5 }] }),
  items: {
    tagebuchseite_a: { name: 'Tagebuchseite (14. März)', icon: 'tagebuchseite_a', desc: 'Eine herausgerissene Seite.', view: 'seiteA' },
    tagebuchseite_b: { name: 'Tagebuchseite (9. März)', icon: 'tagebuchseite_b', desc: 'Eine herausgerissene Seite.', view: 'seiteB' },
    turmschluessel: { name: 'Turmschlüssel', icon: 'turmschluessel', desc: 'Ein schwerer, alter Schlüssel.' },
  },
  views: {
    tagebuch: { title: 'Tagebuch', svg: tagebuch },
    seiteA: { title: 'Tagebuchseite', svg: seiteA },
    seiteB: { title: 'Tagebuchseite', svg: seiteB },
    almanach: { title: 'Almanach', svg: almanach },
    schranknotiz: { title: 'Notiz am Kleiderschrank', svg: schranknotiz },
    kalender: { title: 'Abreißkalender', svg: kalender },
  },
  locks: {
    melodie: {
      type: 'sequence', mode: 'piano', title: 'Glockenspiel an der Tür', length: 4,
      buttons: ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C', 'D', 'E', 'F', 'G'].map((n) => ({ id: n, label: n })),
      code: ['G', 'E', 'H', 'A'], clues: ['tagebuch', 'seiteA', 'seiteB'],
      solve: gateStep('aufgeschlossen', 'Die Töne hallen nach – im Türrahmen klackt ein Riegel. Das Türschloss darunter will aber noch einen Schlüssel.', 'Die schwere Tür schwingt auf. Ein Sternenhimmel schimmert dir entgegen.'),
    },
    schrank: {
      type: 'clock', title: 'Kleiderschrank – Zifferblatt', wheels: 2,
      alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']],
      code: ['8', '45'], clues: ['schranknotiz', 'almanach', 'kalender'],
      solve: [['give', 'turmschluessel'], ['sound', 'chime'], ['say', 'Das Zifferblatt schlägt dreimal leise. Die Schranktür springt auf – zwischen Mänteln hängt ein schwerer Turmschlüssel. Er sieht aus, als gehöre er zur Tür mit dem Glockenspiel.']],
    },
  },
  objects: [
    gate({ id: 'tuer', name: 'Tür mit Glockenspiel', prop: 'door', at: { wall: 0, x: 0.9 }, p: { style: 'wood', color: '#2a1608' }, lock: 'melodie', item: 'turmschluessel', flag: 'aufgeschlossen',
      useMsg: 'Der Turmschlüssel dreht sich knirschend. Nun fehlt noch die Melodie.', needItemMsg: 'Die Melodie hat den Riegel gelöst, aber das Türschloss braucht noch einen Schlüssel.', exitMsg: 'Die schwere Tür schwingt auf. Ein Sternenhimmel schimmert dir entgegen.' }),
    looker('kalender', 'Abreißkalender', 'paper', { wall: 0, x: -0.2, y: 1.35, z: 0.01 }, 'kalender', { w: 0.3, h: 0.38, svg: kalender }),
    { id: 'bett', name: 'Himmelbett', prop: 'bed', at: { wall: 1, x: 0.3, z: 0.02 }, p: { w: 1.6, len: 2.0, color: '#2a3a6a', curtain: '#6a1a2a' }, rules: [
      { if: '!found_bett', do: [['set', 'found_bett'], ['give', 'tagebuchseite_a'], ['say', 'Unter dem Kopfkissen knistert Papier: eine herausgerissene Tagebuchseite!']] },
      { do: [['say', 'Das Bett ist noch warm. Sonst nichts.']] },
    ] },
    { prop: 'nightstand', at: { wall: 1, x: -1.4, z: 0.25 } },
    { id: 'spieluhr', name: 'Spieluhr', prop: 'musicbox', at: { wall: 1, x: -1.4, y: 0.62, z: 0.3 }, p: { on: 'found_spieluhr' }, rules: [
      { if: '!found_spieluhr', do: [['set', 'found_spieluhr'], ['give', 'tagebuchseite_b'], ['sound', 'chime'], ['say', 'Du ziehst die Spieluhr auf. Die Tänzerin dreht sich – und unten springt ein Fach auf. Darin: eine gefaltete Tagebuchseite.']] },
      { do: [['say', 'Die kleine Tänzerin dreht sich zu einer zarten Melodie.']] },
    ] },
    { id: 'tagebuch', name: 'Tagebuch', prop: 'lectern', at: { wall: 2, x: 1.6, z: 0.3 }, p: { svg: tagebuch }, rules: [{ do: [['view', 'tagebuch']] }] },
    { id: 'kleiderschrank', name: 'Kleiderschrank mit Zifferblatt', prop: 'cabinet', at: { wall: 2, x: -0.6, z: 0.05 }, p: { w: 1.3, h: 2.1, d: 0.55, color: '#3a1e10' }, rules: [
      { if: '!ok:schrank', do: [['view', 'schranknotiz'], ['lock', 'schrank']] },
      { do: [['say', 'Nur Mäntel und ein Hut mit Sternen.']] },
    ] },
    { prop: 'desk', at: { wall: 3, x: 0.8, z: 0.05 }, p: { w: 1.3, d: 0.6, color: '#4a2412' } },
    { id: 'almanach', name: 'Almanach', prop: 'book', at: { wall: 3, x: 0.6, y: 0.78, z: 0.3 }, p: { color: '#2a4a2a' }, rules: [{ do: [['view', 'almanach']] }] },
    { prop: 'candles', at: { wall: 3, x: 1.2, y: 0.78, z: 0.25 }, p: { n: 3 } },
    { prop: 'fireplace', at: { wall: 3, x: -1.3 } },
    { prop: 'window', at: { wall: 0, x: -1.2, y: 1.0 }, p: { w: 0.9, h: 1.3, curtains: '#6a1a2a', night: true } },
    { prop: 'rugwave', at: { floor: true, x: 0, z: 0.4 }, p: { w: 2.2, d: 1.5, color: '#3a2a5a' } },
    { prop: 'cat', at: { wall: 3, x: -1.3, z: 0.75 }, p: { color: '#c08040' } },
  ],
  hints: [
    hint('seen:tagebuch', 'Auf dem Lesepult liegt ein Tagebuch.', 'Der Meister schreibt darin über seine Tür.', 'Klicke auf das Tagebuch.'),
    hint('has:tagebuchseite_a', 'Zwei Seiten fehlen. Wo schläft man mit seinen Geheimnissen?', 'Unter dem Kopfkissen …', 'Klicke auf das Himmelbett.'),
    hint('has:tagebuchseite_b', 'Eine Seite fehlt noch.', 'Die Spieluhr auf dem Nachttisch hat ein Geheimfach.', 'Klicke auf die Spieluhr.'),
    hint('ok:melodie', 'Ordne alle vier Einträge nach dem Datum.', 'Nimm von jedem Eintrag den ersten Buchstaben – das sind Noten.', '2. März (G), 9. März (E), 14. März (H), 19. März (A).'),
    hint('seen:schranknotiz', 'Der Kleiderschrank hat ein Zifferblatt – und eine Notiz.', 'Die Notiz verrät, zu welcher Stunde er sich öffnet.', 'Klicke auf den Kleiderschrank und lies die Notiz.'),
    hint('ok:schrank', 'Zu welcher Stunde beginnt der Meister heute mit der Arbeit?', 'Der Kalender zeigt das Datum, der Almanach auf dem Schreibtisch den Sonnenaufgang.', '21. März: 6:15 Uhr. Plus zweieinhalb Stunden = 8:45 Uhr.'),
    hint('aufgeschlossen', 'Der Turmschlüssel passt in die Tür.', 'Benutze ihn an der Tür.', 'Wähle den Turmschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'tagebuch'], ['click', 'bett'], ['inspect', 'tagebuchseite_a'], ['click', 'spieluhr'], ['inspect', 'tagebuchseite_b'], ['click', 'tuer'], ['code', 'melodie', ['G', 'E', 'H', 'A']], ['click', 'kalender'], ['click', 'almanach'], ['click', 'kleiderschrank'], ['code', 'schrank', ['8', '45']], ['use', 'turmschluessel', 'tuer']],
};

// ===========================================================================
// Raum 5: Das Planetarium
// ===========================================================================
const tierkreis = (() => {
  const cx = 450;
  const cy = 450;
  let g = `<rect width="900" height="900" fill="#0e1430"/>${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 137) % 900}" cy="${(i * 251) % 900}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity="0.5"/>`).join('')}
    <circle cx="${cx}" cy="${cy}" r="420" fill="#1a2450" stroke="#c9a23a" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="170" fill="#0e1430" stroke="#c9a23a" stroke-width="4"/>`;
  ZOD.forEach(([, name, dates, path], i) => {
    const a0 = -Math.PI / 2 + (i / 12) * Math.PI * 2;
    const am = a0 + Math.PI / 12;
    g += `<line x1="${cx + Math.cos(a0) * 170}" y1="${cy + Math.sin(a0) * 170}" x2="${cx + Math.cos(a0) * 420}" y2="${cy + Math.sin(a0) * 420}" stroke="#c9a23a" stroke-width="3"/>`;
    const sx = cx + Math.cos(am) * 340;
    const sy = cy + Math.sin(am) * 340;
    g += at(sx - 32, sy - 32, 64, mark(path, '#f0d890', 8));
    const tx = cx + Math.cos(am) * 255;
    const ty = cy + Math.sin(am) * 255;
    g += `<text x="${tx}" y="${ty - 4}" font-family="${F.serif}" font-size="22" text-anchor="middle" fill="#e8e0c8">${name}</text><text x="${tx}" y="${ty + 20}" font-family="${F.sans}" font-size="15" text-anchor="middle" fill="#a8b0d0">${dates}</text>`;
  });
  g += `<text x="${cx}" y="${cy - 10}" font-family="${F.title}" font-size="30" text-anchor="middle" fill="#c9a23a">Tierkreis</text><text x="${cx}" y="${cy + 26}" font-family="${F.hand}" font-size="22" text-anchor="middle" fill="#a8b0d0">im Lauf des Jahres →</text>
    <path d="M${cx + 120} ${cy - 120} A170 170 0 0 1 ${cx + 150} ${cy - 80}" stroke="#a8b0d0" stroke-width="3" fill="none"/>`;
  return svg(900, 900, g);
})();
const horoskop = note(['Mein Geburtshoroskop', '', 'Geboren am 15. August, um Mitternacht.', '', 'In jener Nacht stand der Mond in dem', 'Zeichen, das im Tierkreis auf das', 'Zeichen der Sonne folgt.', '', 'Mars stand dem Mond genau gegenüber.', '', 'Sonne, Mond und Mars öffnen meine Tür.'], { w: 620, size: 28 });
// Sternbilder, die Ziffern formen: 4, 7, 2
const digitStars = {
  4: [[10, 0], [0, 40], [30, 40], [30, 0], [30, 60]],
  7: [[0, 0], [40, 0], [25, 30], [15, 60]],
  2: [[0, 10], [20, 0], [38, 12], [30, 32], [0, 60], [40, 60]],
};
const digitLines = { 4: [[0, 1], [1, 2], [3, 2], [2, 4]], 7: [[0, 1], [1, 2], [2, 3]], 2: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] };
const himmel = (() => {
  let g = `<defs><radialGradient id="tv" cx="50%" cy="50%" r="50%"><stop offset="0.8" stop-color="#0a0e24"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="800" height="800" fill="#000"/><circle cx="400" cy="400" r="380" fill="url(#tv)"/>`;
  g += Array.from({ length: 90 }, (_, i) => {
    const a = i * 2.39996;
    const r = 360 * Math.sqrt(((i * 53) % 100) / 100);
    return `<circle cx="${400 + Math.cos(a) * r}" cy="${400 + Math.sin(a) * r}" r="${0.8 + (i % 4) * 0.4}" fill="#fff" opacity="${0.25 + (i % 5) * 0.1}"/>`;
  }).join('');
  [[4, 140, 300], [7, 340, 300], [2, 540, 300]].forEach(([d, ox, oy]) => {
    const s = 2.6;
    const pts = digitStars[d].map(([x, y]) => [ox + x * s, oy + y * s]);
    g += digitLines[d].map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#8ab0ff" stroke-width="2" opacity="0.45"/>`).join('');
    g += pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff8e0"/><circle cx="${x}" cy="${y}" r="16" fill="#fff8e0" opacity="0.15"/>`).join('');
  });
  return svg(800, 800, g);
})();
const kistennotiz = note(['Sternenkiste', '', 'Was der Himmel heute Nacht schreibt,', 'öffnet sie. Lies von links nach rechts.', '', 'Das Fernrohr braucht seine Linse –', 'ich habe sie zu den Schriftrollen gelegt.'], { w: 600, size: 28 });

const planetarium = {
  id: 'c5r5',
  title: 'Das Planetarium',
  intro: 'Unter der Kuppel funkeln gemalte Sterne. Ein großes Planetenmodell tickt leise vor sich hin. Die Tür nach oben trägt drei Drehscheiben.',
  auftrag: 'Die letzte Tür nach oben trägt drei Drehscheiben mit Tierkreiszeichen und ein sternförmiges Schlüsselloch. Das Horoskop des Meisters liegt auf seinem Schreibtisch.',
  outro: 'Eine glühend heiße Eisentreppe führt in die Turmspitze. Das Grollen des Athanors ist jetzt ohrenbetäubend.',
  env: TOWER_ENV({ size: [6.0, 6.0, 3.2], ceiling: { type: 'stars', base: '#0e1430' }, particles: 'stars', ambient: 0.14, lights: [{ pos: [0, 2.7, 0], color: '#b0c0ff', intensity: 2.6, dist: 10, shadow: true }, { pos: [-2.2, 1.6, -1.8], color: '#ffc080', intensity: 1.8, dist: 6 }] }),
  items: {
    linse: { name: 'Linse', icon: 'linse', desc: 'Eine geschliffene Glaslinse in Messingfassung.' },
    sternschluessel: { name: 'Sternschlüssel', icon: 'sternschluessel', desc: 'Ein goldener Schlüssel mit einem Stern als Griff.' },
  },
  views: {
    tierkreis: { title: 'Tierkreis', svg: tierkreis },
    horoskop: { title: 'Geburtshoroskop', svg: horoskop },
    himmel: { title: 'Blick durch das Fernrohr', svg: himmel },
    kistennotiz: { title: 'Zettel auf der Sternenkiste', svg: kistennotiz },
  },
  locks: {
    drehscheiben: {
      type: 'dial', title: 'Tür mit drei Drehscheiben', wheels: 3,
      alphabet: ZOD.map(([id, label], i) => ({ id, label, svg: zodSym(i, '#2a1a0a') })),
      wheelLabels: ['Sonne', 'Mond', 'Mars'],
      code: ['loewe', 'jungfrau', 'fische'], clues: ['horoskop', 'tierkreis'],
      solve: gateStep('stern_drin', 'Die drei Scheiben rasten mit einem satten Klicken ein. Jetzt fehlt nur noch etwas für das sternförmige Schlüsselloch.', 'Die Tür öffnet sich. Hitze schlägt dir entgegen – du bist ganz oben angekommen.'),
    },
    sternenkiste: { type: 'dial', title: 'Sternenkiste', wheels: 3, alphabet: DIGITS, code: '472', clues: ['kistennotiz', 'himmel'],
      solve: [['give', 'sternschluessel'], ['sound', 'unlock'], ['say', 'Der Deckel springt auf. Auf blauem Samt liegt ein goldener Sternschlüssel – sein Griff hat dieselbe Form wie das Schlüsselloch der Tür.']] },
  },
  objects: [
    gate({ id: 'tuer', name: 'Tür mit Drehscheiben', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', deco: 'letters', color: '#1a1a3a' }, lock: 'drehscheiben', item: 'sternschluessel', flag: 'stern_drin',
      useMsg: 'Der Sternschlüssel passt. Nun fehlen noch die drei Drehscheiben.', needItemMsg: 'Die Drehscheiben sind richtig eingestellt, aber das Schlüsselloch in Sternform ist noch leer.', exitMsg: 'Die Tür öffnet sich. Hitze schlägt dir entgegen – du bist ganz oben angekommen.' }),
    { id: 'tierkreis', name: 'Tierkreistafel', prop: 'panel', at: { wall: 1, x: 0.2, y: 0.9 }, p: { w: 1.3, h: 1.3, art: 'tierkreis', frame: 'gold' }, rules: [{ do: [['view', 'tierkreis']] }] },
    { prop: 'orrery', at: { floor: true, x: 0.5, z: -0.3 } },
    { id: 'fernrohr', name: 'Fernrohr', prop: 'telescope', at: { wall: 3, x: 0.9, z: 0.8 }, p: { lens: 'linse_drin' }, rules: [
      { use: 'linse', do: [['take', 'linse'], ['set', 'linse_drin'], ['sound', 'click'], ['say', 'Die Linse rastet in die Fassung ein.']] },
      { if: 'linse_drin', do: [['view', 'himmel']] },
      { do: [['say', 'Du schaust hindurch – alles verschwommen. Vorne fehlt die Linse.']] },
    ] },
    { prop: 'window', at: { wall: 3, x: 0.9, y: 1.4 }, p: { w: 1.0, h: 1.2, night: true, round: true } },
    locked('sternenkiste', 'Sternenkiste', 'chest', { wall: 2, x: 1.4, y: 0.4, z: 0.3 }, 'sternenkiste', 'Die Kiste ist leer.', { color: '#1a2a5a', open: 'ok:sternenkiste' }, { preView: 'kistennotiz' }),
    { prop: 'crate', at: { wall: 2, x: 1.4, z: 0.3 }, p: { s: 0.4, color: '#3a2a1a' } },
    { id: 'horoskop', name: 'Horoskop', prop: 'desk', at: { wall: 2, x: -1.2, z: 0.05 }, p: { w: 1.3, d: 0.6, color: '#2a1a10' }, rules: [{ do: [['view', 'horoskop']] }] },
    { prop: 'paper', at: { wall: 2, x: -1.2, y: 0.79, z: 0.3 }, p: { w: 0.3, h: 0.22, flat: true, svg: horoskop } },
    search('rollen', 'Schriftrollen', 'basket', { wall: 1, x: -1.8, y: 0.45, z: 0.3 }, 'linse', 'Zwischen den Sternkarten-Rollen klirrt etwas: die Linse des Fernrohrs!', 'Nur alte Sternkarten.', {}),
    { prop: 'crate', at: { wall: 1, x: -1.8, z: 0.3 }, p: { s: 0.45, color: '#4a2a1a' } },
    { prop: 'globe', at: { wall: 1, x: 1.9, z: 0.5 } },
    { prop: 'crystalball', at: { wall: 2, x: -0.8, y: 0.78, z: 0.3 }, p: { color: '#7a6aff' } },
    { prop: 'hourglass', at: { wall: 2, x: -1.6, y: 0.78, z: 0.3 } },
    { prop: 'owl', at: { wall: 0, x: -2.2, y: 2.2, z: 0.2 } },
    { prop: 'candles', at: { wall: 0, x: 1.8, z: 0.3 }, p: { n: 3 } },
    { prop: 'rugwave', at: { floor: true, x: 0, z: 1.0 }, p: { w: 2.0, d: 1.4, color: '#1a2a5a' } },
  ],
  hints: [
    hint('seen:horoskop', 'Auf dem Schreibtisch liegt das Horoskop des Meisters.', 'Es erklärt die Drehscheiben.', 'Klicke auf den Schreibtisch.'),
    hint('ok:drehscheiben', 'Sonne, Mond, Mars – alle drei aus dem Geburtstag.', 'Der 15. August gehört zum Löwen. Der Mond: ein Zeichen weiter. Mars: gegenüber vom Mond.', 'Sonne: Löwe, Mond: Jungfrau, Mars: Fische.'),
    hint('seen:kistennotiz', 'Die Sternenkiste trägt einen Zettel.', 'Er verrät, wo die Zahl für die Kiste steht.', 'Klicke auf die Sternenkiste und lies den Zettel.'),
    hint('has:linse|linse_drin', 'Dem Fernrohr fehlt die Linse.', 'Sie liegt bei den Schriftrollen.', 'Klicke auf den Korb mit den Schriftrollen.'),
    hint('linse_drin', 'Die Linse gehört ins Fernrohr.', 'Benutze sie am Fernrohr.', 'Wähle die Linse und klicke auf das Fernrohr.'),
    hint('ok:sternenkiste', 'Schau durch das Fernrohr.', 'Die Sterne formen drei Ziffern.', '4 – 7 – 2.'),
    hint('stern_drin', 'Der Sternschlüssel gehört in die Tür.', 'Benutze ihn an der Tür.', 'Wähle den Sternschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'horoskop'], ['click', 'tierkreis'], ['click', 'tuer'], ['code', 'drehscheiben', ['loewe', 'jungfrau', 'fische']], ['click', 'sternenkiste'], ['click', 'rollen'], ['use', 'linse', 'fernrohr'], ['click', 'fernrohr'], ['click', 'sternenkiste'], ['code', 'sternenkiste', '472'], ['use', 'sternschluessel', 'tuer']],
};

// ===========================================================================
// Raum 6: Die Turmspitze
// ===========================================================================
// Rohrplan: Tank links, Athanor rechts. Ventile 1–8.
const PIPES = [
  { v: [1], pts: [[90, 100], [330, 100], [330, 40], [440, 40]], end: 'Regenrinne', ex: 450, ey: 46 },
  { v: [2, 3], pts: [[90, 180], [420, 180], [420, 300], [700, 300], [700, 150], [800, 150]] },
  { v: [4], pts: [[90, 260], [300, 260], [300, 540], [470, 540]], end: 'Kühlbecken', ex: 480, ey: 546 },
  { v: [5], pts: [[90, 340], [260, 340], [260, 40]], end: 'Gewölbe', ex: 200, ey: 30 },
  { v: [6, 7], pts: [[90, 420], [560, 420], [560, 200], [760, 200], [760, 400], [800, 400]] },
  { v: [8], pts: [[90, 490], [640, 490], [640, 560]], end: 'Brunnen', ex: 655, ey: 564 },
];
const VALVE_POS = { 1: [200, 100], 2: [200, 180], 3: [520, 300], 4: [200, 260], 5: [200, 340], 6: [200, 420], 7: [560, 300 + 20], 8: [200, 490] };
VALVE_POS[7] = [560, 365];
const rohrplan = (() => {
  let g = `<rect width="900" height="600" fill="#1a2a3a"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 30} 0 V600" stroke="#2a3a4a" stroke-width="1"/>`).join('')}${Array.from({ length: 20 }, (_, i) => `<path d="M0 ${i * 30} H900" stroke="#2a3a4a" stroke-width="1"/>`).join('')}`;
  g += `<rect x="30" y="70" width="60" height="450" rx="10" fill="#3a5a7a" stroke="#d8e4f0" stroke-width="4"/><text x="60" y="300" font-family="${F.sans}" font-size="20" fill="#d8e4f0" text-anchor="middle" transform="rotate(-90 60 300)">KÜHLWASSER</text>`;
  g += `<path d="M800 110 H880 V440 H800 Z" fill="#7a3a2a" stroke="#d8e4f0" stroke-width="4"/><text x="840" y="290" font-family="${F.sans}" font-size="20" fill="#d8e4f0" text-anchor="middle" transform="rotate(-90 840 290)">ATHANOR</text>`;
  for (const p of PIPES) {
    g += `<polyline points="${p.pts.map((q) => q.join(',')).join(' ')}" fill="none" stroke="#d8e4f0" stroke-width="7" stroke-linejoin="round"/>`;
    if (p.end) g += `<text x="${p.ex}" y="${p.ey}" font-family="${F.sans}" font-size="20" fill="#f0c860">${p.end}</text>`;
  }
  for (const [n, [x, y]] of Object.entries(VALVE_POS)) {
    g += `<circle cx="${x}" cy="${y}" r="20" fill="#1a2a3a" stroke="#f0c860" stroke-width="4"/><path d="M${x - 12} ${y - 10} L${x + 12} ${y + 10} M${x - 12} ${y + 10} L${x + 12} ${y - 10}" stroke="#f0c860" stroke-width="3"/><text x="${n === '7' ? x + 36 : x}" y="${n === '7' ? y + 7 : y - 28}" font-family="${F.sans}" font-size="20" font-weight="700" text-anchor="middle" fill="#fff">${n}</text>`;
  }
  g += `<text x="450" y="590" font-family="${F.mono}" font-size="16" text-anchor="middle" fill="#8aa0b8">Rohrplan Turmspitze – Leitungen kreuzen sich ohne Verbindung</text>`;
  return svg(900, 600, g);
})();
const meisternotiz = note(['NOTFALL!', '', 'Wenn der Athanor zu heiß wird:', '', '1. Kühlwasser NUR in den Athanor leiten.', '   Jedes andere offene Ventil raubt', '   den Druck – dann kommt oben nichts an.', '', '2. Das Sicherheitsventil mit genau so viel', '   Gewicht beschweren, wie das Manometer', '   als Grenze zeigt. Nicht mehr, nicht weniger.'], { w: 640, size: 26 });
const manometer = svg(600, 600, `<rect width="600" height="600" fill="#2a1a10"/><circle cx="300" cy="300" r="250" fill="#efe6cc" stroke="#b08a30" stroke-width="20"/>
  ${Array.from({ length: 31 }, (_, i) => {
    const a = (-225 + i * 9) * (Math.PI / 180);
    const r1 = i % 5 === 0 ? 190 : 210;
    return `<line x1="${300 + Math.cos(a) * r1}" y1="${300 + Math.sin(a) * r1}" x2="${300 + Math.cos(a) * 230}" y2="${300 + Math.sin(a) * 230}" stroke="#222" stroke-width="${i % 5 === 0 ? 5 : 2}"/>${i % 5 === 0 ? `<text x="${300 + Math.cos(a) * 160}" y="${300 + Math.sin(a) * 160 + 10}" font-family="${F.serif}" font-size="28" text-anchor="middle" fill="#222">${i}</text>` : ''}`;
  }).join('')}
  ${(() => { const a = (-225 + 21 * 9) * (Math.PI / 180); return `<line x1="${300 + Math.cos(a) * 180}" y1="${300 + Math.sin(a) * 180}" x2="${300 + Math.cos(a) * 240}" y2="${300 + Math.sin(a) * 240}" stroke="#c01010" stroke-width="10"/>`; })()}
  ${(() => { const a = (-225 + 27 * 9) * (Math.PI / 180); return `<line x1="300" y1="300" x2="${300 + Math.cos(a) * 200}" y2="${300 + Math.sin(a) * 200}" stroke="#111" stroke-width="8" stroke-linecap="round"/>`; })()}
  <circle cx="300" cy="300" r="18" fill="#b08a30"/><text x="300" y="420" font-family="${F.serif}" font-size="28" text-anchor="middle" fill="#c01010">Grenze</text><text x="300" y="460" font-family="${F.sans}" font-size="22" text-anchor="middle" fill="#555">Unzen</text>`);
const FINAL = 'Ein tiefes Seufzen geht durch den Turm. Der Athanor verstummt, die Glut wird sanft und golden. Unter der Glaskuppel klopft etwas Winziges gegen das Glas – du hebst sie an, und ein daumengroßer Mann in Sternenmantel springt dir in die Hand: dein Meister!';
const VENT_CODE = '01100110';

const turmspitze = {
  id: 'c5r6',
  title: 'Die Turmspitze',
  intro: 'Glühende Hitze. In der Mitte des Raums brodelt der Athanor, der große Ofen, seine Glaskuppel beschlagen. Überall zischen Rohre.',
  auftrag: 'Kühle den Athanor ab, bevor der Turm in Flammen aufgeht: Leite Kühlwasser hinein und beschwere das Sicherheitsventil richtig. Der Meister hat eine Notfallanweisung an die Wand gehängt.',
  outro: 'Der Turm ist gerettet – und mit ihm dein Meister, wenn auch ein ganzes Stück kleiner als sonst.',
  env: TOWER_ENV({ size: [6.2, 6.0, 3.3], ceiling: { type: 'dome', base: '#3a2a20' }, ambient: 0.14, lights: [{ pos: [0, 2.8, -0.4], color: '#ffa060', intensity: 3.8, dist: 10, shadow: true }, { pos: [2.4, 1.8, 2.0], color: '#ffd0a0', intensity: 1.2, dist: 6 }] }),
  items: {
    handschuh: { name: 'Lederhandschuh', icon: 'handschuh', desc: 'Ein dicker, hitzefester Handschuh.' },
    gew4: { name: 'Gewicht (4 Unzen)', icon: 'gew4', desc: 'Ein kleines Eisengewicht. Eingeprägt: 4.' },
    gew7: { name: 'Gewicht (7 Unzen)', icon: 'gew7', desc: 'Ein Messinggewicht. Eingeprägt: 7.' },
    gew10: { name: 'Gewicht (10 Unzen)', icon: 'gew10', desc: 'Ein Eisengewicht, noch warm. Eingeprägt: 10.' },
    gew15: { name: 'Gewicht (15 Unzen)', icon: 'gew15', desc: 'Ein schweres Bleigewicht. Eingeprägt: 15.' },
  },
  views: {
    rohrplan: { title: 'Rohrplan', svg: rohrplan },
    meisternotiz: { title: 'Notfallanweisung', svg: meisternotiz },
    manometer: { title: 'Manometer', svg: manometer },
  },
  locks: {
    ventile: {
      type: 'switches', title: 'Ventilhebel 1–8', rows: 2, cols: 4, look: 'lever',
      cells: ['1', '2', '3', '4', '5', '6', '7', '8'], code: VENT_CODE, clues: ['rohrplan', 'meisternotiz'],
      hint: 'Hebel oben = Ventil offen. Öffne genau die richtigen Ventile.',
      solve: gateStep('ok:waage', 'Wasser rauscht durch die Rohre, der Athanor zischt – doch der Druck reicht noch nicht ganz. Das Sicherheitsventil braucht Gewicht.', FINAL, 'success'),
    },
    waage: {
      type: 'subset', title: 'Sicherheitsventil – Gegengewicht', target: 21,
      weights: [{ item: 'gew4', value: 4 }, { item: 'gew7', value: 7 }, { item: 'gew10', value: 10 }, { item: 'gew15', value: 15 }],
      code: ['gew4', 'gew7', 'gew10'], needItems: ['gew4', 'gew7', 'gew10'], clues: ['meisternotiz', 'manometer'],
      solve: [['take', 'gew4'], ['take', 'gew7'], ['take', 'gew10'], ...gateStep('ok:ventile', 'Das Sicherheitsventil senkt sich und hält – der Druck stimmt! Jetzt muss nur noch das Kühlwasser den Weg in den Athanor finden.', FINAL, 'success')],
    },
  },
  objects: [
    { id: 'athanor', name: 'Athanor', prop: 'athanor', at: { wall: 0, x: 0, z: 1.1 }, p: { calm: 'ok:ventile&ok:waage', color: '#60ff90' }, rules: [
      { if: 'ok:ventile&ok:waage', do: EXIT_FX(FINAL, 'success') },
      { do: [['say', 'Der Ofen glüht bedrohlich, die Kuppel bebt. Unter dem beschlagenen Glas bewegt sich etwas Winziges … Du musst ihn abkühlen!']] },
    ] },
    looker('rohrplan', 'Rohrplan', 'panel', { wall: 1, x: 0.2, y: 1.0 }, 'rohrplan', { w: 1.5, h: 1.0, art: 'rohrplan', frame: 'wood' }),
    { id: 'hebel', name: 'Ventilhebel', prop: 'valvepanel', at: { wall: 1, x: -1.9, y: 0.6 }, rules: [{ if: '!ok:ventile', do: [['lock', 'ventile']] }, { do: [['say', 'Die richtigen Ventile sind offen.']] }] },
    { prop: 'pipes', at: { wall: 1, x: -1.0, y: 2.4 }, p: { len: 4.0 } },
    { prop: 'pipes', at: { wall: 0, x: -2.4, y: 0.2 }, p: { len: 2.8, vertical: true } },
    pickup('notfall', 'Notfallanweisung', 'paper', { wall: 0, x: -1.6, y: 1.4, z: 0.01 }, 'meisternotiz_item', 'Eine Notfallanweisung des Meisters – du steckst sie ein.', { w: 0.32, h: 0.4, svg: meisternotiz }),
    looker('manometer', 'Manometer', 'gauge', { wall: 0, x: 1.6, y: 1.5 }, 'manometer', { art: 'manometer' }),
    { id: 'ventil', name: 'Sicherheitsventil', prop: 'box', at: { wall: 0, x: 1.6, y: 0.4, z: 0.25 }, p: { w: 0.6, h: 0.7, d: 0.4, color: '#5a5f68' }, rules: [{ if: '!ok:waage', do: [['lock', 'waage']] }, { do: [['say', 'Das Ventil hält den Druck.']] }] },
    { prop: 'steam', at: { wall: 0, x: 1.6, y: 1.15, z: 0.3 } },
    pickup('gewicht4', 'Kleines Gewicht', 'box', { wall: 3, x: 1.2, y: 0.8, z: 0.3 }, 'gew4', 'Ein kleines Eisengewicht mit einer 4.', { w: 0.1, h: 0.12, d: 0.1, color: '#7a7f88' }),
    { prop: 'table', at: { wall: 3, x: 1.0, z: 0.35 }, p: { w: 1.4, d: 0.7, h: 0.8, color: '#3a2414' } },
    { prop: 'crystalball', at: { wall: 3, x: 0.6, y: 0.8, z: 0.35 }, p: { color: '#ff9a5a' } },
    search('truhe', 'Truhe', 'chest', { wall: 3, x: -1.2, y: 0.0, z: 0.3 }, 'gew7', 'In der Truhe, zwischen Sternkarten: ein Messinggewicht mit einer 7.', 'Nur noch Sternkarten.', { color: '#4a2a14', open: 'found_truhe' }),
    pickup('handschuh', 'Lederhandschuh', 'box', { wall: 2, x: -1.6, y: 1.3, z: 0.03 }, 'handschuh', 'Du nimmst den dicken Lederhandschuh vom Haken.', { w: 0.2, h: 0.28, d: 0.06, color: '#8a5a30' }),
    useOn('glut', 'Glutbecken', 'brazier', { wall: 2, x: 0.4, z: 0.4 }, 'handschuh', [['give', 'gew10'], ['sound', 'fire'], ['say', 'Mit dem Handschuh greifst du in die Glut und ziehst ein heißes Eisengewicht heraus – eine 10.']], 'Ein Becken voll glühender Kohlen. Darin liegt etwas Eckiges aus Metall – viel zu heiß zum Anfassen.', {}, { after: [['say', 'Nur noch Glut.']] }),
    pickup('gewicht15', 'Schweres Gewicht', 'box', { wall: 2, x: 1.7, y: 0.75, z: 0.25 }, 'gew15', 'Ein schweres Bleigewicht mit einer 15.', { w: 0.14, h: 0.16, d: 0.14, color: '#4a4a52' }),
    { prop: 'crate', at: { wall: 2, x: 1.7, z: 0.3 }, p: { s: 0.75 } },
    { prop: 'skywindow', at: { wall: 2, x: -0.4, y: 1.5 }, p: { w: 1.0, h: 1.0, round: true, sunset: true } },
    { prop: 'hourglass', at: { wall: 3, x: 1.5, y: 0.8, z: 0.4 } },
    { prop: 'owl', at: { wall: 1, x: 1.8, y: 2.0, z: 0.2 } },
    { prop: 'books', at: { wall: 3, x: -0.2, y: 0.0, z: 0.3 } },
  ],
  hints: [
    hint('has:meisternotiz_item', 'Der Meister hat eine Notfallanweisung hinterlassen.', 'Sie hängt an der Wand links vom Athanor.', 'Klicke auf die Notfallanweisung.'),
    hint('ok:ventile', 'Verfolge auf dem Rohrplan jede Leitung vom Tank aus.', 'Kreuzungen sind keine Verbindungen – die Leitungen laufen geradeaus weiter.', 'Nur die Ventile 2, 3, 6 und 7 führen in den Athanor. Oben: 2 und 3, unten: 6 und 7.'),
    hint('has:gew4&has:gew7|ok:waage', 'Für das Sicherheitsventil brauchst du Gewichte. Sie liegen überall im Raum.', 'Eins liegt auf dem Tisch, eins in der Truhe, eins auf der Kiste – und eins in der Glut.', 'Nimm das kleine Gewicht vom Tisch und klicke auf die Truhe.'),
    hint('has:gew10|ok:waage', 'In der Glut liegt ein Gewicht.', 'Der Lederhandschuh hängt an der Wand.', 'Benutze den Handschuh am Glutbecken.'),
    hint('ok:waage', 'Wie viel Gewicht braucht das Ventil?', 'Das Manometer zeigt die Grenze mit einem roten Strich.', '21 Unzen: 4 + 7 + 10.'),
  ],
  solution: [['click', 'notfall'], ['inspect', 'meisternotiz_item'], ['click', 'rohrplan'], ['click', 'hebel'], ['code', 'ventile', VENT_CODE], ['click', 'manometer'], ['click', 'gewicht4'], ['click', 'truhe'], ['click', 'handschuh'], ['use', 'handschuh', 'glut'], ['click', 'gewicht15'], ['click', 'ventil'], ['code', 'waage', ['gew4', 'gew7', 'gew10']]],
};
turmspitze.items.meisternotiz_item = { name: 'Notfallanweisung', icon: 'meisternotiz_item', desc: 'Die Notfallanweisung des Meisters.', view: 'meisternotiz' };
addIcons({ meisternotiz_item: ico.note('#f4ead0', '#8a1a1a') });

export default {
  id: 'c5',
  title: 'Der Turm des Alchemisten',
  subtitle: 'Kapitel V',
  theme: 'tower',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="tw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0e2a"/><stop offset="1" stop-color="#5a2a3a"/></linearGradient></defs><rect width="400" height="170" fill="url(#tw1)"/>
    ${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 67) % 400}" cy="${(i * 41) % 110}" r="0.9" fill="#fff"/>`).join('')}<circle cx="90" cy="40" r="14" fill="#f4ecc8"/>
    <path d="M170 170 V60 L200 20 L230 60 V170 Z" fill="#120a10"/><rect x="190" y="80" width="20" height="26" rx="10" fill="#ffb040"/><rect x="194" y="130" width="12" height="16" rx="6" fill="#ff9020" opacity="0.8"/>
    <circle cx="200" cy="40" r="6" fill="#60ff90"/><path d="M200 30 Q214 10 206 0" stroke="#60ff90" stroke-width="2" fill="none" opacity="0.6"/>
    <path d="M0 150 Q100 135 200 150 T400 148 V170 H0 Z" fill="#0a060a"/></svg>`,
  prolog: [
    'Ein Turm am Rand des Moores, im Jahr 1612.',
    'Seit drei Jahren bist du Lehrling bei Meister Aurelius, dem Alchemisten. Heute Nacht hat dich ein Grollen geweckt: Der Athanor, sein großer Ofen ganz oben im Turm, läuft heiß.',
    'Der Meister antwortet nicht auf dein Rufen. Die Türen zwischen den Stockwerken hat er mit seinen eigenen Rätseln gesichert – wie immer.',
    'Du musst hinauf, bevor der Turm in Flammen aufgeht – doch schon die Tür des Kräuterkellers, in dem du schläfst, ist verriegelt.',
  ],
  epilog: 'Meister Aurelius sitzt auf deiner Schulter und schimpft, während die Wirkung seines Schrumpftranks langsam nachlässt. „Ein winziger Fehler in der Rezeptur“, murmelt er. „Aber du, mein Lehrling – du hast heute Nacht mehr gelernt als in drei Jahren.“ Draußen geht über dem Moor die Sonne auf, um genau 6 Uhr 15.',
  rooms: [keller, labor, bibliothek, schlafgemach, planetarium, turmspitze],
};
