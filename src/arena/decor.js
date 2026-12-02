import { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';

// Alle decoraties zijn van bovenaf getekend met een licht perspectief:
// schaduw naar rechtsonder, highlight linksboven.

const shadow = (x, y, rx, ry, op = 0.32) => (
  <Ellipse cx={x + rx * 0.18} cy={y + ry * 0.35} rx={rx} ry={ry} fill="#000" opacity={op} />
);

function Tree({ x, y, r, rng }) {
  const greens = ['#1F5A2E', '#2A6E38', '#368445', '#49A055'];
  const blobs = Array.from({ length: 5 }).map((_, i) => {
    const a = (i / 5) * Math.PI * 2 + rng.next();
    return { x: x + Math.cos(a) * r * 0.42, y: y + Math.sin(a) * r * 0.36, r: r * (0.5 + rng.next() * 0.15) };
  });
  return (
    <G>
      {shadow(x, y + r * 0.2, r * 1.05, r * 0.8)}
      {blobs.map((b, i) => <Circle key={`a${i}`} cx={b.x} cy={b.y} r={b.r} fill={greens[0]} />)}
      <Circle cx={x} cy={y} r={r * 0.62} fill={greens[1]} />
      {blobs.map((b, i) => <Circle key={`b${i}`} cx={b.x - r * 0.08} cy={b.y - r * 0.1} r={b.r * 0.72} fill={greens[1]} />)}
      <Circle cx={x - r * 0.18} cy={y - r * 0.22} r={r * 0.42} fill={greens[2]} />
      <Circle cx={x - r * 0.3} cy={y - r * 0.34} r={r * 0.2} fill={greens[3]} opacity={0.9} />
    </G>
  );
}

function Bush({ x, y, r, rng }) {
  const flower = rng.chance(0.5);
  return (
    <G>
      {shadow(x, y, r * 1.1, r * 0.7)}
      <Circle cx={x - r * 0.45} cy={y + r * 0.1} r={r * 0.6} fill="#256B33" />
      <Circle cx={x + r * 0.45} cy={y + r * 0.12} r={r * 0.58} fill="#256B33" />
      <Circle cx={x} cy={y - r * 0.1} r={r * 0.7} fill="#2F7F3E" />
      <Circle cx={x - r * 0.2} cy={y - r * 0.3} r={r * 0.32} fill="#45A052" />
      {flower && (
        <G>
          <Circle cx={x + r * 0.3} cy={y - r * 0.15} r={r * 0.12} fill="#FF8FB1" />
          <Circle cx={x - r * 0.4} cy={y + r * 0.15} r={r * 0.12} fill="#FFE07A" />
          <Circle cx={x + r * 0.05} cy={y + r * 0.35} r={r * 0.1} fill="#FF8FB1" />
        </G>
      )}
    </G>
  );
}

function Flowers({ x, y, r, rng }) {
  const cols = ['#FF8FB1', '#FFE07A', '#B9A3FF', '#FFFFFF', '#FF9F6B'];
  const c = rng.pick(cols);
  return (
    <G>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = rng.next() * Math.PI * 2;
        const d = rng.next() * r;
        const fx = x + Math.cos(a) * d;
        const fy = y + Math.sin(a) * d * 0.7;
        return (
          <G key={i}>
            <Circle cx={fx + 1} cy={fy + 1.5} r={r * 0.2} fill="#000" opacity={0.2} />
            <Circle cx={fx} cy={fy} r={r * 0.2} fill={c} />
            <Circle cx={fx} cy={fy} r={r * 0.08} fill="#FFD84A" />
          </G>
        );
      })}
    </G>
  );
}

