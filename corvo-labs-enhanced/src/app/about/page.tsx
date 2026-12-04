import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { Crow } from '@/components/letterpress/crow'
import { HomeBuilt } from '@/components/letterpress/built-and-notes'

export const metadata: Metadata = buildPageMetadata({
  title: 'About · Corvo Labs',
  description:
    'Corvo Labs is Jake Butler: a studio of one, accountable for the work. Product work across the whole health-tech journey, from MeYou Health and Rally/Optum to Form Health.',
  path: '/about',
})

const RECORD = [
  {
    org: 'Form Health',
    role: 'Head of Product',
    work: 'Referral tracking and the digital patient product experience.',
  },
  {
    org: 'Rally Health and Optum',
    role: 'Director of Product',
    work: 'Population health programs at consumer scale.',
  },
  {
    org: 'MeYou Health',
    role: 'Product lead',
    work: 'Launched Walkadoo and ran a randomized experiment to prove what actually moved patients.',
  },
  {
    org: 'Life360',
    role: 'Early product role',
    work: 'Consumer product at the growth stage.',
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
        <div className="wrap about-head">
          <div>
            <p className="eyebrow">About · Corvo Labs</p>
            <h1>
              A studio of one, <span className="it">accountable</span> for the work.
            </h1>
            <p className="lede">
              Corvo Labs is Jake Butler. Every engagement runs through him: the
              product judgment, the design, and the build. If a job needs
              engineering hands beyond his, he brings them in and stays
              accountable for the result.
            </p>
          </div>
          <div className="founder-plate crow-on-ink about-crow">
            <Crow width={210} suffix="about" variant="paper" ariaHidden />
            <p className="fp-cap">Jake Butler · Corvo Labs</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">The record</p>
          <h2 className="h2">Product work across the whole health-tech journey.</h2>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Where</th>
                  <th scope="col">Role</th>
                  <th scope="col">The work</th>
                </tr>
              </thead>
              <tbody>
                {RECORD.map((r) => (
                  <tr key={r.org}>
                    <th scope="row">{r.org}</th>
                    <td>{r.role}</td>
                    <td>{r.work}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tbl-note">
            Employment record, most recent first. Titles and dates available on
            request.
          </p>
        </div>
      </section>

      <section className="section offer">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow">The method</p>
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
        </div>
      </section>

      <HomeBuilt />

      <section className="section">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow">Next step</p>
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
