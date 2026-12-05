'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'

/** Serialized post data the server page passes into the island. */
export type FieldGuidePost = {
    slug: string
    title: string
    summary: string
    chapter: string
    essential: boolean
    tags: string[]
    /** e.g. "Nov 18, 2026" */
    dateLong: string
    /** e.g. "Nov 18" */
    dateShort: string
    /** e.g. "8 min" */
    readLabel: string
}

type FieldGuideChapter = {
    id: string
    label: string
    headline: string
    description: string
    sketch: string
}

/** Curated chapter copy from the approved prototype (direction C). */
const CHAPTERS: FieldGuideChapter[] = [
    {
        id: 'evals',
        label: 'Evaluation & Evals',
        headline: 'How do we know the machine is right?',
        description:
            'Golden sets, release boundaries, gates that fail, judges that flatter. The full arc from "the pipeline proposes an answer for every row" to "we know how often it\'s right."',
        sketch: '/images/blog/field-guide/evals.jpg',
    },
    {
        id: 'editorial',
        label: 'Editorial Systems',
        headline: 'Where do the hard decisions go?',
        description:
            "The lower dB digest taught us the durable artifact isn't a model or a screen — it's an editorial standard. Notes on sources, standards and gates.",
        sketch: '/images/blog/field-guide/editorial.jpg',
    },
    {
        id: 'ai',
        label: 'AI Systems & Context',
        headline: 'Context, routing and the shape of the task',
        description:
            'Model routing only pays off after the workflow is atomized. Context engineering beats prompt engineering. What we learned building agent teams.',
        sketch: '/images/blog/field-guide/routing.jpg',
    },
    {
        id: 'perf',
        label: 'Performance',
        headline: 'Making it feel fast',
        description:
            "Measurement first, then delete accidental work. Kinisi's pipeline went from four minutes to four seconds; our Next.js app from sluggish to instant.",
        sketch: '/images/blog/field-guide/speed.jpg',
    },
    {
        id: 'studio',
        label: 'The Studio',
        headline: 'The studio itself',
        description:
            'Why Corvo Labs exists, the intelligence desk we built, and what one team produced in three hours when the clock was the brief.',
        sketch: '/images/blog/field-guide/studio.jpg',
    },
]

/** Every whitespace-separated word must appear in title, summary or tags. */
function matchesQuery(post: FieldGuidePost, query: string): boolean {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length === 0) return true
    const haystack = `${post.title} ${post.summary} ${post.tags.join(' ')}`.toLowerCase()
    return words.every((word) => haystack.includes(word))
}

/** A post passes the tag filter when it carries any active tag (case-insensitive). */
function matchesTags(post: FieldGuidePost, activeTags: string[]): boolean {
    if (activeTags.length === 0) return true
    const lower = post.tags.map((tag) => tag.toLowerCase())
    return activeTags.some((tag) => lower.includes(tag))
}

/**
 * Unique tags with per-tag post counts, grouped case-insensitively and cut
 * to tags that appear on two or more posts. The archive's raw vocabulary is
 * 50 tags, mostly count-1 with case-variant duplicates ("Context
 * Engineering" vs "context engineering"), which would turn the prototype's
 * compact chip row into a wall of one-off pills; search still matches every
 * tag, chips are just the browsable subset.
 */
function buildTagIndex(posts: FieldGuidePost[]): Array<{ tag: string; count: number }> {
    const counts = new Map<string, { count: number; casings: Map<string, number> }>()
    for (const post of posts) {
        for (const tag of post.tags) {
            const key = tag.toLowerCase()
            const entry = counts.get(key) ?? { count: 0, casings: new Map<string, number>() }
            entry.count += 1
            entry.casings.set(tag, (entry.casings.get(tag) ?? 0) + 1)
            counts.set(key, entry)
        }
    }
    return [...counts.entries()]
        .map(([key, { count, casings }]) => {
            const display = [...casings.entries()].sort((a, b) => b[1] - a[1])[0][0]
            return { key, tag: display, count }
        })
        .filter(({ count }) => count >= 2)
        .sort((a, b) => a.tag.localeCompare(b.tag))
        .map(({ tag, count }) => ({ tag, count }))
}

/**
 * The Field Guide island (OD-3): search, tag filtering, chapter TOC and the
 * flat search-results view. Renders every chapter server-side on first paint
 * — nothing is pre-hidden — and only swaps to the results view once the
 * reader actually searches or filters. Hover summaries on the chapter link
 * rows are pure CSS (data-dek), so they need no JS here.
 */
