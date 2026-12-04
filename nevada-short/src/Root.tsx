import React from 'react';
import { Composition } from 'remotion';
import { Nevada } from './Documentary';
import { Cover } from './Cover';
import { DURATION_FRAMES, FPS, H, W } from './theme';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="Nevada" component={Nevada} width={W} height={H} fps={FPS} durationInFrames={DURATION_FRAMES} />
    <Composition id="Cover" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
