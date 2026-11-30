import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, Star } from '../components/ui.js';
import { WORLDS } from '../engine/levels.js';
import { isWorldUnlocked, UNLOCK_THRESHOLD, useProgress, worldStats } from '../storage.js';
import { beamColors, colors } from '../theme.js';

const WORLD_COLORS = [beamColors.W, beamColors.G, beamColors.A, beamColors.M];

export default function WorldsScreen({ nav }) {
  const insets = useSafeAreaInsets();
  const { data } = useProgress();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Header title="Werelden" onBack={nav.back} />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}>
        {WORLDS.map((w, i) => {
          const unlocked = isWorldUnlocked(data, w.id);
          const st = worldStats(data, w.id);
          const prev = i > 0 ? worldStats(data, w.id - 1) : null;
          const accent = WORLD_COLORS[i];
          return (
            <Pressable
              key={w.id}
              onPress={unlocked ? () => nav.push('levels', { world: w.id }) : undefined}
              accessibilityRole="button"
              accessibilityLabel={`Wereld ${w.id}, ${w.name}${unlocked ? '' : ', op slot'}`}
              style={({ pressed }) => [
                styles.card,
                { borderColor: unlocked ? accent + '55' : colors.border },
                !unlocked && { opacity: 0.5 },
                pressed && unlocked && { transform: [{ scale: 0.985 }] },
              ]}
            >
              <View style={[styles.num, { borderColor: accent }]}>
                <Text style={[styles.numText, { color: accent }]}>{w.id}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{w.name}</Text>
                <Text style={styles.tagline}>
                  {unlocked ? w.tagline : `Haal ${UNLOCK_THRESHOLD - (prev?.done || 0)} levels meer in wereld ${w.id - 1}`}
                </Text>
                {unlocked && (
                  <View style={styles.progressRow}>
                    <View style={styles.bar}>
                      <View style={[styles.barFill, { width: `${(st.done / 25) * 100}%`, backgroundColor: accent }]} />
                    </View>
                    <View style={styles.starCount}>
                      <Star filled size={13} />
                      <Text style={styles.starText}>
                        {st.stars}/{st.maxStars}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
        <Text style={styles.more}>Meer werelden volgen in een update.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 16, gap: 12, maxWidth: 560, width: '100%', alignSelf: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.bgElevated,
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  num: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  numText: { fontSize: 20, fontWeight: '800' },
  name: { color: colors.text, fontSize: 18, fontWeight: '700' },
  tagline: { color: colors.textDim, fontSize: 14, marginTop: 3 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  bar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' },
  barFill: { height: 5, borderRadius: 3 },
  starCount: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  starText: { color: colors.textDim, fontSize: 12, fontVariant: ['tabular-nums'] },
  more: { color: colors.textFaint, textAlign: 'center', marginTop: 12, fontSize: 13 },
});
