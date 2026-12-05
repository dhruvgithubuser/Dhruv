import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover for "The Pearl Harbor Pilot Who Crashed Where Nobody Knew (1941)": the crashed Zero in a Niihau field. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#120a04' }}>
    <Fonts />
    <Img src={staticFile('assets/cover/bg.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.6) sepia(0.3) contrast(1.15) brightness(0.9)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,6,2,0.85) 0%, rgba(10,6,2,0.1) 30%, rgba(10,6,2,0) 55%, rgba(10,6,2,0.85) 85%, rgba(6,3,1,1) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 250, lineHeight: 0.92, color: '#fff', letterSpacing: 4, WebkitTextStroke: '6px #000', textShadow: '0 10px 0 #000, 0 20px 50px rgba(0,0,0,0.9)' }}>SHOT 3<br />TIMES</div>
      <div style={{ display: 'inline-block', marginTop: 24, background: 'rgba(142,27,22,0.95)', border: `5px solid ${C.gold}`, padding: '6px 30px', fontFamily: HEAD, fontWeight: 700, fontSize: 72, letterSpacing: 3, color: '#fff' }}>HE STILL WON</div>
    </div>
    <div style={{ position: 'absolute', right: 50, top: 1060, width: 420, background: '#f4eedf', padding: 14, paddingBottom: 52, transform: 'rotate(4deg)', boxShadow: '0 20px 40px rgba(0,0,0,0.7)' }}>
      <div style={{ width: 392, height: 290, overflow: 'hidden' }}><Img src={staticFile('assets/archival/burned.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.1)' }} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 22, color: '#2a2117' }}>THE PILOT'S BURNED ZERO · REAL</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.gold, textShadow: '0 3px 10px #000' }}>NIIHAU, HAWAII · 1941</div>
  </AbsoluteFill>
);
