---
name: zuromotion-motion
description: Gives animation a natural, alive feel instead of stiff, linear, everything-appears-at-once motion. Use when the user says animasi kaku, stiff, robotic, boring animation, flat, needs motion design, easing, spring, stagger, kinetic typography, text animation, entrance or exit animation, or asks to make Remotion animations feel smooth, bouncy, snappy or professional.
---

# Zuromotion - Motion language

Stiff animation has three causes: linear interpolation, everything moving at once, and one spring setting for everything. Fix all three.

## The rules
1. **Pick a motion character per element** from the preset palette. Never use library defaults by accident.
   | Preset | Config | Feels like | Use for |
   |---|---|---|---|
   | `smooth` | damping 200 | calm, no bounce | subtle reveals, backgrounds, camera |
   | `gentle` | damping 26, stiffness 90 | soft settle | cards, panels, storytelling |
   | `snappy` | damping 20, stiffness 200 | quick, minimal bounce | UI, icons, captions |
   | `pop` | damping 12, stiffness 180, mass 0.8 | lively overshoot | emphasis, stickers, numbers |
   | `bouncy` | damping 8 | playful bounce | characters, fruit drama, comedy |
   | `heavy` | damping 15, stiffness 80, mass 2 | weighty | big objects, titles, serious tone |
2. **Stagger.** Related items enter 3-6 frames apart (`Stagger` in the kit). Never all on the same frame.
3. **Easing for anything not driven by a spring.** Use the bezier set in `easing.ts` (`out`, `inOut`, `cinematic`, `overshoot`). Linear is only for constant-speed loops, progress bars and scrolling tickers.
4. **Anticipation, action, settle.** For important entrances: tiny pull-back (opposite direction, 2-4 frames), fast move, overshoot, settle. The `pop` and `bouncy` springs do this for scale; add a small opposite translate for characters.
5. **Overlap and follow-through.** Secondary elements (shadows, accents, trailing text) start 2-4 frames late and settle later.
6. **Idle life.** After an element lands, give it a tiny loop (float 4-8 px, breathe scale 1.00 to 1.02, rotate under 1 degree) so the frame never freezes. Use sine of the frame, never random.
7. **Exits are faster than entrances** (about 60% of the entrance time).
8. **Emphasize on the spoken word.** Fire pops and color changes on the frame the word is spoken (`wordFrame` from the kit).
9. **Motion budget.** Max 3 things moving for attention at once. The rest holds or drifts slowly. Contrast between still and moving is what directs the eye.
10. **Blur and light.** Entrance blur (8 px to 0) and brief brightness flashes add polish. Use sparingly and consistently.

## Kinetic typography
- Animate by word (default) or character for short punches. Never animate long paragraphs by character.
- Emphasis words get the accent color, 1.1x scale and the `pop` preset. Mark them with `*asterisks*` in `KineticText`.
- Hold time: at least 8 frames after the last word lands before leaving. Exit by fading plus 20 px move, not by shrinking.
- Mix weights and sizes to create hierarchy (headline word large, supporting words small).

## Timing guide at 30 fps
| Action | Frames |
|---|---|
| Micro feedback (icon pop) | 6-10 |
| Text word entrance | 8-14 |
| Card or panel entrance | 14-24 |
| Scene transition | 8-16 |
| Camera push-in over a scene | scene length, slow |
| Hold before exit | 10-20 |

## Workflow
1. Choose the style's motion character in `zuromotion-styles` (it names the default presets).
2. Compose with kit components: `Stagger`, `KineticText`, `ZScene`, `springs.ts`, `easing.ts`.
3. Add idle motion and word-triggered emphasis.
4. Run `lint-remotion` from `zuromotion-qa`, it flags linear motion, default springs and non-deterministic code.

Read `references/motion-recipes.md` for ready code patterns.
