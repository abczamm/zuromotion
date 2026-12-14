# Camera grammar

## Contents
- Move catalog
- Shot sizes
- Parallax recipe
- Transitions
- Mistakes

## Move catalog (values for `CameraRig` keys, 1080x1920)
| Name | Start to end | Notes |
|---|---|---|
| push-in | scale 1.00 to 1.08 | default hook and build move |
| push-in deep | 1.00 to 1.16 | tension, reveal of detail |
| pull-out | 1.14 to 1.00 | payoff, context |
| drift-left | x +30 to -30, scale 1.06 | calm, needs scale for overscan |
| drift-right | x -30 to +30, scale 1.06 | alternate with drift-left |
| rise | y +40 to -30, scale 1.04 to 1.08 | epic, titles |
| diagonal | x -20 to 20, y 20 to -20, scale 1.05 to 1.10 | energetic |
| punch | scale +0.06 in 4 frames, back in 14 | on a spoken word |
| dutch tilt | rotate 0 to 2 degrees | unease, humor, use rarely |

All use `cinematic` easing unless noted.

## Shot sizes
| Size | Use |
|---|---|
| Wide | establish setting, show scale, breathing room |
| Medium | default storytelling |
| Close-up | emotion, detail, hook |
| Extreme close-up | shock, punchline, object reveal |
In flat or motion-graphic styles, shot size = crop and scale of the layout (scale the subject, move others out).

## Parallax recipe
```tsx
<CameraRig keys={pushIn(durationInFrames)}>
  <ParallaxLayer depth={0.4}><Background /></ParallaxLayer>
  <ParallaxLayer depth={1}><Subject /></ParallaxLayer>
  <ParallaxLayer depth={1.5}><ForegroundLeaves /></ParallaxLayer>
</CameraRig>
```
Depth below 1 moves less than the camera (far), above 1 moves more (near). Keep the spread modest (0.4 to 1.6).

## Transitions
- **Hard cut** on the pad after a sentence (default).
- **Whip pan**: fast blur plus horizontal slide, 8-10 frames, for energy.
- **Zoom-through**: scale the last frame 1 to 1.6 with fade, next scene starts at 1.4 to 1.0.
- **Light flash**: 4-6 frame white overlay peak at 40%, for a turn.
- **Match cut**: same shape in the same position across scenes.
Use at most 2 transition types, and not on every cut.

## Mistakes
- Same move every scene.
- Fast zoom with a slow voice (move speed should echo narration energy).
- Pans without overscan showing empty edges.
- Shaking everything (reserve for impact).
- Moving the camera while text is being read in an important line (hold for the key line).
