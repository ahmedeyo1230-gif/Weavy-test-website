import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useLenis } from 'lenis/react'
import weavyLogo from '../assets/weavy-logo-288.webp'
import { goToPath } from '../lib/navigation'
import { isServicesPath, normalisePath } from '../lib/servicePages'
import { prefersLiteVideo } from '../lib/liteVideo'

// Self-hosted hero wave: the underwater "looking up" swell, animated from a 4K
// source with light rays and surface shimmer. The clip is a seamless ~11 s
// cycle, so the loop has no visible restart.
// Phones and tablets get the lighter 1280 file; larger screens the 2560 one.
// (Every footer uses the same files, so they are usually cached by then.)
const HERO_VIDEO_SRC = '/brand_assets/hero-wave-vfx-2560.mp4'
const HERO_VIDEO_MOBILE_SRC = '/brand_assets/hero-wave-vfx-1280.mp4'
const HERO_POSTER = '/brand_assets/hero-wave-vfx-poster.webp'

// Rotating second half of the hero subhead, after the static "— " dash.
const ROTATING_SUBHEAD_PHRASES = [
  'handled automatically.',
  'while you focus on growth.',
  'without hiring more staff.',
  'running 24/7, no breaks.',
  'from day one.',
]

// Gradient treatment for the two highlighted phrases in the hero paragraph —
// brighter/more saturated than the old muted cyan so it doesn't read dim on black.
const heroSubheadHighlight = {
  background: 'linear-gradient(90deg, #EAFBFF 0%, #38CFFF 55%, #C3B8FF 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  color: 'transparent',
} as const

// The headline's italic accent ("Automation." / "Creative."): solid premium
// ice blue, no gradient or glow. Instrument Serif ships in a single weight
// (400), so a hairline stroke in the same colour adds a touch of weight
// instead of the browser's smeared faux-bold; it scales with the font size.
// The soft dark shadow keeps it legible over bright wave frames.
const HERO_ACCENT = {
  color: '#B8EFFF',
  WebkitTextFillColor: '#B8EFFF',
  WebkitTextStroke: '0.016em #B8EFFF',
  textShadow: '0 2px 10px rgba(0, 0, 0, 0.65)',
} as const

// Every top-level nav item is a real, always-clickable path — works the same
// from any page, in both directions.
const NAV_LINKS: { label: string; href: string }[] = [
  { label: 'Home',     href: '/'         },
  { label: 'About',    href: '/about'    },
  { label: 'Services', href: '/services' },
  { label: 'Work',     href: '/work'     },
  { label: 'Blog',     href: '/blog'     },
  { label: 'Contact',  href: '/contact'  },
]

const LABEL_BY_PATH: Record<string, string> = {
  '/': 'Home', '/about': 'About', '/services': 'Services',
  '/work': 'Work', '/blog': 'Blog', '/contact': 'Contact',
}
// Pages outside the main navigation highlight nothing.
const NO_ACTIVE = ''
function labelFromPath() {
  // Dedicated service pages (/services/<slug>) keep "Services" highlighted.
  if (isServicesPath(window.location.pathname)) return 'Services'
  return LABEL_BY_PATH[normalisePath(window.location.pathname)] ?? NO_ACTIVE
}

// ─── Video Background ─────────────────────────────────────────────────────────

// Phones and portrait tablets size the wave by width (index.css). Its vertical
// place follows the headline, so the light and the arc sit behind the words on
// every screen height, like desktop: the frame's top lands 16% of its height
// above the h1. Measured without transforms (the h1 animates in).
const HV_SMALL = '(max-width: 1023px), (max-aspect-ratio: 4/5)'
function offsetTopIn(el: HTMLElement, ancestor: HTMLElement) {
  let y = 0
  let n: HTMLElement | null = el
  while (n && n !== ancestor) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null }
  return y
}

