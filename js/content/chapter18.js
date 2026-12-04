// Kapitel XVIII – Das Luftschiff
import { F, svg, text, esc, I } from './art.js';
import { addIcons, ico, pickup, search, looker, locked, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const INK = '#2a1e14';
const SHIP_ENV = (extra = {}) => ({
  size: [6.0, 6.0, 3.0],
  wall: { type: 'wood', base: '#6a4a30' },
  floor: { type: 'planks', base: '#5a3a24' },
  ceiling: { type: 'beams', base: '#3a2818' },
  fog: '#120c08',
  ambient: 0.24,
  exposure: 1.05,
  particles: 'dust',
  ...extra,
});
const papier = (w, h, inner, bg = '#ece0c4') => svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="#8a6a3a" stroke-width="2"/>${inner}`);
const kopf = (w, t, y = 64, size = 34) => `<text x="${w / 2}" y="${y}" font-family="${F.title}" font-size="${size}" text-anchor="middle" fill="${INK}">${esc(t)}</text>`;
const zeilen = (arr, x, y, size = 26, o = {}) => text(arr.map(esc), { x, y, size, font: o.font || F.serif, color: o.color || INK, anchor: o.anchor || 'start', lh: o.lh || 1.32 });
const ABC12 = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']];

addIcons({
  brecheisen: ico.tool('crowbar'),
  kurbel: I(`<path d="M16 48 L40 24" stroke="#6a6a74" stroke-width="7" stroke-linecap="round"/><path d="M40 24 L52 36" stroke="#6a6a74" stroke-width="7" stroke-linecap="round"/><rect x="48" y="32" width="10" height="16" rx="3" fill="#8a5a2a"/><circle cx="16" cy="48" r="7" fill="#4a4a54"/>`),
  fernglas: I(`<rect x="8" y="22" width="18" height="28" rx="6" fill="#3a3a3a"/><rect x="38" y="22" width="18" height="28" rx="6" fill="#3a3a3a"/><rect x="24" y="28" width="16" height="10" fill="#a8843a"/><circle cx="17" cy="50" r="7" fill="#7ab0d0"/><circle cx="47" cy="50" r="7" fill="#7ab0d0"/>`),
});
addIcons({ zahnrad: I(`<g transform="translate(32 32)"><circle r="16" fill="#a8843a"/>${Array.from({ length: 8 }, (_, i) => `<rect x="-5" y="-24" width="10" height="10" fill="#a8843a" transform="rotate(${i * 45})"/>`).join('')}<circle r="6" fill="#3a2a1a"/></g>`) });

// ===========================================================================
// Raum 1: Der Frachtraum
// ===========================================================================
const FLAGGEN = {
  H: `<rect width="50" height="100" fill="#fff"/><rect x="50" width="50" height="100" fill="#d8282a"/>`,
  O: `<path d="M0 0 H100 V100 Z" fill="#d8282a"/><path d="M0 0 V100 H100 Z" fill="#f0d020"/>`,
  C: `<rect width="100" height="100" fill="#1a3a8a"/><rect y="20" width="100" height="60" fill="#fff"/><rect y="40" width="100" height="20" fill="#d8282a"/>`,
  A: `<rect width="100" height="100" fill="#1a3a8a"/><rect width="40" height="100" fill="#fff"/>`,
  L: `<rect width="100" height="100" fill="#f0d020"/><rect width="50" height="50" fill="#111"/><rect x="50" y="50" width="50" height="50" fill="#111"/>`,
  N: Array.from({ length: 16 }, (_, i) => `<rect x="${(i % 4) * 25}" y="${Math.floor(i / 4) * 25}" width="25" height="25" fill="${(i + Math.floor(i / 4)) % 2 ? '#fff' : '#1a3a8a'}"/>`).join(''),
  E: `<rect width="100" height="50" fill="#1a3a8a"/><rect y="50" width="100" height="50" fill="#d8282a"/>`,
  T: `<rect width="33" height="100" fill="#d8282a"/><rect x="33" width="34" height="100" fill="#fff"/><rect x="67" width="33" height="100" fill="#1a3a8a"/>`,
};
const flagge = (k, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-2" width="104" height="104" fill="#333"/>${FLAGGEN[k]}</g>`;
const FLAG_WORT = ['H', 'O', 'C', 'H'];
const flaggentafel = papier(820, 520, `${kopf(820, 'Signalflaggen der Luftflotte')}${Object.keys(FLAGGEN).map((k, i) => `${flagge(k, 70 + (i % 4) * 190, 110 + Math.floor(i / 4) * 200)}<text x="${120 + (i % 4) * 190}" y="${250 + Math.floor(i / 4) * 200}" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">${k}</text>`).join('')}`);
const kistenaufdruck = svg(760, 380, `<rect width="760" height="380" fill="#a8844a"/><path d="M0 0 L760 380 M760 0 L0 380" stroke="#8a6a3a" stroke-width="16" opacity="0.4"/>${FLAG_WORT.map((k, i) => flagge(k, 70 + i * 170, 90, 1.2)).join('')}<text x="380" y="350" font-family="${F.mono}" font-size="26" text-anchor="middle" fill="#3a2410">WERKZEUG · NUR FÜR DIE MANNSCHAFT</text>`);
const flagSym = (k) => ({ id: k, label: k, svg: svg(100, 100, FLAGGEN[k]) });
const winde = papier(560, 300, zeilen(['Ladeluke:', 'Nur mit der Handkurbel zu öffnen.', 'Kurbel liegt in der Ersatzteilkiste.'], 280, 90, 27, { anchor: 'middle' }));

const fracht = {
  id: 'c18r1',
  title: 'Der Frachtraum',
  intro: 'Du hast dich als blinder Passagier an Bord der „Aurora“ geschlichen. Doch irgendetwas stimmt nicht: Die Motoren stottern, das Schiff schwankt, und niemand antwortet auf dein Klopfen. Zeit, hier herauszukommen.',
  auftrag: 'Öffne die Ladeluke und klettere hinauf zum Passagierdeck. Das Schild neben der Luke verrät, was du dafür brauchst.',
  outro: 'Die Leiter führt in den Salon der Aurora – prachtvoll, aber menschenleer. Von hier aus muss es irgendwie zur Brücke gehen.',
  env: SHIP_ENV({ lights: [{ pos: [0, 2.6, 0], color: '#ffd090', intensity: 2.0, dist: 8, shadow: true }] }),
  items: { brecheisen: { name: 'Brecheisen', icon: 'brecheisen', desc: 'Schwer und rostig.' }, kurbel: { name: 'Handkurbel', icon: 'kurbel', desc: 'Passt auf eine Winde.' } },
  views: { flaggentafel: { title: 'Flaggentafel', svg: flaggentafel }, kiste: { title: 'Kistenaufdruck', svg: kistenaufdruck }, winde: { title: 'Schild', svg: winde } },
  locks: {
    werkzeug: { type: 'dial', title: 'Werkzeugkiste – Buchstabenschloss', wheels: 4, alphabet: Object.keys(FLAGGEN).map(flagSym), code: FLAG_WORT, clues: ['kiste', 'flaggentafel'],
      solve: [['give', 'brecheisen'], ['sound', 'unlock'], ['say', 'Das Schloss springt auf. In der Kiste: ein schweres Brecheisen – damit bekommt man so manchen Deckel auf.']] },
  },
  objects: [
    { id: 'luke', name: 'Ladeluke', prop: 'door', at: { wall: 0, x: 0.6 }, p: { style: 'hatch', color: '#5a4a3a', open: 'raus' }, rules: [
      { use: 'kurbel', do: EXIT_FX('Du steckst die Kurbel auf die Winde und drehst. Knarrend hebt sich die Luke – dahinter eine Leiter hinauf zum Passagierdeck.', 'mech') },
      { do: [['say', 'Die Luke hängt an einer Winde. Ohne Kurbel bewegt sie sich keinen Zentimeter.']] },
    ] },
    looker('winde', 'Schild', 'paper', { wall: 0, x: -0.8, y: 1.5, z: 0.02 }, 'winde', { w: 0.5, h: 0.27, svg: winde }),
    { prop: 'gearwork', at: { wall: 0, x: -0.8, y: 0.7, z: 0.02 }, p: { running: 'raus' } },
    looker('tafel', 'Flaggentafel', 'paper', { wall: 1, x: 0, y: 1.4, z: 0.02 }, 'flaggentafel', { w: 0.82, h: 0.52, svg: flaggentafel }),
    { prop: 'porthole', at: { wall: 1, x: 1.8, y: 1.5, z: 0.02 }, p: { r: 0.3 } },
    { prop: 'barrel', at: { wall: 1, x: -1.8, z: 0.4 }, p: { color: '#5a4a3a' } },
    locked('werkzeugkiste', 'Werkzeugkiste', 'crate', { wall: 2, x: -0.8, z: 0.4 }, 'werkzeug', 'Leer.', { s: 0.8, art: 'kiste' }),
    looker('aufdruck', 'Kistenaufdruck', 'paper', { wall: 2, x: -0.8, y: 0.85, z: 0.81 }, 'kiste', { w: 0.5, h: 0.25, svg: kistenaufdruck }),
    { id: 'ersatzteile', name: 'Ersatzteilkiste', prop: 'crate', at: { wall: 2, x: 1.2, z: 0.4 }, p: { s: 0.7 }, rules: [
      { use: 'brecheisen', if: '!has:kurbel&!raus', do: [['give', 'kurbel'], ['sound', 'door'], ['say', 'Krach! Der Deckel splittert. Zwischen Holzwolle liegt eine Handkurbel – genau das, was das Schild an der Luke verlangt.']] },
      { if: '!has:kurbel&!raus', do: [['say', 'Zugenagelt. Mit bloßen Händen keine Chance.']] },
      { do: [['say', 'Nur noch Holzwolle.']] },
    ] },
    { prop: 'crate', at: { wall: 2, x: 2.2, z: 0.4 }, p: { s: 0.6 } },
    { prop: 'crate', at: { wall: 2, x: 2.2, y: 0.6, z: 0.45 }, p: { s: 0.5 } },
    { prop: 'suitcase', at: { wall: 3, x: -1.2, z: 0.4 }, p: { color: '#6a3a2a', sticker: true } },
    { prop: 'suitcase', at: { wall: 3, x: -0.4, z: 0.4 }, p: { color: '#2a4a5a' } },
    { prop: 'luggagerack', at: { wall: 3, x: 0.8, y: 1.9, z: 0.02 }, p: { w: 2.0 } },
    { prop: 'net', at: { wall: 3, x: 1.4, y: 0.8, z: 0.02 } },
  ],
  hints: [
    hint('ok:werkzeug', 'Auf der Werkzeugkiste sind Signalflaggen gedruckt.', 'Die Flaggentafel an der Wand übersetzt Flaggen in Buchstaben.', 'H – O – C – H: Stelle das Schloss auf HOCH.'),
    hint('has:kurbel|raus', 'Die Ersatzteilkiste ist zugenagelt.', 'Mit dem Brecheisen bekommst du sie auf.', 'Benutze das Brecheisen an der Ersatzteilkiste.'),
    hint('raus', 'Die Kurbel …', 'gehört an die Winde der Ladeluke.', 'Benutze die Kurbel an der Luke.'),
  ],
  solution: [['click', 'aufdruck'], ['click', 'tafel'], ['click', 'werkzeugkiste'], ['code', 'werkzeug', FLAG_WORT], ['use', 'brecheisen', 'ersatzteile'], ['use', 'kurbel', 'luke']],
};

// ===========================================================================
// Raum 2: Der Salon
// ===========================================================================
const GAESTE = ['Lind', 'Moreau', 'Ashford'];
const KABINE_CODE = ['p_lind', 'p_moreau', 'p_ashford'];
const passagierliste = papier(680, 480, `${kopf(680, 'Passagierliste – Kabinen 1 bis 3')}${zeilen(['Prof. Lind, Mme. Moreau, Lady Ashford.', '', 'Notizen des Stewards:', '• Mme. Moreau hat eine höhere Kabinennummer', '   als Prof. Lind.', '• Lady Ashford wollte auf keinen Fall', '   neben dem Professor wohnen.', '', 'Die Kabinen liegen in einer Reihe: 1 – 2 – 3.'], 40, 130, 25)}`);
const stewardzettel = papier(560, 300, zeilen(['Schlüsselbrett:', 'Jeder Kabinenschlüssel an den Haken', 'seines Gastes – dann geht mein', 'Schrank auf.'], 40, 80, 27, { font: F.hand }));
const TREPPE = '271';
const fernsicht = (lens) => svg(800, 460, `<defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8ad0"/><stop offset="1" stop-color="#e8d0b0"/></linearGradient></defs><rect width="800" height="460" fill="url(#hs)"/>
  <ellipse cx="160" cy="120" rx="120" ry="30" fill="#fff" opacity="0.8"/><ellipse cx="600" cy="90" rx="160" ry="34" fill="#fff" opacity="0.7"/><path d="M0 400 Q200 360 400 390 T800 380 V460 H0 Z" fill="#5a7a5a"/>
  ${lens ? `<rect x="330" y="160" width="140" height="230" fill="#c8c0b0"/><path d="M320 160 L400 110 L480 160 Z" fill="#8a3a2a"/><rect x="345" y="200" width="110" height="60" fill="#1a1a1a"/><text x="400" y="244" font-family="${F.mono}" font-size="36" text-anchor="middle" fill="#ffd040">${TREPPE.split('').join(' ')}</text><text x="400" y="300" font-family="${F.serif}" font-size="18" text-anchor="middle" fill="#3a2a1a">Treppe zur Brücke</text>`
    : `<rect x="392" y="360" width="16" height="30" fill="#8a8070"/><path d="M390 360 L400 352 L410 360 Z" fill="#8a3a2a"/><text x="400" y="440" font-family="${F.hand}" font-size="22" text-anchor="middle" fill="#2a2a2a">Ein Turm, ganz weit weg … mit einer Tafel?</text>`}`);
const fensterzettel = papier(560, 300, zeilen(['Hinweis für die Mannschaft:', 'Der Code der Brückentreppe wird', 'täglich am Signalturm unten', 'ausgehängt.'], 280, 80, 26, { anchor: 'middle' }));

const salon = {
  id: 'c18r2',
  title: 'Der Salon',
  intro: 'Samtsessel, ein Grammofon, Kristallgläser, die bei jedem Schwanken klirren. Durch das große Fenster ziehen Wolken vorbei. Kein Mensch weit und breit – die Treppe zur Brücke ist mit einem Codeschloss gesichert.',
  auftrag: 'Öffne die Gittertür zur Treppe – ihr Code wird irgendwo außerhalb des Schiffs ausgehängt. Der Zettel des Stewards am Schlüsselbrett ist ein guter Anfang.',
  outro: 'Die Treppe führt hinab in den Bauch des Schiffs. Es wird heiß und laut: der Maschinenraum. Erst wenn hier alles läuft, kommst du weiter zur Brücke.',
  env: SHIP_ENV({ wall: { type: 'wallpaper', base: '#5a2a2a', accent: '#c8a060' }, floor: { type: 'parquet', base: '#6a4428' }, ceiling: { type: 'plaster', base: '#d8c8b0' }, lights: [{ pos: [0, 2.6, 0], color: '#ffe0b0', intensity: 2.4, dist: 9, shadow: true }] }),
  items: { fernglas: { name: 'Fernglas', icon: 'fernglas', desc: 'Messing, zehnfache Vergrößerung.' } },
  views: { passagierliste: { title: 'Passagierliste', svg: passagierliste }, stewardzettel: { title: 'Zettel', svg: stewardzettel }, fernsicht: { title: 'Blick aus dem Fenster', svg: fernsicht(false), reveal: { item: 'fernglas', mode: 'lens', svg: fernsicht(true), label: 'Durch das Fernglas' } }, fensterzettel: { title: 'Hinweis', svg: fensterzettel } },
  locks: {
    brett: { type: 'connect', title: 'Schlüsselbrett – welcher Schlüssel an welchen Haken?', left: [1, 2, 3].map((n) => ({ id: 'k' + n, label: `Schlüssel Kabine ${n}` })), right: ['Ashford', 'Lind', 'Moreau'].map((n) => ({ id: 'p_' + n.toLowerCase(), label: n })), code: KABINE_CODE, clues: ['stewardzettel', 'passagierliste'],
      solve: [['give', 'fernglas'], ['sound', 'unlock'], ['say', 'Klick! Der Schrank des Stewards öffnet sich. Darin hängt ein Messingfernglas – damit rückt selbst Weitentferntes ganz nah.']] },
    treppe: { type: 'keypad', title: 'Brückentreppe', length: 3, code: TREPPE, clues: ['fensterzettel', 'fernsicht+'],
      solve: [['sound', 'unlock'], ...EXIT_FX('Das Schloss summt, die Gittertür gleitet zur Seite. Die Treppe führt hinab – ins Herz des Schiffs, den Maschinenraum. Von dort geht es weiter zur Brücke.', 'mech')] },
  },
  objects: [
    { id: 'treppentuer', name: 'Gittertür zur Treppe', prop: 'door', at: { wall: 0, x: 1.2 }, p: { style: 'metal', color: '#6a5a3a', deco: 'keypad', open: 'raus' }, rules: [{ if: '!ok:treppe', do: [['lock', 'treppe']] }] },
    { prop: 'gramophone', at: { wall: 0, x: -1.0, y: 0.8, z: 0.25 } },
    { prop: 'sidetable', at: { wall: 0, x: -1.0, z: 0.05 }, p: { color: '#4a2a14' } },
    { id: 'fenster', name: 'Panoramafenster', prop: 'skywindow', at: { wall: 1, x: 0, y: 0.8 }, p: { w: 2.6, h: 1.4, birds: true }, rules: [{ do: [['view', 'fernsicht']] }] },
    looker('fensterzettel', 'Hinweis', 'paper', { wall: 1, x: 2.0, y: 1.5, z: 0.02 }, 'fensterzettel', { w: 0.4, h: 0.22, svg: fensterzettel }),
    { prop: 'armchair', at: { wall: 2, x: -1.2, z: 0.5 }, p: { color: '#6a1a1a' } },
    { prop: 'armchair', at: { wall: 2, x: 1.2, z: 0.5 }, p: { color: '#6a1a1a' } },
    looker('liste', 'Passagierliste', 'paper', { wall: 2, x: 0, y: 0.81, z: 0.4 }, 'passagierliste', { flat: true, w: 0.3, h: 0.21, svg: passagierliste }),
    { prop: 'sidetable', at: { wall: 2, x: 0, z: 0.2 }, p: { color: '#4a2a14' } },
    locked('schrank', 'Schlüsselbrett am Stewardschrank', 'cabinet', { wall: 3, x: 0, z: 0.05 }, 'brett', 'Nur Servietten.', { w: 1.0, h: 1.8, d: 0.5, color: '#4a2a14' }),
    looker('stewardzettel', 'Zettel', 'paper', { wall: 3, x: 1.2, y: 1.4, z: 0.02 }, 'stewardzettel', { w: 0.4, h: 0.22, svg: stewardzettel }),
    { prop: 'rug', at: { floor: true, x: 0, z: 0 }, p: { w: 2.6, d: 1.8, color: '#5a1a1a' } },
  ],
  hints: [
    hint('ok:brett', 'Der Steward hat einen Zettel zum Schlüsselbrett hinterlassen.', 'Die Passagierliste verrät mit zwei Hinweisen, wer in welcher Kabine wohnt.', 'Kabine 1 Lind, Kabine 2 Moreau, Kabine 3 Ashford.'),
    hint('ok:treppe', 'Der Code steht am Signalturm unten – viel zu weit weg.', 'Schau mit dem Fernglas aus dem Panoramafenster.', 'Die Tafel am Signalturm zeigt 2 7 1 – gib 271 an der Gittertür ein.'),
  ],
  solution: [['click', 'stewardzettel'], ['click', 'liste'], ['click', 'schrank'], ['code', 'brett', KABINE_CODE], ['click', 'fensterzettel'], ['click', 'fenster'], ['reveal', 'fernsicht'], ['click', 'treppentuer'], ['code', 'treppe', TREPPE]],
};

// ===========================================================================
// Raum 3: Der Maschinenraum
// ===========================================================================
const DRUCK = [45, 92, 87, 60, 97, 30];
const VENTIL_CODE = DRUCK.map((d) => (d > 80 ? '1' : '0')).join('');
const manometer = (v, i) => {
  const a = (-120 + (v / 120) * 240) * (Math.PI / 180);
  const cx = 130 + (i % 3) * 270, cy = 150 + Math.floor(i / 3) * 250;
  let t = '';
  for (let k = 0; k <= 120; k += 10) { const b = (-120 + (k / 120) * 240) * (Math.PI / 180); const r0 = k % 20 ? 84 : 80; t += `<path d="M${cx + Math.sin(b) * r0} ${cy - Math.cos(b) * r0} L${cx + Math.sin(b) * 90} ${cy - Math.cos(b) * 90}" stroke="#2a2a2a" stroke-width="${k % 20 ? 1.5 : 3}"/>`; }
  for (let k = 0; k <= 120; k += 20) { const b = (-120 + (k / 120) * 240) * (Math.PI / 180); t += `<text x="${cx + Math.sin(b) * 72}" y="${cy - Math.cos(b) * 72 + 6}" font-family="${F.mono}" font-size="15" text-anchor="middle" fill="#2a2a2a">${k}</text>`; }
  return `<circle cx="${cx}" cy="${cy}" r="100" fill="#a8843a"/><circle cx="${cx}" cy="${cy}" r="90" fill="#f4ecd8"/>${t}
    <path d="M${cx} ${cy} L${cx + Math.sin(a) * 58} ${cy - Math.cos(a) * 58}" stroke="#1a1a1a" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="#1a1a1a"/><text x="${cx}" y="${cy + 56}" font-family="${F.title}" font-size="24" text-anchor="middle" fill="#2a2a2a">Kessel ${i + 1}</text>`;
};
const manometerTafel = svg(800, 520, `<rect width="800" height="520" fill="#3a3a40"/>${DRUCK.map(manometer).join('')}`);
const ventilschild = papier(600, 340, zeilen(['NOTFALL – ÜBERDRUCK', '', 'Öffne das Ablassventil jedes Kessels,', 'dessen Druck über 80 liegt.', 'Alle anderen bleiben geschlossen!'], 300, 70, 26, { anchor: 'middle' }));
const DREHZAHL = '180';
const maschinenlog = papier(640, 420, `${kopf(640, 'Maschinenlog')}${zeilen(['Propeller läuft rund: 3 Umdrehungen', 'pro Sekunde.', '', 'Werkzeugschrank: Code ist die Drehzahl', 'pro Minute. (Damit ihn nur kluge Köpfe', 'aufbekommen. – Chefingenieur Brandt)'], 40, 130, 25, { font: F.hand })}`);

const maschine = {
  id: 'c18r3',
  title: 'Der Maschinenraum',
  intro: 'Zischender Dampf, Hitze, ein Dröhnen, das dir durch die Knochen geht. Mehrere Kessel stehen unter gefährlichem Druck, und das Getriebe des Hauptpropellers steht still – ein Zahnrad fehlt.',
  auftrag: 'Bring den Hauptpropeller wieder zum Laufen: Ein Zahnrad fehlt, und die Kessel stehen unter zu hohem Druck. Fang bei den Manometern und dem Warnschild an.',
  outro: 'Die Aurora liegt wieder ruhig in der Luft. Über eine Leiter kletterst du hinauf in den Kartenraum, gleich neben der Brücke.',
  env: SHIP_ENV({ wall: { type: 'metal', base: '#5a5048' }, floor: { type: 'grating', base: '#3a3a3a' }, ceiling: { type: 'beams', base: '#2a2a2a' }, fog: '#0e0a08', ambient: 0.2, particles: null, lights: [{ pos: [0, 2.6, 0], color: '#ffb070', intensity: 2.2, dist: 8, shadow: true }, { pos: [-2.0, 1.0, 0], color: '#ff6030', intensity: 1.2, dist: 4 }] }),
  items: { zahnrad: { name: 'Zahnrad', icon: 'zahnrad', desc: 'Messing, frisch geölt.' } },
  views: { manometer: { title: 'Kesseldruck', svg: manometerTafel }, ventilschild: { title: 'Warnschild', svg: ventilschild }, maschinenlog: { title: 'Maschinenlog', svg: maschinenlog } },
  locks: {
    ventile: { type: 'switches', title: 'Ablassventile der Kessel', rows: 2, cols: 3, look: 'lever', cells: ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'], code: VENTIL_CODE, clues: ['manometer', 'ventilschild'], hint: 'Lege die Hebel der Ventile um, die geöffnet werden sollen.',
      solve: [['sound', 'hiss'], ['if', 'getriebe', [['say', 'Fffffsssss! Dampf schießt aus den Ventilen, die Zeiger sinken.'], ...EXIT_FX('Der Druck stimmt, das Getriebe greift – der Hauptpropeller dröhnt los! Das Schiff stabilisiert sich. Eine Leiter führt hinauf zum Kartenraum.', 'mech')], [['say', 'Fffffsssss! Dampf schießt aus den Ventilen, die Kessel beruhigen sich. Jetzt fehlt dem Getriebe nur noch sein Zahnrad.']]]] },
    schrank: { type: 'keypad', title: 'Werkzeugschrank', length: 3, code: DREHZAHL, clues: ['maschinenlog'],
      solve: [['give', 'zahnrad'], ['sound', 'unlock'], ['say', 'Der Schrank springt auf. Zwischen Schraubenschlüsseln liegt ein Messingzahnrad – es sieht aus, als passe es genau in die Lücke im Getriebe.']] },
  },
  objects: [
    { id: 'getriebe', name: 'Propellergetriebe', prop: 'gearwork', at: { wall: 0, x: 0, y: 0.9, z: 0.02 }, p: { running: 'getriebe' }, rules: [
      { use: 'zahnrad', do: [['take', 'zahnrad'], ['set', 'getriebe'], ['sound', 'mech'], ['say', 'Das Zahnrad rastet ein. Das Getriebe beginnt sich zu drehen …'], ['if', 'ok:ventile', EXIT_FX('Der Druck stimmt, das Getriebe greift – der Hauptpropeller dröhnt los! Das Schiff stabilisiert sich. Eine Leiter führt hinauf zum Kartenraum.', 'mech')], ['if', '!ok:ventile', [['say', 'Das Zahnrad rastet ein – doch die Kessel haben zu viel Druck. Das Getriebe stockt. Erst den Druck ablassen!']]]] },
      { if: '!getriebe', do: [['say', 'Das Getriebe steht still. Eine Lücke zeigt, wo ein Zahnrad fehlt.']] },
      { do: [['say', 'Das Getriebe läuft.']] },
    ] },
    { prop: 'propeller', at: { wall: 0, x: 0, y: 2.3, z: 0.1 }, p: { r: 0.5, on: 'getriebe' } },
    { prop: 'pipes', at: { wall: 0, x: -2.0, z: 0.1 }, p: { vertical: true, color: '#8a6a3a' } },
    looker('manometer', 'Kesseldruck', 'paper', { wall: 1, x: -0.6, y: 1.5, z: 0.02 }, 'manometer', { w: 0.9, h: 0.58, svg: manometerTafel }),
    { id: 'ventile', name: 'Ventilhebel', prop: 'valvepanel', at: { wall: 1, x: 1.4, y: 0.8, z: 0.02 }, p: { done: 'ok:ventile' }, rules: [{ if: '!ok:ventile', do: [['lock', 'ventile']] }, { do: [['say', 'Die Ventile sind richtig gestellt.']] }] },
    looker('ventilschild', 'Warnschild', 'paper', { wall: 1, x: 1.4, y: 1.95, z: 0.02 }, 'ventilschild', { w: 0.5, h: 0.28, svg: ventilschild }),
    { prop: 'steamengine', at: { wall: 2, x: -1.0, z: 0.4 } },
    { prop: 'steam', at: { wall: 2, x: -1.0, y: 1.6, z: 0.6 }, p: { n: 30, color: '#e8e0d8' } },
    locked('werkzeugschrank', 'Werkzeugschrank', 'cabinet', { wall: 2, x: 1.4, z: 0.05 }, 'schrank', 'Nur Schraubenschlüssel.', { w: 0.9, h: 1.8, d: 0.5, color: '#5a5a60' }),
    looker('log', 'Maschinenlog', 'book', { wall: 3, x: 0, y: 0.77, z: 0.5 }, 'maschinenlog', { color: '#3a2a1a' }),
    { prop: 'workbench', at: { wall: 3, x: 0, z: 0.05 } },
    { prop: 'toolwall', at: { wall: 3, x: 0, y: 1.4, z: 0.02 } },
  ],
  hints: [
    hint('ok:ventile', 'Die Kessel stehen unter zu hohem Druck.', 'Lies die sechs Manometer ab und vergleiche mit dem Warnschild.', 'Kessel 2, 3 und 5 liegen über 80 – deren Hebel umlegen.'),
    hint('ok:schrank', 'Im Maschinenlog steht der Schrankcode – als Rechenaufgabe.', '3 Umdrehungen pro Sekunde. Wie viele pro Minute?', '3 × 60 = 180.'),
    hint('getriebe', 'Dem Getriebe fehlt ein Zahnrad.', 'Es liegt im Werkzeugschrank.', 'Benutze das Zahnrad am Getriebe.'),
  ],
  solution: [['click', 'manometer'], ['click', 'ventilschild'], ['click', 'ventile'], ['code', 'ventile', VENTIL_CODE], ['click', 'log'], ['click', 'werkzeugschrank'], ['code', 'schrank', DREHZAHL], ['use', 'zahnrad', 'getriebe']],
};

// ===========================================================================
// Raum 4: Der Kartenraum
// ===========================================================================
const COLS = 'ABCDEF';
const STAEDTE = [['BREMEN', 5, 0], ['BERGEN', 3, 0], ['LINDAU', 1, 0], ['GDANSK', 4, 2], ['TORINO', 0, 5], ['MÜNCHEN', 5, 5]];
const START = [2, 3];
const ZIEL = 'BERGEN';
const CS = 90;
const seekarte = svg(760, 720, `<rect width="760" height="720" fill="#e8d8b0"/><rect x="100" y="100" width="${6 * CS}" height="${6 * CS}" fill="#c8d8c0"/>
  ${Array.from({ length: 7 }, (_, i) => `<path d="M100 ${100 + i * CS} H${100 + 6 * CS}" stroke="#8a7a5a" stroke-width="2"/><path d="M${100 + i * CS} 100 V${100 + 6 * CS}" stroke="#8a7a5a" stroke-width="2"/>`).join('')}
  ${COLS.split('').map((c, i) => `<text x="${145 + i * CS}" y="86" font-family="${F.title}" font-size="28" text-anchor="middle" fill="${INK}">${c}</text>`).join('')}
  ${[1, 2, 3, 4, 5, 6].map((r, i) => `<text x="74" y="${155 + i * CS}" font-family="${F.title}" font-size="28" text-anchor="middle" fill="${INK}">${r}</text>`).join('')}
  ${STAEDTE.map(([n, x, y]) => `<circle cx="${145 + x * CS}" cy="${132 + y * CS}" r="9" fill="#8a1a1a"/><text x="${145 + x * CS}" y="${170 + y * CS}" font-family="${F.serif}" font-size="15" text-anchor="middle" fill="${INK}">${n}</text>`).join('')}
  <g transform="translate(${145 + START[0] * CS} ${135 + START[1] * CS})"><ellipse rx="34" ry="13" fill="#a8a0a0" stroke="#3a3a3a" stroke-width="2"/><rect x="-10" y="10" width="20" height="8" fill="#5a3a1a"/></g><text x="${145 + START[0] * CS}" y="${182 + START[1] * CS}" font-family="${F.hand}" font-size="18" text-anchor="middle" fill="#1a3a8a">Aurora (jetzt)</text>
  <g transform="translate(690 160)"><path d="M0 -40 L12 0 L0 -8 L-12 0 Z" fill="#8a1a1a"/><text x="0" y="-48" font-family="${F.title}" font-size="24" text-anchor="middle" fill="${INK}">N</text></g>
  <text x="380" y="${100 + 6 * CS + 50}" font-family="${F.serif}" font-size="22" text-anchor="middle" fill="${INK}">1 Feld = 20 Flugminuten</text>`);
const logbuch = papier(680, 460, `${kopf(680, 'Logbuch – letzter Eintrag')}${zeilen(['Sturm voraus! Neuer Kurs zum Notlanden:', '', '1. Zwei Felder nach Osten,', '2. dann drei Felder nach Norden,', '3. zuletzt ein Feld nach Westen.', '', 'Kursrechner mit Zielhafen und Ankunftszeit', 'füttern, dann übernimmt der Autopilot.   – Kpt. Vance'], 40, 120, 24, { font: F.hand })}`);
const STRECKE = 2 + 3 + 1;
const JETZT = [8, 35];
const ANKUNFT_MIN = JETZT[0] * 60 + JETZT[1] + STRECKE * 20;
const ANKUNFT = [String(((Math.floor(ANKUNFT_MIN / 60) - 1) % 12) + 1), String(ANKUNFT_MIN % 60).padStart(2, '0')];
const bordUhr = svg(400, 400, `<circle cx="200" cy="200" r="196" fill="#a8843a"/><circle cx="200" cy="200" r="176" fill="#f4ecd8"/>${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<text x="${200 + Math.sin(a) * 145}" y="${212 - Math.cos(a) * 145}" font-family="${F.serif}" font-size="34" text-anchor="middle" fill="${INK}">${i || 12}</text>`; }).join('')}
  <path d="M200 200 L${200 + Math.sin(((JETZT[0] + JETZT[1] / 60) / 12) * Math.PI * 2) * 80} ${200 - Math.cos(((JETZT[0] + JETZT[1] / 60) / 12) * Math.PI * 2) * 80}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M200 200 L${200 + Math.sin((JETZT[1] / 60) * Math.PI * 2) * 130} ${200 - Math.cos((JETZT[1] / 60) * Math.PI * 2) * 130}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="200" r="9" fill="${INK}"/><text x="200" y="290" font-family="${F.title}" font-size="22" text-anchor="middle" fill="${INK}">BORDZEIT</text>`);

