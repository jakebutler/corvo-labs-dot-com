import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/site'
import { PageHero } from '@/components/shared/page-hero'
import { AboutMission } from '@/components/about/mission'
import { AboutExpertise } from '@/components/about/expertise'
import { AboutTimeline } from '@/components/about/timeline'
import { EnhancedCTA } from '@/components/enhanced-cta'

export const metadata: Metadata = buildPageMetadata({
  title: 'About Corvo Labs — Healthcare Technology Experts',
  description:
    'Led by veteran healthcare product leaders, Corvo Labs combines deep healthcare experience with advanced automation technology to deliver responsible workflow solutions.',
  path: '/about',
})

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Healthcare Technology Experts Delivering Measurable Results"
        description="Led by veteran healthcare product leaders, Corvo Labs combines deep healthcare experience with advanced automation technology to deliver responsible workflow solutions."
        ctaLabel="Schedule Intro Call"
        ctaHref="/contact"
      />

      {/* Mission & Vision */}
      <AboutMission />

      {/* Healthcare Domain Expertise */}
      <AboutExpertise />

      {/* Leadership Timeline */}
      <AboutTimeline />

      {/* CTA Section */}
      <EnhancedCTA />
    </>
  )
}
