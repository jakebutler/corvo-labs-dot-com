import { describe, expect, it } from 'bun:test'
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { flightPose, planFlight, position, type FlightLayout } from '../src/components/raven/raven-flight'
import sheet from '../src/components/raven/wings.json'
import { RavenPuppet } from '../src/components/raven/raven-puppet'
import rigs from '../src/components/raven/rigs.json'
import { restFrame, type RavenFrame, type RavenRig } from '../src/components/raven/raven-rig'

/**
 * The homepage raven: the flight maths, and the contract that the perched
 * raven is the server-rendered end state the flight only enhances.
 */

const root = process.cwd()
const read = (p: string) => readFileSync(path.join(root, p), 'utf8')

const desktop: FlightLayout = {
  viewportWidth: 1440,
  home: { left: 911, top: 110, width: 300, height: 279 },
  panel: { left: 775, top: 290, width: 585, height: 643 },
  text: { left: 80, top: 255, width: 647, height: 620 },
}
const stacked: FlightLayout = {
  viewportWidth: 390,
  home: { left: 70, top: 376, width: 240, height: 223 },
  panel: { left: 24, top: 510, width: 342, height: 800 },
  text: null,
}
const layouts = [['desktop', desktop], ['stacked', stacked]] as const

describe('raven flight plan', () => {
  for (const [name, layout] of layouts) {
    it(`${name}: starts off the left edge and touches down on the card beside the perch`, () => {
      const plan = planFlight(layout)
      const start = position(plan, 0)
      // offsets are relative to the resting place, so the box is fully left of x = 0
      expect(start.x + layout.home.left + layout.home.width).toBeLessThan(0)
      expect(position(plan, plan.landAt)).toEqual({ x: plan.hop, y: 0 })
      expect(plan.hop).toBeGreaterThanOrEqual(0)
      expect(plan.hop).toBeLessThanOrEqual(layout.home.width * 0.3)
      // its feet come down on the card, not past its edge
      const feet = layout.home.left + layout.home.width / 2 + plan.hop
      expect(feet).toBeLessThan(layout.panel.left + layout.panel.width)
      expect(plan.end).toBeGreaterThan(plan.landAt + 1)
    })

    it(`${name}: the dive, the turn and the landing come in that order`, () => {
      const plan = planFlight(layout)
      expect(plan.glideTo).toBeGreaterThan(plan.glideFrom)
      expect(plan.turnAt).toBeGreaterThan(plan.glideTo)
      expect(plan.turnAt).toBeLessThan(plan.landAt - 0.4)
    })

    it(`${name}: moves smoothly, with no jump in position or lurch in speed`, () => {
      const plan = planFlight(layout)
      const step = 1 / 60
      let before = position(plan, 0)
      let lastSpeed = -1
      for (let t = step; t <= plan.landAt; t += step) {
        const now = position(plan, t)
        const speed = Math.hypot(now.x - before.x, now.y - before.y) / step
        // never faster than six and a half raven-widths a second, and never changing speed by more than a tenth in a frame
        expect(speed).toBeLessThan(layout.home.width * 6.5)
        if (lastSpeed > 0) expect(Math.abs(speed - lastSpeed)).toBeLessThan(Math.max(lastSpeed * 0.1, 30))
        lastSpeed = speed
        before = now
      }
      // it arrives slowly
      expect(lastSpeed).toBeLessThan(layout.home.width * 0.8)
    })

    it(`${name}: flies in briskly, speeds up through the dive, bleeds it off climbing and eases onto the perch`, () => {
      const plan = planFlight(layout)
      const w = layout.home.width
      const speedAt = (t: number) => {
        const a = position(plan, t - 0.01)
        const b = position(plan, t + 0.01)
        return Math.hypot(b.x - a.x, b.y - a.y) / 0.02 / w
      }
      const bottom = plan.glideTo + 0.08
      const entry = speedAt(0.03)
      const peak = Math.max(...Array.from({ length: 40 }, (_, i) => speedAt(bottom - 0.4 + i * 0.01)))
      expect(entry).toBeGreaterThan(2.2)
      // gravity: the dive at least doubles its speed by the bottom, and the speed keeps rising until then
      expect(peak).toBeGreaterThan(entry * 1.6)
      for (let t = plan.glideFrom + 0.05; t < bottom - 0.15; t += 0.05) expect(speedAt(t + 0.05)).toBeGreaterThan(speedAt(t))
      // the climb trades that speed for height: slow through the turn
      expect(speedAt(plan.turnAt)).toBeLessThan(peak * 0.3)
      // and the last stretch only ever slows down
      for (let t = plan.landAt - 0.35; t < plan.landAt - 0.03; t += 0.02) expect(speedAt(t + 0.02)).toBeLessThanOrEqual(speedAt(t) + 0.02)
    })

    it(`${name}: stays inside the right edge of the viewport`, () => {
      const plan = planFlight(layout)
      const cx = layout.home.left + layout.home.width / 2
      for (let t = 0; t <= plan.end; t += 0.02) {
        expect(position(plan, t).x + cx).toBeLessThan(layout.viewportWidth)
      }
    })
  }

  it('flies the long way only when the copy sits beside the card', () => {
    expect(planFlight(desktop).landAt).toBeGreaterThan(planFlight(stacked).landAt + 0.5)
  })
})

