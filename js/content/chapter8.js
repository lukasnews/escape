// Kapitel VIII – Zirkus Fantastico
import { F, svg, text, esc, I } from './art.js';
import { note, addIcons, ico, pickup, search, looker, locked, useOn, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const CIRCUS_ENV = (extra = {}) => ({
  size: [6.4, 6.4, 3.6],
  wall: { type: 'wallpaper', base: '#8a1a22', accent: '#e8d8b8' },
  floor: { type: 'planks', base: '#6a4a2a' },
  ceiling: { type: 'dome', base: '#5a1218' },
  fog: '#0c0606',
  ambient: 0.2,
  exposure: 1.05,
  particles: 'dust',
  trim: '#c9a23a',
  ...extra,
});
const INK = '#2a1a10';
const FARBE = { rot: '#d02a2a', gelb: '#f0c020', blau: '#2a5ad0', gruen: '#2aa04a', weiss: '#f4f0e8', lila: '#8a3ac0' };
const FNAME = { rot: 'Rot', gelb: 'Gelb', blau: 'Blau', gruen: 'Grün', weiss: 'Weiß', lila: 'Lila' };
const poster = (w, h, inner, bg = '#f0e0b0') => svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="12" y="12" width="${w - 24}" height="${h - 24}" fill="none" stroke="#a01a1a" stroke-width="8"/>${inner}`);

addIcons({
  nadel: I(`<path d="M12 52 L50 14" stroke="#c8ccd4" stroke-width="3" stroke-linecap="round"/><ellipse cx="48" cy="16" rx="4" ry="2" fill="none" stroke="#888" stroke-width="1.5" transform="rotate(-45 48 16)"/><circle cx="12" cy="52" r="5" fill="#d02a2a"/>`),
  kurbel: I(`<path d="M14 50 V20 H44" stroke="#c9a23a" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="40" y="14" width="10" height="20" rx="4" fill="#d02a2a"/>`),
  vorhangschluessel: ico.key('#d8b040'),
  garderobenschluessel: ico.key('#b0b4bc', 'square'),
  zauberstab: I(`<path d="M10 54 L50 14" stroke="#111" stroke-width="7" stroke-linecap="round"/><path d="M42 22 L50 14" stroke="#f4f4f4" stroke-width="7" stroke-linecap="round"/><path d="M54 6 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1 Z" fill="#f0d040"/>`),
  kabinettschluessel: ico.key('#8a3ac0'),
  ...Object.fromEntries([11, 17, 26, 32].map((n) => ['sack' + n, I(`<path d="M16 20 Q32 12 48 20 L52 54 Q32 62 12 54 Z" fill="#c8b080" stroke="#5a4a2a" stroke-width="2"/><path d="M24 18 Q32 8 40 18" stroke="#5a4a2a" stroke-width="3" fill="none"/><text x="32" y="46" font-family="${F.sans}" font-size="15" font-weight="700" text-anchor="middle" fill="#2a1a0a">${n}</text>`)])),
  torschluessel: ico.key('#e0b030', 'square'),
});

// ===========================================================================
// Raum 1: Die Manege
// ===========================================================================
const PODESTE = [['blau', 0.62, -1.8], ['rot', 0.22, -0.6], ['gruen', 0.86, 0.6], ['gelb', 0.42, 1.8]];
const DRESSUR = ['gruen', 'blau', 'gelb', 'rot'];
const dressurzettel = note(['Für den Vorhang hinter der Bühne:', '', 'Die Farben der Seehundbälle –', 'vom höchsten Podest', 'zum niedrigsten.', '', 'Nicht vergessen, Bruno!', '                  – Dompteurin Ilka'], { w: 560, size: 30 });

const manege = {
  id: 'c8r1',
  title: 'Die Manege',
  intro: 'Die Vorstellung ist vorbei, das Publikum fort, die Lichter gedimmt. Der Ausgang zum Platz ist verriegelt – nur der Vorhang zur Bühne bleibt. Aber auch der ist mit einer Kette gesichert.',
  auftrag: 'Du musst hinter den Vorhang zur Bühne – doch er ist doppelt gesichert: mit einem Farbschloss und einem Vorhängeschloss. Vielleicht hat jemand vom Zirkus eine Notiz hinterlassen.',
  outro: 'Hinter dem Vorhang riecht es nach Puder und Haarspray. Du stehst in der Garderobe der Artistinnen und Artisten.',
  env: CIRCUS_ENV({ ambient: 0.2, lights: [{ pos: [0, 3.2, 0], color: '#fff0d0', intensity: 3.6, dist: 11, shadow: true }, { pos: [-2.4, 2.0, -2.4], color: '#ff6a8a', intensity: 1.2, dist: 6 }] }),
  items: {
    dressurzettel: { name: 'Zettel der Dompteurin', icon: 'dressurzettel', desc: 'Eine Notiz für Bruno.', view: 'dressurzettel' },
    nadel: { name: 'Nähnadel', icon: 'nadel', desc: 'Eine lange, spitze Nadel.' },
    kurbel: { name: 'Kleine Kurbel', icon: 'kurbel', desc: 'Eine goldene Kurbel mit rotem Griff.' },
    vorhangschluessel: { name: 'Messingschlüssel', icon: 'vorhangschluessel', desc: 'Ein kleiner Schlüssel. Anhänger: „Vorhang“.' },
  },
  views: { dressurzettel: { title: 'Zettel der Dompteurin', svg: dressurzettel } },
  locks: {
    vorhang: {
      type: 'sequence', mode: 'buttons', title: 'Vorhang – Farbschloss', length: 4,
      buttons: Object.keys(FARBE).map((id) => ({ id, label: FNAME[id], color: FARBE[id] })),
      code: DRESSUR, clues: ['dressurzettel'],
      solve: gateSolve('aufgeschlossen', 'Das Farbschloss klickt auf – Ilkas Seehunde hätten applaudiert.', 'Du ziehst den schweren Samtvorhang beiseite und schlüpfst hinter die Bühne.'),
    },
  },
  objects: [
    gate({ id: 'vorhang', name: 'Bühnenvorhang', prop: 'curtains', at: { wall: 0, x: 0, y: 0 }, p: { w: 2.4, h: 3.2, color: '#8a0a1a', tied: 'raus' }, lock: 'vorhang', item: 'vorhangschluessel', flag: 'aufgeschlossen',
      useMsg: 'Das Vorhängeschloss an der Kette springt auf. Doch das zweite Schloss – mit Farbtasten – bleibt zu.', needItemMsg: 'Das Farbschloss ist offen, aber die Kette hängt noch an einem Vorhängeschloss.', exitMsg: 'Du ziehst den schweren Samtvorhang beiseite und schlüpfst hinter die Bühne.' }),
    { prop: 'bulbs', at: { wall: 0, x: 0, y: 3.2, z: 0.05 }, p: { w: 3.2, n: 16 } },
    { prop: 'flagline', at: { wall: 0, x: 0, y: 0 }, p: { x0: -3.0, y0: 3.2, x1: -1.4, y1: 2.5 } },
    { prop: 'flagline', at: { wall: 0, x: 0, y: 0 }, p: { x0: 1.4, y0: 2.5, x1: 3.0, y1: 3.2 } },
    ...PODESTE.map(([col, h, x]) => ({ id: 'podest_' + col, name: 'Podest', prop: 'podium', at: { wall: 1, x, z: 0.6 }, p: { h, r: 0.32 }, rules: [{ do: [['say', `Ein Podest für die Seehunde. Darauf liegt ein ${FNAME[col].toLowerCase()}er Ball.`]] }] })),
    ...PODESTE.map(([col, h, x]) => ({ prop: 'circusball', at: { wall: 1, x, y: h, z: 0.6 }, p: { r: 0.18, colors: [FARBE[col], FARBE[col]] } })),
    pickup('zettel', 'Zettel am Pfosten', 'paper', { wall: 2, x: -1.6, y: 1.3, z: 0.02 }, 'dressurzettel', 'Ein Zettel, mit Klebeband an den Pfosten geklebt.', { w: 0.34, h: 0.3, svg: dressurzettel }),
    { prop: 'box', at: { wall: 2, x: -1.6, y: 0, z: 0.05 }, p: { w: 0.12, h: 2.6, d: 0.12, color: '#c9a23a' } },
    { prop: 'table', at: { wall: 2, x: 0.8, z: 0.4 }, p: { w: 1.2, d: 0.6, h: 0.8, color: '#6a1a1a' } },
    pickup('nadelkissen', 'Nadelkissen', 'box', { wall: 2, x: 0.6, y: 0.8, z: 0.45 }, 'nadel', 'Du ziehst eine lange Nadel aus dem Nadelkissen.', { w: 0.14, h: 0.08, d: 0.14, color: '#d02a2a' }),
    { id: 'jackbox', name: 'Schachtelteufel', prop: 'jackbox', at: { wall: 2, x: 1.2, y: 0.8, z: 0.45 }, p: { open: 'found_jackbox' }, rules: [
      { use: 'kurbel', if: '!found_jackbox', do: [['take', 'kurbel'], ['set', 'found_jackbox'], ['give', 'vorhangschluessel'], ['sound', 'chime'], ['say', 'Du kurbelst – eine Melodie klimpert, und PENG! Ein Clown springt heraus. In seiner Hand: ein kleiner Messingschlüssel.']] },
      { if: '!found_jackbox', do: [['say', 'Ein Schachtelteufel. Die Kurbel an der Seite fehlt.']] },
      { do: [['say', 'Der Clown wackelt fröhlich.']] },
    ] },
    { id: 'ballon', name: 'Schwerer roter Ballon', prop: 'balloons', at: { wall: 3, x: 1.4, y: 0, z: 0.4 }, show: '!geplatzt', p: { n: 1, colors: ['#d02a2a'] }, rules: [
      { use: 'nadel', do: [['set', 'geplatzt'], ['give', 'kurbel'], ['sound', 'wrong'], ['say', 'PENG! Der Ballon platzt – und etwas Goldenes fällt klimpernd heraus: eine kleine Kurbel!']] },
      { do: [['say', 'Dieser Ballon hängt seltsam tief. Etwas Kleines klappert darin.']] },
    ] },
    { prop: 'balloons', at: { wall: 3, x: -1.2, y: 0, z: 0.4 }, p: { n: 5 } },
    { prop: 'rugwave', at: { floor: true, x: 0, z: 0.2 }, p: { w: 3.2, d: 2.4, color: '#c0242a' } },
    { prop: 'bulbs', at: { wall: 2, x: 0, y: 3.2, z: 0.05 }, p: { w: 3.2, n: 16 } },
    { prop: 'circusball', at: { wall: 3, x: 0.2, z: 0.5 }, p: { r: 0.3, star: true } },
  ],
  hints: [
    hint('has:dressurzettel', 'Das Farbschloss braucht vier Farben. Hat jemand die Reihenfolge notiert?', 'An einem Pfosten klebt ein Zettel.', 'Klicke auf den Zettel am Pfosten.'),
    hint('ok:vorhang', 'Schau dir die Podeste genau an.', 'Vom höchsten zum niedrigsten: Grün ist ganz oben.', 'Grün – Blau – Gelb – Rot.'),
    hint('has:nadel|geplatzt', 'Ein Ballon hängt seltsam tief. Da ist was drin.', 'Du brauchst etwas Spitzes. Auf dem Tisch liegt ein Nadelkissen.', 'Nimm die Nadel und benutze sie am schweren roten Ballon.'),
    hint('found_jackbox', 'Die Kurbel passt an den Schachtelteufel.', 'Benutze sie am Schachtelteufel auf dem Tisch.', 'Wähle die Kurbel und klicke auf den Schachtelteufel.'),
    hint('aufgeschlossen', 'Der Messingschlüssel gehört zum Vorhängeschloss.', 'Benutze ihn am Bühnenvorhang.', 'Wähle den Schlüssel und klicke auf den Vorhang.'),
  ],
  solution: [['click', 'zettel'], ['inspect', 'dressurzettel'], ['click', 'podest_gruen'], ['click', 'vorhang'], ['code', 'vorhang', DRESSUR], ['click', 'nadelkissen'], ['use', 'nadel', 'ballon'], ['use', 'kurbel', 'jackbox'], ['use', 'vorhangschluessel', 'vorhang']],
};
addIcons({ dressurzettel: ico.note('#fff4d8') });

// ===========================================================================
// Raum 2: Die Garderobe
// ===========================================================================
const spiegelschrift = svg(800, 560, `<defs><linearGradient id="mr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8d8e0"/><stop offset="1" stop-color="#8aa0b0"/></linearGradient></defs><rect width="800" height="560" fill="url(#mr)"/>
  <g transform="translate(800 0) scale(-1 1)">${text(['Mein Koffer hört auf', 'den Namen meines', 'ersten Pferdes.', '', '        – Lucia'].map(esc), { x: 80, y: 130, size: 54, font: F.hand, color: '#c0102a', lh: 1.3 })}</g>
  <path d="M60 480 L180 360 M640 120 L740 40" stroke="#fff" stroke-width="10" opacity="0.4"/>`);
const pferdeposter = poster(560, 760, `<text x="280" y="90" font-family="${F.title}" font-size="44" text-anchor="middle" fill="#a01a1a">LUCIA</text><text x="280" y="140" font-family="${F.serif}" font-size="26" text-anchor="middle" fill="${INK}">und ihre Pferde</text>
  <path d="M150 520 Q150 380 220 330 Q200 260 260 230 L300 210 Q330 240 320 280 Q400 300 420 400 L420 520 M190 520 V600 M380 520 V600" stroke="#5a3a1a" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M260 230 Q240 200 270 190" stroke="#2a1a0a" stroke-width="10" fill="none"/>
  ${text(['1998 – mein erstes Pferd: Blitz', '2004 – Sturmwind', '2011 – Mondschein'].map(esc), { x: 280, y: 660, size: 26, font: F.serif, color: INK, anchor: 'middle', lh: 1.35 })}`);
const COSTUMES = [
  ['zauberer', 4, (x) => `<path d="M${x + 20} 80 L${x + 100} 60 L${x + 180} 80 L${x + 170} 340 H${x + 30} Z" fill="#1a1a4a"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 60 + i * 25} ${140 + (i % 2) * 70} l5 12 13 1 -10 8 4 13 -12 -7 -12 7 4 -13 -10 -8 13 -1 Z" fill="#f0d040"/>`).join('')}`],
  ['clown', 7, (x) => `<path d="M${x + 30} 80 H${x + 170} L${x + 180} 340 H${x + 20} Z" fill="#f0e040"/>${[0, 1, 2].map((i) => `<circle cx="${x + 100}" cy="${130 + i * 70}" r="16" fill="#d02a2a"/>`).join('')}<path d="M${x + 30} 80 Q${x + 50} 50 ${x + 70} 80 Q${x + 90} 50 ${x + 110} 80 Q${x + 130} 50 ${x + 150} 80 Q${x + 170} 50 ${x + 180} 80" fill="#fff" stroke="#888" stroke-width="2"/>${[0, 1, 2, 3].map((i) => `<circle cx="${x + 45 + i * 40}" cy="${280 + (i % 2) * 30}" r="10" fill="#2a5ad0"/>`).join('')}`],
  ['jongleur', 5, (x) => `<path d="M${x + 40} 80 H${x + 160} L${x + 170} 320 H${x + 30} Z" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${x + 32}" y="${90 + i * 38}" width="136" height="16" fill="#2a5ad0"/>`).join('')}${[0, 1, 2].map((i) => `<circle cx="${x + 60 + i * 40}" cy="40" r="12" fill="${['#d02a2a', '#f0c020', '#2aa04a'][i]}"/>`).join('')}`],
  ['seiltaenzerin', 9, (x) => `<path d="M${x + 70} 80 H${x + 130} L${x + 140} 200 H${x + 60} Z" fill="#f0a0c0"/><path d="M${x + 10} 230 Q${x + 100} 180 ${x + 190} 230 Q${x + 100} 270 ${x + 10} 230 Z" fill="#f8c8d8" stroke="#e080a0" stroke-width="3"/><path d="M${x + 20} 230 Q${x + 100} 200 ${x + 180} 230" stroke="#fff" stroke-width="4" fill="none"/>`],
  ['loewe', 2, (x) => `<path d="M${x + 30} 80 H${x + 170} L${x + 175} 330 H${x + 25} Z" fill="#b01a1a"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 50} ${120 + i * 50} H${x + 150}" stroke="#e0b030" stroke-width="8"/>`).join('')}<path d="M${x + 175} 300 Q${x + 215} 250 ${x + 195} 160 Q${x + 188} 120 ${x + 205} 90" stroke="#d8b070" stroke-width="6" fill="none"/>`],
];
const kostuemstaender = svg(1100, 520, `<rect width="1100" height="520" fill="#2a1a1a"/><path d="M20 40 H1080" stroke="#c9a23a" stroke-width="10"/>
  ${COSTUMES.map(([, n, draw], i) => {
    const x = 20 + i * 214;
    return `<path d="M${x + 100} 40 V70 M${x + 80} 80 Q${x + 100} 60 ${x + 120} 80" stroke="#aaa" stroke-width="4" fill="none"/>${draw(x)}<rect x="${x + 70}" y="400" width="60" height="70" rx="6" fill="#f4ecd8" stroke="#8a6a3a" stroke-width="3"/><text x="${x + 100}" y="452" font-family="${F.serif}" font-size="44" text-anchor="middle" fill="${INK}">${n}</text><path d="M${x + 100} 340 V400" stroke="#8a6a3a" stroke-width="2"/>`;
  }).join('')}`);
