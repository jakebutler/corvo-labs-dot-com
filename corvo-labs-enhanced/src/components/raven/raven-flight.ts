/**
 * Raven flight: where the bird is, and how it holds itself, at each moment of
 * its arrival on the homepage.
 *
 * Pure maths, no DOM. `planFlight` turns the page layout into a timed path that
 * ends on the card, a short way from the perch; `flightPose` reads one moment
 * of it as a pose for the cut-out: which drawing of the wings to show, how the
 * body is pitched, which way it faces, and, once it is down, the two hops that
 * carry it to its resting place. The last pose is exactly the standing artwork,
 * so the animated raven can take over without a visible swap.
 */

import sheet from './wings.json'

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface FlightLayout {
  /** viewport width, the right-hand limit for the climb */
  viewportWidth: number
  /** the raven's resting box */
  home: Box
  /** the card it lands on */
  panel: Box
  /** the hero copy, when it sits beside the card. Omit when the layout is stacked. */
  text?: Box | null
}

export interface FlightPlan {
  /** the path of the raven's box as an offset from its resting place, sampled every `dt` seconds */
  xs: number[]
  ys: number[]
  dt: number
  /** the raven's width in px: hop heights and the wingbeat bob are sized from it */
  size: number
  /** wings are held still between these times (the dive) */
  glideFrom: number
  glideTo: number
  /** inside the glide, the wings are swept back along the body for the fastest part of the dive */
  tuckFrom: number
  tuckTo: number
  /** the middle of the turn, when the bird faces the viewer */
  turnAt: number
  /** touchdown */
  landAt: number
  /** how far from the perch it touches down, px. It hops the rest. */
  hop: number
  /** standing on the perch, everything at rest */
  end: number
}

export interface FlightPose {
  /** offset of the box from its resting place, px. Hops move x; `lift` is their height. */
  x: number
  y: number
  scale: number
  /** how far the body is off the ground in a hop, px. The shadow stays behind. */
  lift: number
  /** vertical squash about the feet: below 1 crouching or landing, above 1 stretching */
  squash: number
  /** which drawing is showing: the three-quarter cut-out, or the bird head-on mid-turn */
  view: 'side' | 'front'
  /** side view: 1 faces the way the artwork was drawn, -1 mirrored. Narrows as it turns away. */
  turn: number
  /** head-on view: which frame, how wide (it narrows as it comes round) and its bank in degrees */
  frontFrame: number
  frontScale: number
  bank: number
  /** whole-body rotation, degrees, clockwise in the artwork's own frame */
  pitch: number
  /** frame of the wing sheet for the near and far wing, or -1 for the folded cut-out wing */
  wingFrame: number
  farFrame: number
  /** the folded cut-out wing: rotation about the shoulder in degrees, and its scale */
  wing: number
  wingScale: number
  /** leg rotation about the hip, degrees. 0 is standing. */
  legs: number
  legsOpacity: number
  shadow: number
  shadowScale: number
  done: boolean
}

/** The artwork stands with its body tilted up; this much rotation levels it for flight. */
const LEVEL = 20
/** The wing sheet is played at this rate: eight drawings to a beat, three beats a second. */
export const WING_FPS = 24
const BEAT = sheet.beat
const frame = (name: string) => sheet.frames.indexOf(name)
const GLIDE = frame('glide')
const FLARE = frame('flare')
const BRAKE = frame('brake')
const HALF = frame('half')
/** Braking on the way in: wings thrown forward, swept back, forward again. */
const BRAKING = [FLARE, FLARE, BRAKE, 1, 1, BRAKE]
/** Seconds the whole turn takes, and the share of it spent head-on. */
const TURN_TIME = 0.62
const HEAD_ON = [0.34, 0.68]
/**
 * How fast the raven flies at each point of its path, in raven-widths a second. Between two
 * points the speed changes at a steady rate, the way gravity changes it: flapping in, it speeds
 * up through the dive with its wings tucked, the climb bleeds that speed off into a near stall at
 * the turn, and it brakes onto the perch.
 */
