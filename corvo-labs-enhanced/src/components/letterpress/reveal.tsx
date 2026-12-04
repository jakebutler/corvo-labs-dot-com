'use client'

import { useEffect } from 'react'

/**
 * The one Letterpress motion island (OD-2 D6): watches for [data-reveal]
 * elements and toggles .lp-revealed when they enter the viewport. The
 * animation itself lives in letterpress.css inside the
 * prefers-reduced-motion: no-preference gate, so with reduced motion (or
 * before/without JS) everything renders statically and fully opaque.
 * Server pages stay server-rendered — this island ships zero markup.
 */
export function RevealIsland() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (els.length === 0) return

    // The reduced-motion gate is in CSS; this JS check just skips observing
    // so no class toggling happens for readers who asked for less motion.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('lp-revealed'))
      return
    }

    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('lp-revealed'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('lp-revealed')
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return null
}