const karten = {
  id: 'c18r4',
  title: 'Der Kartenraum',
  intro: 'Karten, Zirkel, ein riesiger Globus. Auf dem Kartentisch liegt das Logbuch des Kapitäns, aufgeschlagen. Draußen türmen sich schwarze Wolken. Die Brücke ist verriegelt, bis der Kursrechner einen neuen Kurs hat.',
  auftrag: 'Füttere den Kursrechner mit einem neuen Zielhafen und der Ankunftszeit, damit sich die Tür zur Brücke entriegelt. Das aufgeschlagene Logbuch des Kapitäns ist ein guter Anfang.',
  outro: 'Die Tür zur Brücke springt auf. Durch die großen Scheiben siehst du schon die Küste – und die Gewitterfront, die auf euch zurollt.',
  env: SHIP_ENV({ wall: { type: 'wood', base: '#7a5a3a' }, lights: [{ pos: [0, 2.6, 0], color: '#ffe0b0', intensity: 2.2, dist: 8, shadow: true }] }),
  items: {},
  views: { seekarte: { title: 'Luftkarte', svg: seekarte }, logbuch: { title: 'Logbuch', svg: logbuch }, borduhr: { title: 'Bordzeit', svg: bordUhr } },
  locks: {
    ziel: { type: 'text', title: 'Kursrechner – Zielhafen', length: ZIEL.length, code: ZIEL, clues: ['logbuch', 'seekarte'],
      solve: [['sound', 'tick'], ['if', 'ok:ankunft', [['say', 'Ratter, ratter – der Kursrechner nimmt den Zielhafen an.'], ...EXIT_FX('Der Autopilot klickt ein. Das Schiff dreht bei, weg vom Sturm. Die Tür zur Brücke entriegelt sich.', 'mech')], [['say', 'Ratter, ratter – der Kursrechner nimmt den Zielhafen an. Jetzt will er noch die Ankunftszeit wissen.']]]] },
    ankunft: { type: 'clock', title: 'Kursrechner – Ankunftszeit', wheels: 2, alphabets: ABC12, code: ANKUNFT, clues: ['logbuch', 'seekarte', 'borduhr'],
      solve: [['sound', 'tick'], ['if', 'ok:ziel', [['say', 'Die Ankunftszeit rastet ein.'], ...EXIT_FX('Der Autopilot klickt ein. Das Schiff dreht bei, weg vom Sturm. Die Tür zur Brücke entriegelt sich.', 'mech')], [['say', 'Die Ankunftszeit rastet ein. Jetzt fehlt nur noch der Zielhafen.']]]] },
  },
  objects: [
    { prop: 'door', at: { wall: 0, x: 1.2 }, p: { style: 'wood', color: '#4a2a14', open: 'raus' } },
    { id: 'rechner', name: 'Kursrechner', prop: 'gearwork', at: { wall: 0, x: -0.9, y: 0.8, z: 0.02 }, p: { running: 'raus' }, rules: [{ if: '!ok:ziel', do: [['lock', 'ziel']] }, { if: '!ok:ankunft', do: [['lock', 'ankunft']] }, { do: [['say', 'Der Kurs ist gesetzt.']] }] },
    { id: 'uhr', name: 'Bordzeit-Uhr', prop: 'wallclock', at: { wall: 1, x: 0, y: 2.0, z: 0.02 }, p: { r: 0.3, art: 'borduhr' }, rules: [{ do: [['view', 'borduhr']] }] },
    { prop: 'skywindow', at: { wall: 1, x: 0, y: 0.7 }, p: { w: 2.0, h: 1.0, sunset: true } },
    looker('karte', 'Luftkarte', 'paper', { wall: 2, x: 0, y: 0.77, z: 0.55 }, 'seekarte', { flat: true, w: 0.6, h: 0.57, svg: seekarte }),
    { prop: 'table', at: { wall: 2, x: 0, z: 0.25 }, p: { w: 1.6, d: 0.9, color: '#4a2a14' } },
    looker('logbuch', 'Logbuch', 'book', { wall: 2, x: 0.6, y: 0.77, z: 0.45 }, 'logbuch', { color: '#5a1a1a' }),
    { prop: 'globe', at: { wall: 3, x: -1.2, z: 0.5 } },
    { prop: 'bookshelf', at: { wall: 3, x: 1.0, z: 0.05 }, p: { w: 1.4, h: 2.0 } },
    { prop: 'map', at: { wall: 2, x: -1.8, y: 1.5, z: 0.02 }, p: { w: 1.0, h: 0.7 } },
  ],
  hints: [
    hint('ok:ziel', 'Das Logbuch beschreibt den neuen Kurs in Schritten.', 'Starte auf der Luftkarte bei der Aurora (C4). Norden ist oben.', 'C4 → E4 → E1 → D1: Bergen.'),
    hint('ok:ankunft', 'Wie lange dauert der Flug?', 'Zähle die Felder des Kurses (1 Feld = 20 Minuten) und addiere sie zur Bordzeit.', '6 Felder = 2 Stunden; 8:35 + 2:00 = 10:35.'),
  ],
  solution: [['click', 'logbuch'], ['click', 'karte'], ['click', 'uhr'], ['click', 'rechner'], ['code', 'ziel', ZIEL], ['click', 'rechner'], ['code', 'ankunft', ANKUNFT]],
};