const tuerzettel = note(['Garderobentür:', '', 'die Nummern der Kostüme von', 'Clown, Löwenbändiger und Seiltänzerin –', 'in dieser Reihenfolge.'], { w: 620, size: 28, kind: 'white' });

const garderobe = {
  id: 'c8r2',
  title: 'Die Garderobe',
  intro: 'Schminkspiegel mit Glühbirnen, ein Kostümständer, überall Puder und Federn. Die Tür nach draußen hat ein Tastenschloss.',
  auftrag: 'Die Garderobentür hat ein Tastenschloss und ist zusätzlich abgeschlossen. Lucias Sachen liegen überall – vielleicht verrät ihr Schminkspiegel etwas.',
  outro: 'Der dunkle Gang führt dich an Kisten voller Requisiten vorbei. Am Ende flackert violettes Licht unter einer Tür hindurch.',
  env: CIRCUS_ENV({ size: [5.6, 5.6, 2.8], ceiling: { type: 'plaster', base: '#4a2a2a' }, wall: { type: 'wallpaper', base: '#5a2a4a', accent: '#c8a8b8' }, ambient: 0.2, lights: [{ pos: [0, 2.4, 0], color: '#ffd8b0', intensity: 3.2, dist: 9, shadow: true }] }),
  items: { garderobenschluessel: { name: 'Garderobenschlüssel', icon: 'garderobenschluessel', desc: 'Ein Schlüssel mit Anhänger „Hinterausgang“.' } },
  views: { spiegelschrift: { title: 'Schminkspiegel', svg: spiegelschrift }, pferdeposter: { title: 'Plakat', svg: pferdeposter }, kostuemstaender: { title: 'Kostümständer', svg: kostuemstaender }, tuerzettel: { title: 'Zettel an der Tür', svg: tuerzettel } },
  locks: {
    koffer: { type: 'text', title: 'Lucias Koffer', length: 5, code: 'BLITZ', clues: ['spiegelschrift', 'pferdeposter'],
      solve: [['give', 'garderobenschluessel'], ['sound', 'unlock'], ['say', 'Der Koffer springt auf. Zwischen Glitzerkostümen liegt ein Schlüssel: „Hinterausgang“.']] },
    tuer: { type: 'keypad', title: 'Garderobentür', length: 3, code: '729', clues: ['tuerzettel', 'kostuemstaender'],
      solve: gateSolve('schluessel_drin', 'Das Tastenschloss piept zufrieden. Clown, Löwenbändiger und Seiltänzerin haben dir den Weg gezeigt.', 'Die Tür öffnet sich in einen dunklen Gang.') },
  },
  objects: [
    gate({ id: 'tuer', name: 'Garderobentür', prop: 'door', at: { wall: 0, x: 1.4 }, p: { style: 'wood', deco: 'keypad', color: '#3a1a2a' }, lock: 'tuer', item: 'garderobenschluessel', flag: 'schluessel_drin',
      useMsg: 'Der Schlüssel dreht sich im Schloss. Jetzt noch das Tastenschloss.', needItemMsg: 'Das Tastenschloss ist offen, aber die Tür ist zusätzlich abgeschlossen.', exitMsg: 'Die Tür öffnet sich in einen dunklen Gang.' }),
    looker('tuerzettel', 'Zettel an der Tür', 'paper', { wall: 0, x: 0.4, y: 1.4, z: 0.02 }, 'tuerzettel', { w: 0.36, h: 0.22, svg: tuerzettel }),
    { id: 'spiegel', name: 'Schminkspiegel', prop: 'paper', at: { wall: 1, x: 0, y: 1.0, z: 0.02 }, p: { w: 1.1, h: 0.77, svg: spiegelschrift }, rules: [{ do: [['view', 'spiegelschrift']] }] },
    { prop: 'bulbs', at: { wall: 1, x: 0, y: 1.85, z: 0.04 }, p: { w: 1.2, n: 8, sag: 0.01 } },
    { prop: 'dresser', at: { wall: 1, x: 0, z: 0.05 }, p: { w: 1.3, h: 0.8, d: 0.45, color: '#5a2a3a' } },
    { prop: 'candles', at: { wall: 1, x: -0.5, y: 0.85, z: 0.25 }, p: { n: 1 } },
    { id: 'kostueme', name: 'Kostümständer', prop: 'costumerack', at: { wall: 2, x: 0, z: 0.4 }, p: { w: 2.2, items: [{ color: '#1a1a4a', tag: 4 }, { color: '#f0e040', tag: 7 }, { color: '#f4f4f4', pattern: 'stripes', tag: 5 }, { color: '#f0a0c0', h: 0.8, flare: 1.2, tag: 9 }, { color: '#b01a1a', tag: 2 }] }, rules: [{ do: [['view', 'kostuemstaender']] }] },
    looker('poster', 'Plakat', 'paper', { wall: 3, x: 1.0, y: 1.0, z: 0.02 }, 'pferdeposter', { w: 0.6, h: 0.81, svg: pferdeposter }),
    locked('koffer', 'Lucias Koffer', 'suitcase', { wall: 3, x: -1.2, z: 0.4 }, 'koffer', 'Nur Glitzerkostüme.', { open: 'ok:koffer', stand: true }),
    { prop: 'coatrack', at: { wall: 0, x: -1.6, z: 0.3 } },
    { prop: 'circusball', at: { wall: 2, x: 2.0, z: 0.4 }, p: { r: 0.22 } },
    { prop: 'flowers', at: { wall: 1, x: 0.5, y: 0.85, z: 0.25 }, p: { vase: true } },
  ],
  hints: [
    hint('seen:spiegelschrift', 'Auf dem Schminkspiegel steht etwas.', 'Die Schrift darauf ist spiegelverkehrt.', 'Klicke auf den Schminkspiegel.'),
    hint('ok:koffer', 'Lucias erstes Pferd …', 'An der Wand hängt ein Plakat mit ihren Pferden.', 'Ihr erstes Pferd hieß Blitz – gib BLITZ am Koffer ein.'),
    hint('seen:tuerzettel', 'Die Tür hat ein Tastenschloss. Neben der Tür hängt ein Zettel.', 'Er verrät, welche drei Kostümnummern du brauchst.', 'Klicke auf den Zettel an der Tür.'),
    hint('ok:tuer', 'Am Kostümständer haben alle Kostüme Nummern.', 'Clown: Rüschenkragen und Bommeln. Löwenbändiger: rote Jacke mit Peitsche. Seiltänzerin: Tutu.', 'Clown 7, Löwenbändiger 2, Seiltänzerin 9 – tippe 729 ein.'),
    hint('schluessel_drin', 'Der Schlüssel aus dem Koffer gehört in die Tür.', 'Benutze ihn an der Garderobentür.', 'Wähle den Garderobenschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'spiegel'], ['click', 'poster'], ['click', 'koffer'], ['code', 'koffer', 'BLITZ'], ['click', 'tuerzettel'], ['click', 'kostueme'], ['use', 'garderobenschluessel', 'tuer'], ['click', 'tuer'], ['code', 'tuer', '729']],
};

// ===========================================================================
// Raum 3: Das Zauberkabinett
// ===========================================================================
const SUIT = {
  herz: (x, y, s, c = '#d01a1a') => `<path d="M${x} ${y + s * 0.3} C${x - s * 0.6} ${y - s * 0.3} ${x - s * 0.2} ${y - s * 0.7} ${x} ${y - s * 0.25} C${x + s * 0.2} ${y - s * 0.7} ${x + s * 0.6} ${y - s * 0.3} ${x} ${y + s * 0.3} Z" fill="${c}"/>`,
  karo: (x, y, s, c = '#d01a1a') => `<path d="M${x} ${y - s * 0.4} L${x + s * 0.3} ${y} L${x} ${y + s * 0.4} L${x - s * 0.3} ${y} Z" fill="${c}"/>`,
  pik: (x, y, s, c = '#111') => `<path d="M${x} ${y - s * 0.4} C${x + s * 0.6} ${y + s * 0.1} ${x + s * 0.2} ${y + s * 0.45} ${x} ${y + s * 0.1} C${x - s * 0.2} ${y + s * 0.45} ${x - s * 0.6} ${y + s * 0.1} ${x} ${y - s * 0.4} Z M${x} ${y} L${x + s * 0.12} ${y + s * 0.4} H${x - s * 0.12} Z" fill="${c}"/>`,
  kreuz: (x, y, s, c = '#111') => `<circle cx="${x}" cy="${y - s * 0.2}" r="${s * 0.16}" fill="${c}"/><circle cx="${x - s * 0.18}" cy="${y + s * 0.05}" r="${s * 0.16}" fill="${c}"/><circle cx="${x + s * 0.18}" cy="${y + s * 0.05}" r="${s * 0.16}" fill="${c}"/><path d="M${x} ${y} L${x + s * 0.12} ${y + s * 0.4} H${x - s * 0.12} Z" fill="${c}"/>`,
};
const KARTEN = [['herz', 7, -24], ['pik', 2, -8], ['karo', 9, 8], ['kreuz', 4, 24]];
const kartenfaecher = svg(800, 620, `<rect width="800" height="620" fill="#1a0a2a"/>${KARTEN.map(([s, v, a]) => `<g transform="rotate(${a} 400 700)"><rect x="300" y="120" width="200" height="300" rx="16" fill="#fafaf4" stroke="#333" stroke-width="3"/><text x="324" y="172" font-family="${F.serif}" font-size="44" font-weight="700" fill="${s === 'herz' || s === 'karo' ? '#d01a1a' : '#111'}">${v}</text>${SUIT[s](400, 270, 110)}</g>`).join('')}
  <text x="400" y="590" font-family="${F.title}" font-size="30" text-anchor="middle" fill="#e8d8ff">Magnificos Glückskarten</text>`);
const tresorzettel = note(['Mein Tresor:', '', 'die Werte meiner Glückskarten,', 'geordnet wie beim Skat:', '', '   Kreuz – Pik – Herz – Karo'], { w: 540, size: 30, kind: 'white' });
const magierposter = poster(560, 760, `<text x="280" y="100" font-family="${F.title}" font-size="46" text-anchor="middle" fill="#5a1a8a">Der Große</text><text x="280" y="160" font-family="${F.title}" font-size="56" text-anchor="middle" fill="#a01a1a">MAGNIFICO</text>
  <path d="M200 285 H360 L340 245 H220 Z" fill="#111"/><rect x="225" y="185" width="110" height="80" fill="#111"/><circle cx="280" cy="345" r="55" fill="#f0d0b0"/><path d="M180 560 L280 400 L380 560 Z" fill="#1a1a4a"/>
  ${text(['Sein Zauberwort trägt er bei sich –', 'rückwärts, auf seinem Umhang.'].map(esc), { x: 280, y: 640, size: 26, font: F.serif, color: INK, anchor: 'middle', lh: 1.35 })}`, '#f0e8d0');
const umhang = svg(700, 560, `<rect width="700" height="560" fill="#1a1020"/><path d="M80 40 Q350 0 620 40 L680 540 Q350 500 20 540 Z" fill="#2a1a6a"/><path d="M80 40 Q350 0 620 40" stroke="#c9a23a" stroke-width="8" fill="none"/>
  ${Array.from({ length: 14 }, (_, i) => `<circle cx="${100 + (i * 89) % 500}" cy="${120 + (i * 53) % 360}" r="4" fill="#f0d040" opacity="0.6"/>`).join('')}
  <text x="350" y="300" font-family="${F.title}" font-size="64" text-anchor="middle" fill="#f0d040" letter-spacing="6">SUKOPSUKOH</text>`);

const kabinett = {
  id: 'c8r3',
  title: 'Das Zauberkabinett',
  intro: 'Spiegel, Säge-Kisten, ein Zylinderhut auf einem Tischchen. Hier probt der Große Magnifico seine Tricks. Die Tür am Ende des Kabinetts ist verschlossen.',
  auftrag: 'Die Tür am Ende des Kabinetts ist verschlossen, ihr Schlüsselloch violett umrandet. Magnificos Tresor ist ein guter Anfang.',
  outro: 'Die Wendeltreppe windet sich hinauf, immer höher, bis unter das Zeltdach.',
  env: CIRCUS_ENV({ size: [5.8, 5.8, 3.0], wall: { type: 'wallpaper', base: '#2a1a4a', accent: '#6a4a9a' }, ceiling: { type: 'stars', base: '#140a24' }, ambient: 0.18, lights: [{ pos: [0, 2.6, 0], color: '#d8c0ff', intensity: 3.0, dist: 9, shadow: true }, { pos: [1.6, 1.4, -1.8], color: '#ffd040', intensity: 1.2, dist: 5 }] }),
  items: { zauberstab: { name: 'Zauberstab', icon: 'zauberstab', desc: 'Schwarz mit weißer Spitze. Ein echter!' }, kabinettschluessel: { name: 'Violetter Schlüssel', icon: 'kabinettschluessel', desc: 'Das Kaninchen hat ihn herausgebracht.' } },
  views: { kartenfaecher: { title: 'Kartenfächer', svg: kartenfaecher }, tresorzettel: { title: 'Zettel am Tresor', svg: tresorzettel }, magierposter: { title: 'Plakat', svg: magierposter }, umhang: { title: 'Umhang des Magiers', svg: umhang } },
  locks: {
    tresor: { type: 'keypad', title: 'Tresor des Magiers', length: 4, code: '4279', clues: ['tresorzettel', 'kartenfaecher'],
      solve: [['give', 'zauberstab'], ['sound', 'unlock'], ['say', 'Die Tresortür schwingt auf. Auf rotem Samt: ein Zauberstab! Fehlt nur noch etwas, aus dem man zaubern kann …']] },
    spruch: { type: 'text', title: 'Der Hut wartet auf das Zauberwort', length: 10, code: 'HOKUSPOKUS', clues: ['magierposter', 'umhang'],
      solve: [['give', 'kabinettschluessel'], ['sound', 'chime'], ['say', 'Ein Funkenregen – und aus dem Hut hoppelt ein weißes Kaninchen! Im Maul trägt es einen violetten Schlüssel.']] },
  },
  objects: [
    { id: 'tuer', name: 'Tür am Ende des Kabinetts', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', color: '#2a1a3a', open: 'raus' }, rules: [
      { use: 'kabinettschluessel', do: [['take', 'kabinettschluessel'], ...EXIT_FX('Der violette Schlüssel passt. Die Tür öffnet sich – eine Wendeltreppe führt hinauf in die Zeltkuppel.')] },
      { do: [['say', 'Abgeschlossen. Das Schlüsselloch ist violett umrandet.']] },
    ] },
    looker('poster', 'Plakat', 'paper', { wall: 0, x: -1.6, y: 1.0, z: 0.02 }, 'magierposter', { w: 0.6, h: 0.81, svg: magierposter }),
    looker('karten', 'Kartenfächer', 'paper', { wall: 1, x: 0.8, y: 1.3, z: 0.02 }, 'kartenfaecher', { w: 0.7, h: 0.54, svg: kartenfaecher }),
    locked('tresor', 'Tresor', 'safe', { wall: 1, x: -1.2, y: 0.0, z: 0.3 }, 'tresor', 'Leer.', { open: 'ok:tresor' }, { preView: 'tresorzettel' }),
    { prop: 'table', at: { wall: 2, x: 0, z: 0.6 }, p: { w: 0.7, d: 0.5, h: 0.8, color: '#1a1020' } },
    { id: 'hut', name: 'Zylinderhut', prop: 'tophat', at: { wall: 2, x: 0, y: 0.8, z: 0.65 }, p: { rabbit: 'ok:spruch' }, rules: [
      { use: 'zauberstab', do: [['take', 'zauberstab'], ['set', 'stab_bereit'], ['sound', 'chime'], ['say', 'Du tippst mit dem Stab dreimal auf den Hut. Er beginnt leise zu summen – jetzt fehlt nur noch das Zauberwort.'], ['lock', 'spruch']] },
      { if: 'ok:spruch', do: [['say', 'Das Kaninchen schnuppert an deinem Ärmel.']] },
      { if: 'stab_bereit', do: [['lock', 'spruch']] },
      { do: [['say', 'Ein leerer Zylinderhut. Ohne Zauberstab passiert hier gar nichts.']] },
    ] },
    { id: 'umhang', name: 'Umhang', prop: 'coatrack', at: { wall: 3, x: 1.4, z: 0.3 }, p: { color: '#2a1a6a' }, rules: [{ do: [['view', 'umhang']] }] },
    { prop: 'crate', at: { wall: 3, x: -0.6, z: 0.4 }, p: { s: 0.8, color: '#6a1a8a' } },
    { prop: 'crate', at: { wall: 3, x: -1.5, z: 0.4 }, p: { s: 0.8, color: '#6a1a8a' } },
    { prop: 'crystalball', at: { wall: 1, x: 0.8, y: 0, z: 0.4 }, p: { color: '#a070ff' } },
    { prop: 'candles', at: { wall: 2, x: 1.6, z: 0.4 }, p: { n: 3 } },
    { prop: 'curtains', at: { wall: 2, x: -1.8, y: 0 }, p: { w: 1.2, h: 2.8, color: '#5a1a8a' } },
    { prop: 'bulbs', at: { wall: 0, x: 0, y: 2.6, z: 0.05 }, p: { w: 1.6, n: 9 } },
  ],
  hints: [
    hint('seen:tresorzettel', 'Der Tresor hat einen Zettel.', 'Er verlangt die Werte der Glückskarten.', 'Klicke auf den Tresor.'),
    hint('ok:tresor', 'An der Wand hängt ein Kartenfächer.', 'Sortiere die Karten nach Farben: Kreuz, Pik, Herz, Karo.', 'Kreuz 4, Pik 2, Herz 7, Karo 9 → 4279.'),
    hint('stab_bereit', 'Ein Zylinderhut – und ein Zauberstab …', 'Benutze den Zauberstab am Hut.', 'Wähle den Zauberstab und klicke auf den Zylinderhut.'),
    hint('ok:spruch', 'Wie lautet das Zauberwort? Das Plakat verrät, wo es steht.', 'Auf dem Umhang am Garderobenständer – rückwärts.', 'SUKOPSUKOH rückwärts: HOKUSPOKUS.'),
    hint('raus', 'Das Kaninchen hat dir einen Schlüssel gebracht.', 'Benutze ihn an der Tür.', 'Wähle den violetten Schlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'tresor'], ['click', 'karten'], ['click', 'tresor'], ['code', 'tresor', '4279'], ['click', 'poster'], ['click', 'umhang'], ['use', 'zauberstab', 'hut'], ['code', 'spruch', 'HOKUSPOKUS'], ['use', 'kabinettschluessel', 'tuer']],
};

// ===========================================================================
// Raum 4: Die Zeltkuppel
// ===========================================================================
const SPOTS = ['rot', 'gelb', 'blau', 'gruen', 'weiss', 'lila'];
const FAHNE = ['gelb', 'blau', 'weiss'];
const SPOT_CODE = SPOTS.map((k) => (FAHNE.includes(k) ? '1' : '0')).join('');
const fahneSvg = svg(600, 400, `<rect width="600" height="400" fill="#fff"/>${FAHNE.map((k, i) => `<rect y="${i * 133}" width="600" height="134" fill="${FARBE[k]}"/>`).join('')}<rect width="600" height="400" fill="none" stroke="#888" stroke-width="6"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${200 + i * 50} 200 l12 -30 12 30 -30 -18 h36 Z" fill="#c9a23a" opacity="0.8"/>`).join('')}`);
const regieplan = note(['LICHTREGIE – FINALE', '', 'Alle Scheinwerfer in den Farben', 'unserer Zirkusfahne – und keine', 'andere Farbe, sonst wird es kitschig!', '', 'Erst beim Finale gibt die Regie', 'den Lastenaufzug frei.'], { w: 600, size: 28, kind: 'white' });
const kistenschild = svg(500, 300, `<rect width="500" height="300" fill="#c8a870"/><rect x="20" y="20" width="460" height="260" fill="none" stroke="#5a3a1a" stroke-width="6"/><text x="250" y="110" font-family="${F.mono}" font-size="36" text-anchor="middle" fill="#2a1a0a">REQUISITEN</text><text x="250" y="200" font-family="${F.mono}" font-size="64" font-weight="700" text-anchor="middle" fill="#a01a1a">54 kg</text>`);
const aufzugsschild = note(['LASTENAUFZUG', '', 'Gegengewicht = Gewicht der Last.', 'Sandsäcke in den Korb legen.'], { w: 520, size: 28, kind: 'white' });
const FINAL4 = 'Die Scheinwerfer tauchen die Kuppel in Gelb, Blau und Weiß. Mit einem Ruck setzt sich der Lastenaufzug in Bewegung – du fährst mit der Kiste hinab, hinüber zum Wagen des Direktors.';

const kuppel = {
  id: 'c8r4',
  title: 'Die Zeltkuppel',
  intro: 'Hoch oben unter dem Zeltdach. Ein schmaler Steg, Trapeze, Scheinwerfer. Der einzige Weg nach unten ist der Lastenaufzug für die Requisiten.',
  auftrag: 'Der einzige Weg nach unten ist der Lastenaufzug. Er fährt erst, wenn das Finale-Licht brennt und das Gegengewicht stimmt – der Regieplan an der Wand erklärt das Finale.',
  outro: 'Langsam sinkt der Aufzug durch die Dunkelheit. Unten wartet der Wohnwagen des Direktors – und gleich dahinter das Haupttor.',
  env: CIRCUS_ENV({ size: [6.2, 6.2, 3.4], ambient: 0.16, lights: [{ pos: [0, 3.0, 0], color: '#ffe8c0', intensity: 2.8, dist: 10, shadow: true }, { pos: [0, 3.0, 0], color: '#a0c0ff', intensity: 2.0, dist: 9, when: 'ok:licht' }] }),
  items: Object.fromEntries([11, 17, 26, 32].map((n) => ['sack' + n, { name: `Sandsack (${n} kg)`, icon: 'sack' + n, desc: `Ein Sandsack. Aufgedruckt: ${n} kg.` }])),
  views: { fahne: { title: 'Zirkusfahne', svg: fahneSvg }, regieplan: { title: 'Lichtregie', svg: regieplan }, kistenschild: { title: 'Schild an der Kiste', svg: kistenschild }, aufzugsschild: { title: 'Schild am Aufzug', svg: aufzugsschild } },
  locks: {
    licht: { type: 'switches', title: 'Lichtpult – Scheinwerfer', rows: 2, cols: 3, look: 'lever', cells: SPOTS.map((k) => FNAME[k]), code: SPOT_CODE, clues: ['regieplan', 'fahne'],
      hint: 'Hebel oben = Scheinwerfer an.', solve: gateSolve('ok:gewicht', 'Die Scheinwerfer flammen auf. Doch der Aufzug ruckt nur kurz – das Gegengewicht stimmt noch nicht.', FINAL4, 'power') },
    gewicht: { type: 'subset', title: 'Korb für das Gegengewicht', unit: 'kg', target: 54,
      weights: [11, 17, 26, 32].map((n) => ({ item: 'sack' + n, value: n })), code: ['sack11', 'sack17', 'sack26'], needItems: ['sack11', 'sack17', 'sack26'], clues: ['kistenschild'],
      solve: [['take', 'sack11'], ['take', 'sack17'], ['take', 'sack26'], ...gateSolve('ok:licht', 'Der Korb hängt genau im Gleichgewicht mit der Kiste. Aber der Aufzug wartet noch auf das Signal der Lichtregie.', FINAL4, 'power')] },
  },
  objects: [
    { id: 'aufzug', name: 'Lastenaufzug', prop: 'box', at: { wall: 0, x: 0.6, y: 0, z: 0.5 }, p: { w: 1.3, h: 0.08, d: 1.0, color: '#4a3a2a' }, rules: [
      { if: 'ok:licht&ok:gewicht', do: EXIT_FX(FINAL4, 'power') },
      { do: [['view', 'aufzugsschild'], ['say', 'Eine Plattform an Stahlseilen. Daneben hängt ein leerer Korb für das Gegengewicht.']] },
    ] },
    { id: 'kiste', name: 'Requisitenkiste', prop: 'crate', at: { wall: 0, x: 0.6, y: 0.08, z: 0.5 }, p: { s: 0.7, color: '#8a6a3a' }, rules: [{ do: [['view', 'kistenschild']] }] },
    { id: 'korb', name: 'Gegengewichtskorb', prop: 'basket', at: { wall: 0, x: 1.8, y: 0.9, z: 0.3 }, rules: [{ if: '!ok:gewicht', do: [['lock', 'gewicht']] }, { do: [['say', 'Der Korb ist richtig beladen.']] }] },
    { prop: 'box', at: { wall: 0, x: 1.8, y: 1.15, z: 0.3 }, p: { w: 0.02, h: 2.2, d: 0.02, color: '#888' } },
    { prop: 'box', at: { wall: 0, x: 0.1, y: 0.08, z: 0.5 }, p: { w: 0.03, h: 3.3, d: 0.03, color: '#888' } },
    { prop: 'box', at: { wall: 0, x: 1.1, y: 0.08, z: 0.5 }, p: { w: 0.03, h: 3.3, d: 0.03, color: '#888' } },
    { id: 'fahne', name: 'Zirkusfahne', prop: 'banner', at: { wall: 1, x: 0, y: 1.3 }, p: { w: 1.2, h: 0.8, svg: fahneSvg }, rules: [{ do: [['view', 'fahne']] }] },
    { id: 'pult', name: 'Lichtpult', prop: 'console', at: { wall: 2, x: 0, z: 0.35 }, p: { w: 1.6 }, rules: [{ if: '!ok:licht', do: [['lock', 'licht']] }, { do: [['say', 'Die Finalbeleuchtung läuft.']] }] },
    looker('regieplan', 'Regieplan', 'paper', { wall: 2, x: -1.6, y: 1.4, z: 0.02 }, 'regieplan', { w: 0.4, h: 0.3, svg: regieplan }),
    pickup('sack11', 'Sandsack', 'sack', { wall: 2, x: 1.8, y: 0, z: 0.3 }, 'sack11', 'Ein Sandsack: 11 kg.', { s: 0.26, label: 11, color: '#c8b080' }),
    pickup('sack17', 'Sandsack', 'sack', { wall: 3, x: -1.6, y: 0.45, z: 0.3 }, 'sack17', 'Ein Sandsack: 17 kg.', { s: 0.3, label: 17, color: '#c8b080' }),
    { prop: 'crate', at: { wall: 3, x: -1.6, z: 0.3 }, p: { s: 0.45 } },
    search('trapezkiste', 'Trapezkiste', 'chest', { wall: 3, x: 0.4, z: 0.3 }, 'sack26', 'Unter den Trapezstangen liegt ein schwerer Sandsack: 26 kg.', 'Nur Trapezstangen.', { color: '#8a1a1a', open: 'found_trapezkiste' }),
    pickup('sack32', 'Großer Sandsack', 'sack', { wall: 1, x: -2.0, y: 0, z: 0.3 }, 'sack32', 'Ein großer Sandsack: 32 kg. Puh!', { s: 0.38, label: 32, color: '#c8b080' }),
    { prop: 'box', at: { wall: 1, x: 1.6, y: 2.2, z: 1.2 }, p: { w: 0.8, h: 0.04, d: 0.04, color: '#c9a23a' } },
    { prop: 'box', at: { wall: 1, x: 1.22, y: 2.24, z: 1.2 }, p: { w: 0.02, h: 1.1, d: 0.02, color: '#aaa' } },
    { prop: 'box', at: { wall: 1, x: 1.98, y: 2.24, z: 1.2 }, p: { w: 0.02, h: 1.1, d: 0.02, color: '#aaa' } },
    { prop: 'bulbs', at: { wall: 3, x: 0, y: 3.2, z: 0.05 }, p: { w: 4.0, n: 18 } },
    { prop: 'flagline', at: { wall: 1, x: 0, y: 0 }, p: { x0: -3.0, y0: 3.2, x1: 3.0, y1: 3.2, sag: 0.4 } },
  ],
  hints: [
    hint('seen:regieplan', 'Der Aufzug fährt erst beim Finale. Wie sieht das Finale aus?', 'Neben dem Lichtpult hängt der Regieplan.', 'Klicke auf den Regieplan.'),
    hint('ok:licht', 'Welche Farben hat die Zirkusfahne?', 'Sie hängt an der Wand.', 'Gelb, Blau und Weiß – nur diese Hebel nach oben.'),
    hint('seen:kistenschild', 'Das Gegengewicht muss so schwer sein wie die Last.', 'Auf der Requisitenkiste steht ihr Gewicht.', 'Klicke auf die Kiste.'),
    hint('ok:gewicht', 'Sammle die Sandsäcke und finde 54 kg.', 'Einer liegt in der Trapezkiste. Drei Säcke ergeben zusammen 54 kg.', 'Lege die Säcke mit 11, 17 und 26 kg in den Korb: 11 + 17 + 26 = 54.'),
    hint('raus', 'Licht und Gewicht stimmen.', 'Der Aufzug fährt los.', 'Klicke auf den Aufzug.'),
  ],
  solution: [['click', 'regieplan'], ['click', 'fahne'], ['click', 'pult'], ['code', 'licht', SPOT_CODE], ['click', 'kiste'], ['click', 'sack11'], ['click', 'sack17'], ['click', 'trapezkiste'], ['click', 'sack32'], ['click', 'korb'], ['code', 'gewicht', ['sack11', 'sack17', 'sack26']]],
};

// ===========================================================================
// Raum 5: Der Direktionswagen
// ===========================================================================
const kassenbuch = svg(900, 560, `<rect width="900" height="560" fill="#f4eed8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M40 ${110 + i * 38} H860" stroke="#b8c8d8" stroke-width="1.5"/>`).join('')}<path d="M260 70 V540 M560 70 V540" stroke="#c88" stroke-width="2"/>
  <text x="450" y="54" font-family="${F.serif}" font-size="32" text-anchor="middle" fill="${INK}">Kassenbuch – Zuschauer</text>
  ${[['Fr 13. Juni', 'Nachmittag', '380'], ['', 'Abend', '702'], ['Sa 14. Juni', 'Nachmittag', '418'], ['', 'Abend', '795'], ['So 15. Juni', 'Zeltabbau', '–'], ['', '', '']].map(([d, v, n], i) => `<text x="60" y="${140 + i * 64}" font-family="${F.hand}" font-size="30" fill="${INK}">${d}</text><text x="290" y="${140 + i * 64}" font-family="${F.hand}" font-size="30" fill="${INK}">${v}</text><text x="600" y="${140 + i * 64}" font-family="${F.hand}" font-size="30" fill="#1a3a8a">${n}</text>`).join('')}`);
const kalender = svg(300, 360, `<rect width="300" height="360" fill="#f4efe0"/><rect width="300" height="80" fill="#a01a1a"/><text x="150" y="56" font-family="${F.title}" font-size="40" text-anchor="middle" fill="#fff">JUNI</text><text x="150" y="250" font-family="${F.title}" font-size="150" text-anchor="middle" fill="#222">14</text><text x="150" y="320" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#555">Samstag</text>`);
const safezettel = note(['Tresor:', '', 'die Zuschauer von heute,', 'alle Vorstellungen zusammen.'], { w: 520, size: 30, kind: 'white' });
const ROLLE = ['E', 'G', 'C', 'A'];
const notenrolle = (() => {
  const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'H'];
  let g = `<rect width="1000" height="520" fill="#d8c8a0"/><text x="500" y="44" font-family="${F.serif}" font-size="28" text-anchor="middle" fill="${INK}">Lochstreifen der Zirkusorgel – lies von links nach rechts</text>`;
  notes.forEach((n, i) => {
    const y = 460 - i * 56;
    g += `<path d="M90 ${y} H960" stroke="#8a7a5a" stroke-width="2"/><text x="40" y="${y + 10}" font-family="${F.serif}" font-size="30" font-weight="700" fill="${INK}">${n}</text>`;
  });
  ROLLE.forEach((n, k) => {
    const y = 460 - notes.indexOf(n) * 56;
    g += `<rect x="${170 + k * 200}" y="${y - 14}" width="70" height="28" rx="12" fill="#1a1208"/>`;
  });
  return svg(1000, 520, g);
})();

