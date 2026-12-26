import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 16:9 thumbnail: real photo of soldiers in the Stalingrad pocket (Bundesarchiv, CC BY-SA 3.0 DE), "TRAPPED" (does not repeat
   the title "Why Hitler Lost Stalingrad: Christmas in the Pocket (1942)"), CHRISTMAS 1942, and a small red-ring pocket inset. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/doc/s_kessel2.jpg')} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'cover', objectPosition: '55% 40%', transform: 'scale(1.06)', filter: 'grayscale(1) contrast(1.35) brightness(0.92)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.55) 38%, rgba(0,0,0,0) 62%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 70% 50%, rgba(120,170,255,0.10), rgba(0,0,0,0) 60%)', mixBlendMode: 'screen' }} />
    {Array.from({ length: 90 }, (_, i) => { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.233) * 1234.5) % 1; const s = 3 + (i % 3) * 4; return <div key={i} style={{ position: 'absolute', left: b * 1920, top: a * 1080, width: s, height: s, borderRadius: '50%', background: '#f4efe6', opacity: 0.6, filter: i % 3 === 2 ? 'blur(2px)' : 'none' }} />; })}
    <div style={{ position: 'absolute', left: 90, top: 250 }}>
      <div style={{ display: 'inline-block', background: C.redHi, padding: '4px 46px 10px', fontFamily: HEAD, fontWeight: 700, fontSize: 250, lineHeight: 1, color: '#fff', letterSpacing: 6, boxShadow: '0 20px 50px rgba(0,0,0,0.7)' }}>TRAPPED</div>
      <div /><div style={{ marginTop: 34, display: 'inline-block', border: '5px solid #f0c96a', padding: '10px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 62, letterSpacing: 10, color: '#f0c96a', background: 'rgba(0,0,0,0.55)' }}>CHRISTMAS 1942</div>
    </div>
    {/* parchment inset: the ring around Stalingrad */}
    <div style={{ position: 'absolute', right: 70, bottom: 70, width: 380, height: 270, transform: 'rotate(3deg)', boxShadow: '0 16px 40px rgba(0,0,0,0.8)', border: '6px solid #efe6d2', overflow: 'hidden' }}>
      <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.6)' }} />
      <svg width={380} height={270} style={{ position: 'absolute', inset: 0 }}>
        <path d="M 250 20 C 240 80, 262 120, 250 160 C 240 200, 262 240, 250 270" fill="none" stroke="#5b4a33" strokeWidth={8} />
        <ellipse cx={200} cy={140} rx={95} ry={60} fill="rgba(192,57,43,0.18)" stroke={C.redHi} strokeWidth={10} />
        <circle cx={248} cy={140} r={11} fill={C.redHi} stroke="#1d140b" strokeWidth={3} />
        <text x={190} y={240} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={34} letterSpacing={3} fill="#2a2117">STALINGRAD</text>
      </svg>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 30, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.6)' }}>REAL PHOTO · BUNDESARCHIV BILD 183-E0406-0022-001 / CC BY-SA 3.0 DE</div>
  </AbsoluteFill>
);
