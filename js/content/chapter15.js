// Kapitel XV – Museum bei Nacht
import { F, svg, text, esc, I } from './art.js';
import { addIcons, ico, pickup, search, looker, locked, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const INK = '#1a1a22';
const MUSEUM_ENV = (extra = {}) => ({
  size: [6.6, 6.6, 3.8],
  wall: { type: 'panels', base: '#4a4440' },
  floor: { type: 'parquet', base: '#5a3a20' },
  ceiling: { type: 'plaster', base: '#8a847a' },
  fog: '#0a0a0c',
  ambient: 0.2,
  exposure: 1.05,
  particles: 'dust',
  trim: '#c9a23a',
  ...extra,
});
const karte = (w, h, inner, bg = '#f4f0e6') => svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="#b0a890" stroke-width="2"/>${inner}`);
const head = (w, t, y = 62, size = 32) => `<text x="${w / 2}" y="${y}" font-family="${F.title}" font-size="${size}" text-anchor="middle" fill="${INK}">${esc(t)}</text>`;
const lines = (arr, x, y, size = 26, o = {}) => text(arr.map(esc), { x, y, size, font: o.font || F.serif, color: o.color || INK, anchor: o.anchor || 'start', lh: o.lh || 1.32 });

addIcons({
  marke: I(`<rect x="16" y="10" width="32" height="44" rx="4" fill="#c9a23a" stroke="#6a5010" stroke-width="2"/><circle cx="32" cy="18" r="3" fill="#1a1a1a"/><text x="32" y="44" font-family="${F.title}" font-size="18" font-weight="700" text-anchor="middle" fill="#2a1a08">23</text>`),
  keycard: ico.card('#2a5ab0'),
  skarabaeus: I(`<ellipse cx="32" cy="36" rx="16" ry="20" fill="#2a8a6a" stroke="#0a3a2a" stroke-width="2"/><path d="M32 16 V56 M16 30 H48" stroke="#0a3a2a" stroke-width="2"/><circle cx="32" cy="14" r="7" fill="#2a8a6a" stroke="#0a3a2a" stroke-width="2"/>`),
  uvlampe: ico.tool('lamp'),
  museumskey: ico.key('#c9a23a', 'round'),
  sicherung: ico.tool('fuse'),
  burgschluessel: ico.key('#6a6a74', 'square'),
  ...Object.fromEntries([150, 300, 350, 550, 750].map((n) => ['gew' + n, I(`<path d="M18 52 L22 24 H42 L46 52 Z" fill="#a8843a" stroke="#5a4010" stroke-width="2"/><rect x="26" y="14" width="12" height="10" rx="3" fill="none" stroke="#5a4010" stroke-width="3"/><text x="32" y="46" font-family="${F.serif}" font-size="12" font-weight="700" text-anchor="middle" fill="#2a1a08">${n} g</text>`)])),
});

// ===========================================================================
// Raum 1: Die Eingangshalle
// ===========================================================================
const EXPONATE = [
  ['204', 'Ammonit', 'ca. 190 Millionen Jahre alt'],
  ['311', 'Tyrannosaurus rex', 'ca. 67 Millionen Jahre alt'],
  ['417', 'Meteorit von Treysa', 'ca. 4,6 Milliarden Jahre alt'],
  ['128', 'Mammutstoßzahn', 'ca. 40 000 Jahre alt'],
  ['562', 'Trilobit', 'ca. 500 Millionen Jahre alt'],
];
const ALT = '417';
const schildEx = ([nr, name, alter]) => karte(560, 300, `<text x="40" y="70" font-family="${F.mono}" font-size="26" fill="#8a2a1a">Exponat Nr. ${nr}</text><text x="40" y="140" font-family="${F.title}" font-size="40" fill="${INK}">${esc(name)}</text><text x="40" y="200" font-family="${F.serif}" font-size="28" font-style="italic" fill="#4a4a52">${esc(alter)}</text>`);
const ALARM = '1406';
const sommerNotiz = karte(520, 380, lines(['Notiz an mich (Sommer):', '', 'Schublade der Infotheke =', 'Nummer des ältesten Stücks', 'hier im Foyer.', '', 'Alarm Ostflügel = Geburtstag vom', 'Chef (TTMM). Nicht vergessen!!'], 40, 60, 26, { font: F.hand }), '#fff8a0');
const geburtstage = karte(640, 440, `${head(640, 'Geburtstage im Team')}${lines(['Kuratorin Lind ........ 28. Juli', 'Hausmeister Kowalski ... 15. Oktober', 'Direktor Hahn (Chef) .... 14. Juni', 'Restaurator Berger ...... 2. März', 'Wachmann Sommer ......... 9. Dezember'], 50, 140, 26)}`);

const foyer = {
  id: 'c15r1',
  title: 'Die Eingangshalle',
  intro: 'Du bist auf einer Bank eingenickt – und jetzt ist das Museum dunkel und leer. Notbeleuchtung, das Ticken der Uhr, über dir ein riesiges Dinosaurierskelett. Der Haupteingang ist verriegelt, nur die Tür zum Ostflügel hat ein Kartenlesegerät.',
  auftrag: 'Raus aus der Eingangshalle – der Weg führt durch den Ostflügel. Dafür brauchst du eine Schlüsselkarte und den Alarmcode. Auf der Infotheke klebt eine Notiz des Wachdienstes.',
  outro: 'Die Tür gleitet hinter dir zu. Im Ostflügel ist es warm und still, und im Schein der Notbeleuchtung glänzt Gold: die Ägyptische Abteilung.',
  env: MUSEUM_ENV({ size: [7.4, 7.4, 4.4], wall: { type: 'panels', base: '#5a544c' }, floor: { type: 'tiles', base: '#c8c0b0' }, lights: [{ pos: [0, 4.0, 0], color: '#c0c8e0', intensity: 2.0, dist: 12, shadow: true }, { pos: [2.0, 3.0, 0], color: '#ffe0b0', intensity: 1.4, dist: 6 }] }),
  items: { marke: { name: 'Garderobenmarke', icon: 'marke', desc: 'Messingmarke Nr. 23.' }, keycard: { name: 'Schlüsselkarte', icon: 'keycard', desc: 'Wachdienst – Sommer.' } },
  views: { ...Object.fromEntries(EXPONATE.map((e) => ['ex' + e[0], { title: `Exponat ${e[0]}`, svg: schildEx(e) }])), notiz: { title: 'Haftnotiz', svg: sommerNotiz }, geburtstage: { title: 'Geburtstagsliste', svg: geburtstage } },
  locks: {
    theke: { type: 'keypad', title: 'Schublade der Infotheke', length: 3, code: ALT, clues: ['notiz', ...EXPONATE.map((e) => 'ex' + e[0])],
      solve: [['give', 'marke'], ['sound', 'unlock'], ['say', 'Die Schublade springt auf. Darin: Kaugummis, ein Kugelschreiber – und eine Garderobenmarke mit der Nummer 23.']] },
    alarm: { type: 'keypad', title: 'Alarmanlage Ostflügel', length: 4, code: ALARM, clues: ['notiz', 'geburtstage'], style: 'station',
      solve: gateSolve('karte_drin', 'Piep. Die Alarmanlage des Ostflügels ist aus – Direktor Hahn hätte sich ruhig einen sichereren Code ausdenken können.', 'Die Tür zum Ostflügel gleitet auf. Dahinter: Sand, Gold und Hieroglyphen.') },
  },
  objects: [
    gate({ id: 'osttuer', name: 'Tür zum Ostflügel', prop: 'door', at: { wall: 0, x: 1.4 }, p: { style: 'metal', color: '#4a4a52', deco: 'card' }, lock: 'alarm', item: 'keycard', flag: 'karte_drin',
      useMsg: 'Das Lesegerät blinkt grün. Jetzt noch die Alarmanlage.', needItemMsg: 'Alarm aus – aber das Kartenlesegerät leuchtet noch rot.', exitMsg: 'Die Tür zum Ostflügel gleitet auf. Dahinter: Sand, Gold und Hieroglyphen.' }),
    { prop: 'door', at: { wall: 0, x: -1.4 }, p: { style: 'wood', color: '#3a2a1a', w: 1.6, h: 2.8 } },
    looker('ex204', 'Ammonit', 'pedestal', { wall: 0, x: -3.0, z: 0.5 }, 'ex204', { h: 1.0, on: { prop: 'rock', p: { r: 0.18, color: '#8a6a4a', flat: 0.4 } } }),
    { prop: 'dino', at: { wall: 1, x: 0, z: 1.6 }, p: { s: 0.95 } },
    looker('ex311', 'Schild am Skelett', 'paper', { wall: 1, x: -2.6, y: 1.0, z: 0.02 }, 'ex311', { w: 0.56, h: 0.3, svg: schildEx(EXPONATE[1]) }),
    locked('theke', 'Infotheke', 'desk', { wall: 2, x: 0, z: 0.4 }, 'theke', 'Kaugummis und Kugelschreiber.', { w: 1.8, color: '#3a3a42', lockDrawer: true }),
    looker('notiz', 'Haftnotiz', 'paper', { wall: 2, x: -0.4, y: 0.77, z: 0.7 }, 'notiz', { flat: true, w: 0.14, h: 0.12, svg: sommerNotiz }),
    looker('geburtstage', 'Liste an der Wand', 'paper', { wall: 2, x: -1.3, y: 1.4, z: 0.02 }, 'geburtstage', { w: 0.5, h: 0.34, svg: geburtstage }),
    looker('ex562', 'Trilobit', 'pedestal', { wall: 2, x: 2.6, z: 0.5 }, 'ex562', { h: 1.0, on: { prop: 'rock', p: { r: 0.12, color: '#5a5048', flat: 0.3 } } }),
    { id: 'garderobe', name: 'Garderobe', prop: 'coatrack', at: { wall: 3, x: -1.0, z: 0.3 }, rules: [
      { use: 'marke', do: [['take', 'marke'], ['give', 'keycard'], ['sound', 'pickup'], ['say', 'Am Haken Nr. 23 hängt eine Wachdienstjacke. In der Tasche: eine Schlüsselkarte!']] },
      { if: '!has:keycard&!karte_drin', do: [['say', 'Lauter nummerierte Haken. An einem hängt eine Uniformjacke – aber ohne Marke darfst du sicher nicht …']] },
      { do: [['say', 'Leere Haken.']] },
    ] },
    looker('ex417', 'Meteorit', 'pedestal', { wall: 3, x: 1.4, z: 0.5 }, 'ex417', { h: 1.0, on: { prop: 'rock', p: { r: 0.2, color: '#3a3430' } } }),
    looker('ex128', 'Mammutstoßzahn', 'pedestal', { wall: 3, x: 2.8, z: 0.5 }, 'ex128', { h: 0.9, on: { prop: 'drinkinghorn', p: { color: '#e8e0c8' }, s: 2.2 } }),
    { prop: 'bench', at: { wall: 3, x: -2.6, z: 0.4 } },
    { prop: 'stanchion', at: { wall: 1, x: 0, z: 0.4 }, p: { w: 4.0 } },
  ],
  hints: [
    hint('ok:theke', 'Auf der Theke klebt eine Notiz des Wachmanns.', 'Lies die Schilder aller fünf Exponate. Achtung: Millionen und Milliarden!', 'Der Meteorit ist mit 4,6 Milliarden Jahren am ältesten: 417.'),
    hint('has:keycard|karte_drin', 'Die Garderobenmarke passt zu einem Haken.', 'Benutze die Marke an der Garderobe.', 'Wähle die Marke und klicke auf die Garderobe.'),
    hint('ok:alarm', 'Der Alarmcode ist der Geburtstag vom Chef.', 'An der Wand hängt eine Geburtstagsliste. Der Chef ist Direktor Hahn.', '14. Juni = 1406.'),
    hint('karte_drin', 'Das Kartenlesegerät wartet.', 'Benutze die Schlüsselkarte an der Tür.', 'Wähle die Karte und klicke auf die Tür zum Ostflügel.'),
  ],
  solution: [['click', 'notiz'], ...EXPONATE.map((e) => ['click', 'ex' + e[0]]), ['click', 'theke'], ['code', 'theke', ALT], ['use', 'marke', 'garderobe'], ['use', 'keycard', 'osttuer'], ['click', 'geburtstage'], ['click', 'osttuer'], ['code', 'alarm', ALARM]],
};

// ===========================================================================
// Raum 2: Die Ägyptische Abteilung
// ===========================================================================
const KANOPEN = {
  imset: ['Imset', 'Mensch', 'Leber', `<path d="M30 92 V54 H70 V92 Z" fill="#d8c8a0"/><ellipse cx="50" cy="40" rx="18" ry="20" fill="#c89a6a"/><path d="M32 30 Q50 10 68 30 V54 H32 Z" fill="#2a4a8a"/><circle cx="44" cy="40" r="2.5" fill="#111"/><circle cx="56" cy="40" r="2.5" fill="#111"/>`],
  hapi: ['Hapi', 'Pavian', 'Lunge', `<path d="M30 92 V54 H70 V92 Z" fill="#d8c8a0"/><ellipse cx="50" cy="40" rx="20" ry="18" fill="#8a7a5a"/><ellipse cx="50" cy="48" rx="12" ry="9" fill="#a8987a"/><circle cx="42" cy="36" r="3" fill="#111"/><circle cx="58" cy="36" r="3" fill="#111"/>`],
  duamutef: ['Duamutef', 'Schakal', 'Magen', `<path d="M30 92 V54 H70 V92 Z" fill="#d8c8a0"/><path d="M34 54 Q34 34 50 32 L74 42 L56 50 Q60 56 66 54 Z" fill="#2a2a2a"/><path d="M38 34 L34 12 L46 30 Z M50 32 L52 10 L58 32 Z" fill="#2a2a2a"/><circle cx="52" cy="40" r="2" fill="#e8c040"/>`],
  qebehsenuef: ['Qebehsenuef', 'Falke', 'Gedärme', `<path d="M30 92 V54 H70 V92 Z" fill="#d8c8a0"/><ellipse cx="50" cy="40" rx="18" ry="18" fill="#7a5a3a"/><path d="M62 38 L76 46 L62 50 Z" fill="#e8c040"/><path d="M44 36 Q50 30 56 36" stroke="#111" stroke-width="3" fill="none"/><circle cx="52" cy="38" r="2.5" fill="#111"/>`],
};
const KANOPEN_CODE = ['hapi', 'imset', 'duamutef', 'qebehsenuef'];
const kSym = (k) => svg(100, 100, `<rect width="100" height="100" rx="12" fill="#3a2a14"/>${KANOPEN[k][3]}`);
const kanopenInfo = karte(820, 520, `${head(820, 'Die Kanopenkrüge')}${lines(['In vier Krügen bewahrten die Ägypter die Organe', 'der Verstorbenen auf. Jeder Krug wurde von', 'einem Sohn des Horus bewacht:'], 50, 120, 25)}
  ${Object.keys(KANOPEN).map((k, i) => `<g transform="translate(${60 + i * 190} 230)"><rect width="160" height="250" rx="10" fill="#e8dcc0"/><g transform="translate(30 10)">${KANOPEN[k][3]}</g><text x="80" y="150" font-family="${F.title}" font-size="22" text-anchor="middle" fill="${INK}">${KANOPEN[k][0]}</text><text x="80" y="185" font-family="${F.serif}" font-size="20" text-anchor="middle" fill="#4a4a52">(${KANOPEN[k][1]})</text><text x="80" y="225" font-family="${F.serif}" font-size="22" font-weight="700" text-anchor="middle" fill="#8a2a1a">${KANOPEN[k][2]}</text></g>`).join('')}`);
const anatomie = karte(560, 700, `${head(560, 'Wo liegt was?')}<path d="M280 90 m-40 0 a40 46 0 1 0 80 0 a40 46 0 1 0 -80 0 M240 150 H320 L370 200 V500 L330 640 H230 L190 500 V200 Z" fill="#f0d8c0" stroke="#8a6a4a" stroke-width="3"/>
  <ellipse cx="250" cy="250" rx="34" ry="56" fill="#e8a0a8"/><ellipse cx="310" cy="250" rx="34" ry="56" fill="#e8a0a8"/><text x="420" y="256" font-family="${F.hand}" font-size="28" fill="${INK}">Lunge</text><path d="M344 250 H412" stroke="${INK}"/>
  <path d="M220 330 Q280 312 300 340 Q280 372 220 360 Z" fill="#8a3a2a"/><text x="420" y="346" font-family="${F.hand}" font-size="28" fill="${INK}">Leber</text><path d="M300 340 H412" stroke="${INK}"/>
  <ellipse cx="310" cy="400" rx="30" ry="20" fill="#e8b070"/><text x="420" y="406" font-family="${F.hand}" font-size="28" fill="${INK}">Magen</text><path d="M340 400 H412" stroke="${INK}"/>
  <path d="M230 450 q20 -16 40 0 t40 0 q10 20 -10 30 t-40 0 t-30 20 q20 20 50 10" stroke="#d89090" stroke-width="12" fill="none"/><text x="420" y="486" font-family="${F.hand}" font-size="28" fill="${INK}">Gedärme</text><path d="M320 480 H412" stroke="${INK}"/>`);
const papyrus = svg(600, 360, `<rect width="600" height="360" fill="#e0cc98"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${i * 30} H600" stroke="#c8b480" stroke-width="2"/>`).join('')}${lines(['Stelle die Krüge auf den Opfertisch,', 'wie die Organe im Körper liegen:', 'von oben nach unten.'], 300, 140, 30, { font: F.hand, anchor: 'middle' })}`);
const AUGE = [['Pupille', '1/4'], ['Augenbraue', '1/8'], ['rechter Augenwinkel', '1/16'], ['linker Augenwinkel', '1/2'], ['Spirale', '1/32'], ['Tropfen', '1/64']];
const FEHLT = ['Pupille', 'rechter Augenwinkel', 'Tropfen'];
const AUGE_CODE = String(FEHLT.reduce((s, n) => s + 64 / +AUGE.find((a) => a[0] === n)[1].split('/')[1], 0));
const augeTeile = {
  Pupille: '<circle cx="300" cy="200" r="38" fill="#1a1a2a"/>',
  Augenbraue: '<path d="M170 110 Q300 60 440 110" stroke="#1a1a2a" stroke-width="20" fill="none"/>',
  'rechter Augenwinkel': '<path d="M400 200 Q440 196 470 210" stroke="#1a1a2a" stroke-width="12" fill="none"/>',
  'linker Augenwinkel': '<path d="M200 200 Q130 196 150 206" stroke="#1a1a2a" stroke-width="12" fill="none"/>',
  Spirale: '<path d="M330 240 Q400 300 380 340 Q360 370 330 350 Q320 330 345 325" stroke="#1a1a2a" stroke-width="10" fill="none"/>',
  Tropfen: '<path d="M270 240 L250 350" stroke="#1a1a2a" stroke-width="12"/>',
};
const augeBase = '<path d="M180 200 Q300 120 420 200 Q300 260 180 200 Z" fill="none" stroke="#1a1a2a" stroke-width="10"/>';
const augeInfo = karte(820, 600, `${head(820, 'Das Auge des Horus')}<g transform="translate(-20 60)">${augeBase}${Object.values(augeTeile).join('')}</g>${AUGE.map(([n, f], i) => `<text x="${i < 3 ? 60 : 450}" y="${470 + (i % 3) * 38}" font-family="${F.serif}" font-size="24" fill="${INK}">${esc(n)}: ${f}</text>`).join('')}
  <text x="410" y="580" font-family="${F.serif}" font-size="20" font-style="italic" text-anchor="middle" fill="#4a4a52">Die Ägypter rechneten mit den Teilen des Auges wie mit Brüchen.</text>`);
const relief = svg(600, 460, `<rect width="600" height="460" fill="#c8a870"/><rect x="14" y="14" width="572" height="432" fill="none" stroke="#8a6a3a" stroke-width="6"/>${augeBase}${Object.entries(augeTeile).filter(([n]) => !FEHLT.includes(n)).map(([, d]) => d).join('')}
  ${text(['Wie viel vom Auge fehlt?', '(in Vierundsechzigsteln)'].map(esc), { x: 300, y: 396, size: 24, font: F.serif, color: '#3a2a10', anchor: 'middle', lh: 1.25 })}`);

const aegypten = {
  id: 'c15r2',
  title: 'Die Ägyptische Abteilung',
  intro: 'Goldene Masken, ein Sarkophag, vier merkwürdige Krüge. Die Tür zum nächsten Saal ist als Tempelrelief gestaltet – mit einem Zahlenfeld und einer Vertiefung, groß wie ein Käfer.',
  auftrag: 'Die Relieftür zur Gemäldegalerie verlangt einen Käfer aus Stein und eine Zahl. Der Skarabäus liegt in einer verriegelten Vitrine – was hat wohl der Opfertisch damit zu tun?',
  outro: 'Hinter dem Relief knarrt Parkett. Goldene Rahmen hängen an roten Wänden – die Gemäldegalerie.',
  env: MUSEUM_ENV({ wall: { type: 'sandstone', base: '#b89868' }, floor: { type: 'stonefloor', base: '#8a7a5a' }, lights: [{ pos: [0, 3.4, 0], color: '#ffd8a0', intensity: 2.2, dist: 10, shadow: true }, { pos: [-2.0, 2.0, 2.0], color: '#ffb060', intensity: 1.0, dist: 5 }] }),
  items: { skarabaeus: { name: 'Skarabäus', icon: 'skarabaeus', desc: 'Ein Käfer aus grünem Stein.' } },
  views: { kanopeninfo: { title: 'Die Kanopenkrüge', svg: kanopenInfo }, anatomie: { title: 'Wo liegt was?', svg: anatomie }, papyrus: { title: 'Papyrus', svg: papyrus }, augeinfo: { title: 'Das Auge des Horus', svg: augeInfo }, relief: { title: 'Relief an der Tür', svg: relief } },
  locks: {
    kanopen: { type: 'sequence', mode: 'buttons', title: 'Opfertisch – die Krüge der Reihe nach', length: 4, buttons: ['imset', 'qebehsenuef', 'hapi', 'duamutef'].map((id) => ({ id, label: kSym(id), svg: true })), code: KANOPEN_CODE, clues: ['papyrus', 'kanopeninfo', 'anatomie'],
      solve: [['set', 'vitrine_auf'], ['sound', 'unlock'], ['say', 'Ein leises Klicken – die Vitrine mit dem Skarabäus entriegelt sich.']] },
    auge: { type: 'keypad', title: 'Zahlenfeld im Relief', length: 2, code: AUGE_CODE, clues: ['relief', 'augeinfo'],
      solve: gateSolve('skarab_drin', 'Das Zahlenfeld leuchtet golden auf.', 'Das Relief teilt sich in der Mitte. Dahinter liegt die Gemäldegalerie.', 'stone') },
  },
  objects: [
    gate({ id: 'relieftuer', name: 'Relieftür', prop: 'door', at: { wall: 0, x: 0.6 }, p: { style: 'stone', color: '#c8a870' }, lock: 'auge', item: 'skarabaeus', flag: 'skarab_drin',
      useMsg: 'Der Skarabäus passt genau in die Vertiefung. Jetzt das Zahlenfeld.', needItemMsg: 'Das Zahlenfeld leuchtet – aber in der käferförmigen Vertiefung fehlt noch etwas.', exitMsg: 'Das Relief teilt sich in der Mitte. Dahinter liegt die Gemäldegalerie.', pre: [{ if: '!seen:relief', do: [['view', 'relief']] }] }),
    looker('augeinfo', 'Infotafel', 'paper', { wall: 0, x: -1.8, y: 1.2, z: 0.02 }, 'augeinfo', { w: 0.8, h: 0.58, svg: augeInfo }),
    { id: 'opfertisch', name: 'Opfertisch mit Krügen', prop: 'canopic', at: { wall: 1, x: 0, y: 0.8, z: 0.4 }, rules: [{ if: '!ok:kanopen', do: [['lock', 'kanopen']] }, { do: [['say', 'Die Krüge stehen in der richtigen Ordnung.']] }] },
    { prop: 'box', at: { wall: 1, x: 0, z: 0.4 }, p: { w: 1.4, h: 0.8, d: 0.6, mat: 'stone', color: '#a8885a' } },
    looker('papyrus', 'Papyrus', 'paper', { wall: 1, x: 0, y: 1.6, z: 0.02 }, 'papyrus', { w: 0.7, h: 0.42, svg: papyrus }),
    { prop: 'sarcophagus', at: { wall: 1, x: -2.2, z: 0.5 } },
    looker('kanopeninfo', 'Infotafel Kanopen', 'paper', { wall: 2, x: -1.2, y: 1.2, z: 0.02 }, 'kanopeninfo', { w: 0.82, h: 0.52, svg: kanopenInfo }),
    looker('anatomie', 'Schautafel', 'paper', { wall: 2, x: 0.6, y: 1.0, z: 0.02 }, 'anatomie', { w: 0.5, h: 0.62, svg: anatomie }),
    { id: 'vitrine', name: 'Vitrine', prop: 'vitrine', at: { wall: 3, x: 0, z: 0.5 }, p: { w: 0.7, h: 1.6, d: 0.6, open: 'vitrine_auf', content: { prop: 'rock', p: { r: 0.08, color: '#2a8a6a' }, show: '!has:skarabaeus&!skarab_drin' } }, rules: [
      { if: 'vitrine_auf&!has:skarabaeus&!skarab_drin', do: [['give', 'skarabaeus'], ['sound', 'pickup'], ['say', 'Du nimmst den grünen Steinskarabäus aus der Vitrine.']] },
      { if: '!vitrine_auf', do: [['say', 'In der Vitrine liegt ein Skarabäus aus grünem Stein. Das Glas ist verriegelt – laut Schild „gesichert durch den Opfertisch“.']] },
      { do: [['say', 'Die Vitrine ist leer.']] },
    ] },
    { prop: 'statue', at: { wall: 3, x: -2.0, z: 0.5 }, p: { label: 'Bastet' } },
    { prop: 'statue', at: { wall: 3, x: 2.0, z: 0.5 }, p: { label: 'Thot' } },
  ],
  hints: [
    hint('ok:kanopen', 'Der Papyrus über dem Opfertisch sagt, wie die Krüge stehen sollen.', 'Die Infotafel ordnet jedem Krug ein Organ zu, die Schautafel zeigt, wo die Organe liegen.', 'Pavian (Lunge), Mensch (Leber), Schakal (Magen), Falke (Gedärme).'),
    hint('has:skarabaeus|skarab_drin', 'Die Vitrine ist jetzt offen.', 'Nimm den Skarabäus.', 'Klicke auf die Vitrine.'),
    hint('ok:auge', 'Am Relief fehlen Teile des Horusauges.', 'Die Infotafel nennt den Bruchteil jedes Teils. Rechne in Vierundsechzigsteln.', 'Pupille 16 + rechter Winkel 4 + Tropfen 1 = 21.'),
    hint('skarab_drin', 'Die Vertiefung hat die Form eines Käfers.', 'Benutze den Skarabäus an der Relieftür.', 'Wähle den Skarabäus und klicke auf die Tür.'),
  ],
  solution: [['click', 'papyrus'], ['click', 'kanopeninfo'], ['click', 'anatomie'], ['click', 'opfertisch'], ['code', 'kanopen', KANOPEN_CODE], ['click', 'vitrine'], ['use', 'skarabaeus', 'relieftuer'], ['click', 'augeinfo'], ['click', 'relieftuer'], ['click', 'relieftuer'], ['code', 'auge', AUGE_CODE]],
};

// ===========================================================================
// Raum 3: Die Gemäldegalerie
// ===========================================================================
const hund = (x, y, s = 1, c = '#8a5a2a') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="22" ry="11" fill="${c}"/><circle cx="22" cy="-12" r="9" fill="${c}"/><ellipse cx="33" cy="-9" rx="9" ry="5" fill="${c}"/><circle cx="41" cy="-10" r="2.6" fill="#111"/><circle cx="24" cy="-15" r="1.6" fill="#111"/><path d="M17 -19 Q11 -12 13 -2 Q19 -6 21 -16 Z" fill="#3a2414" opacity="0.7"/><path d="M14 -4 Q22 0 30 -4" stroke="#c82a1a" stroke-width="3" fill="none"/><rect x="-16" y="6" width="5" height="14" fill="${c}"/><rect x="12" y="6" width="5" height="14" fill="${c}"/><path d="M-20 -4 L-34 -16" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
const BILDER = [
  ['Bauernhof im Sommer', 1887, true, `<rect width="600" height="420" fill="#a8d0f0"/><rect y="260" width="600" height="160" fill="#7ab050"/><path d="M80 260 V170 L160 120 L240 170 V260 Z" fill="#b8482a"/><rect x="140" y="200" width="40" height="60" fill="#4a2a14"/><circle cx="480" cy="80" r="40" fill="#ffe070"/><path d="M300 260 q30 -90 60 0 Z" fill="#3a7a2a"/>${hund(420, 320, 1.1)}<circle cx="520" cy="330" r="12" fill="#fff"/><circle cx="550" cy="340" r="12" fill="#fff"/>`],
  ['Stillleben mit Äpfeln', 1902, false, `<rect width="600" height="420" fill="#3a2a20"/><rect y="280" width="600" height="140" fill="#6a4a2a"/><path d="M180 280 Q160 180 230 160 Q300 180 280 280 Z" fill="#c8c0a8"/><circle cx="340" cy="260" r="34" fill="#c82a1a"/><circle cx="400" cy="270" r="30" fill="#8ab02a"/><circle cx="370" cy="230" r="28" fill="#d84a1a"/><path d="M450 280 L500 200 L520 280 Z" fill="#e8d8a0"/>`],
  ['Die Jagdgesellschaft', 1764, true, `<rect width="600" height="420" fill="#6a7a5a"/><rect y="300" width="600" height="120" fill="#4a5a2a"/>${[60, 200, 360, 500].map((x) => `<path d="M${x} 300 V140" stroke="#3a2a1a" stroke-width="14"/><circle cx="${x}" cy="130" r="56" fill="#2a4a2a"/>`).join('')}<path d="M260 300 V220 Q260 190 290 190 H330 V300 Z" fill="#6a2a1a"/><circle cx="300" cy="170" r="16" fill="#e8c8a0"/>${hund(150, 350, 0.9, '#c8a878')}${hund(420, 360, 0.8, '#5a3a1a')}`],
  ['Bildnis einer Dame', 1815, true, `<rect width="600" height="420" fill="#2a3a4a"/><path d="M200 420 Q200 260 300 240 Q400 260 400 420 Z" fill="#6a2a4a"/><circle cx="300" cy="180" r="56" fill="#f0d0b0"/><path d="M244 170 Q260 100 300 110 Q350 100 356 170 Q340 130 300 130 Q260 130 244 170 Z" fill="#4a2a14"/>${hund(300, 360, 0.8, '#f0f0f0')}`],
  ['Sturm auf See', 1840, false, `<rect width="600" height="420" fill="#4a5a6a"/><path d="M0 260 Q80 200 160 260 T320 260 T480 260 T640 260 V420 H0 Z" fill="#2a3a4a"/><path d="M240 250 L300 140 L310 250 Z" fill="#e8e0d0"/><path d="M220 250 H340 L320 280 H240 Z" fill="#4a2a14"/><path d="M80 60 L120 140 L100 140 L140 220" stroke="#fff8a0" stroke-width="5" fill="none"/>`],
];
const TRESOR = BILDER.filter((b) => b[2]).map((b) => String(b[1]).slice(-1)).join('');
const FAELSCHUNG = 4;
const UVWORT = 'NACHT';
const UV_POS = [[3, 70, 380], [1, 520, 60], [5, 300, 300], [2, 90, 120], [4, 540, 390]];
const bildView = (i, uv = false) => {
  const [t, j, , inner] = BILDER[i];
  return svg(680, 560, `<rect width="680" height="560" fill="#1a1410"/><rect x="30" y="20" width="620" height="440" fill="#c9a23a"/><g transform="translate(40 30)"><svg width="600" height="420" overflow="hidden">${inner}</svg>${uv ? UV_POS.map(([n, x, y]) => `<text x="${x}" y="${y}" font-family="${F.title}" font-size="44" fill="#d0a0ff">${UVWORT[n - 1]}<tspan font-size="20" dy="-20">${n}</tspan></text>`).join('') : ''}</g>
    <rect x="200" y="476" width="280" height="64" fill="#f4f0e6"/><text x="340" y="502" font-family="${F.serif}" font-size="20" text-anchor="middle" fill="${INK}">${esc(t)}</text><text x="340" y="528" font-family="${F.serif}" font-size="18" text-anchor="middle" fill="#4a4a52">Öl auf Leinwand, ${j}</text>`);
};
const kuratorNotiz = karte(600, 400, lines(['Für den Tresor brauche ich nur', 'unsere Galerie anzusehen:', '', 'Für jedes Bild, auf dem ein Hund', 'zu sehen ist, die letzte Ziffer seines', 'Jahres – von links nach rechts.', '                        – Lind'], 40, 60, 27, { font: F.hand }));

const galerie = {
  id: 'c15r3',
  title: 'Die Gemäldegalerie',
  intro: 'Goldene Rahmen, rote Samtkordeln, ein Parkett, das bei jedem Schritt knarrt. Fünf Gemälde hängen in einer Reihe, gegenüber steht der Tresor der Kuratorin. Die Tür zum nächsten Saal verlangt ein Wort.',
  auftrag: 'Die Saaltür verlangt ein Losungswort. Die Kuratorin hat sich etwas notiert – und die Bilder an der Wand verbergen mehr, als man auf den ersten Blick sieht.',
  outro: 'Hinter der Saaltür riecht es nach Moos und altem Fell. Ausgestopfte Tiere starren dich aus dem Halbdunkel an.',
  env: MUSEUM_ENV({ wall: { type: 'wallpaper', base: '#5a1a1a' }, lights: [{ pos: [0, 3.4, 0], color: '#ffe8c8', intensity: 1.8, dist: 10, shadow: true }, { pos: [2.6, 2.6, 0], color: '#fff0d0', intensity: 1.6, dist: 5 }] }),
  items: { uvlampe: { name: 'UV-Lampe', icon: 'uvlampe', desc: 'Für Echtheitsprüfungen.' } },
  views: { ...Object.fromEntries(BILDER.map((_, i) => ['bild' + i, i === FAELSCHUNG ? { title: BILDER[i][0], svg: bildView(i), reveal: { item: 'uvlampe', mode: 'uv', svg: bildView(i, true), label: 'Mit UV-Licht prüfen' } } : { title: BILDER[i][0], svg: bildView(i) }])), kurator: { title: 'Notiz der Kuratorin', svg: kuratorNotiz } },
  locks: {
    tresor: { type: 'keypad', title: 'Tresor der Kuratorin', length: 3, code: TRESOR, clues: ['kurator', ...BILDER.map((_, i) => 'bild' + i)],
      solve: [['give', 'uvlampe'], ['sound', 'unlock'], ['say', 'Der Tresor öffnet sich. Darin: Zertifikate, Handschuhe und eine UV-Lampe zur Echtheitsprüfung.']] },
    wort: { type: 'text', title: 'Saaltür – Losungswort', length: UVWORT.length, code: UVWORT, clues: [`bild${FAELSCHUNG}+`],
      solve: EXIT_FX('Die Saaltür entriegelt sich. Es riecht nach Moos und Museumsstaub.') },
  },
  objects: [
    { id: 'saaltuer', name: 'Saaltür', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', color: '#3a1a10', deco: 'letters', open: 'raus' }, rules: [{ if: '!ok:wort', do: [['lock', 'wort']] }] },
    { prop: 'stanchion', at: { wall: 1, x: 0, z: 0.7 }, p: { w: 5.4 } },
    ...BILDER.map((b, i) => looker('bild' + i, b[0], 'panel', { wall: 1, x: -2.4 + i * 1.2, y: 1.2, z: 0.02 }, 'bild' + i, { w: 0.95, h: 0.75, frame: 'gold', svg: bildView(i) })),
    locked('tresor', 'Tresor', 'safe', { wall: 2, x: 0.8, z: 0.2 }, 'tresor', 'Nur noch Zertifikate.'),
    looker('kurator', 'Notiz', 'paper', { wall: 2, x: -0.6, y: 1.3, z: 0.02 }, 'kurator', { w: 0.42, h: 0.28, svg: kuratorNotiz }),
    { prop: 'bench', at: { wall: 3, x: 0, z: 1.2 }, p: { len: 1.8 } },
    { prop: 'plant', at: { wall: 3, x: -2.4, z: 0.4 } },
    { prop: 'plant', at: { wall: 3, x: 2.4, z: 0.4 } },
  ],
  hints: [
    hint('ok:tresor', 'Die Kuratorin hat sich den Tresorcode notiert.', 'Schau dir alle fünf Bilder genau an – wo ist ein Hund?', 'Bauernhof 1887, Jagd 1764, Dame 1815: 745.'),
    hint('ok:wort', 'Mit der UV-Lampe kann man Fälschungen erkennen.', 'Betrachte das Sturmbild unter UV-Licht. Die Buchstaben sind nummeriert.', 'N-A-C-H-T.'),
  ],
  solution: [['click', 'kurator'], ...BILDER.map((_, i) => ['click', 'bild' + i]), ['click', 'tresor'], ['code', 'tresor', TRESOR], ['click', 'bild' + FAELSCHUNG], ['reveal', 'bild' + FAELSCHUNG], ['click', 'saaltuer'], ['code', 'wort', UVWORT]],
};

// ===========================================================================
// Raum 4: Der Naturkundesaal
// ===========================================================================
const TIERE = {
  gras: ['Gras', '#4a8a2a', `<path d="M30 90 Q34 50 26 20 M44 90 Q46 40 54 14 M58 90 Q60 60 72 30 M70 90 Q70 70 82 52" stroke="#4a8a2a" stroke-width="6" fill="none"/>`, 'Gräser und Klee wachsen auf der Wiese. Sie fressen niemanden – sie brauchen nur Sonne.'],
  heuschrecke: ['Heuschrecke', '#6aa02a', `<ellipse cx="50" cy="56" rx="30" ry="10" fill="#6aa02a"/><circle cx="80" cy="52" r="8" fill="#6aa02a"/><path d="M40 56 L24 30 L14 70 M56 58 L44 80" stroke="#4a7a1a" stroke-width="4" fill="none"/>`, 'Die Heuschrecke knabbert am liebsten an Gräsern.'],
  frosch: ['Frosch', '#3a8a3a', `<ellipse cx="50" cy="62" rx="30" ry="18" fill="#3a8a3a"/><circle cx="36" cy="44" r="9" fill="#3a8a3a"/><circle cx="64" cy="44" r="9" fill="#3a8a3a"/><circle cx="36" cy="42" r="3.5" fill="#111"/><circle cx="64" cy="42" r="3.5" fill="#111"/>`, 'Der Grasfrosch lauert auf Insekten – Heuschrecken sind seine Leibspeise.'],
  natter: ['Ringelnatter', '#4a4a3a', `<path d="M10 70 Q30 40 50 60 T90 50" stroke="#4a4a3a" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="90" cy="48" r="8" fill="#4a4a3a"/><circle cx="86" cy="46" r="3" fill="#e8d040"/>`, 'Die Ringelnatter jagt am Teich – vor allem Frösche.'],
  bussard: ['Mäusebussard', '#8a6a4a', `<path d="M10 50 Q30 26 50 44 Q70 26 90 50 Q70 44 56 54 L50 76 L44 54 Q30 44 10 50 Z" fill="#8a6a4a"/><path d="M54 40 L62 44 L54 46" fill="#e8c040"/>`, 'Der Mäusebussard frisst Mäuse – aber auch Schlangen wie die Ringelnatter.'],
};
const KETTE = ['gras', 'heuschrecke', 'frosch', 'natter', 'bussard'];
const tSym = (k) => svg(100, 100, `<rect width="100" height="100" rx="12" fill="#e8e4d0"/>${TIERE[k][2]}`);
const tierSchild = (k) => karte(520, 300, `<g transform="translate(30 30) scale(1.2)">${TIERE[k][2]}</g><text x="170" y="80" font-family="${F.title}" font-size="34" fill="${INK}">${esc(TIERE[k][0])}</text>${lines(wrap(TIERE[k][3], 26), 170, 130, 22)}`);
function wrap(s, n) {
  const out = [];
  let cur = '';
  for (const w of s.split(' ')) {
    if ((cur + ' ' + w).trim().length > n) {
      out.push(cur.trim());
      cur = w;
    } else cur += ' ' + w;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
const kettenTafel = karte(620, 300, `${head(620, 'Diorama: Die Nahrungskette')}${lines(['Wer frisst wen? Drücke die Bewohner', 'der Wiese der Reihe nach – vom Gefressenen', 'bis ganz nach oben.'], 310, 130, 26, { anchor: 'middle' })}`);
const FALTER = ['Zitronenfalter', 'Totenkopfschwärmer', 'Admiral', 'Mondvogel', 'Tagpfauenauge', 'Kohlweißling', 'Gammaeule', 'Schwalbenschwanz', 'Nachtpfauenauge'];
const NACHT = ['Totenkopfschwärmer', 'Mondvogel', 'Gammaeule', 'Nachtpfauenauge'];
const FALTER_CODE = FALTER.map((f) => (NACHT.includes(f) ? '1' : '0')).join('');
const falterbuch = karte(760, 600, `${head(760, 'Schmetterlinge – wann fliegen sie?')}${[...FALTER].sort().map((f, i) => `<text x="60" y="${130 + i * 48}" font-family="${F.serif}" font-size="26" fill="${INK}">${f}</text><text x="440" y="${130 + i * 48}" font-family="${F.serif}" font-size="24" font-style="italic" fill="#4a4a52">${NACHT.includes(f) ? 'Dämmerung und Nacht' : 'bei Sonnenschein'}</text>`).join('')}`);
const schubladenZettel = karte(520, 280, lines(['Schublade „Nachtfalter“:', 'Nur die Falter der Nacht berühren,', 'dann öffnet sie sich.'], 40, 80, 27, { font: F.hand }), '#fff8a0');

const natur = {
  id: 'c15r4',
  title: 'Der Naturkundesaal',
  intro: 'Ausgestopfte Tiere starren dich mit Glasaugen an. Ein großes Wiesen-Diorama, ein Schrank mit Schmetterlingssammlungen. Die Tür zum Technikflügel ist abgeschlossen.',
  auftrag: 'Die Tür zum Technikflügel ist doppelt gesichert: mit einem Schlüssel und mit dem Diorama. Am Schmetterlingsschrank klebt ein Zettel – ein guter Anfang.',
  outro: 'Im Technikflügel riecht es nach Öl und Metall. Eine riesige Dampfmaschine ragt vor dir auf.',
  env: MUSEUM_ENV({ wall: { type: 'wallpaper', base: '#2a4a3a' }, lights: [{ pos: [0, 3.4, 0], color: '#e0f0d0', intensity: 1.8, dist: 10, shadow: true }, { pos: [0, 2.0, 2.4], color: '#fff0c0', intensity: 1.2, dist: 5 }] }),
  items: { museumskey: { name: 'Museumsschlüssel', icon: 'museumskey', desc: 'Lag zwischen den Nachtfaltern.' } },
  views: { ...Object.fromEntries(KETTE.map((k) => ['tier_' + k, { title: TIERE[k][0], svg: tierSchild(k) }])), kettentafel: { title: 'Diorama', svg: kettenTafel }, falterbuch: { title: 'Schmetterlingsbuch', svg: falterbuch }, schublade: { title: 'Zettel', svg: schubladenZettel } },
  locks: {
    kette: { type: 'sequence', mode: 'buttons', title: 'Diorama – die Nahrungskette', length: 5, buttons: ['frosch', 'bussard', 'gras', 'natter', 'heuschrecke'].map((id) => ({ id, label: tSym(id), svg: true })), code: KETTE, clues: ['kettentafel', ...KETTE.map((k) => 'tier_' + k)],
      solve: gateSolve('key_drin', 'Im Diorama zirpt, quakt und kreischt es – eine Tonaufnahme. Ein Schloss an der Tür klickt.', 'Die Tür zum Technikflügel springt auf.') },
    falter: { type: 'switches', title: 'Schublade „Nachtfalter“', rows: 3, cols: 3, look: 'tile', cells: FALTER, code: FALTER_CODE, clues: ['schublade', 'falterbuch'], hint: 'Berühre die Falter, die du auswählen willst.',
      solve: [['give', 'museumskey'], ['sound', 'unlock'], ['say', 'Die Schublade gleitet auf. Zwischen aufgespießten Nachtfaltern liegt ein Schlüssel.']] },
  },
  objects: [
    gate({ id: 'techniktuer', name: 'Tür zum Technikflügel', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', color: '#2a3a2a' }, lock: 'kette', item: 'museumskey', flag: 'key_drin',
      useMsg: 'Der Schlüssel passt – aber ein zweites Schloss hält. Daneben ein Hinweis: „gekoppelt an das Diorama“.', needItemMsg: 'Das Diorama-Schloss ist offen, aber die Tür ist noch abgeschlossen.', exitMsg: 'Die Tür zum Technikflügel springt auf.' }),
    { prop: 'owl', at: { wall: 0, x: -1.6, y: 1.6, z: 0.2 } },
    { prop: 'box', at: { wall: 0, x: -1.6, y: 1.55, z: 0.1 }, p: { w: 0.5, h: 0.06, d: 0.3, color: '#3a2a1a' } },
    { id: 'diorama', name: 'Wiesen-Diorama', prop: 'panel', at: { wall: 1, x: 0, y: 1.2, z: 0.02 }, p: { w: 2.6, h: 1.3, frame: 'wood', svg: svg(800, 400, `<rect width="800" height="400" fill="#a8d0f0"/><rect y="250" width="800" height="150" fill="#7ab050"/><ellipse cx="560" cy="320" rx="120" ry="30" fill="#4a7aa0"/>${KETTE.map((k, i) => `<g transform="translate(${80 + i * 140} ${210 - (i % 2) * 60})">${TIERE[k][2]}</g>`).join('')}`) }, rules: [{ if: '!ok:kette', do: [['lock', 'kette']] }, { do: [['say', 'Die Wiese summt friedlich.']] }] },
    looker('kettentafel', 'Tafel', 'paper', { wall: 1, x: 0, y: 0.62, z: 0.02 }, 'kettentafel', { w: 0.6, h: 0.29, svg: kettenTafel }),
    ...KETTE.map((k, i) => looker('tier_' + k, TIERE[k][0], 'paper', { wall: [2, 1, 3, 2, 3][i], x: [-1.6, -2.4, -0.4, 1.6, 2.3][i], y: 1.0, z: 0.02 }, 'tier_' + k, { w: 0.42, h: 0.24, svg: tierSchild(k) })),
    { prop: 'frog', at: { wall: 1, x: 2.0, z: 0.5 }, p: { color: '#3a8a3a', s: 1.4 } },
    { prop: 'snake', at: { wall: 2, x: 1.6, z: 0.5 } },
    { prop: 'parrot', at: { wall: 3, x: 1.0, z: 0.4 }, p: { color: '#8a6a4a', wing: '#5a3a1a', s: 1.4 } },
    { id: 'falterschrank', name: 'Schmetterlingsschrank', prop: 'cabinet', at: { wall: 2, x: 0, z: 0.05 }, p: { w: 1.0, h: 1.6, d: 0.5, color: '#4a3020' }, rules: [{ if: '!ok:falter', do: [['lock', 'falter']] }, { do: [['say', 'Die Schublade ist offen.']] }] },
    looker('schublade', 'Zettel am Schrank', 'paper', { wall: 2, x: 0, y: 1.75, z: 0.02 }, 'schublade', { w: 0.3, h: 0.16, svg: schubladenZettel }),
    looker('falterbuch', 'Schmetterlingsbuch', 'book', { wall: 3, x: -1.6, y: 0.8, z: 0.32 }, 'falterbuch', { color: '#2a5a3a' }),
    { prop: 'sidetable', at: { wall: 3, x: -1.6, z: 0.05 }, p: { color: '#3a2a1a' } },
  ],
  hints: [
    hint('ok:kette', 'Die Tafel am Diorama fragt: Wer frisst wen?', 'Lies die Schilder der fünf Wiesenbewohner im Saal.', 'Gras, Heuschrecke, Frosch, Ringelnatter, Bussard.'),
    hint('ok:falter', 'Am Schmetterlingsschrank klebt ein Zettel.', 'Im Schmetterlingsbuch steht, wann welcher Falter fliegt.', 'Totenkopfschwärmer, Mondvogel, Gammaeule, Nachtpfauenauge.'),
    hint('key_drin', 'Der Schlüssel aus der Schublade …', 'gehört in die Tür.', 'Benutze den Museumsschlüssel an der Tür.'),
  ],
  solution: [['click', 'schublade'], ['click', 'falterbuch'], ['click', 'falterschrank'], ['code', 'falter', FALTER_CODE], ['use', 'museumskey', 'techniktuer'], ['click', 'kettentafel'], ...KETTE.map((k) => ['click', 'tier_' + k]), ['click', 'diorama'], ['code', 'kette', KETTE]],
};

// ===========================================================================
// Raum 5: Die Technikhalle
// ===========================================================================
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
const MORSEWORT = 'VOLTA';
const morseSym = (code, x, y, s = 1) => {
  let out = '';
  let cx = x;
  for (const ch of code) {
    out += ch === '.' ? `<circle cx="${cx + 6 * s}" cy="${y}" r="${6 * s}" fill="${INK}"/>` : `<rect x="${cx}" y="${y - 5 * s}" width="${26 * s}" height="${10 * s}" rx="${4 * s}" fill="${INK}"/>`;
    cx += (ch === '.' ? 20 : 38) * s;
  }
  return out;
};
const streifen = svg(900, 200, `<rect width="900" height="200" fill="#1a1a1a"/><rect x="0" y="60" width="900" height="80" fill="#f0e8d8"/>${(() => {
  let x = 30;
  return MORSEWORT.split('').map((ch) => {
    const s = morseSym(MORSE[ch], x, 100);
    x += MORSE[ch].split('').reduce((a, c) => a + (c === '.' ? 20 : 38), 0) + 50;
    return s + `<path d="M${x - 28} 72 V128" stroke="#c0b8a8" stroke-dasharray="4 4"/>`;
  }).join('');
})()}<text x="450" y="180" font-family="${F.serif}" font-size="22" font-style="italic" text-anchor="middle" fill="#e8e0d0">Lochstreifen aus dem Telegrafen</text>`);
const morsetafel = karte(840, 560, `${head(840, 'Das Morsealphabet')}${Object.entries(MORSE).map(([ch, c], i) => `<text x="${50 + Math.floor(i / 9) * 270}" y="${130 + (i % 9) * 46}" font-family="${F.title}" font-size="28" fill="${INK}">${ch}</text>${morseSym(c, 90 + Math.floor(i / 9) * 270, 120 + (i % 9) * 46, 0.8)}`).join('')}`);
const MANO = [120, 85, 40];
const MANO_CODE = String(MANO[0] + MANO[1] - MANO[2]);
const manometer = (v, n) => svg(400, 400, `<circle cx="200" cy="200" r="190" fill="#c9a23a"/><circle cx="200" cy="200" r="170" fill="#f4f0e6"/>${Array.from({ length: 41 }, (_, i) => {
  const a = (-225 + i * 6.75) * (Math.PI / 180);
  const big = i % 10 === 0;
  const mid = i % 2 === 0;
  const r1 = big ? 130 : mid ? 145 : 152;
  return `<path d="M${200 + Math.cos(a) * r1} ${200 + Math.sin(a) * r1} L${200 + Math.cos(a) * 165} ${200 + Math.sin(a) * 165}" stroke="${INK}" stroke-width="${big ? 4 : 2}"/>${big ? `<text x="${200 + Math.cos(a) * 108}" y="${208 + Math.sin(a) * 108}" font-family="${F.serif}" font-size="22" text-anchor="middle" fill="${INK}">${i * 5}</text>` : ''}`;
}).join('')}${(() => {
  const a = (-225 + (v / 5) * 6.75) * (Math.PI / 180);
  return `<path d="M200 200 L${200 + Math.cos(a) * 150} ${200 + Math.sin(a) * 150}" stroke="#c82a1a" stroke-width="6" stroke-linecap="round"/>`;
})()}<circle cx="200" cy="200" r="14" fill="#2a2a2a"/><text x="200" y="300" font-family="${F.title}" font-size="30" text-anchor="middle" fill="${INK}">Kessel ${n}</text><text x="200" y="330" font-family="${F.serif}" font-size="18" text-anchor="middle" fill="#4a4a52">psi</text>`);
const maschinist = karte(600, 420, lines(['Werkzeugschrank (Ersatzsicherungen):', '', 'Kesseldruck 1 plus Kesseldruck 2,', 'abzüglich Kesseldruck 3.', '', 'Die Tür zum Rittersaal läuft über', 'die Hauptsicherung – die ist durch!'], 40, 60, 26, { font: F.hand }));

const technik = {
  id: 'c15r5',
  title: 'Die Technikhalle',
  intro: 'Eine Dampfmaschine, so groß wie ein Lieferwagen, Zahnräder an den Wänden, ein alter Telegraf. Die Tür zum Rittersaal ist elektrisch – und ohne Strom.',
  auftrag: 'Die Tür zum Rittersaal ist elektrisch – und ohne Strom. Der Maschinist hat eine Notiz hinterlassen, wo es Ersatz gibt.',
  outro: 'Hinter der Tür hallen deine Schritte auf Steinboden. Rüstungen, Banner, Schwerter – du stehst im Rittersaal.',
  env: MUSEUM_ENV({ wall: { type: 'brick', base: '#6a4a3a' }, floor: { type: 'grating', base: '#4a4a4a' }, ceiling: { type: 'beams', base: '#3a3030' }, lights: [{ pos: [0, 3.4, 0], color: '#f0e0c0', intensity: 2.0, dist: 10, shadow: true }] }),
  items: { sicherung: { name: 'Sicherung', icon: 'sicherung', desc: 'Eine alte Porzellansicherung, 16 Ampere.' } },
  views: { streifen: { title: 'Lochstreifen', svg: streifen }, morsetafel: { title: 'Morsealphabet', svg: morsetafel }, maschinist: { title: 'Notiz des Maschinisten', svg: maschinist }, ...Object.fromEntries(MANO.map((v, i) => ['mano' + (i + 1), { title: `Manometer Kessel ${i + 1}`, svg: manometer(v, i + 1) }])) },
  locks: {
    schrank: { type: 'keypad', title: 'Werkzeugschrank', length: 3, code: MANO_CODE, clues: ['maschinist', 'mano1', 'mano2', 'mano3'],
      solve: [['give', 'sicherung'], ['sound', 'unlock'], ['say', 'Der Schrank springt auf. Zwischen Schraubenschlüsseln: eine Ersatzsicherung.']] },
    morse: { type: 'text', title: 'Türsteuerung – Kennwort', length: MORSEWORT.length, code: MORSEWORT, clues: ['streifen', 'morsetafel'], style: 'terminal',
      solve: gateSolve('strom', 'Das Display zeigt: KENNWORT AKZEPTIERT.', 'Summend gleitet die Tür zum Rittersaal zur Seite.', 'power') },
  },
  objects: [
    gate({ id: 'elektrotuer', name: 'Elektrische Tür', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'metal', color: '#5a5a62', deco: 'keypad' }, lock: 'morse', item: 'sicherung', flag: 'strom',
      useMsg: 'Du setzt die Sicherung in den Kasten neben der Tür. Die Türsteuerung erwacht flackernd zum Leben – und fragt nach einem Kennwort.', needItemMsg: 'Kennwort korrekt – aber die Tür hat keinen Strom.', exitMsg: 'Summend gleitet die Tür zum Rittersaal zur Seite.', pre: [{ if: '!strom', do: [['say', 'Die Türsteuerung ist dunkel – ohne Strom tut sich hier gar nichts. Daneben ein Sicherungskasten mit einer durchgebrannten Hauptsicherung.']] }] }),
    { prop: 'fusebox', at: { wall: 0, x: 2.0, y: 1.2, z: 0.02 } },
    looker('maschinist', 'Notiz', 'paper', { wall: 0, x: -1.4, y: 1.3, z: 0.02 }, 'maschinist', { w: 0.5, h: 0.35, svg: maschinist }),
    { prop: 'steamengine', at: { wall: 1, x: 0, z: 0.7 } },
    { prop: 'pipes', at: { wall: 1, x: 0, y: 2.4, z: 0.05 } },
    ...MANO.map((_, i) => looker('mano' + (i + 1), `Manometer ${i + 1}`, 'gauge', { wall: 1, x: -2.0 + i * 2.0, y: 1.6, z: 0.05 }, 'mano' + (i + 1), { art: 'mano' + (i + 1), color: '#5a4a3a' })),
    { prop: 'gearwork', at: { wall: 2, x: -1.6, y: 1.2, z: 0.02 } },
    locked('schrank', 'Werkzeugschrank', 'cabinet', { wall: 2, x: 1.4, z: 0.05 }, 'schrank', 'Nur noch Werkzeug.', { w: 0.9, h: 1.8, d: 0.45, color: '#5a6a5a' }),
    { prop: 'table', at: { wall: 3, x: 0.2, z: 0.1 }, p: { w: 1.6, d: 0.7, color: '#4a3020' } },
    looker('telegraf', 'Telegraf', 'morsekey', { wall: 3, x: 0.5, y: 0.76, z: 0.45 }, 'streifen'),
    looker('morsetafel', 'Morsealphabet', 'paper', { wall: 3, x: -1.8, y: 1.2, z: 0.02 }, 'morsetafel', { w: 0.7, h: 0.47, svg: morsetafel }),
  ],
  hints: [
    hint('ok:schrank', 'Der Maschinist hat notiert, wie man den Werkzeugschrank öffnet.', 'Lies die drei Manometer ab.', '120 + 85 − 40 = 165.'),
    hint('strom', 'Die Tür hat keinen Strom. Die Hauptsicherung ist durch.', 'Im Werkzeugschrank liegt eine Ersatzsicherung.', 'Benutze die Sicherung an der Tür.'),
    hint('ok:morse', 'Der Telegraf hat einen Streifen ausgespuckt.', 'Übersetze ihn mit dem Morsealphabet an der Wand.', 'V-O-L-T-A.'),
  ],
  solution: [['click', 'maschinist'], ['click', 'mano1'], ['click', 'mano2'], ['click', 'mano3'], ['click', 'schrank'], ['code', 'schrank', MANO_CODE], ['use', 'sicherung', 'elektrotuer'], ['click', 'telegraf'], ['click', 'morsetafel'], ['click', 'elektrotuer'], ['code', 'morse', MORSEWORT]],
};

// ===========================================================================
// Raum 6: Der Rittersaal
// ===========================================================================
const RITTER = ['Kunibert', 'Adalbert', 'Gottfried', 'Hildegard'];
const WAPPEN = {
  stern: `<path d="M20 10 H80 V50 Q80 82 50 92 Q20 82 20 50 Z" fill="#2a5ab0"/><path d="M50 26 L56 44 L74 44 L60 55 L65 73 L50 62 L35 73 L40 55 L26 44 L44 44 Z" fill="#e8c030"/>`,
  rotgold: `<path d="M20 10 H50 V92 Q20 82 20 50 Z" fill="#c82a1a"/><path d="M50 10 H80 V50 Q80 82 50 92 Z" fill="#e8c030"/>`,
  goldrot: `<path d="M20 10 H50 V92 Q20 82 20 50 Z" fill="#e8c030"/><path d="M50 10 H80 V50 Q80 82 50 92 Z" fill="#c82a1a"/>`,
  silberrot: `<path d="M20 10 H80 V50 H20 Z" fill="#f0f0f0"/><path d="M20 50 H80 Q80 82 50 92 Q20 82 20 50 Z" fill="#c82a1a"/>`,
};
const WAPPEN_ORDER = ['goldrot', 'silberrot', 'stern', 'rotgold'];
const WAPPEN_CODE = ['stern', 'rotgold', 'goldrot', 'silberrot'];
const wSvg = (k) => svg(100, 100, `<rect width="100" height="100" rx="10" fill="#3a3a42"/>${WAPPEN[k].replace(/<path /g, '<path stroke="#1a1a1a" stroke-width="2" ')}`);
const chronik = karte(720, 520, `${head(720, 'Chronik der Burg Falkenstein')}${lines(['Ritter Kunibert führte in Blau einen goldenen Stern.', 'Ritter Adalbert: gespalten von Rot und Gold.', 'Ritter Gottfried: gespalten von Gold und Rot.', 'Ritterin Hildegard: geteilt von Silber und Rot.'], 50, 140, 25)}`, '#efe4c8');
const heraldik = karte(720, 520, `${head(720, 'Kleine Wappenkunde')}${lines(['Gold = gelb, Silber = weiß.', '', '„gespalten“ = senkrecht in zwei Hälften', '„geteilt“ = waagerecht in zwei Hälften', '', 'Die zuerst genannte Farbe steht vom Betrachter', 'aus gesehen links (bzw. oben).'], 50, 140, 26)}`);
const BURGJAHR = '1487';
const teppich = svg(500, 800, `<rect width="500" height="800" fill="#6a1a1a"/><rect x="20" y="20" width="460" height="760" fill="none" stroke="#c9a23a" stroke-width="8"/><path d="M120 520 V300 L160 260 V200 H200 V260 L250 220 L300 260 V200 H340 V260 L380 300 V520 Z" fill="#8a8478"/><rect x="225" y="420" width="50" height="100" fill="#2a1a10"/>${text(['Burg Falkenstein', 'erbaut im Jahre des Herrn', 'MCDLXXXVII'].map(esc), { x: 250, y: 600, size: 34, font: F.title, color: '#e8c030', anchor: 'middle', lh: 1.4 })}`);
const roemisch = karte(560, 360, `${head(560, 'Römische Zahlen')}${lines(['I = 1    V = 5    X = 10', 'L = 50    C = 100', 'D = 500    M = 1000', '', 'Steht ein kleineres Zeichen vor einem', 'größeren, wird es abgezogen: IV = 4.'], 280, 130, 25, { anchor: 'middle' })}`);

const rittersaal = {
  id: 'c15r6',
  title: 'Der Rittersaal',
  intro: 'Vier Rüstungen stehen Spalier, darüber hängen Banner und gekreuzte Schwerter. Die Tür zum Planetarium hat ein Brett mit vier leeren Wappenfeldern – und ein großes, altes Schlüsselloch.',
  auftrag: 'Die Tür zum Planetarium hat ein Wappenbrett und ein großes, altes Schlüsselloch. Der Wandteppich verrät, wann die Burg erbaut wurde – vielleicht hilft das bei der Truhe.',
  outro: 'Hinter der schweren Tür wird es dunkel – dann gehen über dir tausend Sterne auf. Du bist im Planetarium.',
  env: MUSEUM_ENV({ wall: { type: 'brick', base: '#6a6460' }, floor: { type: 'stonefloor', base: '#5a5650' }, ceiling: { type: 'beams', base: '#3a2a1a' }, lights: [{ pos: [0, 3.4, 0], color: '#ffe0b0', intensity: 2.0, dist: 10, shadow: true }] }),
  items: { burgschluessel: { name: 'Burgschlüssel', icon: 'burgschluessel', desc: 'Groß, schwer, aus Eisen.' } },
  views: { chronik: { title: 'Chronik', svg: chronik }, heraldik: { title: 'Wappenkunde', svg: heraldik }, teppich: { title: 'Wandteppich', svg: teppich }, roemisch: { title: 'Römische Zahlen', svg: roemisch } },
  locks: {
    wappen: { type: 'connect', title: 'Wappenbrett – welcher Schild gehört zu wem?', left: RITTER.map((r) => ({ id: 'r_' + r, label: r })), right: WAPPEN_ORDER.map((k) => ({ id: k, label: 'Schild', svg: wSvg(k) })), code: WAPPEN_CODE, clues: ['chronik', 'heraldik'],
      solve: gateSolve('burg_drin', 'Die vier Schilde rasten ein. Ein Riegel fährt zurück.', 'Die schwere Tür schwingt auf. Dahinter: Sterne.', 'mech') },
    truhe: { type: 'keypad', title: 'Truhe der Burgherren', length: 4, code: BURGJAHR, clues: ['teppich', 'roemisch'],
      solve: [['give', 'burgschluessel'], ['sound', 'unlock'], ['say', 'Die Truhe öffnet sich mit einem Ächzen. Darin liegt ein gewaltiger Eisenschlüssel.']] },
  },
  objects: [
    gate({ id: 'burgtuer', name: 'Tür mit Wappenbrett', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', color: '#3a2414', w: 1.4, h: 2.6 }, lock: 'wappen', item: 'burgschluessel', flag: 'burg_drin',
      useMsg: 'Der Burgschlüssel dreht sich knirschend. Jetzt fehlt nur noch das Wappenbrett.', needItemMsg: 'Die Wappen sitzen – aber das große Schloss ist noch zu.', exitMsg: 'Die schwere Tür schwingt auf. Dahinter: Sterne.' }),
    ...RITTER.map((r, i) => ({ id: 'ruestung_' + r, name: (r === 'Hildegard' ? 'Ritterin ' : 'Ritter ') + r, prop: 'armor', at: { wall: 1, x: -2.1 + i * 1.4, z: 0.4 }, p: { plume: ['#c82a1a', '#e8c030', '#2a5ab0', '#f0f0f0'][i] }, rules: [{ do: [['say', `Ein Namensschild: ${(r === 'Hildegard' ? 'Ritterin ' : 'Ritter ') + r}.`]] }] })),
    looker('teppich', 'Wandteppich', 'banner', { wall: 2, x: -1.2, y: 0.6 }, 'teppich', { w: 0.9, h: 1.6, art: 'teppich' }),
    locked('truhe', 'Truhe', 'chest', { wall: 2, x: 0.8, z: 0.35 }, 'truhe', 'Leer.', { color: '#3a2414' }),
    { prop: 'weapons', at: { wall: 2, x: 2.4, z: 0.05 } },
    looker('chronik', 'Chronik', 'book', { wall: 3, x: -1.0, y: 0.8, z: 0.3 }, 'chronik', { color: '#6a2a1a' }),
    { prop: 'lectern', at: { wall: 3, x: -1.0, z: 0.1 }, p: { art: 'chronik' } },
    looker('heraldik', 'Wappenkunde', 'paper', { wall: 3, x: 0.6, y: 1.3, z: 0.02 }, 'heraldik', { w: 0.6, h: 0.43, svg: heraldik }),
    looker('roemisch', 'Tafel', 'paper', { wall: 3, x: 1.9, y: 1.3, z: 0.02 }, 'roemisch', { w: 0.5, h: 0.32, svg: roemisch }),
    ...WAPPEN_ORDER.map((k, i) => ({ prop: 'panel', at: { wall: 0, x: -2.4 + (i % 2) * 0.6 + (i > 1 ? 4.2 : 0), y: 1.7 - Math.floor((i % 2)) * 0, z: 0.02 }, p: { w: 0.44, h: 0.44, svg: wSvg(k) } })),
  ],
  hints: [
    hint('ok:truhe', 'Der Wandteppich nennt das Baujahr der Burg – in römischen Zahlen.', 'Die Tafel erklärt die römischen Zahlzeichen.', 'M + CD + LXXX + VII = 1000 + 400 + 80 + 7 = 1487.'),
    hint('ok:wappen', 'Die Chronik beschreibt die Wappen der vier Ritter.', 'Die Wappenkunde erklärt „gespalten“ und „geteilt“ – und welche Farbe links steht.', 'Kunibert: Stern. Adalbert: Rot links. Gottfried: Gold links. Hildegard: Silber oben.'),
    hint('burg_drin', 'Das große Schlüsselloch …', 'Benutze den Burgschlüssel an der Tür.', 'Wähle den Schlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'teppich'], ['click', 'roemisch'], ['click', 'truhe'], ['code', 'truhe', BURGJAHR], ['use', 'burgschluessel', 'burgtuer'], ['click', 'chronik'], ['click', 'heraldik'], ['click', 'burgtuer'], ['code', 'wappen', WAPPEN_CODE]],
};

// ===========================================================================
// Raum 7: Das Planetarium
// ===========================================================================
const TIERKREIS = [
  ['Widder', '♈', [3, 21], [4, 20]], ['Stier', '♉', [4, 21], [5, 20]], ['Zwillinge', '♊', [5, 21], [6, 21]], ['Krebs', '♋', [6, 22], [7, 22]],
  ['Löwe', '♌', [7, 23], [8, 23]], ['Jungfrau', '♍', [8, 24], [9, 23]], ['Waage', '♎', [9, 24], [10, 23]], ['Skorpion', '♏', [10, 24], [11, 22]],
  ['Schütze', '♐', [11, 23], [12, 21]], ['Steinbock', '♑', [12, 22], [1, 20]], ['Wassermann', '♒', [1, 21], [2, 19]], ['Fische', '♓', [2, 20], [3, 20]],
];
const zSym = ([n, g]) => ({ id: n, label: n, svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#0e1430"/><text x="50" y="62" font-family="${F.serif}" font-size="44" text-anchor="middle" fill="#e8d8a0">${g}</text><text x="50" y="90" font-family="${F.serif}" font-size="13" text-anchor="middle" fill="#a8b0d0">${n}</text>`) });
const sternzeichen = (m, d) => TIERKREIS.find(([, , a, b]) => (a[0] === m && d >= a[1]) || (b[0] === m && d <= b[1]))[0];
const PERSONEN = [['Direktor Hahn', 6, 14], ['Kuratorin Lind', 7, 28], ['Hausmeister Kowalski', 10, 15]];
const STERN_CODE = PERSONEN.map(([, m, d]) => sternzeichen(m, d));
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const tierkreisTafel = svg(860, 860, `<rect width="860" height="860" fill="#060a1a"/><circle cx="430" cy="430" r="400" fill="#0e1430" stroke="#c9a23a" stroke-width="6"/><circle cx="430" cy="430" r="170" fill="#060a1a" stroke="#c9a23a" stroke-width="3"/>
  ${TIERKREIS.map(([n, g, a, b], i) => {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2 + Math.PI / 12;
    const x = 430 + Math.cos(ang) * 290;
    const y = 430 + Math.sin(ang) * 290;
    const l = (i / 12) * Math.PI * 2 - Math.PI / 2;
    return `<path d="M${430 + Math.cos(l) * 170} ${430 + Math.sin(l) * 170} L${430 + Math.cos(l) * 400} ${430 + Math.sin(l) * 400}" stroke="#c9a23a" stroke-width="2"/><text x="${x}" y="${y - 22}" font-family="${F.serif}" font-size="40" text-anchor="middle" fill="#e8d8a0">${g}</text><text x="${x}" y="${y + 14}" font-family="${F.title}" font-size="22" text-anchor="middle" fill="#e8d8a0">${n}</text><text x="${x}" y="${y + 40}" font-family="${F.serif}" font-size="16" text-anchor="middle" fill="#a8b0d0">${a[1]}.${a[0]}. – ${b[1]}.${b[0]}.</text>`;
  }).join('')}<text x="430" y="420" font-family="${F.title}" font-size="30" text-anchor="middle" fill="#e8d8a0">Tierkreis</text>`);
const personal = karte(640, 420, `${head(640, 'Unser Team – Geburtstage')}${lines(['Direktor Hahn ............ 14. Juni', 'Wachmann Sommer .......... 9. Dezember', 'Kuratorin Lind ........... 28. Juli', 'Restaurator Berger ....... 2. März', 'Hausmeister Kowalski ..... 15. Oktober'], 50, 140, 25)}`);
const projektorZettel = karte(560, 320, lines(['Projektor-Sperre:', 'Sternzeichen von Direktor,', 'Kuratorin und Hausmeister', '(in dieser Reihenfolge).'], 40, 70, 28, { font: F.hand }), '#fff8a0');
const UHR_CODE = ['9', '00'];
const uhrface = svg(400, 400, `<circle cx="200" cy="200" r="196" fill="#0e1430"/><circle cx="200" cy="200" r="180" fill="#e8e4d8"/>${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<path d="M${200 + Math.sin(a) * 150} ${200 - Math.cos(a) * 150} L${200 + Math.sin(a) * 172} ${200 - Math.cos(a) * 172}" stroke="#1a1a22" stroke-width="8"/>`; }).join('')}<path d="M200 200 L200 110" stroke="#1a1a22" stroke-width="10" stroke-linecap="round"/><path d="M200 200 L200 60" stroke="#1a1a22" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="200" r="10" fill="#c9a23a"/>`);
const programm = karte(640, 560, `${head(640, 'Programm heute Abend')}${lines(['19:30  „Die Milchstraße“ (45 Minuten)', '', 'danach 15 Minuten Pause', '', '„Polarlicht“ (30 Minuten)', '', 'direkt im Anschluss:', '„Schwarze Löcher“ – Nachtvorstellung', '', 'Die Kuppeltür öffnet sich nur, wenn die', 'Kuppeluhr auf den Beginn der', 'Nachtvorstellung gestellt ist.'], 50, 120, 25)}`);

const planetarium = {
  id: 'c15r7',
  title: 'Das Planetarium',
  intro: 'Eine Kuppel voller Sterne, ein mächtiger Projektor in der Mitte, Sitze ringsum. Die Tür zur Schatzkammer ist verriegelt, daneben eine Kuppeluhr.',
  auftrag: 'Die Tür zur Schatzkammer öffnet sich erst, wenn der Projektor läuft und die Kuppeluhr richtig steht. Am Projektor klebt ein Zettel.',
  outro: 'Hinter der Kuppeltür liegt ein Tresorraum aus Stahl. Die Vitrine in der Mitte ist leer – hier ist es passiert.',
  env: MUSEUM_ENV({ size: [7.0, 7.0, 4.2], wall: { type: 'panels', base: '#1a1e30' }, floor: { type: 'rubber', base: '#1a1a24' }, ceiling: { type: 'stars', base: '#04060e' }, fog: '#04060e', trim: null, particles: 'stars', ambient: 0.22, lights: [{ pos: [0, 3.8, 0], color: '#a0b0ff', intensity: 1.6, dist: 12, shadow: true }, { pos: [0, 1.6, 0], color: '#ffe0a0', intensity: 1.2, dist: 5 }] }),
  items: {},
  views: { uhrface: { title: 'Kuppeluhr', svg: uhrface }, tierkreis: { title: 'Tierkreis', svg: tierkreisTafel }, personal: { title: 'Geburtstagsliste', svg: personal }, projektor: { title: 'Zettel am Projektor', svg: projektorZettel }, programm: { title: 'Programm', svg: programm } },
  locks: {
    sterne: { type: 'dial', title: 'Projektor-Sperre – drei Sternzeichen', wheels: 3, alphabet: TIERKREIS.map(zSym), code: STERN_CODE, clues: ['projektor', 'personal', 'tierkreis'],
      solve: [['sound', 'power'], ['say', 'Der Projektor erwacht. Sternbilder wandern über die Kuppel.'], ['if', 'ok:uhr', EXIT_FX('Die Kuppeltür öffnet sich mit einem Zischen. Dahinter: ein schwerer Tresorraum.', 'hiss')]] },
    uhr: { type: 'clock', title: 'Kuppeluhr', wheels: 2, alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']], code: UHR_CODE, clues: ['programm'],
      solve: [['sound', 'tick'], ['say', 'Die Kuppeluhr rastet ein. Irgendwo klickt ein Riegel.'], ['if', 'ok:sterne', EXIT_FX('Die Kuppeltür öffnet sich mit einem Zischen. Dahinter: ein schwerer Tresorraum.', 'hiss')]] },
  },
  objects: [
    { id: 'kuppeltuer', name: 'Kuppeltür', prop: 'door', at: { wall: 0, x: 1.0 }, p: { style: 'metal', color: '#2a2e40', open: 'raus' }, rules: [{ do: [['say', 'Verriegelt. Ein Schild: „Öffnet nach Projektorstart und zur richtigen Uhrzeit.“']] }] },
    { id: 'kuppeluhr', name: 'Kuppeluhr', prop: 'wallclock', at: { wall: 0, x: -1.0, y: 1.8, z: 0.02 }, p: { r: 0.3, art: 'uhrface' }, rules: [{ if: '!ok:uhr', do: [['lock', 'uhr']] }, { do: [['say', 'Die Uhr steht richtig.']] }] },
    { id: 'projektor', name: 'Sternprojektor', prop: 'starprojector', at: { wall: 1, x: 0, z: 1.2 }, p: { on: 'ok:sterne' }, rules: [{ if: '!ok:sterne', do: [['lock', 'sterne']] }, { do: [['say', 'Der Projektor surrt.']] }] },
    looker('projzettel', 'Zettel am Projektor', 'paper', { wall: 1, x: 1.0, y: 1.0, z: 0.02 }, 'projektor', { w: 0.4, h: 0.23, svg: projektorZettel }),
    looker('tierkreis', 'Tierkreis-Tafel', 'panel', { wall: 2, x: 0, y: 1.0, z: 0.02 }, 'tierkreis', { w: 1.4, h: 1.4, round: true, frame: 'gold', svg: tierkreisTafel }),
    looker('personal', 'Geburtstagsliste', 'paper', { wall: 3, x: -1.2, y: 1.3, z: 0.02 }, 'personal', { w: 0.5, h: 0.33, svg: personal }),
    looker('programm', 'Programm', 'paper', { wall: 3, x: 0.8, y: 1.3, z: 0.02 }, 'programm', { w: 0.5, h: 0.44, svg: programm }),
    { prop: 'bench', at: { wall: 3, x: 0, z: 1.2 }, p: { len: 2.4, color: '#2a2a4a' } },
    { prop: 'globe', at: { wall: 2, x: 2.2, z: 0.5 } },
    { prop: 'orrery', at: { wall: 2, x: -2.2, z: 0.5 } },
  ],
  hints: [
    hint('ok:sterne', 'Am Projektor klebt ein Zettel: drei Sternzeichen.', 'Die Geburtstagsliste hängt an der Wand, die Tierkreis-Tafel zeigt die Zeiträume.', 'Hahn 14.6. Zwillinge, Lind 28.7. Löwe, Kowalski 15.10. Waage.'),
    hint('ok:uhr', 'Das Programm verrät, wann die Nachtvorstellung beginnt.', 'Rechne: 19:30 + 45 + 15 + 30 Minuten.', '21:00 – also 9:00 auf der Kuppeluhr.'),
  ],
  solution: [['click', 'projzettel'], ['click', 'personal'], ['click', 'tierkreis'], ['click', 'projektor'], ['code', 'sterne', STERN_CODE], ['click', 'programm'], ['click', 'kuppeluhr'], ['code', 'uhr', UHR_CODE]],
};

// ===========================================================================
// Raum 8: Die Schatzkammer
// ===========================================================================
const VERDAECHTIGE = [['Berger', 'Restaurator', 42, 'rot', 'links'], ['Hahn', 'Direktor', 42, 'braun', 'links'], ['Lind', 'Kuratorin', 38, 'rot', 'rechts'], ['Kowalski', 'Hausmeister', 45, 'rot', 'links'], ['Sommer', 'Wachmann', 42, 'rot', 'rechts']];
const TAETER = 'BERGER';
const HAARFARBE = { rot: '#c8502a', braun: '#5a3a1a' };
const personalakte = karte(900, 600, `${head(900, 'Personal mit Zugang zur Schatzkammer')}${VERDAECHTIGE.map(([n, j, s, h, hand], i) => `<g transform="translate(${30 + i * 172} 100)"><rect width="160" height="460" rx="10" fill="#e8e4da"/><circle cx="80" cy="80" r="44" fill="#e8c8a8"/><path d="M36 76 Q40 26 80 30 Q120 26 124 76 Q110 50 80 50 Q50 50 36 76 Z" fill="${HAARFARBE[h]}"/><text x="80" y="170" font-family="${F.title}" font-size="24" text-anchor="middle" fill="${INK}">${n}</text><text x="80" y="200" font-family="${F.serif}" font-size="17" text-anchor="middle" fill="#4a4a52">${j}</text>${lines([`Schuhgröße ${s}`, `Haar: ${h}`, `Hand: ${hand}`], 80, 260, 20, { anchor: 'middle', lh: 1.6 })}</g>`).join('')}`);
const spur = svg(500, 640, `<rect width="500" height="640" fill="#c8c0b0"/><path d="M250 70 Q330 80 330 230 Q330 330 300 400 Q300 560 250 580 Q200 560 200 400 Q170 330 170 230 Q170 80 250 70 Z" fill="#5a4a3a" opacity="0.75"/>${Array.from({ length: 8 }, (_, i) => `<path d="M190 ${130 + i * 50} H310" stroke="#c8c0b0" stroke-width="6" opacity="0.6"/>`).join('')}<text x="250" y="620" font-family="${F.mono}" font-size="22" text-anchor="middle" fill="${INK}">Spurensicherung: Größe 42</text>`);
const labor = karte(560, 360, lines(['Laborbefund', '', 'An der Vitrine gefunden:', 'ein einzelnes Haar, Farbe: rot.'], 40, 70, 28), '#fff');
const kratzer = svg(600, 420, `<rect width="600" height="420" fill="#9aa4ac"/><rect x="250" y="140" width="100" height="140" rx="8" fill="#6a7078"/><circle cx="300" cy="200" r="18" fill="#2a2a2a"/><rect x="296" y="210" width="8" height="30" fill="#2a2a2a"/>${[0, 1, 2, 3].map((i) => `<path d="M${200 + i * 8} ${160 + i * 20} l40 ${10 + i * 4}" stroke="#e8eef2" stroke-width="3"/>`).join('')}${lines(['Kratzspuren links vom Schloss –', 'typisch für Linkshänder.'], 300, 340, 24, { anchor: 'middle' })}`);
const katalog = karte(640, 400, `${head(640, 'Katalog Nr. 1')}${lines(['Die Sternenkrone', 'Gold, Saphire, 14 Diamanten', 'Gewicht: 1250 Gramm', '', 'Der Tresor öffnet sich, wenn die Waage', 'genau das Gewicht der Krone trägt.'], 320, 130, 26, { anchor: 'middle' })}`);
const GEWICHTE = [150, 300, 350, 550, 750];
const KRONE = [150, 350, 750];

const schatz = {
  id: 'c15r8',
  title: 'Die Schatzkammer',
  intro: 'Die Vitrine der Sternenkrone – leer, das Glas zerkratzt. Ein Fußabdruck auf dem Marmor. Dahinter ein Tresor mit Waage. Jemand aus dem Museum war das. Aber wer?',
  auftrag: 'Finde heraus, wer die Sternenkrone gestohlen hat, und setze einen Notruf ab. Wer auch immer es war, hat Spuren hinterlassen – an der Vitrine und auf dem Boden.',
  outro: 'Blaulicht flackert durch die Fenster, als die Panzertür aufschwingt. Die Nacht im Museum ist vorbei – und die Sternenkrone ist wieder in Sicherheit.',
  env: MUSEUM_ENV({ wall: { type: 'metal', base: '#3a3c44' }, floor: { type: 'tiles', base: '#e8e4dc' }, ceiling: { type: 'panels', base: '#2a2c34' }, lights: [{ pos: [0, 3.4, 0], color: '#e0e8ff', intensity: 2.0, dist: 10, shadow: true }, { pos: [0, 2.6, -1.6], color: '#ffe0a0', intensity: 1.4, dist: 4 }] }),
  items: Object.fromEntries(GEWICHTE.map((n) => ['gew' + n, { name: `Messinggewicht ${n} g`, icon: 'gew' + n, desc: `${n} Gramm.` }])),
  views: { personalakte: { title: 'Personalakte', svg: personalakte }, spur: { title: 'Fußabdruck', svg: spur }, labor: { title: 'Laborbefund', svg: labor }, kratzer: { title: 'Kratzspuren', svg: kratzer }, katalog: { title: 'Katalog', svg: katalog } },
  locks: {
    notruf: { type: 'text', title: 'Notrufsystem – Name der Täterin oder des Täters', length: TAETER.length, code: TAETER, clues: ['personalakte', 'spur', 'labor', 'kratzer'], style: 'terminal',
      solve: [['sound', 'beep'], ['say', 'NOTRUF GESENDET: „Täter: Berger“. Irgendwo draußen heulen Sirenen auf.'], ['if', 'ok:waage', EXIT_FX('Die Polizei stürmt herein – und findet dich, die Sternenkrone in den Händen. Berger wird noch am Hinterausgang geschnappt.', 'success')]] },
    waage: { type: 'subset', title: 'Tresorwaage', unit: 'g', target: 1250, weights: GEWICHTE.map((n) => ({ item: 'gew' + n, value: n })), code: KRONE.map((n) => 'gew' + n), needItems: KRONE.map((n) => 'gew' + n), clues: ['katalog'],
      solve: [...KRONE.map((n) => ['take', 'gew' + n]), ['sound', 'unlock'], ['say', 'Die Waage pendelt sich ein. Der Tresor öffnet sich – und darin liegt, funkelnd, die Sternenkrone! Wer auch immer sie gestohlen hat, wollte sie wohl später abholen.'], ['if', 'ok:notruf', EXIT_FX('Die Polizei stürmt herein – und findet dich, die Sternenkrone in den Händen. Berger wird noch am Hinterausgang geschnappt.', 'success')]] },
  },
  objects: [
    { id: 'ausgang', name: 'Panzertür', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'metal', color: '#4a4c54', open: 'raus' }, rules: [{ do: [['say', 'Fest verriegelt. Nur die Polizei kann sie von außen öffnen.']] }] },
    { id: 'terminal', name: 'Notrufsystem', prop: 'computer', at: { wall: 0, x: -1.4, y: 0.76, z: 0.35 }, p: { art: 'katalog' }, rules: [{ if: '!ok:notruf', do: [['lock', 'notruf']] }, { do: [['say', 'Der Notruf ist abgesetzt.']] }] },
    { prop: 'table', at: { wall: 0, x: -1.4, z: 0.05 }, p: { w: 1.0, d: 0.6, metal: true } },
    looker('kratzer', 'Leere Vitrine', 'vitrine', { wall: 1, x: 0, z: 0.6 }, 'kratzer', { w: 0.8, h: 1.6, d: 0.7 }),
    looker('spur', 'Fußabdruck', 'paper', { wall: 1, x: 1.0, y: 0.01, z: 1.1 }, 'spur', { flat: true, w: 0.3, h: 0.38, svg: spur }),
    looker('labor', 'Laborbefund', 'paper', { wall: 1, x: 1.8, y: 1.3, z: 0.02 }, 'labor', { w: 0.4, h: 0.26, svg: labor }),
    looker('personalakte', 'Personalakte', 'pinboard', { wall: 2, x: 0, y: 1.0, z: 0.02 }, 'personalakte', { lit: true }),
    { id: 'tresor', name: 'Tresor mit Waage', prop: 'safe', at: { wall: 3, x: 0, z: 0.2 }, rules: [{ if: '!ok:waage', do: [['lock', 'waage']] }, { do: [['say', 'Der Tresor ist offen.']] }] },
    looker('katalog', 'Katalog', 'paper', { wall: 3, x: -1.2, y: 1.3, z: 0.02 }, 'katalog', { w: 0.5, h: 0.31, svg: katalog }),
    pickup('gew150', 'Gewicht', 'urn', { wall: 3, x: 1.2, y: 0, z: 0.3 }, 'gew150', 'Ein Messinggewicht: 150 g.', { color: '#a8843a', h: 0.12 }),
    pickup('gew300', 'Gewicht', 'urn', { wall: 3, x: 1.5, y: 0, z: 0.3 }, 'gew300', 'Ein Messinggewicht: 300 g.', { color: '#a8843a', h: 0.15 }),
    search('kiste', 'Werkzeugkiste', 'toolbox', { wall: 2, x: -2.0, z: 0.4 }, 'gew350', 'Unter den Werkzeugen: ein Messinggewicht, 350 g.', 'Nur Werkzeug.'),
    pickup('gew550', 'Gewicht', 'urn', { wall: 2, x: 1.8, y: 0, z: 0.3 }, 'gew550', 'Ein Messinggewicht: 550 g.', { color: '#a8843a', h: 0.18 }),
    search('rucksack', 'Zurückgelassene Tasche', 'suitcase', { wall: 1, x: -1.8, z: 0.4 }, 'gew750', 'Die Tasche des Diebes? Darin: Handschuhe, ein Glasschneider – und ein Gewicht, 750 g.', 'Leer.'),
  ],
  hints: [
    hint('ok:notruf', 'Drei Spuren: Fußabdruck, Haar, Kratzer.', 'Vergleiche sie mit der Personalakte an der Pinnwand.', 'Größe 42, rote Haare, Linkshänder: Berger.'),
    hint('ok:waage', 'Der Katalog nennt das Gewicht der Krone.', 'Sammle alle Gewichte. Eins steckt in der Werkzeugkiste, eins in der Tasche.', '150 + 350 + 750 = 1250.'),
  ],
  solution: [['click', 'spur'], ['click', 'labor'], ['click', 'kratzer'], ['click', 'personalakte'], ['click', 'terminal'], ['code', 'notruf', TAETER], ['click', 'katalog'], ['click', 'gew150'], ['click', 'gew300'], ['click', 'kiste'], ['click', 'gew550'], ['click', 'rucksack'], ['click', 'tresor'], ['code', 'waage', KRONE.map((n) => 'gew' + n)]],
};

export default {
  id: 'c15',
  title: 'Museum bei Nacht',
  subtitle: 'Kapitel XV',
  theme: 'museum',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="#0e0e14"/><path d="M80 70 L200 20 L320 70 Z" fill="#8a847a"/><rect x="90" y="70" width="220" height="12" fill="#a8a294"/>${[110, 150, 190, 230, 270].map((x) => `<rect x="${x}" y="82" width="16" height="70" fill="#c8c0b0"/>`).join('')}<rect x="80" y="150" width="240" height="12" fill="#a8a294"/>
    <circle cx="200" cy="52" r="10" fill="#ffd060"/><path d="M185 52 L200 36 L215 52" stroke="#ffd060" stroke-width="3" fill="none"/>${[0, 1, 2].map((i) => `<rect x="${126 + i * 40}" y="96" width="24" height="40" fill="#ffe0a0" opacity="${0.3 + i * 0.2}"/>`).join('')}
    <circle cx="350" cy="30" r="14" fill="#f0f0e0"/></svg>`,
  prolog: [
    'Ein langer Tag im Stadtmuseum. Du setzt dich nur kurz auf eine Bank in der Eingangshalle, unter das große Dinosaurierskelett …',
    'Als du aufwachst, ist es Nacht. Die Türen sind verriegelt, die Lichter aus. Und aus dem Funkgerät eines Wachmanns knistert es: „Alarm im Westflügel – die Sternenkrone ist weg!“',
    'Draußen hört dich niemand. Wenn du hier rauswillst, musst du dich durch das ganze Museum arbeiten – Saal für Saal. Und vielleicht findest du dabei sogar die Krone. Der erste Schritt: die Tür zum Ostflügel mit ihrem Kartenleser.',
  ],
  epilog: 'Am nächsten Morgen steht es in allen Zeitungen: „Museumsgast fasst Kronendieb!“ Direktor Hahn schüttelt dir die Hand und schenkt dir eine Jahreskarte. Und die Bank unter dem Dinosaurier trägt seitdem ein kleines Messingschild – mit deinem Namen.',
  rooms: [foyer, aegypten, galerie, natur, technik, rittersaal, planetarium, schatz],
};
