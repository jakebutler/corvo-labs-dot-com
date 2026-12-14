import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { HomeBuilt } from '@/components/letterpress/built-and-notes'
import { ArcTimeline, DecisionDiagram, RecordLogoBand } from '@/components/letterpress/about-visuals'
import { SectionIcon } from '@/components/letterpress/section-icon'

export const metadata: Metadata = buildPageMetadata({
  title: 'About · Corvo Labs',
  description:
    'Corvo Labs is Jake Butler: a studio of one, accountable for the work. Nearly twenty years of product work across health tech, from Life360 and Walkadoo to Form Health and the lower dB.',
  path: '/about',
})

// Employment record, most recent first. Figures link to a public source where
// one exists. "tens of patients" is first-hand from the founder (2026-12-13
// direction). Any new figure needs a source or the founder's confirmation.
type RecordEntry = { org: string; role: string; years: string; work: ReactNode }

const RECORD: RecordEntry[] = [
  {
    org: 'Corvo Labs',
    role: 'Founder',
    years: '2025 to present',
    work: 'A studio for digital health product and growth teams: enrollment and onboarding, product leadership, and AI that is checked before it ships. Client delivery and independent products.',
  },
  {
    org: 'The lower dB',
    role: 'Founder and editor-in-chief',
    years: '2026 to present',
    work: 'A patient intelligence product: GLP-1 news, research and access, with provider and patient decision context.',
  },
  {
    org: 'Form Health',
    role: 'Head of Product',
    years: '2021 to 2025',
    work: (
      <>
        Led product for a telehealth obesity-care clinic as it grew from
        tens of patients to{' '}
        <a
          href="https://www.hospitalmanagement.net/news/form-health-series-b-funding/"
          target="_blank"
          rel="noopener noreferrer"
        >
          tens of thousands
        </a>
        , moved from direct-to-consumer to B2B2C through employer plan
        sponsors, and became one of the first telehealth providers on{' '}
        <a
          href="https://www.nbcnews.com/health/health-news/weight-loss-drug-online-website-eli-lilly-rcna131597"
          target="_blank"
          rel="noopener noreferrer"
        >
          LillyDirect in 2024
        </a>
        . Built eligibility by file and by real-time check, led the data and
        reporting integration with Lilly, and grew the product, design and
        engineering team.
      </>
    ),
  },
  {
    org: 'Rally Health and Optum',
    role: 'Senior PM, then Product Lead, Rally Recover, then Director of Product Strategy',
    years: '2017 to 2021',
    work: (
      <>
        Population health programs at consumer scale, and value-based clinical
        care. The Rally platform reported{' '}
        <a
          href="https://hitconsultant.net/2019/03/11/rally-health-launches/"
          target="_blank"
          rel="noopener noreferrer"
        >
          more than 22 million registered users in 2019
        </a>{' '}
        and{' '}
        <a
          href="https://www.unitedhealthgroup.com/newsroom/2020/2020-05-27-rally-hitrust-csf-certification.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          nearly 30 million in 2020
        </a>
        . Built four teams from internal talent and new hires.
      </>
    ),
  },
  {
    org: 'athenahealth',
    role: 'Senior Product Manager',
    years: '2016',
    work: 'Relaunched the Epocrates mobile app; worked on HIPAA and PHI authentication.',
  },
  {
    org: 'MeYou Health',
    role: 'Product Manager',
    years: '2010 to 2016',
    work: (
      <>
        Led product on Walkadoo, an adaptive walking program, and on the app
        that ran its trial. In a{' '}
        <a
          href="https://www.jmir.org/2016/2/e34"
          target="_blank"
          rel="noopener noreferrer"
        >
          randomized controlled trial of 265 adults
        </a>{' '}
        it raised daily steps by 970 over a control group in six weeks. Built
        out the Walkadoo team.
      </>
    ),
  },
  {
    org: 'Life360',
    role: 'Founding product manager',
    years: '2008 to 2010',
    work: (
      <>
        Life360 was a{' '}
        <a
          href="https://www.lightreading.com/cable-technology/life360-wins-google-prize"
          target="_blank"
          rel="noopener noreferrer"
        >
          first-place winner in Google&rsquo;s 2008 Android Developer Challenge
        </a>
        , one of ten chosen from 1,788 entries. Followed early use from disaster
        readiness to family communication to GPS location sharing, and pushed
        for Android first.
      </>
    ),
  },
]

