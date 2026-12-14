'use client'

import { useId, useState } from 'react'
import { Raven, RAVEN_POSES, RAVEN_RIGS, type RavenMood, type RavenPose } from '@/components/raven'

const MOODS: RavenMood[] = ['neutral', 'curious', 'focused', 'sleepy']

const SURFACES = [
  { id: 'paper', label: 'Paper' },
  { id: 'card', label: 'Card' },
  { id: 'coral', label: 'Coral' },
  { id: 'ink', label: 'Ink' },
] as const

type SurfaceId = (typeof SURFACES)[number]['id']

function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="rl-group" role="group" aria-label={label}>
      <span className="rl-label" aria-hidden="true">
        {label}
      </span>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="rl-chip"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  const id = useId()
  return (
    <div className="rl-toggle">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>{label}</label>
    </div>
  )
}

function widthFor(pose: RavenPose) {
  const r = RAVEN_RIGS[pose].w / RAVEN_RIGS[pose].h
  return r > 1.45 ? '92%' : r > 1 ? '74%' : '52%'
}

export function RavenLab() {
  const [mood, setMood] = useState<RavenMood>('neutral')
  const [surface, setSurface] = useState<SurfaceId>('paper')
  const [follow, setFollow] = useState(true)
  const [stopMotion, setStopMotion] = useState(false)
  const [flip, setFlip] = useState(false)

  return (
    <div className="rl">
      <div className="rl-controls">
        <Choice
          label="Mood"
          options={MOODS.map((m) => ({ id: m, label: m }))}
          value={mood}
          onChange={(v) => setMood(v as RavenMood)}
        />
        <Choice label="Surface" options={SURFACES} value={surface} onChange={(v) => setSurface(v as SurfaceId)} />
        <div className="rl-group">
          <Toggle label="Follow pointer" checked={follow} onChange={setFollow} />
          <Toggle label="Stop motion (12 fps)" checked={stopMotion} onChange={setStopMotion} />
          <Toggle label="Face left" checked={flip} onChange={setFlip} />
        </div>
      </div>

      <ul className="rl-grid">
        {RAVEN_POSES.map((pose) => (
          <li key={pose} className="rl-cell">
            <div className="rl-stage" data-surface={surface}>
              <Raven
                pose={pose}
                mood={mood}
                follow={follow}
                flip={flip}
                fps={stopMotion ? 12 : undefined}
                width={widthFor(pose)}
                sizes="(max-width: 700px) 60vw, 300px"
                alt={`Raven, ${pose.replace(/-/g, ' ')} pose`}
              />
            </div>
            <div className="rl-cap">
              <span className="rl-name">{pose.replace(/-/g, ' ')}</span>
              <code>{`<Raven pose="${pose}" />`}</code>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
