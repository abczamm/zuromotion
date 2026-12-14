---
name: zuromotion-qa
description: Verifies video quality with measurable checks and a scoring rubric, then drives a fix loop. Use before delivering any video, after rendering, when the user says hasilnya jelek, review video, cek kualitas, QA, why does it look amateur, subtitle telat, kamera statis, or asks to improve a render. Runs lint for Remotion code, caption sync checks, frozen-frame and black-frame detection, contact sheets for visual review and a 6-criterion rubric.
---

# Zuromotion - QA

Do not hope the video is good. Measure it, look at it, score it, fix it. Maximum 3 fix rounds, then report honestly what remains.

## Checks (run in this order, scripts in this skill's `scripts/`, Node 18+)
1. **Code lint** - deterministic and non-stiff code.
   ```bash
   node <this-skill>/scripts/lint-remotion.mjs --src src --public public
   ```
   Must have 0 ERROR. Treat WARN as a to-do list (default springs, linear motion, no camera, hand-typed captions, hard-coded durations, tiny text).
2. **Sync check** - from `zuromotion-captions`: `check-sync.mjs`. Must have 0 FAIL.
3. **Render a preview** at low quality for speed when iterating, e.g. `npx remotion render <id> out/preview.mp4 --scale=0.5` (final render comes later in `zuromotion-deliver`).
4. **Motion check** - frozen picture, black start, long silence.
   ```bash
   node <this-skill>/scripts/motion-check.mjs --video out/preview.mp4
   ```
   FAIL on picture frozen longer than 1.5 s or a black first frame. It proves "nothing is static" with a measurement.
5. **Contact sheet** - look at it.
   ```bash
   node <this-skill>/scripts/contact-sheet.mjs --video out/preview.mp4 --timeline public/timeline.json --out out/qa
   ```
   View `out/qa/sheet.jpg` (open the image if the agent can see images) and `times.txt`. Judge with the rubric. If the agent cannot view images, say so and ask the user to look at the sheet.
6. **Score with the rubric** in `references/rubric.md`. Pass: average at least 4.0 and no criterion below 3.

## Fix loop
For each failed check or low score, map symptom to fix with `references/common-failures.md`, change the code, re-render, re-run only the affected checks. Log each round in `zuromotion/qa-log.md`: what failed, what changed, new score.

## Reporting
Final report to the user (in Indonesian unless they asked English), 6 lines max: result (pass or not), scores per criterion, what was fixed, what remains and why, file paths. Never claim a pass that was not measured. If you could not render or view frames, state exactly which checks were skipped.

## No code execution (Tier 2 or 3)
Run the rubric against the script and shotlist, and give the user the checklist below to apply on the generated clips:
- Hook visible in the first second, first word spoken within 0.3 s
- One action per shot, character looks the same in all shots
- Captions readable, inside the safe area, timed to speech
- A visible change every 3-5 seconds
- Voice has emotion variation and a pause before the payoff
- Audio is clean, music under the voice
