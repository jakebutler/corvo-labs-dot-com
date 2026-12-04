#!/usr/bin/env node
/**
 * Route smoke tests against a production build.
 *
 * Boots `next start`, then asserts for every commercial route: status 200,
 * a content marker present in the server HTML (the "renders with JavaScript
 * disabled" guarantee), and per-page title/canonical metadata. Also checks
 * the sitemap resolves all 24 article URLs plus the new routes.
 *
 * Run from corvo-labs-enhanced/ after `bun run build`:
 *   node scripts/smoke-test.mjs
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const PORT = 3111
const BASE = `http://localhost:${PORT}`

// [route, content marker, expected title fragment]
const commercialRoutes = [
  ['/', 'Healthcare', 'Corvo Labs'],
  ['/about', 'Healthcare', 'About Corvo Labs'],
  ['/services', 'AI Consulting', 'Services'],
  ['/projects', 'Healthcare', 'Projects'],
  ['/contact', 'Schedule a free consultation', 'Contact'],
  ['/privacy', 'Privacy Policy', 'Privacy Policy'],
  ['/projects/sample-enrollment-diagnostic', 'Sample Project', 'Sample Enrollment Diagnostic'],
]

const canonicalByRoute = {
  '/': 'https://corvolabs.com"',
  '/about': 'https://corvolabs.com/about"',
  '/services': 'https://corvolabs.com/services"',
  '/projects': 'https://corvolabs.com/projects"',
  '/contact': 'https://corvolabs.com/contact"',
  '/privacy': 'https://corvolabs.com/privacy"',
  '/projects/sample-enrollment-diagnostic': 'https://corvolabs.com/projects/sample-enrollment-diagnostic"',
}

const contentDir = path.join(process.cwd(), 'content/blog')
const articleSlugs = fs
  .readdirSync(contentDir)
  .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))
  .map((f) => f.replace(/\.mdx?$/, ''))

const failures = []
function check(label, condition, detail = '') {
  if (condition) {
    console.log(`  ok   ${label}`)
  } else {
    failures.push(`${label}${detail ? ` — ${detail}` : ''}`)
    console.error(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`)
  }
}

async function fetchText(url) {
  const res = await fetch(url)
  const body = res.status === 200 ? await res.text() : ''
  return { status: res.status, body }
}

async function waitForServer(child, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(BASE)
      if (res.status < 500) return
    } catch {
      if (child.exitCode !== null) {
        throw new Error(`next start exited early with code ${child.exitCode}`)
      }
      await new Promise((r) => setTimeout(r, 500))
    }
  }
  throw new Error('next start did not become ready in time')
}

const server = spawn('bunx', ['next', 'start', '-p', String(PORT)], {
  stdio: ['ignore', 'pipe', 'pipe'],
})
server.stdout.on('data', () => {})
server.stderr.on('data', (d) => process.stderr.write(d))

try {
  await waitForServer(server)

  console.log('\n== Commercial routes: status 200, content marker, metadata ==')
  for (const [route, marker, titleFragment] of commercialRoutes) {
    const { status, body } = await fetchText(`${BASE}${route}`)
    check(`${route} returns 200`, status === 200, `got ${status}`)
    check(`${route} renders "${marker}" in server HTML`, body.includes(marker))
    check(`${route} has a <title> containing "${titleFragment}"`, body.includes(`<title>`) && body.includes(titleFragment))
    check(`${route} has the canonical URL`, body.includes(`rel="canonical"`) && body.includes(canonicalByRoute[route]))
  }

  console.log('\n== All 24 article permalinks resolve ==')
  for (const slug of articleSlugs) {
    const res = await fetch(`${BASE}/blog/${slug}`)
    check(`/blog/${slug} returns 200`, res.status === 200, `got ${res.status}`)
  }

  console.log('\n== Sitemap ==')
  const { status, body } = await fetchText(`${BASE}/sitemap.xml`)
  check('/sitemap.xml returns 200', status === 200, `got ${status}`)
  const urlCount = (body.match(/<url>/g) || []).length
  check('sitemap contains 24 article URLs + 8 static routes (32 total)', urlCount === 32, `found ${urlCount}`)
  for (const slug of articleSlugs.slice(0, 3)) {
    check(`sitemap lists /blog/${slug}`, body.includes(`/blog/${slug}`))
  }
  check('sitemap lists /privacy', body.includes('/privacy'))
  check('sitemap lists the sample diagnostic', body.includes('/projects/sample-enrollment-diagnostic'))

  console.log('\n== OG image meta ==')
  const home = await fetchText(`${BASE}/`)
  check('og:image points at the canonical host OG image', home.body.includes('property="og:image" content="https://corvolabs.com/images/og-image.png"'))
  check('og:image dimensions are 1200x630', home.body.includes('property="og:image:width" content="1200"') && home.body.includes('property="og:image:height" content="630"'))
  const ogImageOnDisk = fs.statSync(path.join(process.cwd(), 'public/images/og-image.png')).size
  check('og-image.png is no longer the 285-byte placeholder', ogImageOnDisk > 10000, `${ogImageOnDisk} bytes`)
} finally {
  server.kill('SIGTERM')
}

console.log(`\n${failures.length === 0 ? 'ALL SMOKE CHECKS PASSED' : `${failures.length} FAILURE(S)`}`)
if (failures.length > 0) {
  for (const f of failures) console.error(` - ${f}`)
  process.exit(1)
}
