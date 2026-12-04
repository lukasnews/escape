// Kapitel X – Das Gewächshaus der Botanikerin
import { F, svg, text, esc, I } from './art.js';
import { note, typed, addIcons, ico, pickup, search, looker, locked, useOn, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const GREEN_ENV = (extra = {}) => ({
  size: [6.0, 6.0, 3.4],
  wall: { type: 'painted', base: '#c8d8c0' },
  floor: { type: 'tiles', base: '#8a6a4a' },
  ceiling: { type: 'panels', base: '#dfe8e0' },
  fog: '#0a120a',
  ambient: 0.3,
  exposure: 1.1,
  particles: 'dust',
  trim: '#5a7a4a',
  ...extra,
});
const INK = '#1e2a14';
const herbBg = (w, h, inner, bg = '#f2ecd8') => svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="12" y="12" width="${w - 24}" height="${h - 24}" fill="none" stroke="#5a7a3a" stroke-width="4"/>${inner}`);
const bluete = (x, y, r, col, n = 6) => `<g transform="translate(${x} ${y})">${Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.32}" ry="${r * 0.55}" fill="${col}" stroke="#0003" stroke-width="1.5" transform="rotate(${(i * 360) / n})"/>`).join('')}<circle r="${r * 0.22}" fill="#e8c040"/></g>`;
const schild = (txt, sub = '') => svg(400, 220, `<rect width="400" height="220" rx="14" fill="#f4f0e0" stroke="#3a5a2a" stroke-width="8"/><text x="200" y="${sub ? 100 : 130}" font-family="${F.serif}" font-size="${txt.length > 12 ? 42 : 56}" font-style="italic" text-anchor="middle" fill="${INK}">${esc(txt)}</text>${sub ? `<text x="200" y="165" font-family="${F.serif}" font-size="32" text-anchor="middle" fill="#5a6a4a">${esc(sub)}</text>` : ''}`);

addIcons({
  giesskanne: I(`<path d="M14 26 H42 V54 H14 Z" fill="#4a8a5a" stroke="#1a3a1a" stroke-width="2"/><path d="M42 34 L58 18" stroke="#4a8a5a" stroke-width="5"/><path d="M20 26 Q28 10 36 26" stroke="#1a3a1a" stroke-width="3" fill="none"/>`),
  giesskanne_voll: I(`<path d="M14 26 H42 V54 H14 Z" fill="#4a8a5a" stroke="#1a3a1a" stroke-width="2"/><path d="M42 34 L58 18" stroke="#4a8a5a" stroke-width="5"/><path d="M20 26 Q28 10 36 26" stroke="#1a3a1a" stroke-width="3" fill="none"/><circle cx="58" cy="22" r="2" fill="#4aa0e0"/><circle cx="60" cy="28" r="2" fill="#4aa0e0"/>`),
  schaufel: ico.tool('shovel'),
  gartenschluessel: ico.key('#6a9a4a'),
  schleusenkarte: ico.card('#3a8a4a', 'FLORA'),
  handschuhe: ico.tool('glove'),
  gluehbirne: I(`<path d="M32 8 Q50 8 50 28 Q50 38 40 44 V50 H24 V44 Q14 38 14 28 Q14 8 32 8 Z" fill="#fff6c0" stroke="#8a7a30" stroke-width="2"/><rect x="24" y="50" width="16" height="8" fill="#999"/>`),
  wuestenschluessel: ico.key('#d8a050', 'square'),
  kurbelgriff: I(`<rect x="22" y="10" width="20" height="30" rx="8" fill="#8a4a2a" stroke="#3a1a0a" stroke-width="2"/><path d="M32 40 V54" stroke="#888" stroke-width="6"/>`),
  kurbelwelle: I(`<path d="M10 50 H34 V20 H54" stroke="#8a8e94" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  kurbel: I(`<path d="M10 50 H34 V20 H44" stroke="#8a8e94" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="42" y="10" width="14" height="22" rx="6" fill="#8a4a2a"/>`),
});

// ===========================================================================
// Raum 1: Das Palmenhaus
// ===========================================================================
const PFLANZEN1 = {
  strelitzie: ['Strelitzie', 'orange', '#f08a20'],
  passionsblume: ['Passionsblume', 'lila', '#8a5ad0'],
  hibiskus: ['Hibiskus', 'rot', '#d0202a'],
  bougainvillea: ['Bougainvillea', 'pink', '#e04aa0'],
  frangipani: ['Frangipani', 'weiß', '#f6f2e8'],
};
const BLUEHFOLGE = ['strelitzie', 'passionsblume', 'hibiskus', 'bougainvillea', 'frangipani'];
const KAL = [['Januar', ''], ['Februar', 'Strelitzie'], ['März', ''], ['April', ''], ['Mai', 'Passionsblume'], ['Juni', ''], ['Juli', 'Hibiskus'], ['August', ''], ['September', 'Bougainvillea'], ['Oktober', ''], ['November', 'Frangipani'], ['Dezember', '']];
const bluehkalender = herbBg(700, 820, `<text x="350" y="76" font-family="${F.title}" font-size="40" text-anchor="middle" fill="#3a5a2a">Blühkalender des Palmenhauses</text>
  ${KAL.map(([m, p], i) => `<text x="80" y="${150 + i * 56}" font-family="${F.serif}" font-size="30" fill="${INK}">${m}</text><text x="340" y="${150 + i * 56}" font-family="${F.hand}" font-size="32" fill="#3a6a2a">${esc(p)}</text>`).join('')}`);
const tuerschild1 = note(['Farbschloss zum Tropenhaus:', '', 'die Blütenfarben unserer Schätze –', 'in der Reihenfolge, in der sie', 'im Jahr erblühen.', '', '                   – Dr. F. Lindqvist'], { w: 620, size: 28 });
const PLANT_POS = { strelitzie: [1, -1.6], passionsblume: [1, 0.2], hibiskus: [2, -1.2], bougainvillea: [3, 1.4], frangipani: [3, -0.4] };
const FARBEN_BTN = { orange: '#f08a20', lila: '#8a5ad0', rot: '#d0202a', pink: '#e04aa0', weiss: '#f6f2e8', gelb: '#f0d020' };

const palmenhaus = {
  id: 'c10r1',
  title: 'Das Palmenhaus',
  intro: 'Feuchte Wärme, riesige Palmwedel, Vogelgezwitscher hinter dem Glas. Die Tür zum Tropenhaus hat ein Farbschloss – und zusätzlich ein altmodisches Schlüsselloch.',
  auftrag: 'Du musst ins Tropenhaus – doch die Glastür hat ein Farbschloss und ein Schlüsselloch. Lies zuerst das Schild an der Tür und schau dir die Blumen im Raum genau an.',
  outro: 'Feuchte Tropenluft umfängt dich. Irgendwo hinter den Orchideen summt eine Klimaschleuse – der Weg tiefer ins Gewächshaus.',
  env: GREEN_ENV({ lights: [{ pos: [0, 3.0, 0], color: '#fff8e0', intensity: 3.2, dist: 10, shadow: true }, { pos: [1.8, 2.4, -1.8], color: '#d0ffd0', intensity: 1.2, dist: 6 }] }),
  items: {
    giesskanne: { name: 'Leere Gießkanne', icon: 'giesskanne', desc: 'Eine grüne Gießkanne, leer.' },
    giesskanne_voll: { name: 'Volle Gießkanne', icon: 'giesskanne_voll', desc: 'Randvoll mit Regenwasser.' },
    schaufel: { name: 'Pflanzschaufel', icon: 'schaufel', desc: 'Eine kleine Handschaufel.' },
    gartenschluessel: { name: 'Grüner Schlüssel', icon: 'gartenschluessel', desc: 'Erdig, aber unbeschädigt.' },
  },
  views: { bluehkalender: { title: 'Blühkalender', svg: bluehkalender }, tuerschild1: { title: 'Schild an der Tür', svg: tuerschild1 } },
  locks: {
    farben: { type: 'sequence', mode: 'buttons', title: 'Farbschloss zum Tropenhaus', length: 5,
      buttons: Object.entries(FARBEN_BTN).map(([id, color]) => ({ id, label: id === 'weiss' ? 'Weiß' : id[0].toUpperCase() + id.slice(1), color })),
      code: BLUEHFOLGE.map((k) => (PFLANZEN1[k][1] === 'weiß' ? 'weiss' : PFLANZEN1[k][1])), clues: ['tuerschild1', 'bluehkalender'],
      solve: gateSolve('schluessel_drin', 'Das Farbschloss klickt – die Blüten haben dich verraten. Bleibt noch das altmodische Schlüsselloch.', 'Die Glastür schwingt auf. Ein Schwall feuchtwarmer Luft – das Tropenhaus.') },
  },
  objects: [
    gate({ id: 'tuer', name: 'Glastür zum Tropenhaus', prop: 'door', at: { wall: 0, x: 0.6 }, p: { style: 'wood', deco: 'colors', color: '#3a5a2a' }, lock: 'farben', item: 'gartenschluessel', flag: 'schluessel_drin',
      useMsg: 'Der grüne Schlüssel dreht sich. Jetzt fehlt noch das Farbschloss.', needItemMsg: 'Die Farben stimmen – aber das Schlüsselloch ist noch zu.', exitMsg: 'Die Glastür schwingt auf. Ein Schwall feuchtwarmer Luft – das Tropenhaus.',
      pre: [{ if: '!seen:tuerschild1', do: [['view', 'tuerschild1']] }] }),
    { prop: 'skywindow', at: { wall: 0, x: -1.6, y: 1.0 }, p: { w: 1.4, h: 1.8, birds: true } },
    { prop: 'palm', at: { wall: 0, x: 2.2, z: 0.5 }, p: { h: 2.8 } },
    ...Object.entries(PLANT_POS).map(([k, [wall, x]]) => ({ id: 'pf_' + k, name: PFLANZEN1[k][0], prop: 'flowers', at: { wall, x, y: 0.55, z: 0.4 }, p: { colors: [PFLANZEN1[k][2]], vase: '#8a5a3a', n: 8 }, rules: [{ do: [['say', `Ein Schildchen im Topf: „${PFLANZEN1[k][0]}“. Die Blüten sind ${PFLANZEN1[k][1]}.`]] }] })),
    ...Object.entries(PLANT_POS).map(([k, [wall, x]]) => ({ prop: 'pedestal', at: { wall, x, z: 0.4 }, p: { h: 0.55, color: '#7a6a5a' } })),
    { id: 'kalender', name: 'Blühkalender', prop: 'paper', at: { wall: 2, x: 0.6, y: 1.2, z: 0.02 }, p: { w: 0.5, h: 0.59, svg: bluehkalender }, rules: [{ do: [['view', 'bluehkalender']] }] },
    { prop: 'monstera', at: { wall: 2, x: 2.0, z: 0.5 }, p: { size: 1.2 } },
    { prop: 'bench', at: { wall: 2, x: -0.4, z: 0.3 }, p: { color: '#6a4a2a' } },
    pickup('kanne', 'Gießkanne', 'wateringcan', { wall: 2, x: -0.7, y: 0.45, z: 0.3 }, 'giesskanne', 'Du nimmst die Gießkanne. Leer.', {}),
    search('werkzeugkorb', 'Werkzeugkorb', 'basket', { wall: 2, x: -0.1, y: 0.45, z: 0.3 }, 'schaufel', 'Zwischen Bast und Etiketten liegt eine kleine Pflanzschaufel.', 'Bast und Etiketten.'),
    useOn('regentonne', 'Regentonne', 'barrel', { wall: 1, x: 1.6, z: 0.3 }, 'giesskanne', [['give', 'giesskanne_voll'], ['sound', 'hiss'], ['say', 'Du tauchst die Kanne in die Regentonne. Voll!']], 'Eine Regentonne, randvoll mit Regenwasser.', { color: '#3a5a3a' }),
    { id: 'kuebel', name: 'Großer Pflanzkübel', prop: 'palm', at: { wall: 3, x: 0.6, z: 0.5 }, p: { h: 1.6, potColor: '#a05a3a' }, rules: [
      { use: 'giesskanne_voll', if: '!gegossen', do: [['take', 'giesskanne_voll'], ['give', 'giesskanne'], ['set', 'gegossen'], ['sound', 'hiss'], ['say', 'Das Wasser versickert gluckernd. Die steinharte Erde wird weich und dunkel.']] },
      { use: 'schaufel', if: 'gegossen&!gegraben', do: [['set', 'gegraben'], ['give', 'gartenschluessel'], ['sound', 'click'], ['say', 'Du gräbst in der weichen Erde – klirr! Ein grüner Schlüssel kommt zum Vorschein.']] },
      { use: 'schaufel', if: '!gegraben', do: [['say', 'Die Erde ist knochentrocken und hart wie Stein. Die Schaufel prallt ab.']] },
      { if: '!gegossen', do: [['say', 'Die Erde in diesem Kübel ist steinhart ausgetrocknet. Darin glitzert etwas Metallisches.']] },
      { if: '!gegraben', do: [['say', 'Die Erde ist jetzt weich. Darin glitzert etwas.']] },
      { do: [['say', 'Die Palme sieht schon zufriedener aus.']] },
    ] },
    { prop: 'fern', at: { wall: 3, x: -1.8, z: 0.4 }, p: { size: 1.1 } },
    { prop: 'vines', at: { wall: 1, x: -1.0, y: 0 }, p: { w: 1.6, flowers: true } },
    { prop: 'parrot', at: { wall: 1, x: -0.6, y: 1.6, z: 0.3 } },
  ],
  hints: [
    hint('seen:tuerschild1', 'An der Tür hängt ein Schild.', 'Es verrät, was das Farbschloss will.', 'Klicke auf die Glastür und lies das Schild: Blütenfarben in der Reihenfolge der Blütezeit.'),
    hint('seen:bluehkalender', 'Wann blüht was? Es gibt einen Kalender.', 'Er hängt an der Wand bei der Bank.', 'Klicke auf den Blühkalender.'),
    hint('ok:farben', 'Klicke die Blumen an – jede hat ein Namensschild und eine Farbe.', 'Februar Strelitzie, Mai Passionsblume, Juli Hibiskus, September Bougainvillea, November Frangipani.', 'Orange – Lila – Rot – Pink – Weiß.'),
    hint('gegossen', 'Im großen Kübel glitzert etwas, aber die Erde ist steinhart.', 'Weich wird sie mit Wasser. Die Gießkanne steht auf der Bank, die Regentonne an der Wand.', 'Kanne an der Regentonne füllen, dann den Kübel gießen.'),
    hint('gegraben', 'Die Erde ist jetzt weich.', 'Im Werkzeugkorb liegt eine Schaufel.', 'Benutze die Schaufel am Kübel.'),
    hint('schluessel_drin', 'Der grüne Schlüssel passt in die Glastür.', 'Benutze ihn an der Tür.', 'Wähle den Schlüssel und klicke auf die Glastür.'),
  ],
  solution: [['click', 'tuer'], ['click', 'kalender'], ['click', 'pf_hibiskus'], ['click', 'tuer'], ['code', 'farben', ['orange', 'lila', 'rot', 'pink', 'weiss']], ['click', 'kanne'], ['use', 'giesskanne', 'regentonne'], ['use', 'giesskanne_voll', 'kuebel'], ['click', 'werkzeugkorb'], ['use', 'schaufel', 'kuebel'], ['use', 'gartenschluessel', 'tuer']],
};

// ===========================================================================
// Raum 2: Das Tropenhaus
// ===========================================================================
const BLATT = {
  brennnessel: (c) => `<path d="M50 92 L50 50 M50 10 L56 18 L62 16 L64 26 L72 28 L70 38 L78 44 L70 52 L74 62 L64 66 L60 76 L50 84 L40 76 L36 66 L26 62 L30 52 L22 44 L30 38 L28 28 L36 26 L38 16 L44 18 Z" fill="${c}" stroke="#1a3a10" stroke-width="2"/>`,
  kohl: (c) => `<circle cx="50" cy="48" r="38" fill="${c}" stroke="#1a3a10" stroke-width="2"/><path d="M50 86 V20 M50 40 L30 26 M50 50 L72 34 M50 62 L28 50 M50 70 L70 60" stroke="#c8e0b8" stroke-width="2.5" fill="none"/>`,
  fenchel: (c) => `<path d="M50 94 V10" stroke="${c}" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => `<path d="M50 ${18 + i * 8} Q${30 - (i % 3) * 3} ${10 + i * 8} ${20} ${6 + i * 8} M50 ${18 + i * 8} Q${70 + (i % 3) * 3} ${10 + i * 8} ${80} ${6 + i * 8}" stroke="${c}" stroke-width="2" fill="none"/>`).join('')}`,
  weide: (c) => `<path d="M50 94 Q46 50 50 6 Q62 50 50 94 Z" fill="${c}" stroke="#1a3a10" stroke-width="2"/><path d="M50 90 V12" stroke="#c8e0b8" stroke-width="1.5"/>`,
};
const BLATTNAME = { brennnessel: 'Brennnessel', kohl: 'Kohl', fenchel: 'Fenchel', weide: 'Weide' };
const raupe = (col, stripes) => `<g>${Array.from({ length: 6 }, (_, i) => `<circle cx="${28 + i * 9}" cy="${52 - Math.sin(i * 0.9) * 5}" r="7" fill="${col}" stroke="#1a1a1a" stroke-width="1.2"/>${stripes ? `<circle cx="${28 + i * 9}" cy="${52 - Math.sin(i * 0.9) * 5}" r="2.4" fill="${stripes}"/>` : ''}`).join('')}<circle cx="76" cy="${52 - Math.sin(5.4) * 5}" r="7.5" fill="#1a1a1a"/></g>`;
const RAUPEN = [['brennnessel', '#1a1a1a', '#f0f0f0'], ['kohl', '#a8c040', '#f0d020'], ['fenchel', '#8ad070', '#e08a20'], ['weide', '#3a2a2a', '#d02a2a']];
const raupeSvg = (blatt, col, str) => svg(100, 100, `<rect width="100" height="100" rx="10" fill="#f4f0e0"/>${BLATT[blatt]('#5a9a3a')}${raupe(col, str)}`);
const FALTER = ['tagpfauenauge', 'kohlweissling', 'schwalbenschwanz', 'trauermantel'];
const FALTERNAME = { tagpfauenauge: 'Tagpfauenauge', kohlweissling: 'Kohlweißling', schwalbenschwanz: 'Schwalbenschwanz', trauermantel: 'Trauermantel', zitronenfalter: 'Zitronenfalter', admiral: 'Admiral' };
const raupenbuch = herbBg(760, 640, `<text x="380" y="74" font-family="${F.title}" font-size="38" text-anchor="middle" fill="#3a5a2a">Zuchtbuch – Raupen</text>
  ${text(['Jede Raupe frisst nur ihre Lieblingspflanze:', '', '• auf der Brennnessel → Tagpfauenauge', '• auf dem Kohl → Kohlweißling', '• auf dem Fenchel → Schwalbenschwanz', '• auf der Weide → Trauermantel', '', 'Bestimme die Blätter mit der Tafel!'].map(esc), { x: 70, y: 150, size: 30, font: F.hand, color: INK, lh: 1.4 })}`);
const blattTafel = herbBg(800, 520, `<text x="400" y="70" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#3a5a2a">Blätter bestimmen</text>
  ${Object.keys(BLATT).map((k, i) => `<g transform="translate(${50 + i * 185} 110) scale(1.6)">${BLATT[k]('#5a9a3a')}</g><text x="${130 + i * 185}" y="450" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="${INK}">${BLATTNAME[k]}</text>`).join('')}`);
const ORCHIDEEN = [['Phalaenopsis', '22', '60'], ['Cattleya', '26', '70'], ['Vanda', '24', '80'], ['Dendrobium', '20', '50']];
const pflanzplan = herbBg(560, 520, `<text x="280" y="74" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#3a5a2a">Orchideenbank</text>
  ${ORCHIDEEN.map(([n], i) => `<text x="70" y="${170 + i * 80}" font-family="${F.serif}" font-size="32" fill="${INK}">Platz ${i + 1}:</text><text x="230" y="${170 + i * 80}" font-family="${F.serif}" font-size="32" font-style="italic" fill="${INK}">${n}</text>`).join('')}`);
const pflegekartei = herbBg(700, 560, `<text x="350" y="74" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#3a5a2a">Pflegekartei – Orchideen</text>
  ${[...ORCHIDEEN].sort((a, b) => a[0].localeCompare(b[0])).map(([n, t, h], i) => `<text x="70" y="${170 + i * 84}" font-family="${F.serif}" font-size="32" font-style="italic" fill="${INK}">${n}</text><text x="420" y="${170 + i * 84}" font-family="${F.mono}" font-size="30" fill="${INK}">${t} °C</text><text x="560" y="${170 + i * 84}" font-family="${F.mono}" font-size="30" fill="${INK}">${h} %</text>`).join('')}`);
const schleusennotiz = note(['Klimaschleuse:', '', 'Bitte das Klima für die Orchidee', 'einstellen, deren Topf hier leer ist.'], { w: 600, size: 28, kind: 'white' });
const leertopf = schild('Platz 3', '(leer)');

const tropenhaus = {
  id: 'c10r2',
  title: 'Das Tropenhaus',
  intro: 'Die Luft ist schwer und nass. Schmetterlinge taumeln zwischen Orchideen. Am anderen Ende: eine Klimaschleuse mit Kartenleser und Reglern.',
  auftrag: 'Die Klimaschleuse am anderen Ende führt weiter – sie verlangt eine Zugangskarte und das richtige Klima. Fang beim Zuchtkasten mit den hungrigen Raupen an.',
  outro: 'Hinter der Schleuse wird es trocken und heiß. Sand knirscht unter deinen Schuhen – das Wüstenhaus.',
  env: GREEN_ENV({ fog: '#0e1a10', ambient: 0.26, lights: [{ pos: [0, 2.9, 0], color: '#f0fff0', intensity: 3.0, dist: 10, shadow: true }, { pos: [-1.8, 1.6, 1.2], color: '#a0ffc0', intensity: 1.0, dist: 5 }] }),
  items: { schleusenkarte: { name: 'Schleusenkarte', icon: 'schleusenkarte', desc: 'Eine grüne Zugangskarte: „Dr. F. Lindqvist“.' } },
  views: { raupenbuch: { title: 'Zuchtbuch', svg: raupenbuch }, blattTafel: { title: 'Blättertafel', svg: blattTafel }, pflanzplan: { title: 'Orchideenbank', svg: pflanzplan }, pflegekartei: { title: 'Pflegekartei', svg: pflegekartei }, schleusennotiz: { title: 'Notiz an der Schleuse', svg: schleusennotiz }, leertopf: { title: 'Schild im leeren Topf', svg: leertopf } },
  locks: {
    zucht: { type: 'connect', title: 'Zuchtkasten – Raupen zuordnen', left: RAUPEN.map(([b, c, s]) => ({ id: 'r_' + b, label: 'Raupe', svg: raupeSvg(b, c, s) })),
      right: ['zitronenfalter', 'trauermantel', 'kohlweissling', 'admiral', 'tagpfauenauge', 'schwalbenschwanz'].map((id) => ({ id, label: FALTERNAME[id] })), code: FALTER, clues: ['raupenbuch', 'blattTafel'],
      solve: [['give', 'schleusenkarte'], ['sound', 'chime'], ['say', 'Ein leises Summen – das Fach unter dem Zuchtkasten öffnet sich. Darin liegt eine grüne Schleusenkarte mit dem Namen der Botanikerin.']] },
    klima: { type: 'dial', title: 'Klimaschleuse', wheels: 2, wheelLabels: ['°C', '% Feuchte'], alphabets: [['18', '20', '22', '24', '26', '28'], ['40', '50', '60', '70', '80', '90']], code: ['24', '80'], clues: ['schleusennotiz', 'leertopf', 'pflanzplan', 'pflegekartei'],
      solve: gateSolve('karte_drin', 'Feiner Nebel zischt aus den Düsen. Die Schleuse meldet: Klima bereit – Zugangskarte erforderlich.', 'Die Schleuse öffnet sich mit einem Seufzen. Trockene, heiße Luft schlägt dir entgegen.', 'hiss') },
  },
  objects: [
    gate({ id: 'schleuse', name: 'Klimaschleuse', prop: 'door', at: { wall: 0, x: 1.0 }, p: { style: 'metal', deco: 'card', color: '#4a6a4a' }, lock: 'klima', item: 'schleusenkarte', flag: 'karte_drin',
      useMsg: 'Der Kartenleser leuchtet grün. Jetzt noch das Klima einstellen.', needItemMsg: 'Das Klima stimmt – aber der Kartenleser blinkt rot.', exitMsg: 'Die Schleuse öffnet sich mit einem Seufzen. Trockene, heiße Luft schlägt dir entgegen.', sound: 'hiss',
      pre: [{ if: '!seen:schleusennotiz', do: [['view', 'schleusennotiz']] }] }),
    { id: 'kartei', name: 'Pflegekartei', prop: 'book', at: { wall: 0, x: -1.4, y: 0.8, z: 0.3 }, p: { color: '#3a6a2a' }, rules: [{ do: [['view', 'pflegekartei']] }] },
    { prop: 'sidetable', at: { wall: 0, x: -1.4, z: 0.05 }, p: { color: '#5a4a2a' } },
    { prop: 'labbench', at: { wall: 1, x: 0, z: 0.05 } },
    ...ORCHIDEEN.map(([n], i) => (i === 2
      ? { id: 'leertopf', name: 'Leerer Topf', prop: 'urn', at: { wall: 1, x: -1.2 + i * 0.8, y: 0.92, z: 0.3 }, p: { h: 0.25, color: '#a05a3a' }, rules: [{ do: [['view', 'leertopf']] }] }
      : { id: 'orchidee' + i, name: n, prop: 'flowers', at: { wall: 1, x: -1.2 + i * 0.8, y: 0.92, z: 0.3 }, p: { colors: [['#f0a0d0', '#c060c0', '', '#f4f0f4'][i]], vase: '#a05a3a', n: 5 }, rules: [{ do: [['say', `Eine prächtige Orchidee. Schild: „Platz ${i + 1}“.`]] }] })),
    looker('pflanzplan', 'Plan der Orchideenbank', 'paper', { wall: 1, x: 1.8, y: 1.5, z: 0.02 }, 'pflanzplan', { w: 0.42, h: 0.39, svg: pflanzplan }),
    { id: 'zuchtkasten', name: 'Zuchtkasten', prop: 'vitrine', at: { wall: 2, x: -0.6, z: 0.3 }, p: { w: 1.0, h: 0.6, d: 0.5, open: 'ok:zucht', content: { prop: 'fern', p: { size: 0.4 } } }, rules: [{ if: '!ok:zucht', do: [['lock', 'zucht']] }, { do: [['say', 'Die Raupen fressen zufrieden.']] }] },
    looker('raupenbuch', 'Zuchtbuch', 'book', { wall: 2, x: 0.6, y: 0.8, z: 0.35 }, 'raupenbuch', { color: '#6a8a3a' }),
    { prop: 'sidetable', at: { wall: 2, x: 0.6, z: 0.1 }, p: { color: '#5a4a2a' } },
    looker('blatttafel', 'Blättertafel', 'paper', { wall: 3, x: 0.4, y: 1.3, z: 0.02 }, 'blattTafel', { w: 0.8, h: 0.52, svg: blattTafel }),
    { prop: 'monstera', at: { wall: 3, x: -1.6, z: 0.5 }, p: { size: 1.3 } },
    { prop: 'palm', at: { wall: 2, x: 2.0, z: 0.5 }, p: { h: 2.4 } },
    { prop: 'moths', at: { wall: 2, x: 0, y: 1.6, z: 1.4 }, p: { n: 8, color: '#f0a030', r: 1.2 } },
    { prop: 'vines', at: { wall: 3, x: 1.6, y: 0 }, p: { w: 1.2, flowers: true } },
    { prop: 'fern', at: { wall: 0, x: -2.3, z: 0.4 }, p: { size: 1.0 } },
  ],
  hints: [
    hint('ok:zucht', 'Im Zuchtkasten warten Raupen auf ihre Falternamen.', 'Das Zuchtbuch sagt, welche Pflanze zu welchem Falter gehört. Die Blättertafel hilft beim Bestimmen.', 'Brennnessel → Tagpfauenauge, Kohl → Kohlweißling, Fenchel → Schwalbenschwanz, Weide → Trauermantel.'),
    hint('seen:leertopf', 'Die Schleuse will ein bestimmtes Klima.', 'Auf der Orchideenbank steht ein leerer Topf.', 'Klicke auf den leeren Topf.'),
    hint('ok:klima', 'Welche Orchidee gehört auf Platz 3? Wie mag sie es?', 'Der Plan hängt neben der Bank, die Pflegekartei liegt bei der Schleuse.', 'Vanda: 24 °C, 80 %.'),
    hint('karte_drin', 'Die Schleusenkarte gehört in den Kartenleser.', 'Benutze sie an der Schleuse.', 'Wähle die Karte und klicke auf die Schleuse.'),
  ],
  solution: [['click', 'raupenbuch'], ['click', 'blatttafel'], ['click', 'zuchtkasten'], ['code', 'zucht', FALTER], ['click', 'leertopf'], ['click', 'pflanzplan'], ['click', 'kartei'], ['use', 'schleusenkarte', 'schleuse'], ['click', 'schleuse'], ['click', 'schleuse'], ['code', 'klima', ['24', '80']]],
};

// ===========================================================================
// Raum 3: Das Wüstenhaus
// ===========================================================================
const BEETE = { A: 'kakteen', B: 'farn', C: 'blumen', D: 'kakteen', E: 'kakteen', F: 'farn' };
const VENTILE = ['C', 'A', 'F', 'B', 'E', 'D'];
const VENTIL_CODE = VENTILE.map((b) => (BEETE[b] === 'kakteen' ? '0' : '1')).join('');
const rohrplan = svg(820, 560, `<rect width="820" height="560" fill="#e8eef4"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 42} 0 V560 M0 ${i * 30} H820" stroke="#c8d4e0" stroke-width="1"/>`).join('')}
  <text x="410" y="50" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#1a3a6a">Bewässerung – Rohrplan</text>
  ${VENTILE.map((b, i) => {
    const x0 = 90 + i * 128;
    const bi = 'ABCDEF'.indexOf(b);
    const x1 = 90 + bi * 128;
    return `<circle cx="${x0}" cy="120" r="24" fill="#fff" stroke="#1a3a6a" stroke-width="4"/><text x="${x0}" y="130" font-family="${F.mono}" font-size="26" text-anchor="middle" fill="#1a3a6a">${i + 1}</text><path d="M${x0} 144 C${x0} 300 ${x1} 300 ${x1} 450" stroke="#2a6ad0" stroke-width="6" fill="none" opacity="0.85"/>`;
  }).join('')}
  ${'ABCDEF'.split('').map((b, i) => `<rect x="${50 + i * 128}" y="450" width="80" height="60" rx="8" fill="#c8a870" stroke="#5a3a1a" stroke-width="3"/><text x="${90 + i * 128}" y="492" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#2a1a08">${b}</text>`).join('')}
  <text x="410" y="88" font-family="${F.serif}" font-size="22" font-style="italic" text-anchor="middle" fill="#1a3a6a">Ventile</text>`);
const giessregel = note(['Bewässerung Wüstenhaus:', '', 'NUR die Beete ohne Kakteen gießen!', 'Kakteen faulen, wenn sie nass werden.', '', 'Wenn alles stimmt, läuft das Becken voll.'], { w: 640, size: 28, kind: 'white' });
const SONNE_STUNDE = ['3', '30'];
const sonnenuhr = svg(600, 600, (() => {
  let g = `<rect width="600" height="600" fill="#e8dcc0"/><circle cx="300" cy="300" r="260" fill="#c8a04a" stroke="#7a5a1a" stroke-width="10"/>`;
  const R = ['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  R.forEach((r, i) => {
    const a = (-180 + i * 15) * (Math.PI / 180);
    g += `<path d="M${300 + Math.cos(a) * 240} ${300 + Math.sin(a) * 240} L${300 + Math.cos(a) * 212} ${300 + Math.sin(a) * 212}" stroke="#3a2a08" stroke-width="5"/><text x="${300 + Math.cos(a) * 180}" y="${312 + Math.sin(a) * 180}" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#3a2a08">${r}</text>`;
    if (i < 12) {
      const b = (-180 + i * 15 + 7.5) * (Math.PI / 180);
      g += `<path d="M${300 + Math.cos(b) * 240} ${300 + Math.sin(b) * 240} L${300 + Math.cos(b) * 226} ${300 + Math.sin(b) * 226}" stroke="#3a2a08" stroke-width="3"/>`;
    }
  });
  const s = (-180 + 9.5 * 15) * (Math.PI / 180);
  g += `<path d="M300 300 L${300 + Math.cos(s) * 235} ${300 + Math.sin(s) * 235}" stroke="#2a1a08" stroke-width="16" stroke-linecap="round" opacity="0.6"/><path d="M292 300 L300 70 L308 300 Z" fill="#7a5a1a" stroke="#5a3a08" stroke-width="2"/><circle cx="300" cy="300" r="14" fill="#7a5a1a"/>`;
  return g;
})());
const tuerschild3 = note(['Diese Tür öffnet sich', 'zu der Uhrzeit, die der Schatten', 'meiner Sonnenuhr zeigt.'], { w: 480, size: 30, kind: 'white' });