// ===========================================================================
// Raum 5: Die Brücke
// ===========================================================================
const LANDEMARKEN = [['Leuchtturm', 135], ['Kirchturm', 225], ['Funkmast', 45], ['Windmühle', 315]];
const KURS = '135';
const kompassrose = svg(640, 640, `<rect width="640" height="640" fill="#1a2a3a"/><circle cx="320" cy="320" r="250" fill="#e8dcc0" stroke="#a8843a" stroke-width="10"/>
  ${Array.from({ length: 72 }, (_, i) => { const a = (i * 5 * Math.PI) / 180; const l = i % 9 === 0 ? 24 : i % 3 === 0 ? 14 : 7; return `<path d="M${320 + Math.sin(a) * 250} ${320 - Math.cos(a) * 250} L${320 + Math.sin(a) * (250 - l)} ${320 - Math.cos(a) * (250 - l)}" stroke="${INK}" stroke-width="2"/>`; }).join('')}
  <path d="M320 140 L340 320 L320 500 L300 320 Z" fill="#c8b080"/><path d="M140 320 L320 300 L500 320 L320 340 Z" fill="#c8b080"/>
  ${LANDEMARKEN.map(([, d]) => { const a = (d * Math.PI) / 180; return `<path d="M${320 + Math.sin(a) * 40} ${320 - Math.cos(a) * 40} L${320 + Math.sin(a) * 226} ${320 - Math.cos(a) * 226}" stroke="#1a3a8a" stroke-width="2" stroke-dasharray="8 6"/>`; }).join('')}
  ${[['N', 0], ['O', 90], ['S', 180], ['W', 270]].map(([t, d]) => { const a = (d * Math.PI) / 180; return `<text x="${320 + Math.sin(a) * 200}" y="${332 - Math.cos(a) * 200}" font-family="${F.title}" font-size="40" text-anchor="middle" fill="#8a1a1a">${t}</text><text x="${320 + Math.sin(a) * 150}" y="${328 - Math.cos(a) * 150}" font-family="${F.mono}" font-size="18" text-anchor="middle" fill="${INK}">${d}°</text>`; }).join('')}
  ${LANDEMARKEN.map(([n, d]) => { const a = (d * Math.PI) / 180; return `<text x="${320 + Math.sin(a) * 110}" y="${326 - Math.cos(a) * 110}" font-family="${F.hand}" font-size="22" text-anchor="middle" fill="#1a3a8a" stroke="#e8dcc0" stroke-width="6" paint-order="stroke">${n}</text>`; }).join('')}`);
