// Baukasten für Räume: kurze Helfer für häufige Objekt- und Rätselmuster.
import { F, svg, text, paper, esc } from './art.js';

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
