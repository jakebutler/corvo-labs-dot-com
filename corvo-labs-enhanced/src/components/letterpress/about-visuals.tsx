import { SectionIcon } from './section-icon'

/**
 * About-page section visuals (OD-2 D4): hand-set inline SVG diagrams in the
 * Letterpress idiom — ink strokes, coral accents, paper washes. Server-
 * rendered (no images from the network, no client JS); every diagram is
 * decorative support for the adjacent copy, so the SVGs are aria-hidden and
 * the meaning lives in the text.
 */

/** Career timeline strip for "The arc": year ticks, coral waymark dots. */
export function ArcTimeline() {
  const stops = [
    { year: '2008', label: 'Life360' },
    { year: '2010', label: 'MeYou Health' },
    { year: '2016', label: 'athenahealth' },
    { year: '2017', label: 'Rally & Optum' },
    { year: '2021', label: 'Form Health' },
    { year: '2025', label: 'Corvo Labs' },
  ]
  const W = 460
  const H = 150
  const padX = 26
  const step = (W - padX * 2) / (stops.length - 1)
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      className="about-visual-svg"
      aria-hidden="true"
      focusable="false"
    >
      <line x1={padX - 10} y1="56" x2={W - padX + 10} y2="56" stroke="var(--lp-ink)" strokeWidth="2" />
      {stops.map((s, i) => {
        const x = padX + i * step
        const up = i % 2 === 0
        const ly = up ? 34 : 92
        return (
          <g key={s.year}>
            <line x1={x} y1="56" x2={x} y2={up ? 44 : 68} stroke="var(--lp-ink)" strokeWidth="1.4" opacity="0.6" />
            <circle cx={x} cy="56" r="5" fill="var(--lp-paper2)" stroke="var(--lp-coral)" strokeWidth="2" />
            <text x={x} y={ly} textAnchor="middle" className="av-year" fill="var(--lp-ink)">
              {s.year}
            </text>
            <text x={x} y={ly + 15} textAnchor="middle" className="av-label" fill="var(--lp-muted)">
              {s.label}
            </text>
          </g>
        )
      })}
      <text x={padX - 10} y="130" className="av-label" fill="var(--lp-muted2)">
        consumer
      </text>
      <text x={W - padX + 10} y="130" textAnchor="end" className="av-label" fill="var(--lp-muted2)">
        clinical
      </text>
    </svg>
  )
}

/**
 * Decision-point diagram for "The method": a wide stage narrowing to the
 * moment of decision — the pattern the studio exists to fix.
 */
export function DecisionDiagram() {
  return (
    <svg
      viewBox="0 0 460 190"
      width={460}
      height={190}
      className="about-visual-svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* stage bands, narrowing */}
      <rect x="14" y="30" width="120" height="30" fill="var(--lp-paper3)" stroke="var(--lp-ink)" strokeWidth="1.5" />
      <rect x="154" y="34" width="86" height="26" fill="var(--lp-paper3)" stroke="var(--lp-ink)" strokeWidth="1.5" />
      <rect x="260" y="38" width="56" height="22" fill="var(--lp-paper3)" stroke="var(--lp-ink)" strokeWidth="1.5" />
      <text x="74" y="49" textAnchor="middle" className="av-label" fill="var(--lp-ink)">
        signed up
      </text>
      <text x="197" y="51" textAnchor="middle" className="av-label" fill="var(--lp-ink)">
        decides
      </text>
      <text x="288" y="53" textAnchor="middle" className="av-label" fill="var(--lp-ink)">
        acts
      </text>
      {/* the decision point */}
      <circle cx="336" cy="49" r="9" fill="var(--lp-coral)" />
      {/* continues forward */}
      <path d="M 345 49 H 402 L 424 49" fill="none" stroke="var(--lp-teal)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 418 43 L 426 49 L 418 55" fill="none" stroke="var(--lp-teal)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="384" y="36" textAnchor="middle" className="av-label" fill="var(--lp-teal)">
        obvious next step
      </text>
      {/* drops off */}
      <path d="M 336 58 C 336 92, 200 84, 160 118 L 96 156" fill="none" stroke="var(--lp-coral)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 5" />
      <path d="M 104 148 L 94 158 L 108 160" fill="none" stroke="var(--lp-coral)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="204" y="146" textAnchor="middle" className="av-label" fill="var(--lp-coral-text)">
        lost here
      </text>
    </svg>
  )
}

/**
 * Grayscale logo band for The Record (OD-2 D4b). One plate per company,
 * sitting beside (never inside) the record table. Pre-baked grayscale
 * letterpress wordmark plates from public/images/logos/ — see the PR note
 * on mark sourcing. Explicit width/height, no layout shift.
 */
const RECORD_LOGOS: Array<{ src: string; alt: string }> = [
  { src: '/images/logos/life360.svg', alt: 'Life360' },
  { src: '/images/logos/meyou-health.svg', alt: 'MeYou Health' },
  { src: '/images/logos/athenahealth.svg', alt: 'athenahealth' },
  { src: '/images/logos/rally-health.svg', alt: 'Rally Health' },
  { src: '/images/logos/optum.svg', alt: 'Optum' },
  { src: '/images/logos/form-health.svg', alt: 'Form Health' },
  { src: '/images/logos/the-lower-db.svg', alt: 'The lower dB' },
]

export function RecordLogoBand() {
  return (
    <div className="logo-band-wrap">
      <p className="logo-band-cap">
        <SectionIcon kind="checks" />
        Where the record was earned
      </p>
      <ul className="logo-band">
        {RECORD_LOGOS.map((l) => (
          <li key={l.src}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static plates; next/image adds no value over sized SVGs */}
            <img src={l.src} alt={`${l.alt} logo`} width={240} height={64} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </div>
  )
}
