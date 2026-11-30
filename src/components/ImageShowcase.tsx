import { useEffect, useRef, useState, useCallback } from 'react'
import Footer from './Footer'
import { useMediaQuery } from '../lib/useMediaQuery'
import LazyVideo from './ui/lazy-video'


// ─── Types ─────────────────────────────────────────────────────────────────────

interface Project {
  src: string
  title: string
  category: string
  year: string
  objectPosition?: string
}

// ─── Project data ──────────────────────────────────────────────────────────────

const PROJECTS: Project[] = [
  // [0] Cinematic hero — Perfume
  {
    src:            '/brand_assets/Perfume.webp',
    title:          'Midnight Perfume Brand Launch',
    category:       'Luxury Campaign',
    year:           '2026',
    objectPosition: 'center center',
  },
  // [1] Tall accent — Evy cream
  {
    src:            '/brand_assets/Evy_cream.webp',
    title:          'EVY Skincare Campaign',
    category:       'Beauty Advertising',
    year:           '2026',
    objectPosition: 'center top',
  },
  // [2] Wide cinematic — Taste summer
  {
    src:            '/brand_assets/Taste_summer.webp',
    title:          'Sahra Experiences',
    category:       'Travel Branding',
    year:           '2026',
    objectPosition: 'center center',
  },
  // [3] Left — H
  {
    src:            '/brand_assets/H.webp',
    title:          'Paradiso Holidays',
    category:       'Resort Branding',
    year:           '2026',
    objectPosition: 'center top',
  },
  // [4] Centre — Fefo
  {
    src:            '/brand_assets/Fefo.webp',
    title:          'Natural Juice Campaign',
    category:       'Product Advertising',
    year:           '2026',
    objectPosition: 'center center',
  },
]

// ─── Lightbox ─────────────────────────────────────────────────────────────────

function Lightbox({ src, title, category, onClose }: { src: string; title: string; category: string; onClose: () => void }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  function handleClose() {
    setVisible(false)
    setTimeout(onClose, 320)
  }

  return (
    <div
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `hsl(0 0% 0% / ${visible ? 0.92 : 0})`,
        backdropFilter: visible ? 'blur(12px)' : 'blur(0px)',
        transition: 'background 0.32s ease, backdrop-filter 0.32s ease',
        padding: 'clamp(1rem, 4vw, 3rem)',
        cursor: 'zoom-out',
      }}
    >
      {/* Close button */}
      <button
        onClick={handleClose}
        aria-label="Close"
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '1.5rem',
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: '1px solid hsl(0 0% 100% / 0.15)',
          background: 'hsl(0 0% 100% / 0.07)',
          color: 'var(--text-primary)',
          fontSize: '1.1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.32s ease, background 0.2s ease',
          backdropFilter: 'blur(8px)',
          zIndex: 10,
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'hsl(0 0% 100% / 0.16)' }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'hsl(0 0% 100% / 0.07)' }}
      >
        ✕
      </button>

      {/* Image container */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative',
          maxWidth: '90vw',
          maxHeight: '88vh',
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(20px)',
          transition: 'opacity 0.35s ease, transform 0.35s cubic-bezier(0.16,1,0.3,1)',
          cursor: 'default',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 40px 120px rgba(0,0,0,0.8), 0 0 0 1px hsl(0 0% 100% / 0.08)',
        }}
      >
        <img
          loading="lazy"
          decoding="async"
          src={src}
          alt={title}
          style={{
            display: 'block',
            maxWidth: '90vw',
            maxHeight: '85vh',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
          }}
        />

        {/* Caption bar */}
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          padding: '1.2rem 1.6rem',
          background: 'linear-gradient(to top, hsl(0 0% 0% / 0.75) 0%, transparent 100%)',
        }}>
          <p className="mobile-label-min" style={{ fontFamily: 'var(--font-label)', fontWeight: 500, fontSize: '0.75rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#A5B4FC', margin: '0 0 0.3rem' }}>
            {category}
          </p>
          <p style={{ fontFamily: 'var(--font-label)', fontWeight: 500, fontSize: 'clamp(0.9rem, 1.5vw, 1.05rem)', letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>
            {title}
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Scroll reveal hook ────────────────────────────────────────────────────────

function useScrollReveal(threshold = 0.08) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, visible }
}

// ─── Project card ──────────────────────────────────────────────────────────────

