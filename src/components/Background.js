import { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { createRng } from '../engine/rng.js';
import { colors } from '../theme.js';
import { NATIVE } from './effects.js';

// Rustige achtergrond: twee zachte lichtvlekken en zwevende lichtdeeltjes.
function Mote({ x, y, size, color, duration, delay, drift }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: NATIVE,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [anim, duration, delay]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: color,
        opacity: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.7, 0] }),
        transform: [
          { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -drift] }) },
          { translateX: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, drift * 0.15, 0] }) },
        ],
      }}
    />
  );
}

export default memo(function Background({ tint = colors.accent }) {
  const { width, height } = useWindowDimensions();

  const motes = useMemo(() => {
    const rng = createRng(1234);
    return Array.from({ length: 22 }).map(() => ({
      x: rng.next() * width,
      y: rng.next() * height,
      size: 1.5 + rng.next() * 2.5,
      color: rng.chance(0.75) ? tint : colors.star,
      duration: 5000 + rng.next() * 6000,
      delay: rng.next() * 4000,
      drift: 40 + rng.next() * 80,
    }));
  }, [width, height, tint]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="bgTop" cx="50%" cy="0%" r="75%">
            <Stop offset="0" stopColor={tint} stopOpacity="0.16" />
            <Stop offset="1" stopColor={tint} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="bgBottom" cx="100%" cy="100%" r="70%">
            <Stop offset="0" stopColor="#7A5CFF" stopOpacity="0.12" />
            <Stop offset="1" stopColor="#7A5CFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill={colors.bg} />
        <Rect width={width} height={height} fill="url(#bgTop)" />
        <Rect width={width} height={height} fill="url(#bgBottom)" />
      </Svg>
      {motes.map((m, i) => (
        <Mote key={i} {...m} />
      ))}
    </View>
  );
});
