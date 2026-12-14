// Register in your Remotion entry (src/Root.tsx):
//   import { ExampleComposition } from './zuromotion-example/Root.example';  // or copy the Composition below
import React from 'react';
import { Composition } from 'remotion';
import { ExampleStory, calculateExampleMetadata } from './ExampleStory';

export const ExampleComposition: React.FC = () => (
  <Composition
    id="ZuroExample"
    component={ExampleStory}
    // placeholders, replaced by calculateMetadata from timeline.json
    durationInFrames={90}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ timeline: null, captions: [], themeName: 'flat-vector' }}
    calculateMetadata={calculateExampleMetadata}
  />
);
