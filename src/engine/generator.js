import { DIRS, REFLECT, invalidateCells, toggle, trace, isSolved } from './board.js';
import { createRng, hashString } from './rng.js';
import { solve } from './solver.js';

const LEFT = { N: 'W', W: 'S', S: 'E', E: 'N' };
const RIGHT = { N: 'E', E: 'S', S: 'W', W: 'N' };
const FILTER_COLORS = ['M', 'A', 'G'];

function mirrorFor(dirIn, dirOut) {
  return REFLECT['/'][dirIn] === dirOut ? '/' : '\\';
}

// Werkwijze:
// 1. Loop vanaf de bron een willekeurige route met bochten; elke bocht wordt een spiegel.
// 2. Zet doelen (en eventueel kleurfilters) op die route.
// 3. Voeg lokspiegels en muren toe buiten de straal.
// 4. Draai een deel van de spiegels om: dat is de beginstand.
// 5. Bereken met de solver de echte par.
export function generateLevel(params, seedKey) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const rng = createRng(hashString(`${seedKey}#${attempt}`));
    const level = tryBuild(params, rng);
    if (level) {
      level.id = seedKey;
      return level;
    }
  }
  throw new Error(`Kon geen level maken voor ${seedKey}`);
}

function tryBuild(p, rng) {
  const N = p.size;
  const inB = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const key = (x, y) => y * N + x;

  // 1. Bron op de rand, kijkend naar binnen.
  const side = rng.pick(['N', 'E', 'S', 'W']);
  const r = rng.int(1, N - 2);
  const source =
    side === 'W' ? { x: 0, y: r, dir: 'E' }
    : side === 'E' ? { x: N - 1, y: r, dir: 'W' }
    : side === 'N' ? { x: r, y: 0, dir: 'S' }
    : { x: r, y: N - 1, dir: 'N' };

  const visited = new Set([key(source.x, source.y)]);
  const path = []; // vakken op de route (zonder bron), in volgorde
  const pathMirrors = []; // { x, y, type }
  let x = source.x;
  let y = source.y;
  let dir = source.dir;
  let turns = 0;

  for (;;) {
    const segLen = rng.int(1, Math.max(2, N - 2));
    let steps = 0;
    while (steps < segLen) {
      const nx = x + DIRS[dir][0];
      const ny = y + DIRS[dir][1];
      if (!inB(nx, ny) || visited.has(key(nx, ny))) break;
      x = nx;
      y = ny;
      visited.add(key(x, y));
      path.push({ x, y });
      steps++;
    }
    if (steps === 0) return null;
    if (turns >= p.mirrors) break;

    const options = rng.shuffle([LEFT[dir], RIGHT[dir]]);
    let turned = false;
    for (const nd of options) {
      const nx = x + DIRS[nd][0];
      const ny = y + DIRS[nd][1];
      if (inB(nx, ny) && !visited.has(key(nx, ny))) {
        pathMirrors.push({ x, y, type: mirrorFor(dir, nd) });
        path[path.length - 1].mirror = true;
        dir = nd;
        turns++;
        turned = true;
        break;
      }
    }
    if (!turned) break;
  }
  if (turns !== p.mirrors) return null;

  // 2. Doelen en filters op de route.
  const last = path[path.length - 1];
  const plain = path.slice(0, -1).filter((c) => !c.mirror);
  const extraTargets = p.targets - 1;
  if (plain.length < extraTargets + p.filters + 1) return null;

  const shuffledPlain = rng.shuffle(plain);
  const targetCells = [...shuffledPlain.slice(0, extraTargets), last];
  const filterCells = shuffledPlain.slice(extraTargets, extraTargets + p.filters);

  const colors = rng.shuffle(FILTER_COLORS);
  const filters = filterCells.map((c, i) => ({ x: c.x, y: c.y, color: colors[i] }));

  const mirrors = pathMirrors.map((m) => ({ x: m.x, y: m.y, locked: false }));
  const solution = pathMirrors.map((m) => m.type);

  const level = {
    size: N,
    source,
    targets: targetCells.map((c) => ({ x: c.x, y: c.y, color: null })),
    mirrors,
    walls: [],
    filters,
    solution,
    start: null,
    par: 0,
  };

  // In kleurwerelden krijgt elk doel de kleur die de straal daar heeft.
  if (p.filters > 0) {
    const colorAt = beamColorMap(level, solution);
    level.targets.forEach((t) => {
      t.color = colorAt.get(key(t.x, t.y)) || 'W';
    });
    if (!level.targets.some((t) => t.color !== 'W')) return null;
  }

  const solved = trace(level, solution);
  if (!solved.solved) return null;

  // 3. Lokspiegels en muren buiten de straal.
  const taken = new Set([...visited, ...solved.beamCells]);
  const free = [];
  for (let yy = 0; yy < N; yy++) {
    for (let xx = 0; xx < N; xx++) {
      if (!taken.has(key(xx, yy))) free.push({ x: xx, y: yy });
    }
  }
  const nearBeam = (c) =>
    [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => solved.beamCells.has(key(c.x + dx, c.y + dy)));

  const freeShuffled = rng.shuffle(free);
  const near = freeShuffled.filter(nearBeam);
  const far = freeShuffled.filter((c) => !nearBeam(c));
  const decoyPool = [...near, ...far];

  const decoys = decoyPool.slice(0, p.decoys);
  const used = new Set(decoys.map((c) => key(c.x, c.y)));
  decoys.forEach((c, i) => {
    level.mirrors.push({ x: c.x, y: c.y, locked: i < p.lockedDecoys });
    level.solution.push(rng.chance(0.5) ? '/' : '\\');
  });

  const wallPool = rng.shuffle(free.filter((c) => !used.has(key(c.x, c.y))));
  level.walls = wallPool.slice(0, p.walls).map((c) => ({ x: c.x, y: c.y }));

  // Vaste spiegels op de route (die staan meteen goed).
  const lockIdx = rng.shuffle(pathMirrors.map((_, i) => i)).slice(0, p.lockedPath);
  lockIdx.forEach((i) => {
    level.mirrors[i].locked = true;
  });
  invalidateCells(level);

  if (!isSolved(level, level.solution)) return null;

  // 4. Beginstand: een aantal vrije routespiegels omdraaien, lokspiegels willekeurig.
  const freePath = pathMirrors.map((_, i) => i).filter((i) => !level.mirrors[i].locked);
  if (freePath.length === 0) return null;
  const scrambleCount = Math.min(p.scramble, freePath.length);
  const toFlip = new Set(rng.shuffle(freePath).slice(0, scrambleCount));

  const start = level.solution.map((t, i) => {
    if (i < pathMirrors.length) return toFlip.has(i) ? toggle(t) : t;
    if (level.mirrors[i].locked) return t;
    return rng.chance(0.5) ? toggle(t) : t;
  });
  if (isSolved(level, start)) return null;
  level.start = start;

  // 5. Echte par.
  const { moves } = solve(level, start);
  if (moves < p.minPar) return null;
  level.par = moves;

  return level;
}

// Kleur van de straal per vak, voor de oplossing.
function beamColorMap(level, state) {
  const map = new Map();
  const { segments } = trace(level, state);
  segments.forEach((seg) => {
    for (let i = 0; i < seg.points.length - 1; i++) {
      const a = seg.points[i];
      const b = seg.points[i + 1];
      const steps = Math.round(Math.abs(b.x - a.x) + Math.abs(b.y - a.y));
      const sx = Math.sign(b.x - a.x);
      const sy = Math.sign(b.y - a.y);
      for (let s = 1; s <= steps; s++) {
        const cx = Math.round(a.x + sx * s);
        const cy = Math.round(a.y + sy * s);
        if (cx >= 0 && cy >= 0 && cx < level.size && cy < level.size) {
          map.set(cy * level.size + cx, seg.color);
        }
      }
    }
  });
  return map;
}
