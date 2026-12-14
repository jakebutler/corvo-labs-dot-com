import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import {
    buildContactEmailBody,
    getContactTopicLabel,
    isHoneypotFilled,
    validateContactPayload,
} from '@/lib/contact'
import { checkRateLimit } from '@/lib/rate-limit'

/** Generic client-facing message for any server-side failure. */
const GENERIC_ERROR = 'Something went wrong sending your message. Please try again, or email info@corvolabs.com.'

function getResend(): Resend | null {
    const key = process.env.RESEND_API_KEY
    if (!key) {
        return null
    }
    return new Resend(key)
}

function getClientIp(request: NextRequest): string {
    const forwardedFor = request.headers.get('x-forwarded-for')
    if (forwardedFor) {
        return forwardedFor.split(',')[0].trim()
    }
    return request.headers.get('x-real-ip') || 'unknown'
}

export async function POST(request: NextRequest) {
    // Rate limit first: bots that would burn the Resend quota never reach it.
    const ip = getClientIp(request)
    const rateLimit = checkRateLimit(`contact:${ip}`)
    if (!rateLimit.allowed) {
        return NextResponse.json(
            { error: 'Too many requests. Please try again later.' },
            { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } }
        )
    }

    let body: unknown
    try {
        body = await request.json()
    } catch {
        return NextResponse.json(
            { error: 'Invalid submission.' },
            { status: 400 }
        )
    }

    const validation = validateContactPayload(body)
    if (validation.status !== 'ok') {
        return NextResponse.json(
            { error: 'Please fix the errors below.', fieldErrors: validation.fieldErrors },
            { status: 400 }
        )
    }

    const payload = validation.value

    // Honeypot: silently accept and drop so bots think they succeeded.
    if (isHoneypotFilled(payload)) {
        return NextResponse.json({ success: true }, { status: 200 })
    }

    const resend = getResend()
    if (!resend) {
        console.error('Contact form: RESEND_API_KEY is not configured')
        return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 })
    }

    const recipientEmail = process.env.RESEND_TO_EMAIL
    if (!recipientEmail) {
        console.error('Contact form: RESEND_TO_EMAIL is not configured')
        return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 })
    }

    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Corvo Labs Website <help@corvolabs.com>'

    const topicLabel = getContactTopicLabel(payload.topic)

    try {
        const { error } = await resend.emails.send({
            from: fromEmail,
            to: recipientEmail,
            replyTo: payload.email,
            subject: `Corvo Labs inquiry${topicLabel ? ` (${topicLabel})` : ''} — ${payload.name}`,
            text: buildContactEmailBody(payload, new Date()),
        })

        if (error) {
            // Provider details stay in server logs only.
            console.error('Contact form: Resend send failed:', error)
            return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 })
        }

        return NextResponse.json({ success: true }, { status: 200 })
    } catch (error) {
        console.error('Contact form: unexpected error:', error)
        return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 })
    }
}
