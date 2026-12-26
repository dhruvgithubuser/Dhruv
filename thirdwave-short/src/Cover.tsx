import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: USS West Virginia burning (US Navy, PD) + Vice Adm. Nagumo's real portrait + "NO THIRD WAVE". */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0805' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/westvirginia.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '42% 50%', filter: 'grayscale(1) contrast(1.25) brightness(0.8)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 100% 40% at 50% 100%, rgba(255,110,30,0.55) 0, rgba(200,60,10,0.25) 45%, rgba(0,0,0,0) 100%)', mixBlendMode: 'screen' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,4,2,0.92) 0%, rgba(5,4,2,0.35) 28%, rgba(5,4,2,0) 45%, rgba(5,4,2,0.4) 75%, rgba(3,2,1,0.95) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: '0 12px 0 #000, 0 22px 50px rgba(0,0,0,0.9)' }}>NO THIRD</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: 'rgba(142,27,22,0.96)', border: `6px solid ${C.gold}`, padding: '0 44px', fontFamily: HEAD, fontWeight: 700, fontSize: 180, lineHeight: 1.05, letterSpacing: 4, color: '#fff' }}>WAVE</div>
    </div>
    <div style={{ position: 'absolute', left: 560, top: 720, width: 450, height: 580, padding: 14, background: '#efe6d2', transform: 'rotate(4deg)', boxShadow: '0 24px 50px rgba(0,0,0,0.8)' }}>
      <Img src={staticFile('assets/archival/nagumo.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', filter: 'grayscale(1) contrast(1.15)' }} />
    </div>
    <div style={{ position: 'absolute', left: 60, top: 1160, transform: 'rotate(-7deg)', border: `10px solid ${C.redHi}`, padding: '4px 26px', fontFamily: HEAD, fontWeight: 700, fontSize: 104, letterSpacing: 5, color: C.redHi, background: 'rgba(240,228,200,0.9)' }}>WHY STOP?</div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 42, letterSpacing: 7, color: C.gold, textShadow: '0 3px 10px #000' }}>PEARL HARBOR · 7 DEC 1941</div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTOS · U.S. NAVY · NAGUMO PORTRAIT, IJN</div>
  </AbsoluteFill>
);
