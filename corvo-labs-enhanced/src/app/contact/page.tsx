import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/site'
import { ContactInfo } from '@/components/contact/contact-info'
import { ContactForm } from '@/components/contact/contact-form'
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact — Start Your AI Journey | Corvo Labs',
  description:
    "Schedule a free consultation with Corvo Labs. Let's discuss how we can transform your healthcare workflows with responsible AI solutions.",
  path: '/contact',
})

export default function ContactPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1
              className="text-display text-5xl md:text-6xl xl:text-7xl text-gray-900 mb-6"
              style={{
                fontFamily: 'var(--font-cabinet-grotesk)',
                fontWeight: 900,
                lineHeight: 0.85,
                letterSpacing: '-0.02em',
              }}
            >
              Start Your <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-5xl md:text-6xl xl:text-7xl">AI Journey</AnimatedGradientText>
            </h1>
            <p className="text-body text-xl md:text-2xl text-gray-600 leading-relaxed mb-8">
              Schedule a free consultation with our healthcare AI experts. Let&apos;s discuss how we can transform your workflows with responsible AI solutions.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Form and Info */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-3 gap-12">
              {/* Contact Information (server-rendered) */}
              <ContactInfo />

              {/* Contact Form (client island) */}
              <div className="lg:col-span-2">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
