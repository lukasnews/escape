// Kapitel XIII – Das Kloster im Nebel
import { F, svg, text, esc, I } from './art.js';
import { beamWeg } from './beam.js';
import { note, addIcons, ico, pickup, search, looker, locked, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const RED = '#7a1a10';
const GOLD = '#d0a040';
const INK = '#2a1a0a';
const HALL_ENV = (extra = {}) => ({
  size: [6.2, 6.2, 3.4],
  wall: { type: 'wood', base: '#6a1a12' },
  floor: { type: 'planks', base: '#5a3a1e' },
  ceiling: { type: 'beams', base: '#3a1a10' },
  fog: '#140a06',
  ambient: 0.2,
  exposure: 1.05,
  particles: 'dust',
  trim: '#d0a040',
  ...extra,
});
const reispapier = (w, h, inner) => svg(w, h, `<rect width="${w}" height="${h}" fill="#efe4c8"/><rect x="8" y="8" width="${w - 16}" height="${h - 16}" fill="none" stroke="${RED}" stroke-width="4"/>${inner}`);
const titel = (w, t, y = 64, size = 34) => `<text x="${w / 2}" y="${y}" font-family="${F.title}" font-size="${size}" text-anchor="middle" fill="${RED}">${esc(t)}</text>`;

addIcons({
  kloeppel: I(`<path d="M14 54 L42 18" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/><ellipse cx="45" cy="15" rx="11" ry="9" fill="#e8e0c8" stroke="#8a7a5a" stroke-width="2"/>`),
  bronzeschluessel: ico.key('#b08040', 'round'),
  archivschluessel: ico.key('#8a6a3a', 'square'),
  butterlampe: I(`<path d="M18 40 H46 L42 54 H22 Z" fill="${GOLD}" stroke="#7a5a10" stroke-width="2"/><rect x="28" y="54" width="8" height="4" fill="#7a5a10"/><path d="M32 38 Q24 26 32 12 Q40 26 32 38 Z" fill="#ffb030"/><path d="M32 36 Q28 28 32 20 Q36 28 32 36 Z" fill="#fff0a0"/>`),
  schriftrolle: ico.scroll('#efe4c8'),
  glockenhammer: ico.tool('hammer'),
  ...Object.fromEntries([30, 34, 42, 44, 45].map((n) => ['butter' + n, I(`<path d="M10 44 Q10 30 22 28 Q30 18 42 24 Q54 26 54 40 Q54 52 32 52 Q10 52 10 44 Z" fill="#f0d878" stroke="#a08020" stroke-width="2"/><rect x="18" y="34" width="28" height="14" rx="3" fill="#fff8e0"/><text x="32" y="45" font-family="${F.serif}" font-size="11" font-weight="700" text-anchor="middle" fill="#5a3a08">${n} g</text>`)])),
});

// ===========================================================================
// Raum 1: Das Klostertor
// ===========================================================================
const ZEICHEN = {
  lotus: ['Lotus', `<path d="M50 78 Q28 70 22 46 Q38 50 50 70 Q62 50 78 46 Q72 70 50 78 Z" fill="#e87a9a"/><path d="M50 72 Q38 52 50 24 Q62 52 50 72 Z" fill="#f0a0b8"/><path d="M22 80 H78" stroke="#2a8a5a" stroke-width="5"/>`],
  muschel: ['Muschel', `<path d="M50 18 Q78 30 74 60 Q66 82 50 84 Q34 82 26 60 Q22 30 50 18 Z" fill="#f0ece0" stroke="#8a7a5a" stroke-width="3"/><path d="M50 22 Q60 50 50 80 M38 30 Q44 56 40 78 M62 30 Q56 56 60 78" stroke="#c0b090" stroke-width="3" fill="none"/>`],
  rad: ['Rad', `<circle cx="50" cy="50" r="30" fill="none" stroke="${GOLD}" stroke-width="7"/><circle cx="50" cy="50" r="8" fill="${GOLD}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M50 50 L${50 + Math.cos((i * Math.PI) / 4) * 30} ${50 + Math.sin((i * Math.PI) / 4) * 30}" stroke="${GOLD}" stroke-width="4"/>`).join('')}`],
  knoten: ['Knoten', `<path d="M30 30 H70 V70 H30 Z M40 20 V80 M60 20 V80 M20 40 H80 M20 60 H80" stroke="#3a8ad0" stroke-width="6" fill="none" stroke-linejoin="round"/>`],
  schirm: ['Schirm', `<path d="M18 46 Q50 6 82 46 Z" fill="#d84a2a"/><path d="M18 46 Q26 54 34 46 Q42 54 50 46 Q58 54 66 46 Q74 54 82 46" fill="#e8b040"/><path d="M50 46 V86" stroke="#5a3a1a" stroke-width="5"/>`],
  fische: ['Fische', `<path d="M24 34 Q44 20 62 34 Q44 48 24 34 Z M62 34 L74 26 V42 Z" fill="${GOLD}"/><path d="M76 66 Q56 52 38 66 Q56 80 76 66 Z M38 66 L26 58 V74 Z" fill="${GOLD}"/>`],
};
const zsym = (k, bg = '#3a120c') => svg(100, 100, `<rect width="100" height="100" rx="14" fill="${bg}"/>${ZEICHEN[k][1]}`);
const PFAD = [['muschel', 520, 560], ['knoten', 170, 470], ['lotus', 610, 360], ['schirm', 240, 250], ['rad', 500, 140]];
const MUEHLEN = ['lotus', 'rad', 'muschel', 'fische', 'knoten', 'schirm'];
const MUEHL_CODE = PFAD.map((s) => s[0]);
const wandbild = svg(800, 700, `<rect width="800" height="700" fill="#e8dcc0"/><rect x="10" y="10" width="780" height="680" fill="none" stroke="${RED}" stroke-width="8"/>
  <path d="M60 650 L260 260 L380 380 L560 120 L760 650 Z" fill="#c8c0b0"/><path d="M500 210 L560 120 L620 200 Z" fill="#fff"/>
  <path d="M380 660 C 620 640, 620 580, 520 560 S 100 520, 170 470 S 700 420, 610 360 S 160 300, 240 250 S 620 180, 500 140 S 330 90, 330 70" stroke="#8a5a2a" stroke-width="10" fill="none" stroke-dasharray="18 10"/>
  <rect x="290" y="30" width="80" height="44" fill="${RED}"/><path d="M280 34 L330 12 L380 34 Z" fill="${GOLD}"/>
  ${PFAD.map(([k, x, y]) => `<g transform="translate(${x - 34} ${y - 34}) scale(0.68)"><circle cx="50" cy="50" r="48" fill="#3a120c"/>${ZEICHEN[k][1]}</g>`).join('')}
  <text x="380" y="686" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="${INK}">Tal</text>
  <text x="400" y="30" font-family="${F.hand}" font-size="24" fill="${INK}" text-anchor="start">Kloster</text>
  <rect x="24" y="580" width="250" height="96" fill="#efe4c8" stroke="${RED}" stroke-width="3"/>${text(['Wer die Mühlen dreht', 'wie der Pilger geht,', 'dem öffnet sich das Tor.'].map(esc), { x: 149, y: 610, size: 22, font: F.hand, color: INK, anchor: 'middle', lh: 1.2 })}`);
const TIERE = ['Ratte', 'Ochse', 'Tiger', 'Hase', 'Drache', 'Schlange', 'Pferd', 'Ziege', 'Affe', 'Hahn', 'Hund', 'Schwein'];
const tsym = (n) => ({ id: n, label: n, svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#efe4c8"/><text x="50" y="58" font-family="${F.title}" font-size="44" text-anchor="middle" fill="${RED}">${n[0]}</text><text x="50" y="86" font-family="${F.serif}" font-size="15" text-anchor="middle" fill="${INK}">${n}</text>`) });
const JAHRE = [1902, 1954, 1988];
const TIER_CODE = JAHRE.map((j) => TIERE[(j - 1900) % 12]);
const grundstein = svg(720, 420, `<rect width="720" height="420" fill="#8a8478"/><rect x="16" y="16" width="688" height="388" fill="#9a9488" stroke="#5a564c" stroke-width="5"/>
  ${text(['Kloster vom Nebelberg', '', 'Grundstein gelegt im Jahre 1902', 'Nach dem großen Beben neu errichtet 1954', 'Abt Tenzin trat sein Amt an 1988', '', 'Das Opferkästchen öffnet sich mit den Tieren dieser drei Jahre.'].map(esc), { x: 360, y: 70, size: 27, font: F.serif, color: '#2a2620', anchor: 'middle', lh: 1.4 })}`);
