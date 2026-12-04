import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/site'
import { getBlogPosts, type BlogPost } from '@/lib/blog'

export const metadata: Metadata = buildPageMetadata({
  title: 'Field Notes · Corvo Labs',
  description:
    'Expert insights on implementing AI in healthcare workflows, industry trends, and best practices.',
  path: '/blog',
})

/** Post card label from the post's first tag, mapped to the design's categories. */
const CATEGORY_LABELS: Record<string, string> = {
  workflows: 'Context engineering',
  'product development': 'Front-end craft',
}

function formatDate(iso: string | undefined): string {
  if (!iso) return ''
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function PostCard({ post, index }: { post: BlogPost; index: number }) {
  return (
    <article className={`fn-card fn-${(index % 2) + 1}`} data-reveal>
      <p className="fn-cat">
        Field note · {CATEGORY_LABELS[post.category] ?? post.category}
      </p>
      <h2 className="fn-title">
        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
      </h2>
      {post.subtitle ? <p className="fn-sub">{post.subtitle}</p> : null}
      <p className="fn-meta">
        {post.author} · {formatDate(post.date)} · {post.readTime}
      </p>
      <blockquote className="fn-quote">&ldquo;{post.excerpt}&rdquo;</blockquote>
      {post.tags.length > 0 ? (
        <p className="fn-tags">
          {post.tags.map((tag) => (
            <span className="fn-tag" key={tag}>
              {tag}
            </span>
          ))}
        </p>
      ) : null}
      <Link className="fn-link" href={`/blog/${post.slug}`}>
        Read the note <span aria-hidden="true">&rarr;</span>
      </Link>
    </article>
  )
}

/**
 * Field Notes index — a Letterpress server page (OD-2 D1). Same /blog URL
 * as the legacy page it replaces, no framer-motion in the page tree: the
 * hand-set post list composes the same paper-panel card idiom the homepage
 * Field Notes section uses. Posts, dates, read-times and tags come straight
 * from lib/blog, unmodified.
 */
export default function BlogPage() {
  const posts = getBlogPosts()

  // Filter out unpublished posts if not in development
  const publishedPosts =
    process.env.NODE_ENV === 'development'
      ? posts
      : posts.filter((post) => post.published)

  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="eyebrow">Field Notes · Corvo Labs</p>
          <h1>
            How the studio thinks, <span className="hb">written down.</span>
          </h1>
          <p className="lede">
            The evaluation notebook: what AI was allowed to do on its own,
            what humans checked, and the numbers. Written as the work
            happens, not after.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="fn-grid">
            {publishedPosts.map((post, i) => (
              <PostCard post={post} index={i} key={post.slug} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
