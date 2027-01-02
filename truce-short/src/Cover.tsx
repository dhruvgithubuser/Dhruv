import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: the real photo of British and German troops in no man's land, Christmas 1914 (IWM Q 50719).
   Text does not repeat the title ("100,000 Soldiers Stopped the War for Christmas (1914)"). */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/t_iwm.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '42% 55%', transform: 'scale(1.12)', filter: 'grayscale(1) contrast(1.3) brightness(0.9)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 60% at 50% 60%, rgba(255,190,110,0.18), rgba(0,0,0,0) 60%)', mixBlendMode: 'screen' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.25) 32%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.3) 72%, rgba(0,0,0,0.92) 100%)' }} />
    <div style={{ position: 'absolute', left: 50, top: 120, background: C.redHi, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 6, padding: '4px 18px' }}>WAR LEGENDS #1</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 210, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 14px 50px rgba(0,0,0,0.9)' }}>FOR ONE</div>
      <div style={{ display: 'inline-block', marginTop: 16, background: C.redHi, padding: '0 40px', fontFamily: HEAD, fontWeight: 700, fontSize: 200, lineHeight: 1.06, color: '#fff', letterSpacing: 4 }}>NIGHT</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 220, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: '4px solid #f0c96a', padding: '8px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 48, letterSpacing: 9, color: '#f0c96a', background: 'rgba(0,0,0,0.6)' }}>CHRISTMAS · 1914</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 70, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTO · NO MAN'S LAND, CHRISTMAS 1914 · IWM Q 50719</div>
  </AbsoluteFill>
);