function Rock({ x, y, r, rng, dark }) {
  const base = dark ? '#3A4256' : '#7D7F86';
  const top = dark ? '#4E5874' : '#A2A4AB';
  const hi = dark ? '#66729A' : '#C3C5CB';
  const w = r * (0.9 + rng.next() * 0.3);
  return (
    <G>
      {shadow(x, y, w, r * 0.6)}
      <Path
        d={`M${x - w} ${y + r * 0.2} Q${x - w * 0.9} ${y - r * 0.6} ${x - w * 0.1} ${y - r * 0.7} Q${x + w * 0.9} ${y - r * 0.6} ${x + w} ${y + r * 0.1} Q${x + w * 0.6} ${y + r * 0.6} ${x} ${y + r * 0.55} Q${x - w * 0.7} ${y + r * 0.6} ${x - w} ${y + r * 0.2} Z`}
        fill={base}
      />
      <Path
        d={`M${x - w * 0.75} ${y - r * 0.05} Q${x - w * 0.6} ${y - r * 0.55} ${x - w * 0.05} ${y - r * 0.55} Q${x + w * 0.6} ${y - r * 0.45} ${x + w * 0.7} ${y - r * 0.05} Q${x} ${y + r * 0.1} ${x - w * 0.75} ${y - r * 0.05} Z`}
        fill={top}
      />
      <Ellipse cx={x - w * 0.3} cy={y - r * 0.38} rx={w * 0.22} ry={r * 0.1} fill={hi} opacity={0.8} />
    </G>
  );
}

function Lantern({ x, y, r, glow }) {
  return (
    <G>
      <Circle cx={x} cy={y} r={r * 2.6} fill={glow} opacity={0.12} />
      <Circle cx={x} cy={y} r={r * 1.5} fill={glow} opacity={0.15} />
      {shadow(x, y, r * 0.8, r * 0.5)}
      <Rect x={x - r * 0.7} y={y - r * 0.7} width={r * 1.4} height={r * 1.4} rx={r * 0.2} fill="#8F8E83" />
      <Rect x={x - r * 0.55} y={y - r * 0.85} width={r * 1.1} height={r * 1.1} rx={r * 0.15} fill="#B9B8AC" />
      <Circle cx={x} cy={y - r * 0.3} r={r * 0.32} fill={glow} />
      <Circle cx={x} cy={y - r * 0.3} r={r * 0.14} fill="#FFFFFF" />
    </G>
  );
}

function Pond({ x, y, r }) {
  return (
    <G>
      <Ellipse cx={x} cy={y + r * 0.08} rx={r * 1.25} ry={r * 0.85} fill="#5E5E56" />
      <Ellipse cx={x} cy={y} rx={r * 1.18} ry={r * 0.78} fill="#7D7D73" />
      <Ellipse cx={x} cy={y + r * 0.04} rx={r * 1.05} ry={r * 0.66} fill="#1E5A78" />
      <Ellipse cx={x - r * 0.1} cy={y - r * 0.05} rx={r * 0.85} ry={r * 0.5} fill="#2A7A9C" />
      <Ellipse cx={x - r * 0.4} cy={y - r * 0.25} rx={r * 0.3} ry={r * 0.08} fill="#BFEFFF" opacity={0.5} />
      <Circle cx={x + r * 0.4} cy={y + r * 0.15} r={r * 0.16} fill="#3F9A4E" />
      <Circle cx={x + r * 0.15} cy={y + r * 0.3} r={r * 0.11} fill="#4FB05E" />
      <Circle cx={x + r * 0.42} cy={y + r * 0.12} r={r * 0.05} fill="#FF8FB1" />
    </G>
  );
}

function Crystal({ x, y, r, rng, glow }) {
  const shards = [
    { dx: 0, h: 1.3, w: 0.32, rot: 0 },
    { dx: -0.38, h: 0.9, w: 0.26, rot: -22 },
    { dx: 0.36, h: 0.8, w: 0.24, rot: 20 },
  ];
  const c = rng.chance(0.25) ? '#5CF2FF' : glow;
  return (
    <G>
      <Circle cx={x} cy={y} r={r * 2.2} fill={c} opacity={0.1} />
      <Circle cx={x} cy={y} r={r * 1.2} fill={c} opacity={0.12} />
      {shadow(x, y + r * 0.25, r * 0.9, r * 0.35, 0.4)}
      {shards.map((s, i) => {
        const bx = x + s.dx * r;
        const by = y + r * 0.3;
        const h = s.h * r;
        const w = s.w * r;
        return (
          <G key={i} transform={`rotate(${s.rot} ${bx} ${by})`}>
            <Polygon points={`${bx - w},${by} ${bx - w},${by - h * 0.75} ${bx},${by - h} ${bx + w},${by - h * 0.75} ${bx + w},${by}`} fill={c} opacity={0.55} />
            <Polygon points={`${bx - w},${by} ${bx - w},${by - h * 0.75} ${bx},${by - h} ${bx},${by}`} fill={c} opacity={0.95} />
            <Line x1={bx - w * 0.5} y1={by - h * 0.2} x2={bx - w * 0.5} y2={by - h * 0.7} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={Math.max(1, w * 0.18)} strokeLinecap="round" />
          </G>
        );
      })}
    </G>
  );
}

