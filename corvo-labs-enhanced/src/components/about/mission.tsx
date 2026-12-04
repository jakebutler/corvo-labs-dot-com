import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'

/** About page mission and vision section, server-rendered. */
export function AboutMission() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-6">
              Our Mission: <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-4xl md:text-5xl xl:text-6xl">Responsible AI</AnimatedGradientText> for Healthcare
            </h2>
            <p className="text-body text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Empowering healthcare teams with responsible AI automation that enhances patient care,
              improves operational efficiency, and maintains the highest standards of data security and regulatory compliance.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="text-center">
              <div className="flex items-center justify-center mx-auto mb-6">
                <img
                  src="/images/mission-no-bg.png"
                  alt="Mission icon"
                  className="h-40 w-40 object-contain"
                />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4">Mission</h3>
              <p className="text-gray-600 leading-relaxed">
                To make advanced technology accessible and effective for healthcare organizations of all sizes while maintaining
                HIPAA compliance and patient data security.
              </p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mx-auto mb-6">
                <img
                  src="/images/vision-no-bg.png"
                  alt="Vision icon"
                  className="h-40 w-40 object-contain"
                />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4">Vision</h3>
              <p className="text-gray-600 leading-relaxed">
                A future where every healthcare decision is augmented by intelligent AI systems,
                leading to better patient outcomes, more efficient care delivery, and reduced healthcare costs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
