'use client'

import { useEffect } from 'react'

/**
 * Arming script: adds the JS-presence class to the root element before any
 * reveal content parses (the island renders this inline script ahead of
 * the page body in the letterpress layout). The CSS that pre-hides
 * [data-reveal] elements is scoped to html.lp-reveal-armed, so the hidden
 * state only ever exists while JS demonstrably runs.
 */
const ARM_SCRIPT = "document.documentElement.classList.add('lp-reveal-armed')"

/**
 * The one Letterpress motion island (OD-2 D6): watches for [data-reveal]
 * elements and toggles .lp-revealed when they enter the viewport. The
 * animation itself lives in letterpress.css inside the
 * prefers-reduced-motion: no-preference gate, and the pre-hide state is
 * gated on the armed root class above — so without JS, or with reduced
 * motion, everything renders statically and fully opaque. Server pages
 * stay server-rendered — this island ships one inline script and zero
 * visible markup.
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

  return <script dangerouslySetInnerHTML={{ __html: ARM_SCRIPT }} />
}
