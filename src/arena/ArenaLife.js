import { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg from 'react-native-svg';
import { NATIVE } from '../components/effects.js';
import { createRng, hashString } from '../engine/rng.js';
import { DECOR } from './decor.js';

// Bewegende laag bovenop de (statische) arena.
// Alles draait op de native driver, dus het kost de JS-thread niets.

export const SWAY = new Set(['tree', 'bush', 'palm', 'plant']);

function useLoop(duration, delay = 0, easing = Easing.inOut(Easing.sin), pingpong = true) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = pingpong
      ? Animated.sequence([
          Animated.timing(v, { toValue: 1, duration, easing, useNativeDriver: NATIVE }),
          Animated.timing(v, { toValue: 0, duration, easing, useNativeDriver: NATIVE }),
        ])
      : Animated.timing(v, { toValue: 1, duration, easing, useNativeDriver: NATIVE });
    const loop = Animated.loop(anim);
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [v, duration, delay, easing, pingpong]);
  return v;
}

// Wiegende decoratie: eigen kleine Svg die heen en weer draait.
function Swayer({ d, glow }) {
  const rng = createRng(d.seed);
  const v = useLoop(1800 + rng.next() * 1600, rng.next() * 1500);
  const box = d.r * 4;
  const amp = d.type === 'palm' ? 4 : 2.2;
  const C = DECOR[d.type];
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: d.x - box / 2,
        top: d.y - box / 2,
        width: box,
        height: box,
        transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${-amp}deg`, `${amp}deg`] }) }],
      }}
    >
      <Svg width={box} height={box}>
        <C x={box / 2} y={box / 2} r={d.r} rng={createRng(d.seed)} glow={glow} />
      </Svg>
    </Animated.View>
  );
}

// Flikkerend licht (lantaarns, hoekpilaren, lantaarnpalen).
function Flicker({ x, y, r, color, seed, strength = 0.5 }) {
  const rng = createRng(seed);
  const v = useLoop(500 + rng.next() * 700, rng.next() * 800);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        backgroundColor: color,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [strength * 0.35, strength] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.05] }) }],
      }}
    />
  );
}

// Golfjes op water: uitdijende, platte ringen.
function Ripple({ x, y, r, seed }) {
  const rng = createRng(seed);
  const v = useLoop(2600 + rng.next() * 1200, rng.next() * 2000, Easing.out(Easing.quad), false);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        borderWidth: 1.5,
        borderColor: '#DFF8FF',
        opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.7, 0] }),
        transform: [
          { scaleY: 0.55 },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.15, 1] }) },
        ],
      }}
    />
  );
}

// Zwevend object (bollen): op en neer.
function Floater({ d, glow }) {
  const rng = createRng(d.seed);
  const v = useLoop(1600 + rng.next() * 1200, rng.next() * 1000);
  const box = d.r * 4;
  const C = DECOR[d.type];
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: d.x - box / 2,
        top: d.y - box / 2,
        width: box,
        height: box,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-d.r * 0.35, d.r * 0.35] }) }],
      }}
    >
      <Svg width={box} height={box}>
        <C x={box / 2} y={box / 2} r={d.r} rng={createRng(d.seed)} glow={glow} />
      </Svg>
    </Animated.View>
  );
}

// Twinkelende ster of glinstering.
function Twinkle({ x, y, s, seed, color = '#FFF3C4' }) {
  const rng = createRng(seed);
  const v = useLoop(900 + rng.next() * 1400, rng.next() * 2500);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - s,
        top: y - s,
        width: s * 2,
        height: s * 2,
        borderRadius: s,
        backgroundColor: color,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.05, 0.95] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
      }}
    />
  );
}

// Rondvliegend deeltje: vuurvliegjes, stof, glinsteringen, vallende sterren.
function Particle({ p }) {
  const v = useLoop(p.duration, p.delay, Easing.inOut(Easing.sin), false);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: p.x,
        top: p.y,
        width: p.size,
        height: p.size,
        borderRadius: p.size,
        backgroundColor: p.color,
        opacity: v.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, p.opacity, p.opacity, 0] }),
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, p.dx * 0.6, p.dx] }) },
          { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, p.dy * 0.4, p.dy] }) },
        ],
      }}
    />
  );
}

const PARTICLES = {
  tuin: { color: '#E8FF8A', count: 14, size: [2.5, 4], dx: [-40, 40], dy: [-60, 20], dur: [4000, 7000], opacity: 0.9 },
  grot: { color: '#9CFFB4', count: 16, size: [1.5, 3], dx: [-15, 15], dy: [-70, -30], dur: [5000, 8000], opacity: 0.8 },
  woestijn: { color: '#FFF1CF', count: 18, size: [1.5, 2.5], dx: [60, 140], dy: [-10, 20], dur: [3000, 5000], opacity: 0.6 },
  sterren: { color: '#FFFFFF', count: 6, size: [2, 2.5], dx: [-160, -90], dy: [70, 130], dur: [1400, 2200], opacity: 0.9 },
};

function ArenaLife({ width, height, scene, board, theme, seed }) {
  const pad = scene.pad;
  const px = board.x - pad;
  const py = board.y - pad;
  const pw = board.size + pad * 2;

  const particles = useMemo(() => {
    const cfg = PARTICLES[theme.key];
    if (!cfg) return [];
    const rng = createRng(hashString(`${seed}-life`));
    const lerp = ([a, b]) => a + rng.next() * (b - a);
    return Array.from({ length: cfg.count }).map(() => ({
      x: rng.next() * width,
      y: rng.next() * height,
      size: lerp(cfg.size),
      dx: lerp(cfg.dx),
      dy: lerp(cfg.dy),
      duration: lerp(cfg.dur),
      delay: rng.next() * 4000 + (theme.key === 'sterren' ? rng.next() * 6000 : 0),
      color: cfg.color,
      opacity: cfg.opacity,
    }));
  }, [theme.key, width, height, seed]);

  const stars = useMemo(() => {
    if (theme.key !== 'sterren' && theme.key !== 'grot') return [];
    const rng = createRng(hashString(`${seed}-tw`));
    return Array.from({ length: theme.key === 'sterren' ? 16 : 8 }).map((_, i) => ({
      x: rng.next() * width,
      y: rng.next() * height,
      s: 1.5 + rng.next() * 1.5,
      seed: hashString(`${seed}-tw${i}`),
      color: theme.key === 'grot' ? '#9CFFB4' : '#FFF3C4',
    }));
  }, [theme.key, width, height, seed]);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height }}>
      {scene.decor.map((d, i) => {
        if (SWAY.has(d.type)) return <Swayer key={i} d={d} glow={theme.glow} />;
        if (d.type === 'orb') return <Floater key={i} d={d} glow={theme.glow} />;
        if (d.type === 'lantern') return <Flicker key={i} x={d.x} y={d.y - d.r * 0.3} r={d.r * 1.4} color={theme.glow} seed={d.seed} strength={0.45} />;
        if (d.type === 'lamppost') return <Flicker key={i} x={d.x} y={d.y - d.r * 0.4} r={d.r * 1.3} color={theme.glow} seed={d.seed} strength={0.4} />;
        if (d.type === 'crystal' || d.type === 'crystalBig' || d.type === 'mushrooms') {
          return <Flicker key={i} x={d.x} y={d.y} r={d.r * 1.2} color={theme.glow} seed={d.seed} strength={0.22} />;
        }
        if (d.type === 'pond' || d.type === 'oasis') {
          return (
            <View key={i} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
              <Ripple x={d.x - d.r * 0.2} y={d.y} r={d.r * 0.8} seed={d.seed} />
              <Ripple x={d.x + d.r * 0.25} y={d.y + d.r * 0.1} r={d.r * 0.6} seed={d.seed + 7} />
            </View>
          );
        }
        if (d.type === 'sparkle') return <Twinkle key={i} x={d.x} y={d.y} s={d.r * 0.5} seed={d.seed} />;
        return null;
      })}

      {[[px, py], [px + pw, py], [px, py + pw], [px + pw, py + pw]].map(([x, y], i) => (
        <Flicker key={`c${i}`} x={x} y={y} r={pad * 1.6} color={theme.glow} seed={hashString(`${seed}c${i}`)} strength={0.35} />
      ))}

      {stars.map((s, i) => (
        <Twinkle key={`s${i}`} {...s} />
      ))}
      {particles.map((p, i) => (
        <Particle key={`p${i}`} p={p} />
      ))}
    </View>
  );
}

export default memo(ArenaLife);
