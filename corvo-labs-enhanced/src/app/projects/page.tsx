import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/site'
import { PageHero } from '@/components/shared/page-hero'
import { ProjectsExplorer } from '@/components/projects/projects-explorer'
import { EnhancedCTA } from '@/components/enhanced-cta'
import { HeroBackground } from '@/components/hero/HeroBackground'
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'

/**
 * Stats are rendered as static server text. The legacy NumberTicker version
 * displayed 0 without JavaScript and carried unsupported aggregate claims;
 * the commercial-pages PR replaces this block with the approved copy.
 */
const projectStats = [
  { value: '17+', label: 'Provider dossiers published on lower dB' },
  { value: '25', label: 'Article editorial slate' },
  { value: '11', label: 'Agents in the editorial pipeline' },
]

export const metadata: Metadata = buildPageMetadata({
  title: 'Projects — Corvo Labs Builds & Healthcare Product Experience',
  description:
    'Explore Corvo Labs builds and healthcare product experience: lower dB, Kinisi, CalPal, and more. Real results and measurable outcomes.',
  path: '/projects',
})

export default function ProjectsPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center">
        <HeroBackground className="absolute inset-0 z-0" />
        <div className="container mx-auto px-4 relative z-10">
          <PageHero
            title={<>Healthcare <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-5xl md:text-6xl xl:text-7xl">AI Success Stories</AnimatedGradientText></>}
            description="Explore our portfolio of successful AI implementations across healthcare workflows. See real results and measurable outcomes from our consulting projects."
            ctaLabel="Discuss Your Use Case"
            ctaHref="/contact"
            className="bg-transparent"
          />
        </div>
      </section>

      {/* Project Stats (static, server-rendered) */}
      <section className="py-16 bg-accent text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              {projectStats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-4xl md:text-5xl font-bold mb-2">{stat.value}</div>
                  <div className="text-sm md:text-base opacity-90">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filter + Projects Grid (client island) */}
      <ProjectsExplorer />

      {/* CTA Section */}
      <EnhancedCTA />
    </>
  )
}
