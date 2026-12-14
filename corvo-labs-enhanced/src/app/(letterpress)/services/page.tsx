import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { SectionIcon } from '@/components/letterpress/section-icon'
import { QuestionBand } from '@/components/letterpress/question-band'

export const metadata: Metadata = buildPageMetadata({
  title: 'Services · Corvo Labs',
  description:
    'Three questions, each with a fixed-fee way in: the Enrollment Diagnostic, the Validation Sprint and the AI Readiness Review. Continue into a sprint or fractional product leadership when the evidence supports it. Led by Jake Butler.',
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
  foot: ReactNode
}

const OFFERS: Record<string, Offer> = {
  'enrollment-diagnostic': {
    id: 'enrollment-diagnostic',
    tag: 'Entry point · Fixed fee',
    tagHot: true,
    name: 'Enrollment Diagnostic',
    duration: '2 weeks · From $10,000',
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
  'conversion-sprint': {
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
    foot: 'I build the experiments and the fixes, alongside your engineers when you have them. If a fix needs more hands, you’ll know who they are before they start.',
  },
  'product-validation': {
    id: 'product-validation',
    tag: 'For new programs and new directions',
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
  'fractional-product': {
    id: 'fractional-product',
    tag: 'After the sprint',
    name: 'Fractional Head of Product',
    duration: 'Monthly · Agreed days each week · Reviewed every quarter',
    promise:
      'Senior product leadership for the stage between a founder-led roadmap and a full-time hire.',
    bullets: [
      'Roadmap and priorities, tied to the measures your company already reports',
      'A product process the whole company can follow: clinical, operations, marketing and engineering',
      'Hiring: role definitions, interview loops, the first product hires and their first ninety days',
      'Hands-on work in the gaps: specs, prototypes, research and experiment reads',
      'A quarterly review with the decision recorded: continue, change or stop',
    ],
    foot: 'The aim is a role you can hire for. When that hire starts, I hand over and step back.',
  },
  'ai-workflows': {
    id: 'ai-workflows',
    tag: 'For patient-facing AI and team workflows',
    name: 'AI Readiness Review',
    duration: '3 to 4 weeks · Fixed fee',
    promise:
      'Before patients or staff rely on an AI workflow, find where it fails, decide what a person must check, and set the rule for release.',
    bullets: [
      'Failure-mode catalogue with examples and frequency',
      'Labeled evaluation set your team can rerun on every change',
      'Human-in-the-loop workflow specification',
      'Release boundary: what ships, what waits for a person',
    ],
    foot: (
      <>
        The method is published: <Link href="/blog">ten Field notes</Link> on how
        the studio decides what AI may do on its own.
      </>
    ),
  },
  'automation-sprint': {
    id: 'automation-sprint',
    tag: 'After the review',
    name: 'Automation Sprint',
    duration: '4 to 8 weeks · Fixed fee',
    promise: 'Build the workflow the review cleared, with the checks built in.',
    bullets: [
      'One workflow built and running in your tools: intake, onboarding follow-up, support triage or research',
      'The evaluation set wired in, so every change is re-tested',
      'Human review placed where the evidence says it is needed',
      'A runbook and handover, so your team owns it',
      'A decision after a measured period: keep, extend or retire',
    ],
    foot: 'One workflow at a time. The second one starts when the first has earned its keep.',
  },
}

const METHOD: Array<{ title: string; body: string }> = [
  {
    title: 'Diagnose first.',
    body: 'Data and research with the people affected before prescribing. A fix is a guess until the problem is measured.',
  },
  {
    title: 'Test before you scale.',
    body: 'Prototypes and experiments, not opinion decks. Success thresholds are agreed before anything ships.',
  },
  {
    title: 'Clear stops.',
    body: 'Every engagement ends in a decision: build, change or stop. Ongoing work gets the same rule at each quarterly review.',
  },
  {
    title: 'Checked, not assumed.',
    body: 'The same discipline applies to AI. Nothing is automated until evidence says it can be.',
  },
]

const NOT_DO: string[] = [
  'No regulated infrastructure hosting, and no compliance certifications.',
  'No 24/7 or on-call support. Business-hours engagement, stated response times.',
  'No anonymous bench. If a job needs more hands than mine, you’ll know who they are before they start.',
  'No AI in front of patients without an evaluation set and a release rule.',
  'No paid media, SEO or brand campaigns. The studio partners with healthtech agencies instead.',
  'Corvo works inside your systems under your controls, or with de-identified data.',
]

function OfferCard({ offer }: { offer: Offer }) {
  return (
    <article className="ocard" id={offer.id}>
      <span className={`oc-tag${offer.tagHot ? ' hot' : ''}`}>{offer.tag}</span>
      <h3>{offer.name}</h3>
      <p className="oc-dur">{offer.duration}</p>
      <p className="oc-promise">{offer.promise}</p>
      <ul>
        {offer.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <p className="oc-foot">{offer.foot}</p>
    </article>
  )
}

/** Start card, an arrow, then the Then card. The arrow is decoration only. */
function OfferPair({ start, then }: { start: string; then: string }) {
  return (
    <div className="qband-pair">
      <div className="qband-step">
        <p className="qband-step-label">Start</p>
        <OfferCard offer={OFFERS[start]} />
      </div>
      <span className="qband-arrow" aria-hidden="true">
        &rarr;
      </span>
      <div className="qband-step">
        <p className="qband-step-label">Then</p>
        <OfferCard offer={OFFERS[then]} />
      </div>
    </div>
  )
}

export default function ServicesPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Services · Corvo Labs</p>
          <h1>Start with a short, fixed engagement. Continue only if the evidence says to.</h1>
          <p className="lede">
            Teams bring three questions to Corvo Labs. Each has a fixed-fee,
            fixed-scope way in, led personally by Jake Butler, and a way to
            continue once there&rsquo;s something worth acting on. Every stage
            ends the same way: build, change or stop.
          </p>
        </div>
      </section>

      <QuestionBand id="enrollment">
        <OfferPair start="enrollment-diagnostic" then="conversion-sprint" />
      </QuestionBand>

      <QuestionBand id="product-leadership" tone="wash">
        <OfferPair start="product-validation" then="fractional-product" />
      </QuestionBand>

      <QuestionBand id="ai-automation">
        <OfferPair start="ai-workflows" then="automation-sprint" />
        <p className="note-line">
          This fits best on the steps the other two engagements surface: the
          intake question that needs a faster answer, the follow-up nobody has
          time to send, the research a product team does by hand. Broader AI
          work, including strategy, governance and team training, is scoped on
          request.
        </p>
      </QuestionBand>

      <section className="section qband-notes">
        <div className="wrap">
          <p className="note-line">
            If your team owns acquisition, I can lead the product work that
            follows it. We agree who speaks with the client, who owns
            implementation and how we&rsquo;ll measure the next steps.{' '}
            <Link href="/contact">Discuss a referral</Link>.
          </p>
          <p className="note-line">
            Most clients are in digital health. The product leadership and AI
            work travels. If you&rsquo;re outside healthcare and one of these
            questions sounds familiar, send the note.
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
