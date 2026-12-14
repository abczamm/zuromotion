#!/usr/bin/env node
/**
 * Zuromotion - generate one voiceover file per scene with ElevenLabs.
 *
 * Usage:
 *   node vo.mjs --scenes script/scenes.json --out public/audio [--only s01,s02] [--force] [--dry]
 *
 * Env:
 *   ELEVENLABS_API_KEY   (required unless --dry)
 *   ELEVENLABS_VOICE_ID  (used when meta.voice.voiceId is missing)
 *   ELEVENLABS_MODEL     (default: meta.voice.model or eleven_v3)
 *
 * Other TTS provider? Skip this script and put <scene-id>.mp3 files in the out folder.
 * Requires Node 18+ (global fetch).
 */
import fs from 'node:fs';
import path from 'node:path';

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

/** Models that understand [audio tags]. Others get tags stripped. */
export function supportsTags(modelId) {
  return /v3|v4/i.test(modelId || '');
}

export function stripTags(text) {
  return text.replace(/\[[^\]]*\]/g, ' ').replace(/\s{2,}/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
}

export function prepareText(text, modelId) {
  return supportsTags(modelId) ? text.trim() : stripTags(text);
}

async function synth({ apiKey, voiceId, modelId, text, settings, languageCode }) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;
  const body = { text, model_id: modelId };
  if (settings) body.voice_settings = settings;
  if (languageCode) body.language_code = languageCode;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`ElevenLabs ${res.status}: ${msg.slice(0, 400)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const scenesPath = args.scenes || 'script/scenes.json';
  const outDir = args.out || 'public/audio';
  const only = typeof args.only === 'string' ? new Set(args.only.split(',')) : null;
  const doc = JSON.parse(fs.readFileSync(scenesPath, 'utf8'));
  const voice = doc.meta?.voice || {};
  const voiceId = voice.voiceId && voice.voiceId !== 'VOICE_ID' ? voice.voiceId : process.env.ELEVENLABS_VOICE_ID;
  const modelId = process.env.ELEVENLABS_MODEL || voice.model || 'eleven_v3';
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!args.dry) {
    if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set (or use --dry, or provide your own audio files).');
    if (!voiceId) throw new Error('No voice id. Set meta.voice.voiceId or ELEVENLABS_VOICE_ID.');
  }
  fs.mkdirSync(outDir, { recursive: true });

  let chars = 0;
  for (const scene of doc.scenes) {
    if (only && !only.has(scene.id)) continue;
    const file = path.join(outDir, `${scene.id}.mp3`);
    const text = prepareText(scene.text, modelId);
    chars += text.length;
    if (fs.existsSync(file) && !args.force) {
      console.log(`skip   ${scene.id} (exists, use --force to regenerate)`);
      continue;
    }
    if (args.dry) {
      console.log(`dry    ${scene.id} (${text.length} chars): ${text}`);
      continue;
    }
    process.stdout.write(`speak  ${scene.id} (${text.length} chars) ... `);
    const audio = await synth({
      apiKey, voiceId, modelId, text,
      settings: voice.settings,
      languageCode: voice.languageCode,
    });
    fs.writeFileSync(file, audio);
    console.log(`ok (${(audio.length / 1024).toFixed(0)} KB)`);
  }
  console.log(`done. ~${chars} characters processed with model ${modelId}.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
