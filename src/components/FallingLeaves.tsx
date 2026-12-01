import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { FALLING_LEAVES_CONFIG } from './falling-leaves-config';

interface Leaf {
  id: number;
  left: number;
  size: number;
  speed: number;
  wind: number;
  sway: number;
  swayFrequency: number;
  swayPhase: number;
  rotation: number;
  rotationSpeed: number;
  phase: number;
  color: string;
}

interface LeafViewProps {
  leaf: Leaf;
  width: number;
  height: number;
}

function LeafView({ leaf, width, height }: LeafViewProps) {
  const progress = useSharedValue(0);
  const flightFrames = (height + leaf.size * 2) / leaf.speed;
  const duration = (flightFrames / 60) * 1000;

  useEffect(() => {
    progress.set(
      withRepeat(
        withTiming(1, {
          duration,
          easing: Easing.linear,
        }),
        -1,
      ),
    );

    return () => cancelAnimation(progress);
  }, [duration, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const position = (progress.get() + leaf.phase) % 1;
    const viewportWidth = Math.max(width, 1);
    const left = leaf.left * Math.max(width - leaf.size, 0);
    const sway = (leaf.sway / leaf.swayFrequency) * (
      Math.cos(leaf.swayPhase) -
      Math.cos(leaf.swayPhase + leaf.swayFrequency * flightFrames * position)
    );
    const horizontalPosition =
      left + leaf.wind * flightFrames * position + sway;
    const wrappedLeft = ((horizontalPosition % viewportWidth) + viewportWidth) % viewportWidth;

    return {
      transform: [
        { translateY: interpolate(position, [0, 1], [-leaf.size, height + leaf.size]) },
        { translateX: wrappedLeft - left },
        {
          rotate: `${leaf.rotation + leaf.rotationSpeed * flightFrames * position}deg`,
        },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.leaf,
        {
          left: leaf.left * Math.max(width - leaf.size, 0),
          width: leaf.size,
          height: leaf.size,
          opacity: FALLING_LEAVES_CONFIG.opacity,
        },
        animatedStyle,
      ]}>
      <Svg width="100%" height="100%" viewBox="0 0 64 64">
        <Path
          d="M32 60 26 43 12 51 16 39 3 35 17 29 9 16 25 22 29 4 34 22 42 8 42 25 57 18 49 33 61 38 46 43 51 55 36 46Z"
          fill={leaf.color}
          stroke="#6e3215"
          strokeOpacity={0.45}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <Path
          d="M32 58 32 20M32 43 17 34M32 43 48 34M32 32 25 23M32 32 40 22M32 49 22 47M32 49 42 47"
          fill="none"
          stroke="#6e3215"
          strokeOpacity={0.6}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

export default function FallingLeaves() {
  const { width, height } = useWindowDimensions();

  const leaves = useMemo<Leaf[]>(() => {
    const random = (seed: number) => {
      const value = Math.sin(seed * 12.9898) * 43758.5453;
      return value - Math.floor(value);
    };
    const range = (values: [number, number], seed: number) =>
      values[0] + random(seed) * (values[1] - values[0]);

    return Array.from({ length: FALLING_LEAVES_CONFIG.count }, (_, id) => ({
      id,
      left: random(id + 1),
      size: range(FALLING_LEAVES_CONFIG.size, id + 25),
      speed: range(FALLING_LEAVES_CONFIG.speed, id + 49),
      wind: range(FALLING_LEAVES_CONFIG.wind, id + 73),
      sway: range(FALLING_LEAVES_CONFIG.sway, id + 97),
      swayFrequency: 0.01 + random(id + 121) * 0.02,
      swayPhase: random(id + 145) * Math.PI * 2,
      rotation: random(id + 169) * 360,
      rotationSpeed: range(FALLING_LEAVES_CONFIG.rotationSpeed, id + 193),
      phase: random(id + 217),
      color:
        FALLING_LEAVES_CONFIG.colors[
          Math.floor(random(id + 241) * FALLING_LEAVES_CONFIG.colors.length)
        ],
    }));
  }, []);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.layer]}>
      {leaves.map((leaf) => (
        <LeafView key={leaf.id} leaf={leaf} width={width} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  leaf: {
    position: 'absolute',
    top: 0,
  },
  layer: {
    zIndex: 1,
  },
});
