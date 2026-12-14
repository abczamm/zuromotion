---
name: zuromotion-deliver
description: Renders and packages the final video for each platform - correct resolution and aspect ratio, safe areas, codec settings, loudness normalization, SRT sidecar, thumbnail and hand-off summary. Use when the user says render, export, final, upload, TikTok, Reels, Shorts, YouTube, deliver, loudness, thumbnail or asks how to publish the finished video.
---

# Zuromotion - Deliver

Finish the job: render, normalize, export, hand over.

## Platform presets (verify current limits before promising specifics)
| Target | Size | Aspect | Notes |
|---|---|---|---|
| TikTok, Reels, Shorts | 1080x1920 | 9:16 | keep UI-safe: top 12 percent and bottom 22 percent clear |
| YouTube standard | 1920x1080 | 16:9 | captions in lower third at about 85 percent height |
| Square feed | 1080x1080 | 1:1 | 8 percent margins |
| Portrait feed | 1080x1350 | 4:5 | 8 percent margins |
Maximum duration and file size rules change; check the platform's current help page.

## Steps
1. **Confirm the composition size** equals the target (the timeline stores width and height). Do not upscale from a smaller render.
2. **Render**:
   ```bash
   npx remotion render <CompositionId> out/video.mp4 --codec=h264 --crf=18
   ```
   Preview faster with `--scale=0.5`. Use `--concurrency` to match the machine. If the project is silent by mistake, check the QA skill.
3. **Loudness**: social platforms generally normalize around -14 LUFS. Normalize the final mix and keep true peak below -1 dB:
   ```bash
   ffmpeg -y -i out/video.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k out/video_final.mp4
   ```
   Music under voice: music about 12 to 18 dB below the voice (a `volume` around 0.1 to 0.18 relative to the voice).
4. **Final QA** on `out/video_final.mp4`: `motion-check.mjs`, contact sheet.
5. **Subtitles sidecar**: `export-srt.mjs` from `zuromotion-captions` -> `out/captions.srt`.
6. **Thumbnail**: take the strongest frame, usually the payoff or the hook (at 1.0 to 2.5 s):
   ```bash
   ffmpeg -y -ss 1.2 -i out/video_final.mp4 -frames:v 1 -q:v 2 out/thumbnail.jpg
   ```
7. **Hand-off** (Indonesian unless English requested), max 8 lines:
   - File paths: video, srt, thumbnail
   - Duration, resolution, style pack, voice
   - Suggested title and caption text, 3-5 hashtags
   - What was verified and what was not
   - One idea for the next video using the same pipeline

## Honesty
Say plainly if a render was not run, a check was skipped or a platform rule was not verified.
