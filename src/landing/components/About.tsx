import { FolderOpen, ShieldCheck, UsersRound } from 'lucide-react'
import teamImg from '../assets/team-review.jpg'
import { Container, Section, SectionHeading } from './ui'
import { COMPANY } from '../data/content'

const pillars = [
  { icon: UsersRound, title: 'Structured workforce coordination', text: 'Recommendations for OPMs, SPMs, and subcontractors, confirmed through approval.' },
  { icon: ShieldCheck, title: 'Reliable project oversight', text: 'Phases, activities, and field evidence reviewed before they are shared.' },
  { icon: FolderOpen, title: 'Organized documentation', text: 'Contracts, reports, and photographs kept together for each project.' },
]

export default function About() {
  return (
    <Section id="about" aria-labelledby="about-title" className="border-t border-lb-line bg-lb-mist">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <figure className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-[20px] border border-lb-line bg-white lg:aspect-[5/6]">
              <img
                src={teamImg}
                alt="An engineering team reviewing construction drawings and documents in a site office"
                className="size-full object-cover"
                loading="lazy"
              />
            </div>
            <figcaption className="mt-3 text-sm text-lb-muted">Representative photography. Not actual company personnel or projects.</figcaption>
          </figure>

          <div>
            <SectionHeading id="about-title" eyebrow="About 10BuildLine" title="Built for better construction coordination." />
            <div className="mt-6 flex max-w-[60ch] flex-col gap-4 text-[17px] leading-relaxed text-lb-muted">
              <p>
                10BuildLine is the centralized project monitoring and workforce allocation platform developed for{' '}
                <strong className="font-semibold text-lb-ink">{COMPANY}</strong>.
              </p>
              <p>
                It replaces scattered coordination with one role-based system — where administrators, project managers,
                site teams, and clients each work from the information that is relevant and authorized for them.
              </p>
            </div>
            <ul className="mt-10 flex flex-col border-t border-lb-line">
              {pillars.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4 border-b border-lb-line py-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] border border-lb-line bg-white text-lb-royal">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.9} />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-lb-ink sm:text-lg">{title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-lb-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  )
}
