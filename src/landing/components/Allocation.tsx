import { useRef, useState, type KeyboardEvent } from 'react'
import { BadgeCheck, CircleCheck, ClipboardList, HardHat, Info, Undo2, UserCheck, Wrench } from 'lucide-react'
import { Button, Container, DemoTag, Section, SectionHeading, cx } from './ui'
import { allocationSteps, allocationTabs, demoProject, type AllocationTab } from '../data/content'

const tabIcons = { opm: ClipboardList, spm: HardHat, sub: Wrench } as const

function AllocationPanel({ tab }: { tab: AllocationTab }) {
  const [confirmed, setConfirmed] = useState(false)
  const [selected, setSelected] = useState<string[]>(() =>
    tab.candidates.filter((c) => c.fit === 'Strong match').map((c) => c.name),
  )
  const toggle = (name: string) =>
    setSelected((s) => (s.includes(name) ? s.filter((n) => n !== name) : [...s, name]))

  return (
    <div className="animate-panel-in flex flex-col">
      <div className="flex flex-col gap-3 border-b border-lb-line p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold text-lb-muted">{demoProject.code} · {demoProject.name}</p>
          <h3 className="mt-1 text-lg font-bold tracking-tight text-lb-ink">{tab.panelTitle}</h3>
          <p className="mt-1 text-sm text-lb-muted">{tab.panelSubtitle}</p>
        </div>
        <DemoTag className="self-start" />
      </div>

      <dl className="grid grid-cols-3 border-b border-lb-line bg-lb-mist">
        {tab.requirements.map((r, i) => (
          <div key={r.label} className={cx('min-w-0 px-4 py-3 sm:px-6', i > 0 && 'border-l border-lb-line')}>
            <dt className="truncate text-[11px] font-semibold tracking-wide text-lb-muted uppercase">{r.label}</dt>
            <dd className="mt-0.5 truncate text-sm font-bold text-lb-ink">{r.value}</dd>
          </div>
        ))}
      </dl>

      <fieldset className="flex flex-col gap-3 p-5 sm:p-6" disabled={confirmed}>
        <legend className="sr-only">Recommended personnel — select to include</legend>
        {tab.candidates.map((c) => {
          const isOn = selected.includes(c.name)
          const unavailable = c.tags.some((t) => t.includes('elsewhere'))
          return (
            <label
              key={c.name}
              className={cx(
                'flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors',
                isOn ? 'border-lb-royal bg-lb-mist' : 'border-lb-line bg-white hover:border-lb-royal/50',
                confirmed && 'cursor-default',
              )}
            >
              <input
                type="checkbox"
                checked={isOn}
                onChange={() => toggle(c.name)}
                className="size-5 shrink-0 accent-lb-royal"
              />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-lb-ink">{c.name}</span>
                  <span
                    className={cx(
                      'rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
                      c.fit === 'Strong match' ? 'bg-lb-royal text-white' : 'border border-lb-line bg-white text-lb-muted',
                    )}
                  >
                    {c.fit}
                  </span>
                </span>
                <span className="mt-0.5 block text-sm text-lb-muted">{c.detail}</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {c.tags.map((t) => (
                    <span
                      key={t}
                      className={cx(
                        'rounded-md border px-2 py-0.5 text-[11px] font-medium',
                        unavailable ? 'border-lb-line text-lb-muted' : 'border-lb-line bg-white text-lb-ink',
                      )}
                    >
                      {t}
                    </span>
                  ))}
                </span>
              </span>
            </label>
          )
        })}
      </fieldset>

      <div className="mt-auto flex flex-col gap-4 border-t border-lb-line bg-[#FAFCFF] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <p className="flex items-start gap-2 text-sm text-lb-muted" role="status" aria-live="polite">
          {confirmed ? (
            <>
              <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-lb-royal" />
              <span>
                <strong className="font-semibold text-lb-ink">Demo selection confirmed.</strong> No real assignment was made.
              </span>
            </>
          ) : (
            <>
              <UserCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-lb-royal" />
              <span>{tab.reviewer}</span>
            </>
          )}
        </p>
        {confirmed ? (
          <Button variant="secondary" onClick={() => setConfirmed(false)} className="shrink-0">
            <Undo2 aria-hidden="true" className="size-4" /> Reset demo
          </Button>
        ) : (
          <Button onClick={() => setConfirmed(true)} disabled={selected.length === 0} className="shrink-0 disabled:cursor-not-allowed disabled:opacity-50">
            <BadgeCheck aria-hidden="true" className="size-[18px]" /> {tab.confirmLabel}
          </Button>
        )}
      </div>
    </div>
  )
}

