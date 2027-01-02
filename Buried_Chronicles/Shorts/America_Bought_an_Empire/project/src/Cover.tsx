import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Fonts } from './kit';
import { PHMap } from './Scenes';
import { C, HEAD, SERIF, TYPE } from './theme';

/* 9:16 cover: dark 1898 map of the Philippines, the treaty in the foreground, $20 MILLION / FOR AN EMPIRE?, 1898 flags. */
const USFlag1898: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 10 / 19, sh = h / 13, cw = w * 0.4, ch = sh * 7;
  return (
    <svg width={w} height={h}>
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={0} y={i * sh} width={w} height={sh} fill={i % 2 ? '#fff' : '#b22234'} />)}
      <rect x={0} y={0} width={cw} height={ch} fill="#3c3b6e" />
      {Array.from({ length: 45 }, (_, i) => { const r = Math.floor(i / 9), c = i % 9; return <circle key={i} cx={cw * (0.07 + c * 0.108)} cy={ch * (0.1 + r * 0.2)} r={w * 0.007} fill="#fff" />; })}
    </svg>
  );
};
const SpainFlag: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 2 / 3;
  return (<svg width={w} height={h}><rect width={w} height={h} fill="#aa151b" /><rect y={h / 4} width={w} height={h / 2} fill="#f1bf00" /></svg>);
};
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0c1420' }}>
    <Fonts />
    <PHMap tint="#a0281f" glow={0.6} push={0} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(6,8,12,0.85) 0%, rgba(6,8,12,0.2) 38%, rgba(6,8,12,0.15) 60%, rgba(6,8,12,0.9) 100%)' }} />
    {/* the treaty, foreground */}
    <div style={{ position: 'absolute', left: 150, top: 1060, width: 780, height: 560, background: 'linear-gradient(160deg, #efe3c4, #d9c79c)', transform: 'rotate(-6deg)', boxShadow: '0 40px 80px rgba(0,0,0,0.85)', padding: '46px 54px' }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 52, color: '#2a2117', textAlign: 'center', borderBottom: '3px double #2a2117', paddingBottom: 12 }}>TREATY OF PARIS</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: '#4a3a28', textAlign: 'center', marginTop: 12, letterSpacing: 4 }}>10 DECEMBER 1898</div>
      {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ height: 10, background: 'rgba(60,45,30,0.22)', marginTop: i ? 20 : 34, width: `${88 - (i % 3) * 9}%` }} />)}
      <div style={{ position: 'absolute', right: 70, bottom: 54, width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #d2382a, #7a120c)', boxShadow: '0 6px 14px rgba(0,0,0,0.5)' }} />
    </div>
    <div style={{ position: 'absolute', left: 60, top: 1010, transform: 'rotate(-8deg)', boxShadow: '0 10px 20px rgba(0,0,0,0.6)' }}><SpainFlag w={170} /></div>
    <div style={{ position: 'absolute', right: 60, top: 1000, transform: 'rotate(7deg)', boxShadow: '0 10px 20px rgba(0,0,0,0.6)' }}><USFlag1898 w={210} /></div>
    {/* headline */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, lineHeight: 0.95, color: '#e2392a', WebkitTextStroke: '5px #100604', textShadow: '0 0 50px rgba(226,57,42,0.6), 0 12px 0 #000' }}>$20 MILLION</div>
      <div style={{ marginTop: 22, fontFamily: HEAD, fontWeight: 700, fontSize: 128, lineHeight: 1, color: '#fff', WebkitTextStroke: '4px #000', textShadow: '0 10px 0 #000, 0 20px 40px rgba(0,0,0,0.9)' }}>FOR AN EMPIRE?</div>
      <div style={{ marginTop: 24, fontFamily: TYPE, fontWeight: 700, fontSize: 36, letterSpacing: 8, color: C.gold, textShadow: '0 3px 10px #000' }}>THE PHILIPPINES · 1898</div>
    </div>
  </AbsoluteFill>
);
