import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Logo from '../components/Logo.js';
import { Button, Stars } from '../components/ui.js';
import { todayKey } from '../engine/levels.js';
import { nextLevel, useProgress } from '../storage.js';
import { colors } from '../theme.js';

export default function HomeScreen({ nav }) {
  const insets = useSafeAreaInsets();
  const { data } = useProgress();
  const next = nextLevel(data);
  const today = todayKey();
  const dailyStars = data.daily[today] || 0;
  const totalStars = Object.values(data.stars).reduce((a, b) => a + b, 0);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.hero}>
        <Logo size={150} />
        <Text style={styles.title}>SPIEGELPAD</Text>
        <Text style={styles.subtitle}>Leid het licht. Raak elk doel.</Text>
      </View>

      <View style={styles.actions}>
        <Button
          label={totalStars ? `Verder · Wereld ${next.world}, level ${next.level + 1}` : 'Spelen'}
          onPress={() => nav.push('game', { mode: 'level', ...next })}
        />
        <Button variant="ghost" label="Werelden" onPress={() => nav.push('worlds')} />

        <Pressable
          onPress={() => nav.push('game', { mode: 'daily', dateKey: today })}
          accessibilityRole="button"
          accessibilityLabel="Dagpuzzel"
          style={({ pressed }) => [styles.daily, pressed && { opacity: 0.85 }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.dailyTitle}>Dagpuzzel</Text>
            <Text style={styles.dailySub}>
              {dailyStars ? 'Opgelost vandaag. Morgen een nieuwe.' : 'Elke dag een nieuwe puzzel.'}
            </Text>
          </View>
          {dailyStars ? <Stars count={dailyStars} size={16} /> : <Text style={styles.badge}>NIEUW</Text>}
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{totalStars} sterren verzameld</Text>
        <Pressable onPress={() => nav.push('settings')} hitSlop={12} accessibilityRole="button">
          <Text style={styles.link}>Instellingen</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24, justifyContent: 'space-between' },
  hero: { alignItems: 'center', marginTop: 24 },
  title: { color: colors.text, fontSize: 34, fontWeight: '800', letterSpacing: 7, marginTop: 18 },
  subtitle: { color: colors.textDim, fontSize: 16, marginTop: 8 },
  actions: { gap: 12, width: '100%', maxWidth: 420, alignSelf: 'center' },
  daily: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.accentDim,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  dailyTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  dailySub: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  badge: {
    color: colors.bg,
    backgroundColor: colors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', maxWidth: 420, width: '100%', alignSelf: 'center' },
  footerText: { color: colors.textFaint, fontSize: 13 },
  link: { color: colors.textDim, fontSize: 14, fontWeight: '600' },
});
