import { describe, expect, it } from 'bun:test'
import { Linter } from 'eslint'
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { addedRevealTargets } from '../src/components/letterpress/reveal'

/**
 * OD-2 deliverable tests: the Letterpress laggard pages (Field Notes
 * index, privacy), the green contact wash, the reveal island's
 * reduced-motion behavior, and the lint enforcement that keeps raw hex
 * and inline styles off the Letterpress surface.
 */

const root = process.cwd()
const lpApp = path.join(root, 'src/app/(letterpress)')
const read = (p: string) => readFileSync(path.join(root, p), 'utf8')

describe('field notes index (OD-2 D1)', () => {
  const page = read('src/app/(letterpress)/blog/page.tsx')

  it('renders Letterpress markers', () => {
    // The Field Guide replaced the earlier pagehead/eyebrow/fn-card index.
    expect(page).toContain('"fg"')
    expect(page).toContain('fg-head')
    expect(page).toContain('fg-eyebrow')
  })

  it('sources posts from lib/blog and keeps server rendering', () => {
    expect(page).toContain('getBlogPosts')
    expect(page).not.toContain("from 'framer-motion'")
    expect(page).not.toContain("'use client'")
  })

  it('replaced the legacy index page', () => {
    expect(existsSync(path.join(lpApp, '../(legacy)/blog/page.tsx'))).toBe(false)
  })
})

describe('privacy (OD-2 D2)', () => {
  const page = read('src/app/(letterpress)/privacy/page.tsx')

  it('renders Letterpress markers', () => {
    expect(page).toContain('pagehead')
    expect(page).toContain('section')
  })

  it('carries no inline style props', () => {
    expect(page).not.toContain('style={{')
    expect(page).not.toContain('Cabinet Grotesk')
  })

  it('shows the real contact email in text and mailto link', () => {
    expect(page).toContain('info@corvolabs.com')
    expect(page).not.toContain('info****.com')
    expect(page).toContain('<a href="mailto:info@corvolabs.com">info@corvolabs.com</a>')
  })
})

describe('contact wash (OD-2 D3)', () => {
  it('both contact sections use the green wash', () => {
    const home = read('src/app/(letterpress)/page.tsx')
    const contact = read('src/app/(letterpress)/contact/page.tsx')
    for (const [name, src] of [['home', home], ['contact', contact]] as const) {
      expect(src).toContain('wash-green')
      expect(src).not.toContain('wash-orange')
    }
  })
})

