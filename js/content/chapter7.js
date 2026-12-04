// Kapitel VII – Der Dschungeltempel
import { F, svg, text, esc, I } from './art.js';
import { note, addIcons, ico, pickup, search, looker, locked, useOn, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const JUNGLE_ENV = (extra = {}) => ({
  size: [6.0, 6.0, 3.2],
  wall: { type: 'sandstone', base: '#6a6a4a', accent: '#4a5034' },
  floor: { type: 'stonefloor', base: '#4a4a36' },
  ceiling: { type: 'plaster', base: '#3a3a2a' },
  fog: '#0a0e06',
  ambient: 0.18,
  exposure: 1.0,
  particles: 'dust',
  rough: 0.2,
  ...extra,
});
const INK = '#2a2214';

// ---------- Glyphen (Tempelzeichen) ----------
const st = (c, w = 6) => `stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const G = {
  jaguar: (c) => `<path d="M22 30 L30 14 L40 26 H60 L70 14 L78 30 Q86 56 70 76 Q50 90 30 76 Q14 56 22 30 Z" ${st(c)}/><circle cx="38" cy="46" r="5" fill="${c}"/><circle cx="62" cy="46" r="5" fill="${c}"/><path d="M44 62 L50 68 L56 62" ${st(c)}/><circle cx="30" cy="66" r="2.5" fill="${c}"/><circle cx="70" cy="66" r="2.5" fill="${c}"/>`,
  schlange: (c) => `<path d="M14 80 Q30 60 48 76 Q66 92 76 68 Q84 48 64 44 Q44 40 50 24 Q56 12 74 14" ${st(c)}/><circle cx="74" cy="14" r="6" fill="${c}"/><path d="M80 14 L90 10 M80 14 L90 18" ${st(c, 3)}/>`,
  adler: (c) => `<path d="M50 30 Q30 10 8 26 Q26 30 34 44 Q40 58 50 62 Q60 58 66 44 Q74 30 92 26 Q70 10 50 30 Z" ${st(c)}/><path d="M50 62 L42 86 M50 62 L58 86 M50 62 V88" ${st(c)}/><circle cx="50" cy="36" r="4" fill="${c}"/>`,
  affe: (c) => `<circle cx="50" cy="50" r="26" ${st(c)}/><circle cx="20" cy="46" r="10" ${st(c)}/><circle cx="80" cy="46" r="10" ${st(c)}/><circle cx="41" cy="44" r="4" fill="${c}"/><circle cx="59" cy="44" r="4" fill="${c}"/><path d="M38 62 Q50 72 62 62" ${st(c)}/>`,
  regen: (c) => `<path d="M14 40 Q14 18 36 20 Q44 6 62 14 Q86 12 86 36 Q86 44 76 44 H22 Q14 44 14 40 Z" ${st(c)}/>${[28, 46, 64].map((x) => `<path d="M${x} 56 L${x - 6} 72 M${x + 6} 66 L${x} 82" ${st(c)}/>`).join('')}`,
  mais: (c) => `<path d="M50 10 Q70 30 66 64 Q60 84 50 88 Q40 84 34 64 Q30 30 50 10 Z" ${st(c)}/><path d="M38 34 H62 M36 46 H64 M36 58 H64 M40 70 H60 M50 14 V86" ${st(c, 3)}/><path d="M34 64 Q16 60 14 86 M66 64 Q84 60 86 86" ${st(c)}/>`,
  feuer: (c) => `<path d="M50 90 Q20 86 24 58 Q28 40 42 30 Q40 46 50 50 Q48 28 64 10 Q62 34 74 46 Q86 62 76 80 Q68 90 50 90 Z" ${st(c)}/>`,
  stein: (c) => `<path d="M14 80 L24 40 L48 22 L76 30 L88 64 L72 84 Z" ${st(c)}/><path d="M24 40 L50 50 L76 30 M50 50 L58 84" ${st(c, 3)}/>`,
  wind: (c) => `<path d="M14 40 H62 Q78 40 78 28 Q78 16 66 16 Q56 16 56 26 M14 58 H72 Q88 58 88 72 Q88 86 74 86 Q64 86 64 76 M14 76 H44" ${st(c)}/>`,
  blume: (c) => `<circle cx="50" cy="42" r="9" fill="${c}"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="22" rx="9" ry="14" ${st(c, 4)} transform="rotate(${a} 50 42)"/>`).join('')}<path d="M50 56 V90 M50 76 Q36 70 30 76" ${st(c)}/>`,
  frosch: (c) => `<path d="M20 64 Q20 36 50 36 Q80 36 80 64 Q80 78 50 78 Q20 78 20 64 Z" ${st(c)}/><circle cx="34" cy="32" r="8" ${st(c)}/><circle cx="66" cy="32" r="8" ${st(c)}/><path d="M20 70 L8 86 M80 70 L92 86 M36 60 Q50 68 64 60" ${st(c)}/>`,
  fliege: (c) => `<ellipse cx="50" cy="58" rx="10" ry="20" ${st(c)}/><circle cx="50" cy="32" r="8" ${st(c)}/><path d="M42 50 Q18 30 14 48 Q22 62 42 58 M58 50 Q82 30 86 48 Q78 62 58 58" ${st(c)}/>`,
  fisch: (c) => `<path d="M12 50 Q36 22 66 40 L88 26 V74 L66 60 Q36 78 12 50 Z" ${st(c)}/><circle cx="30" cy="46" r="4" fill="${c}"/>`,
  sonne: (c) => `<circle cx="50" cy="50" r="18" ${st(c)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M50 22 V8" ${st(c)} transform="rotate(${i * 45} 50 50)"/>`).join('')}`,
};
const NAMES = { jaguar: 'Jaguar', schlange: 'Schlange', adler: 'Adler', affe: 'Affe', regen: 'Regen', mais: 'Mais', feuer: 'Feuer', stein: 'Stein', wind: 'Wind', blume: 'Blume', frosch: 'Frosch', fliege: 'Fliege', fisch: 'Fisch', sonne: 'Sonne' };
const gl = (k, c = INK) => svg(100, 100, G[k](c));
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${inner}</g>`;
const stoneBg = (w, h, inner, base = '#8a8466') => svg(w, h, `<defs><filter id="rk"><feTurbulence baseFrequency="0.035" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.2 0 0 0 0 0.2 0 0 0 0 0.12 0 0 0 0.5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><rect width="${w}" height="${h}" rx="18" fill="${base}"/><rect width="${w}" height="${h}" rx="18" fill="#000" filter="url(#rk)"/>${inner}`);
const glyphSym = (k) => ({ id: k, label: NAMES[k], svg: gl(k, '#2a2214') });

addIcons({
  machete: I(`<path d="M10 52 L18 44" stroke="#5a3a1a" stroke-width="8" stroke-linecap="round"/><path d="M18 44 L52 10 Q58 8 56 16 L24 50 Z" fill="#c8ccd4" stroke="#555" stroke-width="2"/>`),
  mango: I(`<path d="M32 12 Q54 16 52 40 Q48 58 30 56 Q12 52 14 32 Q16 14 32 12 Z" fill="#f0a020" stroke="#8a5a10" stroke-width="2"/><path d="M32 12 Q36 6 42 6" stroke="#4a6a2a" stroke-width="3" fill="none"/>`),
  jaguarstein: I(`<path d="M14 18 L22 8 L28 16 H36 L42 8 L50 18 Q56 40 46 52 Q32 60 18 52 Q8 40 14 18 Z" fill="#3a8a5a" stroke="#1a3a2a" stroke-width="2"/><circle cx="24" cy="30" r="3" fill="#ff0"/><circle cx="40" cy="30" r="3" fill="#ff0"/>`),
  tafelstueck: I(`<path d="M8 14 H52 L56 40 L40 36 L30 54 L10 50 Z" fill="#9a9070" stroke="#4a4430" stroke-width="2"/><path d="M16 22 Q30 30 44 22" stroke="#2a2214" stroke-width="3" fill="none"/>`),
  fackel: I(`<path d="M30 58 L36 24" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/><path d="M30 26 H42 L40 18 H32 Z" fill="#4a3a2a"/>`),
  fackel_an: I(`<path d="M30 58 L36 24" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/><path d="M30 26 H42 L40 18 H32 Z" fill="#4a3a2a"/><path d="M36 4 Q46 12 38 20 Q30 14 36 4 Z" fill="#ffa020"/>`),
  feuerstein: I(`<path d="M14 40 L22 18 L40 14 L52 30 L44 50 L22 52 Z" fill="#5a5a60" stroke="#222" stroke-width="2"/><path d="M44 14 L50 8 M48 20 L56 16" stroke="#ffb020" stroke-width="2"/>`),
  hebelstange: ico.rod('#6a6a6a'),
  jadeschluessel: ico.key('#3ac080'),
  ...Object.fromEntries([3, 6, 9, 14].map((n) => ['bohnen' + n, I(`<path d="M14 24 Q32 10 50 24 L48 54 Q32 60 16 54 Z" fill="#b08a5a" stroke="#5a3a1a" stroke-width="2"/><path d="M18 24 Q32 32 46 24" stroke="#5a3a1a" stroke-width="2" fill="none"/><text x="32" y="48" font-family="${F.serif}" font-size="16" font-weight="700" text-anchor="middle" fill="#2a1a0a">${n}</text>`)])),
  sonnenscheibe: I(`<circle cx="32" cy="32" r="22" fill="#e8b830" stroke="#8a6a10" stroke-width="3"/><circle cx="32" cy="32" r="12" fill="none" stroke="#8a6a10" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path d="M32 12 V6" stroke="#8a6a10" stroke-width="3" transform="rotate(${i * 45} 32 32)"/>`).join('')}`),
  stab: ico.rod('#8a6a3a'),
  spiegelscherbe: I(`<path d="M18 12 L48 16 L44 50 L14 44 Z" fill="#dfe8f0" stroke="#7a8a9a" stroke-width="2"/><path d="M24 20 L36 22" stroke="#fff" stroke-width="3"/>`),
  seil: ico.tool('rope'),
  haken: ico.tool('hook'),
  wurfhaken: I(`<ellipse cx="24" cy="40" rx="14" ry="10" fill="none" stroke="#b09060" stroke-width="5"/><path d="M38 40 L50 20 M50 20 L44 12 M50 20 L58 14" stroke="#888" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  floete: I(`<path d="M10 54 L54 10" stroke="#a07040" stroke-width="8" stroke-linecap="round"/>${[0, 1, 2, 3].map((i) => `<circle cx="${22 + i * 8}" cy="${42 - i * 8}" r="2" fill="#2a1a0a"/>`).join('')}`),
  smaragd: ico.gem('#2ac070'),
  rubin: ico.gem('#d02a3a'),
});

