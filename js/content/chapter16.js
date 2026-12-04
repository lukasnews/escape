// Kapitel XVI – Die Goldgräberstadt
import { F, svg, text, esc, I } from './art.js';
import { addIcons, ico, pickup, search, looker, locked, gate, gateSolve, EXIT_FX, hint } from './kit.js';

const gateWeiter = (flag, msg, nudge, exitMsg, sound = 'door') => [['if', flag, [['say', msg], ...EXIT_FX(exitMsg, sound)], [['say', `${msg} ${nudge}`]]]];
const INK = '#2a1a0a';
const WEST_ENV = (extra = {}) => ({
  size: [6.4, 6.4, 3.4],
  wall: { type: 'planks', base: '#7a5a3a' },
  floor: { type: 'planks', base: '#5a3a20' },
  ceiling: { type: 'beams', base: '#4a3020' },
  fog: '#140c06',
  ambient: 0.22,
  exposure: 1.05,
  particles: 'dust',
  ...extra,
});
const papier = (w, h, inner, bg = '#e8d8b0') => svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="#8a6a3a" stroke-width="2"/>${inner}`);
const kopf = (w, t, y = 64, size = 36) => `<text x="${w / 2}" y="${y}" font-family="${F.title}" font-size="${size}" text-anchor="middle" fill="${INK}">${esc(t)}</text>`;
const zeilen = (arr, x, y, size = 26, o = {}) => text(arr.map(esc), { x, y, size, font: o.font || F.serif, color: o.color || INK, anchor: o.anchor || 'start', lh: o.lh || 1.32 });

addIcons({
  hinterschluessel: ico.key('#8a6a3a'),
  lasso: I(`<ellipse cx="30" cy="28" rx="20" ry="14" fill="none" stroke="#c8a060" stroke-width="5"/><path d="M46 36 Q54 50 44 58" stroke="#c8a060" stroke-width="5" fill="none"/>`),
  bueroschluessel: ico.key('#6a6a74', 'square'),
  ladenschluessel: ico.key('#a8843a', 'round'),
  dynamit: I(`<rect x="14" y="18" width="10" height="34" rx="3" fill="#c82a1a"/><rect x="26" y="18" width="10" height="34" rx="3" fill="#c82a1a"/><rect x="38" y="18" width="10" height="34" rx="3" fill="#c82a1a"/><rect x="12" y="30" width="38" height="6" fill="#3a2a1a"/>`),
  zuendschnur: I(`<path d="M10 50 Q20 20 32 34 T54 16" stroke="#3a3a3a" stroke-width="4" fill="none"/>`),
  ladung: I(`<rect x="14" y="22" width="10" height="34" rx="3" fill="#c82a1a"/><rect x="26" y="22" width="10" height="34" rx="3" fill="#c82a1a"/><rect x="38" y="22" width="10" height="34" rx="3" fill="#c82a1a"/><path d="M31 22 Q30 8 44 6" stroke="#3a3a3a" stroke-width="3" fill="none"/>`),
  streichhoelzer: ico.tool('match'),
  lupe: I(`<circle cx="26" cy="26" r="16" fill="#d0e8f0" fill-opacity="0.5" stroke="#8a6a3a" stroke-width="5"/><path d="M38 38 L56 56" stroke="#5a3a1a" stroke-width="7" stroke-linecap="round"/>`),
  spaten: ico.tool('shovel'),
});

// ===========================================================================
// Raum 1: Der Saloon
// ===========================================================================
const SCHUETZEN = [['Doc', [10, 8, 5]], ['Jesse', [9, 9, 7]], ['Wyatt', [10, 10, 3]]];
const KASSE = String(Math.max(...SCHUETZEN.map(([, t]) => t.reduce((a, b) => a + b, 0))));
const scheibe = (name, hits, cx) => {
  const k = 22;
  let out = '';
  for (let v = 1; v <= 10; v++) out += `<circle cx="${cx}" cy="250" r="${(11 - v) * k}" fill="${v % 2 ? '#f0e8d0' : '#2a2a2a'}" stroke="#8a7a5a" stroke-width="1"/>`;
  for (let v = 1; v <= 9; v += 2) out += `<text x="${cx}" y="${250 - (10.5 - v) * k + 7}" font-family="${F.serif}" font-size="15" text-anchor="middle" fill="${v % 2 ? '#2a2a2a' : '#f0e8d0'}">${v}</text>`;
  hits.forEach((v, i) => {
    const a = [0.6, 2.6, 4.4][i];
    const r = (10.5 - v) * k;
    out += `<circle cx="${cx + Math.cos(a) * r}" cy="${250 + Math.sin(a) * r}" r="7" fill="#6a1a0a" stroke="#fff" stroke-width="2"/>`;
  });
  return out + `<text x="${cx}" y="520" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">${name}</text>`;
};
const zielscheiben = papier(900, 560, SCHUETZEN.map(([n, h], i) => scheibe(n, h, 160 + i * 290)).join(''));
const wette = papier(600, 360, zeilen(['Die Wette von gestern Abend:', 'Wer am besten trifft, kriegt den Pott!', '', 'Der Gewinn liegt in der Kasse.', 'Code = die Punkte des Siegers.', '                     – Sam, Barkeeper'], 40, 70, 26, { font: F.hand }));
const SUIT = { s: ['♠', '#1a1a1a'], h: ['♥', '#c82a1a'], d: ['♦', '#c82a1a'], c: ['♣', '#1a1a1a'] };
const HAENDE = [['Doc', ['Ks', 'Kd', '7c', '7h', '2s']], ['Jesse', ['9c', '9d', '9h', '4s', 'Jc']], ['Belle', ['2h', '5h', '8h', 'Jh', 'Ah']], ['Wyatt', ['5c', '6d', '7s', '8h', '9s']]];
const POKERWORT = 'BELLE';
const karteSvg = (c, x, y) => {
  const r = c.slice(0, -1);
  const [sym, col] = SUIT[c.slice(-1)];
  return `<g transform="translate(${x} ${y})"><rect width="74" height="104" rx="8" fill="#fff" stroke="#888"/><text x="10" y="30" font-family="${F.serif}" font-size="26" font-weight="700" fill="${col}">${r}</text><text x="37" y="76" font-family="${F.serif}" font-size="40" text-anchor="middle" fill="${col}">${sym}</text></g>`;
};
const pokertisch = svg(900, 640, `<rect width="900" height="640" fill="#1a4a2a"/><ellipse cx="450" cy="320" rx="420" ry="290" fill="#2a6a3a" stroke="#5a3a1a" stroke-width="20"/>
  ${HAENDE.map(([n, cards], i) => `<text x="${i % 2 ? 640 : 250}" y="${i < 2 ? 110 : 390}" font-family="${F.title}" font-size="30" text-anchor="middle" fill="#f0e8c8">${n}</text>${cards.map((c, k) => karteSvg(c, (i % 2 ? 460 : 70) + k * 72, i < 2 ? 130 : 410)).join('')}`).join('')}`);
const pokerregeln = papier(560, 520, `${kopf(560, 'Hausregeln Poker')}${zeilen(['Rangfolge, von schwach nach stark:', '', '1. Ein Paar', '2. Zwei Paare', '3. Drilling (drei Gleiche)', '4. Straße (fünf in Folge)', '5. Flush (fünf einer Farbe)', '6. Full House', '7. Vierling'], 50, 120, 25)}`);
const hinterzimmerSchild = papier(520, 300, zeilen(['HINTERZIMMER', '', 'Nur für den Sieger der letzten Runde.', 'Kennwort: sein (oder ihr) Name.'], 260, 70, 26, { anchor: 'middle' }));
const kassenFront = svg(300, 260, `<rect width="300" height="260" fill="#a8843a"/><rect x="20" y="20" width="260" height="70" fill="#2a2a2a"/><text x="150" y="70" font-family="${F.mono}" font-size="40" text-anchor="middle" fill="#e8c040">$ 0.00</text>${Array.from({ length: 12 }, (_, i) => `<circle cx="${50 + (i % 6) * 40}" cy="${130 + Math.floor(i / 6) * 50}" r="15" fill="#f0e8d0" stroke="#5a4010" stroke-width="3"/>`).join('')}`);

