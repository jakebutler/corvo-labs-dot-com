// One-time setup: gives a service account access to the Search Console domain property.
// Usage: node scripts/gsc/grant-access.mjs <token|verify> <key.json>   (see README.md)
import { readFile } from 'node:fs/promises'
import { getAccessToken, inspectUrl, readJson } from './lib.mjs'

const DOMAIN = 'corvolabs.com'
const property = `sc-domain:${DOMAIN}`
const VERIFY_API = 'https://www.googleapis.com/siteVerification/v1'
const SITE = { type: 'INET_DOMAIN', identifier: DOMAIN }

const [step, keyPath] = process.argv.slice(2)
if (!['token', 'verify'].includes(step) || !keyPath) {
  console.error('Usage: node scripts/gsc/grant-access.mjs <token|verify> <key.json>')
  process.exit(2)
}

const key = JSON.parse(await readFile(keyPath, 'utf8'))
const scope = 'https://www.googleapis.com/auth/siteverification.verify_only https://www.googleapis.com/auth/webmasters'
const token = await getAccessToken(key, fetch, scope)
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' }

if (step === 'token') {
  const res = await fetch(`${VERIFY_API}/token`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ site: SITE, verificationMethod: 'DNS_TXT' }),
  })
  console.log(`Add this TXT record to ${DOMAIN} (name: @):\n${(await readJson(res, 'Getting the DNS token')).token}`)
} else {
  await readJson(
    await fetch(`${VERIFY_API}/webResource?verificationMethod=DNS_TXT`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ site: SITE }),
    }),
    'Verifying the domain',
  )
  console.log('Domain verified for the service account.')

  // Returns an empty body on success.
  const added = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}`, {
    method: 'PUT',
    headers,
  })
  if (!added.ok) await readJson(added, 'Adding the property')

  const { coverageState } = await inspectUrl(`https://${DOMAIN}/`, { token, property })
  console.log(`Search Console access works. Homepage status: ${coverageState}`)
}
