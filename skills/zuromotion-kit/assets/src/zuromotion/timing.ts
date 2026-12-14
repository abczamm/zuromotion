import type { Caption } from '@remotion/captions';

export type TimelineScene = {
  id: string;
  index: number;
  role: string | null;
  text: string;
  visual: string | null;
  camera: string | null;
  audio: string;
  captionsFile: string;
  startFrame: number;
  leadFrames: number;
  audioFrames: number;
  durationInFrames: number;
  audioDurationMs: number;
};

export type Timeline = {
  fps: number;
  width: number;
  height: number;
  style: string | null;
  lang: string;
  totalFrames: number;
  scenes: TimelineScene[];
};

export const msToFrames = (ms: number, fps: number) => Math.round((ms * fps) / 1000);
export const framesToMs = (frames: number, fps: number) => (frames * 1000) / fps;

export const normalizeWord = (w: string) =>
  w.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');

/** All absolute frames where `word` is spoken (normalized match). */
export function wordFrames(captions: Caption[], word: string, fps: number): number[] {
  const target = normalizeWord(word);
  if (!target) return [];
  const out: number[] = [];
  for (const c of captions) if (normalizeWord(c.text) === target) out.push(msToFrames(c.startMs, fps));
  return out;
}

/** Absolute frame of the nth (1-based) occurrence of `word`, or null if it is not spoken. */
export function wordFrame(captions: Caption[], word: string, fps: number, occurrence = 1): number | null {
  const all = wordFrames(captions, word, fps);
  return all[occurrence - 1] ?? null;
}
