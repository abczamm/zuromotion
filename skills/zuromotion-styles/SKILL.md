---
name: zuromotion-styles
description: Style packs that give a video a consistent professional look - palette, fonts, motion character, camera behavior, caption style and scene recipes. Use when the user asks for a style, gaya, look, aesthetic, vibe, tema, trending video style, flat vector, kinetic typography, cinematic, storybook, corporate, neo-brutalist, or says the video looks generic, templated or ugly. Also use before building any Remotion composition to pick the theme.
---

# Zuromotion - Style packs

Consistency is what makes a video look designed. Choose one pack, apply it everywhere, and do not mix.

## Choose a pack
| Pack | Mood | Best for | Motion character | Camera |
|---|---|---|---|---|
| `flat-vector` | friendly, bright | explainers, education, kids, UMKM | gentle, snappy, pop | soft push-in, no sway |
| `kinetic-bold` | loud, energetic | hooks, facts, motivation, music-led | snappy, pop | punch-ins on words |
| `cinematic-dark` | moody, premium | stories, tech, true-crime, luxury | smooth, heavy | slow push, subtle sway |
| `storybook` | warm, playful | character stories, fables, comedy | bouncy, gentle | slow drift with parallax |
| `clean-corporate` | calm, trustworthy | B2B, finance, product demos | smooth, snappy | very slow push |
| `neo-brutalist` | loud, trendy, raw | Gen-Z brands, tips, listicles | pop, snappy | hard punch, quick cuts |

If the user names a trend that is not here (for example fruit drama, skeleton explainer, Pixar 3D), it is a generated-footage style, see `references/ai-style-locks.md` and `zuromotion-prompting`. A hybrid is common: AI clips for hero shots, a Remotion pack for graphics and captions.

## Apply a pack
1. Read the pack file `references/style-<name>.md`.
2. In code use the matching theme from the kit: `THEMES['flat-vector']` (palette, fonts, motion presets, camera defaults). Pass it to `ZuroVideo`, `Captions`, graphics components.
3. Load the fonts in the project (`@remotion/google-fonts/<Font>`), the theme only names them.
4. Set `meta.style` in `scenes.json`.

## Custom pack
Copy a pack file, change values, and add an entry to `THEMES` in `themes.ts`. A pack must define: palette roles (bg, bg2, text, textDim, accent, accent2), two fonts, enter and emphasis motion presets, camera zoom and sway, caption variant, and 3 do and 3 do-not rules.

## Trend notes (late 2026, from public roundups)
Short-form trends include type-driven kinetic edits, character comedy with anthropomorphic objects, anatomy or skeleton explainers, chibi and action-figure looks, and beat-synced visuals. Treat trends as ingredients, not templates. Check a current roundup before promising a trend.
