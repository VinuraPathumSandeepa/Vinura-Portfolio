import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, ImageOff, Maximize2, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { projects } from '../data/portfolio'
import { quickbiteById, quickbiteComparisons, quickbiteLatestShots, quickbiteShots, type QuickBiteDevice, type QuickBiteRole, type QuickBiteShot } from '../data/quickbite'
import { setCaseStudyMetadata } from '../seo'
import { Reveal } from './Reveal'
import './QuickBiteCaseStudy.css'

const project = projects.find((item) => item.id === 'quickbite')!

const architecture = [
  { label: 'Three roles', detail: 'Customer, Admin and Delivery views share a React application while exposing role-specific tasks.', short: 'CUSTOMER · ADMIN · DELIVERY' },
  { label: 'React + Vite', detail: 'React Router organizes public and protected screens; Axios connects the frontend to the API.', short: 'FRONTEND · VERCEL' },
  { label: 'REST boundary', detail: 'Axios sends requests to Spring Boot REST controllers. JWT bearer sessions identify the authenticated user.', short: 'AXIOS · JWT' },
  { label: 'Service layer', detail: 'Controllers delegate validation and order operations to services before repository access.', short: 'JAVA 25 · SPRING BOOT 4' },
  { label: 'JPA repositories', detail: 'Spring Data JPA and Hibernate persist application entities and order-state changes.', short: 'PERSISTENCE' },
  { label: 'TiDB Cloud', detail: 'The deployed API uses MySQL-compatible TiDB Cloud connectivity. The screenshot run used disposable H2 data.', short: 'CLOUD DATABASE' },
]

const rolePanels: { id: QuickBiteRole; title: string; description: string; features: string[]; shot: string; contribution: string }[] = [
  { id: 'customer', title: 'A clear route from menu to delivery.', description: 'Customers browse food, manage a cart, check out, review orders and track delivery.', features: ['Food catalog, search and category filtering', 'Cart and checkout', 'Order history, tracking and notifications'], shot: 'menu-desktop', contribution: 'I built the customer interfaces and connected their ordering flows to the REST API.' },
  { id: 'admin', title: 'Operations in one place.', description: 'Admin screens manage food, categories, orders and delivery assignment.', features: ['Dashboard and food CRUD', 'Category management', 'Order preparation and delivery assignment'], shot: 'admin-dashboard-desktop', contribution: 'I implemented the Admin UI and its protected management workflows.' },
  { id: 'delivery', title: 'The final leg of the order.', description: 'Delivery personnel review assigned orders, accept work and move deliveries toward completion.', features: ['Assigned orders and acceptance', 'Delivery status transitions', 'Completed order history'], shot: 'delivery-assigned-desktop', contribution: 'I implemented the Delivery views and their role-restricted order operations.' },
]

const journey = [
  { title: 'Browse and select food', role: 'CUSTOMER', state: 'Before order creation', shot: 'menu-desktop', detail: 'Catalog and category views lead to Add to Cart. The local demo selected a Smoky Double Burger and Tandoori Chicken Pizza.' },
  { title: 'Cart and mobile checkout', role: 'CUSTOMER', state: 'CHECKOUT CAPTURE → API CONFIRMED', shot: 'payment-mobile', detail: 'At 390 × 844, the two-item cart totaled Rs. 3,200.00. This image shows the cash-on-delivery choice before placement; fictional order #1 was then created through the local API.' },
  { title: 'Preparation and assignment', role: 'ADMIN', state: 'API: PREPARING → READY_FOR_PICKUP → ASSIGNED_TO_DELIVERY', shot: 'admin-orders-desktop', detail: 'Admin operations advanced and assigned order #1 through authenticated local APIs. This screenshot was captured later, when the order was delivered; it does not picture assignment itself.' },
  { title: 'Acceptance and completion', role: 'DELIVERY', state: 'API: ACCEPTED_BY_DELIVERY → PICKED_UP → ON_THE_WAY → DELIVERED', shot: 'delivery-assigned-desktop', detail: 'The assigned-order capture shows the acceptance control. Subsequent transitions were verified through the local API; the completed screen appears in the gallery.' },
  { title: 'Tracking and notifications', role: 'CUSTOMER', state: 'DELIVERED · PAYMENT PENDING', shot: 'tracking-mobile', detail: 'Customer tracking shows the delivered order. Notifications appeared, and a read notification remained read after an API reload. Cash collection was not simulated.' },
] as const

