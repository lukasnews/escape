// Kapitel IX – Der Nachtexpress
import { F, svg, text, esc, I } from './art.js';
import { note, typed, plaque, addIcons, ico, pickup, search, looker, locked, useOn, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const TRAIN_ENV = (extra = {}) => ({
  size: [4.6, 5.4, 2.6],
  wall: { type: 'wood', base: '#5a2e18' },
  floor: { type: 'parquet', base: '#3a2214' },
  ceiling: { type: 'plaster', base: '#d8c8a0' },
  fog: '#0a0606',
  ambient: 0.2,
  exposure: 1.0,
  particles: 'dust',
  trim: '#b8903a',
  ...extra,
});
const INK = '#2a1a10';
const paperBg = (w, h, inner, bg = '#f2e8cc') => svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="#8a6a3a" stroke-width="3"/>${inner}`);
const row = (x, y, cells, widths, opts = {}) => {
  let cx = x;
  return cells.map((c, i) => {
    const s = `<text x="${cx}" y="${y}" font-family="${opts.font || F.mono}" font-size="${opts.size || 26}" fill="${opts.color || INK}"${opts.bold ? ' font-weight="700"' : ''}>${esc(String(c))}</text>`;
    cx += widths[i];
    return s;
  }).join('');
};

addIcons({
  fahrkarte: I(`<rect x="6" y="16" width="52" height="32" rx="3" fill="#e8d8b0" stroke="#7a5a30" stroke-width="2"/><path d="M14 26 H40 M14 33 H34 M14 40 H44" stroke="#5a3a1a" stroke-width="2"/><circle cx="50" cy="24" r="3" fill="#7a5a30"/>`),
  zeitung: I(`<rect x="10" y="10" width="44" height="44" fill="#ece6d6" stroke="#555" stroke-width="2"/><rect x="14" y="14" width="36" height="8" fill="#333"/><path d="M14 28 H32 M14 33 H32 M14 38 H32 M14 43 H32 M36 28 H50 M36 33 H50 M36 38 H50" stroke="#777" stroke-width="2"/>`),
  schraubenzieher: I(`<path d="M30 34 L52 12" stroke="#b8bcc4" stroke-width="4" stroke-linecap="round"/><path d="M10 54 L30 34" stroke="#d02a2a" stroke-width="11" stroke-linecap="round"/>`),
  draht: I(`<path d="M10 50 Q20 30 32 36 Q46 44 50 24 Q52 14 44 12" stroke="#a8acb4" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  abteilschluessel: ico.key('#c8b070'),
  vierkant: I(`<path d="M14 50 L40 24" stroke="#888" stroke-width="7" stroke-linecap="round"/><rect x="38" y="10" width="16" height="16" fill="#666" stroke="#222" stroke-width="2" transform="rotate(45 46 18)"/><circle cx="14" cy="50" r="7" fill="none" stroke="#888" stroke-width="4"/>`),
  wurst: I(`<path d="M10 40 Q12 22 32 22 Q52 22 54 40 Q50 46 32 44 Q14 46 10 40 Z" fill="#b04a3a" stroke="#5a1a10" stroke-width="2"/><path d="M8 40 L4 44 M56 40 L60 44" stroke="#d8c8a0" stroke-width="3"/>`),
  bolzenschneider: I(`<path d="M8 56 L30 30 M22 58 L34 34" stroke="#d02a2a" stroke-width="7" stroke-linecap="round"/><path d="M30 30 L48 10 M34 34 L54 16" stroke="#777" stroke-width="6" stroke-linecap="round"/>`),
  schaffnerschluessel: ico.key('#8a9aa8', 'square'),
  geheimzettel: ico.note('#f8f0e0', '#1a2a6a'),
  tenderschluessel: ico.key('#3a3a3a'),
  eimer: I(`<path d="M16 22 H48 L44 56 H20 Z" fill="#8a8e94" stroke="#333" stroke-width="2"/><path d="M16 22 Q32 2 48 22" stroke="#333" stroke-width="2" fill="none"/>`),
  eimer_voll: I(`<path d="M16 22 H48 L44 56 H20 Z" fill="#8a8e94" stroke="#333" stroke-width="2"/><ellipse cx="32" cy="23" rx="15" ry="4" fill="#4a8ad0"/><path d="M16 22 Q32 2 48 22" stroke="#333" stroke-width="2" fill="none"/>`),
  lappen: I(`<path d="M12 20 Q24 12 36 18 Q48 12 54 22 L50 50 Q38 56 28 50 Q18 56 12 48 Z" fill="#c8b8a0" stroke="#6a5a40" stroke-width="2"/>`),
  lappen_nass: I(`<path d="M12 20 Q24 12 36 18 Q48 12 54 22 L50 50 Q38 56 28 50 Q18 56 12 48 Z" fill="#7a8ca0" stroke="#3a4a5a" stroke-width="2"/><path d="M24 54 V60 M36 52 V58" stroke="#4a8ad0" stroke-width="3" stroke-linecap="round"/>`),
  bremshebel: I(`<path d="M14 54 L44 18" stroke="#c02a1a" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="16" r="7" fill="#222"/><rect x="8" y="50" width="14" height="10" fill="#555"/>`),
});

// ===========================================================================
// Raum 1: Das Abteil
// ===========================================================================
const fahrkarte = svg(760, 400, `<rect width="760" height="400" rx="18" fill="#e8d8b0"/><rect x="16" y="16" width="728" height="368" rx="12" fill="none" stroke="#7a5a30" stroke-width="4" stroke-dasharray="14 8"/>
  <text x="380" y="76" font-family="${F.title}" font-size="38" text-anchor="middle" fill="#5a1a10">FAHRKARTE · 1. KLASSE</text>
  ${text(['Von:  Wien Westbahnhof', 'Nach: Venedig S. Lucia', 'Abfahrt: 22:40 Uhr', 'Wagen 4 · Abteil 3 · Platz 15'].map(esc), { x: 60, y: 150, size: 34, font: F.serif, color: INK, lh: 1.45 })}
  <circle cx="660" cy="300" r="56" fill="none" stroke="#a02a2a" stroke-width="5" opacity="0.7"/><text x="660" y="310" font-family="${F.sans}" font-size="17" text-anchor="middle" fill="#a02a2a" opacity="0.8">ENTWERTET</text>`);
const ABFAHRTEN = [['21:55', 'D 245', 'München Hbf'], ['22:40', 'EN 466', 'Zürich HB'], ['22:40', 'D 317', 'Venedig S. Lucia'], ['22:52', 'D 128', 'Prag hl. n.'], ['23:15', 'D 531', 'Venedig S. Lucia'], ['23:30', 'EN 290', 'Budapest Keleti']];
const fahrplan = svg(880, 620, `<rect width="880" height="620" fill="#1a2a5a"/><rect x="14" y="14" width="852" height="592" fill="none" stroke="#e8d8a8" stroke-width="4"/>
  <text x="440" y="74" font-family="${F.title}" font-size="40" text-anchor="middle" fill="#f0e0b0">Wien Westbahnhof – Abfahrt</text>
  ${row(60, 140, ['Zeit', 'Zug', 'Nach'], [160, 200, 400], { color: '#f0c850', bold: true, size: 30 })}
  ${ABFAHRTEN.map((r, i) => row(60, 200 + i * 66, r, [160, 200, 400], { color: '#f4ecd8', size: 30 })).join('')}`);
const anhaenger = note(['Kofferschloss:', '', 'die Nummer meines Zuges.', '', 'Nur die Ziffern!'], { w: 460, size: 30, kind: 'white' });

