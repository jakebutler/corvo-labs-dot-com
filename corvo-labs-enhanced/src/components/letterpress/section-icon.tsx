import { cn } from '@/lib/utils'

/**
 * Hand-drawn section icons for the Letterpress eyebrows, matching the
 * charcoal illustration language: wobbly paths, round caps, one consistent
 * stroke weight (set in letterpress.css as .eyebrow .sic). Decorative only
 * — every icon is aria-hidden and the eyebrow text carries the meaning.
 * Reused across the five commercial templates so the same icon always
 * means the same thing (ray = a next step, magnify = evidence, ...).
 */

export type SectionIconKind =
  | 'magnify' // evidence, proof, the record
  | 'ray' // a next step, best starting point
  | 'feather' // Jake, personal judgment
  | 'hammer' // built work
  | 'news' // field notes, writing
  | 'envelope' // contact
  | 'checks' // method, checklists

const PATHS: Record<SectionIconKind, React.ReactNode> = {
  magnify: (
    <>
      <path d="M 10.4 4.8 C 13.5 4.3 16.3 6.4 16.7 9.4 C 17.1 12.5 14.7 15.3 11.5 15.7 C 8.4 16.0 5.6 13.8 5.2 10.7 C 4.9 7.8 7.3 5.2 10.4 4.8 Z" />
      <path d="M 15.5 14.9 C 16.9 16.4 18.2 18.0 19.3 19.5" />
      <path d="M 8.1 9.1 C 8.4 7.9 9.4 7.0 10.6 6.7" opacity="0.55" />
    </>
  ),
  ray: (
    <>
      <path d="M 4.6 12.0 C 4.6 11.4 5.2 11.0 5.8 11.2 C 6.3 11.4 6.4 12.1 5.9 12.4 C 5.5 12.6 4.7 12.5 4.6 12.0 Z" className="sic-fill" />
      <path d="M 8.6 12.1 C 11.3 12.0 14.1 12.0 16.8 12.1" />
      <path d="M 14.4 9.5 C 15.3 10.3 16.1 11.2 17.0 12.1 C 16.1 12.9 15.3 13.8 14.5 14.6" />
    </>
  ),
  feather: (
    <>
      <path d="M 18.7 5.1 C 15.6 8.6 12.0 13.4 8.2 18.8" />
      <path d="M 18.7 5.1 C 15.1 6.5 11.0 9.9 9.3 14.4 C 8.8 15.9 8.4 17.4 8.2 18.8 C 9.7 18.2 11.6 17.2 13.3 15.6 C 16.0 13.0 17.9 8.6 18.7 5.1 Z" />
      <path d="M 5.4 18.9 C 6.3 18.7 7.3 18.7 8.2 18.8" />
    </>
  ),
  hammer: (
    <>
      <path d="M 4.8 9.2 C 5.9 6.8 8.0 5.0 10.6 4.4 L 13.2 6.9 C 12.6 9.5 10.8 11.5 8.4 12.5 L 6.0 10.1 C 5.5 9.8 5.0 9.5 4.8 9.2 Z" />
      <path d="M 10.2 10.7 C 12.7 13.6 15.1 16.6 17.5 19.6" />
    </>
  ),
  news: (
    <>
      <path d="M 4.7 6.3 C 9.0 5.9 13.5 5.9 17.8 6.3 C 18.3 10.3 18.3 14.4 17.8 18.4 C 13.5 18.8 9.0 18.8 4.7 18.4 C 4.3 14.4 4.3 10.3 4.7 6.3 Z" />
      <path d="M 9.4 6.2 C 9.6 10.3 9.6 14.4 9.4 18.5" />
      <path d="M 12.1 9.3 C 13.3 9.2 14.5 9.2 15.7 9.3" />
      <path d="M 12.1 12.2 C 13.3 12.1 14.5 12.1 15.7 12.2" />
      <path d="M 12.1 15.2 C 13.3 15.1 14.5 15.1 15.7 15.2" />
      <path d="M 6.2 9.3 C 7.3 9.2 8.3 9.2 9.2 9.3" opacity="0.7" />
    </>
  ),
  envelope: (
    <>
      <path d="M 4.6 7.2 C 9.4 6.7 14.6 6.7 19.4 7.2 C 19.9 10.3 19.9 13.7 19.4 16.8 C 14.5 17.4 9.4 17.4 4.6 16.8 C 4.1 13.7 4.1 10.3 4.6 7.2 Z" />
      <path d="M 5.3 7.9 C 7.9 10.0 10.6 11.9 12.0 12.7 C 13.4 11.9 16.1 10.0 18.7 7.9" />
    </>
  ),
  checks: (
    <>
      <path d="M 4.9 7.7 C 5.6 8.3 6.2 9.0 6.7 9.7 C 7.7 8.4 8.8 7.1 9.9 6.0" />
      <path d="M 13.1 7.9 C 15.1 7.8 17.1 7.8 19.0 7.9" />
      <path d="M 4.9 12.7 C 5.6 13.3 6.2 14.0 6.7 14.7 C 7.7 13.4 8.8 12.1 9.9 11.0" />
      <path d="M 13.1 12.9 C 15.1 12.8 17.1 12.8 19.0 12.9" />
      <path d="M 4.9 17.7 C 5.6 18.3 6.2 19.0 6.7 19.7 C 7.7 18.4 8.8 17.1 9.9 16.0" />
      <path d="M 13.1 17.9 C 15.1 17.8 17.1 17.8 19.0 17.9" />
    </>
  ),
}

export function SectionIcon({ kind, className }: { kind: SectionIconKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn('sic', className)}
    >
      {PATHS[kind]}
    </svg>
  )
}
