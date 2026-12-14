---
name: zuromotion-graphics
description: Builds professional motion graphics in Remotion - explainers, animated charts and counters, lower thirds, logo stings, SVG line drawing, infographics, data visualization, product callouts, UI mockup animation and kinetic title cards. Use when the user asks for motion graphic, infografis animasi, explainer, chart animation, bar chart race, lower third, title card, intro or outro, logo reveal, or "video grafis".
---

# Zuromotion - Motion graphics

Motion graphics communicate. Every element must earn its place, move with purpose and be readable at phone size.

## Principles
1. **One idea per scene, one focal point per frame.** Everything else supports or recedes.
2. **Sequence the eye.** Reveal in reading order: headline, evidence, takeaway. Use `Stagger`, 4-6 frames apart.
3. **Data is shown, not decorated.** Charts start at zero unless stated, label directly (no legends when avoidable), highlight the one bar or line that matters in the accent color, dim the rest.
4. **Numbers count up** (`Counter`) over 24-45 frames with `out` easing, landing on the spoken word via `wordFrame`.
5. **Draw, don't fade.** Lines and paths use `DrawPath` (stroke draw-on). Shapes scale from their anchor, not from the center unless it is a pop.
6. **Type hierarchy.** Headline 80-120 px, support 44-56 px, labels not under 36 px on 1080 wide. Max 2 type families.
7. **Grid and margins.** 64 px outer margin on 1080 wide, items snapped to an 8 px grid, consistent gutters.
8. **Color roles.** Background, surface, text, accent, accent2 (from the style pack). One accent per scene focus.
9. **Camera still applies.** Slow push-in on the focal element, parallax on background shapes, or a pan along a timeline.
10. **Loops end clean.** For logo stings and loops, the end state equals the start state or holds a clean final frame for 12-20 frames.

## Components (kit, `src/zuromotion/graphics.tsx`)
| Component | Use |
|---|---|
| `LowerThird` | name or title bar with wipe and stagger |
| `Counter` | animated number with prefix, suffix and formatting |
| `DrawPath` | SVG path draw-on (icons, underlines, connectors, charts lines) |
| `AnimatedBars` | bar chart that grows with stagger and counting labels |
| `KineticText` | headline reveals (see `zuromotion-motion`) |

## Recipes (details in `references/graphics-recipes.md`)
- Explainer: hook stat, problem, 3 steps (numbered, staggered), example, takeaway.
- Data story: context line, chart builds one series at a time, highlight, one-line insight.
- Logo sting (2-4 s): shape build-up, logo pop with `pop`, light sweep, hold.
- Lower third: bar wipes in (10 f), text staggers (4 f), holds 3 s, exits fast (8 f).
- Product callouts: pulse ring on the feature, leader line draws to a label, label pops.
- UI walkthrough: device frame drifts in with parallax, cursor follows an eased path, click ripple, highlight.

## Workflow
1. Script or outline the scenes (`zuromotion-story`), one idea per scene.
2. Choose the style pack (`zuromotion-styles`), it sets palette, fonts and motion character.
3. Build the scene layout first with static elements, then add motion in the order the viewer should read.
4. Add camera (`zuromotion-camera`) and word-triggered emphasis if there is narration.
5. QA with `zuromotion-qa`: legibility at 50% size, no element outside margins, nothing static for more than 1.5 s.

If there is no narration, drive timing by beats: define a beat length (for example 12 frames) and align entrances and cuts to multiples of it, optionally to a music BPM (frames per beat = fps * 60 / bpm).
