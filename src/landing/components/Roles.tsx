import { ArrowRight, Lock } from 'lucide-react'
import { Container, Section, SectionHeading, cx } from './ui'
import { CLIENT_ACCESS_HREF, roles, type Role } from '../data/content'

export function RoleCard({ role }: { role: Role }) {
  const Icon = role.icon
  const isClient = role.access === 'client'
  return (
    <article
      className={cx(
        'flex h-full flex-col rounded-[20px] border p-6 sm:p-7',
        isClient ? 'border-lb-royal bg-lb-mist' : 'border-lb-line bg-white',
      )}
    >
      <div className="flex items-center justify-between">
        <span className={cx('flex size-12 items-center justify-center rounded-[12px]', isClient ? 'bg-lb-royal text-white' : 'bg-lb-mist text-lb-royal')}>
          <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
        </span>
        <span className="text-xs font-semibold tracking-wide text-lb-muted uppercase">{role.short}</span>
      </div>
      <h3 className="mt-8 text-xl font-bold tracking-tight text-lb-ink">{role.title}</h3>
      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-lb-muted">{role.description}</p>
      <div className="mt-6 border-t border-lb-line pt-5">
        {isClient ? (
          <a href={CLIENT_ACCESS_HREF} className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-lb-royal hover:text-lb-royal-hover">
            Go to Client Access
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        ) : (
          <p className="flex min-h-11 items-center gap-2 text-sm text-lb-muted">
            <Lock aria-hidden="true" className="size-4" /> Authorized company personnel
          </p>
        )}
      </div>
    </article>
  )
}

export default function Roles() {
  return (
    <Section id="roles" aria-labelledby="roles-title">
      <Container>
        <SectionHeading
          id="roles-title"
          eyebrow="Built for every role"
          align="center"
          title="One platform. Every project stakeholder."
          description="Purpose-built workspaces designed around the responsibilities of each project stakeholder."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {roles.map((r) => (
            <RoleCard key={r.title} role={r} />
          ))}
        </div>
      </Container>
    </Section>
  )
}
