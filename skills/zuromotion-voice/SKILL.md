---
name: zuromotion-voice
description: Directs and generates expressive voiceover that sounds like real storytelling instead of a flat template voice. Use when the user needs voiceover, narasi, TTS, suara, intonasi, dubbing, ElevenLabs, or complains that the voice sounds robotic, monotone or generic. Covers script-for-the-ear rewriting, emotion and pacing tags, Indonesian spoken style, per-scene audio generation and voice QA.
---

# Zuromotion - Voice

A flat voice is a direction problem more often than a model problem. Direct the performance.

## Output
One audio file per scene: `public/audio/<scene-id>.mp3`.

## Steps
1. **Rewrite for the ear.** Take each scene `text` and apply `references/indonesian-narration.md` (default language) or the English rules inside it. Short sentences, spoken words, numbers written as words, abbreviations expanded.
2. **Give every scene an emotion and an energy level.** Use the arc from `zuromotion-story`: for example curious, then tense, then relieved. Write the intended emotion in your notes first, then express it with tags and punctuation (`references/tts-direction.md`).
3. **Add direction sparingly.** At most one tag per two sentences. Over-tagging sounds theatrical and unstable.
4. **Pick the voice** that matches the character and register. Test one scene with two or three voices before generating everything. Voices recorded with longer, continuous samples keep pacing more natural.
5. **Generate** with the script, or ask the user to drop their own files if they use another TTS:
   ```bash
   node <this-skill>/scripts/vo.mjs --scenes script/scenes.json --out public/audio
   ```
   Needs `ELEVENLABS_API_KEY` (and `ELEVENLABS_VOICE_ID` unless set in `meta.voice.voiceId`). Existing files are skipped; use `--force` to regenerate or `--only s03` for one scene.
6. **Listen-check without ears.** Rendering cannot judge acting, so do this checklist on the script and ask the user to approve one scene before batch generation when cost matters: monotony check (three consecutive sentences with the same length or rhythm), pause before the turn, a lift or drop at the payoff.
7. Continue to `zuromotion-captions`. Never edit timing by hand: if the audio changes, regenerate captions and timeline.

## Other TTS providers
Only the files matter. Any provider works as long as you end with one audio file per scene named `public/audio/<id>.mp3` (`.wav`, `.m4a`, `.ogg` and `.flac` are also found automatically by the captions scripts). If the model does not understand bracket tags, remove them (`vo.mjs` does this automatically when the model id does not contain `v3` or `v4`) and rely on punctuation and sentence length.

## Language
Default Indonesian spoken style. English only when the user asks for English.

## Voice quality gate
- No scene starts with the same pitch contour as the previous one (vary opening words).
- Emotional peak has a pause directly before it.
- Pronunciation problems (names, English terms, numbers) are fixed in text (respell phonetically or use IPA between slashes on models that support it) and regenerated.
- Total narration length stays within the target video duration.

Read `references/tts-direction.md` for tags, punctuation and parameters, and `references/indonesian-narration.md` for Indonesian writing rules.
