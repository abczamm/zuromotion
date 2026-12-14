import React from 'react';
import { AbsoluteFill, staticFile, type CalculateMetadataFunction } from 'remotion';
import type { Caption } from '@remotion/captions';
import {
  Counter, KineticText, ParallaxLayer, Stagger, ZuroVideo, getTheme,
  type Timeline, type TimelineScene, type ZTheme,
} from '../zuromotion';

export type ExampleProps = {
  timeline: Timeline | null;
  captions: Caption[];
  themeName: string;
};

/** Reads public/timeline.json and public/captions/all.json, so duration always follows the real audio. */
export const calculateExampleMetadata: CalculateMetadataFunction<ExampleProps> = async ({ props }) => {
  const timeline: Timeline = await fetch(staticFile('timeline.json')).then((r) => r.json());
  const captions: Caption[] = await fetch(staticFile('captions/all.json')).then((r) => r.json());
  return {
    durationInFrames: timeline.totalFrames,
    fps: timeline.fps,
    width: timeline.width,
    height: timeline.height,
    props: { ...props, timeline, captions },
  };
};

/** Replace this with real visuals. Each scene gets: a camera move, a parallax background, staggered content. */
const SceneVisual: React.FC<{ scene: TimelineScene; theme: ZTheme }> = ({ scene, theme }) => (
  <AbsoluteFill>
    <ParallaxLayer depth={0.4}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 20%, ${theme.bg2}, ${theme.bg})` }} />
      <div style={{ position: 'absolute', width: 520, height: 520, borderRadius: '50%', background: theme.accent2, opacity: 0.18, left: -120, top: 260 }} />
      <div style={{ position: 'absolute', width: 380, height: 380, borderRadius: '50%', background: theme.accent, opacity: 0.16, right: -80, bottom: 380 }} />
    </ParallaxLayer>
    <ParallaxLayer depth={1}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: 64, gap: 40 }}>
        {scene.role === 'info' ? (
          <Counter to={87} suffix="%" delay={6} style={{ fontSize: 240, color: theme.accent, fontFamily: theme.fontDisplay }} />
        ) : null}
        <Stagger step={6} preset={theme.motion.enter} from="up" blur={6}>
          <KineticText
            text={scene.visual ?? scene.text.replace(/\[[^\]]*\]\s*/g, '')}
            preset={theme.motion.enter}
            emphasisPreset={theme.motion.emphasis}
            emphasisColor={theme.accent}
            style={{ fontSize: 88, color: theme.text, fontFamily: theme.fontDisplay }}
          />
        </Stagger>
      </AbsoluteFill>
    </ParallaxLayer>
  </AbsoluteFill>
);

export const ExampleStory: React.FC<ExampleProps> = ({ timeline, captions, themeName }) => {
  if (!timeline) return null;
  const theme = getTheme(themeName || timeline.style);
  return (
    <ZuroVideo
      timeline={timeline}
      captions={captions}
      theme={theme}
      punchWords={[]}
      renderScene={(scene) => <SceneVisual scene={scene} theme={theme} />}
    />
  );
};