const abteil = {
  id: 'c9r1',
  title: 'Das Abteil',
  intro: 'Du wachst in deinem Schlafabteil auf. Draußen rauscht die Nacht vorbei. Jemand hat die Abteiltür von außen abgeschlossen – der Schlüssel steckt noch im Schloss, auf der anderen Seite.',
  auftrag: 'Jemand hat dich in deinem Abteil eingeschlossen, der Schlüssel steckt draußen. Finde einen Weg, ihn hereinzuholen – dein eigener Koffer ist ein guter Anfang.',
  outro: 'Der Gang ist menschenleer, alle Abteiltüren sind zu. Du tastest dich Richtung Zugspitze, bis in den Speisewagen.',
  env: TRAIN_ENV({ lights: [{ pos: [0, 2.3, 0], color: '#ffd8a0', intensity: 2.8, dist: 8, shadow: true }, { pos: [0, 1.4, 2.0], color: '#6a80c0', intensity: 0.8, dist: 4 }] }),
  items: {
    fahrkarte: { name: 'Fahrkarte', icon: 'fahrkarte', desc: 'Deine Fahrkarte.', view: 'fahrkarte' },
    zeitung: { name: 'Zeitung', icon: 'zeitung', desc: 'Die Abendzeitung. Groß und flach.' },
    schraubenzieher: { name: 'Schraubenzieher', icon: 'schraubenzieher', desc: 'Ein Schraubenzieher mit rotem Griff.' },
    draht: { name: 'Draht', icon: 'draht', desc: 'Ein Stück steifer Draht.' },
    abteilschluessel: { name: 'Abteilschlüssel', icon: 'abteilschluessel', desc: 'Der Schlüssel deiner Abteiltür.' },
  },
  views: { fahrkarte: { title: 'Fahrkarte', svg: fahrkarte }, fahrplan: { title: 'Abfahrtstafel', svg: fahrplan }, anhaenger: { title: 'Kofferanhänger', svg: anhaenger } },
  locks: {
    koffer: { type: 'dial', title: 'Kofferschloss', wheels: 3, alphabet: '0123456789'.split(''), code: '317', clues: ['anhaenger', 'fahrkarte', 'fahrplan'],
      solve: [['give', 'schraubenzieher'], ['sound', 'unlock'], ['say', 'Der Koffer springt auf. Zwischen Hemden liegt ein Schraubenzieher – irgendwo hier ist doch etwas festgeschraubt?']] },
  },
  objects: [
    { id: 'tuer', name: 'Abteiltür', prop: 'door', at: { wall: 0, x: 1.0 }, p: { style: 'wood', color: '#4a2412', open: 'raus' }, rules: [
      { use: 'abteilschluessel', do: [['take', 'abteilschluessel'], ...EXIT_FX('Du schließt auf, schiebst die Tür zur Seite und trittst auf den schwankenden Gang.')] },
      { use: 'zeitung', do: [['take', 'zeitung'], ['set', 'zeitung_drunter'], ['sound', 'click'], ['say', 'Du faltest die Zeitung auf und schiebst sie unter der Tür durch, bis sie draußen genau unter dem Schlüsselloch liegt.']] },
      { use: 'draht', if: 'zeitung_drunter', do: [['take', 'draht'], ['give', 'abteilschluessel'], ['sound', 'click'], ['say', 'Du stocherst mit dem Draht im Schlüsselloch – klonk! Der Schlüssel fällt draußen auf die Zeitung. Vorsichtig ziehst du sie zurück: Der Schlüssel liegt darauf!']] },
      { use: 'draht', do: [['say', 'Du könntest den Schlüssel hinausstoßen – aber dann läge er draußen auf dem Boden, unerreichbar. Irgendetwas müsste ihn auffangen …']] },
      { do: [['say', 'Von außen abgeschlossen. Durchs Schlüsselloch siehst du: Der Schlüssel steckt draußen. Unter der Tür ist ein schmaler Spalt.']] },
    ] },
    useOn('gitter', 'Lüftungsgitter', 'box', { wall: 0, x: -0.6, y: 2.2, z: 0.02 }, 'schraubenzieher', [['give', 'draht'], ['sound', 'mech'], ['say', 'Vier Schrauben, dann ist das Gitter ab. Dahinter hängt ein Stück steifer Draht.']],
      'Ein Lüftungsgitter, festgeschraubt.', { w: 0.5, h: 0.22, d: 0.03, color: '#8a7a5a', mat: 'metal' }),
    looker('fahrplan', 'Abfahrtstafel', 'paper', { wall: 0, x: -0.6, y: 1.25, z: 0.02 }, 'fahrplan', { w: 0.7, h: 0.49, svg: fahrplan }),
    { prop: 'trainwindow', at: { wall: 2, x: 0, y: 1.0 }, p: { w: 1.6, h: 0.9, night: true } },
    { prop: 'sidetable', at: { wall: 2, x: 0, z: 0.2 }, p: { color: '#4a2412' } },
    { prop: 'desklamp', at: { wall: 2, x: 0.25, y: 0.7, z: 0.2 } },
    { prop: 'trainseat', at: { wall: 1, x: 0.2, z: 0.05 }, p: { w: 1.8 } },
    pickup('zeitung', 'Zeitung', 'paper', { wall: 1, x: 0.6, y: 0.53, z: 0.35 }, 'zeitung', 'Du nimmst die Abendzeitung.', { flat: true, w: 0.4, h: 0.3, svg: paperBg(400, 300, `<rect x="30" y="30" width="340" height="40" fill="#333"/><text x="200" y="60" font-family="${F.title}" font-size="28" text-anchor="middle" fill="#fff">ABENDBLATT</text>`, '#ece6d6') }),
    { prop: 'luggagerack', at: { wall: 1, x: 0.2, y: 1.75, z: 0.02 }, p: { w: 1.8 } },
    locked('koffer', 'Koffer', 'suitcase', { wall: 1, x: 0.5, y: 1.76, z: 0.1 }, 'koffer', 'Nur Kleidung.', { open: 'ok:koffer', w: 0.6, h: 0.35, d: 0.2, color: '#5a2a14' }, { preView: 'anhaenger' }),
    { prop: 'trainseat', at: { wall: 3, x: -0.2, z: 0.05 }, p: { w: 1.8 } },
    search('mantel', 'Mantel', 'coatrack', { wall: 3, x: 1.5, z: 0.3 }, 'fahrkarte', 'In der Manteltasche steckt deine Fahrkarte.', 'Die Taschen sind leer.'),
  ],
  hints: [
    hint('zeitung_drunter|has:abteilschluessel', 'Der Schlüssel steckt draußen. Wie bekommst du ihn herein?', 'Unter der Tür ist ein Spalt. Etwas Flaches könnte den Schlüssel auffangen.', 'Benutze die Zeitung an der Tür.'),
    hint('ok:koffer', 'Der Koffer hat ein Zahlenschloss – und einen Anhänger.', 'Welcher Zug ist deiner? Deine Fahrkarte steckt im Mantel, die Abfahrtstafel hängt an der Wand.', 'Venedig, 22:40 → D 317. Stelle am Koffer 317 ein.'),
    hint('has:draht|has:abteilschluessel', 'Mit dem Schraubenzieher lässt sich etwas abschrauben.', 'Oben an der Wand, über der Abfahrtstafel, ist ein Lüftungsgitter.', 'Benutze den Schraubenzieher am Gitter.'),
    hint('has:abteilschluessel', 'Jetzt liegt die Zeitung unter dem Schlüssel.', 'Stoß den Schlüssel mit dem Draht aus dem Schloss.', 'Benutze den Draht an der Tür.'),
    hint('raus', 'Du hast den Schlüssel!', 'Schließ die Tür auf.', 'Benutze den Abteilschlüssel an der Tür.'),
  ],
  solution: [['click', 'zeitung'], ['use', 'zeitung', 'tuer'], ['click', 'mantel'], ['inspect', 'fahrkarte'], ['click', 'fahrplan'], ['click', 'koffer'], ['code', 'koffer', '317'], ['use', 'schraubenzieher', 'gitter'], ['use', 'draht', 'tuer'], ['use', 'abteilschluessel', 'tuer']],
};

