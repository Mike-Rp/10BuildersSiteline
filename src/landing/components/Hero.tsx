import { ButtonLink, Container } from './ui'
import { CLIENT_ACCESS_HREF } from '../data/content'
import structure from '../assets/structure.jpg'

export default function Hero() {
  return <section id="home" aria-labelledby="hero-title" className="editorial-hero scroll-mt-20">
    <Container>
      <div className="hero-editorial-copy">
        <div><p className="editorial-index">10 Builders / Project coordination</p><h1 id="hero-title">Better coordination.<br /><span>Stronger project execution.</span></h1></div>
        <div className="hero-editorial-aside"><p>Connect engineering teams, allocate the right workforce, and monitor construction progress in one centralized platform.</p><div className="hero-actions"><ButtonLink href={CLIENT_ACCESS_HREF}>Access Your Project</ButtonLink><a href="#features" className="editorial-link">Explore the Platform <span aria-hidden="true">↗</span></a></div></div>
      </div>
      <figure className="hero-architecture"><img src={structure} alt="Concrete structural frame and architectural lines on a construction site" /><figcaption><span>From the first assignment to the final handover.</span><span>Representative construction photography</span></figcaption></figure>
    </Container>
  </section>
}
