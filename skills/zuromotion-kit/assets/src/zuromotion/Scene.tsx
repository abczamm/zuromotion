import React from 'react';
import * as R from 'remotion';
import { AbsoluteFill, Sequence, staticFile } from 'remotion';
import type { Caption } from '@remotion/captions';
import { CameraRig, cameraFor, type CamKey, type Punch } from './CameraRig';
import { Captions, type CaptionsProps } from './Captions';
import type { ZTheme } from './themes';
import { wordFrames, type Timeline, type TimelineScene } from './timing';

// Remotion renamed <Audio> to <Html5Audio> in newer 4.x releases. Support both.
const AudioTag: React.ComponentType<{ src: string; volume?: number }> =
  ((R as unknown as Record<string, unknown>).Html5Audio ?? (R as unknown as Record<string, unknown>).Audio) as React.ComponentType<{ src: string; volume?: number }>;

export type ZSceneProps = {
  scene: TimelineScene;
  theme: ZTheme;
  /** override the camera, otherwise scene.camera hint, otherwise automatic variety */
  camera?: CamKey[];
  punches?: Punch[];
  withAudio?: boolean;
  children: React.ReactNode;
};

/** One scene: background, camera rig, visuals and its voice audio, placed on the timeline. */
export const ZScene: React.FC<ZSceneProps> = ({ scene, theme, camera, punches, withAudio = true, children }) => {
  const keys = camera ?? cameraFor(scene.camera, scene.index, scene.durationInFrames, theme.camera.intensity);
  return (
    <Sequence from={scene.startFrame} durationInFrames={scene.durationInFrames} name={`${scene.id}`}>
      <AbsoluteFill style={{ background: theme.bg, overflow: 'hidden' }}>
        <CameraRig keys={keys} punches={punches} sway={theme.camera.sway}>
          {children}
        </CameraRig>
      </AbsoluteFill>
      {withAudio ? (
        <Sequence from={scene.leadFrames} durationInFrames={Math.max(1, scene.audioFrames)}>
          <AudioTag src={staticFile(scene.audio)} />
        </Sequence>
      ) : null}
    </Sequence>
  );
};

export type ZuroVideoProps = {
  timeline: Timeline;
  captions: Caption[];
  theme: ZTheme;
  /** build the visuals of each scene; they live inside the camera rig */
  renderScene: (scene: TimelineScene, index: number) => React.ReactNode;
  showCaptions?: boolean;
  captionOptions?: Partial<Omit<CaptionsProps, 'captions' | 'theme'>>;
  /** spoken words that trigger a camera punch (matched in the transcript) */
  punchWords?: string[];
  music?: { src: string; volume?: number };
};

/** The whole video: scenes in order, camera on every scene, captions on top. */
export const ZuroVideo: React.FC<ZuroVideoProps> = ({ timeline, captions, theme, renderScene, showCaptions = true, captionOptions, punchWords = [], music }) => {
  const { fps } = timeline;
  const punchFrames = punchWords.flatMap((w) => wordFrames(captions, w, fps));
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {timeline.scenes.map((scene, i) => {
        const punches: Punch[] = punchFrames
          .filter((f) => f >= scene.startFrame && f < scene.startFrame + scene.durationInFrames)
          .map((f) => ({ frame: f - scene.startFrame, strength: 0.06 }));
        return (
          <ZScene key={scene.id} scene={scene} theme={theme} punches={punches}>
            {renderScene(scene, i)}
          </ZScene>
        );
      })}
      {music ? <AudioTag src={staticFile(music.src)} volume={music.volume ?? 0.12} /> : null}
      {showCaptions ? <Captions captions={captions} theme={theme} {...captionOptions} /> : null}
    </AbsoluteFill>
  );
};