const saloon = {
  id: 'c16r1',
  title: 'Der Saloon',
  intro: 'Staub, Spinnweben, ein verstimmtes Klavier. Der Saloon von Silver Creek sieht aus, als hätten die Gäste ihn mitten im Spiel verlassen. Hinter der Theke führt eine Tür ins Hinterzimmer.',
  auftrag: 'Finde den Weg durch das Hinterzimmer hinaus auf die Hauptstraße. Auf der Theke hat Sam, der Barkeeper, einen Zettel liegen lassen – ein guter Anfang.',
  outro: 'Der Flur führt dich hinaus auf die staubige Hauptstraße und geradewegs ins Sheriffbüro. Kaum bist du drin, fällt hinter dir die Tür ins Schloss – und der Riegel schnappt zu.',
  env: WEST_ENV({ lights: [{ pos: [0, 3.0, 0], color: '#ffc080', intensity: 2.4, dist: 9, shadow: true }, { pos: [1.6, 1.6, 1.6], color: '#ffe0a0', intensity: 1.0, dist: 4 }] }),
  items: { hinterschluessel: { name: 'Schlüssel zum Hinterzimmer', icon: 'hinterschluessel', desc: 'Lag in der Kasse.' } },
  views: { zielscheiben: { title: 'Zielscheiben', svg: zielscheiben }, wette: { title: 'Zettel', svg: wette }, pokertisch: { title: 'Pokertisch', svg: pokertisch }, pokerregeln: { title: 'Hausregeln', svg: pokerregeln }, hinterzimmer: { title: 'Schild', svg: hinterzimmerSchild } },
  locks: {
    kasse: { type: 'keypad', title: 'Registrierkasse', length: 2, code: KASSE, clues: ['wette', 'zielscheiben'],
      solve: [['give', 'hinterschluessel'], ['sound', 'chime'], ['say', 'Kling! Die Schublade springt heraus. Zwischen Dollarnoten liegt ein Schlüssel mit einem Anhänger: „Hinterzimmer“.']] },
    poker: { type: 'text', title: 'Hinterzimmer – Kennwort', length: POKERWORT.length, code: POKERWORT, clues: ['hinterzimmer', 'pokertisch', 'pokerregeln'],
      solve: gateWeiter('hinter_drin', 'Das Kennwort stimmt – das Buchstabenschloss klickt.', 'Abgeschlossen ist die Tür aber noch.', 'Die Tür zum Hinterzimmer knarrt auf. Dahinter führt ein Flur hinaus auf die Hauptstraße – direkt zum Sheriffbüro.') },
  },
  objects: [
    gate({ id: 'hintertuer', name: 'Hinterzimmertür', prop: 'door', at: { wall: 0, x: 1.6 }, p: { style: 'wood', color: '#4a2a14', deco: 'letters' }, lock: 'poker', item: 'hinterschluessel', flag: 'hinter_drin',
      useMsg: 'Der Schlüssel passt. Aber da ist noch ein Buchstabenschloss.', needItemMsg: 'Das Kennwort stimmt – aber die Tür ist noch abgeschlossen.', exitMsg: 'Die Tür zum Hinterzimmer knarrt auf. Dahinter führt ein Flur hinaus auf die Hauptstraße – direkt zum Sheriffbüro.', pre: [{ if: '!seen:hinterzimmer', do: [['view', 'hinterzimmer']] }] }),
    { prop: 'bar', at: { wall: 0, x: -0.8, z: 0.05 }, p: { w: 2.4 } },
    { prop: 'counter', at: { wall: 0, x: -0.8, z: 1.1 }, p: { w: 2.6 } },
    locked('kasse', 'Registrierkasse', 'box', { wall: 0, x: -1.6, y: 1.06, z: 0.95 }, 'kasse', 'Ein paar Dollar. Die gehören dir nicht.', { w: 0.4, h: 0.3, d: 0.3, mat: 'metal', color: '#a8843a', front: kassenFront }),
    looker('wette', 'Zettel', 'paper', { wall: 0, x: -0.4, y: 1.07, z: 1.0 }, 'wette', { flat: true, w: 0.24, h: 0.15, svg: wette }),
    { prop: 'piano', at: { wall: 1, x: 0.4, z: 0.05 } },
    { prop: 'cowboyhat', at: { wall: 1, x: -1.6, y: 1.6, z: 0.15 }, p: { color: '#3a2a1a' } },
    looker('scheiben', 'Zielscheiben', 'paper', { wall: 2, x: 0.6, y: 1.2, z: 0.02 }, 'zielscheiben', { w: 1.2, h: 0.75, svg: zielscheiben }),
    { prop: 'barrel', at: { wall: 2, x: -1.8, z: 0.4 }, p: { color: '#5a3a1a' } },
    looker('poker', 'Pokertisch', 'paper', { wall: 3, x: 0, y: 0.77, z: 0.9 }, 'pokertisch', { flat: true, w: 0.8, h: 0.57, svg: pokertisch }),
    { prop: 'table', at: { wall: 3, x: 0, z: 0.5 }, p: { w: 1.4, d: 1.0, color: '#3a2414' } },
    { prop: 'chair', at: { wall: 3, x: -1.0, z: 1.0 }, p: { color: '#4a2a14' } },
    { prop: 'chair', at: { wall: 3, x: 1.0, z: 1.0 }, p: { color: '#4a2a14' } },
    looker('regeln', 'Hausregeln', 'paper', { wall: 3, x: 1.9, y: 1.4, z: 0.02 }, 'pokerregeln', { w: 0.44, h: 0.4, svg: pokerregeln }),
    { prop: 'wagonwheel', at: { ceiling: true, x: 0, z: 0 }, p: { r: 0.6 } },
    { prop: 'cobweb', at: { wall: 2, x: 2.6, y: 2.9 } },
  ],
  hints: [
    hint('ok:kasse', 'Auf der Theke liegt ein Zettel des Barkeepers.', 'An der Wand hängen drei Zielscheiben. Die Ringe zählen von außen 1 bis zur Mitte 10 (beschriftet sind nur die ungeraden). Addiere die Treffer jedes Schützen.', 'Doc 23, Jesse 25, Wyatt 23 – Jesse gewinnt: 25.'),
    hint('hinter_drin', 'Der Schlüssel aus der Kasse …', 'passt in die Hinterzimmertür.', 'Benutze ihn an der Tür.'),
    hint('ok:poker', 'Das Kennwort ist der Name des Siegers der letzten Pokerrunde.', 'Vergleiche die Hände am Tisch mit den Hausregeln.', 'Belle hat einen Flush – der schlägt Wyatts Straße, Jesses Drilling und Docs zwei Paare. Kennwort: BELLE.'),
  ],
  solution: [['click', 'wette'], ['click', 'scheiben'], ['click', 'kasse'], ['code', 'kasse', KASSE], ['use', 'hinterschluessel', 'hintertuer'], ['click', 'hintertuer'], ['click', 'poker'], ['click', 'regeln'], ['click', 'hintertuer'], ['code', 'poker', POKERWORT]],
};

// ===========================================================================
// Raum 2: Das Sheriffbüro
// ===========================================================================
const STECKBRIEFE = [['Black Bart', 500, false], ['Kid Curry', 250, true], ['Rosa Diaz', 150, false], ['Dutch Hale', 300, true], ['Ike Clanton', 75, false]];
const PRAEMIE = String(STECKBRIEFE.filter((s) => !s[2]).reduce((a, s) => a + s[1], 0));
const steckbrief = ([n, b, g]) => papier(400, 560, `<text x="200" y="70" font-family="${F.title}" font-size="54" text-anchor="middle" fill="${INK}">WANTED</text><rect x="100" y="100" width="200" height="200" fill="#c8b890"/><circle cx="200" cy="180" r="50" fill="#8a7050"/><path d="M130 300 Q200 220 270 300 Z" fill="#8a7050"/><path d="M140 150 H260 L240 130 H160 Z" fill="#3a2a1a"/>
  <text x="200" y="350" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">${esc(n)}</text><text x="200" y="420" font-family="${F.serif}" font-size="26" text-anchor="middle" fill="${INK}">Belohnung</text><text x="200" y="470" font-family="${F.title}" font-size="44" text-anchor="middle" fill="#8a1a0a">$ ${b}</text>
  ${g ? `<g transform="rotate(-18 200 280)"><rect x="70" y="240" width="260" height="80" fill="none" stroke="#c82a1a" stroke-width="8"/><text x="200" y="300" font-family="${F.title}" font-size="54" text-anchor="middle" fill="#c82a1a">GEFASST</text></g>` : ''}`, '#e8d8a8');
const sheriffNotiz = papier(560, 320, zeilen(['Schreibtisch-Schublade:', 'Die Summe aller Belohnungen für die,', 'die noch frei herumlaufen.', '                  – Sheriff Dawson'], 40, 70, 26, { font: F.hand }));
const sattel = papier(520, 360, `${kopf(520, 'Brandzeichen am Sattel')}<text x="260" y="200" font-family="${F.title}" font-size="60" text-anchor="middle" fill="#5a2a0a">Lightning</text><text x="260" y="270" font-family="${F.serif}" font-size="32" text-anchor="middle" fill="${INK}">geboren 1868</text>`);
const riegelzettel = papier(520, 300, zeilen(['Riegel der Bürotür:', 'Ich nehme das Geburtsjahr', 'meines treuen Pferdes.', 'Das vergesse ich nie.'], 40, 70, 28, { font: F.hand }));
const RIEGEL = '1868';

