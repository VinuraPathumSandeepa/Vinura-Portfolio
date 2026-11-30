import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { motionDuration, motionEase } from '../motion'

const portraitUrl = '/images/profile-identity.png'
const originalPortraitUrl = '/images/profile.jpg'

type HeroPortraitProps = {
  entranceReady?: boolean
  sceneX?: MotionValue<string>
  sceneY?: MotionValue<string>
  sceneScale?: MotionValue<number>
  sceneOpacity?: MotionValue<number>
  pointerEnabled?: boolean
}

export function HeroPortrait({ entranceReady = true, sceneX, sceneY, sceneScale, sceneOpacity, pointerEnabled = false }: HeroPortraitProps) {
  const [showFallback, setShowFallback] = useState(false)
  const [portraitLoaded, setPortraitLoaded] = useState(false)
  const [photoFailed, setPhotoFailed] = useState(false)
  const reduceMotion = useReducedMotion()
  const pointerBounds = useRef<DOMRect | null>(null)
  const pointerActive = useRef(false)
  const imageRef = useRef<HTMLImageElement>(null)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const frameX = useSpring(pointerX, { stiffness: 180, damping: 25, mass: 0.35 })
  const frameY = useSpring(pointerY, { stiffness: 180, damping: 25, mass: 0.35 })

  useEffect(() => {
    if (pointerEnabled) return
    pointerActive.current = false
    pointerX.set(0)
    pointerY.set(0)
  }, [pointerEnabled, pointerX, pointerY])

  useEffect(() => {
    if (imageRef.current?.complete && imageRef.current.naturalWidth > 0) setPortraitLoaded(true)
  }, [showFallback])

  function handlePointerEnter(event: PointerEvent<HTMLDivElement>) {
    pointerActive.current = pointerEnabled && event.pointerType === 'mouse' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
    pointerBounds.current = pointerActive.current ? event.currentTarget.getBoundingClientRect() : null
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointerActive.current || !pointerBounds.current) return
    const { left, top, width, height } = pointerBounds.current
    pointerX.set(Math.max(-4, Math.min(4, ((event.clientX - left) / width - 0.5) * 8)))
    pointerY.set(Math.max(-4, Math.min(4, ((event.clientY - top) / height - 0.5) * 8)))
  }

  function handlePointerLeave() {
    pointerActive.current = false
    pointerBounds.current = null
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.div
      className="hero-art"
      style={sceneX && sceneY && sceneScale && sceneOpacity ? { x: sceneX, y: sceneY, scale: sceneScale, opacity: sceneOpacity } : undefined}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        className="hero-art-entrance"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.975, y: 12 }}
        animate={reduceMotion ? undefined : entranceReady ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.975, y: 12 }}
        transition={{ duration: motionDuration.portrait, delay: 0.18, ease: motionEase }}
      >
        <motion.div className={`portrait-frame ${showFallback ? 'portrait-frame--original' : 'portrait-frame--cutout'} ${!portraitLoaded ? 'portrait-frame--loading' : ''}`} style={pointerEnabled ? { x: frameX, y: frameY } : undefined}>
          <div className="portrait-corner portrait-corner--top" aria-hidden="true" />
          {photoFailed ? <div className="portrait-image-fallback" role="img" aria-label="Portrait unavailable"><span>VP.</span></div> : <img
            ref={imageRef}
            src={showFallback ? originalPortraitUrl : portraitUrl}
            alt="Portrait of Vinura Pathum Sandeepa"
            width="1122"
            height="1402"
            fetchPriority="high"
            decoding="async"
            onLoad={() => setPortraitLoaded(true)}
            onError={() => { if (!showFallback) { setPortraitLoaded(false); setShowFallback(true) } else setPhotoFailed(true) }}
          />}
          <div className="portrait-corner portrait-corner--bottom" aria-hidden="true" />
          <span className="portrait-index" aria-hidden="true">01 / VP</span>
        </motion.div>
        <div className="portrait-caption">
          <span>Vinura Pathum Sandeepa</span>
          <span>Undergraduate Software Engineer / SLIIT</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
