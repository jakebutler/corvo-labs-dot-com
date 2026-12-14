'use client'

import { useEffect, useRef, useState } from 'react'
import { Raven, RAVEN_RIGS, type RavenHandle } from '@/components/raven'
import { flightPose, planFlight, type Box, type FlightPose } from '@/components/raven/raven-flight'
import sheet from '@/components/raven/wings.json'

/**
 * The homepage raven. It flies in from the left edge, glides across the lower
 * half of the hero, climbs past the readout card, comes round to face the page
 * and lands on top of the card, hops twice to its perch, then sits looking at
 * the calls to action and blinks now and then.
 *
 * What is server-rendered is the end state: the raven already perched, as a
 * plain image. The flight is an enhancement on top of that:
 *
 * - The inline script below arms it before first paint, and only when motion is
 *   welcome. Armed, the perched raven is hidden so it does not flash before it
 *   flies in. A CSS timer in letterpress.css shows it again if this island never
 *   hydrates.
 * - Once hydrated, this component owns the state through `data-flight` on its
 *   root: waiting (pieces loading, or the perch is off screen), flying, done.
 *   The live raven is built straight away but holds its first frame until then,
 *   so the flight has the frame budget to itself.
 * - The flight is a cut-out of the same drawing (body, legs, folded wings) with
 *   spread wings from a drawn sheet (scripts/raven/wings.py), and a head-on
 *   drawing for the turn. Everything moves with transforms and opacity only, so
 *   it never causes layout. Its last frame is the standing artwork, and the live
 *   raven takes over from there.
 *
 * No JavaScript, reduced motion, a failed image or a late start all end in the
 * same place: the raven perched, with no flight.
 */

const ARM_SCRIPT =
  "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window&&'animate'in document.documentElement){document.documentElement.classList.add('lp-flight-armed');window.__lpFlightAt=performance.now()}}catch(e){}"

const POSE = 'three-quarter'
/** The cut-out, back to front. */
const LAYERS = ['wing-far', 'legs', 'body', 'wing'] as const
/** The far wing shows a little up and behind the near one, in rig units of the artwork. */
const FAR_WING = [14, -10]
/** Where the middle of the head-on drawing sits on the artwork: the middle of the body. */
const FRONT_AT = [300, 250]
/**
 * The cut-out turns about the bird's middle, 52% across its box (.rf-turn in letterpress.css),
 * but the perched raven is mirrored about the middle of the box. Facing left, the cut-out is
 * shifted by twice the difference, in % of the box, so its last frame lies exactly on the
 * perched raven and the hand-over does not move it.
 */
const MIRROR_SHIFT = 2 * (52 - 50)
/**
 * Give up on the flight if its pieces have not loaded this long after the script above armed
 * it. Counted from arming, not from hydration, so a late hydration can never hide a raven that
 * the CSS failsafe (6s, letterpress.css) has already shown.
 */
const START_BUDGET_MS = 4500
/** How much of the perch has to be on screen before the raven takes off. */
const IN_VIEW = 0.6

const box = (el: Element): Box => {
  const r = el.getBoundingClientRect()
  return { left: r.left, top: r.top, width: r.width, height: r.height }
}

