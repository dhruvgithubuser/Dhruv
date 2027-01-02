import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: the eclipse over the battlefield (AI reconstruction frame) with the Zulu warrior's own words, in quotes. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#05080a' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/cover_eclipse.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%', transform: 'scale(1.05)', filter: 'saturate(0.7) sepia(0.25) contrast(1.15) brightness(0.8)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(4,4,2,0.2) 0%, rgba(4,4,2,0) 40%, rgba(4,4,2,0.55) 62%, rgba(2,2,1,0.95) 100%)' }} />
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <defs><radialGradient id="cg"><stop offset="0.6" stopColor="#ffe9b0" stopOpacity="0.9" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient><clipPath id="cs"><circle cx={540} cy={520} r={230} /></clipPath></defs>
      <circle cx={540} cy={520} r={400} fill="url(#cg)" opacity={0.6} />
      <circle cx={540} cy={520} r={230} fill="#fff1c8" />
      <circle cx={540 + 150} cy={500} r={228} fill="#120d06" clipPath="url(#cs)" />
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 980, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 190, lineHeight: 0.95, color: '#fff', letterSpacing: 3, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000, 0 20px 50px rgba(0,0,0,0.9)' }}>“THE SUN<br />TURNED<br /><span style={{ color: C.gold }}>BLACK”</span></div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.gold, textShadow: '0 3px 10px #000' }}>ISANDLWANA · 1879</div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>DRAMATIZED RECONSTRUCTION</div>
  </AbsoluteFill>
);
