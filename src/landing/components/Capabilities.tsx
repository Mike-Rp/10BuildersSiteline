import { Check } from 'lucide-react'
import { Container, Section, SectionHeading } from './ui'
import { coreFeatures, type Feature } from '../data/content'

export function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const Icon = feature.icon
  return (
    <article className="group flex h-full flex-col rounded-[20px] border border-lb-line bg-lb-mist p-6 transition-colors duration-200 hover:border-lb-royal/40 sm:p-8">
      <div className="flex items-start justify-between">
        <span className="flex size-14 items-center justify-center rounded-[14px] border border-lb-line bg-white text-lb-royal">
          <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
        </span>
        <span aria-hidden="true" className="text-sm font-semibold text-lb-muted tabular-nums">
          0{index + 1}
        </span>
      </div>
      <h3 className="mt-10 text-xl font-bold tracking-tight text-lb-ink sm:text-[22px]">{feature.title}</h3>
      <p className="mt-3 text-base leading-relaxed text-lb-muted">{feature.description}</p>
      <ul className="mt-6 flex flex-col gap-2.5 border-t border-lb-line pt-6">
        {feature.points.map((p) => (
          <li key={p} className="flex items-center gap-2.5 text-[15px] font-medium text-lb-ink">
            <Check aria-hidden="true" className="size-4 shrink-0 text-lb-royal" strokeWidth={2.5} />
            {p}
          </li>
        ))}
      </ul>
    </article>
  )
}

export default function Capabilities() {
  return (
    <Section id="features" aria-labelledby="features-title">
      <Container>
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <SectionHeading
            id="features-title"
            eyebrow="Core platform"
            title={
              <>
                Everything connected.
                <br className="hidden sm:block" /> One platform.
              </>
            }
          />
          <p className="max-w-[52ch] text-[17px] leading-relaxed text-lb-muted sm:text-lg lg:pb-2">
            Bring your people, projects, and progress together in one organized construction management system.
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16 lg:gap-6">
          {coreFeatures.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>
      </Container>
    </Section>
  )
}
