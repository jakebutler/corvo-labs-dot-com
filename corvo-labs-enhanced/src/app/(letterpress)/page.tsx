import type { Metadata } from 'next'
import { getBlogPosts } from '@/lib/blog'
import { buildPageMetadata } from '@/lib/site'
import { HomeHero, HomeQuestions, HomeProof, HomeOffer, HomeFounder } from '@/components/letterpress/home-sections'
import { HomeBuilt, HomeFieldNotes } from '@/components/letterpress/built-and-notes'
import { LetterpressContactForm } from '@/components/letterpress/contact-form'
import { SectionIcon } from '@/components/letterpress/section-icon'
import { ContactSteps } from '@/components/letterpress/contact-steps'

export const metadata: Metadata = buildPageMetadata({
  title: 'Corvo Labs · Find where patients drop off between sign-up and first visit',
  description:
    'Corvo Labs helps digital health product and growth teams fix enrollment and onboarding, lead product, and ship AI that has been checked. Start with an Enrollment Diagnostic.',
  path: '/',
})

// The three Field Notes posts featured, one per question, in order (the
// 2026-12-13 three-questions direction replaced the earlier two-post pin).
// Swap in the first enrollment and product leadership notes as they publish.
const FIELD_NOTE_SLUGS = [
  '2026-11-18-the-80-labels-behind-our-release-boundary',
  '2026-12-02-nothing-was-promoted-to-bounded-automation-and-that-was-the-result',
  'the-context-problem-kv-cache-manus-openai',
]

export default function Home() {
  const all = getBlogPosts()
  // Keep the featured order, not the date order getBlogPosts returns.
  const posts = FIELD_NOTE_SLUGS.flatMap((slug) =>
    all.filter((post) => post.published && post.slug === slug),
  )

  return (
    <>
      <HomeHero />
      <HomeQuestions />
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
              Describe what&rsquo;s stuck. A few sentences are enough. You get
              a first read, not a pitch.
            </p>
            <ContactSteps />
          </div>
          <LetterpressContactForm idPrefix="home" />
        </div>
      </section>
    </>
  )
}