// ===========================================================================
// Raum 2: Der Speisewagen
// ===========================================================================
const GAESTE = [['graefin', 'Die Gräfin'], ['professor', 'Der Professor'], ['kapitaen', 'Der Kapitän'], ['saengerin', 'Die Sängerin']];
const SITZ = ['tisch3', 'tisch1', 'tisch4', 'tisch2'];
const portrait = (k) => {
  const P = {
    graefin: `<circle cx="50" cy="40" r="18" fill="#f0d0b0"/><path d="M30 32 Q50 0 70 32 Q72 18 50 14 Q28 18 30 32 Z" fill="#6a3a1a"/><path d="M38 10 L44 18 L50 8 L56 18 L62 10 L60 20 H40 Z" fill="#e0c040"/><path d="M24 96 Q50 56 76 96 Z" fill="#6a1a6a"/>`,
    professor: `<circle cx="50" cy="40" r="18" fill="#f0d0b0"/><circle cx="43" cy="40" r="6" fill="none" stroke="#222" stroke-width="2"/><circle cx="57" cy="40" r="6" fill="none" stroke="#222" stroke-width="2"/><path d="M36 50 Q50 64 64 50 Q60 60 50 62 Q40 60 36 50 Z" fill="#ddd"/><path d="M24 96 Q50 56 76 96 Z" fill="#5a4a3a"/>`,
    kapitaen: `<circle cx="50" cy="42" r="18" fill="#f0d0b0"/><path d="M30 30 H70 L66 20 H34 Z" fill="#1a2a5a"/><rect x="28" y="29" width="44" height="5" fill="#111"/><circle cx="50" cy="24" r="3" fill="#e0c040"/><path d="M24 96 Q50 58 76 96 Z" fill="#1a2a5a"/><circle cx="44" cy="80" r="2" fill="#e0c040"/><circle cx="56" cy="80" r="2" fill="#e0c040"/>`,
    saengerin: `<circle cx="50" cy="40" r="18" fill="#f0d0b0"/><path d="M30 40 Q28 14 50 16 Q72 14 70 40 Q66 26 50 26 Q34 26 30 40 Z" fill="#c03020"/><ellipse cx="50" cy="50" rx="4" ry="3" fill="#c02040"/><path d="M24 96 Q50 56 76 96 Z" fill="#c02040"/><path d="M40 62 Q50 70 60 62" stroke="#fff" stroke-width="3" fill="none"/>`,
  }[k];
  return svg(100, 100, `<rect width="100" height="100" rx="10" fill="#f4ead0"/>${P}`);
};
const sitzplan = note(['Lieber Gustav, die Platzkarten sind', 'mir vom Tablett gefallen! Ich weiß nur noch:', '', '• Die Sängerin sitzt an keinem Randtisch.', '• Der Kapitän sitzt an einem Tisch', '   mit gerader Nummer.', '• Die Gräfin sitzt direkt neben der Sängerin.', '• Die Sängerin sitzt direkt neben dem Professor.', '• Der Professor sitzt NICHT neben dem Kapitän.', '', 'Die Tische 1 bis 4 stehen in einer Reihe.', '                         – Mathilde'], { w: 720, size: 27 });
const brettSvg = svg(700, 490, `<rect width="700" height="490" fill="#3a1a0a"/><rect x="14" y="14" width="672" height="462" fill="#5a2a14" stroke="#c9a23a" stroke-width="6"/><text x="350" y="70" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#f0d890">Platzkarten</text>
  ${[0, 1, 2, 3].map((i) => `<rect x="${50 + i * 156}" y="120" width="130" height="200" rx="10" fill="#f4ead0" opacity="0.15" stroke="#f0d890" stroke-dasharray="8 6" stroke-width="3"/><text x="${115 + i * 156}" y="370" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#f0d890">Tisch ${i + 1}</text>`).join('')}
  <text x="350" y="440" font-family="${F.serif}" font-size="24" font-style="italic" text-anchor="middle" fill="#d8c090">(alle Karten liegen durcheinander)</text>`);
const speisekarte = paperBg(620, 820, `<text x="310" y="80" font-family="${F.title}" font-size="44" text-anchor="middle" fill="#5a1a10">Speisekarte</text>
  ${[['Vorspeisen', [['Consommé', 4], ['Gulaschsuppe', 6], ['Pastete', 9]]], ['Hauptgänge', [['Wiener Schnitzel', 18], ['Forelle blau', 21], ['Tafelspitz', 24]]], ['Nachspeisen', [['Strudel', 5], ['Sachertorte', 7], ['Palatschinken', 8]]]].map(([h, items], k) => `<text x="310" y="${170 + k * 220}" font-family="${F.serif}" font-size="32" font-style="italic" text-anchor="middle" fill="#8a3a1a">${h}</text>${items.map(([n, p], i) => `<text x="80" y="${220 + k * 220 + i * 46}" font-family="${F.serif}" font-size="30" fill="${INK}">${esc(n)}</text><text x="540" y="${220 + k * 220 + i * 46}" font-family="${F.serif}" font-size="30" text-anchor="end" fill="${INK}">${p} Kr.</text>`).join('')}`).join('')}`);
const tafel = svg(600, 440, `<rect width="600" height="440" fill="#1a2018"/><rect x="10" y="10" width="580" height="420" fill="none" stroke="#8a6a3a" stroke-width="10"/>
  <text x="300" y="76" font-family="${F.hand}" font-size="44" text-anchor="middle" fill="#f0ece0">Heute empfiehlt der Koch:</text>
  ${text(['Gulaschsuppe', 'Tafelspitz', 'Sachertorte'].map(esc), { x: 300, y: 170, size: 46, font: F.hand, color: '#f0e8c0', anchor: 'middle', lh: 1.5 })}`);
const durchgangszettel = note(['Code für die Durchgangstür:', '', 'Was kostet das Menü,', 'das der Koch heute empfiehlt?'], { w: 520, size: 30, kind: 'white' });

const speisewagen = {
  id: 'c9r2',
  title: 'Der Speisewagen',
  intro: 'Weiße Tischdecken, Silberbesteck, gedimmte Lämpchen. Niemand ist hier. Die Durchgangstür zum nächsten Wagen hat ein Vierkantschloss und ein Tastenfeld.',
  auftrag: 'Die Durchgangstür zum nächsten Wagen braucht einen Vierkantschlüssel und einen Code. Irgendwo hier hat die Kellnerin eine Notiz liegen lassen.',
  outro: 'Kalter Fahrtwind zerrt an dir, als du über die Kupplung balancierst. Dahinter: der dunkle Gepäckwagen.',
  env: TRAIN_ENV({ size: [4.6, 6.0, 2.6], wall: { type: 'wood', base: '#6a3018' }, lights: [{ pos: [0, 2.3, -1], color: '#ffd8a0', intensity: 2.4, dist: 7, shadow: true }, { pos: [0, 2.3, 1.4], color: '#ffd8a0', intensity: 2.0, dist: 6 }] }),
  items: { vierkant: { name: 'Vierkantschlüssel', icon: 'vierkant', desc: 'Ein Schaffner-Vierkant für die Durchgangstüren.' } },
  views: { brett: { title: 'Platzkartenbrett', svg: brettSvg }, sitzplan: { title: 'Zettel der Kellnerin', svg: sitzplan }, speisekarte: { title: 'Speisekarte', svg: speisekarte }, tafel: { title: 'Kreidetafel', svg: tafel }, durchgangszettel: { title: 'Zettel an der Tür', svg: durchgangszettel } },
  locks: {
    platzkarten: { type: 'connect', title: 'Platzkartenbrett – wer sitzt wo?', left: GAESTE.map(([id, label]) => ({ id, label, svg: portrait(id) })),
      right: ['tisch1', 'tisch2', 'tisch3', 'tisch4'].map((id, i) => ({ id, label: `Tisch ${i + 1}` })), code: SITZ, clues: ['sitzplan'],
      solve: [['give', 'vierkant'], ['sound', 'unlock'], ['say', 'Kaum steckt die letzte Karte, klappt unten am Brett ein Fach auf. Darin: der Vierkantschlüssel des Oberkellners.']] },
    tuer: { type: 'keypad', title: 'Durchgangstür', length: 2, code: '37', clues: ['durchgangszettel', 'tafel', 'speisekarte'],
      solve: gateSolve('vierkant_drin', 'Das Tastenfeld piept zweimal – der Koch hätte sich über deinen Appetit gefreut.', 'Die Durchgangstür gleitet auf. Kalter Fahrtwind, dann der nächste Wagen.') },
  },
  objects: [
    gate({ id: 'tuer', name: 'Durchgangstür', prop: 'door', at: { wall: 0, x: 0 }, p: { style: 'wood', deco: 'keypad', color: '#3a1a0a' }, lock: 'tuer', item: 'vierkant', flag: 'vierkant_drin',
      useMsg: 'Der Vierkant dreht das Schloss auf. Jetzt fehlt noch der Code.', needItemMsg: 'Der Code stimmt – aber das Vierkantschloss ist noch zu.', exitMsg: 'Die Durchgangstür gleitet auf. Kalter Fahrtwind, dann der nächste Wagen.',
      pre: [{ if: '!seen:durchgangszettel', do: [['view', 'durchgangszettel']] }] }),
    { prop: 'trainwindow', at: { wall: 1, x: -1.2, y: 1.0 }, p: { w: 1.2, h: 0.8, night: true } },
    { prop: 'trainwindow', at: { wall: 1, x: 1.2, y: 1.0 }, p: { w: 1.2, h: 0.8, night: true } },
    { prop: 'table', at: { wall: 1, x: -1.2, z: 0.5 }, p: { w: 0.8, d: 0.7, h: 0.76, color: '#3a1a0a' } },
    { prop: 'table', at: { wall: 1, x: 1.2, z: 0.5 }, p: { w: 0.8, d: 0.7, h: 0.76, color: '#3a1a0a' } },
    { prop: 'candles', at: { wall: 1, x: -1.2, y: 0.76, z: 0.5 }, p: { n: 1 } },
    { prop: 'flowers', at: { wall: 1, x: 1.2, y: 0.76, z: 0.5 }, p: { vase: true } },
    looker('speisekarte', 'Speisekarte', 'paper', { wall: 1, x: 1.05, y: 0.77, z: 0.55 }, 'speisekarte', { flat: true, w: 0.21, h: 0.28, svg: speisekarte }),
    { id: 'brett', name: 'Platzkartenbrett', prop: 'panel', at: { wall: 3, x: 0, y: 1.0 }, p: { w: 1.0, h: 0.7, art: 'brett', frame: 'wood' }, rules: [{ if: '!ok:platzkarten', do: [['lock', 'platzkarten']] }, { do: [['say', 'Alle Gäste haben ihren Platz.']] }] },
    pickup('tablett', 'Zettel auf dem Beistelltisch', 'paper', { wall: 3, x: 1.4, y: 0.8, z: 0.5 }, 'sitzplan_item', 'Ein Zettel der Kellnerin liegt auf dem Beistelltisch.', { flat: true, w: 0.3, h: 0.24, svg: sitzplan }),
    { prop: 'sidetable', at: { wall: 3, x: 1.4, z: 0.25 }, p: { color: '#4a2412' } },
    { prop: 'candles', at: { wall: 3, x: 1.25, y: 0.8, z: 0.4 }, p: { n: 1 } },
    { id: 'tafel', name: 'Kreidetafel', prop: 'panel', at: { wall: 2, x: -1.0, y: 0.9 }, p: { w: 0.8, h: 0.59, art: 'tafel', frame: 'wood' }, rules: [{ do: [['view', 'tafel']] }] },
    { prop: 'bar', at: { wall: 2, x: 0.8, z: 0.2 }, p: { w: 1.6 } },
    { prop: 'bottles', at: { wall: 2, x: 0.8, y: 1.3, z: 0.05 } },
  ],
  hints: [
    hint('has:sitzplan_item', 'Die Platzkarten der Gäste sind durcheinander.', 'Auf dem Beistelltisch liegt ein Zettel.', 'Nimm den Zettel vom Beistelltisch.'),
    hint('ok:platzkarten', 'Beginne mit dem Kapitän und der Sängerin.', 'Die Sängerin sitzt an Tisch 2 oder 3, der Kapitän an 2 oder 4. Probiere die Fälle durch.', 'Professor 1, Sängerin 2, Gräfin 3, Kapitän 4.'),
    hint('seen:tafel', 'Die Tür will den Preis eines Menüs.', 'Welches Menü? An der Wand hängt eine Kreidetafel.', 'Klicke auf die Kreidetafel.'),
    hint('ok:tuer', 'Suche die Preise in der Speisekarte auf dem Tisch.', 'Gulaschsuppe + Tafelspitz + Sachertorte.', '6 + 24 + 7 = 37. Tippe 37 an der Durchgangstür ein.'),
    hint('vierkant_drin', 'Der Vierkantschlüssel gehört in die Durchgangstür.', 'Benutze ihn an der Tür.', 'Wähle den Vierkant und klicke auf die Tür.'),
  ],
  solution: [['click', 'tablett'], ['inspect', 'sitzplan_item'], ['click', 'brett'], ['code', 'platzkarten', SITZ], ['click', 'tafel'], ['click', 'speisekarte'], ['use', 'vierkant', 'tuer'], ['click', 'tuer'], ['click', 'tuer'], ['code', 'tuer', '37']],
};
speisewagen.items.sitzplan_item = { name: 'Zettel der Kellnerin', icon: 'sitzplan_item', desc: 'Eine Notiz an Gustav.', view: 'sitzplan' };
addIcons({ sitzplan_item: ico.note('#fff8e8') });

// ===========================================================================
// Raum 3: Der Gepäckwagen
// ===========================================================================
const STAEDTE = {
  rom: ['Rom', '#c86a2a', (c) => `<path d="M14 80 V40 Q50 14 86 40 V80 Z" fill="${c}"/>${[0, 1, 2, 3].map((i) => `<path d="M${22 + i * 16} 78 V58 Q${28 + i * 16} 50 ${34 + i * 16} 58 V78 Z" fill="#2a1a10"/>`).join('')}${[0, 1, 2, 3, 4].map((i) => `<rect x="${20 + i * 13}" y="38" width="7" height="8" fill="#2a1a10"/>`).join('')}`],
  paris: ['Paris', '#2a4a9a', (c) => `<path d="M50 8 L56 40 L72 90 H60 Q50 66 40 90 H28 L44 40 Z" fill="none" stroke="${c}" stroke-width="5"/><path d="M40 52 H60 M36 66 H64" stroke="${c}" stroke-width="4"/>`],
  wien: ['Wien', '#a02a2a', (c) => `<circle cx="50" cy="44" r="32" fill="none" stroke="${c}" stroke-width="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M50 44 L${50 + Math.cos(i * Math.PI / 4) * 32} ${44 + Math.sin(i * Math.PI / 4) * 32}" stroke="${c}" stroke-width="2.5"/>`).join('')}<path d="M36 90 L50 44 L64 90" stroke="${c}" stroke-width="5" fill="none"/>`],
  london: ['London', '#2a6a3a', (c) => `<rect x="38" y="24" width="24" height="68" fill="${c}"/><path d="M38 24 L50 6 L62 24 Z" fill="${c}"/><circle cx="50" cy="36" r="8" fill="#f4ecd8"/>`],
  venedig: ['Venedig', '#1a7a8a', (c) => `<path d="M10 66 Q50 82 90 60 L84 56 Q50 70 18 60 Z" fill="${c}"/><path d="M84 56 L92 40 M18 60 L10 48" stroke="${c}" stroke-width="4"/><path d="M50 66 V26" stroke="#2a1a10" stroke-width="3"/>`],
  berlin: ['Berlin', '#6a5a2a', (c) => `<rect x="14" y="30" width="72" height="10" fill="${c}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${16 + i * 13}" y="40" width="6" height="48" fill="${c}"/>`).join('')}<path d="M40 30 L50 14 L60 30 Z" fill="${c}"/>`],
};
const REISE = ['rom', 'paris', 'wien', 'london'];
const stadtSym = (k) => ({ id: k, label: STAEDTE[k][0], svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#f4ecd8"/>${STAEDTE[k][2](STAEDTE[k][1])}`) });
// Aufkleber werden in Reisereihenfolge geklebt – jeder neue überdeckt teilweise die alten.
const KLEBER = { rom: [250, 150, -8], paris: [380, 210, 10], wien: [250, 300, 6], london: [400, 360, -12] };
const kofferseite = svg(800, 640, `<rect width="800" height="640" fill="#4a2a14"/><rect x="40" y="40" width="720" height="560" rx="20" fill="#6a3a1a" stroke="#2a1408" stroke-width="8"/><path d="M40 320 H760" stroke="#2a1408" stroke-width="6"/>${[140, 660].map((x) => `<rect x="${x - 20}" y="40" width="40" height="560" fill="#3a2010"/>`).join('')}
  ${REISE.map((k) => {
    const [x, y, r] = KLEBER[k];
    const [name, col, draw] = STAEDTE[k];
    return `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-110" y="-100" width="220" height="200" rx="18" fill="#f4ecd8" stroke="${col}" stroke-width="8"/><g transform="translate(-60 -95) scale(1.2)">${draw(col)}</g><text x="0" y="82" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${col}">${name}</text></g>`;
  }).join('')}`);
const kofferschild = note(['Mein Schrankkoffer öffnet sich mit', 'den Städten meiner Reise –', 'in der Reihenfolge, in der ich dort war.', '', 'Aus jeder Stadt kam ein neuer', 'Aufkleber dazu. Immer obendrauf.', '                     – E. V.'], { w: 640, size: 28, kind: 'white' });

const gepaeckwagen = {
  id: 'c9r3',
  title: 'Der Gepäckwagen',
  intro: 'Kisten, Koffer, Postsäcke bis unter die Decke. Und ein großer Hund, der vor einem Schrankkoffer liegt und dich misstrauisch ansieht. Die Schiebetür nach vorn ist mit einer Kette gesichert.',
  auftrag: 'Die Schiebetür nach vorn ist mit einer Kette gesichert. Im Schrankkoffer steckt vielleicht, was du brauchst – aber zuerst muss der Hund Platz machen.',
  outro: 'Hinter dem Gepäckwagen beginnt der Schlafwagen. Hinter jeder Abteiltür könnte jemand schlafen – oder auch nicht.',
  env: TRAIN_ENV({ size: [4.6, 6.0, 2.8], wall: { type: 'planks', base: '#5a4430' }, floor: { type: 'planks', base: '#4a3a28' }, ceiling: { type: 'beams', base: '#3a2a1a' }, ambient: 0.16, lights: [{ pos: [0, 2.4, 0], color: '#ffd090', intensity: 2.4, dist: 7, shadow: true }] }),
  items: { wurst: { name: 'Wurst', icon: 'wurst', desc: 'Eine dicke Wurst aus einem Proviantkorb.' }, bolzenschneider: { name: 'Bolzenschneider', icon: 'bolzenschneider', desc: 'Schneidet jede Kette.' } },
  views: { kofferseite: { title: 'Aufkleber auf dem Schrankkoffer', svg: kofferseite }, kofferschild: { title: 'Schild am Schrankkoffer', svg: kofferschild } },
  locks: {
    schrankkoffer: { type: 'dial', title: 'Schrankkoffer – Städteschloss', wheels: 4, alphabet: Object.keys(STAEDTE).map(stadtSym), code: REISE, clues: ['kofferschild', 'kofferseite'],
      solve: [['give', 'bolzenschneider'], ['sound', 'unlock'], ['say', 'Der Schrankkoffer schwingt auf. Zwischen Reisekleidern hängt – warum auch immer – ein Bolzenschneider.']] },
  },
  objects: [
    { id: 'schiebetuer', name: 'Schiebetür mit Kette', prop: 'door', at: { wall: 0, x: 0.4 }, p: { style: 'metal', w: 1.3, color: '#5a5048', open: 'raus' }, rules: [
      { use: 'bolzenschneider', do: [['take', 'bolzenschneider'], ...EXIT_FX('Knack! Die Kette fällt rasselnd zu Boden. Du stemmst die Schiebetür auf.', 'mech')] },
      { do: [['say', 'Eine schwere Kette mit Vorhängeschloss hält die Schiebetür zu.']] },
    ] },
    { prop: 'crate', at: { wall: 0, x: -1.5, z: 0.4 }, p: { s: 0.7 } },
    { prop: 'crate', at: { wall: 0, x: -1.5, y: 0.7, z: 0.4 }, p: { s: 0.5 } },
    { id: 'schrankkoffer', name: 'Schrankkoffer', prop: 'suitcase', at: { wall: 1, x: 0.4, z: 0.3 }, p: { w: 0.9, h: 1.3, d: 0.5, color: '#6a3a1a', stand: true, open: 'ok:schrankkoffer', sticker: '#f4ecd8' }, rules: [
      { if: '!hund_weg', do: [['say', 'Grrrr … Der Hund liegt direkt vor dem Schrankkoffer und fletscht die Zähne. Lieber nicht.']] },
      { if: '!seen:kofferseite', do: [['view', 'kofferseite']] },
      { if: '!ok:schrankkoffer', do: [['view', 'kofferschild'], ['lock', 'schrankkoffer']] },
      { do: [['say', 'Nur noch Reisekleider.']] },
    ] },
    { id: 'hund', name: 'Großer Hund', prop: 'dog', at: { wall: 1, x: 0.4, z: 1.0 }, show: '!hund_weg', p: { color: '#8a6a3a', lying: true, s: 1.5 }, rules: [
      { use: 'wurst', do: [['take', 'wurst'], ['set', 'hund_weg'], ['sound', 'chime'], ['say', 'Der Hund schnappt sich die Wurst, wedelt mit dem Schwanz und trottet zufrieden in eine Ecke. Der Weg zum Schrankkoffer ist frei.']] },
      { do: [['say', 'Der Hund knurrt leise. Er schnüffelt aber auffällig in Richtung der Körbe.']] },
    ] },
    { prop: 'dog', at: { wall: 3, x: 1.5, z: 0.5 }, show: 'hund_weg', p: { color: '#8a6a3a', lying: true, s: 1.5 } },
    search('korb', 'Proviantkorb', 'basket', { wall: 3, x: -0.6, y: 0.5, z: 0.3 }, 'wurst', 'Unter einem karierten Tuch: Brot, Käse – und eine dicke Wurst.', 'Brot und Käse. Nichts, was du brauchst.'),
    { prop: 'crate', at: { wall: 3, x: -0.6, z: 0.3 }, p: { s: 0.5 } },
    { prop: 'sack', at: { wall: 3, x: 0.5, z: 0.3 }, p: { s: 0.5, color: '#8a7a5a' } },
    { prop: 'sack', at: { wall: 3, x: 0.9, z: 0.4 }, p: { s: 0.42, color: '#7a6a4a' } },
    { prop: 'suitcase', at: { wall: 2, x: -1.2, z: 0.2 }, p: { w: 0.7, h: 0.45, d: 0.25, color: '#2a3a5a' } },
    { prop: 'suitcase', at: { wall: 2, x: -1.2, y: 0.25, z: 0.2 }, p: { w: 0.6, h: 0.4, d: 0.22, color: '#7a2a1a' } },
    { prop: 'crate', at: { wall: 2, x: 0.6, z: 0.4 }, p: { s: 0.8 } },
    { prop: 'barrels', at: { wall: 2, x: 1.6, z: 0.3 } },
  ],
  hints: [
    hint('hund_weg', 'Der Hund bewacht den Schrankkoffer. Vielleicht hat er einfach Hunger.', 'Irgendwo hier ist Proviant.', 'Nimm die Wurst aus dem Proviantkorb und gib sie dem Hund.'),
    hint('ok:schrankkoffer', 'Das Schild am Koffer erklärt das Schloss.', 'Jeder neue Aufkleber wurde über die alten geklebt. Welcher liegt ganz unten?', 'Rom – Paris – Wien – London.'),
    hint('raus', 'Mit dem Bolzenschneider kommst du durch die Kette.', 'Benutze ihn an der Schiebetür.', 'Wähle den Bolzenschneider und klicke auf die Schiebetür.'),
  ],
  solution: [['click', 'korb'], ['use', 'wurst', 'hund'], ['click', 'schrankkoffer'], ['click', 'schrankkoffer'], ['code', 'schrankkoffer', REISE], ['use', 'bolzenschneider', 'schiebetuer']],
};

// ===========================================================================
// Raum 4: Der Schlafwagen
// ===========================================================================
const STATIONEN = [['Wien Westbahnhof', '22:40'], ['St. Pölten', '23:25'], ['Feldberg', '0:50'], ['Lindenau', '2:10'], ['Kressbach', '2:55'], ['Villach', '4:20'], ['Venedig S. Lucia', '7:35']];
const kursbuch = paperBg(700, 720, `<text x="350" y="76" font-family="${F.title}" font-size="38" text-anchor="middle" fill="#5a1a10">Fahrplan D 317</text>
  ${row(80, 140, ['Bahnhof', 'Ankunft'], [380, 200], { bold: true, size: 30, font: F.serif })}
  ${STATIONEN.map((r, i) => row(80, 200 + i * 66, r, [380, 200], { size: 30, font: F.serif })).join('')}`);
const dienstbuch = note(['Dienstbuch – Schaffner Brandl', '', 'Feldberg     an 0:50   pünktlich', 'Lindenau     an 2:30   Signalstörung!', '', 'Ab jetzt halten wir die Verspätung', 'leider bis zum Ziel.'], { w: 640, size: 28 });
const uhrzettel = note(['Die Tür zum Salonwagen', 'öffnet die Zeituhr', 'erst zur Ankunft am', 'nächsten Halt.'], { w: 460, size: 30, kind: 'white' });
const ABTEILE = ['1', '2', '3', '4', '5', '6', '7', '8'];
const BELEGT = ['1', '3', '4', '6', '8'];
const LICHT_CODE = ABTEILE.map((a) => (BELEGT.includes(a) ? '1' : '0')).join('');
const reiseliste = paperBg(660, 760, `<text x="330" y="70" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#5a1a10">Schlafwagen – Belegung</text>
  ${[['1', 'Hr. Novak', ''], ['2', 'Fr. Lenz', 'x'], ['3', 'Fam. Huber', ''], ['4', 'Hr. Ricci', ''], ['5', 'Fr. Sato', 'x'], ['6', '— frei —', '+'], ['7', 'Hr. Weber', 'x'], ['8', 'Fr. Olsen', '']].map(([n, name, mark], i) => {
    const y = 150 + i * 70;
    let extra = '';
    if (mark === 'x') extra = `<path d="M160 ${y - 10} H520" stroke="#a01a1a" stroke-width="4"/><text x="540" y="${y}" font-family="${F.hand}" font-size="26" fill="#a01a1a">storniert</text>`;
    if (mark === '+') extra = `<text x="400" y="${y + 4}" font-family="${F.hand}" font-size="28" fill="#1a3a8a" transform="rotate(-4 400 ${y})">Hr. Kaplan, zugestiegen!</text>`;
    return `<text x="70" y="${y}" font-family="${F.serif}" font-size="30" fill="${INK}">Abteil ${n}</text><text x="230" y="${y}" font-family="${F.serif}" font-size="30" fill="${INK}">${esc(name)}</text>${extra}`;
  }).join('')}`);
const rufzettel = note(['Nachtdienst:', 'Nur in belegten Abteilen', 'die Nachtlämpchen einschalten!'], { w: 520, size: 30, kind: 'white' });

const schlafwagen = {
  id: 'c9r4',
  title: 'Der Schlafwagen',
  intro: 'Der Gang des Schlafwagens, nur von Notlämpchen erhellt. Am Ende: das Dienstabteil des Schaffners – leer. Die Tür zum Salonwagen hat eine merkwürdige Zeituhr.',
  auftrag: 'Die Tür zum Salonwagen hat eine Zeituhr und ein Schloss für den Schaffnerschlüssel. Schau dich im leeren Dienstabteil des Schaffners um.',
  outro: 'Im Salonwagen riecht es nach Zigarren und Cognac. Auf dem Sekretär liegt ein Telegramm, das nichts Gutes verheißt.',
  env: TRAIN_ENV({ size: [4.4, 5.6, 2.5], wall: { type: 'wood', base: '#4a2a18' }, floor: { type: 'parquet', base: '#3a1a10' }, ambient: 0.14, lights: [{ pos: [0, 2.2, 0], color: '#ffc890', intensity: 2.0, dist: 7, shadow: true }, { pos: [0, 2.2, 0], color: '#ffe0b0', intensity: 1.6, dist: 6, when: 'ok:lichter' }] }),
  items: { schaffnerschluessel: { name: 'Schaffnerschlüssel', icon: 'schaffnerschluessel', desc: 'Ein Dienstschlüssel an einer Kette.' } },
  views: { kursbuch: { title: 'Fahrplan', svg: kursbuch }, dienstbuch: { title: 'Dienstbuch', svg: dienstbuch }, uhrzettel: { title: 'Schild an der Tür', svg: uhrzettel }, reiseliste: { title: 'Belegungsliste', svg: reiseliste }, rufzettel: { title: 'Notiz am Schaltbrett', svg: rufzettel } },
  locks: {
    lichter: { type: 'switches', title: 'Schaltbrett – Nachtlämpchen der Abteile', rows: 2, cols: 4, look: 'tile', cells: ABTEILE.map((a) => 'Abteil ' + a), code: LICHT_CODE, clues: ['rufzettel', 'reiseliste'],
      hint: 'Ein Klick schaltet ein Lämpchen an oder aus.',
      solve: [['give', 'schaffnerschluessel'], ['sound', 'unlock'], ['say', 'Die Lämpchen glimmen auf. Klick – unter dem Schaltbrett springt ein Schlüsselkästchen auf. Darin hängt der Schaffnerschlüssel.']] },
    zeituhr: { type: 'clock', title: 'Zeituhr der Salontür', wheels: 2,
      alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']],
      code: ['3', '15'], clues: ['uhrzettel', 'kursbuch', 'dienstbuch'],
      solve: gateSolve('schaffner_drin', 'Die Zeituhr rastet mit einem satten Klacken ein – Ankunft Kressbach, mit Verspätung.', 'Die Tür zum Salonwagen öffnet sich. Dahinter: Plüsch, Kristall und Zigarrenduft.') },
  },
  objects: [
    gate({ id: 'salontuer', name: 'Tür zum Salonwagen', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'wood', deco: 'clock', color: '#3a1a0a' }, lock: 'zeituhr', item: 'schaffnerschluessel', flag: 'schaffner_drin',
      useMsg: 'Der Schaffnerschlüssel dreht das Schloss. Jetzt muss nur noch die Zeituhr stimmen.', needItemMsg: 'Die Zeituhr ist zufrieden, doch die Tür ist zusätzlich abgeschlossen.', exitMsg: 'Die Tür zum Salonwagen öffnet sich. Dahinter: Plüsch, Kristall und Zigarrenduft.',
      pre: [{ if: '!seen:uhrzettel', do: [['view', 'uhrzettel']] }] }),
    looker('kursbuch', 'Fahrplan', 'paper', { wall: 0, x: -0.9, y: 1.2, z: 0.02 }, 'kursbuch', { w: 0.46, h: 0.47, svg: kursbuch }),
    { prop: 'trainwindow', at: { wall: 1, x: -0.6, y: 1.0 }, p: { w: 1.4, h: 0.8, night: true } },
    { prop: 'trainwindow', at: { wall: 1, x: 1.3, y: 1.0 }, p: { w: 0.9, h: 0.8, night: true } },
    { prop: 'stanchion', at: { wall: 1, x: 0.4, z: 0.3 } },
    { prop: 'door', at: { wall: 3, x: -1.2 }, p: { style: 'wood', color: '#5a2a14', w: 0.8 } },
    { prop: 'door', at: { wall: 3, x: 0.2 }, p: { style: 'wood', color: '#5a2a14', w: 0.8 } },
    { prop: 'sign', at: { wall: 3, x: -1.2, y: 2.1 }, p: { w: 0.3, h: 0.14, svg: svg(300, 140, `<rect width="300" height="140" fill="#c9a23a"/><text x="150" y="105" font-family="${F.serif}" font-size="90" text-anchor="middle" fill="#2a1a08">7</text>`) } },
    { prop: 'sign', at: { wall: 3, x: 0.2, y: 2.1 }, p: { w: 0.3, h: 0.14, svg: svg(300, 140, `<rect width="300" height="140" fill="#c9a23a"/><text x="150" y="105" font-family="${F.serif}" font-size="90" text-anchor="middle" fill="#2a1a08">8</text>`) } },
    { id: 'schaltbrett', name: 'Schaltbrett', prop: 'fusebox', at: { wall: 3, x: 1.4, y: 1.0 }, rules: [{ if: '!seen:rufzettel', do: [['view', 'rufzettel']] }, { if: '!ok:lichter', do: [['lock', 'lichter']] }, { do: [['say', 'Alle belegten Abteile haben Licht.']] }] },
    { prop: 'desk', at: { wall: 2, x: 0.6, z: 0.05 }, p: { w: 1.2, d: 0.55, color: '#3a1a0a' } },
    { id: 'dienstbuch', name: 'Dienstbuch', prop: 'book', at: { wall: 2, x: 0.4, y: 0.78, z: 0.3 }, p: { color: '#1a2a4a' }, rules: [{ do: [['view', 'dienstbuch']] }] },
    { id: 'klemmbrett', name: 'Klemmbrett', prop: 'paper', at: { wall: 2, x: -1.2, y: 1.2, z: 0.02 }, p: { w: 0.34, h: 0.4, svg: reiseliste }, rules: [{ do: [['view', 'reiseliste']] }] },
    { prop: 'chair', at: { wall: 2, x: 0.9, z: 0.7 } },
    { prop: 'tubelight', at: { ceiling: true, x: 0, z: 0 } },
  ],
  hints: [
    hint('seen:rufzettel', 'Am Schaltbrett hängt eine Notiz.', 'Sie verrät, welche Abteile Licht bekommen.', 'Klicke auf das Schaltbrett.'),
    hint('ok:lichter', 'Wer ist im Wagen? Das Klemmbrett weiß es.', 'Stornierte Abteile sind leer – aber in Abteil 6 ist jemand zugestiegen.', 'Schalte die Lämpchen in Abteil 1, 3, 4, 6 und 8 ein – die anderen bleiben aus.'),
    hint('seen:dienstbuch', 'Die Zeituhr will die Ankunft am nächsten Halt.', 'Welcher Halt war der letzte? Das Dienstbuch des Schaffners liegt auf dem Tisch.', 'Klicke auf das Dienstbuch.'),
    hint('ok:zeituhr', 'Nach Lindenau kommt laut Fahrplan Kressbach um 2:55.', 'Aber der Zug ist verspätet: Lindenau 2:30 statt 2:10.', '2:55 + 20 Minuten = 3:15. Stelle die Zeituhr auf 3:15.'),
    hint('schaffner_drin', 'Der Schaffnerschlüssel gehört in die Salontür.', 'Benutze ihn an der Tür.', 'Wähle den Schaffnerschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'schaltbrett'], ['click', 'klemmbrett'], ['click', 'schaltbrett'], ['code', 'lichter', LICHT_CODE], ['click', 'kursbuch'], ['click', 'dienstbuch'], ['use', 'schaffnerschluessel', 'salontuer'], ['click', 'salontuer'], ['click', 'salontuer'], ['code', 'zeituhr', ['3', '15']]],
};

// ===========================================================================
// Raum 5: Der Salonwagen
// ===========================================================================
const LAMPEN = { rot: ['Rot', '#d02a2a'], gruen: ['Grün', '#2aa04a'], gelb: ['Gelb', '#f0c020'], weiss: ['Weiß', '#f4f0e8'] };
const SIGNALE = [['HALT', 'rot', 'rot'], ['GEFAHR', 'rot', 'gelb'], ['LANGSAM', 'gelb', 'weiss'], ['STRECKE FREI', 'gruen', 'gruen'], ['VERSTANDEN', 'gruen', 'weiss'], ['HILFE', 'weiss', 'rot']];
const SIGNAL_CODE = ['gruen', 'weiss', 'gelb', 'weiss'];
const lampe = (k, x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="${LAMPEN[k][1]}" stroke="#222" stroke-width="3"/>`;
const signalbuch = paperBg(720, 700, `<text x="360" y="70" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#5a1a10">Signalbuch – Handlampe</text>
  <text x="360" y="112" font-family="${F.serif}" font-size="24" font-style="italic" text-anchor="middle" fill="${INK}">Jedes Wort: zwei Lichter, von links nach rechts.</text>
  ${SIGNALE.map(([w, a, b], i) => `<text x="80" y="${190 + i * 84}" font-family="${F.serif}" font-size="32" fill="${INK}">${w}</text>${lampe(a, 520, 180 + i * 84)}${lampe(b, 580, 180 + i * 84)}`).join('')}`);
