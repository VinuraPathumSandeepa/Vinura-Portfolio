import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { novaShots, type NovaShot } from '../data/portfolio'
import { Reveal } from './Reveal'
import './NovaCaseStudy.css'

const shot = (id: string) => novaShots.find((item) => item.id === id)!
const previewPath = (image: NovaShot) => `/images/projects/nova/previews/${image.file}`
const originalPath = (image: NovaShot) => `/images/projects/nova/${image.file}`

const roles = [
  { name: 'Member', title: 'Plans, progress and a voice.', copy: 'Members can inspect scheduled exercises and meal plans, track workout progress and submit or report reviews.', image: 'member-reviews', notes: ['Workout plan and meal detail', 'Fitness progress', 'Ratings and review reporting'] },
  { name: 'Trainer', title: 'Activity at a glance.', copy: 'The trainer area shows an activity overview, member directory and review rating metric from the wider group application.', image: 'trainer-analytics', notes: ['Dashboard activity', 'Member directory', 'Gym rating overview'] },
  { name: 'Admin', title: 'Moderation and operations.', copy: 'Admins can inspect review metrics and moderation controls, alongside group-built equipment and management areas.', image: 'moderation', notes: ['Review analytics and flags', 'Management replies', 'Equipment management'] },
] as const

const lifecycle = [
  { title: 'Choose a rating', image: 'rating', detail: 'The member selects a star rating and a review category. The capture shows four stars and Equipment.' },
  { title: 'Prepare feedback', image: 'review-ready', detail: 'A fictional review is entered in the Android form before submission.' },
  { title: 'Publish the review', image: 'review-confirmation', detail: 'The Android app confirms the review submission; the published Equipment review is also visible in the member list.' },
  { title: 'Review the overview', image: 'member-reviews', detail: 'The member view presents three fictional reviews and a 4.3 average rating.' },
  { title: 'Report a review', image: 'report-form', detail: 'A member selects a report reason and can add an optional note; the app confirms the report separately.' },
  { title: 'Moderate and reply', image: 'moderation', detail: 'Admin controls show a reported review, status actions and an existing management reply.' },
  { title: 'Inspect analytics', image: 'admin-reviews', detail: 'Admin review metrics summarize visible and reported feedback. This screenshot predates a second fictional report.' },
] as const

function SectionIntro({ number, label, title, id, children }: { number: string; label: string; title: string; id: string; children: React.ReactNode }) {
  return <Reveal className="case-section-heading"><p className="section-kicker"><span>{number}</span> / {label}</p><h2 id={id}>{title}</h2><p>{children}</p></Reveal>
}

function PhoneShot({ image, eager = false, onError }: { image: NovaShot; eager?: boolean; onError?: () => void }) {
  return <div className="nova-phone"><img src={previewPath(image)} alt={image.alt} width="600" height="1347" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={onError} /></div>
}

