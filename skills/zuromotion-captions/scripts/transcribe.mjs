#!/usr/bin/env node
/**
 * Zuromotion - transcribe each scene audio into word-level Caption JSON.
 *
 * Usage:
 *   node transcribe.mjs --scenes script/scenes.json --audio public/audio --out public/captions \
 *        [--provider elevenlabs|whisper] [--lang id] [--only s01] [--force]
 *
 * Providers:
 *   elevenlabs  ElevenLabs Scribe REST API. Needs ELEVENLABS_API_KEY. Model: ELEVENLABS_STT_MODEL (default scribe_v2,
 *               fall back to scribe_v1 if your account does not have v2).
 *   whisper     Local whisper.cpp through @remotion/install-whisper-cpp (npm i -D @remotion/install-whisper-cpp).
 *               Uses the multilingual "medium" model by default (needed for Indonesian). Check the Remotion docs
 *               if the API changed in your version.
 *
 * Output: <out>/<scene-id>.json with Caption[] (startMs/endMs per word, relative to the scene audio start).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, findAudio, elevenWordsToCaptions, runFfmpeg } from './lib/captions-util.mjs';

async function viaElevenLabs(file, lang) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('ELEVENLABS_API_KEY is not set.');
  const model = process.env.ELEVENLABS_STT_MODEL || 'scribe_v2';
  const form = new FormData();
  form.append('model_id', model);
  form.append('timestamps_granularity', 'word');
  form.append('tag_audio_events', 'false');
  if (lang) form.append('language_code', lang);
  form.append('file', new Blob([fs.readFileSync(file)]), path.basename(file));
  const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': key }, body: form });
  if (!res.ok) throw new Error(`ElevenLabs STT ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const json = await res.json();
  return elevenWordsToCaptions(json.words);
}

async function viaWhisper(file, lang, tmpDir) {
  let mod;
  try { mod = await import('@remotion/install-whisper-cpp'); }
  catch { throw new Error('Run: npm i -D @remotion/install-whisper-cpp  (then retry), or use --provider elevenlabs.'); }
  const { installWhisperCpp, downloadWhisperModel, transcribe, toCaptions } = mod;
  const whisperCppVersion = '1.5.5';
  const model = process.env.WHISPER_MODEL || 'medium';
  const whisperPath = path.join(process.cwd(), 'whisper.cpp');
  await installWhisperCpp({ to: whisperPath, version: whisperCppVersion });
  await downloadWhisperModel({ model, folder: whisperPath });
  fs.mkdirSync(tmpDir, { recursive: true });
  const wav = path.join(tmpDir, path.basename(file).replace(/\.[^.]+$/, '') + '.16k.wav');
  runFfmpeg(['-y', '-i', file, '-ar', '16000', '-ac', '1', wav]);
  const opts = { model, whisperPath, whisperCppVersion, inputPath: wav, tokenLevelTimestamps: true };
  if (lang) opts.language = lang;
  const out = await transcribe(opts);
  const { captions } = toCaptions({ whisperCppOutput: out });
  return captions;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const doc = JSON.parse(fs.readFileSync(args.scenes || 'script/scenes.json', 'utf8'));
  const audioDir = args.audio || 'public/audio';
  const outDir = args.out || 'public/captions';
  const provider = args.provider || (process.env.ELEVENLABS_API_KEY ? 'elevenlabs' : 'whisper');
  const lang = typeof args.lang === 'string' ? args.lang : (doc.meta?.lang === 'en' ? 'en' : doc.meta?.lang === 'id' ? 'id' : undefined);
  const only = typeof args.only === 'string' ? new Set(args.only.split(',')) : null;
  fs.mkdirSync(outDir, { recursive: true });

  for (const scene of doc.scenes) {
    if (only && !only.has(scene.id)) continue;
    const audio = findAudio(audioDir, scene.id);
    if (!audio) { console.error(`MISSING audio for ${scene.id} in ${audioDir}`); process.exitCode = 1; continue; }
    const out = path.join(outDir, `${scene.id}.json`);
    if (fs.existsSync(out) && !args.force) { console.log(`skip   ${scene.id} (exists)`); continue; }
    process.stdout.write(`trans  ${scene.id} via ${provider} ... `);
    const captions = provider === 'whisper'
      ? await viaWhisper(audio, lang, path.join(outDir, '.tmp'))
      : await viaElevenLabs(audio, lang);
    if (!captions.length) throw new Error(`No words returned for ${scene.id}. Is the audio silent?`);
    fs.writeFileSync(out, JSON.stringify(captions, null, 2));
    console.log(`${captions.length} words`);
  }
  fs.rmSync(path.join(outDir, '.tmp'), { recursive: true, force: true });
}

main().catch((e) => { console.error(e.message); process.exit(1); });
