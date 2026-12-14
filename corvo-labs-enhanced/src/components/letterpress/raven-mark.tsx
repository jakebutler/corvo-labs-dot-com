import { cn } from '@/lib/utils'
import mark from './raven-mark.json'

/**
 * The raven as a small flat mark, for the masthead and anywhere else it sits
 * under about 64 px. Same bird as the cut-paper artwork (the three-quarter
 * pose), redrawn as four flat shapes because the paper detail does not
 * survive at that size: feather notches smoothed off, legs thickened, eye
 * enlarged. Colors come from the .raven-mark rules in letterpress.css.
 *
 * The shapes are traced from the artwork by scripts/raven/mark.py.
 */
export function RavenMark({ className }: { className?: string }) {
  return (
    <svg className={cn('raven-mark', className)} viewBox={mark.viewBox} aria-hidden="true" focusable="false">
      <path className="rm-body" d={mark.paths.body} />
      <path className="rm-wing" d={mark.paths.wing} />
      <path className="rm-beak" d={mark.paths.beak} />
      <circle className="rm-eye" cx={mark.eye.cx} cy={mark.eye.cy} r={mark.eye.r} />
      <circle className="rm-pupil" cx={mark.eye.px} cy={mark.eye.py} r={mark.eye.pr} />
    </svg>
  )
}
