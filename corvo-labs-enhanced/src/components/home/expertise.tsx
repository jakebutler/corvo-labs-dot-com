import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'

const pillars = [
  {
    title: 'Healthcare Excellence',
    description:
      'Solutions designed specifically for healthcare workflows, built on decades of real-world clinical experience.',
    icon: '/images/01-no-bg.png',
  },
  {
    title: 'Measurable Results',
    description:
      'We save you time and money with quantifiable improvements in efficiency, accuracy, and patient outcomes.',
    icon: '/images/02-no-bg.png',
  },
  {
    title: 'Responsible AI',
    description:
      'Ethical AI implementation that prioritizes patient safety, data privacy, and regulatory compliance.',
    icon: '/images/03-no-bg.png',
  },
]

/** Homepage services-pillars section, server-rendered. */
export function HomeExpertise() {
  return (
    <section className="py-24 xl:py-32 bg-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 opacity-3">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(0, 0, 0, 0.2) 2px, transparent 2px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-6">
            Our <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-4xl md:text-5xl xl:text-6xl">Expertise</AnimatedGradientText>
          </h2>
          <p className="text-body text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Three pillars that define our approach to transforming healthcare through intelligent automation
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="group cursor-pointer p-8 lg:p-10 transition-all duration-300 bg-white border border-gray-200 rounded-xl hover:bg-accent-50 hover:border-accent-200"
            >
              <div className="relative mb-8">
                <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 group-hover:bg-gray-200">
                  <img src={pillar.icon} alt={pillar.title} className="w-12 h-12 object-contain" />
                </div>
              </div>

              <h3 className="text-heading text-2xl font-bold text-gray-900 mb-4 group-hover:text-accent-600 transition-colors duration-300">
                {pillar.title}
              </h3>
              <p className="text-body text-gray-600 leading-relaxed">{pillar.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
