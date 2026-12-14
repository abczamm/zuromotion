#!/usr/bin/env node
/**
 * Zuromotion - detect frozen frames, black frames and long silence in a rendered video.
 * Frozen picture for too long = stiff, static video. Black at the start = weak hook.
 *
 * Usage: node motion-check.mjs --video out/video.mp4 [--max-freeze 1.5] [--max-silence 1.2] [--json]
 * Exit code 1 on FAIL. Needs ffmpeg on PATH (or a Remotion project: npx remotion ffmpeg).
 */
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
const get = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };

export function parseTotalDuration(stderr) {
  const m = stderr.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + parseFloat(m[3]) : null;
}

export function parseDetectors(stderr) {
  const freezes = [];
  const blacks = [];
  const silences = [];
  let fs = null, ss = null;
  for (const line of stderr.split('\n')) {
    let m;
    if ((m = line.match(/freeze_start:\s*([\d.]+)/))) fs = parseFloat(m[1]);
    else if ((m = line.match(/freeze_duration:\s*([\d.]+)/)) && fs !== null) { freezes.push({ start: fs, duration: parseFloat(m[1]) }); fs = null; }
    else if ((m = line.match(/black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)/))) blacks.push({ start: parseFloat(m[1]), duration: parseFloat(m[3]) });
    else if ((m = line.match(/silence_start:\s*([\d.]+)/))) ss = parseFloat(m[1]);
    else if ((m = line.match(/silence_duration:\s*([\d.]+)/)) && ss !== null) { silences.push({ start: ss, duration: parseFloat(m[1]) }); ss = null; }
  }
  // A freeze or silence that lasts until the end of the file is only logged with its start. Close it with the total duration.
  const total = parseTotalDuration(stderr);
  if (total !== null) {
    if (fs !== null && total > fs) freezes.push({ start: fs, duration: total - fs });
    if (ss !== null && total > ss) silences.push({ start: ss, duration: total - ss });
  }
  return { freezes, blacks, silences };
}

export function evaluate(d, { maxFreeze = 1.5, maxSilence = 1.2 } = {}) {
  const issues = [];
  for (const f of d.freezes) if (f.duration > maxFreeze) issues.push({ level: 'FAIL', code: 'FROZEN', msg: `Picture frozen for ${f.duration.toFixed(1)}s from ${f.start.toFixed(1)}s. Add camera or idle motion.` });
  for (const b of d.blacks) if (b.start < 0.3 && b.duration > 0.3) issues.push({ level: 'FAIL', code: 'BLACK_START', msg: `Video starts black for ${b.duration.toFixed(1)}s. The hook must show something at frame 0.` });
  for (const s of d.silences) if (s.duration > maxSilence) issues.push({ level: 'WARN', code: 'LONG_SILENCE', msg: `${s.duration.toFixed(1)}s of silence from ${s.start.toFixed(1)}s. Intentional pause? Otherwise tighten.` });
  return issues;
}

function main() {
  const video = get('video');
  if (!video) { console.error('Usage: --video <file>'); process.exit(1); }
  const maxFreeze = Number(get('max-freeze', 1.5));
  const args = ['-hide_banner', '-nostats', '-i', video, '-vf', `freezedetect=n=0.002:d=${Math.max(0.3, maxFreeze * 0.8)},blackdetect=d=0.15:pic_th=0.98`, '-af', `silencedetect=noise=-40dB:d=${Number(get('max-silence', 1.2))}`, '-f', 'null', '-'];
  let r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.error) r = spawnSync('npx', ['--no-install', 'remotion', 'ffmpeg', ...args], { encoding: 'utf8' });
  if (r.error) { console.error('ffmpeg not found.'); process.exit(1); }
  const d = parseDetectors(r.stderr || '');
  const issues = evaluate(d, { maxFreeze, maxSilence: Number(get('max-silence', 1.2)) });
  if (argv.includes('--json')) console.log(JSON.stringify({ detected: d, issues }, null, 2));
  else {
    if (!issues.length) console.log('PASS  no frozen picture, no black start, no long silence');
    for (const i of issues) console.log(`${i.level}  [${i.code}] ${i.msg}`);
  }
  process.exit(issues.some((i) => i.level === 'FAIL') ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