const telegramm = svg(760, 440, `<rect width="760" height="440" fill="#f0e4c0"/><rect x="0" y="0" width="760" height="70" fill="#c8a050"/><text x="380" y="48" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#2a1a08">TELEGRAMM – VON DER LOK</text>
  ${text(['HABE BREMSE NICHT MEHR IM GRIFF STOP', 'GEBT MIR MIT DER SIGNALLAMPE ZUERST', 'VERSTANDEN – DANN LANGSAM STOP', 'ERST DANN OEFFNE ICH DEN TENDER STOP'].map(esc), { x: 40, y: 130, size: 28, font: F.mono, color: INK, lh: 1.6 })}`);
const caesar = (s, k) => s.replace(/[A-Z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + k + 26) % 26) + 65));
const GEHEIM = 'DIAMANT';
const geheimzettel = note(['Für die Kassette:', '', `      ${caesar(GEHEIM, 3)}`, '', '(Du weißt ja, wie man es liest.)'], { w: 520, size: 34, color: '#1a2a6a' });
const detektivnotiz = note(['Notizen – Inspektor Varga', '', 'Der Dieb verschlüsselt alles auf', 'die alte Art: Jeder Buchstabe', 'wird um DREI Stellen im Alphabet', 'nach hinten geschoben.', '', 'A → D,  B → E,  C → F …'], { w: 620, size: 28 });