function Mushrooms({ x, y, r, rng }) {
  const c = rng.pick(['#5CF2FF', '#B98CFF', '#6BFF8A']);
  return (
    <G>
      {[[-0.4, 0.1, 0.42], [0.35, -0.1, 0.55], [0.05, 0.4, 0.32]].map(([dx, dy, s], i) => (
        <G key={i}>
          <Circle cx={x + dx * r} cy={y + dy * r} r={s * r * 2} fill={c} opacity={0.08} />
          <Ellipse cx={x + dx * r + 2} cy={y + dy * r + 3} rx={s * r} ry={s * r * 0.7} fill="#000" opacity={0.3} />
          <Circle cx={x + dx * r} cy={y + dy * r} r={s * r} fill={c} opacity={0.85} />
          <Circle cx={x + dx * r - s * r * 0.3} cy={y + dy * r - s * r * 0.3} r={s * r * 0.25} fill="#FFFFFF" opacity={0.6} />
        </G>
      ))}
    </G>
  );
}

function Palm({ x, y, r, rng }) {
  const n = 7;
  const rot0 = rng.next() * 360;
  return (
    <G>
      {shadow(x + r * 0.3, y + r * 0.3, r * 1.1, r * 0.8, 0.25)}
      {Array.from({ length: n }).map((_, i) => {
        const a = rot0 + (i / n) * 360;
        return (
          <G key={i} transform={`rotate(${a} ${x} ${y})`}>
            <Path d={`M${x} ${y} Q${x + r * 0.6} ${y - r * 0.35} ${x + r * 1.15} ${y + r * 0.05} Q${x + r * 0.6} ${y + r * 0.12} ${x} ${y} Z`} fill={i % 2 ? '#3C8A3A' : '#4BA047'} />
            <Line x1={x} y1={y} x2={x + r * 1.05} y2={y + r * 0.02} stroke="#2E6E2C" strokeWidth={1} />
          </G>
        );
      })}
      <Circle cx={x} cy={y} r={r * 0.2} fill="#8A6236" />
      <Circle cx={x - r * 0.12} cy={y + r * 0.12} r={r * 0.1} fill="#6E4A26" />
      <Circle cx={x + r * 0.12} cy={y + r * 0.1} r={r * 0.1} fill="#6E4A26" />
    </G>
  );
}

function Pillar({ x, y, r, rng }) {
  const broken = rng.chance(0.5);
  return (
    <G>
      {shadow(x + r * 0.4, y + r * 0.2, r * 1.3, r * 0.6, 0.28)}
      <Circle cx={x} cy={y} r={r} fill="#A88050" />
      <Circle cx={x} cy={y} r={r * 0.88} fill="#D9B47D" />
      <Circle cx={x} cy={y} r={r * 0.62} fill="#C9A16A" stroke="#B48A56" strokeWidth={1.5} />
      {broken ? (
        <Path d={`M${x - r * 0.5} ${y - r * 0.1} L${x - r * 0.1} ${y - r * 0.3} L${x + r * 0.2} ${y + r * 0.05} L${x + r * 0.5} ${y - r * 0.15}`} stroke="#86633A" strokeWidth={1.5} fill="none" />
      ) : (
        <Circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.18} fill="#ECCB96" opacity={0.7} />
      )}
    </G>
  );
}

function Rubble({ x, y, r, rng }) {
  return (
    <G>
      {Array.from({ length: 4 }).map((_, i) => {
        const bx = x + (rng.next() - 0.5) * r * 1.6;
        const by = y + (rng.next() - 0.5) * r;
        const w = r * (0.35 + rng.next() * 0.3);
        const rot = rng.next() * 60 - 30;
        return (
          <G key={i} transform={`rotate(${rot} ${bx} ${by})`}>
            <Rect x={bx - w / 2 + 2} y={by - w / 3 + 3} width={w} height={w * 0.66} rx={2} fill="#000" opacity={0.25} />
            <Rect x={bx - w / 2} y={by - w / 3} width={w} height={w * 0.66} rx={2} fill="#C9A16A" />
            <Rect x={bx - w / 2} y={by - w / 3} width={w} height={w * 0.2} rx={2} fill="#E0BC86" />
          </G>
        );
      })}
    </G>
  );
}

