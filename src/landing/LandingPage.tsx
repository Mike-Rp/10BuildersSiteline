import { useEffect, useRef, useState, type MouseEvent } from "react"
import Lenis from "lenis"
import LoginPage from "../LoginPage"
import ClientActivationPage from '../ClientActivationPage'
import AuthTransition from './AuthTransition'
import type { Role } from "../model"
import { finishDialogMotion } from './dialog-motion'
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
import "./client-auth.css"
import "./editorial.css"

function sectionScrollTop(section: HTMLElement) {
  const margin = Number.parseFloat(window.getComputedStyle(section).scrollMarginTop) || 0
  return Math.max(0, window.scrollY + section.getBoundingClientRect().top - margin)
}

export default function LandingPage({ onSignIn, workspaceRole, sessionMessage }: {
  onSignIn: (email: string, password: string, replaceSession?: boolean) => Promise<void>
  workspaceRole?: Role
  sessionMessage?: string
}) {
  const lenisRef = useRef<Lenis | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const [accessOpen, setAccessOpen] = useState(false)
  const [accessBusy, setAccessBusy] = useState(false)
  const [authView, setAuthView] = useState<'signin' | 'activation'>('signin')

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

  useEffect(() => {
    if (!accessOpen) return
    const dialog = dialogRef.current
    if (!dialog) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenisRef.current?.stop()
    const handleCancel = (event: Event) => {
      event.preventDefault()
      if (!dialog.querySelector('.client-auth-close:disabled, form[aria-busy="true"]')) finishDialogMotion(dialog, () => setAccessOpen(false))
    }
    dialog.addEventListener('cancel', handleCancel)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        handleCancel(event)
      }
    }
    document.addEventListener('keydown', handleKey, true)
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    dialog.querySelector<HTMLInputElement>('#login-email')?.focus()
    return () => {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close()
      dialog.removeEventListener('cancel', handleCancel)
      document.removeEventListener('keydown', handleKey, true)
      document.body.style.overflow = previousOverflow
      lenisRef.current?.start()
      const opener = openerRef.current
      requestAnimationFrame(() => {
        if (opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true })
        else document.querySelector<HTMLElement>('.public-landing button[aria-haspopup="dialog"]')?.focus({ preventScroll: true })
      })
    }
  }, [accessOpen])

  const closeAccess = () => {
    if (accessBusy || dialogRef.current?.querySelector('.client-auth-close:disabled, form[aria-busy="true"]')) return
    if (dialogRef.current) finishDialogMotion(dialogRef.current, () => setAccessOpen(false))
  }

  const handleSectionClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const clickedLink = (event.target as Element).closest<HTMLAnchorElement>('a[href]')
    if (accessOpen && clickedLink?.pathname === '/client/activate') {
      event.preventDefault()
      if (!accessBusy) setAuthView('activation')
      return
    }
    if (accessOpen && clickedLink?.pathname === '/client/login') {
      event.preventDefault()
      if (!accessBusy) setAuthView('signin')
      return
    }
    if (clickedLink && clickedLink.origin === window.location.origin && clickedLink.pathname === '/client/login') {
      event.preventDefault()
      openerRef.current = clickedLink
      setAuthView('signin')
      setAccessOpen(true)
      return
    }
    const link = clickedLink?.getAttribute('href')?.startsWith('#') ? clickedLink : null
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
    if (fromDialog) link.closest('dialog')?.addEventListener('close', scroll, { once: true })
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
      {accessOpen && <dialog
        ref={dialogRef}
        className="client-auth-dialog"
        aria-label={authView === 'activation' ? 'Client account activation' : 'Client sign-in'}
        data-lenis-prevent
        onMouseDown={event => {
          if (event.target !== event.currentTarget) return
          const rect = event.currentTarget.getBoundingClientRect()
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeAccess()
        }}
      >
        <AuthTransition view={authView}>
          {authView === 'activation' ? <ClientActivationPage embedded onBack={() => { if (!accessBusy) setAuthView('signin') }} onClose={closeAccess} onBusyChange={setAccessBusy} /> : <LoginPage floating onRequestClose={closeAccess} onBusyChange={setAccessBusy} onSignIn={onSignIn} workspaceRole={workspaceRole} sessionMessage={sessionMessage} />}
        </AuthTransition>
      </dialog>}
    </div>
  )
}
