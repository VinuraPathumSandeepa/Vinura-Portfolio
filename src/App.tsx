import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { ArrowUpRight, BriefcaseBusiness, Code2, Download } from 'lucide-react'
import { ContactLead } from './components/ContactLead'
import { AmbientBackground } from './components/AmbientBackground'
import { CinematicPreloader } from './components/CinematicPreloader'
import { HeroScene } from './components/HeroScene'
import { Navbar } from './components/Navbar'
import { ProjectShowcase } from './components/ProjectShowcase'
import { Reveal } from './components/Reveal'
import { SectionHeading } from './components/SectionHeading'
import { TechStack } from './components/TechStack'
import { resumeUrl, socialLinks, type SocialLink } from './data/portfolio'
import { setCaseStudyMetadata, setHomepageCanonical } from './seo'
import './App.css'

const GemoraCaseStudy = lazy(() => import('./components/GemoraCaseStudy').then(({ GemoraCaseStudy }) => ({ default: GemoraCaseStudy })))
const SkylinkCaseStudy = lazy(() => import('./components/SkylinkCaseStudy').then(({ SkylinkCaseStudy }) => ({ default: SkylinkCaseStudy })))
const QuickBiteCaseStudy = lazy(() => import('./components/QuickBiteCaseStudy').then(({ QuickBiteCaseStudy }) => ({ default: QuickBiteCaseStudy })))

const socialIcons = {
  github: Code2,
  linkedin: BriefcaseBusiness,
  portfolio: ArrowUpRight,
} as const

const currentYear = new Date().getFullYear()
const hasSocialLinks = socialLinks.some((social) => Boolean(social.url))
const caseStudy = new URLSearchParams(window.location.search).get('case-study')
const introSessionKey = 'vinura-intro-seen'

function hasSeenIntro() {
  try { return sessionStorage.getItem(introSessionKey) === '1' } catch { return true }
}

function Footer({ fromCaseStudy = false }: { fromCaseStudy?: boolean }) {
  const topHref = fromCaseStudy ? '/#top' : '#top'
  return <footer className="footer"><div className="section-shell footer-inner"><a className="footer-brand" href={topHref} aria-label="Vinura Pathum Sandeepa, back to top">VP<span>.</span></a><p>© {currentYear} Vinura Pathum Sandeepa</p><a href={topHref} className="back-to-top">Back to top ↑</a></div></footer>
}

function SocialItem({ social }: { social: SocialLink }) {
  if (!social.url) return null

  const Icon = socialIcons[social.id]

  return (
    <a className="social-link" href={social.url} target="_blank" rel="noopener noreferrer">
      <Icon size={20} aria-hidden="true" />
      <span>{social.label}</span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  )
}

