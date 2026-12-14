---
name: zuromotion-story
description: Writes the story, hook, scene breakdown and scenes.json for a video. Use when the user needs a video script, storytelling structure, hook, narasi, skenario, storyboard or scene list for a short, reel, explainer or promo, and before generating any voiceover or visuals. Turns a vague idea into a tight one-idea script with an emotional arc, scene timing targets and visual intent per scene.
---

# Zuromotion - Story

Bad videos usually start with a bad script. Fix it here.

## Output
`script/scenes.json` (schema below) plus a 3-line logline in `zuromotion/plan.md`.

## Method
1. **One idea.** Write the key message in one sentence. If you cannot, the video is two videos.
2. **Hook (0-3 s).** Pick one pattern from `references/hooks.md`. The first spoken line must create a question, a conflict or a surprise. Never start with "Halo guys" or a greeting.
3. **Arc.** Choose the structure for the format from `references/formats.md`. Short stories use Hook, Build, Turn, Payoff, Loop.
4. **Scenes.** Split into scenes of 2-6 seconds of speech each (about 6-18 spoken words in Indonesian). One scene = one beat = one visual idea.
5. **Write for the ear.** Short sentences, spoken register, rhythm alternating short and long. Details in `zuromotion-voice`.
6. **Visual intent.** For each scene write what the viewer *sees* and the camera move (`zuromotion-camera`). Not "a nice background", but "close-up of the clock, slow push-in".
7. **Pattern interrupt.** Something changes (shot size, color, rhythm, sound) at least every 3-5 seconds.
8. **Payoff and loop.** The last line resolves or flips the hook. If it fits, end so the video loops into its first frame.

## scenes.json schema
```json
{
  "meta": {
    "title": "Judul",
    "lang": "id",
    "fps": 30,
    "width": 1080,
    "height": 1920,
    "style": "flat-vector",
    "defaultPadMs": 250,
    "leadMs": 150,
    "voice": { "provider": "elevenlabs", "voiceId": "VOICE_ID", "model": "eleven_v3" }
  },
  "scenes": [
    {
      "id": "s01",
      "text": "[curious] Pernah nggak, kamu ngerasa waktu jalan lebih cepat dari biasanya?",
      "visual": "Close-up jam dinding, jarum bergerak cepat",
      "camera": "push-in",
      "role": "hook",
      "padMs": 200
    }
  ]
}
```
- `text` is what the TTS speaks (may contain voice direction tags such as `[curious]` for tag-capable models). Captions are built from the transcription of the audio, so tags never appear on screen.
- `id` must be unique, lowercase, no spaces (`s01`, `s02`, ...). It becomes the audio and caption file name.
- `role` is one of `hook`, `build`, `turn`, `payoff`, `cta`, `info`.

## Quality gate before moving on
- Hook line is under 12 words and creates curiosity or tension.
- No scene has more than one idea or more than 20 words.
- At least one rhythm change (very short line) in every 3 scenes.
- Total spoken length matches the target duration (Indonesian narration is roughly 2.5-3.2 words per second at natural pace).
- The final line is the strongest or funniest, not a summary.

For motion graphics or product explainers, still write a script, but allow information density: one data point or concept per scene, with the number or key term in the spoken line.

Read `references/formats.md` for the arc of each format and `references/hooks.md` for hook patterns.
