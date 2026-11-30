import { isSolved, toggle } from './board.js';

// Zoekt het kleinste aantal spiegels dat je moet omdraaien om het level op te lossen.
// Probeert eerst alle combinaties van 1 spiegel, dan 2, enzovoort.
// Geeft { moves, flips } terug, waarbij flips de indexen van de om te draaien spiegels zijn.
export function solve(level, state) {
  if (isSolved(level, state)) return { moves: 0, flips: [] };

  const free = [];
  level.mirrors.forEach((m, i) => {
    if (!m.locked) free.push(i);
  });

  // Bovengrens: het aantal spiegels dat afwijkt van de bekende oplossing.
  let bound = 0;
  level.mirrors.forEach((m, i) => {
    if (!m.locked && state[i] !== level.solution[i]) bound++;
  });
  bound = Math.max(bound, 1);

  const work = state.slice();
  for (let k = 1; k <= bound; k++) {
    const found = searchCombos(level, work, free, k, 0, []);
    if (found) return { moves: k, flips: found };
  }

  // Valt terug op de bekende oplossing (zou niet nodig moeten zijn).
  const flips = [];
  level.mirrors.forEach((m, i) => {
    if (state[i] !== level.solution[i]) flips.push(i);
  });
  return { moves: flips.length, flips };
}

function searchCombos(level, work, free, k, start, chosen) {
  if (chosen.length === k) {
    return isSolved(level, work) ? chosen.slice() : null;
  }
  for (let i = start; i <= free.length - (k - chosen.length); i++) {
    const idx = free[i];
    work[idx] = toggle(work[idx]);
    chosen.push(idx);
    const res = searchCombos(level, work, free, k, i + 1, chosen);
    chosen.pop();
    work[idx] = toggle(work[idx]);
    if (res) return res;
  }
  return null;
}

// Hint: welke spiegel moet je als eerste draaien?
export function hint(level, state) {
  const { flips } = solve(level, state);
  return flips.length ? flips[0] : null;
}
