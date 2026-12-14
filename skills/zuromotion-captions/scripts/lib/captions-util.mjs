// Shared helpers for caption data. Caption shape matches @remotion/captions:
// { text, startMs, endMs, timestampMs, confidence }  (text carries a leading space except the first word)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export const AUDIO_EXTS = ['.mp3', '.wav', '.m4a', '.ogg', '.flac'];

export function findAudio(dir, id) {
  for (const ext of AUDIO_EXTS) {
    const p = path.join(dir, id + ext);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) args[key] = true;
    else { args[key] = next; i++; }
  }
  return args;
}

/** Convert ElevenLabs Scribe `words` array into Caption[]. Skips spacing and audio events. */
export function elevenWordsToCaptions(words) {
  const out = [];
  for (const w of words || []) {
    if (w.type && w.type !== 'word') continue;
    const text = String(w.text ?? '').trim();
    if (!text) continue;
    const startMs = Math.round((w.start ?? 0) * 1000);
    const endMs = Math.max(startMs, Math.round((w.end ?? w.start ?? 0) * 1000));
    out.push({
      text: (out.length ? ' ' : '') + text,
      startMs,
      endMs,
      timestampMs: Math.round((startMs + endMs) / 2),
      confidence: null,
    });
  }
  return out;
}

/** Shift captions by offsetMs. */
export function shiftCaptions(captions, offsetMs) {
  return captions.map((c) => ({
    ...c,
    startMs: c.startMs + offsetMs,
    endMs: c.endMs + offsetMs,
    timestampMs: (c.timestampMs ?? Math.round((c.startMs + c.endMs) / 2)) + offsetMs,
  }));
}

/** Concatenate scene captions; the first caption of the merged list has no leading space, later scenes keep one. */
export function mergeCaptions(list) {
  const merged = [];
  for (const c of list) merged.push({ ...c, text: (merged.length ? ' ' : '') + c.text.trim() });
  return merged;
}

export function normalizeWord(w) {
  return String(w)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

/** Words of a script line, with [audio tags], <tags> and punctuation removed. */
export function scriptWords(text) {
  return String(text)
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .map(normalizeWord)
    .filter(Boolean);
}

export function captionWords(captions) {
  return captions.map((c) => normalizeWord(c.text)).filter(Boolean);
}

/** Similarity 0..1 between two word arrays using longest common subsequence. */
export function lcsRatio(a, b) {
  if (!a.length || !b.length) return 0;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length] / Math.max(a.length, b.length);
}

/** Group word captions into SRT cues. */
export function captionsToSrt(captions, { maxWords = 7, maxMs = 2800, gapMs = 400 } = {}) {
  const cues = [];
  let cur = null;
  const flush = () => { if (cur) cues.push(cur); cur = null; };
  for (const c of captions) {
    const word = c.text.trim();
    if (!cur) cur = { start: c.startMs, end: c.endMs, words: [word] };
    else {
      const gap = c.startMs - cur.end;
      const tooLong = c.endMs - cur.start > maxMs;
      if (gap > gapMs || cur.words.length >= maxWords || tooLong) { flush(); cur = { start: c.startMs, end: c.endMs, words: [word] }; }
      else { cur.words.push(word); cur.end = c.endMs; }
    }
    if (/[.!?]$/.test(word)) flush();
  }
  flush();
  const ts = (ms) => {
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), x = Math.round(ms % 1000);
    const p = (n, l = 2) => String(n).padStart(l, '0');
    return `${p(h)}:${p(m)}:${p(s)},${p(x, 3)}`;
  };
  return cues.map((q, i) => `${i + 1}\n${ts(q.start)} --> ${ts(q.end)}\n${q.words.join(' ')}\n`).join('\n');
}

function run(cmd, args) {
  return spawnSync(cmd, args, { encoding: 'utf8' });
}

/** Audio duration in ms using ffprobe (system) or `npx remotion ffprobe`. */
export function probeDurationMs(file) {
  const args = ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file];
  let r = run('ffprobe', args);
  if (r.error || r.status !== 0) r = run('npx', ['--no-install', 'remotion', 'ffprobe', ...args]);
  const sec = parseFloat((r.stdout || '').trim());
  if (!Number.isFinite(sec)) throw new Error(`Could not read duration of ${file}. Install ffmpeg (ffprobe) or Remotion. ${r.stderr || ''}`);
  return Math.round(sec * 1000);
}

export function runFfmpeg(args) {
  let r = run('ffmpeg', args);
  if (r.error || r.status !== 0) r = run('npx', ['--no-install', 'remotion', 'ffmpeg', ...args]);
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${(r.stderr || '').slice(-400)}`);
  return r;
}
