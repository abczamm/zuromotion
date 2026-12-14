import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING, type SpringName } from './springs';

export type KineticTextProps = {
  /** Use *asterisks* around words to emphasize them. */
  text: string;
  mode?: 'words' | 'chars';
  preset?: SpringName;
  emphasisPreset?: SpringName;
  /** frames between units */
  step?: number;
  delay?: number;
  distance?: number;
  blur?: number;
  emphasisColor?: string;
  style?: React.CSSProperties;
};

type Unit = { text: string; emphasis: boolean; space: boolean };

export function parseKinetic(text: string, mode: 'words' | 'chars'): Unit[] {
  const units: Unit[] = [];
  const re = /\*([^*]+)\*|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const emphasis = m[1] !== undefined;
    const words = (m[1] ?? m[2]).split(/\s+/).filter(Boolean);
    for (const w of words) {
      if (mode === 'words') units.push({ text: w, emphasis, space: true });
      else {
        const chars = Array.from(w);
        chars.forEach((c, i) => units.push({ text: c, emphasis, space: i === chars.length - 1 }));
      }
    }
  }
  return units;
}

/** Word or character reveal with spring, blur and emphasis. */
export const KineticText: React.FC<KineticTextProps> = ({
  text, mode = 'words', preset = 'snappy', emphasisPreset = 'pop', step = 4, delay = 0,
  distance = 40, blur = 8, emphasisColor, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const units = parseKinetic(text, mode);
  return (
    <div style={{ textAlign: 'center', lineHeight: 1.15, fontWeight: 800, ...style }}>
      {units.map((u, i) => {
        const p = spring({ frame, fps, delay: delay + i * step, config: SPRING[u.emphasis ? emphasisPreset : preset] });
        const b = interpolate(p, [0, 1], [blur, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const scale = u.emphasis ? 0.8 + 0.28 * p : 0.92 + 0.08 * p;
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${(1 - p) * distance}px) scale(${scale})`,
                opacity: Math.max(0, Math.min(1, p * 1.5)),
                filter: b > 0.05 ? `blur(${b}px)` : undefined,
                color: u.emphasis ? emphasisColor : undefined,
              }}
            >
              {u.text}
            </span>
            {u.space ? ' ' : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
