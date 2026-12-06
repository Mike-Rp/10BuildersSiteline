import { ArrowRight, CircleHelp } from 'lucide-react'
import Accordion from './Accordion'
import { Container, Section, SectionHeading } from './ui'
import { CLIENT_ACCESS_HREF, faqs } from '../data/content'

export default function Faq() {
  return (
    <Section id="faq" aria-labelledby="faq-title">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              id="faq-title"
              eyebrow="FAQ"
              title="Frequently asked questions"
              description="Learn more about 10BuildLine and accessing your construction projects."
            />
            <div className="mt-8 flex gap-3 rounded-[14px] border border-lb-line bg-lb-mist p-5">
              <CircleHelp aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-lb-royal" />
              <div>
                <p className="text-[15px] font-semibold text-lb-ink">Already have a client account?</p>
                <a href={CLIENT_ACCESS_HREF} className="group mt-1 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-lb-royal hover:text-lb-royal-hover">
                  Sign in to view your project
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </div>
          <Accordion items={faqs} />
        </div>
      </Container>
    </Section>
  )
}
