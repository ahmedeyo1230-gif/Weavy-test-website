// Everything on the homepage below the hero. It is its own bundle so the hero
// can paint before this code (and the GSAP library most of it uses) has
// downloaded; App.tsx starts fetching it straight away on the homepage.
import { PremiumMarquee } from './ui/premium-marquee'
import SystemsServicesScroll from './SystemsServicesScroll'
import PlatformSection from './PlatformSection'
import PricingSection from './PricingSection'
import About from './About'
import Stats from './Stats'
import WhyWeavyWorks from './WhyWeavyWorks'
import SystemsShowcase from './SystemsShowcase'
import ConnectedSystems from './ConnectedSystems'
import TestimonialsSection from './Testimonials'
import Footer, { Marquee as BuildingTheFutureMarquee } from './Footer'

export default function HomeSections() {
  return (
    <>
      <PremiumMarquee />
      <SystemsServicesScroll />
      <PlatformSection />
      <ConnectedSystems />
      <About />
      <Stats />
      <SystemsShowcase />
      <WhyWeavyWorks />
      <PricingSection />
      <TestimonialsSection />
      <BuildingTheFutureMarquee />
      <Footer
        eyebrow="Get in touch"
        heading={<>
          Ready to win more{' '}
          <em style={{
            fontFamily: 'var(--font-body)', fontStyle: 'italic', fontWeight: 400,
            background: 'linear-gradient(90deg, #F2F5F8 0%, #BCE9F3 45%, #79D4E8 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            color: 'transparent',
            textShadow: '0 0 24px rgba(121,212,232,0.16)',
          }}>
            customers
          </em>?
        </>}
        subtext="Tell us what's slowing your business down. We'll recommend the right mix of automation, website and creative work."
        ctaLabel="Book a Free Demo"
        ctaHref="/contact"
        ctaVariant="primary"
      />
    </>
  )
}
