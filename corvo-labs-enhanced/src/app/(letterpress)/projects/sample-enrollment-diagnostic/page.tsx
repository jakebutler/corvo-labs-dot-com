import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { Crow } from '@/components/letterpress/crow'
import { SectionIcon } from '@/components/letterpress/section-icon'

export const metadata: Metadata = buildPageMetadata({
  title: 'Sample Enrollment Diagnostic · Corvo Labs',
  description:
    'An illustrative walkthrough of the Corvo Labs Enrollment Diagnostic on invented numbers: a funnel map, a findings memo with confidence levels, and a ranked test plan. No client or patient data.',
  path: '/projects/sample-enrollment-diagnostic',
})

/**
 * The illustrative diagnostic, from the approved sample document
 * (SAMPLE_ENROLLMENT_DIAGNOSTIC, fl_ZuDYiijW). Every figure below is
 * invented and labeled as such: this page measures no Corvo Labs result
 * and contains no client or patient data.
 */

const FUNNEL = [
  {
    step: 'Started enrollment',
    n: 180,
    check: 'Validate unique starts and exclude staff and test activity.',
  },
  {
    step: 'Confirmed eligibility',
    n: 120,
    check: 'Review how eligibility rules, incomplete questions and voluntary exits are represented.',
  },
  {
    step: 'Completed enrollment',
    n: 72,
    check: 'Compare submitted form records against tracking and inspect steps people leave incomplete.',
  },
  {
    step: 'Booked a first visit',
    n: 45,
    check: 'Check appointment availability and follow-up. Separate this event from actual attendance.',
  },
]

const FINDINGS = [
  {
    priority: 1,
    finding: 'Outcome tracking needs verification.',
    evidence:
      'Compare form starts and submissions with aggregate operational counts. Define an eligible cohort and reconcile duplicate or late events before measuring change.',
  },
  {
    priority: 2,
    finding: 'The qualifying step and form handoff warrant a usability review.',
    evidence:
      'Walk the flow on desktop and phone and run a short set of consented sessions or use cleared recordings. If people consistently misunderstand what comes next, prototype a clearer transition in the existing platform.',
  },
  {
    priority: 3,
    finding: 'First-visit booking may depend on availability and follow-up.',
    evidence:
      'Ask operations how appointments are offered. Compare availability and handling time across the observed cohort before changing the form for this issue.',
  },
]

export default function SampleEnrollmentDiagnosticPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <span className="oc-tag hot">Sample artifact · Illustrative</span>
          <h1>The Enrollment Diagnostic, fully worked.</h1>
          <p className="lede">
            <b>Illustrative example.</b> All data, findings and program details
            below are invented to show the deliverable. This sample contains no
            client or patient data and measures no Corvo Labs result.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap diag-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="magnify" />The decision</p>
            <p className="offer-body">
              A fictional virtual-care program wants to know why people who
              begin enrollment often stop before booking a first visit. Its
              team is weighing a form-platform replacement. The first decision
              is whether there is enough evidence to rework the existing flow
              before spending on a migration.
            </p>

            <p className="eyebrow eyebrow-gap"><SectionIcon kind="magnify" />What the funnel shows</p>
            <p className="offer-body">
              This example uses one cohort of <b>180 unique eligible
              prospects</b> who started enrollment during one month. Each row
              counts prospects who reached that step within 14 days of
              starting. This is a descriptive cohort, without experimental
              assignment.
            </p>
          </div>
          <div className="perch-crow diag-crow" aria-hidden="true">
            <Crow width={210} />
          </div>
        </div>
      </section>

      <section className="section diag-tbl">
        <div className="wrap">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Step reached</th>
                  <th scope="col">Prospects</th>
                  <th scope="col">What to check</th>
                </tr>
              </thead>
              <tbody>
                {FUNNEL.map((row) => (
                  <tr key={row.step}>
                    <th scope="row">{row.step}</th>
                    <td>{row.n}</td>
                    <td>{row.check}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tbl-note">
            The eligibility-to-enrollment step loses 48 of 120 eligible
            prospects, or 40%. That identifies a place to investigate. The
            counts alone cannot reveal whether the cause is copy, form design,
            eligibility policy, a tracking defect or another constraint.
          </p>
        </div>
      </section>

      <section className="section offer">
        <div className="wrap">
          <p className="eyebrow"><SectionIcon kind="magnify" />Findings and first tests</p>
          <div className="cards2">
            {FINDINGS.map((f) => (
              <article className="ocard" key={f.priority}>
                <span className="oc-tag">Priority {f.priority}</span>
                <h2>{f.finding}</h2>
                <p className="oc-promise">{f.evidence}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="ray" />Recommendation in this example</p>
            <p className="offer-body">
              Keep the incumbent platform during the first review. Check the
              tracking, inspect the largest actionable drop-off and test one
              change to the flow with users. Run a randomized comparison only
              if traffic and the measurement window can support the chosen
              minimum effect. If the platform blocks a verified fix or reliable
              measurement, compare alternatives against the same requirements.
            </p>
            <p className="eyebrow"><SectionIcon kind="checks" />What the client receives</p>
            <p className="offer-body">
              A funnel map, a short evidence memo, a ranked test plan, and a
              decision on what to change first. Product, operations and
              engineering agree who owns the next step.
            </p>
            <div className="offer-ctas">
              <Link href="/contact" className="btn btn-primary">
                Talk about a project
              </Link>
              <Link href="/services" className="btn btn-ghost">
                See the service details
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
