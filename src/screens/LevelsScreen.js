import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, Stars } from '../components/ui.js';
import { LEVELS_PER_WORLD, WORLDS } from '../engine/levels.js';
import { isLevelUnlocked, useProgress } from '../storage.js';
import { colors, worldColors } from '../theme.js';
import { t, worldText } from '../i18n.js';

export default function LevelsScreen({ params, nav }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const progress = useProgress();
  const world = WORLDS[params.world - 1];
  const accent = worldColors[world.id];
  const wt = worldText(world.id);

  const gridW = Math.min(width, 520) - 32;
  const gap = 10;
  const tile = (gridW - gap * 4) / 5;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Header title={`${world.id}. ${wt.name}`} onBack={nav.back} />
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: insets.bottom + 24 }}>
        <Text style={[styles.tagline, { color: accent }]}>{wt.tagline}</Text>
        <View style={[styles.grid, { width: gridW, gap }]}>
          {Array.from({ length: LEVELS_PER_WORLD }).map((_, l) => {
            const unlocked = isLevelUnlocked(progress.data, world.id, l);
            const stars = progress.starsOf(world.id, l);
            return (
              <Pressable
                key={l}
                onPress={unlocked ? () => nav.push('game', { mode: 'level', world: world.id, level: l }) : undefined}
                accessibilityRole="button"
                accessibilityLabel={unlocked ? t('levelA11y', { n: l + 1, stars }) : t('levelLockedA11y', { n: l + 1 })}
                style={({ pressed }) => [
                  styles.tile,
                  { width: tile, height: tile + 8 },
                  stars > 0 && { borderColor: accent + '88', backgroundColor: accent + '14' },
                  unlocked && stars === 0 && { borderColor: accent, borderWidth: 2 },
                  !unlocked && styles.tileLocked,
                  pressed && unlocked && { transform: [{ scale: 0.95 }] },
                ]}
              >
                <Text style={[styles.tileNum, !unlocked && { color: colors.textFaint }]}>{l + 1}</Text>
                {unlocked ? <Stars count={stars} size={11} gap={1} /> : <View style={{ height: 11 }} />}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent' },
  tagline: { color: colors.textDim, fontSize: 14, marginVertical: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: {
    borderRadius: 14,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tileLocked: { backgroundColor: colors.cellAlt, opacity: 0.55 },
  tileNum: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