describe('raven flight pose', () => {
  const plan = planFlight(desktop)
  const frames = sheet.frames.length

  it('ends as the standing artwork, mirrored to face the copy', () => {
    const rest = flightPose(plan, plan.end)
    expect(rest).toMatchObject({
      x: 0, y: 0, scale: 1, lift: 0, squash: 1, view: 'side', turn: -1, pitch: 0,
      wingFrame: -1, farFrame: -1, wing: 0, wingScale: 1, legs: 0, legsOpacity: 1, shadow: 1, shadowScale: 1, done: true,
    })
    expect(flightPose(plan, plan.end + 5).done).toBe(true)
  })

  it('arrives at rest continuously, with no jump on the last frame', () => {
    const last = flightPose(plan, plan.end - 0.005)
    expect(Math.abs(last.x)).toBeLessThan(0.5)
    expect(last.lift).toBeLessThan(0.5)
    expect(Math.abs(last.squash - 1)).toBeLessThan(0.005)
    expect(Math.abs(last.wing)).toBeLessThan(0.5)
    expect(Math.abs(last.pitch)).toBeLessThan(0.3)
    expect(last.wingScale).toBeLessThan(1.005)
    expect(last.turn).toBe(-1)
    expect(last.done).toBe(false)
  })

  it('faces its direction of travel, comes round head-on, and leaves facing the other way', () => {
    expect(flightPose(plan, 0.3)).toMatchObject({ view: 'side', turn: 1 })
    const middle = flightPose(plan, plan.turnAt)
    expect(middle.view).toBe('front')
    expect(middle.frontScale).toBeGreaterThan(0.6)
    expect(middle.frontScale).toBeLessThanOrEqual(1)
    expect(flightPose(plan, plan.landAt - 0.05)).toMatchObject({ view: 'side', turn: -1 })
    // the side view never goes edge-on: it narrows, and the head-on drawing takes over
    let views = ''
    for (let t = 0; t < plan.landAt; t += 1 / 120) {
      const pose = flightPose(plan, t)
      if (pose.view === 'side') expect(Math.abs(pose.turn)).toBeGreaterThan(0.6)
      const mark = pose.view === 'front' ? 'F' : pose.turn > 0 ? 'R' : 'L'
      if (!views.endsWith(mark)) views += mark
    }
    expect(views).toBe('RFL')
  })

  it('shows drawn wings in the air and the folded cut-out once it is down', () => {
    for (let t = 0; t < plan.landAt; t += 1 / 48) {
      const pose = flightPose(plan, t)
      expect(pose.wingFrame).toBeGreaterThanOrEqual(0)
      expect(pose.wingFrame).toBeLessThan(frames)
      expect(pose.farFrame).toBeGreaterThanOrEqual(0)
      expect(pose.farFrame).toBeLessThan(frames)
      expect(pose.lift).toBe(0)
    }
    // the wingbeat steps through the whole cycle, and the dive is a held glide
    const beat = new Set<number>()
    for (let t = plan.glideTo + 0.06; t < plan.glideTo + 0.4; t += 1 / 48) beat.add(flightPose(plan, t).wingFrame)
    expect(beat.size).toBe(sheet.beat)
    // the dive opens with the wings held out, tucks them back for the fast part, and opens them to pull out
    expect(flightPose(plan, plan.glideFrom + 0.02).wingFrame).toBe(sheet.frames.indexOf('glide'))
    expect(flightPose(plan, (plan.tuckFrom + plan.tuckTo) / 2).wingFrame).toBe(sheet.frames.indexOf('half'))
    expect(flightPose(plan, plan.glideTo - 0.03).wingFrame).toBe(sheet.frames.indexOf('glide'))
    expect(plan.tuckTo - plan.tuckFrom).toBeGreaterThan(0.12)
    expect(flightPose(plan, plan.landAt + 0.35).wingFrame).toBe(-1)
  })

  it('keeps legs tucked in flight and lowers them for landing', () => {
    expect(flightPose(plan, plan.glideTo + 0.3).legsOpacity).toBe(0)
    expect(flightPose(plan, plan.landAt - 0.2).legsOpacity).toBe(1)
  })

  it('hops twice from the landing spot to the perch, the second hop smaller', () => {
    const hops: Array<{ height: number; from: number; to: number }> = []
    let airborne = false
    let x = plan.hop
    for (let t = plan.landAt; t <= plan.end; t += 1 / 240) {
      const pose = flightPose(plan, t)
      // it only ever moves toward the perch, and only while off the ground
      expect(pose.x).toBeLessThanOrEqual(x + 1e-9)
      if (pose.lift <= 0 && !airborne) expect(pose.x).toBeCloseTo(x, 6)
      if (pose.lift > 0 && !airborne) hops.push({ height: 0, from: pose.x, to: pose.x })
      airborne = pose.lift > 0
      if (airborne) {
        const hop = hops[hops.length - 1]
        hop.height = Math.max(hop.height, pose.lift)
        hop.to = pose.x
      }
      x = pose.x
    }
    expect(hops.length).toBe(2)
    expect(hops[0].height).toBeGreaterThan(hops[1].height)
    expect(hops[0].from - hops[0].to).toBeGreaterThan(hops[1].from - hops[1].to)
    expect(hops[1].to).toBeCloseTo(0, 0)
    // a hop is a real leap for its size, not a twitch: over a tenth of the raven's width high
    expect(hops[0].height).toBeGreaterThan(desktop.home.width * 0.1)
  })

  it('crouches before each hop, and squashes on each landing', () => {
    let lowest = 1
    let highest = 1
    for (let t = plan.landAt; t <= plan.end; t += 1 / 240) {
      const pose = flightPose(plan, t)
      lowest = Math.min(lowest, pose.squash)
      highest = Math.max(highest, pose.squash)
      // the shadow stays on the card and thins as the bird leaves it
      if (pose.lift > 0) expect(pose.shadowScale).toBeLessThan(1)
    }
    expect(lowest).toBeLessThan(0.92)
    expect(lowest).toBeGreaterThan(0.8)
    expect(highest).toBeGreaterThan(1.02)
  })

  it('never produces a non-finite value', () => {
    for (const [, layout] of layouts) {
      const p = planFlight(layout)
      for (let t = -0.1; t <= p.end + 0.1; t += 0.013) {
        for (const v of Object.values(flightPose(p, t))) {
          if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true)
        }
      }
    }
  })
})

