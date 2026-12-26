import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, motion } from 'motion/react'
import { wedding } from '../wedding.config.js'
import { longDate, clock, shortDay } from '../dates.js'
import { arch, lotus, rosette } from '../shapes.js'
import CoupleArt from './CoupleArt.jsx'
import toran from '../art/toran.webp'
import cluster from '../art/cluster.webp'
import garland from '../art/garland.webp'
gsap.registerPlugin(ScrollTrigger)

const asset = p => import.meta.env.BASE_URL + p
const Html = ({ html, ...p }) => <g {...p} dangerouslySetInnerHTML={{ __html: html }} />
const { bride, groom, photos, venue } = wedding

function Countdown() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i) }, [])
  const s = Math.floor((new Date(wedding.date) - now) / 1000)
  if (s <= 0) return <p className="count-done">The celebrations have begun</p>
  const parts = [[Math.floor(s / 86400), 'days'], [Math.floor(s / 3600) % 24, 'hours'], [Math.floor(s / 60) % 60, 'minutes'], [s % 60, 'seconds']]
  return <dl className="count" aria-label={`${parts[0][0]} days until the wedding`}>{parts.map(([n, l]) => <div key={l}><dd>{n}</dd><dt>{l}</dt></div>)}</dl>
}

// One small emblem for each function
const emblem = {
  mehendi: <g><path d="M-20 34C-26 10 -30 -4 -26 -8C-21 -11 -17 0 -14 6L-16 -30C-15 -37 -7 -37 -6 -30L-4 -2L-2 -38C-1 -45 7 -45 7 -38L7 -2L12 -31C14 -38 21 -36 20 -29L17 4L25 -12C29 -18 35 -13 32 -7C26 8 24 22 16 34Z" /><g className="ink"><g transform="translate(2 14) scale(.62)"><Html html={rosette(8, 15, 3.6)} /></g><circle cx="-10" cy="-20" r="2" /><circle cx="2.500" cy="-28" r="2" /><circle cx="14" cy="-20" r="2" /></g></g>,
  haldi: <g><path d="M-38 -6H38C38 22 20 34 0 34S-38 22 -38 -6Z" /><path d="M-30 -10C-24 -26 -10 -20 -4 -30C6 -22 22 -26 30 -10Z" opacity=".75" /><path className="ink" d="M-31 4H31V9H-31Z" /></g>,
  sangeet: <g><path d="M-36 -20C-20 -30 20 -30 36 -20L30 0L36 20C20 30 -20 30 -36 20L-30 0Z" /><path d="M-36 -20L-12 24M-12 -26L12 26M12 -26L36 20M36 -20L12 26M12 -26L-12 26M-12 -26L-36 20" className="line" /></g>,
  vivah: <g><path d="M0 -40C6 -24 22 -14 22 4C22 18 12 26 0 26S-22 18 -22 4C-22 -8 -12 -12 -8 -24C-4 -18 -2 -14 0 -40Z" /><path className="ink" d="M0 -6C4 2 10 6 10 13C10 20 5 23 0 23S-10 20 -10 13C-10 6 -3 4 0 -6Z" /><path d="M-36 28H36L30 40H-30Z" /></g>,
  reception: <g><Html html={lotus(44)} transform="translate(0 16)" /><path d="M-34 24H34V29H-34Z" /></g>,
}

function Functions() {
  return (
    <ol className="fns">
      {wedding.functions.map(f => (
        <motion.li key={f.key} className={'fn ' + f.key} whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
          <svg className="fn-arch" viewBox="0 0 220 150" preserveAspectRatio="none" aria-hidden="true"><path d={arch(110, 3, 214, 160, 4)} /></svg>
          <svg className="emblem" viewBox="-48 -48 96 96" aria-hidden="true">{emblem[f.key]}</svg>
          <h3>{f.name}</h3>
          <p className="when">{shortDay(f.day)}<br />{f.time}</p>
          <p>{f.place}</p>
          <p className="wear">{f.wear}</p>
        </motion.li>
      ))}
    </ol>
  )
}