// ===========================================================================
// Raum 1: Das Expeditionslager
// ===========================================================================
const lagerbrief = note(['Liebe Nachfolgerin, lieber Nachfolger,', '', 'die Machete liegt in der Lagerkiste.', 'Den Code habe ich auf die Markierungs-', 'bänder an den Bäumen geschrieben –', 'in der Reihenfolge des Regenbogens.', '', 'Und gib Acht auf Pepe, den Papagei.', 'Er klaut alles, was glänzt!', '', '                     – Prof. Ortega'], { w: 600, size: 28 });
const BAENDER = [['rot', 4, '#d02a20'], ['gruen', 1, '#2a9a3a'], ['blau', 7, '#2a5ad0']];

const lager = {
  id: 'c7r1',
  title: 'Das Expeditionslager',
  intro: 'Ein verlassenes Lager im dichten Grün. Hinter einem Vorhang aus Lianen erhebt sich eine steinerne Tür. Ein bunter Papagei beäugt dich neugierig.',
  auftrag: 'Du musst durch die Steintür in den Tempel. Sieh dich zuerst im Lager um – vielleicht hat der Professor etwas für dich hinterlassen.',
  outro: 'Hinter der Steintür führt eine Treppe hinab in die Dunkelheit. Pepe krächzt dir nach – der Tempel hat dich verschluckt.',
  env: JUNGLE_ENV({ size: [6.0, 6.0, 3.4], wall: { type: 'sandstone', base: '#5a6a3a', accent: '#3a4a26' }, floor: { type: 'stonefloor', base: '#3a4428' }, ceiling: { type: 'plaster', base: '#1a2a12' }, ambient: 0.22, lights: [{ pos: [0.6, 3.0, -0.4], color: '#fff0c0', intensity: 3.4, dist: 11, shadow: true }, { pos: [-1.6, 1.0, 1.6], color: '#ff9040', intensity: 1.2, dist: 5 }] }),
  items: {
    machete: { name: 'Machete', icon: 'machete', desc: 'Scharf genug für jede Liane.' },
    mango: { name: 'Mango', icon: 'mango', desc: 'Reif und duftend.' },
    jaguarstein: { name: 'Jaguarstein', icon: 'jaguarstein', desc: 'Ein grüner Steinkopf eines Jaguars mit goldenen Augen.' },
  },
  views: { lagerbrief: { title: 'Brief im Zelt', svg: lagerbrief } },
  locks: {
    kiste: { type: 'dial', title: 'Lagerkiste', wheels: 3, alphabet: '0123456789'.split(''), code: '417', clues: ['lagerbrief'],
      solve: [['give', 'machete'], ['sound', 'unlock'], ['say', 'Die Kiste springt auf. Obenauf liegt eine Machete – scharf genug für jeden Vorhang aus Lianen.']] },
  },
  objects: [
    { id: 'tuer', name: 'Steintür', prop: 'door', at: { wall: 0, x: 0.3 }, p: { style: 'stone', w: 1.4, h: 2.6, open: 'raus' }, rules: [
      { use: 'machete', if: '!ranken_weg', do: [['set', 'ranken_weg'], ['sound', 'crackle'], ['say', 'Du schlägst dich durch die Lianen. Dahinter: eine Tür mit einer Vertiefung in Form eines Jaguarkopfs.']] },
      { use: 'jaguarstein', if: 'ranken_weg', do: [['take', 'jaguarstein'], ...EXIT_FX('Der Jaguarstein rastet ein. Seine Augen glühen auf – mit einem Grollen gleitet die Steintür zur Seite.', 'stone')] },
      { use: 'jaguarstein', do: [['say', 'Dichte Lianen verdecken die Tür. Erst musst du sie freilegen.']] },
      { if: '!ranken_weg', do: [['say', 'Zähe Lianen hängen wie ein Vorhang vor der Tür. Mit bloßen Händen kommst du nicht durch.']] },
      { do: [['say', 'In der Tür ist eine Vertiefung in Form eines Jaguarkopfs.']] },
    ] },
    { prop: 'vines', at: { wall: 0, x: 0.3, y: 0, z: 0.14 }, show: '!ranken_weg', p: { w: 1.5, n: 18, len: 2.4, top: 2.75, flowers: '#e04080' } },
    { prop: 'vines', at: { wall: 0, x: -2.0, y: 0, z: 0.05 }, p: { w: 1.6, n: 6, len: 1.6 } },
    { prop: 'palm', at: { wall: 0, x: -2.2, z: 0.6 }, p: { pot: false, h: 2.8 } },
    { id: 'band_rot', name: 'Rotes Band', prop: 'box', at: { wall: 0, x: -2.2, y: 1.3, z: 0.62 }, p: { w: 0.2, h: 0.12, d: 0.2, color: '#d02a20' }, rules: [{ do: [['say', 'Ein rotes Markierungsband um den Stamm. Darauf mit Filzstift: 4']] }] },
    { prop: 'tree', at: { wall: 1, x: 2.0, z: 0.6 }, p: { h: 3.2 } },
    { id: 'band_blau', name: 'Blaues Band', prop: 'box', at: { wall: 1, x: 2.0, y: 1.2, z: 0.62 }, p: { w: 0.24, h: 0.12, d: 0.24, color: '#2a5ad0' }, rules: [{ do: [['say', 'Ein blaues Markierungsband. Darauf steht: 7']] }] },
    { prop: 'palm', at: { wall: 3, x: -2.0, z: 0.6 }, p: { pot: false, h: 2.6 } },
    { id: 'band_gruen', name: 'Grünes Band', prop: 'box', at: { wall: 3, x: -2.0, y: 1.3, z: 0.62 }, p: { w: 0.2, h: 0.12, d: 0.2, color: '#2a9a3a' }, rules: [{ do: [['say', 'Ein grünes Markierungsband. Darauf steht: 1']] }] },
    locked('kiste', 'Lagerkiste', 'chest', { wall: 1, x: -0.6, z: 0.3 }, 'kiste', 'Nur noch Konserven.', { color: '#4a5a2a', open: 'ok:kiste' }),
    { id: 'zelt', name: 'Zelt', prop: 'sheet', at: { wall: 2, x: 1.0, z: 0.1 }, p: { w: 2.0, h: 1.8, color: '#8a8a5a' }, rules: [{ do: [['view', 'lagerbrief'], ['say', 'Im Zelt liegt ein Brief auf dem Feldbett.']] }] },
    { prop: 'campfire', at: { wall: 2, x: -1.0, z: 1.2 }, p: { lit: true } },
    { prop: 'table', at: { wall: 3, x: 0.8, z: 0.4 }, p: { w: 1.2, d: 0.6, h: 0.75, color: '#5a4a2a' } },
    pickup('mango', 'Mango', 'box', { wall: 3, x: 0.6, y: 0.75, z: 0.45 }, 'mango', 'Eine reife Mango. Duftet herrlich.', { w: 0.12, h: 0.1, d: 0.1, color: '#f0a020' }),
    { prop: 'lantern', at: { wall: 3, x: 1.2, y: 0.75, z: 0.45 }, p: {} },
    { prop: 'box', at: { wall: 1, x: 1.2, y: 0, z: 0.1 }, p: { w: 0.05, h: 1.75, d: 0.05, color: '#5a3a1a' } },
    { prop: 'box', at: { wall: 1, x: 1.2, y: 1.7, z: 0.1 }, p: { w: 0.04, h: 0.04, d: 0.4, color: '#5a3a1a' } },
    { id: 'papagei', name: 'Papagei Pepe', prop: 'parrot', at: { wall: 1, x: 1.2, y: 1.72, z: 0.3 }, p: { color: '#e03020' }, rules: [
      { use: 'mango', if: '!found_papagei', do: [['take', 'mango'], ['set', 'found_papagei'], ['give', 'jaguarstein'], ['sound', 'pickup'], ['say', 'Pepe lässt sein Schatzstück fallen, um nach der Mango zu schnappen. Du fängst es auf: ein grüner Steinkopf eines Jaguars!']] },
      { if: '!found_papagei', do: [['say', 'Pepe hält etwas Grünes, Glänzendes im Schnabel. „Meins! Meins!“ krächzt er.']] },
      { do: [['say', '„Mango! Mango!“ – Pepe ist zufrieden.']] },
    ] },
    { prop: 'fern', at: { wall: 2, x: 2.4, z: 0.4 }, p: { pot: false } },
    { prop: 'monstera', at: { wall: 0, x: 2.2, z: 0.4 }, p: { pot: false } },
    { prop: 'flowers', at: { wall: 3, x: -1.0, z: 0.3 } },
    { prop: 'moths', at: { wall: 2, x: -1.0, y: 1.2, z: 1.2 } },
  ],
  hints: [
    hint('seen:lagerbrief', 'Im Zelt liegt etwas.', 'Professor Ortega hat einen Brief hinterlassen.', 'Klicke auf das Zelt.'),
    hint('ok:kiste', 'Die Bänder hängen an drei Bäumen.', 'Rot 4, Grün 1, Blau 7. Regenbogen: Rot – Orange – Gelb – Grün – Blau – Violett.', 'Der Code ist 417.'),
    hint('ranken_weg', 'Die Lianen müssen weg.', 'Mit der Machete.', 'Benutze die Machete an der Steintür.'),
    hint('has:jaguarstein|raus', 'Pepe hat etwas Glänzendes im Schnabel.', 'Biete ihm etwas zum Tausch an.', 'Nimm die Mango vom Tisch und benutze sie am Papagei.'),
    hint('raus', 'Die Vertiefung in der Tür hat die Form eines Jaguarkopfs.', 'Der Jaguarstein passt hinein.', 'Benutze den Jaguarstein an der Steintür.'),
  ],
  solution: [['click', 'zelt'], ['click', 'band_rot'], ['click', 'band_gruen'], ['click', 'band_blau'], ['click', 'kiste'], ['code', 'kiste', '417'], ['use', 'machete', 'tuer'], ['click', 'mango'], ['use', 'mango', 'papagei'], ['use', 'jaguarstein', 'tuer']],
};

