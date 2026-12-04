import { cn } from '@/lib/utils'

/**
 * The Enrollment-funnel readout: the Letterpress "artifact" from the
 * approved design. Server component — the bars animate with pure CSS and
 * hold their full width under prefers-reduced-motion (letterpress.css).
 * Every number is illustrative; the badge and foot say so wherever the
 * readout appears.
 */

export type FunnelStep = {
  label: string
  n: number
  /** Step-to-step share, as a percent string ('—' for the first row). */
  step: string
  /** Cumulative share of the first row, as a percent string. */
  cum: string
  /** Bar width as a CSS length, matching the cumulative share. */
  width: string
  /** Stagger delay for the bar-grow animation, seconds. */
  delay: number
}

const STEPS: FunnelStep[] = [
  { label: 'Signed up', n: 100, step: '–', cum: '100%', width: '100%', delay: 0.9 },
  { label: 'Completed form', n: 61, step: '61%', cum: '61%', width: '61%', delay: 1.25 },
  { label: 'Booked first visit', n: 24, step: '39%', cum: '24%', width: '24%', delay: 1.6 },
]

export function FunnelReadout({ className }: { className?: string }) {
  return (
    <div className={cn('funnel', className)}>
      <div className="funnel-top">
        <div>
          <div className="funnel-doc">Enrollment funnel readout</div>
          <div className="funnel-sub">
            Sample cohort · 30-day sign-ups · web form source · n = 100
          </div>
        </div>
        <span className="badge-ill">Illustrative</span>
      </div>

      <div className="funnel-cols" aria-hidden="true">
        <span>Stage</span>
        <span>n</span>
        <span>Step</span>
        <span className="col-cum-full">Cumulative</span>
        <span className="col-cum-short">Cum&nbsp;%</span>
      </div>

      {STEPS.map(({ label, n, step, cum, width, delay }) => (
        <div className="funnel-row" key={label}>
          <div className="fr-stage">
            <div className="fr-label">{label}</div>
            <div className="funnel-bar">
              <i style={{ '--w': width, animationDelay: `${delay}s` } as React.CSSProperties} />
            </div>
          </div>
          <div className="fr-n" aria-label={`${n} of 100`}>
            {n}
          </div>
          <div className="fr-step">{step}</div>
          <div className="fr-cum">{cum}</div>
        </div>
      ))}

      <div className="funnel-sums">
        <div className="fflag">
          <span>Overall completion</span>
          <b>24%</b>
        </div>
        <div className="fflag">
          <span>Largest drop-off</span>
          <b>Form &rarr; booking</b>
        </div>
      </div>

      <p className="funnel-note">
        Sample numbers, not client data. The readout pairs with a ranked memo:
        the form&apos;s insurance step first, then reminder timing, then
        tracking on the booking page.
      </p>

      <div className="funnel-foot">
        <span>Enrollment Diagnostic · Corvo Labs</span>
        <span>Fig. 01</span>
      </div>
    </div>
  )
}
