import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { AnimatePresence, motion } from 'motion/react'
import { wedding } from '../wedding.config.js'
import { longDate, clock } from '../dates.js'
import { arch, lotus, vine } from '../shapes.js'
import { createCurtain } from './curtain.js'
import { createDust } from './particles.js'
import { PalaceFar, StageArch } from './Palace.jsx'
import { Tassel } from './Rope.jsx'
import Envelope from './Envelope.jsx'
import curtainUrl from '../art/curtain.webp'
import swagUrl from '../art/swag.webp'
import garland from '../art/garland.webp'
import cluster from '../art/cluster.webp'
import toran from '../art/toran.webp'

const view = () => ({ w: document.documentElement.clientWidth, h: window.innerHeight })
const Html = ({ html, ...p }) => <g {...p} dangerouslySetInnerHTML={{ __html: html }} />

export default function Intro({ heroRef, onDone }) {
  const root = useRef(null), envRef = useRef(null), api = useRef({})
  const [vp, setVp] = useState(view)
  const [scene, setScene] = useState('curtain') // curtain, envelope, opening, card, leaving

  useLayoutEffect(() => {
    const el = root.current, q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)]
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    let dead = false, master, idle
    document.documentElement.classList.add('locked')

    // ---- one clock drives cloth, dust and parallax ----
    const cloth = { p: 0, live: true }, par = { x: 0, y: 0, tx: 0, ty: 0, amt: 0 }
    const dust = createDust(q('.dust'), vp.w < 700 ? 24 : 46)
    let curtain = null
    const layers = [['.l-far', 12, 7], ['.l-arch', -9, -4], ['.l-flora', -24, -9], ['.env', -12, -7], ['.seal', -5, -3], ['.l-fore', -46, -16]]
      .map(([s, x, y]) => ({ n: q(s), x, y }))
    const tilt = q('.env-tilt')
    let slow = 0
    const tick = (t, dt) => {
      // a device that keeps missing frames gets a lighter cloth
      if (curtain && cloth.p > 0 && cloth.live && !document.hidden) { slow = dt > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow === 8) curtain.lighten() }
      if (curtain && cloth.live) curtain.draw(cloth.p, calm ? 0 : t)
      if (calm) return
      if (!fine && !par.sensor) { par.tx = Math.sin(t * .5) * .55; par.ty = Math.cos(t * .37) * .5 }   // slow automatic drift on touch screens
      par.x += (par.tx - par.x) * .05; par.y += (par.ty - par.y) * .05
      const x = par.x * par.amt, y = par.y * par.amt, small = vp.w < 700 ? .6 : 1
      for (const l of layers) l.n.style.translate = `${(x * l.x * small).toFixed(2)}px ${(y * l.y * small).toFixed(2)}px`
      tilt.style.rotate = 'none'
      tilt.style.transform = `translateY(${(Math.sin(t * .9) * 6 * par.amt).toFixed(2)}px) rotateX(${(-y * 4 + Math.sin(t * .6) * .8 * par.amt).toFixed(2)}deg) rotateY(${(x * 6.5).toFixed(2)}deg)`
      dust.draw(t, x, y)
    }
    const move = e => { par.tx = e.clientX / innerWidth * 2 - 1; par.ty = e.clientY / innerHeight * 2 - 1 }
    const orient = e => { if (e.gamma == null) return; par.sensor = true; par.tx = gsap.utils.clamp(-1, 1, e.gamma / 28); par.ty = gsap.utils.clamp(-1, 1, (e.beta - 45) / 28) }
    if (fine) addEventListener('pointermove', move)
    else if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', orient)

    const placeRopes = () => {
      const w = curtain.waist()
      qa('.tie').forEach(n => { n.style.width = `${w.w * 1.12 + 8}px`; n.style.top = `${w.y}px` })
    }
    const resize = () => {
      setVp(view()); dust.size()
      if (curtain) { curtain.size(); curtain.draw(cloth.p, 0, true); placeRopes() }
    }
    addEventListener('resize', resize)

    gsap.set('.env', { autoAlpha: 0 })
    gsap.set(['.titles', '.t-line', '.cta-wrap'], { autoAlpha: 0 })
    gsap.set('.card-low', { rotateX: -180, visibility: 'hidden' })
    gsap.set('.card-top', { z: 1 }); gsap.set('.card', { z: 2 }); gsap.set('.env-pocket', { z: 5 }); gsap.set('.env-flap', { z: 6 }); gsap.set('.seal', { xPercent: -50, yPercent: -50, z: 26 })
    gsap.set('.c-line', { autoAlpha: 0, y: 10 })
    gsap.set('.tie', { autoAlpha: 0 })

    // ---- scenes 1 to 4: house lights, curtain, stage, envelope ----
    const play = () => {
      if (dead) return
      placeRopes()
      master = gsap.timeline({ onComplete: () => setScene(s => s === 'curtain' ? 'envelope' : s) })
      if (calm) {
        cloth.p = 1
        master.set('.house', { opacity: 0 }).set(['.tie'], { autoAlpha: 1 }).set('.cord', { yPercent: -62 }).set('.seam', { opacity: 0 })
          .to(['.env', '.titles', '.t-line', '.cta-wrap'], { autoAlpha: 1, duration: .6 })
        return
      }
      master
        .to('.house', { opacity: .34, duration: 2, ease: 'sine.inOut' }, 0)
        .fromTo('.seam', { opacity: 0 }, { opacity: 1, duration: 1.8, ease: 'sine.in' }, .5)
        .fromTo('.camera', { scale: 1 }, { scale: 1.09, duration: 7.4, ease: 'sine.inOut' }, 0)
        .fromTo('.cord', { rotate: 0 }, { rotate: i => i ? -5 : 5, duration: .9, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 1.7)
        .to(cloth, { p: 1, duration: 4.3, ease: 'sine.inOut' }, 2)
        .to('.seam', { scaleX: 9, opacity: 0, duration: 1.9, ease: 'power1.in' }, 2.3)
        .to('.house', { opacity: 0, duration: 2.6, ease: 'sine.inOut' }, 2.5)
        .to('.cord', { yPercent: -62, duration: 3.2, ease: 'power2.inOut' }, 3.2)
        .fromTo('.world', { scale: 1.16 }, { scale: 1, duration: 5.4, ease: 'power2.out' }, 2)
        .to('.valance', { yPercent: vp.w < 700 ? -20 : -14, duration: 4, ease: 'sine.inOut' }, 2.4)
        .fromTo('.beam', { opacity: 0 }, { opacity: 1, duration: 2.6 }, 2.8)
        .to('.tie', { autoAlpha: 1, duration: .7 }, 5.4)
        .fromTo('.tie .tassel', { rotate: i => i ? 16 : -16 }, { rotate: 0, duration: 2.6, ease: 'elastic.out(1,.35)' }, 5.4)
        .fromTo('.env', { scale: .62, y: 90 }, { scale: 1, y: 0, duration: 2.3, ease: 'power3.out' }, 4.5)
        .to('.env', { autoAlpha: 1, duration: .8, ease: 'sine.out' }, 4.5)
        .to(par, { amt: 1, duration: 2.4, ease: 'sine.inOut' }, 4.9)
        .to('.titles', { autoAlpha: 1, duration: 1.2 }, 5.5)
        .fromTo('.t-line', { y: 16 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: .32, ease: 'power2.out' }, 5.7)
        .fromTo('.cta-wrap', { y: 14 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out' }, 7)
        .call(() => { cloth.live = false; curtain.draw(1, 0, true); setScene(s => s === 'curtain' ? 'envelope' : s) }, null, 7.1)
      idle = gsap.timeline({ repeat: -1, yoyo: true }).fromTo('.seal-glow', { opacity: .35, scale: .92 }, { opacity: .95, scale: 1.12, duration: 1.9, ease: 'sine.inOut' })
    }

    // ---- scene 5: seal, flap, card ----
    const open = () => {
      const { w, h } = view()
      setScene('opening')
      master?.progress(1); idle?.pause()
      const env = q('.env'), er = env.getBoundingClientRect(), ew = env.offsetWidth, eh = env.offsetHeight
      const centre = h / 2 - (er.top + er.height / 2)
      const ch = q('.card-top').offsetHeight, cw = q('.card-top').offsetWidth
      const fit = Math.min(1.2, h * .86 / (ch * 2), w * .94 / cw)
      const parts = ['.env-back', '.env-pocket', '.env-flap']
      if (calm) {
        return gsap.timeline({ onComplete: () => setScene('card') })
          .to(['.titles', '.env'], { autoAlpha: 0, duration: .4 })
          .set([...parts, '.seal', '.env-shadow'], { display: 'none' })
          .set('.env', { y: centre }).set('.card', { y: -ch * fit / 2, scale: fit, z: 60 }).set('.card-low', { rotateX: 0, visibility: 'visible' }).set('.c-line', { autoAlpha: 1, y: 0 }).set('.dim', { opacity: .6 })
          .to('.env', { autoAlpha: 1, duration: .5 })
      }
      const tl = gsap.timeline()
      tl.to(par, { amt: 0, duration: .8, ease: 'sine.out' }, 0)
        .to(['.t-line', '.cta-wrap'], { autoAlpha: 0, y: i => i < 2 ? -14 : 14, duration: .6, stagger: .04 }, 0)
        .to('.titles', { autoAlpha: 0, duration: .7 }, .1)
        .to(env, { y: centre + eh * .16, duration: 1.3, ease: 'power2.inOut' }, .1)
        // the seal is pressed, cracks, then its halves come away
        .to('.seal', { scale: .92, duration: .22, ease: 'power2.out' }, .55)
        .to('.seal-glow', { opacity: 1, scale: 1.5, duration: .3 }, .6)
        .to('.seal', { scale: 1.05, duration: .16, ease: 'power3.out' }, .8)
        .fromTo('.seal-crack path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .34, ease: 'power2.in' }, .82)
        .to('.seal', { x: 2.5, duration: .045, repeat: 7, yoyo: true, ease: 'none' }, .86)
        .to('.seal-glow', { opacity: 0, scale: 2.2, duration: .7 }, 1.15)
        .set('.seal-crack', { opacity: 0 }, 1.2)
        .to('.seal-half.a', { x: -13, rotate: -9, duration: .34, ease: 'power3.out' }, 1.2)
        .to('.seal-half.b', { x: 13, rotate: 8, duration: .34, ease: 'power3.out' }, 1.2)
        .to('.seal-half.a', { y: h * .75, x: -70, rotate: -85, duration: .95, ease: 'power2.in' }, 1.5)
        .to('.seal-half.b', { y: h * .75, x: 62, rotate: 104, duration: .95, ease: 'power2.in' }, 1.58)
        // the flap lifts towards the guest and folds over
        .to('.env-flap', { rotateX: 180, duration: 1.45, ease: 'power2.inOut' }, 1.85)
        .to('.env-flap', { z: .5, duration: .3, ease: 'none' }, 2.95)
        .to('.flap-shadow', { opacity: 0, duration: .8 }, 1.95)
        // the card slides up out of the pocket, then the envelope drops away
        .to('.card', { y: -eh * .56, duration: 1.35, ease: 'power2.inOut' }, 3.1)
        .to('.dim', { opacity: .62, duration: 1.6 }, 3.9)
        .to(parts, { y: h * 1.05, duration: 1.35, ease: 'power2.in' }, 4.15)
        .to('.env-shadow', { opacity: 0, duration: .5 }, 4.1)
        .to('.card', { y: -ch * fit / 2 - eh * .16, z: 60, scale: fit * .96, duration: 1.5, ease: 'power2.inOut' }, 4.55)
        .set('.card-low', { visibility: 'visible' }, 5.3)
        .to('.card-low', { rotateX: 0, duration: 1.25, ease: 'power2.out' }, 5.35)
        .fromTo('.card-low .fold', { opacity: .75 }, { opacity: 0, duration: 1.2, ease: 'power1.out' }, 5.4)
        .to('.c-line', { autoAlpha: 1, y: 0, duration: .85, stagger: .16, ease: 'power2.out' }, 5.5)
        .call(() => { setScene('card'); q('.enter')?.focus({ preventScroll: true }) }, null, 7)
      master = tl
    }

    // ---- scene 6: the card's arch grows into the couple's photograph ----
    const leave = (skip) => {
      if (api.current.left) return
      api.current.left = true
      const { w, h } = view(), hero = heroRef.current
      const hq = s => [...hero.querySelectorAll(s)]
      setScene('leaving')
      master?.pause(); idle?.kill()
      const lines = hq('.h-line'), shot = hq('.shot'), gold = hq('.gold')
      const finish = () => {
        hero.style.clipPath = ''; hero.classList.remove('front')
        gsap.set([...lines, ...shot, ...gold], { clearProps: 'all' })
        onDone()
        hero.querySelector('h1')?.focus({ preventScroll: true })
      }
      hero.classList.add('front')
      if (calm) { hero.style.clipPath = 'none'; gsap.fromTo(hero, { opacity: 0 }, { opacity: 1, duration: .5, clearProps: 'opacity', onComplete: finish }); return }
      const cardBox = !skip && q('.card').getBoundingClientRect()
      const w0 = cardBox ? cardBox.width * .62 : w * .12, s = { k: 0 }
      const ring = q('.ring path'), ring2 = q('.ring path + path')
      const shape = () => {
        // from a small arch in the middle of the card to one far larger than the screen
        const a = Math.min(1, s.k / .4), b = Math.max(0, (s.k - .4) / .6)
        const e = 1 - (1 - a) ** 3, f = b * b * (3 - 2 * b)
        const aw = Math.max(2, w0 * e + (Math.max(w, h) * 2.9 - w0) * f), ah = Math.max(2, w0 * 1.32 * e + (Math.max(w, h) * 3.6 - w0 * 1.32) * f)
        const d = arch(w / 2, h / 2 - ah * (.5 + .06 * f), aw, ah, 5)
        hero.style.clipPath = `path("${d}")`
        ring.setAttribute('d', d); ring2.setAttribute('d', d)
      }
      shape()
      const T = skip ? .62 : 1
      gsap.timeline({ onComplete: finish }).timeScale(1 / T)
        .set('.ring', { opacity: 1 }, 0)
        .to(s, { k: .4, duration: 1.15, ease: 'none', onUpdate: shape }, 0)
        .to(s, { k: 1, duration: 1.7, ease: 'power1.in', onUpdate: shape }, 1.25)
        .to('.present', { scale: 1.25, duration: 2.9, ease: 'power1.in' }, 0)
        .fromTo(shot, { scale: 1.42 }, { scale: 1, duration: 4.6, ease: 'power2.out' }, 0)
        .fromTo(gold, { opacity: 1 }, { opacity: 0, duration: 3.6, ease: 'sine.inOut' }, .5)
        .fromTo(lines, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: .18, ease: 'power3.out' }, 2.5)
        .to('.ring', { opacity: 0, duration: .5 }, 2.6)
    }
    api.current = { open, leave }
    if (import.meta.env.MODE === 'inspect') window.__tl = () => master // frame-by-frame checks only

    const img = new Image(); img.src = curtainUrl
    const ready = Promise.all([img.decode(), ...qa('img').map(i => i.decode().catch(() => { }))])
    const wait = new Promise(r => setTimeout(r, 6000))
    img.decode().then(() => { if (dead) return; curtain = createCurtain(q('.cloth'), img); curtain.draw(0, 0); el.classList.add('ready') })
      .then(() => Promise.race([Promise.all([ready, document.fonts.ready]), wait])).then(play)
      .catch(() => { cloth.p = 1; q('.cloth').style.display = 'none'; el.classList.add('ready'); if (!dead) { curtain = { draw() { }, size() { }, lighten() { }, waist: () => ({ w: 0, y: -400 }) }; play() } })

    gsap.ticker.add(tick)
    const key = e => e.key === 'Escape' && leave(true)
    addEventListener('keydown', key)
    return () => {
      dead = true; gsap.ticker.remove(tick); master?.kill(); idle?.kill();
      removeEventListener('pointermove', move); removeEventListener('deviceorientation', orient)
      removeEventListener('resize', resize); removeEventListener('keydown', key)
      document.documentElement.classList.remove('locked')
    }
  }, [])

  const swags = vp.w < 700 ? 3 : Math.max(3, Math.round(vp.w / 330) | 1), sw = vp.w * 1.06 / swags
  const card = (
    <div className="card">
      <div className="card-face card-top">
        <i className="paper" />
        <svg className="card-line" viewBox="0 0 540 372" aria-hidden="true"><g fill="none" stroke="#b07a2a"><path d="M14 372V14H526V372" strokeWidth="2.4" /><path d="M22 372V22H518V372" strokeWidth="1" /><Html className="vine" transform="translate(26 26) scale(.72)" html={vine} strokeWidth="1.8" /><Html className="vine" transform="translate(514 26) scale(-.72 .72)" html={vine} strokeWidth="1.8" /></g></svg>
        <p className="deva" lang="sa">॥ श्री गणेशाय नमः ॥</p>
        <svg className="mini" viewBox="-50 -44 100 50" aria-hidden="true"><Html html={lotus(40)} /></svg>
        <p>Together with their families</p>
        <h2>{wedding.bride} <span>&</span> {wedding.groom}</h2>
        <p>invite you to celebrate their marriage</p>
      </div>
      <div className="card-face card-low">
        <i className="paper" />
        <svg className="card-line" viewBox="0 0 540 372" aria-hidden="true"><g fill="none" stroke="#b07a2a"><path d="M14 0V358H526V0" strokeWidth="2.4" /><path d="M22 0V350H518V0" strokeWidth="1" /><Html className="vine" transform="translate(26 346) scale(.72 -.72)" html={vine} strokeWidth="1.8" /><Html className="vine" transform="translate(514 346) scale(-.72 -.72)" html={vine} strokeWidth="1.8" /></g></svg>
        <p className="c-line big">{longDate(wedding.date)}</p>
        <p className="c-line">at {clock(wedding.date)}</p>
        <p className="c-line">{wedding.venue.name},{' '}<br />{wedding.venue.address}</p>
        <div className="c-line"><button className="gold-btn enter" tabIndex={scene === 'card' ? 0 : -1} onClick={() => api.current.leave(false)}>Enter the celebration</button></div>
        <i className="fold" />
      </div>
    </div>
  )

  return (
    <div className="intro" ref={root} role="dialog" aria-modal="true" aria-label="Wedding invitation opening">
      <div className="camera">
        <div className="world">
          <div className="layer l-far"><PalaceFar /></div>
          <canvas className="fill dust" aria-hidden="true" />
          <div className="layer l-arch"><StageArch w={vp.w} h={vp.h} /></div>
          <div className="layer l-flora" aria-hidden="true">
            <img className="toran" src={toran} alt="" />
            <img className="gar left" src={garland} alt="" /><img className="gar right" src={garland} alt="" />
          </div>
          <div className="fill beam" />
          <div className="layer l-fore" aria-hidden="true"><img className="clu left" src={cluster} alt="" /><img className="clu right" src={cluster} alt="" /></div>
        </div>
        <canvas className="fill cloth" aria-hidden="true" />
        {['left', 'right'].map(s => <div key={s} className={`tie ${s}`} aria-hidden="true">
          <svg viewBox="0 0 100 26" preserveAspectRatio="none"><path d="M0 4Q60 26 100 12" stroke="#5a310a" strokeWidth="11" fill="none" /><path d="M0 3Q60 25 100 11" stroke="#efc66c" strokeWidth="8" strokeDasharray="4 2" fill="none" /></svg>
          <Tassel className="tassel" cord={34} />
        </div>)}
        <div className="valance" style={{ '--sw': `${sw}px` }} aria-hidden="true">
          {Array.from({ length: swags }, (_, i) => <img key={i} src={swagUrl} alt="" />)}
          {Array.from({ length: swags - 1 }, (_, i) => <Tassel key={i} className="vt" cord={26} style={{ left: `${(i + 1) * sw}px` }} />)}
          <i className="cornice" />
        </div>
        <Tassel className="cord one" cord={330} /><Tassel className="cord two" cord={270} />
        <div className="seam" />
      </div>
      <div className="fill house" /><div className="fill dim" />

      <div className="present">
        <div className="titles">
          <p className="t-line lead">A Royal Celebration Awaits</p>
          <h1 className="t-line names">{wedding.bride} <span>&</span> {wedding.groom}</h1>
        </div>
        <Envelope ref={envRef} card={card} />
        <div className="titles">
          <p className="t-line lead">You Are Cordially Invited</p>
          <div className="cta-wrap"><button className="gold-btn" disabled={scene !== 'envelope'} onClick={() => api.current.open()}>Open your invitation</button></div>
        </div>
      </div>

      <svg className="fill ring" aria-hidden="true"><path fill="none" stroke="#7a4a12" strokeWidth="13" /><path fill="none" stroke="#f7d98f" strokeWidth="6" /></svg>
      <AnimatePresence>
        {scene !== 'leaving' && <motion.button className="skip" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: scene === 'curtain' ? .6 : 0, duration: .5 }} onClick={() => api.current.leave(true)}>Skip intro</motion.button>}
      </AnimatePresence>
    </div>
  )
}
