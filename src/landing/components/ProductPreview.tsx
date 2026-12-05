import {
  Bell,
  Building2,
  CalendarDays,
  Camera,
  CircleCheck,
  Clock,
  FolderOpen,
  LayoutDashboard,
  Search,
  UsersRound,
} from 'lucide-react'
import { DemoTag, cx } from './ui'
import { demoPhases, demoProject } from '../data/content'

const sideNav = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'Projects', icon: Building2 },
  { label: 'Workforce', icon: UsersRound },
  { label: 'Schedule', icon: CalendarDays },
  { label: 'Documents', icon: FolderOpen },
  { label: 'Notifications', icon: Bell },
]

const team = [
  { initials: 'AR', name: 'Engr. A. Reyes', role: 'Office Project Manager' },
  { initials: 'JD', name: 'Engr. J. Dela Rosa', role: 'Site Project Manager' },
  { initials: 'LS', name: 'Engr. L. Santos', role: 'Site Project Manager' },
]

function StatusDot({ status }: { status: string }) {
  if (status === 'complete') return <CircleCheck aria-hidden="true" className="size-4 text-lb-royal" />
  if (status === 'active') return <span aria-hidden="true" className="size-4 rounded-full border-[5px] border-lb-royal bg-white" />
  return <span aria-hidden="true" className="size-4 rounded-full border-2 border-lb-line bg-white" />
}

/* Illustrative 10BuildLine OPM project overview, built from fictional data */
export default function ProductPreview() {
  return (
    <figure className="overflow-hidden rounded-[20px] border border-lb-line bg-white shadow-[0_24px_48px_-24px_rgba(11,33,74,0.22)]">
      <figcaption className="sr-only">
        Illustrative preview of the 10BuildLine project overview using fictional demonstration data.
      </figcaption>

      {/* Window bar */}
      <div className="flex items-center gap-3 border-b border-lb-line bg-lb-mist px-4 py-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-lb-line" />
          <span className="size-2.5 rounded-full bg-lb-line" />
          <span className="size-2.5 rounded-full bg-lb-line" />
        </div>
        <div className="mx-auto hidden h-7 w-full max-w-sm items-center justify-center rounded-md border border-lb-line bg-white text-xs text-lb-muted sm:flex">
          app.10buildline / projects / overview
        </div>
        <DemoTag className="ml-auto sm:ml-0" />
      </div>

      <div className="grid md:grid-cols-[200px_1fr]">
        {/* Sidebar */}
        <aside className="hidden border-r border-lb-line bg-white p-4 md:block" aria-hidden="true">
          <p className="px-2 pb-3 text-[11px] font-semibold tracking-wider text-lb-muted uppercase">OPM Workspace</p>
          <ul className="flex flex-col gap-1">
            {sideNav.map(({ label, icon: Icon, active }) => (
              <li
                key={label}
                className={cx(
                  'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium',
                  active ? 'bg-lb-mist text-lb-royal' : 'text-lb-muted',
                )}
              >
                <Icon className="size-4" strokeWidth={1.9} />
                {label}
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0 bg-[#FAFCFF] p-4 sm:p-6">
          {/* Project header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-lb-muted">{demoProject.code} · {demoProject.type}</p>
              <p className="mt-1 text-lg font-bold tracking-tight text-lb-ink sm:text-xl">{demoProject.name}</p>
            </div>
            <div className="hidden h-9 items-center gap-2 rounded-lg border border-lb-line bg-white px-3 text-xs text-lb-muted sm:flex" aria-hidden="true">
              <Search className="size-3.5" /> Search project records
            </div>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
            {/* Phase timeline */}
            <div className="rounded-xl border border-lb-line bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-lb-ink">Construction phases</p>
                <p className="text-xs font-semibold text-lb-royal">{demoProject.progress}% overall</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-lb-mist" aria-hidden="true">
                <div className="h-full rounded-full bg-lb-royal" style={{ width: `${demoProject.progress}%` }} />
              </div>
              <ol className="mt-4 flex flex-col">
                {demoPhases.map((phase, i) => (
                  <li key={phase.name} className="relative flex items-center gap-3 py-2.5">
                    {i < demoPhases.length - 1 && (
                      <span aria-hidden="true" className="absolute top-[30px] left-[7.5px] h-[calc(100%-12px)] w-px bg-lb-line" />
                    )}
                    <span className="relative z-10 flex size-4 items-center justify-center bg-white">
                      <StatusDot status={phase.status} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cx('block truncate text-[13px] font-semibold', phase.status === 'upcoming' ? 'text-lb-muted' : 'text-lb-ink')}>
                        {phase.name}
                      </span>
                      <span className="block text-[11px] text-lb-muted">{phase.window}</span>
                    </span>
                    <span className="hidden w-24 sm:block" aria-hidden="true">
                      <span className="block h-1.5 overflow-hidden rounded-full bg-lb-mist">
                        <span className="block h-full rounded-full bg-lb-azure" style={{ width: `${phase.progress}%` }} />
                      </span>
                    </span>
                    <span className="w-10 text-right text-xs font-semibold text-lb-ink tabular-nums">{phase.progress}%</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col gap-4">
              {/* Assigned team */}
              <div className="rounded-xl border border-lb-line bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-lb-ink">Assigned workforce</p>
                  <span className="text-[11px] font-semibold text-lb-royal">Confirmed</span>
                </div>
                <ul className="mt-3 flex flex-col gap-3">
                  {team.map((m) => (
                    <li key={m.name} className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-lb-mist text-[11px] font-bold text-lb-royal">
                        {m.initials}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-lb-ink">{m.name}</span>
                        <span className="block truncate text-[11px] text-lb-muted">{m.role}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Review queue */}
              <div className="rounded-xl border border-lb-line bg-white p-4 sm:p-5">
                <p className="text-sm font-bold text-lb-ink">Field updates for review</p>
                <ul className="mt-3 flex flex-col gap-2.5">
                  <li className="flex items-start gap-2.5">
                    <Camera aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-lb-royal" />
                    <span className="min-w-0 text-[12px] leading-snug text-lb-ink">
                      Level 3 slab pour · 6 photos
                      <span className="mt-0.5 flex items-center gap-1 text-[11px] text-lb-muted">
                        <Clock aria-hidden="true" className="size-3" /> Awaiting OPM approval
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-lb-royal" />
                    <span className="min-w-0 text-[12px] leading-snug text-lb-ink">
                      Column rebar inspection
                      <span className="mt-0.5 block text-[11px] text-lb-muted">Approved · shared with client</span>
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}
