import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { HomeBuilt } from '@/components/letterpress/built-and-notes'
import { FunnelReadout } from '@/components/letterpress/funnel-readout'
import { SectionIcon } from '@/components/letterpress/section-icon'

export const metadata: Metadata = buildPageMetadata({
  title: 'Projects · Corvo Labs',
  description:
    'Built by Corvo Labs and published in the open: the lower dB, Freshproof, Kinisi, and a fully worked sample of the Enrollment Diagnostic on illustrative numbers.',
  path: '/projects',
})

export default function ProjectsPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Projects · Corvo Labs</p>
          <h1>Built by Corvo Labs, published in the open.</h1>
          <p className="lede">
            The studio&rsquo;s own products, plus a fully worked sample of the
            Enrollment Diagnostic. Client outcomes are not published yet: first
            engagements are deliberately proof-building, and results appear
            here when clients agree.
          </p>
        </div>
      </section>

      <HomeBuilt eyebrow="Studio products" title="Live, owned, and evaluated in public." />

      <section className="section">
        <div className="wrap">
          <p className="note-line">
            Also from the studio: <b>Kinisi</b>, a fitness app of our own, at{' '}
            <a href="https://kinisi.corvolabs.com/" target="_blank" rel="noopener noreferrer">
              kinisi.corvolabs.com
            </a>
            .
          </p>
        </div>
      </section>

      <section className="section offer wash-green">
        <div className="wrap offer-grid">
          <div>
            <span className="oc-tag hot">Sample artifact · Illustrative</span>
            <h2 className="h2">
              The Enrollment Diagnostic, <span className="it">fully worked.</span>
            </h2>
            <p className="offer-body">
              What a two-week diagnostic delivers, on illustrative numbers: a
              funnel map with drop-off and data gaps marked, a findings memo
              with confidence levels, a ranked test plan, and a clickable
              prototype of the top fix. Sample numbers are never client data.
            </p>
            <div className="offer-ctas">
              <Link href="/contact" className="btn btn-primary">
                Talk about a project
              </Link>
              <Link
                href="/projects/sample-enrollment-diagnostic"
                className="btn btn-ghost"
              >
                How the diagnostic works
              </Link>
            </div>
          </div>
          <div className="memo">
            <FunnelReadout />
            <p className="memo-foot">
              Sample numbers, not client data. The readout pairs with a ranked
              memo: the form&rsquo;s insurance step first, then reminder
              timing, then tracking on the booking page.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="ray" />Next step</p>
            <h2 className="h2">Start with a diagnostic.</h2>
            <div className="offer-ctas">
              <Link href="/contact" className="btn btn-primary">
                Talk about a project
              </Link>
              <Link href="/projects/sample-enrollment-diagnostic" className="btn btn-ghost">
                How the diagnostic works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
