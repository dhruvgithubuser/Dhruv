import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

/** A quick light flash (CapCut "flash" transition / impact hit). */
export const Flash: React.FC<{ at: number; color?: string; dur?: number }> = ({ at, color = '255,248,230', dur = 7 }) => {
  const f = useCurrentFrame(); const t = f - at;
  if (t < 0 || t > dur) return null;
  return <AbsoluteFill style={{ background: `rgba(${color},${0.85 * (1 - t / dur)})`, mixBlendMode: 'screen' }} />;
};
