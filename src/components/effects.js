import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { beamColors, colors } from '../theme.js';

export const NATIVE = Platform.OS !== 'web';

// Lichtvonkjes die over de straal stromen, zodat je ziet welke kant het licht op gaat.
// Eigen state en eigen Svg-laag: alleen dit stukje rendert elke frame opnieuw.
export const BeamFlow = memo(function BeamFlow({ segments, cell, width, solved }) {
  const [phase, setPhase] = useState(0);
  const speedRef = useRef(solved ? 2.4 : 1);
  speedRef.current = solved ? 2.4 : 1;

  useEffect(() => {
    let raf;
    let last = 0;
    let acc = 0;
    const tick = (t) => {
      if (last) acc += ((t - last) / 1000) * speedRef.current;
      last = t;
      setPhase(acc);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const dash = Math.max(2, cell * 0.07);
  const gap = cell * 0.55;
  const offset = -((phase * cell * 1.6) % (dash + gap));

  return (
    <Svg width={width} height={width} style={{ position: 'absolute' }} pointerEvents="none">
      {segments.map((seg, i) => {
        if (seg.points.length < 2) return null;
        const pts = seg.points.map((p) => `${(p.x + 0.5) * cell},${(p.y + 0.5) * cell}`).join(' ');
        return (
          <Polyline
            key={i}
            points={pts}
            stroke={solved ? '#FFFFFF' : beamColors[seg.color]}
            strokeWidth={Math.max(2.5, cell * 0.075)}
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity={0.95}
          />
        );
      })}
    </Svg>
  );
});

// Uitdijende ring zodra een doel oplicht.
export function TargetBurst({ x, y, cell, lit, color }) {
  const anim = useRef(new Animated.Value(0)).current;
  const wasLit = useRef(lit);

  useEffect(() => {
    if (lit && !wasLit.current) {
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: NATIVE,
      }).start();
    }
    wasLit.current = lit;
  }, [lit, anim]);

  const size = cell * 0.9;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: (x + 0.5) * cell - size / 2,
        top: (y + 0.5) * cell - size / 2,
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 3,
        borderColor: color,
        opacity: anim.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.9, 0] }),
        transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 2.2] }) }],
      }}
    />
  );
}

// Tik-indicator voor de tutorial: een pulserende ring met een stip.
export function TapPointer({ x, y, cell }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, { toValue: 1, duration: 1300, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  const size = cell * 0.7;
  const left = (x + 0.5) * cell - size / 2;
  const top = (y + 0.5) * cell - size / 2;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left, top, width: size, height: size }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 3,
          borderColor: colors.star,
          opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
          transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.9] }) }],
        }}
      />
      <Animated.View
        style={{
          position: 'absolute',
          left: size / 2 - size * 0.17,
          top: size / 2 - size * 0.17,
          width: size * 0.34,
          height: size * 0.34,
          borderRadius: size,
          backgroundColor: colors.star,
          opacity: 0.85,
          transform: [{ scale: anim.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [1, 0.75, 1, 1] }) }],
        }}
      />
    </View>
  );
}

// Lichtexplosie voor het winscherm.
export function Burst({ size = 260, count = 18, color = colors.accent, delay = 0 }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 900,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start();
  }, [anim, delay]);

  const palette = [color, colors.star, beamColors.M, beamColors.G, '#FFFFFF'];
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: 0, height: 0, alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const dist = size / 2 * (0.75 + ((i * 37) % 10) / 40);
        const d = 4 + (i % 3) * 2;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: d,
              height: d,
              borderRadius: d,
              backgroundColor: palette[i % palette.length],
              opacity: anim.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * dist] }) },
                { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * dist] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
