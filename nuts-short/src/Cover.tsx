import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: McAuliffe's real Christmas message (24 Dec 1944), pushed in on the typed reply "N U T S !".
   One red stamp; the text does not repeat the title ("2 Hours to Surrender. He Answered With 1 Word"). */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/letter.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '43% 78.5%',
      transformOrigin: '43% 78.5%', transform: `translate(${(0.5 - 0.43) * 1080}px, ${(0.62 - 0.785) * 1920}px) scale(3.2)`, filter: 'grayscale(1) contrast(1.4) brightness(0.95)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 55% at 50% 58%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.9) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center' }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, letterSpacing: 10, color: C.gold, textShadow: '0 3px 10px #000' }}>SURRENDER IN 2 HOURS?</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', transform: 'rotate(-8deg)' }}>
      <div style={{ display: 'inline-block', border: `14px solid ${C.redHi}`, padding: '0 40px', fontFamily: HEAD, fontWeight: 700, fontSize: 250, lineHeight: 1.05, letterSpacing: 8, color: C.redHi, background: 'rgba(240,232,214,0.88)', boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }}>NUTS!</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 210, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: '4px solid #f0c96a', padding: '8px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 48, letterSpacing: 9, color: '#f0c96a', background: 'rgba(0,0,0,0.6)' }}>BASTOGNE · 1944</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 70, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL DOCUMENT · McAULIFFE'S MESSAGE, 24 DEC 1944</div>
  </AbsoluteFill>
);
