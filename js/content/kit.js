// Baukasten für Räume: kurze Helfer für häufige Objekt- und Rätselmuster.
import { F, svg, text, paper, esc, icons, I } from './art.js';

export const DIGITS = '0123456789'.split('');
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Zettel mit Text (Handschrift, Schreibmaschine, Druck)
export function note(lines, { w = 520, h = null, kind = 'old', font = F.hand, size = 32, x = 40, y = 64, lh = 1.3, color = '#2b1d12', anchor = 'start', extra = '' } = {}) {
  const H = h || Math.max(240, y + lines.length * size * lh + 30);
  return paper(w, H, kind, text(lines.map(esc), { x: anchor === 'middle' ? w / 2 : x, y, size, font, lh, color, anchor }) + extra);
}
export const postit = (lines, size = 36, color = '#1a1a6a') => paper(400, 400, 'postit', text(lines.map(esc), { x: 30, y: 80, size, font: F.hand, lh: 1.25, color }));
export const typed = (lines, opts = {}) => note(lines, { kind: 'white', font: F.mono, size: 26, ...opts });

// Tafel/Plakette mit Titel und Zeilen
export function plaque(title, lines, { w = 640, h = 440, bg = '#2a1a10', fg = '#e8d8b0', accent = '#c9a23a', font = F.serif, size = 28 } = {}) {
  return svg(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><rect x="12" y="12" width="${w - 24}" height="${h - 24}" fill="none" stroke="${accent}" stroke-width="4"/>
    <text x="${w / 2}" y="70" font-family="${F.title}" font-size="34" text-anchor="middle" fill="${accent}">${esc(title)}</text>
    ${text(lines.map(esc), { x: w / 2, y: 130, size, font, color: fg, anchor: 'middle', lh: 1.4 })}`);
}

// ---------- Objekt-Muster ----------
// Ansicht beim Klick
export const looker = (id, name, prop, at, view, p = {}, extra = {}) => ({ id, name, prop, at, p, rules: [{ do: [['view', view]] }], ...extra });

// Gegenstand aufnehmen (verschwindet danach)
export const pickup = (id, name, prop, at, item, msg, p = {}, extra = {}) => ({
  id, name, prop, at, p, show: extra.show ? `${extra.show}&!got_${id}` : `!got_${id}`,
  rules: [{ do: [['set', 'got_' + id], ['give', item], ['say', msg]] }],
  ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== 'show')),
});

// Etwas durchsuchen, das danach bleibt (z. B. Kissen, Schublade ohne Schloss)
export const search = (id, name, prop, at, item, msg, emptyMsg, p = {}, extra = {}) => ({
  id, name, prop, at, p,
  rules: [
    { if: `!found_${id}`, do: [['set', 'found_' + id], ['give', item], ['say', msg]] },
    { do: [['say', emptyMsg || 'Hier ist nichts mehr.']] },
  ],
  ...extra,
});

// Behälter mit Schloss: Klick öffnet Schloss, danach leer. preView = Ansicht vor dem Schloss (z. B. Schlossbeschriftung)
export const locked = (id, name, prop, at, lock, emptyMsg, p = {}, extra = {}) => ({
  id, name, prop, at, p: { open: 'ok:' + lock, ...p },
  rules: [
    ...(extra.pre || []),
    { if: '!ok:' + lock, do: [...(extra.preView ? [['view', extra.preView]] : []), ['lock', lock]] },
    { do: [['say', emptyMsg || 'Leer.']] },
  ],
  ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== 'pre' && k !== 'preView')),
});

// Gegenstand benutzen → Effekt; sonst Meldung
export const useOn = (id, name, prop, at, item, effects, idleMsg, p = {}, extra = {}) => ({
  id, name, prop, at, p,
  rules: [
    { use: item, if: extra.useIf || `!used_${id}`, do: [['set', 'used_' + id], ['take', item], ...effects] },
    ...(extra.after ? [{ if: `used_${id}`, do: extra.after }] : []),
    { do: Array.isArray(idleMsg) ? idleMsg : [['say', idleMsg]] },
  ],
  ...Object.fromEntries(Object.entries(extra).filter(([k]) => !['useIf', 'after'].includes(k))),
});

// Ausgangstür mit Schloss oder Schlüssel
export const exitLock = (name, prop, at, lock, p = {}, extra = {}) => ({
  id: extra.id || 'ausgang', name, prop, at, p: { open: 'ok:' + lock, ...p },
  rules: [{ if: '!ok:' + lock, do: [...(extra.preView ? [['view', extra.preView]] : []), ['lock', lock]] }],
});
export const exitKey = (name, prop, at, item, msg, lockedMsg, p = {}, extra = {}) => ({
  id: extra.id || 'ausgang', name, prop, at, p: { open: 'offen_aus', ...p },
  rules: [
    { use: item, do: [['take', item], ['set', 'offen_aus'], ['sound', 'door'], ['say', msg], ['exit']] },
    { do: [['say', lockedMsg]] },
  ],
});

// Lösungseffekte eines Ausgangsschlosses
export const exitSolve = (msg, sound = 'door') => [['set', 'raus'], ['sound', sound], ['say', msg], ['exit']];

// Tipp-Helfer
export const hint = (until, a, b, c) => ({ until, text: [a, b, c] });

// ---------- Inventar-Icons ----------
export const addIcons = (obj) => Object.assign(icons, obj);
export const ico = {
  key: (c = '#c9a23a', bow = 'round') => I(`${bow === 'round' ? `<circle cx="18" cy="32" r="11" fill="none" stroke="${c}" stroke-width="6"/>` : `<rect x="7" y="21" width="22" height="22" rx="4" fill="none" stroke="${c}" stroke-width="6"/>`}<path d="M29 32 H56 M48 32 V42 M54 32 V40" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`),
  note: (c = '#f4ead0', ink = '#5a4a30') => I(`<path d="M14 8 H44 L52 16 V56 H14 Z" fill="${c}" stroke="#7a6640" stroke-width="2"/><path d="M20 24 H44 M20 31 H46 M20 38 H40 M20 45 H44" stroke="${ink}" stroke-width="2"/>`),
  bottle: (c = '#2a6a3a', cork = '#a07040') => I(`<path d="M27 6 H37 V18 Q46 24 46 34 V56 Q46 60 42 60 H22 Q18 60 18 56 V34 Q18 24 27 18 Z" fill="${c}" fill-opacity="0.85" stroke="#111" stroke-width="2"/><rect x="27" y="4" width="10" height="8" fill="${cork}"/><path d="M23 34 V52" stroke="#fff" stroke-opacity="0.4" stroke-width="3"/>`),
  coin: (c = '#e0b030', label = '') => I(`<circle cx="32" cy="32" r="22" fill="${c}" stroke="#7a5a10" stroke-width="3"/><circle cx="32" cy="32" r="16" fill="none" stroke="#7a5a10" stroke-width="1.5"/><text x="32" y="39" font-family="${F.title}" font-size="18" font-weight="700" text-anchor="middle" fill="#5a3a08">${label}</text>`),
  gem: (c = '#3a8ad0') => I(`<path d="M16 24 L24 12 H40 L48 24 L32 56 Z" fill="${c}" stroke="#111" stroke-width="2"/><path d="M16 24 H48 M24 12 L28 24 L32 56 M40 12 L36 24 L32 56" stroke="#fff" stroke-opacity="0.5" stroke-width="1.5" fill="none"/>`),
  scroll: (c = '#e0c88c') => I(`<rect x="14" y="10" width="36" height="44" fill="${c}" stroke="#8f6f33" stroke-width="2"/><ellipse cx="14" cy="32" rx="5" ry="22" fill="#c9ab62" stroke="#8f6f33" stroke-width="2"/><ellipse cx="50" cy="32" rx="5" ry="22" fill="#c9ab62" stroke="#8f6f33" stroke-width="2"/><path d="M22 20 H42 M22 28 H40 M22 36 H42" stroke="#5a3a1a" stroke-width="2"/>`),
  card: (c = '#2a5a9a', label = '') => I(`<rect x="6" y="14" width="52" height="36" rx="4" fill="#e8eef3" stroke="#334" stroke-width="2"/><rect x="6" y="20" width="52" height="8" fill="${c}"/><rect x="12" y="33" width="12" height="10" rx="2" fill="#d4a017"/><text x="44" y="44" font-family="${F.sans}" font-size="9" text-anchor="middle" fill="#334" font-weight="700">${label}</text>`),
  book: (c = '#6b2a1e', label = '') => I(`<rect x="12" y="8" width="40" height="48" rx="3" fill="${c}" stroke="#1a0a04" stroke-width="2"/><rect x="12" y="8" width="8" height="48" fill="#000" opacity="0.3"/><text x="36" y="36" font-family="${F.serif}" font-size="10" text-anchor="middle" fill="#e8d8a8">${label}</text>`),
  rod: (c = '#7a5a30', tip = null) => I(`<path d="M10 54 L50 12" stroke="${c}" stroke-width="7" stroke-linecap="round"/>${tip || ''}`),
  ring: (c = '#c9a23a', stone = '#c02040') => I(`<circle cx="32" cy="38" r="15" fill="none" stroke="${c}" stroke-width="6"/><path d="M24 18 L32 10 L40 18 L32 26 Z" fill="${stone}" stroke="#111" stroke-width="1.5"/>`),
  orb: (c = '#8a6aff') => I(`<circle cx="32" cy="30" r="20" fill="${c}" fill-opacity="0.8" stroke="#222" stroke-width="2"/><path d="M22 22 Q26 14 34 14" stroke="#fff" stroke-width="3" fill="none"/><path d="M18 56 H46 L42 48 H22 Z" fill="#8a6a2a"/>`),
  flask: (c = '#40c080') => I(`<path d="M26 6 H38 V22 L52 52 Q54 58 48 58 H16 Q10 58 12 52 L26 22 Z" fill="#dff" fill-opacity="0.4" stroke="#333" stroke-width="2"/><path d="M18 42 H46 L50 52 Q52 56 47 56 H17 Q12 56 14 52 Z" fill="${c}"/>`),
  piece: (c = '#c9a23a', shape = 'gear') => I(shape === 'gear' ? `<g transform="translate(32 32)">${Array.from({ length: 8 }, (_, i) => `<rect x="-4" y="-25" width="8" height="10" fill="${c}" transform="rotate(${i * 45})"/>`).join('')}<circle r="17" fill="${c}" stroke="#333" stroke-width="2"/><circle r="5" fill="#222"/></g>` : shape === 'tri' ? `<path d="M32 8 L56 54 H8 Z" fill="${c}" stroke="#222" stroke-width="2"/>` : shape === 'star' ? `<path d="M32 6 L39 24 L58 25 L43 37 L48 56 L32 45 L16 56 L21 37 L6 25 L25 24 Z" fill="${c}" stroke="#222" stroke-width="2"/>` : `<rect x="12" y="12" width="40" height="40" rx="6" fill="${c}" stroke="#222" stroke-width="2"/>`),
  tool: (kind) => I({
    hammer: `<path d="M30 26 L14 56" stroke="#7a5030" stroke-width="7" stroke-linecap="round"/><rect x="18" y="10" width="32" height="14" rx="3" fill="#777" stroke="#222" stroke-width="2" transform="rotate(25 34 17)"/>`,
    crowbar: `<path d="M14 54 L46 14 Q50 8 56 12" stroke="#a02a20" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    hook: `<path d="M32 6 V40 Q32 54 20 52 Q12 50 14 42" stroke="#888" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 42 L10 46" stroke="#888" stroke-width="5"/>`,
    rope: `<ellipse cx="32" cy="34" rx="20" ry="14" fill="none" stroke="#b09060" stroke-width="6"/><ellipse cx="32" cy="34" rx="12" ry="8" fill="none" stroke="#9a7a48" stroke-width="5"/><path d="M50 36 Q58 48 50 58" stroke="#b09060" stroke-width="5" fill="none"/>`,
    knife: `<path d="M10 50 L40 20 L50 14 L46 26 L18 56 Z" fill="#cfd4da" stroke="#333" stroke-width="2"/><path d="M10 50 L18 56 L12 60 L6 56 Z" fill="#5a3a1a"/>`,
    match: `<path d="M16 52 L46 16" stroke="#e8c890" stroke-width="5" stroke-linecap="round"/><circle cx="47" cy="15" r="5" fill="#c02020"/>`,
    candle: `<rect x="24" y="22" width="16" height="34" rx="2" fill="#f0e8d0" stroke="#7a6a50" stroke-width="2"/><path d="M32 6 Q38 14 32 20 Q26 14 32 6 Z" fill="#ffb030"/>`,
    lamp: `<rect x="22" y="18" width="20" height="30" rx="4" fill="#ffe8a0" fill-opacity="0.7" stroke="#8a6a2a" stroke-width="3"/><path d="M20 18 H44 L38 10 H26 Z M22 48 H42 V54 H22 Z" fill="#8a6a2a"/><path d="M32 26 Q36 32 32 38 Q28 32 32 26 Z" fill="#ff9a20"/>`,
    wrench: `<path d="M18 50 L40 28" stroke="#8a9098" stroke-width="8" stroke-linecap="round"/><path d="M40 28 m-6 -10 a 12 12 0 1 0 16 16 l-6 -6 -4 -8 Z" fill="#8a9098" stroke="#333" stroke-width="2"/>`,
    shovel: `<path d="M44 12 L26 40" stroke="#7a5030" stroke-width="6" stroke-linecap="round"/><path d="M24 34 L34 42 L22 58 Q14 60 12 52 Z" fill="#888" stroke="#333" stroke-width="2"/>`,
    feather: `<path d="M50 8 Q20 20 14 56 Q36 40 50 8 Z" fill="#f0f0f0" stroke="#666" stroke-width="2"/><path d="M14 56 L42 18" stroke="#888" stroke-width="2"/>`,
    fuse: `<rect x="22" y="8" width="20" height="48" rx="4" fill="#e9e4d8" stroke="#555" stroke-width="2"/><rect x="22" y="8" width="20" height="10" rx="3" fill="#9aa3ad"/><rect x="22" y="46" width="20" height="10" rx="3" fill="#9aa3ad"/>`,
    magnet: `<path d="M16 12 V36 Q16 52 32 52 Q48 52 48 36 V12 H38 V36 Q38 42 32 42 Q26 42 26 36 V12 Z" fill="#c02020" stroke="#222" stroke-width="2"/><rect x="16" y="8" width="10" height="8" fill="#ccc"/><rect x="38" y="8" width="10" height="8" fill="#ccc"/>`,
    battery: `<rect x="16" y="14" width="32" height="44" rx="4" fill="#222" stroke="#000"/><rect x="16" y="14" width="32" height="14" rx="4" fill="#d4a017"/><rect x="26" y="8" width="12" height="7" fill="#999"/>`,
    glove: `<path d="M18 58 V30 Q18 24 22 24 V12 Q22 8 26 8 Q30 8 30 12 V22 V8 Q30 4 34 4 Q38 4 38 8 V22 V10 Q38 6 42 6 Q46 6 46 10 V36 Q46 58 30 58 Z" fill="#a07040" stroke="#3a2010" stroke-width="2"/>`,
  }[kind]),
};