function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    const section = video?.closest('section')
    const h1 = section?.querySelector('h1')
    if (!video || !section || !h1) return
    const mq = window.matchMedia(HV_SMALL)
    const place = () => {
      if (!mq.matches) { video.style.removeProperty('--hv-y'); return }
      const y = Math.max(0, offsetTopIn(h1, section) - video.offsetHeight * 0.16)
      video.style.setProperty('--hv-y', `${Math.round(y)}px`)
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(section)
    mq.addEventListener('change', place)
    return () => { ro.disconnect(); mq.removeEventListener('change', place) }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Respect reduced-motion users: keep the static poster frame, skip loading + playback.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Data Saver / 2G visitors keep the still poster (see lib/liteVideo).
    if (prefersLiteVideo()) return

    // Belt-and-braces: some mobile browsers (particularly iOS Safari) only honour
    // muted autoplay — and skip the native play-button overlay — when `muted` /
    // `defaultMuted` are forced on the element before any src is attached and
    // again once media data is available, not just via the JSX attribute.
    const forceMuted = () => { video.muted = true; video.defaultMuted = true }
    let inView = true
    const attemptPlay = () => {
      if (!inView || document.hidden) return
      forceMuted(); video.play().catch(() => {})
    }

    forceMuted()
    video.addEventListener('loadedmetadata', attemptPlay)
    video.addEventListener('canplay', attemptPlay)

    // Mobile browsers frequently pause/stall a playing video without resuming it
    // themselves — backgrounding the tab/app, a brief memory-pressure hiccup, or
    // scrolling the hero out of view and back — which is what a "frozen wave"
    // report on a phone usually is (the stream already started once, then stopped).
    // Re-attempt playback whenever that happens or the page becomes visible again.
    video.addEventListener('pause', attemptPlay)
    video.addEventListener('stalled', attemptPlay)
    video.addEventListener('suspend', attemptPlay)
    const onVisibilityChange = () => { if (!document.hidden) attemptPlay() }
    document.addEventListener('visibilitychange', onVisibilityChange)

    // Pause once the hero is scrolled out of view so the stream stops
    // decoding off-screen (saves battery/data on phones); resume on return.
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) attemptPlay()
      else video.pause()
    }, { threshold: 0.1 })
    io.observe(video)

    // The source is attached here rather than in JSX so reduced-motion visitors
    // (who return above) never download the video.
    const isSmallScreen = window.matchMedia('(max-width: 1023px)').matches
    video.src = isSmallScreen ? HERO_VIDEO_MOBILE_SRC : HERO_VIDEO_SRC
    attemptPlay()

    return () => {
      video.removeEventListener('loadedmetadata', attemptPlay)
      video.removeEventListener('canplay', attemptPlay)
      video.removeEventListener('pause', attemptPlay)
      video.removeEventListener('stalled', attemptPlay)
      video.removeEventListener('suspend', attemptPlay)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      io.disconnect()
    }
  }, [])

  // Same wave on every viewport (1280 or 1920 file) — no `controls`, so there is never a native
  // play button; if autoplay is blocked or playback errors out, the `poster`
  // frame simply stays on screen as a fallback.
  return (
    // Wrapper = the hero's full area, backed in the video's own edge tone so any
    // area the smaller video no longer covers matches the picture, not the
    // lighter section background.
    <div className="hero-bg-video-wrap absolute inset-0 pointer-events-none" aria-hidden="true">
    <video
      ref={videoRef}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      controls={false}
      preload="auto"
      poster={HERO_POSTER}
      aria-hidden="true"
      // eslint-disable-next-line react/no-unknown-property -- legacy iOS Safari (<10) attribute
      webkit-playsinline="true"
      className="hero-bg-video absolute top-1/2 left-1/2 min-w-full min-h-full object-cover pointer-events-none"
      style={{
        // --hv-scale / --hv-raise (index.css, per breakpoint) shrink and lift
        // the wave; its edges are feathered there so the smaller frame blends.
        transform: 'translate(-50%, calc(-50% - var(--hv-raise, 0px))) scale(var(--hv-scale, 1))',
        opacity: 0.94,
        filter: 'brightness(0.90) contrast(1.14) saturate(1.08)',
      }}
    />
    </div>
  )
}

