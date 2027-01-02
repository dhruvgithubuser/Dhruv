import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

/** A quick light flash (CapCut "flash" transition / impact hit). */
export const Flash: React.FC<{ at: number; color?: string; dur?: number }> = ({ at, color = '255,248,230', dur = 7 }) => {
  const f = useCurrentFrame(); const t = f - at;
  if (t < 0 || t > dur) return null;
  return <AbsoluteFill style={{ background: `rgba(${color},${0.85 * (1 - t / dur)})`, mixBlendMode: 'screen' }} />;
};

/** Flickering candle glows along a line (the German trench candles, Christmas Eve 1914). */
export const Candles: React.FC<{ y: number; n?: number; at?: number }> = ({ y, n = 9, at = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen' }}>
      {Array.from({ length: n }, (_, i) => {
        const on = Math.min(1, Math.max(0, (f - at - i * 4) / 8));
        const fl = 0.75 + 0.25 * Math.sin(f * 0.9 + i * 2.1) * Math.sin(f * 0.37 + i);
        const x = 60 + (960 * (i + 0.5)) / n + Math.sin(i * 3.3) * 30;
        return <div key={i} style={{ position: 'absolute', left: x - 70, top: y - 70 + Math.sin(i * 1.7) * 40, width: 140, height: 140, borderRadius: '50%', opacity: on * fl,
          background: 'radial-gradient(circle, rgba(255,240,190,0.95) 0, rgba(255,170,60,0.55) 18%, rgba(255,120,20,0) 60%)' }} />;
      })}
    </AbsoluteFill>
  );
};

/** Light snow / frost falling. */
export const Frost: React.FC<{ n?: number; o?: number }> = ({ n = 60, o = 0.7 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const sp = 1.2 + (i % 5) * 0.4; const x = ((i * 137.5) % 1080) + Math.sin((f + i * 20) * 0.03) * 25;
        const y = ((i * 211 + f * sp * 2) % 2100) - 90; const r = 2 + (i % 4);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: 'rgba(255,255,255,0.85)' }} />;
      })}
    </AbsoluteFill>
  );
};
