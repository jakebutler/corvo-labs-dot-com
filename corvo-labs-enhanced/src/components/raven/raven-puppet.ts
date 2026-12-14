/**
 * Raven puppet: the behaviour layer on top of the rig.
 *
 * Birds do not glide between poses. They hold still, then snap. So the eyes
 * track smoothly while the head follows in quick discrete jumps, with a blink
 * on some of them, an occasional head-cock, and a tail that lags behind.
 */

import { RAVEN_PAD, RavenRenderer, restFrame, type RavenFrame, type RavenRig } from './raven-rig'

export type RavenMood = 'neutral' | 'curious' | 'focused' | 'sleepy'

export interface RavenPuppetOptions {
  /** watch the pointer */
  follow?: boolean
  /** the canvas is mirrored with CSS, so mirror pointer input too */
  flip?: boolean
  /** redraw at this rate for a stop-motion feel, e.g. 12. Omit for every frame. */
  fps?: number
  mood?: RavenMood
  /**
   * Hold the gaze on a fixed direction instead of the pointer: a vector in screen
   * space (x right, y down), length 0..1. The head turns to follow, more than it
   * does for the pointer, because a held look has to read from across the page.
   */
  gaze?: { x: number; y: number } | null
  /** Sit still: no wandering glances and no head-cocks, just breathing and the odd blink. */
  calm?: boolean
}

/** Values a caller can pin for a still frame (used by the lab page and for posed stills). */
export interface RavenManualPose {
  /** gaze, -1..1 each */
  lookX?: number
  lookY?: number
  /** head-cock, -1..1 */
  tilt?: number
  /** 0 open, 1 closed */
  blink?: number
  /** degrees */
  lean?: number
  tail?: number
  puff?: number
  time?: number
}

const DEG = Math.PI / 180

const MOODS: Record<RavenMood, { lid: number; tilt: number; cockEvery: number }> = {
  neutral: { lid: 0, tilt: 0, cockEvery: 1 },
  curious: { lid: 0, tilt: -0.08, cockEvery: 0.45 },
  focused: { lid: 0.2, tilt: 0.3, cockEvery: 2.5 },
  sleepy: { lid: 0.48, tilt: 0.06, cockEvery: 3 },
}

class Spring {
  x = 0
  v = 0
  constructor(
    private freq: number,
    private damping: number,
  ) {}
  step(target: number, dt: number): number {
    // split long frames so a stiff spring stays stable after a hitch
    const steps = Math.max(1, Math.ceil(dt / 0.012))
    const h = dt / steps
    for (let i = 0; i < steps; i++) {
      const a = this.freq * this.freq * (target - this.x) - 2 * this.damping * this.freq * this.v
      this.v += a * h
      this.x += this.v * h
    }
    return this.x
  }
  set(x: number): void {
    this.x = x
    this.v = 0
  }
}

// one pointer listener and one animation loop, shared by every raven on the page
const pointer = { x: 0, y: 0, at: -1e9, bound: false }
const live = new Set<RavenPuppet>()
let rafId = 0
let lastTick = 0

function onPointer(e: PointerEvent): void {
  pointer.x = e.clientX
  pointer.y = e.clientY
  pointer.at = performance.now()
}

function loop(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - lastTick) / 1000))
  lastTick = now
  live.forEach((p) => p.tick(dt, now))
  rafId = live.size ? requestAnimationFrame(loop) : 0
}

export class RavenPuppet {
  private renderer: RavenRenderer
  private rig: RavenRig
  private canvas: HTMLCanvasElement
  private frame: RavenFrame
  private opts: RavenPuppetOptions
  private rand: () => number

  private t = 0
  private phase: number
  private lastDrawn = -1

  private look = { x: 0, y: 0 } // where the eyes want to be
  private headGoal = { x: 0, y: 0 } // where the head last snapped to
  private headX = new Spring(21, 0.68)
  private headY = new Spring(21, 0.68)
  private tilt = new Spring(24, 0.62)
  private body = new Spring(7, 0.5)
  private tail = new Spring(9.5, 0.28)
  private pupilX = new Spring(34, 0.9)
  private pupilY = new Spring(34, 0.9)
  private attention = new Spring(7, 1)

