// Kapitel XI – Raumfrachter Kassiopeia
import { F, svg, text, esc, I } from './art.js';
import { beamWeg } from './beam.js';
import { note, typed, addIcons, ico, pickup, search, looker, locked, useOn, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const SPACE_ENV = (extra = {}) => ({
  size: [5.6, 5.6, 2.8],
  wall: { type: 'panels', base: '#c8ccd4' },
  floor: { type: 'grating', base: '#4a4e56' },
  ceiling: { type: 'panels', base: '#a8acb4' },
  fog: '#04060c',
  ambient: 0.18,
  exposure: 1.0,
  particles: 'dust',
  trim: '#3a6ab0',
  ...extra,
});
const INK = '#0a1a2a';
const screen = (w, h, inner, title = '') => svg(w, h, `<rect width="${w}" height="${h}" fill="#06121e"/><rect x="8" y="8" width="${w - 16}" height="${h - 16}" fill="none" stroke="#2a8ad0" stroke-width="3"/>${title ? `<text x="${w / 2}" y="56" font-family="${F.mono}" font-size="30" text-anchor="middle" fill="#6ad0ff">${esc(title)}</text>` : ''}${inner}`);
const mono = (lines, x, y, opts = {}) => text(lines.map(esc), { x, y, size: opts.size || 26, font: F.mono, color: opts.color || '#a8e8ff', lh: opts.lh || 1.45, anchor: opts.anchor || 'start', style: 'style="white-space:pre"' });

addIcons({
  greifzange: I(`<path d="M10 54 L36 28" stroke="#8a9098" stroke-width="6" stroke-linecap="round"/><path d="M36 28 L52 10 M36 28 L56 24" stroke="#d8a030" stroke-width="5" stroke-linecap="round"/>`),
  energiezelle: I(`<rect x="20" y="10" width="24" height="44" rx="5" fill="#1a2a3a" stroke="#40c0ff" stroke-width="3"/><path d="M34 18 L26 34 H33 L29 46 L39 28 H32 Z" fill="#60e0ff"/>`),
  flicken: I(`<rect x="12" y="14" width="40" height="36" rx="4" fill="#c8b070" stroke="#6a5a30" stroke-width="2"/><path d="M18 20 H46 M18 44 H46" stroke="#8a7a40" stroke-dasharray="4 3" stroke-width="2"/>`),
  kleber: I(`<path d="M24 20 H40 V56 H24 Z" fill="#e0e4ea" stroke="#556" stroke-width="2"/><path d="M28 20 V12 H36 V20" fill="#d03a2a"/><rect x="26" y="30" width="12" height="14" fill="#2a6ad0"/>`),
  dichtung: I(`<rect x="12" y="14" width="40" height="36" rx="4" fill="#c8b070" stroke="#6a5a30" stroke-width="2"/><path d="M16 18 H48 V46 H16 Z" fill="none" stroke="#2a6ad0" stroke-width="3"/>`),
  hydrokarte: ico.card('#3aa05a', 'HYDRO'),
  ...Object.fromEntries([6, 9, 13, 17, 22].map((n) => ['fl' + n, I(`<path d="M26 8 H38 V18 Q48 24 48 36 V54 Q48 58 44 58 H20 Q16 58 16 54 V36 Q16 24 26 18 Z" fill="#c8f0d0" fill-opacity="0.6" stroke="#2a5a3a" stroke-width="2"/><rect x="18" y="36" width="28" height="18" fill="#3aa05a" opacity="0.8"/><text x="32" y="50" font-family="${F.sans}" font-size="14" font-weight="700" text-anchor="middle" fill="#fff">${n}</text>`)])),
  nothammer: ico.tool('hammer'),
  loescher: I(`<rect x="20" y="16" width="20" height="42" rx="8" fill="#d02a2a" stroke="#5a0a0a" stroke-width="2"/><path d="M26 16 V10 H38 L48 16" stroke="#333" stroke-width="4" fill="none"/><rect x="22" y="30" width="16" height="10" fill="#fff"/>`),
  uvlampe: ico.tool('lamp'),
});

// ===========================================================================
// Raum 1: Das Kryodeck
// ===========================================================================
const KAPSELN = [['1', 'Dr. Okafor', '06:40'], ['2', 'Lt. Brandt', '06:10'], ['3', 'Gast (du)', '07:05'], ['4', 'Kpt. Varela', '05:55']];
const WECK = [...KAPSELN].sort((a, b) => a[2].localeCompare(b[2])).map((k) => k[0]).join('');
const kryoprotokoll = screen(820, 520, `${mono(['KAPSEL  INSASSE          WECKZEIT', '------  ---------------  --------', ...KAPSELN.map(([n, w, t]) => `  ${n}     ${w.padEnd(15)}  ${t}`)], 60, 130)}${mono(['STATUS: WECKSEQUENZ GESTÖRT', 'NOTÖFFNUNG SCHOTT: KAPSELNUMMERN', 'IN WECKREIHENFOLGE (FRÜHESTE ZUERST)'], 60, 380, { color: '#ffb040', size: 24 })}`, 'KRYO-PROTOKOLL · KASSIOPEIA');

const kryodeck = {
  id: 'c11r1',
  title: 'Das Kryodeck',
  intro: 'Zischend öffnet sich deine Kälteschlafkapsel. Rotes Notlicht, Frost an den Wänden. Die anderen Kapseln sind leer. Eine Energiezelle schwebt in der Schwerelosigkeit unter der Decke.',
  auftrag: 'Raus aus dem Kryodeck: Das Schott braucht Strom und einen Notöffnungscode. Durchsuche zuerst deine eigene Kapsel.',
  outro: 'Das Schott zischt hinter dir zu. Ein schmaler Gang führt zur Messe – vielleicht findest du dort Spuren der Crew.',
  env: SPACE_ENV({ ambient: 0.16, lights: [{ pos: [0, 2.4, 0], color: '#ff6a6a', intensity: 2.2, dist: 8, shadow: true }, { pos: [0, 2.0, 1.6], color: '#8ac8ff', intensity: 1.0, dist: 5 }] }),
  items: { greifzange: { name: 'Greifzange', icon: 'greifzange', desc: 'Eine Teleskop-Greifzange.' }, energiezelle: { name: 'Energiezelle', icon: 'energiezelle', desc: 'Voll geladen. Sie summt leise.' } },
  views: { kryoprotokoll: { title: 'Kryo-Protokoll', svg: kryoprotokoll } },
  locks: {
    schott: { type: 'keypad', title: 'Notöffnung Schott', length: 4, code: WECK, clues: ['kryoprotokoll'], style: 'station',
      solve: gateSolve('zelle_drin', 'Das Tastenfeld leuchtet grün – der Code stimmt. Doch das Notstromfach ist leer, das Schott rührt sich nicht.', 'Mit einem Zischen gleitet das Schott auf.', 'hiss') },
  },
  objects: [
    gate({ id: 'schott', name: 'Schott', prop: 'door', at: { wall: 0, x: 1.0 }, p: { style: 'metal', deco: 'keypad', w: 1.2 }, lock: 'schott', item: 'energiezelle', flag: 'zelle_drin',
      useMsg: 'Du schiebst die Energiezelle ins Notstromfach. Das Tastenfeld erwacht.', needItemMsg: 'Der Code ist richtig – aber dem Schott fehlt Strom. Das Notstromfach ist leer.', exitMsg: 'Mit einem Zischen gleitet das Schott auf.', sound: 'hiss' }),
    { id: 'protokoll', name: 'Kryo-Terminal', prop: 'computer', at: { wall: 0, x: -1.4, y: 0, z: 0.3 }, p: { art: 'kryoprotokoll' }, rules: [{ do: [['view', 'kryoprotokoll']] }] },
    ...KAPSELN.map(([n], i) => (n === '3'
      ? search('kapsel3', 'Deine Kapsel', 'cryopod', { wall: [1, 1, 3, 3][i], x: [-1.0, 1.0, -1.0, 1.0][i], z: 0.3 }, 'greifzange', 'In der Ablage deiner Kapsel liegt eine Teleskop-Greifzange.', 'Die Kapsel ist leer und kalt.', { open: true })
      : { prop: 'cryopod', at: { wall: [1, 1, 3, 3][i], x: [-1.0, 1.0, -1.0, 1.0][i], z: 0.3 }, p: { open: true, color: '#7a8a9a' } })),
    ...KAPSELN.map(([n], i) => ({ prop: 'paper', at: { wall: [1, 1, 3, 3][i], x: [-1.0, 1.0, -1.0, 1.0][i], y: 2.2, z: 0.02 }, p: { w: 0.22, h: 0.22, svg: svg(200, 200, `<rect width="200" height="200" rx="20" fill="#1a2a3a" stroke="#40c0ff" stroke-width="10"/><text x="100" y="145" font-family="${F.mono}" font-size="120" text-anchor="middle" fill="#a8e8ff">${n}</text>`) } })),
    { id: 'zelle', name: 'Schwebende Energiezelle', prop: 'hologram', at: { wall: 2, x: 0.4, y: 1.75, z: 0.8 }, show: '!has:energiezelle&!zelle_drin', p: { color: '#40c0ff' }, rules: [
      { use: 'greifzange', do: [['give', 'energiezelle'], ['sound', 'pickup'], ['say', 'Du fährst die Greifzange aus und angelst die Energiezelle aus der Luft.']] },
      { do: [['say', 'Die Zelle schwebt knapp unter der Decke. Zu hoch – du kommst nicht heran.']] },
    ] },
    { prop: 'spacewindow', at: { wall: 2, x: -1.2, y: 1.0 }, p: { w: 1.4, h: 1.0, planet: true } },
    { prop: 'pipes', at: { wall: 2, x: 0, y: 0 } },
    { prop: 'rack', at: { wall: 2, x: 1.8, z: 0.05 } },
    { prop: 'tubelight', at: { ceiling: true, x: 0, z: 0 }, p: { on: true } },
  ],
  hints: [
    hint('has:greifzange|has:energiezelle|zelle_drin', 'Die Energiezelle schwebt zu hoch.', 'Du brauchst etwas Langes. Durchsuche deine eigene Kapsel.', 'In Kapsel 3 liegt eine Greifzange.'),
    hint('has:energiezelle|zelle_drin', 'Mit der Greifzange erreichst du die Zelle.', 'Benutze sie an der schwebenden Zelle.', 'Wähle die Greifzange und klicke auf die Energiezelle.'),
    hint('ok:schott', 'Das Schott hat eine Notöffnung. Das Kryo-Terminal weiß mehr.', 'Sortiere die Kapseln nach Weckzeit, früheste zuerst.', '05:55 (4), 06:10 (2), 06:40 (1), 07:05 (3) → 4213.'),
    hint('zelle_drin', 'Das Schott braucht Strom.', 'Benutze die Energiezelle am Schott.', 'Wähle die Energiezelle und klicke auf das Schott.'),
  ],
  solution: [['click', 'kapsel3'], ['use', 'greifzange', 'zelle'], ['click', 'protokoll'], ['use', 'energiezelle', 'schott'], ['click', 'schott'], ['code', 'schott', WECK]],
};

// ===========================================================================
// Raum 2: Die Messe
// ===========================================================================
const tablet = screen(700, 460, `${mono(['Persönliches Logbuch – Kpt. Varela', '', 'Neues Passwort für MIRA gesetzt:', 'der Name meiner treuen Begleiterin.', 'Sie wartet zu Hause auf mich', '– und auf ihre Leckerlis.'], 50, 110, { size: 26 })}`, 'TABLET');
const hundefoto = svg(600, 460, `<rect width="600" height="460" fill="#f4f0e8"/><rect x="24" y="24" width="552" height="340" fill="#8ac0e8"/><path d="M24 300 Q300 250 576 300 V364 H24 Z" fill="#5a9a4a"/>
  <ellipse cx="300" cy="270" rx="110" ry="60" fill="#c89050"/><circle cx="390" cy="210" r="50" fill="#c89050"/><ellipse cx="372" cy="178" rx="16" ry="34" fill="#8a5a2a" transform="rotate(-20 372 178)"/><ellipse cx="414" cy="182" rx="16" ry="34" fill="#8a5a2a" transform="rotate(20 414 182)"/><circle cx="378" cy="206" r="5" fill="#111"/><circle cx="404" cy="206" r="5" fill="#111"/><ellipse cx="392" cy="228" rx="10" ry="7" fill="#111"/>
  <path d="M352 248 Q392 266 430 248" stroke="#d02a2a" stroke-width="8" fill="none"/><ellipse cx="392" cy="276" rx="34" ry="20" fill="#e8c040" stroke="#8a6a10" stroke-width="2"/><text x="392" y="283" font-family="${F.sans}" font-size="17" font-weight="700" text-anchor="middle" fill="#3a2a08">KOMET</text>
  ${[[210, 320], [390, 320]].map(([x, y]) => `<rect x="${x - 10}" y="${y - 30}" width="20" height="50" fill="#c89050"/>`).join('')}
  <text x="300" y="420" font-family="${F.hand}" font-size="34" text-anchor="middle" fill="#2a2a3a">Meine Beste! ♥</text>`);
const leckplan = typed(['WARTUNG – MESSE', '', 'Bei Druckverlust:', '1. Flicken aus dem Werkzeugkoffer', '2. mit Raumkleber bestreichen', '3. auf das Leck pressen'], { w: 600, size: 24 });

const messe = {
  id: 'c11r2',
  title: 'Die Messe',
  intro: 'Die Messe der Crew: halb gegessene Mahlzeiten schweben über den Tischen. Irgendwo zischt ein Leck. Das Schott nach vorn reagiert nicht – die Bordintelligenz MIRA verlangt ein Passwort.',
  auftrag: 'Das Schott nach vorn öffnet sich nur mit dem Passwort der Kapitänin – und nur, wenn der Druck stabil ist. Auf dem Tisch liegt ihr Tablet.',
  outro: 'Hinter dem Schott wird es still und kalt. Eine Leiter führt hinab in den Maschinenraum – zum Herz der Kassiopeia.',
  env: SPACE_ENV({ wall: { type: 'panels', base: '#d8d4cc' }, lights: [{ pos: [0, 2.4, 0], color: '#fff4e0', intensity: 2.6, dist: 8, shadow: true }] }),
  items: { flicken: { name: 'Dichtungsflicken', icon: 'flicken', desc: 'Ein Flicken aus Spezialgewebe.' }, kleber: { name: 'Raumkleber', icon: 'kleber', desc: 'Eine Tube Raumkleber.' }, dichtung: { name: 'Flicken mit Kleber', icon: 'dichtung', desc: 'Bereit zum Aufpressen.' } },
  views: { tablet: { title: 'Tablet der Kapitänin', svg: tablet }, hundefoto: { title: 'Foto am Kühlschrank', svg: hundefoto }, leckplan: { title: 'Wartungshinweis', svg: leckplan } },
  combos: [{ a: 'flicken', b: 'kleber', do: [['take', 'flicken'], ['take', 'kleber'], ['give', 'dichtung'], ['sound', 'click'], ['say', 'Du bestreichst den Flicken dick mit Raumkleber.']] }],
  locks: {
    mira: { type: 'text', title: 'MIRA – Passwort der Kapitänin', length: 5, code: 'KOMET', style: 'terminal', clues: ['tablet', 'hundefoto'],
      solve: [['sound', 'beep'], ['say', 'MIRA: „Passwort akzeptiert. Schott nach vorn entriegelt – sobald der Druck in der Messe stabil ist.“'], ['if', 'dicht', EXIT_FX('MIRA: „Druck stabil. Gute Reise.“ Das Schott gleitet auf.', 'hiss')]] },
  },
  objects: [
    { id: 'schott', name: 'Schott nach vorn', prop: 'door', at: { wall: 0, x: 1.2 }, p: { style: 'metal', w: 1.2, open: 'raus' }, rules: [
      { if: 'ok:mira&dicht', do: EXIT_FX('Das Schott gleitet auf.', 'hiss') },
      { if: 'ok:mira', do: [['say', 'MIRA: „Druckverlust in der Messe. Schott bleibt aus Sicherheitsgründen geschlossen.“']] },
      { do: [['say', 'MIRA: „Zugang nur mit Passwort der Kapitänin.“']] },
    ] },
    { id: 'terminal', name: 'MIRA-Terminal', prop: 'computer', at: { wall: 0, x: -1.0, y: 0, z: 0.3 }, p: { art: 'tablet' }, rules: [{ if: '!ok:mira', do: [['lock', 'mira']] }, { do: [['say', 'MIRA: „Ich höre zu.“']] }] },
    looker('tablet', 'Tablet', 'paper', { wall: 1, x: 0.4, y: 0.82, z: 0.6 }, 'tablet', { flat: true, w: 0.3, h: 0.2, svg: tablet }),
    { prop: 'table', at: { wall: 1, x: 0.4, z: 0.3 }, p: { w: 1.2, d: 0.7, h: 0.78, metal: true, color: '#8a8e96' } },
    { prop: 'mug', at: { wall: 1, x: 0.8, y: 0.78, z: 0.6 } },
    { id: 'kuehlschrank', name: 'Kühlschrank', prop: 'fridge', at: { wall: 2, x: -1.4, z: 0.05 }, p: { open: 'kuehl_offen' }, rules: [{ do: [['set', 'kuehl_offen'], ['view', 'hundefoto'], ['say', 'Am Kühlschrank klebt ein Foto. Drinnen: nur Algenpudding.']] }] },
    { id: 'schrank', name: 'Vorratsschrank', prop: 'cabinet', at: { wall: 2, x: 0.6, z: 0.05 }, p: { w: 1.0, h: 1.9, d: 0.45, color: '#8a8e96' }, rules: [
      { if: '!got_kleberfach', do: [['set', 'got_kleberfach'], ['give', 'kleber'], ['say', 'Zwischen Notrationen liegt eine Tube Raumkleber.']] },
      { do: [['say', 'Notrationen. Geschmack: „Huhn (ungefähr)“.']] },
    ] },
    search('werkzeugkoffer', 'Werkzeugkoffer', 'suitcase', { wall: 3, x: 1.2, z: 0.3 }, 'flicken', 'Im Koffer liegt ein Dichtungsflicken.', 'Schraubenschlüssel und Kabelbinder.', { color: '#c0402a' }),
    { id: 'leck', name: 'Zischendes Leck', prop: 'pipes', at: { wall: 3, x: -1.0, y: 0 }, rules: [
      { use: 'dichtung', do: [['take', 'dichtung'], ['set', 'dicht'], ['sound', 'hiss'], ['say', 'Du presst den Flicken auf das Leck. Das Zischen verstummt. MIRA: „Druck stabilisiert.“'], ['if', 'ok:mira', EXIT_FX('Das Schott nach vorn gleitet auf.', 'hiss')]] },
      { use: 'flicken', do: [['say', 'Der Flicken allein hält nicht – er wird sofort weggesaugt.']] },
      { if: '!dicht', do: [['view', 'leckplan'], ['say', 'Durch einen Riss im Rohr pfeift Luft ins All. Neben dem Rohr klebt ein Wartungshinweis.']] },
      { do: [['say', 'Dicht.']] },
    ] },
    { prop: 'steam', at: { wall: 3, x: -1.0, y: 1.0, z: 0.15 }, show: '!dicht' },
    { prop: 'spacewindow', at: { wall: 1, x: 0.4, y: 1.3 }, p: { w: 1.6, h: 0.8, ring: true } },
    { prop: 'tubelight', at: { ceiling: true, x: 0, z: 0 }, p: { on: true } },
  ],
  hints: [
    hint('ok:mira', 'MIRA will das Passwort der Kapitänin. Auf dem Tisch liegt ihr Tablet.', 'Ihre treue Begleiterin … ein Foto klebt am Kühlschrank.', 'Auf dem Halsband steht KOMET.'),
    hint('seen:leckplan', 'Es zischt. Irgendwo ist ein Leck.', 'Klicke auf das zischende Rohr.', 'Lies den Wartungshinweis.'),
    hint('has:dichtung|dicht', 'Flicken und Kleber werden gebraucht.', 'Der Flicken ist im Werkzeugkoffer, der Kleber im Vorratsschrank.', 'Kombiniere Flicken und Kleber im Inventar.'),
    hint('dicht', 'Jetzt ab auf das Leck damit.', 'Benutze den Flicken mit Kleber am Rohr.', 'Wähle ihn und klicke auf das zischende Leck.'),
  ],
  solution: [['click', 'tablet'], ['click', 'kuehlschrank'], ['click', 'terminal'], ['code', 'mira', 'KOMET'], ['click', 'leck'], ['click', 'werkzeugkoffer'], ['click', 'schrank'], ['combine', 'flicken', 'kleber'], ['use', 'dichtung', 'leck']],
};

// ===========================================================================
// Raum 3: Der Maschinenraum
// ===========================================================================
const LASER_LEVEL = { cols: 7, rows: 5, src: { x: -1, y: 1, dx: 1, dy: 0 }, grid: ['.X...MT', '..M...M', 'M.....M', '..MM...', 'M..MXMM'], start: ['\\', '/', '\\', '/', '\\', '/', '\\', '/', '\\', '/', '\\'] };
const ANZEIGEN = [3, 7, 4];
const KUEHL_CODE = ANZEIGEN.map((v) => String(10 - v)).join('');
const manometer = (label, v) => svg(300, 300, (() => {
  let g = `<circle cx="150" cy="150" r="140" fill="#f0f0e8" stroke="#333" stroke-width="12"/><text x="150" y="250" font-family="${F.mono}" font-size="30" text-anchor="middle" fill="#333">${label}</text>`;
  for (let i = 0; i <= 10; i++) {
    const a = (-225 + i * 27) * (Math.PI / 180);
    g += `<path d="M${150 + Math.cos(a) * 125} ${150 + Math.sin(a) * 125} L${150 + Math.cos(a) * 105} ${150 + Math.sin(a) * 105}" stroke="#222" stroke-width="4"/><text x="${150 + Math.cos(a) * 85}" y="${160 + Math.sin(a) * 85}" font-family="${F.sans}" font-size="20" text-anchor="middle" fill="#222">${i}</text>`;
  }
  const a = (-225 + v * 27) * (Math.PI / 180);
  return g + `<path d="M150 150 L${150 + Math.cos(a) * 66} ${150 + Math.sin(a) * 66}" stroke="#c01a1a" stroke-width="7" stroke-linecap="round"/><circle cx="150" cy="150" r="12" fill="#222"/>`;
})());
const checkliste = typed(['REAKTOR-START – CHECKLISTE', '', '1. Kühlregler A, B, C so einstellen,', '   dass Regler + Anzeige jeweils 10 ergibt.', '2. Zündlaser auf den Fokuskristall', '   ausrichten (Spiegelbank).', '', 'Erst wenn beides stimmt, öffnet', 'sich die Tür zum Hydrodeck.'], { w: 660, size: 24 });
const FINAL3 = 'Der Reaktor erwacht mit einem tiefen Brummen. Überall flackern Lichter auf – und die Tür zum Hydrodeck gleitet auf.';

const maschinenraum = {
  id: 'c11r3',
  title: 'Der Maschinenraum',
  intro: 'Der Reaktor der Kassiopeia ist kalt. Ohne ihn keine Energie für den Rest des Schiffs. Neben dem Reaktorkern: eine Spiegelbank für den Zündlaser und drei Kühlregler.',
  auftrag: 'Ohne Reaktor keine Energie – und die Tür zum Hydrodeck bleibt zu. Am Reaktorkern klebt eine Checkliste.',
  outro: 'Überall flackern Lichter auf, das Schiff erwacht. Aus der offenen Tür riecht es nach feuchter Erde – das Hydrodeck.',
  env: SPACE_ENV({ size: [6.0, 6.0, 3.2], wall: { type: 'metal', base: '#4a4e56' }, ambient: 0.14, lights: [{ pos: [0, 2.8, 0], color: '#a8c8ff', intensity: 2.0, dist: 9, shadow: true }, { pos: [0, 1.6, -1.6], color: '#40c0ff', intensity: 2.6, dist: 6, when: 'ok:laser&ok:kuehlung' }] }),
  items: {},
  views: { checkliste: { title: 'Checkliste', svg: checkliste }, anzeigeA: { title: 'Anzeige A', svg: manometer('A', ANZEIGEN[0]) }, anzeigeB: { title: 'Anzeige B', svg: manometer('B', ANZEIGEN[1]) }, anzeigeC: { title: 'Anzeige C', svg: manometer('C', ANZEIGEN[2]) } },
  locks: {
    laser: { type: 'beam', title: 'Spiegelbank – Zündlaser', level: LASER_LEVEL, clues: ['checkliste'], solve: [['sound', 'power'], ...gateSolve('ok:kuehlung', 'Der Laser trifft den Fokuskristall – er glüht blau. Aber die Kühlung ist noch nicht eingestellt.', FINAL3, 'power')] },
    kuehlung: { type: 'dial', title: 'Kühlregler A · B · C', wheels: 3, wheelLabels: ['A', 'B', 'C'], alphabet: '0123456789'.split(''), code: KUEHL_CODE, clues: ['checkliste', 'anzeigeA', 'anzeigeB', 'anzeigeC'],
      solve: [['sound', 'hiss'], ...gateSolve('ok:laser', 'Kühlmittel strömt durch die Leitungen. Fehlt noch die Zündung.', FINAL3, 'power')] },
  },
  objects: [
    { id: 'tuer', name: 'Tür zum Hydrodeck', prop: 'door', at: { wall: 0, x: 1.8 }, p: { style: 'metal', w: 1.1, open: 'raus' }, rules: [{ if: 'ok:laser&ok:kuehlung', do: EXIT_FX(FINAL3, 'hiss') }, { do: [['say', 'Ohne Reaktorstrom bewegt sich diese Tür keinen Millimeter.']] }] },
    { id: 'reaktor', name: 'Reaktorkern', prop: 'generator', at: { wall: 0, x: -0.4, z: 0.4 }, p: { on: 'ok:laser&ok:kuehlung' }, rules: [{ do: [['view', 'checkliste'], ['say', 'An der Verkleidung klebt eine Checkliste.']] }] },
    { id: 'spiegelbank', name: 'Spiegelbank', prop: 'console', at: { wall: 1, x: 0, z: 0.3 }, p: { w: 1.6 }, rules: [{ if: '!ok:laser', do: [['lock', 'laser']] }, { do: [['say', 'Der Laser ist justiert.']] }] },
    { prop: 'mirrorrig', at: { wall: 1, x: 0, y: 1.05, z: 0.35 }, p: { full: 'ok:laser' } },
    { id: 'regler', name: 'Kühlregler', prop: 'valvepanel', at: { wall: 2, x: 0, y: 1.0 }, rules: [{ if: '!ok:kuehlung', do: [['lock', 'kuehlung']] }, { do: [['say', 'Das Kühlmittel fließt.']] }] },
    ...['A', 'B', 'C'].map((k, i) => ({ id: 'anzeige' + k, name: 'Anzeige ' + k, prop: 'gauge', at: { wall: 3, x: -1.0 + i * 1.0, y: 1.5 }, p: { art: 'anzeige' + k, color: '#3a3e46' }, rules: [{ do: [['view', 'anzeige' + k]] }] })),
    { prop: 'pipes', at: { wall: 3, x: 0, y: 0 } },
    { prop: 'pipes', at: { wall: 2, x: 0, y: 0 } },
    { prop: 'rack', at: { wall: 2, x: -2.2, z: 0.05 } },
    { prop: 'robot', at: { wall: 3, x: 2.0, z: 0.4 }, p: { awake: false } },
  ],
  hints: [
    hint('seen:checkliste', 'Was braucht der Reaktor?', 'Am Reaktorkern klebt eine Checkliste.', 'Klicke auf den Reaktorkern.'),
    hint('ok:kuehlung', 'Lies die drei Anzeigen an der Wand.', 'Regler + Anzeige = 10.', 'A zeigt 3, B zeigt 7, C zeigt 4 → 7, 3, 6.'),
    hint('ok:laser', 'Der Laser muss über die Spiegel den Kristall treffen.', 'Folge dem Strahl Spiegel für Spiegel und dreh, wo er falsch abbiegt.', beamWeg(LASER_LEVEL)),
    hint('raus', 'Kühlung und Laser laufen.', 'Die Tür zum Hydrodeck ist offen.', 'Klicke auf die Tür.'),
  ],
  solution: [['click', 'reaktor'], ['click', 'anzeigeA'], ['click', 'anzeigeB'], ['click', 'anzeigeC'], ['click', 'regler'], ['code', 'kuehlung', KUEHL_CODE], ['click', 'spiegelbank'], ['code', 'laser', 'BEAM']],
};

// ===========================================================================
// Raum 4: Das Hydrodeck
// ===========================================================================
const FLASCHEN = [6, 9, 13, 17, 22];
const DOSIS = [6, 13, 22];
const laborbuch = svg(760, 620, `<rect width="760" height="620" fill="#eef4ee"/>${Array.from({ length: 14 }, (_, i) => `<path d="M40 ${120 + i * 36} H720" stroke="#b8d0c0" stroke-width="1.5"/>`).join('')}
  <text x="380" y="70" font-family="${F.title}" font-size="36" text-anchor="middle" fill="#1a4a2a">Laborbuch – Hydrodeck</text>
  ${text(['Tomate Rubin: 9 ml Nährlösung / Woche', 'Algenkultur B: 17 ml / Woche', 'Kletterbohne: 13 ml / Woche', '', 'ACHTUNG – Kudzu-X (Versuch!)', 'wuchert wie verrückt. Stoppen mit', 'Entlaubungsmittel: genau 41 ml.', 'Nicht mehr, nicht weniger!'].map(esc), { x: 60, y: 150, size: 30, font: F.hand, color: INK, lh: 1.2 })}`);
const gaertnerlied = svg(760, 400, (() => {
  let g = `<rect width="760" height="400" fill="#f4f0e4"/><text x="380" y="60" font-family="${F.title}" font-size="32" text-anchor="middle" fill="#1a4a2a">Weckmelodie GÄRTNER-7</text>`;
  for (let i = 0; i < 5; i++) g += `<path d="M60 ${140 + i * 24} H700" stroke="#333" stroke-width="2"/>`;
  const notes = [['D', 0], ['A', 1], ['F', 2], ['D', 3], ['G', 4]];
  const ypos = { C: 260, D: 248, E: 236, F: 224, G: 212, A: 200, H: 188 };
  notes.forEach(([n, i]) => {
    const x = 170 + i * 110;
    const y = ypos[n];
    g += `<ellipse cx="${x}" cy="${y}" rx="16" ry="12" fill="#111" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 14} ${y} V${y - 70}" stroke="#111" stroke-width="3"/><text x="${x}" y="320" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="#555">${n}</text>`;
    if (n === 'C') g += `<path d="M${x - 24} ${y} H${x + 24}" stroke="#333" stroke-width="2"/>`;
  });
  return g + `<text x="40" y="215" font-family="${F.serif}" font-size="90" fill="#333">𝄞</text>`;
})());
const kudzuSchild = svg(400, 220, `<rect width="400" height="220" rx="14" fill="#f4f0e0" stroke="#a01a1a" stroke-width="8"/><text x="200" y="100" font-family="${F.serif}" font-size="48" font-style="italic" text-anchor="middle" fill="#1a2a14">Kudzu-X</text><text x="200" y="165" font-family="${F.sans}" font-size="26" text-anchor="middle" fill="#a01a1a">VERSUCHSPFLANZE</text>`);
const MELODIE = ['D', 'A', 'F', 'D', 'G'];

const hydrodeck = {
  id: 'c11r4',
  title: 'Das Hydrodeck',
  intro: 'Grünes Licht, Nährstoffröhren, Tomatenranken. Doch eine Pflanze ist völlig außer Kontrolle geraten: Sie hat die Luke zum Frachtraum überwuchert. Daneben steht ein abgeschalteter Gärtnerroboter.',
  auftrag: 'Eine wuchernde Pflanze blockiert die Luke zum Frachtraum. Schau dir zuerst an, was da eigentlich wächst – und weck den schlafenden Gärtnerroboter.',
  outro: 'Die Luke fährt hoch. Dahinter liegt eine riesige Halle voller Container – und es riecht nach Rauch.',
  env: SPACE_ENV({ wall: { type: 'panels', base: '#c8d8cc' }, lights: [{ pos: [0, 2.4, 0], color: '#c0ffd0', intensity: 2.6, dist: 8, shadow: true }, { pos: [-1.8, 1.4, 0], color: '#ff40c0', intensity: 0.8, dist: 4 }] }),
  items: { hydrokarte: { name: 'Hydro-Karte', icon: 'hydrokarte', desc: 'Zugangskarte für die Luke.' }, ...Object.fromEntries(FLASCHEN.map((n) => ['fl' + n, { name: `Flasche (${n} ml)`, icon: 'fl' + n, desc: `Entlaubungsmittel, ${n} ml.` }])) },
  views: { laborbuch: { title: 'Laborbuch', svg: laborbuch }, gaertnerlied: { title: 'Notenblatt am Roboter', svg: gaertnerlied }, kudzu: { title: 'Pflanzenschild', svg: kudzuSchild } },
  locks: {
    roboter: { type: 'sequence', mode: 'piano', title: 'GÄRTNER-7 – Weckmelodie', length: 5, buttons: ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C', 'D', 'E', 'F', 'G'].map((n) => ({ id: n, label: n })), code: MELODIE, clues: ['gaertnerlied'],
      solve: [['give', 'hydrokarte'], ['set', 'robo_wach'], ['sound', 'chime'], ['say', 'GÄRTNER-7 piept fröhlich, rollt einmal im Kreis und reicht dir mit seinem Greifarm eine grüne Zugangskarte.']] },
    dosierer: { type: 'subset', title: 'Sprühanlage – Entlaubungsmittel', unit: 'ml', target: 41, weights: FLASCHEN.map((n) => ({ item: 'fl' + n, value: n })), code: DOSIS.map((n) => 'fl' + n), needItems: DOSIS.map((n) => 'fl' + n), clues: ['laborbuch', 'kudzu'],
      solve: [...DOSIS.map((n) => ['take', 'fl' + n]), ['set', 'kudzu_weg'], ['sound', 'hiss'], ['say', 'Feiner Nebel – die Kudzu-Ranken werden braun, rascheln und fallen in sich zusammen. Die Luke ist frei!']] },
  },
  objects: [
    { id: 'luke', name: 'Luke zum Frachtraum', prop: 'door', at: { wall: 0, x: 0.8 }, p: { style: 'metal', deco: 'card', w: 1.1, open: 'raus' }, rules: [
      { use: 'hydrokarte', if: 'kudzu_weg', do: [['take', 'hydrokarte'], ...EXIT_FX('Der Kartenleser piept. Die Luke fährt hoch.', 'hiss')] },
      { use: 'hydrokarte', do: [['say', 'Du kommst nicht an den Kartenleser heran – alles voller Ranken.']] },
      { if: '!kudzu_weg', do: [['view', 'kudzu'], ['say', 'Dicke Ranken überwuchern die Luke. Ein Schild steckt dazwischen.']] },
      { do: [['say', 'Ein Kartenleser.']] },
    ] },
    { prop: 'vines', at: { wall: 0, x: 0.8, y: 0 }, show: '!kudzu_weg', p: { w: 1.6, n: 18, color: '#3a8a2a', top: 2.6 } },
    { prop: 'monstera', at: { wall: 0, x: 1.6, z: 0.4 }, show: '!kudzu_weg', p: { size: 1.1, color: '#3a8a2a' } },
    { id: 'spruehanlage', name: 'Sprühanlage', prop: 'console', at: { wall: 0, x: -1.4, z: 0.3 }, p: { w: 1.0 }, rules: [{ if: '!ok:dosierer', do: [['lock', 'dosierer']] }, { do: [['say', 'Der Tank ist leer.']] }] },
    { id: 'roboter', name: 'GÄRTNER-7', prop: 'robot', at: { wall: 1, x: 1.4, z: 0.5 }, p: { awake: 'robo_wach', eyes: '#60ff80' }, rules: [{ if: '!seen:gaertnerlied', do: [['view', 'gaertnerlied']] }, { if: '!ok:roboter', do: [['lock', 'roboter']] }, { do: [['say', 'GÄRTNER-7 summt zufrieden.']] }] },
    { prop: 'planter', at: { wall: 1, x: -0.8, z: 0.1 }, p: { w: 1.6, kinds: ['fern', 'flowers', 'fern'], colors: [undefined, '#e04a2a'] } },
    { prop: 'planter', at: { wall: 3, x: 0.8, z: 0.1 }, p: { w: 1.6, kinds: ['monstera', 'fern', 'monstera'] } },
    looker('laborbuch', 'Laborbuch', 'book', { wall: 2, x: 0.8, y: 0.92, z: 0.35 }, 'laborbuch', { color: '#2a6a3a' }),
    { prop: 'labbench', at: { wall: 2, x: 0.2, z: 0.05 } },
    pickup('fl6', 'Flasche', 'jar', { wall: 2, x: -0.2, y: 0.92, z: 0.3 }, 'fl6', 'Eine Flasche Entlaubungsmittel: 6 ml.', { color: '#3aa05a', h: 0.22 }),
    pickup('fl9', 'Flasche', 'jar', { wall: 2, x: 0.3, y: 0.92, z: 0.3 }, 'fl9', 'Eine Flasche Entlaubungsmittel: 9 ml.', { color: '#3aa05a', h: 0.22 }),
    search('kuehlbox', 'Kühlbox', 'chest', { wall: 3, x: -1.4, z: 0.3 }, 'fl13', 'In der Kühlbox steht eine Flasche Entlaubungsmittel: 13 ml.', 'Saatgut, ordentlich beschriftet.', { color: '#e0e4ea' }),
    pickup('fl17', 'Flasche', 'jar', { wall: 3, x: 0.2, y: 0.45, z: 0.4 }, 'fl17', 'Eine Flasche Entlaubungsmittel: 17 ml.', { color: '#3aa05a', h: 0.22 }),
    { id: 'roboterfach', name: 'Werkzeugfach von GÄRTNER-7', prop: 'box', at: { wall: 1, x: 0.6, y: 0, z: 0.3 }, p: { w: 0.5, h: 0.45, d: 0.4, mat: 'metal', color: '#6a7a6a' }, rules: [
      { if: 'robo_wach&!got_fl22', do: [['set', 'got_fl22'], ['give', 'fl22'], ['say', 'GÄRTNER-7 klappt sein Werkzeugfach auf. Darin: eine große Flasche Entlaubungsmittel, 22 ml.']] },
      { if: '!robo_wach', do: [['say', 'Ein verriegeltes Fach. Es gehört zum Roboter.']] },
      { do: [['say', 'Leer.']] },
    ] },
    { prop: 'tubelight', at: { ceiling: true, x: 0, z: 0 }, p: { on: true } },
  ],
  hints: [
    hint('seen:kudzu', 'Die Luke ist zugewuchert.', 'Klicke auf die Luke.', 'Die Pflanze heißt Kudzu-X.'),
    hint('robo_wach', 'Der Roboter schläft. Er hat ein Notenblatt.', 'Klicke auf GÄRTNER-7.', 'D – A – F – D – G.'),
    hint('kudzu_weg', 'Wie viel Entlaubungsmittel braucht Kudzu-X? Das Laborbuch weiß es.', 'Sammle die Flaschen: zwei auf der Laborbank, eine in der Kühlbox, eine am Pflanzkasten, eine im Fach des Roboters.', '6 + 13 + 22 = 41 ml.'),
    hint('raus', 'Die Luke ist frei.', 'Benutze die Hydro-Karte an der Luke.', 'Wähle die Karte und klicke auf die Luke.'),
  ],
  solution: [['click', 'luke'], ['click', 'roboter'], ['click', 'roboter'], ['code', 'roboter', MELODIE], ['click', 'roboterfach'], ['click', 'laborbuch'], ['click', 'fl6'], ['click', 'fl9'], ['click', 'kuehlbox'], ['click', 'fl17'], ['click', 'spruehanlage'], ['code', 'dosierer', DOSIS.map((n) => 'fl' + n)], ['use', 'hydrokarte', 'luke']],
};

// ===========================================================================
// Raum 5: Der Frachtraum
// ===========================================================================
const FRACHT = {
  erz: ['Erz', (c) => `<path d="M20 70 L34 30 L60 22 L80 46 L72 76 Z" fill="${c}"/><path d="M34 30 L50 50 L72 76 M50 50 L80 46" stroke="#0004" stroke-width="3" fill="none"/>`],
  wasser: ['Wasser', (c) => `<path d="M50 12 Q76 48 76 62 A26 26 0 0 1 24 62 Q24 48 50 12 Z" fill="${c}"/>`],
  saat: ['Saatgut', (c) => `<ellipse cx="50" cy="56" rx="16" ry="28" fill="${c}"/><path d="M50 30 V84" stroke="#0004" stroke-width="3"/><path d="M50 28 Q62 12 76 14 Q68 30 50 28 Z" fill="#3aa05a"/>`],
  medizin: ['Medizin', (c) => `<rect x="38" y="16" width="24" height="68" fill="${c}"/><rect x="16" y="38" width="68" height="24" fill="${c}"/>`],
  technik: ['Technik', (c) => `<circle cx="50" cy="50" r="22" fill="none" stroke="${c}" stroke-width="10"/>${Array.from({ length: 8 }, (_, i) => `<rect x="45" y="12" width="10" height="14" fill="${c}" transform="rotate(${i * 45} 50 50)"/>`).join('')}`],
  post: ['Post', (c) => `<rect x="14" y="26" width="72" height="48" fill="${c}"/><path d="M14 26 L50 54 L86 26" stroke="#fff" stroke-width="4" fill="none"/>`],
};
const fsym = (k, c = '#1a2a3a') => ({ id: k, label: FRACHT[k][0], svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#e8ecf0"/>${FRACHT[k][1](c)}`) });
const CONTAINER = [['K-17', 'erz', 'Mars-Mine'], ['K-23', 'medizin', 'Erde'], ['K-31', 'technik', 'Ceres'], ['K-42', 'saat', 'Erde'], ['K-55', 'post', 'Erde'], ['K-60', 'wasser', 'Mars-Station']];
const KRAN_CODE = ['medizin', 'saat', 'post'];
const manifest = screen(820, 600, `${mono(['CONTAINER  INHALT     ZIEL', '---------  ---------  -------------', ...CONTAINER.map(([id, k, z]) => `${id.padEnd(9)}  ${FRACHT[k][0].padEnd(9)}  ${z}`), '', 'NOTFALL-ENTLADUNG: Ladekran gibt die', 'Bodenluke frei, wenn alle Erd-Container', 'gewählt sind – nach Nummer aufsteigend.'], 50, 110, { size: 24 })}`, 'FRACHTMANIFEST');
const notfallschild = typed(['BRANDSCHUTZ', '', 'Feuerlöscher hinter Glas.', 'Im Notfall Scheibe einschlagen –', 'Hammer liegt im Spind.'], { w: 520, size: 26 });

const frachtraum = {
  id: 'c11r5',
  title: 'Der Frachtraum',
  intro: 'Container türmen sich in der Halle, mit Magnetklammern gesichert. Ein Kabelbrand schwelt direkt vor der Bodenluke zum Funkdeck. Über allem hängt der Ladekran.',
  auftrag: 'Die Bodenluke zum Funkdeck ist von Containern zugestellt, davor schwelt ein Kabelbrand. Das Frachtmanifest am Terminal ist ein guter Anfang.',
  outro: 'Du kletterst die Leiter hinab. Unten blinken Funkgeräte – vielleicht erreichst du von hier aus die Erde.',
  env: SPACE_ENV({ size: [6.4, 6.4, 3.4], wall: { type: 'metal', base: '#5a5e66' }, ambient: 0.14, lights: [{ pos: [0, 3.0, 0], color: '#ffe8c0', intensity: 2.2, dist: 10, shadow: true }, { pos: [1.2, 0.6, -1.8], color: '#ff6a1a', intensity: 2.0, dist: 4, when: '!geloescht' }] }),
  items: { nothammer: { name: 'Nothammer', icon: 'nothammer', desc: 'Ein roter Nothammer.' }, loescher: { name: 'Feuerlöscher', icon: 'loescher', desc: 'Ein kleiner Pulverlöscher.' } },
  views: { manifest: { title: 'Frachtmanifest', svg: manifest }, notfallschild: { title: 'Schild am Löscherkasten', svg: notfallschild } },
  locks: {
    kran: { type: 'dial', title: 'Ladekran – Container wählen', wheels: 3, alphabet: Object.keys(FRACHT).map((k) => fsym(k)), code: KRAN_CODE, clues: ['manifest'],
      solve: [['sound', 'mech'], ...gateSolve('geloescht', 'Der Kran hebt die drei Container beiseite – die Bodenluke liegt frei. Doch direkt davor brennt es noch.', 'Der Kran räumt die Container fort. Du öffnest die Bodenluke und kletterst hinab zum Funkdeck.', 'mech')] },
  },
  objects: [
    { id: 'bodenluke', name: 'Bodenluke', prop: 'box', at: { wall: 0, x: 1.2, y: 0, z: 0.9 }, p: { w: 1.0, h: 0.04, d: 0.9, mat: 'metal', color: '#3a3e46' }, rules: [
      { if: 'ok:kran&geloescht', do: EXIT_FX('Du öffnest die Bodenluke und kletterst hinab zum Funkdeck.', 'mech') },
      { if: '!geloescht', do: [['say', 'Vor der Luke brennt ein Kabelbrand. Da kommst du nicht durch.']] },
      { do: [['say', 'Drei Container stehen auf der Luke. Der Ladekran muss sie wegheben.']] },
    ] },
    { id: 'feuer', name: 'Kabelbrand', prop: 'campfire', at: { wall: 0, x: 1.2, z: 0.4 }, show: '!geloescht', rules: [
      { use: 'loescher', do: [['take', 'loescher'], ['set', 'geloescht'], ['sound', 'hiss'], ['say', 'Pffffft! Eine weiße Wolke – das Feuer ist aus.'], ['if', 'ok:kran', EXIT_FX('Die Luke ist frei. Du kletterst hinab zum Funkdeck.', 'mech')]] },
      { do: [['say', 'Ein schwelender Kabelbrand. Bloß nicht anfassen!']] },
    ] },
    ...CONTAINER.map(([id, k], i) => ({ id: 'c_' + id, name: 'Container ' + id, prop: 'crate', at: { wall: [1, 1, 2, 2, 3, 3][i], x: [-1.4, 1.0, -1.4, 0.4, -0.4, 1.6][i], z: 0.5 }, p: { s: 0.9, color: ['#a05a2a', '#2a6ab0', '#6a6a6a', '#3a8a3a', '#c0a02a', '#2a8aa0'][i] }, rules: [{ do: [['say', `Container ${id}. Aufgemaltes Symbol: ${FRACHT[k][0]}.`]] }] })),
    ...CONTAINER.map(([id, k], i) => ({ prop: 'paper', at: { wall: [1, 1, 2, 2, 3, 3][i], x: [-1.4, 1.0, -1.4, 0.4, -0.4, 1.6][i], y: 0.25, z: 1.0 }, p: { w: 0.34, h: 0.34, svg: svg(200, 200, `<rect width="200" height="200" fill="#e8ecf0"/><g transform="translate(25 6) scale(1.5)">${FRACHT[k][1]('#1a2a3a')}</g><text x="100" y="190" font-family="${F.mono}" font-size="32" text-anchor="middle" fill="#1a2a3a">${id}</text>`) } })),
    { id: 'kranpult', name: 'Kransteuerung', prop: 'console', at: { wall: 0, x: -1.4, z: 0.3 }, p: { w: 1.0 }, rules: [{ if: '!ok:kran', do: [['lock', 'kran']] }, { do: [['say', 'Der Kran wartet.']] }] },
    { id: 'manifestschirm', name: 'Manifest-Terminal', prop: 'computer', at: { wall: 3, x: -1.8, y: 0, z: 0.3 }, p: { art: 'manifest' }, rules: [{ do: [['view', 'manifest']] }] },
    { id: 'loescherkasten', name: 'Löscherkasten', prop: 'box', at: { wall: 2, x: 1.8, y: 1.0, z: 0.05 }, p: { w: 0.4, h: 0.6, d: 0.2, mat: 'metal', color: '#c02a2a', frontOpen: 'got_loescher' }, rules: [
      { use: 'nothammer', if: '!got_loescher', do: [['set', 'got_loescher'], ['give', 'loescher'], ['sound', 'wrong'], ['say', 'Klirr! Die Scheibe zerspringt. Du nimmst den Feuerlöscher heraus.']] },
      { if: '!got_loescher', do: [['view', 'notfallschild']] },
      { do: [['say', 'Leer, die Scheibe zerbrochen.']] },
    ] },
    search('spind', 'Spind', 'cabinet', { wall: 3, x: 0.6, z: 0.05 }, 'nothammer', 'Im Spind hängt ein roter Nothammer.', 'Ein Overall und Magnetstiefel.', { w: 0.8, h: 1.9, d: 0.45, color: '#6a7480' }),
    { prop: 'box', at: { wall: 1, x: 0, y: 3.0, z: 1.6 }, p: { w: 3.0, h: 0.15, d: 0.15, mat: 'metal', color: '#e0a020' } },
  ],
  hints: [
    hint('seen:manifest', 'Welche Container müssen weg?', 'Am Terminal hängt das Frachtmanifest.', 'Klicke auf das Manifest-Terminal.'),
    hint('ok:kran', 'Der Kran will die Erd-Container, nach Nummer sortiert.', 'Erde: K-23 (Medizin), K-42 (Saatgut), K-55 (Post).', 'Medizin – Saatgut – Post.'),
    hint('has:loescher|geloescht', 'Vor der Luke brennt es. Ein Feuerlöscher hängt hinter Glas.', 'Der Hammer liegt im Spind.', 'Nimm den Hammer und schlag damit den Löscherkasten ein.'),
    hint('geloescht', 'Jetzt löschen!', 'Benutze den Feuerlöscher am Kabelbrand.', 'Wähle den Feuerlöscher und klicke auf das Feuer.'),
  ],
  solution: [['click', 'manifestschirm'], ['click', 'kranpult'], ['code', 'kran', KRAN_CODE], ['click', 'loescherkasten'], ['click', 'spind'], ['use', 'nothammer', 'loescherkasten'], ['use', 'loescher', 'feuer']],
};

// ===========================================================================
// Raum 6: Das Funkdeck
// ===========================================================================
const FREQ = '1420';
const funklog = (uv) => svg(760, 560, `<rect width="760" height="560" fill="${uv ? '#120a2a' : '#eef0f4'}"/>${uv ? '' : Array.from({ length: 12 }, (_, i) => `<path d="M40 ${110 + i * 36} H720" stroke="#c8d0e0" stroke-width="1.5"/>`).join('')}
  <text x="380" y="64" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${uv ? '#3a2a6a' : INK}">Funklog – Kassiopeia</text>
  ${uv ? `<text x="380" y="300" font-family="${F.hand}" font-size="64" text-anchor="middle" fill="#c8ff60">Heimatfrequenz: ${FREQ} MHz</text><text x="380" y="380" font-family="${F.hand}" font-size="34" text-anchor="middle" fill="#c8ff60">(nur für Notfälle!)</text>` : text(['Tag 401: Routinemeldung an Erde.', 'Tag 402: keine Antwort.', 'Tag 403: keine Antwort.', 'Tag 404: Kpt. V. hat die Heimatfrequenz', '   „unsichtbar“ notiert. Typisch.'].map(esc), { x: 60, y: 140, size: 30, font: F.hand, color: INK, lh: 1.2 })}`);
const funkspruch = screen(820, 480, `${mono(['>>> ERDE AN KASSIOPEIA <<<', '', 'ANDOCKCODE FÜR DIE BRÜCKE =', 'ANZAHL DER STERNE VON', 'KASSIOPEIA, ORION UND LEIER', '(IN DIESER REIHENFOLGE)', '', 'VIEL GLÜCK.'], 60, 110, { size: 28, color: '#80ff9a' })}`, 'EINGEHENDE NACHRICHT');
const STERNBILDER = [['Kassiopeia', [[40, 60], [90, 120], [140, 70], [190, 130], [240, 50]]], ['Orion', [[60, 40], [170, 50], [88, 128], [115, 135], [142, 142], [70, 230], [175, 220]]], ['Leier', [[110, 40], [80, 110], [140, 110], [70, 200], [130, 200]]], ['Großer Bär', [[30, 80], [80, 70], [120, 90], [160, 100], [170, 160], [230, 170], [240, 110]]]];
const sternkarte = svg(900, 640, `<rect width="900" height="640" fill="#060a1a"/>${Array.from({ length: 80 }, (_, i) => `<circle cx="${(i * 113) % 900}" cy="${(i * 71) % 640}" r="${(i % 3) * 0.6 + 0.6}" fill="#8a9ab8"/>`).join('')}
  <text x="450" y="50" font-family="${F.title}" font-size="34" text-anchor="middle" fill="#c8d8ff">Sternkarte</text>
  ${STERNBILDER.map(([n, st], i) => {
    const ox = [40, 480, 60, 470][i];
    const oy = [80, 70, 360, 380][i];
    const line = st.map(([x, y]) => `${ox + x},${oy + y}`).join(' ');
    return `<polyline points="${line}" fill="none" stroke="#4a6aa0" stroke-width="2" stroke-dasharray="6 4"/>${st.map(([x, y]) => `<circle cx="${ox + x}" cy="${oy + y}" r="8" fill="#fff8d0"/>`).join('')}<text x="${ox + 130}" y="${oy + Math.max(...st.map(([, y]) => y)) + 45}" font-family="${F.serif}" font-size="28" text-anchor="middle" fill="#c8d8ff">${n}</text>`;
  }).join('')}`);
const ANDOCK = STERNBILDER.slice(0, 3).map(([, s]) => s.length).join('');

const funkdeck = {
  id: 'c11r6',
  title: 'Das Funkdeck',
  intro: 'Antennenkonsolen, Kopfhörer, ein Sternenprojektor an der Decke. Wenn du die Erde erreichst, kann man dir vielleicht helfen. Aber welche Frequenz?',
  auftrag: 'Nimm Kontakt zur Erde auf – nur die Bodenstation kennt den Code für die Brücke. Die Frequenz steht im Funklog, wenn auch nicht auf den ersten Blick.',
  outro: 'Das Brückenschott gleitet auf. Vor dir liegt das Cockpit – jetzt liegt es an dir, das Schiff nach Hause zu bringen.',
  env: SPACE_ENV({ ceiling: { type: 'stars', base: '#060a14' }, wall: { type: 'panels', base: '#5a6270' }, ambient: 0.14, lights: [{ pos: [0, 2.4, 0], color: '#a8c8ff', intensity: 2.2, dist: 8, shadow: true }] }),
  items: { uvlampe: { name: 'UV-Lampe', icon: 'uvlampe', desc: 'Eine Taschenlampe mit UV-Licht.' } },
  views: { funklog: { title: 'Funklog', svg: funklog(false), reveal: { item: 'uvlampe', mode: 'uv', svg: funklog(true), label: 'UV-Lampe benutzen' } }, funkspruch: { title: 'Funkspruch', svg: funkspruch }, sternkarte: { title: 'Sternkarte', svg: sternkarte } },
  locks: {
    frequenz: { type: 'dial', title: 'Funkgerät – Frequenz (MHz)', wheels: 4, alphabet: '0123456789'.split(''), code: FREQ, clues: ['funklog+'],
      solve: [['set', 'kontakt'], ['sound', 'beep'], ['say', 'Rauschen … dann eine Stimme: „Kassiopeia, hier Erde! Wir schicken dir den Andockcode für die Brücke.“'], ['view', 'funkspruch']] },
    bruecke: { type: 'keypad', title: 'Brückenschott – Andockcode', length: 3, code: ANDOCK, clues: ['funkspruch', 'sternkarte'], style: 'station',
      solve: EXIT_FX('Das Brückenschott gleitet auf. Vor dir: das Cockpit – und durch die Scheibe ein winziger blauer Punkt.', 'hiss') },
  },
  objects: [
    { id: 'schott', name: 'Brückenschott', prop: 'door', at: { wall: 0, x: 1.2 }, p: { style: 'metal', deco: 'keypad', w: 1.2, open: 'raus' }, rules: [{ if: '!kontakt', do: [['say', 'Das Schott verlangt einen Andockcode, den nur die Bodenstation kennt.']] }, { if: '!ok:bruecke', do: [['lock', 'bruecke']] }] },
    { id: 'funkgeraet', name: 'Funkgerät', prop: 'radio', at: { wall: 1, x: 0, y: 0.8, z: 0.3 }, p: { on: 'kontakt' }, rules: [{ if: '!ok:frequenz', do: [['lock', 'frequenz']] }, { do: [['view', 'funkspruch']] }] },
    { prop: 'desk', at: { wall: 1, x: 0, z: 0.05 }, p: { w: 1.6, d: 0.65, color: '#3a3e46' } },
    looker('funklog', 'Funklog', 'book', { wall: 1, x: -0.6, y: 0.78, z: 0.35 }, 'funklog', { color: '#2a3a5a' }),
    { prop: 'monitorwall', at: { wall: 2, x: 0, y: 0.9 }, p: { art: 'sternkarte' } },
    looker('sternkarte', 'Sternkarte', 'paper', { wall: 3, x: 0, y: 1.2, z: 0.02 }, 'sternkarte', { w: 0.9, h: 0.64, svg: sternkarte }),
    search('notfallbox', 'Notfallbox', 'chest', { wall: 2, x: 1.8, z: 0.3 }, 'uvlampe', 'In der Notfallbox: Wärmedecke, Leuchtstab – und eine UV-Taschenlampe.', 'Wärmedecke und Leuchtstab.', { color: '#e0a020' }),
    { prop: 'chair', at: { wall: 1, x: 0.2, z: 0.8 } },
    { prop: 'hologram', at: { wall: 3, x: 1.8, y: 1.0, z: 0.4 }, p: { shape: 'ship', color: '#40c0ff' } },
    { prop: 'pedestal', at: { wall: 3, x: 1.8, z: 0.4 }, p: { h: 1.0, color: '#3a3e46' } },
  ],
  hints: [
    hint('has:uvlampe', 'Die Frequenz hat jemand „unsichtbar“ notiert.', 'Unsichtbare Tinte braucht UV-Licht. Schau in die Notfallbox.', 'Nimm die UV-Lampe aus der Notfallbox.'),
    hint('ok:frequenz', 'Leuchte das Funklog mit der UV-Lampe an.', 'Öffne das Funklog und benutze die UV-Lampe.', 'Heimatfrequenz 1420.'),
    hint('ok:bruecke', 'Zähle die Sterne auf der Sternkarte.', 'Kassiopeia, Orion, Leier – in dieser Reihenfolge.', '5 – 7 – 5 → 575.'),
  ],
  solution: [['click', 'notfallbox'], ['click', 'funklog'], ['reveal', 'funklog'], ['click', 'funkgeraet'], ['code', 'frequenz', FREQ], ['click', 'sternkarte'], ['click', 'schott'], ['code', 'bruecke', ANDOCK]],
};

// ===========================================================================
// Raum 7: Die Brücke
// ===========================================================================
const PLANETEN = {
  erde: ['Erde', '#3a7ad0', '<path d="M38 40 Q46 34 54 42 Q50 52 40 50 Z M56 58 Q64 56 66 64 Q58 68 56 58 Z" fill="#3aa05a"/>'],
  mars: ['Mars', '#c8502a', '<circle cx="42" cy="44" r="5" fill="#8a2a10"/><circle cx="58" cy="60" r="4" fill="#8a2a10"/>'],
  jupiter: ['Jupiter', '#d8a870', '<path d="M24 42 H76 M22 54 H78 M28 64 H72" stroke="#8a5a2a" stroke-width="4"/><ellipse cx="60" cy="60" rx="6" ry="4" fill="#c0402a"/>'],
  ceres: ['Ceres', '#8a8a8a', '<circle cx="44" cy="46" r="4" fill="#5a5a5a"/><circle cx="58" cy="58" r="3" fill="#5a5a5a"/>'],
  venus: ['Venus', '#e8d090', '<path d="M30 46 Q50 40 70 48 M28 58 Q50 54 72 60" stroke="#c8a050" stroke-width="3" fill="none"/>'],
  saturn: ['Saturn', '#e0c080', '<ellipse cx="50" cy="52" rx="38" ry="9" fill="none" stroke="#a08040" stroke-width="4"/>'],
};
const psym = (k) => ({ id: k, label: PLANETEN[k][0], svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#0a1020"/><circle cx="50" cy="52" r="26" fill="${PLANETEN[k][1]}"/>${PLANETEN[k][2]}`) });
const HINFLUG = ['erde', 'mars', 'ceres', 'jupiter'];
const RUECK = ['ceres', 'mars', 'erde'];
const flugbuch = svg(800, 520, `<rect width="800" height="520" fill="#eef0f4"/><text x="400" y="66" font-family="${F.title}" font-size="36" text-anchor="middle" fill="${INK}">Flugbuch – Hinflug</text>
  ${HINFLUG.map((k, i) => `<g transform="translate(${80 + i * 180} 140)"><circle cx="50" cy="52" r="40" fill="${PLANETEN[k][1]}"/><text x="50" y="140" font-family="${F.serif}" font-size="30" text-anchor="middle" fill="${INK}">${PLANETEN[k][0]}</text></g>${i < 3 ? `<path d="M${190 + i * 180} 192 H${250 + i * 180}" stroke="${INK}" stroke-width="4"/><path d="M${242 + i * 180} 184 L${254 + i * 180} 192 L${242 + i * 180} 200" fill="${INK}"/>` : ''}`).join('')}
  ${text(['Rückflug: dieselben Stationen in umgekehrter Folge.', 'Navigation braucht nur die nächsten drei Ziele.'].map(esc), { x: 400, y: 420, size: 28, font: F.hand, color: INK, anchor: 'middle', lh: 1.3 })}`);
const SCHUB = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'];
const WENDE = ['T2', 'T4', 'T6', 'T7'];
const SCHUB_CODE = SCHUB.map((t) => (WENDE.includes(t) ? '1' : '0')).join('');
const handbuch = typed(['MANÖVER „WENDE“', '', 'Zünde für eine Wende nach Backbord:', '   T2, T3, T6, T7', '', 'Alle anderen Düsen AUS lassen.'], { w: 600, size: 26 });
const schadensbericht = screen(720, 420, `${mono(['SCHADENSBERICHT', '', 'Düse T3: AUSGEFALLEN', '-> Ersatz: Nachbardüse T4', '   übernimmt alle Aufgaben von T3.', '', 'Alle anderen Düsen: OK'], 60, 110, { size: 26, color: '#ffb040' })}`);
const FINAL7 = 'Die Düsen feuern, die Kassiopeia dreht sich langsam um ihre Achse. Mitten im Sichtfenster: ein kleiner blauer Punkt. MIRA: „Kurs auf die Erde gesetzt. Ankunft in 41 Tagen. Willkommen zurück, Crew.“';

const bruecke = {
  id: 'c11r7',
  title: 'Die Brücke',
  intro: 'Die Kommandobrücke. Durch die große Scheibe: Sterne, Sterne, Sterne. Die Kassiopeia treibt ohne Kurs durchs All. Du musst den Kurs setzen und das Schiff wenden.',
  auftrag: 'Setze den Kurs nach Hause und wende das Schiff. Das Flugbuch auf dem Tisch zeigt, woher die Kassiopeia gekommen ist.',
  outro: 'Die Kassiopeia nimmt Kurs auf den blauen Punkt. Du lässt dich in den Sessel der Kapitänin sinken und atmest zum ersten Mal durch.',
  env: SPACE_ENV({ size: [6.4, 6.0, 3.0], wall: { type: 'panels', base: '#3a4050' }, ceiling: { type: 'panels', base: '#2a2e38' }, ambient: 0.14, lights: [{ pos: [0, 2.6, 0], color: '#a8c8ff', intensity: 2.4, dist: 9, shadow: true }, { pos: [0, 1.4, -2.4], color: '#6aa0ff', intensity: 1.6, dist: 5 }] }),
  items: {},
  views: { flugbuch: { title: 'Flugbuch', svg: flugbuch }, handbuch: { title: 'Manöverhandbuch', svg: handbuch }, schadensbericht: { title: 'Schadensbericht', svg: schadensbericht } },
  locks: {
    navigation: { type: 'dial', title: 'Navigation – nächste drei Ziele', wheels: 3, alphabet: Object.keys(PLANETEN).map(psym), code: RUECK, clues: ['flugbuch'],
      solve: [['sound', 'beep'], ...gateSolve('ok:duesen', 'MIRA: „Kurs berechnet. Bitte Wendemanöver einleiten.“', FINAL7, 'success')] },
    duesen: { type: 'switches', title: 'Steuerdüsen', rows: 2, cols: 4, look: 'tile', cells: SCHUB, code: SCHUB_CODE, clues: ['handbuch', 'schadensbericht'], hint: 'Ein Klick schaltet eine Düse scharf.',
      solve: [['sound', 'power'], ...gateSolve('ok:navigation', 'Die Düsen sind bereit. MIRA: „Ohne Kurs kann ich nicht wenden.“', FINAL7, 'success')] },
  },
  objects: [
    { prop: 'spacewindow', at: { wall: 0, x: 0, y: 0.9 }, p: { w: 3.6, h: 1.6, planet: true } },
    { id: 'navkonsole', name: 'Navigationskonsole', prop: 'console', at: { wall: 0, x: -1.2, z: 0.4 }, p: { w: 1.4 }, rules: [{ if: '!ok:navigation', do: [['lock', 'navigation']] }, { do: [['say', 'Kurs: Ceres – Mars – Erde.']] }] },
    { id: 'duesenpult', name: 'Düsensteuerung', prop: 'console', at: { wall: 0, x: 1.2, z: 0.4 }, p: { w: 1.4 }, rules: [{ if: '!ok:duesen', do: [['lock', 'duesen']] }, { do: [['say', 'Die Düsen sind scharf.']] }] },
    looker('flugbuch', 'Flugbuch', 'book', { wall: 1, x: 0.8, y: 0.78, z: 0.35 }, 'flugbuch', { color: '#1a2a4a' }),
    { prop: 'desk', at: { wall: 1, x: 0.6, z: 0.05 }, p: { w: 1.4, d: 0.6, color: '#3a3e46' } },
    { prop: 'hologram', at: { wall: 1, x: -1.4, y: 1.0, z: 0.5 }, p: { color: '#40a0ff' } },
    { prop: 'pedestal', at: { wall: 1, x: -1.4, z: 0.5 }, p: { h: 1.0, color: '#2a2e38' } },
    looker('handbuch', 'Manöverhandbuch', 'paper', { wall: 3, x: -1.0, y: 1.3, z: 0.02 }, 'handbuch', { w: 0.5, h: 0.37, svg: handbuch }),
    { id: 'schaden', name: 'Statusmonitor', prop: 'computer', at: { wall: 3, x: 1.0, y: 0, z: 0.3 }, p: { art: 'schadensbericht' }, rules: [{ do: [['view', 'schadensbericht']] }] },
    { prop: 'monitorwall', at: { wall: 2, x: 0, y: 0.9 }, p: { art: 'flugbuch' } },
    { prop: 'robot', at: { wall: 2, x: 2.0, z: 0.4 }, p: { awake: true, eyes: '#40c0ff' } },
  ],
  hints: [
    hint('ok:navigation', 'Wohin geht es? Das Flugbuch zeigt den Hinflug.', 'Rückflug = umgekehrte Reihenfolge, ab Jupiter.', 'Ceres – Mars – Erde.'),
    hint('seen:schadensbericht', 'Für die Wende brauchst du die Steuerdüsen. Gibt es Schäden?', 'Der Statusmonitor zeigt einen Bericht.', 'T3 ist ausgefallen, T4 ersetzt sie.'),
    hint('ok:duesen', 'Das Manöverhandbuch nennt die Düsen für die Wende.', 'Ersetze die kaputte T3 durch T4.', 'T2, T4, T6, T7.'),
  ],
  solution: [['click', 'flugbuch'], ['click', 'navkonsole'], ['code', 'navigation', RUECK], ['click', 'handbuch'], ['click', 'schaden'], ['click', 'duesenpult'], ['code', 'duesen', SCHUB_CODE]],
};

export default {
  id: 'c11',
  title: 'Raumfrachter Kassiopeia',
  subtitle: 'Kapitel XI',
  theme: 'space',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><rect width="400" height="170" fill="#03050c"/>${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 89) % 400}" cy="${(i * 47) % 170}" r="${(i % 3) * 0.4 + 0.5}" fill="#fff"/>`).join('')}
    <circle cx="330" cy="130" r="70" fill="#2a5ab0"/><path d="M280 110 Q300 90 330 100 Q320 125 290 125 Z" fill="#3aa05a"/><circle cx="330" cy="130" r="74" fill="none" stroke="#6ab0ff" stroke-width="3" opacity="0.5"/>
    <g transform="translate(110 70) rotate(-12)"><rect x="-70" y="-12" width="140" height="24" rx="10" fill="#c8ccd4"/><rect x="-40" y="-26" width="18" height="52" fill="#8a9098"/><rect x="10" y="-26" width="18" height="52" fill="#8a9098"/><path d="M70 -10 L92 0 L70 10 Z" fill="#a8acb4"/><circle cx="-76" cy="0" r="8" fill="#60c0ff"/><circle cx="-84" cy="0" r="14" fill="#60c0ff" opacity="0.3"/></g></svg>`,
  prolog: [
    'Frachter Kassiopeia, 412 Tage nach dem Start von der Erde. Du bist als einzige Passagierin oder einziger Passagier an Bord – im Kälteschlaf.',
    'Eigentlich hätte die Crew dich wecken sollen. Stattdessen weckt dich ein Alarm.',
    'Niemand antwortet. Die Bordintelligenz MIRA ist halb abgestürzt. Du bist auf dich allein gestellt – und als Erstes musst du raus aus dem Kryodeck.',
  ],
  epilog: 'Einundvierzig Tage später dockt die Kassiopeia am Orbitalhafen an. Die Crew? Sie war mit der Rettungskapsel zur Mars-Station gestartet, um Hilfe zu holen – und wartet dort schon auf ihren Frachter. Kapitänin Varela schickt dir eine Nachricht: „Danke, dass du mein Schiff nach Hause gebracht hast. Komet lässt grüßen.“',
  rooms: [kryodeck, messe, maschinenraum, hydrodeck, frachtraum, funkdeck, bruecke],
};
