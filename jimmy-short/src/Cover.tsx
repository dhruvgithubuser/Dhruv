import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover, before/after: the 1930s Hollywood star (MGM publicity photo, PD) above Colonel Stewart in uniform (USAAF, PD).
   Text "20 MISSIONS" does not repeat the title ("The Oscar Winner Who Bombed Berlin (WW2)"). */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 960, overflow: 'hidden' }}>
      <Img src={staticFile('assets/archival/j_publicity.jpg')} style={{ width: 1080, height: 960, objectFit: 'cover', objectPosition: '50% 22%', filter: 'grayscale(1) contrast(1.2) brightness(0.95)' }} />
    </div>
    <div style={{ position: 'absolute', left: 0, top: 960, width: 1080, height: 960, overflow: 'hidden' }}>
      <Img src={staticFile('assets/archival/j_medal.jpg')} style={{ width: 1080, height: 960, objectFit: 'cover', objectPosition: '62% 12%', transform: 'scale(1.35)', transformOrigin: '62% 15%', filter: 'grayscale(1) sepia(0.25) contrast(1.25) brightness(0.92)' }} />
    </div>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.85) 100%)' }} />
    <div style={{ position: 'absolute', left: 50, top: 110, background: C.redHi, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 6, padding: '4px 18px' }}>CELEBRITY SOLDIERS #1</div>
    <div style={{ position: 'absolute', left: 50, top: 820, fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: '#f0c96a', textShadow: '0 4px 12px #000' }}>HOLLYWOOD STAR</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: C.redHi, padding: '0 46px', fontFamily: HEAD, fontWeight: 700, fontSize: 168, lineHeight: 1.08, color: '#fff', letterSpacing: 4, boxShadow: '0 18px 44px rgba(0,0,0,0.75)', transform: 'rotate(-2deg)' }}>20 MISSIONS</div>
    </div>
    <div style={{ position: 'absolute', right: 50, top: 1110, fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: '#f0c96a', textShadow: '0 4px 12px #000' }}>OVER GERMANY, 1944</div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTOS · MGM PUBLICITY (PD) · U.S. ARMY AIR FORCES (PD)</div>
  </AbsoluteFill>
);