  private tiltGoal = 0
  private nextSaccade = 0
  private nextWander = 0.6
  private nextCock = 3
  private cockUntil = 0
  private wasNear = false
  private nextBlink = 1.5
  private blinkT = -1
  private blinkAgain = false
  private ruffleT = -1
  private hopT = -1

  constructor(canvas: HTMLCanvasElement, rig: RavenRig, image: TexImageSource, opts: RavenPuppetOptions = {}) {
    this.canvas = canvas
    this.rig = rig
    this.opts = opts
    this.renderer = new RavenRenderer(canvas, rig, image)
    this.frame = restFrame(rig)
    let seed = (Math.random() * 2 ** 32) >>> 0
    this.rand = () => {
      seed = (seed + 0x6d2b79f5) >>> 0
      let r = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296
    }
    this.phase = this.rand() * 10
    this.nextBlink = 1 + this.rand() * 3
    this.nextCock = 2 + this.rand() * 5
  }

  setOptions(opts: RavenPuppetOptions): void {
    this.opts = { ...this.opts, ...opts }
  }

  resize(width: number, height: number): void {
    this.renderer.resize(width, height)
    this.lastDrawn = -1
  }

  /** Draw the last frame again as it was, e.g. after a resize cleared the canvas. Runs no behaviour. */
  redraw(): void {
    this.renderer.draw(this.frame)
  }

  start(): void {
    if (live.has(this)) return
    live.add(this)
    if (!pointer.bound) {
      window.addEventListener('pointermove', onPointer, { passive: true })
      window.addEventListener('pointerdown', onPointer, { passive: true })
      pointer.bound = true
    }
    if (!rafId) {
      lastTick = performance.now()
      rafId = requestAnimationFrame(loop)
    }
  }

  stop(): void {
    live.delete(this)
  }

  dispose(): void {
    this.stop()
    this.renderer.dispose()
  }

  blink(): void {
    if (this.blinkT < 0) this.blinkT = 0
  }

  /** Shake the feathers out. */
  ruffle(): void {
    this.ruffleT = 0
    this.blink()
  }

  /** A small hop, on poses that stand free. Falls back to a ruffle elsewhere. */
  hop(): void {
    if (!this.rig.hop) return this.ruffle()
    if (this.hopT < 0) this.hopT = 0
  }

  /** Draw one still frame from pinned values, without running the behaviours. */
  renderStill(m: RavenManualPose = {}): void {
    this.t = m.time ?? 0
    this.headX.set(m.lookX ?? 0)
    this.headY.set(m.lookY ?? 0)
    this.pupilX.set(m.lookX ?? 0)
    this.pupilY.set(m.lookY ?? 0)
    this.tilt.set(m.tilt ?? 0)
    this.body.set((m.lean ?? 0) * DEG)
    this.tail.set((m.tail ?? 0) * DEG)
    this.attention.set(m.lookX !== undefined || m.lookY !== undefined ? 1 : 0)
    this.compose(m.blink ?? 0, m.puff ?? 0, 0, 0, 0)
    this.renderer.draw(this.frame)
  }

