import { memo, useMemo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { createRng, hashString } from '../engine/rng.js';
import { View } from 'react-native';
import ArenaLife, { SWAY } from './ArenaLife.js';
import { DECOR, DECOR_SIZE } from './decor.js';

// Tekent een complete arena rond het speelveld.
// board: { x, y, size } in pixels: de plek waar het speelbord komt.
// tiles: optioneel aantal vakken, om (in previews) zelf een tegelvloer te tekenen.
function Arena({ width, height, board, theme, seed = 'arena', tiles, id = 'a', fades = true, animated = false }) {
  const scene = useMemo(() => buildScene(width, height, board, theme, seed), [width, height, board, theme, seed]);
  const { x: bx, y: by, size } = board;
  const pad = scene.pad;
  const px = bx - pad;
  const py = by - pad;
  const pw = size + pad * 2;
  const rx = pad * 0.9;
  const t = theme;
  // In de bewegende versie tekent ArenaLife de wiegende en zwevende objecten.
  const staticDecor = animated ? scene.decor.filter((d) => !SWAY.has(d.type) && d.type !== 'orb') : scene.decor;

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height }}>
    <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs>
        <RadialGradient id={`post${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={t.glow} stopOpacity="0.55" />
          <Stop offset="1" stopColor={t.glow} stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* Ondergrond */}
      <Rect width={width} height={height} fill={t.ground} />
      {scene.patches.map((p, i) => (
        <Ellipse key={`p${i}`} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill={p.light ? t.groundLight : t.groundShade} opacity={0.55} />
      ))}
      {scene.details.map((d, i) => (
        <Detail key={`d${i}`} d={d} theme={t} />
      ))}

      {/* Uitgesleten zone rond het platform */}
      <Rect x={px - pad * 1.6} y={py - pad * 1.6} width={pw + pad * 3.2} height={pw + pad * 3.2} rx={rx * 2.4} fill={t.borderDark} opacity={0.22} />

      {/* Decoraties achter het platform (boven) */}
      {staticDecor.filter((d) => d.y < by + size / 2).map((d, i) => renderDecor(d, `u${i}`, t))}

      {/* Platform: schaduw, zijkant, rand, blokken */}
      <Rect x={px + pad * 0.3} y={py + pad * 1.1} width={pw} height={pw} rx={rx} fill="#000" opacity={0.38} />
      <Rect x={px} y={py + pad * 0.45} width={pw} height={pw} rx={rx} fill={t.borderDark} />
      <Rect x={px} y={py} width={pw} height={pw} rx={rx} fill={t.border} />
      <Rect x={px + 1.5} y={py + 1.5} width={pw - 3} height={pw - 3} rx={rx} fill="none" stroke={t.borderLight} strokeWidth={2} opacity={0.7} />
      {scene.blocks.map((b, i) => (
        <Line key={`b${i}`} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke={t.borderDark} strokeWidth={1.5} opacity={0.8} />
      ))}
      {/* Verzonken speelvlak */}
      <Rect x={bx - 3} y={by - 3} width={size + 6} height={size + 6} rx={pad * 0.45} fill={t.tileDark} />
      <Rect x={bx - 3} y={by - 3} width={size + 6} height={4} rx={2} fill="#000" opacity={0.35} />

      {tiles ? <TileFloor bx={bx} by={by} size={size} n={tiles} theme={t} /> : null}

      {/* Hoekpilaren met licht */}
      {[[px, py], [px + pw, py], [px, py + pw], [px + pw, py + pw]].map(([cx, cy], i) => (
        <G key={`c${i}`}>
          <Circle cx={cx} cy={cy} r={pad * 3} fill={`url(#post${id})`} />
          <Circle cx={cx + pad * 0.15} cy={cy + pad * 0.6} r={pad * 1.15} fill="#000" opacity={0.35} />
          <Circle cx={cx} cy={cy + pad * 0.3} r={pad * 1.1} fill={t.borderDark} />
          <Circle cx={cx} cy={cy} r={pad * 1.1} fill={t.post} />
          <Circle cx={cx} cy={cy} r={pad * 0.8} fill={t.postTop} />
          <Circle cx={cx} cy={cy} r={pad * 0.45} fill={t.glow} />
          <Circle cx={cx - pad * 0.12} cy={cy - pad * 0.12} r={pad * 0.18} fill="#FFFFFF" opacity={0.9} />
        </G>
      ))}

      {/* Decoraties voor het platform (onder) */}
      {staticDecor.filter((d) => d.y >= by + size / 2).map((d, i) => renderDecor(d, `l${i}`, t))}

    </Svg>
    {animated ? <ArenaLife width={width} height={height} scene={scene} board={board} theme={theme} seed={seed} /> : null}
    <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs>
        <RadialGradient id={`vig${id}`} cx={(bx + size / 2) / width} cy={(by + size / 2) / height} r="0.85" gradientUnits="objectBoundingBox">
          <Stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity={t.vignette} />
        </RadialGradient>
        <LinearGradient id={`top${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#05070D" stopOpacity="0.75" />
          <Stop offset="1" stopColor="#05070D" stopOpacity="0" />
        </LinearGradient>
        <LinearGradient id={`bot${id}`} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#05070D" stopOpacity="0.7" />
          <Stop offset="1" stopColor="#05070D" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      {/* Belichting */}
      <Rect width={width} height={height} fill={`url(#vig${id})`} />
      {fades ? (
        <>
          <Rect width={width} height={height * 0.24} fill={`url(#top${id})`} />
          <Rect y={height * 0.84} width={width} height={height * 0.16} fill={`url(#bot${id})`} />
        </>
      ) : null}
    </Svg>
    </View>
  );
}

