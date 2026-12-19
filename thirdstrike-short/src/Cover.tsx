import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: Pearl Harbor's missing third strike: the attack from a Japanese plane (real photo). */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#05080a' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/jpview.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '55% 50%', transform: 'scale(1.1)', filter: 'grayscale(1) sepia(0.3) contrast(1.2) brightness(0.9)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(4,6,8,0.9) 0%, rgba(4,6,8,0.15) 34%, rgba(4,6,8,0) 55%, rgba(4,6,8,0.85) 85%, rgba(2,3,4,1) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 240, lineHeight: 0.92, color: '#fff', letterSpacing: 4, WebkitTextStroke: '6px #000', textShadow: '0 10px 0 #000, 0 20px 50px rgba(0,0,0,0.9)' }}>WHY<br />STOP?</div>
      <div style={{ display: 'inline-block', marginTop: 24, background: 'rgba(142,27,22,0.95)', border: `5px solid ${C.gold}`, padding: '6px 30px', fontFamily: HEAD, fontWeight: 700, fontSize: 64, letterSpacing: 3, color: '#fff' }}>OIL UNTOUCHED</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.gold, textShadow: '0 3px 10px #000' }}>PEARL HARBOR · 1941</div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTO</div>
  </AbsoluteFill>
);
