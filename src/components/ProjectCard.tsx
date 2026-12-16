import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react'
import { motion, useReducedMotion, type MotionValue } from 'motion/react'
import type { Project } from '../data/portfolio'
import { gemoraScreenshots } from '../data/portfolio'
import { motionDuration, motionEase } from '../motion'
import { ProjectVisual } from './ProjectVisual'
import { useGemoraScreenshots } from './useGemoraScreenshots'

const featuredScreenshotIds = new Set(['homepage'])

function FeaturedVisual() {
  const { available } = useGemoraScreenshots(featuredScreenshotIds)
  const homepage = gemoraScreenshots[0]

  if (available.has(homepage.id)) {
    return <div className="project-visual project-visual--real"><img src={homepage.src} alt="GemoraAI web homepage" loading="lazy" decoding="async" /><span className="visual-note">ACTUAL PROJECT SCREENSHOT</span></div>
  }

  return <ProjectVisual variant="gemora" />
}

function SkylinkVisual() {
  const [failed, setFailed] = useState(false)

  if (failed) return <div className="project-visual project-visual--skylink-fallback" role="img" aria-label="Skylink screenshot unavailable"><span>SKYLINK</span><small>Application screenshot unavailable</small></div>

  return <div className="project-visual project-visual--real project-visual--skylink"><img src="/images/projects/skylink/01-skylink-home.webp" alt="Real Skylink homepage with flight search" loading="lazy" decoding="async" onError={() => setFailed(true)} /><span className="visual-note">ACTUAL PROJECT SCREENSHOT</span></div>
}

function QuickBiteVisual() {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className="project-visual project-visual--quickbite-fallback" role="img" aria-label="QuickBite screenshot unavailable"><strong>QuickBite</strong><small>Application screenshot unavailable</small></div>
  return <div className="project-visual project-visual--real project-visual--quickbite"><img src="/images/projects/quickbite/latest/beyond-desktop.webp" alt="QuickBite Beyond the Bite desktop experience from genuine Chrome capture" width="1366" height="900" loading="lazy" decoding="async" onError={() => setFailed(true)} /><span className="visual-note">ACTUAL APPLICATION SCREENSHOT</span></div>
}

function NovaVisual() {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className="project-visual project-visual--nova" role="img" aria-label="NOVA screenshot unavailable"><strong>NOVA</strong><small>Android capture unavailable</small></div>
  return <div className="project-visual project-visual--nova"><div className="nova-card-phones">
    <img src="/images/projects/nova/previews/03-member-dashboard.png" alt="NOVA member dashboard Android capture" width="600" height="1347" loading="lazy" decoding="async" onError={() => setFailed(true)} />
    <img src="/images/projects/nova/previews/15-updated-review-analytics.png" alt="NOVA member ratings overview Android capture" width="600" height="1347" loading="lazy" decoding="async" onError={() => setFailed(true)} />
    <img src="/images/projects/nova/previews/26-admin-moderation.png" alt="NOVA admin review moderation Android capture" width="600" height="1347" loading="lazy" decoding="async" onError={() => setFailed(true)} />
  </div><span className="visual-note">GENUINE ANDROID CAPTURES</span></div>
}

type ProjectCardProps = {
  project: Project
  index: number
  showcase?: boolean
  visualClip?: MotionValue<string>
  contentY?: MotionValue<number>
  contentOpacity?: MotionValue<number>
}

export function ProjectCard({ project, index, showcase = false, visualClip, contentY, contentOpacity }: ProjectCardProps) {
  const reduceMotion = useReducedMotion()

  return (
    <article className={`project-card ${project.featured ? 'project-card--featured' : ''} ${project.wide ? 'project-card--wide' : ''}`}>
      <motion.div
        className="project-visual-wrap"
        style={showcase ? { clipPath: visualClip ?? 'inset(0)' } : undefined}
        initial={showcase || reduceMotion ? false : { opacity: 0.84, scale: 1.025 }}
        whileInView={showcase || reduceMotion ? undefined : { opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: motionDuration.section, delay: 0.08, ease: motionEase }}
      >
        {project.id === 'gemora-ai' ? <FeaturedVisual /> : project.id === 'quickbite' ? <QuickBiteVisual /> : project.id === 'gym-management' ? <NovaVisual /> : project.id === 'airline-reservation' ? <SkylinkVisual /> : <ProjectVisual variant={project.visual} />}
      </motion.div>
      <motion.div className="project-content" style={showcase ? { y: contentY ?? 0, opacity: contentOpacity ?? 1 } : undefined}>
        <div className="project-topline">
          <span>0{index + 1} / {project.featured ? 'FEATURED PROJECT' : 'PROJECT'}</span>
          {project.type && <span className="project-type">{project.type}</span>}
        </div>
        <div>
          {project.subtitle && <p className="project-subtitle">{project.subtitle}</p>}
          <h3>{project.title}</h3>
          <p className="project-summary">{project.summary}</p>
          <ul className="project-detail-list">
            {project.details.map((detail) => <li key={detail}>{detail}</li>)}
          </ul>
          {project.contribution && (
            <div className="project-contribution">
              <span>MY CONTRIBUTION</span>
              <p>{project.contribution}</p>
            </div>
          )}
        </div>
        <div className="project-bottom">
          <ul className="tech-list" aria-label="Technologies used">{(project.id === 'airline-reservation' ? project.technologies.slice(0, 5) : project.technologies).map((tech) => <li key={tech}>{tech}</li>)}</ul>
          {(project.repositoryUrl || project.demoUrl || project.apkUrl || project.caseStudyUrl) && (
            <div className="project-actions">
              {project.caseStudyUrl && <a className="project-link project-link--case-study" href={project.caseStudyUrl}>View case study <ArrowRight size={15} aria-hidden="true" /></a>}
              {project.demoUrl && <a className="project-link" href={project.demoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.title} live website in a new tab`}>{project.featured ? 'Visit live website' : 'Live demo'} <ArrowUpRight size={15} aria-hidden="true" /></a>}
              {project.apkUrl && <a className="project-link" href={project.apkUrl} download="GemoraAI.apk">Download Android APK <Download size={15} aria-hidden="true" /></a>}
              {project.repositoryUrl && <a className="project-link" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} repository in a new tab`}>GitHub repository <ArrowUpRight size={15} aria-hidden="true" /></a>}
            </div>
          )}
        </div>
      </motion.div>
    </article>
  )
}
