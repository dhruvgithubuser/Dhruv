import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* Cover B (A/B test): the same real truce photo (IWM Q 50719), warm candle-lit Christmas grade, falling snow and a
   row of candle glows along the bottom. Text does not repeat the title. */
const flakes = Array.from({ length: 90 }, (_, i) => {
  const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.233) * 1234.5) % 1;
  return { x: b * 1080, y: a * 1920, s: 3 + (i % 3) * 5, blur: i % 3 === 2 ? 2.5 : i % 3 === 1 ? 0.8 : 0 };
});
export const CoverB: React.FC = () => (
  <AbsoluteFill style={{ background: '#0b0705' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/t_iwm.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '45% 55%', transform: 'translateY(120px) scale(1.18)', filter: 'grayscale(1) sepia(0.75) contrast(1.25) brightness(0.92) saturate(1.3)' }} />
    {/* warm candle light from below + cold night above */}
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 40% at 50% 100%, rgba(255,150,50,0.55), rgba(255,120,40,0.12) 55%, rgba(0,0,0,0) 75%)', mixBlendMode: 'screen' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,12,22,0.95) 0%, rgba(8,12,22,0.55) 26%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.15) 70%, rgba(20,8,0,0.85) 100%)' }} />
    {/* candle row */}
    {Array.from({ length: 9 }, (_, i) => {
      const x = 70 + i * 117, y = 1690 + (i % 2) * 18;
      return (
        <React.Fragment key={i}>
          <div style={{ position: 'absolute', left: x - 70, top: y - 90, width: 140, height: 140, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,200,110,0.75), rgba(255,140,40,0.25) 40%, rgba(0,0,0,0) 70%)', mixBlendMode: 'screen' }} />
          <div style={{ position: 'absolute', left: x - 7, top: y - 26, width: 14, height: 30, borderRadius: '50% 50% 40% 40%', background: 'linear-gradient(180deg, #fff7d6, #ffb347)' }} />
          <div style={{ position: 'absolute', left: x - 13, top: y + 4, width: 26, height: 70, background: 'linear-gradient(90deg, #d9cbb0, #f4ead6 50%, #cbb999)', borderRadius: 3 }} />
        </React.Fragment>
      );
    })}
    {flakes.map((f, i) => <div key={i} style={{ position: 'absolute', left: f.x, top: f.y, width: f.s, height: f.s, borderRadius: '50%', background: '#f6f1e8', opacity: 0.6, filter: f.blur ? `blur(${f.blur}px)` : 'none' }} />)}
    <div style={{ position: 'absolute', left: 50, top: 120, background: C.redHi, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 6, padding: '4px 18px' }}>WAR LEGENDS #1</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 205, lineHeight: 0.95, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 14px 50px rgba(0,0,0,0.9)' }}>ENEMIES</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 128, lineHeight: 1.1, color: '#f0c96a', WebkitTextStroke: '5px #000', paintOrder: 'stroke fill', letterSpacing: 4 }}>SHOOK HANDS</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 300, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: C.redHi, padding: '6px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 46, letterSpacing: 8, color: '#fff' }}>CHRISTMAS · 1914</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 40, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: 'rgba(246,236,212,0.75)' }}>REAL PHOTO · NO MAN'S LAND, CHRISTMAS 1914 · IWM Q 50719</div>
  </AbsoluteFill>
);