// ===========================================================================
// Raum 2: Die Vorhalle der Schlangen
// ===========================================================================
const PLATTEN = '0110' + '0100' + '0111' + '0001';
const plattenGrid = (rows, from) => {
  let g = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) g += `<rect x="${200 + c * 120}" y="${110 + r * 120}" width="112" height="112" rx="8" fill="#7a7458" stroke="#3a3626" stroke-width="4"/>`;
  // Schlange durch die Felder
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) if (PLATTEN[(from + r) * 4 + c] === '1') cells.push([c, r]);
  return { g, cells };
};
const wandbild = (() => {
  const { g } = plattenGrid(2, 0);
  const pts = [[2, -0.4], [2, 0], [1, 0], [1, 1], [1, 2]].map(([c, r]) => `${256 + c * 120},${166 + r * 120}`);
  return stoneBg(900, 440, `<text x="450" y="52" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#2a2214">Der Pfad der Schlange</text>${g}
    <polyline points="${pts.join(' ')}" fill="none" stroke="#2a6a2a" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/><circle cx="${256 + 2 * 120}" cy="${166 - 48}" r="20" fill="#2a6a2a"/>
    <rect x="160" y="350" width="580" height="80" fill="#4a5a2a" opacity="0.85"/><text x="450" y="400" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="#c8d8a0">(Moos überwuchert den Rest)</text>`, '#8a8466');
})();
const tafelUnten = (() => {
  let g = '';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) g += `<rect x="${200 + c * 120}" y="${60 + r * 120}" width="112" height="112" rx="8" fill="#7a7458" stroke="#3a3626" stroke-width="4"/>`;
  const pts = [[1, -1], [1, 0], [2, 0], [3, 0], [3, 1]].map(([c, r]) => `${256 + c * 120},${116 + r * 120}`);
  return stoneBg(900, 340, `${g}<polyline points="${pts.join(' ')}" fill="none" stroke="#2a6a2a" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/><path d="M${256 + 3 * 120} ${116 + 120} l-16 40 h32 z" fill="#2a6a2a"/>
    <text x="450" y="320" font-family="${F.hand}" font-size="24" text-anchor="middle" fill="#2a2214">… und so endet der Pfad.</text>`, '#9a9070');
})();
const inschriftVorhalle = stoneBg(800, 300, `${text(['Nur wer den Pfad der Schlange geht,', 'betritt die Halle. Wer fehltritt,', 'den verschlingt die Dunkelheit.'].map(esc), { x: 400, y: 100, size: 34, font: F.serif, color: '#2a2214', anchor: 'middle', lh: 1.4 })}`);

const vorhalle = {
  id: 'c7r2',
  title: 'Die Vorhalle der Schlangen',
  intro: 'Der Boden besteht aus sechzehn Steinplatten. Aus den Wänden starren steinerne Schlangenköpfe. Dahinter: ein finsterer Gang.',
  auftrag: 'Du musst über die Bodenplatten in den finsteren Gang gelangen, ohne die Schlangenköpfe zu wecken. Die Wände der Halle erzählen, wo man gefahrlos auftritt.',
  outro: 'Der Fackelschein tanzt über feuchte Wände. Irgendwo vor dir rauscht Wasser.',
  env: JUNGLE_ENV({ size: [6.0, 6.0, 3.2], ambient: 0.14, lights: [{ pos: [0, 2.8, 0], color: '#ffd0a0', intensity: 2.6, dist: 9, shadow: true }, { pos: [2.6, 1.6, -2.4], color: '#ff9040', intensity: 1.6, dist: 5 }] }),
  items: {
    tafelstueck: { name: 'Tafelbruchstück', icon: 'tafelstueck', desc: 'Ein Stück einer Steintafel mit einer Schlange darauf.', view: 'tafelUnten' },
    fackel: { name: 'Fackel (aus)', icon: 'fackel', desc: 'Eine Fackel mit harzgetränktem Kopf. Sie brennt nicht.' },
    feuerstein: { name: 'Feuerstein', icon: 'feuerstein', desc: 'Damit lassen sich Funken schlagen.' },
    fackel_an: { name: 'Brennende Fackel', icon: 'fackel_an', desc: 'Sie brennt hell und warm.' },
  },
  views: { wandbild: { title: 'Wandbild', svg: wandbild }, tafelUnten: { title: 'Tafelbruchstück', svg: tafelUnten }, inschrift: { title: 'Inschrift', svg: inschriftVorhalle } },
  locks: {
    platten: { type: 'switches', title: 'Bodenplatten (von der Tür aus gesehen)', rows: 4, cols: 4, look: 'rune', code: PLATTEN, clues: ['wandbild', 'tafelUnten'],
      hint: 'Tritt auf die Platten des Pfads. Ein zweiter Klick nimmt den Fuß wieder weg. Die obere Reihe liegt an der Tür.',
      solve: gateSolve('fackel_dabei', 'Die Platten sinken eine nach der anderen mit einem dumpfen Klacken ein. Die Schlangenköpfe schweigen.', 'Mit der Fackel in der Hand trittst du in den finsteren Gang.', 'stone') },
  },
  combos: [{ a: 'fackel', b: 'feuerstein', do: [['take', 'fackel'], ['take', 'feuerstein'], ['give', 'fackel_an'], ['sound', 'fire'], ['say', 'Ein paar Funken – das Harz fängt Feuer. Die Fackel brennt!']] }],
  objects: [
    gate({ id: 'gang', name: 'Finsterer Gang', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'stone', w: 1.3, h: 2.4 }, lock: 'platten', item: 'fackel_an', flag: 'fackel_dabei',
      useMsg: 'Die Fackel erhellt den Gang. Doch davor liegen die Bodenplatten – und die Schlangenköpfe zielen genau darauf.', needItemMsg: 'Die Platten sind sicher. Aber im Gang ist es stockfinster – ohne Licht gehst du da nicht hinein.', exitMsg: 'Mit der Fackel in der Hand trittst du in den finsteren Gang.' }),
    looker('inschrift', 'Inschrift', 'paper', { wall: 0, x: -1.8, y: 1.6, z: 0.02 }, 'inschrift', { w: 0.8, h: 0.3, svg: inschriftVorhalle }),
    looker('wandbild', 'Wandbild', 'paper', { wall: 1, x: 0, y: 1.0, z: 0.02 }, 'wandbild', { w: 1.6, h: 0.78, svg: wandbild }),
    search('geroell', 'Geröll', 'stoneheap', { wall: 2, x: 1.2, z: 0.4 }, 'tafelstueck', 'Unter den Steinen liegt ein Bruchstück einer Tafel – darauf eine Schlange!', 'Nur Steine.', {}),
    pickup('fackel', 'Fackel in der Halterung', 'torch', { wall: 3, x: 1.0, y: 1.5 }, 'fackel', 'Du nimmst die erloschene Fackel aus der Halterung.', { lit: false }),
    { prop: 'torch', at: { wall: 3, x: -1.0, y: 1.5 }, p: { lit: true } },
    search('urne', 'Urne', 'urn', { wall: 2, x: -1.2, z: 0.4 }, 'feuerstein', 'In der Urne klappert ein Feuerstein.', 'Die Urne ist leer.', { h: 0.7 }),
    { prop: 'idol', at: { wall: 2, x: 0, z: 0.3 }, p: { s: 0.9 } },
    { prop: 'snake', at: { wall: 1, x: 1.8, y: 0.0, z: 0.6 } },
    { prop: 'vines', at: { wall: 1, x: 0, y: 0, z: 0.05 }, p: { w: 3.0, n: 8, len: 1.2 } },
    { prop: 'fern', at: { wall: 0, x: 2.4, z: 0.3 }, p: { pot: false } },
    { prop: 'idol', at: { wall: 0, x: 2.0, y: 1.8, z: 0.05 }, p: { s: 0.5, eyesOn: 'ok:platten' } },
    { prop: 'idol', at: { wall: 0, x: -2.0, y: 0.4, z: 0.05 }, p: { s: 0.5, eyesOn: 'ok:platten' } },
  ],
  hints: [
    hint('seen:wandbild', 'Die Bodenplatten verlangen einen Pfad. Wo ist er abgebildet?', 'An der Wand ist ein Bild.', 'Klicke auf das Wandbild.'),
    hint('has:tafelstueck', 'Das Wandbild zeigt nur die Hälfte. Moos verdeckt den Rest.', 'Ein zweites Stück liegt irgendwo im Geröll.', 'Klicke auf das Geröll.'),
    hint('ok:platten', 'Wandbild = obere zwei Reihen, Bruchstück = untere zwei Reihen.', 'Reihe 1: Felder 2 und 3. Reihe 2: Feld 2.', 'Reihe 3: Felder 2, 3, 4. Reihe 4: Feld 4.'),
    hint('has:fackel|has:fackel_an|fackel_dabei', 'Im Gang ist es finster. Du brauchst Licht.', 'An der Wand hängt eine erloschene Fackel.', 'Klicke auf die erloschene Fackel.'),
    hint('has:fackel_an|fackel_dabei', 'Womit entzündest du die Fackel?', 'In der Urne liegt ein Feuerstein.', 'Kombiniere Fackel und Feuerstein.'),
    hint('fackel_dabei', 'Mit Licht traust du dich in den Gang.', 'Benutze die brennende Fackel am Gang.', 'Wähle die Fackel und klicke auf den Gang.'),
  ],
  solution: [['click', 'wandbild'], ['click', 'geroell'], ['inspect', 'tafelstueck'], ['click', 'gang'], ['code', 'platten', PLATTEN], ['click', 'fackel'], ['click', 'urne'], ['combine', 'fackel', 'feuerstein'], ['use', 'fackel_an', 'gang']],
};

