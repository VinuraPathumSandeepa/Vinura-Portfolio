import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Send } from 'lucide-react'
import { contactFormConfigured, deliverContactMessage, localContactMock } from '../contactDelivery'
import './ContactForm.css'

const subjects = ['Internship Opportunity', 'Software Engineering Opportunity', 'Project Collaboration', 'General Inquiry', 'Other'] as const

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const pendingRef = useRef(false)
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [captchaError, setCaptchaError] = useState(false)

  useEffect(() => {
    if (!contactFormConfigured || localContactMock || !formRef.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      if (!document.querySelector('script[data-web3forms-captcha]')) {
        const script = document.createElement('script')
        script.src = 'https://web3forms.com/client/script.js'
        script.async = true
        script.dataset.web3formsCaptcha = 'true'
        script.onerror = () => setCaptchaError(true)
        document.body.appendChild(script)
      }
      observer.disconnect()
    }, { rootMargin: '450px' })
    observer.observe(formRef.current)
    return () => observer.disconnect()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!contactFormConfigured || pendingRef.current) return
    const form = event.currentTarget
    if (!form.reportValidity()) return
    const fields = new FormData(form)
    if (fields.get('botcheck')) return
    const captcha = form.querySelector<HTMLTextAreaElement>('textarea[name="h-captcha-response"]')?.value.trim()
    if (!localContactMock && !captcha) {
      setState('error')
      setCaptchaError(true)
      return
    }

    pendingRef.current = true
    setState('sending')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 12000)
    try {
      await deliverContactMessage({
        name: String(fields.get('name') ?? '').trim(),
        email: String(fields.get('email') ?? '').trim(),
        subject: String(fields.get('subject') ?? '').trim(),
        message: String(fields.get('message') ?? '').trim(),
        captcha,
      }, controller.signal)
      form.reset()
      setState('success')
      setCaptchaError(false)
    } catch {
      setState('error')
    } finally {
      window.clearTimeout(timeout)
      pendingRef.current = false
    }
  }

  return (
    <div className="contact-form-panel">
      <div className="contact-form-heading"><span>DIRECT MESSAGE / 01</span><span>LET'S CONNECT</span></div>
      <h3>Start a conversation.</h3>
      <p className="contact-form-deck">A short note is enough to get things moving.</p>
      {!contactFormConfigured && <div className="contact-form-unavailable" role="status">Direct messaging is being set up. You can reach me by email now: <a href="mailto:vpsvinura@gmail.com">vpsvinura@gmail.com <ArrowUpRight size={14} aria-hidden="true" /></a></div>}
      <form ref={formRef} onSubmit={handleSubmit} noValidate={false}>
        <div className="contact-form-row">
          <div className="contact-field"><input id="contact-name" name="name" type="text" placeholder=" " autoComplete="name" minLength={2} maxLength={100} required disabled={!contactFormConfigured || state === 'sending'} /><label htmlFor="contact-name">Full Name</label></div>
          <div className="contact-field"><input id="contact-email" name="email" type="email" placeholder=" " autoComplete="email" maxLength={254} required disabled={!contactFormConfigured || state === 'sending'} /><label htmlFor="contact-email">Email Address</label></div>
        </div>
        <div className="contact-field contact-field--select"><select id="contact-subject" name="subject" defaultValue="" required disabled={!contactFormConfigured || state === 'sending'}><option value="" disabled>Choose a subject</option>{subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}</select><label htmlFor="contact-subject">Subject</label></div>
        <div className="contact-field contact-field--message"><textarea id="contact-message" name="message" placeholder=" " minLength={20} maxLength={3000} rows={5} required disabled={!contactFormConfigured || state === 'sending'} /><label htmlFor="contact-message">Message</label></div>
        <div className="contact-honeypot" aria-hidden="true"><label htmlFor="contact-botcheck">Leave this field empty</label><input id="contact-botcheck" name="botcheck" type="checkbox" tabIndex={-1} autoComplete="off" /></div>
        {contactFormConfigured && !localContactMock && <div className="contact-captcha"><div className="h-captcha" data-captcha="true" data-theme="dark" data-size="compact" />{captchaError && <p role="alert">Please complete the verification. If it is unavailable, use the email link.</p>}</div>}
        <div className="contact-form-bottom"><button className="contact-send" type="submit" disabled={!contactFormConfigured || state === 'sending'}>{state === 'sending' ? 'Sending...' : 'Send Message'} <Send size={17} aria-hidden="true" /></button><span>RESPONSE AS SOON AS I CAN</span></div>
        <div className={`contact-form-status ${state === 'error' ? 'contact-form-status--error' : ''}`} role="status" aria-live="polite">{state === 'success' && <><strong>Message sent successfully.</strong><span>Thank you for reaching out.</span></>}{state === 'error' && <strong>Unable to send your message. Please try again.</strong>}</div>
      </form>
      <p className="contact-privacy">When direct messaging is enabled, your name, email and message are sent to Web3Forms for email delivery. hCaptcha may also process verification data. Nothing is sent until you submit.</p>
      {localContactMock && <p className="contact-local-note">Local QA mode: no email is sent.</p>}
    </div>
  )
}
