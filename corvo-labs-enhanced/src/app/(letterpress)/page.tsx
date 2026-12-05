import type { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blog'
import { buildPageMetadata } from '@/lib/site'
import { HomeHero, HomeProof, HomeOffer, HomeFounder } from '@/components/letterpress/home-sections'
import { HomeBuilt, HomeFieldNotes } from '@/components/letterpress/built-and-notes'
import { LetterpressContactForm } from '@/components/letterpress/contact-form'
import { SectionIcon } from '@/components/letterpress/section-icon'
import { ContactSteps } from '@/components/letterpress/contact-steps'

export const metadata: Metadata = buildPageMetadata({
  title: 'Corvo Labs · Find where patients drop off between sign-up and first visit',
  description:
    'Jake Butler helps digital health product and growth teams find where enrollment and onboarding lose people, decide what to fix first, and make the change. Start with an Enrollment Diagnostic.',
  path: '/',
})

// The two Field Notes posts the approved design features, in order.
const FIELD_NOTE_SLUGS = [
  'the-context-problem-kv-cache-manus-openai',
  'nextjs-performance-accidental-work',
]

export default function Home() {
  const posts = getBlogPosts().filter(
    (post) => post.published && FIELD_NOTE_SLUGS.includes(post.slug),
  )

  return (
    <>
      <HomeHero />
      <HomeProof />
      <HomeOffer />
      <HomeFounder />
      <HomeBuilt />
      <HomeFieldNotes posts={posts} />

      <section className="section rule-top wash-green">
        <div className="wrap contact-grid">
          <div>
            <p className="eyebrow"><SectionIcon kind="envelope" />Contact</p>
            <h2 className="h2">Where are people getting stuck?</h2>
            <p className="contact-sub">
              Describe what&rsquo;s stuck — a few sentences are enough. You
              get a first read on your funnel, not a pitch.
            </p>
            <ContactSteps />
          </div>
          <LetterpressContactForm idPrefix="home" />
        </div>
      </section>
    </>
  )
}
