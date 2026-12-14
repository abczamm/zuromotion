# Common failures: symptom, cause, fix

## Contents
- Motion
- Camera
- Captions and sync
- Voice
- Design
- Rendering

## Motion
| Symptom | Cause | Fix |
|---|---|---|
| Looks robotic and stiff | linear `interpolate`, default springs | Use `SPRING` presets and `EASE` beziers, per element choice |
| Everything appears at once | no stagger | `Stagger step 4-6`, delay secondary elements |
| Feels dead after the entrance | nothing moves after landing | add idle float or breathe, camera drift |
| Pop looks cheap | scale overshoot too big, same on every element | pop only on emphasis, 1.08 max, vary presets |
| Jitter or shimmer | sub-pixel text moving slowly | round translate values for text, use `will-change: transform` sparingly, prefer scale on groups |
| Text blurry after scale | CSS scale on text then clipped | animate font container with transform, keep final scale 1 |

## Camera
| Symptom | Cause | Fix |
|---|---|---|
| Boring | static or same move every scene | `ZScene` auto camera, vary moves and shot sizes |
| Empty edges visible during pans | no overscan | keep `edgeGuard` on, start scale at 1.06 or more for pans |
| Seasick | sway too strong or fast zoom | sway at or below 0.5, push-in at most 0.12 over 4 s |
| Captions wobble | captions inside the rig | move `Captions` to the root above the rig |

## Captions and sync
| Symptom | Cause | Fix |
|---|---|---|
| Constant offset | audio sequence not shifted by `leadFrames` | place audio at `scene.leadFrames` inside the scene sequence |
| Growing drift | mixing per-scene and absolute captions | use `all.json` at the root only |
| Words missing | wrong language or noisy audio | set `--lang`, regenerate audio, re-transcribe |
| Captions linger in silence | page duration only | keep `hideAfterMs` default 700 |
| Even-looking timing | timing guessed | run `check-sync`, it fails with `EVEN_SPLIT`; re-transcribe |
| Hard to read | thin stroke or low contrast | stroke 8-10 px dark, accent only on active word |

## Voice
| Symptom | Cause | Fix |
|---|---|---|
| Robotic template read | written text, no direction, uniform sentences | rewrite for the ear, vary length, add 1 tag per 2 sentences, pause before the turn |
| Theatrical and unstable | over-tagging | cut tags to key moments |
| Mispronounced words | numbers, English terms, names | rewrite as spoken words or respell |
| Energy resets every scene | scenes generated independently | start scenes with continuation words, same voice settings |

## Design
| Symptom | Cause | Fix |
|---|---|---|
| Looks generic | no style pack | apply one pack fully (`zuromotion-styles`) |
| Cluttered | too many elements per scene | one idea per scene, remove half |
| Text cut by platform UI | outside safe area | top 12 percent and bottom 22 percent free |
| Colors clash | ad-hoc colors | only theme roles |

## Rendering
| Symptom | Cause | Fix |
|---|---|---|
| Flicker or different result per render | `Math.random`, CSS animation, `Date.now` | run `lint-remotion`, use `random('seed')` and frame-driven values |
| Images pop in late | plain `<img>` | use `<Img>` |
| Audio missing | wrong path or file not in `public/` | `staticFile('audio/s01.mp3')`, verify file exists |
| Render very slow | heavy blur or huge images | reduce blur radius, resize assets, lower scale for previews |
