// Kern van Spiegelpad: het raster en het volgen van de lichtstraal.
//
// Een level ziet er zo uit:
// {
//   size, source: { x, y, dir },
//   targets: [{ x, y, color }],   // color: null = elke kleur, anders 'W' | 'M' | 'A' | 'G'
//   mirrors: [{ x, y, locked }],  // de stand van elke spiegel zit in een losse state-array
//   walls:   [{ x, y }],
//   filters: [{ x, y, color }],
//   start: ['/', '\\', ...],      // beginstand per spiegel
//   solution: ['/', '\\', ...],   // een geldige oplossing
//   par,                          // minimaal aantal zetten
// }

export const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };

export const REFLECT = {
  '/': { N: 'E', E: 'N', S: 'W', W: 'S' },
  '\\': { N: 'W', W: 'N', S: 'E', E: 'S' },
};

export const toggle = (type) => (type === '/' ? '\\' : '/');

// Bouwt een snelle opzoektabel: per vak wat erop staat.
export function buildCells(level) {
  const { size } = level;
  const cells = new Array(size * size).fill(null);
  const put = (x, y, v) => {
    cells[y * size + x] = v;
  };
  put(level.source.x, level.source.y, { kind: 'source' });
  level.walls.forEach((w) => put(w.x, w.y, { kind: 'wall' }));
  level.filters.forEach((f, i) => put(f.x, f.y, { kind: 'filter', idx: i }));
  level.targets.forEach((t, i) => put(t.x, t.y, { kind: 'target', idx: i }));
  level.mirrors.forEach((m, i) => put(m.x, m.y, { kind: 'mirror', idx: i }));
  return cells;
}

function getCells(level) {
  if (!level._cells) {
    Object.defineProperty(level, '_cells', {
      value: buildCells(level),
      enumerable: false,
      configurable: true,
    });
  }
  return level._cells;
}

// Na het wijzigen van muren, spiegels, doelen of filters moet de opzoektabel opnieuw.
export function invalidateCells(level) {
  delete level._cells;
}

// Volgt de straal vanaf de bron.
// Geeft terug: segmenten (per kleur een lijn met hoekpunten), welke doelen geraakt zijn,
// alle vakken waar de straal doorheen gaat, en of het level is opgelost.
export function trace(level, state) {
  const { size, source } = level;
  const cells = getCells(level);

  let x = source.x;
  let y = source.y;
  let dir = source.dir;
  let color = 'W';

  const segments = [];
  let seg = { color, points: [{ x, y }] };
  const lit = level.targets.map(() => false);
  const beamCells = new Set();
  const seen = new Set();

  const maxSteps = size * size * 8;
  for (let step = 0; step < maxSteps; step++) {
    const [dx, dy] = DIRS[dir];
    const nx = x + dx;
    const ny = y + dy;

    if (nx < 0 || ny < 0 || nx >= size || ny >= size) {
      seg.points.push({ x: x + dx * 0.5, y: y + dy * 0.5 });
      break;
    }

    const cell = cells[ny * size + nx];
    if (cell && (cell.kind === 'wall' || cell.kind === 'source')) {
      seg.points.push({ x: x + dx * 0.5, y: y + dy * 0.5 });
      break;
    }

    x = nx;
    y = ny;
    beamCells.add(y * size + x);

    const key = `${x},${y},${dir},${color}`;
    if (seen.has(key)) {
      seg.points.push({ x, y });
      break;
    }
    seen.add(key);

    if (!cell) continue;

    if (cell.kind === 'target') {
      const t = level.targets[cell.idx];
      if (t.color == null || t.color === color) lit[cell.idx] = true;
    } else if (cell.kind === 'filter') {
      seg.points.push({ x, y });
      segments.push(seg);
      color = level.filters[cell.idx].color;
      seg = { color, points: [{ x, y }] };
    } else if (cell.kind === 'mirror') {
      seg.points.push({ x, y });
      dir = REFLECT[state[cell.idx]][dir];
    }
  }
  segments.push(seg);

  return { segments, lit, beamCells, solved: lit.length > 0 && lit.every(Boolean) };
}

export const isSolved = (level, state) => trace(level, state).solved;