export default function Allocation() {
  const [activeId, setActiveId] = useState(allocationTabs[0].id)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const active = allocationTabs.find((t) => t.id === activeId)!

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const last = allocationTabs.length - 1
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = index === last ? 0 : index + 1
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = index === 0 ? last : index - 1
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = last
    if (next >= 0) {
      e.preventDefault()
      setActiveId(allocationTabs[next].id)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <Section id="allocation" aria-labelledby="allocation-title" className="border-y border-lb-line bg-lb-mist">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="flex flex-col">
            <SectionHeading
              id="allocation-title"
              eyebrow="Smarter workforce allocation"
              title={
                <>
                  Assign the right people.
                  <br className="hidden sm:block" /> Build the right team.
                </>
              }
              description="Support informed workforce decisions through structured recommendations based on engineering qualifications, project complexity, specialization, and personnel availability."
            />

            <ol className="mt-10 flex flex-col">
              {allocationSteps.map((step, i) => {
                const isCurrent = i + 1 === active.step || i === 3
                return (
                  <li key={step} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < allocationSteps.length - 1 && (
                      <span aria-hidden="true" className="absolute top-10 bottom-0 left-[19px] w-px bg-lb-line" />
                    )}
                    <span
                      className={cx(
                        'relative flex size-10 shrink-0 items-center justify-center rounded-[10px] border text-sm font-bold transition-colors duration-200',
                        isCurrent ? 'border-lb-royal bg-lb-royal text-white' : 'border-lb-line bg-white text-lb-muted',
                      )}
                    >
                      {i + 1}
                    </span>
                    <p className={cx('pt-2 text-base leading-snug transition-colors', isCurrent ? 'font-semibold text-lb-ink' : 'text-lb-muted')}>
                      {step}
                    </p>
                  </li>
                )
              })}
            </ol>

            <div className="mt-10 flex gap-3 rounded-[14px] border border-lb-line bg-white p-5">
              <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-lb-royal" />
              <p className="text-[15px] leading-relaxed text-lb-muted">
                <strong className="font-semibold text-lb-ink">Recommendations, not automatic assignments.</strong> Every
                allocation is reviewed and confirmed by authorized personnel before it takes effect.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col">
            <div
              role="tablist"
              aria-label="Allocation workflow stage"
              className="grid grid-cols-1 gap-2 rounded-[14px] border border-lb-line bg-white p-1.5 sm:grid-cols-3"
            >
              {allocationTabs.map((tab, i) => {
                const Icon = tabIcons[tab.id as keyof typeof tabIcons]
                const selected = tab.id === activeId
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[i] = el
                    }}
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveId(tab.id)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className={cx(
                      'flex min-h-12 items-center justify-center gap-2 rounded-[10px] px-3 text-sm font-semibold transition-colors duration-200',
                      selected ? 'bg-lb-navy text-white' : 'text-lb-muted hover:bg-lb-mist hover:text-lb-ink',
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div
              role="tabpanel"
              id={`panel-${active.id}`}
              aria-labelledby={`tab-${active.id}`}
              className="mt-4 flex flex-1 flex-col overflow-hidden rounded-[20px] border border-lb-line bg-white"
            >
              <AllocationPanel key={active.id} tab={active} />
            </div>
            <p className="mt-4 text-sm text-lb-muted">
              Interactive demo: select personnel and confirm to see the approval step. Names and organizations are
              fictional.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  )
}
