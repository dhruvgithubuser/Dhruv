import { forwardRef } from 'react'
import { wedding } from '../wedding.config.js'
import { vine, lotus, rosette } from '../shapes.js'
import seal from '../art/seal.webp'

// Drawn in a 580 x 400 box. All parts share one gold foil gradient.
const FLAP = 'M4 0H576C576 8 573 14 566 20L322 232Q290 260 258 232L14 20C7 14 4 8 4 0Z'
const POCKET = 'M0 10Q0 4 6 8L252 214Q290 244 328 214L574 8Q580 4 580 10V386Q580 400 566 400H14Q0 400 0 386Z'
const Foil = ({ id }) => <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff2c8" /><stop offset=".3" stopColor="#c8953f" /><stop offset=".55" stopColor="#f7dc9c" /><stop offset="1" stopColor="#96621f" /></linearGradient>
const Html = ({ html, ...p }) => <g {...p} dangerouslySetInnerHTML={{ __html: html }} />
const initials = [wedding.bride[0], wedding.groom[0]]
export const crack = 'M52 0L46 14L55 27L44 41L54 55L46 70L53 84L49 100'
const half = s => `polygon(${s < 0 ? '0 0,' : '100% 0,'}52% 0,46% 14%,55% 27%,44% 41%,54% 55%,46% 70%,53% 84%,49% 100%,${s < 0 ? '0 100%' : '100% 100%'})`

const Envelope = forwardRef(function Envelope({ card }, ref) {
  return (
    <div className="env" ref={ref}>
      <div className="env-shadow" />
      <div className="env-tilt">
        <div className="env-part env-back">
          <svg viewBox="0 0 580 400" aria-hidden="true"><rect width="580" height="400" rx="14" fill="#3a0610" /><rect x="6" y="6" width="568" height="388" rx="10" fill="#26030a" /></svg>
        </div>
        {card}
        <div className="env-part env-pocket">
          <svg viewBox="0 0 580 400" aria-hidden="true">
            <defs>
              <Foil id="f1" />
              <linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#5d0a1a" /><stop offset="1" stopColor="#8f1a2e" /></linearGradient>
              <linearGradient id="pkl" x1="0" x2="1"><stop stopColor="#8a182b" /><stop offset="1" stopColor="#5e0b1b" /></linearGradient>
              <linearGradient id="pkr" x1="1" x2="0"><stop stopColor="#771325" /><stop offset="1" stopColor="#4f0816" /></linearGradient>
              <clipPath id="pc"><path d={POCKET} /></clipPath>
            </defs>
            <path d={POCKET} fill="url(#pk)" />
            <g clipPath="url(#pc)">
              <path d="M0 0L262 222L0 400Z" fill="url(#pkl)" /><path d="M580 0L318 222L580 400Z" fill="url(#pkr)" />
              <path d="M-4 404L254 186Q290 158 326 186L584 404Z" fill="#1c0207" opacity=".38" transform="translate(0 -5)" />
              <path d="M-4 404L254 190Q290 162 326 190L584 404Z" fill="url(#pk)" />
              <path d="M-4 404L254 190Q290 162 326 190L584 404" fill="none" stroke="url(#f1)" strokeWidth="2.4" />
              <path className="flap-shadow" d={FLAP} fill="#160106" opacity=".5" transform="translate(0 9)" />
              <g fill="none" stroke="url(#f1)" strokeWidth="1.8" strokeLinecap="round">
                {[['translate(16 384) scale(1 -1)'], ['translate(564 384) scale(-1 -1)']].map(([t]) => <Html key={t} transform={t} className="vine" html={vine} />)}
              </g>
              <g transform="translate(290 372)" fill="url(#f1)"><Html html={lotus(46)} /><path d="M-92 0H92" stroke="url(#f1)" strokeWidth="1.6" /></g>
            </g>
            <path d={POCKET} fill="none" stroke="url(#f1)" strokeWidth="2.4" />
            <path d="M9 24V380Q9 391 20 391H560Q571 391 571 380V24" fill="none" stroke="url(#f1)" strokeWidth="1.2" />
          </svg>
          <i className="paper" />
        </div>
        <div className="env-part env-flap">
          <div className="face front">
            <svg viewBox="0 0 580 400" aria-hidden="true">
              <defs><Foil id="f2" /><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a32238" /><stop offset=".65" stopColor="#7a1023" /></linearGradient></defs>
              <path d={FLAP} fill="url(#fl)" />
              <path d={FLAP} fill="none" stroke="url(#f2)" strokeWidth="3" />
              <path d={FLAP} fill="none" stroke="url(#f2)" strokeWidth="1.3" transform="translate(29 5) scale(.9)" />
              <g fill="url(#f2)" transform="translate(290 84)"><Html html={rosette(16, 40, 5)} /><circle r="19" fill="#8a162b" /><Html html={rosette(8, 17, 4)} /></g>
              <g fill="none" stroke="url(#f2)" strokeWidth="1.6">{[-1, 1].map(s => <Html key={s} className="vine" transform={`translate(${290 + s * 196} 16) scale(${s * -.62} .62) rotate(-4)`} html={vine} />)}</g>
            </svg>
          </div>
          <div className="face back">
            <svg viewBox="0 0 580 400" aria-hidden="true">
              <defs><Foil id="f3" />
                <pattern id="brocade" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#c9912f" /><g fill="#7a1023" transform="translate(22 22)"><Html html={rosette(8, 15, 3.4)} /></g><g fill="#f6dc9b"><circle cx="22" cy="22" r="3" /><circle r="4" /><circle cx="44" r="4" /><circle cy="44" r="4" /><circle cx="44" cy="44" r="4" /></g></pattern>
              </defs>
              <path d={FLAP} fill="#6d0d1f" /><path d={FLAP} fill="url(#brocade)" transform="translate(23 0) scale(.92)" />
              <path d={FLAP} fill="none" stroke="url(#f3)" strokeWidth="3" />
            </svg>
          </div>
        </div>
        <div className="seal">
          <i className="seal-glow" />
          {[-1, 1].map(s => (
            <div key={s} className={`seal-half ${s < 0 ? 'a' : 'b'}`} style={{ clipPath: half(s), backgroundImage: `url(${seal})` }}>
              <span className="mono" aria-hidden="true">{initials[0]}<b>&</b>{initials[1]}</span>
            </div>
          ))}
          <svg className="seal-crack" viewBox="0 0 100 100" aria-hidden="true"><path d={crack} pathLength="1" fill="none" stroke="#3a1a04" strokeWidth="1.6" /></svg>
        </div>
      </div>
    </div>
  )
})
export default Envelope
