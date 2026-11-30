import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { motionDuration, motionEase } from '../motion'

type HeroIntroProps = {
  entranceReady?: boolean
  sceneX?: MotionValue<number>
  sceneY?: MotionValue<number>
  sceneOpacity?: MotionValue<number>
  headlineClip?: MotionValue<string>
  nameReveal?: MotionValue<number>
  sceneInactive?: boolean
}

export function HeroIntro({ entranceReady = true, sceneX, sceneY, sceneOpacity, headlineClip, nameReveal, sceneInactive = false }: HeroIntroProps) {
  const reduceMotion = useReducedMotion()
  const fadeUp = (delay: number) => reduceMotion ? {} : {
    initial: { opacity: 0, y: 12 },
    animate: entranceReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    transition: { duration: motionDuration.detail, delay, ease: motionEase },
  }
  const revealLine = (delay: number) => reduceMotion ? {} : {
    initial: { opacity: 0, y: '105%' },
    animate: entranceReady ? { opacity: 1, y: '0%' } : { opacity: 0, y: '105%' },
    transition: { duration: motionDuration.heroLine, delay, ease: motionEase },
  }

  return (
    <motion.div className="hero-copy hero-identity-copy" style={sceneX && sceneY && sceneOpacity ? { x: sceneX, y: sceneY, opacity: sceneOpacity } : undefined}>
      <motion.div className="identity-topline" {...fadeUp(0.04)}>
        <span>01 / PORTFOLIO</span>
        <span>UNDERGRADUATE SOFTWARE ENGINEER</span>
      </motion.div>
      <motion.h1 id="hero-title" aria-label="Vinura Pathum Sandeepa" style={headlineClip ? { clipPath: headlineClip } : undefined}>
        <span className="identity-first-name"><motion.span {...revealLine(0.14)}>VINURA<span className="identity-period">.</span></motion.span></span>
        <motion.span
          className="identity-full-name"
          style={{ opacity: nameReveal ?? 1 }}
          initial={reduceMotion ? false : { y: 12 }}
          animate={reduceMotion ? undefined : { y: entranceReady ? 0 : 12 }}
          transition={{ duration: motionDuration.detail, delay: 0.3, ease: motionEase }}
        >PATHUM SANDEEPA</motion.span>
      </motion.h1>
      <div className="identity-bottomline">
        <motion.p className="hero-intro" {...fadeUp(0.45)}>
          I build practical software across backend systems, full-stack applications and AI-assisted experiences.
        </motion.p>
        <div className="hero-actions">
          <motion.a className="button button--primary" href="#projects" tabIndex={sceneInactive ? -1 : undefined} {...fadeUp(0.57)}>Explore my work <ArrowUpRight size={18} aria-hidden="true" /></motion.a>
          <motion.a className="button button--text" href="mailto:vpsvinura@gmail.com" tabIndex={sceneInactive ? -1 : undefined} {...fadeUp(0.64)}>Get in touch <ArrowRight size={18} aria-hidden="true" /></motion.a>
        </div>
      </div>
    </motion.div>
  )
}