const salon = {
  id: 'c9r5',
  title: 'Der Salonwagen',
  intro: 'Plüschsessel, ein Kristalllüster, ein halb ausgetrunkener Cognac. Auf dem Sekretär: ein Telegramm von der Lok. Etwas stimmt nicht mit diesem Zug.',
  auftrag: 'Die Tür zum Tender ist verriegelt und abgeschlossen. Das Telegramm auf dem Sekretär verrät, was der Lokführer von dir braucht.',
  outro: 'Du kletterst über die Kohlen des Tenders nach vorn. Im Führerstand ist der Lokführer zusammengesackt – bewusstlos. Jetzt liegt alles bei dir.',
  env: TRAIN_ENV({ size: [4.6, 5.8, 2.7], wall: { type: 'wallpaper', base: '#3a1a2a', accent: '#a08060' }, floor: { type: 'parquet', base: '#3a1a10' }, ambient: 0.18, lights: [{ pos: [0, 2.4, 0], color: '#ffe0b0', intensity: 3.0, dist: 8, shadow: true }] }),
  items: { geheimzettel: { name: 'Verschlüsselter Zettel', icon: 'geheimzettel', desc: 'Ein Zettel mit seltsamen Buchstaben.', view: 'geheimzettel' }, tenderschluessel: { name: 'Tenderschlüssel', icon: 'tenderschluessel', desc: 'Ein schwerer schwarzer Schlüssel. Anhänger: „Tender“.' } },
  views: { signalbuch: { title: 'Signalbuch', svg: signalbuch }, telegramm: { title: 'Telegramm', svg: telegramm }, geheimzettel: { title: 'Verschlüsselter Zettel', svg: geheimzettel }, detektivnotiz: { title: 'Notizbuch des Inspektors', svg: detektivnotiz } },
  locks: {
    kassette: { type: 'text', title: 'Schmuckkassette', length: 7, code: GEHEIM, clues: ['geheimzettel', 'detektivnotiz'],
      solve: [['give', 'tenderschluessel'], ['sound', 'unlock'], ['say', 'Die Kassette springt auf. Darin funkelt ein riesiger Diamant – und daneben liegt ein schwerer Schlüssel mit der Aufschrift „Tender“.']] },
    signal: { type: 'sequence', mode: 'buttons', title: 'Signallampe am Fenster', length: 4,
      buttons: Object.entries(LAMPEN).map(([id, [label, color]]) => ({ id, label, color })), code: SIGNAL_CODE, clues: ['telegramm', 'signalbuch'],
      solve: gateSolve('tender_drin', 'Von der Lok blinkt es zurück: Grün, Grün.', 'Vorn wird der Riegel gelöst – du kletterst hinüber in den Tender und weiter zur Lok.', 'mech') },
  },
  objects: [
    gate({ id: 'tendertuer', name: 'Tür zum Tender', prop: 'door', at: { wall: 0, x: 1.0 }, p: { style: 'wood', color: '#2a1a10' }, lock: 'signal', item: 'tenderschluessel', flag: 'tender_drin',
      useMsg: 'Der Schlüssel dreht sich – doch vorn ist noch ein Riegel vorgeschoben. Der Lokführer wartet auf ein Signal.', needItemMsg: 'Der Lokführer hat den Riegel gelöst – aber die Tür ist abgeschlossen.', exitMsg: 'Vorn wird der Riegel gelöst – du kletterst hinüber in den Tender und weiter zur Lok.', sound: 'mech' }),
    { id: 'signallampe', name: 'Signallampe', prop: 'lantern', at: { wall: 1, x: 1.6, y: 0.95, z: 0.2 }, rules: [{ if: '!ok:signal', do: [['lock', 'signal']] }, { do: [['say', 'Die Lok hat geantwortet.']] }] },
    { prop: 'trainwindow', at: { wall: 1, x: 0.2, y: 1.0 }, p: { w: 1.8, h: 0.9, night: true } },
    { prop: 'armchair', at: { wall: 1, x: -1.2, z: 0.4 }, p: { color: '#6a1a2a' } },
    { prop: 'sidetable', at: { wall: 1, x: -0.4, z: 0.3 } },
    pickup('cognac', 'Notizbuch', 'book', { wall: 1, x: -0.4, y: 0.6, z: 0.3 }, 'detektivnotiz_item', 'Ein Notizbuch, liegengelassen von einem Inspektor Varga.', { color: '#3a2a1a' }),
    { prop: 'desk', at: { wall: 2, x: 0, z: 0.05 }, p: { w: 1.3, d: 0.6, color: '#3a1a0a' } },
    looker('telegramm', 'Telegramm', 'paper', { wall: 2, x: -0.3, y: 0.79, z: 0.3 }, 'telegramm', { flat: true, w: 0.34, h: 0.2, svg: telegramm }),
    locked('kassette', 'Schmuckkassette', 'casket', { wall: 2, x: 0.35, y: 0.77, z: 0.3 }, 'kassette', 'Der Diamant bleibt besser, wo er ist.', { color: '#2a1a3a', gem: true }),
    { prop: 'desklamp', at: { wall: 2, x: -0.5, y: 0.77, z: 0.15 } },
    { prop: 'bookshelf', at: { wall: 3, x: 0.6, z: 0.05 }, p: { w: 1.2, h: 1.9 } },
    search('buch', 'Kursbuch im Regal', 'book', { wall: 3, x: 0.6, y: 1.0, z: 0.3 }, 'geheimzettel', 'Zwischen den Seiten des Kursbuchs steckt ein Zettel mit seltsamen Buchstaben.', 'Nur Fahrpläne.', { color: '#8a1a1a', stand: true }),
    { id: 'signalbuch', name: 'Signalbuch', prop: 'book', at: { wall: 3, x: -1.2, y: 0.78, z: 0.35 }, p: { color: '#2a4a2a' }, rules: [{ do: [['view', 'signalbuch']] }] },
    { prop: 'sidetable', at: { wall: 3, x: -1.2, z: 0.3 } },
    { prop: 'gramophone', at: { wall: 0, x: -1.2, y: 0, z: 0.3 } },
  ],
  hints: [
    hint('seen:telegramm', 'Auf dem Sekretär liegt ein Telegramm.', 'Der Lokführer wartet auf ein Lampensignal.', 'Klicke auf das Telegramm.'),
    hint('ok:signal', 'Wie signalisiert man VERSTANDEN und LANGSAM?', 'Das Signalbuch liegt auf dem Beistelltisch.', 'Grün, Weiß – Gelb, Weiß. Eingeben an der Signallampe.'),
    hint('has:geheimzettel|ok:kassette', 'Die Kassette will ein Wort. Vielleicht hat jemand es versteckt.', 'Schau ins Bücherregal.', 'Klicke auf das Kursbuch im Regal – darin steckt ein Zettel.'),
    hint('ok:kassette', 'Der Zettel ist verschlüsselt. Ein Inspektor hat herausgefunden, wie.', 'Sein Notizbuch liegt beim Sessel. Schiebe jeden Buchstaben um drei Stellen zurück.', 'GLDPDQW → DIAMANT. Gib DIAMANT an der Schmuckkassette ein.'),
    hint('tender_drin', 'Der Tenderschlüssel gehört in die Tür.', 'Benutze ihn an der Tür zum Tender.', 'Wähle den Tenderschlüssel und klicke auf die Tür.'),
  ],
  solution: [['click', 'telegramm'], ['click', 'signalbuch'], ['click', 'signallampe'], ['code', 'signal', SIGNAL_CODE], ['click', 'buch'], ['click', 'cognac'], ['inspect', 'detektivnotiz_item'], ['inspect', 'geheimzettel'], ['click', 'kassette'], ['code', 'kassette', GEHEIM], ['use', 'tenderschluessel', 'tendertuer']],
};
salon.items.detektivnotiz_item = { name: 'Notizbuch des Inspektors', icon: 'detektivnotiz_item', desc: 'Notizen über einen Juwelendieb.', view: 'detektivnotiz' };
addIcons({ detektivnotiz_item: ico.book('#3a2a1a', 'V') });

