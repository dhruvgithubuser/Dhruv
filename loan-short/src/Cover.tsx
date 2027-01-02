import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: VJ Day crowds in London, 1945 (Ministry of Information / IWM, PD), with "61 YEARS"
   (does not repeat the title "Britain Paid Off Its Last WW2 Loan in 2006"), and the two dates. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/l_piccadilly.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '50% 50%', filter: 'grayscale(1) sepia(0.3) contrast(1.25) brightness(0.85)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 30%, rgba(0,0,0,0.1) 55%, rgba(0,0,0,0.85) 100%)' }} />
    <div style={{ position: 'absolute', left: 50, top: 110, background: C.redHi, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 6, padding: '4px 18px' }}>20 YEARS AGO TODAY</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 330, lineHeight: 0.9, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 16px 50px rgba(0,0,0,0.9)' }}>61</div>
      <div style={{ display: 'inline-block', marginTop: 10, background: C.redHi, padding: '0 46px', fontFamily: HEAD, fontWeight: 700, fontSize: 150, lineHeight: 1.08, color: '#fff', letterSpacing: 6 }}>YEARS</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 250, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: '5px solid #f0c96a', padding: '10px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 56, letterSpacing: 8, color: '#f0c96a', background: 'rgba(0,0,0,0.6)' }}>1945 → 2006</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTO · VJ DAY, LONDON, 1945 · IWM (PD)</div>
  </AbsoluteFill>
);
