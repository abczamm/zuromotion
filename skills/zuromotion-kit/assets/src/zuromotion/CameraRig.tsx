import React, { createContext, useContext } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE } from './easing';

export type CamKey = { frame: number; scale?: number; x?: number; y?: number; rotate?: number };
export type Punch = { frame: number; strength?: number };
export type CamState = { x: number; y: number; scale: number; rotate: number };

const CameraContext = createContext<CamState>({ x: 0, y: 0, scale: 1, rotate: 0 });
export const useCamera = () => useContext(CameraContext);

type FullKey = Required<CamKey>;

function normalize(keys: CamKey[]): FullKey[] {
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);
  const out: FullKey[] = [];
  let prev: FullKey = { frame: 0, scale: 1, x: 0, y: 0, rotate: 0 };
  for (const k of sorted) {
    const frame = out.length && k.frame <= out[out.length - 1].frame ? out[out.length - 1].frame + 1 : k.frame;
    const cur: FullKey = { frame, scale: k.scale ?? prev.scale, x: k.x ?? prev.x, y: k.y ?? prev.y, rotate: k.rotate ?? prev.rotate };
    out.push(cur);
    prev = cur;
  }
  if (out.length === 0) out.push(prev);
  if (out.length === 1) out.push({ ...out[0], frame: out[0].frame + 1 });
  return out;
}

export type CameraRigProps = {
  keys: CamKey[];
  /** quick scale bumps on spoken words, frames are local to this rig */
  punches?: Punch[];
  /** handheld sway amount, 0 = none, 0.5 = subtle, 1 = documentary */
  sway?: number;
  /** scale up automatically so pans, sway and tilt never show empty edges */
  edgeGuard?: boolean;
  children: React.ReactNode;
};

/** Virtual camera: wraps the scene and moves it with eased keyframes. */
export const CameraRig: React.FC<CameraRigProps> = ({ keys, punches = [], sway = 0, edgeGuard = true, children }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const k = normalize(keys);
  const frames = k.map((v) => v.frame);
  const ch = (sel: (v: FullKey) => number) =>
    interpolate(frame, frames, k.map(sel), { easing: EASE.cinematic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  let scale = ch((v) => v.scale);
  const baseX = ch((v) => v.x);
  const baseY = ch((v) => v.y);
  const baseRot = ch((v) => v.rotate);

  for (const p of punches) {
    scale += (p.strength ?? 0.06) *
      interpolate(frame - p.frame, [0, 4, 18], [0, 1, 0], { easing: EASE.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  }

  const t = frame / fps;
  const tau = 2 * Math.PI;
  const sx = sway * 10 * (Math.sin(t * tau * 0.31) + 0.5 * Math.sin(t * tau * 0.77 + 1.3));
  const sy = sway * 8 * (Math.sin(t * tau * 0.27 + 0.6) + 0.5 * Math.sin(t * tau * 0.91 + 2.1));
  const sr = sway * 0.35 * Math.sin(t * tau * 0.23 + 0.9);

  const x = baseX + sx;
  const y = baseY + sy;
  const rotate = baseRot + sr;

  if (edgeGuard) {
    const need = 1 + 2 * Math.max(Math.abs(x) / width, Math.abs(y) / height) + Math.abs(rotate) * 0.0175 * 0.9;
    scale = Math.max(scale, need);
  }

  const state: CamState = { x, y, scale, rotate };
  return (
    <CameraContext.Provider value={state}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`, transformOrigin: '50% 50%' }}>
        {children}
      </AbsoluteFill>
    </CameraContext.Provider>
  );
};

/** Depth below 1 moves less than the camera (far), above 1 moves more (near). */
export const ParallaxLayer: React.FC<{ depth?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ depth = 1, children, style }) => {
  const cam = useCamera();
  const layerScale = (1 + (cam.scale - 1) * depth) / cam.scale;
  const tx = (cam.x * (depth - 1)) / cam.scale;
  const ty = (cam.y * (depth - 1)) / cam.scale;
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${layerScale})`, transformOrigin: '50% 50%', ...style }}>
      {children}
    </AbsoluteFill>
  );
};

/* Move catalog. `k` scales intensity (theme.camera.intensity). Units: px on a 1080 wide frame, scale unitless. */
export const pushIn = (d: number, k = 1): CamKey[] => [{ frame: 0, scale: 1 }, { frame: d, scale: 1 + 0.08 * k }];
export const pushInDeep = (d: number, k = 1): CamKey[] => [{ frame: 0, scale: 1 }, { frame: d, scale: 1 + 0.16 * k }];
export const pullOut = (d: number, k = 1): CamKey[] => [{ frame: 0, scale: 1 + 0.12 * k }, { frame: d, scale: 1 }];
export const driftLeft = (d: number, k = 1): CamKey[] => [{ frame: 0, scale: 1.06, x: 30 * k }, { frame: d, x: -30 * k }];
export const driftRight = (d: number, k = 1): CamKey[] => [{ frame: 0, scale: 1.06, x: -30 * k }, { frame: d, x: 30 * k }];
export const rise = (d: number, k = 1): CamKey[] => [{ frame: 0, scale: 1.04, y: 40 * k }, { frame: d, scale: 1.04 + 0.04 * k, y: -30 * k }];
export const diagonal = (d: number, k = 1): CamKey[] => [
  { frame: 0, scale: 1.05, x: -20 * k, y: 20 * k },
  { frame: d, scale: 1.05 + 0.05 * k, x: 20 * k, y: -20 * k },
];

export const MOVES = { 'push-in': pushIn, 'push-in-deep': pushInDeep, 'pull-out': pullOut, 'drift-left': driftLeft, 'drift-right': driftRight, rise, diagonal } as const;
export type MoveName = keyof typeof MOVES;

const AUTO_ORDER: MoveName[] = ['push-in', 'drift-left', 'pull-out', 'diagonal', 'drift-right', 'rise'];

/** Never the same move twice in a row. */
export function autoCamera(index: number, durationInFrames: number, intensity = 1): CamKey[] {
  return MOVES[AUTO_ORDER[((index % AUTO_ORDER.length) + AUTO_ORDER.length) % AUTO_ORDER.length]](durationInFrames, intensity);
}

/** Resolve a `camera` hint from scenes.json ("push-in", "pull-out", "auto", ...). */
export function cameraFor(hint: string | null | undefined, index: number, durationInFrames: number, intensity = 1): CamKey[] {
  const name = (hint ?? '').toLowerCase().trim();
  if (name in MOVES) return MOVES[name as MoveName](durationInFrames, intensity);
  return autoCamera(index, durationInFrames, intensity);
}
