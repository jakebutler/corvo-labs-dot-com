'use client'

import { useState } from 'react'
import { CAL_COM_URL } from '@/components/contact/cal'

/**
 * Letterpress contact form: three fields per the approved copy — Your name,
 * Email for my reply, What are you trying to improve? — plus the honeypot
 * the API expects. Confirmation renders only after a successful request.
 * Errors are announced via aria-live; every control is keyboard-operable.
 */

type FieldErrors = {
    name?: string
    email?: string
    message?: string
    form?: string
}

const initialForm = { name: '', email: '', message: '', company: '' }

/**
 * Wax-seal stamp (Jake round-three review): a scalloped coral seal carrying
 * the crow glyph, in the fp-stamp idiom. The crow geometry comes from the
 * CrowSprite defs mounted in the Letterpress layout; custom properties here
 * recolor it paper-on-coral. Purely decorative — aria-hidden.
 */
function WaxSeal() {
    return (
        <span className="cform-seal" aria-hidden="true">
            <svg viewBox="0 0 72 72" width="72" height="72" focusable="false">
                <path
                    d="M 36.0 6.0 Q 41.5 11.9 49.0 9.0 Q 51.4 16.7 59.5 17.3 Q 58.3 25.3 65.2 29.3 Q 60.7 36.0 65.2 42.7 Q 58.3 46.7 59.5 54.7 Q 51.4 55.3 49.0 63.0 Q 41.5 60.1 36.0 66.0 Q 30.5 60.1 23.0 63.0 Q 20.6 55.3 12.5 54.7 Q 13.7 46.7 6.8 42.7 Q 11.3 36.0 6.8 29.3 Q 13.7 25.3 12.5 17.3 Q 20.6 16.7 23.0 9.0 Q 30.5 11.9 36.0 6.0 Z"
                    fill="var(--lp-coral)"
                />
                <g transform="translate(18.4 18.4) scale(0.09)">
                    <use href="#crow-art" />
                </g>
            </svg>
        </span>
    )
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

    const field = (key: 'name' | 'email' | 'message') => `${idPrefix}-${key}`

    return (
        <form className="cform" data-reveal onSubmit={handleSubmit} noValidate>
            <WaxSeal />
            {/* What happens next (Jake round-three review): value-forward
                microcopy, qualitative only — no response-time promises. */}
            <ol className="cform-steps" aria-label="What happens next">
                <li>
                    <b>1</b>
                    <span>You describe what&rsquo;s stuck.</span>
                </li>
                <li>
                    <b>2</b>
                    <span>I reply with a first read on your funnel.</span>
                </li>
                <li>
                    <b>3</b>
                    <span>If it&rsquo;s a fit, we book 30 minutes.</span>
                </li>
            </ol>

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
                    {isSubmitting ? 'Sending…' : 'Fix my funnel'}
                </button>
                <a className="cal-link" href={CAL_COM_URL} target="_blank" rel="noopener noreferrer">
                    Book a 30-minute call{' '}
                    <span className="cal-note">(Cal.com)</span>
                </a>
            </div>
        </form>
    )
}
