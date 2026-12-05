import { BlueprintGrid, Container, Section, SectionHeading } from './ui'
import { workflowSteps } from '../data/content'

export function WorkflowStep({ number, title, description, last }: { number: string; title: string; description: string; last: boolean }) {
  return (
    <li className="relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:gap-0 lg:pr-8 lg:pb-0">
      {/* Connector: vertical on mobile, horizontal on desktop */}
      {!last && (
        <>
          <span aria-hidden="true" className="absolute top-14 bottom-0 left-7 w-px bg-white/25 lg:hidden" />
          <span aria-hidden="true" className="absolute top-7 right-0 left-14 hidden h-px bg-white/25 lg:block" />
        </>
      )}
      <span className="relative flex size-14 shrink-0 items-center justify-center rounded-[14px] border border-white/25 bg-lb-navy text-lg font-bold text-white">
        {number}
      </span>
      <div className="pt-2 lg:pt-8">
        <h3 className="text-xl font-bold tracking-tight text-white">{title}</h3>
        <p className="mt-2 max-w-[38ch] text-base leading-relaxed text-white/75">{description}</p>
      </div>
    </li>
  )
}

export default function HowItWorks() {
  return (
    <Section id="how-it-works" aria-labelledby="how-title" className="relative overflow-hidden bg-lb-navy">
      <BlueprintGrid id="how-grid" tone="inverse" />
      <Container className="relative">
        <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-16">
          <SectionHeading id="how-title" tone="inverse" eyebrow="How it works" title="From planning to completion." />
          <p className="max-w-[52ch] text-[17px] leading-relaxed text-white/75 sm:text-lg lg:pb-2">
            A clear, approval-based workflow connects every stage of a project — from the first inquiry to what the
            client sees.
          </p>
        </div>
        <ol className="mt-14 grid lg:mt-20 lg:grid-cols-4">
          {workflowSteps.map((s, i) => (
            <WorkflowStep key={s.number} {...s} last={i === workflowSteps.length - 1} />
          ))}
        </ol>
      </Container>
    </Section>
  )
}
