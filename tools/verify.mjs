// Prüfprogramm: Lädt alle Kapitel und prüft jeden Raum auf
//  - Konsistenz (alle Verweise auf Gegenstände, Ansichten, Schlösser existieren)
//  - gültige Codes (passen zum Schloss-Alphabet / zur Länge)
//  - Lösbarkeit (vollständige Zustandsraumsuche: Ausgang erreichbar)
//  - keine Sackgassen (aus JEDEM erreichbaren Zustand ist der Ausgang noch erreichbar)
//  - die hinterlegte Musterlösung funktioniert Schritt für Schritt
//  - jeder Gegenstand und jedes Schloss wird tatsächlich gebraucht
// Aufruf: node tools/verify.mjs

import { CHAPTERS } from '../js/content/index.js';
import { icons } from '../js/content/art.js';
import { beamSolutions, simulateBeam, mirrorCells } from '../js/content/beam.js';
import { newState, cloneState, stateKey, check, isVisible, findRule, findCombo, applyEffects, solveLock, lockSolvable, codeMatches, viewKnowledge } from '../js/engine/logic.js';

let errors = 0;
let warnings = 0;
const err = (room, msg) => {
  errors++;
  console.log(`  \x1b[31m✗ FEHLER\x1b[0m [${room.id}] ${msg}`);
};
const warn = (room, msg) => {
  warnings++;
  console.log(`  \x1b[33m! Warnung\x1b[0m [${room.id}] ${msg}`);
};

