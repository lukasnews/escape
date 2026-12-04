// Kapitel VI – Tiefseestation Abyssos
import { F, svg, text, esc, I } from './art.js';
import { note, typed, addIcons, ico, pickup, search, looker, locked, useOn, gate, EXIT_FX, hint } from './kit.js';
// Wie gateSolve, aber die Zwischenmeldung erscheint nur, solange das zweite Schloss noch zu ist.
const gateStep = (flag, msg, exitMsg, sound = 'door') => [['if', flag, EXIT_FX(exitMsg, sound), [['say', msg]]]];


const DEEP_ENV = (extra = {}) => ({
  size: [5.8, 5.8, 2.8],
  wall: { type: 'panels', base: '#5a6a72', accent: '#3a464e' },
  floor: { type: 'grating', base: '#2a3034' },
  ceiling: { type: 'panels', base: '#4a565e' },
  fog: '#020a10',
  ambient: 0.2,
  exposure: 1.0,
  particles: 'dust',
  ...extra,
});
const INK = '#1a2630';

const screen = (w, h, inner, bg = '#03141c') => svg(w, h, `<rect width="${w}" height="${h}" rx="14" fill="#1a2228"/><rect x="16" y="16" width="${w - 32}" height="${h - 32}" rx="8" fill="${bg}"/>${inner}`);
const label = (lines, opts = {}) => typed(lines, { kind: 'white', size: 24, ...opts });

addIcons({
  spindschluessel: ico.key('#9aa3ad', 'square'),
  handrad: I(`<circle cx="32" cy="32" r="22" fill="none" stroke="#c02a20" stroke-width="6"/><circle cx="32" cy="32" r="6" fill="#555"/><path d="M32 10 V54 M10 32 H54 M17 17 L47 47 M47 17 L17 47" stroke="#c02a20" stroke-width="4"/>`),
  uvlampe_leer: I(`<rect x="10" y="24" width="34" height="16" rx="4" fill="#333"/><rect x="44" y="20" width="12" height="24" rx="3" fill="#5a3aa0" opacity="0.5"/>`),
  akku: ico.tool('battery'),
  uvlampe: I(`<rect x="10" y="24" width="34" height="16" rx="4" fill="#333"/><rect x="44" y="20" width="12" height="24" rx="3" fill="#a070ff"/><path d="M56 32 L64 22 M56 32 L64 42 M56 32 H64" stroke="#c0a0ff" stroke-width="2"/>`),
  zugangskarte: ico.card('#1a6a8a', 'LABOR'),
  griff: I(`<path d="M10 50 L46 14" stroke="#c02a20" stroke-width="8" stroke-linecap="round"/><circle cx="48" cy="12" r="6" fill="#555"/>`),
  zylinder: I(`<rect x="18" y="12" width="28" height="40" rx="4" fill="#8a9098" stroke="#333" stroke-width="2"/><rect x="26" y="4" width="12" height="10" fill="#555"/><rect x="14" y="50" width="36" height="8" rx="2" fill="#444"/>`),
  heber: I(`<rect x="14" y="20" width="22" height="34" rx="4" fill="#8a9098" stroke="#333" stroke-width="2"/><rect x="20" y="10" width="10" height="12" fill="#555"/><path d="M36 40 L58 18" stroke="#c02a20" stroke-width="6" stroke-linecap="round"/><rect x="10" y="52" width="30" height="7" rx="2" fill="#444"/>`),
  pumpenhebel: I(`<path d="M14 54 L48 14" stroke="#e0a020" stroke-width="7" stroke-linecap="round"/><circle cx="14" cy="54" r="6" fill="#333"/>`),
  greifer: I(`<path d="M10 56 L44 22" stroke="#8a9098" stroke-width="5" stroke-linecap="round"/><path d="M44 22 L52 8 M44 22 L58 16" stroke="#555" stroke-width="5" stroke-linecap="round"/>`),
  sicherung: ico.tool('fuse'),
  startschluessel: ico.key('#e0a020', 'square'),
  besatzung: ico.note('#ffffff', '#335'),
});

// ===========================================================================
// Raum 1: Die Andockschleuse
// ===========================================================================
const tiefenmesser = screen(700, 460, `<text x="350" y="90" font-family="${F.mono}" font-size="34" text-anchor="middle" fill="#5ad0ff">TIEFENMESSER</text>
  <text x="350" y="260" font-family="${F.mono}" font-size="140" text-anchor="middle" fill="#8af0ff">2870</text>
  <text x="350" y="330" font-family="${F.mono}" font-size="40" text-anchor="middle" fill="#5ad0ff">METER</text>
  <text x="350" y="400" font-family="${F.mono}" font-size="22" text-anchor="middle" fill="#3a8aa8">WASSERTEMPERATUR 2.1 °C</text>`);
const druckaufkleber = svg(640, 460, `<rect width="640" height="460" fill="#f0c020"/><rect x="14" y="14" width="612" height="432" fill="none" stroke="#1a1a1a" stroke-width="6"/>
  <path d="M40 40 L80 40 L60 74 Z" fill="#1a1a1a"/><text x="96" y="70" font-family="${F.sans}" font-size="32" font-weight="700" fill="#1a1a1a">DRUCKAUSGLEICH</text>
  ${text(['Die Innenluke öffnet erst, wenn du den', 'Außendruck in bar eingibst.', '', 'Faustregel: je 10 m Wassertiefe 1 bar –', 'plus 1 bar Luftdruck von der Oberfläche.', '', 'Zusätzlich: Handrad auf die Spindel setzen!'].map(esc), { x: 40, y: 130, size: 26, font: F.sans, color: '#1a1a1a', lh: 1.35 })}`);

