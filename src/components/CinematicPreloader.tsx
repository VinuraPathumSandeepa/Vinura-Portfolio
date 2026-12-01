import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import './CinematicPreloader.css'

type Phase = 'blueprint' | 'solid' | 'welcome' | 'aperture' | 'skip'

function portraitIsSettled() {
  const image = document.querySelector<HTMLImageElement>('.hero-track--identity .portrait-frame img')
  return Boolean((image?.complete && image.naturalWidth > 0) || document.querySelector('.portrait-image-fallback'))
}

export function CinematicPreloader({ visible, onComplete }: { visible: boolean; onComplete: () => void }) {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('blueprint')
  const phaseRef = useRef<Phase>('blueprint')
  const completed = useRef(false)
  const originalOverflow = useRef<string | null>(null)
  const releaseTimer = useRef<number | null>(null)

  useEffect(() => {
    if (!visible || completed.current) return
    if (reduceMotion) {
      const frame = requestAnimationFrame(() => { if (!completed.current) { completed.current = true; onComplete() } })
      return () => cancelAnimationFrame(frame)
    }

    let active = true
    let frame = 0
    const started = performance.now()
    const tick = (now: number) => {
      if (!active) return
      const elapsed = Math.max(0, now - started)
      const next: Phase = elapsed >= 3000 ? 'welcome' : elapsed >= 2300 ? 'solid' : 'blueprint'
      if (phaseRef.current !== next) { phaseRef.current = next; setPhase(next) }
      if ((elapsed >= 4800 && portraitIsSettled()) || elapsed >= 8000) {
        phaseRef.current = 'aperture'
        setPhase('aperture')
        completed.current = true
        frame = requestAnimationFrame(onComplete)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => { active = false; cancelAnimationFrame(frame) }
  }, [visible, reduceMotion, onComplete])

  useEffect(() => {
    if (!visible || reduceMotion) return
    if (releaseTimer.current !== null) window.clearTimeout(releaseTimer.current)
    if (originalOverflow.current === null) originalOverflow.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      releaseTimer.current = window.setTimeout(() => {
        document.body.style.overflow = originalOverflow.current ?? ''
        originalOverflow.current = null
        releaseTimer.current = null
      }, phaseRef.current === 'aperture' ? 1250 : 0)
    }
  }, [visible, reduceMotion])

  const skipIntro = () => {
    if (completed.current) return
    completed.current = true
    phaseRef.current = 'skip'
    setPhase('skip')
    onComplete()
    requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>('.hero-actions a')?.focus())
  }

  return (
    <AnimatePresence>
      {visible && <motion.div className={`cinematic-preloader cinematic-preloader--${phase}`} initial={false} exit={{ opacity: 0 }} transition={{ delay: phase === 'aperture' && !reduceMotion ? 1.1 : 0, duration: reduceMotion ? 0 : phase === 'aperture' ? 0.15 : 0.25 }} aria-label="Opening portfolio">
        <div className="cinematic-preloader__curtain" aria-hidden="true"><div className="cinematic-preloader__atmosphere" /><div className="cinematic-preloader__grid" /></div>
        <div className="cinematic-preloader__blueprint" aria-hidden="true"><span className="cinematic-preloader__guide cinematic-preloader__guide--horizontal" /><span className="cinematic-preloader__guide cinematic-preloader__guide--vertical" /><span className="cinematic-preloader__scan" /></div>
        <div className="cinematic-preloader__center">
          <div className="cinematic-preloader__monogram" aria-hidden="true">
            <svg viewBox="0 0 275 160" fill="none" role="presentation"><path className="cinematic-preloader__letter cinematic-preloader__letter--v" d="M18 20h19l29 84 29-84h19L75 140H57Z" /><path className="cinematic-preloader__letter cinematic-preloader__letter--p" fillRule="evenodd" d="M146 20h49c32 0 48 18 48 43s-16 43-48 43h-32v34h-17ZM163 36v54h30c21 0 32-9 32-27s-11-27-32-27Z" /><circle className="cinematic-preloader__dot" cx="247" cy="132" r="9" /></svg>
            <span className="cinematic-preloader__monogram-caption">ENGINEERED WITH PURPOSE</span>
          </div>
          <div className="cinematic-preloader__aperture-ring" aria-hidden="true" />
          <div className="cinematic-preloader__welcome">
            <span className="cinematic-preloader__welcome-mask"><motion.strong initial={{ y: '110%' }} animate={phase === 'welcome' || phase === 'aperture' ? { y: '0%' } : { y: '110%' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>Welcome.</motion.strong></span>
            <span className="cinematic-preloader__welcome-mask"><motion.span initial={{ y: '110%' }} animate={phase === 'welcome' || phase === 'aperture' ? { y: '0%' } : { y: '110%' }} transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}>TO MY DIGITAL SPACE</motion.span></span>
          </div>
        </div>
        <div className="cinematic-preloader__footer"><span>VINURA PATHUM SANDEEPA / PORTFOLIO</span><button type="button" onClick={skipIntro}>Skip intro <ArrowUpRight size={15} aria-hidden="true" /></button></div>
      </motion.div>}
    </AnimatePresence>
  )
}
