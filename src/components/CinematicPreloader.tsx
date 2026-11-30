import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import './CinematicPreloader.css'

export function CinematicPreloader({ visible }: { visible: boolean }) {
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="cinematic-preloader"
          aria-hidden="true"
          initial={false}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="cinematic-preloader__center">
            <span className="cinematic-preloader__brand">VP<span>.</span></span>
            <span className="cinematic-preloader__caption">VINURA PATHUM SANDEEPA</span>
          </div>
          <div className="cinematic-preloader__progress"><span /></div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