const SPEEDS = {
  enter: 2.9,
  dive: 3,
  steep: 4.4,
  floor: 5.7,
  bottom: 5.4,
  pull: 4.1,
  climb: 2.5,
  turn: 1.25,
  top: 1,
  approach: 0.7,
  touch: 0.22,
}
/** The flight is kept between these lengths, seconds: [shortest, longest], wide layout then stacked. */
const LENGTH = { wide: [2.3, 3.6], stacked: [1.4, 2.6] }

/**
 * After touchdown, times from landing: the wings fold, then two hops, the
 * second smaller. `at` is take-off, `air` the time off the ground, `to` the
 * share of the distance still left when it comes down, `height` in raven-widths.
 */
const FOLD_TIME = 0.3
const HOPS = [
  { at: 0.5, air: 0.24, from: 1, to: 0.4, height: 0.13, flick: 17 },
  { at: 0.95, air: 0.19, from: 0.4, to: 0, height: 0.08, flick: 10 },
]
const SETTLE = HOPS[1].at + HOPS[1].air
const AFTER_LANDING = SETTLE + 0.36

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (a: number, b: number, v: number) => {
  const u = clamp01((v - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** 0 before `a`, 1 at `peak`, 0 again after `b`. */
const bump = (v: number, a: number, peak: number, b: number) => smooth(a, peak, v) * (1 - smooth(peak, b, v))

type Point = { x: number; y: number; speed: number; mark?: 'dive' | 'bottom' | 'turn' }

/** One span of a centripetal Catmull-Rom curve, which passes through its points without overshooting. */
function span(p0: Point, p1: Point, p2: Point, p3: Point, u: number): { x: number; y: number } {
  const knot = (a: Point, b: Point) => Math.max(1e-3, Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)))
  const t1 = knot(p0, p1)
  const t2 = t1 + knot(p1, p2)
  const t3 = t2 + knot(p2, p3)
  const t = mix(t1, t2, u)
  const out = { x: 0, y: 0 }
  for (const key of ['x', 'y'] as const) {
    const a1 = (p0[key] * (t1 - t) + p1[key] * t) / t1
    const a2 = (p1[key] * (t2 - t) + p2[key] * (t - t1)) / (t2 - t1)
    const a3 = (p2[key] * (t3 - t) + p3[key] * (t - t2)) / (t3 - t2)
    const b1 = (a1 * (t2 - t) + a2 * t) / t2
    const b2 = (a2 * (t3 - t) + a3 * (t - t1)) / (t3 - t1)
    out[key] = (b1 * (t2 - t) + b2 * (t - t1)) / (t2 - t1)
  }
  return out
}

/**
 * Lay out the flight for the current page. With the copy beside the card the
 * raven enters from the left edge, glides down across the lower half of the
 * copy and the card, pulls up past the card's right side, comes round at the
 * top of the climb and drops onto the card. Stacked, it only flies the last
 * part. The curve is drawn first and timed afterwards from SPEEDS.
 */
export function planFlight(layout: FlightLayout): FlightPlan {
  const { home, panel, text, viewportWidth } = layout
  const w = home.width
  const cx = home.left + w / 2
  const cy = home.top + home.height / 2
  // touch down to the right of the perch, as far as the card and the page edge leave room
  const room = Math.min(panel.left + panel.width - w * 0.2, viewportWidth - w * 0.76) - cx
  const hop = Math.max(0, Math.min(w * 0.3, room))
  const lx = cx + hop
  const right = Math.max(lx + w * 0.16, Math.min(panel.left + panel.width + w * 0.08, viewportWidth - w * 0.64))
  const low = text ? panel.top + panel.height * 0.66 : cy + w * 0.95
  const top = cy - w * 0.1
  const reach = right - lx
  const rise = low - top

  const v = SPEEDS
  const points: Point[] = []
  if (text) {
    points.push(
      { x: -w * 0.75, y: text.top + text.height * 0.08, speed: v.enter },
      { x: text.left + text.width * 0.34, y: text.top + text.height * 0.26, speed: v.dive, mark: 'dive' },
      { x: text.left + text.width * 0.82, y: text.top + text.height * 0.5, speed: v.steep },
    )
  } else {
    // stacked, it comes in already diving
    points.push({ x: -w * 0.75, y: cy - w * 0.35, speed: v.dive, mark: 'dive' })
  }
  // the swoop under, the climb, the turn and the landing are the same in both layouts
  points.push(
    { x: panel.left + panel.width * 0.4, y: low - w * 0.04, speed: v.floor },
    { x: Math.min(panel.left + panel.width * 0.64, right - reach * 0.6), y: low, speed: v.bottom, mark: 'bottom' },
    { x: right - reach * 0.25, y: low - rise * 0.2, speed: v.pull },
    { x: right, y: low - rise * 0.52, speed: v.climb },
    { x: right - reach * 0.1, y: low - rise * 0.82, speed: v.turn, mark: 'turn' },
    { x: right - reach * 0.5, y: top, speed: v.top },
    { x: lx + Math.min(w * 0.12, reach * 0.25), y: cy - w * 0.07, speed: v.approach },
    { x: lx, y: cy, speed: v.touch },
  )

  // draw the curve as a fine polyline
  const PER_SPAN = 24
  const line: Array<{ x: number; y: number; speed: number }> = []
  const marks: Record<string, number> = {}
  const n = points.length
  const ghost = (a: Point, b: Point): Point => ({ x: 2 * a.x - b.x, y: 2 * a.y - b.y, speed: a.speed })
  for (let i = 0; i < n - 1; i++) {
    const p0 = i > 0 ? points[i - 1] : ghost(points[0], points[1])
    const p3 = i < n - 2 ? points[i + 2] : ghost(points[n - 1], points[n - 2])
    const mark = points[i].mark
    if (mark) marks[mark] = line.length
    const first = line.length
    for (let k = 0; k < PER_SPAN; k++) line.push({ ...span(p0, points[i], points[i + 1], p3, k / PER_SPAN), speed: 0 })
    line.push({ x: points[i + 1].x, y: points[i + 1].y, speed: 0 })
    // a steady change of speed along each span: the square of the speed goes linearly with distance
    const along = [0]
    for (let k = first + 1; k < line.length; k++)
      along.push(along[along.length - 1] + Math.hypot(line[k].x - line[k - 1].x, line[k].y - line[k - 1].y))
    const length = along[along.length - 1] || 1
    const a = points[i].speed ** 2
    const b = points[i + 1].speed ** 2
    for (let k = first; k < line.length; k++) line[k].speed = Math.sqrt(mix(a, b, along[k - first] / length))
    if (i < n - 2) line.pop() // the next span starts on this point
  }

  // time each piece of the line from its length and speed
  const times = [0]
  for (let i = 1; i < line.length; i++) {
    const length = Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y)
    const speed = ((line[i].speed + line[i - 1].speed) / 2) * w
    times.push(times[i - 1] + length / speed)
  }
  // keep the whole flight a comfortable length whatever the size of the page
  const total = times[times.length - 1]
  const [shortest, longest] = text ? LENGTH.wide : LENGTH.stacked
  const landAt = Math.max(shortest, Math.min(longest, total))
  const stretch = landAt / total

  // resample evenly in time
  const steps = Math.ceil(landAt * 120)
  const dt = landAt / steps
  const xs: number[] = []
  const ys: number[] = []
  let j = 0
  for (let s = 0; s <= steps; s++) {
    const t = (s * dt) / stretch
    while (j < times.length - 2 && times[j + 1] < t) j++
    const u = clamp01((t - times[j]) / (times[j + 1] - times[j] || 1))
    xs.push(mix(line[j].x, line[j + 1].x, u) - cx)
    ys.push(mix(line[j].y, line[j + 1].y, u) - cy)
  }
  xs[steps] = hop
  ys[steps] = 0

  // wings held from the top of the dive until just before the bottom, where it opens up and
  // beats again to climb; tucked through the steep, fast middle of it
  const glideFrom = times[marks.dive] * stretch
  const glideTo = times[marks.bottom] * stretch - 0.08
  const tuckFrom = mix(glideFrom, glideTo, 0.3)
  const tuckTo = glideTo - 0.16
  return {
    xs,
    ys,
    dt,
    size: w,
    glideFrom,
    glideTo,
    tuckFrom,
    tuckTo: Math.max(tuckFrom, tuckTo),
    turnAt: times[marks.turn] * stretch,
    landAt,
    hop,
    end: landAt + AFTER_LANDING,
  }
}

