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
 * Structural subset of Element the late-mount watcher needs — kept minimal
 * so the decision logic is unit-testable without a DOM implementation.
 * Real MutationRecords satisfy this shape (their addedNodes are Nodes, and
 * the optional members are only read on element nodes).
 */
export interface RevealCandidate {
    nodeType: number
    hasAttribute?: (name: string) => boolean
    querySelectorAll?: (selector: string) => ArrayLike<RevealCandidate>
}

export interface RevealMutationRecord {
    addedNodes: ArrayLike<RevealCandidate>
}

/**
 * Pure decision core of the late-mount watcher: given mutation records,
 * return the [data-reveal] elements that need revealing — added nodes that
 * are themselves reveal targets, plus any reveal targets among their
 * descendants. Text nodes and reveal-free subtrees yield nothing.
 */
export function addedRevealTargets(
    records: ArrayLike<RevealMutationRecord>,
): HTMLElement[] {
    const targets: HTMLElement[] = []
    for (const record of Array.from(records)) {
        for (const node of Array.from(record.addedNodes)) {
            if (node.nodeType !== 1) continue
            const el = node as HTMLElement
            if (el.hasAttribute?.('data-reveal')) targets.push(el)
            for (const nested of Array.from(el.querySelectorAll?.('[data-reveal]') ?? [])) {
                targets.push(nested as HTMLElement)
            }
        }
    }
    return targets
}

/**
 * The one Letterpress motion island (OD-2 D6): watches for [data-reveal]
 * elements and toggles .lp-revealed when they enter the viewport. The
 * animation itself lives in letterpress.css inside the
 * prefers-reduced-motion: no-preference gate, and the pre-hide state is
 * gated on the armed root class above — so without JS, or with reduced
 * motion, everything renders statically and fully opaque. Server pages
 * stay server-rendered — this island ships one inline script and zero
 * visible markup.
 *
 * The watcher runs for the life of the document, not just the first render:
 * [data-reveal] nodes that mount after this effect's initial query — a
 * client island hydrating late (the contact form), or any client-side
 * navigation remounting page content — would otherwise sit under the armed
 * root pre-hidden forever, never observed by the IntersectionObserver.
 * A MutationObserver catches them and observes them like any other target.
 */
export function RevealIsland() {
    useEffect(() => {
        // The reduced-motion gate is in CSS; this JS check just skips the
        // observer so no scroll-tied toggling happens for readers who asked
        // for less motion — late mounts get their reveal class immediately.
        const immediate =
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            !('IntersectionObserver' in window)

        const io = immediate
            ? undefined
            : new IntersectionObserver(
                  (entries) => {
                      for (const entry of entries) {
                          if (entry.isIntersecting) {
                              entry.target.classList.add('lp-revealed')
                              io?.unobserve(entry.target)
                          }
                      }
                  },
                  { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
              )

        const observe = (el: HTMLElement) => {
            if (io) io.observe(el)
            else el.classList.add('lp-revealed')
        }

        document.querySelectorAll<HTMLElement>('[data-reveal]').forEach(observe)

        const mo = new MutationObserver((records) => {
            for (const el of addedRevealTargets(records)) observe(el)
        })
        mo.observe(document, { childList: true, subtree: true })

        return () => {
            io?.disconnect()
            mo.disconnect()
        }
    }, [])

    return <script dangerouslySetInnerHTML={{ __html: ARM_SCRIPT }} />
}
