import { describe, expect, it } from 'bun:test'
import fs from 'fs'
import path from 'path'
import sitemap from '@/app/sitemap'
import { buildPageMetadata } from '@/lib/site'

const contentDir = path.join(process.cwd(), 'content/blog')

function articleSlugsFromContent(): string[] {
  return fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))
    .map((f) => f.replace(/\.mdx?$/, ''))
    .sort()
}

function articleSlugsFromSitemap(): string[] {
  return sitemap()
    .map((entry) => entry.url)
    .filter((url) => url.startsWith('https://corvolabs.com/blog/'))
    .map((url) => url.replace('https://corvolabs.com/blog/', ''))
    .sort()
}

describe('sitemap', () => {
  it('resolves every article permalink in content/blog (permalink regression)', () => {
    const fromContent = articleSlugsFromContent()
    // Guard the fixture: the published blog must hold every article (25 as of 2026-09-23).
    expect(fromContent.length).toBe(25)
    expect(articleSlugsFromSitemap()).toEqual(fromContent)
  })

  it('includes the commercial routes and the new pages', () => {
    const urls = sitemap().map((entry) => entry.url)
    for (const route of [
      'https://corvolabs.com',
      'https://corvolabs.com/about',
      'https://corvolabs.com/services',
      'https://corvolabs.com/projects',
      'https://corvolabs.com/projects/sample-enrollment-diagnostic',
      'https://corvolabs.com/contact',
      'https://corvolabs.com/privacy',
      'https://corvolabs.com/blog',
    ]) {
      expect(urls).toContain(route)
    }
  })

  it('snapshot: total URL count is articles plus static routes', () => {
    // 25 published articles (golden sets reserved for the 2026-11-25 slot) + 8 static routes; update deliberately when routes change.
    expect(sitemap().length).toBe(33)
  })

  it('uses the canonical non-www host everywhere', () => {
    for (const entry of sitemap()) {
      expect(entry.url.startsWith('https://corvolabs.com')).toBe(true)
    }
  })
})

describe('buildPageMetadata', () => {
  it('sets canonical and OG fields for an interior page', () => {
    const meta = buildPageMetadata({
      title: 'Test Title',
      description: 'Test description.',
      path: '/services',
    })
    expect(meta.title).toBe('Test Title')
    expect(meta.description).toBe('Test description.')
    expect(meta.alternates?.canonical).toBe('/services')
    expect((meta.openGraph as { url: string }).url).toBe('https://corvolabs.com/services')
  })

  it('omits the trailing slash segment for the homepage canonical URL', () => {
    const meta = buildPageMetadata({
      title: 'Home',
      description: 'Home description.',
      path: '/',
    })
    expect((meta.openGraph as { url: string }).url).toBe('https://corvolabs.com')
  })

  it('points OG and Twitter images at the 1200x630 OG image', () => {
    const meta = buildPageMetadata({
      title: 'T',
      description: 'D',
      path: '/about',
    })
    const ogImages = (meta.openGraph as { images: Array<{ url: string; width: number; height: number }> }).images
    expect(ogImages[0].url).toBe('/images/og-image.png')
    expect(ogImages[0].width).toBe(1200)
    expect(ogImages[0].height).toBe(630)
    expect((meta.twitter as { images: string[] }).images[0]).toBe('/images/og-image.png')
  })
})
