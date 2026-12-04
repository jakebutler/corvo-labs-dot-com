import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'

const expertiseAreas = [
  {
    icon: '/images/regulatory-compliance-no-bg.png',
    title: 'Regulatory Compliance',
    description: 'Deep expertise in HIPAA, FDA regulations, and healthcare data privacy requirements.',
  },
  {
    icon: '/images/healthcare-workflow-automation-no-bg.png',
    title: 'Clinical Workflows',
    description: 'Understanding of patient care processes, clinical decision-making, and medical workflows.',
  },
  {
    icon: '/images/healthcare-operations-no-bg.png',
    title: 'Healthcare Operations',
    description: 'Experience with hospital administration, healthcare IT systems, and operational efficiency.',
  },
]

/** About page healthcare domain-expertise section, server-rendered. */
export function AboutExpertise() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-6">
              Healthcare <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-4xl md:text-5xl xl:text-6xl">Domain Expertise</AnimatedGradientText>
            </h2>
            <p className="text-body text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              We understand healthcare because we&apos;ve lived it. Our team brings extensive experience
              in healthcare operations, regulatory compliance, and clinical workflows.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {expertiseAreas.map((expertise) => (
              <div
                key={expertise.title}
                className="text-center p-8 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="w-80 h-80 flex items-center justify-center mx-auto mb-6">
                  <img
                    src={expertise.icon}
                    alt={`${expertise.title} icon`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">{expertise.title}</h3>
                <p className="text-gray-600 leading-relaxed">{expertise.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
