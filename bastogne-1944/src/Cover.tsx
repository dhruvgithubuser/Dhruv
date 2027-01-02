import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts, Parchment } from './kit';
import { tear } from './ink';
import { C, HEAD, TYPE } from './theme';

/** YouTube thumbnail (1920x1080, exported at 1280x720): "NUTS!" typed on the reply sheet beside the real "First in Bastogne" Sherman photo (U.S. Army, public domain). */
export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Fonts />
    <Parchment />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(0,0,0,0) 40%, rgba(20,12,4,0.5) 100%)' }} />
    <div style={{ position: 'absolute', left: 820, top: 90, width: 1060, height: 840, transform: 'rotate(2deg)', filter: 'drop-shadow(0 26px 30px rgba(20,12,4,0.6))' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(1060, 840, 3, 14, 30) }}>
        <div style={{ position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, overflow: 'hidden', clipPath: tear(1016, 796, 9, 8, 34) }}>
          <Img src={staticFile('assets/archival/cobraking.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 45%', filter: 'grayscale(1) sepia(0.2) contrast(1.3) brightness(0.95)' }} />
        </div>
      </div>
    </div>
    <div style={{ position: 'absolute', left: 70, top: 80, transform: 'rotate(-3deg)' }}>
      <div style={{ background: C.red, clipPath: tear(560, 104, 4, 8, 24), width: 560, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 66, letterSpacing: 6, color: '#f6ecd4' }}>SURRENDER?</div>
    </div>
    <div style={{ position: 'absolute', left: 40, top: 250, width: 880, height: 560, background: 'linear-gradient(170deg,#f6efdc,#e2d3ae)', transform: 'rotate(-3deg)', boxShadow: '0 30px 50px rgba(20,12,4,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 260, letterSpacing: 10, color: C.red }}>NUTS!</div>
    </div>
    <div style={{ position: 'absolute', right: 70, bottom: 60, fontFamily: HEAD, fontWeight: 700, fontSize: 70, color: '#efe6d2', background: C.ink, padding: '4px 24px', transform: 'rotate(-1deg)' }}>BASTOGNE 1944</div>
  </AbsoluteFill>
);
