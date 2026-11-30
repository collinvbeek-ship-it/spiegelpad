import Svg, { Circle, G, Line, Polyline } from 'react-native-svg';
import { beamColors, colors } from '../theme.js';

// Klein beeldmerk: een lichtstraal die via twee spiegels een doel raakt.
export default function Logo({ size = 160 }) {
  const c = beamColors.W;
  const pts = '20,120 80,120 80,40 140,40';
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Polyline points={pts} stroke={c} strokeOpacity={0.15} strokeWidth={22} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Polyline points={pts} stroke={c} strokeOpacity={0.5} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Polyline points={pts} stroke="#FFFFFF" strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <G>
        <Line x1={66} y1={134} x2={94} y2={106} stroke={colors.mirror} strokeWidth={7} strokeLinecap="round" />
        <Line x1={66} y1={54} x2={94} y2={26} stroke={colors.mirror} strokeWidth={7} strokeLinecap="round" />
      </G>
      <Circle cx={20} cy={120} r={10} fill={colors.bgElevated} stroke={c} strokeWidth={3} />
      <Circle cx={140} cy={40} r={20} fill={c} opacity={0.25} />
      <Circle cx={140} cy={40} r={12} fill={c} />
      <Circle cx={140} cy={40} r={4.5} fill={colors.bg} />
    </Svg>
  );
}