function ProjectCard({
  project,
  delay = 0,
  visible = true,
  style,
  onOpen,
}: {
  project: Project
  delay?: number
  visible?: boolean
  style?: React.CSSProperties
  onOpen?: () => void
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onOpen}
      style={{
        position: 'relative',
        borderRadius: '28px',
        overflow: 'hidden',
        border: `1px solid ${hovered ? 'rgba(165,180,252,0.18)' : 'hsl(0 0% 100% / 0.07)'}`,
        boxShadow: hovered
          ? '0 0 0 1px rgba(165,180,252,0.08), 0 32px 80px rgba(0,0,0,0.6)'
          : '0 16px 48px rgba(0,0,0,0.45)',
        transform: `translateY(${visible ? (hovered ? '-8px' : '0') : '36px'})`,
        opacity: visible ? 1 : 0,
        transition: `opacity 0.75s ease ${delay}ms, transform 0.75s cubic-bezier(0.16,1,0.3,1) ${delay}ms, border-color 0.4s ease, box-shadow 0.4s ease`,
        cursor: 'zoom-in',
        background: '#06100f',
        ...style,
      }}
    >
      {/* Image */}
      <img
        src={project.src}
        alt={project.title}
        loading="lazy"
        decoding="async"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: project.objectPosition ?? 'center center',
          transform: hovered ? 'scale(1.05)' : 'scale(1)',
          transition: 'transform 0.9s cubic-bezier(0.16,1,0.3,1)',
          display: 'block',
        }}
      />

      {/* Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 40%, hsl(0 0% 0% / 0.28) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Bottom gradient */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          height: '60%',
          background: 'linear-gradient(to top, hsl(0 0% 0% / 0.88) 0%, hsl(0 0% 0% / 0.4) 45%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Text */}
      <div
        style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          padding: 'clamp(1rem, 2vw, 1.6rem)',
          zIndex: 10,
        }}
      >
        <p className="mobile-label-min" style={{
          fontFamily: 'var(--font-label)',
          fontWeight: 500,
          fontSize: '0.75rem',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: '#A5B4FC',
          margin: '0 0 0.4rem',
        }}>
          {project.category} — {project.year}
        </p>
        <h3 style={{
          fontFamily: 'var(--font-heading)',
          fontWeight: 500,
          fontSize: 'clamp(0.9rem, 1.5vw, 1.1rem)',
          lineHeight: 1.25,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          margin: 0,
          opacity: 0.95,
        }}>
          {project.title}
        </h3>
      </div>
    </div>
  )
}

