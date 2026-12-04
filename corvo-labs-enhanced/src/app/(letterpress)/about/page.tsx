import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { HomeBuilt } from '@/components/letterpress/built-and-notes'
import { ArcTimeline, DecisionDiagram, RecordLogoBand } from '@/components/letterpress/about-visuals'
import { SectionIcon } from '@/components/letterpress/section-icon'

export const metadata: Metadata = buildPageMetadata({
  title: 'About · Corvo Labs',
  description:
    'Corvo Labs is Jake Butler: a studio of one, accountable for the work. Nearly twenty years of product work across health tech, consumer to clinical, from Life360 and Walkadoo to Form Health and the lower dB.',
  path: '/about',
})

// Qualitative career record, most recent first. Roles, scopes and dates only;
// no scale figures — the Form Health patient figures were omitted at Jake's
// direction (no public press announcement supports them; listed as "figures
// to confirm" in the PR). Qualitative by policy: no outcome figures. Any
// metric added later needs Jake's confirmation in the PR.
const RECORD = [
  {
    org: 'Corvo Labs',
    role: 'Founder',
    years: '2025 to present',
    work: 'A studio for selective healthcare AI product work: client delivery and independent product development.',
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
    work: 'Led product for a telehealth medical clinic as it scaled across the US, pivoting it from direct-to-consumer to B2B2C through employer plan sponsors, with a pharma integration via LillyDirect.',
  },
  {
    org: 'Rally Health and Optum',
    role: 'Senior PM, then Product Lead, Rally Recover, then Director of Product Strategy',
    years: '2017 to 2021',
    work: 'Population health programs at consumer scale, and value-based clinical care.',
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
    work: 'Launched Walkadoo, a clinically validated walking program, and ran a randomized controlled trial (RCT) to prove what actually moved patients.',
  },
  {
    org: 'Life360',
    role: 'Founding product manager',
    years: '2008 to 2010',
    work: 'Consumer product established at product-market fit and carried through the growth stage.',
  },
]

const METHOD = [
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
            the build. If a job needs engineering hands beyond his, he brings
            them in and stays accountable for the result.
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
              loss and fix it, for clients and in our own products: the lower
              dB, which I edit, packages GLP-1 news, research and access into
              patient decision context, and Freshproof is the studio&rsquo;s
              newest build.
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
            <table className="tbl">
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
            Employment record, most recent first. Roles, scopes, dates and
            scale as fact; no outcome figures, because the studio does not
            republish other companies&rsquo; results. Titles and dates available
            on request.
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