const METHOD = [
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

export default function AboutPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">About · Corvo Labs</p>
          <h1>
            A studio of one, <span className="hb">accountable</span> for the work.
          </h1>
          <p className="lede">
            Corvo Labs is founder-led, with extensive product experience
            across consumer, mobile, and health tech. Every engagement runs
            through our founder, Jake: the product judgment, the design, and
            the build. When a job needs more hands, he brings in people he
            trusts, named to you before they start, and stays accountable for
            the result.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap arc-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="feather" />The arc</p>
            <h2 className="h2">Nearly twenty years of products that help people decide and act.</h2>
            <div className="arc">
            <p>
              I got here from the consumer side. At Life360, as the founding
              product manager, I learned how a product earns a place in
              people&rsquo;s daily routines. At MeYou Health I spent six years on
              Walkadoo, a clinically validated walking program, and on Facebook
              products, where I saw how small prompts move behavior and how
              rarely that survives contact with real life.
            </p>
            <p>
              Health tech proper came next. At athenahealth I relaunched the
              Epocrates mobile app and worked on HIPAA and PHI authentication,
              where clinical software has to be right. At Rally Health I spent
              four years on post-acute surgical recovery, connecting patients
              and care teams, then ran product strategy as the app scaled to
              the flagship position. At Form Health I led product for a
              nationwide obesity-care expansion and built the end-to-end
              product development process across operations, clinical,
              marketing and admin.
            </p>
            <p>
              The pattern across all of it is the same one this studio works
              on: people hit a decision point, the product either makes the
              next step obvious or it loses them. Most health funnels lose
              people in exactly that place. Corvo Labs exists to find the
              loss and fix it: in a funnel, in a roadmap, or in a workflow a
              team is about to hand to AI. The studio does the same in its own
              products: the lower dB, which I edit, packages GLP-1 news,
              research and access into patient decision context, and Freshproof
              is the studio&rsquo;s newest build.
            </p>
            </div>
          </div>
          <div className="about-visual" data-reveal>
            <ArcTimeline />
          </div>
        </div>
      </section>

      <section className="section wash-green">
        <div className="wrap">
          <p className="eyebrow"><SectionIcon kind="magnify" />The record</p>
          <h2 className="h2">Product work across health tech, consumer to clinical.</h2>
          <div className="tbl-wrap">
            <table className="tbl tbl-record">
              <thead>
                <tr>
                  <th scope="col">Where</th>
                  <th scope="col">Role</th>
                  <th scope="col">Years</th>
                  <th scope="col">The work</th>
                </tr>
              </thead>
              <tbody>
                {RECORD.map((r) => (
                  <tr key={r.org} data-reveal>
                    <th scope="row">{r.org}</th>
                    <td>{r.role}</td>
                    <td>{r.years}</td>
                    <td>{r.work}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tbl-note">
            Employment record, most recent first. Figures link to a public
            source where one exists. Unlinked figures are first-hand, from
            work Jake led.
          </p>
          <RecordLogoBand />
        </div>
      </section>

      <section className="section offer">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="checks" />The method</p>
            <h2 className="h2">
              Clarity under uncertainty, <span className="it">made operational.</span>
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
          <div className="about-visual" data-reveal>
            <DecisionDiagram />
          </div>
        </div>
      </section>

      <HomeBuilt eyebrow="Built in the studio" />

      <section className="section">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="ray" />Next step</p>
            <h2 className="h2">Talk about a project.</h2>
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
