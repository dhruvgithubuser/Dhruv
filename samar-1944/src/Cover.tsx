import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 16:9 thumbnail: the real photo of Yamato on trials, 1941 (IJN, public domain),
   "OUTGUNNED" (does not repeat the title "13 Small Ships vs Yamato: The Battle off Samar (1944)") and a "13 vs 23" badge. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/doc/y_trials.jpg')} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'cover', objectPosition: '60% 50%', transform: 'scale(1.22) translateX(300px) translateY(60px)', transformOrigin: '65% 50%', filter: 'grayscale(1) contrast(1.45) brightness(0.95)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 72% 55%, rgba(255,110,40,0.28), rgba(0,0,0,0) 45%)', mixBlendMode: 'screen' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.6) 36%, rgba(0,0,0,0) 60%)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 30%)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,12,6,0.7) 0%, rgba(0,0,0,0) 55%)' }} />
    <div style={{ position: 'absolute', left: 80, top: 230 }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.95, color: '#fff', letterSpacing: 4, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 18px 50px rgba(0,0,0,0.9)' }}>OUTGUNNED</div>
      <div style={{ marginTop: 30, display: 'inline-flex', alignItems: 'center', gap: 22, background: C.redHi, padding: '10px 34px 14px', boxShadow: '0 16px 40px rgba(0,0,0,0.7)' }}>
        <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 110, color: '#fff', lineHeight: 1 }}>13</span>
        <span style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 56, color: '#ffe1c4' }}>vs</span>
        <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 110, color: '#fff', lineHeight: 1 }}>23</span>
      </div>
    </div>
    <div style={{ position: 'absolute', right: 70, top: 60, border: '4px solid #f0c96a', padding: '8px 24px', fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: '#f0c96a', background: 'rgba(0,0,0,0.55)' }}>OCTOBER 1944</div>
    <div style={{ position: 'absolute', left: 40, bottom: 30, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.65)' }}>REAL PHOTO · YAMATO ON TRIALS, 1941 · IJN / PUBLIC DOMAIN</div>
  </AbsoluteFill>
);
