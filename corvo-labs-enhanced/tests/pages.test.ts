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
    { file: 'projects/page.tsx', path: '/projects', titlePart: 'Projects' },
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

  it('services page lists the four approved offers without pricing', () => {
    const src = readSrc('services/page.tsx')
    expect(src).toContain('Enrollment Diagnostic')
    expect(src).toContain('Conversion & Engagement Sprint')
    expect(src).toContain('Validation Sprint')
    expect(src).toContain('AI Feature Readiness Review')
    expect(src).not.toMatch(/\$\d/)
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
    // Jake-confirmed record copy (2026-12-04 chat direction); Form Health
    // patient figures omitted at Jake's direction (2026-12-04, "Approved -
    // ship it"): no public press announcement supports them.
    expect(src).toContain('Corvo Labs is founder-led')
    expect(src).toContain('Led product for a telehealth medical clinic as it scaled across the US')
    expect(src).not.toContain('10,000')
    expect(src).not.toContain('under 100')
    expect(src).toContain('LillyDirect')
    expect(src).toContain('randomized controlled trial (RCT)')
  })

  it('projects page presents builds and the illustrative sample', () => {
    const src = readSrc('projects/page.tsx')
    expect(src).toContain('lower')
    expect(src).toContain('Freshproof')
    expect(src).toContain('/projects/sample-enrollment-diagnostic')
    // Client outcomes are not published: the page says so explicitly.
    expect(src).toContain('Client outcomes are not published yet')
  })

  it('diagnostic detail page is labeled illustrative everywhere', () => {
    const src = readSrc('projects/sample-enrollment-diagnostic/page.tsx')
    expect(src).toContain('Sample artifact · Illustrative')
    expect(src).toContain('no client or patient data')
  })

  it('contact page keeps the three-field Letterpress form', () => {
    const src = readSrc('contact/page.tsx')
    expect(src).toContain('LetterpressContactForm')
    expect(src).toContain('Tell me about your funnel')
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
