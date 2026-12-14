import { describe, expect, it } from 'bun:test'
import fs from 'fs'
import path from 'path'

/**
 * Route smoke + metadata tests for the rebuilt commercial pages. These read
 * the page modules' source for their `metadata` exports (importing the page
 * modules directly would pull client components into the test runtime), and
 * check the built HTML output when present.
 */

const appDir = path.join(process.cwd(), 'src/app/(letterpress)')

function readSrc(rel: string): string {
  return fs.readFileSync(path.join(appDir, rel), 'utf8')
}

describe('commercial page metadata', () => {
  const pages: Array<{ file: string; path: string; titlePart: string }> = [
    { file: 'page.tsx', path: '/', titlePart: 'Corvo Labs' },
    { file: 'services/page.tsx', path: '/services', titlePart: 'Services' },
    { file: 'about/page.tsx', path: '/about', titlePart: 'About' },
    { file: 'projects/page.tsx', path: '/projects', titlePart: 'Work' },
    {
      file: 'projects/sample-enrollment-diagnostic/page.tsx',
      path: '/projects/sample-enrollment-diagnostic',
      titlePart: 'Sample Enrollment Diagnostic',
    },
    { file: 'contact/page.tsx', path: '/contact', titlePart: 'Contact' },
  ]

  for (const p of pages) {
    it(`${p.path} exports metadata with canonical URL and OG fields`, () => {
      const src = readSrc(p.file)
      // Server shells must export metadata (the 'use client' wall forbids it).
      expect(src.includes('export const metadata')).toBe(true)
      expect(src.includes("'use client'")).toBe(false)
      expect(src.includes('buildPageMetadata')).toBe(true)
      expect(src).toContain(`path: '${p.path}'`)
      expect(src).toContain(`title: '${p.titlePart}`)
      // buildPageMetadata (lib/site) carries canonical + OG fields.
      const siteHelper = fs.readFileSync(
        path.join(process.cwd(), 'src/lib/site.ts'),
        'utf8',
      )
      expect(siteHelper).toContain('canonical')
      expect(siteHelper).toContain('openGraph')
    })
  }
})

