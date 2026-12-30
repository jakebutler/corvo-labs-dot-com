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
  let key
  try {
    key = JSON.parse(credentials)
  } catch {
    // The parser's own message can quote the key, and these logs are public.
    throw new Error('GSC_SERVICE_ACCOUNT_JSON is not valid JSON')
  }
  const token = await getAccessToken(key)
  return (await mapLimit(urls, 5, (url) => inspectUrl(url, { token, property }))).map(classify)
}

// A Google failure must not discard the live-site results.
let googleFailed = false
const [liveProblems, statuses] = await Promise.all([
  checkLiveSite(urls),
  googleStatuses().catch((error) => {
    googleFailed = true
    console.error(`Google index check failed: ${error.message}`)
    return null
  }),
])
const { needsAction, markdown } = renderReport({ liveProblems, statuses, googleFailed, total: urls.length })

console.log(markdown)
if (process.argv[2]) await writeFile(process.argv[2], markdown)
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `needs_action=${needsAction}\n`)
