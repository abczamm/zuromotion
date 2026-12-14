---
name: zuromotion-prompting
description: Writes shot-by-shot prompts and production packages for AI video generators and agents without code execution, such as Muse, Veo, Sora, Runway, Kling, Pika, Luma or Dreamina. Use when the user wants a prompt for video generation, text-to-video, image-to-video, character consistency, storyboard prompts, a shotlist for an AI video model, or when the current agent cannot run code and must hand off a Production Package.
---

# Zuromotion - Prompting for AI video models

AI video models fail on vague, overloaded prompts. Give them one clear shot at a time, and a locked character and style.

## Output: Production Package
1. **Concept** (one paragraph) and style lock (one sentence reused in every prompt).
2. **Character and world sheet** - fixed text block copied verbatim into every shot prompt.
3. **Scene table** with narration (voice direction tags if the TTS supports them).
4. **Shotlist** - one row per shot: id, duration, shot size, camera move, single action.
5. **Prompts** - one per shot, built with the formula below.
6. **Edit notes** - order, cut rhythm, caption style, music and SFX, transitions.
7. **QA checklist** from `zuromotion-qa`.
Mark all timings as estimates unless audio exists.

## Shot prompt formula
```
[STYLE LOCK], [SHOT SIZE] of [CHARACTER BLOCK], [ONE ACTION with a clear verb], [SETTING with 2-3 concrete props], [CAMERA MOVE], [LIGHTING and COLOR], [MOTION QUALITY], vertical 9:16
```
Example:
```
Stylized 3D animation, soft cinematic lighting, warm teal and orange palette, medium close-up of Bima (round glasses, mustard hoodie, short black hair), he slowly turns toward the camera with a surprised look, cluttered night office with a glowing laptop and cold coffee, slow push-in, shallow depth of field, smooth natural motion, vertical 9:16
```

## Rules
1. **One shot = one subject, one action, one camera move.** Split compound actions into two shots.
2. **Duration** - request 3-6 seconds per shot, or the model's stated limit if shorter. Chain shots in the edit.
3. **Concrete over abstract.** "He grips the cup with both hands, steam rising" beats "he feels nervous".
4. **Character consistency.** Reuse the same character block verbatim. For image-to-video, generate one clean reference image per character first, then animate from it. For the next shot, use the last frame of the previous shot as the start frame if the tool allows.
5. **Motion words.** Say how it moves: "slow", "snappy", "weighty", "floaty". Name the camera: "slow push-in", "handheld sway", "orbit left".
6. **Negative constraints** where supported: no text in video, no extra fingers, no morphing, no logo. Put text and captions in the edit, not in the generated video.
7. **Avoid**: more than 2 characters in one shot, readable text, fast crowds, long dialogue lip-sync unless the model supports it, complex hand interactions.
8. **Sound** - generate voice separately (`zuromotion-voice`) when you need control. If the tool generates audio, still keep dialogue short and in the requested language.
9. **Language** - narration and any on-screen text in Indonesian by default, English only if the user asks.

## When the agent also has file tools
Write the package into `zuromotion/package.md` so the user can reuse it.

## Model limits
Tools change fast. Before promising a capability (duration, audio, resolution, character reference), check the tool's current documentation or ask the user what their tool allows. See `references/model-notes.md`.