function Pot({ x, y, r }) {
  return (
    <G>
      {shadow(x, y, r * 0.9, r * 0.55)}
      <Circle cx={x} cy={y} r={r * 0.85} fill="#A8562E" />
      <Circle cx={x} cy={y} r={r * 0.6} fill="#C46A3A" />
      <Circle cx={x} cy={y} r={r * 0.38} fill="#3A2012" />
      <Circle cx={x - r * 0.45} cy={y - r * 0.45} r={r * 0.15} fill="#E08A58" opacity={0.8} />
    </G>
  );
}

function Cactus({ x, y, r }) {
  return (
    <G>
      {shadow(x, y + r * 0.3, r * 0.8, r * 0.45)}
      <Rect x={x - r * 0.28} y={y - r * 0.9} width={r * 0.56} height={r * 1.4} rx={r * 0.28} fill="#3E8A46" />
      <Rect x={x - r * 0.75} y={y - r * 0.5} width={r * 0.38} height={r * 0.7} rx={r * 0.19} fill="#3E8A46" />
      <Rect x={x + r * 0.38} y={y - r * 0.65} width={r * 0.36} height={r * 0.6} rx={r * 0.18} fill="#3E8A46" />
      <Rect x={x - r * 0.15} y={y - r * 0.85} width={r * 0.12} height={r * 1.25} rx={r * 0.06} fill="#5CAA60" />
      <Circle cx={x} cy={y - r * 0.9} r={r * 0.1} fill="#FF8FB1" />
    </G>
  );
}

function LampPost({ x, y, r, glow }) {
  return (
    <G>
      <Circle cx={x} cy={y - r * 0.4} r={r * 2.4} fill={glow} opacity={0.1} />
      <Circle cx={x} cy={y - r * 0.4} r={r * 1.2} fill={glow} opacity={0.18} />
      {shadow(x, y, r * 0.6, r * 0.35)}
      <Circle cx={x} cy={y} r={r * 0.55} fill="#8A6E36" />
      <Circle cx={x} cy={y} r={r * 0.4} fill="#C9A45C" />
      <Circle cx={x} cy={y - r * 0.4} r={r * 0.42} fill={glow} />
      <Circle cx={x} cy={y - r * 0.4} r={r * 0.2} fill="#FFFFFF" />
    </G>
  );
}

function Orb({ x, y, r, rng }) {
  const c = rng.pick(['#B98CFF', '#5CF2FF', '#FF5CE1']);
  return (
    <G>
      <Ellipse cx={x + r * 0.6} cy={y + r * 1.4} rx={r * 0.7} ry={r * 0.3} fill="#000" opacity={0.3} />
      <Circle cx={x} cy={y} r={r * 1.8} fill={c} opacity={0.1} />
      <Circle cx={x} cy={y} r={r * 0.7} fill={c} opacity={0.9} />
      <Circle cx={x - r * 0.22} cy={y - r * 0.22} r={r * 0.22} fill="#FFFFFF" opacity={0.7} />
    </G>
  );
}

function Plant({ x, y, r }) {
  return (
    <G>
      {shadow(x, y, r * 0.9, r * 0.55)}
      <Circle cx={x} cy={y} r={r * 0.75} fill="#6A58A0" />
      <Circle cx={x} cy={y} r={r * 0.58} fill="#2A1E44" />
      {[0, 72, 144, 216, 288].map((a) => (
        <Ellipse key={a} cx={x + Math.cos((a * Math.PI) / 180) * r * 0.45} cy={y + Math.sin((a * Math.PI) / 180) * r * 0.45} rx={r * 0.42} ry={r * 0.2} fill="#8E6BE0" transform={`rotate(${a} ${x + Math.cos((a * Math.PI) / 180) * r * 0.45} ${y + Math.sin((a * Math.PI) / 180) * r * 0.45})`} />
      ))}
      <Circle cx={x} cy={y} r={r * 0.18} fill="#FF5CE1" />
    </G>
  );
}

