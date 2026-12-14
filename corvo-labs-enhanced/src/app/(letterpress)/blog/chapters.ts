/**
 * Field Guide chapter definitions and the pure logic around them. Plain
 * module (no 'use client') so the server page and the client island can
 * both import it, and so tests can exercise it directly.
 */

export type FieldGuideChapter = {
    id: string
    label: string
    headline: string
    description: string
    /** Optional art. Chapters without one render with no sketch at all.
     *  The image itself is set in letterpress.css by a rule keyed on the
     *  chapter id (`.fg-chapter[data-chapter='…']::before`), so a new sketch
     *  needs both this path and that rule. */
    sketch?: string
}

/** Curated chapter copy from the approved prototype (direction C). */
export const CHAPTERS: FieldGuideChapter[] = [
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
    {
        id: 'enrollment',
        label: 'Enrollment & Onboarding',
        headline: 'Where do patients stop?',
        description:
            "Funnels that end too early, numbers that don't reconcile, and the wait between a yes and a first visit. Notes on finding where people stop, and on testing a fix when the traffic is thin.",
    },
    {
        id: 'product',
        label: 'Product Leadership',
        headline: 'What should we build, and who decides?',
        description:
            'A change of buyer, a first product hire, a stop rule written before the work starts. Notes on deciding what to build and who should lead it.',
    },
]

/**
 * Chapters that have at least one post, in definition order. Call with the
 * full published post list, before any search or tag filter, so a chapter
 * never disappears just because a filter matched nothing in it.
 */
export function getVisibleChapters<T extends { chapter: string }>(
    posts: T[],
    chapters: FieldGuideChapter[] = CHAPTERS,
): FieldGuideChapter[] {
    const used = new Set(posts.map((post) => post.chapter))
    return chapters.filter((chapter) => used.has(chapter.id))
}

const NUMBER_WORDS = [
    'Zero',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
]

/** Capitalised number word for 0-10; larger numbers fall back to digits. */
export function numberWord(count: number): string {
    return NUMBER_WORDS[count] ?? String(count)
}