// ===========================================================================
// Raum 6: Die Lokomotive
// ===========================================================================
const TEMPO = 95;
const tacho = svg(400, 400, (() => {
  let g = `<circle cx="200" cy="200" r="190" fill="#f0e8d0" stroke="#3a2a1a" stroke-width="14"/>`;
  for (let v = 0; v <= 140; v += 10) {
    const a = (-225 + (v / 140) * 270) * (Math.PI / 180);
    const big = v % 20 === 0;
    g += `<path d="M${200 + Math.cos(a) * 170} ${200 + Math.sin(a) * 170} L${200 + Math.cos(a) * (big ? 145 : 158)} ${200 + Math.sin(a) * (big ? 145 : 158)}" stroke="#222" stroke-width="${big ? 5 : 2}"/>`;
    if (big) g += `<text x="${200 + Math.cos(a) * 118}" y="${210 + Math.sin(a) * 118}" font-family="${F.serif}" font-size="26" text-anchor="middle" fill="#222">${v}</text>`;
  }
  const a = (-225 + (TEMPO / 140) * 270) * (Math.PI / 180);
  g += `<path d="M200 200 L${200 + Math.cos(a) * 150} ${200 + Math.sin(a) * 150}" stroke="#c01a1a" stroke-width="8" stroke-linecap="round"/><circle cx="200" cy="200" r="16" fill="#222"/><text x="200" y="300" font-family="${F.sans}" font-size="24" text-anchor="middle" fill="#555">km/h</text>`;
  return g;
})());
const NOTFALL = [['bis 40 km/h', '2', '1', '0'], ['40 – 80 km/h', '1', '3', '1'], ['über 80 km/h', '0', '4', '2']];
const handbuch = paperBg(800, 560, `<text x="400" y="70" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#5a1a10">Notfallhandbuch – Bremsung</text>
  ${text(['Je nach Geschwindigkeit einstellen:'].map(esc), { x: 400, y: 120, size: 26, font: F.serif, color: INK, anchor: 'middle' })}
  ${row(60, 190, ['Tempo', 'Regler', 'Bremse', 'Sand'], [260, 160, 160, 120], { bold: true, size: 28, font: F.serif })}
  <path d="M50 210 H750" stroke="#8a6a3a" stroke-width="2"/>
  ${NOTFALL.map((r, i) => row(60, 260 + i * 70, r, [290, 160, 160, 120], { size: 28, font: F.serif })).join('')}
  ${text(['Danach den Bremshebel einsetzen und ziehen.'].map(esc), { x: 400, y: 500, size: 26, font: F.serif, color: '#8a1a1a', anchor: 'middle' })}`);
