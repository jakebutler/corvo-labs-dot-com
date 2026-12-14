import type { ReactNode } from 'react'

/**
 * One band per question a team brings to the studio (Services and Work
 * share them). The question and its "for" line sit in a left column; the
 * band's content (offer cards, evidence) sits on the right. On narrow
 * screens the columns stack: question first, then content. Bands alternate
 * plain and green wash via `tone`. Server component, no motion.
 */

export type QuestionBandId = 'enrollment' | 'product-leadership' | 'ai-automation'

export const BAND_QUESTIONS: Record<
  QuestionBandId,
  { label: string; question: string; forLine: string }
> = {
  enrollment: {
    label: 'Enrollment + onboarding',
    question: 'Where are we losing patients?',
    forLine: 'teams with a live funnel and a conversion number nobody fully trusts.',
  },
  'product-leadership': {
    label: 'Product leadership',
    question: 'What should we build, and who leads it?',
    forLine:
      'a new program, a change of buyer or channel, or a team between its founder-led roadmap and its first head of product.',
  },
  'ai-automation': {
    label: 'AI + automation',
    question: 'What can AI safely take off our plate?',
    forLine:
      'teams with an AI feature close to patients, or a manual workflow that should not need a person at every step.',
  },
}

export function QuestionBand({
  id,
  tone = 'plain',
  children,
}: {
  id: QuestionBandId
  tone?: 'plain' | 'wash'
  children: ReactNode
}) {
  const { label, question, forLine } = BAND_QUESTIONS[id]
  return (
    <section
      className={`section qband${tone === 'wash' ? ' wash-green' : ''}`}
      id={id}
      aria-labelledby={`${id}-q`}
    >
      <div className="wrap qband-grid">
        <div className="qband-q">
          <p className="eyebrow">{label}</p>
          <h2 className="h2" id={`${id}-q`}>
            {question}
          </h2>
          <p className="qband-for">
            <b>For</b> {forLine}
          </p>
        </div>
        <div className="qband-body">{children}</div>
      </div>
    </section>
  )
}