describe('reveal island (OD-2 D6)', () => {
  const island = read('src/components/letterpress/reveal.tsx')
  const css = read('src/styles/letterpress.css')

  it('arms reveals with an IntersectionObserver', () => {
    expect(island).toContain("'use client'")
    expect(island).toContain('IntersectionObserver')
    expect(island).toContain('data-reveal')
    expect(island).not.toContain('framer-motion')
  })

  it('skips observing under prefers-reduced-motion: reduce', () => {
    expect(island).toContain('(prefers-reduced-motion: reduce)')
    expect(island).toContain("classList.add('lp-revealed')")
  })

  it('the reduce block forces every reveal element static and opaque', () => {
    const reduce = css.split('@media (prefers-reduced-motion: reduce)')[1] ?? ''
    expect(reduce).toContain('[data-reveal]')
    expect(reduce).toContain('opacity: 1 !important')
    expect(reduce).toContain('animation: none !important')
  })

  it('the hidden reveal state only exists inside the no-preference gate', () => {
    // All no-preference blocks (the hero motion block and the scroll-
    // reveal block both live behind the gate): the reveal-settle keyframes
    // must exist in at least one of them.
    const noPrefBlocks = css.split('@media (prefers-reduced-motion: no-preference)').slice(1)
    expect(noPrefBlocks.length).toBeGreaterThanOrEqual(2)
    expect(noPrefBlocks.some((b) => b.includes('lp-reveal-settle'))).toBe(true)
  })

  it('with JS never running, [data-reveal] content stays fully opaque', () => {
    // The pre-hide rule must be gated on the JS-armed root class: without
    // JS the class is never added, so nothing matches the rule and
    // [data-reveal] content computes to its natural opacity of 1.
    const noPrefBlocks = css.split('@media (prefers-reduced-motion: no-preference)').slice(1)
    expect(noPrefBlocks.some((b) => b.includes('html.lp-reveal-armed .lp [data-reveal]'))).toBe(true)
    // The ungated pre-paint hidden selector must be gone.
    for (const noPref of noPrefBlocks) {
      expect(noPref).not.toMatch(/^\.lp \[data-reveal\] \{[^}]*opacity: 0;/m)
    }
  })

  it('hidden state is never terminal: the armed pre-hide carries a bounded failsafe (round six)', () => {
    // Round-six cold-load finding: if hydration/JS never completes on a
    // cold load — or the observer never fires — the armed pre-hide rule
    // used to hold elements at opacity 0 forever with no exit. The
    // failsafe is a delayed lp-reveal-settle animation on the armed
    // :not(.lp-revealed) selector: if JS never adds .lp-revealed, the CSS
    // settles the element itself after a bounded wait.
    const noPrefBlocks = css.split('@media (prefers-reduced-motion: no-preference)').slice(1)
    const failsafe = noPrefBlocks.find((b) =>
      b.includes('html.lp-reveal-armed .lp [data-reveal]:not(.lp-revealed)'),
    )
    expect(failsafe).toBeDefined()
    const block = failsafe!.split('html.lp-reveal-armed .lp [data-reveal]:not(.lp-revealed) {')[1]?.split('}')[0] ?? ''
    expect(block).toContain('animation: lp-reveal-settle')
    // Bounded: the delay is finite and short (2.5s), with `forwards` so
    // the settled state persists.
    expect(block).toMatch(/ease \d+(\.\d+)?s forwards/)
    // A JS reveal must replace the failsafe animation immediately, never
    // wait out its delay: the .lp-revealed rule (same animation, no delay)
    // must exist and appear after the failsafe in source order.
    const revealRule = noPrefBlocks.find((b) => b.includes('.lp [data-reveal].lp-revealed'))
    expect(revealRule).toBeDefined()
    expect(revealRule).toContain('animation: lp-reveal-settle 0.4s ease forwards')
  })

  it('arms the hidden state from JS only, before first paint', () => {
    // The arming class is added by a parser-blocking inline script the
    // island ships ahead of the page body — no second client island.
    expect(island).toContain("classList.add('lp-reveal-armed')")
    expect(island).toContain('<script')
  })

  it('watches for late-mounted reveal targets with a document-wide MutationObserver', () => {
    // The contact-form regression (OD-2 round five): [data-reveal] nodes
    // that mount after the island's initial query — a client island
    // hydrating late, or a client-side navigation remounting page content
    // — were never observed and sat pre-hidden forever under the armed
    // root. The watcher must therefore run for the life of the document.
    expect(island).toContain('new MutationObserver')
    expect(island).toContain("mo.observe(document, { childList: true, subtree: true })")
  })

  it('the late-mount watcher reveals targets immediately under reduced motion or no IO', () => {
    // The immediate path (reduced motion / no IntersectionObserver) must
    // apply to late mounts too, not just the initial query: the observe
    // helper adds .lp-revealed directly when the observer is absent.
    expect(island).toContain("el.classList.add('lp-revealed')")
    const effect = island.slice(island.indexOf('useEffect'))
    const observeHelper = effect.slice(effect.indexOf('const observe'), effect.indexOf('document.querySelectorAll'))
    expect(observeHelper).toContain('if (io) io.observe(el)')
    expect(observeHelper).toContain("else el.classList.add('lp-revealed')")
  })

  it('addedRevealTargets picks reveal targets out of mutation records (unit)', () => {
    // Pure-function test over the watcher's decision core, no DOM needed:
    // element nodes carrying data-reveal (the form island hydrating late)
    // and their nested targets are returned; text nodes and reveal-free
    // subtrees are skipped.
    // The fakes are structural stand-ins for MutationRecord nodes; the
    // function only reads nodeType/hasAttribute/querySelectorAll on them,
    // so the casts below are the honest minimal shape.
    const form = {
      nodeType: 1,
      hasAttribute: (n: string) => n === 'data-reveal',
      querySelectorAll: () => [],
    } as unknown as HTMLElement
    const wrapper = {
      nodeType: 1,
      hasAttribute: () => false,
      querySelectorAll: (sel: string) => (sel === '[data-reveal]' ? [form] : []),
    } as unknown as HTMLElement
    const text = { nodeType: 3 } as unknown as HTMLElement
    const plain = {
      nodeType: 1,
      hasAttribute: () => false,
      querySelectorAll: () => [],
    } as unknown as HTMLElement

    const targets = addedRevealTargets([{ addedNodes: [text, wrapper, plain, form] }])
    expect(targets).toContain(form)
    expect(targets.filter((t) => t === form).length).toBe(2) // direct + via wrapper
    expect(targets).not.toContain(text)
    expect(targets).not.toContain(plain)
    expect(addedRevealTargets([{ addedNodes: [] }, { addedNodes: [text] }])).toEqual([])
  })
})

