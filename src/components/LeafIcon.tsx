import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AutumnColors } from '@/constants/autumn';

import type { LeafShape } from './falling-leaves-config';
import { LEAF_PATHS } from './leaf-shapes';

interface LeafIconProps {
  shape?: LeafShape;
  size?: number;
  color?: string;
  stemColor?: string;
  rotate?: number;
  style?: StyleProp<ViewStyle>;
}

/** A small static leaf, drawn with the same shapes as the falling leaves. Decorative only. */
export default function LeafIcon({
  shape = 'maple',
  size = 20,
  color = AutumnColors.primary,
  stemColor = AutumnColors.stem,
  rotate = 0,
  style,
}: LeafIconProps) {
  const paths = LEAF_PATHS[shape];

  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[{ width: size, height: size, transform: [{ rotate: `${rotate}deg` }] }, style]}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path d={paths.blade} fill={color} />
        <Path
          d={paths.stem}
          stroke={stemColor}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