const direktion = {
  id: 'c8r5',
  title: 'Der Direktionswagen',
  intro: 'Der Wohnwagen des Zirkusdirektors: Plüsch, Messing, eine alte Zirkusorgel. Draußen, nur ein paar Schritte entfernt: das große Tor zum Platz.',
  auftrag: 'Das Haupttor liegt nur ein paar Schritte entfernt – doch die Wagentür hat ein Musikschloss und braucht den Torschlüssel. Der Tresor des Direktors ist ein guter Anfang.',
  outro: 'Kühle Nachtluft schlägt dir entgegen. Draußen vor dem Tor schwankt ein Laternenschein auf dich zu …',
  env: CIRCUS_ENV({ size: [5.6, 5.6, 2.8], wall: { type: 'wood', base: '#5a2a1a' }, floor: { type: 'parquet', base: '#4a2a16' }, ceiling: { type: 'beams', base: '#3a1a10' }, ambient: 0.2, lights: [{ pos: [0, 2.3, 0], color: '#ffd090', intensity: 3.2, dist: 9, shadow: true }] }),
  items: { torschluessel: { name: 'Torschlüssel', icon: 'torschluessel', desc: 'Ein großer Schlüssel. Anhänger: „Haupttor“.' } },
  views: { kassenbuch: { title: 'Kassenbuch', svg: kassenbuch }, kalender: { title: 'Kalender', svg: kalender }, safezettel: { title: 'Zettel am Tresor', svg: safezettel }, notenrolle: { title: 'Lochstreifen', svg: notenrolle } },
  locks: {
    tresor: { type: 'keypad', title: 'Tresor des Direktors', length: 4, code: '1213', clues: ['safezettel', 'kassenbuch', 'kalender'],
      solve: [['give', 'torschluessel'], ['sound', 'unlock'], ['say', 'Der Tresor öffnet sich. Obenauf: der Schlüssel zum Haupttor!']] },
    melodie: { type: 'sequence', mode: 'piano', title: 'Musikschloss am Tor', length: 4, buttons: ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C', 'D', 'E', 'F', 'G'].map((n) => ({ id: n, label: n })), code: ROLLE, clues: ['notenrolle'],
      solve: gateSolve('tor_auf', 'Die Glöckchen im Schloss spielen die Erkennungsmelodie des Zirkus nach.', 'Das Haupttor schwingt auf. Kühle Nachtluft, Sterne, Freiheit!', 'success') },
  },
  objects: [
    gate({ id: 'tor', name: 'Wagentür zum Haupttor', prop: 'door', at: { wall: 0, x: 1.2 }, p: { style: 'wood', deco: 'letters', color: '#3a1a10' }, lock: 'melodie', item: 'torschluessel', flag: 'tor_auf',
      useMsg: 'Der große Schlüssel dreht sich. Nun will das Musikschloss seine Melodie.', needItemMsg: 'Die Melodie stimmt – aber das Schloss braucht noch den Torschlüssel.', exitMsg: 'Das Haupttor schwingt auf. Kühle Nachtluft, Sterne, Freiheit!', sound: 'success' }),
    looker('kalender', 'Kalender', 'paper', { wall: 0, x: -0.4, y: 1.4, z: 0.02 }, 'kalender', { w: 0.3, h: 0.36, svg: kalender }),
    { id: 'orgel', name: 'Zirkusorgel', prop: 'piano', at: { wall: 1, x: 0, z: 0.1 }, rules: [{ do: [['view', 'notenrolle'], ['say', 'In der Orgel steckt ein Lochstreifen.']] }] },
    { prop: 'desk', at: { wall: 2, x: 0.6, z: 0.05 }, p: { w: 1.4, d: 0.65, color: '#4a2412' } },
    { id: 'kassenbuch', name: 'Kassenbuch', prop: 'book', at: { wall: 2, x: 0.4, y: 0.78, z: 0.35 }, p: { color: '#1a3a1a' }, rules: [{ do: [['view', 'kassenbuch']] }] },
    { prop: 'desklamp', at: { wall: 2, x: 1.0, y: 0.78, z: 0.25 } },
    locked('tresor', 'Tresor', 'safe', { wall: 3, x: 0.8, y: 0.0, z: 0.3 }, 'tresor', 'Leer.', { open: 'ok:tresor' }, { preView: 'safezettel' }),
    { prop: 'armchair', at: { wall: 3, x: -1.2, z: 0.4 } },
    { prop: 'bulbs', at: { wall: 1, x: 0, y: 2.6, z: 0.05 }, p: { w: 2.4, n: 12 } },
    { prop: 'jackbox', at: { wall: 2, x: -1.6, y: 0, z: 0.4 }, p: { open: true } },
    { prop: 'rugwave', at: { floor: true, x: 0, z: 0.3 }, p: { w: 2.0, d: 1.4, color: '#6a1a2a' } },
    { prop: 'cat', at: { wall: 3, x: -1.2, y: 0.45, z: 0.45 }, p: { color: '#f0f0f0' } },
  ],
  hints: [
    hint('seen:safezettel', 'Der Tresor hat einen Zettel.', 'Er verlangt die Zuschauerzahl von heute.', 'Klicke auf den Tresor.'),
    hint('ok:tresor', 'Welcher Tag ist heute? Und wie viele kamen?', 'Der Kalender zeigt Samstag, den 14. Das Kassenbuch liegt auf dem Schreibtisch.', 'Samstag: 418 + 795 = 1213. Tippe 1213 am Tresor ein.'),
    hint('seen:notenrolle', 'Das Tor hat ein Musikschloss.', 'Die Orgel hat einen Lochstreifen.', 'Klicke auf die Zirkusorgel.'),
    hint('ok:melodie', 'Lies die Löcher von links nach rechts.', 'Jede Zeile ist ein Ton.', 'Spiele am Musikschloss E – G – C – A.'),
    hint('tor_auf', 'Der Torschlüssel gehört in die Tür.', 'Benutze ihn an der Wagentür.', 'Wähle den Torschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'tresor'], ['click', 'kalender'], ['click', 'kassenbuch'], ['click', 'tresor'], ['code', 'tresor', '1213'], ['click', 'orgel'], ['use', 'torschluessel', 'tor'], ['click', 'tor'], ['code', 'melodie', ROLLE]],
};

export default {
  id: 'c8',
  title: 'Zirkus Fantastico',
  subtitle: 'Kapitel VIII',
  theme: 'circus',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="#140a1a"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 71) % 400}" cy="${(i * 31) % 80}" r="0.9" fill="#fff"/>`).join('')}
    <path d="M90 150 L200 40 L310 150 Z" fill="#c02028"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M200 40 L${110 + i * 45} 150 L${132 + i * 45} 150 Z" fill="#f0e8d0"/>`).join('')}<path d="M200 40 V20" stroke="#c9a23a" stroke-width="3"/><path d="M200 20 h16 l-4 5 4 5 h-16 Z" fill="#f0c020"/>
    <path d="M180 150 V120 Q200 105 220 120 V150 Z" fill="#2a0a0a"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${100 + i * 18}" cy="${150 - Math.abs(i - 5.5) * 0}" r="3" fill="#ffd060"/>`).join('')}
    <rect y="150" width="400" height="20" fill="#3a2a1a"/></svg>`,
  prolog: [
    'Zirkus Fantastico, letzte Vorstellung der Saison.',
    'Du hast in der ersten Reihe gesessen, gestaunt, gelacht – und bist nach dem Finale noch kurz geblieben, um die Manege aus der Nähe zu sehen.',
    'Plötzlich: Licht aus. Türen zu. Der Zirkus schläft.',
    'Gut, dass Zirkusleute ihre Geheimnisse gern in Rätsel packen … Dein Weg hinaus beginnt hinter dem Vorhang zur Bühne.',
  ],
  epilog: 'Als das Haupttor aufschwingt, steht Direktor Fantastico mit einer Laterne davor. „Ich habe dich auf dem Monitor gesehen“, lacht er. „Noch nie hat jemand so schnell aus meinem Zirkus herausgefunden. Wie wäre es mit einer Rolle in der nächsten Saison?“',
  rooms: [manege, garderobe, kabinett, kuppel, direktion],
};
