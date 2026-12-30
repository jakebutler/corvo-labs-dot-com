// Weekly indexing check. Usage: node scripts/gsc/check.mjs [report.md]
// Setup and environment variables: scripts/gsc/README.md
import { appendFile, writeFile } from 'node:fs/promises'
import { checkLiveSite, classify, getAccessToken, inspectUrl, mapLimit, parseSitemap, renderReport } from './lib.mjs'

const siteUrl = process.env.SITE_URL || 'https://corvolabs.com'
const property = process.env.GSC_PROPERTY || 'sc-domain:corvolabs.com'
const credentials = process.env.GSC_SERVICE_ACCOUNT_JSON

const res = await fetch(`${siteUrl}/sitemap.xml`, { signal: AbortSignal.timeout(20_000) })
if (!res.ok) throw new Error(`Sitemap returned HTTP ${res.status}`)
const urls = parseSitemap(await res.text())
if (urls.length === 0) throw new Error('Sitemap has no URLs')

async function googleStatuses() {
  if (!credentials) return null
  const token = await getAccessToken(JSON.parse(credentials))
  return (await mapLimit(urls, 5, (url) => inspectUrl(url, { token, property }))).map(classify)
}

const [liveProblems, statuses] = await Promise.all([checkLiveSite(urls), googleStatuses()])
const { needsAction, markdown } = renderReport({ liveProblems, statuses, total: urls.length })

console.log(markdown)
if (process.argv[2]) await writeFile(process.argv[2], markdown)
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `needs_action=${needsAction}\n`)
