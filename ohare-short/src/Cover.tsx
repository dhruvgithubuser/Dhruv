import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover for "One Pilot, 30 Seconds of Ammo, a Carrier to Save (1942)": the pilot full-length in front of a burning bomber sky. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#120a04' }}>
    <Fonts />
    <Img src={staticFile('assets/cover/sky.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.9) saturate(2.2) hue-rotate(-12deg) contrast(1.15) brightness(0.85)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 60% 40% at 70% 38%, rgba(255,150,60,0.55), rgba(255,90,20,0) 70%)', mixBlendMode: 'screen' }} />
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {[[120, 1180, -1], [300, 1000, -1], [860, 1150, 1], [980, 980, 1], [200, 1420, -1], [900, 1400, 1], [640, 760, 1], [420, 820, -1]].map(([x, y, d], i) => <line key={i} x1={x} y1={y} x2={x + d * 70} y2={y - 150} stroke="#ffd36a" strokeWidth={7} strokeLinecap="round" opacity={0.85} />)}
      {[[230, 560], [770, 300]].map(([x, y], i) => <g key={`f${i}`}><circle cx={x} cy={y} r={46} fill="rgba(255,170,60,0.55)" /><circle cx={x} cy={y} r={20} fill="rgba(255,240,190,0.9)" /></g>)}
    </svg>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,6,2,0.75) 0%, rgba(10,6,2,0) 32%, rgba(10,6,2,0) 62%, rgba(10,6,2,0.9) 82%, rgba(6,3,1,1) 100%)' }} />
    <Img src={staticFile('assets/cover/pilot.png')} style={{ position: 'absolute', left: 540 - 760 / 2, bottom: -40, width: 760, height: 1351, objectFit: 'contain', filter: 'drop-shadow(0 0 30px rgba(255,140,50,0.55)) drop-shadow(0 30px 40px rgba(0,0,0,0.8)) contrast(1.08) saturate(1.05)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 80% at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 300, lineHeight: 0.95, color: '#fff', letterSpacing: 6, WebkitTextStroke: '6px #000', textShadow: '0 10px 0 #000, 0 20px 50px rgba(0,0,0,0.9)' }}>ALONE</div>
      <div style={{ display: 'inline-block', marginTop: 18, fontFamily: HEAD, fontWeight: 700, fontSize: 78, letterSpacing: 3, color: C.gold, WebkitTextStroke: '2px #000', textShadow: '0 0 24px rgba(255,180,60,0.8), 0 6px 0 #000' }}>AGAINST THE BOMBERS</div>
      <div style={{ marginTop: 14, fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: '#f6ecd4', textShadow: '0 3px 10px #000' }}>PACIFIC · 1942</div>
    </div>
    <div style={{ position: 'absolute', right: 40, top: 760, width: 300, background: '#f4eedf', padding: 12, paddingBottom: 44, transform: 'rotate(4deg)', boxShadow: '0 20px 40px rgba(0,0,0,0.7)' }}>
      <div style={{ width: 276, height: 220, overflow: 'hidden' }}><Img src={staticFile('assets/archival/butch.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '45% 35%', filter: 'grayscale(1) contrast(1.1)' }} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 20, color: '#2a2117' }}>BUTCH O'HARE · REAL PHOTO</div>
    </div>
  </AbsoluteFill>
);
