import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { motionDuration, motionEase } from '../motion'

function rise(delay: number, distance = 14, duration: number = motionDuration.detail) {
  return {
    hidden: { opacity: 0, y: distance },
    visible: { opacity: 1, y: 0, transition: { duration, delay, ease: motionEase } },
  }
}

export function ContactLead() {
  const reduceMotion = useReducedMotion()
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText('vpsvinura@gmail.com')
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <motion.div
      className="contact-lead"
      initial={reduceMotion ? false : 'hidden'}
      whileInView={reduceMotion ? undefined : 'visible'}
      viewport={{ once: true, amount: 0.15 }}
    >
      <motion.p className="section-kicker" variants={rise(0, 8)}><span>05</span> / LET’S CONNECT</motion.p>
      <h2 id="contact-title" aria-label="Let's build something meaningful.">
        <span className="contact-title-line"><motion.span variants={rise(0.1, 38, motionDuration.heading)}>Let's build</motion.span></span>{' '}
        <span className="contact-title-line"><motion.em variants={rise(0.2, 38, motionDuration.heading)}>something meaningful.</motion.em></span>
      </h2>
      <motion.p className="contact-intro" variants={rise(0.38)}>Have an opportunity, a project idea, or a question? I'd love to hear from you.</motion.p>
      <motion.p className="contact-availability" variants={rise(0.43)}><span aria-hidden="true" /> Open to opportunities</motion.p>
      <motion.div className="contact-email-row" variants={rise(0.5)}>
        <a className="contact-email" href="mailto:vpsvinura@gmail.com"><Mail size={20} aria-hidden="true" /> vpsvinura@gmail.com <ArrowUpRight size={18} aria-hidden="true" /></a>
        <button className="contact-copy" type="button" onClick={copyEmail} aria-label="Copy email address" title="Copy email address">{copyState === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}</button>
      </motion.div>
      <span className="contact-copy-status" role="status" aria-live="polite">{copyState === 'copied' ? 'Email copied.' : copyState === 'failed' ? 'Copy unavailable. Use the email link.' : ''}</span>
    </motion.div>
  )
}
