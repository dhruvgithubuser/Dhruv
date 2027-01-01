import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useCurrentFrame, useVideoConfig } from 'remotion';
/** GSAP timeline, paused and seeked by frame, so export == preview. */
export type Style = 'mask' | 'track' | 'slam' | 'blur' | 'wipe' | 'plain';
export type TitleProps = { t0: number; t1: number; y: number; lines: { s: string; size: number; font?: string; color?: string; track?: number; style?: Style; at?: number; stroke?: string; bg?: string; italic?: boolean; lh?: number }[]; align?: 'left' | 'center' | 'right'; x?: number; shadow?: boolean; rot?: number };
export const Title: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, ref = useRef<HTMLDivElement>(null), tl = useRef<gsap.core.Timeline | null>(null);
  const on = t >= p.t0 - 0.05 && t <= p.t1 + 0.5;
  useLayoutEffect(() => {
    if (!on || !ref.current) { tl.current = null; return; }
    if (!tl.current) {
      const g = gsap.timeline({ paused: true });
      ref.current.querySelectorAll<HTMLElement>('[data-l]').forEach((el) => {
        const st = el.dataset.style as Style, at = +el.dataset.at!, tr = +el.dataset.track!, ch = el.querySelectorAll('[data-c]');
        if (st === 'mask') g.fromTo(ch, { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 0.55, stagger: 0.022, ease: 'expo.out' }, at);
        if (st === 'track') { g.fromTo(el, { letterSpacing: `${tr + 0.45}em`, opacity: 0 }, { letterSpacing: `${tr}em`, opacity: 1, duration: 1.1, ease: 'expo.out' }, at); g.fromTo(ch, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.03 }, at); }
        if (st === 'slam') { g.fromTo(el, { scale: 2.6, opacity: 0, filter: 'blur(18px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.26, ease: 'power4.in' }, at - 0.1); g.to(el, { scale: 1.07, duration: 2.4, ease: 'none' }, at + 0.16); }
        if (st === 'blur') g.fromTo(ch, { opacity: 0, filter: 'blur(14px)', x: 26 }, { opacity: 1, filter: 'blur(0px)', x: 0, duration: 0.6, stagger: 0.025, ease: 'power3.out' }, at);
        if (st === 'wipe') { g.fromTo(el, { clipPath: 'inset(-10% 100% -10% 0%)' }, { clipPath: 'inset(-10% 0% -10% 0%)', duration: 0.42, ease: 'expo.inOut' }, at); g.fromTo(ch, { x: -24 }, { x: 0, duration: 0.5, ease: 'expo.out' }, at + 0.1); }
        if (st === 'plain') g.fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, at);
      });
      const len = p.t1 - p.t0; g.to(ref.current, { opacity: 0, y: -26, filter: 'blur(8px)', duration: 0.32, ease: 'power2.in' }, len);
      g.set({}, {}, len + 0.6); tl.current = g;
    }
    tl.current.seek(Math.max(0, t - p.t0), false);
  });
  if (!on) return null;
  return (
    <div style={{ position: 'absolute', left: p.x ?? 80, right: 1080 - 1000, top: p.y, textAlign: p.align ?? 'left', transform: `rotate(${p.rot ?? 0}deg)` }}>
      <div ref={ref}>
        {p.lines.map((l, i) => (
          <div key={i} style={{ lineHeight: l.lh ?? 1.02, overflow: (l.style ?? 'mask') === 'mask' ? 'hidden' : 'visible', padding: '0.06em 0 0.06em' }}>
            <div data-l data-style={l.style ?? 'mask'} data-at={l.at ?? 0} data-track={l.track ?? 0} style={{ display: 'inline-block', whiteSpace: 'pre', fontFamily: l.font ?? 'Anton', fontSize: l.size, fontStyle: l.italic ? 'italic' : 'normal', fontWeight: l.font === 'Barlow' ? 700 : 400, color: l.color ?? '#f4f7fb', letterSpacing: `${l.track ?? 0}em`, WebkitTextStroke: l.stroke, background: l.bg, padding: l.bg ? '0.08em 0.28em' : 0, textShadow: p.shadow === false || l.bg ? 'none' : '0 4px 30px rgba(6,14,30,.55), 0 2px 5px rgba(6,14,30,.45)', transformOrigin: p.align === 'center' ? '50% 50%' : '0% 50%' }}>
              {[...l.s].map((c, k) => (<span key={k} data-c style={{ display: 'inline-block', whiteSpace: 'pre' }}>{c}</span>))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export const Counter: React.FC<{ v: number; size: number; color: string }> = ({ v, size, color }) => <span style={{ fontFamily: 'Anton', fontSize: size, color, fontVariantNumeric: 'tabular-nums' }}>{Math.round(v)}</span>;
