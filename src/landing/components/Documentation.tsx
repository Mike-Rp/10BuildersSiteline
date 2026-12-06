import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Archive, Bell, CircleCheck, FileText, FolderOpen, Image, FileChartColumn, Folder, ChevronRight } from 'lucide-react'
import sitePhoto from '../assets/site-inspection.jpg'
import { Container, Section, SectionHeading, cx } from './ui'

function BentoCard({
  icon: Icon,
  title,
  text,
  children,
  className,
  tone = 'default',
}: {
  icon: LucideIcon
  title: string
  text: string
  children: ReactNode
  className?: string
  tone?: 'default' | 'navy'
}) {
  const navy = tone === 'navy'
  return (
    <article
      className={cx(
        'flex flex-col overflow-hidden rounded-[20px] border',
        navy ? 'border-lb-navy bg-lb-navy text-white' : 'border-lb-line bg-white',
        className,
      )}
    >
      <div className="flex-1 p-4 sm:p-5" aria-hidden="true">
        {children}
      </div>
      <div className="flex gap-4 p-6 pt-2 sm:p-8 sm:pt-2">
        <span
          className={cx(
            'flex size-11 shrink-0 items-center justify-center rounded-[12px]',
            navy ? 'bg-white/10 text-white' : 'bg-lb-mist text-lb-royal',
          )}
        >
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.9} />
        </span>
        <div>
          <h3 className={cx('text-lg font-bold tracking-tight sm:text-xl', navy ? 'text-white' : 'text-lb-ink')}>{title}</h3>
          <p className={cx('mt-1.5 text-[15px] leading-relaxed', navy ? 'text-white/75' : 'text-lb-muted')}>{text}</p>
        </div>
      </div>
    </article>
  )
}

const docs = [
  { name: 'Construction Contract.pdf', meta: 'Contract · Shared with client', type: 'PDF' },
  { name: 'Building Permit.pdf', meta: 'Permit · Authorized', type: 'PDF' },
  { name: 'Structural Drawings Rev C.pdf', meta: 'Drawings · Internal', type: 'PDF' },
  { name: 'Bill of Quantities.xlsx', meta: 'Estimate · Internal', type: 'XLS' },
]

export default function Documentation() {
  return (
    <Section id="documentation" aria-labelledby="docs-title" className="border-y border-lb-line bg-lb-mist">
      <Container>
        <SectionHeading
          id="docs-title"
          eyebrow="Centralized documentation"
          align="center"
          title="Keep every project detail in one place."
          description="Documents, reports, approved photographs, and updates stay organized by project — and visible only to the people authorized to see them."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-6 lg:mt-16 lg:gap-6">
          <BentoCard
            className="md:col-span-6 lg:col-span-4"
            icon={FileText}
            title="Project documents and contracts"
            text="Store contracts, permits, drawings, and estimates in one place, with access controlled by role."
          >
            <div className="rounded-[14px] border border-lb-line bg-[#FAFCFF]">
              <div className="flex items-center justify-between border-b border-lb-line px-4 py-3 text-xs font-semibold text-lb-muted">
                <span>Documents · Demo project</span>
                <span>4 files</span>
              </div>
              <ul>
                {docs.map((d) => (
                  <li key={d.name} className="flex items-center gap-3 border-b border-lb-line px-4 py-3 last:border-b-0">
                    <span className="flex h-9 w-8 shrink-0 items-center justify-center rounded-md border border-lb-line bg-white text-[9px] font-bold text-lb-royal">
                      {d.type}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-lb-ink">{d.name}</span>
                      <span className="block truncate text-xs text-lb-muted">{d.meta}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </BentoCard>

          <BentoCard
            className="md:col-span-3 lg:col-span-2"
            tone="navy"
            icon={FileChartColumn}
            title="Progress reports"
            text="Summaries of phase and activity completion, generated from approved updates."
          >
            <div className="flex h-full min-h-[200px] flex-col justify-end gap-3 rounded-[14px] border border-white/10 p-4">
              {[
                ['Mobilization', 100],
                ['Foundation', 100],
                ['Structural', 68],
                ['MEP', 12],
              ].map(([label, v]) => (
                <div key={label as string}>
                  <div className="flex justify-between text-xs text-white/75">
                    <span>{label}</span>
                    <span className="tabular-nums">{v}%</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-white" style={{ width: `${v}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard
            className="md:col-span-3 lg:col-span-2"
            icon={Image}
            title="Approved site photographs"
            text="Field photos are shared with clients once reviewed and approved."
          >
            <div className="relative h-full min-h-[200px] overflow-hidden rounded-[14px] bg-lb-mist">
              <img src={sitePhoto} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
              <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-md bg-white px-2 py-1 text-xs font-semibold text-lb-ink">
                <CircleCheck className="size-3.5 text-lb-royal" /> Approved by OPM
              </span>
            </div>
          </BentoCard>

          <BentoCard
            className="md:col-span-3 lg:col-span-2"
            icon={Bell}
            title="Notifications and updates"
            text="Stay informed when updates are submitted, reviewed, or shared."
          >
            <ul className="flex h-full flex-col justify-center gap-2.5">
              {[
                { t: 'New progress update approved', s: 'Structural Frame · 2h ago', on: true },
                { t: 'Document shared with you', s: 'Building Permit.pdf · 1d ago', on: false },
                { t: 'Phase marked complete', s: 'Foundation Works · 3d ago', on: false },
              ].map((n) => (
                <li key={n.t} className="flex items-start gap-3 rounded-[12px] border border-lb-line bg-white p-3">
                  <span className={cx('mt-1.5 size-2 shrink-0 rounded-full', n.on ? 'bg-lb-royal' : 'bg-lb-line')} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-lb-ink">{n.t}</span>
                    <span className="block truncate text-xs text-lb-muted">{n.s}</span>
                  </span>
                </li>
              ))}
            </ul>
          </BentoCard>

          <BentoCard
            className="md:col-span-3 lg:col-span-2"
            icon={Archive}
            title="Organized project records"
            text="Every project keeps its own structured record, from inquiry to completion."
          >
            <ul className="flex h-full flex-col justify-center gap-1 rounded-[14px] border border-lb-line bg-[#FAFCFF] p-3 text-sm">
              <li className="flex items-center gap-2 px-2 py-1.5 font-semibold text-lb-ink">
                <FolderOpen className="size-4 text-lb-royal" /> DEMO-PRJ-014
              </li>
              {['Inquiry and requirements', 'Workforce assignments', 'Phases and activities', 'Reports and documents'].map((f) => (
                <li key={f} className="ml-5 flex items-center gap-2 border-l border-lb-line px-3 py-1.5 text-lb-muted">
                  <Folder className="size-4 shrink-0" />
                  <span className="truncate">{f}</span>
                  <ChevronRight className="ml-auto size-3.5 shrink-0" />
                </li>
              ))}
            </ul>
          </BentoCard>
        </div>
      </Container>
    </Section>
  )
}
