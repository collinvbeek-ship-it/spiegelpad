import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Line, Path, Polyline, RadialGradient, Rect, Stop } from 'react-native-svg';
import { beamColors, colors } from '../theme.js';
import { BeamFlow, TapPointer, TargetBurst } from './effects.js';
import { t } from '../i18n.js';

const NATIVE = Platform.OS !== 'web';

const targetColor = (t) => beamColors[t.color || 'W'];

function SourceIcon({ s, cell, theme }) {
  const cx = (s.x + 0.5) * cell;
  const cy = (s.y + 0.5) * cell;
  const r = cell * 0.3;
  const angle = { E: 0, S: 90, W: 180, N: 270 }[s.dir];
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r * 1.5} fill={beamColors.W} opacity={0.12} />
      {theme ? (
        <G>
          <Circle cx={cx + 2} cy={cy + cell * 0.1} r={r * 1.25} fill="#000" opacity={0.35} />
          <Circle cx={cx} cy={cy + cell * 0.05} r={r * 1.25} fill={theme.borderDark} />
          <Circle cx={cx} cy={cy} r={r * 1.25} fill={theme.post} />
          <Circle cx={cx} cy={cy} r={r * 1.05} fill={theme.postTop} />
        </G>
      ) : null}
      <Circle cx={cx} cy={cy} r={r} fill={colors.bgElevated} stroke={beamColors.W} strokeWidth={2} />
      <G transform={`translate(${cx} ${cy}) rotate(${angle})`}>
        <Path d={`M${-r * 0.35} ${-r * 0.45} L${r * 0.55} 0 L${-r * 0.35} ${r * 0.45} Z`} fill={beamColors.W} />
      </G>
    </G>
  );
}

