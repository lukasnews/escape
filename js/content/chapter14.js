// Kapitel XIV – Die Runenhalle
import { F, svg, text, esc, I } from './art.js';
import { addIcons, ico, pickup, search, looker, locked, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const INK = '#2a1a0a';
const HALL_ENV = (extra = {}) => ({
  size: [6.4, 6.4, 3.6],
  wall: { type: 'planks', base: '#4a3420' },
  floor: { type: 'planks', base: '#3a2a18' },
  ceiling: { type: 'beams', base: '#2a1a10' },
  fog: '#0c0a08',
  ambient: 0.16,
  exposure: 1.05,
  particles: 'dust',
  rough: 0.02,
  ...extra,
});
const leder = (w, h, inner) => svg(w, h, `<rect width="${w}" height="${h}" rx="18" fill="#c8a878"/><rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="12" fill="none" stroke="#6a4a2a" stroke-width="3" stroke-dasharray="10 6"/>${inner}`);
const kopf = (w, t, y = 66, size = 34) => `<text x="${w / 2}" y="${y}" font-family="${F.title}" font-size="${size}" text-anchor="middle" fill="#4a2a10">${esc(t)}</text>`;

// Ältere Futhark-Runen (erste zwölf)
const FUTHARK = [
  ['f', 'M35 90 V10 M35 32 L68 14 M35 54 L68 36'],
  ['u', 'M30 90 V10 L70 32 V90'],
  ['th', 'M35 90 V10 M35 28 L66 50 L35 72'],
  ['a', 'M35 90 V10 M35 12 L66 32 M35 36 L66 56'],
  ['r', 'M35 90 V10 L66 28 L35 48 L66 90'],
  ['k', 'M66 14 L34 50 L66 86'],
  ['g', 'M25 14 L75 86 M75 14 L25 86'],
  ['w', 'M35 90 V10 L66 30 L35 50'],
  ['h', 'M30 90 V10 M70 90 V10 M30 38 L70 62'],
  ['n', 'M50 90 V10 M34 38 L66 60'],
  ['i', 'M50 90 V10'],
  ['j', 'M46 18 L26 40 L46 62 M54 38 L74 60 L54 82'],
];
const RUNE = Object.fromEntries(FUTHARK.map(([k, d]) => [k, d]));
const rune = (k, x, y, s = 1, col = INK, w = 7) => `<path d="${RUNE[k]}" transform="translate(${x} ${y}) scale(${s})" stroke="${col}" stroke-width="${w / s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const runeSym = (k) => ({ id: k, label: k.toUpperCase(), svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#c8a878"/>${rune(k, 0, 0, 1, '#3a1a0a', 8)}`) });

addIcons({
  feuerstein: I(`<path d="M14 40 L24 20 L44 16 L52 34 L40 50 L20 52 Z" fill="#4a4a52" stroke="#222" stroke-width="2"/><path d="M24 26 L40 22" stroke="#8a8a9a" stroke-width="2"/>`),
  zunder: I(`<path d="M12 44 Q20 28 32 36 Q44 22 54 40 Q44 54 30 50 Q18 56 12 44 Z" fill="#c8a878" stroke="#6a4a2a" stroke-width="2"/><path d="M20 42 Q32 36 46 42" stroke="#6a4a2a" fill="none"/>`),
  glut: I(`<path d="M12 46 Q20 30 32 38 Q44 24 54 42 Q44 56 30 52 Q18 58 12 46 Z" fill="#c8a878"/><path d="M32 42 Q24 30 32 14 Q40 30 32 42 Z" fill="#ff8a30"/><path d="M32 40 Q29 32 32 24 Q35 32 32 40 Z" fill="#ffe080"/>`),
  horn: I(`<path d="M10 20 Q14 50 46 52 Q56 50 56 42 Q30 40 22 16 Z" fill="#e8d8b0" stroke="#7a5a30" stroke-width="2"/><path d="M14 26 L24 22 M18 36 L30 32 M26 44 L36 42" stroke="#a08040" stroke-width="3"/>`),
  leder: I(`<path d="M10 16 Q32 8 54 16 L50 50 Q32 56 14 50 Z" fill="#8a5a30" stroke="#4a2a10" stroke-width="2"/>`),
  nadel: I(`<path d="M12 52 L50 14" stroke="#aaa" stroke-width="3"/><ellipse cx="48" cy="16" rx="4" ry="2" fill="none" stroke="#888" stroke-width="2" transform="rotate(-45 48 16)"/><path d="M50 14 Q60 30 40 40" stroke="#c8a878" stroke-width="2" fill="none"/>`),
  flicken: I(`<path d="M14 18 Q32 10 50 18 L46 48 Q32 54 18 48 Z" fill="#8a5a30" stroke="#4a2a10" stroke-width="2"/><path d="M14 18 L18 48 M50 18 L46 48" stroke="#e8d8b0" stroke-width="2" stroke-dasharray="3 3"/>`),
  barren: I(`<path d="M10 44 L18 26 H48 L56 44 Z" fill="#c8843a" stroke="#6a3a10" stroke-width="2"/><path d="M18 26 L24 36 H44 L48 26" fill="#e8a45a"/>`),
  gussform: I(`<rect x="8" y="16" width="48" height="34" rx="4" fill="#8a7a6a" stroke="#3a3a3a" stroke-width="2"/><path d="M16 32 H38 M38 26 A6 6 0 1 1 38 38 A6 6 0 1 1 38 26 M22 32 V38 M28 32 V36" stroke="#2a2a2a" stroke-width="4" fill="none"/>`),
  bronzekey: ico.key('#c8843a', 'round'),
  sonnenstein: I(`<path d="M32 8 L52 24 L46 52 L18 52 L12 24 Z" fill="#e0f0ff" fill-opacity="0.6" stroke="#8ab0d0" stroke-width="2"/><path d="M32 8 L32 52 M12 24 L52 24" stroke="#fff" stroke-width="1.5" opacity="0.8"/>`),
  kurbel: I(`<path d="M14 50 V20 H44 V30" stroke="#5a5a62" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="38" y="30" width="12" height="20" rx="4" fill="#6a4424"/>`),
  handschuhe: I(`<path d="M14 54 V30 Q14 22 20 22 V12 Q24 8 26 12 V22 Q30 10 34 14 V24 Q38 18 40 22 V40 Q40 54 30 54 Z" fill="#6a6a74" stroke="#2a2a2a" stroke-width="2"/>`),
  guertel: I(`<path d="M6 30 Q32 22 58 30 V40 Q32 32 6 40 Z" fill="#7a4a2a" stroke="#3a1a0a" stroke-width="2"/><rect x="26" y="26" width="14" height="14" fill="none" stroke="#d0a040" stroke-width="3"/>`),
  mjolnir: I(`<rect x="14" y="10" width="36" height="20" rx="3" fill="#7a7a84" stroke="#2a2a2a" stroke-width="2"/><rect x="28" y="30" width="8" height="26" fill="#5a3418"/>`),
});

// ===========================================================================
// Raum 1: Das Langhaus
// ===========================================================================
const TIERE = ['Rabe', 'Wolf', 'Bock', 'Eber', 'Pferd', 'Katze'];
const ODIN = ['Rabe', 'Wolf', 'Pferd'];
const SCHILD_CODE = TIERE.map((t) => (ODIN.includes(t) ? '1' : '0')).join('');
const BALKEN = ['r', 'f', 'w'];
const TRUHE_CODE = BALKEN.map((k) => FUTHARK.findIndex(([x]) => x === k) + 1).join('');
const skaldenlied = leder(720, 560, `${kopf(720, 'Das Lied des Skalden')}${text(['Thor fährt mit zwei Böcken durch die Wolken,', 'Freya lenkt ihren Wagen mit Katzen,', 'Freyr reitet den goldborstigen Eber.', '', 'Odin aber, der Einäugige, reitet Sleipnir,', 'das achtbeinige Pferd. Zwei Raben flüstern ihm', 'die Neuigkeiten der Welt, zwei Wölfe liegen', 'ihm zu Füßen.', '', 'Wer das Tor der Halle öffnen will,', 'dreht nur die Schilde, deren Tier Odin dient.'].map(esc), { x: 60, y: 120, size: 25, font: F.hand, color: INK, lh: 1.32 })}`);
const futhark = leder(860, 420, `${kopf(860, 'Die Runenreihe (Futhark)')}${FUTHARK.map(([k], i) => `<g transform="translate(${36 + i * 67} 110)"><rect width="60" height="200" rx="8" fill="#e8d8b0"/>${rune(k, 0, 20, 0.6, '#3a1a0a', 7)}<text x="30" y="170" font-family="${F.serif}" font-size="26" text-anchor="middle" fill="${INK}">${k}</text></g>`).join('')}
  <text x="430" y="370" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="${INK}">Der Skalde zählt sie von links: Die erste Rune ist die Eins.</text>`);
