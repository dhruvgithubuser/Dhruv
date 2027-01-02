import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: the RAF aerial photo of Arnhem road bridge (19 Sep 1944, public domain), pushed in on the wrecked
   vehicles on the ramp. Stark B&W, one red accent. Text does not repeat the title. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#050505' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/a_aerial.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '40% 55%', transform: 'scale(1.35)', transformOrigin: '38% 60%', filter: 'grayscale(1) contrast(1.35) brightness(0.85)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.2) 32%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.35) 72%, rgba(0,0,0,0.92) 100%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.65) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.9, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 14px 50px rgba(0,0,0,0.9)' }}>4 DAYS.</div>
      <div style={{ display: 'inline-block', marginTop: 18, background: C.redHi, padding: '0 40px', fontFamily: HEAD, fontWeight: 700, fontSize: 190, lineHeight: 1.08, color: '#fff', letterSpacing: 3 }}>NO HELP.</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 230, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: '4px solid #f0c96a', padding: '8px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 52, letterSpacing: 10, color: '#f0c96a', background: 'rgba(0,0,0,0.55)' }}>ARNHEM · 1944</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 70, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTO · RAF RECONNAISSANCE, 19 SEP 1944</div>
  </AbsoluteFill>
);
