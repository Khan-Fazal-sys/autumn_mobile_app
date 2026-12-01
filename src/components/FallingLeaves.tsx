import { memo, useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { FALLING_LEAVES_CONFIG, type LeafShape } from './falling-leaves-config';
import { LEAF_PATHS } from './leaf-shapes';

const VEIN_COLOR = '#5c2a10';

interface Leaf {
  id: number;
  shape: LeafShape;
  /** 0 = far away (small, slow, faint), 1 = close (large, fast, solid). */
  depth: number;
  left: number;
  size: number;
  speed: number;
  wind: number;
  sway: number;
  swayFrequency: number;
  swayPhase: number;
  rotation: number;
  rotationSpeed: number;
  flipFrequency: number;
  flipPhase: number;
  phase: number;
  color: string;
  accent: string;
}

interface LeafViewProps {
  leaf: Leaf;
  width: number;
  height: number;
  animate: boolean;
}

const LeafView = memo(function LeafView({ leaf, width, height, animate }: LeafViewProps) {
  const progress = useSharedValue(0);
  const flightFrames = (height + leaf.size * 2) / leaf.speed;
  const duration = (flightFrames / 60) * 1000;
  const baseLeft = leaf.left * Math.max(width - leaf.size, 0);

  useEffect(() => {
    if (!animate) return;

    progress.set(
      withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1),
    );

    return () => cancelAnimation(progress);
  }, [animate, duration, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const position = (progress.get() + leaf.phase) % 1;
    const frames = flightFrames * position;
    const viewportWidth = Math.max(width, 1);

    // Integrated sine sway, so the leaf drifts side to side without jumping.
    const sway =
      (leaf.sway / leaf.swayFrequency) *
      (Math.cos(leaf.swayPhase) - Math.cos(leaf.swayPhase + leaf.swayFrequency * frames));
    const x = baseLeft + leaf.wind * frames + sway;
    const wrappedX = ((x % viewportWidth) + viewportWidth) % viewportWidth;

    // Tumbling: the leaf turns around its vertical axis as it falls.
    const flip = Math.sin(leaf.flipPhase + leaf.flipFrequency * frames) * 70;

    return {
      transform: [
        { perspective: 600 },
        { translateY: -leaf.size + position * (height + leaf.size * 2) },
        { translateX: wrappedX - baseLeft },
        { rotate: `${leaf.rotation + leaf.rotationSpeed * frames}deg` },
        { rotateY: `${flip}deg` },
      ],
    };
  });

  const paths = LEAF_PATHS[leaf.shape];
  const fillId = `fill-${leaf.id}`;
  const shineId = `shine-${leaf.id}`;

  return (
    <Animated.View
      pointerEvents="none"
      renderToHardwareTextureAndroid
      style={[
        styles.leaf,
        {
          left: baseLeft,
          width: leaf.size,
          height: leaf.size,
          opacity: FALLING_LEAVES_CONFIG.opacity * (0.55 + 0.45 * leaf.depth),
        },
        animatedStyle,
      ]}>
      <Svg width="100%" height="100%" viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={fillId} x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor={leaf.color} />
            <Stop offset="1" stopColor={leaf.accent} />
          </LinearGradient>
          <LinearGradient id={shineId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#fff6e0" stopOpacity={0.45} />
            <Stop offset="0.5" stopColor="#fff6e0" stopOpacity={0} />
            <Stop offset="1" stopColor="#3a1405" stopOpacity={0.25} />
          </LinearGradient>
        </Defs>
        <Path
          d={paths.stem}
          stroke={VEIN_COLOR}
          strokeOpacity={0.8}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={paths.blade}
          fill={`url(#${fillId})`}
          stroke={VEIN_COLOR}
          strokeOpacity={0.35}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        <Path d={paths.blade} fill={`url(#${shineId})`} />
        <Path
          d={paths.veins}
          fill="none"
          stroke={VEIN_COLOR}
          strokeOpacity={0.45}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
});

function buildLeaves(): Leaf[] {
  const { count, colors, shapes, size, speed, wind, sway, rotationSpeed } = FALLING_LEAVES_CONFIG;

  // Deterministic pseudo-random, so the scene looks the same on every launch.
  const random = (seed: number) => {
    const value = Math.sin(seed * 12.9898) * 43758.5453;
    return value - Math.floor(value);
  };
  const lerp = ([min, max]: [number, number], t: number) => min + t * (max - min);
  const pick = <T,>(items: T[], seed: number) => items[Math.floor(random(seed) * items.length)];

  const leaves = Array.from({ length: count }, (_, id): Leaf => {
    const depth = random(id + 7);
    return {
      id,
      shape: pick(shapes, id + 301),
      depth,
      left: random(id + 1),
      // Closer leaves are bigger and fall faster — a simple parallax.
      size: lerp(size, depth),
      speed: lerp(speed, 0.7 * depth + 0.3 * random(id + 49)),
      wind: lerp(wind, random(id + 73)),
      sway: lerp(sway, random(id + 97)),
      swayFrequency: 0.01 + random(id + 121) * 0.02,
      swayPhase: random(id + 145) * Math.PI * 2,
      rotation: random(id + 169) * 360,
      rotationSpeed: lerp(rotationSpeed, random(id + 193)),
      flipFrequency: 0.015 + random(id + 271) * 0.03,
      flipPhase: random(id + 283) * Math.PI * 2,
      phase: random(id + 217),
      color: pick(colors, id + 241),
      accent: pick(colors, id + 263),
    };
  });

  // Draw far leaves first so near ones pass in front of them.
  return leaves.sort((a, b) => a.depth - b.depth);
}

// The scene is deterministic, so build it once at module load.
const LEAVES = buildLeaves();

export default function FallingLeaves() {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.layer]}>
      {LEAVES.map((leaf) => (
        <LeafView
          key={leaf.id}
          leaf={leaf}
          width={width}
          height={height}
          animate={!reducedMotion}
        />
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
