import React from 'react'; import { Composition } from 'remotion'; import { Film } from './Film'; import { DURATION } from './timeline';
export const Root: React.FC = () => <Composition id="Gurez" component={Film} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} defaultProps={{ audio: true }} />;
