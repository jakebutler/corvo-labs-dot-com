import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/site'
import { PageHero } from '@/components/shared/page-hero'
import { ServiceOfferings } from '@/components/services/service-offerings'
import { ServicesExpertiseGrid } from '@/components/services/expertise-grid'
import { ServicesEngagementModel } from '@/components/services/engagement-model'
import { EnhancedCTA } from '@/components/enhanced-cta'

export const metadata: Metadata = buildPageMetadata({
  title: 'Services — AI Strategy, Workflow Automation & Implementation',
  description:
    'From strategy to implementation, Corvo Labs delivers healthcare technology solutions that transform workflows while maintaining compliance and delivering measurable results.',
  path: '/services',
})

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Healthcare Technology Solutions"
        description="From strategy to implementation, we deliver comprehensive technology solutions that transform healthcare workflows while maintaining HIPAA compliance and delivering measurable ROI."
        ctaLabel="Schedule Technology Assessment"
        ctaHref="/contact"
      />

      {/* Services Overview */}
      <ServiceOfferings />

      {/* Deep Healthcare Expertise (Bento Grid) */}
      <ServicesExpertiseGrid />

      {/* Engagement Model */}
      <ServicesEngagementModel />

      {/* CTA Section */}
      <EnhancedCTA />
    </>
  )
}
