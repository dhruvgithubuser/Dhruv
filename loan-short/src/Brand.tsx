import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SERIF, ease, lin } from './theme';

/** Branded ending card: BURIED CHRONICLES / History Never Truly Disappears. */
export const BrandEnd: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = lin(f, at, at + 10);
  return (
    <AbsoluteFill style={{ background: `rgba(10,8,6,${0.92 * o})`, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ width: 120 * ease(f, at, at + 16), height: 4, background: '#c9962a', marginBottom: 26 }} />
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 92, letterSpacing: 10 + 8 * (1 - ease(f, at, at + 30)), color: '#efe6d2', opacity: o }}>BURIED</div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 92, letterSpacing: 10 + 8 * (1 - ease(f, at, at + 30)), color: '#efe6d2', opacity: o }}>CHRONICLES</div>
      <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: '#c9962a', marginTop: 22, opacity: lin(f, at + 12, at + 24) }}>History Never Truly Disappears.</div>
    </AbsoluteFill>
  );
};
