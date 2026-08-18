import type { ReactNode } from 'react'
import { useInView } from '@/hooks/useInView'

// Reusable "reveal on first view" wrapper. Content is visible by default
// (opacity-100) and only gets a translate/opacity head-start once JS has
// attached the observer and the section hasn't yet entered the viewport —
// so if IntersectionObserver never fires (unsupported browser, JS error),
// the section is simply shown, never permanently hidden.
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.15)
  return (
    <div
      ref={ref}
      className={`${inView ? 'animate-fade-up' : 'opacity-0 translate-y-6'} ${className}`}
    >
      {children}
    </div>
  )
}
