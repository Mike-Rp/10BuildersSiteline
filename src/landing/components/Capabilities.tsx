import { Container } from './ui'
import { coreFeatures } from '../data/content'
import ProductPreview from './ProductPreview'
export default function Capabilities() {
  return <section id="features" className="editorial-platform scroll-mt-20"><Container><div className="editorial-section-heading"><p>01 / The platform</p><div><h2 id="features-title">See how a project comes together.</h2><p>Explore the relationship between people, schedules, progress, and project records.</p></div></div><ProductPreview /><div className="platform-feature-index">{coreFeatures.map((feature, index) => <a href={['#allocation','#monitoring','#documentation'][index]} key={feature.title}><span>0{index + 1}</span><div><h3>{feature.title}</h3><p>{feature.description}</p></div><span aria-hidden="true">↗</span></a>)}</div></Container></section>
}
