// Kapitel IV – Die Schwarze Möwe (Piratenschiff)
import { F, svg, text, paper, esc, I, clockFace } from './art.js';
import { DIGITS, note, addIcons, ico, pickup, search, looker, locked, useOn, gate, EXIT_FX, hint } from './kit.js';
// Wie gateSolve, aber die Zwischenmeldung erscheint nur, solange das zweite Schloss noch zu ist.
const gateStep = (flag, msg, exitMsg, sound = 'door') => [['if', flag, EXIT_FX(exitMsg, sound), [['say', msg]]]];


const SHIP_ENV = (extra = {}) => ({
  size: [5.6, 5.6, 2.7],
  wall: { type: 'wood', base: '#5a3a20' },
  floor: { type: 'planks', base: '#5a3a1e' },
  ceiling: { type: 'beams', base: '#3a2414' },
  fog: '#0a0705',
  ambient: 0.16,
  exposure: 1.0,
  particles: 'dust',
  sway: 0.012,
  trim: '#2a1608',
  ...extra,
});
const INK = '#2b1d12';

// ---------- Symbole ----------
const S = {
  anker: (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s / 100})" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"><circle cx="50" cy="14" r="8"/><path d="M50 22 V88 M30 36 H70 M16 62 Q22 92 50 90 Q78 92 84 62"/><path d="M10 66 L16 58 L24 66 M90 66 L84 58 L76 66"/></g>`,
  kompass: (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s / 100})" stroke="${c}" stroke-width="6" fill="none"><circle cx="50" cy="50" r="40"/><path d="M50 8 L58 50 L50 92 L42 50 Z M8 50 L50 42 L92 50 L50 58 Z" fill="${c}" fill-opacity="0.25"/></g>`,
  moewe: (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s / 100})" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"><path d="M6 46 Q28 22 50 52 Q72 22 94 46"/></g>`,
  fass: (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s / 100})" stroke="${c}" stroke-width="6" fill="none"><path d="M26 10 Q14 50 26 90 H74 Q86 50 74 10 Z"/><path d="M20 30 H80 M18 70 H82"/></g>`,
};
const tally = (x, y, n, c = INK, h = 50) => {
  let g = '';
  for (let i = 0; i < n; i++) {
    const grp = Math.floor(i / 5);
    const k = i % 5;
    const gx = x + grp * 70;
    if (k < 4) g += `<path d="M${gx + k * 13} ${y} l${(i * 7) % 5 - 2} ${h}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    else g += `<path d="M${gx - 8} ${y + h * 0.75} L${gx + 50} ${y + h * 0.2}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  }
  return g;
};
const woodBg = (w, h, inner, base = '#6a4426') => svg(w, h, `<rect width="${w}" height="${h}" fill="${base}"/>${Array.from({ length: Math.ceil(h / 70) }, (_, i) => `<rect y="${i * 70}" width="${w}" height="68" fill="#000" opacity="${0.05 + (i % 3) * 0.04}"/><path d="M0 ${i * 70 + 69} H${w}" stroke="#2a1608" stroke-width="2"/>`).join('')}${inner}`);
const chalkBoard = (w, h, inner) => svg(w, h, `<rect width="${w}" height="${h}" rx="10" fill="#4a2c16"/><rect x="18" y="18" width="${w - 36}" height="${h - 36}" fill="#1e2420"/>${inner}`);

addIcons({
  loeffel: I(`<ellipse cx="22" cy="20" rx="12" ry="15" fill="#b8bcc4" stroke="#555" stroke-width="2"/><path d="M28 32 L52 58" stroke="#9aa0a8" stroke-width="6" stroke-linecap="round"/>`),
  nagel: I(`<path d="M14 14 L40 40 Q48 48 44 56" stroke="#7a7f88" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="6" y="8" width="16" height="6" rx="2" fill="#5a5f68" transform="rotate(45 14 11)"/>`),
  schnur: ico.tool('rope'),
  angel: I(`<path d="M10 56 L44 10" stroke="#b09060" stroke-width="3"/><path d="M44 10 Q52 30 46 42 Q42 50 36 46" stroke="#7a7f88" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  kajuetenschluessel: ico.key('#d8b040'),
  zellenschluessel: ico.key('#6a6e75', 'square'),
  laterne_aus: I(`<rect x="22" y="18" width="20" height="30" rx="4" fill="#556" fill-opacity="0.5" stroke="#8a6a2a" stroke-width="3"/><path d="M20 18 H44 L38 10 H26 Z M22 48 H42 V54 H22 Z" fill="#8a6a2a"/>`),
  laterne: ico.tool('lamp'),
  brechstange: ico.tool('crowbar'),
  flaggenbuch: ico.book('#2a3a6a', 'FLAGGEN'),
  kurbel: I(`<path d="M14 50 V20 H44" stroke="#6a6e75" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="40" y="14" width="10" height="20" rx="4" fill="#6a4a2a"/><circle cx="14" cy="50" r="7" fill="#444"/>`),
  krug_rum: I(`<path d="M18 14 H42 V54 Q42 58 38 58 H22 Q18 58 18 54 Z" fill="#8a5a2a" stroke="#3a2010" stroke-width="2"/><path d="M42 22 Q54 24 54 34 Q54 44 42 46" stroke="#3a2010" stroke-width="4" fill="none"/><rect x="18" y="14" width="24" height="6" fill="#c08040"/><path d="M20 12 Q30 6 40 12" stroke="#e0c080" stroke-width="2" fill="none"/>`),
  bierkrug: I(`<path d="M18 14 H42 V54 Q42 58 38 58 H22 Q18 58 18 54 Z" fill="#8a5a2a" stroke="#3a2010" stroke-width="2"/><path d="M42 22 Q54 24 54 34 Q54 44 42 46" stroke="#3a2010" stroke-width="4" fill="none"/>`),
  zunder: I(`<rect x="12" y="22" width="40" height="28" rx="4" fill="#7a5a30" stroke="#3a2010" stroke-width="2"/><rect x="18" y="14" width="22" height="10" rx="3" fill="#888"/><path d="M42 18 L50 10" stroke="#ff9020" stroke-width="3"/>`),
  suppe: I(`<path d="M8 30 H56 Q54 52 32 54 Q10 52 8 30 Z" fill="#e8e4dc" stroke="#555" stroke-width="2"/><ellipse cx="32" cy="30" rx="24" ry="6" fill="#c0702a"/><path d="M24 22 Q26 14 22 8 M34 22 Q36 14 32 8" stroke="#ccc" stroke-width="2" fill="none"/>`),
  logbuch: ico.book('#4a2a14', 'LOG'),
  fensterschluessel: ico.key('#b0b4bc', 'square'),
  schatzkarte: I(`<path d="M8 14 L24 8 L40 14 L56 8 V50 L40 56 L24 50 L8 56 Z" fill="#e8d4a0" stroke="#7a5a2a" stroke-width="2"/><path d="M24 8 V50 M40 14 V56" stroke="#a08050" stroke-width="1.5"/><path d="M30 34 l6 6 m0 -6 l-6 6" stroke="#c02020" stroke-width="3"/><path d="M12 44 Q20 30 30 37" stroke="#7a5a2a" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>`),
  marlspieker: I(`<path d="M10 54 L50 14" stroke="#9aa0a8" stroke-width="6" stroke-linecap="round"/><path d="M50 14 L56 8" stroke="#c8ccd4" stroke-width="3"/><circle cx="12" cy="52" r="6" fill="#5a3a1a"/>`),
  apfel: I(`<circle cx="32" cy="36" r="18" fill="#c02a20"/><path d="M32 18 Q34 10 38 8" stroke="#5a3a1a" stroke-width="3" fill="none"/><path d="M34 16 Q44 10 46 18 Q38 20 34 16 Z" fill="#4a8a2a"/>`),
});

// ===========================================================================
// Raum 1: Die Brigg
// ===========================================================================
const ritzungen = woodBg(900, 520, `
  <text x="450" y="60" font-family="${F.hand}" font-size="34" text-anchor="middle" fill="#e8d8b0" opacity="0.75">Ritzungen in den Planken</text>
  ${[['anker', 6], ['kompass', 4], ['moewe', 3], ['fass', 8]].map(([s, n], i) => `<g opacity="0.85">${S[s](60, 100 + i * 100, 80, '#e8d8b0')}${tally(180, 116 + i * 100, n, '#e8d8b0', 50)}</g>`).join('')}
  <g opacity="0.35">${tally(620, 120, 12, '#e8d8b0', 36)}<text x="640" y="200" font-family="${F.hand}" font-size="26" fill="#e8d8b0">Tage …</text></g>
  <path d="M600 330 L860 300 M610 360 L840 420 M650 470 Q720 440 800 480" stroke="#e8d8b0" stroke-width="3" opacity="0.25"/>`);
const zettelBrigg = note(['Wer das hier findet:', '', 'Den Code der Kette habe ich in die', 'Planken geritzt – aber durcheinander,', 'damit die Wache nichts merkt.', '', 'Richtig herum heißt es:', 'Möwe – Anker – Fass – Kompass.', '', '              – J.'], { w: 560, size: 30 });

const brigg = {
  id: 'c4r1',
  title: 'Die Brigg',
  intro: 'Du erwachst auf feuchtem Stroh. Vor dir Gitterstäbe, irgendwo gluckert Wasser. Die Wache ist nirgends zu sehen.',
  auftrag: 'Raus aus der Zelle! Die Gittertür hält eine Kette mit Zahlenschloss – und ein Türschloss, dessen Schlüssel unerreichbar draußen hängt. Durchsuche zuerst dein Lager: Vielleicht hat ein früherer Gefangener etwas hinterlassen.',
  outro: 'Auf Zehenspitzen schleichst du an der leeren Wachstube vorbei. Eine Leiter führt in den Laderaum – von dort geht es ungesehen weiter nach oben.',
  env: SHIP_ENV({ size: [5.0, 5.2, 2.6], ambient: 0.13, lights: [{ pos: [0, 2.2, -1.6], color: '#ffb060', intensity: 3.5, dist: 7, shadow: true }, { pos: [0, 2.0, 1.2], color: '#ffd8a0', intensity: 1.4, dist: 5 }] }),
  items: {
    zettel: { name: 'Zerknitterter Zettel', icon: 'zettel', desc: 'Eine Nachricht eines früheren Gefangenen.', view: 'zettel' },
    loeffel: { name: 'Blechlöffel', icon: 'loeffel', desc: 'Ein verbeulter Löffel. Der Stiel ist ziemlich stabil.' },
    nagel: { name: 'Krummer Nagel', icon: 'nagel', desc: 'Ein langer, gebogener Nagel – fast wie ein Haken.' },
    schnur: { name: 'Lange Schnur', icon: 'schnur', desc: 'Eine lange, feste Schnur aus der Hängematte.' },
    angel: { name: 'Behelfsangel', icon: 'angel', desc: 'Schnur mit Nagelhaken. Damit kommst du weiter, als dein Arm reicht.' },
    zellenschluessel: { name: 'Zellenschlüssel', icon: 'zellenschluessel', desc: 'Ein schwerer Eisenschlüssel.' },
  },
  views: {
    ritzungen: { title: 'Ritzungen in der Wand', svg: ritzungen },
    zettel: { title: 'Zerknitterter Zettel', svg: zettelBrigg },
  },
  locks: {
    kette: { type: 'dial', title: 'Kette – Zahlenschloss', wheels: 4, alphabet: DIGITS, code: '3684', clues: ['zettel', 'ritzungen'], solve: gateStep('aufgesperrt', 'Das Zahlenschloss springt auf, rasselnd rutscht die Kette zu Boden. Jetzt hält nur noch das Türschloss – und dessen Schlüssel hängt draußen am Brett.', 'Die Gittertür schwingt auf. Leise schleichst du hinaus.') },
  },
  combos: [{ a: 'nagel', b: 'schnur', do: [['take', 'nagel'], ['take', 'schnur'], ['give', 'angel'], ['say', 'Du knotest den krummen Nagel an die Schnur – eine Behelfsangel!']] }],
  objects: [
    gate({ id: 'tuer', name: 'Gittertür', prop: 'bars', at: { wall: 0, z: 1.3 }, p: { w: 5.0, h: 2.6, doorX: -0.6, doorW: 0.95, chain: '!ok:kette' }, lock: 'kette', item: 'zellenschluessel', flag: 'aufgesperrt',
      useMsg: 'Der Schlüssel dreht sich knirschend im Türschloss. Jetzt hält nur noch die Kette mit dem Zahlenschloss.', needItemMsg: 'Die Kette ist ab – aber das Türschloss ist noch zu. Ohne Schlüssel geht es nicht.', exitMsg: 'Die Gittertür schwingt auf. Leise schleichst du hinaus.' }),
    { id: 'brett', name: 'Schlüsselbrett', prop: 'paper', at: { wall: 0, x: 1.6, y: 1.25, z: 0.02 }, p: { w: 0.45, h: 0.3, svg: woodBg(300, 200, `<circle cx="150" cy="60" r="10" fill="#222"/>`) }, rules: [
      { use: 'angel', if: '!got_key', do: [['set', 'got_key'], ['give', 'zellenschluessel'], ['sound', 'pickup'], ['say', 'Beim dritten Versuch hakt der Nagel im Schlüsselring ein. Langsam ziehst du ihn durch die Gitterstäbe – geschafft!']] },
      { if: '!got_key', do: [['say', 'Am Haken hängt ein Schlüssel – gut zwei Meter hinter den Gitterstäben. Mit dem Arm kommst du nicht heran.']] },
      { do: [['say', 'Der Haken ist leer.']] },
    ] },
    { prop: 'paper', at: { wall: 0, x: 1.6, y: 1.12, z: 0.03 }, show: '!got_key', p: { w: 0.22, h: 0.22, svg: I(`<circle cx="32" cy="10" r="5" fill="#222"/><g transform="rotate(90 32 32)"><circle cx="18" cy="32" r="11" fill="none" stroke="#8a8e94" stroke-width="6"/><path d="M29 32 H56 M48 32 V42 M54 32 V40" stroke="#8a8e94" stroke-width="6" stroke-linecap="round"/></g>`) } },
    search('strohsack', 'Strohsack', 'cushions', { wall: 2, x: -1.4, z: 0.25 }, 'zettel', 'Im Stroh knistert Papier – ein zerknitterter Zettel!', 'Nur noch piksendes Stroh.', { colors: ['#b8a060', '#a89050'], n: 2 }),
    looker('ritzungen', 'Ritzungen', 'paper', { wall: 3, x: 0.6, y: 0.9, z: 0.01 }, 'ritzungen', { w: 1.1, h: 0.63, svg: ritzungen }),
    pickup('napf', 'Blechnapf', 'tray', { wall: 2, x: 1.0, y: 0.54, z: 0.35 }, 'loeffel', 'Im Napf klebt noch Haferbrei – und ein Löffel.', {}),
    { prop: 'crate', at: { wall: 2, x: 1.0, z: 0.35 }, p: { s: 0.6 } },
    useOn('planke', 'Lose Wandplanke', 'box', { wall: 3, x: -1.4, y: 0.15 }, 'loeffel', [['give', 'nagel'], ['sound', 'mech'], ['say', 'Mit dem Löffelstiel hebelst du die Planke ab. Dahinter steckt ein langer, krummer Nagel. Den nimmst du mit.']], 'Eine Wandplanke wackelt. Mit bloßen Fingern bekommst du sie nicht ab.', { w: 0.24, h: 1.0, d: 0.06, color: '#7a5030' }, { after: [['say', 'Hinter der Planke ist nichts mehr.']] }),
    search('haengematte', 'Zerfetzte Hängematte', 'hammock', { wall: 1, x: 0.2 }, 'schnur', 'Du ziehst eine lange, feste Schnur aus dem ausgefransten Netz.', 'Die Hängematte ist jetzt endgültig hinüber.', { w: 1.9, blanket: false }),
    { prop: 'barrels', at: { wall: 0, x: 1.9, z: 0.45 }, p: { n: 2 } },
    { prop: 'swinglamp', at: { ceiling: true, x: 0.3, z: -2.1 }, p: { len: 0.5, intensity: 1.8 } },
    { prop: 'porthole', at: { wall: 1, x: 1.5, y: 1.6 }, p: { r: 0.18 } },
    { prop: 'rope', at: { wall: 2, x: 1.9, z: 0.3 } },
    { prop: 'cobweb', at: { wall: 2, x: -2.45, y: 2.58 } },
    { prop: 'barrel', at: { wall: 3, x: 1.6, z: 0.4 }, p: { color: '#4a2a14' } },
    { prop: 'candles', at: { wall: 2, x: 0.2, z: 0.4 }, p: { n: 2 } },
    { prop: 'moths', at: { wall: 0, x: 0.3, y: 1.45, z: 0.5 } },
    { prop: 'net', at: { wall: 2, x: 0.3, y: 2.4 }, p: { w: 2.2, h: 1.0 } },
    { prop: 'cat', at: { wall: 1, x: -1.6, z: 0.6 } },
  ],
  hints: [
    hint('found_strohsack', 'Wo hat der letzte Gefangene geschlafen?', 'Der Strohsack in der Ecke sieht durchwühlt aus.', 'Klicke auf den Strohsack.'),
    hint('ok:kette', 'Der Zettel verrät die Reihenfolge, die Wand die Zahlen.', 'Zähle die Striche neben jedem Symbol in den Ritzungen.', 'Möwe 3, Anker 6, Fass 8, Kompass 4 → 3684.'),
    hint('got_napf', 'Der Schlüssel hängt unerreichbar draußen. Du brauchst etwas Langes mit Haken. Fang mit dem Essnapf an.', 'Im Napf liegt ein Löffel.', 'Klicke auf den Blechnapf.'),
    hint('has:nagel', 'Eine Planke wackelt. Womit könnte man sie anheben?', 'Der Löffelstiel taugt als Hebel.', 'Wähle den Löffel und klicke auf die lose Planke.'),
    hint('found_haengematte', 'Ein Haken allein reicht nicht – es fehlt etwas Langes, Biegsames.', 'Die Hängematte ist aus Schnur geknüpft.', 'Klicke auf die zerfetzte Hängematte.'),
    hint('has:angel', 'Nagel und Schnur …', 'Daraus lässt sich eine Angel bauen.', 'Wähle den Nagel und klicke im Inventar auf die Schnur.'),
    hint('got_key', 'Jetzt kommst du an den Schlüssel heran.', 'Er hängt am Schlüsselbrett hinter den Gittern.', 'Wähle die Behelfsangel und klicke auf das Schlüsselbrett.'),
    hint('aufgesperrt', 'Der Schlüssel passt in die Gittertür.', 'Benutze ihn an der Tür.', 'Wähle den Zellenschlüssel und klicke auf die Gittertür.'),
  ],
  solution: [['click', 'strohsack'], ['inspect', 'zettel'], ['click', 'ritzungen'], ['click', 'napf'], ['use', 'loeffel', 'planke'], ['click', 'haengematte'], ['combine', 'nagel', 'schnur'], ['use', 'angel', 'brett'], ['use', 'zellenschluessel', 'tuer'], ['click', 'tuer'], ['code', 'kette', '3684']],
};

// ===========================================================================
// Raum 2: Der Laderaum
// ===========================================================================
const LADUNG = { M: ['MEHL', '#e8e0c8'], Ö: ['ÖL', '#c8a040'], W: ['WASSER', '#8ab0d0'], E: ['ESSIG', '#b0c070'] };
const fassStapel = (() => {
  // 18 Fässer in Pyramide: Mehl 7, Öl 5, Wasser 4, Essig 2
  const order = 'WMÖMEWMÖMWÖMEMÖWÖM'.split('');
  let g = '';
  let k = 0;
  const rows = [6, 5, 4, 3];
  rows.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const cx = 450 - ((n - 1) * 120) / 2 + i * 120;
      const cy = 560 - r * 110;
      const t = order[k++];
      g += `<circle cx="${cx}" cy="${cy}" r="54" fill="#7a4a22" stroke="#2a1608" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="#3a2210" stroke-width="3"/>`;
      g += `<text x="${cx}" y="${cy + 9}" font-family="${F.mono}" font-size="${LADUNG[t][0].length > 4 ? 19 : 24}" text-anchor="middle" fill="${LADUNG[t][1]}">${LADUNG[t][0]}</text>`;
    }
  });
  return svg(900, 640, `<rect width="900" height="640" fill="#1a120a"/><rect y="610" width="900" height="30" fill="#3a2410"/>${g}`);
})();
const ladeliste = note(['LADELISTE – Schwarze Möwe', '', 'Fässer: siehe Stapel achtern.', 'Kisten: Tuch, Tabak, Kanonenkugeln.', '', 'Losung für die Luke (nur Offiziere!):', 'die Anfangsbuchstaben unserer Fässer,', 'vom größten Vorrat zum kleinsten.', '', '                      – Quartiermeister'], { w: 600, font: F.mono, size: 24, kind: 'old' });

const laderaum = {
  id: 'c4r2',
  title: 'Der Laderaum',
  intro: 'Fässer, Kisten, Taue – und es raschelt in den Ecken. Eine Luke führt nach oben, aber sie ist verriegelt.',
  auftrag: 'Die Luke nach oben ist mit einem Buchstabenschloss und einem verklemmten Riegel gesichert. Die Ladeliste neben der Luke verrät, wie die Losung entsteht.',
  outro: 'Du drückst die Luke einen Spalt auf und spähst hinaus: das Kanonendeck, menschenleer. Von oben dringt Gegröle herab – die Mannschaft feiert.',
  env: SHIP_ENV({ size: [6.0, 6.0, 2.6], ambient: 0.12, lights: [{ pos: [-1.2, 2.2, 0.8], color: '#ffb060', intensity: 3.2, dist: 8, shadow: true }] }),
  items: {
    laterne_aus: { name: 'Laterne (aus)', icon: 'laterne_aus', desc: 'Eine Öllaterne. Es ist noch Öl darin, aber sie brennt nicht.' },
    streichhoelzer: { name: 'Zündhölzer', icon: 'streichhoelzer', desc: 'Eine Schachtel Zündhölzer.' },
    laterne: { name: 'Laterne', icon: 'laterne', desc: 'Eine brennende Öllaterne.' },
    brechstange: { name: 'Brechstange', icon: 'brechstange', desc: 'Eine schwere Brechstange aus Eisen.' },
  },
  views: { stapel: { title: 'Fassstapel', svg: fassStapel }, ladeliste: { title: 'Ladeliste', svg: ladeliste } },
  locks: {
    luke: {
      type: 'dial', title: 'Luke – Buchstabenschloss', wheels: 4,
      alphabet: ['A', 'E', 'K', 'L', 'M', 'O', 'Ö', 'R', 'S', 'T', 'W', 'Z'],
      code: ['M', 'Ö', 'W', 'E'], clues: ['stapel', 'ladeliste'],
      solve: gateStep('riegel_ab', 'Klick! Das Buchstabenschloss springt auf. Doch der rostige Riegel darunter rührt sich nicht – da hilft nur ein kräftiger Hebel.', 'Du stemmst die Luke auf und kletterst nach oben.'),
    },
  },
  combos: [{ a: 'laterne_aus', b: 'streichhoelzer', do: [['take', 'laterne_aus'], ['take', 'streichhoelzer'], ['give', 'laterne'], ['sound', 'match'], ['say', 'Du zündest den Docht an. Warmes Licht flackert auf.']] }],
  objects: [
    gate({ id: 'luke', name: 'Luke nach oben', prop: 'door', at: { wall: 0, x: 0.4 }, p: { style: 'wood', w: 1.0, h: 1.9, deco: 'letters' }, lock: 'luke', item: 'brechstange', flag: 'riegel_ab',
      useMsg: 'Mit der Brechstange hebelst du den verklemmten Eisenriegel heraus. Jetzt hält nur noch das Buchstabenschloss.', needItemMsg: 'Das Schloss ist offen, aber ein verrosteter Riegel klemmt. Mit bloßen Händen bewegst du ihn keinen Millimeter.', exitMsg: 'Du stemmst die Luke auf und kletterst nach oben.',
      pre: [] }),
    { prop: 'ladder', at: { wall: 0, x: -0.6, z: 0.15 } },
    looker('ladeliste', 'Ladeliste', 'paper', { wall: 0, x: 1.9, y: 1.3, z: 0.01 }, 'ladeliste', { w: 0.42, h: 0.5, svg: ladeliste }),
    { id: 'stapel', name: 'Fassstapel', prop: 'barrels', at: { wall: 1, x: -0.8, z: 0.5 }, p: { n: 6 }, rules: [{ do: [['view', 'stapel'], ['say', 'Ein großer Stapel Fässer, alle beschriftet.']] }] },
    { prop: 'barrels', at: { wall: 1, x: 1.2, z: 0.45 }, p: { n: 3 } },
    pickup('laternenhaken', 'Laterne am Haken', 'lantern', { wall: 2, x: 1.5, y: 1.9, z: 0.15 }, 'laterne_aus', 'Du nimmst die erloschene Laterne vom Haken.', { hang: true, lit: false }),
    search('seekiste', 'Seekiste', 'chest', { wall: 2, x: -0.6, z: 0.1 }, 'streichhoelzer', 'Zwischen alten Hemden findest du eine Schachtel Zündhölzer.', 'Nur noch muffige Hemden.', { color: '#3a2a1a', open: 'found_seekiste' }),
    { id: 'ecke', name: 'Dunkle Ecke', prop: 'box', at: { wall: 3, x: 1.3, z: 0.3 }, p: { w: 1.0, h: 1.0, d: 0.6, color: '#2a1a0c', front: svg(200, 200, `<rect width="200" height="200" fill="#050302"/><circle cx="80" cy="150" r="4" fill="#d8c040" opacity="0.8"/><circle cx="96" cy="150" r="4" fill="#d8c040" opacity="0.8"/>`) }, rules: [
      { use: 'laterne', if: '!found_ecke', do: [['set', 'found_ecke'], ['give', 'brechstange'], ['say', 'Im Licht huschen zwei Ratten davon. Hinter ihnen lehnt eine schwere Brechstange!']] },
      { use: 'laterne', do: [['say', 'Nur Rattendreck.']] },
      { if: '!found_ecke', do: [['say', 'Hinter den Kisten ist es stockfinster. Etwas raschelt darin. Hineingreifen? Lieber nicht ohne Licht.']] },
      { do: [['say', 'Die Ecke ist leer.']] },
    ] },
    { prop: 'crate', at: { wall: 3, x: -0.6, z: 0.4 }, p: { s: 0.8 } },
    { prop: 'crate', at: { wall: 3, x: -1.7, z: 0.4 }, p: { s: 0.6, color: '#7a5a30' } },
    { prop: 'crate', at: { wall: 3, x: 0.2, z: 0.35 }, p: { s: 0.55 } },
    { prop: 'net', at: { wall: 2, x: 0.8, y: 2.5 }, p: { w: 1.8, h: 1.2 } },
    { prop: 'rope', at: { wall: 1, x: 2.3, z: 0.3 }, p: { turns: 5 } },
    { prop: 'swinglamp', at: { ceiling: true, x: -2.1, z: 1.9 }, p: { len: 0.35 } },
    { prop: 'cobweb', at: { wall: 3, x: 2.75, y: 2.58 }, p: { mirror: true } },
    { prop: 'cat', at: { wall: 2, x: -2.0, z: 0.7 } },
  ],
  hints: [
    hint('seen:ladeliste', 'Neben der Luke hängt ein Papier.', 'Die Ladeliste des Quartiermeisters verrät, wie die Losung entsteht.', 'Klicke auf die Ladeliste neben der Luke.'),
    hint('ok:luke', 'Zähle die Fässer im Stapel – nach Inhalt.', 'Mehl 7, Öl 5, Wasser 4, Essig 2. Ordne vom größten zum kleinsten Vorrat.', 'Anfangsbuchstaben: M – Ö – W – E.'),
    hint('found_ecke', 'Eine Ecke ist zu dunkel. Du brauchst Licht.', 'Die Laterne am Haken ist aus – in der Seekiste findest du Zündhölzer.', 'Kombiniere Laterne und Zündhölzer, dann benutze die Laterne an der dunklen Ecke.'),
    hint('riegel_ab', 'Der Riegel der Luke klemmt.', 'Die Brechstange aus der dunklen Ecke hilft.', 'Wähle die Brechstange und klicke auf die Luke.'),
  ],
  solution: [['click', 'ladeliste'], ['click', 'stapel'], ['click', 'laternenhaken'], ['click', 'seekiste'], ['combine', 'laterne_aus', 'streichhoelzer'], ['use', 'laterne', 'ecke'], ['click', 'luke'], ['code', 'luke', ['M', 'Ö', 'W', 'E']], ['use', 'brechstange', 'luke']],
};

// ===========================================================================
// Raum 3: Das Kanonendeck
// ===========================================================================
// Heraldische Schraffur: senkrecht = rot, waagrecht = blau, Punkte = gelb, leer = weiß, voll = schwarz
const HATCH = {
  rot: (id) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#f4ecd8"/><path d="M2 0 V8" stroke="#222" stroke-width="2"/></pattern>`,
  blau: (id) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#f4ecd8"/><path d="M0 2 H8" stroke="#222" stroke-width="2"/></pattern>`,
  gelb: (id) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#f4ecd8"/><circle cx="4" cy="4" r="1.4" fill="#222"/></pattern>`,
};
const COL = { rot: '#c62a22', blau: '#2450b0', gelb: '#e8c020', weiss: '#f4f2ea', schwarz: '#1a1a1a' };
// Flaggen-Designs (Felder in Farbnamen)
const FLAGS = {
  mob: { name: 'Mann über Bord', parts: [['poly', '0,0 120,0 0,80', 'rot'], ['poly', '120,0 120,80 0,80', 'weiss']] },
  krank: { name: 'Krankheit an Bord', parts: [['rect', '0,0,120,80', 'gelb']] },
  aus: { name: 'Wir laufen aus', parts: [['rect', '0,0,120,80', 'blau'], ['rect', '36,22,48,36', 'weiss']] },
  arzt: { name: 'Brauchen einen Arzt', parts: [['rect', '0,0,120,80', 'weiss'], ['rect', '48,0,24,80', 'rot'], ['rect', '0,28,120,24', 'rot']] },
  gefahr: { name: 'Gefahr – Pulver an Bord', parts: [['rect', '0,0,120,80', 'rot']] },
  lotse: { name: 'Brauchen einen Lotsen', parts: [['rect', '0,0,60,40', 'blau'], ['rect', '60,0,60,40', 'weiss'], ['rect', '0,40,60,40', 'weiss'], ['rect', '60,40,60,40', 'blau']] },
  ergeben: { name: 'Ergebt euch!', parts: [['rect', '0,0,120,80', 'schwarz'], ['circle', '60,40,16', 'weiss']] },
  wasser: { name: 'Brauchen Trinkwasser', parts: [['rect', '0,0,120,40', 'gelb'], ['rect', '0,40,120,40', 'blau']] },
};
let hid = 0;
function flagSvg(id, { hatched = false, w = 120, h = 80 } = {}) {
  const f = FLAGS[id];
  let defs = '';
  const fillOf = (c) => {
    if (!hatched || c === 'weiss') return hatched ? '#f4ecd8' : COL[c];
    if (c === 'schwarz') return '#1a1a1a';
    const pid = `h${++hid}`;
    defs += HATCH[c](pid);
    return `url(#${pid})`;
  };
  const body = f.parts.map(([kind, a, c]) => {
    const fill = fillOf(c);
    if (kind === 'rect') {
      const [x, y, ww, hh] = a.split(',');
      return `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="${fill}"/>`;
    }
    if (kind === 'circle') {
      const [cx, cy, r] = a.split(',');
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
    }
    return `<polygon points="${a}" fill="${fill}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${body}<rect width="${w}" height="${h}" fill="none" stroke="#222" stroke-width="3"/></svg>`;
}
const flagInSvg = (id, x, y, opts) => `<g transform="translate(${x} ${y})">${flagSvg(id, opts).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`;
const flaggenbuch = (() => {
  const ids = ['gefahr', 'aus', 'lotse', 'mob', 'ergeben', 'arzt', 'wasser', 'krank'];
  let g = text(['Signalbuch der Marine'], { x: 450, y: 56, size: 34, font: F.title, anchor: 'middle', color: INK });
  g += text(['(Holzschnitt – Farben nach Wappenkunde:', 'senkrecht = Rot, waagrecht = Blau, Punkte = Gelb, leer = Weiß)'], { x: 450, y: 96, size: 21, font: F.serif, anchor: 'middle', color: INK, style: 'font-style="italic"' });
  ids.forEach((id, i) => {
    const x = 60 + (i % 2) * 420;
    const y = 160 + Math.floor(i / 2) * 120;
    g += flagInSvg(id, x, y, { hatched: true });
    g += text([FLAGS[id].name], { x: x + 140, y: y + 48, size: 25, font: F.serif, color: INK });
  });
  return paper(900, 660, 'old', g);
})();
const signaltafel = (() => {
  let g = `<rect width="700" height="420" fill="#4a2c16"/><rect x="16" y="16" width="668" height="388" fill="#5a3a1e" stroke="#2a1608" stroke-width="4"/>`;
  g += text(['BOOTSMANNS-PRÜFUNG'], { x: 350, y: 62, size: 30, font: F.title, anchor: 'middle', color: '#e8d8b0' });
  g += text(['Ordne jeder Flagge ihre Bedeutung zu.'], { x: 350, y: 100, size: 22, font: F.serif, anchor: 'middle', color: '#e8d8b0' });
  ['mob', 'krank', 'aus', 'arzt'].forEach((id, i) => {
    g += flagInSvg(id, 50 + i * 160, 150);
    g += `<circle cx="${110 + i * 160}" cy="300" r="16" fill="#1a1008" stroke="#c9a23a" stroke-width="4"/>`;
  });
  return svg(700, 420, g);
})();
const KANONEN = [['I', 5], ['II', 7], ['III', 2], ['IV', 9]];
const kanoneView = (num, n) => chalkBoard(600, 360, text([`KANONE ${num}`], { x: 300, y: 90, size: 46, font: F.title, anchor: 'middle', color: '#e8e8e0' }) + text(['Schüsse:'], { x: 70, y: 200, size: 32, font: F.hand, color: '#e8e8e0' }) + tally(220, 160, n, '#e8e8e0', 60));
const kanonierNotiz = note(['Notiz vom Stückmeister:', '', 'Sperre des Munitionsaufzugs –', 'neue Zahl jeden Morgen.', '', 'Heute: die Schüsse von', 'Kanone II, dann IV, dann I.', '', 'Und wer die Kurbel wieder verlegt,', 'kriegt Kielholen!'], { w: 520, size: 29 });

const kanonendeck = {
  id: 'c4r3',
  title: 'Das Kanonendeck',
  intro: 'Vier schwere Kanonen, Kugeln und Pulverfässer. Durch die Stückpforten blitzt das Meer. Ein Munitionsaufzug führt weiter nach oben.',
  auftrag: 'Der Munitionsaufzug ist dein Weg nach oben – doch seine Sperre ist eingerastet, und die Kurbel fehlt. Der Stückmeister hat eine Notiz am Balken hinterlassen.',
  outro: 'Der Aufzug ruckelt nach oben und hält mit einem Quietschen. Es riecht nach Fischsuppe und Rauch – du bist in der Kombüse gelandet.',
  env: SHIP_ENV({ size: [6.4, 6.0, 2.5], ambient: 0.18, lights: [{ pos: [0, 2.1, 0], color: '#ffc080', intensity: 4.5, dist: 10, shadow: true }] }),
  items: {
    flaggenbuch: { name: 'Signalbuch', icon: 'flaggenbuch', desc: 'Ein altes Signalbuch der Marine mit Holzschnitten.', view: 'flaggenbuch' },
    kurbel: { name: 'Kurbel', icon: 'kurbel', desc: 'Eine eiserne Kurbel mit Holzgriff.' },
  },
  views: {
    flaggenbuch: { title: 'Signalbuch der Marine', svg: flaggenbuch },
    signaltafel: { title: 'Bootsmannsschrank', svg: signaltafel },
    notiz: { title: 'Notiz am Balken', svg: kanonierNotiz },
    ...Object.fromEntries(KANONEN.map(([num, n], i) => ['kanone' + (i + 1), { title: 'Kanone ' + num, svg: kanoneView(num, n) }])),
  },
  locks: {
    signal: {
      type: 'connect', title: 'Bootsmannsschrank – Flaggen zuordnen',
      left: ['mob', 'krank', 'aus', 'arzt'].map((id) => ({ id: 'f_' + id, svg: flagSvg(id) })),
      right: ['gefahr', 'arzt', 'wasser', 'mob', 'lotse', 'aus', 'krank', 'ergeben'].map((id) => ({ id, label: FLAGS[id].name })),
      code: ['mob', 'krank', 'aus', 'arzt'], clues: ['flaggenbuch', 'signaltafel'],
      solve: [['give', 'kurbel'], ['sound', 'mech'], ['say', 'Die Schranktür springt auf. Darin: eine eiserne Kurbel – genau so eine fehlt am Munitionsaufzug!']],
    },
    sperre: { type: 'dial', title: 'Munitionsaufzug – Sperre', wheels: 3, alphabet: DIGITS, code: '795', clues: ['notiz', 'kanone1', 'kanone2', 'kanone4'], solve: gateStep('kurbel_drin', 'Die Sperre löst sich mit einem Klacken. Ohne Kurbel auf der Achse bewegt sich der Aufzug aber keinen Zentimeter.', 'Du kurbelst den Aufzug herunter, kletterst hinein und ziehst dich Stück für Stück nach oben.') },
  },
  objects: [
    gate({ id: 'aufzug', name: 'Munitionsaufzug', prop: 'door', at: { wall: 0, x: 1.6 }, p: { style: 'wood', w: 0.9, h: 1.7, color: '#4a2c14' }, lock: 'sperre', item: 'kurbel', flag: 'kurbel_drin',
      useMsg: 'Die Kurbel passt auf die Achse des Aufzugs. Aber die Sperre ist noch eingerastet.', needItemMsg: 'Die Sperre ist offen – aber ohne Kurbel bewegt sich der Aufzug nicht. Die Achse ist leer.', exitMsg: 'Du kurbelst den Aufzug herunter, kletterst hinein und ziehst dich Stück für Stück nach oben.' }),
    looker('notiz', 'Notiz am Balken', 'paper', { wall: 0, x: 0.3, y: 1.4, z: 0.01 }, 'notiz', { w: 0.36, h: 0.4, svg: kanonierNotiz }),
    ...KANONEN.map(([num], i) => ({ id: 'kanone' + (i + 1), name: 'Kanone ' + num, prop: 'cannon', at: { wall: i < 2 ? 1 : 3, x: i % 2 ? 1.2 : -1.2, z: 0.6 }, p: { balls: i % 2 === 0 }, rules: [{ do: [['view', 'kanone' + (i + 1)]] }] })),
    ...[[1, -1.2], [1, 1.2], [3, -1.2], [3, 1.2]].map(([w, x]) => ({ prop: 'porthole', at: { wall: w, x, y: 1.5 }, p: { r: 0.16 } })),
    locked('schrank', 'Bootsmannsschrank', 'box', { wall: 2, x: -1.2, y: 0.9 }, 'signal', 'Der Schrank ist leer.', { w: 0.9, h: 0.6, d: 0.3, front: signaltafel, frontOpen: 'ok:signal' }, { preView: 'signaltafel' }),
    search('seesack', 'Seesack', 'cushions', { wall: 2, x: 1.4, z: 0.5 }, 'flaggenbuch', 'Im Seesack steckt ein abgegriffenes Signalbuch.', 'Nur noch alte Socken.', { colors: ['#c8b890', '#a89870'], n: 1 }),
    { prop: 'hammock', at: { wall: 2, x: 1.0 }, p: { w: 1.6, color: '#b8a88a' } },
    { prop: 'barrels', at: { wall: 0, x: -2.2, z: 0.4 }, p: { n: 2 } },
    { prop: 'swinglamp', at: { ceiling: true, x: -2.2, z: -1.9 }, p: { len: 0.3 } },
    { prop: 'swinglamp', at: { ceiling: true, x: 2.2, z: 1.9 }, p: { len: 0.3, intensity: 1.4 } },
    { prop: 'rope', at: { wall: 0, x: -0.9, z: 0.3 } },
    { prop: 'parrot', at: { wall: 0, x: -1.5, z: 0.4 }, p: { color: '#2a9a3a', wing: '#e8c020' } },
  ],
  hints: [
    hint('seen:notiz', 'Am Balken neben dem Aufzug hängt ein Zettel.', 'Die Notiz des Stückmeisters erklärt die Sperre.', 'Klicke auf die Notiz am Balken.'),
    hint('ok:sperre', 'Jede Kanone hat eine Tafel mit Strichen.', 'Kanone II: 7 Schüsse, Kanone IV: 9, Kanone I: 5.', 'Der Code lautet 795.'),
    hint('found_seesack', 'Der Bootsmannsschrank verlangt Flaggenwissen. Wo findest du ein Signalbuch?', 'Im Seesack bei der Hängematte.', 'Klicke auf den Seesack.'),
    hint('ok:signal', 'Das Signalbuch zeigt die Flaggen nur in Schwarz-Weiß – die Schraffur verrät die Farbe.', 'Senkrechte Striche = Rot, waagrechte = Blau, Punkte = Gelb, leer = Weiß.', 'Rot-weiß diagonal = Mann über Bord, gelb = Krankheit, blau mit weißem Feld = Wir laufen aus, weiß mit rotem Kreuz = Arzt.'),
    hint('kurbel_drin', 'Der Aufzug braucht eine Kurbel.', 'Sie lag im Bootsmannsschrank.', 'Wähle die Kurbel und klicke auf den Munitionsaufzug.'),
  ],
  solution: [['click', 'notiz'], ['click', 'kanone2'], ['click', 'kanone4'], ['click', 'kanone1'], ['click', 'seesack'], ['inspect', 'flaggenbuch'], ['click', 'schrank'], ['code', 'signal', ['mob', 'krank', 'aus', 'arzt']], ['use', 'kurbel', 'aufzug'], ['click', 'aufzug'], ['code', 'sperre', '795']],
};

// ===========================================================================
// Raum 4: Die Kombüse
// ===========================================================================
const ZUTATEN = [['kartoffel', 'Kartoffeln', '#c8a060'], ['fisch', 'Fisch', '#8ab0c0'], ['zwiebel', 'Zwiebeln', '#c070a0'], ['salz', 'Salz', '#f0f0f0'], ['zucker', 'Zucker', '#f0e0b0'], ['pfeffer', 'Pfeffer', '#3a3030']];
const rezept = note(['Kapitänssuppe', '', 'Fisch, Zwiebeln, Kartoffeln, Salz.', '', 'Die Kapitänin merkt JEDEN Fehler:', 'Immer die schwerste Zutat zuerst', 'in den Kessel – die leichteste', 'zuletzt. Sonst gibt es Ärger!', '', 'Vorher natürlich Feuer machen.'], { w: 560, size: 30 });
const vorrat = (() => {
  const sacks = [['ZUCKER', '1 Pfd', 70], ['FISCH', '3 Pfd', 230], ['SALZ', '½ Pfd', 390], ['KARTOFFELN', '5 Pfd', 550], ['ZWIEBELN', '2 Pfd', 730]];
  let g = '<rect width="900" height="460" fill="#3a2414"/><rect y="350" width="900" height="24" fill="#5a3a1e"/><rect y="150" width="900" height="16" fill="#5a3a1e"/>';
  for (const [n, wt, x] of sacks) {
    g += `<path d="M${x + 10} 350 Q${x - 6} 250 ${x + 20} 200 L${x + 30} 180 H${x + 110} L${x + 120} 200 Q${x + 146} 250 ${x + 130} 350 Z" fill="#c8b088" stroke="#5a4020" stroke-width="3"/>`;
    g += `<path d="M${x + 40} 186 Q${x + 70} 170 ${x + 100} 186" stroke="#7a5a30" stroke-width="4" fill="none"/>`;
    g += `<text x="${x + 70}" y="270" font-family="${F.mono}" font-size="${n.length > 7 ? 16 : 22}" text-anchor="middle" fill="#3a2410">${n}</text><text x="${x + 70}" y="310" font-family="${F.mono}" font-size="26" text-anchor="middle" fill="#7a1a10">${wt}</text>`;
  }
  g += text(['Vorräte der Kombüse'], { x: 450, y: 80, size: 34, font: F.title, anchor: 'middle', color: '#e8d8b0' });
  return svg(900, 460, g);
})();

const kombuese = {
  id: 'c4r4',
  title: 'Die Kombüse',
  intro: 'Es riecht nach Fischsuppe und Rauch. In der Hängematte schnarcht der Smutje. Ein Speiseaufzug führt hinauf zur Offiziersmesse.',
  auftrag: 'Der Speiseaufzug fährt hinauf zur Offiziersmesse – aber nur mit Essen für die Kapitänin. Koch die Kapitänssuppe! Das Rezept an der Wand verrät, worauf es ankommt.',
  outro: 'Oben stellst du die Terrine in der leeren Offiziersmesse ab und huschst weiter. Hinter der nächsten Tür liegt die Kartenkammer des Navigators – direkt neben der Kapitänskajüte.',
  env: SHIP_ENV({ size: [5.6, 5.4, 2.6], ambient: 0.17, lights: [{ pos: [0.6, 2.2, 0], color: '#ffb070', intensity: 4, dist: 9, shadow: true }, { pos: [-1.5, 0.6, -2.2], color: '#ff7a30', intensity: 1.5, dist: 3, when: 'herd_an' }] }),
  items: {
    bierkrug: { name: 'Leerer Krug', icon: 'bierkrug', desc: 'Ein leerer Holzkrug.' },
    krug_rum: { name: 'Krug Rum', icon: 'krug_rum', desc: 'Randvoll mit Rum. Riecht nach Ärger.' },
    zunder: { name: 'Zunderbüchse', icon: 'zunder', desc: 'Feuerstein, Stahl und trockener Zunder.' },
    suppe: { name: 'Suppenterrine', icon: 'suppe', desc: 'Die dampfende Kapitänssuppe.' },
  },
  views: { rezept: { title: 'Rezept an der Wand', svg: rezept }, vorrat: { title: 'Vorratsregal', svg: vorrat } },
  locks: {
    kessel: {
      type: 'sequence', mode: 'buttons', title: 'Zutaten in den Kessel geben', length: 4,
      buttons: ZUTATEN.map(([id, label, color]) => ({ id, label, color })),
      code: ['kartoffel', 'fisch', 'zwiebel', 'salz'], clues: ['rezept', 'vorrat'],
      solve: [['give', 'suppe'], ['sound', 'success'], ['say', 'Die Suppe brodelt und duftet. Du füllst sie in eine Terrine – damit fällst du am Speiseaufzug garantiert nicht auf.']],
    },
  },
  objects: [
    { id: 'aufzug', name: 'Speiseaufzug', prop: 'box', at: { wall: 0, x: 1.4, y: 0.8 }, p: { w: 0.8, h: 0.9, d: 0.4, color: '#4a2c14', frontOpen: 'raus', front: woodBg(300, 340, `<rect x='20' y='20' width='260' height='300' fill='none' stroke='#2a1608' stroke-width='8'/><rect x='60' y='40' width='180' height='50' fill='#e8d8b0'/><text x='150' y='74' font-family='Georgia' font-size='22' text-anchor='middle' fill='#3a2010'>SPEISEAUFZUG</text><circle cx='240' cy='190' r='12' fill='#c9a23a'/>`, '#5a3418') }, rules: [
      { use: 'suppe', do: [['take', 'suppe'], ...EXIT_FX('Du stellst die Terrine in den Speiseaufzug, quetschst dich daneben und ziehst am Seil. Langsam geht es aufwärts.', 'mech')] },
      { do: [['say', 'Ein enger Speiseaufzug zur Offiziersmesse. Ein Schild: „NUR MIT ESSEN FÜR DIE KAPITÄNIN!“ Ohne Terrine fällt hier jeder auf.']] },
    ] },
    { id: 'kessel', name: 'Kessel über dem Herd', prop: 'cauldron', at: { wall: 0, x: -1.4, z: 0.6 }, p: { fire: 'herd_an', color: '#7a5a2a' }, rules: [
      { use: 'zunder', do: [['take', 'zunder'], ['set', 'herd_an'], ['sound', 'fire'], ['say', 'Funken springen auf den Zunder – das Feuer unter dem Kessel prasselt!']] },
      { if: '!herd_an', do: [['say', 'Ein großer Kessel mit Wasser. Darunter kalte Asche – erst mal Feuer machen.']] },
      { if: '!ok:kessel', do: [['lock', 'kessel']] },
      { do: [['say', 'Der Kessel ist leer gekratzt.']] },
    ] },
    looker('rezept', 'Rezept', 'paper', { wall: 0, x: 0.1, y: 1.4, z: 0.01 }, 'rezept', { w: 0.42, h: 0.46, svg: rezept }),
    { id: 'vorrat', name: 'Vorratsregal', prop: 'bottles', at: { wall: 1, x: -0.9, y: 1.1 }, p: { w: 1.6, colors: ['#c8b088', '#a89068', '#d8c8a0'] }, rules: [{ do: [['view', 'vorrat']] }] },
    { prop: 'crate', at: { wall: 1, x: -0.9, z: 0.35 }, p: { s: 0.7 } },
    pickup('krug', 'Leerer Krug', 'mug', { wall: 1, x: 1.4, y: 0.8, z: 0.3 }, 'bierkrug', 'Du nimmst den leeren Krug vom Tisch.', {}),
    { prop: 'table', at: { wall: 1, x: 1.3, z: 0.3 }, p: { w: 1.0, d: 0.6, h: 0.8 } },
    { id: 'rumfass', name: 'Rumfass', prop: 'barrel', at: { wall: 2, x: 1.6, z: 0.45 }, p: { color: '#5a2a14' }, rules: [
      { use: 'bierkrug', do: [['take', 'bierkrug'], ['give', 'krug_rum'], ['sound', 'pickup'], ['say', 'Gluck, gluck, gluck – der Krug ist voll Rum.']] },
      { do: [['say', 'Ein Fass mit Zapfhahn. Es riecht stark nach Rum.']] },
    ] },
    useOn('smutje', 'Schnarchender Smutje', 'hammock', { wall: 2, x: -0.6 }, 'krug_rum', [['give', 'zunder'], ['sound', 'pickup'], ['say', 'Der Smutje schnuppert, greift im Schlaf nach dem Krug, trinkt ihn in einem Zug leer und dreht sich grunzend um. Dabei fällt eine Zunderbüchse aus seiner Schürze!']], 'Der Smutje schnarcht so laut, dass die Töpfe klirren. In seiner Schürzentasche beult sich etwas. Wecken? Lieber nicht.', { w: 1.8, color: '#a8987a', sleeper: true }, { after: [['say', 'Der Smutje schläft selig seinen Rausch aus.']] }),
    { prop: 'herbs', at: { wall: 3, x: 0, y: 2.4, z: 0.3 }, p: { w: 1.8, n: 6 } },
    { prop: 'bottles', at: { wall: 3, x: 0, y: 1.0 }, p: { w: 1.8, rows: 1 } },
    { prop: 'barrels', at: { wall: 3, x: 1.8, z: 0.4 }, p: { n: 2 } },
    { prop: 'swinglamp', at: { ceiling: true, x: 1.9, z: -1.8 }, p: { len: 0.3 } },
    { prop: 'steam', at: { wall: 0, x: -1.4, y: 0.6, z: 0.6 } },
    { prop: 'cat', at: { wall: 3, x: -1.6, z: 0.6 } },
  ],
  hints: [
    hint('seen:rezept', 'An der Wand hängt ein Rezept.', 'Lies das Rezept neben dem Herd.', 'Klicke auf das Rezept.'),
    hint('herd_an', 'Ohne Feuer keine Suppe. Wer hat hier wohl Feuerzeug?', 'Der Smutje hat etwas in der Schürze. Mit Rum lässt er sich bestimmt ablenken – den gibt es im Fass, einen Krug auf dem Tisch.', 'Krug am Rumfass füllen, dem Smutje geben, dann die Zunderbüchse am Kessel benutzen.'),
    hint('ok:kessel', 'Welche Zutaten sind wie schwer? Das Vorratsregal verrät es.', 'Kartoffeln 5 Pfd, Fisch 3 Pfd, Zwiebeln 2 Pfd, Salz ½ Pfd. Zucker gehört nicht hinein.', 'Kartoffeln – Fisch – Zwiebeln – Salz.'),
    hint('raus', 'Die Suppe muss nach oben.', 'Der Speiseaufzug fährt nur mit Essen für die Kapitänin.', 'Wähle die Suppenterrine und klicke auf den Speiseaufzug.'),
  ],
  solution: [['click', 'rezept'], ['click', 'vorrat'], ['click', 'krug'], ['use', 'bierkrug', 'rumfass'], ['use', 'krug_rum', 'smutje'], ['use', 'zunder', 'kessel'], ['click', 'kessel'], ['code', 'kessel', ['kartoffel', 'fisch', 'zwiebel', 'salz']], ['use', 'suppe', 'aufzug']],
};

// ===========================================================================
// Raum 5: Die Kartenkammer
// ===========================================================================
const ISLANDS = [
  ['B', 4, 'Geisterinsel'], ['F', 4, 'Orkanfels'], ['F', 6, 'Lagune der Stille'], ['C', 6, 'Dornenriff'],
  ['D', 2, 'Kraken-Atoll'], ['G', 2, 'Insel der Raben'], ['A', 1, 'Nebelbank'], ['H', 7, 'Muschelbucht'], ['E', 8, 'Sturmhorn'], ['D', 5, 'Totenkopf-Insel'], ['G', 8, 'Papageienküste'],
];
const COLS = 'ABCDEFGH';
const seekarte = (names) => {
  const X0 = 110, Y0 = 110, C = 90;
  let g = `<rect width="900" height="900" fill="#e8d4a0"/><rect x="${X0}" y="${Y0}" width="${C * 8}" height="${C * 8}" fill="#a8c8c8" stroke="#7a5a2a" stroke-width="4"/>`;
  for (let i = 0; i <= 8; i++) g += `<path d="M${X0 + i * C} ${Y0} V${Y0 + 8 * C} M${X0} ${Y0 + i * C} H${X0 + 8 * C}" stroke="#7a5a2a" stroke-width="1.5" opacity="0.6"/>`;
  for (let i = 0; i < 8; i++) {
    g += `<text x="${X0 + i * C + C / 2}" y="${Y0 - 20}" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">${COLS[i]}</text>`;
    g += `<text x="${X0 - 34}" y="${Y0 + i * C + C / 2 + 12}" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">${i + 1}</text>`;
  }
  for (const [col, row, name] of ISLANDS) {
    const cx = X0 + COLS.indexOf(col) * C + C / 2;
    const cy = Y0 + (row - 1) * C + C / 2;
    g += `<path d="M${cx - 30} ${cy + 6} Q${cx - 26} ${cy - 22} ${cx - 4} ${cy - 18} Q${cx + 20} ${cy - 30} ${cx + 30} ${cy - 2} Q${cx + 28} ${cy + 24} ${cx} ${cy + 20} Q${cx - 26} ${cy + 26} ${cx - 30} ${cy + 6} Z" fill="#c8a868" stroke="#6a4a20" stroke-width="2.5"/>`;
    g += names ? `<text x="${cx}" y="${cy + 38}" font-family="${F.serif}" font-size="11" text-anchor="middle" fill="${INK}" font-weight="700">${name}</text>` : `<path d="M${cx - 22} ${cy + 34} q4 -4 8 0 t8 0 t8 0 t8 0 t8 0" stroke="${INK}" stroke-width="1.2" fill="none" opacity="0.6"/>`;
  }
  // Hafen
  const hx = X0 + 1 * C + C / 2, hy = Y0 + 6 * C + C / 2;
  g += `<g transform="translate(${hx - 22} ${hy - 26})">${S.anker(0, 0, 44, '#7a1a10')}</g><text x="${hx}" y="${hy + 38}" font-family="${F.serif}" font-size="${names ? 11 : 0}" text-anchor="middle" fill="#7a1a10" font-weight="700">Hafen Port Rosa</text>`;
  g += S.kompass(780, 790, 90, INK);
  g += `<text x="825" y="794" font-family="${F.title}" font-size="22" font-weight="700" text-anchor="middle" fill="${INK}">N</text>`;
  g += text(['Seekarte der Smaragdsee'], { x: 450, y: 50, size: 34, font: F.title, anchor: 'middle', color: INK });
  return svg(900, 900, g);
};
const logbuch = paper(760, 760, 'old', text([
  '<tspan font-weight="700">Logbuch – Navigator</tspan>',
  '',
  'Ausgelaufen von Port Rosa (Anker auf der Karte).',
  'Tag 1: 3 Felder nach Norden. Vor Anker.',
  'Tag 2: 4 Felder nach Osten. Vor Anker.',
  'Tag 3: 2 Felder nach Süden. Vor Anker.',
  'Tag 4: 3 Felder nach Westen. Vor Anker.',
  'Die Kapitänin will die Anfangsbuchstaben dieser',
  'Ankerplätze als Losung für ihre Tür. Sehr witzig.',
  '',
  'Mittagsbeobachtung heute: Sonne im Zenit',
  'bei 45° westlicher Länge.',
], { x: 40, y: 64, size: 27, font: F.hand, lh: 1.42 }));
const merkzettel = note(['Merke (Navigation):', '', 'Der Chronometer zeigt immer', 'die Zeit von Greenwich.', '', '15 Längengrade = 1 Stunde.', 'Im Westen ist Mittag SPÄTER', 'als in Greenwich.', '', 'Die Schublade öffnet sich nur,', 'wenn der Chronometer die Greenwich-', 'Zeit unserer letzten Mittagsbeobachtung', 'zeigt.'], { w: 560, size: 27 });

const kartenkammer = {
  id: 'c4r5',
  title: 'Die Kartenkammer',
  intro: 'Seekarten, Zirkel und ein großer Globus. Hier plant der Navigator den Kurs. Die Tür zur Kapitänskajüte hat ein Schlüsselloch – und ein Buchstabenschloss.',
  auftrag: 'Hinter der Tür liegt die Kapitänskajüte – und dort die Schatzkarte. Du brauchst einen Schlüssel und eine Losung. Der Navigator schreibt alles in sein Logbuch; vielleicht liegt es auf dem Kartentisch.',
  outro: 'Du schlüpfst in die Kapitänskajüte. Von Deck dröhnt das Lachen der Kapitänin herab – noch hast du ein wenig Zeit.',
  env: SHIP_ENV({ size: [5.6, 5.6, 2.7], wall: { type: 'wood', base: '#6a4426' }, ambient: 0.2, lights: [{ pos: [0, 2.3, 0], color: '#ffd090', intensity: 5, dist: 10, shadow: true }] }),
  items: {
    lupe: { name: 'Lupe', icon: 'lupe', desc: 'Eine Lupe mit Messinggriff.' },
    logbuch: { name: 'Logbuch', icon: 'logbuch', desc: 'Das Logbuch des Navigators.', view: 'logbuch' },
    kajuetenschluessel: { name: 'Kajütenschlüssel', icon: 'kajuetenschluessel', desc: 'Ein verzierter Messingschlüssel.' },
  },
  views: {
    seekarte: { title: 'Seekarte', svg: seekarte(false), reveal: { item: 'lupe', mode: 'lens', svg: seekarte(true), label: 'Lupe benutzen' } },
    logbuch: { title: 'Logbuch des Navigators', svg: logbuch },
    merkzettel: { title: 'Merkzettel', svg: merkzettel },
    chronoface: { title: 'Chronometer', svg: clockFace(12, 0, { label: 'GREENWICH' }) },
  },
  locks: {
    tuer: { type: 'dial', title: 'Kajütentür – Buchstabenschloss', wheels: 4, alphabet: ['D', 'G', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T'], code: ['G', 'O', 'L', 'D'], clues: ['seekarte+', 'logbuch'], solve: gateStep('aufgeschlossen', 'Die Buchstabenringe rasten ein. Darunter wartet noch ein Schlüsselloch aus Messing.', 'Die Tür zur Kapitänskajüte schwingt lautlos auf.') },
    chronometer: { type: 'clock', title: 'Chronometer stellen', wheels: 2, alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']], code: ['3', '00'], clues: ['merkzettel', 'logbuch'], solve: [['give', 'kajuetenschluessel'], ['sound', 'chime'], ['say', 'Der Chronometer schlägt leise – und unten springt eine flache Schublade auf. Darin liegt ein verzierter Messingschlüssel – wie gemacht für die Kajütentür!']] },
  },
  objects: [
    gate({ id: 'tuer', name: 'Tür zur Kapitänskajüte', prop: 'door', at: { wall: 0, x: -1.2 }, p: { style: 'wood', deco: 'letters', color: '#3a1e0c' }, lock: 'tuer', item: 'kajuetenschluessel', flag: 'aufgeschlossen',
      useMsg: 'Der Messingschlüssel dreht sich im Schloss. Nun noch das Buchstabenschloss …', needItemMsg: 'Das Buchstabenschloss ist offen, aber das Türschloss braucht noch einen Schlüssel.', exitMsg: 'Die Tür zur Kapitänskajüte schwingt lautlos auf.' }),
    { id: 'seekarte', name: 'Seekarte', prop: 'panel', at: { wall: 1, x: 0, y: 0.9 }, p: { w: 1.3, h: 1.3, art: 'seekarte', frame: 'wood' }, rules: [{ do: [['view', 'seekarte']] }] },
    { id: 'globus', name: 'Globus', prop: 'globe', at: { wall: 1, x: 1.9, z: 0.5 }, rules: [
      { if: '!found_lupe', do: [['set', 'found_lupe'], ['give', 'lupe'], ['say', 'Du drehst den Globus – er lässt sich aufklappen! Darin liegt eine Lupe.']] },
      { do: [['say', 'Ein prächtiger Globus. Innen hohl – und leer.']] },
    ] },
    search('pult', 'Kartentisch', 'desk', { wall: 2, x: 0.6, z: 0.1 }, 'logbuch', 'Unter einem Stapel Karten liegt das Logbuch des Navigators.', 'Nur Zirkel, Lineale und Tintenflecke.', { w: 1.5, d: 0.75 }),
    { id: 'chronometer', name: 'Chronometer', prop: 'wallclock', at: { wall: 3, x: 0.6, y: 1.3 }, p: { r: 0.24, art: 'chronoface' }, rules: [
      { if: '!ok:chronometer', do: [['lock', 'chronometer']] },
      { do: [['say', 'Der Chronometer tickt gleichmäßig. Die Schublade ist leer.']] },
    ] },
    looker('merkzettel', 'Merkzettel', 'paper', { wall: 3, x: -0.6, y: 1.35, z: 0.01 }, 'merkzettel', { w: 0.36, h: 0.46, svg: merkzettel }),
    { prop: 'bookshelf', at: { wall: 3, x: -1.9 } },
    { prop: 'telescope', at: { wall: 2, x: -1.8, z: 0.5 } },
    { prop: 'swinglamp', at: { ceiling: true, x: 1.9, z: -1.9 }, p: { len: 0.3 } },
    { prop: 'porthole', at: { wall: 0, x: 1.4, y: 1.6 }, p: { r: 0.22 } },
    { prop: 'bottleship', at: { wall: 2, x: 0.2, y: 0.82, z: 0.35 } },
    { prop: 'rugwave', at: { floor: true, x: 0, z: 0.4 }, p: { w: 2.2, d: 1.4, color: '#2a3a5a' } },
    { prop: 'parrot', at: { wall: 0, x: 0.6, z: 0.4 }, p: { color: '#2a5ad0', wing: '#e8c020' } },
  ],
  hints: [
    hint('found_pult', 'Der Navigator schreibt alles auf. Wo liegt sein Logbuch?', 'Auf dem Kartentisch, unter den Karten.', 'Klicke auf den Kartentisch und sieh dir das Logbuch an.'),
    hint('found_lupe', 'Die Namen auf der Seekarte sind winzig. Du brauchst eine Vergrößerung.', 'Im Globus ist etwas versteckt.', 'Klicke auf den Globus.'),
    hint('ok:tuer', 'Folge dem Kurs aus dem Logbuch auf der Seekarte und lies die Namen mit der Lupe.', 'Start bei B7 (Anker). Norden = nach oben. Die Anfangsbuchstaben der vier Ankerplätze bilden das Wort.', 'B4 Geisterinsel, F4 Orkanfels, F6 Lagune der Stille, C6 Dornenriff → GOLD.'),
    hint('ok:chronometer', 'Der Merkzettel erklärt, wie der Chronometer gestellt wird. Das Logbuch nennt die Länge.', '45° West = 3 Stunden. Im Westen ist Mittag später als in Greenwich – also ist es in Greenwich schon nachmittags.', 'Greenwich-Zeit: 15:00 Uhr → stelle den Chronometer auf 3:00.'),
    hint('aufgeschlossen', 'Der Messingschlüssel passt in die Kajütentür.', 'Benutze ihn an der Tür.', 'Wähle den Kajütenschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'pult'], ['inspect', 'logbuch'], ['click', 'globus'], ['reveal', 'seekarte'], ['click', 'merkzettel'], ['click', 'chronometer'], ['code', 'chronometer', ['3', '00']], ['use', 'kajuetenschluessel', 'tuer'], ['click', 'tuer'], ['code', 'tuer', ['G', 'O', 'L', 'D']]],
};

// ===========================================================================
// Raum 6: Die Kapitänskajüte
// ===========================================================================
const STAR_GRIDS = {
  Rabe: '0100000110000110',
  Delfin: '1000010000101000',
  Adler: '0010011100100000',
  Schwan: '0100111001000100',
};
const starGrid = (code, x, y, s, col = '#f0e0a0') => {
  let g = `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#0c1430" stroke="#c9a23a" stroke-width="3"/>`;
  for (let i = 1; i < 4; i++) g += `<path d="M${x + (i * s) / 4} ${y} V${y + s} M${x} ${y + (i * s) / 4} H${x + s}" stroke="#3a4a7a" stroke-width="1"/>`;
  [...code].forEach((b, i) => {
    if (b === '1') {
      const cx = x + ((i % 4) + 0.5) * (s / 4);
      const cy = y + (Math.floor(i / 4) + 0.5) * (s / 4);
      g += `<circle cx="${cx}" cy="${cy}" r="${s / 20}" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="${s / 10}" fill="${col}" opacity="0.25"/>`;
    }
  });
  return g;
};
const sternbuch = paper(900, 640, 'old', text(['Sternbilder für Seeleute'], { x: 450, y: 62, size: 36, font: F.title, anchor: 'middle', color: INK }) + Object.entries(STAR_GRIDS).map(([n, code], i) => starGrid(code, 60 + i * 210, 140, 170) + text([n], { x: 145 + i * 210, y: 360, size: 30, font: F.serif, anchor: 'middle', color: INK })).join('') + text(['Jedes Bild auf das Raster der Seekarte gezeichnet.'], { x: 450, y: 450, size: 24, font: F.serif, anchor: 'middle', color: INK, style: 'font-style="italic"' }));
const kistendeckel = svg(700, 360, `<rect width="700" height="360" fill="#3a2010"/><rect x="20" y="20" width="660" height="320" fill="none" stroke="#c9a23a" stroke-width="5"/>
  <g transform="translate(250 60)" fill="#c9a23a"><path d="M20 120 Q40 40 110 50 Q150 20 190 40 L230 30 L200 60 Q210 110 160 140 L180 190 L150 160 L120 190 L120 150 Q60 160 20 120 Z"/><circle cx="175" cy="52" r="6" fill="#3a2010"/></g>
  ${text(['„Mein Sternbild trägt meinen Namen.“'], { x: 350, y: 300, size: 32, font: F.hand, anchor: 'middle', color: '#e8d8b0' })}`);
const tagebuch = paper(760, 620, 'old', text([
  '<tspan font-weight="700">Tagebuch – M. Rabenfeder</tspan>',
  '',
  'Neunzehn Jahre bin ich nun auf See, und noch',
  'immer schlägt mein Herz schneller beim Wind.',
  '',
  'Die Möwe trägt jetzt vierundzwanzig Kanonen.',
  'Kein Schiff der Krone holt uns mehr ein.',
  '',
  'Der Safe hinter meinem Bildnis bleibt verschlossen.',
  'Den Code kennt nur Kapitän Kraah.',
], { x: 40, y: 64, size: 28, font: F.hand, lh: 1.4 }));
const papageiSpruch = svg(700, 300, `<rect width="700" height="300" fill="#1a1410"/><path d="M60 40 H640 Q670 40 670 70 V190 Q670 220 640 220 H220 L160 280 L170 220 H60 Q30 220 30 190 V70 Q30 40 60 40 Z" fill="#f8f4e8" stroke="#3a2a10" stroke-width="4"/>${text(['Kraah! Erst die Jahre auf See,', 'dann die Kanonen! Kraah!'], { x: 350, y: 115, size: 38, font: F.hand, anchor: 'middle', color: INK })}`);
const bildnis = svg(500, 640, `<defs><radialGradient id="bg6" cx="50%" cy="40%"><stop offset="0" stop-color="#5a3a2a"/><stop offset="1" stop-color="#1a0c08"/></radialGradient></defs><rect width="500" height="640" fill="url(#bg6)"/>
  <path d="M120 640 Q130 420 250 400 Q370 420 380 640 Z" fill="#2a1a3a"/><path d="M210 410 L250 520 L290 410" fill="#e8e0d0"/>
  <ellipse cx="250" cy="300" rx="80" ry="100" fill="#e0b898"/><path d="M160 290 Q150 160 250 170 Q360 160 340 300 Q330 230 250 225 Q170 230 160 290 Z" fill="#2a1408"/>
  <path d="M140 200 Q250 90 360 200 Q330 150 250 150 Q170 150 140 200 Z" fill="#111"/><path d="M200 150 L250 80 L300 150 Z" fill="#111"/>
  <circle cx="220" cy="300" r="8" fill="#2a1a10"/><rect x="262" y="290" width="36" height="22" rx="8" fill="#111"/><path d="M240 360 Q250 368 262 360" stroke="#8a3a2a" stroke-width="4" fill="none"/>
  <path d="M330 120 Q380 60 420 90 Q380 100 360 150 Z" fill="#111"/><text x="250" y="610" font-family="${F.title}" font-size="28" text-anchor="middle" fill="#c9a23a">M. RABENFEDER</text>`);

const kajuete = {
  id: 'c4r6',
  title: 'Die Kapitänskajüte',
  intro: 'Samtvorhänge, ein schwerer Schreibtisch, ein Papagei auf seiner Stange. Irgendwo hier muss die Schatzkarte sein. Durch das Heckfenster glitzert das Meer.',
  auftrag: 'Finde die Schatzkarte und entkomme durch das Heckfenster. Kapitänin Rabenfeder hat ihre Geheimnisse gut versteckt – vielleicht verrät ihr Tagebuch mehr.',
  outro: 'Mit der Karte unter dem Hemd kletterst du am Heck entlang nach oben. Über dir knarren die Masten – das Oberdeck, und dort hängt das Beiboot.',
  env: SHIP_ENV({ size: [6.0, 5.6, 2.8], wall: { type: 'wood', base: '#5a3018' }, ambient: 0.2, lights: [{ pos: [0, 2.4, 0], color: '#ffc880', intensity: 5, dist: 10, shadow: true }] }),
  items: {
    fensterschluessel: { name: 'Fensterschlüssel', icon: 'fensterschluessel', desc: 'Ein kleiner Schlüssel mit eckigem Griff.' },
    schatzkarte: { name: 'Schatzkarte', icon: 'schatzkarte', desc: 'Die Schatzkarte der Kapitänin – mit rotem Kreuz!' },
    tagebuch: { name: 'Tagebuch', icon: 'buch', desc: 'Das Tagebuch der Kapitänin.', view: 'tagebuch' },
  },
  views: { sternbuch: { title: 'Sternbilder für Seeleute', svg: sternbuch }, kistendeckel: { title: 'Deckel der Seekiste', svg: kistendeckel }, tagebuch: { title: 'Tagebuch', svg: tagebuch }, papagei: { title: 'Kapitän Kraah', svg: papageiSpruch }, bildnis: { title: 'Bildnis', svg: bildnis } },
  locks: {
    safe: { type: 'dial', title: 'Safe – Zahlenschloss', wheels: 4, alphabet: DIGITS, code: '1924', clues: ['tagebuch', 'papagei'], solve: [['give', 'fensterschluessel'], ['sound', 'unlock'], ['say', 'Die Safetür schwingt auf. Kein Gold – nur ein kleiner Schlüssel mit eckigem Griff, wie für ein Fensterschloss.']] },
    kiste: { type: 'switches', title: 'Seekiste – Sternenraster', rows: 4, cols: 4, look: 'tile', code: STAR_GRIDS.Rabe, clues: ['sternbuch', 'kistendeckel'], hint: 'Drücke die Felder, an denen Sterne stehen.', solve: [['give', 'schatzkarte'], ['sound', 'mech'], ['say', 'Ein Klicken – der Deckel hebt sich. Darin, eingewickelt in Wachstuch: die Schatzkarte! Jetzt nichts wie raus hier.']] },
  },
  objects: [
    { id: 'fenster', name: 'Heckfenster', prop: 'skywindow', at: { wall: 0, x: 0, y: 0.9 }, p: { w: 2.4, h: 1.2, sunset: true }, rules: [
      { use: 'fensterschluessel', if: 'has:schatzkarte', do: [['take', 'fensterschluessel'], ...EXIT_FX('Das Fenster schwingt auf. Mit der Schatzkarte unter dem Hemd kletterst du hinaus aufs Heck.')] },
      { use: 'fensterschluessel', do: [['take', 'fensterschluessel'], ['set', 'fenster_auf'], ['sound', 'unlock'], ['say', 'Das Fenster ist entriegelt. Aber ohne die Schatzkarte gehst du nicht!']] },
      { if: 'fenster_auf&has:schatzkarte', do: EXIT_FX('Mit der Schatzkarte unter dem Hemd kletterst du hinaus aufs Heck.') },
      { if: 'fenster_auf', do: [['say', 'Das Fenster ist offen. Jetzt fehlt nur noch die Schatzkarte.']] },
      { do: [['say', 'Das große Heckfenster ist mit einem kleinen Schloss gesichert.']] },
    ] },
    { id: 'bildnis', name: 'Bildnis der Kapitänin', prop: 'panel', at: { wall: 1, x: -0.4, y: 1.0 }, show: '!bild_weg', p: { w: 0.7, h: 0.9, art: 'bildnis', frame: 'gold' }, rules: [{ do: [['set', 'bild_weg'], ['sound', 'mech'], ['view', 'bildnis'], ['say', 'Du nimmst das Bildnis von der Wand. Dahinter: ein eingemauerter Safe!']] }] },
    locked('safe', 'Wandsafe', 'box', { wall: 1, x: -0.4, y: 1.15 }, 'safe', 'Der Safe ist leer.', { w: 0.6, h: 0.6, d: 0.12, mat: 'metal', color: '#3a3e44', frontOpen: 'ok:safe', front: svg(200, 200, `<rect width="200" height="200" fill="#4a4e54"/><rect x="10" y="10" width="180" height="180" fill="none" stroke="#2a2e34" stroke-width="6"/><circle cx="100" cy="100" r="44" fill="#c9a23a" stroke="#5a4210" stroke-width="5"/>${Array.from({ length: 10 }, (_, i) => `<rect x="98" y="58" width="4" height="10" fill="#3a2a08" transform="rotate(${i * 36} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="10" fill="#5a4210"/>`) }, { show: 'bild_weg' }),
    { id: 'papagei', name: 'Papagei', prop: 'parrot', at: { wall: 1, x: 1.6, z: 0.5 }, p: { color: '#d0282a' }, rules: [{ do: [['view', 'papagei'], ['sound', 'click']] }] },
    search('schreibtisch', 'Schreibtisch', 'desk', { wall: 2, x: 0.8, z: 0.1 }, 'tagebuch', 'In der Schublade liegt das Tagebuch der Kapitänin.', 'Federkiel, Tinte, Siegelwachs – sonst nichts.', { w: 1.5, d: 0.75, color: '#3a1e0c' }),
    locked('kiste', 'Seekiste', 'chest', { wall: 3, x: 0.6, z: 0.1 }, 'kiste', 'Die Seekiste ist leer.', { color: '#2a1608', lidArt: 'kistendeckel' }, { preView: 'kistendeckel' }),
    { id: 'regal', name: 'Bücherregal', prop: 'bookshelf', at: { wall: 3, x: -1.6 }, rules: [{ do: [['view', 'sternbuch'], ['say', 'Zwischen Seekarten steht ein Buch über Sternbilder.']] }] },
    { prop: 'curtains', at: { wall: 0, x: -1.6, y: 0 }, p: { w: 0.8, h: 2.6, tied: true, color: '#6a1a2a' } },
    { prop: 'curtains', at: { wall: 0, x: 1.6, y: 0 }, p: { w: 0.8, h: 2.6, tied: true, color: '#6a1a2a' } },
    { prop: 'swinglamp', at: { ceiling: true, x: -2.0, z: 1.8 }, p: { len: 0.3 } },
    { prop: 'swinglamp', at: { ceiling: true, x: 2.0, z: -1.8 }, p: { len: 0.3 } },
    { prop: 'globe', at: { wall: 2, x: -1.4, z: 0.5 } },
    { prop: 'rugwave', at: { floor: true, x: 0, z: 0.3 }, p: { w: 2.6, d: 1.6, color: '#6a1a1a' } },
    { prop: 'bottleship', at: { wall: 2, x: 0.3, y: 0.82, z: 0.35 } },
    { prop: 'candles', at: { wall: 2, x: 1.3, y: 0.82, z: 0.35 }, p: { n: 3 } },
    { prop: 'coins', at: { wall: 3, x: 1.6, z: 0.5 } },
    { prop: 'shield', at: { wall: 3, x: 0.6, y: 1.9 }, p: { colors: ['#1a1a1a', '#e8e0d0'], parts: 6, r: 0.3 } },
  ],
  hints: [
    hint('found_schreibtisch', 'Eine Kapitänin schreibt Tagebuch. Wo bewahrt sie es auf?', 'In der Schreibtischschublade.', 'Klicke auf den Schreibtisch.'),
    hint('bild_weg', 'Das Tagebuch erwähnt einen Safe hinter dem Bildnis.', 'Das Bildnis hängt an der Wand neben dem Papagei.', 'Klicke auf das Bildnis der Kapitänin.'),
    hint('ok:safe', '„Den Code kennt nur Kapitän Kraah“ – wer heißt hier wohl so?', 'Der Papagei! Er verrät die Reihenfolge, das Tagebuch die Zahlen.', '19 Jahre auf See, 24 Kanonen → 1924.'),
    hint('ok:kiste', 'Auf dem Deckel der Seekiste steht: „Mein Sternbild trägt meinen Namen.“ Wessen Kiste ist das?', 'Im Bücherregal steht ein Buch über Sternbilder – der Rabe (Rabenfeder!).', 'Drücke die Felder wie im Rabe-Raster: Reihe 1 Feld 2, Reihe 2 Feld 4, Reihe 3 Feld 1, Reihe 4 Felder 2 und 3.'),
    hint('raus', 'Schlüssel und Karte hast du. Jetzt raus hier!', 'Das Heckfenster ist abgeschlossen.', 'Wähle den Fensterschlüssel und klicke auf das Heckfenster.'),
  ],
  solution: [['click', 'schreibtisch'], ['inspect', 'tagebuch'], ['click', 'papagei'], ['click', 'bildnis'], ['click', 'safe'], ['code', 'safe', '1924'], ['click', 'regal'], ['click', 'kiste'], ['code', 'kiste', STAR_GRIDS.Rabe], ['use', 'fensterschluessel', 'fenster']],
};

// ===========================================================================
// Raum 7: Das Oberdeck
// ===========================================================================
const KNOTEN = {
  palstek: { n: 3, name: 'Palstek', d: 'M60 20 V70 M60 70 Q20 80 22 120 Q30 160 60 160 Q92 160 98 120 Q100 86 66 76 M66 76 Q90 60 74 48 Q60 42 60 56' },
  acht: { n: 8, name: 'Achtknoten', d: 'M60 10 V40 Q100 50 90 80 Q80 110 50 100 Q20 90 30 70 Q40 50 70 60 Q100 75 90 110 Q80 140 60 160 V180' },
  webelein: { n: 5, name: 'Webeleinstek', d: 'M20 60 Q60 40 100 60 M20 90 Q60 70 100 90 M30 50 L90 100 M60 100 V170' },
  kreuz: { n: 1, name: 'Kreuzknoten', d: 'M10 60 Q40 60 50 80 Q60 100 80 90 Q100 80 110 60 M10 110 Q40 110 50 90 Q60 70 80 80 Q100 90 110 110' },
  schot: { n: 6, name: 'Schotstek', d: 'M30 30 Q30 120 60 120 Q90 120 90 30 M90 30 Q60 20 50 50 Q40 80 80 80 Q110 80 110 130' },
  stopper: { n: 2, name: 'Stopperstek', d: 'M20 40 H100 M20 70 H100 M20 100 H100 M40 30 L60 110 M70 30 L90 110 M60 110 V170' },
};
const knotPic = (id, x, y, s = 1, col = '#c8a870') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${KNOTEN[id].d}" stroke="#5a3a1a" stroke-width="14" fill="none" stroke-linecap="round"/><path d="${KNOTEN[id].d}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;
const knotentafel = woodBg(900, 620, text(['KNOTENTAFEL'], { x: 450, y: 56, size: 36, font: F.title, anchor: 'middle', color: '#f0e0b0' }) + Object.entries(KNOTEN).map(([id, k], i) => {
  const x = 60 + (i % 3) * 280;
  const y = 90 + Math.floor(i / 3) * 260;
  return `<rect x="${x}" y="${y}" width="250" height="240" rx="10" fill="#000" opacity="0.25"/>${knotPic(id, x + 20, y + 20, 1)}<circle cx="${x + 200}" cy="${y + 50}" r="30" fill="#f0e0b0"/><text x="${x + 200}" y="${y + 62}" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">${k.n}</text><text x="${x + 125}" y="${y + 225}" font-family="${F.serif}" font-size="22" text-anchor="middle" fill="#f0e0b0">${k.name}</text>`;
}).join(''), '#5a3a1e');
const leinenView = svg(900, 460, `<rect width="900" height="460" fill="#0c1428"/><path d="M60 300 Q450 420 840 300 L800 250 H100 Z" fill="#7a4a24" stroke="#2a1608" stroke-width="4"/>
  ${text(['Bug'], { x: 150, y: 80, size: 30, font: F.serif, anchor: 'middle', color: '#d8d0c0' })}${text(['Mitte'], { x: 450, y: 80, size: 30, font: F.serif, anchor: 'middle', color: '#d8d0c0' })}${text(['Heck'], { x: 750, y: 80, size: 30, font: F.serif, anchor: 'middle', color: '#d8d0c0' })}
  ${knotPic('webelein', 90, 100, 1)}${knotPic('palstek', 390, 100, 1)}${knotPic('acht', 690, 100, 1)}`);
const kistenzettel = note(['Bootsmannskiste:', '', 'Farben wie die Wimpel', 'an der Flaggenleine –', 'von oben nach unten.'], { w: 460, size: 32 });
const takelzettel = note(['Takelkiste:', '', 'Die Zahlen der Knoten an den', 'Halteleinen – vom Bug zum Heck.'], { w: 520, size: 30 });
const FARBEN = [['rot', '#c62a22'], ['gelb', '#e8c020'], ['blau', '#2450b0'], ['gruen', '#2a9a3a'], ['weiss', '#f4f2ea'], ['schwarz', '#1a1a1a']];
const WIMPEL = ['gelb', 'blau', 'rot', 'weiss'];
const wimpelView = svg(700, 460, `<rect width="700" height="460" fill="#0c1428"/><path d="M80 40 L640 420" stroke="#ddd" stroke-width="3"/><rect x="60" y="20" width="14" height="440" fill="#5a3a1a"/>${WIMPEL.map((c, i) => {
  const t = (i + 0.6) / 4.4;
  const x = 80 + 560 * t;
  const y = 40 + 380 * t;
  return `<path d="M${x} ${y} L${x + 90} ${y + 6} L${x + 4} ${y + 70} Z" fill="${FARBEN.find((f) => f[0] === c)[1]}" stroke="#111" stroke-width="2"/>`;
}).join('')}${text(['oben'], { x: 120, y: 30, size: 22, font: F.serif, color: '#d8d0c0' })}`);

const oberdeck = {
  id: 'c4r7',
  title: 'Das Oberdeck',
  intro: 'Nacht. Ein kühler Wind bläht die Segel. Die Wache döst am Bug. An der Reling hängt das Beiboot – deine Fahrkarte in die Freiheit.',
  auftrag: 'Das Beiboot ist deine Fahrkarte in die Freiheit. Du brauchst eine Kurbel für die Winde und etwas, das die festgezurrten Knoten löst. Auf beiden Kisten an Deck kleben Zettel.',
  outro: 'Leise tauchen die Ruder ins Wasser. Die Laternen der Schwarzen Möwe werden kleiner und kleiner – vor dir liegt nur noch das offene Meer.',
  env: SHIP_ENV({ size: [7.0, 6.4, 3.6], ceiling: { type: 'stars', base: '#0a1230' }, wall: { type: 'wood', base: '#3a2414' }, floor: { type: 'planks', base: '#6a4a2a' }, fog: '#050a18', ambient: 0.22, exposure: 1.05, particles: 'stars', trim: null, lights: [{ pos: [0, 3.2, 0], color: '#9ab0ff', intensity: 3, dist: 12, shadow: true }, { pos: [-2.4, 2.2, -2], color: '#ffb060', intensity: 2.5, dist: 6 }] }),
  items: {
    kurbel: { name: 'Davitkurbel', icon: 'kurbel', desc: 'Eine schwere Kurbel für die Bootswinde.' },
    marlspieker: { name: 'Marlspieker', icon: 'marlspieker', desc: 'Ein spitzer Dorn, um festgezogene Knoten zu lösen.' },
  },
  views: { knotentafel: { title: 'Knotentafel', svg: knotentafel }, leinen: { title: 'Halteleinen des Beiboots', svg: leinenView }, kistenzettel: { title: 'Zettel auf der Kiste', svg: kistenzettel }, takelzettel: { title: 'Zettel auf der Takelkiste', svg: takelzettel }, wimpel: { title: 'Flaggenleine', svg: wimpelView } },
  locks: {
    bootskiste: { type: 'sequence', mode: 'buttons', title: 'Bootsmannskiste – Farbschloss', length: 4, buttons: FARBEN.map(([id, color]) => ({ id, label: id === 'gruen' ? 'grün' : id === 'weiss' ? 'weiß' : id, color })), code: WIMPEL, clues: ['kistenzettel', 'wimpel'], solve: [['give', 'kurbel'], ['sound', 'unlock'], ['say', 'Die Kiste springt auf. Obenauf liegt die Kurbel für die Bootswinde!']] },
    takelkiste: { type: 'dial', title: 'Takelkiste – Zahlenschloss', wheels: 3, alphabet: DIGITS, code: '538', clues: ['takelzettel', 'knotentafel', 'leinen'], solve: [['give', 'marlspieker'], ['sound', 'unlock'], ['say', 'In der Takelkiste liegt ein Marlspieker – genau das Richtige für festgezurrte Knoten.']] },
  },
  objects: [
    { id: 'boot', name: 'Beiboot', prop: 'rowboat', at: { wall: 1, x: 0.4 }, p: { lashed: '!taue_los', len: 2.6 }, rules: [
      { use: 'kurbel', do: [['take', 'kurbel'], ['set', 'kurbel_drin'], ['if', 'taue_los', EXIT_FX('Du kurbelst das Beiboot hinab, schwingst dich hinein und ruderst lautlos in die Nacht. Die Schwarze Möwe wird kleiner und kleiner …', 'mech'), [['sound', 'mech'], ['say', 'Die Kurbel sitzt auf der Winde. Aber das Boot ist noch festgezurrt.']]]] },
      { use: 'marlspieker', do: [['take', 'marlspieker'], ['set', 'taue_los'], ['if', 'kurbel_drin', EXIT_FX('Der letzte Knoten löst sich. Du kurbelst das Beiboot hinab und ruderst lautlos in die Nacht. Die Schwarze Möwe wird kleiner und kleiner …', 'mech'), [['sound', 'click'], ['say', 'Mit dem Marlspieker lockerst du die festgezogenen Knoten. Die Leinen sind los!']]]] },
      { if: 'taue_los&kurbel_drin', do: EXIT_FX('Du kurbelst das Beiboot hinab und ruderst in die Nacht.', 'mech') },
      { if: 'kurbel_drin', do: [['say', 'Die Kurbel sitzt auf der Winde. Aber das Boot ist noch mit festgezurrten Leinen gesichert.']] },
      { if: 'taue_los', do: [['say', 'Die Leinen sind los – aber an der Winde fehlt noch die Kurbel.']] },
      { do: [['say', 'Das Beiboot hängt an zwei Davits. Es ist mit festgezurrten Leinen gesichert, und an der Winde fehlt die Kurbel.']] },
    ] },
    { id: 'leinen', name: 'Halteleinen', prop: 'rope', at: { wall: 1, x: 2.4, z: 0.4 }, p: { turns: 4 }, rules: [{ do: [['view', 'leinen']] }] },
    { prop: 'seaview', at: { wall: 1, x: 0 }, p: { w: 6.4, h: 2.8, y0: 0.6, moonX: 300 } },
    { prop: 'seaview', at: { wall: 2, x: 0 }, p: { w: 7.0, h: 2.8, y0: 0.6, island: true, moonX: 820 } },
    { prop: 'seaview', at: { wall: 3, x: 0 }, p: { w: 6.4, h: 2.8, y0: 0.6, moonX: 600 } },
    { id: 'flaggenleine', name: 'Flaggenleine', prop: 'flagline', at: { wall: 0, x: 1.4, z: 0.4 }, p: { colors: WIMPEL.map((c) => FARBEN.find((f) => f[0] === c)[1]), y0: 3.4, y1: 0.9, x0: -1.0, x1: 1.2 }, rules: [{ do: [['view', 'wimpel']] }] },
    locked('bootskiste', 'Bootsmannskiste', 'chest', { wall: 0, x: -0.6, z: 0.1 }, 'bootskiste', 'Die Kiste ist leer.', { color: '#3a2a1a' }, { preView: 'kistenzettel' }),
    looker('knotentafel', 'Knotentafel', 'panel', { wall: 3, x: 1.4, y: 1.2 }, 'knotentafel', { w: 1.2, h: 0.83, art: 'knotentafel', frame: 'wood' }),
    locked('takelkiste', 'Takelkiste', 'crate', { wall: 3, x: -0.8, z: 0.5 }, 'takelkiste', 'Die Takelkiste ist leer.', { s: 0.75, lid: 'ok:takelkiste' }, { preView: 'takelzettel' }),
    { prop: 'shipwheel', at: { wall: 2, x: 1.6, z: 0.6 } },
    { prop: 'swinglamp', at: { ceiling: true, x: -2.4, z: -2.0 }, p: { len: 0.6, intensity: 2 } },
    { prop: 'barrels', at: { wall: 2, x: -2.2, z: 0.5 }, p: { n: 3 } },
    { prop: 'cannon', at: { wall: 3, x: 2.2, z: 0.6 } },
    { prop: 'anchor', at: { wall: 0, x: 2.6 } },
    { prop: 'net', at: { wall: 0, x: -2.4, y: 2.6 }, p: { w: 1.4, h: 1.4 } },
  ],
  hints: [
    hint('seen:kistenzettel', 'Auf der Bootsmannskiste klebt ein Zettel.', 'Er verrät, woher die Farben des Schlosses kommen.', 'Klicke auf die Bootsmannskiste und lies den Zettel.'),
    hint('ok:bootskiste', 'Schau dir die Flaggenleine genau an.', 'Die Wimpel hängen schräg vom Mast herunter – beginne oben.', 'Gelb – Blau – Rot – Weiß.'),
    hint('seen:takelzettel', 'Die Takelkiste hat auch ein Schloss – und einen Zettel.', 'Du brauchst die Knoten an den Halteleinen und die Knotentafel.', 'Klicke auf die Takelkiste und lies den Zettel.'),
    hint('ok:takelkiste', 'Vergleiche die Knoten an den Halteleinen mit der Knotentafel.', 'Bug: Webeleinstek, Mitte: Palstek, Heck: Achtknoten.', 'Die Zahlen: 5 – 3 – 8.'),
    hint('raus', 'Kurbel und Marlspieker gehören ans Beiboot.', 'Mit dem Marlspieker lösen sich die Knoten, mit der Kurbel geht das Boot hinab.', 'Benutze beide Gegenstände am Beiboot.'),
  ],
  solution: [['click', 'bootskiste'], ['click', 'flaggenleine'], ['click', 'bootskiste'], ['code', 'bootskiste', WIMPEL], ['click', 'takelkiste'], ['click', 'knotentafel'], ['click', 'leinen'], ['click', 'takelkiste'], ['code', 'takelkiste', '538'], ['use', 'kurbel', 'boot'], ['use', 'marlspieker', 'boot']],
};

export default {
  id: 'c4',
  title: 'Die Schwarze Möwe',
  subtitle: 'Kapitel IV',
  theme: 'ship',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sh1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1030"/><stop offset="1" stop-color="#2a3a6a"/></linearGradient></defs><rect width="400" height="170" fill="url(#sh1)"/>
    <circle cx="320" cy="40" r="18" fill="#f8f0d0"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 71) % 400}" cy="${(i * 37) % 90}" r="0.9" fill="#fff"/>`).join('')}
    <path d="M110 120 L290 120 L270 140 H130 Z" fill="#120a06"/><path d="M200 30 V120 M150 50 V120 M250 55 V120" stroke="#120a06" stroke-width="4"/>
    <path d="M200 34 Q230 60 200 100 Z M150 54 Q175 75 150 105 Z M250 58 Q272 80 250 108 Z" fill="#e8e0c8" opacity="0.9"/><path d="M200 28 h18 l-4 6 l4 6 h-18 Z" fill="#111"/>
    <path d="M0 140 Q50 132 100 140 T200 140 T300 140 T400 140 V170 H0 Z" fill="#0a1428"/></svg>`,
  prolog: [
    'Die Karibik, im Jahr 1724.',
    'Du warst nur auf ein Glas Limonade im Hafen von Port Rosa – dann wurde alles schwarz. Als du aufwachst, schaukelt der Boden: Du bist an Bord der Schwarzen Möwe, dem gefürchtetsten Piratenschiff der Smaragdsee.',
    'Kapitänin Mara Rabenfeder braucht Matrosen. Freiwillig oder nicht.',
    'Doch du hast gehört, dass sie eine Schatzkarte besitzt … Wenn du schon fliehst, dann nicht mit leeren Händen. Zuerst aber musst du aus der Brigg heraus, in die man dich gesperrt hat.',
  ],
  epilog: 'Im Morgengrauen erreichst du eine kleine Insel. Du breitest die Schatzkarte im Sand aus – und erkennst die Küstenlinie wieder. Das rote Kreuz liegt genau hier. Die Schwarze Möwe ist nur noch ein Punkt am Horizont, und du hast einen Spaten zu suchen.',
  rooms: [brigg, laderaum, kanonendeck, kombuese, kartenkammer, kajuete, oberdeck],
};