function Sparkle({ x, y, r }) {
  const s = r * 0.8;
  return (
    <G>
      <Circle cx={x} cy={y} r={s * 1.4} fill="#FFFFFF" opacity={0.06} />
      <Path d={`M${x} ${y - s} Q${x + s * 0.15} ${y - s * 0.15} ${x + s} ${y} Q${x + s * 0.15} ${y + s * 0.15} ${x} ${y + s} Q${x - s * 0.15} ${y + s * 0.15} ${x - s} ${y} Q${x - s * 0.15} ${y - s * 0.15} ${x} ${y - s} Z`} fill="#FFF3C4" opacity={0.85} />
    </G>
  );
}

function Telescope({ x, y, r }) {
  return (
    <G>
      {shadow(x, y, r * 1.3, r * 0.8)}
      <Circle cx={x} cy={y} r={r * 1.1} fill="#30264D" stroke="#C9A45C" strokeWidth={2} />
      <G transform={`rotate(-35 ${x} ${y})`}>
        <Rect x={x - r * 0.3} y={y - r * 1.3} width={r * 0.6} height={r * 1.6} rx={r * 0.25} fill="#C9A45C" />
        <Rect x={x - r * 0.36} y={y - r * 1.35} width={r * 0.72} height={r * 0.28} rx={r * 0.12} fill="#E8CB86" />
        <Rect x={x - r * 0.12} y={y - r * 1.2} width={r * 0.1} height={r * 1.3} fill="#FFF0C8" opacity={0.6} />
      </G>
      <Circle cx={x} cy={y} r={r * 0.22} fill="#E8CB86" />
    </G>
  );
}

function CrystalBig({ x, y, r, rng, glow }) {
  return (
    <G>
      <Crystal x={x - r * 0.5} y={y} r={r * 0.8} rng={rng} glow={glow} />
      <Crystal x={x + r * 0.4} y={y + r * 0.2} r={r} rng={rng} glow={glow} />
    </G>
  );
}

function Oasis({ x, y, r, rng }) {
  return (
    <G>
      <Ellipse cx={x} cy={y} rx={r * 1.4} ry={r * 0.95} fill="#B08850" />
      <Ellipse cx={x} cy={y - r * 0.04} rx={r * 1.25} ry={r * 0.82} fill="#2B8FA8" />
      <Ellipse cx={x - r * 0.1} cy={y - r * 0.1} rx={r * 1} ry={r * 0.6} fill="#3FB0C8" />
      <Ellipse cx={x - r * 0.45} cy={y - r * 0.3} rx={r * 0.35} ry={r * 0.08} fill="#DFF8FF" opacity={0.55} />
      <Palm x={x + r * 1.1} y={y - r * 0.6} r={r * 0.75} rng={rng} />
    </G>
  );
}

export const DECOR = {
  tree: Tree,
  bush: Bush,
  flowers: Flowers,
  rock: (p) => <Rock {...p} />,
  boulder: (p) => <Rock {...p} dark />,
  lantern: Lantern,
  pond: Pond,
  crystal: Crystal,
  crystalBig: CrystalBig,
  mushrooms: Mushrooms,
  palm: Palm,
  pillar: Pillar,
  rubble: Rubble,
  pot: Pot,
  cactus: Cactus,
  oasis: Oasis,
  lamppost: LampPost,
  orb: Orb,
  plant: Plant,
  sparkle: Sparkle,
  telescope: Telescope,
};

// Relatieve grootte per decoratietype (ten opzichte van de basisschaal).
export const DECOR_SIZE = {
  tree: 1.6,
  bush: 0.9,
  flowers: 0.7,
  rock: 0.8,
  boulder: 0.9,
  lantern: 0.55,
  pond: 1.8,
  crystal: 0.9,
  crystalBig: 1.5,
  mushrooms: 0.7,
  palm: 1.5,
  pillar: 0.85,
  rubble: 0.8,
  pot: 0.6,
  cactus: 0.8,
  oasis: 1.7,
  lamppost: 0.55,
  orb: 0.5,
  plant: 0.75,
  sparkle: 0.45,
  telescope: 1.2,
};
