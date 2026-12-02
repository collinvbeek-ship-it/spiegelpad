import { getLocales } from 'expo-localization';

// Teksten van de app. Engels is de standaard; Nederlands als het toestel op Nederlands staat.
// Nieuwe taal toevoegen: kopieer het `en`-blok, vertaal het en voeg de taalcode toe aan SUPPORTED.

export const APP_NAME = 'Mirrorlight';

const en = {
  back: 'Back',
  play: 'Play',
  continueLevel: 'Continue · level {n}',
  worlds: 'Worlds',
  daily: 'Daily puzzle',
  new: 'NEW',
  starsTotal: '{n} stars',
  settings: 'Settings',
  arenaChip: 'ARENA {n} · {name}',

  worldKicker: 'WORLD {n}',
  worldA11y: 'World {n}, {name}',
  locked: 'locked',
  unlockHint: 'Complete {n} more levels in world {prev} to open this arena.',
  moreArenas: 'More arenas coming in a future update.',
  levelA11y: 'Level {n}, {stars} stars',
  levelLockedA11y: 'Level {n}, locked',

  gameTitle: 'World {w} · Level {l}',
  dailyTitle: 'Daily puzzle · {date}',
  moves: 'Moves',
  par: 'Par',
  targets: 'Targets',
  undo: 'Undo',
  hint: 'Hint',
  restart: 'Restart',
  hintNote: 'Using a hint caps this level at 2 stars.',
  mirror: 'Mirror, tap to rotate',
  mirrorLocked: 'Locked mirror',
  tutorialLabel: 'HOW TO PLAY {n}/3',
  tut0a: 'Light shines from the source and bounces off mirrors. Tap the glowing mirror.',
  tut0b: 'See how the light now travels a different way?',
  tut1: 'Each tap turns a mirror a quarter turn. Follow the light to the target.',
  tut2: 'Par is the fewest moves possible. Match it to earn 3 stars. Can you do it on your own?',

  perfect: 'Perfect!',
  solved: 'Solved',
  movesLine: '{n} moves · par {par}',
  movesLineOne: '1 move · par {par}',
  winPerfect: 'Within par: three stars.',
  winHint: 'Solved with a hint.',
  winTry: 'Can you do it in {par} moves?',
  winLocked: 'Complete 20 levels in this world to open the next one.',
  nextLevel: 'Next level',
  toOverview: 'Back to overview',
  toMenu: 'Back to menu',
  again: 'Play again',
  gotIt: 'Got it',

  sound: 'Sound',
  haptics: 'Vibration',
  privacy: 'Privacy policy',
  resetProgress: 'Reset progress',
  resetTitle: 'Reset progress',
  resetBody: 'All your stars and progress will be erased. This cannot be undone.',
  resetConfirmWeb: 'Erase all progress?',
  cancel: 'Cancel',
  erase: 'Erase',
  settingsFooter: 'No account, no tracking. Your progress is stored only on this device.',

  worldsData: {
    1: {
      name: 'Temple Garden',
      tagline: 'Turn the mirrors, hit the target.',
      tip: 'Tap a mirror to turn it. Guide the light to the target.',
    },
    2: {
      name: 'Crystal Cave',
      tagline: 'One beam, many targets.',
      tip: 'All targets must light up at the same time.',
      introTitle: 'New: multiple targets',
      introText: 'One beam must now hit every target at once. Light passes straight through a target.',
    },
    3: {
      name: 'Desert Ruins',
      tagline: 'Walls and locked mirrors.',
      tip: 'Walls block the light. Mirrors with a lock cannot be turned.',
      introTitle: 'New: walls and locks',
      introText: 'Walls stop the light. A mirror with a lock is fixed in place: you cannot turn it.',
    },
    4: {
      name: 'Star Observatory',
      tagline: 'Filters color the light.',
      tip: 'A filter colors the light. A target only lights up in its own color.',
      introTitle: 'New: color',
      introText: 'A filter colors the light. A colored target only lights up when the light has the same color.',
    },
  },
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const nl = {
  back: 'Terug',
  play: 'Spelen',
  continueLevel: 'Verder · level {n}',
  worlds: 'Werelden',
  daily: 'Dagpuzzel',
  new: 'NIEUW',
  starsTotal: '{n} sterren',
  settings: 'Instellingen',
  arenaChip: 'ARENA {n} · {name}',

  worldKicker: 'WERELD {n}',
  worldA11y: 'Wereld {n}, {name}',
  locked: 'op slot',
  unlockHint: 'Haal nog {n} levels in wereld {prev} om deze arena te openen.',
  moreArenas: "Meer arena's volgen in een update.",
  levelA11y: 'Level {n}, {stars} sterren',
  levelLockedA11y: 'Level {n}, op slot',

  gameTitle: 'Wereld {w} · Level {l}',
  dailyTitle: 'Dagpuzzel · {date}',
  moves: 'Zetten',
  par: 'Par',
  targets: 'Doelen',
  undo: 'Ongedaan',
  hint: 'Hint',
  restart: 'Opnieuw',
  hintNote: 'Met een hint haal je maximaal 2 sterren.',
  mirror: 'Spiegel, tik om te draaien',
  mirrorLocked: 'Vaste spiegel',
  tutorialLabel: 'UITLEG {n}/3',
  tut0a: 'Het licht komt uit de bron en kaatst op spiegels. Tik op de spiegel die oplicht.',
  tut0b: 'Zie je hoe het licht nu een andere kant op gaat?',
  tut1: 'Elke tik draait een spiegel een kwartslag. Volg het licht naar het doel.',
  tut2: 'Par is het kleinste aantal zetten. Haal je de par, dan krijg je 3 sterren. Lukt het zonder hulp?',

  perfect: 'Perfect!',
  solved: 'Opgelost',
  movesLine: '{n} zetten · par {par}',
  movesLineOne: '1 zet · par {par}',
  winPerfect: 'Binnen de par: drie sterren.',
  winHint: 'Opgelost met een hint.',
  winTry: 'Lukt het in {par} zetten?',
  winLocked: 'Haal 20 levels in deze wereld om de volgende te openen.',
  nextLevel: 'Volgende level',
  toOverview: 'Naar overzicht',
  toMenu: 'Terug naar menu',
  again: 'Nog een keer',
  gotIt: 'Begrepen',

  sound: 'Geluid',
  haptics: 'Trillen',
  privacy: 'Privacybeleid',
  resetProgress: 'Voortgang wissen',
  resetTitle: 'Voortgang wissen',
  resetBody: 'Al je sterren en voortgang worden gewist. Dit kun je niet ongedaan maken.',
  resetConfirmWeb: 'Alle voortgang wissen?',
  cancel: 'Annuleren',
  erase: 'Wissen',
  settingsFooter: 'Geen account, geen tracking. Je voortgang staat alleen op dit toestel.',

  worldsData: {
    1: {
      name: 'Tempeltuin',
      tagline: 'Draai de spiegels, raak het doel.',
      tip: 'Tik op een spiegel om hem te draaien. Leid het licht naar het doel.',
    },
    2: {
      name: 'Kristalgrot',
      tagline: 'Eén straal, meerdere doelen.',
      tip: 'Alle doelen moeten tegelijk oplichten.',
      introTitle: 'Nieuw: meerdere doelen',
      introText: 'Eén lichtstraal moet nu alle doelen tegelijk raken. Het licht gaat gewoon door een doel heen.',
    },
    3: {
      name: 'Woestijnruïne',
      tagline: 'Muren en vaste spiegels.',
      tip: 'Muren houden licht tegen. Spiegels met een slot kun je niet draaien.',
      introTitle: 'Nieuw: muren en sloten',
      introText: 'Muren houden het licht tegen. Een spiegel met een slot zit vast: die kun je niet draaien.',
    },
    4: {
      name: 'Sterrenwacht',
      tagline: 'Filters kleuren het licht.',
      tip: 'Een filter kleurt het licht. Een doel licht alleen op in zijn eigen kleur.',
      introTitle: 'Nieuw: kleur',
      introText: 'Een filter kleurt het licht. Een gekleurd doel licht alleen op als het licht dezelfde kleur heeft.',
    },
  },
  months: ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'],
};

const DICTS = { en, nl };
export const SUPPORTED = Object.keys(DICTS);

function detectLanguage() {
  try {
    const code = getLocales()?.[0]?.languageCode;
    return code && DICTS[code] ? code : 'en';
  } catch {
    return 'en';
  }
}

export const LANG = detectLanguage();
const dict = DICTS[LANG];

// t('continueLevel', { n: 3 }) -> "Continue · level 3"
export function t(key, params) {
  let s = dict[key] ?? en[key] ?? key;
  if (params && typeof s === 'string') {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : ''));
  }
  return s;
}

export const worldText = (id) => dict.worldsData[id] || en.worldsData[id];

export function formatDay(dateKey) {
  const [, m, d] = dateKey.split('-');
  const month = dict.months[Number(m) - 1];
  return LANG === 'en' ? `${month} ${Number(d)}` : `${Number(d)} ${month}`;
}
