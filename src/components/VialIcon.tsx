import Svg, { Rect, Path } from 'react-native-svg';

type Props = {
  size?: number;
  liquidColor?: string;
  fillLevel?: number; // 0-1, how full the vial appears
};

/**
 * A simple illustrated vial/bottle — cap, glass body, liquid fill —
 * standing in for the photographic bottle icons in the reference app.
 * This is original vector art (not a photo), so there's no licensing
 * question, while still giving a more "product" feel than a flat
 * package/box icon.
 */
export function VialIcon({ size = 32, liquidColor = '#33B78C', fillLevel = 0.65 }: Props) {
  const w = size;
  const h = size * 1.4;
  const capHeight = h * 0.18;
  const bodyTop = capHeight;
  const bodyHeight = h - capHeight;
  const liquidHeight = bodyHeight * fillLevel;
  const liquidY = bodyTop + (bodyHeight - liquidHeight);

  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {/* Cap */}
      <Rect x={w * 0.28} y={0} width={w * 0.44} height={capHeight} rx={2} fill="#14161A" />
      {/* Glass body outline */}
      <Rect
        x={w * 0.18}
        y={bodyTop}
        width={w * 0.64}
        height={bodyHeight}
        rx={w * 0.1}
        fill="#F2F4F2"
        stroke="#D8DBD5"
        strokeWidth={1}
      />
      {/* Liquid fill */}
      <Path
        d={`M${w * 0.18} ${liquidY + w * 0.06}
            Q${w * 0.5} ${liquidY - w * 0.04} ${w * 0.82} ${liquidY + w * 0.06}
            L${w * 0.82} ${bodyTop + bodyHeight - w * 0.1}
            Q${w * 0.82} ${h} ${w * 0.5} ${h}
            Q${w * 0.18} ${h} ${w * 0.18} ${bodyTop + bodyHeight - w * 0.1}
            Z`}
        fill={liquidColor}
        opacity={0.85}
      />
    </Svg>
  );
}