const sheriff = {
  id: 'c16r2',
  title: 'Das Sheriffbüro',
  intro: 'Ein Schreibtisch, Steckbriefe an der Wand, hinter Gitterstäben eine leere Zelle. Die Bürotür ist von innen verriegelt – und abgeschlossen. Den Schlüssel siehst du sofort: Er hängt in der Zelle an einem Nagel.',
  auftrag: 'Hol dir den Büroschlüssel aus der Zelle und öffne den Riegel der Bürotür. Die Notiz des Sheriffs auf dem Schreibtisch ist ein guter Anfang.',
  outro: 'Endlich wieder frische Luft. Gegenüber lockt Miller’s Store – im Gemischtwarenladen hat Opa Eli früher seine Vorräte gekauft.',
  env: WEST_ENV({ wall: { type: 'planks', base: '#8a6a44' }, lights: [{ pos: [0, 3.0, 0], color: '#ffd090', intensity: 2.2, dist: 9, shadow: true }] }),
  items: { lasso: { name: 'Lasso', icon: 'lasso', desc: 'Ein festes Seil mit Schlinge.' }, bueroschluessel: { name: 'Büroschlüssel', icon: 'bueroschluessel', desc: 'Endlich!' } },
  views: { ...Object.fromEntries(STECKBRIEFE.map((s, i) => ['brief' + i, { title: 'Steckbrief', svg: steckbrief(s) }])), notiz: { title: 'Notiz', svg: sheriffNotiz }, sattel: { title: 'Sattel', svg: sattel }, riegelzettel: { title: 'Zettel an der Tür', svg: riegelzettel } },
  locks: {
    schublade: { type: 'keypad', title: 'Schreibtischschublade', length: 3, code: PRAEMIE, clues: ['notiz', ...STECKBRIEFE.map((_, i) => 'brief' + i)],
      solve: [['give', 'lasso'], ['sound', 'unlock'], ['say', 'Die Schublade gleitet auf. Darin: ein aufgerolltes Lasso – damit ließe sich so manches aus der Ferne angeln.']] },
    riegel: { type: 'keypad', title: 'Riegelschloss', length: 4, code: RIEGEL, clues: ['riegelzettel', 'sattel'],
      solve: gateWeiter('buero_drin', 'Der Riegel schnappt zurück.', 'Jetzt fehlt nur noch der Büroschlüssel.', 'Die Bürotür schwingt auf. Gegenüber leuchtet das Schild des Gemischtwarenladens.') },
  },
  objects: [
    gate({ id: 'buerotuer', name: 'Bürotür', prop: 'door', at: { wall: 0, x: 0.6 }, p: { style: 'wood', color: '#5a3a1a', deco: 'keypad' }, lock: 'riegel', item: 'bueroschluessel', flag: 'buero_drin',
      useMsg: 'Der Schlüssel dreht sich. Jetzt noch der Riegel.', needItemMsg: 'Der Riegel ist offen – aber die Tür ist noch abgeschlossen.', exitMsg: 'Die Bürotür schwingt auf. Gegenüber leuchtet das Schild des Gemischtwarenladens.' }),
    looker('riegelzettel', 'Zettel an der Tür', 'paper', { wall: 0, x: -0.4, y: 1.4, z: 0.02 }, 'riegelzettel', { w: 0.36, h: 0.21, svg: riegelzettel }),
    ...STECKBRIEFE.map((s, i) => looker('brief' + i, 'Steckbrief', 'paper', { wall: 1, x: -2.0 + i * 1.0, y: 1.4, z: 0.02 }, 'brief' + i, { w: 0.4, h: 0.56, svg: steckbrief(s) })),
    locked('schreibtisch', 'Schreibtisch', 'desk', { wall: 2, x: 0, z: 0.4 }, 'schublade', 'Nur alte Akten.', { w: 1.6, color: '#4a2a14', lockDrawer: true }),
    looker('notiz', 'Notiz', 'paper', { wall: 2, x: -0.3, y: 0.77, z: 0.7 }, 'notiz', { flat: true, w: 0.24, h: 0.14, svg: sheriffNotiz }),
    { prop: 'cowboyhat', at: { wall: 2, x: 0.5, y: 0.77, z: 0.6 }, p: { color: '#2a1a10' } },
    { prop: 'chair', at: { wall: 2, x: 0, z: 1.3 }, p: { color: '#4a2a14' } },
    { id: 'zelle', name: 'Zelle', prop: 'jailbars', at: { wall: 3, x: 0, z: 1.3 }, p: { w: 3.2, h: 2.6, door: 0 }, rules: [
      { use: 'lasso', if: '!has:bueroschluessel&!buero_drin', do: [['take', 'lasso'], ['give', 'bueroschluessel'], ['sound', 'pickup'], ['say', 'Du wirfst das Lasso durch die Gitterstäbe. Beim dritten Versuch verfängt es sich am Schlüsselring – du ziehst ihn heraus!']] },
      { if: '!has:bueroschluessel&!buero_drin', do: [['say', 'Der Schlüssel hängt an einem Nagel hinten in der Zelle. Mit dem Arm kommst du nicht heran – viel zu weit.']] },
      { do: [['say', 'Eine leere Zelle.']] },
    ] },
    { prop: 'bunk', at: { wall: 3, x: -0.8, z: 0.1 } },
    { prop: 'box', at: { wall: 3, x: 0.9, y: 1.4, z: 0.03 }, p: { w: 0.04, h: 0.04, d: 0.06, mat: 'metal', color: '#3a3a3a' } },
    looker('sattel', 'Sattel', 'box', { wall: 1, x: 2.4, y: 0.7, z: 0.3 }, 'sattel', { w: 0.6, h: 0.3, d: 0.5, color: '#6a3a1a' }),
    { prop: 'sidetable', at: { wall: 1, x: 2.4, z: 0.05 }, p: { color: '#4a2a14' } },
  ],
  hints: [
    hint('ok:schublade', 'Auf dem Schreibtisch liegt eine Notiz des Sheriffs.', 'Prüfe alle Steckbriefe: Wer ist noch nicht gefasst?', 'Black Bart 500 + Rosa Diaz 150 + Ike Clanton 75 = 725.'),
    hint('has:bueroschluessel|buero_drin', 'Der Schlüssel hängt in der Zelle, zu weit weg.', 'Mit einem Lasso könntest du ihn angeln.', 'Benutze das Lasso an der Zelle.'),
    hint('ok:riegel', 'Der Zettel an der Tür spricht von einem Pferd.', 'Auf dem Sattel steht der Name des Pferdes.', 'Lightning, geboren 1868.'),
  ],
  solution: [['click', 'notiz'], ...STECKBRIEFE.map((_, i) => ['click', 'brief' + i]), ['click', 'schreibtisch'], ['code', 'schublade', PRAEMIE], ['use', 'lasso', 'zelle'], ['use', 'bueroschluessel', 'buerotuer'], ['click', 'riegelzettel'], ['click', 'sattel'], ['click', 'buerotuer'], ['code', 'riegel', RIEGEL]],
};

// ===========================================================================
// Raum 3: Der Gemischtwarenladen
// ===========================================================================
const PREISE = [['Mehl', 'Sack', 115], ['Bohnen', 'Dose', 35], ['Kerzen', 'Stück', 15], ['Kaffee', 'Pfund', 75], ['Zucker', 'Pfund', 20], ['Nägel', 'Dutzend', 10], ['Seife', 'Stück', 25], ['Tabak', 'Beutel', 40]];
const LISTE = [['Mehl', 2], ['Bohnen', 1], ['Kerzen', 3], ['Kaffee', 1]];
const RECHNUNG = String(LISTE.reduce((a, [n, k]) => a + k * PREISE.find((p) => p[0] === n)[2], 0));
const cent = (c) => (c >= 100 ? `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}` : `${c} ¢`);
const preisRegal = (items) => papier(700, 460, `${kopf(700, 'Preise – Miller’s Store')}${items.map(([n, u, c], i) => `<text x="60" y="${140 + i * 74}" font-family="${F.title}" font-size="32" fill="${INK}">${n}</text><text x="320" y="${140 + i * 74}" font-family="${F.serif}" font-size="26" fill="#4a3a2a">pro ${u}</text><text x="640" y="${140 + i * 74}" font-family="${F.title}" font-size="34" text-anchor="end" fill="#8a1a0a">${cent(c)}</text>`).join('')}`);
const einkaufsliste = papier(500, 460, `${zeilen(['Witwe Miller – anschreiben!', '', '2 Sack Mehl', '1 Dose Bohnen', '3 Kerzen', '1 Pfund Kaffee'], 40, 70, 28, { font: F.hand })}${zeilen(['Kasse öffnet mit dem Betrag', 'in Cent.'], 40, 380, 24, { font: F.hand, color: '#6a1a0a' })}`);
const zeitung = papier(720, 560, `<text x="360" y="70" font-family="${F.title}" font-size="44" text-anchor="middle" fill="${INK}">SILVER CREEK GAZETTE</text><path d="M30 90 H690" stroke="${INK}" stroke-width="3"/>
  <text x="360" y="150" font-family="${F.title}" font-size="36" text-anchor="middle" fill="${INK}">ÜBERFALL AUF MILLER’S STORE!</text>${zeilen(['Gestern wurde der Laden ausgeraubt –', 'genau eine Dreiviertelstunde, bevor die', 'Postkutsche um 3 Uhr nachmittags eintraf.', 'Die Ladenuhr blieb im Handgemenge stehen.', '', 'Mr. Miller hat seitdem ein neues Schloss:', 'Die Hintertür öffnet sich nur, wenn man die', 'Uhr auf die Zeit des Überfalls stellt.'], 50, 220, 25)}`, '#ece4d0');