function App() {
  const [introReady, setIntroReady] = useState(() => Boolean(caseStudy) || hasSeenIntro())

  useEffect(() => {
    if (caseStudy) {
      try { sessionStorage.setItem(introSessionKey, '1') } catch { /* Storage may be unavailable. */ }
      return
    }
    if (introReady) return

    try { sessionStorage.setItem(introSessionKey, '1') } catch { /* The fail-safe still reveals the page. */ }
    let active = true
    const reveal = () => { if (active) setIntroReady(true) }
    const failSafe = window.setTimeout(reveal, 2500)
    const portrait = document.querySelector<HTMLImageElement>('.hero-track--identity .portrait-frame img')
    const portraitReady = portrait?.decode().catch(() => undefined) ?? Promise.resolve()
    const fontsReady = document.fonts?.ready ?? Promise.resolve()
    Promise.all([portraitReady, fontsReady]).then(() => window.requestAnimationFrame(reveal))

    return () => { active = false; window.clearTimeout(failSafe) }
  }, [introReady])

  useLayoutEffect(() => {
    if (caseStudy === 'gemora-ai' || caseStudy === 'skylink' || caseStudy === 'quickbite') setCaseStudyMetadata(caseStudy)
    else setHomepageCanonical()
  }, [])

  useEffect(() => {
    if (caseStudy === 'gemora-ai' || caseStudy === 'skylink' || caseStudy === 'quickbite') return
    // On a fresh deep link, the browser sees the hash before React has mounted its target.
    const frame = window.requestAnimationFrame(() => {
      const id = window.location.hash.slice(1)
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [])

  if (caseStudy === 'gemora-ai' || caseStudy === 'skylink' || caseStudy === 'quickbite') {
    return (
      <div className="site-shell" id="top">
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar fromCaseStudy />
        <main id="main" className="page-enter">
          <Suspense fallback={<div className="case-loading" role="status" aria-live="polite">Loading {caseStudy === 'gemora-ai' ? 'GemoraAI' : caseStudy === 'skylink' ? 'Skylink' : 'QuickBite'} case study…</div>}>
            {caseStudy === 'gemora-ai' ? <GemoraCaseStudy /> : caseStudy === 'skylink' ? <SkylinkCaseStudy /> : <QuickBiteCaseStudy />}
          </Suspense>
        </main>
        <Footer fromCaseStudy />
      </div>
    )
  }

  return (
    <div className="site-shell" id="top">
      <CinematicPreloader visible={!introReady} />
      <AmbientBackground />
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />

      <main id="main" className="page-enter">
        <HeroScene entranceReady={introReady} />

        <section className="section section--about" id="about" aria-labelledby="about-title">
          <div className="section-shell about-grid">
            <Reveal variant="heading"><SectionHeading number="01" label="About me" title="Curiosity meets craft." id="about-title" /></Reveal>
            <Reveal className="about-content" delay={0.1}>
              <p className="about-lead">I enjoy turning ideas into useful, considered software.</p>
              <p>I’m pursuing a BSc (Hons) in Information Technology (Software Engineering) at the Sri Lanka Institute of Information Technology (SLIIT). My project experience covers backend development, REST APIs, databases, and full-stack applications.</p>
              <p>Across individual and group projects, I’ve worked with Java, Spring Boot, React, Flutter, and ASP.NET Core. I’m interested in scalable systems and AI-assisted software.</p>
              <a className="inline-link" href="#skills">See what I work with <ArrowUpRight size={17} aria-hidden="true" /></a>
            </Reveal>
          </div>
        </section>

        <section className="section section--skills" id="skills" aria-labelledby="skills-title">
          <div className="section-shell">
            <TechStack />
          </div>
        </section>

        <ProjectShowcase />

        <section className="section section--education" id="education" aria-labelledby="education-title">
          <div className="section-shell education-grid">
            <Reveal variant="heading"><SectionHeading number="04" label="Education" title="Where I’m growing." id="education-title" /></Reveal>
            <Reveal className="education-card" delay={0.1}>
              <div className="education-mark" aria-hidden="true">S</div>
              <div className="education-copy">
                <span className="education-kicker">UNDERGRADUATE STUDIES</span>
                <h3>BSc (Hons) in Information Technology (Software Engineering)</h3>
                <p>Sri Lanka Institute of Information Technology (SLIIT)</p>
                <div className="education-footer"><strong>SLIIT</strong><span>Undergraduate</span></div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section section--contact" id="contact" aria-labelledby="contact-title">
          <div className="section-shell contact-grid">
            <ContactLead />
            <Reveal className="contact-aside" delay={0.12}>
              {hasSocialLinks && <><p className="aside-label">FIND ME ONLINE</p><div className="social-list">{socialLinks.map((social) => <SocialItem social={social} key={social.id} />)}</div></>}
              <div className={`resume-block ${hasSocialLinks ? '' : 'resume-block--solo'}`}>
                <p className="aside-label">RÉSUMÉ</p>
                {resumeUrl ? <a className="resume-button resume-button--active" href={resumeUrl} download="Vinura_Pathum_Sandeepa_Resume.pdf" aria-label="Download CV"><Download size={18} aria-hidden="true" /> Download CV</a> : <button className="resume-button" type="button" disabled title="Add your resume PDF to enable this download" aria-label="Download CV"><Download size={18} aria-hidden="true" /> Download CV</button>}
                {!resumeUrl && <p>Available once a résumé PDF is added.</p>}
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default App
