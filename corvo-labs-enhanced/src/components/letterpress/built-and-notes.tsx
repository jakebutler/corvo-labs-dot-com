import Link from 'next/link'
import type { BlogPost } from '@/lib/blog'
import { cn } from '@/lib/utils'
import { SectionIcon } from './section-icon'

/**
 * "Built at Corvo Labs" cards and the Field Notes feature. The two cards
 * are the studio's real products: lower dB live, Freshproof launching.
 * Each card carries its own product branding (the dB mark, the Freshproof
 * stamp), not generic Corvo styling. Field Notes quotes and links real
 * frozen blog posts — never rewritten. Section-head wording varies per
 * page to match the approved screens; the homepage default is the
 * approved homepage head.
 */

/** The lower dB mark: the green dB badge from the product's own identity. */
function DbMark() {
  return (
    <span className="db-badge" aria-hidden="true">
      <b>dB</b>
      <svg viewBox="0 0 16 10" focusable="false">
        <path
          d="M 2.2 2.1 C 4.6 4.0 6.4 5.6 8.0 7.2 C 9.6 5.6 11.4 4.0 13.8 2.2"
          fill="none"
          stroke="var(--lp-chalk)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

/** Freshproof stamp: a hand-drawn check in a tilted circle, mint on ink. */
function FreshproofStamp() {
  return (
    <span className="fp-stamp" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M 5.4 12.6 C 7.2 14.2 8.7 15.9 10.0 17.6 C 12.4 13.6 15.4 9.6 18.8 6.2"
          fill="none"
          stroke="var(--lp-chalk-lite)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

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
        <p className="eyebrow"><SectionIcon kind="hammer" />{eyebrow}</p>
        <h2 className="h2">{title}</h2>
      </div>
      <div className="built-grid">
        <article className="built-card">
          <div className="bc-visual bc-visual-db">
            <DbMark />
            <div className="db-wordmark">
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
            stays with an editor, not a feed. How its AI workflow gets checked
            is written up in Field notes.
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
          <div className="bc-visual bc-visual-fp">
            <FreshproofStamp />
            <div className="fp-wordmark">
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
  research: 'AI evaluation',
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
          <p className="eyebrow"><SectionIcon kind="news" />Field notes</p>
          <h2 className="h2">How the studio thinks, written down.</h2>
        </div>
        <p className="fn-rotation">
          Showing <b>01 &ndash; 0{posts.length}</b> of the notebook ·{' '}
          <Link href="/blog">full archive</Link>
        </p>
      </div>
      <div className={cn('fn-grid', posts.length === 3 && 'fn-grid-3')}>
        {posts.map((post, i) => (
          <article className={`fn-card fn-${i + 1}`} key={post.slug} data-reveal>
            <p className="fn-cat">
              Field note · {CATEGORY_LABELS[post.category] ?? post.category}
            </p>
            <h3 className="fn-title">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h3>
            {post.subtitle ? <p className="fn-sub">{post.subtitle}</p> : null}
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
