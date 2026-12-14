'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties } from 'react'
import { RavenPuppet, type RavenManualPose, type RavenMood } from './raven-puppet'
import { RAVEN_PAD, type RavenRig } from './raven-rig'
import rigsJson from './rigs.json'

export const RAVEN_RIGS = rigsJson as unknown as Record<RavenPose, RavenRig>

export type RavenPose =
  | 'bust-front'
  | 'bust-profile'
  | 'bust-three-quarter'
  | 'front'
  | 'profile'
  | 'three-quarter'
  | 'tree'
  | 'hike'
  | 'gym'
  | 'desk'
  | 'cool'
  | 'teach'

export const RAVEN_POSES = Object.keys(rigsJson) as RavenPose[]

export interface RavenHandle {
  hop(): void
  ruffle(): void
  blink(): void
}

export interface RavenProps {
  pose?: RavenPose
  /** CSS width. Height follows the artwork's aspect ratio. */
  width?: number | string
  /** Mirror the raven so it faces left. */
  flip?: boolean
  /** Watch the pointer. Default true. */
  follow?: boolean
  /** Click or tap to hop (or ruffle, on poses that cannot hop). Default true. */
  interactive?: boolean
  mood?: RavenMood
  /** Hold the gaze on a direction in screen space (x right, y down, length 0..1) instead of the pointer. */
  gaze?: { x: number; y: number } | null
  /** Sit still: breathing and the odd blink only. */
  calm?: boolean
  /** The `sizes` hint for the image, e.g. "300px". Without it the small texture is used. */
  sizes?: string
  /** Redraw at this rate for a stop-motion feel, e.g. 12. */
  fps?: number
  /** Pin a still pose instead of animating. */
  still?: RavenManualPose
  /** Alt text. Pass an empty string when the raven is decoration. */
  alt?: string
  /** Load the image eagerly, for a raven above the fold. */
  priority?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * The Corvo raven, animated. Renders the cut-out as a plain image first, then
 * swaps to a live WebGL puppet once it is on screen. Stays a still image when
 * the visitor prefers reduced motion or WebGL is unavailable.
 */
export const Raven = forwardRef<RavenHandle, RavenProps>(function Raven(
  {
    pose = 'three-quarter',
    width,
    flip = false,
    follow = true,
    interactive = true,
    mood = 'neutral',
    gaze,
    calm = false,
    sizes,
    fps,
    still,
    alt = 'Corvo Labs raven',
    priority = false,
    className,
    style,
  },
  ref,
) {
  const rig = RAVEN_RIGS[pose]
  const wrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const puppetRef = useRef<RavenPuppet | null>(null)
  const stillRef = useRef(still)
  stillRef.current = still
  const [alive, setAlive] = useState(false)

  useImperativeHandle(ref, () => ({
    hop: () => puppetRef.current?.hop(),
    ruffle: () => puppetRef.current?.ruffle(),
    blink: () => puppetRef.current?.blink(),
  }))

  useEffect(() => {
    const wrap = wrapRef.current
    const img = imgRef.current
    const canvas = canvasRef.current
    if (!wrap || !img || !canvas) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced && !stillRef.current) return

    let puppet: RavenPuppet | null = null
    let cancelled = false
    let visible = false

    const size = () => {
      if (!puppet) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = wrap.clientWidth * (1 + 2 * RAVEN_PAD)
      puppet.resize(w * dpr, ((w * rig.h) / rig.w) * dpr)
      if (stillRef.current) puppet.renderStill(stillRef.current)
    }
    const run = () => {
      if (!puppet || stillRef.current) return
      if (visible && !document.hidden) puppet.start()
      else puppet.stop()
    }
    const boot = () => {
      if (cancelled || puppet) return
      try {
        puppet = new RavenPuppet(canvas, rig, img, { follow, flip, fps, mood, gaze, calm })
      } catch {
        return // no WebGL: the image stays
      }
      puppetRef.current = puppet
      size()
      if (!stillRef.current) puppet.tick(0, performance.now())
      setAlive(true)
      run()
    }
    const onLost = (e: Event) => {
      e.preventDefault()
      puppet?.stop()
      setAlive(false)
    }

    if (img.complete && img.naturalWidth > 0) boot()
    else img.addEventListener('load', boot, { once: true })

    const resize = new ResizeObserver(size)
    resize.observe(wrap)
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        run()
      },
      { rootMargin: '120px' },
    )
    seen.observe(wrap)
    document.addEventListener('visibilitychange', run)
    canvas.addEventListener('webglcontextlost', onLost)

    return () => {
      cancelled = true
      img.removeEventListener('load', boot)
      resize.disconnect()
      seen.disconnect()
      document.removeEventListener('visibilitychange', run)
      canvas.removeEventListener('webglcontextlost', onLost)
      puppet?.dispose()
      puppetRef.current = null
      setAlive(false)
    }
    // options are pushed to the live puppet below; only a new pose needs a rebuild
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pose])

  useEffect(() => {
    puppetRef.current?.setOptions({ follow, flip, fps, mood, gaze, calm })
  }, [follow, flip, fps, mood, gaze, calm, alive])

  useEffect(() => {
    const puppet = puppetRef.current
    if (!puppet || !alive) return
    if (still) {
      puppet.stop()
      puppet.renderStill(still)
    } else {
      puppet.start()
    }
  }, [still, alive])

  const pad = `${RAVEN_PAD * 100}%`
  const span = `${(1 + 2 * RAVEN_PAD) * 100}%`

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        position: 'relative',
        userSelect: 'none',
        cursor: interactive ? 'pointer' : undefined,
        width,
        aspectRatio: `${rig.w} / ${rig.h}`,
        transform: flip ? 'scaleX(-1)' : undefined,
        ...style,
      }}
      onClick={interactive ? () => puppetRef.current?.hop() : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the element doubles as the WebGL texture source */}
      <img
        ref={imgRef}
        src={`/raven/${pose}.webp`}
        srcSet={sizes ? `/raven/${pose}.webp ${rig.w}w, /raven/${pose}@2x.webp ${rig.w * 2}w` : undefined}
        sizes={sizes}
        alt={alt}
        width={rig.w}
        height={rig.h}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: alive ? 0 : 1 }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: `-${pad}`,
          top: `-${pad}`,
          width: span,
          height: span,
          maxWidth: 'none',
          pointerEvents: 'none',
          opacity: alive ? 1 : 0,
        }}
      />
    </div>
  )
})
