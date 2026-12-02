import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { themeFor } from '../arena/themes.js';
import { trace } from '../engine/board.js';
import { colors } from '../theme.js';
import Board from './Board.js';
import { NATIVE } from './effects.js';
import { Button } from './ui.js';

// Kleine voorbeeldborden die de nieuwe mechaniek van een wereld laten zien.
const EXAMPLES = {
  2: {
    title: 'Nieuw: meerdere doelen',
    text: 'Eén lichtstraal moet nu alle doelen tegelijk raken. Het licht gaat gewoon door een doel heen.',
    level: {
      size: 4,
      source: { x: 0, y: 1, dir: 'E' },
      targets: [{ x: 1, y: 1, color: null }, { x: 3, y: 3, color: null }],
      mirrors: [{ x: 3, y: 1, locked: false }],
      walls: [],
      filters: [],
    },
    state: ['\\'],
  },
  3: {
    title: 'Nieuw: muren en sloten',
    text: 'Muren houden het licht tegen. Een spiegel met een slot zit vast: die kun je niet draaien.',
    level: {
      size: 4,
      source: { x: 0, y: 0, dir: 'E' },
      targets: [{ x: 2, y: 2, color: null }],
      mirrors: [{ x: 2, y: 0, locked: true }],
      walls: [{ x: 2, y: 3 }, { x: 3, y: 0 }],
      filters: [],
    },
    state: ['\\'],
  },
  4: {
    title: 'Nieuw: kleur',
    text: 'Een filter kleurt het licht. Een gekleurd doel licht alleen op als het licht dezelfde kleur heeft.',
    level: {
      size: 4,
      source: { x: 0, y: 1, dir: 'E' },
      targets: [{ x: 3, y: 2, color: 'M' }],
      mirrors: [{ x: 3, y: 1, locked: false }],
      walls: [],
      filters: [{ x: 1, y: 1, color: 'M' }],
    },
    state: ['\\'],
  },
};

const noop = () => {};

export default function IntroCard({ world, accent, onClose }) {
  const ex = EXAMPLES[world.id];
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: NATIVE }).start();
  }, [anim]);

  const result = useMemo(() => (ex ? trace(ex.level, ex.state) : null), [ex]);
  if (!ex) return null;

  return (
    <View style={styles.overlay}>
      <Animated.View
        style={[
          styles.card,
          { borderColor: accent + '66' },
          { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] },
        ]}
      >
        <Text style={[styles.kicker, { color: accent }]}>WERELD {world.id}</Text>
        <Text style={styles.title}>{ex.title}</Text>
        <View style={styles.example}>
          <Board level={ex.level} state={ex.state} result={result} width={168} onToggle={noop} disabled solved={false} theme={themeFor(world.id)} />
        </View>
        <Text style={styles.text}>{ex.text}</Text>
        <Button label="Begrepen" onPress={onClose} style={{ alignSelf: 'stretch', marginTop: 18 }} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4,7,14,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.bgElevated,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 4, textAlign: 'center' },
  example: { marginVertical: 22, padding: 8, borderRadius: 16, backgroundColor: '#00000055' },
  text: { color: colors.textDim, fontSize: 15, lineHeight: 22, textAlign: 'center' },
});