const KNOWN_PROPS = new Set(); // wird aus props.js gelesen, falls vorhanden
for (const f of ['props.js', 'organic.js', 'props2.js']) {
  try {
    const src = (await import('node:fs')).readFileSync(new URL('../js/engine/' + f, import.meta.url), 'utf8');
    for (const m of src.matchAll(/^\s{2}([a-z0-9_]+)\s*\(|^P2\.([a-z0-9_]+)\s*=/gm)) KNOWN_PROPS.add(m[1] || m[2]);
  } catch {
    /* Datei fehlt */
  }
}

const EFFECTS = new Set(['give', 'take', 'set', 'unset', 'say', 'view', 'lock', 'exit', 'sound', 'if']);
const flatEffects = (effs) => (effs || []).flatMap((e) => (e[0] === 'if' ? [e, ...flatEffects(e[2]), ...flatEffects(e[3])] : [e]));
const iconExists = (name) => !!icons[name] || /^gewicht\d+$/.test(name);

function allRuleEffects(room) {
  const out = [];
  for (const o of room.objects) for (const r of o.rules || []) out.push({ where: `Objekt ${o.id}`, r, effects: flatEffects(r.do) });
  for (const c of room.combos || []) out.push({ where: `Kombination ${c.a}+${c.b}`, r: c, effects: flatEffects(c.do) });
  for (const [id, L] of Object.entries(room.locks || {})) out.push({ where: `Schloss ${id}`, r: L, effects: flatEffects(L.solve) });
  return out;
}

function staticChecks(room) {
  const ids = new Set();
  for (const o of room.objects) {
    if (o.id) {
      if (ids.has(o.id)) err(room, `Objekt-ID doppelt: ${o.id}`);
      ids.add(o.id);
    }
    if (KNOWN_PROPS.size && !KNOWN_PROPS.has(o.prop)) err(room, `Unbekannter Prop-Typ "${o.prop}" (${o.id || 'Deko'})`);
    if (o.rules && !o.id) err(room, `Objekt mit Regeln braucht eine ID (${o.prop})`);
    if (o.rules && !o.name) err(room, `Objekt ${o.id} braucht einen Namen`);
    const art = o.p && o.p.art;
    if (art && !room.views[art]) err(room, `Objekt ${o.id || o.prop}: Ansicht "${art}" fehlt`);
    for (const r of o.rules || []) {
      if (r.use && !room.items[r.use]) err(room, `Objekt ${o.id}: Regel benutzt unbekannten Gegenstand ${r.use}`);
    }
  }
  const flagsSet = new Set();
  for (const { where, effects } of allRuleEffects(room)) {
    for (const e of effects) {
      const [op, a] = e;
      if (!EFFECTS.has(op)) err(room, `${where}: unbekannter Effekt ${op}`);
      if ((op === 'give' || op === 'take') && !room.items[a]) err(room, `${where}: unbekannter Gegenstand ${a}`);
      if (op === 'view' && !room.views[a]) err(room, `${where}: unbekannte Ansicht ${a}`);
      if (op === 'lock' && !room.locks[a]) err(room, `${where}: unbekanntes Schloss ${a}`);
      if (op === 'set') flagsSet.add(a);
    }
  }
  for (const id of Object.keys(room.locks || {})) flagsSet.add('ok:' + id);
  // Bedingungen prüfen
  const condFlags = (cond) => (cond || '').split(/[&|]/).map((t) => t.trim().replace(/^!/, '')).filter(Boolean);
  const checkCond = (cond, where) => {
    for (const f of condFlags(cond)) {
      if (f.startsWith('has:')) {
        if (!room.items[f.slice(4)]) err(room, `${where}: Bedingung mit unbekanntem Gegenstand ${f}`);
      } else if (f.startsWith('seen:')) {
        if (!room.views[f.slice(5).replace(/\+$/, '')]) err(room, `${where}: Bedingung mit unbekannter Ansicht ${f}`);
      } else if (!flagsSet.has(f)) err(room, `${where}: Flag "${f}" wird nirgends gesetzt`);
    }
  };
  for (const o of room.objects) {
    checkCond(o.show, `Objekt ${o.id || o.prop} (show)`);
    for (const k of ['open', 'running', 'lit', 'on', 'lens', 'frost', 'slide', 'lever', 'keyIn', 'webs', 'full', 'beam', 'scarab', 'frontOpen', 'gift', 'straps', 'lid', 'done', 'fire', 'chain', 'eyesOn', 'awake', 'glowOn', 'calm', 'rabbit']) {
      const v = o.p && o.p[k];
      if (typeof v === 'string') checkCond(v, `Objekt ${o.id || o.prop} (p.${k})`);
    }
    for (const r of o.rules || []) checkCond(r.if, `Objekt ${o.id}`);
  }
  for (const l of room.env.lights || []) if (l.when) checkCond(l.when, 'Licht');
  for (const h of room.hints || []) checkCond(h.until, 'Tipp');
  for (const { where, effects } of allRuleEffects(room)) for (const e of effects) if (e[0] === 'if') checkCond(e[1], where + ' (if)');
  if (!room.hints || room.hints.length === 0) warn(room, 'keine Tipps');
  for (const h of room.hints || []) if (!h.text || h.text.length !== 3) err(room, 'Tipps brauchen genau 3 Stufen');
  // Gegenstände
  for (const [id, it] of Object.entries(room.items)) {
    if (!iconExists(it.icon)) err(room, `Gegenstand ${id}: Icon "${it.icon}" fehlt`);
    if (it.view && !room.views[it.view]) err(room, `Gegenstand ${id}: Ansicht ${it.view} fehlt`);
  }
  for (const [id, v] of Object.entries(room.views)) {
    if (!v.svg || !v.svg.startsWith('<svg')) err(room, `Ansicht ${id}: kein SVG`);
    if (v.reveal && !room.items[v.reveal.item]) err(room, `Ansicht ${id}: Enthüllungs-Gegenstand fehlt`);
    // grobe XML-Prüfung: unmaskierte & in Texten
    if (/&(?![a-zA-Z#][a-zA-Z0-9]*;)/.test(v.svg)) err(room, `Ansicht ${id}: unmaskiertes & im SVG`);
  }
  // Geschichte: jeder Raum braucht Auftrag (Start) und Übergang (Ende)
  if (!room.auftrag || !room.auftrag.trim()) err(room, 'Raum hat keinen Auftrag (auftrag)');
  if (!room.outro || !room.outro.trim()) err(room, 'Raum hat keinen Übergangstext (outro)');
  // Tipps: jedes Rätsel mindestens zwei Tipps plus Lösung
  (room.hints || []).forEach((h, i) => {
    if (!Array.isArray(h.text) || h.text.length < 3 || h.text.some((t) => typeof t !== 'string' || !t.trim())) err(room, `Tipp ${i + 1}: braucht mindestens 2 Tipps und eine Lösung`);
  });
  const setFlags = (eff, out = []) => { for (const e of eff || []) { if (e[0] === 'set') out.push(e[1]); if (e[0] === 'if') { setFlags(e[2], out); setFlags(e[3], out); } } return out; };
  for (const [id, L] of Object.entries(room.locks || {})) {
    const fl = setFlags(L.solve);
    const covered = (room.hints || []).some((h) => h.until && h.until.split(/[&|]/).map((t) => t.replace(/^!/, '')).some((t) => t === 'ok:' + id || fl.includes(t)));
    if (!covered) err(room, `Schloss ${id}: kein Tipp für dieses Rätsel`);
  }
  // Schlösser
  for (const [id, L] of Object.entries(room.locks || {})) {
    for (const c of L.clues || []) {
      const vid = c.replace(/\+$/, '');
      if (!room.views[vid]) err(room, `Schloss ${id}: Hinweis-Ansicht ${vid} fehlt`);
      if (c.endsWith('+') && !room.views[vid].reveal) err(room, `Schloss ${id}: ${vid} hat keine Enthüllung`);
    }
    const sym = (a) => (typeof a === 'string' ? a : a.id);
    if (L.type === 'dial') {
      const code = Array.isArray(L.code) ? L.code : L.code.split('');
      if (code.length !== L.wheels) err(room, `Schloss ${id}: Codelänge ${code.length} ≠ ${L.wheels} Räder`);
      code.forEach((c, i) => {
        const alpha = (L.alphabets ? L.alphabets[i] : L.alphabet).map(sym);
        if (!alpha.includes(c)) err(room, `Schloss ${id}: Codezeichen "${c}" nicht im Alphabet`);
      });
      if (L.wheelLabels && L.wheelLabels.length !== L.wheels) err(room, `Schloss ${id}: wheelLabels passen nicht`);
    } else if (L.type === 'clock') {
      if (L.code.length !== 2 || !L.alphabets[0].includes(L.code[0]) || !L.alphabets[1].includes(L.code[1])) err(room, `Schloss ${id}: Uhrzeit ungültig`);
    } else if (L.type === 'switches') {
      if (!/^[01]+$/.test(L.code) || L.code.length !== L.rows * L.cols) err(room, `Schloss ${id}: Schaltermuster ungültig`);
      if (!L.code.includes('1')) err(room, `Schloss ${id}: Muster darf nicht leer sein`);
      if (L.cells && L.cells.length !== L.rows * L.cols) err(room, `Schloss ${id}: cells passen nicht`);
    } else if (L.type === 'connect') {
      const rid = L.right.map((r) => r.id);
      if (L.code.length !== L.left.length) err(room, `Schloss ${id}: Verbindungsanzahl falsch`);
      for (const c of L.code) if (!rid.includes(c)) err(room, `Schloss ${id}: rechtes Ziel ${c} fehlt`);
    } else if (L.type === 'keypad') {
      if (!/^\d+$/.test(L.code) || L.code.length !== L.length) err(room, `Schloss ${id}: Keypad-Code ungültig`);
    } else if (L.type === 'sequence') {
      const b = L.buttons.map((x) => x.id);
      if (L.code.length !== L.length) err(room, `Schloss ${id}: Sequenzlänge falsch`);
      for (const c of L.code) if (!b.includes(c)) err(room, `Schloss ${id}: Taste ${c} existiert nicht`);
    } else if (L.type === 'text') {
      if (L.code.length !== L.length || !/^[A-Z]+$/.test(L.code)) err(room, `Schloss ${id}: Text-Code ungültig`);
    } else if (L.type === 'subset') {
      const vals = Object.fromEntries(L.weights.map((w) => [w.item, w.value]));
      const sum = L.code.reduce((s, i) => s + vals[i], 0);
      if (sum !== L.target) err(room, `Schloss ${id}: Gewichte ergeben ${sum} ≠ ${L.target}`);
      let count = 0;
      const n = L.weights.length;
      for (let m = 0; m < 1 << n; m++) {
        let s = 0;
        for (let i = 0; i < n; i++) if (m & (1 << i)) s += L.weights[i].value;
        if (s === L.target) count++;
      }
      if (count !== 1) err(room, `Schloss ${id}: ${count} Gewichtskombinationen ergeben ${L.target} (muss eindeutig sein)`);
      for (const w of L.weights) if (!room.items[w.item]) err(room, `Schloss ${id}: Gewicht ${w.item} existiert nicht`);
    } else if (L.type === 'beam') {
      const sols = beamSolutions(L.level);
      if (sols.length === 0) err(room, `Schloss ${id}: Lichtstrahl-Rätsel unlösbar`);
      if (L.level.start.length !== mirrorCells(L.level).length) err(room, `Schloss ${id}: Startausrichtung passt nicht zur Spiegelanzahl`);
      if (simulateBeam(L.level, L.level.start).hit) err(room, `Schloss ${id}: Startzustand ist bereits gelöst`);
    } else err(room, `Schloss ${id}: unbekannter Typ ${L.type}`);
  }
}

// ---------------------------------------------------------------------------
// Zustandsraumsuche
// ---------------------------------------------------------------------------
function successors(room, st) {
  const out = []; // {label, state, exit}
  const run = (label, effects) => {
    const s = cloneState(st);
    const pendingLocks = [];
    let exit = applyEffects(room, effects, s, { lock: (l) => pendingLocks.push(l) });
    out.push({ label, state: s, exit });
    // Schloss öffnen (falls lösbar) als eigene Verzweigung
    for (const l of pendingLocks) {
      if (s.flags.has('ok:' + l)) continue;
      if (!lockSolvable(room, l, s)) continue;
      const s2 = cloneState(s);
      const ex2 = solveLock(room, l, s2, { lock: () => {} });
      out.push({ label: `${label} → löst ${l}`, state: s2, exit: exit || ex2, solved: l });
    }
  };
  for (const o of room.objects) {
    if (!o.id || !isVisible(o, st)) continue;
    for (const item of [null, ...st.inv]) {
      const r = findRule(o, st, item);
      if (r) run(item ? `benutze ${item} mit ${o.id}` : `klicke ${o.id}`, r.do);
    }
  }
  for (let i = 0; i < st.inv.length; i++)
    for (let j = i + 1; j < st.inv.length; j++) {
      const c = findCombo(room, st, st.inv[i], st.inv[j]);
      if (c) run(`kombiniere ${st.inv[i]}+${st.inv[j]}`, c.do);
    }
  for (const it of st.inv) {
    const v = room.items[it].view;
    if (v) run(`betrachte ${it}`, [['view', v]]);
  }
  return out;
}

function explore(room) {
  const start = newState();
  const key0 = stateKey(start);
  const states = new Map([[key0, start]]);
  const edges = new Map(); // key -> [{to, exit, label}]
  const queue = [key0];
  const solvedLocks = new Set();
  const usedItems = new Set();
  let goal = false;
  while (queue.length) {
    const k = queue.shift();
    const st = states.get(k);
    const list = [];
    for (const s of successors(room, st)) {
      if (s.solved) solvedLocks.add(s.solved);
      const m = s.label.match(/^benutze (\S+) mit/);
      if (m && s.state.inv.length !== st.inv.length) usedItems.add(m[1]);
      const k2 = s.exit ? 'EXIT' : stateKey(s.state);
      if (s.exit) goal = true;
      list.push({ to: k2, label: s.label });
      if (!s.exit && !states.has(k2)) {
        states.set(k2, s.state);
        queue.push(k2);
      }
    }
    edges.set(k, list);
    if (states.size > 400000) {
      err(room, 'Zustandsraum zu groß (>400k)');
      break;
    }
  }
  // Rückwärts-Erreichbarkeit vom Ziel
  const rev = new Map();
  for (const [k, list] of edges) for (const e of list) {
    if (!rev.has(e.to)) rev.set(e.to, []);
    rev.get(e.to).push(k);
  }
  const canWin = new Set(['EXIT']);
  const q = ['EXIT'];
  while (q.length) {
    const k = q.shift();
    for (const p of rev.get(k) || []) if (!canWin.has(p)) {
      canWin.add(p);
      q.push(p);
    }
  }
  const dead = [...states.keys()].filter((k) => !canWin.has(k));
  return { states, goal, dead, solvedLocks, usedItems };
}

// Kürzester Lösungsweg (Anzahl Aktionen) – Maß für den Umfang
function shortest(room) {
  const start = newState();
  const seen = new Map([[stateKey(start), 0]]);
  let frontier = [start];
  for (let d = 0; d < 80; d++) {
    const next = [];
    for (const st of frontier) for (const s of successors(room, st)) {
      if (s.exit) return d + 1;
      const k = stateKey(s.state);
      if (!seen.has(k)) {
        seen.set(k, d + 1);
        next.push(s.state);
      }
    }
    frontier = next;
  }
  return -1;
}

// ---------------------------------------------------------------------------
// Musterlösung Schritt für Schritt abspielen
// ---------------------------------------------------------------------------
function playSolution(room) {
  const st = newState();
  let openLock = null;
  let exited = false;
  const hooks = { lock: (l) => (openLock = l), exit: () => (exited = true) };
  for (const [i, step] of room.solution.entries()) {
    if (exited) return err(room, `Lösung: Schritt ${i + 1} nach dem Ausgang`);
    const [op, a, b] = step;
    const fail = (m) => err(room, `Lösung Schritt ${i + 1} (${step.map((x) => JSON.stringify(x)).join(' ')}): ${m}`);
    if (op === 'click' || op === 'use') {
      const objId = op === 'click' ? a : b;
      const item = op === 'use' ? a : null;
      const o = room.objects.find((x) => x.id === objId);
      if (!o) return fail('Objekt existiert nicht');
      if (!isVisible(o, st)) return fail('Objekt nicht sichtbar');
      if (item && !st.inv.includes(item)) return fail('Gegenstand nicht im Inventar');
      const r = findRule(o, st, item);
      if (!r) return fail('keine passende Regel');
      openLock = null;
      applyEffects(room, r.do, st, hooks);
    } else if (op === 'inspect') {
      if (!st.inv.includes(a)) return fail('nicht im Inventar');
      applyEffects(room, [['view', room.items[a].view]], st, hooks);
    } else if (op === 'combine') {
      if (!st.inv.includes(a) || !st.inv.includes(b)) return fail('Gegenstände fehlen');
      const c = findCombo(room, st, a, b);
      if (!c) return fail('keine Kombination');
      applyEffects(room, c.do, st, hooks);
    } else if (op === 'reveal') {
      const v = room.views[a];
      if (!v || !v.reveal) return fail('keine Enthüllung');
      if (!st.inv.includes(v.reveal.item)) return fail('Enthüllungs-Gegenstand fehlt');
      // Ansicht muss erreichbar sein: über ein sichtbares Objekt
      const o = room.objects.find((x) => x.id && isVisible(x, st) && (findRule(x, st, null)?.do || []).some((e) => e[0] === 'view' && e[1] === a));
      const viaItem = Object.keys(room.items).some((k) => room.items[k].view === a && st.inv.includes(k));
      if (!o && !viaItem) return fail('Ansicht über kein Objekt erreichbar');
      for (const k of viewKnowledge(room, a, st)) st.seen.add(k);
    } else if (op === 'code') {
      if (openLock !== a) return fail(`Schloss ${a} ist nicht geöffnet (offen: ${openLock})`);
      const L = room.locks[a];
      if (!lockSolvable(room, a, st)) return fail(`Hinweise fehlen noch: ${(L.clues || []).filter((c) => !st.seen.has('seen:' + c)).join(', ')} / Gegenstände: ${(L.needItems || []).filter((x) => !st.inv.includes(x)).join(', ')}`);
      if (L.type === 'beam') {
        if (!beamSolutions(L.level).length) return fail('Strahl unlösbar');
      } else if (!codeMatches(L, b)) return fail('Code falsch');
      solveLock(room, a, st, hooks);
      openLock = null;
    } else return fail('unbekannter Schritt');
  }
  if (!exited) err(room, 'Musterlösung erreicht den Ausgang nicht');
}

// ---------------------------------------------------------------------------
console.log('Prüfe alle Kapitel …\n');
let roomCount = 0;
let puzzleCount = 0;
for (const ch of CHAPTERS) {
  console.log(`\x1b[1m${ch.subtitle}: ${ch.title}\x1b[0m (${ch.rooms.length} Räume)`);
  if (ch.rooms.length < 4 || ch.rooms.length > 8) console.log('  ! Kapitel sollte 4–8 Räume haben');
  if (!ch.prolog || !ch.prolog.length) console.log('  ! kein Prolog');
  const roomIds = new Set();
  for (const room of ch.rooms) {
    roomCount++;
    if (roomIds.has(room.id)) err(room, 'Raum-ID doppelt');
    roomIds.add(room.id);
    const before = errors;
    staticChecks(room);
    playSolution(room);
    const { states, goal, dead, solvedLocks, usedItems } = explore(room);
    if (!goal) err(room, 'UNLÖSBAR: Ausgang ist nicht erreichbar!');
    if (dead.length) {
      err(room, `${dead.length} Sackgassen-Zustände (Ausgang nicht mehr erreichbar). Beispiel: ${dead[0]}`);
    }
    for (const l of Object.keys(room.locks || {})) if (!solvedLocks.has(l)) err(room, `Schloss ${l} kann nie gelöst werden`);
    for (const it of Object.keys(room.items)) {
      const usedInRule = room.objects.some((o) => (o.rules || []).some((r) => r.use === it || (r.if || '').includes('has:' + it))) || (room.combos || []).some((c) => c.a === it || c.b === it) || Object.values(room.locks).some((L) => (L.needItems || []).includes(it) || (L.weights || []).some((w) => w.item === it) || (L.clues || []).some((c) => room.views[c.replace('+', '')]?.reveal?.item === it)) || room.items[it].view;
      if (!usedInRule) warn(room, `Gegenstand ${it} wird nirgends benutzt`);
      void usedItems;
    }
    const puzzles = Object.keys(room.locks).length + new Set(room.objects.flatMap((o) => (o.rules || []).filter((r) => r.use).map((r) => r.use))).size + (room.combos || []).length;
    puzzleCount += puzzles;
    const len = shortest(room);
    const ok = errors === before;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${room.id} ${room.title.padEnd(26)} Zustände: ${String(states.size).padStart(6)}  kürzester Weg: ${String(len).padStart(2)} Aktionen  Rätselschritte: ${puzzles}`);
  }
}
console.log(`\n${roomCount} Räume, ~${puzzleCount} Rätselschritte geprüft.`);
console.log(errors ? `\x1b[31m${errors} Fehler\x1b[0m, ${warnings} Warnungen` : `\x1b[32mAlles in Ordnung\x1b[0m (${warnings} Warnungen)`);
process.exit(errors ? 1 : 0);