// ─── Navbar ───────────────────────────────────────────────────────────────────

export function Navbar() {
  const [active,   setActive]   = useState<string>(() => (typeof window !== 'undefined' ? labelFromPath() : 'Home'))
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Keep the active highlight in sync with the real route — covers back/forward
  // navigation and any navigation that didn't originate from clicking a nav link.
  useEffect(() => {
    const onNav = () => setActive(labelFromPath())
    window.addEventListener('popstate', onNav)
    return () => window.removeEventListener('popstate', onNav)
  }, [])

  // While the mobile menu is open: lock page scroll behind it, and close it on
  // Escape, on a tap outside the header, or if the viewport grows past the
  // `md` breakpoint (where the desktop links take over).
  const headerRef = useRef<HTMLElement>(null)
  // The homepage's smooth scroller moves the page itself, so it must be paused too.
  const lenis = useLenis()
  useEffect(() => {
    if (!menuOpen) return
    const html = document.documentElement
    const prevOverflow = html.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    const mq = window.matchMedia('(min-width: 768px)')
    const onMq = (e: MediaQueryListEvent) => { if (e.matches) setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    mq.addEventListener('change', onMq)
    return () => {
      html.style.overflow = prevOverflow
      document.body.style.overflow = prevBodyOverflow
      lenis?.start()
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      mq.removeEventListener('change', onMq)
    }
  }, [menuOpen, lenis])

  return (
    <motion.header
      ref={headerRef}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className={`fixed left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl navbar-pos${scrolled ? ' is-scrolled' : ''}`}
    >
      <nav
        aria-label="Main navigation"
        // From tablet up, equal outer columns keep the links on the page's centre line.
        className="glass-panel rounded-full px-3 md:px-3.5 xl:px-[18px] py-0 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-2"
        style={{ pointerEvents: 'auto' }}
      >
        {/* Logo */}
        <a
          href="/"
          aria-label="Weavy"
          className="flex items-center shrink-0 -my-3 ml-1 xl:ml-0 justify-self-start"
          onClick={(e) => { e.preventDefault(); setActive('Home'); goToPath('/') }}
        >
          {/* The artwork sits above the middle of its transparent square, so it's nudged down to centre it in the bar. */}
          <img src={weavyLogo} alt="Weavy" className="w-[4.75rem] h-[4.75rem] md:w-24 md:h-24 translate-y-[2px] md:translate-y-[3px] object-contain" decoding="async" draggable={false} />
        </a>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-0.5" role="list">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = active === label
            return (
              <li key={label}>
                <a
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    setActive(label)
                    goToPath(href)
                  }}
                  className={`font-body font-medium relative block text-xs sm:text-sm px-2.5 lg:px-3 py-2 max-xl:py-3 rounded-full transition-colors duration-150 active:scale-[0.97] ${
                    isActive ? 'text-primary bg-white/10' : 'text-muted hover:text-primary hover:bg-white/5'
                  }`}
                >
                  {label}
                </a>
              </li>
            )
          })}
        </ul>

        {/* CTA */}
        <a
          href="/contact"
          onClick={(e) => { e.preventDefault(); setActive('Contact'); goToPath('/contact') }}
          className="font-body btn-glow-primary btn-demo hidden md:inline-flex items-center gap-1.5 text-xs lg:text-sm px-4 py-2 min-h-[44px] xl:min-h-0 rounded-full font-medium active:scale-[0.97] shrink-0 justify-self-end"
          style={{ transition: 'background-color 150ms, box-shadow 150ms, transform 100ms' }}
        >
          Book a Free Demo
        </a>

        {/* Hamburger – mobile/tablet. Brighter ice-white (vs. the dim --color-muted
            used elsewhere) so the three lines stay clearly visible against the
            dark navbar glass, not just on hover. */}
        <button
          className="md:hidden flex items-center justify-center w-11 h-11 -mr-1 rounded-full hover:text-primary hover:bg-white/5 transition-colors"
          style={{ color: 'rgba(235, 245, 255, 0.88)' }}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(v => !v)}
        >
          <span className="flex flex-col gap-[5px] w-[14px]" aria-hidden="true">
            <span className={`block h-[1.5px] bg-current transition-all duration-200 origin-center ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
            <span className={`block h-[1.5px] bg-current transition-all duration-200 ${menuOpen ? 'opacity-0 scale-x-0' : ''}`} />
            <span className={`block h-[1.5px] bg-current transition-all duration-200 origin-center ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
          </span>
        </button>
      </nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden mt-2 rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(1, 7, 9, 0.97)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(255, 255, 255, 0.10)',
              boxShadow: '0 12px 40px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.5)',
            }}
          >
            <ul role="list">
              {NAV_LINKS.map(({ label, href }, i) => (
                <motion.li
                  key={label}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault()
                      setActive(label)
                      setMenuOpen(false)
                      goToPath(href)
                    }}
                    className="font-body block px-6 py-4 last:border-0 transition-all duration-150"
                    style={{
                      color: 'var(--text-primary)',
                      fontSize: '0.92rem',
                      letterSpacing: '0.015em',
                      fontWeight: 500,
                      borderBottom: '1px solid rgba(255,255,255,0.07)',
                    }}
                    onTouchStart={e => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'rgba(255,255,255,0.06)' }}
                    onTouchEnd={e => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#fff'; (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'rgba(255,255,255,0.05)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(248,250,252,0.92)'; (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '' }}
                  >
                    {label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="p-4">
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault()
                  setActive('Contact')
                  setMenuOpen(false)
                  goToPath('/contact')
                }}
                className="font-body btn-glow-primary btn-demo flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-medium"
              >
                Book a Free Demo
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