/** Where the flight path is at time `t`. After touchdown it stays at the landing spot. */
export function position(plan: FlightPlan, t: number): { x: number; y: number } {
  const { xs, ys, dt } = plan
  const last = xs.length - 1
  const f = Math.max(0, Math.min(last, t / dt))
  const i = Math.min(last - 1, Math.floor(f))
  const u = f - i
  return { x: mix(xs[i], xs[i + 1], u), y: mix(ys[i], ys[i + 1], u) }
}

function velocity(plan: FlightPlan, t: number): { x: number; y: number } {
  const e = 0.03
  const a = position(plan, t - e)
  const b = position(plan, t + e)
  return { x: (b.x - a.x) / (2 * e), y: (b.y - a.y) / (2 * e) }
}

const REST: FlightPose = {
  x: 0, y: 0, scale: 1, lift: 0, squash: 1, view: 'side', turn: -1, frontFrame: 0, frontScale: 1, bank: 0,
  pitch: 0, wingFrame: -1, farFrame: -1, wing: 0, wingScale: 1, legs: 0, legsOpacity: 1, shadow: 1,
  shadowScale: 1, done: true,
}

/** The pose at time `t`, in seconds from take-off. */
export function flightPose(plan: FlightPlan, t: number): FlightPose {
  const { landAt, end, size } = plan
  if (t >= end) return { ...REST }
  if (t >= landAt) return landed(plan, t - landAt)

  const p = position(plan, t)
  const v = velocity(plan, t)
  const tick = Math.floor(Math.max(0, t) * WING_FPS)

  // the turn: the side view narrows, the head-on drawing takes over, then the side view opens out mirrored
  const u = (t - plan.turnAt) / TURN_TIME + 0.5
  const headOn = u >= HEAD_ON[0] && u < HEAD_ON[1]
  const turn = u < 0.5 ? mix(1, 0.72, smooth(0, HEAD_ON[0], u)) : -mix(0.72, 1, smooth(HEAD_ON[1], 1, u))
  const across = clamp01((u - HEAD_ON[0]) / (HEAD_ON[1] - HEAD_ON[0]))

  // nose follows the path, eases to a nose-up flare before touchdown, then stands
  const speed = Math.hypot(v.x, v.y)
  const heading = (Math.atan2(v.y, Math.abs(v.x) + speed * 0.25 + 1) * 180) / Math.PI
  const flare = smooth(landAt - 0.5, landAt - 0.2, t)
  const stand = smooth(landAt - 0.12, landAt, t)
  const pitch = mix(mix(LEVEL + Math.max(-22, Math.min(30, heading)), -12, flare), 0, stand)

  // wings: the beat, held open through the dive, then braking strokes on the way in
  const time = tick / WING_FPS
  const gliding = time >= plan.glideFrom && time < plan.glideTo
  const braking = time >= landAt - 0.55
  let wingFrame = tick % BEAT
  let farFrame = (tick + BEAT - 1) % BEAT
  if (braking) {
    const k = tick - Math.floor((landAt - 0.55) * WING_FPS)
    wingFrame = BRAKING[k % BRAKING.length]
    farFrame = BRAKING[(k + BRAKING.length - 1) % BRAKING.length]
  } else if (gliding) {
    wingFrame = farFrame = time >= plan.tuckFrom && time < plan.tuckTo ? HALF : GLIDE
  }
  // the body rides the beat: lowest as the downstroke starts, highest as it ends
  const bob = gliding || braking ? 0 : Math.cos(Math.PI * 2 * ((t * WING_FPS) / BEAT - 1 / BEAT)) * size * 0.012

  const legsOut = smooth(landAt - 0.45, landAt - 0.05, t)
  return {
    x: p.x,
    y: p.y + bob,
    scale: mix(0.8, 1, smooth(0, plan.glideTo, t)),
    lift: 0,
    squash: 1,
    view: headOn ? 'front' : 'side',
    turn,
    frontFrame: across < 0.5 ? 0 : 1,
    frontScale: mix(0.78, 0.94, Math.sin(Math.PI * across)),
    bank: mix(-24, -6, across),
    pitch,
    wingFrame,
    farFrame,
    wing: 0,
    wingScale: 1,
    legs: mix(64, 0, legsOut),
    // legs appear in one frame, already trailing behind, the way a cut-out part is swapped in
    legsOpacity: t > landAt - 0.45 ? 1 : 0,
    shadow: smooth(landAt - 0.12, landAt, t),
    shadowScale: mix(0.7, 1, smooth(landAt - 0.12, landAt, t)),
    done: false,
  }
}

