import { cx } from './ui'

/* Original 10BuildLine mark: three structural floor lines rising along a build line */
export default function Logo({ tone = 'default', className }: { tone?: 'default' | 'inverse'; className?: string }) {
  const inverse = tone === 'inverse'
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 36 36" className="size-9 shrink-0" aria-hidden="true">
        <rect width="36" height="36" rx="9" fill={inverse ? '#FFFFFF' : '#0B214A'} />
        <rect x="9" y="22" width="18" height="3.5" rx="1" fill={inverse ? '#0B214A' : '#FFFFFF'} />
        <rect x="9" y="16" width="13" height="3.5" rx="1" fill={inverse ? '#0B214A' : '#FFFFFF'} />
        <rect x="9" y="10" width="8" height="3.5" rx="1" fill="#2563EB" />
        <rect x="25" y="9" width="2" height="10" rx="1" fill="#2563EB" />
      </svg>
      <span className={cx('text-[19px] font-extrabold tracking-[-0.03em]', inverse ? 'text-white' : 'text-lb-ink')}>
        <span className={inverse ? 'text-white/70' : 'text-lb-royal'}>10</span>BuildLine
      </span>
    </span>
  )
}
