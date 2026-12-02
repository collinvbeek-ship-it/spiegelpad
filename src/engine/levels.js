import { generateLevel } from './generator.js';

export const LEVELS_PER_WORLD = 25;
export const LEVEL_VERSION = 'v1';

export const WORLDS = [
  {
    id: 1,
    name: 'Tempeltuin',
    tagline: 'Draai de spiegels, raak het doel.',
    tip: 'Tik op een spiegel om hem te draaien. Leid het licht naar het doel.',
  },
  {
    id: 2,
    name: 'Kristalgrot',
    tagline: 'Eén straal, meerdere doelen.',
    tip: 'Alle doelen moeten tegelijk oplichten.',
  },
  {
    id: 3,
    name: 'Woestijnruïne',
    tagline: 'Muren en vaste spiegels.',
    tip: 'Muren houden licht tegen. Spiegels met een slot kun je niet draaien.',
  },
  {
    id: 4,
    name: 'Sterrenwacht',
    tagline: 'Filters kleuren het licht.',
    tip: 'Een filter kleurt het licht. Een doel licht alleen op in zijn eigen kleur.',
  },
];

const lerp = (a, b, t) => Math.round(a + (b - a) * t);

export function paramsFor(world, index) {
  const t = index / (LEVELS_PER_WORLD - 1);
  switch (world) {
    case 1:
      return {
        size: index < 10 ? 5 : 6,
        mirrors: lerp(1, 5, t),
        targets: 1,
        filters: 0,
        decoys: lerp(0, 3, t),
        lockedDecoys: 0,
        lockedPath: 0,
        walls: 0,
        scramble: lerp(1, 4, t),
        minPar: index < 3 ? 1 : lerp(1, 3, t),
      };
    case 2:
      return {
        size: t < 0.5 ? 6 : 7,
        mirrors: lerp(3, 6, t),
        targets: t < 0.5 ? 2 : 3,
        filters: 0,
        decoys: lerp(2, 5, t),
        lockedDecoys: 0,
        lockedPath: 0,
        walls: 0,
        scramble: lerp(2, 5, t),
        minPar: lerp(2, 4, t),
      };
    case 3:
      return {
        size: t < 0.4 ? 6 : 7,
        mirrors: lerp(4, 7, t),
        targets: 2,
        filters: 0,
        decoys: lerp(3, 6, t),
        lockedDecoys: 1,
        lockedPath: lerp(1, 2, t),
        walls: lerp(3, 7, t),
        scramble: lerp(3, 6, t),
        minPar: lerp(2, 4, t),
      };
    case 4:
    default:
      return {
        size: 7,
        mirrors: lerp(4, 7, t),
        targets: t < 0.4 ? 2 : 3,
        filters: t < 0.6 ? 1 : 2,
        decoys: lerp(3, 6, t),
        lockedDecoys: 1,
        lockedPath: 1,
        walls: lerp(2, 5, t),
        scramble: lerp(3, 6, t),
        minPar: lerp(2, 5, t),
      };
  }
}

const cache = new Map();

export function getLevel(world, index) {
  const id = `${LEVEL_VERSION}-w${world}-l${index}`;
  if (!cache.has(id)) cache.set(id, generateLevel(paramsFor(world, index), id));
  return cache.get(id);
}

// Dagpuzzel: iedereen krijgt op dezelfde dag dezelfde puzzel.
export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaily(dateKey = todayKey()) {
  const id = `${LEVEL_VERSION}-daily-${dateKey}`;
  if (!cache.has(id)) {
    const params = { ...paramsFor(4, 18) };
    cache.set(id, generateLevel(params, id));
  }
  return cache.get(id);
}

// Sterren: par of beter = 3, tot par + 2 = 2, anders 1. Met hint maximaal 2.
export function starsFor(moves, par, usedHint) {
  let stars = moves <= par ? 3 : moves <= par + 2 ? 2 : 1;
  if (usedHint) stars = Math.min(stars, 2);
  return stars;
}