const schleuse = {
  id: 'c6r1',
  title: 'Die Andockschleuse',
  intro: 'Das Mini-U-Boot hat angedockt, die äußere Luke ist zu. Wasser tropft von der Decke. Die Innenluke zur Station rührt sich nicht.',
  auftrag: 'Die Innenluke zur Station klemmt: Sie braucht einen Druckausgleich und ein Handrad. Lies zuerst den gelben Warnaufkleber neben der Luke.',
  outro: 'Die Luke schwingt auf, Wasser schwappt um deine Füße. Vor dir liegt ein blau schimmerndes Labor – verlassen, die Crew ist fort.',
  env: DEEP_ENV({ size: [5.2, 5.2, 2.7], ambient: 0.18, lights: [{ pos: [0, 2.3, -0.5], color: '#a0e0ff', intensity: 3.0, dist: 8, shadow: true }, { pos: [-1.6, 1.6, 1.4], color: '#ff8040', intensity: 1.0, dist: 5 }] }),
  items: {
    spindschluessel: { name: 'Spindschlüssel', icon: 'spindschluessel', desc: 'Ein kleiner Schlüssel mit Anhänger „Spind 2“.' },
    handrad: { name: 'Handrad', icon: 'handrad', desc: 'Ein rotes Handrad aus Stahl.' },
  },
  views: { tiefenmesser: { title: 'Tiefenmesser', svg: tiefenmesser }, druckaufkleber: { title: 'Warnaufkleber', svg: druckaufkleber } },
  locks: {
    druck: { type: 'keypad', title: 'Innenluke – Außendruck (bar)', length: 3, code: '288', clues: ['tiefenmesser', 'druckaufkleber'], style: 'station',
      solve: gateStep('rad_drauf', 'Ein tiefes Zischen – der Druck gleicht sich aus. Doch auf der Spindel der Luke fehlt noch das Handrad.', 'Du drehst das Handrad. Mit einem Saugen öffnet sich die Innenluke.', 'hiss') },
  },
  objects: [
    gate({ id: 'luke', name: 'Innenluke', prop: 'door', at: { wall: 0, x: 0.2 }, p: { style: 'metal', deco: 'keypad', w: 1.2 }, lock: 'druck', item: 'handrad', flag: 'rad_drauf',
      useMsg: 'Das Handrad rastet auf der Spindel ein. Aber ohne Druckausgleich dreht es sich keinen Millimeter.', needItemMsg: 'Der Druck ist ausgeglichen. Doch auf der Spindel fehlt das Handrad.', exitMsg: 'Du drehst das Handrad. Mit einem Saugen öffnet sich die Innenluke.', sound: 'hiss' }),
    looker('aufkleber', 'Warnaufkleber', 'paper', { wall: 0, x: 1.5, y: 1.4, z: 0.01 }, 'druckaufkleber', { w: 0.5, h: 0.36, svg: druckaufkleber }),
    looker('tiefenmesser', 'Tiefenmesser', 'paper', { wall: 1, x: 0.6, y: 1.5, z: 0.02 }, 'tiefenmesser', { w: 0.5, h: 0.33, svg: tiefenmesser }),
    { prop: 'seawindow', at: { wall: 1, x: -1.0 }, p: { r: 0.6, y: 1.4 } },
    { prop: 'bench', at: { wall: 2, x: -0.8, z: 0.25 } },
    search('helm', 'Taucherhelm', 'divehelmet', { wall: 2, x: -0.8, y: 0.45, z: 0.3 }, 'spindschluessel', 'Im Helm klimpert etwas: ein kleiner Schlüssel, „Spind 2“.', 'Der Helm ist leer.', { s: 0.8 }),
    useOn('spind', 'Spind 2', 'locker2', { wall: 3, x: 0.8, z: 0.05 }, 'spindschluessel', [['give', 'handrad'], ['sound', 'unlock'], ['say', 'Der Spind springt auf. Zwischen Neoprenanzügen hängt ein rotes Handrad.']], 'Ein Spind mit der Nummer 2. Abgeschlossen.', {}, { after: [['say', 'Nur nasse Neoprenanzüge.']] }),
    { prop: 'pipes', at: { wall: 3, x: 0, y: 2.4 }, p: { len: 4.5, color: '#3a6a7a' } },
    { prop: 'pipes', at: { wall: 0, x: -2.2, y: 0.1 }, p: { len: 2.6, vertical: true, color: '#3a6a7a' } },
    { prop: 'bubbles', at: { wall: 1, x: -1.0, y: 0.6, z: 0.3 } },
    { prop: 'tubelight', at: { ceiling: true, x: 0, z: -1.8 }, p: { w: 1.2 } },
    { prop: 'hazard', at: { wall: 0, x: -1.4, y: 1.5 } },
    { prop: 'rope', at: { wall: 2, x: 1.4, z: 0.3 } },
    { prop: 'beacon', at: { wall: 0, x: 0.2, y: 2.25, z: 0.02 }, p: { color: '#ff8a20', on: '!ok:druck' } },
  ],
  hints: [
    hint('seen:druckaufkleber', 'Neben der Luke klebt ein gelber Warnaufkleber.', 'Lies ihn.', 'Klicke auf den Aufkleber.'),
    hint('ok:druck', 'Wie tief bist du?', 'Der Tiefenmesser zeigt 2870 m.', '2870 m ÷ 10 = 287 bar, plus 1 bar = 288.'),
    hint('found_helm', 'Für das Handrad brauchst du den richtigen Spind. Der Taucher hat etwas vergessen.', 'Schau in den Taucherhelm.', 'Klicke auf den Taucherhelm.'),
    hint('has:handrad|rad_drauf', 'Der Schlüssel gehört zu Spind 2.', 'Benutze ihn am Spind.', 'Wähle den Spindschlüssel und klicke auf Spind 2.'),
    hint('rad_drauf', 'Das Handrad gehört auf die Spindel der Luke.', 'Benutze es an der Innenluke.', 'Wähle das Handrad und klicke auf die Luke.'),
  ],
  solution: [['click', 'aufkleber'], ['click', 'tiefenmesser'], ['click', 'luke'], ['code', 'druck', '288'], ['click', 'helm'], ['use', 'spindschluessel', 'spind'], ['use', 'handrad', 'luke']],
};

