import { createAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const SOURCES = {
  tap: require('../assets/sounds/tap.wav'),
  lit: require('../assets/sounds/lit.wav'),
  win: require('../assets/sounds/win.wav'),
};

const players = {};

function player(name) {
  if (!players[name]) {
    try {
      players[name] = createAudioPlayer(SOURCES[name]);
    } catch {
      players[name] = null;
    }
  }
  return players[name];
}

export function preloadSounds() {
  Object.keys(SOURCES).forEach(player);
}

export function playSound(name, enabled) {
  if (!enabled) return;
  const p = player(name);
  if (!p) return;
  try {
    p.seekTo(0);
    p.play();
  } catch {
    // Geluid is nooit belangrijk genoeg om de game te laten crashen.
  }
}

export function haptic(kind, enabled) {
  if (!enabled || Platform.OS === 'web') return;
  try {
    if (kind === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (kind === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  } catch {
    // negeren
  }
}
