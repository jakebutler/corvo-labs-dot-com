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
  /** Hold the first frame without running, for a raven that is on the page but not shown yet. */
  paused?: boolean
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
    paused = false,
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
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const syncRef = useRef<(() => void) | null>(null)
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
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

    let puppet: RavenPuppet | null = null
    let cancelled = false
    // without an observer there is nothing to say it is off screen
    let visible = typeof IntersectionObserver !== 'function'
    let lost = false
    let broken = false

    const size = () => {
      if (!puppet) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = wrap.clientWidth * (1 + 2 * RAVEN_PAD)
      puppet.resize(w * dpr, ((w * rig.h) / rig.w) * dpr)
      // a resize clears the canvas: draw the held frame again (a zero step, so nothing moves)
      if (stillRef.current) puppet.renderStill(stillRef.current)
      else puppet.tick(0, performance.now())
    }

    /** The one place that decides whether the puppet exists, shows and runs. */
    const sync = () => {
      if (cancelled) return
      const pinned = stillRef.current
      // reduced motion keeps the plain image, unless a still pose was asked for
      if (lost || broken || (motion.matches && !pinned)) {
        puppet?.stop()
        setAlive(false)
        return
      }
      if (!puppet) {
        if (!img.complete || img.naturalWidth === 0) return
        try {
          puppet = new RavenPuppet(canvas, rig, img, { follow, flip, fps, mood, gaze, calm })
        } catch {
          broken = true // no WebGL, or the texture would not upload: the image stays
          return
        }
        puppetRef.current = puppet
        size()
        if (!pinned) puppet.tick(0, performance.now())
      } else if (pinned) {
        puppet.renderStill(pinned)
      }
      setAlive(true)
      if (!pinned && !pausedRef.current && visible && !document.hidden) puppet.start()
      else puppet.stop()
    }
    const onLost = (e: Event) => {
      e.preventDefault() // ask for the context back
      lost = true
      sync()
    }
    const onRestored = () => {
      // everything the old renderer made went with the context: build a new one
      lost = false
      puppet?.stop()
      puppet = null
      puppetRef.current = null
      sync()
    }

    if (!img.complete || img.naturalWidth === 0) img.addEventListener('load', sync, { once: true })
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(size) : null
    resize?.observe(wrap)
    const seen =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting
              sync()
            },
            { rootMargin: '120px' },
          )
        : null
    seen?.observe(wrap)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener?.('change', sync)
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)
    syncRef.current = sync
    sync()

    return () => {
      cancelled = true
      syncRef.current = null
      img.removeEventListener('load', sync)
      resize?.disconnect()
      seen?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener?.('change', sync)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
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
    syncRef.current?.()
  }, [still, paused])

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