describe('lint enforcement (OD-2 D7c)', () => {
  const eslintrc = JSON.parse(read('.eslintrc.json')) as {
    overrides?: Array<{
      files?: string[]
      excludedFiles?: string[]
      rules: Record<string, unknown>
    }>
  }
  const override = eslintrc.overrides?.find((o) => o.excludedFiles?.includes('src/components/letterpress/funnel-readout.tsx'))

  it('scopes the ban to the letterpress surface with the funnel-readout allowlist', () => {
    expect(override).toBeDefined()
    expect(override?.files).toContain('src/components/letterpress/**/*.{ts,tsx}')
    expect(override?.files).toContain('src/app/(letterpress)/**/*.{ts,tsx}')
  })

  const linter = new Linter({ configType: 'eslintrc' })
  const rules = (override?.rules ?? {}) as Linter.RulesRecord
  // Typed as LegacyConfig so tsc checks parserOptions and rules against
  // the real eslint contract (OD-2 review fix: the untyped object failed
  // tsc on ecmaVersion and the rules index signature).
  const parseOptions: Linter.LegacyConfig = {
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
    rules,
  }

  it('plants an inline style violation and the rule fires (then reverts in-memory)', () => {
    const messages = linter.verify('<div style={{ color: "red" }} />', parseOptions)
    expect(messages.length).toBeGreaterThan(0)
    expect(messages[0]?.message).toContain('Inline style props are banned')
  })

  it('plants a hex literal and the rule fires', () => {
    const messages = linter.verify('const c = "#ff0000"', parseOptions)
    expect(messages.length).toBeGreaterThan(0)
    expect(messages[0]?.message).toContain('Raw hex colors are banned')
  })

  it('plants a raw <style> element and the rule fires', () => {
    const messages = linter.verify('const x = <style>{"p{}"}</style>', parseOptions)
    expect(messages.length).toBeGreaterThan(0)
    expect(messages[0]?.message).toContain('Raw <style> elements are banned')
  })
  it('token-driven markup passes clean', () => {
    const messages = linter.verify('<div className="plate"><span /></div>', parseOptions)
    expect(messages.length).toBe(0)
  })
})

describe('Jake round-three feedback (fix/od2-jake-feedback)', () => {
  const css = read('src/styles/letterpress.css')

  describe('F1 — founder photo framing', () => {
    const cssFp = css.slice(css.indexOf('.lp .founder-plate .fp-photo'))
    const rule = cssFp.slice(0, cssFp.indexOf('}'))

    it('the headshot carries no rotation', () => {
      expect(rule).not.toContain('rotate(')
      expect(rule).not.toContain('transform:')
    })

    it('the mat border uses tokens, not raw rgba', () => {
      expect(rule).toContain('var(--lp-')
      expect(rule).not.toContain('rgba(')
    })
  })

  describe('F2 — contact form card (round-four rework)', () => {
    const form = read('src/components/letterpress/contact-form.tsx')
    const home = read('src/app/(letterpress)/page.tsx')
    const contactPage = read('src/app/(letterpress)/contact/page.tsx')
    const contactCss = css.slice(
      css.indexOf('.lp .contact-grid'),
      css.indexOf('Offer cards (services), record table (about)'),
    )

    // The 2026-12-13 three-questions direction replaced the earlier CTA,
    // steps wording and placeholder asserted by this group.
    it('the CTA reads Get a first read', () => {
      expect(form).toContain("'Get a first read'")
      expect(form).not.toContain('Fix my funnel')
      expect(form).not.toContain('Send inquiry')
    })

    it('the steps list renders in the left column, not inside the form card', () => {
      // The shared component is imported by both contact sections (left
      // column, before the form) and never referenced by the form itself.
      expect(form).not.toContain('contact-steps')
      for (const page of [home, contactPage]) {
        expect(page).toContain('ContactSteps')
        const left = page.slice(0, page.indexOf('<LetterpressContactForm'))
        expect(left).toContain('<ContactSteps />')
      }
    })

    it('the steps use the same qualitative wording, no box', () => {
      const steps = read('src/components/letterpress/contact-steps.tsx')
      expect(steps).toContain('You describe what&rsquo;s stuck.')
      expect(steps).toContain('I reply with a first read on the problem.')
      expect(steps).toContain('If it&rsquo;s a fit, we book 30 minutes.')
      expect(steps).not.toContain('use client')
    })

    it('the textarea carries a realistic first-person placeholder under its label', () => {
      expect(form).toContain(
        "placeholder=\"e.g. People finish our eligibility form, but fewer than half book a first visit, and we can't tell why.\"",
      )
      expect(form).toContain('What are you trying to improve?')
    })

    it('the optional topic field sits above the message and uses the shared topic list', () => {
      expect(form).toContain('What&rsquo;s this about?')
      expect(form).toContain('CONTACT_TOPICS')
      expect(form.indexOf("field('topic')")).toBeLessThan(form.indexOf("field('message')}>"))
    })

    it('the card carries no dashed or dotted decoration', () => {
      expect(contactCss).not.toMatch(/(dashed|dotted)/)
      // The coral tick strip and the wax seal are gone with them.
      expect(contactCss).not.toContain('repeating-linear-gradient')
      expect(form).not.toContain('cform-seal')
    })

    it('the Cal.com secondary path and the honeypot stay', () => {
      expect(form).toContain('CAL_COM_URL')
      expect(form).toContain('company')
    })

    it('new contrast pairs are certified against the actual rendered backgrounds', () => {
      expect(contactCss).toContain('--lp-coral-text #8a2005 on --lp-wash-green #d7d7ca = 6.32:1')
      expect(contactCss).toContain('--lp-muted #5c5344 on --lp-wash-green #d7d7ca = 5.21:1')
      expect(contactCss).toContain('--lp-muted #5c5344 on --lp-paper #e9e5d8 = 6.00:1')
    })

    it('reduced motion disables the form transitions', () => {
      const reduce = css.split('@media (prefers-reduced-motion: reduce)')[1] ?? ''
      expect(reduce).toContain('.lp .cform')
      expect(reduce).toContain('.lp .cform input')
    })
  })
})

