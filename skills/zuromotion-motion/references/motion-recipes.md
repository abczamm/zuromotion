# Motion recipes (Remotion, TypeScript)

All imports from the kit: `import { SPRING, EASE, Stagger, KineticText, useSpringIn, wordFrame } from './zuromotion';`

## Contents
1. Entrance with anticipation
2. Staggered list
3. Idle float and breathe
4. Word-triggered pop
5. Wipe reveal (mask)
6. Exit

## 1. Entrance with anticipation
```tsx
const frame = useCurrentFrame(); const { fps } = useVideoConfig();
const p = spring({ frame, fps, config: SPRING.pop });
const anticipation = interpolate(frame, [0, 4, 8], [0, 12, 0], { easing: EASE.out, extrapolateRight: 'clamp' });
<div style={{ transform: `translateY(${60 * (1 - p) + anticipation}px) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5) }} />
```

## 2. Staggered list
```tsx
<Stagger step={5} preset="snappy" from="up">
  <Card /> <Card /> <Card />
</Stagger>
```

## 3. Idle float and breathe
```tsx
const t = frame / fps;
const floatY = Math.sin(t * 2 * Math.PI * 0.35) * 6;
const breathe = 1 + Math.sin(t * 2 * Math.PI * 0.5) * 0.012;
<div style={{ transform: `translateY(${floatY}px) scale(${breathe})` }} />
```

## 4. Word-triggered pop
```tsx
const hit = wordFrame(captions, 'tiba-tiba', fps);   // absolute frame or null
const local = hit === null ? 0 : frame - hit;
const pop = hit === null ? 0 : spring({ frame: local, fps, config: SPRING.pop });
<div style={{ transform: `scale(${1 + 0.18 * pop * (1 - Math.min(1, local / 20))})` }} />
```

## 5. Wipe reveal (mask)
```tsx
const p = spring({ frame, fps, config: SPRING.smooth, durationInFrames: 18 });
<div style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>...</div>
```

## 6. Exit
```tsx
const out = interpolate(frame, [dur - 10, dur], [0, 1], { easing: EASE.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
<div style={{ opacity: 1 - out, transform: `translateY(${-20 * out}px)` }} />
```