/**
 * On the card, `s` seconds after touchdown: the landing is absorbed, the wings
 * fold, and the raven covers the last stretch the way ravens do on the ground,
 * in two-footed hops. Each hop is a crouch, a push that stretches the body, a
 * low arc with the legs trailing and the wings flicked out for balance, and a
 * landing that squashes and rocks back.
 */
function landed(plan: FlightPlan, s: number): FlightPose {
  const { size } = plan
  let along = 1
  let lift = 0
  let high = 0
  let squash = 1 - 0.08 * bump(s, 0, 0.06, 0.24)
  let pitch = 0
  let legs = 0
  let wing = 0
  for (const h of HOPS) {
    const u = clamp01((s - h.at) / h.air)
    const arc = 4 * u * (1 - u)
    const size01 = h.height / HOPS[0].height
    if (s >= h.at) along = mix(h.from, h.to, u)
    lift += arc * h.height * size
    high += arc * size01
    const down = h.at + h.air
    squash -= 0.1 * bump(s, h.at - 0.12, h.at - 0.02, h.at + 0.04)
    squash += 0.05 * bump(s, h.at - 0.01, h.at + 0.05, h.at + h.air * 0.7)
    squash -= 0.11 * Math.sqrt(size01) * bump(s, down - 0.01, down + 0.045, down + 0.2)
    // lean into the crouch, nose down off the ground, rear up to land, rock back on landing
    pitch += 5 * bump(s, h.at - 0.12, h.at - 0.02, h.at + 0.05)
    pitch += 6 * size01 * Math.sin(Math.PI * 2 * u)
    pitch -= 3.5 * bump(s, down - 0.02, down + 0.04, down + 0.16)
    legs += 10 * Math.sin(Math.PI * u)
    wing += h.flick * Math.sin(Math.PI * u) ** 0.7
  }
  // the last landing overshoots a little, then it is still
  squash += 0.025 * bump(s, SETTLE + 0.1, SETTLE + 0.19, SETTLE + 0.34)
  pitch += 2.5 * bump(s, SETTLE + 0.08, SETTLE + 0.17, SETTLE + 0.34)

  // the wings close in a couple of drawings, then the cut-out wing eases shut
  const tick = Math.floor(s * WING_FPS)
  const folding = tick < 2
  const closing = 1 - smooth(2 / WING_FPS, FOLD_TIME, tick / WING_FPS)
  return {
    ...REST,
    x: plan.hop * along,
    lift,
    squash,
    pitch,
    wingFrame: folding ? HALF : -1,
    farFrame: folding ? HALF : -1,
    wing: wing + 26 * closing,
    wingScale: 1 + 0.12 * closing + 0.003 * wing,
    legs,
    shadow: 1 - 0.3 * high,
    shadowScale: 1 - 0.16 * high,
    done: false,
  }
}
