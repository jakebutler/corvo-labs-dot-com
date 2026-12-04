import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'

const timelineEvents = [
  {
    year: 'Apr 2025',
    title: 'Corvo Labs Founded',
    description: 'Established to bridge the gap between cutting-edge AI capability and the rigorous demands of healthcare environments.',
  },
  {
    year: '2024',
    title: 'Healthcare Delivery Leadership (Form Health)',
    description: 'Led Patient Experience at Form Health, scaling a tech-enabled telehealth practice. Optimized practice operations through automation and drove patient activation with AI-enhanced engagement strategies.',
  },
  {
    year: '2019-2023',
    title: 'Value-Based Care & Clinical Tools (Rally Health / Optum)',
    description: 'Directed product for Rally Recover, focusing on value-based care pathways. Collaborated directly with orthopedic surgeons, nurses, and PTs to build clinical tools that bridge the gap between provider workflows and patient recovery.',
  },
  {
    year: '2015-2019',
    title: 'Population Health at Scale (Rally Health)',
    description: 'Delivered health and wellness programs to millions of members through UnitedHealthcare and Optum. Focused on scaling complex benefits integrations and employer health initiatives.',
  },
  {
    year: '2011-2015',
    title: 'Clinical Validation & Behavior Change (MeYou Health)',
    description: 'Pioneered digital behavior change interventions, including the "Path to Well-Being" and "Anti-Resolution" campaigns. Validated efficacy through a Randomized Controlled Trial (RCT), proving that digital design can drive measurable health outcomes.',
  },
  {
    year: '2008-2010',
    title: 'Consumer Mobile Scale (Life360)',
    description: 'Defined early mobile location-sharing experiences for millions of families. Mastered the art of high-stakes reliability and consumer-grade usability at global scale.',
  },
]

/** About page leadership timeline section, server-rendered. */
export function AboutTimeline() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-6">
              Proven <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-4xl md:text-5xl xl:text-6xl">Healthcare Technology</AnimatedGradientText> Experience
            </h2>
            <p className="text-body text-xl text-gray-600 leading-relaxed">
              Our leadership team brings decades of combined experience in healthcare technology and workflow innovation.
            </p>
          </div>

          <ul className="mb-4 ml-4 divide-y divide-dashed border-l">
            {timelineEvents.map((event) => (
              <li key={event.title} className="relative ml-10 py-4">
                <div className="absolute -left-16 top-2 flex items-center justify-center bg-white rounded-full">
                  <span className="relative flex shrink-0 overflow-hidden rounded-full border size-12 m-auto">
                    <img
                      className="aspect-square h-full w-full object-contain"
                      alt={event.title}
                      src="/images/bullseye-no-bg.png"
                    />
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-start gap-1">
                  <h3 className="text-sm md:text-base font-semibold text-accent mb-1">{event.year}</h3>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 leading-none">{event.title}</h2>
                  <p className="text-gray-600 leading-relaxed">{event.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