const UEBERFALL = ['2', '15'];
const kassenFront2 = svg(300, 260, `<rect width="300" height="260" fill="#8a6a3a"/><rect x="20" y="20" width="260" height="70" fill="#2a2a2a"/><text x="150" y="70" font-family="${F.mono}" font-size="40" text-anchor="middle" fill="#e8c040">MILLER</text>${Array.from({ length: 12 }, (_, i) => `<circle cx="${50 + (i % 6) * 40}" cy="${130 + Math.floor(i / 6) * 50}" r="15" fill="#f0e8d0" stroke="#5a4010" stroke-width="3"/>`).join('')}`);

const laden = {
  id: 'c16r3',
  title: 'Der Gemischtwarenladen',
  intro: 'Regale bis unter die Decke: Mehl, Bohnen, Nägel, Kerzen. Auf dem Tresen eine Kasse, an der Wand eine stehengebliebene Uhr. Die Hintertür hat ein seltsames Uhrenschloss.',
  auftrag: 'Öffne die Hintertür des Ladens – sie braucht Mr. Millers Schlüssel und die richtige Uhrzeit. Die Einkaufsliste auf dem Tresen ist ein guter Anfang.',
  outro: 'Hinter dem Laden windet sich ein Pfad den Hügel hinauf zur alten Silbermine, in der Opa Eli einst geschürft hat.',
  env: WEST_ENV({ wall: { type: 'planks', base: '#9a7a50' }, lights: [{ pos: [0, 3.0, 0], color: '#fff0d0', intensity: 2.2, dist: 9, shadow: true }] }),
  items: { ladenschluessel: { name: 'Ladenschlüssel', icon: 'ladenschluessel', desc: 'Mr. Millers Schlüssel.' } },
  views: { regal1: { title: 'Preisschild', svg: preisRegal(PREISE.slice(0, 4)) }, regal2: { title: 'Preisschild', svg: preisRegal(PREISE.slice(4)) }, liste: { title: 'Einkaufsliste', svg: einkaufsliste }, zeitung: { title: 'Zeitung', svg: zeitung } },
  locks: {
    kasse: { type: 'keypad', title: 'Ladenkasse', length: 3, code: RECHNUNG, clues: ['liste', 'regal1'],
      solve: [['give', 'ladenschluessel'], ['sound', 'chime'], ['say', 'Kling! In der Kassenschublade liegt Mr. Millers Schlüsselbund. Ein Schlüssel trägt die Aufschrift „Hintertür“.']] },
    uhr: { type: 'clock', title: 'Uhrenschloss der Hintertür', wheels: 2, alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']], code: UEBERFALL, clues: ['zeitung'],
      solve: gateWeiter('laden_drin', 'Die Zeiger rasten ein.', 'Jetzt braucht die Hintertür nur noch ihren Schlüssel.', 'Die Hintertür öffnet sich. Ein Pfad führt zum Eingang der alten Silbermine.') },
  },
  objects: [
    gate({ id: 'hintertuer', name: 'Hintertür', prop: 'door', at: { wall: 0, x: 1.0 }, p: { style: 'wood', color: '#5a3a1a', deco: 'keyhole' }, lock: 'uhr', item: 'ladenschluessel', flag: 'laden_drin',
      useMsg: 'Der Schlüssel passt. Jetzt noch die Uhr.', needItemMsg: 'Die Uhr steht richtig – aber abgeschlossen ist die Tür noch.', exitMsg: 'Die Hintertür öffnet sich. Ein Pfad führt zum Eingang der alten Silbermine.' }),
    { prop: 'wallclock', at: { wall: 0, x: -1.0, y: 2.0, z: 0.02 }, p: { r: 0.25, art: 'uhrface' } },
    { prop: 'counter', at: { wall: 1, x: 0, z: 1.0 }, p: { w: 2.6 } },
    locked('kasse', 'Ladenkasse', 'box', { wall: 1, x: 0.6, y: 1.06, z: 0.85 }, 'kasse', 'Ein paar Münzen.', { w: 0.4, h: 0.3, d: 0.3, mat: 'metal', color: '#8a6a3a', front: kassenFront2 }),
    looker('liste', 'Einkaufsliste', 'paper', { wall: 1, x: -0.6, y: 1.07, z: 0.9 }, 'liste', { flat: true, w: 0.2, h: 0.18, svg: einkaufsliste }),
    { prop: 'bookshelf', at: { wall: 2, x: -1.0, z: 0.05 }, p: { w: 1.6, h: 2.2 } },
    looker('regal1', 'Preisschild', 'paper', { wall: 2, x: -1.0, y: 2.3, z: 0.02 }, 'regal1', { w: 0.6, h: 0.39, svg: preisRegal(PREISE.slice(0, 4)) }),
    looker('regal2', 'Preisschild', 'paper', { wall: 2, x: 1.2, y: 1.5, z: 0.02 }, 'regal2', { w: 0.6, h: 0.39, svg: preisRegal(PREISE.slice(4)) }),
    { prop: 'barrel', at: { wall: 2, x: 1.0, z: 0.4 }, p: { color: '#6a4a2a' } },
    { prop: 'barrel', at: { wall: 2, x: 1.8, z: 0.4 }, p: { color: '#6a4a2a' } },
    { prop: 'crate', at: { wall: 3, x: -1.6, z: 0.4 }, p: { s: 0.5 } },
    { prop: 'barrel', at: { wall: 3, x: -0.8, z: 0.4 }, p: { color: '#6a4a2a' } },
    looker('zeitung', 'Zeitung', 'paper', { wall: 3, x: 0.8, y: 0.62, z: 0.3 }, 'zeitung', { flat: true, w: 0.4, h: 0.31, svg: zeitung }),
    { prop: 'crate', at: { wall: 3, x: 0.8, z: 0.3 }, p: { s: 0.6 } },
    { prop: 'lantern', at: { wall: 3, x: 2.2, y: 0, z: 0.4 }, p: { lit: true } },
  ],
  hints: [
    hint('ok:kasse', 'Auf dem Tresen liegt die Einkaufsliste der Witwe Miller.', 'Die Preise stehen an den Schildern über den Regalen.', '2 × 115 + 35 + 3 × 15 + 75 = 385 Cent.'),
    hint('ok:uhr', 'Die Zeitung berichtet vom Überfall.', 'Die Postkutsche kam um 3 Uhr, der Überfall eine Dreiviertelstunde früher.', 'Stelle das Uhrenschloss auf 2:15.'),
    hint('laden_drin', 'Der Ladenschlüssel …', 'gehört in die Hintertür.', 'Benutze den Schlüssel an der Hintertür.'),
  ],
  solution: [['click', 'liste'], ['click', 'regal1'], ['click', 'regal2'], ['click', 'kasse'], ['code', 'kasse', RECHNUNG], ['use', 'ladenschluessel', 'hintertuer'], ['click', 'zeitung'], ['click', 'hintertuer'], ['code', 'uhr', UEBERFALL]],
};
laden.views.uhrface = { title: 'Ladenuhr', svg: svg(400, 400, `<circle cx="200" cy="200" r="196" fill="#5a3a1a"/><circle cx="200" cy="200" r="176" fill="#f0e8d0"/>${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<text x="${200 + Math.sin(a) * 145}" y="${212 - Math.cos(a) * 145}" font-family="${F.serif}" font-size="34" text-anchor="middle" fill="${INK}">${i || 12}</text>`; }).join('')}<path d="M200 200 L255 177" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M200 200 L320 200" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="200" r="9" fill="${INK}"/><path d="M150 330 L250 300" stroke="#8a8a8a" stroke-width="3"/>`) };

