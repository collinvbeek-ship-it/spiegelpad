import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import Arena from '../arena/Arena.js';
import { themeFor } from '../arena/themes.js';
import { Header, Star } from '../components/ui.js';
import { WORLDS } from '../engine/levels.js';
import { isWorldUnlocked, UNLOCK_THRESHOLD, useProgress, worldStats } from '../storage.js';
import { colors, worldColors } from '../theme.js';
import { t, worldText } from '../i18n.js';

const BANNER_H = 132;

export default function WorldsScreen({ nav }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { data } = useProgress();
  const cardW = Math.min(width, 560) - 32;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Header title={t('worlds')} onBack={nav.back} />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}>
        {WORLDS.map((w, i) => {
          const unlocked = isWorldUnlocked(data, w.id);
          const st = worldStats(data, w.id);
          const prev = i > 0 ? worldStats(data, w.id - 1) : null;
          const accent = worldColors[w.id];
          const wt = worldText(w.id);
          const boardSize = 76;
          return (
            <Pressable
              key={w.id}
              onPress={unlocked ? () => nav.push('levels', { world: w.id }) : undefined}
              accessibilityRole="button"
              accessibilityLabel={`${t('worldA11y', { n: w.id, name: wt.name })}${unlocked ? '' : `, ${t('locked')}`}`}
              style={({ pressed }) => [
                styles.card,
                { borderColor: unlocked ? accent + '66' : colors.border },
                pressed && unlocked && { transform: [{ scale: 0.985 }] },
              ]}
            >
              <View style={{ height: BANNER_H, overflow: 'hidden' }}>
                <Arena
                  width={cardW}
                  height={BANNER_H}
                  board={{ x: cardW * 0.62 - boardSize / 2, y: (BANNER_H - boardSize) / 2, size: boardSize }}
                  theme={themeFor(w.id)}
                  seed={`preview-${w.id}`}
                  tiles={4}
                  id={`w${w.id}`}
                  fades={false}
                />
                <Svg width={cardW} height={BANNER_H} style={StyleSheet.absoluteFill}>
                  <Defs>
                    <LinearGradient id={`shade${w.id}`} x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0" stopColor="#05070D" stopOpacity="0.75" />
                      <Stop offset="0.55" stopColor="#05070D" stopOpacity="0.1" />
                      <Stop offset="1" stopColor="#05070D" stopOpacity="0" />
                    </LinearGradient>
                  </Defs>
                  <Rect width={cardW} height={BANNER_H} fill={`url(#shade${w.id})`} />
                </Svg>
                <View style={styles.bannerText}>
                  <Text style={[styles.kicker, { color: accent }]}>{t('worldKicker', { n: w.id })}</Text>
                  <Text style={styles.name}>{wt.name}</Text>
                </View>
                {!unlocked && (
                  <View style={styles.locked}>
                    <Svg width={30} height={34} viewBox="0 0 30 34">
                      <Path d="M8 15V10a7 7 0 0 1 14 0v5" stroke="#E8EEF9" strokeWidth={3} fill="none" />
                      <Rect x={4} y={15} width={22} height={17} rx={4} fill="#E8EEF9" />
                    </Svg>
                  </View>
                )}
              </View>

              <View style={styles.info}>
                <Text style={styles.tagline}>
                  {unlocked ? wt.tagline : t('unlockHint', { n: UNLOCK_THRESHOLD - (prev?.done || 0), prev: w.id - 1 })}
                </Text>
                {unlocked && (
                  <View style={styles.progressRow}>
                    <View style={styles.bar}>
                      <View style={[styles.barFill, { width: `${(st.done / 25) * 100}%`, backgroundColor: accent }]} />
                    </View>
                    <Text style={styles.count}>{st.done}/25</Text>
                    <View style={styles.starCount}>
                      <Star filled size={13} />
                      <Text style={styles.count}>
                        {st.stars}/{st.maxStars}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
        <Text style={styles.more}>{t('moreArenas')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent' },
  list: { padding: 16, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' },
  card: {
    backgroundColor: colors.bgElevated,
    borderRadius: 20,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  bannerText: { position: 'absolute', left: 16, bottom: 14 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  name: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  locked: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,7,13,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { padding: 14, paddingTop: 12 },
  tagline: { color: colors.textDim, fontSize: 14 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  starCount: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  count: { color: colors.textDim, fontSize: 12, fontVariant: ['tabular-nums'] },
  more: { color: colors.textFaint, textAlign: 'center', marginTop: 10, fontSize: 13 },
});