const wuestenhaus = {
  id: 'c10r3',
  title: 'Das Wüstenhaus',
  intro: 'Sand, Hitze und Stacheln. Riesige Säulenkakteen, ein Beet neben dem anderen. In der Mitte steht eine Sonnenuhr – doch unter dem Glasdach ist es dunkel: Die Sonnenlampe ist aus.',
  auftrag: 'Die Tür zur Kuppel öffnet sich nur zur richtigen Uhrzeit – und ist zusätzlich abgeschlossen. Ohne Licht verrät die Sonnenuhr nichts: Bring zuerst die Sonnenlampe wieder zum Leuchten.',
  outro: 'Kühle Nachtluft strömt dir entgegen. Über dir wölbt sich eine gläserne Kuppel voller Sterne – und in ihrer Mitte wartet die Mondlilie.',
  env: GREEN_ENV({ wall: { type: 'sandstone', base: '#c8a878' }, floor: { type: 'stonefloor', base: '#b89868' }, fog: '#1a1208', ambient: 0.2, lights: [{ pos: [0, 3.0, 0], color: '#ffe8c0', intensity: 2.0, dist: 9, shadow: true }, { pos: [0, 3.0, 0], color: '#fff0c0', intensity: 3.5, dist: 10, when: 'lampe_an' }] }),
  items: { handschuhe: { name: 'Lederhandschuhe', icon: 'handschuhe', desc: 'Dicke Gartenhandschuhe.' }, gluehbirne: { name: 'Glühbirne', icon: 'gluehbirne', desc: 'Eine große Tageslichtbirne.' }, wuestenschluessel: { name: 'Messingschlüssel', icon: 'wuestenschluessel', desc: 'Er hing an einem Schwimmer.' } },
  views: { rohrplan: { title: 'Rohrplan', svg: rohrplan }, giessregel: { title: 'Notiz am Ventilbrett', svg: giessregel }, sonnenuhr: { title: 'Sonnenuhr', svg: sonnenuhr }, tuerschild3: { title: 'Schild an der Tür', svg: tuerschild3 } },
  locks: {
    ventile: { type: 'switches', title: 'Ventilbrett', rows: 1, cols: 6, look: 'lever', cells: VENTILE.map((_, i) => 'Ventil ' + (i + 1)), code: VENTIL_CODE, clues: ['giessregel', 'rohrplan'],
      hint: 'Hebel oben = Ventil offen.',
      solve: [['give', 'wuestenschluessel'], ['set', 'becken_voll'], ['sound', 'hiss'], ['say', 'Es gluckert in den Rohren, die Beete werden dunkel vor Nässe – und das Auffangbecken läuft voll. Ein Holzschwimmer treibt nach oben; daran hängt ein Messingschlüssel. Du nimmst ihn.']] },
    stunde: { type: 'clock', title: 'Sonnentür', wheels: 2, alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']], code: SONNE_STUNDE, clues: ['tuerschild3', 'sonnenuhr'],
      solve: gateSolve('schluessel_drin', 'Die Zeiger rasten ein – die Sonnentür erkennt ihre Stunde. Doch abgeschlossen ist sie noch immer.', 'Die schwere Tür gleitet auf. Dahinter: Dunkelheit, Sterne – und ein silbriger Schimmer.') },
  },
  objects: [
    gate({ id: 'tuer', name: 'Tür zur Kuppel', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', deco: 'clock', color: '#6a4a2a' }, lock: 'stunde', item: 'wuestenschluessel', flag: 'schluessel_drin',
      useMsg: 'Der Messingschlüssel passt. Jetzt noch die Zeit einstellen.', needItemMsg: 'Die Uhrzeit stimmt – aber die Tür ist abgeschlossen.', exitMsg: 'Die schwere Tür gleitet auf. Dahinter: Dunkelheit, Sterne – und ein silbriger Schimmer.',
      pre: [{ if: '!seen:tuerschild3', do: [['view', 'tuerschild3']] }] }),
    { id: 'sonnenuhr', name: 'Sonnenuhr', prop: 'sundial', at: { wall: 2, x: 0, z: 0.7 }, p: { lit: 'lampe_an', angle: 52 }, rules: [
      { if: 'lampe_an', do: [['view', 'sonnenuhr']] },
      { do: [['say', 'Eine Sonnenuhr aus Messing. Ohne Licht wirft sie keinen Schatten.']] },
    ] },
    { prop: 'tubelight', at: { ceiling: true, x: 0, z: 0.8 }, p: { on: 'lampe_an' } },
    { id: 'lampenschalter', name: 'Fassung der Sonnenlampe', prop: 'fusebox', at: { wall: 0, x: -1.8, y: 1.2 }, p: { on: 'lampe_an' }, rules: [
      { use: 'gluehbirne', do: [['take', 'gluehbirne'], ['set', 'lampe_an'], ['sound', 'power'], ['say', 'Du schraubst die Birne in den Ersatzsockel am Schaltkasten und legst den Schalter um. Gleißendes Licht flutet das Wüstenhaus – und auf der Sonnenuhr erscheint ein scharfer Schatten.']] },
      { if: '!lampe_an', do: [['say', 'Der Schaltkasten der Sonnenlampe. Im Prüfsockel fehlt die Birne – ohne sie springt nichts an.']] },
      { do: [['say', 'Die Sonnenlampe strahlt.']] },
    ] },
    ...'ABCDEF'.split('').map((b, i) => {
      const wall = [1, 1, 2, 2, 3, 3][i];
      const x = [-1.2, 1.2, -1.2, 1.2, -1.2, 1.2][i];
      const kind = BEETE[b];
      const kinds = kind === 'kakteen' ? ['cactus', 'cactus', 'cactus'] : kind === 'farn' ? ['fern', 'fern', 'fern'] : ['flowers', 'flowers', 'flowers'];
      return { id: 'beet' + b, name: 'Beet ' + b, prop: 'planter', at: { wall, x, z: 0.1 }, p: { w: 1.3, kinds, scale: kind === 'kakteen' ? 0.8 : 0.6, colors: kind === 'blumen' ? ['#e0402a', '#f0c020', '#e060a0'] : undefined }, rules: [{ do: [['say', `Beet ${b}: ${kind === 'kakteen' ? 'Kakteen, knochentrocken.' : kind === 'farn' ? 'Farne – ziemlich welk.' : 'Blumen – sie lassen die Köpfe hängen.'}`]] }] };
    }),
    ...'ABCDEF'.split('').map((b, i) => ({ prop: 'paper', at: { wall: [1, 1, 2, 2, 3, 3][i], x: [-1.2, 1.2, -1.2, 1.2, -1.2, 1.2][i], y: 0.2, z: 0.58 }, p: { w: 0.18, h: 0.18, svg: svg(200, 200, `<rect width="200" height="200" rx="16" fill="#f4ecd8" stroke="#5a3a1a" stroke-width="10"/><text x="100" y="145" font-family="${F.title}" font-size="120" text-anchor="middle" fill="#2a1a08">${b}</text>`) } })),
    { id: 'ventilbrett', name: 'Ventilbrett', prop: 'valvepanel', at: { wall: 0, x: 1.8, y: 1.0 }, p: { w: 1.0 }, rules: [{ if: '!seen:giessregel', do: [['view', 'giessregel']] }, { if: '!ok:ventile', do: [['lock', 'ventile']] }, { do: [['say', 'Das Becken ist voll.']] }] },
    looker('rohrplan', 'Rohrplan', 'paper', { wall: 3, x: 0, y: 1.6, z: 0.02 }, 'rohrplan', { w: 0.82, h: 0.56, svg: rohrplan }),
    { prop: 'glowpool', at: { wall: 3, x: 0, z: 0.6 }, show: 'becken_voll', p: { r: 0.4, color: '#4a8ad0' } },
    { prop: 'stoneheap', at: { wall: 3, x: 0, z: 0.6 }, p: { color: '#a89070', n: 5 } },
    pickup('handschuhe', 'Handschuhe am Haken', 'box', { wall: 3, x: -2.3, y: 1.3, z: 0.03 }, 'handschuhe', 'Dicke Lederhandschuhe. Die könnten nützlich sein.', { w: 0.16, h: 0.22, d: 0.05, color: '#a07040' }),
    { id: 'riesenkaktus', name: 'Riesiger Säulenkaktus', prop: 'cactus', at: { wall: 1, x: 2.2, z: 0.5 }, p: { h: 2.4 }, rules: [
      { use: 'handschuhe', if: '!has:gluehbirne&!lampe_an', do: [['give', 'gluehbirne'], ['sound', 'click'], ['say', 'Mit den Handschuhen greifst du vorsichtig zwischen die Stacheln. Dort klemmt eine große Glühbirne – unversehrt!']] },
      { if: '!has:gluehbirne&!lampe_an', do: [['say', 'Zwischen den langen Stacheln steckt etwas Rundes, Gläsernes. Mit bloßen Händen? Autsch.']] },
      { do: [['say', 'Ein stolzer Kaktus. Bestimmt hundert Jahre alt.']] },
    ] },
    { prop: 'cactus', at: { wall: 3, x: 2.2, z: 0.4 }, p: { h: 1.2, flower: true } },
  ],
  hints: [
    hint('lampe_an', 'Ohne Licht zeigt die Sonnenuhr nichts. Die Sonnenlampe braucht eine Birne.', 'Im Riesenkaktus klemmt etwas Gläsernes. Handschuhe hängen an einem Haken.', 'Handschuhe nehmen, am Kaktus benutzen, Birne am Schaltkasten der Lampe einsetzen.'),
    hint('ok:stunde', 'Jetzt wirft die Sonnenuhr einen Schatten.', 'Lies sie ab: Der Schatten liegt zwischen zwei Zahlen.', 'Zwischen III und IV: 3:30.'),
    hint('seen:giessregel', 'Am Ventilbrett hängt eine Notiz.', 'Klicke auf das Ventilbrett.', 'Nur Beete ohne Kakteen gießen.'),
    hint('ok:ventile', 'Welches Ventil führt zu welchem Beet? Der Rohrplan verrät es. Die Beete haben Buchstabenschilder.', 'Kakteen stehen in A, D und E.', 'Öffne die Ventile 1, 3 und 4.'),
    hint('schluessel_drin', 'Der Messingschlüssel gehört in die Tür.', 'Benutze ihn an der Tür.', 'Wähle den Messingschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'handschuhe'], ['use', 'handschuhe', 'riesenkaktus'], ['use', 'gluehbirne', 'lampenschalter'], ['click', 'sonnenuhr'], ['click', 'ventilbrett'], ['click', 'rohrplan'], ['click', 'beetA'], ['click', 'ventilbrett'], ['code', 'ventile', VENTIL_CODE], ['use', 'wuestenschluessel', 'tuer'], ['click', 'tuer'], ['click', 'tuer'], ['code', 'stunde', SONNE_STUNDE]],
};

// ===========================================================================
// Raum 4: Die Kuppel der Mondlilie
// ===========================================================================
const BLUMEN4 = [
  ['lavendel', 'Lavendel', '#8a5ad0'], ['usambara', 'Usambaraveilchen', '#3a5ad0'], ['narzisse', 'Narzisse', '#f0d020'],
  ['amaryllis', 'Amaryllis', '#d02a2a'], ['tulpe', 'Tulpe', '#f6f2e8'], ['rose', 'Rose', '#f08ab0'],
];
const WORT = ['lavendel', 'usambara', 'narzisse', 'amaryllis'];
const HERB_POS = [[3, 150, 260], [1, 470, 240], [4, 170, 560], [2, 480, 560]];
const herbarium = herbBg(680, 820, `<text x="340" y="80" font-family="${F.title}" font-size="40" text-anchor="middle" fill="#3a5a2a">Herbarium · Seite 1</text>
  ${HERB_POS.map(([n, x, y], i) => {
    const col = BLUMEN4.find(([k]) => k === WORT[n - 1])[2];
    return `<path d="M${x} ${y + 120} Q${x + 10} ${y + 40} ${x} ${y}" stroke="#5a7a3a" stroke-width="5" fill="none"/>${bluete(x, y, 50, col, 5 + (i % 3))}<ellipse cx="${x + 26}" cy="${y + 80}" rx="22" ry="9" fill="#6a8a4a" transform="rotate(-30 ${x + 26} ${y + 80})"/><circle cx="${x + 80}" cy="${y + 120}" r="26" fill="#fff" stroke="#3a5a2a" stroke-width="3"/><text x="${x + 80}" y="${y + 131}" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="${INK}">${n}</text>`;
  }).join('')}
  ${text(['Die Anfangsbuchstaben meiner gepressten', 'Lieblinge – der Reihe nach – öffnen die Vitrine.'].map(esc), { x: 340, y: 750, size: 24, font: F.hand, color: '#3a5a2a', anchor: 'middle', lh: 1.3 })}`);
const brief = note(['Liebe Besucherin, lieber Besucher,', '', 'heute Nacht blüht die Mondlilie –', 'nur einmal in hundert Jahren.', 'Öffnen Sie das Kuppeldach, damit', 'das Mondlicht sie erreicht.', '', 'Die Kurbel liegt in Teilen bereit.', '                   – Flora Lindqvist'], { w: 640, size: 28 });
const BLUMEN_POS = [[1, -1.6], [0, 1.3], [1, 1.6], [3, -1.6], [3, 0], [3, 1.6]];
const SHUF = ['narzisse', 'rose', 'lavendel', 'amaryllis', 'tulpe', 'usambara'];

const kuppel = {
  id: 'c10r4',
  title: 'Die Kuppel der Mondlilie',
  intro: 'Eine gläserne Kuppel unter dem Sternenhimmel. In der Mitte, auf einem Steinsockel: eine geschlossene, silbrig schimmernde Knospe. Ringsum Blumen, Motten, das leise Rufen einer Eule.',
  auftrag: 'Die Mondlilie braucht Mondlicht – öffne das Kuppeldach. Der Brief der Botanikerin an der Wand verrät, was dafür fehlt.',
  outro: 'Mondlicht flutet die Kuppel, und hinter dir öffnet sich leise eine Tür …',
  env: GREEN_ENV({ size: [6.2, 6.2, 3.6], wall: { type: 'painted', base: '#2a3a4a' }, ceiling: { type: 'stars', base: '#0a1020' }, floor: { type: 'stonefloor', base: '#6a6a70' }, fog: '#060a14', ambient: 0.14, exposure: 1.0, lights: [{ pos: [0, 3.2, 0], color: '#a8c0ff', intensity: 2.2, dist: 10, shadow: true }, { pos: [0, 1.4, 0], color: '#e0f0ff', intensity: 1.0, dist: 4 }] }),
  items: { kurbelgriff: { name: 'Kurbelgriff', icon: 'kurbelgriff', desc: 'Ein hölzerner Griff mit Gewinde.' }, kurbelwelle: { name: 'Kurbelwelle', icon: 'kurbelwelle', desc: 'Eine gebogene Eisenwelle.' }, kurbel: { name: 'Kurbel', icon: 'kurbel', desc: 'Griff und Welle – eine vollständige Kurbel.' } },
  views: { herbarium: { title: 'Herbarium', svg: herbarium }, brief: { title: 'Brief der Botanikerin', svg: brief } },
  combos: [{ a: 'kurbelgriff', b: 'kurbelwelle', do: [['take', 'kurbelgriff'], ['take', 'kurbelwelle'], ['give', 'kurbel'], ['sound', 'mech'], ['say', 'Du schraubst den Griff auf die Welle. Eine Kurbel!']] }],
  locks: {
    vitrine: { type: 'text', title: 'Vitrine – vier Buchstaben', length: 4, code: 'LUNA', clues: ['herbarium'],
      solve: [['give', 'kurbelgriff'], ['sound', 'chime'], ['say', 'Das Glas der Vitrine gleitet zur Seite. Auf Samt liegt ein hölzerner Kurbelgriff – nur ein Teil der Kurbel, von der der Brief spricht.']] },
  },
  objects: [
    { id: 'dachwerk', name: 'Mechanik des Kuppeldachs', prop: 'gearwork', at: { wall: 0, x: 0, y: 1.0 }, p: { running: 'raus' }, rules: [
      { use: 'kurbel', do: [['take', 'kurbel'], ...EXIT_FX('Du setzt die Kurbel an und drehst. Zahnräder greifen, das Glasdach öffnet sich Segment für Segment – Mondlicht fällt auf die Knospe. Langsam, ganz langsam, öffnet sich die Mondlilie.', 'mech')] },
      { do: [['say', 'Ein Zahnradwerk für das Kuppeldach. Die Kurbel fehlt.']] },
    ] },
    looker('brief', 'Brief', 'paper', { wall: 0, x: -1.9, y: 1.3, z: 0.02 }, 'brief', { w: 0.4, h: 0.36, svg: brief }),
    { prop: 'pedestal', at: { wall: 1, x: 0, z: 1.0 }, p: { h: 0.8, stone: true, on: { prop: 'flowers', p: { colors: ['#e8f0ff'], vase: '#c0c8d8', n: 3 } } } },
    { prop: 'moths', at: { wall: 1, x: 0, y: 1.2, z: 1.0 }, p: { n: 10, glow: true, color: '#d0f0ff', r: 0.8 } },
    ...BLUMEN_POS.map(([wall, x], i) => {
      const k = SHUF[i];
      const [, name, col] = BLUMEN4.find(([id]) => id === k);
      return { id: 'blume_' + k, name, prop: 'flowers', at: { wall, x, z: 0.35 }, p: { colors: [col], vase: '#5a6a7a', n: 8 }, rules: [{ do: [['say', `Ein Schildchen: „${name}“.`]] }] };
    }),
    { id: 'vitrine', name: 'Vitrine', prop: 'vitrine', at: { wall: 2, x: -0.8, z: 0.3 }, p: { w: 0.8, h: 0.5, d: 0.45, open: 'ok:vitrine', content: { prop: 'box', p: { w: 0.08, h: 0.2, d: 0.08, color: '#8a4a2a' }, show: '!ok:vitrine' } }, rules: [{ if: '!ok:vitrine', do: [['lock', 'vitrine']] }, { do: [['say', 'Die Vitrine ist leer.']] }] },
    looker('herbarium', 'Herbarium auf dem Lesepult', 'lectern', { wall: 2, x: 0.8, z: 0.3 }, 'herbarium', { art: 'herbarium' }),
    search('werkzeugkiste', 'Werkzeugkiste', 'chest', { wall: 2, x: 2.2, z: 0.3 }, 'kurbelwelle', 'Zwischen Gartenscheren liegt eine gebogene Eisenwelle.', 'Gartenscheren und Bindedraht.', { color: '#4a5a3a' }),
    { prop: 'owl', at: { wall: 0, x: 2.0, y: 2.2, z: 0.3 } },
    { prop: 'box', at: { wall: 0, x: 2.0, y: 2.05, z: 0.15 }, p: { w: 0.5, h: 0.04, d: 0.3, color: '#4a3a2a' } },
    { prop: 'vines', at: { wall: 3, x: 0, y: 0 }, p: { w: 2.4, flowers: true } },
    { prop: 'window', at: { wall: 1, x: 0, y: 1.6 }, p: { w: 1.0, h: 1.0, night: true, round: true } },
  ],
  hints: [
    hint('seen:brief', 'Hier liegt ein Brief der Botanikerin.', 'Er hängt an der Wand neben dem Zahnradwerk.', 'Das Kuppeldach muss mit einer Kurbel geöffnet werden.'),
    hint('ok:vitrine', 'Die Vitrine will vier Buchstaben. Im Herbarium auf dem Lesepult steht, welche.', 'Vergleiche die Farben der gepressten Blumen mit den Blumen im Raum und ihren Namen.', '1 Lavendel, 2 Usambaraveilchen, 3 Narzisse, 4 Amaryllis → LUNA.'),
    hint('has:kurbelwelle|has:kurbel', 'Der Griff allein ist keine Kurbel.', 'Durchsuche die Werkzeugkiste.', 'Darin liegt eine Kurbelwelle.'),
    hint('has:kurbel|raus', 'Griff und Welle gehören zusammen.', 'Kombiniere sie im Inventar.', 'Wähle den Griff und klicke dann auf die Welle.'),
    hint('raus', 'Jetzt kannst du das Dach öffnen.', 'Benutze die Kurbel am Zahnradwerk.', 'Wähle die Kurbel und klicke auf die Mechanik des Kuppeldachs.'),
  ],
  solution: [['click', 'brief'], ['click', 'herbarium'], ['click', 'blume_lavendel'], ['click', 'vitrine'], ['code', 'vitrine', 'LUNA'], ['click', 'werkzeugkiste'], ['combine', 'kurbelgriff', 'kurbelwelle'], ['use', 'kurbel', 'dachwerk']],
};

export default {
  id: 'c10',
  title: 'Das Gewächshaus der Botanikerin',
  subtitle: 'Kapitel X',
  theme: 'garden',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="#0e1a24"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 29) % 70}" r="0.9" fill="#fff"/>`).join('')}
    <path d="M90 150 V90 Q200 -10 310 90 V150 Z" fill="#a8d0c0" fill-opacity="0.25" stroke="#d0e8d8" stroke-width="3"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${130 + i * 35} 150 V${70 - Math.abs(i - 2) * 12}" stroke="#d0e8d8" stroke-width="2"/>`).join('')}
    <path d="M110 150 Q120 100 150 90 Q130 110 135 150 Z M270 150 Q280 110 250 92 Q275 100 290 150 Z" fill="#2a6a3a"/><circle cx="200" cy="118" r="12" fill="#e8f0ff"/><circle cx="200" cy="118" r="22" fill="#e8f0ff" opacity="0.2"/>
    <rect y="150" width="400" height="20" fill="#1a2a1a"/></svg>`,
  prolog: [
    'Ein Brief, handgeschrieben, ohne Absender: „Kommen Sie heute Abend in mein Gewächshaus. Sie werden etwas sehen, das nur alle hundert Jahre geschieht. – F. L.“',
    'Dr. Flora Lindqvist ist die berühmteste Botanikerin des Landes – und bekannt für ihre verschrobenen Spiele.',
    'Kaum bist du durch die Tür, fällt sie hinter dir ins Schloss. Vor dir liegt das Palmenhaus – und der einzige Weg weiter führt durch eine Glastür mit Farbschloss.',
  ],
  epilog: 'Silbernes Licht erfüllt die Kuppel. Die Mondlilie öffnet sich, Blatt für Blatt, und verströmt einen Duft wie Regen und Honig. Hinter dir räuspert sich jemand: Flora Lindqvist, mit zwei Gläsern Tee. „Ich wusste, dass Sie es schaffen“, sagt sie lächelnd. „Willkommen bei den wenigen, die sie blühen gesehen haben.“',
  rooms: [palmenhaus, tropenhaus, wuestenhaus, kuppel],
};