const lifecycle = ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'ASSIGNED_TO_DELIVERY', 'ACCEPTED_BY_DELIVERY', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED']
const filters = ['Latest', 'Order evidence', 'All', 'Customer', 'Admin', 'Delivery', 'Mobile', 'Tablet'] as const
type GalleryFilter = typeof filters[number]

function ShotMedia({ image, eager = false, className = '' }: { image: QuickBiteShot; eager?: boolean; className?: string }) {
  const [useOriginal, setUseOriginal] = useState(false)
  const [missing, setMissing] = useState(false)
  if (missing) return <div className={`qb-shot-missing ${className}`} role="img" aria-label={`${image.title} unavailable`}><ImageOff aria-hidden="true" /><span>Screenshot unavailable</span></div>
  return <div className={`qb-shot qb-shot--${image.device} ${className}`}>
    {image.device === 'desktop' && <div className="qb-browser-bar" aria-hidden="true"><span><i /><i /><i /></span> QUICKBITE / REAL APPLICATION</div>}
    <img src={useOriginal ? image.original : image.preview} alt={image.title} width={image.width} height={image.height} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => { if (useOriginal) setMissing(true); else setUseOriginal(true) }} />
  </div>
}

function SectionIntro({ number, label, title, children, id }: { number: string; label: string; title: string; children: string; id: string }) {
  return <Reveal className="case-section-heading"><p className="section-kicker"><span>{number}</span> / {label}</p><h2 id={id}>{title}</h2><p>{children}</p></Reveal>
}

