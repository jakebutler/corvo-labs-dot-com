import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { SectionIcon } from '@/components/letterpress/section-icon'

export const metadata: Metadata = buildPageMetadata({
  title: 'Services · Corvo Labs',
  description:
    'Short, fixed engagements that end in a decision: the Enrollment Diagnostic, Conversion and Engagement Sprint, Validation Sprint, and AI Feature Readiness Review. Led by Jake Butler.',
  path: '/services',
})

type Offer = {
  id: string
  tag: string
  tagHot?: boolean
  name: string
  duration: string
  promise: string
  bullets: string[]
  foot: string
}

const OFFERS: Offer[] = [
  {
    id: 'enrollment-diagnostic',
    tag: 'Entry point · Fixed fee',
    tagHot: true,
    name: 'Enrollment Diagnostic',
    duration: '2 weeks',
    promise:
      'Find where people stop between first interest and a first visit, and leave with a plan for what to change and measure.',
    bullets: [
      'Funnel map with drop-off at each step, data gaps marked',
      'Findings memo: top losses, evidence, likely cause, confidence level',
      'Ranked test plan: three to six candidate fixes',
      'Clickable prototype of the top fix',
      '60-minute readout with the decision recorded',
    ],
    foot: 'Feeds the sprint directly. The diagnostic fee is credited toward it.',
  },
  {
    id: 'conversion-sprint',
    tag: 'After the diagnostic',
    name: 'Conversion & Engagement Sprint',
    duration: '4 to 8 weeks · Fixed fee',
    promise: 'Test the fixes the diagnostic identified and measure what changes.',
    bullets: [
      'Two to four fixes shipped as experiments or controlled rollouts',
      'A keep, change or drop decision on each',
      'Low-traffic experiment designs with pre-registered thresholds',
      'Tracking plan in your existing tools',
    ],
    foot: 'Production builds stay with your engineers or a named partner. Corvo specifies, reviews and measures.',
  },
  {
    id: 'product-validation',
    tag: 'For new programs',
    name: 'Validation Sprint',
    duration: '3 to 5 weeks · Fixed fee',
    promise:
      'Find out whether a new program, product or feature is worth building before you commit a team.',
    bullets: [
      'Assumption map with the riskiest unknowns ranked',
      'Success criteria agreed before testing starts',
      'A working prototype in days, not months',
      'Decision memo: build, change or stop',
    ],
    foot: 'The entry point when the problem is direction, not conversion.',
  },
  {
    id: 'ai-workflows',
    tag: 'For patient-facing AI',
    name: 'AI Feature Readiness Review',
    duration: '3 to 4 weeks · Fixed fee',
    promise:
      'Before patients see your AI feature, find where it fails, decide what a person must check, and set the rule for release.',
    bullets: [
      'Failure-mode catalogue with examples and frequency',
      'Labeled evaluation set your team can rerun on every change',
      'Human-in-loop workflow specification',
      'Release boundary: what ships, what waits for a person',
    ],
    foot: 'The method behind this review is published in the studio’s own evaluation series.',
  },
]

const METHOD: Array<{ title: string; body: string }> = [
  {
    title: 'Find the real drop-off.',
    body: 'Diagnose with data and patient research before prescribing. Fixes are guesses until the funnel is measured.',
  },
  {
    title: 'Test before you scale.',
    body: 'Prototypes and experiments, not opinion decks. Success thresholds are agreed before anything ships.',
  },
  {
    title: 'Clear stops.',
    body: 'Every engagement ends in a decision: build, change or stop. The studio stops when the question is answered, not when the hours run out.',
  },
  {
    title: 'Checked, not assumed.',
    body: 'The same discipline applies to AI. Nothing is automated until evidence says it can be.',
  },
]

const NOT_DO: string[] = [
  'No regulated infrastructure hosting, and no compliance certifications.',
  'No 24/7 or on-call support. Business-hours engagement, stated response times.',
  'No production builds as prime contractor. Your engineers or a named partner build; Corvo specifies, reviews and measures.',
  'No paid media, SEO or brand campaigns. The studio partners with healthtech agencies instead.',
  'Corvo works inside your systems under your controls, or with de-identified data.',
]

export default function ServicesPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Services · Corvo Labs</p>
          <h1>Short, fixed engagements that end in a decision.</h1>
          <p className="lede">
            Every offer is fixed fee and fixed scope, led personally by Jake
            Butler. You get evidence, a ranked plan, and a clear stop: build,
            change or stop.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap cards2">
          {OFFERS.map((offer) => (
            <article className="ocard" key={offer.id} id={offer.id}>
              <span className={`oc-tag${offer.tagHot ? ' hot' : ''}`}>{offer.tag}</span>
              <h2>{offer.name}</h2>
              <p className="oc-dur">{offer.duration}</p>
              <p className="oc-promise">{offer.promise}</p>
              <ul>
                {offer.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <p className="oc-foot">{offer.foot}</p>
            </article>
          ))}
        </div>

        <div className="wrap">
          <p className="note-line">
            If your team owns acquisition, I can lead the product work that
            follows it. We agree who speaks with the client, who owns
            implementation and how we&rsquo;ll measure the next steps.{' '}
            <Link href="/contact">Discuss a referral</Link>.
          </p>
          <p className="note-line">
            Ongoing work is available when there&rsquo;s a defined problem, an
            owner and an agreed way to measure progress. We set capacity, scope
            and review cadence together.
          </p>
        </div>
      </section>

      <section className="section offer wash-green">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="checks" />The method</p>
            <h2 className="h2">
              Evidence before commitment, <span className="it">with a stop rule.</span>
            </h2>
            <div className="plist">
              {METHOD.map((m) => (
                <div key={m.title}>
                  <b>{m.title}</b>
                  <span>{m.body}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow">What Corvo does not do</p>
            <div className="memo">
              <ul className="memo-list plain">
                {NOT_DO.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <p className="memo-foot">
                Corvo works inside your systems under your controls, or with
                de-identified data.
              </p>
            </div>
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
