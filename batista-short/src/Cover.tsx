import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: Fulgencio Batista, 1938 (Harris & Ewing / Library of Congress, PD), with "GONE BY 3AM"
   (does not repeat the title "Cuba's Dictator Fled During a New Year's Party (1959)") and the date. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/b_1938.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '50% 22%', filter: 'grayscale(1) sepia(0.25) contrast(1.3) brightness(0.9)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 28%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.92) 78%)' }} />
    <div style={{ position: 'absolute', left: 50, top: 110, background: C.redHi, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 6, padding: '4px 18px' }}>NEW YEAR'S EVE · HAVANA</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 250, lineHeight: 0.9, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 16px 50px rgba(0,0,0,0.9)' }}>GONE</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: C.redHi, padding: '0 46px', fontFamily: HEAD, fontWeight: 700, fontSize: 150, lineHeight: 1.08, color: '#fff', letterSpacing: 6 }}>BY 3AM</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 210, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: '5px solid #f0c96a', padding: '10px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 52, letterSpacing: 8, color: '#f0c96a', background: 'rgba(0,0,0,0.6)' }}>1 JANUARY 1959</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>REAL PHOTO · FULGENCIO BATISTA, 1938 · HARRIS & EWING (PD)</div>
  </AbsoluteFill>
);
