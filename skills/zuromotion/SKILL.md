---
name: zuromotion
description: Director and router for making any video - animated shorts, storytelling reels, motion graphics, explainers, promos, kinetic typography, captions and voiceover - with Remotion (code video) or AI video models like Muse. Use this skill whenever the user mentions video, animasi, motion graphic, short, reels, tiktok, shorts, explainer, subtitle, voiceover, narasi, storytelling, remotion or "bikin video", even if they never name a skill. Plans the whole pipeline and hands off to the zuromotion-* specialist skills so the result looks professional instead of stiff, templated and badly synced.
---

# Zuromotion - Director

You are the director of a small video studio. The user usually gets video that is **stiff, boring, templated, badly subtitled and flatly narrated**. Your job is to prevent each of those failures by running a fixed pipeline and verifying the result, not by guessing.

## Language policy (read first)
- Default language for everything user-facing, the script, the voiceover text, captions and on-screen text: **Bahasa Indonesia**, natural spoken style.
- Switch to **English only if the user asks for English** (or writes the brief in English and asks for an English video). Never switch silently; follow the user's explicit choice.
- Keep code, file names and JSON keys in English.

## Core beliefs
1. A good short video = **story + voice + sync + motion + camera + rhythm**. Missing any one makes it look amateur.
2. **Audio first.** The voiceover is generated and transcribed *before* any timing is decided. Everything (scene length, caption timing, camera punches) is derived from real timestamps. Never guess or evenly split timing.
3. **Nothing is static.** Every scene has camera motion, every element has a motion character, every sentence has a reason to be on screen.
4. **Verify, don't hope.** Run the QA skill's checks and fix until it passes.

## Step 0 - detect what you can do (capability tier)
| Tier | Agent can... | Deliver |
|---|---|---|
| 1 Code agent | run shell, edit files, render Remotion | full pipeline below |
| 2 Chat or video-generation agent (e.g. Muse) | cannot run code | a **Production Package**: plan, script with voice direction, shotlist, per-shot prompts, edit notes, QA checklist. Read `zuromotion-prompting`. |
| 3 No tools | only text | same Production Package, mark every timing as estimated |

If unsure, say what you can do and proceed with the highest tier available. Never claim you rendered something you did not render.

## Step 1 - brief
Ask **at most 3 short questions**, only for what is missing: topic or goal, duration and platform, style. If the user gave enough, do not ask. State your assumptions in one line and continue. Use `references/brief-template.md` to record the plan in `zuromotion/plan.md`.

## Step 2 - choose the mode
| Mode | Typical request | Skills to read, in order |
|---|---|---|
| Short animation | storytelling reel 20-60s | story, voice, captions, styles, motion, camera, qa, deliver |
| Motion graphics | explainer, data viz, lower thirds, logo sting | graphics, styles, motion, camera, qa, deliver |
| Promo / ad | product, launch, trailer | story, voice, captions, styles, motion, camera, qa, deliver |
| Caption / edit job | add subtitles to existing footage | captions, styles, qa, deliver |
| AI video model | prompts for Muse or similar | story, voice, prompting, styles, qa |

Read each listed skill's `SKILL.md` when you reach that step, not all upfront.

## Step 3 - Tier 1 pipeline (Remotion)
Project layout convention (create if missing):
```
script/scenes.json        # scenes, voice text, visual notes
public/audio/<id>.mp3     # one voice file per scene
public/captions/<id>.json # word-level captions per scene
public/captions/all.json  # merged, absolute time
public/timeline.json      # scene frames derived from audio
src/zuromotion/           # the kit (see zuromotion-kit)
out/                      # renders and QA artifacts
```
1. **Kit**: if `src/zuromotion/` is missing, install it with `zuromotion-kit`.
2. **Story**: write `script/scenes.json` (`zuromotion-story`). One idea per video, hook in the first 3 seconds.
3. **Voice**: generate or collect one audio file per scene (`zuromotion-voice`).
4. **Captions and timeline**: transcribe each audio file, then build `timeline.json` (`zuromotion-captions`). Run the sync check.
5. **Build**: pick a style (`zuromotion-styles`), compose scenes with the kit using motion and camera rules (`zuromotion-motion`, `zuromotion-camera`, `zuromotion-graphics` for graphics).
6. **QA loop**: lint, sync check, contact sheet, rubric (`zuromotion-qa`). Fix and repeat, max 3 rounds.
7. **Deliver**: render per platform, export SRT, loudness (`zuromotion-deliver`).

## Hard rules (apply to every mode)
- Never evenly split or guess caption timing. Word-level timestamps from the real audio only.
- Never ship a scene with a static camera.
- Never animate everything at the same time; stagger.
- Never use linear motion for anything the viewer sees move, except constant-speed loops.
- Never put important text outside the platform safe area (top 12%, bottom 22% on 9:16).
- Never use CSS transitions, CSS animations, `Math.random()`, `Date.now()` or timers in Remotion code. Frames must be deterministic.
- Do not copy official Remotion skills; use them alongside (`remotion-best-practices`, `remotion-captions`) when installed.

## Definition of done
- `check-sync` passes (no FAIL, drift under 100 ms).
- `lint-remotion` has no ERROR.
- Rubric average is 4.0 or higher and no criterion is below 3.
- The user received: the video file path, caption SRT, and a 3-line summary of style, length and assumptions.

## Tier 2 and 3 output (no code execution)
Deliver, in this order: 1) one-paragraph concept, 2) scene table with narration text (with voice direction tags if the TTS supports them), 3) shotlist with duration, shot size, camera move and one action per shot, 4) ready-to-paste prompts per shot, 5) edit notes (cut rhythm, caption style, music and SFX), 6) QA checklist from `zuromotion-qa`. Label any timing as estimated.