describe('raven puppet redraw', () => {
  it('redraws the frame that was showing, without running a step', () => {
    // a resize clears the canvas; with fps set the behaviours move on between draws, so the
    // redraw has to use the frame last drawn, not compose a new one
    const rig = (rigs as unknown as Record<string, RavenRig>)['three-quarter']
    const shown = { ...restFrame(rig), blink: 0.4 }
    const drawn: RavenFrame[] = []
    const puppet = Object.create(RavenPuppet.prototype) as RavenPuppet
    const state = puppet as unknown as Record<string, unknown>
    Object.assign(state, { frame: shown, t: 3.21, renderer: { draw: (f: RavenFrame) => drawn.push(f) } })
    state.tick = () => {
      throw new Error('redraw must not step the behaviours')
    }
    puppet.redraw()
    expect(drawn).toEqual([shown])
    expect(drawn[0]).toBe(shown)
    expect(state.t).toBe(3.21)
  })

  it('Raven redraws after every resize', () => {
    const src = read('src/components/raven/Raven.tsx')
    const size = src.slice(src.indexOf('const size = () => {'), src.indexOf('/** The one place'))
    expect(size).toContain('puppet.resize(')
    expect(size).toContain('puppet.redraw()')
    expect(size).not.toContain('tick(')
  })
})