// ===========================================================================
// Raum 2: Das Aquarienlabor
// ===========================================================================
const TIERE = {
  qualle: ['Leuchtqualle', 'Atolla wyvillei', `<path d="M20 50 Q50 0 80 50 Z" fill="#ff5a7a" opacity="0.8"/>${[26, 38, 50, 62, 74].map((x) => `<path d="M${x} 50 Q${x - 6} 70 ${x} 90" stroke="#ff8aa0" stroke-width="3" fill="none"/>`).join('')}`],
  angler: ['Anglerfisch', 'Melanocetus johnsonii', `<path d="M20 55 Q40 25 70 45 L88 32 V78 L70 64 Q40 85 20 55 Z" fill="#3a3a48"/><path d="M28 54 L44 58 L28 62" fill="#fff"/><path d="M36 36 Q30 10 14 16" stroke="#3a3a48" stroke-width="3" fill="none"/><circle cx="14" cy="16" r="6" fill="#aaf8ff"/><circle cx="44" cy="46" r="4" fill="#ff0"/>`],
  krake: ['Dumbo-Krake', 'Grimpoteuthis', `<ellipse cx="50" cy="40" rx="24" ry="22" fill="#ffa060"/><ellipse cx="24" cy="30" rx="10" ry="6" fill="#ffb880"/><ellipse cx="76" cy="30" rx="10" ry="6" fill="#ffb880"/>${[30, 40, 50, 60, 70].map((x) => `<path d="M${x} 58 Q${x + 4} 76 ${x - 2} 90" stroke="#ffa060" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="42" cy="40" r="3"/><circle cx="58" cy="40" r="3"/>`],
  vampir: ['Vampirtintenfisch', 'Vampyroteuthis infernalis', `<path d="M50 8 Q70 30 62 52 L84 88 L50 70 L16 88 L38 52 Q30 30 50 8 Z" fill="#8a1a2a"/><circle cx="42" cy="46" r="5" fill="#5af"/><circle cx="58" cy="46" r="5" fill="#5af"/>`],
  seestern: ['Tiefsee-Seestern', 'Freyella elegans', `<g transform="translate(50 50)">${Array.from({ length: 7 }, (_, i) => `<path d="M0 0 L-4 -40 L0 -44 L4 -40 Z" fill="#e06a3a" transform="rotate(${i * 51.4})"/>`).join('')}<circle r="10" fill="#e06a3a"/></g>`],
  seegurke: ['Seeschwein', 'Scotoplanes globosa', `<ellipse cx="50" cy="56" rx="36" ry="20" fill="#f0b0c0"/>${[24, 38, 52, 66].map((x) => `<path d="M${x} 72 V86" stroke="#f0b0c0" stroke-width="6" stroke-linecap="round"/>`).join('')}<path d="M30 40 L24 24 M42 38 L40 22" stroke="#f0b0c0" stroke-width="5" stroke-linecap="round"/>`],
};
const tierSvg = (k) => svg(100, 100, TIERE[k][2]);
const bestimmungsbuch = svg(1000, 640, `<rect width="1000" height="640" fill="#f4f6f4"/><path d="M500 0 V640" stroke="#ccc" stroke-width="4"/>
  <text x="500" y="50" font-family="${F.serif}" font-size="32" text-anchor="middle" fill="${INK}">Bewohner der Tiefsee – Bestimmungsbuch</text>
  ${['seestern', 'angler', 'qualle', 'seegurke', 'vampir', 'krake'].map((k, i) => {
    const x = 40 + (i % 3) * 320;
    const y = 90 + Math.floor(i / 3) * 270;
    return `<rect x="${x}" y="${y}" width="280" height="240" rx="10" fill="#e4eef0" stroke="#9ab" stroke-width="2"/><g transform="translate(${x + 70} ${y + 20}) scale(1.4)">${TIERE[k][2]}</g><text x="${x + 140}" y="${y + 220}" font-family="${F.serif}" font-size="28" text-anchor="middle" fill="${INK}">${TIERE[k][0]}</text>`;
  }).join('')}`);
const probenliste = typed(['PROBENLISTE – Expedition 14', '', 'Leuchtqualle ........ Atolla wyvillei', 'Seeschwein .......... Scotoplanes globosa', 'Anglerfisch ......... Melanocetus johnsonii', 'Tiefsee-Seestern .... Freyella elegans', 'Dumbo-Krake ......... Grimpoteuthis', 'Vampirtintenfisch ... Vampyroteuthis infernalis', '', 'Probenschrank: Jede Zeichnung auf den', 'lateinischen Namen stecken.'], { w: 760, size: 24 });
const whiteboard = (uv) => svg(900, 560, `<rect width="900" height="560" fill="${uv ? '#140a2a' : '#f4f6f6'}"/><rect x="8" y="8" width="884" height="544" fill="none" stroke="#9aa" stroke-width="10"/>
  ${uv ? '' : `${text(['Versuch 31: Biolumineszenz', '– Atolla reagiert auf Blaulicht', '– Melanocetus: Köder pulsiert alle 4 s', '– Wasserprobe B: trüb, wiederholen!'].map(esc), { x: 50, y: 90, size: 32, font: F.hand, color: '#1a3a8a', lh: 1.4 })}
    <path d="M520 320 Q600 260 700 330 T860 300" stroke="#c02020" stroke-width="4" fill="none"/><circle cx="700" cy="330" r="8" fill="#c02020"/>`}
  ${uv ? `<text x="450" y="200" font-family="${F.hand}" font-size="48" text-anchor="middle" fill="#d8b0ff" opacity="0.95">Türcode, nur für das Team:</text><text x="450" y="340" font-family="${F.hand}" font-size="130" text-anchor="middle" fill="#e8d0ff">7 3 1 8</text>` : ''}`);

const labor = {
  id: 'c6r2',
  title: 'Das Aquarienlabor',
  intro: 'Blaues Licht aus den Aquarien. Hinter Glas leuchten Wesen, die noch kaum ein Mensch gesehen hat. Die Tür zum Wohntrakt hat Kartenleser und Tastenfeld.',
  auftrag: 'Die Tür zum Wohntrakt will eine Zugangskarte und einen Code. Vielleicht hat das Forschungsteam beides hier im Labor zurückgelassen – der verschlossene Probenschrank ist ein guter Anfang.',
  outro: 'Der Gang zum Wohntrakt ist schief, das Beben hat die Wände verzogen. Irgendwo hinter den Kojen muss der Weg zum Maschinenraum liegen.',
  env: DEEP_ENV({ size: [6.2, 5.8, 2.8], ambient: 0.16, lights: [{ pos: [0, 2.3, 0], color: '#80c8ff', intensity: 3.0, dist: 9, shadow: true }, { pos: [-2.4, 1.2, -1.6], color: '#40a0ff', intensity: 1.4, dist: 5 }] }),
  items: {
    uvlampe_leer: { name: 'UV-Lampe (leer)', icon: 'uvlampe_leer', desc: 'Eine UV-Taschenlampe ohne Akku.' },
    akku: { name: 'Akku', icon: 'akku', desc: 'Ein geladener Akku.' },
    uvlampe: { name: 'UV-Lampe', icon: 'uvlampe', desc: 'Leuchtet violett. Macht Unsichtbares sichtbar.' },
    zugangskarte: { name: 'Zugangskarte', icon: 'zugangskarte', desc: 'Eine Schlüsselkarte „LABOR / WOHNTRAKT“.' },
  },
  views: {
    bestimmungsbuch: { title: 'Bestimmungsbuch', svg: bestimmungsbuch },
    probenliste: { title: 'Probenliste', svg: probenliste },
    whiteboard: { title: 'Whiteboard', svg: whiteboard(false), reveal: { item: 'uvlampe', mode: 'uv', svg: whiteboard(true), label: 'UV-Lampe benutzen' } },
  },
  locks: {
    probenschrank: {
      type: 'connect', title: 'Probenschrank – Proben zuordnen',
      left: ['krake', 'qualle', 'vampir', 'angler'].map((k) => ({ id: 'z_' + k, svg: tierSvg(k) })),
      right: ['seegurke', 'angler', 'krake', 'seestern', 'qualle', 'vampir'].map((k) => ({ id: k, label: TIERE[k][1] })),
      code: ['krake', 'qualle', 'vampir', 'angler'], clues: ['bestimmungsbuch', 'probenliste'],
      solve: [['give', 'zugangskarte'], ['sound', 'beep'], ['say', 'Grünes Licht – der Probenschrank öffnet sich. Zwischen den Gläsern steckt eine Zugangskarte „LABOR / WOHNTRAKT“.']],
    },
    tuer: { type: 'keypad', title: 'Tür zum Wohntrakt', length: 4, code: '7318', clues: ['whiteboard'], style: 'station',
      solve: gateStep('karte_drin', 'Das Tastenfeld piept zustimmend. Der Kartenleser daneben leuchtet aber noch rot.', 'Die Tür gleitet zischend auf.', 'hiss') },
  },
  combos: [{ a: 'uvlampe_leer', b: 'akku', do: [['take', 'uvlampe_leer'], ['take', 'akku'], ['give', 'uvlampe'], ['sound', 'click'], ['say', 'Akku rein – die Lampe leuchtet violett.']] }],
  objects: [
    gate({ id: 'tuer', name: 'Tür zum Wohntrakt', prop: 'door', at: { wall: 0, x: 1.6 }, p: { style: 'metal', deco: 'card', w: 1.2 }, lock: 'tuer', item: 'zugangskarte', flag: 'karte_drin',
      useMsg: 'Der Kartenleser springt auf Grün. Jetzt will das Tastenfeld noch einen Code.', needItemMsg: 'Der Code stimmt, doch der Kartenleser leuchtet noch rot.', exitMsg: 'Die Tür gleitet zischend auf.', sound: 'hiss' }),
    { id: 'whiteboard', name: 'Whiteboard', prop: 'panel', at: { wall: 0, x: -0.8, y: 1.0 }, p: { w: 1.5, h: 0.93, art: 'whiteboard', frame: 'metal' }, rules: [{ do: [['view', 'whiteboard']] }] },
    { prop: 'aquarium', at: { wall: 1, x: 0, z: 0.05 }, p: { w: 2.6, h: 1.1, d: 0.6, y: 0.7, n: 9, colors: ['#ff7aa0', '#7af0ff', '#ffe060'] } },
    { prop: 'jellyfish', at: { wall: 1, x: -0.6, y: 1.3, z: 0.3 }, p: { n: 2, color: '#ff8ac0' } },
    locked('probenschrank', 'Probenschrank', 'cabinet', { wall: 2, x: -1.6, z: 0.05 }, 'probenschrank', 'Nur noch Probengläser.', { w: 1.1, h: 1.8, d: 0.5, color: '#c8d0d4' }),
    { prop: 'labbench', at: { wall: 2, x: 0.8, z: 0.05 } },
    { id: 'buch', name: 'Bestimmungsbuch', prop: 'book', at: { wall: 2, x: 0.5, y: 0.92, z: 0.35 }, p: { color: '#1a5a6a' }, rules: [{ do: [['view', 'bestimmungsbuch']] }] },
    { prop: 'microscope', at: { wall: 2, x: 0.0, y: 0.92, z: 0.3 } },
    search('schublade', 'Gerätekoffer', 'toolbox', { wall: 2, x: 1.0, y: 0.92, z: 0.3 }, 'uvlampe_leer', 'Im Gerätekoffer liegt eine UV-Taschenlampe – ohne Akku.', 'Nur Pipettenspitzen.', { color: '#2a5a7a' }),
    looker('probenliste', 'Probenliste', 'paper', { wall: 3, x: 1.0, y: 1.4, z: 0.01 }, 'probenliste', { w: 0.42, h: 0.34, svg: probenliste }),
    pickup('ladestation', 'Ladestation', 'box', { wall: 3, x: -0.6, y: 1.2, z: 0.06 }, 'akku', 'Du ziehst einen geladenen Akku aus der Ladestation.', { w: 0.3, h: 0.2, d: 0.12, color: '#2a3a44' }),
    { prop: 'box', at: { wall: 3, x: -0.6, y: 1.2, z: 0.04 }, p: { w: 0.36, h: 0.24, d: 0.06, color: '#1a2228' } },
    { prop: 'seawindow', at: { wall: 3, x: -1.9 }, p: { r: 0.5, y: 1.5 } },
    { prop: 'fridge', at: { wall: 3, x: 2.2, z: 0.05 } },
    { prop: 'tubelight', at: { ceiling: true, x: 0, z: 2.0 }, p: { w: 1.2 } },
    { prop: 'bubbles', at: { wall: 1, x: 1.0, y: 0.75, z: 0.35 } },
  ],
  hints: [
    hint('seen:bestimmungsbuch', 'Der Probenschrank will Zeichnungen und lateinische Namen.', 'Auf dem Labortisch liegt ein Bestimmungsbuch.', 'Klicke auf das Buch.'),
    hint('seen:probenliste', 'Das Buch nennt nur deutsche Namen.', 'An der Wand hängt eine Probenliste.', 'Klicke auf die Probenliste.'),
    hint('ok:probenschrank', 'Bild → deutscher Name (Buch) → lateinischer Name (Liste).', 'Krake: Grimpoteuthis, Qualle: Atolla …', 'Grimpoteuthis, Atolla wyvillei, Vampyroteuthis infernalis, Melanocetus johnsonii.'),
    hint('has:uvlampe', 'Auf dem Whiteboard fehlt etwas. Vielleicht ist es unsichtbar?', 'Im Gerätekoffer liegt eine UV-Lampe, an der Wand eine Ladestation.', 'Kombiniere UV-Lampe und Akku.'),
    hint('ok:tuer', 'Leuchte das Whiteboard mit UV-Licht an.', 'Öffne das Whiteboard und benutze die UV-Lampe.', 'Der Code lautet 7318.'),
    hint('karte_drin', 'Die Karte gehört in den Kartenleser.', 'Benutze sie an der Tür.', 'Wähle die Zugangskarte und klicke auf die Tür.'),
  ],
  solution: [['click', 'buch'], ['click', 'probenliste'], ['click', 'probenschrank'], ['code', 'probenschrank', ['krake', 'qualle', 'vampir', 'angler']], ['click', 'schublade'], ['click', 'ladestation'], ['combine', 'uvlampe_leer', 'akku'], ['click', 'whiteboard'], ['reveal', 'whiteboard'], ['use', 'zugangskarte', 'tuer'], ['click', 'tuer'], ['code', 'tuer', '7318']],
};

// ===========================================================================
// Raum 3: Die Crewquartiere
// ===========================================================================
const CREW = [['Dr. Lena Brandt', 'Kommandantin'], ['Yusuf Demir', 'Ingenieur'], ['Mia Kowalski', 'Ozeanologin'], ['Dr. Sofia Ruiz', 'Ärztin'], ['Tom Berger', 'Techniker'], ['Hana Sato', 'Biologin']];
const besatzung = typed(['BESATZUNG ABYSSOS – Schicht 7', '', ...CREW.map(([n, b]) => `${n} – ${b}`)], { w: 680, size: 26 });
const KOJEN = ['Tom', 'Sofia', 'Hana', 'Yusuf', 'Mia', 'Lena'];
const kojenplan = svg(900, 520, `<rect width="900" height="520" fill="#e8eef0"/><text x="450" y="54" font-family="${F.sans}" font-size="32" font-weight="700" text-anchor="middle" fill="${INK}">KOJENBELEGUNG</text>
  ${KOJEN.map((n, i) => {
    const x = 60 + (i % 3) * 270;
    const y = 100 + Math.floor(i / 3) * 200;
    return `<rect x="${x}" y="${y}" width="240" height="170" rx="10" fill="#fff" stroke="#3a4a54" stroke-width="4"/><text x="${x + 30}" y="${y + 60}" font-family="${F.sans}" font-size="44" font-weight="700" fill="#1a6a8a">${i + 1}</text><text x="${x + 120}" y="${y + 120}" font-family="${F.hand}" font-size="40" text-anchor="middle" fill="${INK}">${n}</text>`;
  }).join('')}`);
const spindzettel = note(['Mein Spind:', '', 'Kojennummern von Ozeanologin,', 'Ärztin und Ingenieur –', 'genau in dieser Reihenfolge.', '', '                       – L. B.'], { w: 520, size: 30, kind: 'white' });
const druckanzeige = screen(600, 400, `<text x="300" y="90" font-family="${F.mono}" font-size="30" text-anchor="middle" fill="#ff6a5a">KORRIDOR C</text><text x="300" y="200" font-family="${F.mono}" font-size="60" text-anchor="middle" fill="#ff4a3a">GEFLUTET</text><text x="300" y="300" font-family="${F.mono}" font-size="26" text-anchor="middle" fill="#ff8a7a">LENZPUMPE STARTEN</text>`, '#1a0606');

const quartiere = {
  id: 'c6r3',
  title: 'Die Crewquartiere',
  intro: 'Kojen, Spinde, ein umgekippter Kaffeebecher. Die Crew muss in großer Eile gegangen sein. Die Tür zum Maschinenraum ist vom Beben verzogen.',
  auftrag: 'Die Tür zum Maschinenraum ist vom Beben verzogen, und dahinter steht Wasser. Du brauchst Werkzeug für den Rahmen und eine laufende Lenzpumpe. Der Spind der Kommandantin wäre ein guter Anfang.',
  outro: 'Der Korridor dahinter ist nass, aber frei. An seinem Ende liegt der Maschinenraum – still und dunkel.',
  env: DEEP_ENV({ size: [5.8, 5.8, 2.6], wall: { type: 'panels', base: '#7a6a5a', accent: '#5a4a3a' }, floor: { type: 'rubber', base: '#2a2a30' }, ambient: 0.2, lights: [{ pos: [0, 2.2, 0], color: '#ffd8a8', intensity: 2.8, dist: 9, shadow: true }, { pos: [2.2, 1.6, -2.0], color: '#ff4030', intensity: 0.8, dist: 4 }] }),
  items: {
    besatzung: { name: 'Besatzungsliste', icon: 'besatzung', desc: 'Liste der Crew mit Berufen.', view: 'besatzung' },
    griff: { name: 'Pumpgriff', icon: 'griff', desc: 'Ein roter Stahlgriff mit Bolzen.' },
    zylinder: { name: 'Hydraulikzylinder', icon: 'zylinder', desc: 'Der Zylinder eines Wagenhebers – ohne Griff.' },
    heber: { name: 'Hydraulikheber', icon: 'heber', desc: 'Damit lässt sich viel Kraft aufbringen.' },
    pumpenhebel: { name: 'Pumpenhebel', icon: 'pumpenhebel', desc: 'Ein gelber Schalthebel mit Aufschrift „LENZ“.' },
  },
  views: { besatzung: { title: 'Besatzungsliste', svg: besatzung }, kojenplan: { title: 'Kojenbelegung', svg: kojenplan }, spindzettel: { title: 'Zettel am Spind', svg: spindzettel }, druckanzeige: { title: 'Anzeige neben der Tür', svg: druckanzeige } },
  locks: {
    spind: { type: 'keypad', title: 'Spind der Kommandantin', length: 3, code: '524', clues: ['spindzettel', 'besatzung', 'kojenplan'], style: 'station',
      solve: [['give', 'zylinder'], ['sound', 'unlock'], ['say', 'Der Spind öffnet sich. Unten steht ein Hydraulikzylinder – damit ließe sich die verzogene Tür aufdrücken, wenn er nur einen Griff hätte.']] },
  },
  combos: [{ a: 'griff', b: 'zylinder', do: [['take', 'griff'], ['take', 'zylinder'], ['give', 'heber'], ['sound', 'mech'], ['say', 'Der Griff passt in den Zylinder – ein Hydraulikheber!']] }],
  objects: [
    { id: 'tuer', name: 'Verzogene Tür', prop: 'door', at: { wall: 0, x: 1.3 }, p: { style: 'metal', w: 1.2, open: 'raus' }, rules: [
      { use: 'heber', if: 'pumpe_an', do: [['take', 'heber'], ...EXIT_FX('Du setzt den Heber in den Spalt und pumpst. Knirschend gibt der Rahmen nach – die Tür ist frei!', 'mech')] },
      { use: 'heber', do: [['say', 'Lieber nicht! Die Anzeige sagt: Dahinter steht Wasser. Erst abpumpen.']] },
      { if: 'pumpe_an', do: [['say', 'Das Wasser ist abgepumpt. Aber die Tür ist verzogen und klemmt – mit bloßen Händen keine Chance.']] },
      { do: [['view', 'druckanzeige'], ['say', 'Die Tür klemmt im verzogenen Rahmen. Und die Anzeige daneben blinkt rot.']] },
    ] },
    { prop: 'beacon', at: { wall: 0, x: 2.2, y: 2.1, z: 0.02 }, p: { on: '!pumpe_an' } },
    { id: 'pumpe', name: 'Lenzpumpe', prop: 'pump', at: { wall: 0, x: -0.6, z: 0.25 }, p: { color: '#3a6a8a', lever: 'pumpe_an' }, rules: [
      { use: 'pumpenhebel', do: [['take', 'pumpenhebel'], ['set', 'pumpe_an'], ['sound', 'power'], ['say', 'Du steckst den Hebel ein und legst ihn um. Die Pumpe brummt los, die rote Anzeige an der Tür erlischt – der Korridor ist leer gepumpt.']] },
      { if: 'pumpe_an', do: [['say', 'Die Pumpe brummt.']] },
      { do: [['say', 'Eine Lenzpumpe. Der Schalthebel fehlt.']] },
    ] },
    search('matratze', 'Koje 1 und 2', 'bunk', { wall: 1, x: 0.2, z: 0.05 }, 'griff', 'Unter der unteren Matratze steckt ein roter Stahlgriff.', 'Nichts mehr unter den Matratzen.', { nums: [1, 2] }),
    { prop: 'bunk', at: { wall: 3, x: 0.6, z: 0.05 }, p: { nums: [5, 6] } },
    looker('kojenplan', 'Kojenbelegung', 'paper', { wall: 3, x: -1.5, y: 1.4, z: 0.01 }, 'kojenplan', { w: 0.6, h: 0.35, svg: kojenplan }),
    pickup('liste', 'Besatzungsliste', 'paper', { wall: 2, x: 0.7, y: 1.4, z: 0.08 }, 'besatzung', 'Du nimmst die Besatzungsliste von der Pinnwand.', { w: 0.36, h: 0.3, svg: besatzung }),
    { prop: 'pinboard', at: { wall: 2, x: 0.7, y: 1.1 } },
    locked('spind', 'Spind der Kommandantin', 'locker2', { wall: 2, x: -1.0, z: 0.05 }, 'spind', 'Nur Uniformen.', {}, { preView: 'spindzettel' }),
    search('waeschesack', 'Wäschesack', 'cushions', { wall: 2, x: 2.0, y: 0.5, z: 0.35 }, 'pumpenhebel', 'Zwischen Socken und Pullis: ein gelber Hebel mit der Aufschrift „LENZ“.', 'Nur noch Wäsche.', { colors: ['#4a6a8a'], n: 1 }),
    { prop: 'crate', at: { wall: 2, x: 2.0, z: 0.35 }, p: { s: 0.5, color: '#5a6a72' } },
    { prop: 'mug', at: { wall: 1, x: 1.9, y: 0.6, z: 0.25 } },
    { prop: 'nightstand', at: { wall: 1, x: 1.9, z: 0.2 } },
    { prop: 'seawindow', at: { wall: 1, x: -1.9 }, p: { r: 0.4, y: 1.5 } },
    { prop: 'tubelight', at: { ceiling: true, x: -1.8, z: 0 }, p: { w: 1.0 } },
  ],
  hints: [
    hint('seen:spindzettel', 'Der Spind der Kommandantin hat einen Zettel.', 'Er verrät, wie sich der Code zusammensetzt.', 'Klicke auf den Spind der Kommandantin und lies den Zettel.'),
    hint('has:besatzung', 'Wer hat welchen Beruf?', 'An der Pinnwand hängt die Besatzungsliste.', 'Klicke auf die Liste an der Pinnwand.'),
    hint('ok:spind', 'Beruf → Name (Besatzungsliste) → Kojennummer (Kojenbelegung).', 'Ozeanologin: Mia, Ärztin: Sofia, Ingenieur: Yusuf.', 'Mia 5, Sofia 2, Yusuf 4 → 524.'),
    hint('pumpe_an', 'Hinter der Tür steht Wasser. Die Lenzpumpe braucht einen Hebel.', 'Wer räumt schon seine Wäsche auf?', 'Der Hebel liegt im Wäschesack. Benutze ihn an der Pumpe.'),
    hint('has:heber|raus', 'Der Zylinder allein hilft nicht. Er braucht einen Griff.', 'Schau unter die Matratzen von Koje 1 und 2.', 'Kombiniere Griff und Zylinder.'),
    hint('raus', 'Mit dem Heber bekommst du die verzogene Tür auf.', 'Aber erst, wenn das Wasser weg ist.', 'Benutze den Hydraulikheber an der Tür.'),
  ],
  solution: [['click', 'spind'], ['click', 'liste'], ['inspect', 'besatzung'], ['click', 'kojenplan'], ['click', 'spind'], ['code', 'spind', '524'], ['click', 'matratze'], ['combine', 'griff', 'zylinder'], ['click', 'waeschesack'], ['use', 'pumpenhebel', 'pumpe'], ['use', 'heber', 'tuer']],
};

// ===========================================================================
// Raum 4: Der Maschinenraum
// ===========================================================================
const handbuch = typed(['REAKTOR-NEUSTART – vier Schritte', '', '1. Kühlmittel unter der Hälfte?', '      ja   → PUMPE', '      nein → VENTIL', '', '2. Warnleuchte am Reaktor rot?', '      ja   → FILTER', '      nein → SPÜLEN', '', '3. Das Gerät aus Schritt 1,', '   das du NICHT gewählt hast.', '', '4. ZÜNDUNG'], { w: 640, size: 26 });
const kuehlmittel = svg(500, 640, `<rect width="500" height="640" fill="#1a2228"/><text x="250" y="60" font-family="${F.mono}" font-size="30" text-anchor="middle" fill="#cde">KÜHLMITTEL</text>
  <rect x="170" y="90" width="160" height="480" rx="20" fill="#0a1014" stroke="#8a9aa4" stroke-width="6"/><rect x="178" y="${90 + 480 * 0.7}" width="144" height="${480 * 0.3 - 8}" rx="14" fill="#30c0ff" opacity="0.85"/>
  ${[0, 25, 50, 75, 100].map((v) => `<line x1="330" y1="${570 - v * 4.8}" x2="360" y2="${570 - v * 4.8}" stroke="#cde" stroke-width="3"/><text x="370" y="${578 - v * 4.8}" font-family="${F.mono}" font-size="24" fill="#cde">${v} %</text>`).join('')}`);
const BTN = [['PUMPE', '#2a8ad0'], ['VENTIL', '#3ab060'], ['FILTER', '#d0a020'], ['SPUELEN', '#20b0b0'], ['ZUENDUNG', '#d03020'], ['NOTAUS', '#6a6a6a']];

const maschinen = {
  id: 'c6r4',
  title: 'Der Maschinenraum',
  intro: 'Der Reaktor ist abgeschaltet, nur die Notbeleuchtung glimmt. Ohne Strom öffnet sich keine Tür mehr.',
  auftrag: 'Ohne Strom öffnet sich keine Tür. Bring den Reaktor wieder in Gang – die Konsole bleibt dunkel, solange im Sicherungskasten etwas fehlt.',
  outro: 'Die Lichter der Station flackern wieder auf. Ein Schild weist den Weg: „Rettungskapsel →“.',
  env: DEEP_ENV({ size: [6.4, 6.0, 3.0], ambient: 0.14, lights: [{ pos: [0, 2.5, 0], color: '#ffb080', intensity: 2.6, dist: 9, shadow: true }, { pos: [0, 2.5, 0], color: '#d0f0ff', intensity: 3, dist: 10, when: 'ok:reaktor' }] }),
  items: {
    greifer: { name: 'Greifzange', icon: 'greifer', desc: 'Eine lange Greifzange.' },
    sicherung: { name: 'Sicherung', icon: 'sicherung', desc: 'Eine große Keramiksicherung, 63 A.' },
  },
  views: { handbuch: { title: 'Handbuch', svg: handbuch }, kuehlmittel: { title: 'Kühlmittelanzeige', svg: kuehlmittel } },
  locks: {
    reaktor: {
      type: 'sequence', mode: 'buttons', title: 'Reaktor – Startfolge', length: 4,
      buttons: BTN.map(([id, color]) => ({ id, label: id.replace('UE', 'Ü'), color })),
      code: ['PUMPE', 'FILTER', 'VENTIL', 'ZUENDUNG'], clues: ['handbuch', 'kuehlmittel'],
      solve: [['sound', 'power'], ['say', 'Ein tiefes Brummen. Die Lichter flackern auf – der Reaktor läuft! Irgendwo öffnet sich zischend eine Tür.']],
    },
  },
  objects: [
    { id: 'tuer', name: 'Tür zur Rettungsbucht', prop: 'door', at: { wall: 0, x: -1.6 }, p: { style: 'metal', w: 1.2, open: 'raus' }, rules: [
      { if: 'ok:reaktor', do: EXIT_FX('Die Tür gleitet auf. Ein Schild: „Rettungskapsel →“', 'hiss') },
      { do: [['say', 'Die Tür reagiert nicht. Ohne Strom bleibt sie zu.']] },
    ] },
    { id: 'reaktor', name: 'Reaktorkonsole', prop: 'console', at: { wall: 0, x: 0.9, z: 0.35 }, p: { w: 1.8 }, rules: [
      { if: 'ok:reaktor', do: [['say', 'Der Reaktor läuft stabil.']] },
      { if: '!sicherung_drin', do: [['say', 'Die Konsole bleibt dunkel. Der Sicherungskasten meldet: Hauptsicherung fehlt.']] },
      { do: [['lock', 'reaktor']] },
    ] },
    { id: 'warnleuchte', name: 'Warnleuchte', prop: 'beacon', at: { wall: 0, x: 0.9, y: 1.9, z: 0.02 }, p: { color: '#ff2a20', on: '!ok:reaktor' }, rules: [{ do: [['say', 'Die Warnleuchte über dem Reaktor blinkt rot.']] }] },
    { prop: 'generator', at: { wall: 1, x: 0.4, z: 0.4 }, p: { on: 'ok:reaktor' } },
    looker('kuehlmittel', 'Kühlmittelanzeige', 'paper', { wall: 1, x: -1.6, y: 1.3, z: 0.02 }, 'kuehlmittel', { w: 0.4, h: 0.5, svg: kuehlmittel }),
    { id: 'sicherungskasten', name: 'Sicherungskasten', prop: 'fusebox', at: { wall: 2, x: 1.4, y: 1.0 }, p: { on: 'sicherung_drin' }, rules: [
      { use: 'sicherung', do: [['take', 'sicherung'], ['set', 'sicherung_drin'], ['sound', 'click'], ['say', 'Die Sicherung rastet ein. Ein Lämpchen springt auf Grün – die Reaktorkonsole hat wieder Strom.']] },
      { if: 'sicherung_drin', do: [['say', 'Alle Sicherungen sitzen.']] },
      { do: [['say', 'Ein Steckplatz ist leer: HAUPTSICHERUNG 63 A.']] },
    ] },
    { id: 'becken', name: 'Kühlwasserbecken', prop: 'aquarium', at: { wall: 2, x: -0.8, z: 0.05 }, p: { w: 1.4, h: 0.8, d: 0.5, y: 0.5, n: 0, colors: [] }, rules: [
      { use: 'greifer', if: '!found_becken', do: [['set', 'found_becken'], ['give', 'sicherung'], ['sound', 'pickup'], ['say', 'Mit der Greifzange fischst du die Sicherung aus dem trüben Wasser.']] },
      { if: '!found_becken', do: [['say', 'Am Grund des Beckens liegt eine Sicherung. Das Wasser ist eiskalt und viel zu tief für deinen Arm.']] },
      { do: [['say', 'Nur trübes Wasser.']] },
    ] },
    pickup('greifer', 'Greifzange', 'box', { wall: 3, x: 0.8, y: 1.5, z: 0.04 }, 'greifer', 'Du nimmst die lange Greifzange von der Werkzeugwand.', { w: 0.9, h: 0.06, d: 0.06, color: '#8a9098' }),
    { prop: 'toolwall', at: { wall: 3, x: 0.8, y: 0.9 } },
    { prop: 'workbench', at: { wall: 3, x: -1.2, z: 0.05 } },
    looker('handbuch', 'Handbuch', 'book', { wall: 3, x: -1.2, y: 0.9, z: 0.35 }, 'handbuch', { color: '#8a2a1a' }),
    { prop: 'pipes', at: { wall: 1, x: 0, y: 2.6 }, p: { len: 5.6 } },
    { prop: 'pipes', at: { wall: 2, x: 2.8, y: 0.1 }, p: { len: 2.8, vertical: true } },
    { prop: 'valvepanel', at: { wall: 1, x: 2.2, y: 0.8 } },
    { prop: 'steam', at: { wall: 1, x: 2.2, y: 1.6, z: 0.3 } },
    { prop: 'hazard', at: { wall: 0, x: -0.4, y: 1.6 } },
  ],
  hints: [
    hint('seen:handbuch', 'Wie startet man so einen Reaktor? Es muss eine Anleitung geben.', 'Auf der Werkbank liegt ein Handbuch.', 'Klicke auf das Handbuch.'),
    hint('has:greifer|sicherung_drin', 'Die Konsole braucht Strom. Wo ist die Hauptsicherung?', 'Sie liegt am Grund des Kühlwasserbeckens. Du brauchst etwas Langes.', 'Nimm die Greifzange von der Werkzeugwand.'),
    hint('has:sicherung|sicherung_drin', 'Hol die Sicherung aus dem Becken.', 'Mit der Greifzange.', 'Benutze die Greifzange am Kühlwasserbecken.'),
    hint('sicherung_drin', 'Die Sicherung gehört in den Sicherungskasten.', 'Er hängt an der Wand.', 'Benutze die Sicherung am Sicherungskasten.'),
    hint('ok:reaktor', 'Folge dem Handbuch Schritt für Schritt.', 'Die Kühlmittelanzeige steht bei 30 %, die Warnleuchte blinkt rot.', 'PUMPE – FILTER – VENTIL – ZÜNDUNG.'),
    hint('raus', 'Der Strom ist da.', 'Die Tür lässt sich jetzt öffnen.', 'Klicke auf die Tür.'),
  ],
  solution: [['click', 'handbuch'], ['click', 'kuehlmittel'], ['click', 'warnleuchte'], ['click', 'greifer'], ['use', 'greifer', 'becken'], ['use', 'sicherung', 'sicherungskasten'], ['click', 'reaktor'], ['code', 'reaktor', ['PUMPE', 'FILTER', 'VENTIL', 'ZUENDUNG']], ['click', 'tuer']],
};

// ===========================================================================
// Raum 5: Die Rettungsbucht
// ===========================================================================
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
const morseGlyph = (code, x, y, s = 1, c = '#1a1a1a') => {
  let g = '';
  let cx = x;
  for (const ch of code) {
    if (ch === '.') {
      g += `<circle cx="${cx + 6 * s}" cy="${y}" r="${6 * s}" fill="${c}"/>`;
      cx += 22 * s;
    } else {
      g += `<rect x="${cx}" y="${y - 5 * s}" width="${28 * s}" height="${10 * s}" rx="${4 * s}" fill="${c}"/>`;
      cx += 38 * s;
    }
  }
  return g;
};
const morsetafel = svg(900, 620, `<rect width="900" height="620" fill="#f0ece0"/><text x="450" y="54" font-family="${F.sans}" font-size="32" font-weight="700" text-anchor="middle" fill="#1a1a1a">MORSEALPHABET</text>
  ${Object.entries(MORSE).map(([l, m], i) => {
    const x = 40 + Math.floor(i / 9) * 290;
    const y = 110 + (i % 9) * 56;
    return `<text x="${x}" y="${y + 10}" font-family="${F.sans}" font-size="30" font-weight="700" fill="#1a1a1a">${l}</text>${morseGlyph(m, x + 44, y, 0.8)}`;
  }).join('')}`);
const funkstreifen = svg(1000, 260, `<rect width="1000" height="260" fill="#f4f0e0"/><path d="M0 20 H1000 M0 240 H1000" stroke="#b8a888" stroke-width="2"/>
  <text x="30" y="60" font-family="${F.mono}" font-size="22" fill="#555">FUNK – OBERFLÄCHE – 04:12 – KAPSEL-STARTWORT:</text>
  ${(() => { let x = 40; return 'PERLE'.split('').map((l) => { const g = morseGlyph(MORSE[l], x, 150, 1.3, '#1a1a1a'); x += MORSE[l].length * 44 + 70; return g; }).join(''); })()}`);
const sonar = screen(760, 760, (() => {
  let g = '';
  for (let r = 1; r <= 5; r++) g += `<circle cx="380" cy="380" r="${r * 62}" fill="none" stroke="#1a8a5a" stroke-width="2"/><text x="${380 + r * 62 - 4}" y="374" font-family="${F.mono}" font-size="18" fill="#2ad08a" text-anchor="end">${r} km</text>`;
  for (let a = 0; a < 360; a += 30) {
    const rad = ((a - 90) * Math.PI) / 180;
    g += `<line x1="380" y1="380" x2="${380 + Math.cos(rad) * 320}" y2="${380 + Math.sin(rad) * 320}" stroke="#0a5a3a" stroke-width="1.5"/><text x="${380 + Math.cos(rad) * 345}" y="${388 + Math.sin(rad) * 345}" font-family="${F.mono}" font-size="20" text-anchor="middle" fill="#2ad08a">${String(a).padStart(3, '0')}°</text>`;
  }
  const rad = ((270 - 90) * Math.PI) / 180;
  const bx = 380 + Math.cos(rad) * 4 * 62;
  const by = 380 + Math.sin(rad) * 4 * 62;
  g += `<circle cx="${bx}" cy="${by}" r="12" fill="#8affc0"/><circle cx="${bx}" cy="${by}" r="26" fill="none" stroke="#8affc0" stroke-width="2"/><text x="${bx}" y="${by - 36}" font-family="${F.mono}" font-size="20" text-anchor="middle" fill="#8affc0">MS POSEIDON</text>`;
  g += `<circle cx="380" cy="380" r="8" fill="#ffd060"/><text x="40" y="56" font-family="${F.mono}" font-size="18" fill="#2ad08a">SONAR – PEILUNG IN GRAD</text>`;
  return g;
})(), '#021a10');
const tresorzettel = note(['Tresor (Startschlüssel der Kapsel):', '', 'Peilung des Mutterschiffs (3 Ziffern),', 'dahinter seine Entfernung in km.', '', 'Startwort kommt per Funk.'], { w: 600, size: 28, kind: 'white' });

const bucht = {
  id: 'c6r5',
  title: 'Die Rettungsbucht',
  intro: 'Eine Rettungskapsel hängt in ihrer Startröhre, bereit für den Aufstieg. Die anderen Kapseln sind fort – die Crew ist schon oben.',
  auftrag: 'Die letzte Rettungskapsel wartet in ihrer Startröhre. Sie braucht einen Startschlüssel aus dem Tresor und ein Startwort, das per Funk kommt.',
  outro: 'Die Kapsel löst sich aus der Röhre und steigt auf, Meter um Meter, dem Licht entgegen.',
  env: DEEP_ENV({ size: [6.2, 6.0, 3.0], ambient: 0.2, lights: [{ pos: [0, 2.6, -0.4], color: '#c8e8ff', intensity: 3.2, dist: 10, shadow: true }, { pos: [2.2, 1.4, 1.8], color: '#40ff90', intensity: 0.8, dist: 4 }] }),
  items: { startschluessel: { name: 'Startschlüssel', icon: 'startschluessel', desc: 'Der Startschlüssel der Rettungskapsel.' } },
  views: { morsetafel: { title: 'Morsetafel', svg: morsetafel }, funkstreifen: { title: 'Funkstreifen', svg: funkstreifen }, sonar: { title: 'Sonar', svg: sonar }, tresorzettel: { title: 'Zettel am Tresor', svg: tresorzettel } },
  locks: {
    tresor: { type: 'keypad', title: 'Tresor', length: 4, code: '2704', clues: ['tresorzettel', 'sonar'], style: 'station',
      solve: [['give', 'startschluessel'], ['sound', 'unlock'], ['say', 'Der Tresor springt auf. Darin: ein gelber Startschlüssel für die Rettungskapsel.']] },
    kapsel: { type: 'text', title: 'Rettungskapsel – Startwort', length: 5, code: 'PERLE', clues: ['funkstreifen', 'morsetafel'], style: 'terminal',
      solve: gateStep('schluessel_drin', 'STARTWORT AKZEPTIERT. BITTE STARTSCHLÜSSEL EINSTECKEN.', 'Du kletterst in die Kapsel. Die Luke schließt sich, ein Ruck – und du steigst auf, dem Licht entgegen.', 'power') },
  },
  objects: [
    gate({ id: 'kapsel', name: 'Rettungskapsel', prop: 'cryopod', at: { wall: 0, x: 0, z: 0.4 }, p: { color: '#e08020' }, lock: 'kapsel', item: 'startschluessel', flag: 'schluessel_drin',
      useMsg: 'Der Startschlüssel dreht sich. Das Terminal fragt nach dem Startwort.', needItemMsg: 'Das Startwort ist angenommen. Jetzt fehlt nur noch der Startschlüssel.', exitMsg: 'Du kletterst in die Kapsel. Die Luke schließt sich, ein Ruck – und du steigst auf, dem Licht entgegen.', sound: 'power' }),
    { prop: 'seawindow', at: { wall: 0, x: -2.0 }, p: { r: 0.5, y: 1.6 } },
    { prop: 'seawindow', at: { wall: 0, x: 2.0 }, p: { r: 0.5, y: 1.6 } },
    { id: 'funk', name: 'Funkgerät', prop: 'radio', at: { wall: 1, x: 0.8, y: 0.8, z: 0.3 }, p: { on: true }, rules: [{ do: [['sound', 'morse'], ['view', 'funkstreifen'], ['say', 'Das Funkgerät piept – ein Papierstreifen kommt heraus.']] }] },
    { prop: 'desk', at: { wall: 1, x: 0.6, z: 0.05 }, p: { w: 1.6, d: 0.7, metal: true } },
    looker('morsetafel', 'Morsetafel', 'paper', { wall: 1, x: -1.2, y: 1.4, z: 0.01 }, 'morsetafel', { w: 0.7, h: 0.48, svg: morsetafel }),
    { id: 'sonar', name: 'Sonarbildschirm', prop: 'computer', at: { wall: 2, x: 0.9, y: 0.8, z: 0.3 }, p: { art: 'sonar' }, rules: [{ do: [['view', 'sonar']] }] },
    { prop: 'desk', at: { wall: 2, x: 0.9, z: 0.05 }, p: { w: 1.3, d: 0.65, metal: true } },
    locked('tresor', 'Tresor', 'safe', { wall: 2, x: -1.3, y: 0.0, z: 0.25 }, 'tresor', 'Der Tresor ist leer.', { open: 'ok:tresor' }, { preView: 'tresorzettel' }),
    { prop: 'hazard', at: { wall: 3, x: 0.0, y: 1.6 } },
    { prop: 'pipes', at: { wall: 3, x: 0, y: 2.5 }, p: { len: 5.4, color: '#3a6a7a' } },
    { prop: 'locker2', at: { wall: 3, x: -1.6, z: 0.05 } },
    { prop: 'divehelmet', at: { wall: 3, x: 1.2, y: 0.0, z: 0.35 } },
    { prop: 'beacon', at: { wall: 0, x: 0, y: 2.6, z: 0.02 }, p: { color: '#40ff60', on: 'ok:kapsel' } },
    { prop: 'bubbles', at: { wall: 0, x: -2.0, y: 0.8, z: 0.3 } },
    { prop: 'jellyfish', at: { wall: 0, x: 2.0, y: 1.6, z: 0.1 }, p: { n: 1, color: '#80e0ff' } },
  ],
  hints: [
    hint('seen:tresorzettel', 'Der Startschlüssel liegt im Tresor.', 'Am Tresor klebt ein Zettel.', 'Klicke auf den Tresor.'),
    hint('ok:tresor', 'Wo ist das Mutterschiff?', 'Der Sonarbildschirm zeigt die MS Poseidon.', 'Peilung 270°, Entfernung 4 km → 2704.'),
    hint('seen:funkstreifen', 'Das Startwort kommt per Funk.', 'Das Funkgerät auf dem Tisch hat eine Nachricht für dich.', 'Klicke auf das Funkgerät und lies den Papierstreifen.'),
    hint('ok:kapsel', 'Übersetze die Morsezeichen.', 'Die Morsetafel hängt an der Wand.', 'Das Startwort lautet PERLE.'),
    hint('schluessel_drin', 'Der Startschlüssel gehört in die Kapsel.', 'Benutze ihn an der Rettungskapsel.', 'Wähle den Startschlüssel und klicke auf die Kapsel.'),
  ],
  solution: [['click', 'tresor'], ['click', 'sonar'], ['click', 'tresor'], ['code', 'tresor', '2704'], ['click', 'funk'], ['click', 'morsetafel'], ['click', 'kapsel'], ['code', 'kapsel', 'PERLE'], ['use', 'startschluessel', 'kapsel']],
};

export default {
  id: 'c6',
  title: 'Tiefseestation Abyssos',
  subtitle: 'Kapitel VI',
  theme: 'deep',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dp1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a3a5a"/><stop offset="1" stop-color="#010810"/></linearGradient></defs><rect width="400" height="170" fill="url(#dp1)"/>
    ${Array.from({ length: 6 }, (_, i) => `<path d="M${40 + i * 70} 0 L${60 + i * 70} 0 L${110 + i * 70} 170 L${80 + i * 70} 170 Z" fill="#8ae0ff" opacity="0.05"/>`).join('')}
    <path d="M120 120 H280 V150 H120 Z M150 120 V100 H250 V120" fill="#2a3a44"/>${[150, 190, 230].map((x) => `<circle cx="${x}" cy="135" r="8" fill="#ffd060"/>`).join('')}
    <path d="M0 155 Q100 145 200 158 T400 152 V170 H0 Z" fill="#020608"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 53) % 400}" cy="${30 + (i * 29) % 100}" r="${1 + (i % 3)}" fill="#bfefff" opacity="0.4"/>`).join('')}
    <g transform="translate(320 60)"><path d="M-14 0 Q0 -18 14 0 Z" fill="#ff7aa0" opacity="0.8"/>${[-8, 0, 8].map((x) => `<path d="M${x} 0 Q${x - 4} 12 ${x} 24" stroke="#ff9ab0" stroke-width="1.5" fill="none"/>`).join('')}</g></svg>`,
  prolog: [
    'Die Tiefseestation Abyssos liegt 2870 Meter unter dem Meeresspiegel.',
    'Du bist zu Gast auf der Station, um die leuchtenden Tiere der Tiefe zu filmen. Kaum hat dein Mini-U-Boot angedockt, erschüttert ein Seebeben die Station.',
    'Über Funk hörst du nur noch Rauschen und ein letztes „… alle in die Kapseln …“.',
    'Eine Rettungskapsel ist noch übrig. Du musst sie erreichen – doch schon die Innenluke der Andockschleuse rührt sich nicht.',
  ],
  epilog: 'Nach einer Stunde Aufstieg wird das Wasser vor dem Bullauge erst blau, dann türkis, dann hell. Die Kapsel bricht durch die Wellen. Am Horizont dreht die MS Poseidon bei – und an der Reling winkt die ganze Crew der Abyssos.',
  rooms: [schleuse, labor, quartiere, maschinen, bucht],
};
