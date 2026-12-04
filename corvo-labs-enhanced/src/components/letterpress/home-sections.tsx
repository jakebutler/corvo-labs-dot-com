import Link from 'next/link'
import { Crow } from './crow'
import { FunnelReadout } from './funnel-readout'
import { SectionIcon } from './section-icon'

/**
 * Letterpress homepage sections, composed from the approved design
 * (pass 3) and the approved Direction A copy. All server components;
 * motion lives in letterpress.css with reduced-motion fallbacks.
 */

export function HomeHero() {
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <p className="kicker">Corvo Labs · Digital health product &amp; growth teams</p>
          <h1 className="lp-h1">
            Find where patients <span className="hb">drop off</span>
            <br />
            between sign-up and first visit.
          </h1>
          <p className="lede">
            I&apos;m Jake Butler, founder of Corvo Labs. I help digital health
            product and growth teams find where enrollment and onboarding lose
            people, decide what to fix first, and make the change. Every
            engagement runs through me: the product judgment, the design, and
            the build. If a job needs engineering hands beyond mine, I bring
            them in and stay accountable for the result.
          </p>
          <div className="hero-ctas">
            <Link href="/contact" prefetch={false} className="btn btn-primary">
              Talk about a project
            </Link>
            <Link href="/projects/sample-enrollment-diagnostic" prefetch={false} className="btn btn-ghost">
              See a sample Enrollment Diagnostic
            </Link>
          </div>
        </div>

        <div className="perch" role="complementary" aria-label="Sample diagnostic artifact">
          <div className="perch-crow" aria-hidden="true">
            <Crow width={250} />
          </div>
          <div className="perch-panel">
            <FunnelReadout />
          </div>
          <p className="perch-cap">Illustrative sample · not client data</p>
        </div>
      </div>
    </section>
  )
}

export function HomeProof() {
  return (
    <section className="section rule-top">
      <div className="wrap proof-grid">
        <div>
          <p className="eyebrow"><SectionIcon kind="magnify" />Featured proof · How the diagnostic reads</p>
          <h2 className="h2">
            A map of where people stop, the evidence behind it,{' '}
            <span className="it">and a plan for what to test.</span>
          </h2>
          <p className="proof-body">
            The sample shows how I trace an enrollment funnel and decide
            whether to change the form, the follow-up or the tracking. I read
            the numbers, walk the flow myself, and write the memo a team can
            act on.
          </p>
          <div className="proof-ctas">
            <Link href="/projects/sample-enrollment-diagnostic" prefetch={false} className="btn btn-primary">
              See the illustrative example
            </Link>
          </div>
        </div>

        <div className="memo">
          <p className="memo-head">From the memo: ranked first drafts</p>
          <ol className="memo-list">
            <li>
              <b>The form&apos;s insurance step.</b> The biggest single drop
              lands here; rewrite the ask before touching anything else.
            </li>
            <li>
              <b>Reminder timing.</b> The gap between sign-up and booking is
              where people go quiet.
            </li>
            <li>
              <b>Booking-page tracking.</b> The numbers stop halfway; add
              events before trusting any verdict.
            </li>
          </ol>
          <p className="memo-foot">
            Sample findings, not client data · full walkthrough behind the button
          </p>
        </div>
      </div>
    </section>
  )
}

export function HomeOffer() {
  return (
    <section className="section offer wash-green">
      <div className="wrap offer-grid">
        <div>
          <p className="eyebrow"><SectionIcon kind="ray" />Best starting point</p>
          <h2 className="h2">Start with an Enrollment Diagnostic</h2>
          <p className="offer-body">
            Bring the funnel data you have and someone who knows how
            enrollment works today. I&apos;ll map the steps, investigate where
            people stop, and hand you a ranked plan for what to change and
            measure. Aggregate counts and a walkthrough are enough to start.
          </p>
          <p className="offer-follow">
            From there, I design and build the fixes myself, alongside your
            engineers when you have them. Teams also bring me in to{' '}
            <Link href="/services#product-validation" prefetch={false}>test a product decision</Link> or{' '}
            <Link href="/services#ai-workflows" prefetch={false}>evaluate an AI workflow</Link>.
          </p>
          <div className="offer-ctas">
            <Link href="/contact" prefetch={false} className="btn btn-primary">
              Talk through your enrollment funnel
            </Link>
          </div>
        </div>

        <div className="offer-visual">
          <div className="founder-plate crow-on-ink">
            <Crow width={210} variant="paper" ariaHidden />
            <p className="fp-cap">One studio · one accountable pair of hands</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomeFounder() {
  return (
    <section className="section">
      <div className="wrap founder-grid">
        <div>
          <p className="eyebrow"><SectionIcon kind="feather" />Work directly with Jake</p>
          <h2 className="h2">I&apos;ve led product across health tech, from consumer scale to clinical care.</h2>
          <p className="founder-body">
            Head of Product at Form Health, Director of Product at Rally and
            Optum, and founder-era product on Walkadoo, where I launched the
            program and ran a randomized experiment to prove what actually
            moved patients. Referral tracking, patient onboarding, consumer
            growth at scale: that&apos;s the range. At Corvo Labs, all of it
            shows up in your engagement: I lead the work from the first review
            through implementation.
          </p>
          <div className="offer-ctas">
            <Link href="/about" prefetch={false} className="btn btn-ghost">
              About Jake
            </Link>
          </div>
        </div>

        <div className="founder-plate" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the plate server-rendered; the file is pre-sized */}
          <img
            src="/images/jake-headshot.jpg"
            alt="Jake Butler, Corvo Labs"
            width={750}
            height={836}
            loading="lazy"
            decoding="async"
            className="fp-photo"
          />
          <p className="fp-cap">Jake Butler · Corvo Labs</p>
        </div>
      </div>
    </section>
  )
}
