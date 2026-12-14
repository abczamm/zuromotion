#!/usr/bin/env node
/**
 * Zuromotion - extract key frames from a rendered video and tile them into one contact sheet image for visual review.
 *
 * Usage:
 *   node contact-sheet.mjs --video out/video.mp4 [--out out/qa] [--cols 4] [--timeline public/timeline.json] [--times 0.3,2.5,6] [--count 12]
 *
 * Modes: --times (explicit seconds) | --timeline (frames at each scene start and middle, plus the end) | default evenly spaced.
 * Writes: <out>/f001.jpg ... , <out>/sheet.jpg, <out>/times.txt (frame number to time).
 * Needs ffmpeg + ffprobe on PATH (or a Remotion project: npx remotion ffmpeg).
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
const get = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };

function run(cmd, args) { return spawnSync(cmd, args, { encoding: 'utf8' }); }
function ff(args) {
  let r = run('ffmpeg', args);
  if (r.error || r.status !== 0) { const r2 = run('npx', ['--no-install', 'remotion', 'ffmpeg', ...args]); if (!r2.error && r2.status === 0) r = r2; }
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + (r.stderr || '').slice(-300));
}
function duration(video) {
  const a = ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', video];
  let r = run('ffprobe', a);
  if (r.error || r.status !== 0) r = run('npx', ['--no-install', 'remotion', 'ffprobe', ...a]);
  const d = parseFloat((r.stdout || '').trim());
  if (!Number.isFinite(d)) throw new Error('Could not read video duration.');
  return d;
}

export function pickTimes({ dur, cols, count, explicit, timeline }) {
  let times;
  if (explicit) times = explicit.split(',').map(Number).filter(Number.isFinite);
  else if (timeline) {
    times = [];
    for (const s of timeline.scenes) {
      const start = s.startFrame / timeline.fps;
      const len = s.durationInFrames / timeline.fps;
      times.push(start + Math.min(0.35, len * 0.2), start + len * 0.55);
    }
    times.push(dur - 0.25);
  } else {
    const n = count || cols * 3;
    times = Array.from({ length: n }, (_, i) => ((i + 0.5) * dur) / n);
  }
  return times.map((t) => Math.max(0, Math.min(dur - 0.05, t)));
}

function main() {
  const video = get('video');
  if (!video || !fs.existsSync(video)) { console.error('Usage: --video <file> (file not found)'); process.exit(1); }
  const out = get('out', 'out/qa');
  const cols = Number(get('cols', 4));
  const dur = duration(video);
  const tlPath = get('timeline');
  const timeline = tlPath && fs.existsSync(tlPath) ? JSON.parse(fs.readFileSync(tlPath, 'utf8')) : null;
  const times = pickTimes({ dur, cols, count: Number(get('count', 0)) || 0, explicit: get('times'), timeline });
  fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(out)) if (/^f\d+\.jpg$/.test(f) || f === 'sheet.jpg') fs.rmSync(path.join(out, f));
  const lines = [];
  times.forEach((t, i) => {
    const name = `f${String(i + 1).padStart(3, '0')}.jpg`;
    ff(['-y', '-ss', t.toFixed(3), '-i', video, '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '3', path.join(out, name)]);
    lines.push(`${name}  t=${t.toFixed(2)}s`);
  });
  const rows = Math.ceil(times.length / cols);
  ff(['-y', '-framerate', '1', '-i', path.join(out, 'f%03d.jpg'), '-vf', `tile=${cols}x${rows}:padding=6:color=black`, '-frames:v', '1', '-q:v', '3', path.join(out, 'sheet.jpg')]);
  fs.writeFileSync(path.join(out, 'times.txt'), lines.join('\n') + '\n');
  console.log(`contact sheet: ${path.join(out, 'sheet.jpg')} (${times.length} frames, ${cols}x${rows}, video ${dur.toFixed(1)}s)`);
  console.log('Review it for: hook in frame 1, readable text, nothing cut off, safe area, camera variety between frames.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