describe('homepage raven fallbacks', () => {
  const island = read('src/components/letterpress/hero-raven.tsx')
  const css = read('src/styles/letterpress.css')
  const home = read('src/components/letterpress/home-sections.tsx')

  it('the hero renders the raven island and the nav renders the flat mark', () => {
    expect(home).toContain('<HeroRaven />')
    expect(read('src/components/letterpress/nav.tsx')).toContain('<RavenMark />')
  })

  it('arms the flight before paint only when motion is welcome', () => {
    expect(island).toContain("prefers-reduced-motion: reduce")
    expect(island).toContain('lp-flight-armed')
    expect(island).toContain('dangerouslySetInnerHTML')
  })

  it('hides the perched raven only while armed or mid-flight, with a CSS failsafe', () => {
    const armed = css.slice(css.indexOf('html.lp-flight-armed .lp .raven-home'))
    const rule = armed.slice(0, armed.indexOf('}'))
    expect(rule).toContain('visibility: hidden')
    expect(rule).toContain('lp-raven-failsafe')
    expect(css).toContain("[data-flight='waiting'] .raven-home")
    expect(css).toContain("[data-flight='flying'] .raven-home")
    expect(css).not.toContain("[data-flight='done'] .raven-home")
  })

  it('ships every texture the island asks for', () => {
    for (const name of ['shadow', 'wing-far', 'legs', 'body', 'wing', 'wings', 'front']) {
      expect(island).toContain(name)
      expect(existsSync(path.join(root, `public/raven/flight/${name}.webp`))).toBe(true)
    }
    expect(existsSync(path.join(root, 'public/raven/three-quarter.webp'))).toBe(true)
    expect(existsSync(path.join(root, 'public/raven/three-quarter@2x.webp'))).toBe(true)
  })

  it('the cut-out is shifted to lie on the perched raven when it faces left', () => {
    // the perched raven is mirrored about the middle of its box, the cut-out about its turning point
    const origin = /\.rf-turn \{[^}]*transform-origin: (\d+)%/.exec(css)
    const shift = /const MIRROR_SHIFT = 2 \* \((\d+) - 50\)/.exec(island)
    expect(origin).not.toBeNull()
    expect(shift?.[1]).toBe(origin?.[1])
    expect(island).toContain('translateX(${shift.toFixed(2)}%) scaleX(')
  })

  it('the wing sheet matches the frames the flight asks for', () => {
    expect(sheet.frames.slice(0, sheet.beat)).toEqual(Array.from({ length: sheet.beat }, (_, i) => `beat${i}`))
    for (const name of ['glide', 'flare', 'brake', 'half']) expect(sheet.frames).toContain(name)
    expect(sheet.cols * sheet.rows).toBeGreaterThanOrEqual(sheet.frames.length)
  })
})
