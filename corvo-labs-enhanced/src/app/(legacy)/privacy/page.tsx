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
 * consent-gated PostHog analytics and the contact form. Kept deliberately
 * plain and short; extend it if data practices change.
 */
export default function PrivacyPage() {
  return (
    <main className="min-h-[calc(100vh-200px)] bg-white py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <h1
            className="text-display text-4xl md:text-5xl text-gray-900 mb-10"
            style={{
              fontFamily: 'var(--font-cabinet-grotesk)',
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: '-0.02em',
            }}
          >
            Privacy Policy
          </h1>

          <div className="space-y-8 text-body text-lg text-gray-700 leading-relaxed">
            <section>
              <h2 className="text-heading text-2xl font-bold text-gray-900 mb-3">Analytics</h2>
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
              <h2 className="text-heading text-2xl font-bold text-gray-900 mb-3">Contact form</h2>
              <p>
                When you submit the contact form, the details you provide (name, email,
                organization, and your message) are used solely to respond to your
                inquiry. We do not sell or share your information with third parties
                for their own marketing.
              </p>
            </section>

            <section>
              <h2 className="text-heading text-2xl font-bold text-gray-900 mb-3">Your choices</h2>
              <p>
                You can withdraw analytics consent at any time by clearing this
                site&apos;s storage in your browser settings, which makes the consent
                notice appear again on your next visit.
              </p>
            </section>

            <section>
              <h2 className="text-heading text-2xl font-bold text-gray-900 mb-3">Questions</h2>
              <p>
                Questions about this policy? Reach us through the{' '}
                <Link href="/contact" className="text-accent-800 underline">
                  contact form
                </Link>{' '}
                or at <a href="mailto:info@corvolabs.com" className="text-accent-800 underline">info@corvolabs.com</a>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
