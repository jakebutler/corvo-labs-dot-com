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
            people, decide what to fix first, and build the fix. Teams also
            bring me in to lead product through a stage they haven&apos;t
            staffed yet, and to put AI to work once there&apos;s evidence it
            holds up. Every engagement runs through me. When a job needs more
            hands, I bring in people I trust and stay accountable for the
            result.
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

type Question = {
  label: string
  question: string
  body: string
  start: string
  then: string
  linkText: string
  href: string
  hot?: boolean
}

const QUESTIONS: Question[] = [
  {
    label: 'Enrollment + onboarding',
    question: 'Where are we losing patients?',
    body: 'People sign up and then stop: at the insurance question, in the wait for a first visit, after an email nobody opened. I map every step, find where and why, and test the fixes.',
    start: 'Enrollment Diagnostic · 2 weeks',
    then: 'Conversion & Engagement Sprint',
    linkText: 'How the diagnostic works',
    href: '/services#enrollment-diagnostic',
    hot: true,
  },
  {
    label: 'Product leadership',
    question: 'What should we build, and who leads it?',
    body: 'For a new program, a change of buyer, or a roadmap that has outgrown its founder. I test the direction before you staff it, then lead product until the role is ready to hire.',
    start: 'Validation Sprint · 3 to 5 weeks',
    then: 'Fractional Head of Product',
    linkText: 'How the sprint works',
    href: '/services#product-validation',
  },
  {
    label: 'AI + automation',
    question: 'What can AI safely take off our plate?',
    body: 'Intake, onboarding follow-up, support, the research your team does by hand. I find where an AI workflow fails before patients or staff do, decide what a person must check, and build what passes.',
    start: 'AI Readiness Review · 3 to 4 weeks',
    then: 'Automation Sprint',
    linkText: 'How the review works',
    href: '/services#ai-workflows',
  },
]

/** Three questions: the homepage's second section, directly under the hero. */
export function HomeQuestions() {
  return (
    <section className="section rule-top">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow"><SectionIcon kind="checks" />What teams bring me in for</p>
          <h2 className="h2">Three questions, one way of answering them.</h2>
        </div>
        <div className="q-grid">
          {QUESTIONS.map((q) => (
            <article className="ocard q-card" key={q.href}>
              {q.hot ? <span className="oc-tag hot">Most teams start here</span> : null}
              <p className="q-label">{q.label}</p>
              <h3 className="q-title">{q.question}</h3>
              <p className="q-body">{q.body}</p>
              <dl className="q-path">
                <div className="q-row">
                  <dt>Start</dt>
                  <dd>{q.start}</dd>
                </div>
                <div className="q-row">
                  <dt>Then</dt>
                  <dd>{q.then}</dd>
                </div>
              </dl>
              <Link href={q.href} prefetch={false} className="bc-link q-link">
                {q.linkText} <span aria-hidden="true">&rarr;</span>
              </Link>
            </article>
          ))}
        </div>
        <p className="q-line">
          One method across all three: diagnose first, test before you scale,
          and stop on a decision.
        </p>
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
              <b>Check the tracking first.</b> Form starts and submissions
              don&apos;t yet reconcile with the operations counts. Settle the
              cohort before measuring any change.
            </li>
            <li>
              <b>The qualifying step and the handoff into the form.</b> 48 of
              120 eligible people stop here, the largest proportional loss.
              Walk it with real users before rewriting it.
            </li>
            <li>
              <b>Booking availability and follow-up.</b> People who finish the
              form still have to find a slot. Check supply and reminder timing
              before blaming the form.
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
            Two weeks, fixed fee, from $10,000, credited toward the sprint if
            you continue. From there, I design and build the fixes myself,
            alongside your engineers when you have them.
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

// Public sources for the founder figures (spec section 10).
const FORM_HEALTH_SOURCE = 'https://www.hospitalmanagement.net/news/form-health-series-b-funding/'
const RALLY_SOURCE = 'https://hitconsultant.net/2019/03/11/rally-health-launches/'
const WALKADOO_SOURCE = 'https://www.jmir.org/2016/2/e34'

export function HomeFounder() {
  return (
    <section className="section">
      <div className="wrap founder-grid">
        <div>
          <p className="eyebrow"><SectionIcon kind="feather" />Work directly with Jake</p>
          <h2 className="h2">I&apos;ve led product across health tech, from consumer scale to clinical care.</h2>
          <p className="founder-body">
            I was Head of Product at Form Health as it grew from tens of
            patients to{' '}
            <a href={FORM_HEALTH_SOURCE} target="_blank" rel="noopener noreferrer">
              tens of thousands
            </a>{' '}
            and moved from selling to patients to selling through employers.
            Before that I was Director of Product Strategy at Rally Health, on
            a platform with more than{' '}
            <a href={RALLY_SOURCE} target="_blank" rel="noopener noreferrer">
              22 million registered users
            </a>
            . Earlier I launched Walkadoo, where a randomized trial showed the
            program added{' '}
            <a href={WALKADOO_SOURCE} target="_blank" rel="noopener noreferrer">
              970 steps a day
            </a>{' '}
            over a control group. Building teams runs through all of it: I
            built the Walkadoo team, four teams at Rally from internal talent
            and new hires, and helped scale up the product team at Form Health.
            Enrollment funnels, a change of buyer, teams built and grown,
            experiments that settle an argument: that&apos;s the range. At
            Corvo Labs, all of it shows up in your engagement. I lead the work
            from the first review through the build.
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