function Rsvp() {
  const [sent, setSent] = useState(null)
  const [coming, setComing] = useState('yes')
  const submit = e => {
    e.preventDefault()
    const d = new FormData(e.currentTarget), n = d.get('name').trim(), g = d.get('guests')
    const text = coming === 'yes'
      ? `Namaste! ${n} will be joining ${bride} & ${groom}'s wedding, party of ${g}.`
      : `Namaste! ${n} is sorry to miss ${bride} & ${groom}'s wedding, and sends love and blessings.`
    setSent({ text, url: wedding.whatsapp && `https://wa.me/${wedding.whatsapp}?text=${encodeURIComponent(text)}` })
  }
  return (
    <div className="rsvp-box">
      <AnimatePresence mode="wait" initial={false}>
        {!sent ? (
          <motion.form key="form" onSubmit={submit} exit={{ opacity: 0, y: -12 }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <label htmlFor="name">Your name<input id="name" name="name" required autoComplete="name" /></label>
            <fieldset><legend>Will you be there?</legend>
              {[['yes', 'With joy'], ['no', 'Sadly, no']].map(([v, l]) => <label key={v} className={coming === v ? 'on' : ''}><input id={'coming-' + v} type="radio" name="coming" value={v} checked={coming === v} onChange={() => setComing(v)} />{l}</label>)}
            </fieldset>
            <AnimatePresence initial={false}>
              {coming === 'yes' && <motion.label key="g" htmlFor="guests" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>Guests in your party<select id="guests" name="guests" defaultValue="2">{[1, 2, 3, 4, 5, 6].map(n => <option key={n}>{n}</option>)}</select></motion.label>}
            </AnimatePresence>
            <button className="gold-btn">Prepare my reply</button>
          </motion.form>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
            <p className="reply">{sent.text}</p>
            {sent.url ? <a className="gold-btn" href={sent.url} target="_blank" rel="noreferrer">Send on WhatsApp</a>
              : <p>Not sent. Once the family adds its WhatsApp number, this step opens the message ready to send.</p>}
            <button className="plain" onClick={() => setSent(null)}>Change my reply</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Site({ heroRef, playing, onReplay }) {
  const root = useRef(null)
  useLayoutEffect(() => {
    if (playing) return
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('.shot', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.hero-copy', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.utils.toArray('.drift').forEach((n, i) => gsap.fromTo(n, { yPercent: i % 2 ? 9 : -9 }, { yPercent: i % 2 ? -9 : 9, ease: 'none', scrollTrigger: { trigger: n.parentNode, start: 'top bottom', end: 'bottom top', scrub: .6 } }))
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [playing])

  return (
    <div className="site" ref={root} inert={playing}>
      <header className="hero" ref={heroRef} id="top">
        <div className="shot">
          {photos.hero ? <img className="photo" src={asset(photos.hero)} alt={`${bride} and ${groom}`} style={{ objectPosition: photos.heroFocus }} /> : <CoupleArt />}
        </div>
        <div className="fill scrim" /><div className="fill gold" />
        <nav className="h-line" aria-label="Sections"><a href="#functions">Functions</a><a href="#venue">Venue</a><a href="#rsvp">RSVP</a></nav>
        <div className="hero-copy">
          <h1 tabIndex={-1}><span className="h-line">{bride}</span><span className="h-line amp">&</span><span className="h-line">{groom}</span></h1>
          <p className="h-line">{longDate(wedding.date)}</p>
          <p className="h-line">{venue.address.split(',').slice(-2).join(',').trim()}</p>
        </div>
      </header>

      <main>
        <section className="blessing">
          <img className="band-toran" src={toran} alt="" />
          <img className="drift side l" src={garland} alt="" /><img className="drift side r" src={garland} alt="" />
          <div className="inner">
            <p className="deva" lang="sa">॥ श्री गणेशाय नमः ॥</p>
            <h2>With the blessings of our elders</h2>
            <div className="families">
              <p><b>{bride}</b>daughter of<br />{wedding.brideParents}</p>
              <svg viewBox="-50 -46 100 52" aria-hidden="true"><Html html={lotus(42)} /></svg>
              <p><b>{groom}</b>son of<br />{wedding.groomParents}</p>
            </div>
            <p className="ask">Your presence will make our joy complete.</p>
            <Countdown />
          </div>
        </section>

        <section className="functions" id="functions">
          <h2>The celebrations</h2>
          <Functions />
        </section>

        {photos.gallery.length > 0 && <section className="gallery" id="gallery"><h2>The two of us</h2><div>{photos.gallery.map(p => <img key={p.src} src={asset(p.src)} alt={p.alt} loading="lazy" />)}</div></section>}

        <section className="venue" id="venue">
          <div className="inner">
            <h2>{venue.name}</h2>
            <p>{venue.address}</p>
            <p>The ceremony begins at {clock(wedding.date)} on {longDate(wedding.date)}.</p>
            <a className="gold-btn" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.mapsQuery)}`}>Get directions</a>
          </div>
        </section>

        <section className="rsvp" id="rsvp">
          <img className="drift clus" src={cluster} alt="" />
          <div className="inner">
            <div><h2>Will you join us?</h2><p>Please reply by {shortDay(wedding.rsvpBy)}, so that there is a place set for you.</p></div>
            <Rsvp />
          </div>
        </section>
      </main>

      <footer>
        <svg viewBox="-30 -30 60 60" aria-hidden="true"><Html html={rosette(16, 28, 4)} /></svg>
        <p className="names">{bride} <span>&</span> {groom}</p>
        {wedding.sample && <p className="note">Names, dates and venue are sample details.</p>}
        <button className="plain" onClick={onReplay}>Replay the opening</button>
      </footer>
    </div>
  )
}
