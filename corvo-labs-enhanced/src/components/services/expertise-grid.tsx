import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid'
import { BarChart3, FileText, Shield, Users, Zap } from 'lucide-react'

const tiltedBackground = (rotation: string) => (
  <div className="absolute top-10 left-10 opacity-40 group-hover:opacity-100 transition-opacity duration-300">
    <div className={`w-full h-full bg-accent/5 rounded-lg transform ${rotation}`} />
  </div>
)

const features = [
  {
    Icon: Users,
    name: 'Clinical Workflows',
    description: 'Patient triage, decision support, and care coordination.',
    href: '/contact',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-1',
    background: tiltedBackground('rotate-3'),
  },
  {
    Icon: FileText,
    name: 'Administrative Processes',
    description: 'Revenue cycle, claims processing, and scheduling.',
    href: '/contact',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-1',
    background: tiltedBackground('-rotate-3'),
  },
  {
    Icon: BarChart3,
    name: 'Patient Engagement',
    description: 'Intelligent communication and remote monitoring.',
    href: '/contact',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-1',
    background: tiltedBackground('rotate-2'),
  },
  {
    Icon: Zap,
    name: 'Data Analytics',
    description: 'Population health insights and operational intelligence.',
    href: '/contact',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-1',
    background: tiltedBackground('-rotate-2'),
  },
  {
    Icon: Shield,
    name: 'Compliance & Security',
    description:
      "HIPAA-compliant infrastructure, SOC2 readiness, and Joint Commission AI guidelines. Security isn't a feature—it's our foundation.",
    href: '/contact',
    cta: 'View Security Standards',
    className: 'col-span-3 lg:col-span-2',
    background: tiltedBackground('rotate-1'),
  },
]

/** Services deep-expertise bento grid, server-rendered. */
export function ServicesExpertiseGrid() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-6">
              Deep <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-4xl md:text-5xl xl:text-6xl">Healthcare Expertise</AnimatedGradientText>
            </h2>
            <p className="text-body text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Where clinical insight meets enterprise security. We combine deep domain knowledge with rigorous compliance standards.
            </p>
          </div>

          <BentoGrid className="lg:grid-rows-2">
            {features.map((feature) => (
              <BentoCard key={feature.name} {...feature} />
            ))}
          </BentoGrid>
        </div>
      </div>
    </section>
  )
}
