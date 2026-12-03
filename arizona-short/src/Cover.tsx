import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover for "Pearl Harbor Survivors Buried Inside the USS Arizona (1941)": the memorial over the wreck today (real photo), the ship burning in 1941 as an inset. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#05121a' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/aerial.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '42% 50%', transform: 'scale(1.15)', filter: 'saturate(0.85) contrast(1.12) brightness(0.92)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(4,10,14,0.9) 0%, rgba(4,10,14,0.15) 32%, rgba(4,10,14,0) 55%, rgba(4,10,14,0.85) 85%, rgba(2,6,8,1) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.92, color: '#fff', letterSpacing: 4, WebkitTextStroke: '6px #000', textShadow: '0 10px 0 #000, 0 20px 50px rgba(0,0,0,0.9)' }}>BACK TO<br />THE SHIP</div>
      <div style={{ display: 'inline-block', marginTop: 24, background: 'rgba(142,27,22,0.95)', border: `5px solid ${C.gold}`, padding: '6px 30px', fontFamily: HEAD, fontWeight: 700, fontSize: 64, letterSpacing: 3, color: '#fff' }}>44 MEN</div>
    </div>
    <div style={{ position: 'absolute', left: 50, top: 1060, width: 440, background: '#f4eedf', padding: 14, paddingBottom: 52, transform: 'rotate(-4deg)', boxShadow: '0 20px 40px rgba(0,0,0,0.7)' }}>
      <div style={{ width: 412, height: 300, overflow: 'hidden' }}><Img src={staticFile('assets/archival/arizona.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '45% 40%', filter: 'grayscale(1) contrast(1.15)' }} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 22, color: '#2a2117' }}>USS ARIZONA · 7 DEC 1941 · REAL</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.gold, textShadow: '0 3px 10px #000' }}>PEARL HARBOR · 1941</div>
  </AbsoluteFill>
);
