import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE } from './easing';
import { SPRING } from './springs';
import type { ZTheme } from './themes';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Name or title bar: wipes in, text staggers, holds, exits fast. */
export const LowerThird: React.FC<{
  theme: ZTheme; title: string; subtitle?: string; delay?: number; holdFrames?: number; width?: number; style?: React.CSSProperties;
}> = ({ theme, title, subtitle, delay = 0, holdFrames = 90, width = 760, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wipe = spring({ frame, fps, delay, config: SPRING.smooth, durationInFrames: 14 });
  const t1 = spring({ frame, fps, delay: delay + 6, config: SPRING.snappy });
  const t2 = spring({ frame, fps, delay: delay + 10, config: SPRING.snappy });
  const outStart = delay + holdFrames;
  const out = interpolate(frame, [outStart, outStart + 8], [0, 1], { easing: EASE.in, ...clamp });
  return (
    <div style={{ position: 'absolute', left: 64, bottom: '24%', width, opacity: 1 - out, transform: `translateX(${-40 * out}px)`, ...style }}>
      <div style={{ clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, background: theme.accent, borderRadius: theme.radius / 2, padding: '22px 32px' }}>
        <div style={{ fontFamily: theme.fontDisplay, fontWeight: 800, fontSize: 56, color: theme.bg, transform: `translateY(${(1 - t1) * 20}px)`, opacity: t1 }}>{title}</div>
        {subtitle ? (
          <div style={{ fontFamily: theme.fontBody, fontWeight: 500, fontSize: 36, color: theme.bg, opacity: 0.85 * t2, transform: `translateY(${(1 - t2) * 20}px)` }}>{subtitle}</div>
        ) : null}
      </div>
    </div>
  );
};

/** Animated number. Eased, never linear. */
export const Counter: React.FC<{
  to: number; from?: number; duration?: number; delay?: number; decimals?: number; prefix?: string; suffix?: string; locale?: string; style?: React.CSSProperties;
}> = ({ to, from = 0, duration = 36, delay = 0, decimals = 0, prefix = '', suffix = '', locale = 'id-ID', style }) => {
  const frame = useCurrentFrame();
  const value = interpolate(frame - delay, [0, duration], [from, to], { easing: EASE.out, ...clamp });
  const text = value.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <div style={{ fontWeight: 900, fontVariantNumeric: 'tabular-nums', ...style }}>{prefix}{text}{suffix}</div>;
};

/** SVG stroke draw-on. Use inside an <svg>. */
export const DrawPath: React.FC<{
  d: string; stroke: string; strokeWidth?: number; delay?: number; duration?: number; fill?: string;
}> = ({ d, stroke, strokeWidth = 8, delay = 0, duration = 30, fill = 'none' }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, duration], [0, 1], { easing: EASE.inOut, ...clamp });
  if (p <= 0.001) return null;
  return <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill={fill} />;
};

export type BarDatum = { label: string; value: number; highlight?: boolean };

/** Vertical bar chart. Bars grow with stagger, labels count up, the highlighted bar uses the accent color. */
export const AnimatedBars: React.FC<{
  theme: ZTheme; data: BarDatum[]; width?: number; height?: number; step?: number; delay?: number; maxValue?: number; suffix?: string;
}> = ({ theme, data, width = 880, height = 800, step = 6, delay = 0, maxValue, suffix = '' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);
  const gap = 28;
  const barW = (width - gap * (data.length - 1)) / data.length;
  const plotH = height - 120;
  return (
    <div style={{ width, height, display: 'flex', alignItems: 'flex-end', gap }}>
      {data.map((d, i) => {
        const p = spring({ frame, fps, delay: delay + i * step, config: SPRING.gentle });
        const h = (d.value / max) * plotH * Math.max(0, p);
        const shown = Math.round(d.value * Math.min(1, Math.max(0, p)));
        return (
          <div key={i} style={{ width: barW, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height }}>
            <div style={{ fontFamily: theme.fontDisplay, fontWeight: 800, fontSize: 44, color: d.highlight ? theme.accent : theme.text, marginBottom: 12, opacity: Math.min(1, p * 2) }}>
              {shown}{suffix}
            </div>
            <div style={{ width: '100%', height: h, background: d.highlight ? theme.accent : theme.textDim, borderRadius: theme.radius / 2, opacity: d.highlight ? 1 : 0.6 }} />
            <div style={{ fontFamily: theme.fontBody, fontWeight: 600, fontSize: 36, color: theme.text, marginTop: 16, height: 48 }}>{d.label}</div>
          </div>
        );
      })}
    </div>
  );
};
