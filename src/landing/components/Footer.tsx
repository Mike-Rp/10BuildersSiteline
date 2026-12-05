import Logo from './Logo'
import { Container } from './ui'
import { CLIENT_ACCESS_HREF, COMPANY } from '../data/content'

const columns = [
  {
    title: 'Platform',
    links: [
      { label: 'Home', href: '#home' },
      { label: 'Features', href: '#features' },
      { label: 'How It Works', href: '#how-it-works' },
    ],
  },
  {
    title: 'Information',
    links: [
      { label: 'About', href: '#about' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Client Access', href: CLIENT_ACCESS_HREF },
    ],
  },
]

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-lb-line bg-white">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr] lg:gap-12">
          <div className="flex flex-col gap-4">
            <a href="#home" className="self-start rounded-md" aria-label="10BuildLine — back to top">
              <Logo />
            </a>
            <p className="max-w-[38ch] text-[15px] leading-relaxed text-lb-muted">
              A web-based project monitoring and workforce allocation system for coordinated construction delivery.
            </p>
            <p className="text-sm font-semibold text-lb-ink">{COMPANY}</p>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-sm font-bold tracking-wide text-lb-ink uppercase">{col.title}</h2>
              <ul className="mt-4 flex flex-col">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="inline-flex min-h-11 items-center text-[15px] text-lb-muted hover:text-lb-royal">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="text-sm font-bold tracking-wide text-lb-ink uppercase">Company</h2>
            <p className="mt-4 text-[15px] font-semibold text-lb-ink">{COMPANY}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-lb-muted">
              For account or project access help, contact your assigned project team.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-lb-line pt-6 text-sm text-lb-muted sm:flex-row sm:justify-between">
          <p>
            &copy; {year} {COMPANY}. All rights reserved.
          </p>
          <p>Project monitoring and workforce allocation</p>
        </div>
      </Container>
    </footer>
  )
}
