type Range = [number, number];

export type LeafShape = 'maple' | 'oak' | 'birch' | 'ginkgo';

/**
 * Shared by the native (Reanimated + SVG) and web (canvas) leaf layers, so
 * both platforms fall with the same count, speed and palette.
 * Speeds are in pixels per frame at 60fps; rotationSpeed in degrees per frame.
 */
export const FALLING_LEAVES_CONFIG = {
  count: 36,
  size: [20, 40] as Range,
  speed: [0.6, 1.5] as Range,
  wind: [-0.4, 0.7] as Range,
  sway: [0.4, 1.4] as Range,
  rotationSpeed: [-1.5, 1.5] as Range,
  opacity: 0.92,
  shapes: ['maple', 'oak', 'birch', 'ginkgo'] as LeafShape[],
  colors: ['#d9480f', '#e8590c', '#f08c00', '#c92a2a', '#a61e4d', '#b5651d', '#e0a800'],
};
