import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import Logo from './Logo'
import { ButtonLink, Container, cx } from './ui'
import { CLIENT_ACCESS_HREF, navLinks } from '../data/content'
import { finishDialogMotion } from '../dialog-motion'

export default function Header() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const navRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState('#home')
  const [indicator, setIndicator] = useState({ left: 0, width: 0 })

  // Keep the highlighted link in sync with scrolling, including the sections
  // between the five main navigation destinations.
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((el): el is HTMLElement => Boolean(el))
    let frame = 0
    const update = () => {
      frame = 0
      const threshold = Math.min(220, window.innerHeight * 0.3)
      const current = sections.reduce(
        (last, section) => section.getBoundingClientRect().top <= threshold ? `#${section.id}` : last,
        '#home',
      )
      setActive(current)
    }
    const schedule = () => {
      if (typeof requestAnimationFrame === 'undefined') update()
      else if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(frame)
    }
  }, [])

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const measure = () => {
      const link = nav.querySelector<HTMLAnchorElement>(`a[href="${active}"]`)
      if (!link) return
      const navBox = nav.getBoundingClientRect()
      const box = link.getBoundingClientRect()
      setIndicator({ left: box.left - navBox.left + 16, width: box.width - 32 })
    }
    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(nav)
    let mounted = true
    document.fonts?.ready.then(() => { if (mounted) measure() })
    return () => { mounted = false; observer?.disconnect() }
  }, [active])

  const openMenu = () => dialogRef.current?.showModal()
  const closeMenu = () => { if (dialogRef.current) finishDialogMotion(dialogRef.current, () => dialogRef.current?.close()) }

  return (
    <header className="landing-header sticky top-0 z-40 border-b border-lb-line bg-white">
      <Container className="flex h-[72px] items-center justify-between gap-6">
        <a href="#home" aria-label="10BuildLine — back to top" className="rounded-md">
          <Logo />
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul ref={navRef} className="relative flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={active === link.href ? 'location' : undefined}
                  className={cx(
                    'relative inline-flex min-h-11 items-center rounded-lg px-4 text-[15px] font-medium transition-colors',
                    active === link.href ? 'text-lb-royal' : 'text-lb-muted hover:text-lb-ink',
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li
              aria-hidden="true"
              className="landing-nav-indicator"
              style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
            />
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href={CLIENT_ACCESS_HREF} icon className="header-client-access hidden sm:inline-flex">
            Client Access
          </ButtonLink>
          <button
            type="button"
            onClick={openMenu}
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-lb-line px-4 text-[15px] font-semibold text-lb-ink hover:border-lb-royal lg:hidden"
            aria-haspopup="dialog"
          >
            <Menu aria-hidden="true" className="size-5" />
            Menu
          </button>
        </div>
      </Container>

      <dialog
        ref={dialogRef}
        aria-label="Site navigation"
        onCancel={event => { event.preventDefault(); closeMenu() }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-[400px] bg-white p-0 text-lb-ink"
        onClick={(e) => e.target === dialogRef.current && closeMenu()}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-[72px] items-center justify-between border-b border-lb-line px-4 sm:px-6">
            <Logo />
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex size-12 items-center justify-center rounded-[10px] border border-lb-line hover:border-lb-royal"
              aria-label="Close menu"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <nav aria-label="Mobile" data-lenis-prevent className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            <ul className="flex flex-col">
              {navLinks.map((link) => (
                <li key={link.href} className="border-b border-lb-line">
                  <a
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={active === link.href ? 'location' : undefined}
                    className="flex min-h-14 items-center justify-between text-lg font-semibold text-lb-ink hover:text-lb-royal"
                  >
                    {link.label}
                    <ArrowRight aria-hidden="true" className="size-5 text-lb-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-lb-line p-4 sm:p-6">
            <ButtonLink href={CLIENT_ACCESS_HREF} onClick={closeMenu} icon size="lg" className="w-full">
              Client Access
            </ButtonLink>
            <p className="mt-3 text-center text-sm text-lb-muted">For clients with an existing account</p>
          </div>
        </div>
      </dialog>
    </header>
  )
}
