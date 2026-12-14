#!/usr/bin/env node
/**
 * Zuromotion - build timeline.json and merged captions from real audio durations.
 *
 * Usage:
 *   node build-timeline.mjs --scenes script/scenes.json --audio public/audio --captions public/captions --out public
 *
 * Scene length = leadMs + audio duration + padMs. Captions are shifted to absolute video time.
 * Optional: scene.overlapFrames (default 0) makes a scene start before the previous one ends (for crossfades).
 *
 * Writes: <out>/timeline.json and <captions>/all.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, findAudio, probeDurationMs, shiftCaptions, mergeCaptions } from './lib/captions-util.mjs';

export function buildTimeline({ doc, durationsMs, captionsById }) {
  const meta = doc.meta || {};
  const fps = meta.fps || 30;
  const leadMs = meta.leadMs ?? 150;
  const defaultPadMs = meta.defaultPadMs ?? 250;
  const ms2f = (ms) => Math.round((ms * fps) / 1000);
  let cursor = 0;
  let total = 0;
  const scenes = [];
  const allCaptions = [];
  for (const [index, s] of doc.scenes.entries()) {
    const durMs = durationsMs[s.id];
    const leadFrames = ms2f(s.leadMs ?? leadMs);
    const voFrames = Math.ceil((durMs * fps) / 1000);
    const padFrames = ms2f(s.padMs ?? defaultPadMs);
    const durationInFrames = leadFrames + voFrames + padFrames;
    const overlap = index === 0 ? 0 : Math.min(s.overlapFrames ?? 0, durationInFrames - 1);
    const startFrame = Math.max(0, cursor - overlap);
    const audioStartMs = ((startFrame + leadFrames) * 1000) / fps;
    const caps = shiftCaptions(captionsById[s.id] || [], Math.round(audioStartMs));
    allCaptions.push(...caps);
    scenes.push({
      id: s.id, index, role: s.role ?? null, text: s.text, visual: s.visual ?? null, camera: s.camera ?? null,
      audio: s.audioFile, captionsFile: `captions/${s.id}.json`,
      startFrame, leadFrames, audioFrames: voFrames, durationInFrames,
      audioDurationMs: durMs,
    });
    cursor = startFrame + durationInFrames;
    total = Math.max(total, cursor);
  }
  return {
    timeline: { fps, width: meta.width || 1080, height: meta.height || 1920, style: meta.style || null, lang: meta.lang || 'id', totalFrames: total, scenes },
    captions: mergeCaptions(allCaptions),
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const doc = JSON.parse(fs.readFileSync(args.scenes || 'script/scenes.json', 'utf8'));
  const audioDir = args.audio || 'public/audio';
  const capDir = args.captions || 'public/captions';
  const outDir = args.out || 'public';
  const durationsMs = {};
  const captionsById = {};
  for (const s of doc.scenes) {
    const file = findAudio(audioDir, s.id);
    if (!file) throw new Error(`Missing audio for scene ${s.id} in ${audioDir}`);
    s.audioFile = path.posix.join(path.basename(path.resolve(audioDir)), path.basename(file));
    durationsMs[s.id] = probeDurationMs(file);
    const cf = path.join(capDir, `${s.id}.json`);
    if (!fs.existsSync(cf)) throw new Error(`Missing captions ${cf}. Run transcribe.mjs first.`);
    captionsById[s.id] = JSON.parse(fs.readFileSync(cf, 'utf8'));
  }
  const { timeline, captions } = buildTimeline({ doc, durationsMs, captionsById });
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'timeline.json'), JSON.stringify(timeline, null, 2));
  fs.writeFileSync(path.join(capDir, 'all.json'), JSON.stringify(captions, null, 2));
  const secs = (timeline.totalFrames / timeline.fps).toFixed(1);
  console.log(`timeline: ${timeline.scenes.length} scenes, ${timeline.totalFrames} frames (${secs}s @ ${timeline.fps}fps)`);
  console.log(`captions: ${captions.length} words -> ${path.join(capDir, 'all.json')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
