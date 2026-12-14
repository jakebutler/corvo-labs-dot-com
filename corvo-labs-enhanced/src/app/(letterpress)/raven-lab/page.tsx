import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { RavenLab } from '@/components/letterpress/raven-lab'

export const metadata: Metadata = buildPageMetadata({
  title: 'Raven lab · Corvo Labs',
  description:
    'Every pose of the Corvo raven, a paper-cutout character animated in the browser with WebGL. Move the pointer and it watches you.',
  path: '/raven-lab',
})

export default function RavenLabPage() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Raven lab</p>
          <h1>The Corvo raven, every pose.</h1>
          <p className="lede">
            The raven is a paper-cutout character, animated in the browser with
            WebGL. Move the pointer and it watches you. Click a raven to make it
            hop, or ruffle its feathers for the poses that cannot hop. Below are
            all twelve poses, with controls to change the mood and the surface
            they sit on.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <RavenLab />
        </div>
      </section>

      <section className="section rl-source">
        <div className="wrap">
          <p className="eyebrow">Source art</p>
          <h2 className="h2">Where the raven starts.</h2>
          <p className="lede">
            Every pose above is cut out of the model sheet and rigged to move.
            The sheet has no flying pose, so for the flight on the homepage a
            script draws the spread wings and the head-on turn from the same
            paper, as a flight sheet.
          </p>
          <div className="rl-art">
            <figure>
              <Image
                src="/raven/lab/model-sheet.webp"
                alt="The model sheet: the raven as paper cut-outs, in front, profile and three-quarter views, and on a branch, hiking, at the gym, at a desk, leaning on a block and teaching."
                width={1200}
                height={900}
                unoptimized
              />
              <figcaption>The model sheet, the original artwork.</figcaption>
            </figure>
            <figure>
              <Image
                src="/raven/lab/flight-sheet.webp"
                alt="The flight sheet: the raven in flight through a full wingbeat, gliding, braking and folding, plus two head-on frames with wings spread."
                width={1600}
                height={903}
                unoptimized
              />
              <figcaption>The flight sheet, generated from the model sheet.</figcaption>
            </figure>
          </div>
          <div className="offer-ctas">
            <Link href="/" className="btn btn-ghost">
              See it fly on the homepage <span className="btn-arrow">→</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