const balkenSvg = svg(900, 200, `<rect width="900" height="200" fill="#4a2a14"/><rect y="0" width="900" height="200" fill="#000" opacity="0.15"/>${BALKEN.map((k, i) => rune(k, 200 + i * 200, 50, 1, '#ffb060', 9)).join('')}<text x="450" y="190" font-family="${F.serif}" font-size="20" font-style="italic" text-anchor="middle" fill="#ffb060">Truhe des Jarls</text>`);
const schildCell = (t) => t;
const MIT_DEM = { Rabe: 'einem Raben', Wolf: 'einem Wolf', Bock: 'einem Bock', Eber: 'einem Eber', Pferd: 'einem Pferd', Katze: 'einer Katze' };

const langhaus = {
  id: 'c14r1',
  title: 'Das Langhaus',
  intro: 'Du erwachst auf einem Fell. Ein dunkles Langhaus, kalt, die Feuerstelle erloschen. An der Wand hängen bunte Schilde, am Ende der Halle ein riesiges, verriegeltes Tor.',
  auftrag: 'Das große Hallentor ist verriegelt. Zuerst brauchst du Licht und Wärme – in der kalten, dunklen Halle ist kaum etwas zu erkennen.',
  outro: 'Draußen weht ein eisiger Wind. Aus einem Nebengebäude riecht es nach Ruß und Eisen – die Schmiede des Dorfes.',
  env: HALL_ENV({ ambient: 0.2, lights: [{ pos: [0, 2.8, 0], color: '#a0b0d0', intensity: 1.6, dist: 9, shadow: true }, { pos: [-0.9, 1.0, 1.6], color: '#ff9040', intensity: 3.0, dist: 7, when: 'feuer' }] }),
  items: {
    feuerstein: { name: 'Feuerstein', icon: 'feuerstein', desc: 'Schlägt Funken.' },
    zunder: { name: 'Birkenzunder', icon: 'zunder', desc: 'Trockene Birkenrinde.' },
    glut: { name: 'Glimmender Zunder', icon: 'glut', desc: 'Er glimmt!' },
    horn: { name: 'Gjallarhorn', icon: 'horn', desc: 'Ein mächtiges Signalhorn.' },
  },
  views: { skaldenlied: { title: 'Das Lied des Skalden', svg: skaldenlied }, futhark: { title: 'Runenreihe', svg: futhark }, balken: { title: 'Runen am Balken', svg: balkenSvg } },
  combos: [{ a: 'feuerstein', b: 'zunder', do: [['take', 'zunder'], ['give', 'glut'], ['sound', 'fire'], ['say', 'Ein paar Schläge mit dem Feuerstein – Funken springen, der Zunder glimmt.']] }],
  locks: {
    schilde: { type: 'switches', title: 'Schildwall – welche Schilde drehen?', rows: 2, cols: 3, look: 'tile', cells: TIERE.map(schildCell), code: SCHILD_CODE, clues: ['skaldenlied'], hint: 'Klicke die Schilde an, die du umdrehen willst.',
      solve: [['sound', 'mech'], ['say', 'Drei Schilde drehen sich mit einem Ruck. Hinter dem Tor rasselt eine Kette – der Riegel hebt sich. Jetzt fehlt nur noch ein Ruf, den man bis Asgard hört.']] },
    truhe: { type: 'keypad', title: 'Truhe des Jarls', length: 3, code: TRUHE_CODE, clues: ['balken', 'futhark'],
      solve: [['give', 'horn'], ['sound', 'unlock'], ['say', 'Die Truhe springt auf. Auf rotem Tuch liegt ein gewaltiges, verziertes Horn.']] },
  },
  objects: [
    { id: 'tor', name: 'Hallentor', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', color: '#3a2414', w: 1.8, h: 2.8, open: 'raus' }, rules: [
      { use: 'horn', if: 'ok:schilde', do: [['sound', 'success'], ...EXIT_FX('Du bläst ins Gjallarhorn. Ein tiefer Ton erfüllt die Halle – und das Tor schwingt auf, wie von Geisterhand.', 'door')] },
      { use: 'horn', do: [['say', 'Der Ton hallt durch die Halle. Das Tor erzittert – aber ein Riegel hält es noch.']] },
      { if: '!ok:schilde', do: [['say', 'Ein schwerer Riegel. Über dem Tor steht eingeritzt: „Erst die Schilde, dann das Horn.“']] },
      { do: [['say', 'Der Riegel ist oben. Das Tor wartet auf einen Ruf.']] },
    ] },
    { prop: 'torch', at: { wall: 0, x: -1.4, y: 1.6, z: 0 }, p: { lit: true } },
    { prop: 'torch', at: { wall: 0, x: 1.4, y: 1.6, z: 0 }, p: { lit: true } },
    { id: 'schildwall', name: 'Schildwall', prop: 'box', at: { wall: 1, x: 0, y: 2.6, z: 0.02 }, p: { w: 3.2, h: 0.1, d: 0.08, color: '#3a2414' }, rules: [{ if: '!ok:schilde', do: [['lock', 'schilde']] }, { do: [['say', 'Odins Schilde zeigen nun zur Halle.']] }] },
    ...TIERE.map((t, i) => ({ id: 'schild_' + t, name: `Schild mit ${t}`, prop: 'shield', at: { wall: 1, x: -1.3 + (i % 3) * 1.3, y: 1.95 - Math.floor(i / 3) * 0.75, z: 0.02 }, p: { r: 0.3, colors: [['#c82a1a', '#e8d8a0'], ['#2a5ab0', '#e8c030'], ['#2a8a3a', '#e8d8a0']][i % 3], rune: t[0] }, rules: [{ if: '!ok:schilde', do: [['lock', 'schilde']] }, { do: [['say', `Ein Schild mit ${MIT_DEM[t]}.`]] }] })),
    { id: 'feuer', name: 'Feuerstelle', prop: 'campfire', at: { wall: 2, x: 1.0, z: 0.75 }, p: { lit: 'feuer' }, rules: [
      { use: 'glut', do: [['take', 'glut'], ['set', 'feuer'], ['sound', 'fire'], ['say', 'Du legst den glimmenden Zunder ins Holz und pustest. Flammen schlagen hoch – und auf dem Querbalken über dem Feuer leuchten plötzlich drei Runen auf!']] },
      { use: 'zunder', do: [['say', 'Der Zunder allein brennt nicht. Du brauchst Funken.']] },
      { if: '!feuer', do: [['say', 'Kalte Asche und ein paar Scheite. Zum Anzünden brauchst du Funken und Zunder.']] },
      { do: [['say', 'Das Feuer knistert.']] },
    ] },
    { id: 'balken', name: 'Runen am Balken', prop: 'paper', at: { wall: 2, x: 1.0, y: 2.0, z: 0.02 }, show: 'feuer', p: { w: 1.4, h: 0.31, svg: balkenSvg }, rules: [{ do: [['view', 'balken']] }] },
    locked('truhe', 'Truhe des Jarls', 'chest', { wall: 2, x: -0.6, z: 0.35 }, 'truhe', 'Die Truhe ist leer.', { color: '#4a2414' }),
    looker('futhark', 'Wandbehang mit Runen', 'banner', { wall: 2, x: -1.8, y: 0.6 }, 'futhark', { w: 0.9, h: 1.9, art: 'futhark' }),
    search('felle', 'Fellstapel', 'furs', { wall: 3, x: -1.9, z: 0.5 }, 'zunder', 'Zwischen den Fellen steckt ein Bündel trockener Birkenrinde – Zunder!', 'Nur Felle. Warm, aber nutzlos.', { w: 1.2, d: 0.8 }),
    looker('skalde', 'Lied des Skalden', 'paper', { wall: 3, x: -0.6, y: 1.5, z: 0.02 }, 'skaldenlied', { w: 0.6, h: 0.47, svg: skaldenlied }),
    { prop: 'table', at: { wall: 3, x: 0.6, z: 0.2 }, p: { w: 1.8, d: 0.8, color: '#4a3020' } },
    pickup('feuerstein', 'Feuerstein', 'rock', { wall: 3, x: 0.9, y: 0.78, z: 0.6 }, 'feuerstein', 'Ein Feuerstein. Damit kann man Funken schlagen.', { r: 0.06, color: '#4a4a52' }),
    { prop: 'drinkinghorn', at: { wall: 3, x: 0.2, y: 0.78, z: 0.6 } },
    { prop: 'weapons', at: { wall: 1, x: 2.4, z: 0.05 } },
    { prop: 'barrel', at: { wall: 0, x: -2.4, z: 0.4 }, p: { color: '#4a3020' } },
    { prop: 'barrel', at: { wall: 0, x: 2.4, z: 0.4 }, p: { color: '#4a3020' } },
    { prop: 'furs', at: { wall: 1, x: -1.6, z: 0.6 }, p: { w: 1.0, d: 0.7, color: '#8a6a4a' } },
  ],
  hints: [
    hint('feuer', 'Es ist dunkel und kalt. Mach Feuer!', 'Auf dem Tisch liegt ein Feuerstein, Zunder steckt zwischen den Fellen.', 'Kombiniere Feuerstein und Zunder, dann benutze die Glut an der Feuerstelle.'),
    hint('ok:truhe', 'Im Feuerschein erscheinen Runen am Balken.', 'Der Wandbehang zeigt die Runenreihe. Zähle die Position jeder Rune.', 'r = 5, f = 1, w = 8: 518.'),
    hint('ok:schilde', 'Das Lied des Skalden erzählt von Göttern und ihren Tieren.', 'Nur die Tiere Odins: Sleipnir, seine Raben und Wölfe.', 'Drehe Rabe, Wolf und Pferd.'),
    hint('raus', 'Erst die Schilde, dann das Horn.', 'Benutze das Gjallarhorn am Tor.', 'Wähle das Horn und klicke auf das Hallentor.'),
  ],
  solution: [['click', 'felle'], ['click', 'feuerstein'], ['combine', 'feuerstein', 'zunder'], ['use', 'glut', 'feuer'], ['click', 'balken'], ['click', 'futhark'], ['click', 'truhe'], ['code', 'truhe', TRUHE_CODE], ['click', 'skalde'], ['click', 'schildwall'], ['code', 'schilde', SCHILD_CODE], ['use', 'horn', 'tor']],
};

