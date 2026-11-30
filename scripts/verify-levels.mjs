// Controleert alle levels: oplosbaar, niet al opgelost bij de start, par klopt.
// Gebruik: npm run verify
import { getLevel, getDaily, WORLDS, LEVELS_PER_WORLD } from '../src/engine/levels.js';
import { isSolved, trace } from '../src/engine/board.js';
import { solve } from '../src/engine/solver.js';

let errors = 0;
const t0 = Date.now();

function check(generated, label) {
  // Verse kopie: zo test je de level-data zelf, zonder caches uit de generator.
  const level = JSON.parse(JSON.stringify(generated));
  const problems = [];
  if (!isSolved(level, level.solution)) problems.push('oplossing werkt niet');
  if (isSolved(level, level.start)) problems.push('al opgelost bij start');
  const { moves, flips } = solve(level, level.start);
  if (moves !== level.par) problems.push(`par ${level.par} != solver ${moves}`);
  const after = level.start.slice();
  flips.forEach((i) => (after[i] = after[i] === '/' ? '\\' : '/'));
  if (!isSolved(level, after)) problems.push('solver-oplossing werkt niet');
  if (level.mirrors.some((m, i) => m.locked && level.start[i] !== level.solution[i]))
    problems.push('vaste spiegel staat verkeerd');
  if (problems.length) {
    errors++;
    console.log(`FOUT ${label}: ${problems.join(', ')}`);
  }
  return level;
}

for (const w of WORLDS) {
  const pars = [];
  for (let i = 0; i < LEVELS_PER_WORLD; i++) {
    const lvl = getLevel(w.id, i);
    check(lvl, `wereld ${w.id} level ${i + 1}`);
    pars.push(lvl.par);
  }
  console.log(`Wereld ${w.id} (${w.name}): par per level ${pars.join(' ')}`);
}

const day = new Date('2026-12-01');
for (let d = 0; d < 365; d++) {
  const date = new Date(day.getTime() + d * 86400000);
  const k = date.toISOString().slice(0, 10);
  check(getDaily(k), `dagpuzzel ${k}`);
}
console.log('365 dagpuzzels gecontroleerd');

// Ascii-weergave van level 1 en de dagpuzzel als sanity check
function draw(level) {
  const rows = [];
  for (let y = 0; y < level.size; y++) {
    let row = '';
    for (let x = 0; x < level.size; x++) {
      let ch = '.';
      if (level.source.x === x && level.source.y === y) ch = 'S';
      level.walls.forEach((c) => c.x === x && c.y === y && (ch = '#'));
      level.filters.forEach((c) => c.x === x && c.y === y && (ch = c.color.toLowerCase()));
      level.targets.forEach((c) => c.x === x && c.y === y && (ch = c.color || 'T'));
      level.mirrors.forEach((m, i) => m.x === x && m.y === y && (ch = level.start[i]));
      row += ch + ' ';
    }
    rows.push(row);
  }
  return rows.join('\n');
}
console.log('\nWereld 1 level 1:\n' + draw(getLevel(1, 0)));
console.log('\nWereld 4 level 25:\n' + draw(getLevel(4, 24)));
void trace;

console.log(`\nKlaar in ${Date.now() - t0} ms, ${errors} fouten`);
process.exit(errors ? 1 : 0);
