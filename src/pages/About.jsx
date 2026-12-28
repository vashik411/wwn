import { useEffect, useRef, useState } from 'react'
import { BadgeCheck, CalendarDays, Cable, Factory, Handshake, MessageCircle, UsersRound } from 'lucide-react'
import { business } from '../data/business.js'

const highlights = [
  { kind: 'stat', value: 15, suffix: '+', finalValue: '15+', label: 'Years of Experience', icon: CalendarDays },
  { kind: 'stat', value: 5000, suffix: '+', finalValue: '5,000+', label: 'Happy Customers', icon: UsersRound },
  { kind: 'brand', value: 'Micon Wires', label: 'RAW MATERIAL BRAND', icon: Cable },
  { kind: 'brand', value: 'Tata', label: 'RAW MATERIAL BRAND', icon: Factory },
  { kind: 'gsm', value: '100%', label: 'QUALITY SPECIFICATION', icon: BadgeCheck },
]

const philosophy = [
  {
    title: 'Quality First',
    description: 'We believe product quality is the foundation of every successful fencing project. We never compromise on the quality of our products.',
    icon: BadgeCheck,
  },
  {
    title: 'Customer Trust',
    description: 'Our long-standing customer relationships and repeat business reflect the trust customers place in our products and service.',
    icon: Handshake,
  },
  {
    title: 'Growth Through Recommendations',
    description: 'Our growth has been driven by customer satisfaction and word-of-mouth recommendations rather than extensive advertising.',
    icon: MessageCircle,
  },
]

function AboutHighlights({ progress }) {
  return (
    <section className="about-highlights" data-about-reveal aria-labelledby="about-highlights-title">
      <h2 className="about-visually-hidden" id="about-highlights-title">Company highlights</h2>
      {highlights.map(({ kind, value, suffix, finalValue, label, icon: Icon }) => (
        <article className={`about-highlight-card${kind === 'gsm' ? ' about-highlight-card-dark' : ''}`} data-about-reveal key={`${kind}-${label}-${value}`}>
          <span className="about-highlight-icon"><Icon size={24} strokeWidth={1.8} aria-hidden="true" /></span>
          <span className="about-highlight-divider" aria-hidden="true" />
          <div className="about-highlight-content">
            <span className="about-highlight-label">{label}</span>
            <strong className="about-highlight-value" aria-hidden={kind === 'stat'}>
              {kind === 'stat'
                ? `${Math.floor(value * progress).toLocaleString('en-US')}${suffix}`
                : kind === 'gsm'
                  ? <>{value} <span>GSM</span></>
                  : value}
            </strong>
            {kind === 'stat' && <span className="about-visually-hidden">{finalValue}</span>}
          </div>
        </article>
      ))}
    </section>
  )
}

export default function About() {
  const pageRef = useRef(null)
  const canAnimate = typeof window !== 'undefined'
    && 'IntersectionObserver' in window
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [statsProgress, setStatsProgress] = useState(canAnimate ? 0 : 1)

  useEffect(() => {
    const page = pageRef.current
    if (!page) return undefined

    const revealItems = [...page.querySelectorAll('[data-about-reveal]')]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'))
      return undefined
    }

    page.classList.add('about-motion-ready')
    let animationFrame
    let statsStarted = false
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return

        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)

        if (entry.target.classList.contains('about-highlights') && !statsStarted) {
          statsStarted = true
          const startedAt = performance.now()
          const animate = (now) => {
            const progress = Math.min((now - startedAt) / 1000, 1)
            setStatsProgress(progress)
            if (progress < 1) animationFrame = requestAnimationFrame(animate)
          }
          animationFrame = requestAnimationFrame(animate)
        }
      })
    }, { threshold: 0.15, rootMargin: '0px 0px -32px 0px' })

    revealItems.forEach((item) => observer.observe(item))
    return () => {
      observer.disconnect()
      cancelAnimationFrame(animationFrame)
      page.classList.remove('about-motion-ready')
    }
  }, [])

  return (
    <div className="about-page" ref={pageRef}>
      <section className="about-intro-section" id="about">
        <div className="wrap about-two-column-layout">
          <div className="about-left-column">
            <div className="about-intro-copy" data-about-reveal>
              <span className="eyebrow">ABOUT {business.name}</span>
              <h1>Built on <span>Quality</span>. Grown Through <span>Trust</span>.</h1>
              <p>WEAL WIRE NETTING has been a trusted manufacturer of chain-link fencing wire since 2011.</p>
              <p>With over 5,000 happy customers, we have built our reputation through quality products, customer satisfaction, and long-lasting trust.</p>
              <p>Our greatest achievement is the loyalty of our customers. Once customers experience our product quality and service, they continue to choose us and rarely look elsewhere.</p>
              <p>Since 2011, we have grown successfully without relying on advertisements or extensive publicity. Our quality, customer trust, and word-of-mouth recommendations have been the foundation of our growth.</p>
              <p>We never compromise on quality.</p>
            </div>

            <section className="about-philosophy-section" aria-labelledby="about-philosophy-title">
              <div className="about-section-heading" data-about-reveal>
                <span className="eyebrow">OUR PHILOSOPHY</span>
                <h2 id="about-philosophy-title">What Makes WEAL Different?</h2>
              </div>
              <div className="about-philosophy-grid">
                {philosophy.map(({ title, description, icon: Icon }) => (
                  <article className="about-feature-card" data-about-reveal key={title}>
                    <span className="about-feature-icon"><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <AboutHighlights progress={statsProgress} />
        </div>
      </section>
    </div>
  )
}