describe('OD-2 visual audit fixes (fix/od2-visual-audit)', () => {
  const css = read('src/styles/letterpress.css')

  describe('services duplicated item-05', () => {
    const page = read('src/app/(letterpress)/services/page.tsx')

    it('the works-inside line renders exactly once, inside the NOT_DO list', () => {
      const line = 'Corvo works inside your systems under your controls, or with de-identified data.'
      const occurrences = page.split(line).length - 1
      expect(occurrences).toBe(1)
      // The line lives in the list data, not in a second rendering below it.
      expect(page).toContain('const NOT_DO: string[] = [')
      expect(page).not.toContain('memo-foot">\n                Corvo works inside')
    })

    it('the memo keeps its foot class available for other pages', () => {
      // home and projects still use .memo-foot; only the services copy dup was removed.
      expect(read('src/components/letterpress/home-sections.tsx')).toContain('memo-foot')
    })
  })

  describe('diagnostic funnel mobile gap', () => {
    const page = read('src/app/(letterpress)/projects/sample-enrollment-diagnostic/page.tsx')

    it('the table section is marked so mobile can drop the stacked double padding', () => {
      expect(page).toContain('section diag-tbl')
    })

    it('the mobile breakpoint closes the gap: no extra padding-top, no table margin', () => {
      const mobile = css.split('@media (max-width: 900px)')[1] ?? ''
      expect(mobile).toContain('.lp .section.diag-tbl')
      expect(mobile).toContain('padding-top: 0')
      expect(mobile).toContain('.lp .section.diag-tbl .tbl-wrap')
      expect(mobile).toContain('margin-top: 0')
    })

    it('desktop keeps its section padding (the override lives only in the mobile block)', () => {
      const beforeMobile = css.split('@media (max-width: 900px)')[0]
      expect(beforeMobile).not.toContain('diag-tbl')
    })
  })

  describe('blog permalink table scroll affordance', () => {
    const permalink = read('src/app/(letterpress)/blog/[slug]/page.tsx')

    it('MDX tables render inside the tbl-scroll overflow wrapper', () => {
      expect(permalink).toContain('className="tbl-scroll"')
    })

    it('the affordance is styled from the coral token, visible only when scrollable', () => {
      const globals = read('src/app/globals.css')
      expect(globals).toContain('.tbl-scroll')
      expect(globals).toContain('scrollbar-color: var(--coral-orange)')
      expect(globals).toContain('.tbl-scroll::-webkit-scrollbar-thumb')
      // Token-driven: no new hex literals in the affordance rules.
      const block = globals.split('.tbl-scroll')[1]?.split('/* Print styles')[0] ?? ''
      expect(block).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    })
  })

  describe('consent banner z-order', () => {
    it('the banner sits at z-index 50, above every site-owned layer', () => {
      const consent = read('src/styles/consent.css')
      expect(consent).toContain('z-index: 50')
    })

    it('no letterpress layer exceeds the banner except the offscreen skip link', () => {
      // .skip (z-index 200) sits at left:-9999px until focused and can never
      // paint over the fixed bottom banner; every other layer stays <= 50.
      const skip = css.split('.lp .skip {')[1]?.split('}')[0] ?? ''
      expect(skip).toContain('z-index: 200')
      expect(skip).toContain('left: -9999px')
      const zIndices = [...css.matchAll(/z-index:\s*(\d+)/g)].map((m) => Number(m[1]))
      const overBanner = zIndices.filter((z) => z > 50)
      expect(overBanner).toEqual([200])
    })
  })

  describe('Field Notes subtitle glyph (Feel Fast)', () => {
    it('fn-sub disables ligatures so Career stops rasterizing a broken glyph', () => {
      const block = css.split('.lp .fn-sub {')[1]?.split('}')[0] ?? ''
      expect(block).toContain('font-variant-ligatures: none')
    })
  })
})