const kalender = svg(720, 720, `<rect width="720" height="720" fill="#1a0a06"/><circle cx="360" cy="360" r="330" fill="${RED}" stroke="${GOLD}" stroke-width="8"/><circle cx="360" cy="360" r="120" fill="#efe4c8" stroke="${GOLD}" stroke-width="6"/>
  ${TIERE.map((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x = 360 + Math.cos(a) * 230;
    const y = 360 + Math.sin(a) * 230;
    return `<path d="M360 360 L${360 + Math.cos(a + Math.PI / 12) * 330} ${360 + Math.sin(a + Math.PI / 12) * 330}" stroke="${GOLD}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="56" fill="#efe4c8"/><text x="${x}" y="${y + 10}" font-family="${F.serif}" font-size="24" text-anchor="middle" fill="${INK}">${n}</text>`;
  }).join('')}
  <text x="360" y="330" font-family="${F.title}" font-size="28" text-anchor="middle" fill="${RED}">1900</text><text x="360" y="366" font-family="${F.serif}" font-size="22" text-anchor="middle" fill="${INK}">war ein Jahr</text><text x="360" y="396" font-family="${F.serif}" font-size="22" text-anchor="middle" fill="${INK}">der Ratte.</text>
  <text x="360" y="430" font-family="${F.serif}" font-size="17" text-anchor="middle" fill="${INK}">Jedes Jahr ein Tier weiter ↻</text>`);

const tor = {
  id: 'c13r1',
  title: 'Das Klostertor',
  intro: 'Dichter Nebel. Vor dir ragt ein rotes Tor in den Fels, daneben eine Reihe bunter Gebetsmühlen und ein großer Gong. Nirgends ist ein Mensch zu sehen.',
  auftrag: 'Du musst durch das verriegelte Klostertor. Sieh dich zuerst an der Felswand um – der Grundstein erzählt mehr als nur Jahreszahlen.',
  outro: 'Hinter dem Tor führt ein Pfad aus Kerzenlichtern durch einen stillen Hof. Er endet vor einer Halle, aus der der Duft von Räucherwerk dringt.',
  env: HALL_ENV({ wall: { type: 'mountains', base: '#5a6070', sky: '#8a96a8', horizon: '#c8ccd4', stars: false, mist: 0.5, glow: 0.55 }, floor: { type: 'stonefloor', base: '#6a6660' }, ceiling: { type: 'plaster', base: '#9aa0a8' }, fog: '#a8acb4', trim: null, ambient: 0.4, particles: 'snow', lights: [{ pos: [0, 2.8, 0], color: '#e8ecff', intensity: 1.6, dist: 10, shadow: true }, { pos: [0, 1.8, -2.2], color: '#ffb060', intensity: 1.0, dist: 4 }] }),
  items: { kloeppel: { name: 'Gongklöppel', icon: 'kloeppel', desc: 'Ein Klöppel mit Filzkopf.' } },
  views: { wandbild: { title: 'Wandbild: Der Pilgerweg', svg: wandbild }, grundstein: { title: 'Grundstein', svg: grundstein }, kalender: { title: 'Kalenderrad', svg: kalender } },
  locks: {
    kasten: { type: 'dial', title: 'Opferkästchen – drei Tiere', wheels: 3, alphabet: TIERE.map(tsym), code: TIER_CODE, clues: ['grundstein', 'kalender'],
      solve: [['give', 'kloeppel'], ['sound', 'unlock'], ['say', 'Das Kästchen klickt auf. Darin liegt, in rotes Tuch gewickelt, ein Gongklöppel. Wer hier anklopfen will, tut es offenbar nicht mit der Faust.']] },
    muehlen: { type: 'sequence', mode: 'buttons', title: 'Gebetsmühlen – in welcher Reihenfolge drehen?', length: 5, buttons: MUEHLEN.map((id) => ({ id, label: zsym(id), svg: true })), code: MUEHL_CODE, clues: ['wandbild'],
      solve: [['sound', 'mech'], ['say', 'Die fünfte Mühle rastet mit einem tiefen Klonk ein. Hinter dem Tor poltert etwas – der Sperrbalken ist gefallen. Doch wer soll dir öffnen, wenn dich niemand hört?']] },
  },
  objects: [
    { id: 'tor', name: 'Klostertor', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', color: RED, w: 1.6, h: 2.6, open: 'raus' }, rules: [
      { if: '!ok:muehlen', do: [['say', 'Das Tor ist von innen mit einem schweren Balken verriegelt. Klopfen hilft nichts – der Nebel verschluckt jedes Geräusch.']] },
      { do: [['say', 'Der Balken ist gefallen, aber das Tor bewegt sich trotzdem nicht. Vielleicht muss man sich hier anmelden …']] },
    ] },
    { prop: 'paperlantern', at: { wall: 0, x: -1.2, y: 3.0, z: 0.3 }, p: { color: '#d84a2a', len: 0.5 } },
    { prop: 'paperlantern', at: { wall: 0, x: 1.2, y: 3.0, z: 0.3 }, p: { color: '#d84a2a', len: 0.5 } },
    { id: 'muehlen', name: 'Gebetsmühlen', prop: 'prayerwheel', at: { wall: 1, x: 0, z: 0.35 }, p: { n: 6, symbols: MUEHLEN.map((k) => zsym(k)) }, rules: [{ if: '!ok:muehlen', do: [['lock', 'muehlen']] }, { do: [['say', 'Die Mühlen drehen sich still im Wind.']] }] },
    looker('wandbild', 'Wandbild', 'paper', { wall: 2, x: 0.8, y: 1.0, z: 0.02 }, 'wandbild', { w: 1.0, h: 0.88, svg: wandbild }),
    { id: 'gong', name: 'Gong', prop: 'gong', at: { wall: 2, x: -1.4, z: 0.4 }, p: { r: 0.42, mallet: false }, rules: [
      { use: 'kloeppel', if: 'ok:muehlen', do: [['sound', 'chime'], ...EXIT_FX('BOOOONG. Der Ton rollt durch den Nebel. Nach einer Weile knarrt das Tor auf – niemand steht dahinter, nur ein Kerzenlicht weist dir den Weg.', 'door')] },
      { use: 'kloeppel', do: [['sound', 'chime'], ['say', 'BOOOONG. Der Ton verhallt. Dann Stille. Das Tor bleibt verriegelt – erst muss der Balken fallen.']] },
      { do: [['say', 'Ein großer Bronzegong. Der Klöppel fehlt.']] },
    ] },
    looker('grundstein', 'Grundstein', 'paper', { wall: 3, x: -1.0, y: 0.6, z: 0.02 }, 'grundstein', { w: 0.8, h: 0.46, svg: grundstein }),
    looker('kalender', 'Kalenderrad', 'paper', { wall: 3, x: 0.9, y: 1.4, z: 0.02 }, 'kalender', { w: 0.8, h: 0.8, svg: kalender }),
    locked('kasten', 'Opferkästchen', 'chest', { wall: 3, x: 0.9, z: 0.35 }, 'kasten', 'Das Kästchen ist leer.', { color: RED }),
    { prop: 'boulders', at: { wall: 1, x: -2.0, z: 0.5 }, p: { n: 5, color: '#7a7670' } },
    { prop: 'boulders', at: { wall: 3, x: 2.2, z: 0.5 }, p: { n: 4, color: '#7a7670' } },
  ],
  hints: [
    hint('ok:kasten', 'Am Grundstein steht, wie man das Opferkästchen öffnet.', 'Das Kalenderrad verrät, welches Tier zu welchem Jahr gehört.', 'Zähle von 1900 (Ratte) weiter: Tiger, Pferd, Drache.'),
    hint('ok:muehlen', 'Das Wandbild zeigt den Pilgerweg mit fünf Zeichen.', 'Folge dem gewundenen Pfad vom Tal hinauf – nicht von links nach rechts!', 'Muschel, Knoten, Lotus, Schirm, Rad.'),
    hint('raus', 'Wie meldet man sich in einem Kloster an?', 'Mit dem Gong!', 'Benutze den Klöppel am Gong.'),
  ],
  solution: [['click', 'grundstein'], ['click', 'kalender'], ['click', 'kasten'], ['code', 'kasten', TIER_CODE], ['click', 'wandbild'], ['click', 'muehlen'], ['code', 'muehlen', MUEHL_CODE], ['use', 'kloeppel', 'gong']],
};

// ===========================================================================
// Raum 2: Die Gebetshalle
// ===========================================================================
const GESTEN = ['bowl', 'teach', 'earth', 'protect'];
const figurSvg = (g) => {
  const arm = {
    bowl: `<path d="M34 58 Q30 72 46 76" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M36 70 Q50 86 64 70 Z" fill="#6a3a1a" stroke="#f0d890" stroke-width="2"/>`,
    teach: `<path d="M34 58 Q26 64 34 50" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="34" cy="46" r="5" fill="${GOLD}"/>`,
    earth: `<path d="M34 58 Q26 76 26 90" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="26" cy="92" r="4" fill="${GOLD}"/>`,
    protect: `<path d="M34 58 Q18 56 20 40" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="13" y="34" width="14" height="10" rx="4" fill="${GOLD}"/>${[15, 18.5, 22, 25.5].map((fx) => `<path d="M${fx} 36 V26" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>`).join('')}`,
  }[g];
  return svg(100, 110, `<rect width="100" height="110" rx="10" fill="#2a0e08"/><ellipse cx="50" cy="96" rx="36" ry="8" fill="#e8a0a0"/><ellipse cx="50" cy="84" rx="32" ry="10" fill="${GOLD}"/><path d="M34 84 Q30 54 50 46 Q70 54 66 84 Z" fill="${GOLD}"/><circle cx="50" cy="34" r="12" fill="${GOLD}"/><circle cx="50" cy="20" r="5" fill="${GOLD}"/><path d="M66 58 Q70 72 56 76" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/>${g === 'bowl' ? '' : `<circle cx="54" cy="76" r="4" fill="${GOLD}"/>`}${arm}`);
};
const GABEN = { wasser: 'Wasserschale', blume: 'Blume', frucht: 'Frucht', licht: 'Butterlicht' };
const gabeSvg = {
  wasser: `<path d="M20 50 H80 Q76 80 50 80 Q24 80 20 50 Z" fill="${GOLD}"/><ellipse cx="50" cy="50" rx="30" ry="6" fill="#6ab0e0"/>`,
  blume: `<path d="M50 84 V50" stroke="#2a8a3a" stroke-width="5"/>${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${50 + Math.cos(i * 1.257) * 14}" cy="${40 + Math.sin(i * 1.257) * 14}" rx="10" ry="10" fill="#f0a020"/>`).join('')}<circle cx="50" cy="40" r="8" fill="#c04010"/>`,
  frucht: `<circle cx="40" cy="58" r="18" fill="#d84a2a"/><circle cx="60" cy="58" r="18" fill="#e86a3a"/><path d="M50 40 Q56 28 66 30" stroke="#2a8a3a" stroke-width="4" fill="none"/>`,
  licht: `<path d="M30 70 H70 L64 84 H36 Z" fill="${GOLD}"/><path d="M50 66 Q38 48 50 24 Q62 48 50 66 Z" fill="#ffb030"/>`,
};
const OPFER_CODE = ['wasser', 'blume', 'frucht', 'licht'];
const opferregeln = reispapier(700, 520, `${titel(700, 'Regeln der Opfergaben')}
  ${text(['Jeder der vier Erleuchteten auf dem Altar', 'erhält genau eine Gabe:', '', '· Wer die Schale hält, dem gebührt das Wasser.', '· Die Frucht steht nie am Rand der Reihe', '  und nie neben dem Wasser.', '· Die Blume steht links vom Licht.'].map(esc), { x: 60, y: 130, size: 28, font: F.hand, color: INK, lh: 1.4 })}`);
const raeucher = svg(700, 520, `<rect width="700" height="520" fill="#2a0e08"/><ellipse cx="350" cy="440" rx="260" ry="40" fill="#8a6a30"/><rect x="100" y="400" width="500" height="40" fill="${GOLD}"/>
  ${[0, 1, 2].map((i) => `<rect x="${170 + i * 110}" y="380" width="8" height="24" fill="#6a3a1a"/><ellipse cx="${174 + i * 110}" cy="404" rx="22" ry="5" fill="#9a9a9a"/>`).join('')}
  <rect x="496" y="230" width="8" height="174" fill="#8a4a2a"/><rect x="496" y="230" width="8" height="10" fill="#ff7020"/><path d="M500 228 Q490 180 506 140 Q520 100 496 60" stroke="#c8c8c8" stroke-width="4" fill="none" opacity="0.5"/>
  <rect x="496" y="60" width="8" height="170" fill="none" stroke="#6a4a3a" stroke-dasharray="6 6"/>
  <text x="350" y="500" font-family="${F.serif}" font-size="22" font-style="italic" text-anchor="middle" fill="#e8d8b0">Drei Stäbchen sind abgebrannt, das vierte zur Hälfte.</text>`);
const novize = reispapier(640, 460, `${text(['Notiz für den Novizen Pema:', '', 'Zur ersten Andacht um 4 Uhr morgens zündest du', 'das erste Räucherstäbchen an. Jedes brennt genau', 'zwei Stunden. Erlischt eines, zündest du sofort', 'das nächste an.', '', 'Die Tür zum Hof öffnet sich nur zur rechten', 'Stunde – stell das Stundenrad so, wie es die', 'Stäbchen gerade zeigen.'].map(esc), { x: 40, y: 64, size: 25, font: F.hand, color: INK, lh: 1.3 })}`);
const STUNDE = ['11', '00'];

const halle = {
  id: 'c13r2',
  title: 'Die Gebetshalle',
  intro: 'Butterlampen flackern, Räucherwerk hängt in der Luft. Auf einem langen Altar sitzen vier goldene Figuren. Die Tür zum Innenhof hat ein Stundenrad statt einer Klinke.',
  auftrag: 'Öffne die Tür zum Innenhof. Die goldenen Figuren auf dem Altar scheinen auf etwas zu warten – die Schriftrolle an der Wand weiß, worauf.',
  outro: 'Im Innenhof liegt Schnee auf den Steinen. Gegenüber flackert Licht hinter Papierfenstern: das Skriptorium der Mönche.',
  env: HALL_ENV({ lights: [{ pos: [0, 2.8, 0], color: '#ffb070', intensity: 2.6, dist: 9, shadow: true }, { pos: [0, 1.4, -2.0], color: '#ffc060', intensity: 1.4, dist: 4 }] }),
  items: { bronzeschluessel: { name: 'Bronzeschlüssel', icon: 'bronzeschluessel', desc: 'Lag in der Altarschublade.' } },
  views: { opferregeln: { title: 'Regeln der Opfergaben', svg: opferregeln }, raeucher: { title: 'Räucherständer', svg: raeucher }, novize: { title: 'Notiz', svg: novize } },
  locks: {
    opfer: { type: 'connect', title: 'Altar – welche Gabe für welche Figur? (von links nach rechts)', left: GESTEN.map((g, i) => ({ id: 'fig' + i, label: `${i + 1}. Figur`, svg: figurSvg(g) })),
      right: Object.keys(GABEN).map((id) => ({ id, label: GABEN[id], svg: svg(100, 100, `<rect width="100" height="100" rx="10" fill="#efe4c8"/>${gabeSvg[id]}`) })), code: OPFER_CODE, clues: ['opferregeln'],
      solve: [['give', 'bronzeschluessel'], ['sound', 'unlock'], ['say', 'Als die letzte Gabe an ihrem Platz steht, gleitet unter dem Altar eine Schublade auf. Darin: ein Bronzeschlüssel.']] },
    stunde: { type: 'clock', title: 'Stundenrad der Hoftür', wheels: 2, alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']], code: STUNDE, clues: ['novize', 'raeucher'],
      solve: gateSolve('bronze_drin', 'Das Stundenrad rastet ein. Irgendwo im Kloster schlägt eine Glocke elfmal.', 'Die Tür zum Innenhof schwingt auf. Kalte Bergluft weht herein.') },
  },
  objects: [
    gate({ id: 'hoftuer', name: 'Tür zum Hof', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', color: RED, deco: 'clock' }, lock: 'stunde', item: 'bronzeschluessel', flag: 'bronze_drin',
      useMsg: 'Der Bronzeschlüssel dreht sich schwer. Jetzt noch das Stundenrad.', needItemMsg: 'Das Stundenrad steht richtig, aber das Schloss darunter ist noch zu.', exitMsg: 'Die Tür zum Innenhof schwingt auf. Kalte Bergluft weht herein.' }),
    { prop: 'banner', at: { wall: 0, x: -1.4, y: 0.6 }, p: { w: 0.7, h: 2.0, art: 'opferregeln' } },
    { id: 'altar', name: 'Altar', prop: 'box', at: { wall: 1, x: 0, z: 0.4 }, p: { w: 3.6, h: 0.7, d: 0.6, color: RED, mat: 'wood' }, rules: [{ if: '!ok:opfer', do: [['lock', 'opfer']] }, { do: [['say', 'Die Gaben stehen an ihrem Platz.']] }] },
    ...GESTEN.map((g, i) => ({ id: 'figur' + i, name: `${i + 1}. Figur`, prop: 'buddha', at: { wall: 1, x: -1.35 + i * 0.9, y: 0.7, z: 0.4 }, p: { gesture: g, s: 0.95 }, rules: [{ if: '!ok:opfer', do: [['lock', 'opfer']] }, { do: [['say', 'Die Figur lächelt.']] }] })),
    looker('regeln', 'Schriftrolle', 'paper', { wall: 2, x: -1.2, y: 1.3, z: 0.02 }, 'opferregeln', { w: 0.6, h: 0.45, svg: opferregeln }),
    { id: 'raeucher', name: 'Räucherständer', prop: 'incense', at: { wall: 2, x: 0.6, y: 0.6, z: 0.3 }, rules: [{ do: [['view', 'raeucher']] }] },
    { prop: 'box', at: { wall: 2, x: 0.6, z: 0.3 }, p: { w: 0.6, h: 0.6, d: 0.4, color: RED, mat: 'wood' } },
    { prop: 'cushions', at: { wall: 3, x: 0.4, z: 0.6 } },
    looker('novize', 'Zettel auf dem Kissen', 'paper', { wall: 3, x: 0.4, y: 0.28, z: 0.6 }, 'novize', { flat: true, w: 0.3, h: 0.22, svg: novize }),
    { prop: 'candles', at: { wall: 3, x: -1.4, z: 0.3 }, p: { n: 5 } },
    { prop: 'candles', at: { wall: 1, x: 1.9, z: 0.3 }, p: { n: 3 } },
    { prop: 'pillar', at: { wall: 3, x: 2.2, z: 0.4 } },
    { prop: 'pillar', at: { wall: 3, x: -2.2, z: 0.4 } },
    { prop: 'rug', at: { floor: true, x: 0, z: 0 }, p: { w: 2.4, d: 3.2, color: '#8a2a1a' } },
  ],
  hints: [
    hint('ok:opfer', 'Die Regeln der Opfergaben hängen an der Wand.', 'Wer die Schale hält, ist die 1. Figur. Die Frucht darf nicht an den Rand und nicht daneben.', 'Wasser – Blume – Frucht – Licht.'),
    hint('ok:stunde', 'Auf dem Kissen liegt eine Notiz für den Novizen.', 'Schau dir den Räucherständer an: Wie viele Stäbchen sind abgebrannt?', '4 Uhr + 3 × 2 Stunden + 1 Stunde = 11:00.'),
    hint('bronze_drin', 'Unter dem Stundenrad ist noch ein Schloss.', 'Benutze den Bronzeschlüssel an der Tür.', 'Wähle den Schlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'regeln'], ['click', 'altar'], ['code', 'opfer', OPFER_CODE], ['click', 'novize'], ['click', 'raeucher'], ['use', 'bronzeschluessel', 'hoftuer'], ['click', 'hoftuer'], ['code', 'stunde', STUNDE]],
};

// ===========================================================================
// Raum 3: Das Skriptorium
// ===========================================================================
const glyph = (n, x, y, s = 1, col = INK) => {
  if (n === 0) return `<ellipse cx="${x}" cy="${y}" rx="${26 * s}" ry="${14 * s}" fill="none" stroke="${col}" stroke-width="${5 * s}"/><path d="M${x - 16 * s} ${y} Q${x} ${y - 10 * s} ${x + 16 * s} ${y}" stroke="${col}" stroke-width="${3 * s}" fill="none"/>`;
  const bars = Math.floor(n / 5);
  const dots = n % 5;
  let out = '';
  for (let b = 0; b < bars; b++) out += `<rect x="${x - 34 * s}" y="${y + 6 * s - b * 16 * s}" width="${68 * s}" height="${10 * s}" rx="${4 * s}" fill="${col}"/>`;
  const dy = y - bars * 16 * s + 2 * s;
  for (let d = 0; d < dots; d++) out += `<circle cx="${x + (d - (dots - 1) / 2) * 16 * s}" cy="${dy}" r="${6 * s}" fill="${col}"/>`;
  return out;
};
const BEISPIELE = [1, 2, 3, 5, 6, 10, 0];
const ARCHIV = '749';
const zahltafel = reispapier(800, 440, `${titel(800, 'Die Zahlzeichen des Klosters')}${BEISPIELE.map((n, i) => `<rect x="${40 + i * 106}" y="110" width="94" height="240" rx="8" fill="#e0d2b0"/>${glyph(n, 87 + i * 106, 230, 0.9)}<text x="${87 + i * 106}" y="332" font-family="${F.serif}" font-size="36" text-anchor="middle" fill="${RED}">${n}</text>`).join('')}
  <text x="400" y="400" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="${INK}">Ein Punkt zählt eins, ein Balken fünf.</text>`);
const verzeichnis = reispapier(640, 440, `${titel(640, 'Verzeichnis des Archivs')}${text(['Die Schriften vom Nebelberg ruhen im', 'Archivschrank. Seine Zahl lautet:'].map(esc), { x: 320, y: 120, size: 27, font: F.hand, color: INK, anchor: 'middle', lh: 1.3 })}
  ${ARCHIV.split('').map((d, i) => `<rect x="${140 + i * 130}" y="210" width="110" height="170" rx="8" fill="#e0d2b0"/>${glyph(+d, 195 + i * 130, 310, 1)}`).join('')}`);
const LOSUNG = 'STILLE';
const rolle = (on) => reispapier(640, 420, `${titel(640, 'Losung für die Bergtür', 60, 30)}<text x="320" y="110" font-family="${F.hand}" font-size="24" text-anchor="middle" fill="#a89a80">(Das Papier scheint leer zu sein …)</text>
  ${on ? `<text x="320" y="270" font-family="${F.title}" font-size="92" letter-spacing="10" text-anchor="middle" fill="#8a4a1a" opacity="0.85">${LOSUNG}</text><text x="320" y="350" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="#8a4a1a">– mit Zitronensaft geschrieben –</text>` : ''}`);

const skriptorium = {
  id: 'c13r3',
  title: 'Das Skriptorium',
  intro: 'Niedrige Pulte, Pinsel, Tuschesteine, Regale voller Schriftrollen. Die Tür zum Bergpfad hat ein Buchstabenschloss – und darunter ein altmodisches Schlüsselloch.',
  auftrag: 'Die Bergtür braucht ein Losungswort und einen Schlüssel. Die Mönche schreiben ihre Zahlen anders als du – die Tafel an der Wand hilft beim Übersetzen.',
  outro: 'Die steile Holztreppe knarrt unter deinen Schritten. Oben pfeift der Wind durch die Luken – du stehst im Glockenturm.',
  env: HALL_ENV({ wall: { type: 'wood', base: '#5a2a18' }, lights: [{ pos: [0, 2.8, 0], color: '#ffc890', intensity: 2.2, dist: 9, shadow: true }, { pos: [-1.8, 1.2, 1.8], color: '#ffb060', intensity: 1.0, dist: 4 }] }),
  items: {
    archivschluessel: { name: 'Archivschlüssel', icon: 'archivschluessel', desc: 'Lag im Archivschrank.' },
    butterlampe: { name: 'Butterlampe', icon: 'butterlampe', desc: 'Eine kleine, warme Flamme.' },
    schriftrolle: { name: 'Leere Schriftrolle', icon: 'schriftrolle', desc: 'Scheinbar unbeschrieben.', view: 'rolle' },
  },
  views: {
    zahltafel: { title: 'Zahlzeichen', svg: zahltafel },
    verzeichnis: { title: 'Verzeichnis', svg: verzeichnis },
    rolle: { title: 'Schriftrolle', svg: rolle(false), reveal: { item: 'butterlampe', mode: 'light', svg: rolle(true), label: 'Gegen die Butterlampe halten' } },
  },
  locks: {
    archiv: { type: 'keypad', title: 'Archivschrank', length: 3, code: ARCHIV, clues: ['zahltafel', 'verzeichnis'],
      solve: [['give', 'archivschluessel'], ['sound', 'unlock'], ['say', 'Der Schrank öffnet sich. Zwischen Rollen und Siegeln hängt ein Schlüssel an einem roten Band.']] },
    losung: { type: 'text', title: 'Bergtür – Losungswort', length: 6, code: LOSUNG, clues: ['rolle+'],
      solve: gateSolve('archiv_drin', 'Die Buchstabenringe rasten ein. Ein passendes Wort für ein Kloster, in dem niemand spricht.', 'Die Bergtür öffnet sich. Eine steile Holztreppe führt hinauf zum Glockenturm.') },
  },
  objects: [
    gate({ id: 'bergtuer', name: 'Bergtür', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', color: '#5a1a10' }, lock: 'losung', item: 'archivschluessel', flag: 'archiv_drin',
      useMsg: 'Der Archivschlüssel passt! Jetzt fehlt noch das Losungswort.', needItemMsg: 'Das Wort stimmt – aber das Schlüsselloch darunter ist noch zu.', exitMsg: 'Die Bergtür öffnet sich. Eine steile Holztreppe führt hinauf zum Glockenturm.' }),
    looker('zahltafel', 'Zahlentafel', 'paper', { wall: 0, x: -1.5, y: 1.3, z: 0.02 }, 'zahltafel', { w: 0.8, h: 0.44, svg: zahltafel }),
    locked('archiv', 'Archivschrank', 'cabinet', { wall: 1, x: 1.2, z: 0.05 }, 'archiv', 'Rollen über Rollen – nichts Brauchbares mehr.', { w: 1.0, h: 1.9, d: 0.5, color: '#4a1a10' }),
    { prop: 'bookshelf', at: { wall: 1, x: -0.8, z: 0.05 }, p: { w: 1.6, h: 2.0 } },
    pickup('butterlampe', 'Butterlampe', 'candle', { wall: 2, x: -1.4, y: 0.77, z: 0.4 }, 'butterlampe', 'Du nimmst die kleine Butterlampe vom Pult.'),
    { prop: 'desk', at: { wall: 2, x: -1.0, z: 0.4 }, p: { w: 1.4, color: '#4a2414' } },
    looker('verzeichnis', 'Verzeichnis', 'paper', { wall: 2, x: -0.8, y: 0.77, z: 0.45 }, 'verzeichnis', { flat: true, w: 0.36, h: 0.25, svg: verzeichnis }),
    search('nische', 'Wandnische', 'niche', { wall: 2, x: 1.2, y: 1.1, z: 0 }, 'schriftrolle', 'In der Nische liegt eine Schriftrolle mit rotem Siegel. Sie wirkt leer.', 'Nur Staub.'),
    { prop: 'banner', at: { wall: 3, x: 0, y: 0.6 }, p: { w: 0.8, h: 2.1, art: 'zahltafel' } },
    { prop: 'cushions', at: { wall: 3, x: -1.4, z: 0.5 } },
    { prop: 'bookpile', at: { wall: 3, x: 1.3, z: 0.4 }, p: { n: 7 } },
    { prop: 'incense', at: { wall: 3, x: 1.8, y: 0, z: 0.3 } },
  ],
  hints: [
    hint('ok:archiv', 'Das Verzeichnis nennt die Zahl des Archivschranks – in fremden Zeichen.', 'Die Zahlentafel erklärt: Punkt = 1, Balken = 5. Nicht jede Ziffer ist abgebildet.', 'Ein Balken + zwei Punkte, vier Punkte, ein Balken + vier Punkte: 749.'),
    hint('has:schriftrolle|ok:losung', 'In der Wandnische liegt etwas.', 'Durchsuche die Nische.', 'Klicke auf die Wandnische und nimm die Schriftrolle.'),
    hint('ok:losung', 'Geheimschrift mit Zitronensaft wird durch Wärme sichtbar.', 'Nimm die Butterlampe vom Pult und betrachte die Rolle.', 'Halte die Rolle gegen die Lampe: STILLE.'),
    hint('archiv_drin', 'Unter dem Buchstabenschloss ist ein Schlüsselloch.', 'Benutze den Archivschlüssel an der Bergtür.', 'Wähle den Schlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'zahltafel'], ['click', 'verzeichnis'], ['click', 'archiv'], ['code', 'archiv', ARCHIV], ['use', 'archivschluessel', 'bergtuer'], ['click', 'nische'], ['click', 'butterlampe'], ['inspect', 'schriftrolle'], ['reveal', 'rolle'], ['click', 'bergtuer'], ['code', 'losung', LOSUNG]],
};

// ===========================================================================
// Raum 4: Der Glockenturm
// ===========================================================================
const SPIEGEL_LEVEL = { cols: 7, rows: 5, src: { x: -1, y: 1, dx: 1, dy: 0 }, grid: ['.M...MT', '...M...', '.MM.M..', '..M..MX', '...MM..'], start: ['\\', '/', '\\', '/', '\\', '/', '\\', '/', '\\', '/'] };
const GLOCKEN = [1, 2, 3, 4, 5];
const GLOCK_R = { 1: 0.34, 2: 0.27, 3: 0.21, 4: 0.16, 5: 0.12 };
const MELODIE = [2, 4, 3, 5, 1];
const GLOCK_CODE = MELODIE.map((h) => 'g' + h);
const BUTTON_ORDER = [3, 1, 5, 2, 4];
const glockeSvg = (n) => {
  const r = GLOCK_R[n] * 120;
  return svg(100, 100, `<rect width="100" height="100" rx="12" fill="#2a1a10"/><path d="M${50 - r * 0.45} ${20} Q${50 - r * 0.6} ${20 + r * 0.6} ${50 - r} ${20 + r * 1.6} H${50 + r} Q${50 + r * 0.6} ${20 + r * 0.6} ${50 + r * 0.45} 20 Z" fill="${GOLD}" stroke="#7a5a10" stroke-width="2"/><circle cx="50" cy="${22 + r * 1.6}" r="${Math.max(3, r * 0.14)}" fill="#555"/>`);
};
const neumen = reispapier(760, 480, `${titel(760, 'Der Mittagsruf')}
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M60 ${340 - i * 50} H700" stroke="#c8b898" stroke-width="2"/>`).join('')}
  ${MELODIE.map((h, i) => `<rect x="${130 + i * 120}" y="${340 - (h - 1) * 50 - 16}" width="32" height="32" fill="${INK}"/>`).join('')}
  <path d="M60 340 V140" stroke="${INK}" stroke-width="3"/><text x="54" y="146" font-family="${F.serif}" font-size="18" text-anchor="end" fill="${INK}">hoch</text><text x="54" y="346" font-family="${F.serif}" font-size="18" text-anchor="end" fill="${INK}">tief</text>
  <text x="380" y="420" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="${INK}">Die große Glocke singt am tiefsten, die kleinste am höchsten.</text>`);
const TONHOEHE = { 1: 'ein tiefes, langes DOOONG', 2: 'ein tiefes DONG', 3: 'ein mittleres DANG', 4: 'ein helles DING', 5: 'ein ganz helles, feines DING' };

const turm = {
  id: 'c13r4',
  title: 'Der Glockenturm',
  intro: 'Wind pfeift durch die Luken. Fünf Bronzeglocken hängen im Gebälk, von groß bis winzig. Durch eine Fensterscharte fällt ein Strahl Morgensonne auf eine Bank voller drehbarer Spiegel.',
  auftrag: 'Über dir liegt eine verriegelte Falltür. Die Glocken könnten das Kloster wecken – aber dafür brauchst du erst ein Werkzeug. Der Sonnenstrahl auf der Spiegelbank ist ein guter Anfang.',
  outro: 'Du kletterst durch die Falltür hinaus ins Freie. Über den Wolken wartet der Gipfelschrein – die letzte Hürde vor dem Pass.',
  env: HALL_ENV({ size: [5.6, 5.6, 3.6], wall: { type: 'wood', base: '#5a3a24' }, floor: { type: 'planks', base: '#4a2a18' }, fog: '#1a1410', ambient: 0.24, particles: 'snow', lights: [{ pos: [0, 3.4, 0], color: '#fff0d0', intensity: 2.4, dist: 9, shadow: true }, { pos: [-2.0, 1.6, 0], color: '#ffe0a0', intensity: 1.6, dist: 5 }] }),
  items: { glockenhammer: { name: 'Glockenhammer', icon: 'glockenhammer', desc: 'Ein kleiner Bronzehammer.' } },
  views: { neumen: { title: 'Gesangbuch', svg: neumen } },
  locks: {
    spiegel: { type: 'beam', title: 'Spiegelbank – lenke das Sonnenlicht auf das Bronzeauge', level: SPIEGEL_LEVEL, clues: [],
      solve: [['give', 'glockenhammer'], ['sound', 'chime'], ['say', 'Der Lichtstrahl trifft das Bronzeauge. Mit einem Klicken öffnet sich darunter eine Klappe – darin liegt ein Glockenhammer.']] },
    glocken: { type: 'sequence', mode: 'buttons', title: 'Glocken – der Mittagsruf', length: 5, buttons: BUTTON_ORDER.map((n) => ({ id: 'g' + n, label: glockeSvg(n), svg: true })), code: GLOCK_CODE, clues: ['neumen'],
      solve: [['sound', 'chime'], ...EXIT_FX('Der Mittagsruf hallt über die Berge. Über dir springt die Falltür auf – die Leiter führt hinauf zum Gipfelschrein!', 'mech')] },
  },
  objects: [
    { id: 'leiter', name: 'Leiter zur Falltür', prop: 'ladder', at: { wall: 0, x: 1.4, z: 0.2 }, rules: [{ do: [['say', 'Die Leiter endet an einer verriegelten Falltür. Hier oben hört man die Glocken bestimmt bis ins Tal …']] }] },
    { id: 'spiegelbank', name: 'Spiegelbank', prop: 'mirrorrig', at: { wall: 1, x: 0, z: 0.4 }, rules: [{ if: '!ok:spiegel', do: [['lock', 'spiegel']] }, { do: [['say', 'Das Bronzeauge glüht im Sonnenlicht.']] }] },
    { prop: 'window', at: { wall: 3, x: 0, y: 1.6 }, p: { w: 0.4, h: 0.9 } },
    ...GLOCKEN.map((n, i) => ({ id: 'glocke' + n, name: 'Glocke', prop: 'bell', at: { wall: 2, x: -1.6 + i * 0.8, y: 2.45, z: 0.9 }, p: { r: GLOCK_R[n], rope: false }, rules: [
      { if: 'has:glockenhammer&!ok:glocken', do: [['lock', 'glocken']] },
      { do: [['say', `Du klopfst mit dem Knöchel dagegen: ${TONHOEHE[n]}. Für eine Melodie bräuchtest du einen Hammer.`]] },
    ] })),
    { prop: 'box', at: { wall: 2, x: 0, y: 2.46, z: 0.9 }, p: { w: 4.2, h: 0.14, d: 0.16, color: '#3a2414' } },
    { prop: 'box', at: { wall: 2, x: -2.1, y: 0, z: 0.9 }, p: { w: 0.14, h: 2.5, d: 0.14, color: '#3a2414' } },
    { prop: 'box', at: { wall: 2, x: 2.1, y: 0, z: 0.9 }, p: { w: 0.14, h: 2.5, d: 0.14, color: '#3a2414' } },
    { prop: 'chest', at: { wall: 3, x: -1.6, z: 0.35 }, p: { color: '#5a2a14' } },
    looker('gesangbuch', 'Gesangbuch', 'book', { wall: 3, x: 1.5, y: 0.8, z: 0.32 }, 'neumen', { color: RED }),
    { prop: 'sidetable', at: { wall: 3, x: 1.5, z: 0.05 }, p: { color: '#4a2a18' } },
    { prop: 'cobweb', at: { wall: 1, x: 2.4, y: 3.2 } },
  ],
  hints: [
    hint('ok:spiegel', 'Die Spiegelbank lenkt das Sonnenlicht.', 'Drehe die Spiegel, bis der Strahl das Bronzeauge trifft.', beamWeg(SPIEGEL_LEVEL)),
    hint('seen:neumen', 'Welche Melodie sollen die Glocken spielen?', 'Auf dem Tischchen liegt ein Gesangbuch.', 'Lies den Mittagsruf im Gesangbuch.'),
    hint('ok:glocken', 'Die Noten zeigen hoch und tief. Große Glocke = tief, kleine = hoch.', 'Ordne die fünf Höhen den fünf Glockengrößen zu.', 'Zweitgrößte, zweitkleinste, mittlere, kleinste, größte.'),
  ],
  solution: [['click', 'spiegelbank'], ['code', 'spiegel', 'BEAM'], ['click', 'gesangbuch'], ['click', 'glocke1'], ['code', 'glocken', GLOCK_CODE]],
};

// ===========================================================================
// Raum 5: Der Gipfelschrein
// ===========================================================================
const FARBEN = ['blau', 'weiss', 'rot', 'gruen', 'gelb'];
const FARBE = { blau: '#2a5ab0', weiss: '#f0ece0', rot: '#c82a1a', gruen: '#2a8a3a', gelb: '#e8c030' };
const ELEMENT = { blau: 'Himmel', weiss: 'Wind', rot: 'Feuer', gruen: 'Wasser', gelb: 'Erde' };
const LUECKEN = [2, 9, 16];
const FAHNEN = Array.from({ length: 20 }, (_, i) => FARBEN[i % 5]);
const MANDALA_CODE = LUECKEN.map((i) => ELEMENT[FAHNEN[i]]);
const elSvg = {
  Himmel: `<circle cx="50" cy="50" r="30" fill="#2a5ab0"/><circle cx="40" cy="42" r="3" fill="#fff"/><circle cx="60" cy="56" r="2" fill="#fff"/>`,
  Wind: `<path d="M16 38 H62 Q76 38 72 26 M16 54 H78 Q90 54 84 66 M24 70 H56" stroke="#a8b0c0" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  Feuer: `<path d="M50 84 Q22 70 34 44 Q40 56 46 50 Q40 30 56 16 Q56 38 68 42 Q82 64 50 84 Z" fill="#e84a1a"/><path d="M50 80 Q38 70 46 56 Q54 64 60 60 Q64 74 50 80 Z" fill="#ffc040"/>`,
  Wasser: `<path d="M50 16 Q74 50 74 62 A24 24 0 0 1 26 62 Q26 50 50 16 Z" fill="#2a8ad0"/>`,
  Erde: `<path d="M14 78 L40 34 L56 58 L68 42 L88 78 Z" fill="#8a6a3a"/>`,
};
const elSym = (k) => ({ id: k, label: k, svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#efe4c8"/>${elSvg[k]}`) });
const fahnen = svg(900, 400, `<rect width="900" height="400" fill="#8a96a8"/><path d="M0 330 L200 180 L330 260 L520 120 L700 240 L900 160 V400 H0 Z" fill="#5a6070"/>
  <path d="M10 70 Q450 150 890 70" stroke="#5a4a3a" stroke-width="4" fill="none"/>
  ${FAHNEN.map((c, i) => {
    const x = 30 + i * 43;
    const t = (x - 10) / 880;
    const y = 70 + 4 * t * (1 - t) * 80 * 0.5 * 2;
    if (LUECKEN.includes(i)) return `<path d="M${x + 4} ${y} l6 10 l-4 4" stroke="#5a4a3a" stroke-width="2" fill="none"/>`;
    return `<path d="M${x} ${y} h34 v52 q-17 6 -34 0 Z" fill="${FARBE[c]}" stroke="#3a2a1a" stroke-width="1.5"/>`;
  }).join('')}
  <text x="450" y="380" font-family="${F.serif}" font-size="24" font-style="italic" text-anchor="middle" fill="#1a1a2a">Die Gebetsfahnen am Gipfel – der Sturm hat drei davon abgerissen.</text>`);
const farblehre = reispapier(640, 520, `${titel(640, 'Die fünf Farben')}${FARBEN.map((c, i) => `<rect x="90" y="${110 + i * 76}" width="80" height="56" fill="${FARBE[c]}" stroke="${INK}" stroke-width="2"/><text x="200" y="${148 + i * 76}" font-family="${F.hand}" font-size="34" fill="${INK}">${ELEMENT[c]}</text><g transform="translate(470 ${106 + i * 76}) scale(0.6)">${elSvg[ELEMENT[c]]}</g>`).join('')}`);
const PERLEN = [30, 34, 42, 44, 45];
const OPFER = [30, 34, 44];
const abtbrief = reispapier(720, 600, `${titel(720, 'An den Gast auf dem Gipfel')}${text(['Du bist weit gekommen, schweigsamer Gast.', 'Zwei Dinge noch, dann öffnet sich der Pass:', '', '1. Das Mandala am Schrein will die Elemente', '   der drei verlorenen Fahnen – die erste Lücke', '   von links außen, die letzte innen.', '', '2. Leg Butter in die Opferschale: so viele Gramm,', '   wie meine Gebetskette kleine Perlen hat.', '   Zwischen zwei großen sitzen immer 27 kleine.', '', '                                   – Abt Tenzin'].map(esc), { x: 50, y: 120, size: 25, font: F.hand, color: INK, lh: 1.3 })}`);
const mala = svg(600, 600, `<rect width="600" height="600" fill="#2a120c"/>${Array.from({ length: 120 }, (_, i) => {
  // 4 × (große Perle + Lücke + 27 kleine + Lücke) = 120 Plätze, damit nichts überlappt
  if (i % 30 === 1 || i % 30 === 29) return '';
  const a = (i / 120) * Math.PI * 2 - Math.PI / 2;
  const big = i % 30 === 0;
  return `<circle cx="${300 + Math.cos(a) * 220}" cy="${300 + Math.sin(a) * 220}" r="${big ? 16 : 5}" fill="${big ? '#c82a1a' : '#a87a4a'}" stroke="#3a1a0a" stroke-width="1"/>`;
}).join('')}<path d="M300 64 L290 30 M300 64 L310 30" stroke="#c82a1a" stroke-width="5"/><path d="M286 30 Q300 10 314 30 Z" fill="#c82a1a"/><text x="300" y="310" font-family="${F.serif}" font-size="24" font-style="italic" text-anchor="middle" fill="#e8d8b0">Gebetskette des Abtes</text>`);

const schrein = {
  id: 'c13r5',
  title: 'Der Gipfelschrein',
  intro: 'Über den Wolken. Ein kleiner Schrein klebt am Fels, Gebetsfahnen flattern im Wind. Ein Mandala aus drei Steinringen ziert die Schreintür. Dahinter: der Pass ins nächste Tal.',
  auftrag: 'Hinter dem Schrein liegt der Pass ins Tal. Der Abt hat dir einen Brief hinterlassen – lies ihn zuerst.',
  outro: 'Du trittst durch die Schreintür auf den Pass. Der Nebel bleibt hinter dir zurück, und zum ersten Mal siehst du das Tal in der Sonne.',
  env: HALL_ENV({ size: [6.0, 6.0, 3.4], wall: { type: 'mountains', base: '#4a5060', sky: '#3a6ab0', horizon: '#c8d8f0', stars: false, mist: 0.6, glow: 0.6 }, floor: { type: 'stonefloor', base: '#7a7670' }, ceiling: { type: 'plaster', base: '#6a8ac0' }, fog: '#b8c8e0', trim: null, ambient: 0.5, particles: 'snow', lights: [{ pos: [1.6, 3.0, 1.0], color: '#fff4e0', intensity: 2.4, dist: 12, shadow: true }] }),
  items: { ...Object.fromEntries(PERLEN.map((n) => ['butter' + n, { name: `Butter (${n} g)`, icon: 'butter' + n, desc: `Ein Klumpen Yakbutter, ${n} Gramm.` }])) },
  views: { fahnen: { title: 'Gebetsfahnen', svg: fahnen }, farblehre: { title: 'Die fünf Farben', svg: farblehre }, abtbrief: { title: 'Brief des Abtes', svg: abtbrief }, mala: { title: 'Gebetskette', svg: mala } },
  locks: {
    mandala: { type: 'dial', title: 'Mandala – drei Steinringe', wheels: 3, wheelLabels: ['außen', 'Mitte', 'innen'], alphabet: Object.keys(elSvg).map(elSym), code: MANDALA_CODE, clues: ['abtbrief', 'fahnen', 'farblehre'],
      solve: [['sound', 'stone'], ['say', 'Die Steinringe rasten ein. Das Mandala leuchtet kurz golden auf.'], ['if', 'ok:schale', EXIT_FX('Die Schreintür schwingt auf. Dahinter führt ein Pfad aus dem Nebel hinab ins sonnige Tal.', 'chime')]] },
    schale: { type: 'subset', title: 'Opferschale', unit: 'g', target: 108, weights: PERLEN.map((n) => ({ item: 'butter' + n, value: n })), code: OPFER.map((n) => 'butter' + n), needItems: OPFER.map((n) => 'butter' + n), clues: ['abtbrief', 'mala'],
      solve: [...OPFER.map((n) => ['take', 'butter' + n]), ['sound', 'chime'], ['say', 'Die Schale senkt sich. Irgendwo im Fels klickt ein Riegel.'], ['if', 'ok:mandala', EXIT_FX('Die Schreintür schwingt auf. Dahinter führt ein Pfad aus dem Nebel hinab ins sonnige Tal.', 'chime')]] },
  },
  objects: [
    { id: 'schreintuer', name: 'Schreintür mit Mandala', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', color: RED, deco: 'letters', open: 'raus' }, rules: [
      { if: '!ok:mandala', do: [['lock', 'mandala']] },
      { if: '!ok:schale', do: [['say', 'Das Mandala steht richtig, aber ein zweiter Riegel hält die Tür. Der Abt schrieb von einer Opferschale.']] },
    ] },
    { prop: 'paperlantern', at: { wall: 0, x: -1.0, y: 3.0, z: 0.3 }, p: { color: '#e8c030', len: 0.4 } },
    { prop: 'paperlantern', at: { wall: 0, x: 1.0, y: 3.0, z: 0.3 }, p: { color: '#e8c030', len: 0.4 } },
    { id: 'fahnen', name: 'Gebetsfahnen', prop: 'banner', at: { wall: 1, x: 0, y: 1.4, z: 0.1 }, p: { w: 2.4, h: 1.0, art: 'fahnen' }, rules: [{ do: [['view', 'fahnen']] }] },
    { prop: 'boulders', at: { wall: 1, x: 1.6, z: 0.5 }, p: { n: 4, color: '#7a7670' } },
    search('felsspalt', 'Felsspalt', 'rock', { wall: 1, x: -1.8, z: 0.5 }, 'butter42', 'In einer kühlen Felsspalte liegt Butter – 42 Gramm.', 'Leer.', { r: 0.5, color: '#7a7670' }),
    looker('farblehre', 'Farbtafel', 'paper', { wall: 2, x: -1.3, y: 1.3, z: 0.02 }, 'farblehre', { w: 0.56, h: 0.46, svg: farblehre }),
    { id: 'schale', name: 'Opferschale', prop: 'urn', at: { wall: 2, x: 0, z: 0.5 }, p: { color: GOLD, h: 0.6 }, rules: [{ if: '!ok:schale', do: [['lock', 'schale']] }, { do: [['say', 'Die Schale ist gefüllt.']] }] },
    pickup('butter30', 'Butterklumpen', 'jar', { wall: 2, x: 1.0, y: 0, z: 0.4 }, 'butter30', 'Ein Klumpen Yakbutter: 30 g.', { color: '#f0d878', h: 0.14 }),
    pickup('butter34', 'Butterklumpen', 'jar', { wall: 2, x: 1.4, y: 0, z: 0.4 }, 'butter34', 'Ein Klumpen Yakbutter: 34 g.', { color: '#f0d878', h: 0.16 }),
    looker('abtbrief', 'Brief des Abtes', 'paper', { wall: 3, x: 0.5, y: 0.81, z: 0.34 }, 'abtbrief', { flat: true, w: 0.34, h: 0.28, svg: abtbrief }),
    { prop: 'sidetable', at: { wall: 3, x: 0.6, z: 0.05 }, p: { color: '#5a2a14' } },
    looker('mala', 'Gebetskette', 'paper', { wall: 3, x: 0.78, y: 0.82, z: 0.3 }, 'mala', { flat: true, w: 0.16, h: 0.16, svg: mala }),
    search('korb', 'Tragekorb', 'basket', { wall: 3, x: -0.8, y: 0, z: 0.4 }, 'butter44', 'Im Korb eines Pilgers: Butter, 44 Gramm.', 'Leer.'),
    pickup('butter45', 'Butterklumpen', 'jar', { wall: 3, x: -1.6, y: 0, z: 0.4 }, 'butter45', 'Ein Klumpen Yakbutter: 45 g.', { color: '#f0d878', h: 0.17 }),
  ],
  hints: [
    hint('seen:abtbrief', 'Der Abt hat einen Brief hinterlassen.', 'Er liegt auf dem Tischchen.', 'Lies den Brief des Abtes.'),
    hint('ok:mandala', 'Die Fahnen wiederholen immer dieselbe Farbfolge. Wo fehlen welche?', 'Die Farbtafel ordnet jeder Farbe ein Element zu.', 'Es fehlen Rot, Gelb, Weiß – also außen Feuer, Mitte Erde, innen Wind.'),
    hint('ok:schale', 'Wie viele kleine Perlen hat die Kette? Zähle die großen Perlen.', 'Vier große Perlen, dazwischen je 27 kleine: 108 Gramm.', '30 + 34 + 44 = 108.'),
  ],
  solution: [['click', 'abtbrief'], ['click', 'fahnen'], ['click', 'farblehre'], ['click', 'schreintuer'], ['code', 'mandala', MANDALA_CODE], ['click', 'mala'], ['click', 'butter30'], ['click', 'butter34'], ['click', 'felsspalt'], ['click', 'korb'], ['click', 'butter45'], ['click', 'schale'], ['code', 'schale', OPFER.map((n) => 'butter' + n)]],
};

export default {
  id: 'c13',
  title: 'Das Kloster im Nebel',
  subtitle: 'Kapitel XIII',
  theme: 'temple',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="k13" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7a98"/><stop offset="1" stop-color="#d8dce4"/></linearGradient></defs><rect width="400" height="170" fill="url(#k13)"/>
    <path d="M0 170 L90 60 L150 110 L230 30 L320 120 L400 70 V170 Z" fill="#8a90a0"/><path d="M210 54 L230 30 L250 56 Z" fill="#fff"/>
    <rect x="170" y="90" width="80" height="40" fill="${RED}"/><path d="M160 92 L210 70 L260 92 Z" fill="${GOLD}"/><rect x="200" y="104" width="20" height="26" fill="#3a0a06"/>
    <path d="M100 86 Q210 120 330 84" stroke="#3a2a1a" stroke-width="1.5" fill="none"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${108 + i * 18}" y="${92 + Math.sin((i / 11) * Math.PI) * 14}" width="12" height="14" fill="${['#2a5ab0', '#f0ece0', '#c82a1a', '#2a8a3a', '#e8c030'][i % 5]}"/>`).join('')}
    <rect y="130" width="400" height="40" fill="#e8ecf0" opacity="0.75"/></svg>`,
  prolog: [
    'Dein Bergführer hat im Schneesturm umgedreht. Du bist allein weitergegangen – und hast im Nebel den Weg verloren.',
    'Der einzige Pfad über den Pass führt durch das Kloster vom Nebelberg. Man sagt, die Mönche hüten dort seit hundert Jahren ein Schweigegelübde.',
    'Niemand wird dir helfen, niemand dir etwas erklären. Aber vielleicht haben sie Zeichen hinterlassen – für alle, die genau hinsehen. Vor dir taucht ein rotes Tor aus dem Nebel auf: Dort beginnt dein Weg.',
  ],
  epilog: 'Hinter der Schreintür reißt der Nebel auf. Unter dir liegt ein grünes Tal, in der Ferne ein Dorf. Als du dich ein letztes Mal umdrehst, steht oben am Schrein ein alter Mönch in roter Robe. Er lächelt, legt die Hände zusammen – und verneigt sich.',
  rooms: [tor, halle, skriptorium, turm, schrein],
};
