import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/site'
import { getBlogPosts } from '@/lib/blog'
import FieldGuide, { type FieldGuidePost } from './FieldGuide'
import { getVisibleChapters, numberWord } from './chapters'

export const metadata: Metadata = buildPageMetadata({
  title: 'Field Notes · Corvo Labs',
  description:
    'Field notes from Corvo Labs: enrollment and onboarding, product leadership, and how the studio checks AI before it ships. Experiments, written down with the numbers.',
  path: '/blog',
})

function formatLongDate(iso: string | undefined): string {
  if (!iso) return ''
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function formatShortDate(iso: string | undefined): string {
  if (!iso) return ''
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/** "8 min read" → "8 min", matching the Field Guide's compact meta format. */
function formatReadLabel(readTime: string | undefined): string {
  return (readTime ?? '').replace(/\s*read$/i, '').trim()
}

/**
 * Field Guide blog index (OD-3) — a Letterpress server page rendering the
 * approved prototype (art_OWhHCyZc, direction C). The page stays a server
 * component for metadata and data loading; one client island (FieldGuide)
 * owns search, tag filtering, the TOC scroll and the results view. Posts,
 * dates, read-times and tags come straight from lib/blog, unmodified —
 * chapter membership and Essential flags live in the posts' own frontmatter.
 * No framer-motion in the page tree (site convention), and nothing is
 * pre-hidden: all chapters render server-side on first paint.
 */
export default function BlogPage() {
  const posts = getBlogPosts()

  // Filter out unpublished posts if not in development
  const publishedPosts =
    process.env.NODE_ENV === 'development'
      ? posts
      : posts.filter((post) => post.published)

  const fieldGuidePosts: FieldGuidePost[] = publishedPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    summary: post.excerpt,
    chapter: post.chapter ?? '',
    essential: post.fieldGuideEssential === true,
    tags: post.tags,
    dateLong: formatLongDate(post.date),
    dateShort: formatShortDate(post.date),
    readLabel: formatReadLabel(post.readTime),
  }))

  const lineCount = getVisibleChapters(fieldGuidePosts).length

  return (
    <div className="fg">
      <header className="fg-head">
        <p className="fg-eyebrow">
          Field Notes · <span>organized like the work</span>
        </p>
        <h1>
          {numberWord(lineCount)} {lineCount === 1 ? 'line' : 'lines'} of inquiry, <em>one notebook.</em>
        </h1>
        <p className="fg-lede">
          At Corvo Labs, experiments are part of our process. Maintaining
          detailed lab notebooks makes it easy to document, share, and compound
          those learnings.
        </p>
      </header>
      <FieldGuide posts={fieldGuidePosts} />
    </div>
  )
}
