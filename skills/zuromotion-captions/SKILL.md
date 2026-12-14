---
name: zuromotion-captions
description: Builds subtitles and the whole video timeline from real audio so captions are perfectly in sync. Use when the user needs subtitle, caption, teks, karaoke or word-highlight captions, TikTok-style captions, SRT, transcription, Whisper, or complains that subtitles are late, early, drifting or not matching the voice. Audio-first pipeline - transcribe each scene audio to word-level timestamps, build timeline.json from audio durations, verify drift with a script.
---

# Zuromotion - Captions and timeline

Subtitle drift happens when timing is **guessed or evenly split** instead of **measured from the audio**. This skill removes guessing.

## Rules
1. Word-level timestamps from transcribing the **final audio**, never from the script.
2. Never edit timing by hand. If the audio changes, re-run transcription and the timeline.
3. Scene durations come from audio length plus lead and pad, never from a fixed number.
4. Captions live **above** the camera rig so text stays stable while the camera moves.
5. Hide captions during long pauses instead of leaving the last page frozen.

## Pipeline (scripts in this skill's `scripts/` folder, Node 18+)
```bash
# 1. transcribe each scene audio (word-level)
node <this-skill>/scripts/transcribe.mjs --scenes script/scenes.json --audio public/audio --out public/captions --lang id

# 2. build timeline.json and merged captions/all.json from real durations
node <this-skill>/scripts/build-timeline.mjs --scenes script/scenes.json --audio public/audio --captions public/captions --out public

# 3. verify (must pass before building visuals)
node <this-skill>/scripts/check-sync.mjs --scenes script/scenes.json --audio public/audio --captions public/captions --timeline public/timeline.json
```
Providers for step 1: `--provider elevenlabs` (needs `ELEVENLABS_API_KEY`, default when the key exists) or `--provider whisper` (local, needs `npm i -D @remotion/install-whisper-cpp`, use a multilingual model for Indonesian). If both are unavailable, the user can supply word-level captions JSON in the same shape (see below).

`check-sync` fails on: out-of-order words, evenly-split timing, captions running past the audio, transcript far from the script (wrong audio or language), scene shorter than its audio, wrong total length. It warns on odd speech rate, long silence at the start or end, and script drift (numbers and names written differently by the transcriber are normal).

## Caption data shape (`@remotion/captions` compatible)
```json
[{ "text": "Pernah", "startMs": 120, "endMs": 480, "timestampMs": 300, "confidence": null },
 { "text": " nggak,", "startMs": 480, "endMs": 900, "timestampMs": 690, "confidence": null }]
```
Words after the first carry a leading space. `all.json` holds absolute video time, per-scene files hold time relative to the scene audio.

## Rendering captions in Remotion
Use `Captions` from the kit (`zuromotion-kit`). It groups words into pages with `createTikTokStyleCaptions`, highlights the active word, pops each word in with a spring, hides during silence and respects the safe area. Start values:
- Short-form 9:16: `combineMs` 700-1000 (2-3 words per page), bold sans font, thick stroke, position `lower` (about 22% above the bottom).
- Wider, calmer content: `combineMs` 1200-1500.
- Style: `highlight` (all words visible, active word colored and scaled), `pop` (words appear one by one), `karaoke` (sweeping fill).
Read `references/caption-design.md` for typography, colors and anti-patterns.

## Sidecar subtitles
```bash
node <this-skill>/scripts/export-srt.mjs --captions public/captions/all.json --out out/captions.srt
```
Use the SRT for platforms that accept uploaded subtitles and for accessibility. Burned-in animated captions stay in the video.

## Triggering visuals from words
Use `wordFrame(captions, "kata", fps)` from the kit to get the frame where a word is spoken, then fire a camera punch, a highlight or an icon pop on that frame. This is what makes a video feel edited by a person.

## Troubleshooting
| Symptom | Likely cause | Fix |
|---|---|---|
| Captions late by a constant amount | Audio sequence not offset by `leadFrames` | Start the audio `<Sequence from={scene.leadFrames}>` exactly as the example does |
| Drift grows over time | Captions used per-scene times but placed on absolute time (or the reverse) | Use `all.json` with absolute time at the root, or per-scene files inside the scene sequence, not both |
| Words missing or wrong | Wrong transcription language or noisy audio | Pass `--lang id`, regenerate clean audio, check `SCRIPT_MISMATCH` |
| Captions stay on screen during silence | Using page duration only | Kit `Captions` hides after `hideAfterMs`; keep it |
| Numbers shown as digits but spoken as words | Normal for transcribers | Accept, or post-process display text, never retime |