// ===========================================================================
// Raum 3: Die Wasserkammer
// ===========================================================================
const jagdbild = stoneBg(1000, 420, `<text x="500" y="56" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#2a2214">Die Jagd</text>
  ${[['frosch', 'fliege'], ['schlange', 'frosch'], ['adler', 'schlange']].map(([a, b], i) => {
    const x = 60 + i * 320;
    return `<rect x="${x}" y="100" width="280" height="240" rx="14" fill="#a8a07c" stroke="#4a4430" stroke-width="4"/>${at(x + 20, 150, 110, G[a]('#2a2214'))}<path d="M${x + 136} 210 H${x + 160}" stroke="#8a2a1a" stroke-width="6"/><path d="M${x + 150} 198 L${x + 164} 210 L${x + 150} 222" stroke="#8a2a1a" stroke-width="6" fill="none"/>${at(x + 170, 170, 80, G[b]('#2a2214'))}<text x="${x + 140}" y="320" font-family="${F.hand}" font-size="24" text-anchor="middle" fill="#2a2214">frisst</text>`;
  }).join('')}
  <text x="500" y="394" font-family="${F.serif}" font-size="26" text-anchor="middle" fill="#2a2214">Vom Kleinsten zum Mächtigsten öffnet sich der Weg.</text>`);
const WASSER_ALPHA = ['jaguar', 'frosch', 'fisch', 'adler', 'fliege', 'schlange'];