const funkspruch = papier(620, 360, `${kopf(620, 'FUNKSPRUCH – BERGEN')}${zeilen(['Aurora, Landeplatz frei.', 'Fliegen Sie direkt auf den Leuchtturm zu.', 'Kurs am Steuerrad in Grad einstellen.'], 40, 140, 26, { font: F.mono })}`);
const LANDUNG = ['motor', 'gas', 'licht', 'seile', 'anker'];
const SCHRITTE = { motor: 'Motoren drosseln', gas: 'Gas ablassen', licht: 'Landelichter an', seile: 'Halteseile auswerfen', anker: 'Anker werfen' };
const landeHandbuch = papier(700, 500, `${kopf(700, 'Handbuch – Landung')}${zeilen(['• Der Anker kommt immer ganz zum Schluss.', '• Die Halteseile wirft man erst aus,', '   wenn die Landelichter brennen.', '• Bevor man Gas ablässt, müssen', '   die Motoren gedrosselt sein.', '• Die Landelichter schaltet man direkt', '   nach dem Gasablassen ein – nie früher.'], 40, 130, 25)}`);
const telegrafSvg = svg(400, 400, `<circle cx="200" cy="200" r="196" fill="#f0e8d0"/><circle cx="200" cy="200" r="190" fill="none" stroke="#a8843a" stroke-width="8"/>${['LANDEN', 'LANGSAM', 'HALT', 'HALB', 'VOLL'].map((t, i) => { const a = (-60 + i * 30) * Math.PI / 180; return `<text x="${200 + Math.sin(a) * 140}" y="${210 - Math.cos(a) * 140}" font-family="${F.title}" font-size="24" text-anchor="middle" fill="#2a1e14">${t}</text>`; }).join('')}<circle cx="200" cy="200" r="12" fill="#2a1e14"/>`);
const hoehenmesser = svg(400, 400, `<circle cx="200" cy="200" r="196" fill="#1a1a1a"/><circle cx="200" cy="200" r="180" fill="#f4ecd8"/>${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<text x="${200 + Math.sin(a) * 145}" y="${212 - Math.cos(a) * 145}" font-family="${F.mono}" font-size="30" text-anchor="middle" fill="#2a1e14">${i}</text>`; }).join('')}<path d="M200 200 L290 120" stroke="#2a1e14" stroke-width="6" stroke-linecap="round"/><text x="200" y="290" font-family="${F.title}" font-size="22" text-anchor="middle" fill="#2a1e14">HÖHE × 100 m</text>`);
const hebelSym = (id) => ({ id, label: SCHRITTE[id], color: '#5a4030' });

const bruecke = {
  id: 'c18r5',
  title: 'Die Brücke',
  intro: 'Endlich – die Brücke! Doch der Kapitänsstuhl ist leer, das Steuerrad dreht sich frei. Durch die Scheiben siehst du die Küste, dahinter den Sturm. Du musst die Aurora selbst landen.',
  auftrag: 'Lande die Aurora sicher: Stell den richtigen Kurs ein und bediene die Landehebel in der richtigen Reihenfolge. Auf dem Beistelltisch liegt ein Funkspruch aus Bergen.',
  outro: 'Die Motoren verstummen, der Sturm zieht vorüber. Du hast die Aurora ganz allein sicher auf den Boden gebracht.',
  env: SHIP_ENV({ wall: { type: 'wood', base: '#5a3a24' }, floor: { type: 'parquet', base: '#5a3a24' }, ambient: 0.3, lights: [{ pos: [0, 2.6, 0], color: '#ffe8c0', intensity: 2.2, dist: 8, shadow: true }, { pos: [0, 1.6, -2.4], color: '#c0d8ff', intensity: 1.4, dist: 5 }] }),
  items: {},
  views: { hoehe: { title: 'Höhenmesser', svg: hoehenmesser }, kompass: { title: 'Kompassrose', svg: kompassrose }, funkspruch: { title: 'Funkspruch', svg: funkspruch }, handbuch: { title: 'Handbuch', svg: landeHandbuch } },
  locks: {
    kurs: { type: 'dial', title: 'Steuerrad – Kurs in Grad', wheels: 3, alphabet: '0123456789'.split(''), code: KURS.split(''), clues: ['funkspruch', 'kompass'],
      solve: [['sound', 'mech'], ['if', 'ok:landung', [['say', 'Das Steuerrad rastet ein. Die Aurora dreht langsam auf den Leuchtturm zu.'], ...EXIT_FX('Mit einem sanften Ruck setzt die Aurora auf. Die Halteseile spannen sich, der Anker greift. Draußen jubeln Menschen – und der Sturm zieht knapp an Bergen vorbei.', 'success')], [['say', 'Das Steuerrad rastet ein. Die Aurora dreht langsam auf den Leuchtturm zu – jetzt muss sie nur noch heil hinunter.']]]] },
    landung: { type: 'sequence', mode: 'buttons', title: 'Landehebel – in welcher Reihenfolge?', length: 5, buttons: ['gas', 'anker', 'motor', 'seile', 'licht'].map(hebelSym), code: LANDUNG, clues: ['handbuch'],
      solve: [['sound', 'mech'], ['if', 'ok:kurs', [['say', 'Hebel für Hebel – die Aurora sinkt kontrolliert.'], ...EXIT_FX('Mit einem sanften Ruck setzt die Aurora auf. Die Halteseile spannen sich, der Anker greift. Draußen jubeln Menschen – und der Sturm zieht knapp an Bergen vorbei.', 'success')], [['say', 'Hebel für Hebel – die Aurora sinkt kontrolliert. Doch ohne richtigen Kurs verfehlt sie den Landeplatz.']]]] },
  },
  objects: [
    { prop: 'skywindow', at: { wall: 0, x: 0, y: 0.8 }, p: { w: 4.4, h: 1.6, birds: true } },
    { id: 'steuerrad', name: 'Steuerrad', prop: 'shipwheel', at: { wall: 0, x: 0, y: 0, z: 1.2 }, p: { color: '#6a3a1a' }, rules: [{ if: '!ok:kurs', do: [['lock', 'kurs']] }, { do: [['say', 'Kurs 135 – direkt auf den Leuchtturm.']] }] },
    looker('kompass', 'Kompassrose', 'paper', { wall: 1, x: -0.8, y: 1.5, z: 0.02 }, 'kompass', { w: 0.64, h: 0.64, svg: kompassrose }),
    { id: 'telegraf', name: 'Landehebel', prop: 'telegraph', at: { wall: 1, x: 1.2, z: 0.5 }, p: { svg: telegrafSvg }, rules: [{ if: '!ok:landung', do: [['lock', 'landung']] }, { do: [['say', 'Alle Hebel stehen auf Landung.']] }] },
    looker('funkspruch', 'Funkspruch', 'paper', { wall: 2, x: -0.6, y: 0.81, z: 0.35 }, 'funkspruch', { flat: true, w: 0.3, h: 0.17, svg: funkspruch }),
    { prop: 'sidetable', at: { wall: 2, x: -0.6, z: 0.15 }, p: { color: '#4a2a14' } },
    { prop: 'morsekey', at: { wall: 2, x: 0.6, y: 0.8, z: 0.25 } },
    { prop: 'porthole', at: { wall: 2, x: -1.8, y: 1.6, z: 0.02 }, p: { r: 0.28 } },
    { prop: 'porthole', at: { wall: 3, x: 2.0, y: 1.6, z: 0.02 }, p: { r: 0.28 } },
    { prop: 'sidetable', at: { wall: 2, x: 0.6, z: 0.05 }, p: { color: '#4a2a14' } },
    looker('handbuch', 'Handbuch', 'book', { wall: 3, x: 0.8, y: 0.81, z: 0.3 }, 'handbuch', { color: '#1a3a5a' }),
    { prop: 'sidetable', at: { wall: 3, x: 0.8, z: 0.1 }, p: { color: '#4a2a14' } },
    { prop: 'armchair', at: { wall: 3, x: -0.8, z: 0.5 }, p: { color: '#3a2a1a' } },
    { prop: 'gauge', at: { wall: 3, x: -0.8, y: 1.8, z: 0.02 }, p: { art: 'hoehe' } },
  ],
  hints: [
    hint('ok:kurs', 'Der Funkspruch sagt, worauf du zufliegen sollst.', 'Auf der Kompassrose ist der Leuchtturm eingezeichnet – zwischen Ost und Süd.', 'Genau zwischen 90° und 180°: 135°.'),
    hint('ok:landung', 'Das Handbuch beschreibt die Landung – aber nicht der Reihe nach.', 'Anker ist zuletzt. Licht direkt nach Gas, Seile nach Licht, Motoren vor Gas.', 'Motoren, Gas, Lichter, Seile, Anker.'),
  ],
  solution: [['click', 'funkspruch'], ['click', 'kompass'], ['click', 'steuerrad'], ['code', 'kurs', KURS.split('')], ['click', 'handbuch'], ['click', 'telegraf'], ['code', 'landung', LANDUNG]],
};

export default {
  id: 'c18',
  title: 'Das Luftschiff',
  subtitle: 'Kapitel XVIII',
  theme: 'airship',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a6a"/><stop offset="0.7" stop-color="#e0a070"/><stop offset="1" stop-color="#f0d0a0"/></linearGradient></defs><rect width="400" height="170" fill="url(#a18)"/>
    <ellipse cx="80" cy="130" rx="70" ry="14" fill="#fff" opacity="0.5"/><ellipse cx="330" cy="150" rx="90" ry="16" fill="#fff" opacity="0.5"/>
    <ellipse cx="200" cy="70" rx="120" ry="34" fill="#b8a890" stroke="#5a4a3a" stroke-width="3"/><path d="M90 70 H310 M110 50 Q200 40 290 50 M110 90 Q200 100 290 90" stroke="#8a7a60" stroke-width="2" fill="none"/>
    <path d="M320 70 L350 50 L350 90 Z" fill="#8a7a60"/><rect x="170" y="104" width="60" height="18" rx="4" fill="#5a3a24"/><path d="M175 104 L185 98 M225 104 L215 98" stroke="#3a2a1a" stroke-width="2"/>
    <circle cx="160" cy="113" r="6" fill="#3a3a3a"/><text x="200" y="74" font-family="serif" font-size="16" text-anchor="middle" fill="#3a2a1a">AURORA</text></svg>`,
  prolog: [
    'Die Zeitungen nennen sie „die schönste Dame der Lüfte“: die Aurora, ein Luftschiff mit Salon, Kabinen und Panoramafenstern. Ein Ticket kannst du dir nicht leisten – also schleichst du dich in den Frachtraum.',
    'Mitten in der Nacht weckt dich ein Ruck. Die Motoren stottern. Durch ein Bullauge siehst du die Rettungsgondel davonschweben – mit der gesamten Mannschaft.',
    'Du bist allein an Bord. Und vor dir braut sich ein Sturm zusammen. Zuerst musst du raus aus dem dunklen Frachtraum.',
  ],
  epilog: 'Am nächsten Morgen steht es in allen Zeitungen: „Blinder Passagier landet die Aurora!“ Die Reederei schenkt dir ein Ticket auf Lebenszeit. Kapitän Vance, dessen Gondel sicher an der Küste landete, schüttelt dir die Hand: „Wenn du je einen Job suchst …“',
  rooms: [fracht, salon, maschine, karten, bruecke],
};