export function NovaCaseStudy() {
  const reduceMotion = useReducedMotion()
  const [roleIndex, setRoleIndex] = useState(0)
  const [stageIndex, setStageIndex] = useState(0)
  const [filter, setFilter] = useState('All')
  const [visibleCount, setVisibleCount] = useState(8)
  const [missing, setMissing] = useState<Set<string>>(() => new Set())
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const roleRefs = useRef<(HTMLButtonElement | null)[]>([])
  const selected = viewerIndex === null ? null : novaShots[viewerIndex]
  const filtered = novaShots.filter((image) => (filter === 'All' || image.role === filter) && !missing.has(image.id))

  useEffect(() => {
    if (viewerIndex === null) return
    const dialog = dialogRef.current
    if (!dialog?.open) dialog?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow }
  }, [viewerIndex])

  function markMissing(id: string) { setMissing((current) => new Set(current).add(id)) }
  function openViewer(image: NovaShot, trigger: HTMLButtonElement) { triggerRef.current = trigger; setViewerIndex(novaShots.indexOf(image)) }
  function closeViewer() { dialogRef.current?.close() }
  function changeViewer(direction: number) { setViewerIndex((current) => current === null ? 0 : (current + direction + novaShots.length) % novaShots.length) }
  function backToProjects(event: MouseEvent<HTMLAnchorElement>) {
    if (!document.referrer) return
    const previous = new URL(document.referrer)
    if (previous.origin === window.location.origin && previous.pathname === '/' && previous.search === '') { event.preventDefault(); window.history.back() }
  }
  function roleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % roles.length : event.key === 'ArrowLeft' ? (index - 1 + roles.length) % roles.length : event.key === 'Home' ? 0 : event.key === 'End' ? roles.length - 1 : null
    if (next !== null) { event.preventDefault(); setRoleIndex(next); roleRefs.current[next]?.focus() }
  }
  function imageButton(image: NovaShot, label = 'Enlarge screenshot') {
    return <button type="button" className="nova-image-button" aria-label={`Enlarge ${image.title}`} onClick={(event) => openViewer(image, event.currentTarget)}>
      <PhoneShot image={image} onError={() => markMissing(image.id)} /><span className="nova-enlarge"><Maximize2 size={14} aria-hidden="true" /> {label}</span>
    </button>
  }

  return <div className="case-study nova-case">
    <section className="case-hero section-shell nova-hero" aria-labelledby="nova-title">
      <Reveal className="case-hero-copy"><a className="case-back-link" href="/#projects" onClick={backToProjects}><ArrowLeft size={16} aria-hidden="true" /> Back to projects</a>
        <p className="section-kicker"><span>ACADEMIC GROUP PROJECT</span> / MOBILE CASE STUDY</p>
        <h1 id="nova-title">NO<span>VA.</span></h1><p className="case-hero-subtitle">Gym Management Mobile Application</p>
        <p className="case-hero-intro">A group-built Android experience for members, trainers and administrators. My responsibility was the Feedback and Rating Management module, from review submission through reporting and moderation.</p>
        <a className="nova-text-link" href="#nova-contribution">Explore my contribution <ArrowRight size={16} aria-hidden="true" /></a>
      </Reveal>
      <Reveal className="nova-hero-media" delay={0.08}><div className="nova-hero-phones">
        <PhoneShot image={shot('member-home')} eager onError={() => markMissing('member-home')} />
        <PhoneShot image={shot('member-reviews')} eager onError={() => markMissing('member-reviews')} />
        <PhoneShot image={shot('moderation')} eager onError={() => markMissing('moderation')} />
      </div><p>GENUINE NOVA ANDROID CAPTURES · FICTIONAL DEMO DATA</p></Reveal>
    </section>

    <div className="case-meta"><div className="section-shell case-meta-inner"><div><span>PROJECT</span><strong>Academic group work</strong></div><div><span>MY MODULE</span><strong>Feedback and ratings</strong></div><div><span>EVIDENCE</span><strong>20 original Android captures</strong></div></div></div>

    <section className="case-section section-shell" aria-labelledby="nova-overview"><SectionIntro number="01" label="OVERVIEW" title="Fitness, across three roles." id="nova-overview">NOVA brings member plans and progress, trainer activity and admin operations into one mobile application. The screenshots document an isolated demo with fictional names and activity.</SectionIntro><div className="nova-overview-grid"><article><span>THE GROUP APPLICATION</span><h3>Connected mobile views.</h3><p>Members see workout and meal plans, equipment and progress. Trainers see activity and member summaries. Admins access review and equipment management.</p></article><article><span>MY RESPONSIBILITY</span><h3>Feedback and Rating Management.</h3><p>I worked on the member review journey, ratings, reporting, management replies, moderation and review analytics within the group project.</p></article></div></section>

    <section className="case-section case-section--soft" aria-labelledby="nova-stack"><div className="section-shell"><SectionIntro number="02" label="TECHNOLOGY + ARCHITECTURE" title="A mobile client and REST service." id="nova-stack">The source project documents the following stack. These are implementation components, not a claim of production deployment.</SectionIntro><div className="nova-architecture" aria-label="NOVA system architecture"><div><span>01 / MOBILE</span><strong>React Native · Expo · TypeScript</strong><p>Member, trainer and admin Android interfaces.</p></div><div><span>02 / API</span><strong>Node.js · Express · REST</strong><p>Role-aware requests with JWT authentication.</p></div><div><span>03 / DATA</span><strong>MongoDB · Mongoose</strong><p>Application records and review data.</p></div></div></div></section>

    <section className="case-section section-shell" aria-labelledby="nova-roles"><SectionIntro number="03" label="ROLE EXPLORER" title="One application, three perspectives." id="nova-roles">Select a role to inspect an authentic Android capture. My module spans the member review experience and admin feedback operations; other areas are wider group work.</SectionIntro><div className="nova-role-tabs" role="tablist" aria-label="NOVA application roles">{roles.map((role, index) => <button key={role.name} ref={(node) => { roleRefs.current[index] = node }} id={`nova-tab-${role.name.toLowerCase()}`} role="tab" aria-selected={roleIndex === index} aria-controls="nova-role-panel" tabIndex={roleIndex === index ? 0 : -1} onKeyDown={(event) => roleKeyDown(event, index)} onClick={() => setRoleIndex(index)}>{role.name}</button>)}</div><motion.div key={roleIndex} className="nova-role-panel" role="tabpanel" id="nova-role-panel" aria-labelledby={`nova-tab-${roles[roleIndex].name.toLowerCase()}`} tabIndex={0} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}><div><span className="case-card-label">{roles[roleIndex].name.toUpperCase()} / ANDROID VIEW</span><h3>{roles[roleIndex].title}</h3><p>{roles[roleIndex].copy}</p><ul>{roles[roleIndex].notes.map((note) => <li key={note}>{note}</li>)}</ul></div>{imageButton(shot(roles[roleIndex].image), 'Inspect original')}</motion.div></section>

    <section className="case-section case-section--soft" id="nova-contribution" aria-labelledby="nova-contribution-title"><div className="section-shell"><SectionIntro number="04" label="MY CONTRIBUTION" title="Feedback with a full lifecycle." id="nova-contribution-title">These are the areas I owned within the group project. Review editing is unsupported and is not included in this flow.</SectionIntro><div className="nova-contributions">{[
      ['Review submission', 'Members enter feedback and submit a review from Android.'],
      ['Star ratings and categories', 'The form records a star value and a selected review category.'],
      ['Review publication', 'Submitted feedback appears in the member review list.'],
      ['Review reporting', 'Members can choose a reason and submit a report.'],
      ['Admin moderation', 'Admins inspect reported reviews and use status controls.'],
      ['Management replies', 'An existing management response is visible with the moderated review.'],
      ['Review analytics', 'Member and admin screens summarize ratings and review activity.'],
    ].map(([title, copy], index) => <article key={title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>

    <section className="case-section section-shell" aria-labelledby="nova-lifecycle"><SectionIntro number="05" label="FEEDBACK JOURNEY" title="From rating to review oversight." id="nova-lifecycle">Follow the documented Android sequence. The captures are from fictional demo activity; the analytics image predates a later report.</SectionIntro><div className="nova-lifecycle"><div className="nova-stage-list" aria-label="Feedback lifecycle stages">{lifecycle.map((stage, index) => <button key={stage.title} type="button" aria-pressed={stageIndex === index} onClick={() => setStageIndex(index)}><span>{String(index + 1).padStart(2, '0')}</span>{stage.title}<ArrowRight size={15} aria-hidden="true" /></button>)}</div><motion.div key={stageIndex} className="nova-stage-detail" aria-live="polite" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}><div><span className="case-card-label">STAGE {String(stageIndex + 1).padStart(2, '0')} / 07</span><h3>{lifecycle[stageIndex].title}</h3><p>{lifecycle[stageIndex].detail}</p></div>{imageButton(shot(lifecycle[stageIndex].image), 'Inspect evidence')}</motion.div></div></section>

    <section className="case-section case-section--soft" aria-labelledby="nova-wider"><div className="section-shell"><SectionIntro number="06" label="WIDER GROUP WORK" title="Beyond the feedback module." id="nova-wider">These verified application areas belong to the broader team-built system; they are not presented as my individual implementation.</SectionIntro><div className="nova-wider-grid">{[
      ['Workout plans', 'workout-plan', 'Scheduled exercise details and member progress.'],
      ['Meal plans', 'meal-plan', 'Daily meals and nutrition detail.'],
      ['Equipment', 'equipment', 'A fictional admin equipment list.'],
      ['Trainer activity', 'trainer-home', 'Dashboard activity and member overview.'],
    ].map(([title, id, copy]) => <article key={id}>{imageButton(shot(id), 'Open screenshot')}<h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>

    <section className="case-section section-shell" id="nova-gallery" aria-labelledby="nova-gallery-title"><SectionIntro number="07" label="ANDROID GALLERY" title="Twenty genuine screens." id="nova-gallery-title">Browse the captured application by role. Smaller PNG previews load as needed; the untouched 1080 × 2424 originals open in the fullscreen viewer.</SectionIntro><div className="nova-filters" aria-label="Gallery filters">{['All', 'Member', 'Trainer', 'Admin', 'Entry'].map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => { setFilter(item); setVisibleCount(8) }}>{item}</button>)}</div><p className="nova-gallery-count" aria-live="polite">Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} captures</p><div className="nova-gallery-grid">{filtered.slice(0, visibleCount).map((image) => <figure key={image.id}>{imageButton(image)}<figcaption><span>{image.role.toUpperCase()}</span><strong>{image.title}</strong><p>{image.caption}</p></figcaption></figure>)}</div>{visibleCount < filtered.length && <button className="nova-load-more" type="button" onClick={() => setVisibleCount((count) => count + 8)}>Show more screens <ArrowRight size={16} aria-hidden="true" /></button>}</section>

    <dialog className="case-lightbox nova-lightbox" ref={dialogRef} aria-labelledby="nova-viewer-title" onClose={() => { setViewerIndex(null); triggerRef.current?.focus() }} onClick={(event) => { if (event.target === event.currentTarget) closeViewer() }} onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.preventDefault(); changeViewer(-1) } else if (event.key === 'ArrowRight') { event.preventDefault(); changeViewer(1) } }}>
      {selected && <div className="case-lightbox-content"><div className="case-lightbox-header"><div><span>NOVA / IMAGE {String(viewerIndex! + 1).padStart(2, '0')} OF {novaShots.length}</span><h2 id="nova-viewer-title">{selected.title}</h2></div><button className="case-lightbox-close" type="button" aria-label="Close image preview" onClick={closeViewer}><X size={22} aria-hidden="true" /></button></div><div className="nova-original"><img src={originalPath(selected)} alt={selected.alt} width="1080" height="2424" /></div><div className="nova-viewer-footer"><p>{selected.caption}</p><div><button type="button" aria-label="Previous screenshot" onClick={() => changeViewer(-1)}><ChevronLeft size={20} aria-hidden="true" /></button><button type="button" aria-label="Next screenshot" onClick={() => changeViewer(1)}><ChevronRight size={20} aria-hidden="true" /></button></div></div></div>}
    </dialog>

    <section className="case-section case-section--end" aria-labelledby="nova-end"><div className="section-shell case-end-inner"><Reveal><p className="section-kicker"><span>NOVA / LOCAL DEMONSTRATION</span></p><h2 id="nova-end">A clearer view of my work.</h2><p>The screenshots show Android demo flows and the Feedback and Rating module within a group project. They do not imply a public deployment or downloadable APK.</p></Reveal><a className="case-back-link" href="/#projects" onClick={backToProjects}><ArrowLeft size={16} aria-hidden="true" /> Back to projects</a></div></section>
  </div>
}
