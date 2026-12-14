import { Easing } from 'remotion';

/** Bezier easings for anything not driven by a spring. Avoid linear for visible motion. */
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  cinematic: Easing.bezier(0.45, 0, 0.15, 1),
  overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
} as const;

export type EaseName = keyof typeof EASE;
