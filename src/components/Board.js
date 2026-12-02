import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, Polyline, RadialGradient, Rect, Stop } from 'react-native-svg';
import { beamColors, colors } from '../theme.js';
import { BeamFlow, TapPointer, TargetBurst } from './effects.js';

const NATIVE = Platform.OS !== 'web';

const targetColor = (t) => beamColors[t.color || 'W'];

function SourceIcon({ s, cell }) {
  const cx = (s.x + 0.5) * cell;
  const cy = (s.y + 0.5) * cell;
  const r = cell * 0.3;
  const angle = { E: 0, S: 90, W: 180, N: 270 }[s.dir];
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r * 1.5} fill={beamColors.W} opacity={0.12} />
      <Circle cx={cx} cy={cy} r={r} fill={colors.bgElevated} stroke={beamColors.W} strokeWidth={2} />
      <G transform={`translate(${cx} ${cy}) rotate(${angle})`}>
        <Path d={`M${-r * 0.35} ${-r * 0.45} L${r * 0.55} 0 L${-r * 0.35} ${r * 0.45} Z`} fill={beamColors.W} />
      </G>
    </G>
  );
}

function TargetIcon({ t, cell, lit }) {
  const cx = (t.x + 0.5) * cell;
  const cy = (t.y + 0.5) * cell;
  const c = targetColor(t);
  const r = cell * 0.27;
  return (
    <G>
      {lit && <Circle cx={cx} cy={cy} r={cell * 0.48} fill="url(#glow)" />}
      {lit && <Circle cx={cx} cy={cy} r={r * 1.35} fill={c} opacity={0.25} />}
      <Circle cx={cx} cy={cy} r={r} fill={lit ? c : colors.bg} stroke={c} strokeWidth={2.5} />
      <Circle cx={cx} cy={cy} r={r * 0.38} fill={lit ? colors.bg : c} opacity={lit ? 0.9 : 0.8} />
    </G>
  );
}

function FilterIcon({ f, cell }) {
  const cx = (f.x + 0.5) * cell;
  const cy = (f.y + 0.5) * cell;
  const r = cell * 0.3;
  const c = beamColors[f.color];
  return (
    <Path
      d={`M${cx} ${cy - r} L${cx + r} ${cy} L${cx} ${cy + r} L${cx - r} ${cy} Z`}
      fill={c}
      fillOpacity={0.3}
      stroke={c}
      strokeWidth={2}
      strokeLinejoin="round"
    />
  );
}

function Beam({ segments, cell }) {
  return (
    <G>
      {segments.map((seg, i) => {
        if (seg.points.length < 2) return null;
        const pts = seg.points.map((p) => `${(p.x + 0.5) * cell},${(p.y + 0.5) * cell}`).join(' ');
        const c = beamColors[seg.color];
        return (
          <G key={i}>
            <Polyline points={pts} stroke={c} strokeOpacity={0.15} strokeWidth={cell * 0.32} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Polyline points={pts} stroke={c} strokeOpacity={0.45} strokeWidth={cell * 0.12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Polyline points={pts} stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={Math.max(1.5, cell * 0.035)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </G>
        );
      })}
    </G>
  );
}

// Eén spiegel: draait met een animatie een kwartslag bij elke wissel.
const Mirror = memo(function Mirror({ m, idx, type, cell, onToggle, hinted, disabled }) {
  const deg = useRef(type === '/' ? 0 : 90);
  const rot = useRef(new Animated.Value(deg.current)).current;
  const prevType = useRef(type);
  const pulse = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (prevType.current !== type) {
      prevType.current = type;
      deg.current += 90;
      Animated.timing(rot, {
        toValue: deg.current,
        duration: 160,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: NATIVE,
      }).start();
      flash.setValue(1);
      Animated.timing(flash, { toValue: 0, duration: 380, useNativeDriver: NATIVE }).start();
    }
  }, [type, rot, flash]);

  useEffect(() => {
    if (!hinted) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 550, useNativeDriver: NATIVE }),
        Animated.timing(pulse, { toValue: 0, duration: 550, useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hinted, pulse]);

  const pad = cell * 0.16;
  const color = m.locked ? colors.mirrorLocked : colors.mirror;
  const rotate = rot.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <Pressable
      onPress={m.locked || disabled ? undefined : () => onToggle(idx)}
      accessibilityRole="button"
      accessibilityLabel={m.locked ? 'Vaste spiegel' : 'Spiegel, tik om te draaien'}
      style={{ position: 'absolute', left: m.x * cell, top: m.y * cell, width: cell, height: cell }}
    >
      {hinted && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 3,
            top: 3,
            right: 3,
            bottom: 3,
            borderRadius: cell * 0.2,
            borderWidth: 2,
            borderColor: colors.star,
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
          }}
        />
      )}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: cell * 0.1,
          top: cell * 0.1,
          width: cell * 0.8,
          height: cell * 0.8,
          borderRadius: cell,
          backgroundColor: colors.accent,
          opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }),
          transform: [{ scale: flash.interpolate({ inputRange: [0, 1], outputRange: [1.25, 0.7] }) }],
        }}
      />
      <Animated.View style={{ width: cell, height: cell, transform: [{ rotate }] }}>
        <Svg width={cell} height={cell}>
          <Line x1={pad} y1={cell - pad} x2={cell - pad} y2={pad} stroke={color} strokeWidth={cell * 0.11} strokeLinecap="round" />
          <Line x1={pad + cell * 0.04} y1={cell - pad - cell * 0.04} x2={cell - pad - cell * 0.04} y2={pad + cell * 0.04} stroke="#FFFFFF" strokeOpacity={m.locked ? 0.15 : 0.5} strokeWidth={cell * 0.025} strokeLinecap="round" />
        </Svg>
      </Animated.View>
      {m.locked && (
        <View pointerEvents="none" style={{ position: 'absolute', left: cell / 2 - cell * 0.09, top: cell / 2 - cell * 0.09 }}>
          <Svg width={cell * 0.18} height={cell * 0.18}>
            <Circle cx={cell * 0.09} cy={cell * 0.09} r={cell * 0.08} fill={colors.bg} stroke={colors.mirrorLocked} strokeWidth={2} />
          </Svg>
        </View>
      )}
    </Pressable>
  );
});