  tick(dt: number, now: number): void {
    const { rig, opts } = this
    this.t += dt
    const t = this.t
    const mood = MOODS[opts.mood ?? 'neutral']

    // where is the pointer, relative to the head?
    let attending = false
    let near = false
    let gx = 0
    let gy = 0
    const held = opts.gaze
    if (held) {
      gx = held.x * (opts.flip ? -1 : 1)
      gy = held.y
      attending = true
    } else if (opts.follow !== false && now - pointer.at < 4000) {
      const rect = this.canvas.getBoundingClientRect()
      if (rect.width > 0) {
        const scale = rect.width / (rig.w * (1 + 2 * RAVEN_PAD))
        const fx = (rig.w * RAVEN_PAD + rig.face[0]) * scale
        const hx = opts.flip ? rect.right - fx : rect.left + fx
        const hy = rect.top + (rig.h * RAVEN_PAD + rig.face[1]) * scale
        const dx = pointer.x - hx
        const dy = pointer.y - hy
        const dist = Math.hypot(dx, dy)
        if (dist < 1200) {
          const k = Math.min(1, dist / 240) / (dist || 1)
          gx = dx * k * (opts.flip ? -1 : 1)
          gy = dy * k
          attending = true
          near = dist < rect.width * 0.42
        }
      }
    }

    if (attending) {
      this.look.x = gx
      this.look.y = gy
    } else if (opts.calm) {
      this.look.x = 0
      this.look.y = 0
    } else if (t > this.nextWander) {
      if (rig.gaze === 'read') {
        // scan a line, drop to the next, repeat
        const line = Math.floor(t / 2.2) % 3
        this.look.x = this.look.x > 0.5 ? -0.2 : this.look.x + 0.3
        this.look.y = 0.45 + line * 0.15
        this.nextWander = t + 0.45 + this.rand() * 0.3
      } else {
        const home = this.rand() < 0.35
        this.look.x = home ? 0 : (this.rand() * 2 - 1) * 0.75
        this.look.y = home ? 0 : (this.rand() * 2 - 1) * 0.45
        this.nextWander = t + 1.4 + this.rand() * 3.2
      }
    }

    // the head catches up with the eyes in snaps
    const off = Math.hypot(this.look.x - this.headGoal.x, this.look.y - this.headGoal.y)
    if (off > 0.2 && t > this.nextSaccade) {
      this.headGoal.x = this.look.x
      this.headGoal.y = this.look.y
      this.nextSaccade = t + 0.14 + this.rand() * 0.3
      if (this.rand() < 0.28) this.blink()
    }

    // head-cock: on a timer, and once whenever the pointer comes close (not when calm)
    if (near && !this.wasNear && !opts.calm) {
      this.tiltGoal = (this.rand() < 0.5 ? -1 : 1) * (0.7 + this.rand() * 0.3)
      this.cockUntil = t + 1.2 + this.rand()
    }
    this.wasNear = near
    if (t > this.nextCock && !opts.calm) {
      this.tiltGoal = (this.rand() < 0.5 ? -1 : 1) * (0.5 + this.rand() * 0.5)
      this.cockUntil = t + 0.7 + this.rand() * 1.6
      this.nextCock = t + (3.5 + this.rand() * 6) * mood.cockEvery
    }
    if (t > this.cockUntil) this.tiltGoal = 0

    // blink
    if (t > this.nextBlink) {
      this.blink()
      this.blinkAgain = !opts.calm && this.rand() < 0.18
      this.nextBlink = t + (opts.calm ? 3.6 + this.rand() * 5.4 : 2.2 + this.rand() * 4.2)
    }
    let blink = 0
    if (this.blinkT >= 0) {
      this.blinkT += dt
      const b = this.blinkT
      blink = b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : b < 0.23 ? 1 - (b - 0.11) / 0.12 : 0
      if (b >= 0.23) {
        this.blinkT = this.blinkAgain ? 0 : -1
        this.blinkAgain = false
      }
    }

    // ruffle: a fast decaying shake with a puff of the chest
    let shake = 0
    let puff = 0
    if (this.ruffleT >= 0) {
      this.ruffleT += dt
      const decay = Math.exp(-this.ruffleT * 4.2)
      shake = Math.sin(this.ruffleT * 44) * decay
      puff = decay * Math.min(1, this.ruffleT * 9)
      if (this.ruffleT > 1.3) this.ruffleT = -1
    }

    // hop: crouch, leave the ground, land
    let lift = 0
    let squash = 0
    if (this.hopT >= 0) {
      this.hopT += dt
      const h = this.hopT
      if (h < 0.11) squash = 0.1 * Math.sin((h / 0.11) * Math.PI * 0.5)
      else if (h < 0.4) {
        const u = (h - 0.11) / 0.29
        lift = rig.h * 0.075 * Math.sin(u * Math.PI)
        squash = 0.1 * (1 - Math.min(1, u * 4)) - 0.05 * Math.sin(u * Math.PI)
      } else if (h < 0.58) {
        const u = (h - 0.4) / 0.18
        squash = 0.09 * Math.sin(u * Math.PI)
      } else this.hopT = -1
    }

    this.attention.step(attending ? 1 : 0, dt)
    this.pupilX.step(this.look.x, dt)
    this.pupilY.step(this.look.y, dt)
    this.headX.step(this.headGoal.x, dt)
    this.headY.step(this.headGoal.y, dt)
    this.tilt.step(this.tiltGoal, dt)
    const lean = (rig.amp?.lean ?? 1) * this.headX.x * 1.5 * DEG
    this.body.step(lean, dt)
    // the tail trails whatever the body and head just did
    this.tail.step(-this.body.x * 2.2 - this.headX.v * 0.012 + lift * 0.004, dt)

    if (opts.fps) {
      const step = Math.floor(t * opts.fps)
      if (step === this.lastDrawn) return
      this.lastDrawn = step
    }
    this.compose(blink, puff, shake, lift, squash)
    this.renderer.draw(this.frame)
  }

