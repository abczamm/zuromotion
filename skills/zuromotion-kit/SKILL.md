---
name: zuromotion-kit
description: Installs and documents the Zuromotion Remotion kit - tested TypeScript components for springs, easing, staggered entrances, kinetic text, virtual camera with parallax and punches, word-synced captions, motion-graphics parts, scene and full-video wrappers driven by timeline.json. Use when building or fixing a Remotion project for video, when src/zuromotion is missing, or when any Zuromotion skill refers to kit components such as CameraRig, Captions, ZuroVideo, Stagger or KineticText.
---

# Zuromotion - Kit

Reusable Remotion building blocks so the agent composes instead of reinventing (and getting stiff defaults).

## Install
In a Remotion project (create one with `npx create-video@latest` if needed):
```bash
node <this-skill>/scripts/install-kit.mjs --project . --with-example
npm i @remotion/captions        # same version as remotion
```
Installs `src/zuromotion/` (the kit) and `src/zuromotion-example/` (a working composition wired to `timeline.json`). It never overwrites existing files unless `--force`.
Requires Remotion 4.x and React 18 or 19. The kit imports only `remotion` and `@remotion/captions`.

## API at a glance
| File | Exports |
|---|---|
| `springs.ts` | `SPRING` presets (smooth, gentle, snappy, pop, bouncy, heavy), `useSpringIn` |
| `easing.ts` | `EASE` (out, in, inOut, cinematic, overshoot) |
| `timing.ts` | `Timeline` types, `msToFrames`, `wordFrame`, `wordFrames` |
| `themes.ts` | `THEMES`, `getTheme(name)`, `ZTheme` (palette, fonts, motion, camera, caption variant) |
| `Stagger.tsx` | `Stagger` (children enter one after another) |
| `KineticText.tsx` | `KineticText` (word or character reveal, `*emphasis*`) |
| `CameraRig.tsx` | `CameraRig`, `ParallaxLayer`, `useCamera`, moves (`pushIn`, `pullOut`, `driftLeft`, `driftRight`, `rise`, `diagonal`), `autoCamera`, `cameraFor` |
| `Captions.tsx` | `Captions` (variants highlight, pop, karaoke) |
| `graphics.tsx` | `LowerThird`, `Counter`, `DrawPath`, `AnimatedBars` |
| `Scene.tsx` | `ZScene`, `ZuroVideo` |

## Minimal composition
```tsx
<ZuroVideo
  timeline={timeline} captions={captions} theme={getTheme(timeline.style)}
  punchWords={['tiba-tiba']}
  renderScene={(scene) => <MyScene scene={scene} />}
/>
```
`ZuroVideo` places every scene at its audio-derived frame, applies a different camera move per scene, plays the scene voice at the right offset, punches the camera on `punchWords`, and draws captions above everything.

## Conventions
- Time comes from `public/timeline.json` and `public/captions/all.json` (made by `zuromotion-captions`). Load them in `calculateMetadata` (see the example) so duration follows the audio.
- Captions are at the root (absolute time). Visuals live inside scenes (local time).
- Fonts: themes name fonts, the project must load them (`@remotion/google-fonts`). Always keep fallbacks.
- Do not use CSS transitions, CSS keyframes, `Math.random()`, `Date.now()` or timers anywhere. For pseudo-randomness use Remotion's `random('seed')`.
- Use `<Img>` and Remotion media components, not plain `<img>`, `<video>` or `<audio>`.

## Extending
Add new components in `src/zuromotion/` and export them in `index.ts`. Keep them pure functions of the frame. If you improve a component, copy it back to this skill's `assets/src/zuromotion/` so the whole suite benefits.

## Verified status
The kit type-checks against Remotion 4.0.549 with strict TypeScript. Visual output depends on your composition; always run the QA skill and view a contact sheet.
