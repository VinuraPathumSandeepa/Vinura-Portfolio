import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import './CinematicPreloader.css'

const counterDuration = 1650
const welcomeEnd = 2600
const failSafe = 5000

function portraitIsSettled() {
  const image = document.querySelector<HTMLImageElement>('.hero-track--identity .portrait-frame img')
  return Boolean((image?.complete && image.naturalWidth > 0) || document.querySelector('.portrait-image-fallback'))
}

export function CinematicPreloader({ visible, onComplete }: { visible: boolean; onComplete: () => void }) {
  const reduceMotion = useReducedMotion()
  const [progress, setProgress] = useState(0)
  const [welcome, setWelcome] = useState(false)
  const completed = useRef(false)

  useEffect(() => {
    if (!visible || completed.current) return
    if (reduceMotion) {
      const frame = requestAnimationFrame(() => {
        if (completed.current) return
        completed.current = true
        onComplete()
      })
      return () => cancelAnimationFrame(frame)
    }

    let active = true
    let frame = 0
    const started = performance.now()
    const tick = (now: number) => {
      if (!active) return
      const elapsed = Math.max(0, now - started)
      setProgress(Math.min(100, Math.floor(elapsed / counterDuration * 100)))
      if (elapsed >= counterDuration) setWelcome(true)
      if ((elapsed >= welcomeEnd && portraitIsSettled()) || elapsed >= failSafe) {
        completed.current = true
        onComplete()
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => { active = false; cancelAnimationFrame(frame) }
  }, [visible, reduceMotion, onComplete])

  const status = progress < 25 ? 'Initializing' : progress < 55 ? 'Preparing Interface' : progress < 95 ? 'Preparing Experience' : 'Ready'

  const skipIntro = () => {
    if (completed.current) return
    completed.current = true
    onComplete()
    requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>('.hero-actions a')?.focus())
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="cinematic-preloader" initial={false} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}>
          <div className="cinematic-preloader__atmosphere" aria-hidden="true" />
          <div className="cinematic-preloader__grid" aria-hidden="true" />
          <div className="cinematic-preloader__center">
            <motion.span className="cinematic-preloader__brand" initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>VP<span>.</span></motion.span>
            <AnimatePresence mode="wait">
              {!welcome ? (
                <motion.div className="cinematic-preloader__loading" key="loading" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.23 }}>
                  <span className="cinematic-preloader__counter" aria-hidden="true">{String(progress).padStart(2, '0')}<small>%</small></span>
                  <span className="cinematic-preloader__status" role="status" aria-live="polite">{status}</span>
                </motion.div>
              ) : (
                <motion.div className="cinematic-preloader__welcome" key="welcome">
                  <span className="cinematic-preloader__welcome-mask"><motion.strong initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}>Welcome.</motion.strong></span>
                  <span className="cinematic-preloader__welcome-mask"><motion.span initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}>TO MY DIGITAL SPACE</motion.span></span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="cinematic-preloader__footer"><span>VINURA PATHUM SANDEEPA / PORTFOLIO</span><button type="button" onClick={skipIntro}>Skip intro <ArrowUpRight size={15} aria-hidden="true" /></button></div>
          <div className="cinematic-preloader__progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
