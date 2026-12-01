import { FallingLeaves as WebFallingLeaves } from 'falling-leaves/react';

import { FALLING_LEAVES_CONFIG } from './falling-leaves-config';

export default function FallingLeaves() {
  return (
    <WebFallingLeaves
      count={FALLING_LEAVES_CONFIG.count}
      size={FALLING_LEAVES_CONFIG.size}
      speed={FALLING_LEAVES_CONFIG.speed}
      wind={FALLING_LEAVES_CONFIG.wind}
      sway={FALLING_LEAVES_CONFIG.sway}
      rotationSpeed={FALLING_LEAVES_CONFIG.rotationSpeed}
      colors={FALLING_LEAVES_CONFIG.colors}
      shapes={FALLING_LEAVES_CONFIG.shapes}
      opacity={FALLING_LEAVES_CONFIG.opacity}
      zIndex={1}
      respectReducedMotion
    />
  );
}
