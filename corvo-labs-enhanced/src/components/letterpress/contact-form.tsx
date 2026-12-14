'use client'

import { useState } from 'react'
import { CAL_COM_URL } from '@/components/contact/cal'
import { CONTACT_TOPICS } from '@/lib/contact'
import { isDoNotTrackEnabled, readStoredConsent, shouldTrack } from '@/lib/consent'

/**
 * Letterpress contact form: Your name, Email for my reply, an optional
 * "What's this about?" topic, and What are you trying to improve? (the
 * 2026-12-13 three-questions direction added the topic), plus the honeypot
 * the API expects. Confirmation renders only after a successful request.
 * Errors are announced via aria-live; every control is keyboard-operable.
 */

type FieldErrors = {
    name?: string
    email?: string
    message?: string
    form?: string
}

const initialForm = { name: '', email: '', topic: '', message: '', company: '' }

/**
 * Sends the chosen topic to PostHog after a successful submit. Only the topic
 * value and the form instance are sent, never name, email or message text.
 * Mirrors the consent gate in PostHogProvider: with no stored grant, with Do
 * Not Track, with no key, or before PostHog has been initialised, this does
 * nothing and posthog-js is never downloaded. The dynamic import keeps it out
 * of the page bundle; PostHog is a singleton so this reaches the instance the
 * tracking provider initialised.
 */
async function captureTopic(topic: string, formId: string) {
    try {
        if (!topic || !process.env.NEXT_PUBLIC_POSTHOG_KEY) return
        if (!shouldTrack(readStoredConsent(), isDoNotTrackEnabled(navigator.doNotTrack))) return
        const { default: posthog } = await import('posthog-js')
        if (!posthog.__loaded) return
        // Consent can change while the import is pending: check it again.
        if (!shouldTrack(readStoredConsent(), isDoNotTrackEnabled(navigator.doNotTrack))) return
        posthog.capture('contact_form_submitted', { topic, form: formId })
    } catch {
        // Analytics must never affect the submission.
    }
}

export function LetterpressContactForm({ idPrefix = 'lp' }: { idPrefix?: string }) {
    const [formData, setFormData] = useState(initialForm)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [errors, setErrors] = useState<FieldErrors>({})

    const validate = (): FieldErrors => {
        const next: FieldErrors = {}
        if (!formData.name.trim()) next.name = 'Your name is required.'
        if (!formData.email.trim()) next.email = 'Add an email so I can reply.'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            next.email = 'Enter a valid email address.'
        }
        if (!formData.message.trim()) next.message = 'A sentence or two is enough; the field cannot be empty.'
        return next
    }

    const handleInputChange = (field: keyof typeof initialForm, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        if (errors[field as keyof FieldErrors]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (isSubmitting) return

        const nextErrors = validate()
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) return

        setIsSubmitting(true)
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            if (!response.ok) {
                const data = await response.json().catch(() => ({}))
                const field = data.fieldErrors as Record<string, string | undefined> | undefined
                const next: FieldErrors = {}
                if (field) {
                    if (field.name) next.name = field.name
                    if (field.email) next.email = field.email
                    if (field.message) next.message = field.message
                }
                // A field-level message sits in its own slot; the form-level
                // line is reserved for whole-form failures (rate limit, 5xx).
                if (Object.keys(next).length === 0) {
                    next.form = data.error || 'Something went wrong. Please try again.'
                }
                setErrors(next)
                return
            }

            setIsSubmitted(true)
            void captureTopic(formData.topic, idPrefix)
        } catch {
            setErrors({
                form: 'Something went wrong sending your message. Please try again, or email info@corvolabs.com.',
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isSubmitted) {
        return (
            <div className="form-ok" role="status" aria-live="polite">
                <h2>Thanks for getting in touch.</h2>
                <p>
                    I&rsquo;ll reply to the address you provided. If you would rather
                    put time on the calendar now,{' '}
                    <a href={CAL_COM_URL} target="_blank" rel="noopener noreferrer">
                        book a 30-minute call
                    </a>
                    .
                </p>
            </div>
        )
    }

    const field = (key: 'name' | 'email' | 'topic' | 'message') => `${idPrefix}-${key}`

    return (
        <form className="cform" data-reveal onSubmit={handleSubmit} noValidate>
            {/* Honeypot: hidden from people, filled only by bots. The API drops these. */}
            <div aria-hidden="true" hidden>
                <label htmlFor={`${idPrefix}-company`}>Company</label>
                <input
                    id={`${idPrefix}-company`}
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                />
            </div>

            <div className="cfield">
                <label htmlFor={field('name')}>
                    <span>Your name</span>
                </label>
                <input
                    id={field('name')}
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${field('name')}-error` : undefined}
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                />
                {errors.name && (
                    <p id={`${field('name')}-error`} className="cfield-error" aria-live="polite">
                        {errors.name}
                    </p>
                )}
            </div>

            <div className="cfield">
                <label htmlFor={field('email')}>
                    <span>Email for my reply</span>
                </label>
                <input
                    id={field('email')}
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? `${field('email')}-error` : undefined}
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                />
                {errors.email && (
                    <p id={`${field('email')}-error`} className="cfield-error" aria-live="polite">
                        {errors.email}
                    </p>
                )}
            </div>

            <div className="cfield">
                <label htmlFor={field('topic')}>
                    <span>What&rsquo;s this about?</span>
                </label>
                <select
                    id={field('topic')}
                    name="topic"
                    value={formData.topic}
                    onChange={(e) => handleInputChange('topic', e.target.value)}
                >
                    <option value="">Choose one (optional)</option>
                    {CONTACT_TOPICS.map((t) => (
                        <option key={t.value} value={t.value}>
                            {t.label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="cfield">
                <label htmlFor={field('message')}>
                    <span>What are you trying to improve?</span>
                </label>
                <textarea
                    id={field('message')}
                    name="message"
                    rows={5}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                        errors.message ? `${field('message')}-error` : `${field('message')}-hint`
                    }
                    placeholder="e.g. People finish our eligibility form, but fewer than half book a first visit, and we can't tell why."
                    value={formData.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                />
                {errors.message ? (
                    <p id={`${field('message')}-error`} className="cfield-error" aria-live="polite">
                        {errors.message}
                    </p>
                ) : (
                    <p id={`${field('message')}-hint`} className="cfield-hint">
                        A few sentences are enough. Please leave out patient names, medical
                        details, and other sensitive information.
                    </p>
                )}
            </div>

            <p className="cfield-error" aria-live="polite">
                {errors.form || ''}
            </p>

            <div className="cform-actions">
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Sending…' : 'Get a first read'}
                </button>
                <a className="cal-link" href={CAL_COM_URL} target="_blank" rel="noopener noreferrer">
                    Book a 30-minute call{' '}
                    <span className="cal-note">(Cal.com)</span>
                </a>
            </div>
        </form>
    )
}
