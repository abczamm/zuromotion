import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { createTikTokStyleCaptions, type Caption } from '@remotion/captions';
import { SPRING } from './springs';
import type { ZTheme } from './themes';

export type CaptionVariant = 'highlight' | 'pop' | 'karaoke';
export type CaptionPosition = 'lower' | 'center' | 'upper';

export type CaptionsProps = {
  /** word-level captions with ABSOLUTE video time (captions/all.json) */
  captions: Caption[];
  theme: ZTheme;
  variant?: CaptionVariant;
  position?: CaptionPosition;
  /** 700-1000 = 2-3 words per page, 1200-1500 = short phrases */
  combineMs?: number;
  fontSize?: number;
  /** hide when nobody is speaking for this long */
  hideAfterMs?: number;
  /** shift captions if they are placed inside a Sequence */
  offsetMs?: number;
  uppercase?: boolean;
};

/** Word-timed captions. Place at the root, above the camera rig. */
export const Captions: React.FC<CaptionsProps> = ({
  captions, theme, variant, position = 'lower', combineMs = 800, fontSize, hideAfterMs = 700, offsetMs = 0, uppercase = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const v = variant ?? theme.captionVariant;
  const pages = useMemo(() => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: combineMs }).pages, [captions, combineMs]);

  const t = (frame / fps) * 1000 - offsetMs;
  const page = pages.find((p) => t >= p.startMs && t < p.startMs + p.durationMs);
  if (!page || page.tokens.length === 0) return null;
  const lastTo = page.tokens[page.tokens.length - 1].toMs;
  if (t > lastTo + hideAfterMs) return null;

  const size = fontSize ?? Math.round(width * 0.075);
  const pageStartFrame = Math.round(((page.startMs + offsetMs) / 1000) * fps);
  const enter = spring({ frame: frame - pageStartFrame, fps, config: SPRING.snappy });

  const pos: React.CSSProperties =
    position === 'center' ? { top: '50%', transform: 'translateY(-50%)' }
    : position === 'upper' ? { top: height * 0.14 }
    : { bottom: height * 0.22 };

  return (
    <div style={{ position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: 'none', ...pos }}>
      <div
        style={{
          maxWidth: width * 0.86,
          textAlign: 'center',
          fontFamily: theme.fontDisplay,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.12,
          textTransform: uppercase ? 'uppercase' : 'none',
          opacity: Math.min(1, enter * 2),
          transform: `translateY(${(1 - Math.min(1, enter)) * 14}px)`,
        }}
      >
        {page.tokens.map((tok, i) => {
          const word = tok.text.trim();
          const fromFrame = Math.round(((tok.fromMs + offsetMs) / 1000) * fps);
          const local = frame - fromFrame;
          const started = t >= tok.fromMs;
          const active = started && t < tok.toMs;
          const p = spring({ frame: local, fps, config: SPRING.pop });
          let color = theme.text;
          let scale = 1;
          let opacity = 1;
          let background: string | undefined;

          if (v === 'highlight') {
            color = active ? theme.accent : theme.text;
            scale = active ? 1 + 0.08 * Math.min(1.4, Math.max(0, p)) : 1;
            opacity = started ? 1 : 0.75;
          } else if (v === 'pop') {
            opacity = started ? 1 : 0;
            scale = started ? 0.7 + 0.3 * Math.min(1.3, Math.max(0, p)) : 0.7;
            color = active ? theme.accent : theme.text;
          } else {
            const pct = interpolate(t, [tok.fromMs, tok.toMs], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            background = `linear-gradient(90deg, ${theme.accent} ${pct}%, ${theme.text} ${pct}%)`;
          }

          return (
            <React.Fragment key={`${page.startMs}-${i}`}>
              <span
                style={{
                  display: 'inline-block',
                  transform: `scale(${scale})`,
                  opacity,
                  color: background ? 'transparent' : color,
                  backgroundImage: background,
                  WebkitBackgroundClip: background ? 'text' : undefined,
                  backgroundClip: background ? 'text' : undefined,
                  WebkitTextStroke: `${Math.max(4, Math.round(size * 0.1))}px ${theme.captionStroke}`,
                  paintOrder: 'stroke fill',
                  textShadow: `0 ${Math.round(size * 0.05)}px ${Math.round(size * 0.12)}px rgba(0,0,0,0.35)`,
                }}
              >
                {word}
              </span>
              {i < page.tokens.length - 1 ? ' ' : null}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