export default memo(Arena);

function renderDecor(d, key, theme) {
  const C = DECOR[d.type];
  return <C key={key} x={d.x} y={d.y} r={d.r} rng={createRng(d.seed)} glow={theme.glow} />;
}

function TileFloor({ bx, by, size, n, theme }) {
  const c = size / n;
  return (
    <G>
      {Array.from({ length: n * n }).map((_, i) => {
        const x = i % n;
        const y = Math.floor(i / n);
        return (
          <Rect key={i} x={bx + x * c + 1.5} y={by + y * c + 1.5} width={c - 3} height={c - 3} rx={c * 0.14} fill={(x + y) % 2 ? theme.tileA : theme.tileB} />
        );
      })}
    </G>
  );
}

function Detail({ d, theme }) {
  switch (d.kind) {
    case 'tufts':
      return (
        <Path
          d={`M${d.x - d.s} ${d.y} L${d.x - d.s * 0.4} ${d.y - d.s * 1.2} M${d.x} ${d.y} L${d.x} ${d.y - d.s * 1.5} M${d.x + d.s} ${d.y} L${d.x + d.s * 0.4} ${d.y - d.s * 1.1}`}
          stroke={theme.detail}
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.9}
        />
      );
    case 'pebbles':
      return <Ellipse cx={d.x} cy={d.y} rx={d.s} ry={d.s * 0.7} fill={theme.detail} opacity={0.9} />;
    case 'ripples':
      return (
        <Path
          d={`M${d.x - d.s * 3} ${d.y} Q${d.x} ${d.y - d.s * 1.2} ${d.x + d.s * 3} ${d.y}`}
          stroke={theme.detail}
          strokeWidth={1.3}
          fill="none"
          opacity={0.55}
        />
      );
    case 'stars':
      return <Circle cx={d.x} cy={d.y} r={d.s * 0.45} fill="#FFFFFF" opacity={d.o} />;
    default:
      return null;
  }
}

function buildScene(width, height, board, theme, seed) {
  const rng = createRng(hashString(`${seed}-${theme.key}`));
  const unit = Math.max(10, Math.min(width, 440) / 22);
  const pad = Math.max(7, board.size * 0.045);

  // Grote vlekken in de ondergrond.
  const patches = Array.from({ length: 16 }).map(() => ({
    x: rng.next() * width,
    y: rng.next() * height,
    rx: unit * (3 + rng.next() * 6),
    ry: unit * (2 + rng.next() * 4),
    light: rng.chance(0.5),
  }));

  // Kleine details: grassprietjes, steentjes, zandribbels, sterren.
  const nDetails = Math.round((width * height) / (unit * unit * 2.2));
  const details = Array.from({ length: nDetails }).map(() => ({
    kind: theme.details,
    x: rng.next() * width,
    y: rng.next() * height,
    s: unit * (0.18 + rng.next() * 0.2),
    o: 0.25 + rng.next() * 0.6,
  }));

  // Blokverdeling op de rand van het platform.
  const px = board.x - pad;
  const py = board.y - pad;
  const pw = board.size + pad * 2;
  const blocks = [];
  const nb = 6;
  for (let i = 1; i < nb; i++) {
    const o = (pw / nb) * i;
    blocks.push({ x1: px + o, y1: py, x2: px + o, y2: py + pad - 3 });
    blocks.push({ x1: px + o, y1: py + pw - pad + 3, x2: px + o, y2: py + pw });
    blocks.push({ x1: px, y1: py + o, x2: px + pad - 3, y2: py + o });
    blocks.push({ x1: px + pw - pad + 3, y1: py + o, x2: px + pw, y2: py + o });
  }

  // Decoraties: niet op het platform, niet op elkaar.
  const keepOut = {
    x1: px - pad * 2.2,
    y1: py - pad * 2.2,
    x2: px + pw + pad * 2.2,
    y2: py + pw + pad * 2.2,
  };
  const placed = [];
  const fits = (x, y, r) => {
    if (x + r * 0.6 > keepOut.x1 && x - r * 0.6 < keepOut.x2 && y + r * 0.6 > keepOut.y1 && y - r * 0.6 < keepOut.y2) return false;
    if (x < -r * 0.4 || x > width + r * 0.4 || y < -r * 0.4 || y > height + r * 0.4) return false;
    return placed.every((p) => Math.hypot(p.x - x, p.y - y) > (p.r + r) * 0.85);
  };

  // Blikvanger eerst: in de grootste vrije zone (boven of onder het platform).
  if (theme.feature) {
    const r = unit * DECOR_SIZE[theme.feature];
    const spaceAbove = keepOut.y1;
    const spaceBelow = height - keepOut.y2;
    const fy = spaceBelow > spaceAbove ? keepOut.y2 + spaceBelow * 0.45 : spaceAbove * 0.55;
    for (let tries = 0; tries < 30; tries++) {
      const fx = width * (0.22 + rng.next() * 0.56);
      if (fits(fx, fy, r)) {
        placed.push({ type: theme.feature, x: fx, y: fy, r, seed: hashString(`${seed}f`) });
        break;
      }
    }
  }

  const target = Math.round((width * height) / (unit * unit * 26));
  for (let tries = 0; tries < 600 && placed.length < target; tries++) {
    const type = rng.pick(theme.decor);
    const r = unit * DECOR_SIZE[type] * (0.85 + rng.next() * 0.3);
    const x = rng.next() * width;
    const y = rng.next() * height;
    if (fits(x, y, r)) placed.push({ type, x, y, r, seed: hashString(`${seed}-${tries}`) });
  }
  placed.sort((a, b) => a.y - b.y);

  return { pad, patches, details, blocks, decor: placed };
}