export default function Board({ level, state, result, width, onToggle, hintIdx, pointerIdx, disabled, solved }) {
  const { size } = level;
  const cell = width / size;

  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(glow, { toValue: solved ? 1 : 0, duration: 450, useNativeDriver: NATIVE }).start();
  }, [solved, glow]);

  const pointerMirror = pointerIdx != null ? level.mirrors[pointerIdx] : null;

  return (
    <View style={{ width, height: width }}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: -10,
          top: -10,
          right: -10,
          bottom: -10,
          borderRadius: cell * 0.3,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: 'rgba(7,11,20,0.75)',
        }}
      />
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: -10,
          top: -10,
          right: -10,
          bottom: -10,
          borderRadius: cell * 0.3,
          borderWidth: 2,
          borderColor: colors.accent,
          backgroundColor: 'rgba(92,242,255,0.06)',
          opacity: glow,
        }}
      />
      <Svg width={width} height={width} style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {Array.from({ length: size * size }).map((_, i) => {
          const x = i % size;
          const y = Math.floor(i / size);
          return (
            <Rect
              key={i}
              x={x * cell + 1.5}
              y={y * cell + 1.5}
              width={cell - 3}
              height={cell - 3}
              rx={cell * 0.14}
              fill={(x + y) % 2 ? colors.cell : colors.cellAlt}
            />
          );
        })}

        {level.walls.map((w, i) => (
          <G key={`w${i}`}>
            <Rect x={w.x * cell + 3} y={w.y * cell + 3} width={cell - 6} height={cell - 6} rx={cell * 0.12} fill={colors.wall} />
            <Rect x={w.x * cell + cell * 0.22} y={w.y * cell + cell * 0.22} width={cell * 0.56} height={cell * 0.56} rx={cell * 0.08} fill={colors.bgElevated} opacity={0.7} />
          </G>
        ))}

        {level.filters.map((f, i) => (
          <FilterIcon key={`f${i}`} f={f} cell={cell} />
        ))}

        <Beam segments={result.segments} cell={cell} />

        {level.targets.map((t, i) => (
          <TargetIcon key={`t${i}`} t={t} cell={cell} lit={result.lit[i]} />
        ))}

        <SourceIcon s={level.source} cell={cell} />
      </Svg>

      <BeamFlow segments={result.segments} cell={cell} width={width} solved={solved} />

      {level.targets.map((t, i) => (
        <TargetBurst key={`tb${i}`} x={t.x} y={t.y} cell={cell} lit={result.lit[i]} color={targetColor(t)} />
      ))}

      {level.mirrors.map((m, i) => (
        <Mirror
          key={`m${i}`}
          m={m}
          idx={i}
          type={state[i]}
          cell={cell}
          hinted={hintIdx === i}
          disabled={disabled}
          onToggle={onToggle}
        />
      ))}

      {pointerMirror && !disabled ? <TapPointer x={pointerMirror.x} y={pointerMirror.y} cell={cell} /> : null}
    </View>
  );
}