function WorkCTA() {
  const { ref, visible } = useScrollReveal(0.1)

  const item = (delay: number): React.CSSProperties => ({
    opacity:    visible ? 1 : 0,
    transform:  visible ? 'translateY(0)' : 'translateY(24px)',
    transition: `opacity 0.8s ease ${delay}ms, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
  })

  return (
    <section
      ref={ref}
      style={{
        background: '#010709',
        borderTop: '1px solid transparent',
        padding: 'clamp(6rem, 12vw, 10rem) clamp(1.5rem, 3.5vw, 3rem)',
      }}
    >
      <div style={{ maxWidth: '54rem', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <p className="section-label section-label--periwinkle" style={{ ...item(0), marginBottom: '1.8rem' }}>
          Start a Project
        </p>

        <h2
          style={{
            ...item(140),
            fontFamily: 'var(--font-heading)',
            fontWeight: 500,
            fontSize: 'clamp(2.2rem, 5.5vw, 4.4rem)',
            lineHeight: 1.07,
            letterSpacing: '-0.04em',
            color: 'var(--text-primary)',
            marginBottom: '1.8rem',
          }}
        >
          Let&apos;s build work{' '}
          <em style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontWeight: 500, color: '#A5B4FC' }}>
            people remember.
          </em>
        </h2>

        <div aria-hidden="true" style={{ ...item(220), width: '2.5rem', height: '1px', background: 'rgba(165,180,252,0.45)', marginBottom: '1.8rem' }} />

        <p
          style={{
            ...item(280),
            fontFamily: 'var(--font-body)',
            fontWeight: 500,
            fontSize: 'clamp(0.88rem, 1.4vw, 1rem)',
            lineHeight: 1.9,
            color: 'var(--text-body)',
            maxWidth: '38rem',
            marginBottom: 'clamp(2.5rem, 5vw, 3.8rem)',
          }}
        >
          Whether you need a brand campaign, digital launch, visual system, or
          content-led creative direction, we&apos;ll help shape the idea into something
          polished, purposeful, and ready to perform.
        </p>

        <div style={{ ...item(420), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
          <a
            href="mailto:hello@weavyautomation.com"
            className="font-body btn-glow-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium"
            style={{ whiteSpace: 'nowrap', textDecoration: 'none' }}
          >
            Book a discovery call
          </a>
          <a
            href="mailto:hello@weavyautomation.com"
            className="font-body inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-[#A5B4FC]/40 hover:text-white transition-colors duration-300 [overflow-wrap:anywhere]"
            style={{ fontSize: 'clamp(0.875rem, 1.2vw, 0.9rem)', color: 'var(--text-body)' }}
          >
            hello@weavyautomation.com
          </a>
        </div>
      </div>
    </section>
  )
}

// ─── Testimonial section ───────────────────────────────────────────────────────

function WorkTestimonial() {
  const { ref, visible } = useScrollReveal(0.1)
  const [starsVis,  setStarsVis]  = useState(false)
  const [quoteVis,  setQuoteVis]  = useState(false)
  const [clientVis, setClientVis] = useState(false)

  useEffect(() => {
    if (!visible) return
    setTimeout(() => setStarsVis(true),  100)
    setTimeout(() => setQuoteVis(true),  380)
    setTimeout(() => setClientVis(true), 720)
  }, [visible])

  return (
    <section
      ref={ref}
      style={{
        background: '#010709',
        borderTop: '1px solid transparent',
        padding: 'clamp(5rem, 10vw, 9rem) clamp(1.5rem, 3.5vw, 3rem)',
      }}
    >
      <div style={{ maxWidth: '1480px', margin: '0 auto' }}>

        {/* Stars */}
        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
            marginBottom: 'clamp(2rem, 4vw, 3.2rem)',
            opacity: starsVis ? 1 : 0,
            transform: starsVis ? 'translateY(0)' : 'translateY(12px)',
            transition: 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <svg
              key={i}
              width="16" height="16" viewBox="0 0 24 24"
              fill="#A5B4FC"
              style={{
                opacity: starsVis ? 1 : 0,
                transition: `opacity 0.4s ease ${i * 80}ms`,
              }}
            >
              <path d="M12 2l2.9 6.26L22 9.27l-5 5.14 1.18 7.23L12 18.4l-6.18 3.24L7 14.41 2 9.27l7.1-1.01L12 2z"/>
            </svg>
          ))}
        </div>

        {/* Quote */}
        <blockquote
          style={{
            fontFamily: 'var(--font-body)',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 'clamp(1.7rem, 4vw, 3.4rem)',
            lineHeight: 1.18,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
            maxWidth: '56rem',
            margin: '0 0 clamp(2rem, 4vw, 3rem)',
            opacity: quoteVis ? 1 : 0,
            transform: quoteVis ? 'translateY(0)' : 'translateY(28px)',
            transition: 'opacity 0.9s ease, transform 0.9s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          &ldquo;A rare mix of strategy, taste, and execution. The work felt premium from
          the first concept and translated beautifully across every digital touchpoint.&rdquo;
        </blockquote>

        {/* Client */}
        <div
          style={{
            opacity: clientVis ? 1 : 0,
            transform: clientVis ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 0.75s ease, transform 0.75s cubic-bezier(0.16,1,0.3,1)',
            marginBottom: 'clamp(3rem, 6vw, 5rem)',
          }}
        >
          <p style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 500,
            fontSize: 'clamp(0.9rem, 1.4vw, 1.05rem)',
            letterSpacing: '0.01em',
            color: 'var(--text-primary)',
            margin: '0 0 0.3rem',
          }}>
            Amira Hassan
          </p>
          <p style={{
            fontFamily: 'var(--font-label)',
            fontWeight: 500,
            fontSize: 'clamp(0.78rem, 1.1vw, 0.88rem)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'rgba(165,180,252,0.72)',
            margin: 0,
          }}>
            Founder at Vela Studio
          </p>
        </div>

        {/* Divider */}
        <div
          aria-hidden="true"
          style={{
            height: '1px',
            background: 'rgba(165,180,252,0.10)',
            opacity: clientVis ? 1 : 0,
            transition: 'opacity 0.8s ease 0.2s',
          }}
        />

      </div>
    </section>
  )
}

// ─── Philosophy data ───────────────────────────────────────────────────────────

const PHILOSOPHY_POINTS = [
  {
    num:   '01',
    title: 'Strategy before visuals',
    body:  'We define the message, audience, and creative direction before anything is designed.',
  },
  {
    num:   '02',
    title: 'Design with commercial intent',
    body:  'Every visual decision supports recognition, trust, engagement, or conversion.',
  },
  {
    num:   '03',
    title: 'Built for every touchpoint',
    body:  'We create assets that work across web, social, campaigns, print, and brand systems.',
  },
]

// ─── Philosophy row ─────────────────────────────────────────────────────────────

function PhilosophyRow({
  num, title, body, visible, delay,
}: {
  num: string; title: string; body: string; visible: boolean; delay: number
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'grid',
        gridTemplateColumns: '3rem 1fr',
        gap: '0 2rem',
        padding: 'clamp(1.4rem, 2.5vw, 2rem) 0',
        borderBottom: '1px solid rgba(165,180,252,0.10)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
        cursor: 'default',
      }}
    >
      {/* Number */}
      <span
        style={{
          fontFamily: 'var(--font-label)',
          fontWeight: 500,
          fontSize: '0.75rem',
          letterSpacing: '0.06em',
          color: '#A5B4FC',
          textShadow: '0 0 10px rgba(165,180,252,0.10)',
          paddingTop: '0.18rem',
          transition: 'color 0.35s ease',
          lineHeight: 1,
        }}
      >
        {num}
      </span>

      <div>
        {/* Accent line */}
        <div
          aria-hidden="true"
          style={{
            width: hovered ? '2rem' : '1.2rem',
            height: '1px',
            background: hovered ? 'rgba(165,180,252,0.7)' : 'rgba(165,180,252,0.25)',
            marginBottom: '0.75rem',
            transition: 'width 0.4s ease, background 0.35s ease',
          }}
        />
        <h3
          className="m-champagne-title"
          style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 500,
            fontSize: 'clamp(0.95rem, 1.6vw, 1.12rem)',
            lineHeight: 1.3,
            letterSpacing: '-0.02em',
            color: hovered ? '#fff' : '#F2F5F8',
            marginBottom: '0.6rem',
            transition: 'color 0.3s ease',
          }}
        >
          {title}
        </h3>
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 500,
            fontSize: 'clamp(0.82rem, 1.25vw, 0.92rem)',
            lineHeight: 1.85,
            color: 'var(--text-description)',
            margin: 0,
          }}
        >
          {body}
        </p>
      </div>
    </div>
  )
}

// ─── Project Philosophy section ─────────────────────────────────────────────────

function ProjectPhilosophy() {
  const left  = useScrollReveal(0.08)
  const right = useScrollReveal(0.08)

  const [rowVisible, setRowVisible] = useState([false, false, false])
  useEffect(() => {
    if (!right.visible) return
    PHILOSOPHY_POINTS.forEach((_, i) => {
      setTimeout(() => {
        setRowVisible(prev => { const n = [...prev]; n[i] = true; return n })
      }, 200 + i * 140)
    })
  }, [right.visible])

  return (
    <section
      style={{
        background: '#010709',
        borderTop: '1px solid transparent',
        padding: 'clamp(5rem, 10vw, 9rem) clamp(1.5rem, 3.5vw, 3rem)',
      }}
    >
      {/* Grain texture */}
      <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0 }}>
        <filter id="pp-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" result="n"/>
          <feColorMatrix type="saturate" values="0" in="n"/>
        </filter>
      </svg>

      <div
        style={{
          maxWidth: '1480px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 'clamp(3rem, 8vw, 7rem)',
          alignItems: 'start',
        }}
      >

        {/* ── LEFT: label + headline ── */}
        <div
          ref={left.ref}
          style={{
            opacity: left.visible ? 1 : 0,
            transform: left.visible ? 'translateY(0)' : 'translateY(32px)',
            transition: 'opacity 0.85s ease, transform 0.85s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          {/* Label */}
          <p className="mobile-label-min"
            style={{
              fontFamily: 'var(--font-label)',
              fontWeight: 500,
              fontSize: '0.75rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#A5B4FC',
              marginBottom: '1.8rem',
            }}
          >
            The Thinking Behind the Work
          </p>

          {/* Headline */}
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 500,
              fontSize: 'clamp(1.8rem, 3.6vw, 3.1rem)',
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              color: 'var(--text-primary)',
              marginBottom: '2.2rem',
            }}
          >
            We don&apos;t just make things look{' '}
            <em
              style={{
                fontFamily: 'var(--font-body)',
                fontStyle: 'italic',
                fontWeight: 500,
                color: '#A5B4FC',
              }}
            >
              good —
            </em>
            <br />
            we build visual systems with{' '}
            <em
              style={{
                fontFamily: 'var(--font-body)',
                fontStyle: 'italic',
                fontWeight: 500,
                color: '#A5B4FC',
              }}
            >
              purpose.
            </em>
          </h2>

          {/* Thin cyan rule */}
          <div
            aria-hidden="true"
            style={{
              width: '2.5rem',
              height: '1px',
              background: 'rgba(165,180,252,0.4)',
            }}
          />
        </div>

        {/* ── RIGHT: paragraph + numbered points ── */}
        <div ref={right.ref}>
          {/* Paragraph */}
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 'clamp(0.88rem, 1.4vw, 1rem)',
              lineHeight: 1.9,
              color: 'var(--text-body)',
              marginBottom: 'clamp(2rem, 4vw, 3rem)',
              opacity: right.visible ? 1 : 0,
              transform: right.visible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'opacity 0.8s ease 0.1s, transform 0.8s cubic-bezier(0.16,1,0.3,1) 0.1s',
            }}
          >
            Every project starts with clarity: what the brand needs to say, who it needs
            to reach, and how the visual system should make people feel. From strategy to
            final execution, we design work that feels polished, intentional, and built to
            perform across every platform.
          </p>

          {/* Numbered rows */}
          <div style={{ borderTop: '1px solid rgba(165,180,252,0.10)' }}>
            {PHILOSOPHY_POINTS.map((point, i) => (
              <PhilosophyRow
                key={point.num}
                {...point}
                visible={rowVisible[i]}
                delay={i * 140}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}

// ─── Gallery section ───────────────────────────────────────────────────────────

function WorkGallery() {
  const header = useScrollReveal(0.06)
  const row1   = useScrollReveal(0.04)
  const row2   = useScrollReveal(0.04)
  const row3   = useScrollReveal(0.04)

  const [lightbox, setLightbox] = useState<Project | null>(null)
  const openLightbox  = useCallback((p: Project) => setLightbox(p), [])
  const closeLightbox = useCallback(() => setLightbox(null), [])

  const [cv1, setCv1] = useState([false, false])
  const [cv2, setCv2] = useState([false, false])
  const [cv3, setCv3] = useState([false, false])

  useEffect(() => {
    if (!row1.visible) return
    setTimeout(() => setCv1([true, false]), 0)
    setTimeout(() => setCv1([true, true]),  120)
  }, [row1.visible])

  useEffect(() => {
    if (!row2.visible) return
    setTimeout(() => setCv2([true, false]), 0)
    setTimeout(() => setCv2([true, true]),  140)
  }, [row2.visible])

  useEffect(() => {
    if (!row3.visible) return
    setTimeout(() => setCv3([true, false]), 0)
    setTimeout(() => setCv3([true, true]),  110)
  }, [row3.visible])

  return (
    <>
    {lightbox && (
      <Lightbox
        src={lightbox.src}
        title={lightbox.title}
        category={lightbox.category}
        onClose={closeLightbox}
      />
    )}

    <section style={{ background: '#010709', borderTop: '1px solid transparent' }}>
      <div style={{ maxWidth: '1520px', margin: '0 auto', padding: 'clamp(5rem, 9vw, 8rem) clamp(1.5rem, 3.5vw, 3rem)' }}>

        {/* ── Section header ── */}
        <div
          ref={header.ref}
          style={{
            maxWidth: '58rem',
            marginBottom: 'clamp(3.5rem, 6vw, 5.5rem)',
            opacity: header.visible ? 1 : 0,
            transform: header.visible ? 'translateY(0)' : 'translateY(28px)',
            transition: 'opacity 0.9s ease, transform 0.9s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          <p className="mobile-label-min" style={{
            fontFamily: 'var(--font-label)',
            fontWeight: 500,
            fontSize: '0.75rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#A5B4FC',
            marginBottom: '1.6rem',
          }}>
            Selected Work
          </p>

          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 500,
            fontSize: 'clamp(2rem, 4.2vw, 3.6rem)',
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
            marginBottom: '1.6rem',
          }}>
            Campaigns crafted to look premium,{' '}
            <em style={{
              fontFamily: 'var(--font-body)',
              fontStyle: 'italic',
              fontWeight: 500,
              color: '#A5B4FC',
            }}>
              move fast,
            </em>
            {' '}and refuse to be ordinary.
          </h2>

          <div aria-hidden="true" style={{ width: '2.5rem', height: '1px', background: 'rgba(165,180,252,0.35)', marginBottom: '1.6rem' }} />

          <p style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 500,
            fontSize: 'clamp(0.86rem, 1.35vw, 0.98rem)',
            lineHeight: 1.9,
            color: 'var(--text-body)',
            maxWidth: '40rem',
          }}>
            A curated selection of brand visuals, campaign systems, product launches,
            and digital storytelling created for modern businesses that want to stand out.
          </p>
        </div>

        {/* ══════════════════════════════════════════════════
            DESKTOP EDITORIAL BENTO  (≥ 1024 px)
            ──────────────────────────────────────────────────
            12-col grid, 3 row bands:

            Row 1 — 520px
              Perfume     col 1–8   (cinematic large hero)
              Evy cream   col 8–13  (tall accent portrait)

            Row 2 — 400px
              Taste_summer  col 1–13  (full-width cinematic)

            Row 3 — 380px
              Paradiso (H.png)   col 1–7   (reflowed after removing Baaris)
              Natural Juice      col 7–13  (reflowed after removing A6 Flyer)
        ══════════════════════════════════════════════════ */}

        {/* ─── DESKTOP layout ─── */}
        <div ref={row1.ref}>
          <style>{`
            @media (min-width: 1024px) {
              .wg-desktop { display: grid !important; }
              .wg-mobile  { display: none !important; }
              .wg-tablet  { display: none !important; }
            }
            @media (min-width: 640px) and (max-width: 1023px) {
              .wg-tablet  { display: grid !important; }
              .wg-desktop { display: none !important; }
              .wg-mobile  { display: none !important; }
            }
            @media (max-width: 639px) {
              .wg-mobile  { display: flex !important; }
              .wg-desktop { display: none !important; }
              .wg-tablet  { display: none !important; }
            }
          `}</style>

          {/* ─── Desktop bento ─── */}
          <div
            className="wg-desktop"
            style={{
              display: 'none',
              gridTemplateColumns: 'repeat(12, 1fr)',
              gridTemplateRows: '520px 400px 380px',
              gap: '14px',
            }}
          >
            {/* Perfume — large hero col 1–8 row 1 */}
            <div style={{ gridColumn: '1 / 8', gridRow: '1 / 2' }}>
              <ProjectCard project={PROJECTS[0]} delay={0} visible={cv1[0]} style={{ height: '100%' }} onOpen={() => openLightbox(PROJECTS[0])} />
            </div>

            {/* Evy cream — tall col 8–13 row 1 */}
            <div style={{ gridColumn: '8 / 13', gridRow: '1 / 2' }}>
              <ProjectCard project={PROJECTS[1]} delay={120} visible={cv1[1]} style={{ height: '100%' }} onOpen={() => openLightbox(PROJECTS[1])} />
            </div>

            {/* Taste summer — full-width cinematic row 2 */}
            <div ref={row2.ref} style={{ gridColumn: '1 / 13', gridRow: '2 / 3' }}>
              <ProjectCard project={PROJECTS[2]} delay={0} visible={cv2[0]} style={{ height: '100%' }} onOpen={() => openLightbox(PROJECTS[2])} />
            </div>

            {/* Row 3 — two equal cards, reflowed to fill the row after removing Baaris */}
            <div ref={row3.ref} style={{ gridColumn: '1 / 7', gridRow: '3 / 4' }}>
              <ProjectCard project={PROJECTS[3]} delay={0}   visible={cv3[0]} style={{ height: '100%' }} onOpen={() => openLightbox(PROJECTS[3])} />
            </div>
            <div style={{ gridColumn: '7 / 13', gridRow: '3 / 4' }}>
              <ProjectCard project={PROJECTS[4]} delay={110} visible={cv3[1]} style={{ height: '100%' }} onOpen={() => openLightbox(PROJECTS[4])} />
            </div>
          </div>

          {/* ─── Tablet 2-col ─── */}
          <div
            className="wg-tablet"
            style={{ display: 'none', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
          >
            {/* Full-width hero */}
            <div style={{ gridColumn: '1 / 3', height: '380px' }}>
              <ProjectCard project={PROJECTS[0]} delay={0} visible={true} style={{ height: '100%' }} onOpen={() => openLightbox(PROJECTS[0])} />
            </div>
            {[1,2,3,4].map((idx, i) => (
              <div key={idx} style={{ height: '280px' }}>
                <ProjectCard project={PROJECTS[idx]} delay={(i+1)*80} visible={true} style={{ height: '100%' }} onOpen={() => openLightbox(PROJECTS[idx])} />
              </div>
            ))}
          </div>

          {/* ─── Mobile single-col ─── */}
          <div
            className="wg-mobile"
            style={{ display: 'none', flexDirection: 'column', gap: '12px' }}
          >
            {PROJECTS.map((p, i) => (
              <div key={i} style={{ height: i === 0 ? '300px' : '240px' }}>
                <ProjectCard project={p} delay={i * 60} visible={true} style={{ height: '100%' }} onOpen={() => openLightbox(p)} />
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
    </>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

const WORK_HERO_SRC = '/brand_assets/section-work-2560.mp4'
const WORK_HERO_MOBILE_SRC = '/brand_assets/section-work-phone.mp4'
const WORK_HERO_POSTER = '/brand_assets/section-work-poster.webp'

// Phone/tablet hero: the desktop video has its heading baked into the left
// half, so on a narrow screen it gets cropped / shrunk to an unreadable size.
// Below 1024px the heading is real text instead (tablet: text | visual
// columns), and the video is cropped to just its 3D visual (the right ~36% of
// the frame), feathered into the background.
const EDGE_FADE =
  'linear-gradient(to bottom, transparent 0%, #000 16%, #000 78%, transparent 100%),' +
  'linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)'

function WorkHero() {
  return (
    <div className="max-w-[88rem] mx-auto px-6 md:px-10 md:pb-16 md:grid md:grid-cols-[1.1fr_1fr] md:items-center md:gap-6 lg:px-16 lg:pb-8" style={{ paddingTop: '104px' }}>
      <div>
      <p
        className="mobile-label-min"
        style={{ fontFamily: 'var(--font-body)', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-description)', margin: '0 0 0.6rem' }}
      >
        Our work
      </p>
      <h1
        style={{
          fontFamily: 'var(--font-heading)', fontWeight: 500,
          fontSize: 'clamp(2.35rem, 5.4vw, 4.75rem)', lineHeight: 1.08, letterSpacing: '-0.03em',
          color: '#F8FAFC', margin: 0,
        }}
      >
        Digital Marketing Portfolio
      </h1>
      <p
        style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '16px', lineHeight: 1.7, color: 'var(--text-description)', margin: '1rem 0 0', maxWidth: '34rem' }}
      >
        Brand campaigns, product launches and creative systems, designed to look premium and work across every platform.
      </p>
      </div>

      <div
        aria-hidden="true"
        className="relative mx-auto"
        style={{
          width: '100%', maxWidth: 'min(100%, 560px)', aspectRatio: '1 / 1', overflow: 'hidden', marginTop: '1.25rem',
          // Two edge fades intersected, so all four sides dissolve into the
          // page background (the video's own backdrop is a lighter navy).
          WebkitMaskImage: EDGE_FADE, maskImage: EDGE_FADE,
          WebkitMaskComposite: 'source-in', maskComposite: 'intersect',
        }}
      >
        {/* Frame is ~2:1 (4032×2056); the visual spans x≈57–93%, y≈3–76%. Scale so that
            span fills the square (with a little air) and offset it into view. */}
        <LazyVideo
          eager
          src={WORK_HERO_SRC}
          mobileSrc={WORK_HERO_MOBILE_SRC}
          poster={WORK_HERO_POSTER}
          style={{ position: 'absolute', width: '250%', maxWidth: 'none', height: 'auto', aspectRatio: '4032 / 2056', left: '-136%', top: '-1%' }}
        />
      </div>
    </div>
  )
}

const WORK_STORY_SRC = '/brand_assets/HERO_SECTION2-1920.mp4'
const WORK_STORY_MOBILE_SRC = '/brand_assets/HERO_SECTION2-phone.mp4'
const WORK_STORY_POSTER = '/brand_assets/HERO_SECTION2-poster.webp'
// Desktop only: the same video with a stray picture-in-picture box (baked into
// the bottom-left corner, under the copy) blended into black. Phones/tablets
// crop that corner out, so they keep the files above unchanged.
const WORK_STORY_DESKTOP_SRC = '/brand_assets/HERO_SECTION2-clean-1920.mp4'
const WORK_STORY_DESKTOP_POSTER = '/brand_assets/HERO_SECTION2-clean-poster.webp'

// Phone version of the "Every project begins with a single question" video:
// its copy is baked into the left ~30% of the 16:9 frame (≈5–12px on a
// phone), so below 1024px it becomes live text and the video is cropped to
// the studio scene (x 36–100%, full height ≈ 1.14:1).
function WorkStoryPhone() {
  return (
    <div className="px-6 md:px-10 md:grid md:grid-cols-[1fr_1.15fr] md:items-center md:gap-8">
      <div>
      <p className="mobile-label-min" style={{ fontFamily: 'var(--font-body)', fontWeight: 500, color: 'var(--text-description)', lineHeight: 1.5, margin: '0 0 1.4rem' }}>
        Work made to be remembered.<br />Brands built to lead.
      </p>
      <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 500, fontSize: 'clamp(2rem, 8.4vw, 2.6rem)', lineHeight: 1.08, color: '#EDEAE4', margin: 0 }}>
        Every project begins with a single question —{' '}
        <em style={{ fontStyle: 'italic' }}>what does this brand deserve to become?</em>
      </h2>
      <p style={{ fontSize: '16px', lineHeight: 1.65, color: 'var(--text-description)', margin: '1.2rem 0 0', maxWidth: '26rem' }}>
        We answer it through strategy, craft, and relentless attention to detail.
      </p>
      <span aria-hidden="true" style={{ display: 'block', width: '60%', height: 1, background: 'rgba(235,240,242,0.35)', margin: '1.6rem 0 1.75rem' }} />
      </div>
      <div aria-hidden="true" style={{ position: 'relative', width: '100%', aspectRatio: '1.138 / 1', overflow: 'hidden', borderRadius: '0.75rem' }}>
        <LazyVideo
          src={WORK_STORY_SRC}
          mobileSrc={WORK_STORY_MOBILE_SRC}
          poster={WORK_STORY_POSTER}
          style={{ position: 'absolute', top: 0, left: '-56.25%', width: '156.25%', maxWidth: 'none', height: 'auto', aspectRatio: '16 / 9' }}
        />
      </div>
    </div>
  )
}

export default function ImageShowcase() {
  // Phones + tablets: the baked-in video copy is ≤10px below 1024px
  const isPhone = useMediaQuery('(max-width: 1023px)')
  return (
    <>
      {/* ── Hero ── */}
      <section
        id="work"
        className="relative w-full overflow-hidden pb-4 sm:pb-6 lg:pb-0 lg:h-auto"
        style={{ background: '#010709' }}
      >
        {/* Real text beside the 3D visual at every width: the video's baked-in
            copy is cropped out rather than shown. */}
        <WorkHero />

        {/* Bottom fade into next section */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: '120px', zIndex: 1,
            background: 'linear-gradient(to bottom, transparent, #010709)',
            pointerEvents: 'none',
          }}
        />
      </section>

      {/* ── Section 1 — Video showcase ── */}
      <section
        className="relative w-full overflow-hidden"
        style={{ background: '#010709', padding: 'clamp(1.5rem, 3vw, 2.5rem) 0' }}
      >
        {isPhone ? <WorkStoryPhone /> : (
        <div className="relative max-w-[109rem] mx-auto px-[4px] sm:px-[7px] lg:px-8">
          <LazyVideo
            src={WORK_STORY_DESKTOP_SRC}
            poster={WORK_STORY_DESKTOP_POSTER}
            style={{
              display: 'block',
              width: '100%',
              height: 'auto',
              aspectRatio: '16 / 9',
              objectFit: 'cover',
              objectPosition: 'center center',
              borderRadius: '0.75rem',
            }}
          />
        </div>
        )}

        {/* Bottom blend into gallery */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px',
            background: 'linear-gradient(to bottom, transparent, #010709)',
            pointerEvents: 'none', zIndex: 2,
          }}
        />
      </section>

      {/* ── Premium Work Gallery ── */}
      <WorkGallery />

      {/* ── Project Philosophy ── */}
      <ProjectPhilosophy />

      {/* ── Testimonial ── */}
      <WorkTestimonial />

      {/* ── Email contact ── */}
      <WorkCTA />

      {/* ── Contact / Footer ── */}
      <Footer
        eyebrow="Start a project"
        heading={<>
          Ready to create something worth{' '}
          <em style={{
            fontFamily: 'var(--font-body)', fontStyle: 'italic', fontWeight: 500,
            background: 'linear-gradient(90deg, #F2F5F8 0%, #D2DAFE 45%, #A5B4FC 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            color: 'transparent',
            textShadow: '0 0 24px rgba(165,180,252,0.16)',
          }}>
            remembering
          </em>?
        </>}
        subtext="From campaign visuals to bespoke websites and social content, tell us what you need and we'll shape it into work that gets noticed."
        ctaLabel="Start a Project"
        ctaHref="/contact"
        ctaVariant="primary"
      />
    </>
  )
}
