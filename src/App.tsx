import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { applyPageSeo, PAGE_SEO } from './lib/seo'
import { isServicesPath, servicePageFromPath, normalisePath, SERVICES_OVERVIEW_PATH, type ServiceKey } from './lib/servicePages'
import LoadingScreen from './components/LoadingScreen'
import { shouldPlayIntro } from './lib/intro'
import Hero, { Navbar } from './components/Hero'
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton'
import CursorGlow from './components/CursorGlow'

// The homepage below the hero: its own bundle, so the hero paints first.
// On the homepage (and /about, which lives in it) the download starts at once.
const loadHomeSections = () => import('./components/HomeSections')
const HomeSections = lazy(loadHomeSections)
if (['/', '/about'].includes(normalisePath(window.location.pathname))) loadHomeSections()

// Scroll to the About section once it exists (it arrives with HomeSections).
function scrollToAbout(behavior: ScrollBehavior, tries = 0) {
  const el = document.getElementById('about')
  if (el) { el.scrollIntoView({ behavior, block: 'start' }); return }
  if (tries < 120) requestAnimationFrame(() => scrollToAbout(behavior, tries + 1))
}

// Heavy pages — loaded only when navigated to
const Services     = lazy(() => import('./components/Services'))
const ImageShowcase = lazy(() => import('./components/ImageShowcase'))
const Blog         = lazy(() => import('./components/Blog'))
const Contact      = lazy(() => import('./components/Contact'))
const Privacy      = lazy(() => import('./components/Privacy'))
const NotFound     = lazy(() => import('./components/NotFound'))

type Route = 'home' | 'about' | 'services' | 'work' | 'blog' | 'contact' | 'privacy' | 'notFound'

const ROUTE_BY_PATH: Record<string, Route> = {
  '/about':    'about',
  '/services': 'services',
  '/work':     'work',
  '/blog':     'blog',
  '/contact':  'contact',
  '/privacy':  'privacy',
  '/':         'home',
}

// Decided once per page load, outside React.
const PLAY_INTRO = shouldPlayIntro()

function routeFromPath(): Route {
  // /services and every dedicated service page beneath it (/services/<slug>)
  if (isServicesPath(window.location.pathname)) return 'services'
  return ROUTE_BY_PATH[normalisePath(window.location.pathname)] ?? 'notFound'
}

export default function App() {
  const [introDone, setIntroDone] = useState(!PLAY_INTRO)
  const [route, setRoute] = useState<Route>(routeFromPath)
  // Which dedicated service page is open under /services/<slug>; null = the overview.
  const [serviceKey, setServiceKey] = useState<ServiceKey | null>(() => servicePageFromPath(window.location.pathname)?.key ?? null)

  const isFirstScroll = useRef(true)

  useEffect(() => {
    // Every top-level page lives at a real path now. "popstate" fires for
    // back/forward AND for the pushState navigations dispatched by goToPath(),
    // so this is the single source of truth for what's on screen.
    let lastPath = ''
    const check = () => {
      const next = routeFromPath()
      let service = null
      if (next === 'services') {
        service = servicePageFromPath(window.location.pathname)
        // Unknown /services/<slug> → fall back to the overview at its canonical URL.
        if (!service && normalisePath(window.location.pathname) !== SERVICES_OVERVIEW_PATH) {
          window.history.replaceState({}, '', SERVICES_OVERVIEW_PATH)
        }
      }
      const path = normalisePath(window.location.pathname)
      // Clicking the link for the page you're already on doesn't change the
      // route, so the effect below wouldn't run — handle the scroll here.
      if (path === lastPath) {
        if (next === 'about') scrollToAbout('smooth')
        else if (next === 'services' || next === 'home') window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      lastPath = path
      setRoute(next)
      setServiceKey(service?.key ?? null)
      applyPageSeo(service ? service.seo : PAGE_SEO[next])
    }
    check() // resolve whatever path is already in the URL on first load (deep link / refresh)
    window.addEventListener('popstate', check)
    return () => window.removeEventListener('popstate', check)
  }, [])

  // Scroll appropriately whenever the route changes: to the About section for
  // "/about" (it lives inside the Home page), to the top for everything else —
  // including moving between the Services overview and a dedicated service page.
  useEffect(() => {
    if (route === 'about') {
      // A direct visit to /about is instant; arriving from a link glides.
      const behavior: ScrollBehavior = isFirstScroll.current ? 'instant' : 'smooth'
      requestAnimationFrame(() => scrollToAbout(behavior))
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    isFirstScroll.current = false
  }, [route, serviceKey])

  return (
    <>
      {!introDone && <LoadingScreen onComplete={() => setIntroDone(true)} />}
      {introDone && <CursorGlow />}
      {introDone && <WhatsAppFloatingButton />}
      <Analytics />
      {introDone && (
        <>
          {route === 'services' ? (
            <>
              <Navbar />
              {/* Keyed per page so each service page mounts fresh, like a
                  separate page: its entrance animations and scroll triggers
                  initialise against its own sections. */}
              <Suspense fallback={null}><Services key={serviceKey ?? 'overview'} serviceKey={serviceKey} /></Suspense>
            </>
          ) : route === 'work' ? (
            <>
              <Navbar />
              <Suspense fallback={null}><ImageShowcase /></Suspense>
            </>
          ) : route === 'blog' ? (
            <>
              <Navbar />
              <Suspense fallback={null}><Blog /></Suspense>
            </>
          ) : route === 'contact' ? (
            <>
              <Navbar />
              <Suspense fallback={null}><Contact /></Suspense>
            </>
          ) : route === 'privacy' ? (
            <>
              <Navbar />
              <Suspense fallback={null}><Privacy /></Suspense>
            </>
          ) : route === 'notFound' ? (
            <>
              <Navbar />
              <Suspense fallback={null}><NotFound /></Suspense>
            </>
          ) : (
            <>
              <Hero />
              {/* Holds the fold open while the rest of the homepage downloads */}
              <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><HomeSections /></Suspense>
            </>
          )}
        </>
      )}
    </>
  )
}
