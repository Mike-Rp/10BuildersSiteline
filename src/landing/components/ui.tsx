import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

/* Shared centered container: 1280px max, 16 / 24 / 32px gutters */
export function Container({ className, children, ...rest }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={cx('mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8', className)} {...rest}>
      {children}
    </div>
  )
}

export function Section({ className, children, ...rest }: ComponentPropsWithoutRef<'section'>) {
  return (
    <section className={cx('scroll-mt-20 py-14 sm:py-20 lg:py-28', className)} {...rest}>
      {children}
    </section>
  )
}

type Variant = 'primary' | 'secondary' | 'inverse' | 'ghost'

const variants: Record<Variant, string> = {
  primary: 'bg-lb-royal text-white hover:bg-lb-royal-hover border border-lb-royal hover:border-lb-royal-hover',
  secondary: 'bg-white text-lb-ink border border-lb-line hover:border-lb-royal hover:text-lb-royal',
  inverse: 'bg-white text-lb-navy border border-white hover:bg-lb-mist',
  ghost: 'bg-transparent text-white border border-white/40 hover:border-white',
}

type ButtonBase = { variant?: Variant; icon?: boolean; size?: 'md' | 'lg'; children: ReactNode; className?: string }

function buttonClass(variant: Variant, size: 'md' | 'lg', className?: string) {
  return cx(
    'group inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors duration-200 select-none',
    size === 'lg' ? 'min-h-14 px-6 text-base' : 'min-h-12 px-5 text-[15px]',
    variants[variant],
    className,
  )
}

function Arrow() {
  return (
    <ArrowRight
      aria-hidden="true"
      className="size-[18px] transition-transform duration-200 group-hover:translate-x-0.5"
      strokeWidth={2}
    />
  )
}

export function ButtonLink({
  variant = 'primary',
  icon,
  size = 'md',
  className,
  children,
  ...rest
}: ButtonBase & Omit<ComponentPropsWithoutRef<'a'>, 'className' | 'children'>) {
  return (
    <a className={buttonClass(variant, size, className)} {...rest}>
      {children}
      {icon && <Arrow />}
    </a>
  )
}

export function Button({
  variant = 'primary',
  icon,
  size = 'md',
  className,
  children,
  type = 'button',
  ...rest
}: ButtonBase & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {children}
      {icon && <Arrow />}
    </button>
  )
}

export function Eyebrow({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'inverse' }) {
  return (
    <p
      className={cx(
        'flex items-center gap-3 text-[13px] font-bold tracking-[0.14em] uppercase',
        tone === 'inverse' ? 'text-white/80' : 'text-lb-royal',
      )}
    >
      <span aria-hidden="true" className={cx('h-px w-8', tone === 'inverse' ? 'bg-white/50' : 'bg-lb-royal')} />
      {children}
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'default',
  id,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  tone?: 'default' | 'inverse'
  id?: string
}) {
  const center = align === 'center'
  return (
    <div className={cx('flex flex-col gap-5', center && 'mx-auto items-center text-center', center && 'max-w-3xl')}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2
        id={id}
        className={cx(
          'text-[32px] leading-[1.1] font-bold tracking-[-0.025em] sm:text-[40px] lg:text-[48px]',
          tone === 'inverse' ? 'text-white' : 'text-lb-ink',
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cx(
            'max-w-[60ch] text-[17px] leading-relaxed sm:text-lg',
            tone === 'inverse' ? 'text-white/75' : 'text-lb-muted',
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}

export function DemoTag({ className, tone = 'default' }: { className?: string; tone?: 'default' | 'inverse' }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase',
        tone === 'inverse' ? 'border-white/30 text-white/85' : 'border-lb-line bg-white text-lb-muted',
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-lb-azure" />
      Demo data
    </span>
  )
}

/* Subtle blueprint grid drawn with an SVG pattern (no gradients) */
export function BlueprintGrid({ className, id, tone = 'default' }: { className?: string; id: string; tone?: 'default' | 'inverse' }) {
  const stroke = tone === 'inverse' ? 'rgba(255,255,255,0.07)' : '#DCE5F1'
  return (
    <svg aria-hidden="true" className={cx('pointer-events-none absolute inset-0 size-full', className)}>
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke={stroke} strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
