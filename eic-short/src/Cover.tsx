import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: Francis Hayman's c.1760 painting of Clive and Mir Jafar after Plassey (real, public domain) + "260,000 SOLDIERS". */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0805' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/clive_mirjafar.jpg')} style={{ position: 'absolute', left: 0, top: 380, width: 1080, height: 1540, objectFit: 'cover', objectPosition: '46% 50%', filter: 'saturate(0.9) contrast(1.12) brightness(0.9)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0px, black 200px)', maskImage: 'linear-gradient(180deg, transparent 0px, black 200px)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,4,2,0.9) 0%, rgba(5,4,2,0.25) 30%, rgba(5,4,2,0) 50%, rgba(5,4,2,0.55) 74%, rgba(3,2,1,0.97) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 210, lineHeight: 0.95, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: '0 12px 0 #000, 0 22px 50px rgba(0,0,0,0.9)' }}>260,000</div>
      <div style={{ display: 'inline-block', marginTop: 10, background: 'rgba(142,27,22,0.96)', border: `6px solid ${C.gold}`, padding: '4px 34px', fontFamily: HEAD, fontWeight: 700, fontSize: 110, letterSpacing: 4, color: '#fff' }}>SOLDIERS</div>
    </div>
    <div style={{ position: 'absolute', left: 560, top: 820, transform: 'rotate(-8deg)', border: `10px solid ${C.redHi}`, padding: '6px 26px', fontFamily: HEAD, fontWeight: 700, fontSize: 110, letterSpacing: 6, color: C.redHi, background: 'rgba(240,228,200,0.85)' }}>BRIBED</div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 7, color: C.gold, textShadow: '0 3px 10px #000' }}>EAST INDIA COMPANY · 1757</div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>PAINTING · FRANCIS HAYMAN, c.1760</div>
  </AbsoluteFill>
);
