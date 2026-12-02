import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { NATIVE } from '../components/effects.js';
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

  const pulse = useRef(new Animated.Value(0)).current;
  const intro = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(intro, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(pulse, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, intro]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <Animated.View
        style={[
          styles.hero,
          { opacity: intro, transform: [{ translateY: intro.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] },
        ]}
      >
        <View style={{ width: 170, height: 170, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View
            style={{
              position: 'absolute',
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] }) }],
            }}
          >
            <Svg width={260} height={260}>
              <Defs>
                <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={colors.accent} stopOpacity="0.28" />
                  <Stop offset="1" stopColor={colors.accent} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx={130} cy={130} r={130} fill="url(#halo)" />
            </Svg>
          </Animated.View>
          <Logo size={150} />
        </View>
        <Text style={styles.title}>SPIEGELPAD</Text>
        <Text style={styles.subtitle}>Leid het licht. Raak elk doel.</Text>
      </Animated.View>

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
  root: { flex: 1, backgroundColor: 'transparent', paddingHorizontal: 24, justifyContent: 'space-between' },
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
