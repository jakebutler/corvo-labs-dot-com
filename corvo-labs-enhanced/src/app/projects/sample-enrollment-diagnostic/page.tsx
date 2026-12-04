import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'

export const metadata: Metadata = buildPageMetadata({
  title: 'Sample Enrollment Diagnostic — Corvo Labs',
  description:
    'An illustrative walkthrough of the Corvo Labs Enrollment Diagnostic: what we examine, what we deliver, and what a typical engagement looks like.',
  path: '/projects/sample-enrollment-diagnostic',
})

/**
 * Sample project detail page. The Enrollment Diagnostic is Corvo Labs'
 * entry offer; this page is an illustrative walkthrough, labeled as a
 * sample everywhere it is referenced.
 */
export default function SampleEnrollmentDiagnosticPage() {
  return (
    <section className="min-h-[calc(100vh-200px)] flex items-start justify-center bg-white py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <p className="text-accent font-semibold mb-3">Sample Project</p>
          <h1
            className="text-display text-4xl md:text-5xl text-gray-900 mb-6"
            style={{
              fontFamily: 'var(--font-cabinet-grotesk)',
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: '-0.02em',
            }}
          >
            The Enrollment Diagnostic
          </h1>

          <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 mb-10">
            <p className="text-sm text-accent">
              This is an illustrative example. It walks through how the Enrollment
              Diagnostic works so you can see what an engagement looks like before
              committing.
            </p>
          </div>

          <div className="space-y-8 text-body text-lg text-gray-700 leading-relaxed">
            <h2 className="text-heading text-2xl font-bold text-gray-900">What we examine</h2>
            <p>
              We map how patients move from first contact to confirmed enrollment in
              your product: intake touchpoints, handoffs, drop-off moments, and the
              messages patients actually see along the way.
            </p>

            <h2 className="text-heading text-2xl font-bold text-gray-900">What we deliver</h2>
            <p>
              A written findings report with prioritized, actionable recommendations —
              no slideware. You keep the report and the working session recording.
            </p>

            <h2 className="text-heading text-2xl font-bold text-gray-900">What it looks like</h2>
            <p>
              A focused engagement measured in days, not months: a structured review,
              a working session with your team, and a findings report delivered
              shortly after.
            </p>
          </div>

          <div className="mt-12">
            <Link
              href="/contact"
              className="btn-organic px-8 py-3 text-lg inline-flex items-center justify-center"
            >
              Discuss Your Enrollment Funnel
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