function TargetIcon({ t, cell, lit, theme }) {
  const cx = (t.x + 0.5) * cell;
  const cy = (t.y + 0.5) * cell;
  const c = targetColor(t);
  const r = cell * 0.27;
  return (
    <G>
      {theme ? (
        <G>
          <Circle cx={cx + 2} cy={cy + cell * 0.08} r={r * 1.35} fill="#000" opacity={0.3} />
          <Circle cx={cx} cy={cy} r={r * 1.35} fill={theme.borderDark} />
          <Circle cx={cx} cy={cy - 1} r={r * 1.22} fill={theme.border} />
        </G>
      ) : null}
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

function Wall({ w, cell, theme }) {
  const x = w.x * cell;
  const y = w.y * cell;
  const m = cell * 0.1;
  const s = cell - m * 2;
  const d = cell * 0.12; // hoogte van de zijkant
  const style = theme ? theme.wall : 'plain';
  const pal = {
    hedge: { side: '#174A24', top: '#2A7339', hi: '#45A052' },
    crystalRock: { side: '#232A3B', top: '#3A4256', hi: '#56617E' },
    sandstone: { side: '#86633A', top: '#B48A56', hi: '#D3AC74' },
    starstone: { side: '#2A2145', top: '#4A3B72', hi: '#6A58A0' },
    plain: { side: colors.wall, top: colors.wall, hi: colors.bgElevated },
  }[style];
  return (
    <G>
      <Rect x={x + m + d * 0.4} y={y + m + d * 1.2} width={s} height={s - d} rx={cell * 0.14} fill="#000" opacity={0.35} />
      <Rect x={x + m} y={y + m} width={s} height={s} rx={cell * 0.14} fill={pal.side} />
      <Rect x={x + m} y={y + m - d * 0.2} width={s} height={s - d} rx={cell * 0.14} fill={pal.top} />
      {style === 'hedge' && (
        <G>
          <Circle cx={x + cell * 0.36} cy={y + cell * 0.36} r={cell * 0.14} fill={pal.hi} />
          <Circle cx={x + cell * 0.62} cy={y + cell * 0.44} r={cell * 0.12} fill={pal.hi} opacity={0.8} />
          <Circle cx={x + cell * 0.42} cy={y + cell * 0.62} r={cell * 0.1} fill={pal.hi} opacity={0.7} />
        </G>
      )}
      {style === 'crystalRock' && (
        <G>
          <Path d={`M${x + cell * 0.42} ${y + cell * 0.6} L${x + cell * 0.5} ${y + cell * 0.25} L${x + cell * 0.6} ${y + cell * 0.6} Z`} fill={beamColors.G} opacity={0.9} />
          <Path d={`M${x + cell * 0.42} ${y + cell * 0.6} L${x + cell * 0.5} ${y + cell * 0.25} L${x + cell * 0.5} ${y + cell * 0.6} Z`} fill="#FFFFFF" opacity={0.35} />
        </G>
      )}
      {style === 'sandstone' && (
        <G>
          <Rect x={x + m} y={y + m - d * 0.2} width={s} height={cell * 0.1} rx={cell * 0.05} fill={pal.hi} />
          <Path d={`M${x + cell * 0.3} ${y + cell * 0.45} L${x + cell * 0.45} ${y + cell * 0.55} L${x + cell * 0.6} ${y + cell * 0.42}`} stroke={pal.side} strokeWidth={1.5} fill="none" />
        </G>
      )}
      {style === 'starstone' && (
        <G>
          <Rect x={x + m + 3} y={y + m - d * 0.2 + 3} width={s - 6} height={s - d - 6} rx={cell * 0.1} fill="none" stroke="#C9A45C" strokeWidth={1.5} opacity={0.8} />
          <Circle cx={x + cell / 2} cy={y + cell * 0.44} r={cell * 0.07} fill="#E8CB86" />
        </G>
      )}
      {style === 'plain' && (
        <Rect x={x + cell * 0.22} y={y + cell * 0.22} width={cell * 0.56} height={cell * 0.56} rx={cell * 0.08} fill={pal.hi} opacity={0.7} />
      )}
    </G>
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
// Antieke spiegel: sierlijke lijst, zilverglas met schittering, krullen aan de uiteinden.
// Horizontaal getekend en 45 graden gedraaid, zodat hij als '/' staat.
const AntiqueMirror = memo(function AntiqueMirror({ cell, locked }) {
  const c = cell / 2;
  const L = cell * 0.84;
  const T = Math.max(7, cell * 0.24);
  const x0 = c - L / 2;
  const y0 = c - T / 2;
  const frame = locked ? '#5B4A3A' : '#B8863B';
  const frameHi = locked ? '#7D6A57' : '#F1D79A';
  const frameDark = locked ? '#2C221A' : '#6E4A1C';
  const gid = locked ? 'glassLocked' : 'glass';
  const fin = T * 0.46;
  return (
    <Svg width={cell} height={cell}>
      <Defs>
        <LinearGradient id={gid} x1="0" y1="0" x2="0.35" y2="1">
          <Stop offset="0" stopColor={locked ? '#A9B3BF' : '#F4FAFF'} />
          <Stop offset="0.45" stopColor={locked ? '#6F7B89' : '#A9C0D8'} />
          <Stop offset="1" stopColor={locked ? '#8D98A6' : '#DCE8F6'} />
        </LinearGradient>
      </Defs>
      <G transform={`rotate(-45 ${c} ${c})`}>
        {/* schaduw */}
        <Rect x={x0 + 1.5} y={y0 + T * 0.45} width={L} height={T} rx={T / 2} fill="#000" opacity={0.35} />
        {/* lijst */}
        <Rect x={x0} y={y0} width={L} height={T} rx={T / 2} fill={frame} stroke={frameDark} strokeWidth={1.2} />
        <Rect x={x0 + T * 0.4} y={y0 + 1.2} width={L - T * 0.8} height={T * 0.22} rx={T * 0.11} fill={frameHi} opacity={0.85} />
        {/* glas */}
        <Rect x={x0 + fin * 1.25} y={y0 + T * 0.24} width={L - fin * 2.5} height={T * 0.52} rx={T * 0.26} fill={`url(#${gid})`} stroke={frameDark} strokeWidth={0.8} />
        <Line x1={c - L * 0.18} y1={y0 + T * 0.66} x2={c - L * 0.1} y2={y0 + T * 0.34} stroke="#FFFFFF" strokeWidth={Math.max(1, T * 0.1)} strokeLinecap="round" opacity={locked ? 0.35 : 0.9} />
        <Line x1={c - L * 0.06} y1={y0 + T * 0.66} x2={c - L * 0.03} y2={y0 + T * 0.4} stroke="#FFFFFF" strokeWidth={Math.max(0.8, T * 0.06)} strokeLinecap="round" opacity={locked ? 0.25 : 0.7} />
        {/* sierknoppen aan de uiteinden */}
        {[x0 + fin * 0.75, x0 + L - fin * 0.75].map((fx, i) => (
          <G key={i}>
            <Circle cx={fx} cy={c} r={fin} fill={frame} stroke={frameDark} strokeWidth={1.1} />
            <Circle cx={fx} cy={c} r={fin * 0.5} fill={frameHi} opacity={0.9} />
            <Circle cx={fx - fin * 0.15} cy={c - fin * 0.15} r={fin * 0.18} fill="#FFFFFF" opacity={locked ? 0.3 : 0.8} />
            <Path
              d={i === 0
                ? `M${fx - fin} ${c} L${fx - fin * 1.6} ${c - fin * 0.35} L${fx - fin * 1.6} ${c + fin * 0.35} Z`
                : `M${fx + fin} ${c} L${fx + fin * 1.6} ${c - fin * 0.35} L${fx + fin * 1.6} ${c + fin * 0.35} Z`}
              fill={frame}
              stroke={frameDark}
              strokeWidth={0.8}
            />
          </G>
        ))}
        {/* ijzeren banden bij een vaste spiegel */}
        {locked
          ? [c - L * 0.22, c + L * 0.22].map((bx, i) => (
              <G key={`b${i}`}>
                <Rect x={bx - T * 0.16} y={y0 - 1} width={T * 0.32} height={T + 2} rx={1} fill="#2C221A" />
                <Circle cx={bx} cy={c} r={T * 0.08} fill="#9C8A74" />
              </G>
            ))
          : null}
        {/* draaipunt */}
        <Circle cx={c} cy={c} r={T * 0.22} fill={frameDark} />
        <Circle cx={c} cy={c} r={T * 0.12} fill={frameHi} />
      </G>
    </Svg>
  );
});

const Mirror = memo(function Mirror({ m, idx, type, cell, onToggle, hinted, disabled, theme }) {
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

  const rotate = rot.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <Pressable
      onPress={m.locked || disabled ? undefined : () => onToggle(idx)}
      accessibilityRole="button"
      accessibilityLabel={m.locked ? t('mirrorLocked') : t('mirror')}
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
      {theme ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Svg width={cell} height={cell}>
            <Circle cx={cell / 2 + 2} cy={cell / 2 + cell * 0.09} r={cell * 0.3} fill="#000" opacity={0.35} />
            <Circle cx={cell / 2} cy={cell / 2 + cell * 0.04} r={cell * 0.3} fill={theme.borderDark} />
            <Circle cx={cell / 2} cy={cell / 2} r={cell * 0.3} fill={m.locked ? theme.borderDark : theme.border} />
            <Circle cx={cell / 2} cy={cell / 2} r={cell * 0.22} fill={theme.tileDark} opacity={0.6} />
          </Svg>
        </View>
      ) : null}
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
        <AntiqueMirror cell={cell} locked={m.locked} />
      </Animated.View>
      {m.locked && (
        <View pointerEvents="none" style={{ position: 'absolute', right: cell * 0.04, top: cell * 0.04 }}>
          <Svg width={cell * 0.26} height={cell * 0.3} viewBox="0 0 26 30">
            <Path d="M7 13V9a6 6 0 0 1 12 0v4" stroke="#2C221A" strokeWidth={5} fill="none" />
            <Path d="M7 13V9a6 6 0 0 1 12 0v4" stroke="#C9A45C" strokeWidth={2.6} fill="none" />
            <Rect x={3} y={12} width={20} height={15} rx={3} fill="#C9A45C" stroke="#2C221A" strokeWidth={1.8} />
            <Circle cx={13} cy={19} r={2.2} fill="#2C221A" />
          </Svg>
        </View>
      )}
    </Pressable>
  );
});

export default function Board({ level, state, result, width, onToggle, hintIdx, pointerIdx, disabled, solved, theme }) {
  const { size } = level;
  const cell = width / size;

  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(glow, { toValue: solved ? 1 : 0, duration: 450, useNativeDriver: NATIVE }).start();
  }, [solved, glow]);

  const pointerMirror = pointerIdx != null ? level.mirrors[pointerIdx] : null;

  return (
    <View style={{ width, height: width }}>
      {theme ? null : <View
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
      />}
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
            <G key={i}>
              <Rect
                x={x * cell + 1.5}
                y={y * cell + 1.5}
                width={cell - 3}
                height={cell - 3}
                rx={cell * 0.14}
                fill={theme ? ((x + y) % 2 ? theme.tileA : theme.tileB) : (x + y) % 2 ? colors.cell : colors.cellAlt}
              />
              {theme ? (
                <G>
                  <Rect x={x * cell + 1.5 + cell * 0.1} y={y * cell + 2.5} width={cell - 3 - cell * 0.2} height={1.5} rx={1} fill={theme.tileLight} opacity={0.9} />
                  <Rect x={x * cell + 1.5 + cell * 0.1} y={(y + 1) * cell - 3.5} width={cell - 3 - cell * 0.2} height={1.5} rx={1} fill="#000" opacity={0.3} />
                </G>
              ) : null}
            </G>
          );
        })}

        {level.walls.map((w, i) => (
          <Wall key={`w${i}`} w={w} cell={cell} theme={theme} />
        ))}

        {level.filters.map((f, i) => (
          <FilterIcon key={`f${i}`} f={f} cell={cell} />
        ))}

        <Beam segments={result.segments} cell={cell} />

        {level.targets.map((t, i) => (
          <TargetIcon key={`t${i}`} t={t} cell={cell} lit={result.lit[i]} theme={theme} />
        ))}

        <SourceIcon s={level.source} cell={cell} theme={theme} />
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
          theme={theme}
        />
      ))}

      {pointerMirror && !disabled ? <TapPointer x={pointerMirror.x} y={pointerMirror.y} cell={cell} /> : null}
    </View>
  );
}
