import { useRef, useState, useCallback } from 'react'
import { MotionConfig } from 'motion/react'
import Intro from './intro/Intro.jsx'
import Site from './site/Site.jsx'

export default function App() {
  const [run, setRun] = useState(0)          // raised by "Replay the opening"
  const [playing, setPlaying] = useState(true)
  const heroRef = useRef(null)
  const done = useCallback(() => setPlaying(false), [])
  const replay = () => { window.scrollTo(0, 0); setRun(r => r + 1); setPlaying(true) }
  return (
    <MotionConfig reducedMotion="user">
      <Site heroRef={heroRef} playing={playing} onReplay={replay} />
      {playing && <Intro key={run} heroRef={heroRef} onDone={done} />}
    </MotionConfig>
  )
}