export function HeroRaven() {
  const rootRef = useRef<HTMLDivElement>(null)
  const homeRef = useRef<HTMLDivElement>(null)
  const flyerRef = useRef<HTMLDivElement>(null)
  const ravenRef = useRef<RavenHandle>(null)
  const [gaze, setGaze] = useState<{ x: number; y: number } | null>(null)
  const [perched, setPerched] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    const home = homeRef.current
    const flyer = flyerRef.current
    const hero = root?.closest('.hero')
    if (!root || !home || !flyer || !hero) return

    const html = document.documentElement
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const part = (name: string) => flyer.querySelector<HTMLElement>(`[data-part="${name}"]`)
    const liftEl = flyer.querySelector<HTMLElement>('.rf-lift')
    const turnEl = flyer.querySelector<HTMLElement>('.rf-turn')
    const wing = part('wing')
    const farWing = part('wing-far')
    const wings = part('wings')
    const farWings = part('wings-far')
    const front = part('front')
    const legs = part('legs')
    const shadow = part('shadow')
    if (!liftEl || !turnEl || !wing || !farWing || !wings || !farWings || !front || !legs || !shadow) return

    // Lay the sheets over the artwork. Each sheet is a grid of drawings; its box shows one cell.
    const [bodyW, bodyH] = sheet.body
    const place = (el: HTMLElement, x: number, y: number, size: number[], cols: number, rows: number) => {
      el.style.left = `${(x / bodyW) * 100}%`
      el.style.top = `${(y / bodyH) * 100}%`
      el.style.width = `${(size[0] / bodyW) * 100}%`
      el.style.height = `${(size[1] / bodyH) * 100}%`
      const img = el.firstElementChild as HTMLElement
      img.style.width = `${cols * 100}%`
      img.style.height = `${rows * 100}%`
    }
    const show = (el: HTMLElement, index: number, cols: number, rows: number) => {
      el.style.opacity = index < 0 ? '0' : '1'
      if (index < 0) return
      const img = el.firstElementChild as HTMLElement
      img.style.transform = `translate(${(-(index % cols) * 100) / cols}%,${(-Math.floor(index / cols) * 100) / rows}%)`
    }
    const wingX = sheet.shoulder[0] - sheet.hinge[0]
    const wingY = sheet.shoulder[1] - sheet.hinge[1]
    place(wings, wingX, wingY, sheet.frame, sheet.cols, sheet.rows)
    place(farWings, wingX + FAR_WING[0], wingY + FAR_WING[1], sheet.frame, sheet.cols, sheet.rows)
    const head = sheet.front
    place(front, FRONT_AT[0] - head.centre[0], FRONT_AT[1] - head.centre[1], head.frame, head.count, 1)
    front.style.transformOrigin = `${(head.centre[0] / head.frame[0]) * 100}% ${(head.centre[1] / head.frame[1]) * 100}%`

    let raf = 0
    let lookTimer = 0
    let startTimer = 0
    let cancelled = false
    let flying = false
    let seen: IntersectionObserver | undefined

    /** Aim at the calls to action, from wherever the layout has put them. */
    const look = () => {
      const target = hero.querySelector('.hero-ctas')
      if (!target) return
      const h = home.getBoundingClientRect()
      const c = target.getBoundingClientRect()
      const rig = RAVEN_RIGS[POSE]
      const k = h.width / rig.w
      // the raven is mirrored, so its face is measured from the right edge
      const dx = c.left + c.width / 2 - (h.right - rig.face[0] * k)
      const dy = c.top + c.height / 2 - (h.top + rig.face[1] * k)
      const d = Math.hypot(dx, dy) || 1
      setGaze({ x: dx / d, y: dy / d })
    }

    const perch = (landed: boolean) => {
      cancelAnimationFrame(raf)
      window.clearTimeout(startTimer)
      seen?.disconnect()
      flying = false
      flyer.hidden = true
      root.dataset.flight = 'done'
      html.classList.remove('lp-flight-armed')
      setPerched(true)
      if (landed) {
        // a beat after its last hop, it looks down at the buttons
        lookTimer = window.setTimeout(look, 380)
      } else {
        look()
      }
    }

    const apply = (p: FlightPose) => {
      flyer.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) scale(${p.scale.toFixed(3)})`
      // hops lift and squash the bird about its feet; the shadow stays on the card
      const wide = 1 + (1 - p.squash) * 0.5
      liftEl.style.transform = `translate3d(0,${(-p.lift).toFixed(1)}px,0) scale(${wide.toFixed(3)},${p.squash.toFixed(3)})`
      shadow.style.transform = `scaleX(-1) scale(${p.shadowScale.toFixed(3)})`
      shadow.style.opacity = p.shadow.toFixed(2)

      const side = p.view === 'side'
      turnEl.style.opacity = side ? '1' : '0'
      const shift = (-MIRROR_SHIFT * (1 - p.turn)) / 2
      turnEl.style.transform = `translateX(${shift.toFixed(2)}%) scaleX(${p.turn.toFixed(3)}) rotate(${p.pitch.toFixed(2)}deg)`
      show(front, side ? -1 : p.frontFrame, head.count, 1)
      front.style.transform = `rotate(${p.bank.toFixed(1)}deg) scaleX(${p.frontScale.toFixed(3)})`

      // spread wings come from the sheet; folded, the wing cut from the artwork takes over
      show(wings, p.wingFrame, sheet.cols, sheet.rows)
      show(farWings, p.farFrame, sheet.cols, sheet.rows)
      const folded = `rotate(${p.wing.toFixed(1)}deg) scale(${p.wingScale.toFixed(3)})`
      wing.style.opacity = p.wingFrame < 0 ? '1' : '0'
      wing.style.transform = folded
      farWing.style.opacity = p.farFrame < 0 ? '1' : '0'
      farWing.style.transform = folded
      legs.style.transform = `rotate(${p.legs.toFixed(1)}deg)`
      legs.style.opacity = p.legsOpacity.toFixed(2)
    }

    const fly = () => {
      if (cancelled || flying) return
      // the preference can change between arming and take-off
      if (document.hidden || motion.matches) return perch(false)
      const panel = hero.querySelector('.perch-panel')
      const copy = hero.querySelector('.hero-grid > :first-child')
      if (!panel) return perch(false)
      const homeBox = box(home)
      const copyBox = copy ? box(copy) : null
      // the long path only makes sense with the copy beside the card
      const beside = copyBox && copyBox.left + copyBox.width <= homeBox.left
      const plan = planFlight({
        viewportWidth: html.clientWidth,
        home: homeBox,
        panel: box(panel),
        text: beside ? copyBox : null,
      })
      flying = true
      root.dataset.flight = 'flying'
      html.classList.remove('lp-flight-armed')
      apply(flightPose(plan, 0))
      flyer.hidden = false
      const t0 = performance.now()
      const frame = (now: number) => {
        const pose = flightPose(plan, (now - t0) / 1000)
        apply(pose)
        if (pose.done) perch(true)
        else raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    }

    const onResize = () => {
      // the path was measured for the old layout: finish rather than fly a stale one
      if (flying) perch(false)
      else if (root.dataset.flight === 'done') look()
    }
    window.addEventListener('resize', onResize)
    // reduced motion switched on while waiting or mid-flight: straight to the perch
    const onMotion = () => {
      if (motion.matches && root.dataset.flight !== 'done') perch(false)
    }
    motion.addEventListener?.('change', onMotion)

    const armed = html.classList.contains('lp-flight-armed') || root.dataset.flight === 'waiting'
    const armedAt = (window as Window & { __lpFlightAt?: number }).__lpFlightAt ?? performance.now()
    const deadline = armedAt + START_BUDGET_MS
    if (!armed || motion.matches || performance.now() >= deadline) {
      perch(false)
    } else {
      // JS is running, so take over from the CSS failsafe
      root.dataset.flight = 'waiting'
      html.classList.remove('lp-flight-armed')
      const images = Array.from(flyer.querySelectorAll('img'))
      // take off as soon as the pieces are decoded. The perch is empty until then, so no padding:
      // web fonts are not awaited either, a late swap only nudges the path through the headline
      const ready = Promise.all(images.map((img) => img.decode()))
      startTimer = window.setTimeout(() => perch(false), deadline - performance.now())
      ready.then(
        () => {
          // too late, or something else (the timer, reduced motion) already perched it
          if (cancelled || root.dataset.flight !== 'waiting' || performance.now() >= deadline) return
          window.clearTimeout(startTimer)
          // The pieces are in. From here the wait is for the perch to come on screen, which on
          // a phone is after a scroll and has no deadline: the perch is off screen until then.
          seen = new IntersectionObserver(
            ([entry]) => {
              // the first report comes whatever the ratio is, so check it
              if (!entry.isIntersecting || entry.intersectionRatio < IN_VIEW - 0.05) return
              seen?.disconnect()
              fly()
            },
            { threshold: IN_VIEW },
          )
          seen.observe(home)
        },
        () => {
          if (!cancelled) perch(false)
        },
      )
    }

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(lookTimer)
      window.clearTimeout(startTimer)
      seen?.disconnect()
      window.removeEventListener('resize', onResize)
      motion.removeEventListener?.('change', onMotion)
      if (flying) {
        flying = false
        flyer.hidden = true
        root.dataset.flight = 'waiting'
      }
    }
  }, [])

  return (
    <div ref={rootRef} className="perch-crow perch-raven" aria-hidden="true">
      <script dangerouslySetInnerHTML={{ __html: ARM_SCRIPT }} />
      <div ref={homeRef} className="raven-home">
        <Raven
          ref={ravenRef}
          pose={POSE}
          flip
          calm
          paused={!perched}
          follow={false}
          interactive={false}
          gaze={gaze}
          alt=""
          priority
          sizes="(max-width: 900px) 240px, 300px"
        />
      </div>
      <div ref={flyerRef} className="raven-flyer" hidden>
        {/* eslint-disable @next/next/no-img-element -- transform-only layers, sized by CSS */}
        {/* high priority: images in a hidden element are otherwise fetched last, and take-off waits for them */}
        <img data-part="shadow" src="/raven/flight/shadow.webp" alt="" decoding="async" fetchPriority="high" draggable={false} />
        <div className="rf-lift">
          <div className="rf-turn">
            <div className="rf-sprite" data-part="wings-far">
              <img src="/raven/flight/wings.webp" alt="" decoding="async" fetchPriority="high" draggable={false} />
            </div>
            {LAYERS.map((name) => (
              <img key={name} data-part={name} src={`/raven/flight/${name}.webp`} alt="" decoding="async" fetchPriority="high" draggable={false} />
            ))}
            <div className="rf-sprite" data-part="wings">
              <img src="/raven/flight/wings.webp" alt="" decoding="async" fetchPriority="high" draggable={false} />
            </div>
          </div>
          <div className="rf-sprite" data-part="front">
            <img src="/raven/flight/front.webp" alt="" decoding="async" fetchPriority="high" draggable={false} />
          </div>
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </div>
  )
}
