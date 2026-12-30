import React from 'react'
import { getBlogPost, getBlogPosts, type BlogPost } from '@/lib/blog'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import Link from 'next/link'
import { SectionIcon } from '@/components/letterpress/section-icon'
import remarkGfm from 'remark-gfm'

/** Post category label, mapped to the design's categories (same map as the Field Notes index). */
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

/** Cut-paper plate an article figure's image sits on. Alt text is required and unchanged from the MDX source. */
function FigurePlate({
  src,
  alt,
  className,
  ...rest
}: React.ImgHTMLAttributes<HTMLImageElement> & { className?: string }) {
  return (
    <span className={`fig-plate ${className || ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- MDX content assets are static, pre-sized files; a plain img keeps the article page server-rendered */}
      <img src={src} alt={alt} {...rest} />
    </span>
  )
}

// Defined at module scope so the `p` renderer below can detect them by
// reference. Detecting by function name is fragile: SWC/Terser can mangle
// names in production, which would silently re-break the "<figure> inside
// <p>" hydration bug this code exists to prevent.
const BlogImage = (props: React.ImgHTMLAttributes<HTMLImageElement> & { className?: string }) => {
  const { src, alt, ...rest } = props
  return (
    <figure className="post-fig">
      <FigurePlate src={src} alt={alt ?? ''} {...rest} />
      {alt ? <figcaption className="post-cap">{alt}</figcaption> : null}
    </figure>
  )
}

// Renderer for plain markdown `![alt](src)` so posts authored in either
// style (markdown image or <BlogImage />) pick up identical styling.
const BlogImageMd = (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
  const { src, alt, ...rest } = props
  return (
    <figure className="post-fig">
      <FigurePlate src={src} alt={alt ?? ''} {...rest} />
      {alt ? <figcaption className="post-cap">{alt}</figcaption> : null}
    </figure>
  )
}

// MDX body renderers. Typography (headings, lists, quotes, code, links,
// tables) is styled from letterpress.css under .lp .article — no class
// overrides needed here beyond the two structural renderers below.
const components = {
    table: (props: React.TableHTMLAttributes<HTMLTableElement>) => (
        <div className="tbl-scroll">
            <table {...props} className="tbl" />
        </div>
    ),
    BlogImage,
    img: BlogImageMd,
    // Markdown wraps images in <p> by default. Our `img` / `BlogImage`
    // renderers emit a <figure>, which is invalid inside a <p>. Unwrap any
    // paragraph whose only child is one of our image renderers — detected by
    // reference, so minification can't silently break it.
    p: (props: any) => {
        const { children, ...rest } = props
        const childArray = React.Children.toArray(children)
        const onlyChild = childArray.length === 1 ? childArray[0] : null
        const onlyChildType: unknown =
            onlyChild && typeof onlyChild === 'object' && 'type' in (onlyChild as any)
                ? (onlyChild as any).type
                : null
        const isBlockImage = onlyChildType === BlogImage || onlyChildType === BlogImageMd
        if (isBlockImage) {
            return <>{children}</>
        }
        return <p {...rest}>{children}</p>
    },

    // Custom components can be added here
}

interface PageProps {
    params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
    const posts = getBlogPosts()
    return posts.map((post) => ({
        slug: post.slug,
    }))
}

export async function generateMetadata({ params }: PageProps) {
    const { slug } = await params
    const post = getBlogPost(slug)

    if (!post) {
        return {
            title: 'Post Not Found',
        }
    }

    const fullTitle = post.subtitle ? `${post.title}: ${post.subtitle}` : post.title
    const socialImages = post.coverImage
        ? [{ url: post.coverImage, alt: post.coverImageAlt || fullTitle }]
        : [{ url: '/images/og-image.png', alt: 'Corvo Labs' }]

    return {
        title: `${fullTitle} | Corvo Labs Blog`,
        description: post.excerpt,
        alternates: {
            canonical: `/blog/${slug}`,
        },
        openGraph: {
            title: fullTitle,
            description: post.excerpt,
            url: `/blog/${slug}`,
            type: 'article',
            publishedTime: post.date,
            authors: [post.author],
            tags: post.tags,
            images: socialImages,
        },
        twitter: {
            card: 'summary_large_image',
            title: fullTitle,
            description: post.excerpt,
            images: socialImages,
        },
    }
}

/** Head block: eyebrow + title + subtitle + byline, the Field Notes idiom at page scale. */
function PostHead({ post }: { post: BlogPost }) {
  return (
    <section className="pagehead">
      <div className="wrap">
        <p className="eyebrow">
          <SectionIcon kind="news" />
          Field note · {CATEGORY_LABELS[post.category ?? ''] ?? post.category ?? 'Field note'}
        </p>
        <h1>{post.title}</h1>
        {post.subtitle ? <p className="lede">{post.subtitle}</p> : null}
        <p className="fn-meta post-head-meta">
          {post.author} · {formatDate(post.date)} · {post.readTime}
        </p>
        {post.tags.length > 0 ? (
          <p className="fn-tags post-head-tags">
            {post.tags.map((tag) => (
              <span className="fn-tag" key={tag}>
                {tag}
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </section>
  )
}

export default async function BlogPostPage({ params }: PageProps) {
    const { slug } = await params
    const post = getBlogPost(slug)

    if (!post) {
        notFound()
    }

    return (
        <>
            <PostHead post={post} />

            {post.coverImage ? (
                <section className="section post-cover">
                    <div className="wrap">
                        <figure className="post-fig post-cover-fig" data-reveal>
                            <FigurePlate
                                src={post.coverImage}
                                alt={post.coverImageAlt || post.title}
                            />
                        </figure>
                    </div>
                </section>
            ) : null}

            {/* The article body itself carries no reveal: the observer's
                threshold (0.12 of the element) can never fire on a many-
                viewport-tall container, and body text should not fade for
                readers. Reveal stays on the small head/cover/close blocks. */}
            <section className="section post-body">
                <div className="wrap">
                    <div className="article">
                        <MDXRemote
                            source={post.content}
                            components={components}
                            options={{
                                mdxOptions: {
                                    remarkPlugins: [remarkGfm],
                                },
                            }}
                        />
                    </div>
                </div>
            </section>

            <section className="section rule-top post-close">
                <div className="wrap" data-reveal>
                    <p className="eyebrow eyebrow-gap">
                        <SectionIcon kind="ray" />
                        Keep reading
                    </p>
                    <Link className="fn-link" href="/blog">
                        Back to Field Notes <span aria-hidden="true">&rarr;</span>
                    </Link>
                </div>
            </section>
        </>
    )
}
