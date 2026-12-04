import Link from 'next/link'
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'
import { ShimmerButton } from '@/components/magicui/shimmer-button'

/** Homepage closing CTA section, server-rendered. */
export function HomeClosingCta() {
  return (
    <section className="py-24 xl:py-32 bg-gray-900 text-white relative">
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 2px, transparent 2px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="space-y-12">
          <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-white">
            Ready to <AnimatedGradientText colorFrom="#ffaa40" colorTo="#9c40ff" className="text-4xl md:text-5xl xl:text-6xl">Transform</AnimatedGradientText> Your Workflow?
          </h2>
          <p className="text-body text-xl text-gray-300 leading-relaxed">
            Let&apos;s architect the future of your healthcare organization together.
            Sophisticated AI solutions that deliver measurable results.
          </p>
          <div className="pt-10">
            <Link href="/contact">
              <ShimmerButton className="mx-auto shadow-2xl text-lg px-10 py-5">
                <span className="text-white font-semibold">Begin Your Transformation</span>
              </ShimmerButton>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