// ===========================================================================
// Raum 2: Die Schmiede
// ===========================================================================
const tally = (n, x, y) => {
  let out = '';
  for (let i = 0; i < n; i++) {
    const grp = Math.floor(i / 5);
    const k = i % 5;
    const gx = x + grp * 70;
    out += k < 4 ? `<path d="M${gx + k * 13} ${y} v44" stroke="#2a1a0a" stroke-width="5" stroke-linecap="round"/>` : `<path d="M${gx - 6} ${y + 36} L${gx + 46} ${y + 6}" stroke="#2a1a0a" stroke-width="5" stroke-linecap="round"/>`;
  }
  return out;
};
const KUNDEN = [['Bjørn', [2, 5, 1]], ['Jarl Harald', [3, 6, 2]], ['Sigrid', [0, 2, 4]], ['Ulf', [4, 1, 3]]];
const SCHMIEDE_CODE = KUNDEN[1][1].join('');
const waffe = {
  schwert: `<path d="M0 30 L60 30 L70 24 L60 18 L0 18 Z" fill="#9a9aa4"/><rect x="-10" y="10" width="8" height="28" fill="#6a4a2a"/><rect x="-26" y="20" width="16" height="8" fill="#6a4a2a"/>`,
  axt: `<rect x="-20" y="22" width="80" height="7" fill="#6a4a2a"/><path d="M40 22 Q46 0 66 6 Q60 26 66 44 Q46 50 40 29 Z" fill="#9a9aa4"/>`,
  speer: `<rect x="-20" y="22" width="80" height="6" fill="#6a4a2a"/><path d="M60 18 L80 25 L60 32 Z" fill="#9a9aa4"/>`,
};
const kerbholz = svg(900, 620, `<rect width="900" height="620" fill="#7a5a34"/>${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${i * 46} H900" stroke="#6a4a2a" stroke-width="2"/>`).join('')}
  <text x="450" y="56" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#2a1a0a">Kerbholz des Schmieds</text>
  ${['schwert', 'axt', 'speer'].map((w, i) => `<g transform="translate(${330 + i * 190} 86)">${waffe[w]}</g>`).join('')}
  ${KUNDEN.map(([name, z], r) => `<text x="40" y="${186 + r * 110}" font-family="${F.hand}" font-size="34" fill="#2a1a0a">${esc(name)}</text>${z.map((n, i) => tally(n, 320 + i * 190, 156 + r * 110)).join('')}`).join('')}`);
const auftrag = leder(620, 420, `${kopf(620, 'Notiz des Schmieds')}${text(['Für den Jarl liegt die Ware in der Truhe.', 'Ihre Zahl: was ich ihm geschmiedet habe –', 'erst die Schwerter, dann die Äxte,', 'dann die Speere.', '', 'Bronze in die Esse – aber nur, wenn der', 'Blasebalg wieder Luft gibt!'].map(esc), { x: 50, y: 120, size: 26, font: F.hand, color: INK, lh: 1.32 })}`);

const schmiede = {
  id: 'c14r2',
  title: 'Die Schmiede',
  intro: 'Ruß, Eisen, der Geruch nach kaltem Rauch. Die Esse ist fast erloschen, der Blasebalg hängt schlaff. Die Tür nach draußen hat ein bronzenes Schloss – aber nirgends einen Schlüssel.',
  auftrag: 'Die Tür hat ein Bronzeschloss, aber keinen Schlüssel – du wirst dir selbst einen machen müssen. Dafür muss die Esse erst wieder richtig heiß werden.',
  outro: 'Hinter der Tür führt ein Steg hinunter zum Wasser. Im Bootshaus schaukelt ein Langschiff, draußen hängt dichter Nebel.',
  env: HALL_ENV({ wall: { type: 'brick', base: '#4a3a30' }, floor: { type: 'stonefloor', base: '#4a4440' }, lights: [{ pos: [0, 2.8, 0], color: '#c0a888', intensity: 1.6, dist: 9, shadow: true }, { pos: [0, 1.2, -2.0], color: '#ff6020', intensity: 1.0, dist: 4 }, { pos: [0, 1.2, -2.0], color: '#ff7020', intensity: 3.0, dist: 6, when: 'glut' }] }),
  items: {
    leder: { name: 'Lederstück', icon: 'leder', desc: 'Ein Stück festes Leder.' },
    nadel: { name: 'Nadel mit Faden', icon: 'nadel', desc: 'Eine dicke Ahle mit Sehnenfaden.' },
    flicken: { name: 'Lederflicken', icon: 'flicken', desc: 'Fertig zum Aufnähen.' },
    barren: { name: 'Bronzebarren', icon: 'barren', desc: 'Schwer und glänzend.' },
    gussform: { name: 'Gussform', icon: 'gussform', desc: 'Eine Steinform in Form eines Schlüssels.' },
    bronzekey: { name: 'Bronzeschlüssel', icon: 'bronzekey', desc: 'Frisch gegossen, noch warm.' },
  },
  views: { kerbholz: { title: 'Kerbholz', svg: kerbholz }, auftrag: { title: 'Notiz', svg: auftrag } },
  combos: [{ a: 'leder', b: 'nadel', do: [['take', 'leder'], ['take', 'nadel'], ['give', 'flicken'], ['sound', 'click'], ['say', 'Du stichst ein paar Löcher in den Rand des Leders und fädelst die Sehne ein – ein Flicken.']] }],
  locks: {
    truhe: { type: 'keypad', title: 'Truhe für den Jarl', length: 3, code: SCHMIEDE_CODE, clues: ['kerbholz', 'auftrag'],
      solve: [['give', 'barren'], ['sound', 'unlock'], ['say', 'Die Truhe öffnet sich. Zwischen Schwertern und Äxten liegt ein Bronzebarren.']] },
  },
  objects: [
    { id: 'tuer', name: 'Tür', prop: 'door', at: { wall: 0, x: 0.9 }, p: { style: 'wood', color: '#3a2414', deco: 'keyhole', open: 'raus' }, rules: [
      { use: 'bronzekey', do: [['take', 'bronzekey'], ...EXIT_FX('Der frisch gegossene Schlüssel passt. Die Tür knarrt auf – draußen riecht es nach Salz und Teer.')] },
      { do: [['say', 'Ein Bronzeschloss. Den Schlüssel dazu gibt es offenbar nicht mehr – man müsste einen neuen machen.']] },
    ] },
    looker('kerbholz', 'Kerbholz', 'paper', { wall: 0, x: -1.4, y: 1.2, z: 0.02 }, 'kerbholz', { w: 0.9, h: 0.62, svg: kerbholz }),
    { id: 'esse', name: 'Esse', prop: 'campfire', at: { wall: 1, x: 0, y: 0.6, z: 0.5 }, p: { lit: 'glut' }, rules: [
      { use: 'barren', if: 'glut', do: [['take', 'barren'], ['set', 'geschmolzen'], ['sound', 'fire'], ['say', 'Du legst den Barren in den Tiegel. Die Bronze glüht, sackt zusammen und wird zu einer leuchtenden Flüssigkeit.']] },
      { use: 'barren', do: [['say', 'Die Glut ist viel zu schwach, um Bronze zu schmelzen. Der Blasebalg muss wieder funktionieren.']] },
      { use: 'gussform', if: 'geschmolzen', do: [['take', 'gussform'], ['give', 'bronzekey'], ['sound', 'hiss'], ['say', 'Du gießt die flüssige Bronze in die Form und kühlst sie im Wassertrog. Zischend kommt ein Schlüssel zum Vorschein!']] },
      { use: 'gussform', do: [['say', 'Die Form ist leer. Erst muss etwas geschmolzen werden.']] },
      { if: '!glut', do: [['say', 'Ein Häufchen Glut. Viel zu schwach zum Schmieden.']] },
      { do: [['say', 'Die Esse glüht hell.']] },
    ] },
    { prop: 'box', at: { wall: 1, x: 0, z: 0.5 }, p: { w: 1.2, h: 0.6, d: 0.9, mat: 'stone', color: '#5a5048' } },
    { id: 'blasebalg', name: 'Blasebalg', prop: 'bellows', at: { wall: 1, x: 1.3, y: 0.1, z: 0.5 }, p: { torn: '!glut', on: 'glut' }, rules: [
      { use: 'flicken', do: [['take', 'flicken'], ['set', 'glut'], ['sound', 'fire'], ['say', 'Du nähst den Flicken über das Loch und pumpst. Fauchend schießt Luft in die Esse – die Glut wird weißgelb!']] },
      { if: '!glut', do: [['say', 'Das Leder des Blasebalgs hat ein großes Loch. Die Luft pfeift ins Leere.']] },
      { do: [['say', 'Der Blasebalg pumpt gleichmäßig.']] },
    ] },
    { prop: 'anvil', at: { wall: 1, x: -1.4, z: 0.6 } },
    { prop: 'barrel', at: { wall: 1, x: -2.3, z: 0.4 }, p: { color: '#4a3020' } },
    locked('truhe', 'Truhe', 'chest', { wall: 2, x: -0.8, z: 0.35 }, 'truhe', 'Waffen für den Jarl. Nichts davon brauchst du.', { color: '#3a2414' }),
    { prop: 'weapons', at: { wall: 2, x: 0.8, z: 0.05 } },
    search('lederreste', 'Lederreste', 'furs', { wall: 2, x: 2.0, z: 0.4 }, 'leder', 'Unter alten Fellen liegt ein brauchbares Stück Leder.', 'Nur noch Fetzen.', { w: 0.9, d: 0.6, color: '#6a4424' }),
    { prop: 'workbench', at: { wall: 3, x: 0, z: 0.4 } },
    pickup('nadel', 'Ahle', 'rock', { wall: 3, x: -0.5, y: 0.92, z: 0.5 }, 'nadel', 'Eine dicke Ahle mit aufgewickelter Sehne.', { r: 0.04, color: '#8a8a8a' }),
    pickup('gussform', 'Gussform', 'box', { wall: 3, x: 0.5, y: 0.92, z: 0.5 }, 'gussform', 'Eine Steinform – innen ein Hohlraum in Form eines Schlüssels!', { w: 0.24, h: 0.08, d: 0.16, mat: 'stone', color: '#7a7068' }),
    looker('auftrag', 'Notiz', 'paper', { wall: 3, x: -1.7, y: 1.3, z: 0.02 }, 'auftrag', { w: 0.5, h: 0.34, svg: auftrag }),
    { prop: 'toolwall', at: { wall: 3, x: 1.6, y: 1.0, z: 0.02 } },
  ],
  hints: [
    hint('ok:truhe', 'Die Notiz des Schmieds verrät, was die Truhe öffnet.', 'Auf dem Kerbholz steht, was für den Jarl geschmiedet wurde.', 'Jarl Harald: 3 Schwerter, 6 Äxte, 2 Speere – 362.'),
    hint('glut', 'Der Blasebalg hat ein Loch.', 'Leder liegt bei den Fellresten, eine Ahle auf der Werkbank. Kombiniere sie.', 'Benutze den Lederflicken am Blasebalg.'),
    hint('geschmolzen', 'Die Esse ist heiß. Jetzt kann man Metall schmelzen.', 'Lege den Bronzebarren in die Esse.', 'Benutze den Barren an der Esse.'),
    hint('has:bronzekey|raus', 'Die Bronze ist flüssig. Auf der Werkbank liegt eine Form.', 'Gieße die Bronze in die Gussform.', 'Benutze die Gussform an der Esse.'),
    hint('raus', 'Ein frischer Schlüssel!', 'Probiere ihn an der Tür.', 'Benutze den Bronzeschlüssel an der Tür.'),
  ],
  solution: [['click', 'auftrag'], ['click', 'kerbholz'], ['click', 'truhe'], ['code', 'truhe', SCHMIEDE_CODE], ['click', 'lederreste'], ['click', 'nadel'], ['combine', 'leder', 'nadel'], ['use', 'flicken', 'blasebalg'], ['use', 'barren', 'esse'], ['click', 'gussform'], ['use', 'gussform', 'esse'], ['use', 'bronzekey', 'tuer']],
};

// ===========================================================================
// Raum 3: Das Bootshaus
// ===========================================================================
const ROEMISCH = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const RUDER = [['IV', 'k'], ['I', 'th'], ['V', 'h'], ['III', 'g'], ['VI', 'a'], ['II', 'n']];
const KISTE = ['II', 'V', 'VI'];
const KISTE_CODE = KISTE.map((n) => RUDER.find((r) => r[0] === n)[1]);
const ruderView = ([n, k]) => svg(400, 600, `<rect width="400" height="600" fill="#2a1a10"/><path d="M140 40 H260 L270 520 Q200 560 130 520 Z" fill="#a8845a" stroke="#5a3a1a" stroke-width="4"/>${rune(k, 150, 150, 1, '#3a1a0a', 9)}<text x="200" y="420" font-family="${F.title}" font-size="64" text-anchor="middle" fill="#3a1a0a">${n}</text>`);
const kistenzettel = leder(600, 360, `${kopf(600, 'Seekiste')}${text(['Die Runen der Ruder', 'II, V und VI – in dieser Reihenfolge.'].map(esc), { x: 300, y: 160, size: 32, font: F.hand, color: INK, anchor: 'middle', lh: 1.4 })}`);
const INSEL = {
  wal: ['Wal', `<path d="M14 54 Q20 30 52 34 Q76 36 80 50 L92 40 L90 62 L80 56 Q60 70 30 66 Q16 64 14 54 Z" fill="#3a4a6a"/><circle cx="30" cy="48" r="3" fill="#fff"/>`],
  moewe: ['Möwe', `<path d="M10 50 Q30 30 50 50 Q70 30 90 50" stroke="#e8e8e8" stroke-width="7" fill="none"/>`],
  robbe: ['Robbe', `<path d="M16 70 Q20 40 50 36 Q70 34 72 20 Q84 24 80 38 Q86 70 60 72 Z" fill="#7a7068"/><circle cx="74" cy="28" r="2.5" fill="#111"/>`],
  baer: ['Eisbär', `<ellipse cx="50" cy="56" rx="34" ry="18" fill="#f0f0f0"/><circle cx="80" cy="44" r="12" fill="#f0f0f0"/><circle cx="86" cy="42" r="2" fill="#111"/><rect x="24" y="66" width="8" height="16" fill="#f0f0f0"/><rect x="60" y="66" width="8" height="16" fill="#f0f0f0"/>`],
  ziege: ['Ziege', `<ellipse cx="46" cy="56" rx="26" ry="14" fill="#c8b090"/><path d="M68 48 L80 34 L84 50 Z" fill="#c8b090"/><path d="M78 34 Q70 18 84 16" stroke="#6a5a40" stroke-width="4" fill="none"/><rect x="30" y="66" width="6" height="16" fill="#c8b090"/><rect x="56" y="66" width="6" height="16" fill="#c8b090"/>`],
  fisch: ['Fisch', `<path d="M20 50 Q46 26 72 50 Q46 74 20 50 Z M72 50 L88 38 V62 Z" fill="#e0a040"/><circle cx="34" cy="48" r="3" fill="#111"/>`],
};
const iSym = (k) => ({ id: k, label: INSEL[k][0], svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#2a4a6a"/>${INSEL[k][1]}`) });
const START = [4, 4];
const ROUTE = [[0, -2], [-3, 0], [2, -1]];
const ISLANDS_AT = (() => {
  let [x, y] = START;
  return ROUTE.map(([dx, dy]) => [(x += dx), (y += dy)]);
})();
const ZIELE = ['robbe', 'baer', 'wal'];
const DECOYS = [[[0, 0], 'ziege'], [[5, 1], 'fisch'], [[2, 4], 'moewe'], [[5, 3], 'ziege'], [[0, 3], 'fisch']];
const CELL = 110;
const karte = (on) => svg(800, 640, `<rect width="800" height="640" fill="#d8c8a0"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${70 + i * CELL} 40 V590" stroke="#8a7a5a" stroke-width="2"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<path d="M70 ${40 + i * CELL} H730" stroke="#8a7a5a" stroke-width="2"/>`).join('')}
  <text x="400" y="30" font-family="${F.title}" font-size="24" text-anchor="middle" fill="#4a2a10">N ↑</text>
  ${on ? [...ISLANDS_AT.map((pos, i) => [pos, ZIELE[i]]), ...DECOYS].map(([[x, y], k]) => `<g transform="translate(${70 + x * CELL + 5} ${40 + y * CELL + 5})"><ellipse cx="50" cy="56" rx="48" ry="40" fill="#8a9a6a" stroke="#4a5a3a" stroke-width="3"/>${INSEL[k][1]}</g>`).join('') : `<rect x="70" y="40" width="660" height="550" fill="#e8e8f0" opacity="0.88"/><text x="400" y="300" font-family="${F.hand}" font-size="38" text-anchor="middle" fill="#7a7a8a">Nebel … nichts zu erkennen</text>`}
  <g transform="translate(${70 + START[0] * CELL + 20} ${40 + START[1] * CELL + 20})"><rect width="70" height="70" fill="#a03a1a"/><text x="35" y="46" font-family="${F.serif}" font-size="15" text-anchor="middle" fill="#fff">Hafen</text></g>
  <text x="400" y="625" font-family="${F.serif}" font-size="20" font-style="italic" text-anchor="middle" fill="#4a2a10">Ein Feld = eine Tagesreise</text>`);
const saga = leder(680, 460, `${kopf(680, 'Die Fahrt des Leif')}${text(['Vom Hafen aus segelten wir zwei Tage', 'nach Norden und gingen an Land.', 'Dann drei Tage nach Westen – wieder an Land.', 'Zuletzt zwei Tage nach Osten und einen', 'nach Norden, bis zur letzten Insel.', '', 'Die Tiere dieser drei Inseln führen jeden', 'Steuermann sicher durch den Nebel.'].map(esc), { x: 50, y: 120, size: 26, font: F.hand, color: INK, lh: 1.32 })}`);

const bootshaus = {
  id: 'c14r3',
  title: 'Das Bootshaus',
  intro: 'Ein Langschiff mit Drachenkopf schaukelt im Wasser, das Seetor zum Fjord ist geschlossen. Draußen liegt dichter Nebel. Ohne Kurs kommt hier niemand weit.',
  auftrag: 'Bring das Langschiff hinaus auf den Fjord. Dafür brauchst du einen Kurs durch den Nebel und ein offenes Seetor. Die Ruder an der Wand tragen mehr als nur Zahlen.',
  outro: 'Das Schiff gleitet stundenlang durch den Nebel. Schließlich läuft es an einer Felsküste auf – vor dir öffnet sich eine Höhle, aus der grünes Licht schimmert.',
  env: HALL_ENV({ size: [7.0, 6.4, 3.8], wall: { type: 'planks', base: '#3a3024' }, floor: { type: 'planks', base: '#2a2418' }, fog: '#0a0e12', lights: [{ pos: [0, 3.0, 0], color: '#b0c0d0', intensity: 1.8, dist: 10, shadow: true }, { pos: [-2.2, 1.6, 1.4], color: '#ffb060', intensity: 1.4, dist: 4 }] }),
  items: {
    sonnenstein: { name: 'Sonnenstein', icon: 'sonnenstein', desc: 'Ein klarer Kristall. Man sieht durch ihn die Sonne – selbst im Nebel.' },
    kurbel: { name: 'Kurbel', icon: 'kurbel', desc: 'Eine eiserne Kurbel.' },
  },
  views: {
    ...Object.fromEntries(RUDER.map((r) => ['ruder' + r[0], { title: `Ruder ${r[0]}`, svg: ruderView(r) }])),
    kistenzettel: { title: 'Zettel an der Seekiste', svg: kistenzettel },
    karte: { title: 'Seekarte', svg: karte(false), reveal: { item: 'sonnenstein', mode: 'lens', svg: karte(true), label: 'Durch den Sonnenstein schauen' } },
    saga: { title: 'Saga', svg: saga },
  },
  locks: {
    kiste: { type: 'dial', title: 'Seekiste – drei Runen', wheels: 3, alphabet: FUTHARK.slice(0, 12).map(([k]) => runeSym(k)), code: KISTE_CODE, clues: ['kistenzettel', ...KISTE.map((n) => 'ruder' + n)],
      solve: [['give', 'sonnenstein'], ['sound', 'unlock'], ['say', 'Die Seekiste springt auf. In Wolle gebettet: ein klarer, sechseckiger Kristall – ein Sonnenstein!']] },
    kurs: { type: 'dial', title: 'Steuerruder – Kurs durch den Nebel', wheels: 3, alphabet: Object.keys(INSEL).map(iSym), code: ZIELE, clues: ['saga', 'karte+'],
      solve: [['sound', 'chime'], ['say', 'Du stellst die drei Tierzeichen am Steuer ein. Der Drachenkopf scheint die Richtung zu kennen.'], ['if', 'tor_auf', EXIT_FX('Das Langschiff gleitet hinaus in den Nebel – und findet seinen Weg wie von selbst.', 'success')]] },
  },
  objects: [
    { id: 'seetor', name: 'Seetor', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', color: '#2a2018', w: 2.4, h: 2.8, open: 'tor_auf' }, rules: [
      { if: '!tor_auf', do: [['say', 'Ein großes Tor zum Fjord. Daneben eine Seilwinde – ohne Kurbel.']] },
      { do: [['say', 'Das Seetor steht offen. Draußen: Nebel, so weit das Auge reicht.']] },
    ] },
    { id: 'winde', name: 'Seilwinde', prop: 'gearwork', at: { wall: 0, x: -2.1, y: 0.8, z: 0.05 }, rules: [
      { use: 'kurbel', do: [['take', 'kurbel'], ['set', 'tor_auf'], ['sound', 'mech'], ['say', 'Du steckst die Kurbel auf und drehst. Ratternd hebt sich das Seetor.'], ['if', 'ok:kurs', EXIT_FX('Das Langschiff gleitet hinaus in den Nebel – und findet seinen Weg wie von selbst.', 'success')]] },
      { do: [['say', 'Eine Seilwinde für das Seetor. Die Kurbel fehlt.']] },
    ] },
    { id: 'schiff', name: 'Langschiff', prop: 'longship', at: { wall: 1, x: 0, z: 1.0 }, p: { len: 3.8, mast: false }, rules: [{ if: '!ok:kurs', do: [['lock', 'kurs']] }, { do: [['say', 'Der Kurs ist eingestellt.']] }] },
    ...RUDER.map((r, i) => looker('ruder' + r[0], 'Ruder', 'oar', { wall: 2, x: -2.4 + i * 0.95, y: 0.2, z: 0.12 }, 'ruder' + r[0], { len: 1.7, svg: svg(100, 100, `<rect width="100" height="100" fill="#8a6440"/>${rune(r[1], 0, 0, 1, '#2a1208', 9)}`) })),
    locked('kiste', 'Seekiste', 'chest', { wall: 3, x: -1.4, z: 0.35 }, 'kiste', 'Nur noch Wolle.', { color: '#3a2a1a' }),
    looker('kistenzettel', 'Zettel', 'paper', { wall: 3, x: -1.4, y: 1.2, z: 0.02 }, 'kistenzettel', { w: 0.5, h: 0.3, svg: kistenzettel }),
    looker('kartentisch', 'Seekarte', 'paper', { wall: 3, x: 0.8, y: 0.78, z: 0.45 }, 'karte', { flat: true, w: 0.6, h: 0.48, svg: karte(false) }),
    { prop: 'table', at: { wall: 3, x: 0.9, z: 0.1 }, p: { w: 1.5, d: 0.7, color: '#4a3020' } },
    looker('saga', 'Saga', 'book', { wall: 3, x: 1.3, y: 0.78, z: 0.5 }, 'saga', { color: '#6a2a14' }),
    search('fass', 'Heringsfass', 'barrel', { wall: 3, x: 2.4, z: 0.4 }, 'kurbel', 'Zwischen salzigen Heringen steckt eine eiserne Kurbel. Igitt.', 'Nur noch Heringe.', { color: '#4a3a24' }),
    { prop: 'net', at: { wall: 2, x: 0, y: 2.6, z: 0.05 } },
  ],
  hints: [
    hint('ok:kiste', 'An der Seekiste hängt ein Zettel.', 'Die Ruder an der Wand tragen Zahlen und Runen.', 'Ruder II, V und VI: n, h, a.'),
    hint('ok:kurs', 'Die Seekarte ist im Nebel nicht zu lesen.', 'Betrachte sie durch den Sonnenstein – und folge der Saga, ein Feld pro Tag.', 'Robbe, Eisbär, Wal.'),
    hint('tor_auf', 'Das Seetor ist zu.', 'Die Kurbel der Winde liegt im Heringsfass.', 'Benutze die Kurbel an der Seilwinde.'),
  ],
  solution: [['click', 'kistenzettel'], ['click', 'ruderII'], ['click', 'ruderV'], ['click', 'ruderVI'], ['click', 'kiste'], ['code', 'kiste', KISTE_CODE], ['click', 'saga'], ['click', 'kartentisch'], ['reveal', 'karte'], ['click', 'fass'], ['use', 'kurbel', 'winde'], ['click', 'schiff'], ['code', 'kurs', ZIELE]],
};

// ===========================================================================
// Raum 4: Der Weltenbaum
// ===========================================================================
const WELTEN = ['Asgard', 'Vanaheim', 'Alfheim', 'Jötunheim', 'Midgard', 'Svartalfheim', 'Muspelheim', 'Niflheim', 'Helheim'];
const LICHT = ['Asgard', 'Midgard', 'Muspelheim', 'Niflheim'];
const WELT_CODE = WELTEN.map((w) => (LICHT.includes(w) ? '1' : '0')).join('');
const WELT_INFO = {
  Asgard: 'Burg der Asen – hier herrscht der einäugige Odin.',
  Vanaheim: 'Heim der Vanen, der Götter von Ernte und Meer.',
  Alfheim: 'Reich der Lichtelfen.',
  Jötunheim: 'Land der Eis- und Bergriesen.',
  Midgard: 'Die mittlere Welt, Heimat der Sterblichen.',
  Svartalfheim: 'Unter den Bergen – Werkstatt der Zwerge.',
  Muspelheim: 'Welt aus Feuer. Von hier kommt Surtr.',
  Niflheim: 'Eis und Nebel, die älteste aller Welten.',
  Helheim: 'Reich der Toten.',
};
const weltentafel = leder(860, 640, `${kopf(860, 'Die neun Welten an Yggdrasil')}${WELTEN.map((w, i) => `<text x="60" y="${130 + i * 54}" font-family="${F.title}" font-size="26" fill="#4a2a10">${w}</text><text x="270" y="${130 + i * 54}" font-family="${F.hand}" font-size="25" fill="${INK}">${esc(WELT_INFO[w])}</text>`).join('')}`);
const voelva = leder(680, 480, `${kopf(680, 'Spruch der Seherin')}${text(['Vier Welten entzünde am Weltenbaum:', '', 'die Welt des Einäugigen,', 'die Welt, aus der Surtr kommt,', 'die Welt der Sterblichen', 'und die älteste aller Welten.', '', 'Dann tritt Thor seinen Hammer ab.'].map(esc), { x: 340, y: 120, size: 28, font: F.hand, color: INK, anchor: 'middle', lh: 1.3 })}`);

const weltenbaum = {
  id: 'c14r4',
  title: 'Der Weltenbaum',
  intro: 'Eine Höhle, in deren Mitte eine gewaltige Esche wächst. In ihren Wurzeln funkeln neun Kristalle. Vor dir versperrt eine Wand aus blauem Eis den Weg – und auf einem Felsen liegt ein Hammer.',
  auftrag: 'Eine Wand aus Eis versperrt den Weg. Mit bloßen Händen kommst du nicht hindurch – vielleicht hilft der Weltenbaum. Die Seherin hat einen Spruch in ihren Runenstein geritzt.',
  outro: 'Hinter der zersplitterten Eiswand steigt ein Pfad aus der Höhle. An seinem Ende funkelt es in allen Farben: Bifröst, die Regenbogenbrücke.',
  env: HALL_ENV({ size: [6.6, 6.6, 4.0], wall: { type: 'brick', base: '#3a3a44' }, floor: { type: 'stonefloor', base: '#3a3a40' }, ceiling: { type: 'stars', base: '#0a0a1a' }, fog: '#06080e', rough: 0.06, particles: 'stars', lights: [{ pos: [0, 3.2, 0], color: '#8090ff', intensity: 1.6, dist: 10, shadow: true }, { pos: [0, 2.0, 2.0], color: '#80ffd0', intensity: 1.4, dist: 6, when: 'ok:welten' }] }),
  items: { handschuhe: { name: 'Eisenhandschuhe', icon: 'handschuhe', desc: 'Schwer, aber passen erstaunlich gut.' }, guertel: { name: 'Kraftgürtel', icon: 'guertel', desc: 'Man fühlt sich stärker, wenn man ihn hält.' }, mjolnir: { name: 'Mjölnir', icon: 'mjolnir', desc: 'Thors Hammer. Er summt.' } },
  views: { weltentafel: { title: 'Die neun Welten', svg: weltentafel }, voelva: { title: 'Spruch der Seherin', svg: voelva } },
  locks: {
    welten: { type: 'switches', title: 'Yggdrasil – entzünde vier Welten', rows: 3, cols: 3, look: 'rune', cells: WELTEN, code: WELT_CODE, clues: ['voelva', 'weltentafel'], hint: 'Klicke die Welten an, die leuchten sollen.',
      solve: [['sound', 'chime'], ['say', 'Vier Kristalle in den Wurzeln flammen auf. Ein Leuchten wandert den Stamm hinauf – und die Eiswand bekommt feine Risse.']] },
  },
  objects: [
    { id: 'eiswand', name: 'Eiswand', prop: 'crystals', at: { wall: 0, x: 0, z: 0.3 }, p: { color: '#a0d0ff', n: 14, h: 2.2 }, rules: [
      { use: 'mjolnir', if: 'ok:welten', do: [['sound', 'stone'], ...EXIT_FX('Du holst aus – KRACH! Die rissige Eiswand zerspringt in tausend Splitter. Dahinter schimmert ein Regenbogen.', 'success')] },
      { use: 'mjolnir', do: [['sound', 'stone'], ['say', 'Der Hammer prallt ab. Das Eis ist noch zu stark – irgendetwas muss es erst schwächen.']] },
      { if: 'ok:welten', do: [['say', 'Die Eiswand ist voller Risse. Ein kräftiger Schlag könnte sie sprengen.']] },
      { do: [['say', 'Meterdickes, blaues Eis. Mit bloßen Händen ist da nichts zu machen.']] },
    ] },
    { id: 'baum', name: 'Yggdrasil', prop: 'tree', at: { wall: 1, x: 0, z: 1.4 }, p: { h: 4.0, r: 0.3, clumps: 12, leaves: '#3a7a5a' }, rules: [{ if: '!ok:welten', do: [['lock', 'welten']] }, { do: [['say', 'Vier Welten leuchten in den Wurzeln.']] }] },
    { prop: 'crystals', at: { wall: 1, x: -0.8, z: 1.0 }, p: { color: '#80ffd0', n: 5, h: 0.4 } },
    { prop: 'crystals', at: { wall: 1, x: 0.8, z: 1.0 }, p: { color: '#c080ff', n: 4, h: 0.4 } },
    looker('voelva', 'Runenstein der Seherin', 'runestone', { wall: 2, x: -1.2, z: 0.4 }, 'voelva', { h: 1.6, art: 'voelva' }),
    looker('weltentafel', 'Tafel der neun Welten', 'paper', { wall: 2, x: 1.0, y: 1.2, z: 0.02 }, 'weltentafel', { w: 0.86, h: 0.64, svg: weltentafel }),
    { id: 'hammer', name: 'Mjölnir', prop: 'mjolnir', at: { wall: 3, x: 0, y: 0.5, z: 0.6 }, show: '!has:mjolnir&!raus', rules: [
      { if: 'has:handschuhe&has:guertel', do: [['give', 'mjolnir'], ['sound', 'power'], ['say', 'Mit Handschuhen und Gürtel hebst du den Hammer, als wäre er eine Feder. Blitze knistern um den Kopf.']] },
      { do: [['say', 'Du ziehst mit aller Kraft – der Hammer bewegt sich keinen Millimeter. Selbst Thor brauchte dafür seine Eisenhandschuhe und seinen Kraftgürtel.']] },
    ] },
    { prop: 'rock', at: { wall: 3, x: 0, z: 0.6 }, p: { r: 0.6, color: '#5a5a64', flat: 0.8 } },
    search('statue', 'Thor-Statue', 'idol', { wall: 3, x: -1.8, z: 0.4 }, 'guertel', 'Um die Hüfte der Statue liegt ein echter, breiter Gürtel. Du löst ihn.', 'Thor blickt grimmig.', { color: '#7a7a80', s: 1.2 }),
    search('waffen', 'Waffengestell', 'weapons', { wall: 3, x: 1.8, z: 0.05 }, 'handschuhe', 'Hinter den Schwertern hängen zwei schwere Eisenhandschuhe.', 'Nur Waffen.'),
  ],
  hints: [
    hint('ok:welten', 'Die Seherin nennt vier Welten in Rätseln.', 'Die Tafel erklärt jede Welt. Der Einäugige ist Odin.', 'Asgard, Muspelheim, Midgard, Niflheim.'),
    hint('has:mjolnir|raus', 'Der Hammer ist zu schwer.', 'Thor brauchte Handschuhe und Gürtel. Schau bei der Statue und am Waffengestell.', 'Mit beiden im Inventar kannst du den Hammer nehmen.'),
    hint('raus', 'Hammer gegen Eis!', 'Aber erst, wenn die Welten leuchten.', 'Benutze Mjölnir an der Eiswand.'),
  ],
  solution: [['click', 'voelva'], ['click', 'weltentafel'], ['click', 'baum'], ['code', 'welten', WELT_CODE], ['click', 'statue'], ['click', 'waffen'], ['click', 'hammer'], ['use', 'mjolnir', 'eiswand']],
};

// ===========================================================================
// Raum 5: Die Regenbogenbrücke
// ===========================================================================
const FARBEN = [['rot', '#e02020'], ['orange', '#f08020'], ['gelb', '#f0d020'], ['gruen', '#30b040'], ['blau', '#2a70e0'], ['violett', '#8a3ad0']];
const FARB_ORDER = ['gruen', 'rot', 'violett', 'gelb', 'blau', 'orange'];
const BRUECKE = FARBEN.map((f) => f[0]);
const prisma = svg(760, 460, `<rect width="760" height="460" fill="#0a0a1a"/><path d="M20 200 L300 236" stroke="#fff" stroke-width="10"/><path d="M300 120 L400 330 L200 330 Z" fill="#a0c0ff" fill-opacity="0.3" stroke="#d0e0ff" stroke-width="3"/>
  ${FARBEN.map(([, c], i) => `<path d="M330 246 L740 ${110 + i * 46}" stroke="${c}" stroke-width="14"/>`).join('')}
  <text x="380" y="420" font-family="${F.serif}" font-size="24" font-style="italic" text-anchor="middle" fill="#d0d8ff">Heimdalls Kristall bricht das Licht.</text>`);
const heimdall = leder(700, 460, `${kopf(700, 'Heimdall, Wächter der Brücke')}${text(['Betritt Bifröst, wie der Kristall das Licht', 'zerlegt – von oben nach unten.', '', 'Und am Tor nenne das Ziel deiner Reise:', 'Sechs Steine sagen es dir. Ordne sie nach ihren', 'Kerben und nimm von jedem Bild den ersten Buchstaben.'].map(esc), { x: 50, y: 124, size: 26, font: F.hand, color: INK, lh: 1.35 })}`);
const BILDER = [['Adler', `<path d="M10 50 Q30 20 50 44 Q70 20 90 50 Q70 40 56 54 L50 74 L44 54 Q30 40 10 50 Z" fill="#6a4a2a"/><circle cx="50" cy="40" r="7" fill="#e8e0d0"/><path d="M50 42 L56 46 L50 48" fill="#e8b030"/>`], ['Schiff', `<path d="M10 60 H90 Q80 80 20 80 Z" fill="#6a4424"/><path d="M90 60 Q96 40 86 34" stroke="#6a4424" stroke-width="5" fill="none"/><path d="M50 60 V14" stroke="#4a3020" stroke-width="4"/><path d="M28 20 H72 V50 H28 Z" fill="#c82a1a"/>`], ['Gans', `<ellipse cx="44" cy="62" rx="28" ry="16" fill="#f0f0e8"/><path d="M64 58 Q74 40 70 22" stroke="#f0f0e8" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M72 22 L86 26 L72 30 Z" fill="#e88020"/>`], ['Axt', `<rect x="46" y="14" width="8" height="74" fill="#6a4a2a"/><path d="M54 20 Q80 10 86 34 Q80 56 54 46 Z" fill="#9a9aa4"/>`], ['Rabe', `<path d="M14 60 Q30 36 56 40 L74 30 L88 36 L74 42 Q74 62 50 70 L30 78 Z" fill="#1a1a22"/><circle cx="72" cy="36" r="2.5" fill="#fff"/>`], ['Drache', `<path d="M10 70 Q30 40 50 60 Q70 80 80 50 Q84 30 70 24 L80 16 L86 26 Q96 40 88 60 Q74 92 46 76 Q30 66 18 80 Z" fill="#2a6a3a"/><circle cx="78" cy="30" r="3" fill="#ff3"/>`]];
const ZIEL = BILDER.map((b) => b[0][0]).join('').toUpperCase();
const STEIN_ORDER = [3, 0, 5, 1, 4, 2];
const steinArt = (i) => svg(300, 420, `<rect width="300" height="420" fill="#7a7a74"/><g transform="translate(60 60) scale(1.8)">${BILDER[i][1]}</g>${Array.from({ length: i + 1 }, (_, k) => `<path d="M${80 + k * 28} 300 v60" stroke="#2a2a2a" stroke-width="9" stroke-linecap="round"/>`).join('')}`);
const steinView = (i) => svg(400, 560, `<rect width="400" height="560" fill="#1a1a22"/><path d="M80 540 Q60 300 110 80 Q200 20 290 80 Q340 300 320 540 Z" fill="#7a7a74"/><g transform="translate(110 150) scale(1.8)">${BILDER[i][1]}</g>${Array.from({ length: i + 1 }, (_, k) => `<path d="M${130 + k * 28} 420 v50" stroke="#2a2a2a" stroke-width="8" stroke-linecap="round"/>`).join('')}`);

