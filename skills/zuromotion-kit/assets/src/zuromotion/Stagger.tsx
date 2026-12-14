import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING, type SpringName } from './springs';

export type StaggerFrom = 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';

export type StaggerProps = {
  children: React.ReactNode;
  /** frames between each child */
  step?: number;
  delay?: number;
  preset?: SpringName;
  from?: StaggerFrom;
  distance?: number;
  /** entrance blur in px (0 disables) */
  blur?: number;
  style?: React.CSSProperties;
  itemStyle?: React.CSSProperties;
};

/** Children enter one after another instead of all at once. */
export const Stagger: React.FC<StaggerProps> = ({
  children, step = 5, delay = 0, preset = 'snappy', from = 'up', distance = 48, blur = 0, style, itemStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = React.Children.toArray(children);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, ...style }}>
      {items.map((child, i) => {
        const p = spring({ frame, fps, delay: delay + i * step, config: SPRING[preset] });
        const d = (1 - p) * distance;
        const tx = from === 'left' ? -d : from === 'right' ? d : 0;
        const ty = from === 'up' ? d : from === 'down' ? -d : 0;
        const sc = from === 'scale' ? 0.7 + 0.3 * p : 1;
        const b = blur ? interpolate(p, [0, 1], [blur, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
        return (
          <div
            key={i}
            style={{
              transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
              opacity: Math.max(0, Math.min(1, p * 1.5)),
              filter: b ? `blur(${b}px)` : undefined,
              ...itemStyle,
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
};
