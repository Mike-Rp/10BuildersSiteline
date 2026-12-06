import { useLayoutEffect, useRef, type ReactNode } from 'react'
export default function AuthTransition({ view, children }: { view: string; children: ReactNode }) {
 const shell = useRef<HTMLDivElement>(null)
 const content = useRef<HTMLDivElement>(null)
 useLayoutEffect(() => {
  const outer = shell.current, inner = content.current
  if (!outer || !inner) return
  let animation: Animation | undefined
  const measure = () => {
   const from = outer.getBoundingClientRect().height
   const to = inner.getBoundingClientRect().height
   animation?.cancel()
   outer.style.height = `${to}px`
   if (from && Math.abs(from-to)>1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) animation = outer.animate([{height:`${from}px`},{height:`${to}px`}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'})
  }
  measure()
  const observer = new ResizeObserver(measure); observer.observe(inner)
  return () => { observer.disconnect(); animation?.cancel() }
 }, [])
 useLayoutEffect(() => {
  content.current?.querySelector<HTMLElement>('h1, input')?.focus({preventScroll:true})
 }, [view])
 return <div ref={shell} className="auth-transition-shell"><div ref={content}><div key={view} className="auth-transition-content">{children}</div></div></div>
}