const wasserkammer = {
  id: 'c7r3',
  title: 'Die Wasserkammer',
  intro: 'Ein Wasserfall stürzt aus einer Öffnung in der Wand in ein klares Becken. Hinter dem Wasser glitzert etwas.',
  auftrag: 'Die Tür dieser Kammer verlangt vier Tiere und einen Schlüssel. Das Relief an der Wand und das Glitzern hinter dem Wasserfall sind gute Anfänge.',
  outro: 'Hinter der Tür steigt ein schmaler Gang an. An seinem Ende wartet eine Kammer, in der die Zeit selbst in Stein gemeißelt ist.',
  env: JUNGLE_ENV({ size: [6.0, 6.0, 3.4], ambient: 0.18, lights: [{ pos: [0, 3.0, -0.6], color: '#d0f0e0', intensity: 3.0, dist: 10, shadow: true }, { pos: [-2.4, 1.4, 2.2], color: '#ff9a40', intensity: 1.4, dist: 5 }] }),
  items: { hebelstange: { name: 'Eisenstange', icon: 'hebelstange', desc: 'Eine rostige, aber stabile Stange.' }, jadeschluessel: { name: 'Jadeschlüssel', icon: 'jadeschluessel', desc: 'Ein Schlüssel aus grüner Jade.' } },
  views: { jagdbild: { title: 'Relief „Die Jagd“', svg: jagdbild } },
  locks: {
    tierschloss: { type: 'dial', title: 'Tierschloss', wheels: 4, alphabet: WASSER_ALPHA.map(glyphSym), code: ['fliege', 'frosch', 'schlange', 'adler'], clues: ['jagdbild'], style: 'stone',
      solve: gateSolve('jade_drin', 'Die vier Räder rasten mit einem steinernen Knirschen ein.', 'Der Jadeschlüssel dreht sich – die Tür schwingt auf.', 'stone') },
  },
  objects: [
    gate({ id: 'tuer', name: 'Tür mit Tierschloss', prop: 'door', at: { wall: 1, x: 0.8 }, p: { style: 'stone', w: 1.2, h: 2.4, deco: 'letters' }, lock: 'tierschloss', item: 'jadeschluessel', flag: 'jade_drin',
      useMsg: 'Der Jadeschlüssel gleitet ins Schloss. Nun noch die vier Tiere.', needItemMsg: 'Die Tiere stimmen, doch das grüne Schlüsselloch ist leer.', exitMsg: 'Der Jadeschlüssel dreht sich – die Tür schwingt auf.' }),
    { prop: 'waterfall', at: { wall: 0, x: 0 }, p: { w: 1.0, h: 3.0, on: '!gestaut' } },
    { id: 'nische', name: 'Nische hinter dem Wasserfall', prop: 'niche', at: { wall: 0, x: 0, y: 1.0 }, rules: [
      { if: '!gestaut', do: [['say', 'Hinter dem Wasser glitzert etwas Grünes. Doch die Strömung ist so stark, dass sie dir die Hand wegreißt.']] },
      { if: '!found_nische', do: [['set', 'found_nische'], ['give', 'jadeschluessel'], ['sound', 'pickup'], ['say', 'Jetzt, wo das Wasser versiegt ist, greifst du in die Nische: ein Schlüssel aus Jade!']] },
      { do: [['say', 'Die Nische ist leer.']] },
    ] },
    { id: 'schleuse', name: 'Steinerne Schleuse', prop: 'box', at: { wall: 0, x: -1.6, y: 0.6, z: 0.2 }, p: { w: 0.5, h: 0.6, d: 0.4, color: '#7a7458' }, rules: [
      { use: 'hebelstange', do: [['take', 'hebelstange'], ['set', 'gestaut'], ['sound', 'stone'], ['say', 'Du steckst die Stange in die Schleuse und stemmst dich dagegen. Knirschend schließt sich ein Steinschieber – der Wasserfall versiegt! In der Nische dahinter glitzert es grün.']] },
      { if: 'gestaut', do: [['say', 'Die Schleuse ist geschlossen.']] },
      { do: [['say', 'Ein Steinblock mit einem Loch an der Seite – wie für einen Hebel. Von hier läuft eine Rinne zum Wasserfall.']] },
    ] },
    looker('jagdbild', 'Relief', 'paper', { wall: 2, x: 0, y: 1.2, z: 0.02 }, 'jagdbild', { w: 1.8, h: 0.76, svg: jagdbild }),
    search('geroell', 'Geröll', 'stoneheap', { wall: 3, x: -1.0, z: 0.4 }, 'hebelstange', 'Aus dem Geröll ragt eine rostige Eisenstange. Du ziehst sie heraus.', 'Nur Steine.', {}),
    { prop: 'boulders', at: { wall: 3, x: 1.2, z: 0.3 } },
    { prop: 'fern', at: { wall: 0, x: 1.6, z: 0.3 }, p: { pot: false } },
    { prop: 'fern', at: { wall: 0, x: -2.4, z: 0.3 }, p: { pot: false } },
    { prop: 'vines', at: { wall: 0, x: 1.6, y: 0, z: 0.05 }, p: { w: 1.4, n: 6, len: 1.6, flowers: '#e04080' } },
    { prop: 'torch', at: { wall: 2, x: -1.8, y: 1.6 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 2, x: 1.8, y: 1.6 }, p: { lit: true } },
    { prop: 'idol', at: { wall: 1, x: -1.6, y: 0, z: 0.4 }, p: { s: 0.8 } },
    { prop: 'moths', at: { wall: 0, x: 1.4, y: 1.6, z: 0.6 } },
  ],
  hints: [
    hint('seen:jagdbild', 'Die Tür hat ein Schloss mit Tierzeichen.', 'An der Wand gegenüber ist ein Relief.', 'Klicke auf das Relief.'),
    hint('ok:tierschloss', 'Wer frisst wen? Ordne vom Kleinsten zum Mächtigsten.', 'Die Fliege wird vom Frosch gefressen, der Frosch von der Schlange …', 'Fliege – Frosch – Schlange – Adler.'),
    hint('has:hebelstange|gestaut', 'Hinter dem Wasserfall liegt etwas. Kannst du das Wasser stoppen?', 'Die steinerne Schleuse braucht einen Hebel. Im Geröll steckt eine Stange.', 'Klicke auf das Geröll.'),
    hint('gestaut', 'Die Schleuse hat ein Loch für einen Hebel.', 'Benutze die Eisenstange an der Schleuse.', 'Wähle die Eisenstange und klicke auf die Schleuse.'),
    hint('found_nische', 'Der Wasserfall ist versiegt.', 'Greif in die Nische.', 'Klicke auf die Nische.'),
    hint('jade_drin', 'Der Jadeschlüssel gehört in die Tür.', 'Benutze ihn an der Tür mit dem Tierschloss.', 'Wähle den Jadeschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'jagdbild'], ['click', 'tuer'], ['code', 'tierschloss', ['fliege', 'frosch', 'schlange', 'adler']], ['click', 'geroell'], ['use', 'hebelstange', 'schleuse'], ['click', 'nische'], ['use', 'jadeschluessel', 'tuer']],
};

// ===========================================================================
// Raum 4: Die Kalenderkammer
// ===========================================================================
const ZEICHEN = ['jaguar', 'schlange', 'adler', 'affe', 'regen', 'mais', 'feuer', 'stein', 'wind', 'blume'];
const zahl = (n, x, y, s = 1, c = '#2a2214') => {
  // Punkt-Strich-Zahlen: Strich = 5, Punkt = 1
  const bars = Math.floor(n / 5);
  const dots = n % 5;
  let g = '';
  for (let i = 0; i < dots; i++) g += `<circle cx="${x + (i - (dots - 1) / 2) * 22 * s}" cy="${y}" r="${7 * s}" fill="${c}"/>`;
  for (let i = 0; i < bars; i++) g += `<rect x="${x - 40 * s}" y="${y + 16 * s + i * 20 * s}" width="${80 * s}" height="${12 * s}" rx="${4 * s}" fill="${c}"/>`;
  return g;
};
const kalenderstein = stoneBg(900, 900, (() => {
  let g = `<circle cx="450" cy="450" r="420" fill="none" stroke="#3a3626" stroke-width="10"/><circle cx="450" cy="450" r="160" fill="#a8a07c" stroke="#3a3626" stroke-width="6"/>`;
  ZEICHEN.forEach((k, i) => {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const x = 450 + Math.cos(a) * 300;
    const y = 450 + Math.sin(a) * 300;
    g += `<circle cx="${x}" cy="${y}" r="78" fill="#a8a07c" stroke="#3a3626" stroke-width="4"/>${at(x - 50, y - 60, 100, G[k]('#2a2214'))}<text x="${x}" y="${y + 60}" font-family="${F.serif}" font-size="22" text-anchor="middle" fill="#2a2214">${NAMES[k]}</text>`;
    const ai = a + Math.PI / 10;
    g += `<path d="M${450 + Math.cos(ai) * 190} ${450 + Math.sin(ai) * 190} L${450 + Math.cos(ai) * 230} ${450 + Math.sin(ai) * 230}" stroke="#8a2a1a" stroke-width="5"/>`;
  });
  g += `${text(['Jeden Tag:', 'Zahl + 1  (nach 13 wieder 1)', 'Zeichen + 1', '(im Uhrzeigersinn)'].map(esc), { x: 450, y: 400, size: 24, font: F.serif, color: '#2a2214', anchor: 'middle', lh: 1.35 })}`;
  return g;
})());
const zahlentafel = stoneBg(900, 420, `<text x="450" y="60" font-family="${F.title}" font-size="32" text-anchor="middle" fill="#2a2214">So zählen die Priester</text>
  ${[1, 2, 3, 5, 7, 10, 13].map((n, i) => `<rect x="${30 + i * 122}" y="100" width="110" height="260" rx="10" fill="#a8a07c" stroke="#4a4430" stroke-width="3"/>${zahl(n, 85 + i * 122, 150, 0.9)}<text x="${85 + i * 122}" y="340" font-family="${F.serif}" font-size="34" text-anchor="middle" fill="#8a2a1a">${n}</text>`).join('')}`);
const heute = stoneBg(600, 420, `<text x="300" y="60" font-family="${F.title}" font-size="30" text-anchor="middle" fill="#2a2214">Heute</text>${zahl(4, 160, 180, 1.3)}${at(330, 110, 160, G.affe('#2a2214'))}
  <text x="300" y="370" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="#2a2214">Der Zeiger des Priesters</text>`);
const festtafel = note(['Das Fest der Sonne', '', 'Es beginnt zwölf Tage nach dem Tag,', 'auf den der Zeiger des Priesters weist.', '', 'Stellt den Kalender auf den Festtag,', 'und die Tür öffnet sich.'], { w: 600, size: 28 });
const schale = stoneBg(600, 400, `<text x="300" y="60" font-family="${F.title}" font-size="30" text-anchor="middle" fill="#2a2214">Opferschale</text><text x="300" y="110" font-family="${F.hand}" font-size="24" text-anchor="middle" fill="#2a2214">So viele Bohnen verlangt der Gott:</text>${zahl(17, 300, 170, 1.4)}`);

const kalenderkammer = {
  id: 'c7r4',
  title: 'Die Kalenderkammer',
  intro: 'In der Mitte der Kammer liegt ein riesiger runder Kalenderstein. Vor der Tür steht eine Opferschale aus Stein.',
  auftrag: 'Die Kalendertür öffnet sich nur am richtigen Festtag – und über ihr fehlt etwas Rundes. Lies zuerst die Tafel an der Tür.',
  outro: 'Die Sonnenscheibe glüht noch, als du hindurchschlüpfst. Vor dir liegt eine hohe Kammer, in die kein Sonnenstrahl fällt.',
  env: JUNGLE_ENV({ size: [6.2, 6.2, 3.2], ambient: 0.16, lights: [{ pos: [0, 2.8, 0], color: '#ffd090', intensity: 3.2, dist: 10, shadow: true }] }),
  items: {
    bohnen3: { name: 'Beutel (3 Bohnen)', icon: 'bohnen3', desc: 'Ein Beutel mit 3 Kakaobohnen.' },
    bohnen6: { name: 'Beutel (6 Bohnen)', icon: 'bohnen6', desc: 'Ein Beutel mit 6 Kakaobohnen.' },
    bohnen9: { name: 'Beutel (9 Bohnen)', icon: 'bohnen9', desc: 'Ein Beutel mit 9 Kakaobohnen.' },
    bohnen14: { name: 'Beutel (14 Bohnen)', icon: 'bohnen14', desc: 'Ein Beutel mit 14 Kakaobohnen.' },
    sonnenscheibe: { name: 'Sonnenscheibe', icon: 'sonnenscheibe', desc: 'Eine goldene Scheibe mit Strahlen.' },
  },
  views: { kalenderstein: { title: 'Kalenderstein', svg: kalenderstein }, zahlentafel: { title: 'Zahlentafel', svg: zahlentafel }, heute: { title: 'Zeiger des Priesters', svg: heute }, festtafel: { title: 'Tafel an der Tür', svg: festtafel }, schale: { title: 'Opferschale', svg: schale } },
  locks: {
    kalender: { type: 'dial', title: 'Kalendertür – Festtag einstellen', wheels: 2, wheelLabels: ['Zahl', 'Zeichen'],
      alphabets: [Array.from({ length: 13 }, (_, i) => String(i + 1)), ZEICHEN.map(glyphSym)], code: ['3', 'mais'], clues: ['festtafel', 'kalenderstein', 'heute', 'zahlentafel'], style: 'stone',
      solve: gateSolve('scheibe_drin', 'Die Räder rasten auf dem Festtag ein, Staub rieselt von der Decke.', 'Die Sonnenscheibe beginnt zu leuchten. Die Tür schiebt sich in den Boden.', 'stone') },
    schale: { type: 'subset', title: 'Opferschale', unit: 'Bohnen', target: 17,
      weights: [{ item: 'bohnen3', value: 3 }, { item: 'bohnen6', value: 6 }, { item: 'bohnen9', value: 9 }, { item: 'bohnen14', value: 14 }],
      code: ['bohnen3', 'bohnen14'], needItems: ['bohnen3', 'bohnen14'], clues: ['schale', 'zahlentafel'],
      solve: [['take', 'bohnen3'], ['take', 'bohnen14'], ['give', 'sonnenscheibe'], ['sound', 'chime'], ['say', 'Die Schale senkt sich unter den Bohnen. Aus einem Spalt im Sockel gleitet eine goldene Sonnenscheibe!']] },
  },
  objects: [
    gate({ id: 'tuer', name: 'Kalendertür', prop: 'door', at: { wall: 0, x: 0.6 }, p: { style: 'stone', w: 1.3, h: 2.5, deco: 'letters' }, lock: 'kalender', item: 'sonnenscheibe', flag: 'scheibe_drin',
      useMsg: 'Die Sonnenscheibe passt genau in die runde Vertiefung über der Tür.', needItemMsg: 'Der Kalender steht richtig. Doch über der Tür fehlt etwas Rundes.', exitMsg: 'Die Sonnenscheibe beginnt zu leuchten. Die Tür schiebt sich in den Boden.' }),
    looker('festtafel', 'Tafel an der Tür', 'paper', { wall: 0, x: -0.9, y: 1.4, z: 0.02 }, 'festtafel', { w: 0.5, h: 0.32, svg: festtafel }),
    { id: 'schale', name: 'Opferschale', prop: 'box', at: { wall: 0, x: 2.0, z: 0.4 }, p: { w: 0.8, h: 0.9, d: 0.6, color: '#7a7458' }, rules: [{ if: '!ok:schale', do: [['view', 'schale'], ['lock', 'schale']] }, { do: [['say', 'Die Schale ist voller Bohnen.']] }] },
    { id: 'kalenderstein', name: 'Kalenderstein', prop: 'paper', at: { wall: 1, x: 0, y: 0.6, z: 0.04 }, p: { w: 1.6, h: 1.6, svg: kalenderstein }, rules: [{ do: [['view', 'kalenderstein']] }] },
    looker('zahlentafel', 'Zahlentafel', 'paper', { wall: 2, x: 0.6, y: 1.3, z: 0.02 }, 'zahlentafel', { w: 1.2, h: 0.56, svg: zahlentafel }),
    looker('zeiger', 'Zeiger des Priesters', 'paper', { wall: 3, x: -0.6, y: 1.3, z: 0.02 }, 'heute', { w: 0.7, h: 0.49, svg: heute }),
    pickup('beutel3', 'Kleiner Beutel', 'box', { wall: 3, x: 1.4, y: 0.9, z: 0.3 }, 'bohnen3', 'Ein Beutel mit 3 Kakaobohnen.', { w: 0.14, h: 0.14, d: 0.12, color: '#b08a5a' }),
    { prop: 'box', at: { wall: 3, x: 1.4, z: 0.3 }, p: { w: 0.45, h: 0.9, d: 0.45, color: '#7a7458' } },
    search('urne', 'Urne', 'urn', { wall: 2, x: -1.4, z: 0.4 }, 'bohnen6', 'In der Urne liegt ein Beutel mit 6 Kakaobohnen.', 'Leer.', { h: 0.7 }),
    pickup('beutel9', 'Beutel', 'box', { wall: 2, x: 2.0, y: 0.9, z: 0.3 }, 'bohnen9', 'Ein Beutel mit 9 Kakaobohnen.', { w: 0.16, h: 0.16, d: 0.14, color: '#a07a4a' }),
    { prop: 'box', at: { wall: 2, x: 2.0, z: 0.3 }, p: { w: 0.45, h: 0.9, d: 0.45, color: '#7a7458' } },
    search('geroell', 'Geröll', 'stoneheap', { wall: 1, x: -2.0, z: 0.4 }, 'bohnen14', 'Unter dem Geröll: ein großer Beutel mit 14 Kakaobohnen.', 'Nur Steine.', {}),
    { prop: 'torch', at: { wall: 1, x: 1.6, y: 1.6 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 3, x: 0.6, y: 1.6 }, p: { lit: true } },
    { prop: 'vines', at: { wall: 2, x: -0.6, y: 0, z: 0.05 }, p: { w: 2.0, n: 6, len: 1.0 } },
    { prop: 'fern', at: { wall: 3, x: -2.4, z: 0.3 }, p: { pot: false } },
  ],
  hints: [
    hint('seen:festtafel', 'An der Tür hängt eine Tafel.', 'Sie erklärt, welcher Tag eingestellt werden muss.', 'Klicke auf die Tafel an der Tür.'),
    hint('seen:heute', 'Welcher Tag ist heute?', 'Der Zeiger des Priesters zeigt eine Zahl und ein Zeichen. Die Zahlentafel erklärt die Punkte und Striche.', 'Klicke auf den Zeiger des Priesters: vier Punkte und der Affe – heute ist 4-Affe.'),
    hint('ok:kalender', 'Heute: 4-Affe. Zähle zwölf Tage weiter.', 'Zahl: 4 + 12 = 16, nach 13 wieder 1 … Zeichen: zwölf Schritte im Uhrzeigersinn von Affe aus.', 'Der Festtag ist 3-Mais: Stelle an der Kalendertür 3 und Mais ein.'),
    hint('seen:schale', 'Die Opferschale will Kakaobohnen.', 'Klicke auf die Schale und lies die Zahl.', 'Drei Striche und zwei Punkte – das sind 17.'),
    hint('ok:schale', 'Die Beutel liegen überall verteilt.', 'Auf Säulen, in einer Urne und unter Geröll. Nur zwei Beutel ergeben zusammen 17.', 'Lege den Beutel mit 3 und den mit 14 Bohnen in die Schale: 3 + 14 = 17.'),
    hint('scheibe_drin', 'Die Sonnenscheibe gehört über die Tür.', 'Benutze sie an der Kalendertür.', 'Wähle die Sonnenscheibe und klicke auf die Tür.'),
  ],
  solution: [['click', 'festtafel'], ['click', 'zeiger'], ['click', 'zahlentafel'], ['click', 'kalenderstein'], ['click', 'tuer'], ['code', 'kalender', ['3', 'mais']], ['click', 'beutel3'], ['click', 'geroell'], ['click', 'urne'], ['click', 'beutel9'], ['click', 'schale'], ['code', 'schale', ['bohnen3', 'bohnen14']], ['use', 'sonnenscheibe', 'tuer']],
};
// Festtag: heute 4-Affe, +12 Tage → Zahl 16 → 3, Zeichen Affe (4) + 12 → 16 → 6 = Mais

// ===========================================================================
// Raum 5: Die Sonnenkammer
// ===========================================================================
const SONNE_LEVEL = { cols: 6, rows: 5, src: { x: 4, y: -1, dx: 0, dy: 1 }, grid: ['X.M.M.', '.M..X.', 'M.M..M', '.X.M..', 'M..T.M'], start: ['\\', '/', '\\', '/', '/', '\\', '/', '\\', '/'] };
const sonneninschrift = stoneBg(800, 320, `${at(340, 20, 120, G.sonne('#8a2a1a'))}${text(['Wenn das Licht des Mittags', 'die Augen des Jaguars trifft,', 'öffnet sich das Tor.'].map(esc), { x: 400, y: 190, size: 30, font: F.serif, color: '#2a2214', anchor: 'middle', lh: 1.35 })}`);

const sonnenkammer = {
  id: 'c7r5',
  title: 'Die Sonnenkammer',
  intro: 'Eine hohe Kammer. Hoch in der Wand ist ein Lichtschacht, verschlossen von einer Steinplatte. Auf einem Sockel stehen drehbare Spiegel – einer fehlt.',
  auftrag: 'Das Jaguartor hat weder Griff noch Schloss. Die Inschrift an der Wand verrät, was es öffnet.',
  outro: 'Das Jaguartor gibt den Weg frei. Dahinter hörst du den Wind durch eine tiefe Schlucht pfeifen.',
  env: JUNGLE_ENV({ size: [6.0, 6.0, 3.6], ambient: 0.14, lights: [{ pos: [0, 3.0, 0], color: '#ffc080', intensity: 2.4, dist: 9, shadow: true }, { pos: [0, 3.2, 0.6], color: '#fff4c0', intensity: 3.0, dist: 8, when: 'licht' }] }),
  items: { stab: { name: 'Langer Stab', icon: 'stab', desc: 'Ein langer Holzstab mit Metallspitze.' }, spiegelscherbe: { name: 'Spiegel', icon: 'spiegelscherbe', desc: 'Ein runder Bronzespiegel, frisch poliert.' } },
  views: { inschrift: { title: 'Inschrift', svg: sonneninschrift } },
  locks: { spiegel: { type: 'beam', title: 'Spiegelsockel', level: SONNE_LEVEL, clues: ['inschrift'], solve: [['sound', 'chime'], ['say', 'Der Lichtstrahl springt von Spiegel zu Spiegel – und trifft die Augen der Jaguarstatue. Sie glühen auf, und das Tor dahinter grollt!']] } },
  objects: [
    { id: 'tor', name: 'Jaguartor', prop: 'door', at: { wall: 0, x: 1.4 }, p: { style: 'stone', w: 1.3, h: 2.6, open: 'raus' }, rules: [
      { if: 'ok:spiegel', do: EXIT_FX('Das Jaguartor gleitet zur Seite.', 'stone') },
      { do: [['say', 'Ein mächtiges Tor ohne Griff und ohne Schloss. Über ihm ein Jaguarkopf mit leeren, dunklen Augen.']] },
    ] },
    { prop: 'idol', at: { wall: 0, x: 1.4, y: 2.7, z: 0.05 }, p: { s: 0.5, eyesOn: 'ok:spiegel' } },
    looker('inschrift', 'Inschrift', 'paper', { wall: 0, x: -1.2, y: 1.5, z: 0.02 }, 'inschrift', { w: 0.8, h: 0.32, svg: sonneninschrift }),
    { id: 'platte', name: 'Steinplatte vor dem Lichtschacht', prop: 'box', at: { wall: 1, x: 0, y: 2.1, z: 0.05 }, show: '!licht', p: { w: 0.9, h: 0.7, d: 0.12, color: '#6a6448' }, rules: [
      { use: 'stab', do: [['take', 'stab'], ['set', 'licht'], ['sound', 'stone'], ['say', 'Du stößt die Platte mit dem Stab an. Sie kippt nach hinten weg – gleißendes Mittagslicht fällt herein!']] },
      { do: [['say', 'Hoch oben in der Wand verschließt eine Steinplatte einen Lichtschacht. Viel zu hoch für dich.']] },
    ] },
    { prop: 'lightshaft', at: { ceiling: true }, show: 'licht', p: { x: 0.6, z: 0.4, on: 'licht' } },
    { id: 'sockel', name: 'Spiegelsockel', prop: 'mirrorrig', at: { wall: 2, x: 0, z: 0.4 }, p: { full: 'spiegel_drin', beam: 'ok:spiegel' }, rules: [
      { use: 'spiegelscherbe', do: [['take', 'spiegelscherbe'], ['set', 'spiegel_drin'], ['sound', 'click'], ['say', 'Der Spiegel passt genau in die leere Halterung. Jetzt fehlt dem Sockel nur noch Licht.']] },
      { if: '!spiegel_drin', do: [['say', 'Eine der Spiegelhalterungen ist leer.']] },
      { if: '!licht', do: [['say', 'Alle Spiegel sind da. Aber es fehlt Licht.']] },
      { if: '!ok:spiegel', do: [['lock', 'spiegel']] },
      { do: [['say', 'Das Licht fließt durch die Spiegel.']] },
    ] },
    search('korb', 'Geflochtener Korb', 'basket', { wall: 3, x: 1.4, y: 0.6, z: 0.3 }, 'spiegelscherbe', 'In Palmblätter gewickelt: ein runder Bronzespiegel!', 'Nur Palmblätter.', {}),
    { prop: 'crate', at: { wall: 3, x: 1.4, z: 0.3 }, p: { s: 0.6, color: '#6a5a3a' } },
    pickup('stab', 'Langer Stab', 'box', { wall: 3, x: -1.0, y: 1.6, z: 0.04 }, 'stab', 'Du nimmst den langen Stab aus der Wandhalterung.', { w: 1.6, h: 0.06, d: 0.06, color: '#8a6a3a' }),
    { prop: 'totem', at: { wall: 1, x: -1.8, z: 0.3 }, p: { h: 2.2 } },
    { prop: 'totem', at: { wall: 1, x: 1.8, z: 0.3 }, p: { h: 2.2 } },
    { prop: 'vines', at: { wall: 1, x: 0, y: 0, z: 0.05 }, p: { w: 3.0, n: 9, len: 1.4, flowers: '#e04080' } },
    { prop: 'torch', at: { wall: 2, x: -1.8, y: 1.6 }, p: { lit: true } },
    { prop: 'fern', at: { wall: 3, x: -2.4, z: 0.3 }, p: { pot: false } },
  ],
  hints: [
    hint('licht', 'Ohne Sonnenlicht geht hier nichts. Der Lichtschacht ist verschlossen.', 'An der Wand hängt ein langer Stab.', 'Benutze den Stab an der Steinplatte vor dem Lichtschacht.'),
    hint('spiegel_drin', 'Ein Spiegel fehlt am Sockel.', 'Schau in den geflochtenen Korb.', 'Benutze den Spiegel am Spiegelsockel.'),
    hint('ok:spiegel', 'Lenke das Licht auf die Sonnenscheibe am Ende.', 'Der Strahl kommt von oben in die zweite Spalte von rechts.', 'Links, runter, rechts, runter, links – oder links, runter, links, runter, rechts.'),
    hint('raus', 'Die Augen des Jaguars leuchten.', 'Das Tor ist offen.', 'Klicke auf das Jaguartor.'),
  ],
  solution: [['click', 'inschrift'], ['click', 'stab'], ['use', 'stab', 'platte'], ['click', 'korb'], ['use', 'spiegelscherbe', 'sockel'], ['click', 'sockel'], ['code', 'spiegel', 'BEAM'], ['click', 'tor']],
};

// ===========================================================================
// Raum 6: Die Halle der Totems
// ===========================================================================
const RICHTUNG = [['norden', 'Norden', '#f0f0e8'], ['osten', 'Osten', '#c02a20'], ['sueden', 'Süden', '#e8c030'], ['westen', 'Westen', '#1a1a1a']];
const windrose = stoneBg(800, 800, `<circle cx="400" cy="400" r="330" fill="#a8a07c" stroke="#3a3626" stroke-width="6"/>
  ${RICHTUNG.map(([, name, col], i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    const x = 400 + Math.cos(a) * 230;
    const y = 400 + Math.sin(a) * 230;
    return `<path d="M400 400 L${400 + Math.cos(a - 0.25) * 150} ${400 + Math.sin(a - 0.25) * 150} L${400 + Math.cos(a) * 225} ${400 + Math.sin(a) * 225} L${400 + Math.cos(a + 0.25) * 150} ${400 + Math.sin(a + 0.25) * 150} Z" fill="${col}" stroke="#3a3626" stroke-width="4"/><text x="${x + Math.cos(a) * 50}" y="${y + Math.sin(a) * 40 + 11}" font-family="${F.title}" font-size="32" text-anchor="middle" fill="#2a2214">${name}</text>`;
  }).join('')}<circle cx="400" cy="400" r="30" fill="#6a6448"/>
  <text x="400" y="780" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="#2a2214">Jede Himmelsrichtung hat ihre Farbe.</text>`);
// Tier → Farbe (Totems)
const TOTEMS = [['adler', '#c02a20', 'rot'], ['jaguar', '#e8c030', 'gelb'], ['schlange', '#1a1a1a', 'schwarz'], ['affe', '#f0f0e8', 'weiß']];
const steintafel = stoneBg(800, 300, `${text(['Stellt die Wächter an ihre Himmelsrichtung.', 'Ihre Farbe verrät, wohin sie blicken.'].map(esc), { x: 400, y: 120, size: 32, font: F.serif, color: '#2a2214', anchor: 'middle', lh: 1.4 })}`);

const totemhalle = {
  id: 'c7r6',
  title: 'Die Halle der Totems',
  intro: 'Vier bemalte Totempfähle bewachen eine Schlucht. Die Hängebrücke darüber ist gerissen – nur ein Seilstumpf hängt am anderen Ufer.',
  auftrag: 'Die Brücke über die Schlucht ist gerissen. Bring die vier Wächter dazu, in die richtige Richtung zu blicken – und finde einen Weg hinüber.',
  outro: 'Am anderen Ufer führt eine breite Treppe hinab in die größte Halle des Tempels. Es riecht nach Weihrauch – und nach Geheimnis.',
  env: JUNGLE_ENV({ size: [6.4, 6.2, 3.4], ambient: 0.16, lights: [{ pos: [0, 3.0, 0], color: '#ffd8a0', intensity: 3.0, dist: 10, shadow: true }, { pos: [0, 0.4, -2.6], color: '#4080ff', intensity: 0.6, dist: 4 }] }),
  items: { seil: { name: 'Seil', icon: 'seil', desc: 'Ein langes, festes Seil.' }, haken: { name: 'Eisenhaken', icon: 'haken', desc: 'Ein schwerer Haken mit Öse.' }, wurfhaken: { name: 'Wurfhaken', icon: 'wurfhaken', desc: 'Seil mit Haken – damit kommst du über die Schlucht.' } },
  views: { windrose: { title: 'Windrose', svg: windrose }, steintafel: { title: 'Steintafel', svg: steintafel } },
  locks: {
    waechter: { type: 'connect', title: 'Die vier Wächter',
      left: TOTEMS.map(([k]) => ({ id: 't_' + k, svg: gl(k) })), right: RICHTUNG.map(([id, name]) => ({ id, label: name })),
      code: ['osten', 'sueden', 'westen', 'norden'], clues: ['windrose', 'steintafel'],
      solve: gateSolve('haken_drueben', 'Die Totems drehen sich knirschend in ihre Himmelsrichtungen. Aus der Schlucht steigt eine steinerne Brücke empor!', 'Du überquerst die Schlucht.', 'stone') },
  },
  combos: [{ a: 'seil', b: 'haken', do: [['take', 'seil'], ['take', 'haken'], ['give', 'wurfhaken'], ['say', 'Du knotest das Seil fest an den Haken. Damit ließe sich drüben etwas einhaken.']] }],
  objects: [
    gate({ id: 'schlucht', name: 'Brückenpfosten an der Schlucht', prop: 'box', at: { wall: 0, x: -1.1, y: 0, z: 0.9 }, p: { w: 0.22, h: 1.3, d: 0.22, color: '#5a3a1a' }, lock: 'waechter', item: 'wurfhaken', flag: 'haken_drueben',
      useMsg: 'Du schleuderst den Wurfhaken über die Schlucht. Er verfängt sich am Brückenpfosten drüben. Doch ein Seil allein trägt nicht – die Wächter blicken noch in die falsche Richtung.', needItemMsg: 'Eine steinerne Brücke ist aufgestiegen, doch ihr letztes Stück fehlt. Mit einem Seil könntest du dich hinüberhangeln.', exitMsg: 'Du hangelst dich über die Schlucht.' }),
    { prop: 'box', at: { wall: 0, x: 0, y: 0.6, z: 0.05 }, p: { w: 1.4, h: 2.0, d: 0.05, color: '#0a0806' } },
    { prop: 'box', at: { wall: 0, x: 0, y: 0.0, z: 0.55 }, p: { w: 3.2, h: 0.03, d: 0.8, color: '#050504' } },
    { prop: 'rope', at: { wall: 0, x: -1.1, z: 1.1 } },
    { prop: 'vines', at: { wall: 0, x: 0, y: 0, z: 0.05 }, p: { w: 3.4, n: 12, len: 1.6, flowers: '#e04080' } },
    ...TOTEMS.map(([k, col, name], i) => ({
      id: 'totem_' + k, name: 'Totem', prop: 'totem', at: i < 2 ? { wall: 1, x: i ? 1.2 : -1.2, z: 0.3 } : { wall: 3, x: i === 2 ? -1.2 : 1.2, z: 0.3 }, p: { h: 2.4, colors: [col, '#6a4a2a', col] },
      rules: [{ do: [['say', `Ein Totempfahl, ${name} bemalt. Oben thront ${k === 'schlange' ? 'eine' : 'ein'} ${NAMES[k]}.`]] }],
    })),
    looker('windrose', 'Windrose', 'paper', { wall: 2, x: 0, y: 1.0, z: 0.02 }, 'windrose', { w: 1.2, h: 1.2, svg: windrose }),
    { id: 'tafel', name: 'Steintafel', prop: 'box', at: { wall: 2, x: 1.9, z: 0.4 }, p: { w: 0.9, h: 1.0, d: 0.4, color: '#7a7458', }, rules: [{ do: [['view', 'steintafel'], ['lock', 'waechter']] }] },
    search('korb', 'Korb', 'basket', { wall: 2, x: -1.8, y: 0.55, z: 0.3 }, 'seil', 'Im Korb liegt ein langes, festes Seil.', 'Leer.', {}),
    { prop: 'crate', at: { wall: 2, x: -1.8, z: 0.3 }, p: { s: 0.55, color: '#6a5a3a' } },
    search('geroell', 'Geröll', 'stoneheap', { wall: 1, x: 2.3, z: 0.5 }, 'haken', 'Zwischen den Steinen: ein schwerer Eisenhaken.', 'Nur Steine.', {}),
    { prop: 'torch', at: { wall: 1, x: 0, y: 1.6 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 3, x: 0, y: 1.6 }, p: { lit: true } },
    { prop: 'parrot', at: { wall: 1, x: -1.2, y: 2.4, z: 0.3 }, p: { color: '#2a8ad0' } },
  ],
  hints: [
    hint('seen:steintafel', 'Was wollen die Totems?', 'Neben der Windrose steht eine Steintafel.', 'Klicke auf die Steintafel.'),
    hint('ok:waechter', 'Jedes Totem hat eine Farbe, jede Himmelsrichtung auch.', 'Schau dir die Totems an und vergleiche mit der Windrose.', 'Adler (rot) → Osten, Jaguar (gelb) → Süden, Schlange (schwarz) → Westen, Affe (weiß) → Norden.'),
    hint('has:wurfhaken|haken_drueben', 'Ohne Seil kommst du nicht über die Schlucht.', 'Ein Seil liegt im Korb, ein Haken im Geröll.', 'Kombiniere Seil und Haken.'),
    hint('haken_drueben', 'Wirf den Haken hinüber.', 'Benutze den Wurfhaken am Brückenpfosten.', 'Wähle den Wurfhaken und klicke auf den Brückenpfosten an der Schlucht.'),
  ],
  solution: [['click', 'totem_adler'], ['click', 'totem_jaguar'], ['click', 'totem_schlange'], ['click', 'totem_affe'], ['click', 'windrose'], ['click', 'tafel'], ['code', 'waechter', ['osten', 'sueden', 'westen', 'norden']], ['click', 'korb'], ['click', 'geroell'], ['combine', 'seil', 'haken'], ['use', 'wurfhaken', 'schlucht']],
};

// ===========================================================================
// Raum 7: Das Herz des Tempels
// ===========================================================================
const SCHLUESSEL = { jaguar: 'K', sonne: 'A', regen: 'I', mais: 'L', feuer: 'U', fisch: 'X', adler: 'O', blume: 'N', wind: 'T', stein: 'M', affe: 'E', frosch: 'S' };
const NAME_GOTT = ['wind', 'adler', 'jaguar', 'sonne', 'mais'];
const glyphenschluessel = stoneBg(900, 560, `<text x="450" y="60" font-family="${F.title}" font-size="32" text-anchor="middle" fill="#2a2214">Zeichen und Laute</text>
  ${Object.entries(SCHLUESSEL).map(([k, l], i) => {
    const x = 50 + (i % 6) * 140;
    const y = 100 + Math.floor(i / 6) * 220;
    return `<rect x="${x}" y="${y}" width="120" height="200" rx="10" fill="#a8a07c" stroke="#4a4430" stroke-width="3"/>${at(x + 15, y + 10, 90, G[k]('#2a2214'))}<text x="${x + 60}" y="${y + 170}" font-family="${F.title}" font-size="48" text-anchor="middle" fill="#8a2a1a">${l}</text>`;
  }).join('')}`);
const gottesname = stoneBg(900, 320, `<text x="450" y="60" font-family="${F.title}" font-size="30" text-anchor="middle" fill="#2a2214">Der Name des Gottes</text>${NAME_GOTT.map((k, i) => `<rect x="${70 + i * 155}" y="100" width="140" height="160" rx="10" fill="#a8a07c" stroke="#4a4430" stroke-width="3"/>${at(85 + i * 155, 120, 110, G[k]('#2a2214'))}`).join('')}`);
const flehen = note(['Die Augen des Gottes ruhen getrennt:', '', 'Das grüne bewacht die Schlange.', 'Sie schläft nur bei Musik.', '', 'Das rote schläft im Kasten,', 'der nur auf den Namen des Gottes hört.'], { w: 620, size: 28 });

const herz = {
  id: 'c7r7',
  title: 'Das Herz des Tempels',
  intro: 'Eine gewaltige Halle. Am Ende thront ein steinerner Gott mit leeren Augenhöhlen. Vor einer Urne zu seinen Füßen ringelt sich eine Schlange.',
  auftrag: 'Der steinerne Gott hat leere Augenhöhlen. Finde seine beiden Augen – die Tafel des Priesters neben ihm weiß, wo sie ruhen.',
  outro: 'Knirschend öffnet sich der Mund des Gottes. Und aus der Dunkelheit dahinter hörst du … ein Schnarchen?',
  env: JUNGLE_ENV({ size: [6.6, 6.4, 3.8], ambient: 0.15, lights: [{ pos: [0, 3.2, -0.6], color: '#ffc880', intensity: 3.4, dist: 11, shadow: true }, { pos: [0, 2.0, -2.6], color: '#60ff90', intensity: 1.2, dist: 5, when: 'auge_gruen' }, { pos: [0.4, 2.0, -2.6], color: '#ff4040', intensity: 1.2, dist: 5, when: 'auge_rot' }] }),
  items: { floete: { name: 'Knochenflöte', icon: 'floete', desc: 'Eine Flöte aus Knochen, mit vier Löchern.' }, smaragd: { name: 'Smaragd', icon: 'smaragd', desc: 'Ein grüner Edelstein, groß wie ein Hühnerei.' }, rubin: { name: 'Rubin', icon: 'rubin', desc: 'Ein blutroter Edelstein, groß wie ein Hühnerei.' } },
  views: { glyphenschluessel: { title: 'Zeichen und Laute', svg: glyphenschluessel }, gottesname: { title: 'Der Name des Gottes', svg: gottesname }, flehen: { title: 'Tafel des Priesters', svg: flehen } },
  locks: {
    kasten: { type: 'text', title: 'Steinkasten – Name des Gottes', length: 5, code: 'TOKAL', clues: ['gottesname', 'glyphenschluessel'], style: 'stone',
      solve: [['give', 'rubin'], ['sound', 'stone'], ['say', 'Der Deckel des Steinkastens hebt sich. Darin, auf rotem Federschmuck: ein Rubin – das rote Auge des Gottes!']] },
  },
  objects: [
    { id: 'gott', name: 'Steinerner Gott', prop: 'idol', at: { wall: 0, x: 0, z: 0.2 }, p: { s: 1.5, eyes: ['#2ac070', '#d02a3a'], eyesOn: 'auge_gruen&auge_rot' }, rules: [
      { use: 'smaragd', do: [['take', 'smaragd'], ['set', 'auge_gruen'], ['sound', 'chime'], ['if', 'auge_rot', EXIT_FX('Der Smaragd rastet ein. Beide Augen glühen auf – der Gott öffnet seinen Mund, und dahinter liegt der Schatz der Jaguarsonne!', 'success'), [['say', 'Der Smaragd gleitet in die linke Augenhöhle und glimmt grün.']]]] },
      { use: 'rubin', do: [['take', 'rubin'], ['set', 'auge_rot'], ['sound', 'chime'], ['if', 'auge_gruen', EXIT_FX('Der Rubin rastet ein. Beide Augen glühen auf – der Gott öffnet seinen Mund, und dahinter liegt der Schatz der Jaguarsonne!', 'success'), [['say', 'Der Rubin gleitet in die rechte Augenhöhle und glimmt rot.']]]] },
      { do: [['say', 'Ein steinerner Gott mit zwei leeren Augenhöhlen.']] },
    ] },
    looker('flehen', 'Tafel des Priesters', 'paper', { wall: 0, x: -2.2, y: 1.4, z: 0.02 }, 'flehen', { w: 0.6, h: 0.38, svg: flehen }),
    { id: 'schlange', name: 'Schlange', prop: 'snake', at: { wall: 0, x: 2.0, y: 0.0, z: 0.9 }, show: '!schlange_schlaeft', rules: [
      { use: 'floete', do: [['set', 'schlange_schlaeft'], ['sound', 'chime'], ['say', 'Du spielst eine leise Melodie. Die Schlange wiegt sich … und rollt sich schlafend unter einen Stein.']] },
      { do: [['say', 'Die Schlange zischt dich an. Keine Chance, an die Urne zu kommen.']] },
    ] },
    { id: 'urne', name: 'Urne', prop: 'urn', at: { wall: 0, x: 2.2, z: 0.4 }, p: { h: 0.8 }, rules: [
      { if: '!schlange_schlaeft', do: [['say', 'Die Schlange schnappt nach deiner Hand! Du zuckst zurück.']] },
      { if: '!found_urne', do: [['set', 'found_urne'], ['give', 'smaragd'], ['sound', 'pickup'], ['say', 'In der Urne liegt ein grüner Smaragd – das erste Auge des Gottes!']] },
      { do: [['say', 'Die Urne ist leer.']] },
    ] },
    looker('gottesname', 'Wandrelief', 'paper', { wall: 1, x: 0, y: 1.4, z: 0.02 }, 'gottesname', { w: 1.6, h: 0.57, svg: gottesname }),
    locked('kasten', 'Steinkasten', 'chest', { wall: 1, x: 1.8, y: 0, z: 0.4 }, 'kasten', 'Leer.', { stone: true, open: 'ok:kasten' }),
    looker('glyphenschluessel', 'Zeichentafel', 'paper', { wall: 3, x: 0, y: 1.2, z: 0.02 }, 'glyphenschluessel', { w: 1.5, h: 0.93, svg: glyphenschluessel }),
    search('nische', 'Nische', 'niche', { wall: 2, x: -1.5, y: 1.0 }, 'floete', 'In der Nische liegt eine Flöte aus Knochen.', 'Leer.', {}),
    { prop: 'treasure', at: { wall: 2, x: 1.4, z: 0.4 } },
    { prop: 'torch', at: { wall: 1, x: -1.8, y: 1.7 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 3, x: -1.8, y: 1.7 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 3, x: 1.8, y: 1.7 }, p: { lit: true } },
    { prop: 'vines', at: { wall: 0, x: 0, y: 0, z: 0.05 }, p: { w: 4.0, n: 14, len: 1.6, flowers: '#e04080' } },
    { prop: 'fern', at: { wall: 2, x: 2.6, z: 0.3 }, p: { pot: false } },
    { prop: 'moths', at: { wall: 0, x: 0, y: 2.6, z: 1.0 } },
  ],
  hints: [
    hint('seen:flehen', 'Wo sind die Augen des Gottes?', 'Links neben dem Gott hängt eine Tafel.', 'Klicke auf die Tafel des Priesters.'),
    hint('has:floete|schlange_schlaeft', 'Die Schlange schläft nur bei Musik.', 'In einer Wandnische liegt ein Instrument.', 'Klicke auf die Nische.'),
    hint('schlange_schlaeft', 'Spiel der Schlange etwas vor.', 'Benutze die Flöte an der Schlange.', 'Wähle die Knochenflöte und klicke auf die Schlange.'),
    hint('found_urne', 'Die Schlange schläft.', 'Jetzt kommst du an die Urne.', 'Klicke auf die Urne.'),
    hint('ok:kasten', 'Der Kasten hört auf den Namen des Gottes.', 'Das Wandrelief zeigt den Namen in Zeichen, die Zeichentafel übersetzt sie in Laute.', 'Wind – Adler – Jaguar – Sonne – Mais = TOKAL.'),
    hint('raus', 'Zwei Edelsteine, zwei Augenhöhlen.', 'Setze beide in den steinernen Gott.', 'Benutze Smaragd und Rubin am Gott.'),
  ],
  solution: [['click', 'flehen'], ['click', 'nische'], ['use', 'floete', 'schlange'], ['click', 'urne'], ['click', 'gottesname'], ['click', 'glyphenschluessel'], ['click', 'kasten'], ['code', 'kasten', 'TOKAL'], ['use', 'smaragd', 'gott'], ['use', 'rubin', 'gott']],
};

export default {
  id: 'c7',
  title: 'Der Dschungeltempel',
  subtitle: 'Kapitel VII',
  theme: 'jungle',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="jg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c070"/><stop offset="1" stop-color="#3a5a2a"/></linearGradient></defs><rect width="400" height="170" fill="url(#jg1)"/>
    <path d="M130 170 V110 H150 V90 H170 V70 H230 V90 H250 V110 H270 V170 Z" fill="#4a4a36"/><rect x="188" y="120" width="24" height="50" fill="#1a1a10"/><circle cx="200" cy="82" r="7" fill="#2ac070"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50} 170 Q${i * 50 + 10} ${90 + (i % 3) * 15} ${i * 50 + 40} ${70 + (i % 4) * 10} Q${i * 50 + 20} 110 ${i * 50 + 25} 170 Z" fill="#1a3a14" opacity="0.9"/>`).join('')}
    ${Array.from({ length: 6 }, (_, i) => `<path d="M${30 + i * 70} 0 Q${40 + i * 70} 30 ${32 + i * 70} 60" stroke="#2a4a1a" stroke-width="3" fill="none"/>`).join('')}</svg>`,
  prolog: [
    'Tief im Regenwald, drei Tagesmärsche vom nächsten Dorf.',
    'Professor Ortega hat jahrelang nach dem Tempel der Jaguarsonne gesucht. Vor zwei Wochen kam sein letzter Funkspruch: „Gefunden!“ – dann nichts mehr.',
    'Du folgst seinen Spuren und erreichst sein verlassenes Lager. Vor dir erhebt sich, überwuchert von Lianen, eine steinerne Tür. Irgendwo im Lager muss Ortega eine Nachricht hinterlassen haben.',
  ],
  epilog: 'Im Mund des steinernen Gottes liegt kein Gold – sondern Professor Ortega, schlafend, mit einem dicken Notizbuch auf der Brust. „Ich hab mich ausgesperrt“, gesteht er verlegen, als du ihn weckst. Gemeinsam tretet ihr hinaus in den Regenwald. Pepe sitzt schon auf seiner Schulter.',
  rooms: [lager, vorhalle, wasserkammer, kalenderkammer, sonnenkammer, totemhalle, herz],
};
