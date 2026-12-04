import Link from 'next/link'
import { HeroVisual } from '@/components/hero/HeroVisual'
import { StripedPattern } from '@/components/magicui/striped-pattern'
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'
import { ShimmerButton } from '@/components/magicui/shimmer-button'
import { BorderBeam } from '@/components/magicui/border-beam'

/**
 * Homepage hero, server-rendered. Entrance animations land with the approved
 * design in the commercial-pages PR; this shell keeps all copy visible
 * without JavaScript.
 */
export function HomeHero() {
  return (
    <section className="relative flex items-center justify-center overflow-hidden pt-8 pb-24 lg:pb-32">
      <StripedPattern className="absolute inset-0 z-0 [mask-image:radial-gradient(600px_circle_at_center,white,transparent)] opacity-30" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Oversized Heading */}
          <div className="lg:col-span-7 xl:col-span-6">
            <div className="space-y-8">
              <h1
                className="text-display text-5xl md:text-6xl xl:text-7xl 2xl:text-8xl leading-none text-gray-900"
                style={{
                  fontFamily: 'var(--font-cabinet-grotesk)',
                  fontWeight: 900,
                  lineHeight: 0.85,
                  letterSpacing: '-0.02em',
                }}
              >
                <span className="block">
                  Where <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-5xl md:text-6xl xl:text-7xl 2xl:text-8xl">Vision</AnimatedGradientText>
                </span>
                <span className="block">
                  <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-5xl md:text-6xl xl:text-7xl 2xl:text-8xl">Meets</AnimatedGradientText> Reality
                </span>
                <span className="block text-3xl md:text-4xl xl:text-5xl text-gray-600 mt-2 font-normal">
                  Transforming healthcare through responsible AI
                </span>
              </h1>

              <p className="text-body text-lg xl:text-xl text-gray-600 max-w-xl leading-relaxed">
                We architect intelligent solutions that blend cutting-edge AI with deep healthcare expertise, creating measurable improvements in efficiency and patient outcomes.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <Link href="/contact">
                  <ShimmerButton className="shadow-2xl h-14 px-8">
                    <span className="text-white font-semibold">Transform Your Workflow</span>
                  </ShimmerButton>
                </Link>
                <Link
                  href="/projects"
                  className="relative h-14 px-8 flex items-center justify-center border-2 border-gray-300 text-gray-700 rounded-full font-semibold transition-all duration-400 hover:border-accent-600 hover:text-accent-600 hover:bg-accent-50 group overflow-hidden"
                >
                  <span className="relative z-10">View Our Work</span>
                  <BorderBeam size={100} duration={12} colorFrom="#FF6B47" colorTo="#9c40ff" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Elements */}
          <div className="lg:col-span-5 xl:col-span-6 flex justify-center items-start pt-2">
            <div className="relative w-full max-w-lg xl:max-w-2xl floating">
              <HeroVisual />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white via-white/80 to-transparent z-10" />
    </section>
  )
}