const LOK_CODE = NOTFALL[2].slice(1);

const lok = {
  id: 'c9r6',
  title: 'Die Lokomotive',
  intro: 'Hitze, Lärm, glühende Kohlen. Der Lokführer ist bewusstlos, der Zug rast viel zu schnell durch die Nacht – und vorn, im Mondlicht, glänzt schon die Brücke vor Venedig. Du musst diesen Zug anhalten!',
  auftrag: 'Der Zug rast auf die Brücke zu – du musst ihn anhalten! Das Notfallhandbuch erklärt, wie man eine Dampflok bremst.',
  outro: 'Der Nachtexpress steht. Draußen zirpen die Grillen, und im Mondlicht glänzt die Lagune vor Venedig.',
  env: TRAIN_ENV({ size: [4.4, 4.8, 2.6], wall: { type: 'metal', base: '#2a2a2a' }, floor: { type: 'grating', base: '#3a3a3a' }, ceiling: { type: 'metal', base: '#1a1a1a' }, ambient: 0.12, particles: 'dust', lights: [{ pos: [0, 0.8, 1.6], color: '#ff7a2a', intensity: 3.0, dist: 7, shadow: true }, { pos: [0, 2.2, -1], color: '#ffd8a0', intensity: 1.4, dist: 6 }] }),
  items: { eimer: { name: 'Leerer Eimer', icon: 'eimer', desc: 'Ein Blecheimer.' }, eimer_voll: { name: 'Eimer mit Wasser', icon: 'eimer_voll', desc: 'Randvoll mit Wasser.' }, lappen: { name: 'Putzlappen', icon: 'lappen', desc: 'Ein öliger Lappen.' }, lappen_nass: { name: 'Nasser Lappen', icon: 'lappen_nass', desc: 'Klatschnass und kühl.' }, bremshebel: { name: 'Bremshebel', icon: 'bremshebel', desc: 'Der abnehmbare Hebel der Notbremse.' } },
  views: { tacho: { title: 'Tachometer', svg: tacho }, handbuch: { title: 'Notfallhandbuch', svg: handbuch } },
  combos: [{ a: 'lappen', b: 'eimer_voll', do: [['take', 'lappen'], ['give', 'lappen_nass'], ['sound', 'hiss'], ['say', 'Du tauchst den Lappen ins Wasser. Jetzt ist er klatschnass.']] }],
  locks: {
    regler: { type: 'dial', title: 'Führerstand – Regler · Bremse · Sand', wheels: 3, wheelLabels: ['Regler', 'Bremse', 'Sand'], alphabet: ['0', '1', '2', '3', '4', '5'], code: LOK_CODE, clues: ['handbuch', 'tacho'],
      solve: [['sound', 'hiss'], ['say', 'Der Regler schließt, die Bremse zischt, Sand rieselt auf die Schienen. Der Zug wird langsamer – aber nicht genug! Jetzt die Notbremse!']] },
  },
  objects: [
    { id: 'notbremse', name: 'Notbremse', prop: 'valvepanel', at: { wall: 0, x: 0, y: 1.2 }, p: { open: 'raus' }, rules: [
      { use: 'bremshebel', if: 'ok:regler', do: [['take', 'bremshebel'], ...EXIT_FX('Du steckst den Hebel ein und ziehst mit aller Kraft. Funken sprühen, Stahl kreischt – und wenige Meter vor der Brücke kommt der Nachtexpress zum Stehen.', 'hiss')] },
      { use: 'bremshebel', do: [['say', 'Laut Handbuch zuerst Regler, Bremse und Sand einstellen – sonst reißt es die Kupplungen auseinander!']] },
      { if: '!ok:regler', do: [['view', 'handbuch'], ['lock', 'regler']] },
      { do: [['say', 'Der Hebel der Notbremse fehlt! Nur eine leere Fassung.']] },
    ] },
    { id: 'tacho', name: 'Tachometer', prop: 'gauge', at: { wall: 0, x: -1.4, y: 1.7 }, p: { art: 'tacho', color: '#3a2a1a' }, rules: [{ do: [['view', 'tacho']] }] },
    { prop: 'gauge', at: { wall: 0, x: 1.4, y: 1.7 }, p: { art: 'tacho', color: '#3a2a1a' } },
    looker('handbuch', 'Notfallhandbuch', 'paper', { wall: 1, x: 1.4, y: 1.3, z: 0.02 }, 'handbuch', { w: 0.5, h: 0.35, svg: handbuch }),
    { prop: 'pipes', at: { wall: 1, x: 0, y: 0 } },
    { id: 'dampfrohr', name: 'Heißes Dampfrohr', prop: 'box', at: { wall: 1, x: -0.4, y: 1.0, z: 0.15 }, p: { w: 1.2, h: 0.12, d: 0.12, color: '#6a3a2a', mat: 'metal' }, rules: [
      { use: 'lappen_nass', if: '!has:bremshebel&!raus', do: [['take', 'lappen_nass'], ['give', 'bremshebel'], ['set', 'hebel_genommen'], ['sound', 'hiss'], ['say', 'Zisch! Mit dem nassen Lappen packst du den Bremshebel, der auf dem glühenden Rohr hängt. Geschafft!']] },
      { use: 'lappen', do: [['say', 'Der trockene Lappen fängt fast Feuer. Das ist viel zu heiß!']] },
      { if: '!hebel_genommen', do: [['say', 'Auf dem Dampfrohr hängt der Bremshebel – das Rohr glüht förmlich. Mit bloßen Händen? Keine Chance.']] },
      { do: [['say', 'Das Rohr zischt und dampft.']] },
    ] },
    { prop: 'box', at: { wall: 1, x: -0.7, y: 1.12, z: 0.18 }, show: '!hebel_genommen', p: { w: 0.05, h: 0.4, d: 0.05, color: '#c02a1a' } },
    { prop: 'steam', at: { wall: 1, x: -0.4, y: 1.1, z: 0.2 } },
    { id: 'feuer', name: 'Feuerbüchse', prop: 'firebox', at: { wall: 2, x: 0, z: 0.05 }, rules: [{ do: [['say', 'Die Feuerbüchse glüht. Hier kommst du nicht weiter.']] }] },
    search('kohlenkasten', 'Kohlenkasten', 'chest', { wall: 2, x: -1.4, z: 0.3 }, 'lappen', 'Zwischen den Kohlen steckt ein öliger Putzlappen.', 'Nur Kohle.', { color: '#2a2a2a' }),
    pickup('eimer', 'Blecheimer', 'bucket', { wall: 2, x: 1.4, z: 0.3 }, 'eimer', 'Du nimmst den Blecheimer.'),
    useOn('wassertank', 'Wassertank mit Hahn', 'barrel', { wall: 3, x: 0, z: 0.4 }, 'eimer', [['give', 'eimer_voll'], ['sound', 'hiss'], ['say', 'Du drehst den Hahn auf. Kaltes Wasser schießt in den Eimer.']], 'Ein Wassertank mit Hahn. Das Wasser ist eiskalt.', { color: '#4a5a6a' }),
    { prop: 'crate', at: { wall: 3, x: 1.5, z: 0.4 }, p: { s: 0.6, color: '#2a2a2a' } },
  ],
  hints: [
    hint('seen:handbuch', 'Wie stoppt man eine Dampflok?', 'Neben dem Führerstand hängt ein Notfallhandbuch.', 'Klicke auf die Notbremse oder das Handbuch.'),
    hint('ok:regler', 'Wie schnell ist der Zug?', 'Lies den Tachometer.', 'Über 80 km/h: Regler 0, Bremse 4, Sand 2.'),
    hint('has:lappen|has:lappen_nass|hebel_genommen', 'Der Bremshebel hängt auf einem glühend heißen Rohr.', 'Du brauchst etwas, um ihn anzufassen. Durchsuche den Kohlenkasten.', 'Nimm den Lappen aus dem Kohlenkasten.'),
    hint('has:lappen_nass|hebel_genommen', 'Ein trockener Lappen reicht nicht.', 'Mach ihn nass. Am Tender ist ein Wasserhahn, irgendwo steht ein Eimer.', 'Eimer am Hahn füllen, dann den Lappen mit dem vollen Eimer kombinieren.'),
    hint('hebel_genommen', 'Mit dem nassen Lappen kannst du das Rohr anfassen.', 'Benutze ihn am heißen Dampfrohr.', 'Wähle den nassen Lappen und klicke auf das Dampfrohr.'),
    hint('raus', 'Jetzt die Notbremse!', 'Benutze den Bremshebel an der Notbremse.', 'Wähle den Bremshebel und klicke auf die Notbremse.'),
  ],
  solution: [['click', 'tacho'], ['click', 'notbremse'], ['code', 'regler', LOK_CODE], ['click', 'kohlenkasten'], ['click', 'eimer'], ['use', 'eimer', 'wassertank'], ['combine', 'lappen', 'eimer_voll'], ['use', 'lappen_nass', 'dampfrohr'], ['use', 'bremshebel', 'notbremse']],
};