export default function Hero() {
  // On mobile/tablet remove expensive filter:blur animation — just opacity + y
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024

  const [subheadIndex, setSubheadIndex] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    // Reduced motion: hold the first phrase rather than rotating it.
    if (reduceMotion) return
    // 2.5s hold + 0.5s blur-out + 0.5s blur-in = 3.5s per phrase, looping forever.
    const id = setInterval(
      () => setSubheadIndex(i => (i + 1) % ROTATING_SUBHEAD_PHRASES.length),
      3500,
    )
    return () => clearInterval(id)
  }, [reduceMotion])

  // Phones: the copy is painted from the first frame (0.01 opacity, not 0) so
  // the browser counts it as shown at once; the rise-and-fade looks the same.
  const containerVariants = {
    hidden: { opacity: isMobile ? 1 : 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: isMobile ? 0.08 : 0.15, delayChildren: isMobile ? 0.1 : 0.3 },
    },
  }
  const itemVariants = isMobile
    ? {
        hidden: { opacity: 0.01, y: 16 },
        visible: {
          opacity: 1, y: 0,
          transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
        },
      }
    : {
        hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
        visible: {
          opacity: 1, y: 0, filter: 'blur(0px)',
          transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
        },
      }

  return (
    <>
      <Navbar />

      <section
        id="home"
        aria-labelledby="hero-heading"
        className="relative min-h-screen-safe flex items-center justify-center overflow-hidden hero-section-pb hero-section-pt"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(15,64,74,0.10) 0%, rgba(5,25,30,0.06) 40%, rgba(1,7,9,0) 72%),' +
            '#020A0D',
        }}
      >
        <HeroVideo />

        {/* Cinematic background glows */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-1/4 left-1/4 w-[520px] h-[520px] bg-[#3ab3e8]/[0.09] rounded-full blur-[130px]" />
          <div className="absolute top-[60%] left-[30%] w-[400px] h-[400px] rounded-full blur-[110px]" style={{ background: 'hsl(270 50% 20% / 0.06)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 0%, rgba(1,7,9,0.21) 62%, rgba(1,7,9,0.43) 90%)' }} />
        </div>

        {/* Content */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 text-center flex flex-col items-center"
        >
          <div className="relative mt-6">
            {/* Water shimmer layer around heading */}
            <div className="hero-water-layer" aria-hidden="true">
              {/* top shimmer line removed; upper line (52%, just below
                  "Smart Automation.") removed — only the lower line remains */}
              <div className="water-shimmer-line" style={{ top: '82%',  animationDelay: '7.2s',  animationDuration: '9.5s' }} />
              <div className="water-drop" style={{ left: '4%',  top: '40%', animationDelay: '0s',   animationDuration: '7s'   }} />
              <div className="water-drop" style={{ left: '96%', top: '25%', animationDelay: '2.4s', animationDuration: '8.5s' }} />
              <div className="water-drop" style={{ left: '18%', top: '8%',  animationDelay: '4.8s', animationDuration: '6.8s' }} />
              <div className="water-drop" style={{ left: '82%', top: '70%', animationDelay: '1.2s', animationDuration: '9.2s' }} />
              <div className="water-drop" style={{ left: '48%', top: '3%',  animationDelay: '3.3s', animationDuration: '7.8s' }} />
              <div className="water-drop" style={{ left: '10%', top: '85%', animationDelay: '6.1s', animationDuration: '8s'   }} />
              <div className="water-drop" style={{ left: '88%', top: '15%', animationDelay: '0.7s', animationDuration: '7.2s' }} />
              <div className="water-drop" style={{ left: '62%', top: '92%', animationDelay: '5.5s', animationDuration: '6.5s' }} />
            </div>

            <motion.h1
              id="hero-heading"
              variants={itemVariants}
              className="font-heading text-[clamp(2rem,10.2vw,3rem)] sm:text-6xl md:text-7xl lg:text-8xl font-medium tracking-[-0.035em] leading-[1.1] mb-6 sm:mb-8 max-w-4xl relative z-10"
            >
              {/* Two phrases, one per line: white word + the champagne
                  gold italic accent for each. */}
              <span style={{ color: '#FFFFFF' }}>Smart</span>{' '}
              <em className="font-accent italic" style={HERO_ACCENT}>Automation.</em>{' '}
              <br />
              <span style={{ color: '#FFFFFF' }}>Standout</span>{' '}
              <em className="font-accent italic" style={HERO_ACCENT}>Creative.</em>
            </motion.h1>
          </div>

          <motion.p
            variants={itemVariants}
            className="font-body text-lg max-[359px]:text-base sm:text-xl mb-8 max-[359px]:mb-5 font-medium text-center"
          >
            <span aria-hidden="true">
              <span className="max-sm:block m-tx-secondary" style={{ color: 'rgba(255,255,255,0.75)', textWrap: 'balance' }}>
                More leads, faster replies, less manual work —{' '}
              </span>
              {/* inline-grid spacer: invisible widest phrase sets exact container width, no dead space */}
              <span className="relative inline-grid max-sm:grid max-sm:justify-items-center max-sm:text-center">
                <span className="invisible select-none whitespace-nowrap">while you focus on growth.</span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_SUBHEAD_PHRASES[subheadIndex]}
                    // The original 8px, 0.5s crossfade (e936162). The fade now
                    // trails the blur so the blur can be seen, and a small drift
                    // carries each phrase out upward and settles the next one.
                    initial={reduceMotion ? false : { opacity: 0, y: 6, filter: 'blur(8px)' }}
                    animate={{
                      opacity: 1, y: 0, filter: 'blur(0px)',
                      transition: {
                        filter: { duration: 0.5, ease: 'easeInOut' },
                        opacity: { duration: 0.4, ease: 'easeOut' },
                        y: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                      },
                    }}
                    exit={{
                      opacity: 0, y: -6, filter: 'blur(8px)',
                      transition: {
                        filter: { duration: 0.5, ease: 'easeOut' },
                        opacity: { duration: 0.5, ease: 'easeIn' },
                        y: { duration: 0.5, ease: 'easeIn' },
                      },
                    }}
                    className="absolute inset-0 whitespace-nowrap"
                    style={{ color: '#7DD3FC', willChange: 'opacity, transform, filter' }}
                  >
                    {ROTATING_SUBHEAD_PHRASES[subheadIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
            {/* Screen readers get one static sentence instead of the
                animated rotation being announced on every change. */}
            <span className="sr-only">More leads, faster replies, less manual work — handled automatically.</span>
          </motion.p>

          <motion.p
            variants={itemVariants}
            className="font-body max-w-xl mx-auto mb-8 max-[359px]:mb-6 sm:mb-12 leading-relaxed text-base max-[359px]:text-sm lg:text-lg font-medium m-tx-secondary"
            style={{ color: 'rgba(228, 238, 245, 0.88)', lineHeight: 1.75, textWrap: 'pretty' }}
          >
            Weavy helps businesses{' '}
            <span style={heroSubheadHighlight}>automate routine tasks, streamline everyday operations</span>{' '}
            and drive growth through smart automation,{' '}
            <span style={heroSubheadHighlight}>premium creative solutions and results-driven digital marketing</span>.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <a
              href="/contact"
              onClick={(e) => { e.preventDefault(); goToPath('/contact') }}
              className="font-body btn-glow-primary btn-demo inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium active:scale-[0.97]"
              style={{ transition: 'background-color 200ms, box-shadow 200ms, transform 100ms' }}
            >
              Book a Free Demo →
            </a>
            <a
              href="/services"
              onClick={(e) => { e.preventDefault(); goToPath('/services') }}
              className="font-body inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium border border-border text-primary hover:border-white/25 hover:bg-white/[0.04] hover:shadow-[0_0_16px_hsl(199_89%_60%_/_0.08)] active:scale-[0.97]"
              style={{ transition: 'border-color 200ms, background-color 200ms, box-shadow 200ms, transform 100ms' }}
            >
              Explore the Services
            </a>
          </motion.div>

          {/* Scroll indicator — sits in normal flow beneath the buttons now,
              so its spacing tracks the content instead of being pinned to the
              section's bottom edge. */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="hero-scroll-wrap pointer-events-none flex flex-col items-center gap-3 mt-8 sm:mt-12"
            aria-hidden="true"
          >
            <span
              className="hero-scroll-label text-[10px] uppercase tracking-widest"
              style={{ color: 'rgba(125,220,255,0.55)', letterSpacing: '0.26em' }}
            >Scroll</span>
            <div
              className="hero-scroll-line relative"
              style={{ width: '1px', height: '56px', background: 'rgba(125,220,255,0.22)' }}
            >
              {/* Small glowing dot travelling down the line — CSS-driven so it keeps
                  animating smoothly regardless of JS timing; static (centred) when
                  reduced motion is preferred (see .hero-scroll-dot in index.css). */}
              <span
                className="hero-scroll-dot"
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 0,
                  width: '5px',
                  height: '5px',
                  borderRadius: '9999px',
                  background: 'rgba(125,220,255,0.85)',
                  boxShadow: '0 0 12px rgba(125,220,255,0.45)',
                  transform: 'translateX(-50%)',
                }}
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom fade into VideoShowcase */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0"
          aria-hidden="true"
          style={{
            height: '340px',
            background: 'linear-gradient(to top, #010709 0%, #010709 10%, rgba(1,7,9,0.92) 28%, rgba(1,7,9,0.60) 50%, rgba(1,7,9,0.18) 75%, transparent 100%)',
          }}
        />

        {/* Mobile-only extra blend — the wave reads brighter/more exposed at the
            very bottom on narrow portrait viewports, so darken that strip a bit
            more on top of the fade above; untouched at md+ (tablet/desktop). */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0 md:hidden"
          aria-hidden="true"
          style={{
            height: '220px',
            background: 'linear-gradient(to bottom, rgba(1,7,9,0) 0%, rgba(1,7,9,0.65) 55%, #010709 100%)',
          }}
        />
      </section>
    </>
  )
}