export function QuickBiteCaseStudy() {
  const reduceMotion = useReducedMotion()
  const [architectureIndex, setArchitectureIndex] = useState(0)
  const [roleIndex, setRoleIndex] = useState(0)
  const [journeyIndex, setJourneyIndex] = useState(0)
  const [comparisonIndex, setComparisonIndex] = useState(0)
  const [device, setDevice] = useState<QuickBiteDevice>(() => window.matchMedia('(max-width: 700px)').matches ? 'mobile' : 'desktop')
  const [filter, setFilter] = useState<GalleryFilter>('Latest')
  const [visibleCount, setVisibleCount] = useState(6)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const isViewerOpen = viewerIndex !== null
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const roleRefs = useRef<(HTMLButtonElement | null)[]>([])
  const selectedImage = viewerIndex === null ? null : quickbiteShots[viewerIndex]
  const comparison = quickbiteComparisons[comparisonIndex]
  const comparisonImages = comparison.shots.map((id) => quickbiteById[id])
  const filtered = quickbiteShots.filter((image) => filter === 'All' || (filter === 'Latest' && image.id.startsWith('latest-')) || (filter === 'Order evidence' && !image.id.startsWith('latest-')) || image.role === filter.toLowerCase() || image.device === filter.toLowerCase())

  useEffect(() => { setCaseStudyMetadata('quickbite') }, [])
  useEffect(() => {
    const mobileLayout = window.matchMedia('(max-width: 700px)')
    const matchDeviceToLayout = () => setDevice(mobileLayout.matches ? 'mobile' : 'desktop')
    mobileLayout.addEventListener('change', matchDeviceToLayout)
    return () => mobileLayout.removeEventListener('change', matchDeviceToLayout)
  }, [])
  useEffect(() => {
    if (!isViewerOpen) return
    const dialog = dialogRef.current
    if (!dialog?.open) dialog?.showModal()
    const priorOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = priorOverflow }
  }, [isViewerOpen])

  function openViewer(image: QuickBiteShot, trigger: HTMLButtonElement) {
    triggerRef.current = trigger
    setViewerIndex(quickbiteShots.indexOf(image))
  }
  function closeViewer() { dialogRef.current?.close() }
  function changeViewer(direction: number) { setViewerIndex((current) => current === null ? 0 : (current + direction + quickbiteShots.length) % quickbiteShots.length) }
  function backToProjects(event: MouseEvent<HTMLAnchorElement>) {
    if (!document.referrer) return
    const previous = new URL(document.referrer)
    if (previous.origin === window.location.origin && previous.pathname === '/' && previous.search === '') { event.preventDefault(); window.history.back() }
  }
  function roleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % rolePanels.length : event.key === 'ArrowLeft' ? (index - 1 + rolePanels.length) % rolePanels.length : event.key === 'Home' ? 0 : event.key === 'End' ? rolePanels.length - 1 : null
    if (next !== null) { event.preventDefault(); setRoleIndex(next); roleRefs.current[next]?.focus() }
  }
  function previewButton(image: QuickBiteShot, label?: string) {
    return <button className="qb-preview-button" type="button" aria-label={`Enlarge ${image.title}`} onClick={(event) => openViewer(image, event.currentTarget)}><ShotMedia image={image} /><span className="qb-enlarge"><Maximize2 size={14} aria-hidden="true" /> {label ?? 'Enlarge'}</span></button>
  }

  return <div className="case-study quickbite-case">
    <section className="case-hero section-shell qb-hero" aria-labelledby="quickbite-title">
      <Reveal className="case-hero-copy">
        <a className="case-back-link" href="/#projects" onClick={backToProjects}><ArrowLeft size={16} aria-hidden="true" /> Back to projects</a>
        <p className="section-kicker"><span>INDIVIDUAL PROJECT</span> / FULL-STACK CASE STUDY</p>
        <h1 id="quickbite-title">Quick<span>Bite.</span></h1>
        <p className="case-hero-subtitle">Food Delivery System</p>
        <p className="case-hero-intro">An individual, AI-assisted engineering project spanning a responsive React storefront, Java 25 Spring Boot API, protected operations and an order lifecycle. I made the architecture and security decisions, implemented the system, tested it and deployed its frontend and API.</p>
        <div className="case-actions">{project.demoUrl && <a className="button button--primary" href={project.demoUrl} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={17} aria-hidden="true" /></a>}{project.repositoryUrl && <a className="button case-button--outline" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub repository <ArrowUpRight size={17} aria-hidden="true" /></a>}</div>
      </Reveal>
      <Reveal className="qb-hero-media" delay={0.08}><div className="qb-hero-screen"><ShotMedia image={quickbiteById['latest-beyond-desktop']} eager /></div><div className="qb-hero-phone"><ShotMedia image={quickbiteById['latest-beyond-mobile']} /></div><p>GENUINE CURRENT-UI CAPTURES · DESKTOP + MOBILE STORY</p></Reveal>
    </section>

    <div className="case-meta"><div className="section-shell case-meta-inner"><div><span>OWNERSHIP</span><strong>Independently developed</strong></div><div><span>APPLICATION</span><strong>Customer · Admin · Delivery</strong></div><div><span>EVIDENCE</span><strong>9 QA viewports · 1 local order journey</strong></div></div></div>

    <section className="case-section section-shell" aria-labelledby="qb-latest"><SectionIntro number="00" label="CURRENT INTERFACE" title="A fuller experience around the order." id="qb-latest">These are genuine Chrome captures from local visual QA of the newer interface. The public Login, Register and Beyond the Bite routes were also checked on the live site. Protected screens use fictional demo data.</SectionIntro><div className="qb-latest-grid">{[
      ['latest-beyond-desktop', 'FOOD STORY', 'A scroll-driven, four-chapter presentation, with a dedicated mobile composition.'],
      ['latest-login', 'ACCOUNT ENTRY', 'Cinematic glass-like Login and Register, with a customer or Delivery choice.'],
      ['latest-profile', 'PERSONALIZATION', 'Profile avatars or photos, account settings, and Light, Dark or System appearance.'],
      ['latest-admin', 'ROLE-AWARE OPERATIONS', 'Customer, Admin and Delivery dashboards connect orders, notifications and delivery work.'],
    ].map(([id, label, copy]) => <article key={id}><div>{previewButton(quickbiteById[id], 'Inspect capture')}</div><span>{label}</span><h3>{quickbiteById[id].title}</h3><p>{copy}</p></article>)}</div><a className="qb-latest-gallery-link" href="#qb-gallery" onClick={() => { setFilter('Latest'); setVisibleCount(6) }}>Browse all {quickbiteLatestShots.length} current-UI captures <ArrowRight size={16} aria-hidden="true" /></a></section>

    <section className="case-section section-shell" aria-labelledby="qb-overview"><SectionIntro number="01" label="PROJECT OVERVIEW" title="One application, three perspectives." id="qb-overview">A customer-facing storefront, protected operations screens and a Spring Boot API support the same persistent order lifecycle. The newer interface captures use fictional local QA data; the documented order journey used isolated H2 data.</SectionIntro><div className="case-two-column"><Reveal className="case-editorial-card"><span className="case-card-label">INDIVIDUAL BUILD</span><h3>Frontend through persistence.</h3><p>I implemented the React interfaces, REST controllers, service and repository layers, validation, access control, persistence and deployment configuration.</p></Reveal><Reveal className="case-editorial-card" delay={0.08}><span className="case-card-label">DOCUMENTED QA</span><h3>An order with a traceable outcome.</h3><p>A fictional two-item cash-on-delivery order was created and completed through local authenticated APIs. Delivery reached DELIVERED; payment remained PENDING.</p></Reveal></div></section>

    <section className="case-section case-section--soft" aria-labelledby="qb-contributions"><div className="section-shell"><SectionIntro number="02" label="MY CONTRIBUTIONS" title="The entire flow, independently built." id="qb-contributions">These are implementation areas documented by the source repository and local screenshot evidence, not claims about commercial usage.</SectionIntro><div className="qb-contribution-grid">{[
      ['CUSTOMER FRONTEND', 'Catalog, search, category filtering, cart, checkout, order history, tracking and notifications.'],
      ['ADMIN OPERATIONS', 'Dashboard, food CRUD, category management, order management and delivery assignment.'],
      ['DELIVERY OPERATIONS', 'Assigned orders, acceptance, delivery-state transitions and completed history.'],
      ['BACKEND ENGINEERING', 'REST controllers, services, repositories, validation, entities, authentication, authorization and order persistence.'],
      ['CLOUD DEPLOYMENT', 'Vercel frontend, Azure App Service API and TiDB Cloud database connectivity.'],
    ].map(([label, text], index) => <Reveal className="qb-contribution" key={label} delay={index * 0.04}><span>0{index + 1} / {label}</span><p>{text}</p></Reveal>)}</div></div></section>

    <section className="case-section section-shell" aria-labelledby="qb-stack"><SectionIntro number="03" label="TECHNOLOGY" title="A verified full-stack toolkit." id="qb-stack">The deployed stack and the isolated screenshot environment are identified separately.</SectionIntro><div className="qb-stack-grid">{[
      ['FRONTEND', 'React 19', 'Vite 8', 'React Router 7', 'Axios', 'JavaScript', 'CSS'],
      ['BACKEND', 'Java 25', 'Spring Boot 4.0.6', 'REST APIs', 'Jakarta Validation', 'Spring Data JPA', 'Hibernate'],
      ['SECURITY', 'JWT bearer sessions', 'BCrypt password hashing', 'Role-based access', 'Ownership checks'],
      ['DATA + HOSTING', 'TiDB Cloud', 'MySQL-compatible connection', 'Azure App Service', 'Vercel'],
    ].map(([label, ...items]) => <Reveal className="qb-stack-card" key={label}><h3>{label}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></Reveal>)}</div><p className="qb-stack-note">Local screenshot data used a disposable H2 database. H2 is not the deployed database.</p></section>

    <section className="case-section case-section--soft" aria-labelledby="qb-architecture"><div className="section-shell"><SectionIntro number="04" label="SYSTEM ARCHITECTURE" title="From interaction to persisted state." id="qb-architecture">Select a layer to inspect its responsibility. The security boundary spans the frontend session and protected API operations.</SectionIntro><div className="qb-architecture" aria-label="QuickBite architecture layers">{architecture.map((node, index) => <button key={node.label} type="button" className={architectureIndex === index ? 'qb-arch-node qb-arch-node--active' : 'qb-arch-node'} aria-pressed={architectureIndex === index} onClick={() => setArchitectureIndex(index)}><span>0{index + 1}</span><strong>{node.label}</strong><small>{node.short}</small></button>)}</div><div className="qb-arch-detail" aria-live="polite"><span>ACTIVE LAYER / 0{architectureIndex + 1}</span><h3>{architecture[architectureIndex].label}</h3><p>{architecture[architectureIndex].detail}</p></div><p className="qb-security-boundary">JWT bearer sessions · role restrictions · resource ownership checks · BCrypt password hashing</p></div></section>

    <section className="case-section section-shell" aria-labelledby="qb-engineering"><SectionIntro number="04A" label="ENGINEERING DECISIONS" title="Security belongs in the service boundary." id="qb-engineering">The React frontend uses the REST API; the Java 25 Spring Boot backend separates controllers, services and Spring Data JPA repositories. Hibernate maps persistent records to the deployed TiDB Cloud database.</SectionIntro>
      <div className="qb-flow-diagram" role="img" aria-label="React on Vercel sends REST requests to Spring Boot controllers on Azure, then service validation and transactions, JPA repositories, and TiDB Cloud"><span>REACT / VERCEL</span><b>→</b><span>REST CONTROLLER / AZURE</span><b>→</b><span>SERVICE + VALIDATION</span><b>→</b><span>JPA / HIBERNATE</span><b>→</b><span>TIDB CLOUD</span></div>
      <div className="qb-security-grid"><article><span>01 / AUTHENTICATION</span><h3>Who is requesting?</h3><p>BCrypt protects stored passwords. Signed JWT bearer tokens identify the session; the API restores it through <code>/api/auth/me</code>.</p></article><article><span>02 / AUTHORIZATION</span><h3>What may this role do?</h3><p>Backend rules restrict Customer, Admin and Delivery endpoints. Hiding a frontend button is not an access check.</p></article><article><span>03 / OWNERSHIP</span><h3>Which record belongs to them?</h3><p>Resource-level checks bind customer orders and delivery assignments to the authenticated principal before operations proceed.</p></article></div>
    </section>

    <section className="case-section case-section--soft" aria-labelledby="qb-processing"><div className="section-shell"><SectionIntro number="04B" label="ORDER PROCESSING" title="A transaction with guarded state changes." id="qb-processing">Checkout validates the cart and address, creates the order and items within a transaction, then persists state through repository operations. The source includes checkout locking and security tests; the old screenshot journey used isolated H2 data.</SectionIntro><div className="qb-flow-diagram" role="img" aria-label="Validate cart and address, lock and check available items, create order transaction, persist state, then notify and track"><span>VALIDATE INPUT</span><b>→</b><span>LOCK + CHECK ITEMS</span><b>→</b><span>CREATE ORDER</span><b>→</b><span>PERSIST STATE</span><b>→</b><span>NOTIFY + TRACK</span></div><div className="qb-security-grid"><article><span>DELIVERY APPROVAL</span><h3>Admin review and audit.</h3><p>The newer repository implements Admin-controlled Delivery account decisions and an audit trail. Its TiDB migration requires a reviewed backup, account decisions and a secure recovery build before backend rollout.</p></article><article><span>RECOVERY</span><h3>Keep security intact.</h3><p>The documented recovery path retains approval checks and the existing JWT secret; restoring an older backend would bypass the approval state.</p></article><article><span>ENGINEERING PRACTICE</span><h3>Decisions, tests, deployment.</h3><p>I developed this individual project with AI assistance while retaining responsibility for architecture, security requirements, testing and deployment. Repository tests cover security flows and order locking compatibility.</p></article></div></div></section>

    <section className="case-section section-shell" aria-labelledby="qb-roles"><SectionIntro number="05" label="THREE-ROLE EXPERIENCE" title="The same order, different responsibilities." id="qb-roles">Explore the real application surfaces for Customer, Admin and Delivery users.</SectionIntro><div className="qb-tabs" role="tablist" aria-label="Application roles">{rolePanels.map((role, index) => <button key={role.id} ref={(element) => { roleRefs.current[index] = element }} id={`qb-role-tab-${role.id}`} role="tab" aria-selected={roleIndex === index} aria-controls="qb-role-panel" tabIndex={roleIndex === index ? 0 : -1} onKeyDown={(event) => roleKeyDown(event, index)} onClick={() => setRoleIndex(index)}>{role.id.toUpperCase()}</button>)}</div><motion.div key={roleIndex} className="qb-role-panel" role="tabpanel" id="qb-role-panel" aria-labelledby={`qb-role-tab-${rolePanels[roleIndex].id}`} tabIndex={0} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}><div className="qb-role-copy"><span className="case-card-label">ROLE 0{roleIndex + 1} / 03</span><h3>{rolePanels[roleIndex].title}</h3><p>{rolePanels[roleIndex].description}</p><ul>{rolePanels[roleIndex].features.map((feature) => <li key={feature}>{feature}</li>)}</ul><div className="qb-role-contribution"><strong>MY IMPLEMENTATION</strong><p>{rolePanels[roleIndex].contribution}</p></div><a href="#qb-gallery" onClick={() => { setFilter(rolePanels[roleIndex].id === 'customer' ? 'Customer' : rolePanels[roleIndex].id === 'admin' ? 'Admin' : 'Delivery'); setVisibleCount(6) }}>See {rolePanels[roleIndex].id} screenshots <ArrowRight size={15} aria-hidden="true" /></a></div>{previewButton(quickbiteById[rolePanels[roleIndex].shot], 'Inspect screenshot')}</motion.div></section>

    <section className="case-section case-section--soft" aria-labelledby="qb-journey"><div className="section-shell"><SectionIntro number="06" label="LOCAL ORDER JOURNEY" title="Follow order #1 to delivery." id="qb-journey">This documented local demonstration used fictional records and cash on delivery. No money was collected or live card payment processed.</SectionIntro><div className="qb-order-receipt"><span>SMOKY DOUBLE BURGER <strong>Rs. 950.00</strong></span><span>TANDOORI CHICKEN PIZZA <strong>Rs. 2,250.00</strong></span><span>ORDER TOTAL <strong>Rs. 3,200.00</strong></span><span>PAYMENT <strong>CASH ON DELIVERY · PENDING</strong></span></div><div className="qb-journey-layout"><div className="qb-journey-steps" aria-label="Order journey stages">{journey.map((step, index) => <button type="button" key={step.title} className={journeyIndex === index ? 'qb-journey-step qb-journey-step--active' : 'qb-journey-step'} aria-pressed={journeyIndex === index} onClick={() => setJourneyIndex(index)}><span>0{index + 1}</span><strong>{step.title}</strong><small>{step.role}</small></button>)}</div><motion.div key={journeyIndex} className="qb-journey-detail" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} aria-live="polite"><span className="case-card-label">{journey[journeyIndex].role} / STAGE 0{journeyIndex + 1}</span><h3>{journey[journeyIndex].title}</h3><p>{journey[journeyIndex].detail}</p><div className="qb-stage-state">DOCUMENTED STATE <strong>{journey[journeyIndex].state}</strong></div>{previewButton(quickbiteById[journey[journeyIndex].shot], 'Inspect evidence')}<small>{quickbiteById[journey[journeyIndex].shot].caption}</small></motion.div></div><div className="qb-lifecycle"><h3>Persisted order lifecycle</h3><ol>{lifecycle.map((state, index) => <li key={state}><span>{String(index + 1).padStart(2, '0')}</span>{state}</li>)}</ol><p>Transitions were verified through the isolated local APIs. Not every state has an approved screenshot.</p></div></div></section>

    <section className="case-section section-shell" aria-labelledby="qb-responsive"><SectionIntro number="07" label="RESPONSIVE APPLICATION" title="Built for every screen." id="qb-responsive">Switch pages and device focus. The images are actual application captures; only available device views are offered.</SectionIntro><div className="qb-comparison-controls"><div aria-label="Page comparisons" className="qb-page-select">{quickbiteComparisons.map((item, index) => <button type="button" key={item.id} aria-pressed={comparisonIndex === index} onClick={() => { setComparisonIndex(index); if (!item.shots.some((id) => quickbiteById[id].device === device)) setDevice(quickbiteById[item.shots[0]].device) }}>{item.label}</button>)}</div><div aria-label="Device focus" className="qb-device-select">{comparisonImages.map((image) => <button type="button" key={image.device} aria-pressed={device === image.device} onClick={() => setDevice(image.device)}>{image.device}</button>)}</div></div><div className={`qb-comparison-grid qb-comparison-grid--${comparisonImages.length}`}>{comparisonImages.map((image) => <figure key={image.id} data-active={device === image.device}><div><span>{image.device.toUpperCase()} · {image.width} × {image.height}</span>{previewButton(image, 'Open original')}</div><figcaption>{image.caption}</figcaption></figure>)}</div><p className="qb-comparison-note">Home and Menu include desktop, tablet and mobile captures. Other comparisons use the approved desktop and mobile pair.</p></section>

    <section className="case-section case-section--soft" aria-labelledby="qb-responsive-evidence"><div className="section-shell"><SectionIntro number="08" label="RESPONSIVE QA" title="Nine measured viewports." id="qb-responsive-evidence">Home and Menu were checked for document-level overflow at every size below. Other authenticated screens were reviewed at selected widths.</SectionIntro><div className="qb-viewport-grid"><div><span>MOBILE / 2-COLUMN MENU</span><strong>360 × 800<br />375 × 812<br />390 × 844<br />430 × 932</strong><p>Fixed Customer and Delivery navigation; filter drawer; responsive cart and checkout.</p></div><div><span>TABLET / 3-COLUMN MENU</span><strong>768 × 1024<br />820 × 1180</strong><p>Home and catalog adapt without document-level overflow.</p></div><div><span>DESKTOP / 4–5 COLUMNS</span><strong>1366 × 768<br />1440 × 900<br />1920 × 1080</strong><p>Four food cards at 1366; five at 1440 and 1920. Admin uses a mobile navigation strip at narrow widths.</p></div></div></div></section>

    <section className="case-section section-shell" aria-labelledby="qb-backend"><SectionIntro number="09" label="BACKEND + SECURITY" title="The engineering behind the screens." id="qb-backend">The source documents a layered Spring Boot API, persistent entities and role-aware access checks.</SectionIntro><div className="qb-backend-grid">{[
      ['REST LAYERS', 'Controller → Service → Repository. Jakarta Validation checks inputs before service operations.'],
      ['PERSISTENCE', 'Documented entities: User, Category, FoodItem, CartItem, CustomerOrder, OrderItem, Notification, HomeCollection and FooterSetting.'],
      ['AUTHENTICATION', 'Signed JWT bearer sessions, BCrypt password hashing and session restoration through /api/auth/me.'],
      ['AUTHORIZATION', 'CUSTOMER, ADMIN and DELIVERY endpoint restrictions plus resource ownership checks.'],
      ['ORDER LIFECYCLE', 'Persistent status transitions and delivery assignment were exercised by the isolated order #1 run.'],
      ['NOTIFICATIONS', 'Customer, Admin and Delivery messages appeared. A read Customer notification stayed read after an API reload.'],
    ].map(([title, copy]) => <Reveal className="qb-backend-card" key={title}><span>{title}</span><p>{copy}</p></Reveal>)}</div></section>

    <section className="case-section case-section--soft" aria-labelledby="qb-deployment"><div className="section-shell"><SectionIntro number="10" label="DEPLOYMENT" title="A compact cloud footprint." id="qb-deployment">The public frontend, API health endpoint and repository were reachable during this review. HTTP 200 is not proof of a production checkout.</SectionIntro><div className="qb-deployment-flow"><div><span>01 / BROWSER</span><strong>Customer · Admin · Delivery</strong></div><div><span>02 / VERCEL</span><strong>React frontend</strong></div><div><span>03 / AZURE APP SERVICE</span><strong>Spring Boot API</strong></div><div><span>04 / TIDB CLOUD</span><strong>MySQL-compatible database</strong></div></div><p className="qb-local-note"><strong>LOCAL DEMONSTRATION</strong> React frontend + Spring Boot API + disposable H2 database. The later TiDB checkout locking fix was not exercised in that screenshot run.</p></div></section>

    <section className="case-section section-shell" id="qb-gallery" aria-labelledby="qb-gallery-title"><SectionIntro number="11" label="APPLICATION GALLERY" title="Inside the real application." id="qb-gallery-title">Browse current-interface captures and the earlier isolated order journey. Newer captures are WebP; older original PNGs open only in the viewer.</SectionIntro><div className="qb-filters" aria-label="Screenshot filters">{filters.map((item) => <button type="button" key={item} aria-pressed={filter === item} onClick={() => { setFilter(item); setVisibleCount(6) }}>{item}</button>)}</div><p className="qb-gallery-count" aria-live="polite">Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} screenshots · {filter}</p><div className="qb-gallery-grid">{filtered.slice(0, visibleCount).map((image) => <figure key={image.id}><div>{previewButton(image)}<span className="qb-gallery-tag">{image.role} / {image.device}</span></div><figcaption><strong>{image.title}</strong><span>{image.caption}</span></figcaption></figure>)}</div>{visibleCount < filtered.length && <button className="qb-load-more" type="button" onClick={() => setVisibleCount((count) => count + 6)}>Show more screenshots <ArrowRight size={16} aria-hidden="true" /></button>}</section>

    <dialog className="case-lightbox qb-lightbox" ref={dialogRef} aria-labelledby="qb-lightbox-title" onClose={() => { setViewerIndex(null); triggerRef.current?.focus() }} onClick={(event) => { if (event.target === event.currentTarget) closeViewer() }} onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.preventDefault(); changeViewer(-1) } else if (event.key === 'ArrowRight') { event.preventDefault(); changeViewer(1) } }}>
      {selectedImage && <div className="case-lightbox-content"><div className="case-lightbox-header"><div><span>QUICKBITE / IMAGE {String(viewerIndex! + 1).padStart(2, '0')} OF {quickbiteShots.length}</span><h2 id="qb-lightbox-title">{selectedImage.title}</h2></div><button type="button" className="case-lightbox-close" aria-label="Close image preview" onClick={closeViewer}><X size={22} aria-hidden="true" /></button></div><div className="qb-lightbox-image"><img src={selectedImage.original} alt={selectedImage.title} width={selectedImage.width} height={selectedImage.height} /></div><div className="qb-lightbox-footer"><p>{selectedImage.caption}</p><div><button type="button" onClick={() => changeViewer(-1)} aria-label="Previous screenshot"><ChevronLeft size={20} aria-hidden="true" /></button><button type="button" onClick={() => changeViewer(1)} aria-label="Next screenshot"><ChevronRight size={20} aria-hidden="true" /></button></div></div></div>}
    </dialog>

    <section className="case-section case-section--soft" aria-labelledby="qb-limits"><div className="section-shell"><SectionIntro number="12" label="EVIDENCE + LIMITS" title="What the captures establish." id="qb-limits">The screenshots show implemented interfaces and an isolated fictional order journey. They do not establish customer adoption, production transaction success or measured delivery times.</SectionIntro><div className="qb-limits-grid"><div><h3>Verified locally</h3><p>Order #1 moved from confirmation to delivery through authenticated local APIs. The nine Home/Menu viewport checks found no document-level overflow. A Customer notification kept its read state after reload.</p></div><div><h3>Known boundaries</h3><p>Cash on delivery remained pending; no cash or real card payment was collected. The confirmation wording is misleading, so that screen is excluded. Delivery dashboard vehicle fields have a known display issue; the newer capture is labeled accordingly. No standalone food-detail page exists. The H2 run did not test the later TiDB checkout locking fix.</p></div></div></div></section>

    <section className="case-section case-section--end" aria-labelledby="qb-end"><div className="section-shell case-end-inner"><Reveal><p className="section-kicker"><span>EXPLORE QUICKBITE</span></p><h2 id="qb-end">See the application and code.</h2><p>Open the live frontend or inspect the individual project repository. The documented order journey above used isolated local data.</p><div className="case-actions">{project.demoUrl && <a className="button button--primary" href={project.demoUrl} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={17} aria-hidden="true" /></a>}{project.repositoryUrl && <a className="button case-button--outline" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub repository <ArrowUpRight size={17} aria-hidden="true" /></a>}</div></Reveal><a className="case-back-link" href="/#projects" onClick={backToProjects}><ArrowLeft size={16} aria-hidden="true" /> Back to projects</a></div></section>
  </div>
}