export default function FieldGuide({ posts }: { posts: FieldGuidePost[] }) {
    const [query, setQuery] = useState('')
    const [activeTags, setActiveTags] = useState<string[]>([])
    const searchRef = useRef<HTMLInputElement>(null)
    const resultsRef = useRef<HTMLDivElement>(null)

    const tagIndex = useMemo(() => buildTagIndex(posts), [posts])
    const searching = query.trim() !== '' || activeTags.length > 0

    const shown = useMemo(
        () => posts.filter((p) => matchesQuery(p, query) && matchesTags(p, activeTags)),
        [posts, query, activeTags],
    )

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            const input = searchRef.current
            if (!input) return
            const target = event.target as HTMLElement | null
            const typing =
                target?.tagName === 'INPUT' ||
                target?.tagName === 'TEXTAREA' ||
                target?.isContentEditable === true
            if (event.key === '/' && !typing) {
                event.preventDefault()
                input.focus()
            }
            if (event.key === 'Escape' && input.value) {
                setQuery('')
            }
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [])

    function scrollToChapter(id: string) {
        const respectMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        document.getElementById(id)?.scrollIntoView({ behavior: respectMotion ? 'smooth' : 'auto' })
    }

    function toggleTag(tag: string) {
        setActiveTags((current) =>
            current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag],
        )
        // Bring the results into view so the filter has visible effect.
        if (resultsRef.current && query.trim() === '') {
            resultsRef.current.scrollIntoView({ block: 'start' })
        }
    }

    return (
        <div className="fg-shell">
            <div className="fg-controls">
                <div className="fg-findbar">
                    <input
                        ref={searchRef}
                        type="search"
                        placeholder="Search across every line of inquiry…"
                        aria-label="Search field notes"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    <span className="fg-count" aria-live="polite">
                        Showing {shown.length} of {posts.length}
                    </span>
                </div>
                <div className="fg-chips" role="group" aria-label="Filter by tag">
                    {tagIndex.map(({ tag, count }) => (
                        <button
                            key={tag}
                            type="button"
                            className="fg-chip"
                            aria-pressed={activeTags.includes(tag)}
                            onClick={() => toggleTag(tag)}
                        >
                            {tag} · {count}
                        </button>
                    ))}
                </div>
            </div>

            <nav className="fg-toc" aria-label="Lines of inquiry">
                {CHAPTERS.map((chapter) => {
                    const count = posts.filter((p) => p.chapter === chapter.id).length
                    return (
                        <button
                            key={chapter.id}
                            type="button"
                            className="fg-toc-link"
                            onClick={() => scrollToChapter(`fg-${chapter.id}`)}
                        >
                            {chapter.label}
                            <span className="fg-toc-n">{count}</span>
                        </button>
                    )
                })}
            </nav>

            {searching ? (
                <div className="fg-results" ref={resultsRef} role="region" aria-label="Search results">
                    <p className="fg-results-label">
                        Search results · {shown.length} note{shown.length === 1 ? '' : 's'}
                    </p>
                    {shown.length === 0 ? (
                        <div className="fg-empty">
                            <strong>No note matches that.</strong> Every line of inquiry is
                            searched — try fewer words.
                        </div>
                    ) : (
                        shown.map((post) => (
                            <article className="fg-result" key={post.slug}>
                                <h2>
                                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                                </h2>
                                <p className="fg-result-dek">{post.summary}</p>
                                <div className="fg-result-meta">
                                    <span>{post.dateLong}</span>
                                    <span>{post.readLabel}</span>
                                    {post.tags.map((tag) => (
                                        <span className="fg-tag" key={tag}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </article>
                        ))
                    )}
                    {activeTags.length > 0 && shown.length > 0 ? (
                        <p className="fg-filter-note">
                            Filtered by tag{activeTags.length === 1 ? '' : 's'}:{' '}
                            {activeTags.join(', ')}.{' '}
                            <button
                                type="button"
                                className="fg-clear"
                                onClick={() => setActiveTags([])}
                            >
                                Clear tags
                            </button>
                        </p>
                    ) : null}
                </div>
            ) : (
                <div className="fg-chapters">
                    {CHAPTERS.map((chapter, chapterIndex) => {
                        const chapterPosts = posts.filter((p) => p.chapter === chapter.id)
                        if (chapterPosts.length === 0) return null
                        const essentials = chapterPosts.filter((p) => p.essential)
                        const rest = chapterPosts.filter((p) => !p.essential)
                        return (
                            <section
                                key={chapter.id}
                                id={`fg-${chapter.id}`}
                                className="fg-chapter"
                                data-chapter={chapter.id}
                            >
                                <p className="fg-ch-no">
                                    Line {String(chapterIndex + 1).padStart(2, '0')} ·{' '}
                                    {chapterPosts.length} note{chapterPosts.length === 1 ? '' : 's'}
                                </p>
                                <h2 className="fg-ch-title">{chapter.headline}</h2>
                                <p className="fg-ch-desc">{chapter.description}</p>
                                {essentials.map((post) => (
                                    <article className="fg-essential" key={post.slug}>
                                        <span className="fg-badge">Essential</span>
                                        <h3>
                                            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                                        </h3>
                                        <p className="fg-dek">{post.summary}</p>
                                        <div className="fg-essential-meta">
                                            {post.dateLong} · {post.readLabel}
                                            {post.tags.slice(0, 2).map((tag) => (
                                                <span key={tag}> · {tag}</span>
                                            ))}
                                        </div>
                                    </article>
                                ))}
                                <div className="fg-more">
                                    {rest.map((post) => (
                                        <Link
                                            key={post.slug}
                                            href={`/blog/${post.slug}`}
                                            data-dek={post.summary}
                                        >
                                            <span className="t">{post.title}</span>
                                            <span className="m">
                                                {post.dateShort} · {post.readLabel}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
