import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'
import { CheckCircle, Clock } from 'lucide-react'

interface Service {
  icon: string
  title: string
  description: string
  features: string[]
  process: string[]
  duration: string
  deliverables: string[]
}

const services: Service[] = [
  {
    icon: '/images/ai-strategy-roadmap-no-bg.png',
    title: 'Product Strategy & Development',
    description: "We don't just plan; we build. From embedded roadmap development to forward-deployed engineering, we partner with you to ship high-impact AI products.",
    features: [
      'AI Product Roadmap & Architecture',
      'MVP Design & Prototyping',
      'Embedded Team Integration',
      'Go-to-Market Strategy',
      'Risk assessment and mitigation strategies',
    ],
    process: ['Discovery', 'Analysis', 'Strategy', 'Roadmap'],
    duration: '4-6 weeks',
    deliverables: ['AI Product Roadmap', 'MVP Designs', 'Architecture Doc', 'GTM Strategy'],
  },
  {
    icon: '/images/healthcare-workflow-automation-no-bg.png',
    title: 'Healthcare Workflow Automation',
    description: 'Production-ready automation systems designed for scale. We architect reusable workflows that streamline clinical and administrative operations.',
    features: [
      'End-to-End Workflow Architecture',
      'Production-Ready Automation Scripts',
      'Scalable Logic Reusability',
      'Performance Analytics Dashboards',
      'Integration with existing healthcare systems',
    ],
    process: ['Mapping', 'Design', 'Prototyping', 'Validation'],
    duration: '8-12 weeks',
    deliverables: ['Workflow Architecture', 'Automation Scripts', 'Analytics Dashboards', 'Documentation'],
  },
  {
    icon: '/images/implementation-technical-support-no-bg.png',
    title: 'Design & Technical Implementation',
    description: 'A complete fusion of product design and engineering. We handle everything from UI/UX to backend deployment, ensuring your solution is as beautiful as it is functional.',
    features: [
      'Full-Stack Development',
      'UI/UX Design Systems',
      'System Integration',
      'Ongoing Engineering Support',
      'Performance monitoring and optimization',
    ],
    process: ['Development', 'Deployment', 'Training', 'Support'],
    duration: '8-24+ weeks',
    deliverables: ['Full-Stack Application', 'Design System', 'Integration Code', 'Support Plan'],
  },
]

/**
 * Services overview section, server-rendered. NOTE: the engagement/pricing
 * copy on the current page is replaced by the approved Direction A copy in
 * the commercial-pages PR (no public pricing is a locked decision).
 */
export function ServiceOfferings() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-6">
              Comprehensive AI Consulting for <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-4xl md:text-5xl xl:text-6xl">Healthcare</AnimatedGradientText>
            </h2>
            <p className="text-body text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Our three-pillar approach ensures successful AI adoption from initial strategy through ongoing optimization.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service) => (
              <div key={service.title}>
                <div className="group text-center relative overflow-hidden p-8 bg-white border border-gray-200 rounded-xl hover:bg-accent-50 hover:border-accent-200 transition-all duration-300">
                  <div className="mb-6 flex justify-center">
                    <img
                      src={service.icon}
                      alt={service.title}
                      className="h-32 w-32 object-contain"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-black mb-4 group-hover:text-accent-600 transition-colors duration-300">{service.title}</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">{service.description}</p>
                  <div className="flex items-center justify-center text-accent font-semibold mb-6">
                    <Clock className="h-4 w-4 mr-2" />
                    {service.duration}
                  </div>

                  <div className="text-left space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-black mb-3">Key Features</h4>
                      <div className="space-y-2">
                        {service.features.slice(0, 3).map((feature) => (
                          <div key={feature} className="flex items-start space-x-2">
                            <CheckCircle className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
                            <span className="text-sm text-gray-700">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-semibold text-black mb-2">Process</h4>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {service.process.map((step) => (
                          <span key={step} className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-700">
                            {step}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-semibold text-black mb-2">Deliverables</h4>
                      <div className="space-y-1">
                        {service.deliverables.slice(0, 2).map((deliverable) => (
                          <div key={deliverable} className="flex items-center space-x-2">
                            <div className="w-1.5 h-1.5 bg-accent rounded-full" />
                            <span className="text-xs text-gray-700">{deliverable}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