const bruecke = {
  id: 'c14r5',
  title: 'Die Regenbogenbrücke',
  intro: 'Du stehst am Fuß von Bifröst, der schimmernden Brücke nach Asgard. Sechs Runensteine säumen den Weg. Am anderen Ende wartet ein goldenes Tor – und davor eine hohe Gestalt mit einem Horn.',
  auftrag: 'Überquere Bifröst und öffne das goldene Tor nach Asgard. Heimdall, der Wächter der Brücke, hat aufgeschrieben, was er von dir erwartet.',
  outro: 'Heimdall tritt zur Seite und neigt den Kopf. Du gehst durch das goldene Tor – und das Licht wird so hell, dass du die Augen schließen musst.',
  env: HALL_ENV({ size: [7.0, 7.0, 4.0], wall: { type: 'mountains', base: '#2a3050', sky: '#0a1030', horizon: '#4a3a8a', mist: 0.25, glow: 0.6 }, floor: { type: 'stonefloor', base: '#4a4a5a' }, ceiling: { type: 'stars', base: '#050818' }, fog: '#0a0c20', trim: null, rough: 0, particles: 'stars', ambient: 0.3, lights: [{ pos: [0, 3.2, 0], color: '#c0c8ff', intensity: 2.0, dist: 12, shadow: true }, { pos: [0, 1.6, -2.4], color: '#ffd080', intensity: 1.6, dist: 5, when: 'ok:bruecke' }] }),
  items: {},
  views: { prisma: { title: 'Heimdalls Kristall', svg: prisma }, heimdall: { title: 'Heimdalls Spruch', svg: heimdall }, ...Object.fromEntries(BILDER.map((b, i) => ['stein' + i, { title: 'Runenstein', svg: steinView(i) }])) },
  locks: {
    bruecke: { type: 'sequence', mode: 'buttons', title: 'Bifröst – betritt die Farben', length: 6, buttons: FARB_ORDER.map((id) => ({ id, label: '', color: FARBEN.find((f) => f[0] === id)[1] })), code: BRUECKE, clues: ['heimdall', 'prisma'],
      solve: [['sound', 'chime'], ['say', 'Farbe um Farbe trägt dich die Brücke. Sie leuchtet nun in voller Pracht bis zum goldenen Tor.'], ['if', 'ok:wort', EXIT_FX('Das goldene Tor öffnet sich. Gleißendes Licht – und dann …', 'success')]] },
    wort: { type: 'text', title: 'Goldenes Tor – nenne dein Ziel', length: ZIEL.length, code: ZIEL, clues: ['heimdall', ...BILDER.map((_, i) => 'stein' + i)],
      solve: [['sound', 'unlock'], ['say', 'Heimdall hebt sein Horn zum Gruß. Das Tor entriegelt sich.'], ['if', 'ok:bruecke', EXIT_FX('Das goldene Tor öffnet sich. Gleißendes Licht – und dann …', 'success')]] },
  },
  objects: [
    { id: 'tor', name: 'Goldenes Tor', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'metal', color: '#d0a040', w: 1.8, h: 2.8, open: 'raus' }, rules: [
      { if: '!ok:wort', do: [['lock', 'wort']] },
      { if: '!ok:bruecke', do: [['say', 'Das Tor ist entriegelt – aber die Brücke dorthin ist nur ein blasser Schimmer. Du musst sie erst betreten.']] },
    ] },
    { id: 'regenbogen', name: 'Bifröst', prop: 'rainbow', at: { wall: 0, x: 0, y: 0, z: 1.6 }, p: { r: 2.4, on: 'ok:bruecke' }, rules: [{ if: '!ok:bruecke', do: [['lock', 'bruecke']] }, { do: [['say', 'Die Brücke leuchtet.']] }] },
    looker('heimdall', 'Heimdall', 'statue', { wall: 1, x: 0, z: 0.5 }, 'heimdall', { label: 'Heimdall' }),
    looker('prisma', 'Kristall', 'crystals', { wall: 1, x: 1.6, z: 0.6 }, 'prisma', { color: '#e0e8ff', n: 5, h: 0.6 }),
    ...STEIN_ORDER.map((i, k) => looker('stein' + i, 'Runenstein', 'runestone', { wall: k < 3 ? 2 : 3, x: -1.8 + (k % 3) * 1.8, z: 0.5 }, 'stein' + i, { h: 1.3, svg: steinArt(i) })),
  ],
  hints: [
    hint('ok:bruecke', 'Heimdalls Kristall zerlegt das Licht in Farben.', 'Betritt die Farben in der Reihenfolge, die der Kristall zeigt – von oben nach unten.', 'Rot, Orange, Gelb, Grün, Blau, Violett.'),
    hint('ok:wort', 'Sechs Runensteine mit Bildern und Kerben.', 'Ordne die Steine nach der Zahl ihrer Kerben und nimm jeweils den ersten Buchstaben.', 'Adler, Schiff, Gans, Axt, Rabe, Drache.'),
  ],
  solution: [['click', 'heimdall'], ['click', 'prisma'], ['click', 'regenbogen'], ['code', 'bruecke', BRUECKE], ...BILDER.map((_, i) => ['click', 'stein' + i]), ['click', 'tor'], ['code', 'wort', ZIEL]],
};

