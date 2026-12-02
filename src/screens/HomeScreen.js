import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Arena from '../arena/Arena.js';
import { themeFor } from '../arena/themes.js';
import Board from '../components/Board.js';
import { NATIVE } from '../components/effects.js';
import { Button, Star, Stars } from '../components/ui.js';
import { trace } from '../engine/board.js';
import { todayKey } from '../engine/levels.js';
import { nextLevel, useProgress } from '../storage.js';
import { colors, worldColors } from '../theme.js';
import { APP_NAME, t, worldText } from '../i18n.js';

// Mini-puzzel die zichzelf speelt op het platform van het startscherm.
const DEMO = {
  size: 5,
  source: { x: 0, y: 3, dir: 'E' },
  targets: [{ x: 1, y: 3, color: null }, { x: 4, y: 1, color: null }],
  mirrors: [{ x: 3, y: 3, locked: false }, { x: 3, y: 1, locked: false }, { x: 1, y: 1, locked: false }],
  walls: [{ x: 0, y: 1 }],
  filters: [],
};
const DEMO_STATES = [
  ['\\', '/', '\\'],
  ['/', '\\', '\\'],
  ['/', '/', '\\'],
  ['/', '/', '\\'],
];
const noop = () => {};

export default function HomeScreen({ nav }) {
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();
  const { data } = useProgress();
  const next = nextLevel(data);
  const today = todayKey();
  const dailyStars = data.daily[today] || 0;
  const totalStars = Object.values(data.stars).reduce((a, b) => a + b, 0);
  const theme = themeFor(next.world);
  const accent = worldColors[next.world];

  // Platform-positie
  const boardSize = Math.round(Math.min(winW * 0.56, winH * 0.27, 270));
  const boardRect = useMemo(
    () => ({ x: (winW - boardSize) / 2, y: insets.top + Math.max(140, winH * 0.2), size: boardSize }),
    [winW, winH, boardSize, insets.top],
  );

  // Demo speelt zichzelf
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % DEMO_STATES.length), 1700);
    return () => clearInterval(t);
  }, []);
  const demoState = DEMO_STATES[step];
  const demoResult = useMemo(() => trace(DEMO, demoState), [demoState]);

  const intro = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(intro, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [intro]);
  const rise = (from) => ({
    opacity: intro,
    transform: [{ translateY: intro.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
  });

  return (
    <View style={styles.root}>
      <Arena width={winW} height={winH} board={boardRect} theme={theme} seed="home" id="home" animated />

      {/* Titel */}
      <Animated.View style={[styles.titleWrap, { top: insets.top + 28 }, rise(-16)]}>
        <Text style={[styles.title, { textShadowColor: accent }]}>{APP_NAME.toUpperCase()}</Text>
        <View style={[styles.arenaChip, { borderColor: accent + '88' }]}>
          <Text style={[styles.arenaChipText, { color: accent }]}>
            {t('arenaChip', { n: next.world, name: worldText(next.world).name.toUpperCase() })}
          </Text>
        </View>
      </Animated.View>

      {/* Levende mini-puzzel op het platform */}
      <View style={{ position: 'absolute', left: boardRect.x, top: boardRect.y }}>
        <Board
          level={DEMO}
          state={demoState}
          result={demoResult}
          width={boardSize}
          onToggle={noop}
          disabled
          solved={demoResult.solved}
          theme={theme}
        />
      </View>

      {/* Knoppen */}
      <Animated.View style={[styles.panel, { paddingBottom: insets.bottom + 18 }, rise(30)]}>
        <Button
          label={totalStars ? t('continueLevel', { n: next.level + 1 }) : t('play')}
          onPress={() => nav.push('game', { mode: 'level', ...next })}
          style={styles.playBtn}
        />
        <View style={styles.row}>
          <Button variant="ghost" label={t('worlds')} onPress={() => nav.push('worlds')} style={{ flex: 1 }} />
          <Pressable
            onPress={() => nav.push('game', { mode: 'daily', dateKey: today })}
            accessibilityRole="button"
            accessibilityLabel={t('daily')}
            style={({ pressed }) => [styles.daily, { borderColor: accent + '66' }, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.dailyTitle}>{t('daily')}</Text>
            {dailyStars ? (
              <Stars count={dailyStars} size={12} />
            ) : (
              <Text style={[styles.badge, { backgroundColor: accent }]}>{t('new')}</Text>
            )}
          </Pressable>
        </View>
        <View style={styles.footer}>
          <View style={styles.starTotal}>
            <Star filled size={14} />
            <Text style={styles.footerText}>{t('starsTotal', { n: totalStars })}</Text>
          </View>
          <Pressable onPress={() => nav.push('settings')} hitSlop={12} accessibilityRole="button">
            <Text style={styles.link}>{t('settings')}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  titleWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  title: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 6,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  arenaChip: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: 'rgba(5,7,13,0.55)',
  },
  arenaChipText: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 18,
    gap: 12,
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
  playBtn: { paddingVertical: 18, borderRadius: 16 },
  row: { flexDirection: 'row', gap: 12 },
  daily: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
  },
  dailyTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  badge: {
    color: colors.bg,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    overflow: 'hidden',
  },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  starTotal: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { color: colors.textDim, fontSize: 13 },
  link: { color: colors.textDim, fontSize: 14, fontWeight: '600' },
});
