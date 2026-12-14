/**
 * Validation and email-body construction for the contact form.
 * Pure functions — the API route composes them; tests exercise them directly.
 */

export const CONTACT_FIELDS = ['name', 'email', 'message'] as const

/** Optional "What's this about?" choices: stable value to display label. One
 * constant shared by the form, the validator and the email body. */
export const CONTACT_TOPICS = [
    { value: 'enrollment', label: 'Enrollment and onboarding' },
    { value: 'product', label: 'Product leadership' },
    { value: 'ai', label: 'AI and automation' },
    { value: 'unsure', label: 'Not sure yet' },
] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]['value']

export function getContactTopicLabel(topic: string | undefined): string | undefined {
    return CONTACT_TOPICS.find((t) => t.value === topic)?.label
}

export type ContactPayload = {
    name: string
    email: string
    message: string
    /** Optional; absent when missing, empty or not one of CONTACT_TOPICS. */
    topic?: ContactTopic
    /** Honeypot — must be absent or empty; real users never see this field. */
    company?: string
}

export type ContactValidation =
    | { status: 'ok'; value: ContactPayload }
    | { status: 'error'; fieldErrors: Record<string, string> }

/** Discriminated by a string literal: boolean discriminants do not narrow
 * under `strict: false`, because `true`/`false` widen to `boolean`. */
export function isValidContactValidation(v: ContactValidation): v is { status: 'ok'; value: ContactPayload } {
    return v.status === 'ok'
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 5000

export function validateContactPayload(input: unknown): ContactValidation {
    if (typeof input !== 'object' || input === null) {
        return { status: 'error', fieldErrors: { form: 'Invalid submission.' } }
    }

    const raw = input as Record<string, unknown>
    const fieldErrors: Record<string, string> = {}

    const name = typeof raw.name === 'string' ? raw.name.trim() : ''
    const email = typeof raw.email === 'string' ? raw.email.trim() : ''
    const message = typeof raw.message === 'string' ? raw.message.trim() : ''

    if (!name) fieldErrors.name = 'Your name is required.'
    else if (name.length > MAX_NAME_LENGTH) fieldErrors.name = 'Name is too long'

    // Field-error copy mirrors the client's own validation wording so a
    // server-caught error reads identically in the per-field slot.
    if (!email) fieldErrors.email = 'Add an email so I can reply.'
    else if (!EMAIL_PATTERN.test(email)) fieldErrors.email = 'Enter a valid email address.'
    else if (email.length > MAX_EMAIL_LENGTH) fieldErrors.email = 'Email is too long'

    if (!message) fieldErrors.message = 'A sentence or two is enough; the field cannot be empty.'
    else if (message.length > MAX_MESSAGE_LENGTH) fieldErrors.message = 'Message is too long'

    if (Object.keys(fieldErrors).length > 0) {
        return { status: 'error', fieldErrors }
    }

    // An unknown topic is dropped, never rejected and never echoed back.
    const topic = CONTACT_TOPICS.find((t) => t.value === raw.topic)?.value

    return {
        status: 'ok',
        value: {
            name,
            email,
            message,
            topic,
            company: typeof raw.company === 'string' ? raw.company : undefined,
        },
    }
}

export function isHoneypotFilled(payload: ContactPayload): boolean {
    return Boolean(payload.company && payload.company.trim().length > 0)
}

/** Renders the plain-text email body sent to the Corvo Labs inbox. */
export function buildContactEmailBody(payload: ContactPayload, submittedAt: Date): string {
    const topicLabel = getContactTopicLabel(payload.topic)
    return [
        'New inquiry from the Corvo Labs contact form',
        '',
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        ...(topicLabel ? [`Topic: ${topicLabel}`] : []),
        '',
        'Message:',
        payload.message,
        '',
        `Submitted: ${submittedAt.toISOString()}`,
    ].join('\n')
}
