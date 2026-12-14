---
name: zuromotion-camera
description: Adds cinematic virtual camera movement, shot variety, parallax and transitions so videos are not boring or static. Use when the user says kamera membosankan, boring camera, static scenes, flat, wants zoom, pan, push-in, parallax, camera shake, handheld feel, dynamic transitions, shot sizes, or a more cinematic Remotion or motion-graphics video.
---

# Zuromotion - Camera

A static frame reads as a slideshow. In code video the camera is a transform wrapper, so every scene can have one.

## Rules
1. **Every scene has camera motion.** Use `CameraRig` (or `ZScene` with `camera="auto"`). Even a 1.00 to 1.06 push-in changes the feel.
2. **Motivated moves.** Move toward what matters: push in on the key subject, pull out to reveal, pan along a line the eye follows.
3. **Vary consecutive scenes.** Never repeat the same move twice in a row. `autoCamera(index, ...)` cycles through push-in, drift, pull-out, diagonal, rise, punch-in on purpose.
4. **Vary shot size.** Alternate wide, medium, close-up. A hook usually starts close or with a big move; a payoff often pulls back.
5. **Ease everything.** Camera uses `cinematic` easing: slow start, slow end. Never linear.
6. **Speed by emotion.** Calm: 1.00 to 1.05 over the scene. Tension: 1.00 to 1.12, slightly faster. Shock: a 4-frame punch (scale +0.06) on the spoken word.
7. **Parallax gives depth.** Put background, subject, foreground on separate `ParallaxLayer`s with depth 0.4, 1, 1.4. Far layers move less.
8. **Handheld sway** (very subtle) for documentary or UGC style; none for clean corporate or flat vector.
9. **No edge reveals.** The rig scales up automatically (`edgeGuard`) so pans never show empty edges.
10. **Captions stay out of the rig.** Put `Captions` above the camera so they do not wobble.

## Shot grammar (what to pick)
| Intent | Move |
|---|---|
| Draw attention, build tension | slow push-in |
| Reveal, relief, context | pull-out |
| Journey, list, timeline | pan along the line |
| Energy, comedy, surprise | punch-in on a word |
| Calm, ambient | slow drift with parallax |
| Epic, title | rise plus slight push |

Full catalog with durations, plus transitions and edit rhythm, in `references/camera-grammar.md`.

## Edit rhythm
- Change something every 3-5 seconds: shot size, move direction, background, or a graphic.
- Cut on the beat of speech: scene boundaries land in the pad after a sentence, not mid-word. The timeline guarantees this when built from audio.
- Transitions: hard cut is the default. Use whip pan, zoom-through or light flash only for big shifts (a turn, a chapter). One transition style per video.

## Workflow
1. Read the `camera` hint in each scene of `scenes.json`; if empty, use `autoCamera`.
2. Wrap visuals with `ZScene` (it applies the rig) or `CameraRig` directly.
3. Add `punches` at key spoken words using `wordFrame`.
4. Run QA: `lint-remotion` warns if the project has scenes but no camera usage.