// ===========================================================================
// Raum 4: Die Silbermine
// ===========================================================================
const WEICHEN_CODE = '100100';
const weg = (x1, y1, x2, y2, lbl) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#5a4a3a" stroke-width="10"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="#c8b898" stroke-width="3" stroke-dasharray="10 8"/>${lbl ? `<text x="${x1 + (x2 - x1) * 0.38 + (y2 > y1 ? 22 : y2 < y1 ? -22 : 0)}" y="${y1 + (y2 - y1) * 0.38 - 10}" font-family="${F.hand}" font-size="22" text-anchor="middle" fill="#2a4a8a" stroke="#e8d8b0" stroke-width="5" paint-order="stroke">${lbl}</text>` : ''}`;
const knoten = (x, y, t, col = '#e8d8b0') => `<circle cx="${x}" cy="${y}" r="28" fill="${col}" stroke="#3a2a1a" stroke-width="3"/><text x="${x}" y="${y + 8}" font-family="${F.title}" font-size="22" text-anchor="middle" fill="${INK}">${t}</text>`;
const ziel = (x, y, t, col) => `<rect x="${x - 70}" y="${y - 24}" width="140" height="48" rx="8" fill="${col}"/><text x="${x}" y="${y + 8}" font-family="${F.serif}" font-size="21" text-anchor="middle" fill="#fff">${t}</text>`;
const streckenplan = papier(960, 640, `${kopf(960, 'Streckenplan der Silbermine', 56, 32)}
  ${weg(70, 330, 200, 330)}${weg(200, 330, 360, 200, 'gerade')}${weg(200, 330, 360, 460, 'abbiegen')}
  ${weg(360, 200, 520, 120, 'gerade')}${weg(360, 200, 520, 260, 'abbiegen')}
  ${weg(360, 460, 520, 460, 'gerade')}${weg(360, 460, 480, 590, 'abbiegen')}
  ${weg(520, 460, 680, 380, 'gerade')}${weg(520, 460, 680, 560, 'abbiegen')}
  ${weg(680, 560, 840, 560, 'gerade')}${weg(680, 560, 800, 460, 'abbiegen')}
  ${weg(680, 380, 840, 300, 'gerade')}${weg(680, 380, 840, 400, 'abbiegen')}
  ${knoten(200, 330, 'W1')}${knoten(360, 200, 'W2')}${knoten(360, 460, 'W3')}${knoten(520, 460, 'W4')}${knoten(680, 560, 'W5')}${knoten(680, 380, 'W6')}
  <circle cx="70" cy="330" r="22" fill="#c8a040"/><text x="70" y="290" font-family="${F.serif}" font-size="20" text-anchor="middle" fill="${INK}">Lore</text>
  ${ziel(560, 120, 'Einsturz', '#8a2a1a')}${ziel(560, 260, 'Wasser', '#2a5a8a')}${ziel(480, 600, 'Sackgasse', '#6a6a6a')}${ziel(860, 300, 'Abgrund', '#3a3a3a')}${ziel(860, 400, 'Sackgasse', '#6a6a6a')}${ziel(860, 560, 'AUSGANG', '#2a7a2a')}${ziel(800, 460, 'Kreisbahn', '#6a6a6a')}`);
const weichenSchild = papier(560, 300, zeilen(['Hebel umgelegt = abbiegen.', 'Weichen, über die die Lore nicht fährt,', 'bleiben auf gerade.'], 280, 100, 26, { anchor: 'middle' }));

const mine = {
  id: 'c16r4',
  title: 'Die Silbermine',
  intro: 'Feuchte Felswände, knarrende Stützbalken, das Tropfen von Wasser. Eine Lore steht auf den Schienen. Der Hauptstollen ist verschüttet – aber vielleicht führt ein anderer Weg hinaus.',
  auftrag: 'Bring die Lore sicher aus der Mine: Der Stollen muss frei werden, und die Weichen müssen richtig stehen. Sieh dir zuerst den Streckenplan an der Wand an.',
  outro: 'Die Lore rattert den Hang hinunter und kommt mitten in der Stadt zum Stehen – direkt vor der Silver Creek Bank, in der Opa Eli laut Notar etwas hinterlegt hat.',
  env: WEST_ENV({ size: [6.6, 6.6, 3.2], wall: { type: 'sandstone', base: '#5a4a3a' }, floor: { type: 'stonefloor', base: '#4a3e34' }, ceiling: { type: 'beams', base: '#3a2a1a' }, rough: 0.1, fog: '#0a0806', ambient: 0.14, lights: [{ pos: [0, 2.8, 0], color: '#ffb060', intensity: 1.8, dist: 8, shadow: true }, { pos: [-2.0, 1.4, 1.6], color: '#ff9040', intensity: 1.2, dist: 4 }] }),
  items: { dynamit: { name: 'Dynamit', icon: 'dynamit', desc: 'Drei Stangen. Vorsicht!' }, zuendschnur: { name: 'Zündschnur', icon: 'zuendschnur', desc: 'Eine Rolle Zündschnur.' }, ladung: { name: 'Sprengladung', icon: 'ladung', desc: 'Dynamit mit Zündschnur.' }, streichhoelzer: { name: 'Streichhölzer', icon: 'streichhoelzer', desc: 'Eine Schachtel, noch trocken.' } },
  views: { streckenplan: { title: 'Streckenplan', svg: streckenplan }, weichenschild: { title: 'Schild', svg: weichenSchild } },
  combos: [{ a: 'dynamit', b: 'zuendschnur', do: [['take', 'dynamit'], ['take', 'zuendschnur'], ['give', 'ladung'], ['sound', 'click'], ['say', 'Du steckst die Zündschnur vorsichtig ins Dynamit.']] }],
  locks: {
    weichen: { type: 'switches', title: 'Weichenhebel', rows: 2, cols: 3, look: 'lever', cells: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'], code: WEICHEN_CODE, clues: ['streckenplan', 'weichenschild'], hint: 'Lege die Hebel um, deren Weiche abbiegen soll.',
      solve: [['sound', 'mech'], ['if', 'frei', [['say', 'Klack, klack. Weichen gestellt, Weg frei – jetzt nur noch in die Lore!']], [['say', 'Klack, klack. Die Weichen stehen. Fehlt nur noch ein Weg durch das Geröll.']]]] },
  },
  objects: [
    { id: 'geroell', name: 'Verschütteter Stollen', prop: 'rubble', at: { wall: 0, x: 0 }, show: '!frei', p: { color: '#6a5a4a' }, rules: [
      { use: 'ladung', if: 'has:streichhoelzer', do: [['take', 'ladung'], ['set', 'frei'], ['sound', 'stone'], ['say', 'Du legst die Ladung, zündest die Schnur und rennst in Deckung. KAWUMM! Staub, Steine – und dahinter: Schienen, die ins Freie führen.']] },
      { use: 'ladung', do: [['say', 'Womit willst du die Zündschnur anzünden?']] },
      { use: 'dynamit', do: [['say', 'Ohne Zündschnur? Lieber nicht.']] },
      { do: [['say', 'Ein Haufen Geröll versperrt den Stollen nach draußen. Mit bloßen Händen keine Chance.']] },
    ] },
    { prop: 'door', at: { wall: 0, x: 0 }, show: 'frei', p: { style: 'stone', color: '#4a3e34', open: 'frei' } },
    { prop: 'rails', at: { wall: 1, x: 0, z: 0.9 }, p: { len: 5.0 } },
    { id: 'lore', name: 'Lore', prop: 'minecart', at: { wall: 1, x: 0.6, z: 0.9 }, p: { ore: true }, rules: [
      { if: 'ok:weichen&frei', do: EXIT_FX('Du springst in die Lore und löst die Bremse. Sie rattert durch den gesprengten Stollen, über die Weichen – und hinaus ins grelle Sonnenlicht!', 'mech') },
      { if: '!frei', do: [['say', 'Die Lore steht bereit. Aber der Weg nach draußen ist verschüttet.']] },
      { do: [['say', 'Bevor du losfährst: Stehen die Weichen richtig? Ein falscher Abzweig, und du landest im Abgrund.']] },
    ] },
    looker('plan', 'Streckenplan', 'paper', { wall: 2, x: -0.8, y: 1.2, z: 0.02 }, 'streckenplan', { w: 0.96, h: 0.64, svg: streckenplan }),
    { id: 'hebel', name: 'Weichenhebel', prop: 'valvepanel', at: { wall: 2, x: 1.4, y: 0.8, z: 0.02 }, rules: [{ if: '!ok:weichen', do: [['lock', 'weichen']] }, { do: [['say', 'Die Weichen stehen.']] }] },
    looker('schild', 'Schild', 'paper', { wall: 2, x: 1.4, y: 1.9, z: 0.02 }, 'weichenschild', { w: 0.5, h: 0.27, svg: weichenSchild }),
    search('kiste', 'Kiste „VORSICHT“', 'crate', { wall: 3, x: -1.4, z: 0.4 }, 'dynamit', 'In Stroh gebettet: drei Stangen Dynamit.', 'Nur Stroh.', { s: 0.7 }),
    pickup('schnur', 'Zündschnur', 'rope', { wall: 3, x: 0.2, y: 0, z: 0.3 }, 'zuendschnur', 'Eine Rolle Zündschnur.'),
    search('laterne', 'Grubenlampe', 'lantern', { wall: 3, x: 1.6, y: 1.0, z: 0.1 }, 'streichhoelzer', 'Neben der Lampe klemmt eine Schachtel Streichhölzer.', 'Die Lampe flackert.', { lit: true }),
    ...[-2.2, 2.2].map((x) => ({ prop: 'box', at: { wall: 1, x, z: 0.05 }, p: { w: 0.2, h: 3.2, d: 0.2, color: '#5a3a1a' } })),
    { prop: 'box', at: { wall: 1, x: 0, y: 2.9, z: 0.05 }, p: { w: 4.6, h: 0.2, d: 0.2, color: '#5a3a1a' } },
    { prop: 'crystals', at: { wall: 1, x: -1.6, z: 0.2 }, p: { color: '#d0d8e0', n: 3, h: 0.3 } },
  ],
  hints: [
    hint('ok:weichen', 'An der Wand hängt ein Streckenplan.', 'Finde den einzigen Weg von der Lore zum Ausgang. Das Schild erklärt die Hebel.', 'W1 abbiegen, W3 gerade, W4 abbiegen, W5 gerade – Hebel W1 und W4.'),
    hint('frei', 'Der Stollen ist verschüttet. Hier wurde gesprengt …', 'Dynamit liegt in der Kiste, Zündschnur am Boden, Streichhölzer bei der Lampe.', 'Kombiniere Dynamit und Zündschnur und benutze die Ladung am Geröll.'),
    hint('raus', 'Weichen gestellt, Stollen frei?', 'Dann ab in die Lore!', 'Klicke auf die Lore.'),
  ],
  solution: [['click', 'plan'], ['click', 'schild'], ['click', 'hebel'], ['code', 'weichen', WEICHEN_CODE], ['click', 'kiste'], ['click', 'schnur'], ['click', 'laterne'], ['combine', 'dynamit', 'zuendschnur'], ['use', 'ladung', 'geroell'], ['click', 'lore']],
};

