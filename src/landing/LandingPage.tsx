import { useEffect, useRef, type MouseEvent } from "react"
import Lenis from "lenis"
import Header from "./components/Header"
import Hero from "./components/Hero"
import Capabilities from "./components/Capabilities"
import Allocation from "./components/Allocation"
import Monitoring from "./components/Monitoring"
import Documentation from "./components/Documentation"
import HowItWorks from "./components/HowItWorks"
import Roles from "./components/Roles"
import About from "./components/About"
import Faq from "./components/Faq"
import FinalCta from "./components/FinalCta"
import Footer from "./components/Footer"
import "./landing.css"

function sectionScrollTop(section: HTMLElement) {
  const margin = Number.parseFloat(window.getComputedStyle(section).scrollMarginTop) || 0
  return Math.max(0, window.scrollY + section.getBoundingClientRect().top - margin)
}

export default function LandingPage() {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined' || typeof requestAnimationFrame === 'undefined') return
    // Keep the portfolio-style smooth scroll confined to the public page.
    // Lenis switches to immediate scrolling when reduced motion is requested.
    const lenis = new Lenis({
      autoRaf: true,
      stopInertiaOnNavigate: true,
    })
    lenisRef.current = lenis
    if (window.location.hash) {
      requestAnimationFrame(() => {
        const section = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
        if (section) lenis.scrollTo(sectionScrollTop(section), { immediate: true })
      })
    }
    return () => {
      lenisRef.current = null
      lenis.destroy()
    }
  }, [])

  const handleSectionClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link || !event.currentTarget.contains(link)) return
    const url = new URL(link.href)
    if (url.pathname !== window.location.pathname || url.search !== window.location.search) return
    if (url.hash === '#main') return
    const id = decodeURIComponent(url.hash.slice(1))
    const section = document.getElementById(id)
    if (!section) return
    event.preventDefault()
    if (window.location.hash !== url.hash) window.history.pushState(null, '', url.hash)
    const fromDialog = Boolean(link.closest('dialog'))
    const scroll = () => {
      if (fromDialog) window.scrollTo({ top: sectionScrollTop(section), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      else if (lenisRef.current) lenisRef.current.scrollTo(sectionScrollTop(section))
      else section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    }
    // The mobile menu closes in the link's click handler. Start scrolling once
    // the modal has released its scroll lock.
    if (fromDialog) requestAnimationFrame(scroll)
    else scroll()
  }

  return (
    <div className="public-landing" onClickCapture={handleSectionClick}>
      <a href="#main" className="sr-only z-50 rounded-md bg-lb-royal px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Capabilities />
        <Allocation />
        <Monitoring />
        <Documentation />
        <HowItWorks />
        <Roles />
        <About />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
