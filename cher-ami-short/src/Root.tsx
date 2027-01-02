import React from 'react';
import { Composition } from 'remotion';
import { CherAmi } from './Documentary';
import { DURATION_FRAMES, FPS, H, W } from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition id="CherAmi" component={CherAmi} width={W} height={H} fps={FPS} durationInFrames={DURATION_FRAMES} />
);
