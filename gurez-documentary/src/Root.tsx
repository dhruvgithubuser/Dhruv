import React from 'react'; import { Composition } from 'remotion'; import { Film } from './Film'; import CUT from './cut.json';
export const Root: React.FC = () => <Composition id="Gurez" component={Film} width={1080} height={1920} fps={30} durationInFrames={CUT.stage.length} defaultProps={{ audio: true }} />;
