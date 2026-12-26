import React from 'react';
import { Composition } from 'remotion';
import { Prince } from './Documentary';
import { Cover } from './Cover';
import { CoverB } from './CoverB';
import { DURATION_FRAMES, FPS, H, W } from './theme';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="Truce" component={Prince} width={W} height={H} fps={FPS} durationInFrames={DURATION_FRAMES} />
    <Composition id="Cover" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="CoverB" component={CoverB} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
