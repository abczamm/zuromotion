import { spring, useCurrentFrame, useVideoConfig, type SpringConfig } from 'remotion';

/**
 * Motion palette. Pick one per element, never rely on defaults by accident.
 * smooth: calm, no bounce | gentle: soft settle | snappy: quick UI | pop: lively overshoot
 * bouncy: playful | heavy: weighty
 */
export const SPRING = {
  smooth: { damping: 200 },
  gentle: { damping: 26, stiffness: 90 },
  snappy: { damping: 20, stiffness: 200 },
  pop: { damping: 12, stiffness: 180, mass: 0.8 },
  bouncy: { damping: 8 },
  heavy: { damping: 15, stiffness: 80, mass: 2 },
} as const satisfies Record<string, Partial<SpringConfig>>;

export type SpringName = keyof typeof SPRING;

/** Progress 0..1 (may overshoot) of a spring that starts after `delay` frames. */
export function useSpringIn(preset: SpringName = 'snappy', delay = 0, durationInFrames?: number): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame, fps, delay, config: SPRING[preset], durationInFrames });
}
