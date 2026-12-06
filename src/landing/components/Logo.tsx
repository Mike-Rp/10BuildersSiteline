import { cx } from './ui'
export default function Logo({ tone = 'default', className }: { tone?: 'default' | 'inverse'; className?: string }) {
  return <span className={cx('approved-brand', tone === 'inverse' && 'approved-brand-inverse', className)}><img src="/images/10-builders-logo.png" width="30" height="46" alt="" /><span>10BuildLine<small>BY 10 BUILDERS</small></span></span>
}
