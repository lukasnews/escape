// Spiegel-Lichtstrahl-Rätsel (reine Logik, vom Spiel und vom Prüfprogramm genutzt)
// Zellen: '.' leer, 'M' drehbarer Spiegel, 'X' Säule (blockiert), 'T' Ziel (Sonnenscheibe)
// Spiegel-Ausrichtung: '/' oder '\\'
export const BEAM_LEVEL = {
  cols: 6,
  rows: 5,
  // Licht fällt von oben in Spalte 1 hinein (Richtung nach unten)
  src: { x: 1, y: -1, dx: 0, dy: 1 },
  grid: [
    '.M.M.X',
    '.X...M',
    'XM.M.M',
    '...X..',
    'TM..M.',
  ],
  // Startausrichtung der Spiegel (in Lesereihenfolge der 'M'-Zellen)
  start: ['/', '\\', '/', '\\', '/', '\\', '\\', '/'],
};

export function mirrorCells(level) {
  const cells = [];
  level.grid.forEach((row, y) => [...row].forEach((c, x) => c === 'M' && cells.push([x, y])));
  return cells;
}

export function simulateBeam(level, orient) {
  const mirrors = mirrorCells(level);
  const idx = new Map(mirrors.map(([x, y], i) => [x + ',' + y, i]));
  let { x, y, dx, dy } = level.src;
  const path = [[x, y]];
  const seen = new Set();
  for (let step = 0; step < 200; step++) {
    x += dx;
    y += dy;
    if (x < 0 || y < 0 || x >= level.cols || y >= level.rows) {
      path.push([x, y]);
      return { path, hit: false };
    }
    path.push([x, y]);
    const c = level.grid[y][x];
    if (c === 'T') return { path, hit: true };
    if (c === 'X') return { path, hit: false, blocked: true };
    if (c === 'M') {
      const o = orient[idx.get(x + ',' + y)];
      if (o === '/') [dx, dy] = [-dy, -dx];
      else [dx, dy] = [dy, dx];
    }
    const key = `${x},${y},${dx},${dy}`;
    if (seen.has(key)) return { path, hit: false };
    seen.add(key);
  }
  return { path, hit: false };
}

// Alle Lösungen durch Ausprobieren (für das Prüfprogramm)
export function beamSolutions(level) {
  const n = mirrorCells(level).length;
  const out = [];
  for (let m = 0; m < 1 << n; m++) {
    const o = Array.from({ length: n }, (_, i) => ((m >> i) & 1 ? '\\' : '/'));
    if (simulateBeam(level, o).hit) out.push(o);
  }
  return out;
}

// Lösungsweg als Text für die letzte Tippstufe, z. B. "2× rechts, 1× runter, …"
export function beamWeg(level) {
  const sol = beamSolutions(level)[0];
  if (!sol) return '';
  const { path } = simulateBeam(level, sol);
  const name = (dx, dy) => (dx > 0 ? 'rechts' : dx < 0 ? 'links' : dy > 0 ? 'runter' : 'hoch');
  const segs = [];
  for (let i = 1; i < path.length; i++) {
    const d = name(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    if (segs.length && segs[segs.length - 1][0] === d) segs[segs.length - 1][1]++;
    else segs.push([d, 1]);
  }
  return 'Der Strahl muss so laufen (Felder ab der Lichtquelle): ' + segs.map(([d, n]) => `${n}× ${d}`).join(', ') + '.';
}
