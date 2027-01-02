import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: the real HMS Tiger (Koninklijke Marine, CC BY-SA 4.0) with "WOODEN GUNS" (does not repeat the title
   "Churchill Built a Fleet of Fake Battleships (1914)") and "1914–1915". */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/tiger_1914.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '50% 50%', transform: 'scale(1.15)', filter: 'grayscale(1) sepia(0.25) contrast(1.3) brightness(0.85)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.15) 28%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.92) 80%)' }} />
    <div style={{ position: 'absolute', left: 50, top: 110, background: C.redHi, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 6, padding: '4px 18px' }}>ROYAL NAVY · WW1</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.9, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 16px 50px rgba(0,0,0,0.9)' }}>WOODEN</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: C.redHi, padding: '0 46px', fontFamily: HEAD, fontWeight: 700, fontSize: 160, lineHeight: 1.08, color: '#fff', letterSpacing: 6 }}>GUNS</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 210, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: '5px solid #f0c96a', padding: '10px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 52, letterSpacing: 8, color: '#f0c96a', background: 'rgba(0,0,0,0.6)' }}>1914 – 1915</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTO · THE REAL HMS TIGER · KONINKLIJKE MARINE, CC BY-SA 4.0</div>
  </AbsoluteFill>
);