describe('commercial page content markers', () => {
  it('homepage renders the Enrollment Diagnostic entry offer', () => {
    const src = readSrc('page.tsx')
    expect(src).toContain('HomeHero')
    expect(src).toContain('HomeOffer')
    expect(src).toContain('HomeFieldNotes')
  })

  // 2026-12-13 three-questions direction: new second section, funnel cohort
  // 180 / 120 / 72 / 45, three featured notes.
  describe('homepage three-questions repositioning (2026-12-13)', () => {
    const root = process.cwd()
    const home = readSrc('page.tsx')
    const sections = fs.readFileSync(
      path.join(root, 'src/components/letterpress/home-sections.tsx'),
      'utf8',
    )
    const funnel = fs.readFileSync(
      path.join(root, 'src/components/letterpress/funnel-readout.tsx'),
      'utf8',
    )

    it('renders HomeQuestions second, directly after HomeHero', () => {
      expect(home).toMatch(/<HomeHero \/>\s*<HomeQuestions \/>\s*<HomeProof \/>/)
    })

    it('carries the three questions and the coral tag on the first card only', () => {
      expect(sections).toContain('Where are we losing patients?')
      expect(sections).toContain('What should we build, and who leads it?')
      expect(sections).toContain('What can AI safely take off our plate?')
      expect(sections.split('Most teams start here').length - 1).toBe(1)
      expect(sections).toContain('oc-tag hot')
    })

    it('links the three figures to their public sources, externally', () => {
      expect(sections).toContain('hospitalmanagement.net/news/form-health-series-b-funding')
      expect(sections).toContain('hitconsultant.net/2019/03/11/rally-health-launches')
      expect(sections).toContain('jmir.org/2016/2/e34')
      expect(sections).not.toContain('One sentence on teams hired')
    })

    it('uses the new description and keeps the title', () => {
      expect(home).toContain('fix enrollment and onboarding, lead product, and ship AI that has been checked')
      expect(home).toContain('Corvo Labs · Find where patients drop off between sign-up and first visit')
    })

    it('features three field notes in order', () => {
      const a = home.indexOf('the-80-labels-behind-our-release-boundary')
      const b = home.indexOf('nothing-was-promoted-to-bounded-automation')
      const c = home.indexOf('the-context-problem-kv-cache-manus-openai')
      expect(a).toBeGreaterThan(-1)
      expect(b).toBeGreaterThan(a)
      expect(c).toBeGreaterThan(b)
    })

    it('funnel readout uses the sample-page cohort', () => {
      for (const n of ['n: 180', 'n: 120', 'n: 72', 'n: 45']) expect(funnel).toContain(n)
      expect(funnel).toContain('of 180')
      expect(funnel).toContain('<b>25%</b>')
      expect(funnel).toContain('Eligibility &rarr; enrollment')
      expect(funnel).not.toContain('of 100')
    })
  })

  // 2026-12-13 direction (three questions, one method) replaced the earlier
  // four-offer, no-pricing Services page: six offers in three bands, one
  // price (the Enrollment Diagnostic), and no prime-contractor stance.
  it('services page lists the six offers, one price and the six anchors', () => {
    const src = readSrc('services/page.tsx')
    expect(src).toContain('Enrollment Diagnostic')
    expect(src).toContain('Conversion & Engagement Sprint')
    expect(src).toContain('Validation Sprint')
    expect(src).toContain('Fractional Head of Product')
    expect(src).toContain('AI Readiness Review')
    expect(src).toContain('Automation Sprint')
    expect(src).not.toContain('AI Feature Readiness Review')
    for (const id of [
      'enrollment-diagnostic',
      'conversion-sprint',
      'product-validation',
      'fractional-product',
      'ai-workflows',
      'automation-sprint',
    ]) {
      expect(src).toContain(`id: '${id}'`)
    }
    // One price only, on the Enrollment Diagnostic duration line.
    expect(src.match(/\$\d/g)).toHaveLength(1)
    expect(src).toContain('2 weeks · From $10,000')
    expect(src).not.toContain('prime contractor')
    expect(src).not.toContain('named partner')
  })

  it('about page carries the employment record table', () => {
    const src = readSrc('about/page.tsx')
    expect(src).toContain('Form Health')
    expect(src).toContain('Rally Health and Optum')
    expect(src).toContain('athenahealth')
    expect(src).toContain('MeYou Health')
    expect(src).toContain('Life360')
    // The studio's own products appear in the record too.
    expect(src).toContain('Corvo Labs')
    expect(src).toContain('The lower dB')
    // The 2026-12-13 direction allows public and first-hand figures: public
    // ones link to their source, and "tens of patients" is first-hand from
    // the founder. The full phrase is split by a link, so each half is checked.
    expect(src).toContain('Corvo Labs is founder-led')
    expect(src).toContain('tens of patients to')
    expect(src).toContain('tens of thousands')
    expect(src).toContain('LillyDirect')
    expect(src).toContain('randomized controlled trial of 265 adults')
    expect(src).not.toContain('does not republish')
  })

  // 2026-12-13 direction: Work page title, three question bands, and public
  // record cards replaced "Client outcomes are not published yet".
  it('projects page presents the sample, the public record and the studio builds', () => {
    const src = readSrc('projects/page.tsx')
    expect(src).toContain('Work · Corvo Labs')
    expect(src).toContain('HomeBuilt')
    expect(src).toContain('/projects/sample-enrollment-diagnostic')
    // JSX wraps prose across lines, so compare with whitespace collapsed.
    expect(src.replace(/\s+/g, ' ')).toContain('Client results appear here when clients agree')
    expect(src).not.toContain('Client outcomes are not published yet')
    for (const name of ['Walkadoo', 'Form Health', 'Life360']) {
      expect(src).toContain(name)
    }
    expect(src.replace(/\s+/g, ' ')).toContain('The starting figure is first-hand.')
    expect(src).toContain('https://www.jmir.org/2016/2/e34')
    // Every external link carries rel: the counts must match, so a new
    // target="_blank" without rel fails here.
    const blanks = src.match(/target="_blank"/g) ?? []
    const rels = src.match(/rel="noopener noreferrer"/g) ?? []
    expect(blanks.length).toBeGreaterThan(0)
    expect(rels.length).toBe(blanks.length)
  })

  it('diagnostic detail page is labeled illustrative everywhere', () => {
    const src = readSrc('projects/sample-enrollment-diagnostic/page.tsx')
    expect(src).toContain('Sample artifact · Illustrative')
    expect(src).toContain('no client or patient data')
  })

  it('contact page keeps the Letterpress form under the new heading', () => {
    // The 2026-12-13 three-questions direction replaced the earlier
    // "Tell me about your funnel" heading and the three-field framing.
    const src = readSrc('contact/page.tsx')
    expect(src).toContain('LetterpressContactForm')
    expect(src).toContain('Tell me what&rsquo;s stuck.')
    expect(src).not.toContain('Tell me about your funnel')
  })
})

describe('letterpress chrome', () => {
  it('commercial pages live in the letterpress route group with a server layout', () => {
    const layout = fs.readFileSync(
      path.join(process.cwd(), 'src/app/(letterpress)/layout.tsx'),
      'utf8',
    )
    expect(layout).toContain('LetterpressNav')
    expect(layout).toContain('LetterpressFooter')
    expect(layout).toContain('CrowSprite')
    expect(layout).not.toContain('"use client"')
    // The legacy framer-motion chrome must not be statically reachable from
    // the commercial layout — that is what pulled it into every page bundle.
    expect(layout).not.toContain('EnhancedNav')
    expect(layout).not.toContain('EnhancedFooter')
  })

  it('legacy routes keep their chrome via the legacy route group', () => {
    const layout = fs.readFileSync(
      path.join(process.cwd(), 'src/app/(legacy)/layout.tsx'),
      'utf8',
    )
    expect(layout).toContain('LegacyChrome')
  })

  it('root layout renders children directly with no route-keyed chrome switch', () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), 'src/app/layout.tsx'),
      'utf8',
    )
    expect(src).toContain('{children}')
    expect(src).not.toContain('<SiteChrome>')
  })
})
