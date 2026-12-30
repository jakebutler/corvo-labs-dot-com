import { describe, expect, it } from 'bun:test'
import { createVerify, generateKeyPairSync } from 'crypto'
import fs from 'fs'
import path from 'path'
import { getBlogPosts } from '@/lib/blog'
import sitemap from '@/app/sitemap'
import { checkLiveSite, classify, inspectUrl, parsePage, parseSitemap, renderReport, signJwt } from '../scripts/gsc/lib.mjs'

const root = 'https://corvolabs.com'

describe('site source', () => {
  it('every /blog/ link in an article points at a real article', () => {
    const slugs = new Set(getBlogPosts().map((p) => p.slug))
    const broken = getBlogPosts().flatMap((post) =>
      [...post.content.matchAll(/(?:\]\(|href=["'])(?:https:\/\/corvolabs\.com)?\/blog\/([^)"'#?\s]+)/g)]
        .filter((m) => !slugs.has(m[1]))
        .map((m) => `${post.slug} -> ${m[1]}`),
    )
    expect(broken).toEqual([])
  })

  it('articles declare a self-referencing canonical', () => {
    const src = fs.readFileSync(path.join(process.cwd(), 'src/app/(letterpress)/blog/[slug]/page.tsx'), 'utf8')
    expect(src).toContain('canonical: `/blog/${slug}`')
  })

  it('static routes carry no build-time lastmod', () => {
    expect(sitemap().filter((e) => !e.url.includes('/blog/') && e.lastModified)).toEqual([])
  })
})

describe('parsing', () => {
  it('reads sitemap URLs', () => {
    expect(parseSitemap('<url><loc>https://a.com/x?a=1&amp;b=2</loc></url>')).toEqual(['https://a.com/x?a=1&b=2'])
  })

  it('reads canonical, noindex and same-host links regardless of attribute order', () => {
    const page = parsePage(
      `<link href="${root}/a" rel="canonical"/><meta content="noindex, nofollow" name="robots">
       <a href="/b#x">b</a><a href="https://other.com/">o</a><a href="/cdn-cgi/l/email-protection#1">m</a><a href="mailto:a@b.c">e</a>`,
      `${root}/a`,
    )
    expect(page).toEqual({ canonicals: [`${root}/a`], noindex: true, links: [`${root}/b`] })
  })
})

describe('checkLiveSite', () => {
  it('reports missing canonicals, broken links and dead sitemap URLs, and passes a good page', async () => {
    const pages: Record<string, string> = {
      [`${root}/`]: `<link rel="canonical" href="${root}"><a href="/bare">x</a>`,
      [`${root}/bare`]: '<a href="/missing">x</a>',
    }
    const fakeFetch = async (url: string) => {
      const html = pages[new URL(url).href]
      return new Response(html ?? '', { status: html ? 200 : 404 })
    }
    const problems = await checkLiveSite([root, `${root}/bare`, `${root}/gone`], fakeFetch as any)
    expect(problems.map((p: any) => `${p.url} ${p.problem}`).sort()).toEqual([
      `${root}/bare Links to ${root}/missing, which returns HTTP 404`,
      `${root}/bare No canonical tag`,
      `${root}/gone In the sitemap but returns HTTP 404`,
    ])
  })
})

it('follows redirects on internal links to check where they end', async () => {
  const fakeFetch = async (url: string, { redirect }: { redirect: string }) => {
    if (url === root) return new Response(`<link rel="canonical" href="${root}"><a href="/old">x</a>`)
    return new Response('', { status: redirect === 'follow' ? 404 : 308 })
  }
  const problems = await checkLiveSite([root], fakeFetch as any)
  expect(problems.map((p: any) => p.problem)).toEqual([`Links to ${root}/old, which returns HTTP 404`])
})

describe('Search Console', () => {
  it.each(['{"inspectionResult":', '{}'])('rejects an unreadable or empty result: %s', async (body) => {
    const fakeFetch = async () => new Response(body)
    await expect(inspectUrl(root, { token: 't', property: 'p' }, fakeFetch as any)).rejects.toThrow()
  })

  it('keeps live problems and asks for action when the Google check fails', () => {
    const report = renderReport({ liveProblems: [], statuses: null, googleFailed: true, total: 1 })
    expect(report.needsAction).toBe(true)
    expect(report.markdown).toContain('Google index check failed')
  })

  it('signs a JWT Google can verify', () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' })
    const [head, claims, signature] = signJwt({ client_email: 'a@b.c', private_key: pem }, 1000).split('.')
    expect(createVerify('RSA-SHA256').update(`${head}.${claims}`).verify(publicKey, signature, 'base64url')).toBe(true)
    expect(JSON.parse(Buffer.from(claims, 'base64url').toString())).toMatchObject({ iss: 'a@b.c', iat: 1000, exp: 4600 })
  })

  it('surfaces API errors instead of treating them as a status', async () => {
    const denied = async () => Response.json({ error: { message: 'no access' } }, { status: 403 })
    await expect(inspectUrl(root, { token: 't', property: 'p' }, denied as any)).rejects.toThrow('HTTP 403): no access')
  })

  it.each([
    [{ verdict: 'PASS', coverageState: 'Submitted and indexed' }, 'indexed'],
    [{ verdict: 'NEUTRAL', coverageState: 'URL is unknown to Google' }, 'waiting'],
    [{ verdict: 'NEUTRAL', pageFetchState: 'SUCCESSFUL', googleCanonical: `${root}/a` }, 'waiting'],
    [{ verdict: 'NEUTRAL', pageFetchState: 'SUCCESSFUL', googleCanonical: `${root}/b` }, 'fix'],
    [{ verdict: 'NEUTRAL', pageFetchState: 'NOT_FOUND' }, 'fix'],
    [{ verdict: 'NEUTRAL', indexingState: 'BLOCKED_BY_META_TAG' }, 'fix'],
    [{ verdict: 'FAIL', robotsTxtState: 'DISALLOWED' }, 'fix'],
  ])('classifies %j as %s', (status, bucket) => {
    expect(classify({ url: `${root}/a`, ...status }).bucket).toBe(bucket)
  })

  it('does not ask for action when pages are only waiting on Google', () => {
    const statuses = [{ url: root, bucket: 'waiting', reason: 'Discovered' }]
    expect(renderReport({ liveProblems: [], statuses, total: 1 }).needsAction).toBe(false)
  })
})
