import { ButtonLink, Container } from './ui'
import { CLIENT_ACCESS_HREF } from '../data/content'

/* Blueprint-style elevation drawing of a building frame */
function BlueprintElevation() {
  const floors = [0, 1, 2, 3, 4, 5]
  const bays = [0, 1, 2, 3]
  return (
    <svg viewBox="0 0 420 360" className="h-full w-full" aria-hidden="true" fill="none" stroke="white" strokeWidth="1.25">
      <g opacity="0.18">
        {Array.from({ length: 15 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 30} y1="0" x2={i * 30} y2="360" strokeWidth="0.75" />
        ))}
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 30} x2="420" y2={i * 30} strokeWidth="0.75" />
        ))}
      </g>
      <g opacity="0.85">
        <line x1="40" y1="330" x2="400" y2="330" strokeWidth="2" />
        {floors.map((f) => (
          <line key={`f${f}`} x1="90" y1={330 - f * 46} x2="350" y2={330 - f * 46} />
        ))}
        {[...bays, 4].map((b) => (
          <line key={`c${b}`} x1={90 + b * 65} y1="330" x2={90 + b * 65} y2={330 - 5 * 46} />
        ))}
        {floors.slice(0, 5).map((f) =>
          bays.map((b) => (
            <rect key={`w${f}${b}`} x={100 + b * 65} y={330 - (f + 1) * 46 + 10} width="45" height="24" opacity="0.5" />
          )),
        )}
        {/* Dimension line */}
        <line x1="370" y1="330" x2="370" y2="100" strokeDasharray="4 4" opacity="0.7" />
        <line x1="364" y1="100" x2="376" y2="100" />
        <line x1="364" y1="330" x2="376" y2="330" />
        {/* Crane */}
        <line x1="60" y1="330" x2="60" y2="40" strokeWidth="1.75" />
        <line x1="30" y1="50" x2="300" y2="50" strokeWidth="1.75" />
        <line x1="60" y1="40" x2="30" y2="50" />
        <line x1="60" y1="40" x2="220" y2="50" opacity="0.6" />
        <line x1="250" y1="50" x2="250" y2="88" strokeDasharray="3 3" />
        <rect x="240" y="88" width="20" height="10" />
      </g>
    </svg>
  )
}

export default function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="pb-14 sm:pb-20 lg:pb-28">
      <Container>
        <div className="relative grid overflow-hidden rounded-[24px] bg-lb-navy lg:grid-cols-[1.25fr_1fr]">
          <div className="relative z-10 p-8 sm:p-12 lg:p-16">
            <h2 id="cta-title" className="text-[32px] leading-[1.1] font-bold tracking-[-0.025em] text-white sm:text-[44px] lg:text-[52px]">
              Build with clarity.
              <br /> Move forward with confidence.
            </h2>
            <p className="mt-6 max-w-[50ch] text-[17px] leading-relaxed text-white/75 sm:text-lg">
              Stay connected to your construction project through organized progress updates, shared documents, and
              verified project information.
            </p>
            <div className="mt-10">
              <ButtonLink href={CLIENT_ACCESS_HREF} variant="inverse" icon size="lg" className="w-full sm:w-auto">
                Access Your Project
              </ButtonLink>
            </div>
          </div>
          <div className="relative h-56 border-t border-white/10 sm:h-72 lg:h-auto lg:border-t-0 lg:border-l">
            <div className="absolute inset-0 p-6 lg:p-10">
              <BlueprintElevation />
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