// Ausgang mit zwei Bedingungen: Schloss (Code) UND Gegenstand – Reihenfolge egal.
// Das Schloss bekommt als solve: gateSolve(flag, …)
export const EXIT_FX = (msg, sound = 'door') => [['set', 'raus'], ['sound', sound], ['say', msg], ['exit']];
export function gate({ id = 'ausgang', name, prop, at, p = {}, lock, item, flag, useMsg, needItemMsg, exitMsg, sound = 'door', pre = [] }) {
  return {
    id, name, prop, at, p: { open: 'raus', ...p },
    rules: [
      ...pre,
      { use: item, do: [['take', item], ['set', flag], ['if', 'ok:' + lock, EXIT_FX(exitMsg, sound), [['sound', 'unlock'], ['say', useMsg]]]] },
      { if: '!ok:' + lock, do: [['lock', lock]] },
      { if: '!' + flag, do: [['say', needItemMsg]] },
      { do: EXIT_FX(exitMsg, sound) },
    ],
  };
}
// Zwischenmeldung nur, solange der zweite Teil (Gegenstand) noch fehlt – sonst direkt der Ausgang
export const gateSolve = (flag, msg, exitMsg, sound = 'door') => [['if', flag, EXIT_FX(exitMsg, sound), [['say', msg]]]];