// ===========================================================================
// Raum 5: Die Bank
// ===========================================================================
const KONTEN = [['318', 'J. McCoy', '1200 Dollar'], ['742', 'M. O’Hara', '75 Unzen Gold'], ['105', 'U. S. Grant', '1450 Dollar'], ['569', 'B. Weller', '60 Unzen Gold']];
const REICHSTER = '742';
const kontobuch = papier(800, 480, `${kopf(800, 'Kontobuch – Silver Creek Bank')}${KONTEN.map(([n, k, b], i) => `<text x="60" y="${150 + i * 70}" font-family="${F.mono}" font-size="28" fill="${INK}">Nr. ${n}</text><text x="250" y="${150 + i * 70}" font-family="${F.hand}" font-size="32" fill="${INK}">${esc(k)}</text><text x="740" y="${150 + i * 70}" font-family="${F.serif}" font-size="28" text-anchor="end" fill="#2a4a1a">${b}</text>`).join('')}`);
const kurstafel = svg(600, 360, `<rect width="600" height="360" fill="#1a2a1a"/><rect x="14" y="14" width="572" height="332" fill="none" stroke="#c9a23a" stroke-width="4"/>${zeilen(['Ankaufskurs heute:', '', '1 Unze Gold = 20 Dollar'], 300, 100, 34, { anchor: 'middle', color: '#f0e8d0', font: F.hand })}`);
const tresorschild = papier(560, 300, zeilen(['TRESOR', 'Zahlenrad: Kontonummer des', 'reichsten Kunden.', 'Zeitschloss: Die Uhrzeit steht im', 'Kleingedruckten unserer Banknoten.'], 280, 70, 26, { anchor: 'middle' }));
const ZEIT = ['4', '10'];
const banknote = (micro) => svg(800, 380, `<rect width="800" height="380" fill="#c8d8b0"/><rect x="20" y="20" width="760" height="340" rx="16" fill="none" stroke="#2a4a2a" stroke-width="6"/><ellipse cx="400" cy="190" rx="110" ry="130" fill="#a8c098"/><circle cx="400" cy="160" r="50" fill="#6a8a5a"/><text x="140" y="110" font-family="${F.title}" font-size="60" fill="#2a4a2a">20</text><text x="660" y="320" font-family="${F.title}" font-size="60" fill="#2a4a2a">20</text><text x="400" y="340" font-family="${F.title}" font-size="26" text-anchor="middle" fill="#2a4a2a">SILVER CREEK BANK</text>
  <path d="M120 250 H320" stroke="#5a7a4a" stroke-width="3"/>${micro ? `<text x="220" y="246" font-family="${F.mono}" font-size="20" text-anchor="middle" fill="#1a2a1a">ZEITSCHLOSS: 10 NACH 4</text>` : ''}`);

const bank = {
  id: 'c16r5',
  title: 'Die Bank',
  intro: 'Marmorboden, ein Schalter mit Messinggitter, dahinter der berühmte Tresor von Silver Creek. Opa Eli hat hier einst etwas hinterlegt – so steht es im Brief des Notars. Der Tresor hat ein Zahlenrad und ein Zeitschloss.',
  auftrag: 'Öffne den Tresor mit seinem Zahlenrad und seinem Zeitschloss. Das Schild neben dem Tresor verrät, was beide verlangen.',
  outro: 'Mit Opa Elis Schatzkarte in der Tasche machst du dich auf den Weg zur Hütte am Coyote Creek, draußen am Rand der Wüste.',
  env: WEST_ENV({ wall: { type: 'wallpaper', base: '#3a4a3a' }, floor: { type: 'tiles', base: '#d8d0c0' }, ceiling: { type: 'plaster', base: '#c8c0b0' }, lights: [{ pos: [0, 3.0, 0], color: '#fff0d0', intensity: 2.2, dist: 9, shadow: true }] }),
  items: { lupe: { name: 'Lupe', icon: 'lupe', desc: 'Eine starke Lupe.' } },
  views: { kontobuch: { title: 'Kontobuch', svg: kontobuch }, kurstafel: { title: 'Kurstafel', svg: kurstafel }, tresorschild: { title: 'Schild am Tresor', svg: tresorschild }, banknote: { title: 'Banknote', svg: banknote(false), reveal: { item: 'lupe', mode: 'lens', svg: banknote(true), label: 'Mit der Lupe betrachten' } } },
  locks: {
    zahlenrad: { type: 'dial', title: 'Tresor – Zahlenrad', wheels: 3, alphabet: '0123456789'.split(''), code: REICHSTER.split(''), clues: ['tresorschild', 'kontobuch', 'kurstafel'],
      solve: [['sound', 'mech'], ['if', 'ok:zeit', [['say', 'Klack – klack – klack. Das Zahlenrad ist offen.'], ...EXIT_FX('Die tonnenschwere Tresortür schwingt auf. Im Schließfach Nr. 7 liegt Opa Elis Schatzkarte – und eine Notiz: „Die Hütte am Coyote Creek.“', 'mech')], [['say', 'Klack – klack – klack. Das Zahlenrad ist offen – doch das Zeitschloss hält die Tür noch zu.']]]] },
    zeit: { type: 'clock', title: 'Zeitschloss', wheels: 2, alphabets: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']], code: ZEIT, clues: ['banknote+'],
      solve: [['sound', 'tick'], ['if', 'ok:zahlenrad', [['say', 'Das Zeitschloss tickt und gibt nach.'], ...EXIT_FX('Die tonnenschwere Tresortür schwingt auf. Im Schließfach Nr. 7 liegt Opa Elis Schatzkarte – und eine Notiz: „Die Hütte am Coyote Creek.“', 'mech')], [['say', 'Das Zeitschloss tickt und gibt nach. Jetzt fehlt nur noch das Zahlenrad.']]]] },
  },
  objects: [
    { id: 'tresor', name: 'Tresor', prop: 'safe', at: { wall: 0, x: 0, y: 0.9, z: 0.02 }, p: { color: '#3a3a42', open: 'raus' }, rules: [{ if: '!ok:zahlenrad', do: [['lock', 'zahlenrad']] }, { if: '!ok:zeit', do: [['lock', 'zeit']] }] },
    looker('tresorschild', 'Schild', 'paper', { wall: 0, x: -1.2, y: 1.4, z: 0.02 }, 'tresorschild', { w: 0.5, h: 0.27, svg: tresorschild }),
    { prop: 'counter', at: { wall: 1, x: 0, z: 1.0 }, p: { w: 3.0, color: '#4a2a14' } },
    { prop: 'jailbars', at: { wall: 1, x: 0, y: 1.06, z: 0.85 }, p: { w: 3.0, h: 0.9 } },
    looker('kontobuch', 'Kontobuch', 'book', { wall: 1, x: -0.8, y: 1.06, z: 0.9 }, 'kontobuch', { color: '#2a4a2a' }),
    search('schalter', 'Schalterschublade', 'box', { wall: 1, x: 0.8, y: 0.6, z: 1.48 }, 'lupe', 'In der Schublade des Kassierers liegt eine Lupe – wie gemacht für Kleingedrucktes.', 'Leer.', { w: 0.5, h: 0.14, d: 0.06, color: '#3a2010' }),
    looker('kurstafel', 'Kurstafel', 'paper', { wall: 2, x: -1.0, y: 1.4, z: 0.02 }, 'kurstafel', { w: 0.6, h: 0.36, svg: kurstafel }),
    looker('banknote', 'Banknote', 'paper', { wall: 2, x: 1.0, y: 0.77, z: 0.5 }, 'banknote', { flat: true, w: 0.24, h: 0.11, svg: banknote(false) }),
    { prop: 'table', at: { wall: 2, x: 1.0, z: 0.2 }, p: { w: 1.0, d: 0.6, color: '#3a2010' } },
    { prop: 'bench', at: { wall: 3, x: 0, z: 0.4 }, p: { len: 2.0, color: '#4a2a14' } },
    { prop: 'fern', at: { wall: 3, x: 2.2, z: 0.4 } },
  ],
  hints: [
    hint('ok:zahlenrad', 'Das Zahlenrad will die Kontonummer des reichsten Kunden.', 'Manche Guthaben sind in Gold angegeben. Die Kurstafel nennt den Wechselkurs.', 'O’Hara: 75 Unzen = 1500 Dollar – Nr. 742.'),
    hint('ok:zeit', 'Wann öffnet das Zeitschloss?', 'Auf dem Tisch liegt eine Banknote. Mit einer Lupe sieht man winzige Schrift. Die Lupe liegt in der Schalterschublade.', 'Auf der Banknote steht „10 nach 4“: Stelle das Zeitschloss auf 4:10.'),
  ],
  solution: [['click', 'tresorschild'], ['click', 'kontobuch'], ['click', 'kurstafel'], ['click', 'tresor'], ['code', 'zahlenrad', REICHSTER.split('')], ['click', 'schalter'], ['click', 'banknote'], ['reveal', 'banknote'], ['click', 'tresor'], ['code', 'zeit', ZEIT]],
};

