'use client'

import { useRef, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAL_COM_URL } from './cal'

/**
 * Client island for the contact form: three fields (name, work email,
 * message), a honeypot, and Cal.com as the secondary booking path.
 * Fully keyboard-operable; error messages are announced via aria-live.
 */

const FIELD_CLASS =
    'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50'

type FieldErrors = {
    name?: string
    email?: string
    message?: string
    form?: string
}

const initialForm = { name: '', email: '', message: '', company: '' }

export function ContactForm() {
    const [formData, setFormData] = useState(initialForm)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [errors, setErrors] = useState<FieldErrors>({})

    const submitAttempted = useRef(false)

    const validate = (): FieldErrors => {
        const next: FieldErrors = {}
        if (!formData.name.trim()) next.name = 'Name is required'
        if (!formData.email.trim()) next.email = 'Add an email so I can reply.'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            next.email = 'Enter a valid email address'
        }
        if (!formData.message.trim()) next.message = 'Message is required'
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

        submitAttempted.current = true
        const nextErrors = validate()
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) return

        setIsSubmitting(true)
        setErrors({})

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            if (!response.ok) {
                const data = await response.json().catch(() => ({}))
                setErrors({ form: data.error || 'Something went wrong. Please try again.' })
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
            <div
                className="bg-white rounded-xl p-8 md:p-12 shadow-sm text-center"
                role="status"
                aria-live="polite"
            >
                <h2 className="text-heading text-3xl font-bold text-gray-900 mb-4">
                    Message received
                </h2>
                <p className="text-body text-lg text-gray-600 mb-8 leading-relaxed">
                    Thanks for reaching out. Jake will get back to you directly.
                    Prefer to put time on the calendar now?{' '}
                    <a
                        href={CAL_COM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent font-medium underline"
                    >
                        Book a 30-minute intro call
                    </a>
                    .
                </p>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-xl p-8 md:p-12 shadow-sm">
            <form onSubmit={handleSubmit} noValidate>
                {/* Honeypot: hidden from users, filled only by bots. */}
                <div aria-hidden="true" hidden>
                    <label htmlFor="contact-company">Company</label>
                    <input
                        id="contact-company"
                        name="company"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formData.company}
                        onChange={(e) => handleInputChange('company', e.target.value)}
                    />
                </div>

                <div className="space-y-6">
                    <div>
                        <label
                            htmlFor="contact-name"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Name
                        </label>
                        <input
                            id="contact-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            required
                            aria-required="true"
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? 'contact-name-error' : undefined}
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            className={cn(FIELD_CLASS, errors.name && 'border-red-500')}
                            placeholder="Your name"
                        />
                        {errors.name && (
                            <p
                                id="contact-name-error"
                                className="text-red-500 text-sm mt-1 flex items-center"
                            >
                                <AlertCircle className="h-4 w-4 mr-1" aria-hidden="true" />
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="contact-email"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Work email
                        </label>
                        <input
                            id="contact-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            aria-required="true"
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'contact-email-error' : undefined}
                            value={formData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            className={cn(FIELD_CLASS, errors.email && 'border-red-500')}
                            placeholder="you@company.com"
                        />
                        {errors.email && (
                            <p
                                id="contact-email-error"
                                className="text-red-500 text-sm mt-1 flex items-center"
                            >
                                <AlertCircle className="h-4 w-4 mr-1" aria-hidden="true" />
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="contact-message"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Message
                        </label>
                        <textarea
                            id="contact-message"
                            name="message"
                            required
                            aria-required="true"
                            aria-invalid={Boolean(errors.message)}
                            aria-describedby={
                                errors.message ? 'contact-message-error' : 'contact-message-hint'
                            }
                            value={formData.message}
                            onChange={(e) => handleInputChange('message', e.target.value)}
                            className={cn(FIELD_CLASS, 'h-32 resize-none', errors.message && 'border-red-500')}
                            placeholder="What are you working on, and where are you stuck?"
                        />
                        {errors.message ? (
                            <p
                                id="contact-message-error"
                                className="text-red-500 text-sm mt-1 flex items-center"
                            >
                                <AlertCircle className="h-4 w-4 mr-1" aria-hidden="true" />
                                {errors.message}
                            </p>
                        ) : (
                            <p id="contact-message-hint" className="text-gray-500 text-sm mt-1">
                                A few sentences is plenty.
                            </p>
                        )}
                    </div>

                    {errors.form && (
                        <p
                            role="alert"
                            className="text-red-500 text-sm flex items-center"
                            aria-live="polite"
                        >
                            <AlertCircle className="h-4 w-4 mr-1" aria-hidden="true" />
                            {errors.form}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-organic px-8 py-3 text-lg inline-flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Sending…' : 'Send message'}
                    </button>
                </div>
            </form>

            <p className="text-gray-600 text-sm mt-6">
                Rather talk it through?{' '}
                <a
                    href={CAL_COM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent font-medium underline"
                >
                    Book a 30-minute intro call on Cal.com
                </a>
                .
            </p>
        </div>
    )
}
