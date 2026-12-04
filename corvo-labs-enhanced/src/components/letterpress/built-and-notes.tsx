import Link from 'next/link'
import type { BlogPost } from '@/lib/blog'

/**
 * "Built at Corvo Labs" cards and the Field Notes feature. The two cards
 * are the studio's real products: lower dB live, Freshproof launching.
 * Field Notes quotes and links real frozen blog posts — never rewritten.
 * Section-head wording varies per page to match the approved screens;
 * the homepage default is the approved homepage head.
 */

export function HomeBuilt({
  eyebrow = 'Built at Corvo Labs',
  title = 'Built by Corvo Labs, edited and shipped by Jake.',
}: {
  eyebrow?: string
  title?: string
}) {
  return (
    <section className="section rule-top">
      <div className="section-head">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="h2">{title}</h2>
      </div>
      <div className="built-grid">
        <article className="built-card">
          <div className="bc-visual">
            <div className="db-mark">
              the lower <span>dB</span>
            </div>
            <div className="db-sub">GLP-1 intelligence desk</div>
          </div>
          <h3 className="bc-name">
            The lower <span className="thin">dB</span>
          </h3>
          <p className="bc-body">
            A GLP-1 publication built by Corvo Labs. Jake edits it: the site
            links readers to sources, and the decision about what to publish
            stays with an editor, not a feed.
          </p>
          <a
            className="bc-link"
            href="https://thelowerdb.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit the lower dB <span aria-hidden="true">&rarr;</span>
          </a>
          <div className="bc-url">thelowerdb.com</div>
        </article>

        <article className="built-card">
          <div className="bc-badge soon">Launching soon</div>
          <div className="bc-visual">
            <div className="db-mark">
              Fresh<span>proof</span>
            </div>
            <div className="db-sub">freshproof.io · launching soon</div>
          </div>
          <h3 className="bc-name">Freshproof</h3>
          <p className="bc-body">
            The newest Corvo Labs build, launching soon at freshproof.io.
            Designed, built and run in the studio, by the same hands that show
            up for client work. The build story lands on Field notes.
          </p>
          <a
            className="bc-link"
            href="https://freshproof.io/"
            target="_blank"
            rel="noopener noreferrer"
          >
            freshproof.io <span aria-hidden="true">&rarr;</span>
          </a>
          <div className="bc-url">freshproof.io</div>
        </article>
      </div>
    </section>
  )
}

/** Card label from the post's first tag, mapped to the design's categories. */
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

export function HomeFieldNotes({ posts }: { posts: BlogPost[] }) {
  return (
    <section className="section offer">
      <div className="fn-head">
        <div>
          <p className="eyebrow">Field notes</p>
          <h2 className="h2">How the studio thinks, written down.</h2>
        </div>
        <p className="fn-rotation">
          Showing <b>01 &ndash; 0{posts.length}</b> of the notebook ·{' '}
          <Link href="/blog">full archive</Link>
        </p>
      </div>
      <div className="fn-grid">
        {posts.map((post, i) => (
          <article className={`fn-card fn-${i + 1}`} key={post.slug}>
            <p className="fn-cat">
              Field note · {CATEGORY_LABELS[post.category] ?? post.category}
            </p>
            <h3 className="fn-title">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h3>
            <p className="fn-sub">{post.subtitle}</p>
            <p className="fn-meta">
              {post.author} · {formatDate(post.date)} · {post.readTime}
            </p>
            <blockquote className="fn-quote">
              &ldquo;{post.excerpt}&rdquo;
            </blockquote>
            <Link className="fn-link" href={`/blog/${post.slug}`}>
              Read the note <span aria-hidden="true">&rarr;</span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}