export default {
  id: 'c14',
  title: 'Die Runenhalle',
  subtitle: 'Kapitel XIV',
  theme: 'norse',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="#0a0e1a"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 90}" r="1" fill="#fff" opacity="0.7"/>`).join('')}
    <path d="M0 80 Q100 40 200 70 T400 60" stroke="#40ffa0" stroke-width="18" fill="none" opacity="0.18"/><path d="M0 170 L80 100 L150 140 L240 80 L320 130 L400 100 V170 Z" fill="#1a2030"/>
    <path d="M110 150 Q200 168 290 150 L300 132 L100 132 Z" fill="#4a2a14"/><path d="M290 150 Q312 120 300 104 Q318 96 314 112" stroke="#4a2a14" stroke-width="6" fill="none"/><path d="M200 132 V70" stroke="#3a2414" stroke-width="4"/><path d="M168 76 H232 V122 H168 Z" fill="#b02a1a"/><path d="M184 76 V122 M200 76 V122 M216 76 V122" stroke="#e8dcc0" stroke-width="7"/>
    ${[130, 160, 190, 220, 250].map((x, i) => `<circle cx="${x}" cy="137" r="7" fill="${['#c82a1a', '#e8d8a0', '#2a5ab0', '#e8c030', '#c82a1a'][i]}"/>`).join('')}</svg>`,
  prolog: [
    'Grabung bei Haithabu. Unter einer Schicht aus Ruß und Muscheln findest du einen kleinen Runenstein – warm, als hätte ihn jemand gerade erst aus der Hand gelegt.',
    'Du streichst über die Zeichen. Ein Brausen wie von Sturm und Meer, dann wird alles schwarz.',
    'Als du aufwachst, riecht es nach Rauch und Met. Eine Stimme flüstert: „Finde den Weg nach Asgard – nur dort führt ein Weg zurück.“ Doch zuerst musst du hinaus aus diesem kalten, dunklen Langhaus.',
  ],
  epilog: 'Hinter dem goldenen Tor: Wind, Möwen, das Klappern von Grabungswerkzeug. Du liegst neben deinem Fundstück im Gras, die Sonne steht schon tief. Der kleine Runenstein in deiner Hand zeigt nun eine neue, frisch eingeritzte Rune: die Rune für „Reise“.',
  rooms: [langhaus, schmiede, bootshaus, weltenbaum, bruecke],
};
