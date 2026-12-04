import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/site'
import { ContactInfo } from '@/components/contact/contact-info'
import { ContactForm } from '@/components/contact/contact-form'
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text'

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact — Start Your AI Journey | Corvo Labs',
  description:
    'Get in touch with Corvo Labs. Tell Jake what you are working on, or book a 30-minute intro call directly.',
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
              Let&apos;s <AnimatedGradientText colorFrom="#FF6B47" colorTo="#9c40ff" className="text-5xl md:text-6xl xl:text-7xl">Talk</AnimatedGradientText>
            </h1>
            <p className="text-body text-xl md:text-2xl text-gray-600 leading-relaxed mb-8">
              Tell me what you are working on and where you are stuck. I read
              every message and reply personally — or grab time on my calendar
              right away.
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