  private compose(blink: number, puff: number, shake: number, lift: number, squash: number): void {
    const { rig, frame: f } = this
    const t = this.t
    const look = rig.amp?.look ?? 1
    const fr = rig.face[2]
    const turn = this.opts.gaze ? 2.1 : 1
    const hx = this.headX.x * look
    const hy = this.headY.x * look * turn

    if (rig.facing !== 0) {
      // side on: looking up and down is a rotation in the picture plane
      f.headRot = (hy * 8.5 * rig.facing + this.tilt.x * 7.5 * look) * DEG
      f.faceX = hx * fr * 0.07
      f.faceY = hy * fr * 0.03 + Math.abs(this.tilt.x) * fr * 0.02
    } else {
      f.headRot = (this.tilt.x * 9 * look + hx * 2.5) * DEG
      f.faceX = hx * fr * 0.11
      f.faceY = hy * fr * 0.08
    }
    f.headRot += shake * 4 * DEG

    f.breath = Math.sin((t * Math.PI * 2) / 3.4 + this.phase)
    f.puff = puff
    f.bodyRot = this.body.x + shake * 2 * DEG
    f.tailRot = this.tail.x + Math.sin(t * 0.9 + this.phase) * 1.1 * DEG + shake * 6 * DEG
    f.lift = lift
    f.squash = squash
    const mood = MOODS[this.opts.mood ?? 'neutral']
    f.lid = mood.lid
    f.lidTilt = mood.tilt
    f.blink = blink
    f.pupilX = this.pupilX.x
    f.pupilY = this.pupilY.x
    f.attention = Math.min(1, Math.max(0, this.attention.x))

    const parts = rig.parts
    if (parts) {
      for (let i = 0; i < parts.length; i++) {
        const m = parts[i].motion
        const out = f.parts[i]
        const period = m.period ?? 4
        const a = (t / period) * Math.PI * 2 + (m.phase ?? 0)
        out.rot = 0
        out.dx = 0
        out.dy = 0
        if (m.type === 'sway') {
          out.rot = (m.deg ?? 2) * DEG * (Math.sin(a) * 0.7 + Math.sin(a * 2.7 + 1) * 0.3)
        } else if (m.type === 'bob') {
          out.dy = (m.dy ?? 4) * Math.sin(a)
          out.dx = (m.dx ?? 0) * Math.sin(a)
        } else if (m.type === 'tap') {
          // two quick taps at the start of each cycle, then rest
          const u = (t / period + (m.phase ?? 0)) % 1
          const tap = u < 0.12 ? Math.sin((u / 0.06) * Math.PI) : 0
          out.rot = (m.deg ?? 4) * DEG * Math.abs(tap)
        } else if (m.type === 'strain') {
          // heave up, hold with a tremble, let down
          const u = (t / period + (m.phase ?? 0)) % 1
          const up = u < 0.25 ? u / 0.25 : u < 0.6 ? 1 : u < 0.75 ? 1 - (u - 0.6) / 0.15 : 0
          const eased = up * up * (3 - 2 * up)
          out.dy = -(m.dy ?? 6) * eased + Math.sin(t * 58) * 0.7 * eased
        }
      }
    }
  }
}
