import { createSign } from 'node:crypto'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly'
const INSPECT_URL = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect'

/** Google reports the homepage with a trailing slash and our tags omit it; compare parsed URLs. */
export function sameUrl(a, b) {
  try {
    return new URL(a).href === new URL(b).href
  } catch {
    return false
  }
}

export async function mapLimit(items, limit, fn) {
  const results = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++
        results[i] = await fn(items[i])
      }
    }),
  )
  return results
}

export function parseSitemap(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].replaceAll('&amp;', '&'))
}

function attr(tag, name) {
  return tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1]
}

export function parsePage(html, pageUrl) {
  const tags = html.match(/<(?:link|meta|a)\b[^>]*>/gi) ?? []
  const canonicals = []
  const links = new Set()
  let noindex = false
  for (const tag of tags) {
    if (/^<link/i.test(tag) && attr(tag, 'rel') === 'canonical') canonicals.push(attr(tag, 'href'))
    if (/^<meta/i.test(tag) && /^(robots|googlebot)$/i.test(attr(tag, 'name') ?? '')) {
      noindex ||= /\b(noindex|none)\b/i.test(attr(tag, 'content') ?? '')
    }
    if (/^<a/i.test(tag) && attr(tag, 'href')) {
      let url
      try {
        url = new URL(attr(tag, 'href').replaceAll('&amp;', '&'), pageUrl)
      } catch {
        continue
      }
      url.hash = ''
      // /cdn-cgi/ is Cloudflare's email obfuscation, which 404s by design.
      if (url.host === new URL(pageUrl).host && !url.pathname.startsWith('/cdn-cgi/')) links.add(url.href)
    }
  }
  return { canonicals, noindex, links: [...links] }
}

/** Checks what we control: every sitemap URL is a live, self-canonical, indexable page with working links. */
export async function checkLiveSite(urls, fetchImpl = fetch) {
  const problems = []
  const linkedFrom = new Map()
  const okUrls = new Set()
  const get = (url, redirect) => fetchImpl(url, { redirect, signal: AbortSignal.timeout(20_000) })

  await mapLimit(urls, 6, async (url) => {
    let res, html
    try {
      res = await get(url, 'manual')
      html = await res.text()
    } catch (error) {
      problems.push({ url, problem: `Request failed: ${error.message}` })
      return
    }
    if (res.status !== 200) {
      problems.push({ url, problem: `In the sitemap but returns HTTP ${res.status}` })
      return
    }
    okUrls.add(new URL(url).href)
    const page = parsePage(html, url)
    if (page.canonicals.length === 0) problems.push({ url, problem: 'No canonical tag' })
    else if (page.canonicals.length > 1) problems.push({ url, problem: 'More than one canonical tag' })
    else if (!sameUrl(page.canonicals[0], url)) {
      problems.push({ url, problem: `Canonical points to ${page.canonicals[0]}` })
    }
    if (page.noindex || /\b(noindex|none)\b/i.test(res.headers.get('x-robots-tag') ?? '')) {
      problems.push({ url, problem: 'In the sitemap but marked noindex' })
    }
    for (const link of page.links) {
      if (!linkedFrom.has(link)) linkedFrom.set(link, url)
    }
  })

  const unchecked = [...linkedFrom.keys()].filter((link) => !okUrls.has(link))
  await mapLimit(unchecked, 6, async (link) => {
    // Sitemap URLs that failed are already reported above.
    if (urls.some((url) => sameUrl(url, link))) return
    try {
      // Links may redirect, as long as they end at a working page.
      const res = await get(link, 'follow')
      await res.body?.cancel()
      if (res.status >= 400) {
        problems.push({ url: linkedFrom.get(link), problem: `Links to ${link}, which returns HTTP ${res.status}` })
      }
    } catch (error) {
      problems.push({ url: linkedFrom.get(link), problem: `Links to ${link}, which failed: ${error.message}` })
    }
  })
  return problems
}

export function signJwt({ client_email, private_key }, now = Math.floor(Date.now() / 1000), scope = SCOPE) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const body = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: client_email,
    scope,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })}`
  return `${body}.${createSign('RSA-SHA256').update(body).sign(private_key, 'base64url')}`
}

export async function readJson(res, what) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const detail = body.error_description ?? body.error?.message ?? body.error ?? 'no detail'
    throw new Error(`${what} failed (HTTP ${res.status}): ${detail}`)
  }
  return res.json()
}

export async function getAccessToken(credentials, fetchImpl = fetch, scope = SCOPE) {
  const res = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(20_000),
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: signJwt(credentials, undefined, scope),
    }),
  })
  return (await readJson(res, 'Google sign-in')).access_token
}

export async function inspectUrl(url, { token, property }, fetchImpl = fetch) {
  const res = await fetchImpl(INSPECT_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(60_000),
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: property }),
  })
  const status = (await readJson(res, `Inspecting ${url}`)).inspectionResult?.indexStatusResult
  if (!status) throw new Error(`Inspecting ${url} returned no index status`)
  return { url, ...status }
}

/**
 * Sorts a sitemap URL's index status by who has to act:
 * - indexed: nothing to do
 * - fix: something on our side blocks it
 * - waiting: Google knows the page is eligible and has not indexed it (or not seen it yet)
 */
export function classify(result) {
  const { url, verdict, coverageState = 'No status returned', googleCanonical } = result
  if (verdict === 'PASS') return { url, bucket: 'indexed', reason: coverageState }

  const fix = (reason) => ({ url, bucket: 'fix', reason })
  if (result.robotsTxtState === 'DISALLOWED') return fix('Blocked by robots.txt')
  if (/^BLOCKED_BY/.test(result.indexingState ?? '')) return fix(`Blocked by noindex (${coverageState})`)
  if (!['SUCCESSFUL', 'PAGE_FETCH_STATE_UNSPECIFIED', undefined].includes(result.pageFetchState)) {
    return fix(`Google could not load the page: ${result.pageFetchState}`)
  }
  if (googleCanonical && !sameUrl(googleCanonical, url)) {
    return fix(`Google indexed ${googleCanonical} instead (${coverageState})`)
  }
  if (verdict === 'FAIL') return fix(coverageState)
  return { url, bucket: 'waiting', reason: coverageState }
}

export function renderReport({ liveProblems, statuses, googleFailed = false, total }) {
  const fixes = statuses?.filter((s) => s.bucket === 'fix') ?? []
  const waiting = statuses?.filter((s) => s.bucket === 'waiting') ?? []
  const lines = [`Checked ${total} sitemap URLs.`, '']
  const section = (title, rows) => {
    if (rows.length) lines.push(`## ${title}`, '', ...rows, '')
  }
  section('Problems on the site', liveProblems.map((p) => `- ${p.url}: ${p.problem}`))
  section('Problems Google reports', fixes.map((s) => `- ${s.url}: ${s.reason}`))
  if (googleFailed) {
    lines.push('**The Google index check failed**, so index status is unknown. The workflow log has the error.', '')
  } else if (!statuses) {
    lines.push('Google index status was not checked: no Search Console credentials. See `scripts/gsc/README.md`.', '')
  } else {
    lines.push(`Google has indexed ${statuses.length - fixes.length - waiting.length} of ${statuses.length}.`, '')
    section(
      'Not indexed yet, no technical fault found',
      waiting.map((s) => `- ${s.url}: ${s.reason}`),
    )
  }
  if (fixes.length) {
    lines.push('Google reports its last crawl, so a problem fixed since then stays listed until it recrawls.', '')
  }
  return { needsAction: googleFailed || liveProblems.length + fixes.length > 0, markdown: lines.join('\n') }
}
