import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { HomeBuilt } from '@/components/letterpress/built-and-notes'
import { FunnelReadout } from '@/components/letterpress/funnel-readout'
import { QuestionBand } from '@/components/letterpress/question-band'
import { SectionIcon } from '@/components/letterpress/section-icon'

export const metadata: Metadata = buildPageMetadata({
  title: 'Work · Corvo Labs',
  description:
    'A worked Enrollment Diagnostic, the public record of product work Jake Butler led before the studio, and the studio’s own products, evaluated in the open.',
  path: '/projects',
})

const JMIR_URL = 'https://www.jmir.org/2016/2/e34'
const HOSPITAL_MANAGEMENT_URL = 'https://www.hospitalmanagement.net/news/form-health-series-b-funding/'
const NBC_NEWS_URL =
  'https://www.nbcnews.com/health/health-news/weight-loss-drug-online-website-eli-lilly-rcna131597'
const LIGHT_READING_URL = 'https://www.lightreading.com/cable-technology/life360-wins-google-prize'

/** External source link for a "From the record" card. */
function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

export default function ProjectsPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Work · Corvo Labs</p>
          <h1>The work, published in the open.</h1>
          <p className="lede">
            Three kinds of evidence, one for each question teams bring: a fully
            worked Enrollment Diagnostic, the public record of product work
            Jake led before the studio, and the studio&rsquo;s own products.
            Figures from earlier roles link to a public source where one
            exists; the rest are first-hand. Client results appear here when
            clients agree.
          </p>
        </div>
      </section>

      <QuestionBand id="enrollment">
        <div className="qband-sample">
          <span className="oc-tag hot">Sample artifact · Illustrative</span>
          <h3 className="h2">
            The Enrollment Diagnostic, <span className="it">fully worked.</span>
          </h3>
          <p className="offer-body">
            What a two-week diagnostic delivers, on illustrative numbers: a
            funnel map with drop-off and data gaps marked, a findings memo
            with confidence levels, a ranked test plan, and a clickable
            prototype of the top fix. Sample numbers are never client data.
          </p>
          <div className="memo">
            <FunnelReadout />
            <p className="memo-foot">
              Illustrative sample · not client data
            </p>
          </div>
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

        <article className="ocard">
          <span className="oc-tag">From the record · MeYou Health</span>
          <h3>A walking program, put through a randomized trial.</h3>
          <p className="oc-body">
            Walkadoo gave each person a daily step goal adapted to their own
            baseline. Before it scaled, it was tested in a randomized
            controlled trial: 265 adults recruited at work, half given the
            program and half not. After six weeks the Walkadoo group was
            walking 970 more steps a day than the control group (P&lt;.001).
          </p>
          <p className="oc-body">
            I led product on Walkadoo and on a second app built to run
            the trial itself: intake, randomization, follow-up, the control
            group&rsquo;s program and the assessments.
          </p>
          <p className="oc-body">
            The Conversion &amp; Engagement Sprint works to the same rule. Set
            the threshold first, then let the experiment say keep, change or
            drop.
          </p>
          <p className="oc-foot">
            Source:{' '}
            <Source href={JMIR_URL}>
              Poirier et al., <em>Journal of Medical Internet Research</em>, 2016
            </Source>
            .
          </p>
        </article>
      </QuestionBand>

      <QuestionBand id="product-leadership" tone="wash">
        <article className="ocard">
          <span className="oc-tag">From the record · Form Health</span>
          <h3>When the buyer changed, the product had to change too.</h3>
          <p className="oc-body">
            Form Health began as a direct-to-consumer telehealth clinic for
            obesity care. When I joined as Head of Product in 2021 it was
            treating tens of patients. By its Series B in June 2024 it had
            cared for tens of thousands across the US, was selling through
            employers, and was one of the first telehealth providers patients
            could reach through LillyDirect. I led product through that growth
            and that change of buyer, and grew the product, design and
            engineering team that built it.
          </p>
          <p className="oc-body">
            Selling through employers changed enrollment from the first
            screen. Members arrived through benefits email, not ads, and each
            one had to be confirmed as eligible. We built both routes: intake
            for employer and insurer eligibility files, and real-time
            eligibility checks by direct integration. We also set the rules for
            members who lost eligibility partway through care. The eligibility
            record told us who someone was before they filled in a form, so
            onboarding could be personal from the first step.
          </p>
          <p className="oc-body">
            Partners shaped the flow too. Where Form was the GLP-1 prescriber
            for a covered population, we connected to the pharmacy benefit
            manager: a covered member who tried to fill a GLP-1 prescription
            elsewhere was stopped, with a note that their coverage ran through
            Form and how to book. For the LillyDirect launch I led product on
            the data and reporting integration with Lilly, and patients
            referred from LillyDirect got a shorter onboarding of their own.
          </p>
          <p className="oc-body">
            This is the ground the Validation Sprint and a fractional head of
            product cover.
          </p>
          <p className="oc-foot">
            Sources:{' '}
            <Source href={HOSPITAL_MANAGEMENT_URL}>Hospital Management, June 2024</Source>;{' '}
            <Source href={NBC_NEWS_URL}>NBC News, January 2024</Source>. The
            starting figure is first-hand.
          </p>
        </article>

        <article className="ocard">
          <span className="oc-tag">From the record · Life360</span>
          <h3>Founding product manager, while the market chose the product.</h3>
          <p className="oc-body">
            Life360 started as a way for families to prepare for disasters.
            Early use showed that keeping a family in touch was the stronger
            reason to open it, and once the mobile apps shipped, sharing
            location by GPS was stronger still. Downloads, user feedback and
            the response from the market pointed the same way at each step.
            I pushed the product toward
            location and toward Android first. iOS did not yet let apps run in
            the background, so tracking only worked while both people had the
            app open.
          </p>
          <p className="oc-body">
            In 2008 Life360 was one of ten first-place winners in Google&rsquo;s
            Android Developer Challenge, chosen from 1,788 entries, before most
            people had held an Android phone.
          </p>
          <p className="oc-foot">
            Source:{' '}
            <Source href={LIGHT_READING_URL}>Life360 announcement, September 2008</Source>.
          </p>
        </article>
      </QuestionBand>

      <QuestionBand id="ai-automation">
        <HomeBuilt eyebrow="Studio products" title="Live, owned, and evaluated in public." />

        <p className="note-line">
          Also from the studio: <b>Kinisi</b>, a fitness app of our own, at{' '}
          <a href="https://kinisi.corvolabs.com/" target="_blank" rel="noopener noreferrer">
            kinisi.corvolabs.com
          </a>
          .
        </p>

        <article className="ocard">
          <span className="oc-tag">Published method</span>
          <h3>How we know the machine is right.</h3>
          <p className="oc-body">
            Ten Field notes on the studio&rsquo;s own AI editorial workflow: the
            labeled sets, the human reviews, the gate that turned out to be
            wrong, and the round where nothing was cleared for automation. It is
            the AI Readiness Review, run on our own product and published with
            the numbers.
          </p>
          <p className="oc-foot">
            <Link href="/blog">
              Read the series <span aria-hidden="true">&rarr;</span>
            </Link>
          </p>
        </article>
      </QuestionBand>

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
