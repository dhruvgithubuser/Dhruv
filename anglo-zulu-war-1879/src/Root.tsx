import React from 'react';
import { Composition } from 'remotion';
import { ZuluWar } from './Documentary';
import { Cover } from './Cover';
import { DURATION_FRAMES, FPS, H, W } from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ZuluWar" component={ZuluWar} width={W} height={H} fps={FPS} durationInFrames={DURATION_FRAMES} />
    <Composition id="Cover" component={Cover} width={W} height={H} fps={FPS} durationInFrames={1} />
  </>
);
