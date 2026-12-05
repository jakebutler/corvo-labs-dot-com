import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy · Corvo Labs',
  description:
    'How Corvo Labs handles information collected through this website: analytics consent, contact form submissions, and your choices.',
  path: '/privacy',
})

/**
 * Minimal privacy policy covering what this site actually does today:
 * consent-gated PostHog analytics and the contact form. The policy wording
 * is approved legal copy and is byte-identical to the legacy page this
 * Letterpress page replaces (OD-2 D2); only the presentation changed.
 */
export default function PrivacyPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Corvo Labs</p>
          <h1>Privacy Policy</h1>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="policy">
            <section>
              <h2>Analytics</h2>
              <p>
                This site uses privacy-friendly analytics (PostHog) to understand
                aggregate usage, which pages are visited and for how long. Analytics
                run <strong>only after you accept</strong> the consent notice; if you
                decline or have not chosen, no analytics requests are made. If your
                browser sends a Do Not Track signal, analytics stay off even after
                acceptance.
              </p>
            </section>

            <section>
              <h2>Contact form</h2>
              <p>
                When you submit the contact form, the details you provide (name, email,
                organization, and your message) are used solely to respond to your
                inquiry. We do not sell or share your information with third parties
                for their own marketing.
              </p>
            </section>

            <section>
              <h2>Your choices</h2>
              <p>
                You can withdraw analytics consent at any time by clearing this
                site&apos;s storage in your browser settings, which makes the consent
                notice appear again on your next visit.
              </p>
            </section>

            <section>
              <h2>Questions</h2>
              <p>
                Questions about this policy? Reach us through the{' '}
                <Link href="/contact">
                  contact form
                </Link>{' '}
                or at <a href="mailto:info@corvolabs.com">info@corvolabs.com</a>.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  )
}
