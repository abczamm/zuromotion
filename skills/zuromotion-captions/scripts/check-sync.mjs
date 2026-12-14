#!/usr/bin/env node
/**
 * Zuromotion - verify caption timing against the real audio and the timeline.
 *
 * Usage:
 *   node check-sync.mjs --scenes script/scenes.json --audio public/audio --captions public/captions \
 *        --timeline public/timeline.json [--json] [--max-drift 100]
 *
 * Exit code 1 when any check FAILs. WARN does not fail.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, findAudio, probeDurationMs, scriptWords, captionWords, lcsRatio } from './lib/captions-util.mjs';

export function checkScene({ scene, captions, audioMs, maxDriftMs = 100 }) {
  const issues = [];
  const add = (level, code, msg) => issues.push({ level, code, msg });
  if (!captions || !captions.length) {
    add('FAIL', 'NO_CAPTIONS', 'No captions for this scene.');
    return issues;
  }
  let prevStart = -1;
  captions.forEach((c, i) => {
    if (c.endMs < c.startMs) add('FAIL', 'NEGATIVE_WORD', `Word ${i} "${c.text.trim()}" ends before it starts.`);
    if (c.startMs < prevStart) add('FAIL', 'ORDER', `Word ${i} "${c.text.trim()}" starts before the previous word.`);
    prevStart = c.startMs;
  });

  // even-split detector: all words nearly equal duration is a sign of fake timing
  if (captions.length >= 6) {
    const d = captions.map((c) => c.endMs - c.startMs);
    const mean = d.reduce((a, b) => a + b, 0) / d.length;
    const sd = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length);
    if (mean > 0 && sd / mean < 0.05) add('FAIL', 'EVEN_SPLIT', 'All words have almost identical duration. Timing looks evenly split, not transcribed.');
  }

  const first = captions[0].startMs;
  const last = captions[captions.length - 1].endMs;
  if (first > 700) add('WARN', 'LATE_START', `First word starts at ${first} ms. Long silence at the start of the scene audio.`);
  const tail = audioMs - last;
  if (last > audioMs + maxDriftMs) add('FAIL', 'PAST_AUDIO', `Last word ends ${last - audioMs} ms after the audio ends (drift above ${maxDriftMs} ms).`);
  else if (tail > 1200) add('WARN', 'LONG_TAIL', `${tail} ms of silence after the last word.`);

  const spokenMs = Math.max(1, last - first);
  const wps = captions.length / (spokenMs / 1000);
  if (wps < 1.2) add('WARN', 'SLOW', `Speech rate ${wps.toFixed(2)} words/s is very slow.`);
  if (wps > 5.0) add('WARN', 'FAST', `Speech rate ${wps.toFixed(2)} words/s is very fast.`);

  if (scene.text) {
    const ratio = lcsRatio(scriptWords(scene.text), captionWords(captions));
    if (ratio < 0.6) add('FAIL', 'SCRIPT_MISMATCH', `Transcript matches only ${(ratio * 100).toFixed(0)}% of the script. Wrong audio, wrong language or heavy mispronunciation.`);
    else if (ratio < 0.8) add('WARN', 'SCRIPT_DRIFT', `Transcript matches ${(ratio * 100).toFixed(0)}% of the script (numbers or names may be written differently).`);
  }
  return issues;
}

export function checkTimeline({ timeline, scenes }) {
  const issues = [];
  const add = (level, code, msg) => issues.push({ level, code, msg });
  let prevStart = -1;
  let end = 0;
  for (const s of timeline.scenes) {
    if (s.startFrame < prevStart) add('FAIL', 'TL_ORDER', `Scene ${s.id} starts before the previous scene.`);
    prevStart = s.startFrame;
    const needed = s.leadFrames + s.audioFrames;
    if (s.durationInFrames < needed) add('FAIL', 'TL_SHORT', `Scene ${s.id} is shorter (${s.durationInFrames}f) than its audio (${needed}f).`);
    end = Math.max(end, s.startFrame + s.durationInFrames);
  }
  if (end !== timeline.totalFrames) add('FAIL', 'TL_TOTAL', `totalFrames ${timeline.totalFrames} does not match the last scene end ${end}.`);
  const ids = new Set(timeline.scenes.map((s) => s.id));
  for (const s of scenes) if (!ids.has(s.id)) add('FAIL', 'TL_MISSING', `Scene ${s.id} is in scenes.json but not in timeline.json. Rebuild the timeline.`);
  return issues;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const doc = JSON.parse(fs.readFileSync(args.scenes || 'script/scenes.json', 'utf8'));
  const audioDir = args.audio || 'public/audio';
  const capDir = args.captions || 'public/captions';
  const maxDrift = Number(args['max-drift'] || 100);
  const report = [];
  let fails = 0, warns = 0;
  for (const scene of doc.scenes) {
    const audio = findAudio(audioDir, scene.id);
    const cf = path.join(capDir, `${scene.id}.json`);
    let issues;
    if (!audio) issues = [{ level: 'FAIL', code: 'NO_AUDIO', msg: `No audio file for ${scene.id}.` }];
    else if (!fs.existsSync(cf)) issues = [{ level: 'FAIL', code: 'NO_CAPTION_FILE', msg: `Missing ${cf}.` }];
    else issues = checkScene({ scene, captions: JSON.parse(fs.readFileSync(cf, 'utf8')), audioMs: probeDurationMs(audio), maxDriftMs: maxDrift });
    report.push({ scene: scene.id, issues });
  }
  const tlPath = args.timeline || 'public/timeline.json';
  if (fs.existsSync(tlPath)) report.push({ scene: '(timeline)', issues: checkTimeline({ timeline: JSON.parse(fs.readFileSync(tlPath, 'utf8')), scenes: doc.scenes }) });
  else report.push({ scene: '(timeline)', issues: [{ level: 'FAIL', code: 'NO_TIMELINE', msg: `Missing ${tlPath}. Run build-timeline.mjs.` }] });

  for (const r of report) for (const i of r.issues) { if (i.level === 'FAIL') fails++; else warns++; }
  if (args.json) console.log(JSON.stringify({ fails, warns, report }, null, 2));
  else {
    for (const r of report) {
      if (!r.issues.length) console.log(`PASS  ${r.scene}`);
      for (const i of r.issues) console.log(`${i.level.padEnd(4)}  ${r.scene}  [${i.code}] ${i.msg}`);
    }
    console.log(`\nsync check: ${fails} FAIL, ${warns} WARN`);
  }
  process.exit(fails ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
