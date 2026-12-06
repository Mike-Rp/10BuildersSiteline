import { Camera, CircleCheck, Clock, Eye, Layers, ListChecks, ShieldCheck, Send } from 'lucide-react'
import structureImg from '../assets/structure.jpg'
import { Container, DemoTag, Section, SectionHeading, cx } from './ui'

const highlights = [
  { icon: Layers, title: 'Construction phase tracking', text: 'Organize each project into structured phases with clear schedules.' },
  { icon: ListChecks, title: 'Activity completion', text: 'Monitor activity checklists and overall progress per phase.' },
  { icon: Camera, title: 'Site photographs and evidence', text: 'Attach field photos and supporting files to each update.' },
  { icon: ShieldCheck, title: 'OPM review and approval', text: 'Office Project Managers verify submissions before release.' },
  { icon: Eye, title: 'Approved client visibility', text: 'Clients see only the information that has been approved.' },
]

const updates = [
  { title: 'Level 3 slab concrete pour', by: 'Submitted by SPM · 6 site photos', state: 'review' as const, date: 'Jun 18' },
  { title: 'Column rebar inspection, Level 3', by: 'Approved by OPM · shared with client', state: 'approved' as const, date: 'Jun 14' },
  { title: 'Level 2 formwork removal', by: 'Approved by OPM · shared with client', state: 'approved' as const, date: 'Jun 09' },
]

const checklist = [
  { label: 'Level 3 column rebar', done: true },
  { label: 'Level 3 slab formwork', done: true },
  { label: 'Level 3 slab concrete pour', done: false },
  { label: 'Level 4 column layout', done: false },
]

function MonitoringPreview() {
  return (
    <figure className="flex h-full flex-col overflow-hidden rounded-[20px] border border-lb-line bg-white">
      <figcaption className="sr-only">Illustrative project monitoring view with fictional data.</figcaption>
      <div className="flex items-center justify-between gap-3 border-b border-lb-line px-5 py-4 sm:px-6">
        <div>
          <p className="text-xs font-semibold text-lb-muted">Phase 3 of 5</p>
          <p className="text-base font-bold text-lb-ink">Structural Frame</p>
        </div>
        <DemoTag />
      </div>

      <div className="grid gap-0 sm:grid-cols-2">
        <div className="border-b border-lb-line p-5 sm:border-r sm:border-b-0 sm:p-6">
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-bold text-lb-ink">Activity checklist</p>
            <p className="text-sm font-semibold text-lb-royal">2 / 4</p>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {checklist.map((c) => (
              <li key={c.label} className="flex items-center gap-2.5 text-sm">
                {c.done ? (
                  <CircleCheck aria-hidden="true" className="size-[18px] shrink-0 text-lb-royal" />
                ) : (
                  <span aria-hidden="true" className="size-[18px] shrink-0 rounded-full border-2 border-lb-line" />
                )}
                <span className={c.done ? 'text-lb-ink' : 'text-lb-muted'}>{c.label}</span>
                <span className="sr-only">{c.done ? '(complete)' : '(pending)'}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-sm font-bold text-lb-ink">Phase progress</p>
          <p className="mt-3 text-[40px] leading-none font-extrabold tracking-tight text-lb-ink">
            68<span className="text-xl text-lb-muted">%</span>
          </p>
          <div className="mt-4 grid grid-cols-10 gap-1" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} className={cx('h-6 rounded-[3px]', i < 7 ? 'bg-lb-royal' : 'bg-lb-mist')} />
            ))}
          </div>
          <p className="mt-3 text-xs text-lb-muted">Target completion: August (demo)</p>
        </div>
      </div>

      <div className="border-t border-lb-line p-5 sm:p-6">
        <p className="text-sm font-bold text-lb-ink">Progress updates</p>
        <ol className="mt-4 flex flex-col">
          {updates.map((u, i) => (
            <li key={u.title} className="relative flex gap-3 pb-4 last:pb-0">
              {i < updates.length - 1 && <span aria-hidden="true" className="absolute top-8 bottom-0 left-[15px] w-px bg-lb-line" />}
              <span
                className={cx(
                  'flex size-8 shrink-0 items-center justify-center rounded-lg',
                  u.state === 'approved' ? 'bg-lb-royal text-white' : 'border border-lb-line bg-lb-mist text-lb-royal',
                )}
              >
                {u.state === 'approved' ? (
                  <CircleCheck aria-hidden="true" className="size-4" />
                ) : (
                  <Send aria-hidden="true" className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3">
                  <p className="text-sm font-semibold text-lb-ink">{u.title}</p>
                  <p className="text-xs text-lb-muted">{u.date}</p>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-lb-muted">
                  {u.state === 'review' && <Clock aria-hidden="true" className="size-3" />}
                  {u.state === 'review' ? 'Awaiting OPM review · not yet visible to client' : u.by}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  )
}

export default function Monitoring() {
  return (
    <Section id="monitoring" aria-labelledby="monitoring-title">
      <Container>
        <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            id="monitoring-title"
            eyebrow="Project visibility"
            title={
              <>
                Every milestone.
                <br /> Every update.
                <br /> Clearly connected.
              </>
            }
          />
          <p className="max-w-[52ch] text-[17px] leading-relaxed text-lb-muted sm:text-lg lg:pb-2">
            Follow construction progress through structured phases, activity checklists, field evidence, and approved
            project updates.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
          <div className="relative min-h-[320px] overflow-hidden rounded-[20px] border border-lb-line bg-lb-mist sm:min-h-[420px]">
            <img
              src={structureImg}
              alt="A multi-storey reinforced concrete building under construction with a tower crane"
              className="absolute inset-0 size-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-[12px] bg-white p-4 sm:inset-x-6 sm:bottom-6">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-lb-navy text-white">
                <Camera aria-hidden="true" className="size-5" />
              </span>
              <p className="text-sm leading-snug text-lb-ink">
                <strong className="block font-semibold">Field evidence, reviewed first</strong>
                <span className="text-lb-muted">Site photos reach clients only after OPM approval.</span>
              </p>
            </div>
          </div>
          <MonitoringPreview />
        </div>

        <ul className="mt-12 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-5">
          {highlights.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col gap-3 border-t border-lb-line pt-6">
              <Icon aria-hidden="true" className="size-6 text-lb-royal" strokeWidth={1.75} />
              <h3 className="text-base font-bold text-lb-ink">{title}</h3>
              <p className="text-[15px] leading-relaxed text-lb-muted">{text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
