// Kapitel XVII – Die Kristallhöhle
import { F, svg, text, esc, I } from './art.js';
import { beamWeg } from './beam.js';
import { addIcons, ico, pickup, search, looker, locked, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const gateWeiter = (flag, msg, nudge, exitMsg, sound = 'door') => [['if', flag, [['say', msg], ...EXIT_FX(exitMsg, sound)], [['say', `${msg} ${nudge}`]]]];
const INK = '#2a2018';
const CAVE_ENV = (extra = {}) => ({
  size: [6.2, 6.2, 3.4],
  wall: { type: 'cave', base: '#4a4250' },
  floor: { type: 'stonefloor', base: '#3a3640' },
  ceiling: { type: 'cave', base: '#2e2a34' },
  rough: 0.16,
  trim: null,
  fog: '#0a0812',
  ambient: 0.16,
  exposure: 1.1,
  particles: 'dust',
  ...extra,
});
const papier = (w, h, inner, bg = '#e8dcc0') => svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="#8a7a5a" stroke-width="2"/>${inner}`);
const fels = (w, h, inner) => svg(w, h, `<rect width="${w}" height="${h}" fill="#6a6070"/><rect width="${w}" height="${h}" fill="#4a4250" opacity="0.5"/>${inner}`);
const zeilen = (arr, x, y, size = 26, o = {}) => text(arr.map(esc), { x, y, size, font: o.font || F.hand, color: o.color || INK, anchor: o.anchor || 'start', lh: o.lh || 1.32 });

addIcons({
  grubenlampe: ico.tool('lamp'),
  leuchtkristall: I(`<path d="M32 6 L46 24 L40 56 H24 L18 24 Z" fill="#60f0e0" stroke="#e0fff8" stroke-width="2"/><path d="M32 6 V56" stroke="#e0fff8" stroke-width="1.5" opacity="0.6"/>`),
  kristalllampe: I(`<rect x="22" y="14" width="20" height="36" rx="4" fill="#60f0e0" stroke="#3a3a3a" stroke-width="4"/><path d="M26 10 H38 M32 50 V58" stroke="#3a3a3a" stroke-width="4"/><circle cx="32" cy="32" r="18" fill="#60f0e0" opacity="0.3"/>`),
  seil: ico.tool('rope'),
  haken: ico.tool('hook'),
  kletterseil: I(`<ellipse cx="28" cy="34" rx="16" ry="18" fill="none" stroke="#c8a060" stroke-width="5"/><path d="M44 30 L54 14 L60 20" stroke="#8a8a90" stroke-width="5" fill="none"/>`),
  uvlampe: ico.tool('lamp'),
  kristallschluessel: I(`<path d="M14 32 L24 20 L34 32 L24 44 Z" fill="#b080ff" stroke="#e8d8ff" stroke-width="2"/><path d="M34 32 H56 M48 32 V42 M54 32 V40" stroke="#b080ff" stroke-width="6"/>`),
  herzkristall: I(`<path d="M32 56 L10 30 Q8 14 22 12 Q30 12 32 22 Q34 12 42 12 Q56 14 54 30 Z" fill="#ff5080" stroke="#ffd0e0" stroke-width="2"/>`),
});
addIcons({ ruder: I(`<path d="M10 54 L40 24" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/><ellipse cx="46" cy="16" rx="8" ry="14" transform="rotate(45 46 16)" fill="#a87040"/>`) });

// ===========================================================================
// Raum 1: Der Tropfsteinsaal
// ===========================================================================
const HAENDE = [['rot', '#c83a2a', 2], ['blau', '#3a6ac8', 5], ['gruen', '#3a9a4a', 1], ['gelb', '#e0b030', 3]];
const TROPF_CODE = [...HAENDE].sort((a, b) => a[2] - b[2]).map((h) => h[0]);
const hand = (col, fingers, x, y) => {
  let f = '';
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    const len = i < fingers ? 70 : 24;
    f += `<path d="M${x} ${y} L${x + Math.sin(a) * len} ${y - Math.cos(a) * len}" stroke="${col}" stroke-width="16" stroke-linecap="round"/>`;
  }
  return `${f}<ellipse cx="${x}" cy="${y + 26}" rx="36" ry="40" fill="${col}"/>`;
};
const hoehlenbild = fels(900, 460, `${HAENDE.map(([, c, n], i) => hand(c, n, 140 + i * 210, 240)).join('')}
  <path d="M60 380 Q200 350 320 390 T600 380 T860 390" stroke="#c8a080" stroke-width="5" fill="none" opacity="0.7"/>
  <g fill="#c8a080" opacity="0.8">${[0, 1, 2, 3, 4].map((i) => `<path d="M${150 + i * 150} 410 l12 -24 l12 24 z"/>`).join('')}</g>
  <text x="450" y="60" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="#e8d8c0" opacity="0.9">Zähle, dann steige auf – Schritt für Schritt</text>`);
const tSym = (id, col) => ({ id, label: svg(100, 140, `<path d="M30 0 H70 L56 120 Q50 140 44 120 Z" fill="${col}" opacity="0.85"/><path d="M38 6 L48 110" stroke="#fff" stroke-width="4" opacity="0.4"/>`), svg: true });
const EXPEDITION = '1923';
const tagebuch = papier(640, 480, `${zeilen(['Tagebuch – Dr. Ida Hartmann', '', 'Drei Jahre nach meiner allerersten Expedition', 'kehrte ich zurück und ritzte unsere Namen', 'in den Fels, gleich neben dem Tropfstein.', '', 'Mein Rucksackschloss? Das Jahr der ersten', 'Expedition natürlich. Das vergesse ich nie.'], 40, 70, 25)}`);
const ritzung = fels(600, 320, `<text x="300" y="110" font-family="${F.serif}" font-size="44" text-anchor="middle" fill="#d8d0c0" opacity="0.85">EXPEDITION</text><text x="300" y="170" font-family="${F.serif}" font-size="40" text-anchor="middle" fill="#d8d0c0" opacity="0.85">HARTMANN · KELLER</text><text x="300" y="240" font-family="${F.serif}" font-size="54" text-anchor="middle" fill="#d8d0c0" opacity="0.85">1926</text>`);

const tropfstein = {
  id: 'c17r1',
  title: 'Der Tropfsteinsaal',
  intro: 'Wasser tropft von unzähligen Stalaktiten, jeder Tropfen hallt. Der Weg zurück ist eingestürzt. Am anderen Ende des Saals klafft eine Felsspalte, stockfinster – irgendwo da unten rauscht Wasser.',
  auftrag: 'Steig durch die Felsspalte hinab in die Tiefe – dafür brauchst du Seil, Haken und Licht. Ein Blick auf die Höhlenmalerei an der Wand lohnt sich.',
  outro: 'Am Fuß der Spalte zieht sich ein schmaler Gang weiter, aus dem ein violettes Schimmern dringt. Du folgst ihm in eine Grotte voller Kristalle.',
  env: CAVE_ENV({ lights: [{ pos: [0, 3.0, 0], color: '#a0c0ff', intensity: 1.8, dist: 9, shadow: true }, { pos: [1.8, 1.2, -2.0], color: '#60f0e0', intensity: 1.4, dist: 4 }] }),
  items: {
    grubenlampe: { name: 'Grubenlampe', icon: 'grubenlampe', desc: 'Leer. Kein Öl, kein Docht.' },
    leuchtkristall: { name: 'Leuchtkristall', icon: 'leuchtkristall', desc: 'Er glimmt von selbst in kaltem Türkis.' },
    kristalllampe: { name: 'Kristalllampe', icon: 'kristalllampe', desc: 'Die Lampe mit dem Kristall darin – sie leuchtet hell.' },
    seil: { name: 'Seil', icon: 'seil', desc: 'Zwanzig Meter Bergseil.' },
    haken: { name: 'Kletterhaken', icon: 'haken', desc: 'Ein stählerner Felshaken.' },
    kletterseil: { name: 'Seil mit Haken', icon: 'kletterseil', desc: 'Bereit zum Abseilen.' },
  },
  views: { hoehlenbild: { title: 'Höhlenmalerei', svg: hoehlenbild }, tagebuch: { title: 'Tagebuch', svg: tagebuch }, ritzung: { title: 'Ritzung im Fels', svg: ritzung } },
  combos: [
    { a: 'grubenlampe', b: 'leuchtkristall', do: [['take', 'grubenlampe'], ['take', 'leuchtkristall'], ['give', 'kristalllampe'], ['sound', 'chime'], ['say', 'Der Kristall passt genau in die leere Lampe. Das Glas verstärkt sein Licht – jetzt hast du eine richtige Laterne!']] },
    { a: 'seil', b: 'haken', do: [['take', 'seil'], ['take', 'haken'], ['give', 'kletterseil'], ['sound', 'click'], ['say', 'Du knotest das Seil an den Haken.']] },
  ],
  locks: {
    tropfen: { type: 'sequence', mode: 'buttons', title: 'Die klingenden Tropfsteine', length: 4, buttons: [['blau', '#3a6ac8'], ['gelb', '#e0b030'], ['rot', '#c83a2a'], ['gruen', '#3a9a4a']].map(([id, c]) => tSym(id, c)), code: TROPF_CODE, clues: ['hoehlenbild'],
      solve: [['give', 'leuchtkristall'], ['sound', 'chime'], ['say', 'Die vier Töne verschmelzen zu einem Akkord. Ein Kristall löst sich aus der Decke und fällt dir genau in die Hand. Er glimmt türkis – hell genug, um damit Licht ins Dunkel zu bringen.']] },
    rucksack: { type: 'keypad', title: 'Rucksackschloss', length: 4, code: EXPEDITION, clues: ['tagebuch', 'ritzung'],
      solve: [['give', 'seil'], ['give', 'haken'], ['sound', 'unlock'], ['say', 'Das Schloss klickt. Im Rucksack: ein Bergseil und ein Kletterhaken – Dr. Hartmanns Ausrüstung für den Abstieg.']] },
  },
  objects: [
    { id: 'spalte', name: 'Felsspalte', prop: 'boulders', at: { wall: 0, x: 0, z: 0.4 }, p: { n: 6, r: 0.4, w: 2.2, color: '#3a3440' }, rules: [
      { use: 'kletterseil', if: 'has:kristalllampe', do: EXIT_FX('Du schlägst den Haken in den Fels und seilst dich ab, die Kristalllampe am Gürtel. Unten öffnet sich eine Grotte – und alles funkelt.', 'success') },
      { use: 'kletterseil', do: [['say', 'Da unten ist es stockfinster. Ohne Licht seilst du dich nicht ab!']] },
      { use: 'seil', do: [['say', 'Woran willst du das Seil befestigen? Der Fels ist glatt.']] },
      { do: [['say', 'Eine tiefe Spalte, schwarz wie Tinte. Ein Abstieg wäre möglich – mit Seil, Haken und Licht.']] },
    ] },
    { prop: 'stalactites', at: { ceiling: true, x: 0, z: 0 }, p: { n: 14, w: 5.0, d: 5.0, len: 0.8, color: '#a89aa8' } },
    { id: 'tropfsteine', name: 'Klingende Tropfsteine', prop: 'stalactites', at: { wall: 1, x: 0, y: 3.4, z: 0.4 }, p: { n: 4, w: 1.6, d: 0.3, len: 1.8, color: '#c0b8d0' }, rules: [{ if: '!ok:tropfen', do: [['lock', 'tropfen']] }, { do: [['say', 'Die Tropfsteine schweigen.']] }] },
    { prop: 'crystals', at: { wall: 1, x: 1.8, z: 0.2 }, p: { color: '#60f0e0', n: 5, h: 0.5 } },
    looker('malerei', 'Höhlenmalerei', 'paper', { wall: 2, x: 0, y: 1.4, z: 0.02 }, 'hoehlenbild', { w: 1.4, h: 0.72, svg: hoehlenbild }),
    looker('ritzung', 'Ritzung im Fels', 'paper', { wall: 3, x: -1.4, y: 1.3, z: 0.02 }, 'ritzung', { w: 0.6, h: 0.32, svg: ritzung }),
    locked('rucksack', 'Rucksack', 'chest', { wall: 3, x: 0.6, z: 0.3 }, 'rucksack', 'Leer.', { color: '#6a5a3a' }),
    looker('tagebuch', 'Tagebuch', 'book', { wall: 3, x: 1.6, y: 0.62, z: 0.4 }, 'tagebuch', { color: '#5a3a2a' }),
    { prop: 'rock', at: { wall: 3, x: 1.6, z: 0.4 }, p: { r: 0.35, flat: true, color: '#4a4250' } },
    pickup('lampe', 'Grubenlampe', 'lantern', { wall: 2, x: 2.0, y: 0, z: 0.4 }, 'grubenlampe', 'Eine alte Grubenlampe. Leer – kein Öl, kein Docht. Vielleicht findet sich etwas anderes, das leuchtet.'),
    { prop: 'glowpool', at: { wall: 2, x: -1.8, z: 1.0 }, p: { r: 0.6, color: '#40c0d0' } },
    { prop: 'mushrooms', at: { wall: 3, x: -2.2, z: 0.3 }, p: { n: 5, glow: true, color: '#80e0ff' } },
  ],
  hints: [
    hint('ok:tropfen', 'Die vier Tropfsteine klingen, wenn man sie anschlägt. In welcher Reihenfolge?', 'Die Höhlenmalerei zeigt vier Hände. Zähle die ausgestreckten Finger.', 'Von wenig nach viel: grün (1), rot (2), gelb (3), blau (5).'),
    hint('ok:rucksack', 'Im Tagebuch steht, wie das Rucksackschloss funktioniert.', 'Die Ritzung im Fels nennt das Jahr der Rückkehr. Die erste Expedition war drei Jahre früher.', '1926 − 3 = 1923.'),
    hint('has:kristalllampe|raus', 'Die Lampe ist leer, aber der Kristall leuchtet …', 'Kombiniere sie.', 'Leuchtkristall + Grubenlampe.'),
    hint('raus', 'Seil und Haken gehören zusammen.', 'Dann ab in die Spalte – mit Licht!', 'Benutze das Seil mit Haken an der Felsspalte.'),
  ],
  solution: [['click', 'malerei'], ['click', 'tropfsteine'], ['code', 'tropfen', TROPF_CODE], ['click', 'lampe'], ['combine', 'grubenlampe', 'leuchtkristall'], ['click', 'tagebuch'], ['click', 'ritzung'], ['click', 'rucksack'], ['code', 'rucksack', EXPEDITION], ['combine', 'seil', 'haken'], ['use', 'kletterseil', 'spalte']],
};

// ===========================================================================
// Raum 2: Die Kristallgrotte
// ===========================================================================
const MINERALE = { amethyst: ['Amethyst', '#9a5ad8', 6], rubin: ['Rubin', '#d82a4a', 4], smaragd: ['Smaragd', '#2aa86a', 8], citrin: ['Citrin', '#f0c030', 3] };
const STEIN_ORDER = ['citrin', 'amethyst', 'rubin', 'smaragd'];
const SOCKEL = ['smaragd', 'citrin', 'amethyst', 'rubin'];
const kristallSvg = (k, size = 100) => {
  const [, col, ecken] = MINERALE[k];
  const pts = Array.from({ length: ecken }, (_, i) => { const a = (i / ecken) * Math.PI * 2 - Math.PI / 2; return `${50 + Math.cos(a) * 38},${50 + Math.sin(a) * 38}`; }).join(' ');
  return svg(size, size, `<rect width="100" height="100" rx="10" fill="#2a2630"/><polygon points="${pts}" fill="${col}" stroke="#fff" stroke-width="2" opacity="0.92"/><polygon points="${pts}" fill="none" stroke="#fff" stroke-width="1" opacity="0.4" transform="scale(0.6) translate(33 33)"/>`);
};
const fundbuch = papier(760, 520, `${zeilen(['Mineralogisches Fundbuch', ''], 40, 70, 32)}${zeilen(['Rubin – rot wie Blut, mit vier Kanten.', 'Smaragd – grün, achteckig geschliffen.', 'Amethyst – violett, sechs Ecken.', 'Citrin – gelb wie die Sonne, ein Dreieck.', '', 'Die Sockel tragen die Namen, nicht die Farben.', 'Setze jeden Stein auf seinen Namen.'], 40, 150, 26)}`);
const sockelSvg = (k) => svg(100, 100, `<rect width="100" height="100" rx="10" fill="#8a8090"/><text x="50" y="58" font-family="${F.serif}" font-size="17" text-anchor="middle" fill="#1a1620">${MINERALE[k][0]}</text>`);
const UV_CODE = '582';
const grottenwand = (uv) => fels(800, 460, `<g fill="none" stroke="#8a80a0" stroke-width="3" opacity="0.6"><path d="M60 400 Q200 280 330 360 T640 320 T780 380"/><path d="M80 140 Q240 60 400 130 T740 100"/></g>
  ${uv ? `<g font-family="${F.title}" font-size="110" text-anchor="middle" fill="#b0ff40" style="filter:drop-shadow(0 0 8px #80ff20)"><text x="200" y="290">5</text><text x="400" y="290">8</text><text x="600" y="290">2</text></g><text x="400" y="400" font-family="${F.hand}" font-size="28" text-anchor="middle" fill="#b0ff40">– die Schatulle –</text>` : `<text x="400" y="250" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="#c8c0d8" opacity="0.7">Hier leuchtet nichts. Oder doch?</text>`}`);
const STRAHL_LEVEL = { cols: 7, rows: 5, src: { x: -1, y: 1, dx: 1, dy: 0 }, grid: ['.M..MMT', '..M...M', '....MM.', 'M.....X', '.MMM...'], start: ['\\', '/', '\\', '/', '\\', '/', '\\', '/', '\\', '/', '\\'] };

const grotte = {
  id: 'c17r2',
  title: 'Die Kristallgrotte',
  intro: 'Überall wachsen Kristalle aus dem Fels – violett, grün, honiggelb. Ein Lichtstrahl fällt durch einen Riss in der Decke. Gegenüber: ein Tor aus reinem Quarz, in dessen Mitte ein dunkles Auge sitzt.',
  auftrag: 'Öffne das Quarztor: Es braucht einen Schlüssel und Licht in seinem dunklen Auge. Das Fundbuch neben den vier Sockeln ist ein guter Anfang.',
  outro: 'Hinter dem Tor fällt der Gang sanft ab. Das Plätschern wird lauter, bis du am Ufer eines unterirdischen Sees stehst.',
  env: CAVE_ENV({ wall: { type: 'cave', base: '#3a3450' }, ambient: 0.2, lights: [{ pos: [0, 3.0, 0], color: '#c8a0ff', intensity: 2.0, dist: 9, shadow: true }, { pos: [-2.0, 1.2, 1.6], color: '#60ffb0', intensity: 1.2, dist: 4 }, { pos: [2.0, 1.2, 1.6], color: '#ff80c0', intensity: 1.0, dist: 4 }] }),
  items: { uvlampe: { name: 'UV-Lampe', icon: 'uvlampe', desc: 'Eine kleine Lampe mit violettem Licht.' }, kristallschluessel: { name: 'Kristallschlüssel', icon: 'kristallschluessel', desc: 'Geschliffen aus violettem Quarz.' } },
  views: { fundbuch: { title: 'Fundbuch', svg: fundbuch }, grottenwand: { title: 'Glatte Felswand', svg: grottenwand(false), reveal: { item: 'uvlampe', mode: 'uv', svg: grottenwand(true), label: 'UV-Lampe benutzen' } } },
  locks: {
    sockel: { type: 'connect', title: 'Die vier Sockel – welcher Stein gehört wohin?', left: SOCKEL.map((k) => ({ id: 's_' + k, label: MINERALE[k][0], svg: sockelSvg(k) })), right: STEIN_ORDER.map((k) => ({ id: k, label: 'Kristall', svg: kristallSvg(k) })), code: SOCKEL, clues: ['fundbuch'],
      solve: [['give', 'uvlampe'], ['sound', 'chime'], ['say', 'Als der letzte Stein auf seinem Sockel liegt, öffnet sich zwischen ihnen eine Mulde. Darin liegt die UV-Lampe eines früheren Forschers. Was sie wohl sichtbar macht?']] },
    schatulle: { type: 'keypad', title: 'Steinschatulle', length: 3, code: UV_CODE, clues: ['grottenwand+'],
      solve: [['give', 'kristallschluessel'], ['sound', 'unlock'], ['say', 'Der Deckel gleitet zur Seite. Auf Samt liegt ein Schlüssel aus violettem Quarz – aus demselben Stein wie das Tor.']] },
    strahl: { type: 'beam', title: 'Kristallspiegel – lenke das Licht ins Auge des Tores', level: STRAHL_LEVEL, clues: [],
      solve: gateWeiter('tor_licht', 'Das Licht trifft das Auge des Tores – es beginnt zu glühen.', 'Jetzt fehlt nur noch der Schlüssel im Schloss.', 'Das Quarztor schwingt auf. Dahinter hörst du Wasser plätschern.') },
  },
  objects: [
    gate({ id: 'tor', name: 'Quarztor', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'stone', color: '#b8b0d8', deco: 'keyhole' }, lock: 'strahl', item: 'kristallschluessel', flag: 'tor_licht',
      useMsg: 'Der Kristallschlüssel dreht sich. Doch das Auge des Tores bleibt dunkel.', needItemMsg: 'Das Auge glüht – aber im Schloss fehlt noch der Schlüssel.', exitMsg: 'Das Quarztor schwingt auf. Dahinter hörst du Wasser plätschern.' }),
    { prop: 'crystals', at: { wall: 0, x: -2.0, z: 0.3 }, p: { color: '#b080ff', n: 7, h: 0.9 } },
    { prop: 'crystals', at: { wall: 0, x: 2.0, z: 0.3 }, p: { color: '#ff80c0', n: 6, h: 0.7 } },
    { id: 'spiegel', name: 'Kristallspiegel', prop: 'crystals', at: { wall: 1, x: 0, z: 0.4 }, p: { color: '#e0f0ff', n: 9, h: 0.6 }, rules: [{ if: '!ok:strahl', do: [['lock', 'strahl']] }, { do: [['say', 'Der Strahl leuchtet bis ins Tor.']] }] },
    { prop: 'stalactites', at: { ceiling: true, x: 0, z: 0 }, p: { n: 10, w: 5.0, d: 5.0, len: 0.6, color: '#8a80a0' } },
    locked('sockelstein', 'Vier Sockel', 'pedestal', { wall: 2, x: 0, z: 0.4 }, 'sockel', 'Die Steine liegen auf ihren Sockeln.', { color: '#8a8098', h: 0.9, on: { prop: 'crystals', p: { color: '#e0d0ff', n: 4, h: 0.3 } } }),
    looker('fundbuch', 'Fundbuch', 'book', { wall: 2, x: 1.6, y: 0.62, z: 0.4 }, 'fundbuch', { color: '#3a5a3a' }),
    { prop: 'rock', at: { wall: 2, x: 1.6, z: 0.4 }, p: { r: 0.35, flat: true, color: '#4a4258' } },
    { prop: 'crystals', at: { wall: 2, x: -1.8, z: 0.3 }, p: { color: '#2aa86a', n: 5, h: 0.5 } },
    looker('wand', 'Glatte Felswand', 'paper', { wall: 3, x: 0, y: 1.4, z: 0.02 }, 'grottenwand', { w: 1.2, h: 0.69, svg: grottenwand(false) }),
    locked('schatulle', 'Steinschatulle', 'chest', { wall: 3, x: 1.6, z: 0.35 }, 'schatulle', 'Leer.', { color: '#6a6078' }),
    { prop: 'mushrooms', at: { wall: 3, x: -2.0, z: 0.3 }, p: { n: 4, glow: true, color: '#c080ff' } },
  ],
  hints: [
    hint('ok:sockel', 'Vier Sockel mit Namen, vier Kristalle ohne.', 'Im Fundbuch steht, woran man jeden Stein erkennt – Farbe und Anzahl der Ecken.', 'Smaragd: grünes Achteck, Citrin: gelbes Dreieck, Amethyst: violettes Sechseck, Rubin: rotes Viereck.'),
    hint('ok:schatulle', 'Die glatte Felswand wirkt leer …', 'Mit der UV-Lampe aus der Sockelmulde siehst du mehr.', 'Die Wand zeigt 582 – gib den Code an der Steinschatulle ein.'),
    hint('ok:strahl', 'Das Auge des Quarztores braucht Licht.', 'Klicke auf die Kristallspiegel und drehe sie, bis der Strahl das Auge trifft.', beamWeg(STRAHL_LEVEL)),
    hint('tor_licht', 'Der Kristallschlüssel gehört ins Quarztor.', 'Er öffnet das Schloss in der Mitte des Tores.', 'Benutze den Kristallschlüssel am Quarztor.'),
  ],
  solution: [['click', 'fundbuch'], ['click', 'sockelstein'], ['code', 'sockel', SOCKEL], ['click', 'wand'], ['reveal', 'grottenwand'], ['click', 'schatulle'], ['code', 'schatulle', UV_CODE], ['use', 'kristallschluessel', 'tor'], ['click', 'spiegel'], ['code', 'strahl', 'BEAM']],
};

// ===========================================================================
// Raum 3: Der Pilzsee
// ===========================================================================
const NACHT = '101010101'.split('');
const PILZ_CODE = NACHT.map((b) => (b === '1' ? '0' : '1')).join('');
const pilzbild = fels(700, 620, `<text x="350" y="56" font-family="${F.hand}" font-size="28" text-anchor="middle" fill="#e8e0f0">Die Pilze bei Nacht</text>
  ${NACHT.map((b, i) => { const x = 170 + (i % 3) * 180, y = 170 + Math.floor(i / 3) * 160; return `<g transform="translate(${x} ${y})">${b === '1' ? '<circle r="60" fill="#60f0ff" opacity="0.35"/>' : ''}<path d="M-50 0 Q0 -70 50 0 Z" fill="${b === '1' ? '#80f8ff' : '#2e2836'}" stroke="${b === '1' ? 'none' : '#8a8098'}" stroke-width="2"/><rect x="-10" y="0" width="20" height="44" fill="${b === '1' ? '#c0f8ff' : '#3a3442'}" stroke="${b === '1' ? 'none' : '#8a8098'}" stroke-width="2"/></g>`; }).join('')}`);
const pilzregel = papier(640, 360, zeilen(['Die Leuchtpilze sind seltsam:', 'Was nachts leuchtet, schläft am Tag –', 'und was nachts schläft, leuchtet am Tag.', '', 'Der Steg erscheint nur, wenn die Pilze', 'so leuchten wie am Tag.'], 40, 70, 26));
const LADUNG = [['Proviant', 7], ['Werkzeugkiste', 12], ['Steinproben', 18], ['Zelt', 9], ['Kocher', 15]];
const FLOSS_ZIEL = 40;
const FLOSS_SET = ['Proviant', 'Steinproben', 'Kocher'];
const flossschild = papier(560, 340, `${zeilen(['Dieses Floß trägt genau', `${FLOSS_ZIEL} kg Ladung – kein Gramm mehr,`, 'aber auch nicht weniger,', 'sonst kippt es in der Strömung.'], 280, 80, 27, { anchor: 'middle' })}`);
const lastzettel = papier(560, 420, `${zeilen(['Gepäckliste (Gewichte):', ''], 40, 70, 28)}${LADUNG.map(([n, kg], i) => `<text x="60" y="${170 + i * 46}" font-family="${F.hand}" font-size="28" fill="${INK}">${n}</text><text x="500" y="${170 + i * 46}" font-family="${F.hand}" font-size="28" text-anchor="end" fill="${INK}">${kg} kg</text>`).join('')}`);
const pk = (n) => 'last_' + n.toLowerCase().replace(/[^a-z]/g, '');
const lastIcon = (col) => I(`<rect x="12" y="20" width="40" height="32" rx="4" fill="${col}" stroke="#2a2a2a" stroke-width="3"/><path d="M24 20 V14 H40 V20" stroke="#2a2a2a" stroke-width="3" fill="none"/>`);
addIcons(Object.fromEntries(LADUNG.map(([n], i) => [pk(n), lastIcon(['#a87040', '#6a6a74', '#8a8a7a', '#3a6a3a', '#a83a2a'][i])])));

const pilzsee = {
  id: 'c17r3',
  title: 'Der Pilzsee',
  intro: 'Ein unterirdischer See, still wie Glas. Am Ufer wachsen Pilze, so groß wie Schirme – einige glimmen, andere nicht. Ein Floß liegt vertäut, das Gepäck einer Expedition daneben.',
  auftrag: 'Überquere den See mit dem Floß – richtig beladen und mit einem Ruder. Das Wandbild der Leuchtpilze verrät, dass am Ufer mehr verborgen ist, als man sieht.',
  outro: 'Die Strömung trägt dich durch einen langen Tunnel, bis das Floß in einer gewaltigen Kuppel strandet. Ein rotes Pulsieren erfüllt die Luft.',
  env: CAVE_ENV({ size: [6.6, 6.6, 3.6], wall: { type: 'cave', base: '#2e3a48' }, floor: { type: 'stonefloor', base: '#2a3038' }, fog: '#06101a', ambient: 0.18, particles: 'spores', lights: [{ pos: [0, 3.0, 0], color: '#80c0ff', intensity: 1.8, dist: 10, shadow: true }, { pos: [-2.2, 1.0, 0], color: '#60f0ff', intensity: 1.4, dist: 4 }] }),
  items: { ruder: { name: 'Ruder', icon: 'ruder', desc: 'Ein Paddel aus hellem Holz.' }, ...Object.fromEntries(LADUNG.map(([n, kg]) => [pk(n), { name: n, icon: pk(n), desc: `Wiegt ${kg} kg.` }])) },
  views: { pilzbild: { title: 'Wandbild', svg: pilzbild }, pilzregel: { title: 'Notiz', svg: pilzregel }, flossschild: { title: 'Schild am Floß', svg: flossschild }, lastzettel: { title: 'Gepäckliste', svg: lastzettel } },
  locks: {
    pilze: { type: 'switches', title: 'Die Leuchtpilze', rows: 3, cols: 3, look: 'rune', cells: Array(9).fill('🍄'), code: PILZ_CODE, clues: ['pilzbild', 'pilzregel'], hint: 'Bringe die richtigen Pilze zum Leuchten.',
      solve: [['give', 'ruder'], ['sound', 'chime'], ['say', 'Die Pilze strahlen auf. Aus dem flachen Wasser taucht ein Steg aus Kalkstein auf – an seinem Ende lehnt ein Ruder.']] },
    floss: { type: 'subset', title: 'Das Floß beladen', unit: 'kg', target: FLOSS_ZIEL, weights: LADUNG.map(([n, kg]) => ({ item: pk(n), value: kg })), code: FLOSS_SET.map(pk), needItems: FLOSS_SET.map(pk), clues: ['flossschild', 'lastzettel'],
      solve: [...FLOSS_SET.map((n) => ['take', pk(n)]), ['sound', 'unlock'], ['if', 'has:ruder', [['say', 'Das Floß liegt gerade im Wasser, kein bisschen schief. Das Ruder hast du ja schon – steig ein!']], [['say', 'Das Floß liegt gerade im Wasser, kein bisschen schief. Jetzt fehlt nur noch etwas zum Rudern.']]]] },
  },
  objects: [
    { id: 'floss', name: 'Floß', prop: 'box', at: { wall: 0, x: 0, y: 0, z: 1.0 }, p: { w: 1.6, h: 0.18, d: 1.0, color: '#7a5a3a' }, rules: [
      { use: 'ruder', if: 'ok:floss', do: EXIT_FX('Du stößt dich vom Ufer ab. Das Floß gleitet lautlos über den See, an leuchtenden Pilzen vorbei, in einen Tunnel, der immer heller wird …', 'success') },
      { use: 'ruder', do: [['say', 'Ohne richtig beladenes Floß kippst du um. Erst das Gepäck!']] },
      { if: '!ok:floss', do: [['lock', 'floss']] },
      { if: '!has:ruder', do: [['say', 'Das Floß ist beladen. Aber ohne Ruder treibst du im Kreis.']] },
      { do: [['say', 'Beladen und bereit. Nimm das Ruder!']] },
    ] },
    { prop: 'glowpool', at: { wall: 0, x: 0, z: 1.4 }, p: { r: 1.4, color: '#2080a0' } },
    looker('flossschild', 'Schild am Floß', 'paper', { wall: 0, x: -1.6, y: 1.3, z: 0.02 }, 'flossschild', { w: 0.5, h: 0.3, svg: flossschild }),
    { prop: 'mushrooms', at: { wall: 1, x: -1.4, z: 0.3 }, p: { n: 6, glow: true, color: '#60f0ff' } },
    { id: 'pilzfeld', name: 'Leuchtpilze', prop: 'mushrooms', at: { wall: 1, x: 0.6, z: 0.6 }, p: { n: 9, glow: true, color: '#80f8ff' }, rules: [{ if: '!ok:pilze', do: [['lock', 'pilze']] }, { do: [['say', 'Sie strahlen wie am Tag.']] }] },
    looker('pilzbild', 'Wandbild', 'paper', { wall: 1, x: 0.6, y: 1.7, z: 0.02 }, 'pilzbild', { w: 0.7, h: 0.62, svg: pilzbild }),
    looker('pilzregel', 'Notiz', 'paper', { wall: 2, x: 0.4, y: 0.77, z: 0.5 }, 'pilzregel', { flat: true, w: 0.3, h: 0.17, svg: pilzregel }),
    { prop: 'table', at: { wall: 2, x: 0.4, z: 0.2 }, p: { w: 1.0, d: 0.6, color: '#5a4a3a' } },
    looker('lastzettel', 'Gepäckliste', 'paper', { wall: 2, x: -1.6, y: 1.4, z: 0.02 }, 'lastzettel', { w: 0.4, h: 0.3, svg: lastzettel }),
    ...LADUNG.map(([n], i) => pickup('g_' + i, n, i % 2 ? 'crate' : 'barrel', { wall: 3, x: -2.0 + i * 1.0, z: 0.4 }, pk(n), `Du nimmst: ${n}.`, i % 2 ? { s: 0.45 } : { color: '#6a5a4a' })),
    { prop: 'stalactites', at: { ceiling: true, x: 0, z: 0 }, p: { n: 8, w: 5.0, d: 5.0, len: 0.6, color: '#6a7a8a' } },
    { prop: 'waterfall', at: { wall: 2, x: 2.2, z: 0.1 }, p: { h: 3.6, w: 0.8, on: true } },
  ],
  hints: [
    hint('ok:pilze', 'Das Wandbild zeigt, welche Pilze nachts leuchten.', 'Die Notiz sagt: Am Tag ist es genau umgekehrt.', 'Schalte genau die vier Pilze ein, die auf dem Bild dunkel sind: oben Mitte, Mitte links, Mitte rechts, unten Mitte.'),
    hint('ok:floss', 'Das Floß trägt genau 40 kg.', 'Die Gepäckliste nennt die Gewichte. Nimm alles Gepäck mit und lade die richtige Auswahl auf.', 'Proviant 7 + Steinproben 18 + Kocher 15 = 40.'),
    hint('raus', 'Floß beladen, Ruder in der Hand?', 'Dann los!', 'Benutze das Ruder am Floß.'),
  ],
  solution: [['click', 'pilzbild'], ['click', 'pilzregel'], ['click', 'pilzfeld'], ['code', 'pilze', PILZ_CODE], ['click', 'flossschild'], ['click', 'lastzettel'], ...LADUNG.map((_, i) => ['click', 'g_' + i]), ['click', 'floss'], ['code', 'floss', FLOSS_SET.map(pk)], ['use', 'ruder', 'floss']],
};

// ===========================================================================
// Raum 4: Das Kristallherz
// ===========================================================================
const GEODEN = ['wellen', 'ringe', 'zacken', 'punkte'];
const geodeHalb = (k, rechts, col) => {
  const muster = {
    wellen: `<path d="M20 40 Q35 30 50 40 T80 40 M20 55 Q35 45 50 55 T80 55 M20 70 Q35 60 50 70 T80 70" stroke="${col}" stroke-width="4" fill="none"/>`,
    ringe: `<circle cx="50" cy="55" r="12" fill="none" stroke="${col}" stroke-width="4"/><circle cx="50" cy="55" r="24" fill="none" stroke="${col}" stroke-width="4"/>`,
    zacken: `<path d="M20 70 L30 40 L40 70 L50 40 L60 70 L70 40 L80 70" stroke="${col}" stroke-width="4" fill="none"/>`,
    punkte: [30, 50, 70].flatMap((x) => [40, 60].map((y) => `<circle cx="${x}" cy="${y}" r="6" fill="${col}"/>`)).join(''),
  }[k];
  return svg(100, 100, `<rect width="100" height="100" rx="10" fill="#2a2630"/><g ${rechts ? 'transform="translate(100 0) scale(-1 1)"' : ''}><path d="M50 12 A40 40 0 0 0 50 92 Z" fill="#8a8090"/><path d="M50 22 A30 30 0 0 0 50 82 Z" fill="#3a3440"/></g><clipPath id="c${k}${rechts ? 'r' : 'l'}"><rect x="${rechts ? 50 : 0}" width="50" height="100"/></clipPath><g clip-path="url(#c${k}${rechts ? 'r' : 'l'})">${muster}</g>`);
};
const GEODE_FARBEN = { wellen: '#60d0ff', ringe: '#ff80c0', zacken: '#b0ff60', punkte: '#ffd060' };
const LINKS_ORDER = ['ringe', 'punkte', 'wellen', 'zacken'];
const RECHTS_ORDER = ['zacken', 'wellen', 'punkte', 'ringe'];
const geodenTafel = papier(640, 340, zeilen(['Eine Geode zerbricht immer in zwei Hälften,', 'deren Muster nahtlos ineinander übergehen.', '', 'Füge jede linke Hälfte mit ihrer', 'rechten zusammen.'], 40, 80, 26));
const SPEKTRUM = [['rot', '#e83a2a', 'S'], ['orange', '#f08a2a', 'O'], ['gelb', '#f0d030', 'N'], ['gruen', '#3ab04a', 'N'], ['blau', '#3a6ae8', 'E']];
const WORT = SPEKTRUM.map((s) => s[2]).join('');
const ZUFALL = [3, 0, 4, 1, 2];
const kristallLetter = ([, col, b]) => svg(300, 400, `<rect width="300" height="400" fill="#1a1620"/><path d="M150 30 L240 140 L210 360 H90 L60 140 Z" fill="${col}" opacity="0.85" stroke="#fff" stroke-width="3"/><text x="150" y="260" font-family="${F.title}" font-size="120" text-anchor="middle" fill="#fff" opacity="0.9">${b}</text>`);
const regenbogenTafel = fels(700, 380, `<text x="350" y="70" font-family="${F.hand}" font-size="30" text-anchor="middle" fill="#e8e0f0">Das Herz öffnet sich dem Licht.</text><text x="350" y="120" font-family="${F.hand}" font-size="30" text-anchor="middle" fill="#e8e0f0">Lies die Steine, wie das Licht sich bricht.</text>
  <g transform="translate(250 170)"><path d="M0 160 L100 0 L200 160 Z" fill="#c8d0e0" opacity="0.6"/><path d="M-200 100 L60 80" stroke="#fff" stroke-width="6"/>${['#e83a2a', '#f08a2a', '#f0d030', '#3ab04a', '#3a6ae8'].map((c, i) => `<path d="M140 80 L${420} ${30 + i * 26}" stroke="${c}" stroke-width="10"/>`).join('')}</g>`);

const herz = {
  id: 'c17r4',
  title: 'Das Kristallherz',
  intro: 'Das Floß strandet in einer gewaltigen Kuppel. In ihrer Mitte schwebt – so scheint es – ein Kristall von der Größe eines Hauses und pulsiert in langsamem Rot. Dahinter: ein Tunnel aus Licht. Der Ausgang?',
  auftrag: 'Öffne das Lichttor hinter dem großen Kristall – es verlangt ein Wort und etwas Herzförmiges. Fang beim Steintisch mit den Geoden an.',
  outro: 'Das Licht verblasst hinter dir, kühle Bergluft weht dir entgegen. Die Höhle hat dich gehen lassen.',
  env: CAVE_ENV({ size: [7.0, 7.0, 4.0], wall: { type: 'cave', base: '#3a2a40' }, ambient: 0.22, particles: 'spores', lights: [{ pos: [0, 3.4, 0], color: '#ff80a0', intensity: 2.2, dist: 10, shadow: true }, { pos: [0, 1.4, -2.2], color: '#ffe0f0', intensity: 1.6, dist: 5 }] }),
  items: { herzkristall: { name: 'Herzkristall', icon: 'herzkristall', desc: 'Warm und pulsierend.' } },
  views: { geodentafel: { title: 'Steintafel', svg: geodenTafel }, regenbogen: { title: 'Wandbild', svg: regenbogenTafel }, ...Object.fromEntries(SPEKTRUM.map((s) => ['k_' + s[0], { title: 'Kristall', svg: kristallLetter(s) }])) },
  locks: {
    geoden: { type: 'connect', title: 'Geoden – welche Hälften gehören zusammen?', left: LINKS_ORDER.map((k) => ({ id: 'l_' + k, label: 'linke Hälfte', svg: geodeHalb(k, false, GEODE_FARBEN[k]) })), right: RECHTS_ORDER.map((k) => ({ id: k, label: 'rechte Hälfte', svg: geodeHalb(k, true, GEODE_FARBEN[k]) })), code: LINKS_ORDER, clues: ['geodentafel'],
      solve: [['give', 'herzkristall'], ['sound', 'chime'], ['say', 'Klick – klick – klick – klick. Die vier Geoden schließen sich. Aus der Mitte des Tisches steigt ein kleiner, warmer Kristall in Herzform – genau so groß wie die Mulde im Lichttor.']] },
    wort: { type: 'text', title: 'Lichttor – das Wort des Lichts', length: WORT.length, code: WORT, clues: ['regenbogen', ...SPEKTRUM.map((s) => 'k_' + s[0])],
      solve: gateWeiter('herz_wort', 'Die Buchstaben leuchten auf.', 'Doch in der Mitte des Tores fehlt noch etwas Herzförmiges.', 'Der große Kristall pulsiert, dann strahlt er weiß. Der Tunnel aus Licht öffnet sich – und du trittst hinaus in die Morgensonne über den Bergen.') },
  },
  objects: [
    gate({ id: 'lichttor', name: 'Lichttor', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'stone', color: '#d8c8e8', deco: 'letters' }, lock: 'wort', item: 'herzkristall', flag: 'herz_wort',
      useMsg: 'Du setzt den Herzkristall in die Mulde des Tores. Es beginnt zu summen – jetzt noch das Wort.', needItemMsg: 'Das Wort ist richtig – doch in der Mitte des Tores fehlt etwas Herzförmiges.', exitMsg: 'Der große Kristall pulsiert, dann strahlt er weiß. Der Tunnel aus Licht öffnet sich – und du trittst hinaus in die Morgensonne über den Bergen.' }),
    { prop: 'crystals', at: { wall: 0, x: -2.2, z: 0.4 }, p: { color: '#ff5080', n: 9, h: 1.4 } },
    { prop: 'crystals', at: { wall: 0, x: 2.2, z: 0.4 }, p: { color: '#ff80c0', n: 8, h: 1.2 } },
    ...ZUFALL.map((si, i) => { const s = SPEKTRUM[si]; return looker('k_' + s[0], 'Leuchtender Kristall', 'crystals', { wall: i < 3 ? 1 : 3, x: i < 3 ? -1.8 + i * 1.8 : -1.2 + (i - 3) * 2.4, z: 0.4 }, 'k_' + s[0], { color: s[1], n: 4, h: 0.8 }); }),
    looker('regenbogen', 'Wandbild', 'paper', { wall: 1, x: 0, y: 1.9, z: 0.02 }, 'regenbogen', { w: 0.9, h: 0.49, svg: regenbogenTafel }),
    locked('geodentisch', 'Steintisch mit Geoden', 'pedestal', { wall: 2, x: 0, z: 0.4 }, 'geoden', 'Die Geoden sind geschlossen.', { color: '#7a6a80', h: 0.9, on: { prop: 'boulders', p: { n: 4, r: 0.1, w: 0.3, d: 0.3, color: '#8a7a90' } } }),
    looker('geodentafel', 'Steintafel', 'paper', { wall: 2, x: 1.6, y: 1.3, z: 0.02 }, 'geodentafel', { w: 0.5, h: 0.27, svg: geodenTafel }),
    { prop: 'stalactites', at: { ceiling: true, x: 0, z: 0 }, p: { n: 12, w: 6.0, d: 6.0, len: 0.9, color: '#8a6a90' } },
    { prop: 'glowpool', at: { wall: 2, x: -1.8, z: 1.0 }, p: { r: 0.6, color: '#ff60a0' } },
  ],
  hints: [
    hint('ok:geoden', 'Auf dem Steintisch liegen Geodenhälften.', 'Die Muster setzen sich über den Bruch hinweg fort – Wellen zu Wellen, Ringe zu Ringen.', 'Ringe → Ringe, Punkte → Punkte, Wellen → Wellen, Zacken → Zacken.'),
    hint('ok:wort', 'Fünf leuchtende Kristalle tragen je einen Buchstaben.', 'Das Wandbild zeigt, wie Licht sich im Prisma bricht: rot, orange, gelb, grün, blau.', 'Rot S, Orange O, Gelb N, Grün N, Blau E – das Wort lautet SONNE.'),
    hint('herz_wort', 'Der Herzkristall …', 'gehört in die Mulde des Lichttors.', 'Benutze den Herzkristall am Lichttor.'),
  ],
  solution: [['click', 'geodentafel'], ['click', 'geodentisch'], ['code', 'geoden', LINKS_ORDER], ['use', 'herzkristall', 'lichttor'], ['click', 'regenbogen'], ...SPEKTRUM.map((s) => ['click', 'k_' + s[0]]), ['click', 'lichttor'], ['code', 'wort', WORT]],
};

export default {
  id: 'c17',
  title: 'Die Kristallhöhle',
  subtitle: 'Kapitel XVII',
  theme: 'cave',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="#140e1c"/><radialGradient id="k17" cx="0.5" cy="0.6" r="0.5"><stop offset="0" stop-color="#ff60a0" stop-opacity="0.7"/><stop offset="1" stop-color="#140e1c" stop-opacity="0"/></radialGradient><rect width="400" height="170" fill="url(#k17)"/>
    <path d="M0 0 H400 V20 L380 50 L360 18 L330 60 L300 16 L270 40 L240 14 L210 56 L180 18 L150 44 L120 12 L90 52 L60 20 L30 46 L0 16 Z" fill="#2a2234"/>
    <path d="M180 140 L200 70 L220 140 Z" fill="#ff5080" opacity="0.9"/><path d="M150 150 L165 105 L180 150 Z" fill="#b080ff"/><path d="M222 150 L240 95 L258 150 Z" fill="#60f0e0"/><path d="M100 160 L112 128 L124 160 Z" fill="#60f0e0" opacity="0.7"/><path d="M280 160 L294 120 L308 160 Z" fill="#b080ff" opacity="0.7"/>
    <rect y="150" width="400" height="20" fill="#1a1422"/></svg>`,
  prolog: [
    'Ein Bergdorf in den Alpen. Der alte Hirte erzählt von einer Höhle, in der „die Steine singen“. Niemand, der hineinging, hat je verraten, was er dort sah.',
    'Du findest den Eingang hinter einem Wasserfall. Kaum bist du drin, rumpelt es hinter dir – Steinschlag. Der Rückweg ist versperrt.',
    'Bleibt nur ein Weg: tiefer hinein. Dorthin, wo es zu leuchten scheint – in einen Saal voller klingender Tropfsteine.',
  ],
  epilog: 'Du stehst auf einer Alm, die Morgensonne im Gesicht. Hinter dir schließt sich der Fels lautlos. In deiner Tasche glimmt noch ein kleiner Splitter – türkis wie der erste Kristall. Die Steine singen wirklich. Man muss nur zuhören.',
  rooms: [tropfstein, grotte, pilzsee, herz],
};
