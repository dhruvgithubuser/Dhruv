import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { INK, RED, SANS, TYPEW, Y } from './vox';

/* 9:16 Vox-style cover: paper, a cut-out VJ Day photo (IWM, PD), "61 YEARS" (does not repeat the title), 1945 → 2006. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#f2eee6' }}>
    <Fonts />
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.5 }}>
      <defs><pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#cfc8b8" strokeWidth="1" /></pattern></defs>
      <rect width="1080" height="1920" fill="url(#g)" />
    </svg>
    <div style={{ position: 'absolute', left: 70, top: 150, background: INK, color: Y, fontFamily: SANS, fontWeight: 900, fontSize: 44, padding: '8px 18px' }}>20 YEARS AGO THIS WEEK</div>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 960, height: 700, transform: 'rotate(-2.5deg)', background: '#fff', padding: 16, boxShadow: '0 26px 50px rgba(0,0,0,0.3)' }}>
      <Img src={staticFile('assets/archival/l_piccadilly.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.15)' }} />
    </div>
    <div style={{ position: 'absolute', left: 70, top: 1060 }}>
      <div style={{ display: 'inline-block', background: INK, color: Y, fontFamily: SANS, fontWeight: 900, fontSize: 300, lineHeight: 0.95, padding: '10px 36px 22px', letterSpacing: -10, transform: 'rotate(-2deg)' }}>61</div>
      <div />
      <div style={{ display: 'inline-block', marginTop: 18, fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: 1, color: INK, letterSpacing: -4, backgroundImage: `linear-gradient(${Y}, ${Y})`, backgroundRepeat: 'no-repeat', backgroundSize: '100% 70%', backgroundPosition: '0 75%', padding: '0 10px' }}>YEARS</div>
    </div>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <path d="M 560,1130 C 600,1040 1040,1040 1030,1170 C 1020,1300 600,1300 590,1190" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <text x={810} y={1185} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={58} fill={RED}>1945 → 2006</text>
    </svg>
    <div style={{ position: 'absolute', left: 70, bottom: 70, fontFamily: TYPEW, fontWeight: 700, fontSize: 20, color: '#6b6457' }}>REAL PHOTO · VJ DAY, LONDON, 1945 · IWM (PD)</div>
  </AbsoluteFill>
);
