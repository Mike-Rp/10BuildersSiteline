import { ShieldCheck, UsersRound, ChartNoAxesCombined } from 'lucide-react'
import ProductPreview from './ProductPreview'
import { BlueprintGrid, ButtonLink, Container, Eyebrow } from './ui'
import { CLIENT_ACCESS_HREF } from '../data/content'

export default function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative scroll-mt-20 overflow-hidden bg-white">
      {/* Solid light-blue field with a blueprint grid behind the product showcase */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[42%] border-t border-lb-line bg-lb-mist">
        <BlueprintGrid id="hero-grid" />
      </div>

      <Container className="relative pt-14 sm:pt-20 lg:pt-24">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <Eyebrow>Construction management, simplified</Eyebrow>
          <h1
            id="hero-title"
            className="mt-6 text-[40px] leading-[1.04] font-extrabold tracking-[-0.035em] text-lb-ink sm:text-[56px] lg:text-[68px]"
          >
            <span className="block">The right workforce.</span>
            <span className="block">The right project.</span>
            <span className="block text-lb-royal">Every time.</span>
          </h1>
          <p className="mt-6 max-w-[56ch] text-[17px] leading-relaxed text-lb-muted sm:text-lg">
            Connect engineering teams, streamline workforce allocation, and monitor construction progress through one
            centralized platform.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href={CLIENT_ACCESS_HREF} icon size="lg">
              Access Your Project
            </ButtonLink>
            <ButtonLink href="#features" variant="secondary" size="lg">
              Explore Features
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-lb-muted">
            {[
              { icon: UsersRound, label: 'Workforce allocation' },
              { icon: ChartNoAxesCombined, label: 'Progress monitoring' },
              { icon: ShieldCheck, label: 'Role-based access' },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4 text-lb-royal" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-12 pb-14 sm:mt-16 sm:pb-20 lg:pb-24">
          <ProductPreview />
          <p className="mt-4 text-center text-sm text-lb-muted">
            Illustrative interface. Project, personnel, and progress data shown are fictional.
          </p>
        </div>
      </Container>
    </section>
  )
}
