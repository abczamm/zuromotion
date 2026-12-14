# Graphics recipes

Imports: `import { Counter, DrawPath, AnimatedBars, LowerThird, KineticText, Stagger, SPRING, EASE, THEMES } from './zuromotion';`

## Contents
1. Stat hero
2. Three-step explainer
3. Bar chart with highlight
4. Line draw-on
5. Logo sting
6. Lower third
7. Beat-synced timing

## 1. Stat hero
```tsx
<AbsoluteFill style={{ background: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
  <Counter to={87} suffix="%" duration={36} style={{ fontSize: 260, color: theme.accent, fontFamily: theme.fontDisplay }} />
  <KineticText text="orang lupa *sarapan*" delay={20} style={{ fontSize: 64, color: theme.text }} />
</AbsoluteFill>
```

## 2. Three-step explainer
```tsx
<Stagger step={8} preset="gentle" from="up">
  {steps.map((s, i) => <StepCard key={i} n={i + 1} text={s} />)}
</Stagger>
```
Cards 880x240, 24 px gap, number badge in accent.

## 3. Bar chart with highlight
```tsx
<AnimatedBars
  theme={theme}
  data={[{ label: 'Q1', value: 32 }, { label: 'Q2', value: 48 }, { label: 'Q3', value: 91, highlight: true }]}
  step={6} height={900} width={880}
/>
```
Non-highlight bars use `theme.textDim`, highlight uses `theme.accent`.

## 4. Line draw-on
```tsx
<svg viewBox="0 0 1000 400" width="880">
  <DrawPath d="M0 350 C200 300 300 100 500 160 S800 40 1000 60" stroke={theme.accent} strokeWidth={10} duration={40} />
</svg>
```

## 5. Logo sting (3 s at 30 fps)
- 0-12 f: accent shape scales in (`snappy`) behind the logo position.
- 10-26 f: logo scales 0.7 to 1.0 with `pop`.
- 22-40 f: light sweep (a skewed white gradient translating across, clipped to the logo).
- 40-90 f: hold with 1 percent breathing.

## 6. Lower third
```tsx
<LowerThird theme={theme} title="Dr. Rani Putri" subtitle="Dokter Gizi" delay={12} />
```
Place at 70-78 percent of the height on 9:16, left margin 64 px.

## 7. Beat-synced timing
```ts
const framesPerBeat = (fps * 60) / bpm;           // bpm 120 at 30 fps = 15 frames
const beat = (n: number) => Math.round(n * framesPerBeat);
// entrance at beat(2), cut at beat(8), accent flash at beat(4), beat(8)
```
