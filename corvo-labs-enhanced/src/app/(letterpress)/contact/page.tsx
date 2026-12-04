import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { LetterpressContactForm } from '@/components/letterpress/contact-form'
import { SectionIcon } from '@/components/letterpress/section-icon'
import { ContactSteps } from '@/components/letterpress/contact-steps'

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact · Corvo Labs',
  description:
    'Tell me about your funnel. Three fields, no gate: every engagement runs through Jake, and a kickoff waits until data, scope and owners are clear.',
  path: '/contact',
})

const NEXT_STEPS = [
  {
    title: 'You send the note.',
    body: 'It reaches me directly.',
  },
  {
    title: 'You get my honest read.',
    body: 'I reply with my honest read on whether a diagnostic fits, and what I would look at first.',
  },
  {
    title: 'You agree scope and timing.',
    body: 'If it fits, you agree scope and timing. The engagement starts when the data is ready.',
  },
  {
    title: 'The first artifact is the plan.',
    body: 'The first working artifact is the diagnostic plan, not a deck.',
  },
]

export default function ContactPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Contact · Corvo Labs</p>
          <h1>Tell me about your funnel.</h1>
          <p className="lede">
            Three fields, no gate. Every engagement runs through Jake, and a
            kickoff waits until data, scope and owners are clear.
          </p>
        </div>
      </section>

      <section className="section wash-green">
        <div className="wrap contact-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="envelope" />The form</p>
            <h2 className="h2">Send the note.</h2>
            <p className="offer-body">
              No pitch decks, no discovery call to get a scope. Tell me where
              your funnel is stuck — I read every message personally and
              you&rsquo;ll get a first read back, not a form letter.
            </p>
            <ContactSteps />
          </div>
          <LetterpressContactForm idPrefix="contact" />
        </div>
      </section>

      <section className="section offer">
        <div className="wrap offer-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="ray" />What happens next</p>
            <div className="plist">
              {NEXT_STEPS.map((s, i) => (
                <div key={s.title}>
                  <b>
                    {i + 1}. {s.title}
                  </b>
                  <span>{s.body}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow"><SectionIcon kind="news" />Not ready yet</p>
            <div className="memo">
              <p className="memo-head">
                Read the studio&rsquo;s Field notes instead.
              </p>
              <p className="offer-body">
                The evaluation series shows how Corvo decides what AI may do
                on its own, with the numbers published. The same discipline
                applies to funnels.
              </p>
              <div className="offer-ctas">
                <Link href="/blog" className="btn btn-ghost">
                  Read Field notes
                </Link>
                <Link href="/" className="bc-link">
                  Back to the homepage <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
