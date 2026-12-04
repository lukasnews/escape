// Reine Spiellogik – ohne DOM/Three.js, damit sie auch vom Prüfprogramm (tools/verify.mjs) genutzt werden kann.

export function newState() {
  return { flags: new Set(), inv: [], seen: new Set() };
}

export function cloneState(st) {
  return { flags: new Set(st.flags), inv: [...st.inv], seen: new Set(st.seen) };
}

export function stateKey(st) {
  return [...st.flags].sort().join(',') + '|' + [...st.inv].sort().join(',') + '|' + [...st.seen].sort().join(',');
}

// Bedingung: "a&!b&has:item&!has:x" (alle müssen zutreffen)
export function check(cond, st) {
  if (!cond) return true;
  if (typeof cond === 'boolean') return cond;
  // '&' bindet stärker als '|': a&b|c = (a&b) oder c
  return cond.split('|').some((alt) => alt.split('&').every((raw) => {
    let t = raw.trim();
    if (!t) return true;
    const neg = t.startsWith('!');
    if (neg) t = t.slice(1);
    const v = t.startsWith('has:') ? st.inv.includes(t.slice(4)) : t.startsWith('seen:') ? st.seen.has(t) : st.flags.has(t);
    return neg ? !v : v;
  }));
}

export function isVisible(obj, st) {
  return check(obj.show, st);
}

export function findRule(obj, st, item) {
  const rules = obj.rules || [];
  return rules.find((r) => (r.use || null) === (item || null) && check(r.if, st)) || null;
}

export function findCombo(room, st, a, b) {
  return (room.combos || []).find(
    (c) => ((c.a === a && c.b === b) || (c.a === b && c.b === a)) && check(c.if, st)
  ) || null;
}

// Wissen, das man beim Betrachten einer Ansicht erhält.
export function viewKnowledge(room, viewId, st) {
  const out = ['seen:' + viewId];
  const v = room.views[viewId];
  if (v && v.reveal && st.inv.includes(v.reveal.item)) out.push('seen:' + viewId + '+');
  return out;
}

export function lockSolvable(room, lockId, st) {
  const L = room.locks[lockId];
  if (!L) return false;
  const clues = (L.clues || []).every((c) => st.seen.has('seen:' + c));
  const items = (L.needItems || []).every((i) => st.inv.includes(i));
  return clues && items;
}

// Wendet Effekte an. hooks: { say, view(viewId), lock(lockId) -> bool solved?, exit, changed }
// Gibt zurück, ob "exit" ausgelöst wurde.
export function applyEffects(room, effects, st, hooks = {}) {
  let exited = false;
  for (const eff of effects || []) {
    const [op, a] = eff;
    switch (op) {
      case 'give':
        if (!st.inv.includes(a)) st.inv.push(a);
        hooks.give && hooks.give(a);
        break;
      case 'take':
        st.inv = st.inv.filter((x) => x !== a);
        hooks.take && hooks.take(a);
        break;
      case 'set':
        st.flags.add(a);
        break;
      case 'unset':
        st.flags.delete(a);
        break;
      case 'say':
        hooks.say && hooks.say(a);
        break;
      case 'view':
        for (const k of viewKnowledge(room, a, st)) st.seen.add(k);
        hooks.view && hooks.view(a);
        break;
      case 'lock':
        hooks.lock && hooks.lock(a);
        break;
      case 'exit':
        exited = true;
        hooks.exit && hooks.exit();
        break;
      case 'sound':
        hooks.sound && hooks.sound(a);
        break;
      case 'if': {
        // ['if', bedingung, [effekte], [sonst-effekte]]
        const branch = check(a, st) ? eff[2] : eff[3];
        if (branch && applyEffects(room, branch, st, { ...hooks, changed: null })) exited = true;
        break;
      }
      default:
        throw new Error('Unbekannter Effekt: ' + op);
    }
  }
  hooks.changed && hooks.changed();
  return exited;
}

// Lösung eines Schlosses anwenden
export function solveLock(room, lockId, st, hooks) {
  const L = room.locks[lockId];
  st.flags.add('ok:' + lockId);
  return applyEffects(room, L.solve || [], st, hooks);
}

// Code-Vergleich für Schlösser
export function codeMatches(L, entered) {
  const norm = (s) => (Array.isArray(s) ? s.map(String) : String(s).split('')).join('|').toUpperCase().replace(/\s+/g, '');
  if (L.type === 'subset') {
    const a = [...entered].map(String).sort().join('|');
    const b = [...L.code].map(String).sort().join('|');
    return a === b;
  }
  return norm(entered) === norm(L.code);
}

// Aktuell passender Tipp
export function currentHint(room, st) {
  for (const h of room.hints || []) {
    if (!check(h.until, st) || !h.until) return h;
  }
  return null;
}