// ===========================================================================
// Raum 6: Die Hütte am Coyote Creek
// ===========================================================================
const N = 6;
const LANDMARKEN = [['Kreuzfelsen', 0, 0], ['Brunnen', 4, 4], ['Tote Eiche', 5, 1], ['Hütte', 1, 5]];
const SCHATZ = [3, 3];
const KARTE_CODE = Array.from({ length: N * N }, (_, i) => (i === SCHATZ[1] * N + SCHATZ[0] ? '1' : '0')).join('');
const C = 90;
const landmarkSvg = {
  Kreuzfelsen: `<path d="M20 70 L30 30 L60 22 L72 60 Z" fill="#8a7a6a"/><path d="M46 30 V56 M36 40 H56" stroke="#2a1a0a" stroke-width="4"/>`,
  Brunnen: `<ellipse cx="45" cy="56" rx="28" ry="12" fill="#8a7a6a"/><path d="M20 56 V30 M70 56 V30 M14 30 H76" stroke="#5a3a1a" stroke-width="5"/>`,
  'Tote Eiche': `<path d="M45 80 V40 M45 50 L25 28 M45 44 L64 22 M45 60 L66 50" stroke="#5a4a3a" stroke-width="6" fill="none"/>`,
  Hütte: `<path d="M20 74 V44 L45 24 L70 44 V74 Z" fill="#8a5a3a"/><rect x="38" y="54" width="14" height="20" fill="#3a2010"/>`,
};
const schatzkarte = svg(700, 700, `<rect width="700" height="700" fill="#e0cc98"/>${Array.from({ length: N + 1 }, (_, i) => `<path d="M80 ${80 + i * C} H${80 + N * C}" stroke="#a88a58" stroke-width="2"/><path d="M${80 + i * C} 80 V${80 + N * C}" stroke="#a88a58" stroke-width="2"/>`).join('')}
  ${LANDMARKEN.map(([n, x, y]) => `<g transform="translate(${80 + x * C} ${80 + y * C})">${landmarkSvg[n]}<text x="45" y="84" font-family="${F.hand}" font-size="16" text-anchor="middle" fill="${INK}">${esc(n)}</text></g>`).join('')}
  <text x="350" y="50" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${INK}">Coyote Creek</text><text x="660" y="130" font-family="${F.title}" font-size="28" fill="${INK}">N</text><path d="M670 140 V200" stroke="${INK}" stroke-width="3"/>`);
