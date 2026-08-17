import { useEffect, useRef, useState } from 'react'

/**
 * Fire-once "reveal on first view" hook built on IntersectionObserver — no
 * library. Returns a ref to attach to the section and a boolean that flips
 * true the first time the element crosses the given threshold, then stays
 * true (does not re-trigger on scroll-out).
 *
 * Deliberately does NOT gate initial content visibility: callers must keep
 * the element visible by default (e.g. only add a translate/opacity utility
 * that is neutralized once `inView` is true) so that if IntersectionObserver
 * is unavailable or JS fails to run, real content is never permanently
 * hidden — only the entrance animation is skipped.
 */
export function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    // No IntersectionObserver support — treat as already in view rather
    // than leaving content permanently hidden.
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(node)

    // Safety net: if the observer never fires (e.g. an unusual layout, or
    // the element sits in a container that never triggers intersection),
    // reveal the section anyway after a short delay rather than risk
    // content staying invisible forever.
    const fallback = window.setTimeout(() => setInView(true), 2000)

    return () => {
      observer.disconnect()
      window.clearTimeout(fallback)
    }
  }, [threshold])

  return { ref, inView }
}