export default {
  id: 'c9',
  title: 'Der Nachtexpress',
  subtitle: 'Kapitel IX',
  theme: 'train',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="nx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a20"/><stop offset="1" stop-color="#2a2048"/></linearGradient></defs><rect width="400" height="170" fill="url(#nx)"/>
    ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 37) % 90}" r="0.9" fill="#fff"/>`).join('')}<circle cx="330" cy="36" r="14" fill="#f4ecd0"/>
    <path d="M0 140 Q100 110 200 130 T400 120 V170 H0 Z" fill="#0c1020"/><path d="M0 150 H400" stroke="#3a3a4a" stroke-width="3"/>
    <rect x="40" y="118" width="70" height="26" rx="4" fill="#3a1a14"/><rect x="114" y="118" width="70" height="26" rx="4" fill="#3a1a14"/><rect x="188" y="118" width="70" height="26" rx="4" fill="#3a1a14"/>
    ${[0, 1, 2].map((k) => [0, 1, 2, 3].map((i) => `<rect x="${46 + k * 74 + i * 16}" y="123" width="11" height="9" fill="#ffd070"/>`).join('')).join('')}
    <path d="M262 144 V112 H300 V102 H312 V112 H330 Q344 112 344 128 V144 Z" fill="#1a1a1a"/><circle cx="340" cy="128" r="5" fill="#fff4b0"/><path d="M304 100 Q300 80 316 70 Q330 60 326 44" stroke="#8a8aa0" stroke-width="8" fill="none" opacity="0.5"/></svg>`,
  prolog: [
    'Der Nachtexpress von Wien nach Venedig. Schlafwagen, erste Klasse.',
    'Du bist früh eingeschlafen, eingelullt vom Rattern der Räder.',
    'Als du aufwachst, ist es still im Wagen. Viel zu still. Und der Zug fährt schneller, als er sollte.',
    'Zuerst musst du aus deinem verschlossenen Abteil heraus.',
  ],
  epilog: 'Mit einem letzten Zischen steht der Nachtexpress still – keine zehn Meter vor der Brücke. Der Lokführer kommt zu sich, Inspektor Varga stürmt herein und findet in der Kassette den gestohlenen Diamanten. „Sie haben nicht nur den Zug gerettet“, sagt er und schüttelt dir die Hand. „Sie haben auch meinen Fall gelöst.“',
  rooms: [abteil, speisewagen, gepaeckwagen, schlafwagen, salon, lok],
};