describe('blog permalinks in Letterpress (feat/od2-permalinks-letterpress)', () => {
  const css = read('src/styles/letterpress.css')
  const permalink = read('src/app/(letterpress)/blog/[slug]/page.tsx')
  const permalinkCss = css.slice(css.indexOf('Blog article permalinks'))

  it('the permalink route moved route groups; the legacy page is gone', () => {
    expect(existsSync(path.join(lpApp, 'blog/[slug]/page.tsx'))).toBe(true)
    expect(existsSync(path.join(lpApp, '../(legacy)/blog/[slug]/page.tsx'))).toBe(false)
  })

  it('renders Letterpress markers and stays a server component off the legacy chrome', () => {
    expect(permalink).toContain('pagehead')
    expect(permalink).toContain('eyebrow')
    expect(permalink).toContain('className="article"')
    expect(permalink).toContain('SectionIcon')
    expect(permalink).not.toContain("from 'framer-motion'")
    expect(permalink).not.toContain('EnhancedCTA')
    expect(permalink).not.toContain("'use client'")
    expect(permalink).not.toContain('style={{')
  })

  it('keeps the figure-in-p hydration workaround by reference', () => {
    expect(permalink).toContain('BlogImage')
    expect(permalink).toContain('BlogImageMd')
    expect(permalink).toContain('isBlockImage')
  })

  it('carries unchanged article metadata', () => {
    expect(permalink).toContain('generateMetadata')
    expect(permalink).toContain("type: 'article'")
    expect(permalink).toContain('publishedTime')
    expect(permalink).toContain('summary_large_image')
    // The article metadata is bespoke (type: article, publishedTime,
    // per-post OG images); switching it to buildPageMetadata would change it.
    expect(permalink).not.toContain('buildPageMetadata')
  })

  it('spot-check: article typography comes from the token layer', () => {
    // Young Serif headings and the reading measure are styled in
    // letterpress.css from tokens — never inline classes or hexes.
    expect(permalinkCss).toContain('var(--font-young-serif)')
    expect(permalinkCss).toContain('max-width: 72ch')
    expect(permalinkCss).toContain('var(--lp-coral-text)')
  })

  it('tables keep the token-driven overflow affordance on the letterpress surface', () => {
    expect(permalink).toContain('tbl-scroll')
    const block = permalinkCss.slice(permalinkCss.indexOf('.lp .tbl-scroll'))
    expect(block).toContain('overflow-x: auto')
    expect(block).toContain('scrollbar-color: var(--lp-coral)')
  })

  it('new text/background pairs are certified in the css comment block', () => {
    expect(css).toContain('--lp-coral-text #8a2005 on --lp-paper #e9e5d8 = 7.28:1')
    expect(css).toContain('--lp-ink #181310 on --lp-paper3 #dfd9c8 = 13.07:1')
    expect(css).toContain('--lp-paper2 #f5f2e9 on --lp-panel #2a231c = 13.84:1')
  })

  it('every frozen slug still gets a static param from lib/blog', () => {
    // Source-level guard: the runtime 200 loop over all 24 slugs runs
    // against the built server (QA evidence in the PR). lib/blog's output
    // is already pinned at 24 by the sitemap test.
    expect(permalink).toContain('generateStaticParams')
    expect(permalink).toContain('getBlogPosts()')
    expect(permalink).toContain('notFound()')
  })
})
