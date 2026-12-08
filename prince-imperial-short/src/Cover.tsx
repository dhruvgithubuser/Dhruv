import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: Paul Jamin's 1882 painting of the Prince Imperial's last stand (real, public domain) + "18 WOUNDS". */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0805' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/princedeath.jpg')} style={{ position: 'absolute', left: 0, top: 330, width: 1080, height: 1650, objectFit: 'cover', objectPosition: '58% 50%', filter: 'grayscale(1) sepia(0.35) contrast(1.2) brightness(0.85)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0px, black 220px)', maskImage: 'linear-gradient(180deg, transparent 0px, black 220px)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,4,2,0.88) 0%, rgba(5,4,2,0.2) 30%, rgba(5,4,2,0) 50%, rgba(5,4,2,0.6) 72%, rgba(3,2,1,0.97) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 300, lineHeight: 0.9, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: '0 12px 0 #000, 0 22px 50px rgba(0,0,0,0.9)' }}>18</div>
      <div style={{ display: 'inline-block', marginTop: 8, background: 'rgba(142,27,22,0.96)', border: `6px solid ${C.gold}`, padding: '4px 34px', fontFamily: HEAD, fontWeight: 700, fontSize: 120, letterSpacing: 4, color: '#fff' }}>WOUNDS</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 7, color: C.gold, textShadow: '0 3px 10px #000' }}>NAPOLEON'S HEIR · 1879</div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>PAINTING · PAUL JAMIN, 1882</div>
  </AbsoluteFill>
);