const grossvater = papier(720, 560, `${kopf(720, 'Liebes Enkelkind,')}${zeilen(['das Gold liegt dort, wo sich zwei Linien kreuzen:', 'die vom Kreuzfelsen zum Brunnen', 'und die von der toten Eiche zur Hütte.', '', 'Der Spaten liegt in meiner Werkzeugkiste.', 'Ihr Schloss: die Brandzeichen der drei Pferde,', 'so wie sie auf dem Foto stehen – von links.', '', '                                  Dein Opa Eli'], 50, 130, 25, { font: F.hand })}`);
const BRAND = {
  stern: `<path d="M50 14 L60 40 L88 40 L66 58 L74 86 L50 70 L26 86 L34 58 L12 40 L40 40 Z" fill="none" stroke="#5a2a0a" stroke-width="7"/>`,
  hufeisen: `<path d="M26 80 V44 Q26 16 50 16 Q74 16 74 44 V80" fill="none" stroke="#5a2a0a" stroke-width="9"/>`,
  blitz: `<path d="M58 10 L30 52 H52 L40 90 L72 42 H50 Z" fill="#5a2a0a"/>`,
  kreis: `<circle cx="50" cy="50" r="32" fill="none" stroke="#5a2a0a" stroke-width="9"/><circle cx="50" cy="50" r="8" fill="#5a2a0a"/>`,
  pfeil: `<path d="M14 50 H78 M60 30 L82 50 L60 70" fill="none" stroke="#5a2a0a" stroke-width="9"/>`,
  dreieck: `<path d="M50 14 L86 82 H14 Z" fill="none" stroke="#5a2a0a" stroke-width="9"/>`,
};
const PFERDE = [['Daisy', 'hufeisen', '#c8904a'], ['Thunder', 'blitz', '#1a1410'], ['Pepper', 'stern', '#f4f0e8'], ['Duke', 'kreis', '#8a8a90']];
const FOTO = ['Pepper', 'Daisy', 'Thunder'];
const BRAND_CODE = FOTO.map((n) => PFERDE.find((p) => p[0] === n)[1]);
const pferdSvg = (col) => `<path d="M30 110 L36 70 Q30 56 44 50 L110 48 Q126 30 136 26 L150 34 L140 46 Q140 60 128 66 L126 110 M120 70 L118 110 M50 70 L48 110" stroke="${col}" stroke-width="14" fill="none" stroke-linecap="round"/><ellipse cx="80" cy="60" rx="46" ry="20" fill="${col}"/>`;
const foto = svg(720, 420, `<rect width="720" height="420" fill="#d8c8a8"/><rect x="20" y="20" width="680" height="380" fill="#b8a888"/>${FOTO.map((n, i) => `<g transform="translate(${50 + i * 220} 120)">${pferdSvg(PFERDE.find((p) => p[0] === n)[2]).replace(/#e8e0d0/g, '#e8e0d0')}</g>`).join('')}<text x="360" y="380" font-family="${F.hand}" font-size="26" text-anchor="middle" fill="${INK}">Meine Lieblinge, Sommer 1871</text>`);
const koppel = papier(760, 480, `${kopf(760, 'Koppelbuch')}${PFERDE.map(([n, b, col], i) => `<g transform="translate(${40 + i * 180} 110)"><rect width="160" height="320" rx="10" fill="#efe4c8"/><g transform="translate(-10 20) scale(1.1)">${pferdSvg(col)}</g><text x="80" y="200" font-family="${F.title}" font-size="28" text-anchor="middle" fill="${INK}">${n}</text><g transform="translate(40 220) scale(0.8)">${BRAND[b]}</g></g>`).join('')}`);
const bSym = (k) => ({ id: k, label: k, svg: svg(100, 100, `<rect width="100" height="100" rx="12" fill="#d8b888"/>${BRAND[k]}`) });

const huette = {
  id: 'c16r6',
  title: 'Die Hütte am Coyote Creek',
  intro: 'Eine windschiefe Hütte am Rand der Wüste, Kakteen, ein ausgetrockneter Bach. Hier hat Opa Eli gelebt. Irgendwo hier draußen liegt sein Gold – aber wo?',
  auftrag: 'Finde heraus, wo Opa Elis Gold vergraben liegt, und besorge dir etwas zum Graben. Opa hat auf dem Tisch einen Brief für dich hinterlassen.',
  outro: 'Das Gold ist gehoben, Opa Elis letztes Rätsel gelöst. Zeit, Silver Creek Lebewohl zu sagen.',
  env: WEST_ENV({ size: [7.0, 7.0, 3.6], wall: { type: 'desert', base: '#c89060', sky: '#3a6ab0', horizon: '#f0b070', stars: false, mist: 0.1, glow: 0.7 }, floor: { type: 'sandstone', base: '#c8a070' }, ceiling: { type: 'plaster', base: '#5a8ac8' }, fog: '#e0b080', trim: null, ambient: 0.55, particles: 'dust', lights: [{ pos: [2.0, 3.2, 1.0], color: '#fff0d0', intensity: 2.6, dist: 14, shadow: true }] }),
  items: { spaten: { name: 'Spaten', icon: 'spaten', desc: 'Opas alter Spaten.' } },
  views: { schatzkarte: { title: 'Schatzkarte', svg: schatzkarte }, grossvater: { title: 'Brief', svg: grossvater }, foto: { title: 'Foto', svg: foto }, koppel: { title: 'Koppelbuch', svg: koppel } },
  locks: {
    grabfeld: { type: 'switches', title: 'Wo graben? (Karte in Feldern)', rows: N, cols: N, look: 'tile', code: KARTE_CODE, clues: ['grossvater', 'schatzkarte'], hint: 'Markiere das eine Feld, auf dem du graben willst.',
      solve: [['sound', 'chime'], ['if', 'has:spaten', [['say', 'Du steckst einen Pflock in die Erde – genau dort, wo sich die Linien kreuzen. Den Spaten hast du schon: Los, grab!']], [['say', 'Du steckst einen Pflock in die Erde – genau dort, wo sich die Linien kreuzen. Jetzt brauchst du nur noch einen Spaten.']]]] },
    kiste: { type: 'dial', title: 'Werkzeugkiste – drei Brandzeichen', wheels: 3, alphabet: Object.keys(BRAND).map(bSym), code: BRAND_CODE, clues: ['grossvater', 'foto', 'koppel'],
      solve: [['give', 'spaten'], ['sound', 'unlock'], ['if', 'ok:grabfeld', [['say', 'Die Kiste springt auf. Darin: Opas alter, aber stabiler Spaten. Ab zur markierten Stelle!']], [['say', 'Die Kiste springt auf. Darin: Opas alter, aber stabiler Spaten. Jetzt musst du nur noch wissen, wo du graben sollst.']]]] },
  },
  objects: [
    { id: 'graben', name: 'Grabstelle', prop: 'boulders', at: { wall: 0, x: 0, z: 1.4 }, p: { n: 5, color: '#a88a60', r: 0.25 }, rules: [
      { use: 'spaten', if: 'ok:grabfeld', do: [['sound', 'stone'], ...EXIT_FX('Du gräbst und gräbst … KLONK! Eine eiserne Kassette. Darin: Goldnuggets, so groß wie Walnüsse – und ein Foto von Opa Eli, der dir zuzwinkert.', 'success')] },
      { use: 'spaten', do: [['say', 'Du könntest überall graben. Aber wo genau? Erst den Ort bestimmen!']] },
      { if: '!ok:grabfeld', do: [['lock', 'grabfeld']] },
      { do: [['say', 'Der Pflock steckt. Jetzt brauchst du einen Spaten.']] },
    ] },
    { prop: 'cactus', at: { wall: 0, x: -2.4, z: 0.6 }, p: { h: 1.8 } },
    { prop: 'cactus', at: { wall: 0, x: 2.6, z: 0.8 }, p: { h: 1.2 } },
    { prop: 'door', at: { wall: 1, x: 0, z: 0 }, p: { style: 'wood', color: '#6a4a2a' } },
    { prop: 'box', at: { wall: 1, x: 0, y: 0, z: 0.05 }, p: { w: 3.0, h: 2.8, d: 0.1, color: '#7a5a3a' } },
    looker('karte', 'Schatzkarte', 'paper', { wall: 1, x: -1.0, y: 1.3, z: 0.16 }, 'schatzkarte', { w: 0.6, h: 0.6, svg: schatzkarte }),
    looker('foto', 'Foto', 'paper', { wall: 1, x: 1.0, y: 1.5, z: 0.16 }, 'foto', { w: 0.4, h: 0.23, svg: foto }),
    looker('brief', 'Opas Brief', 'paper', { wall: 2, x: 0.4, y: 0.77, z: 0.5 }, 'grossvater', { flat: true, w: 0.3, h: 0.23, svg: grossvater }),
    { prop: 'table', at: { wall: 2, x: 0.4, z: 0.2 }, p: { w: 1.0, d: 0.7, color: '#6a4a2a' } },
    locked('kiste', 'Werkzeugkiste', 'chest', { wall: 2, x: -1.4, z: 0.35 }, 'kiste', 'Leer.', { color: '#5a3a1a' }),
    { prop: 'wagonwheel', at: { wall: 2, x: 2.2, z: 0.1 }, p: { r: 0.6 } },
    looker('koppel', 'Koppelbuch', 'book', { wall: 2, x: 0.75, y: 0.77, z: 0.55 }, 'koppel', { color: '#5a3a1a' }),
    { prop: 'barrel', at: { wall: 3, x: 0.8, z: 0.3 }, p: { color: '#6a4a2a' } },
    { prop: 'box', at: { wall: 3, x: -1.0, z: 0.4 }, p: { w: 2.0, h: 1.0, d: 0.08, color: '#7a5a3a' } },
    { prop: 'cowboyhat', at: { wall: 3, x: -1.6, y: 1.0, z: 0.45 }, p: { color: '#8a6a3a' } },
  ],
  hints: [
    hint('seen:grossvater', 'Opa hat einen Brief hinterlassen.', 'Er liegt auf dem Tisch.', 'Lies den Brief.'),
    hint('ok:grabfeld', 'Zwei Linien auf der Schatzkarte: Kreuzfelsen–Brunnen und Eiche–Hütte.', 'Verbinde die Felder der Landmarken mit Linien. Wo kreuzen sie sich?', 'Markiere das vierte Feld von links in der vierten Reihe von oben (dort kreuzen sich die Diagonalen).'),
    hint('ok:kiste', 'Die Kiste öffnet sich mit Brandzeichen.', 'Auf dem Foto stehen drei Pferde. Im Koppelbuch steht, welches Pferd welches Brandzeichen trägt.', 'Pepper (weiß): Stern, Daisy (goldbraun): Hufeisen, Thunder (schwarz): Blitz.'),
    hint('raus', 'Ort gefunden, Spaten in der Hand?', 'Dann grab!', 'Benutze den Spaten an der Grabstelle.'),
  ],
  solution: [['click', 'brief'], ['click', 'karte'], ['click', 'graben'], ['code', 'grabfeld', KARTE_CODE], ['click', 'foto'], ['click', 'koppel'], ['click', 'kiste'], ['code', 'kiste', BRAND_CODE], ['use', 'spaten', 'graben']],
};

export default {
  id: 'c16',
  title: 'Die Goldgräberstadt',
  subtitle: 'Kapitel XVI',
  theme: 'west',
  art: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="w16" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5aa0"/><stop offset="0.7" stop-color="#f0a060"/><stop offset="1" stop-color="#c87040"/></linearGradient></defs><rect width="400" height="170" fill="url(#w16)"/><circle cx="320" cy="90" r="26" fill="#ffe0a0"/>
    <path d="M0 130 L60 100 L120 120 L200 90 L280 118 L340 100 L400 115 V170 H0 Z" fill="#8a4a2a"/>
    <rect x="40" y="88" width="70" height="60" fill="#5a3a1a"/><path d="M36 88 H114 V76 H36 Z" fill="#4a2a10"/><text x="75" y="86" font-family="serif" font-size="11" text-anchor="middle" fill="#e8d8b0">SALOON</text>
    <rect x="130" y="100" width="56" height="48" fill="#6a4a2a"/><rect x="200" y="96" width="60" height="52" fill="#5a3a1a"/>
    <path d="M300 148 V110 M300 124 H290 V114 M300 130 H312 V118" stroke="#2a5a2a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <rect y="148" width="400" height="22" fill="#a86a3a"/></svg>`,
  prolog: [
    'Ein Brief vom Notar: Dein Ur-Urgroßvater Eli – in der Familie nur „Opa Eli“ genannt – hat dir etwas vererbt: „alles, was in Silver Creek auf dich wartet“.',
    'Silver Creek ist heute eine Geisterstadt. Wind pfeift durch die Straßen, Steppenläufer rollen vorbei. Und doch fühlt es sich an, als wäre die Zeit hier 1872 stehengeblieben.',
    'Opa Eli liebte Rätsel. Und er hat dafür gesorgt, dass nur jemand mit klarem Kopf an sein Gold kommt. Deine Suche beginnt im verlassenen Saloon an der Hauptstraße.',
  ],
  epilog: 'Die Sonne geht über Silver Creek unter. In deinen Händen: eine Kassette voller Gold und ein vergilbtes Foto. Auf der Rückseite steht in krakeliger Schrift: „Ich wusste, du schaffst es. Gib nicht alles für Bohnen aus. – Eli“',
  rooms: [saloon, sheriff, laden, mine, bank, huette],
};
