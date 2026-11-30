import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LEVELS_PER_WORLD, WORLDS } from './engine/levels.js';

const KEY = 'spiegelpad:v1';

const DEFAULT = {
  stars: {}, // { 'w1-l0': 3 }
  daily: {}, // { '2026-12-01': 2 }
  settings: { sound: true, haptics: true },
  seenTips: {}, // { 1: true }
};

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [data, setData] = useState(DEFAULT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setData({ ...DEFAULT, ...parsed, settings: { ...DEFAULT.settings, ...parsed.settings } });
        }
      } catch {
        // Lege of kapotte opslag: begin gewoon opnieuw.
      }
      setLoaded(true);
    })();
  }, []);

  const update = useCallback((fn) => {
    setData((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const api = useMemo(
    () => ({
      data,
      loaded,
      starsOf: (w, l) => data.stars[`w${w}-l${l}`] || 0,
      saveStars: (w, l, stars) =>
        update((d) => {
          const k = `w${w}-l${l}`;
          if ((d.stars[k] || 0) >= stars) return d;
          return { ...d, stars: { ...d.stars, [k]: stars } };
        }),
      saveDaily: (dateKey, stars) =>
        update((d) => {
          if ((d.daily[dateKey] || 0) >= stars) return d;
          return { ...d, daily: { ...d.daily, [dateKey]: stars } };
        }),
      setSetting: (name, value) =>
        update((d) => ({ ...d, settings: { ...d.settings, [name]: value } })),
      markTipSeen: (world) => update((d) => ({ ...d, seenTips: { ...d.seenTips, [world]: true } })),
      resetProgress: () => update((d) => ({ ...DEFAULT, settings: d.settings })),
    }),
    [data, loaded, update],
  );

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export const useProgress = () => useContext(ProgressContext);

// --- Afgeleide gegevens ---

export function worldStats(data, world) {
  let done = 0;
  let stars = 0;
  for (let l = 0; l < LEVELS_PER_WORLD; l++) {
    const s = data.stars[`w${world}-l${l}`] || 0;
    if (s > 0) done++;
    stars += s;
  }
  return { done, stars, maxStars: LEVELS_PER_WORLD * 3 };
}

// Een wereld gaat open als je er in de vorige 20 levels van hebt gehaald.
export const UNLOCK_THRESHOLD = 20;

export function isWorldUnlocked(data, world) {
  if (world === 1) return true;
  return worldStats(data, world - 1).done >= UNLOCK_THRESHOLD;
}

// Een level is speelbaar als het vorige level gehaald is (of als het het eerste is).
export function isLevelUnlocked(data, world, level) {
  if (!isWorldUnlocked(data, world)) return false;
  if (level === 0) return true;
  return (data.stars[`w${world}-l${level - 1}`] || 0) > 0;
}

// Het eerstvolgende level om te spelen, voor de knop "Spelen".
export function nextLevel(data) {
  for (const w of WORLDS) {
    if (!isWorldUnlocked(data, w.id)) break;
    for (let l = 0; l < LEVELS_PER_WORLD; l++) {
      if (!data.stars[`w${w.id}-l${l}`]) return { world: w.id, level: l };
    }
  }
  // Alles gehaald: laatste ontgrendelde wereld, eerste level zonder 3 sterren.
  for (const w of WORLDS) {
    for (let l = 0; l < LEVELS_PER_WORLD; l++) {
      if ((data.stars[`w${w.id}-l${l}`] || 0) < 3) return { world: w.id, level: l };
    }
  }
  return { world: 1, level: 0 };
}
