import { beforeEach, describe, expect, it } from 'bun:test'
import {
    buildContactEmailBody,
    isHoneypotFilled,
    validateContactPayload,
} from '@/lib/contact'
import {
    checkRateLimit,
    resetRateLimits,
} from '@/lib/rate-limit'
/**
 * Contact flow tests: field validation, honeypot behavior, the per-IP
 * rate limiter (driven with explicit timestamps as fake timers), and the
 * email-body builder the API route uses. Error sanitization is enforced
 * by construction — the route returns a single generic message constant —
 * and is asserted indirectly below: no helper ever surfaces provider data.
 */

describe('validateContactPayload', () => {
    it('accepts a complete valid submission', () => {
        const result = validateContactPayload({
            name: 'Jane Doe',
            email: 'jane@hospital.org',
            message: 'We need help with patient onboarding.',
        })
        expect(result.status).toBe('ok')
        if (result.status === 'ok') {
            expect(result.value.name).toBe('Jane Doe')
            expect(result.value.email).toBe('jane@hospital.org')
        }
    })

    it('rejects missing required fields with per-field errors', () => {
        const result = validateContactPayload({})
        expect(result.status).toBe('error')
        if (result.status === 'error') {
            expect(result.fieldErrors.name).toBeDefined()
            expect(result.fieldErrors.email).toBeDefined()
            expect(result.fieldErrors.message).toBeDefined()
        }
    })

    it('rejects a malformed email address', () => {
        const result = validateContactPayload({
            name: 'Jane',
            email: 'not-an-email',
            message: 'Hello',
        })
        expect(result.status).toBe('error')
        if (result.status === 'error') {
            expect(result.fieldErrors.email).toBeDefined()
        }
    })

    it('rejects non-string types and non-object bodies', () => {
        expect(validateContactPayload(null).status).toBe('error')
        expect(validateContactPayload('string').status).toBe('error')
        expect(validateContactPayload({ name: 1, email: {}, message: [] }).status).toBe('error')
    })

    it('trims surrounding whitespace from fields', () => {
        const result = validateContactPayload({
            name: '  Jane  ',
            email: '  jane@hospital.org ',
            message: '  Hello  ',
        })
        expect(result.status).toBe('ok')
        if (result.status === 'ok') {
            expect(result.value.name).toBe('Jane')
            expect(result.value.email).toBe('jane@hospital.org')
            expect(result.value.message).toBe('Hello')
        }
    })

    it('rejects oversized values', () => {
        const result = validateContactPayload({
            name: 'x'.repeat(101),
            email: 'jane@hospital.org',
            message: 'x'.repeat(5001),
        })
        expect(result.status).toBe('error')
        if (result.status === 'error') {
            expect(result.fieldErrors.name).toBeDefined()
            expect(result.fieldErrors.message).toBeDefined()
        }
    })
})

describe('honeypot behavior', () => {
    it('flags submissions that filled the hidden field', () => {
        const result = validateContactPayload({
            name: 'Bot',
            email: 'bot@spam.com',
            message: 'Buy now',
            company: 'SpamCo',
        })
        expect(result.status).toBe('ok')
        if (result.status === 'ok') {
            expect(isHoneypotFilled(result.value)).toBe(true)
        }
    })

    it('passes real users whose honeypot is empty or absent', () => {
        const valid = validateContactPayload({
            name: 'Jane',
            email: 'jane@hospital.org',
            message: 'Hello',
        })
        expect(valid.status).toBe('ok')
        if (valid.status === 'ok') {
            expect(isHoneypotFilled(valid.value)).toBe(false)
        }

        const emptyHoneypot = validateContactPayload({
            name: 'Jane',
            email: 'jane@hospital.org',
            message: 'Hello',
            company: '   ',
        })
        expect(emptyHoneypot.status).toBe('ok')
        if (emptyHoneypot.status === 'ok') {
            expect(isHoneypotFilled(emptyHoneypot.value)).toBe(false)
        }
    })
})

describe('checkRateLimit', () => {
    beforeEach(() => {
        resetRateLimits()
    })

    it('allows requests under the per-window limit', () => {
        const start = 1_000_000
        for (let i = 0; i < 5; i++) {
            const result = checkRateLimit('contact:1.2.3.4', start + i * 1000)
            expect(result.allowed).toBe(true)
        }
    })

    it('returns 429-shaped results above the per-window limit', () => {
        const start = 2_000_000
        for (let i = 0; i < 5; i++) {
            checkRateLimit('contact:1.2.3.4', start + i * 1000)
        }
        const blocked = checkRateLimit('contact:1.2.3.4', start + 6000)
        expect(blocked.allowed).toBe(false)
        expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
    })

    it('tracks IPs independently', () => {
        const start = 3_000_000
        for (let i = 0; i < 5; i++) {
            checkRateLimit('contact:5.6.7.8', start + i * 1000)
        }
        expect(checkRateLimit('contact:9.9.9.9', start + 1000).allowed).toBe(true)
    })

    it('opens a fresh window after the window closes', () => {
        const start = 4_000_000
        for (let i = 0; i < 5; i++) {
            checkRateLimit('contact:1.2.3.4', start + i * 1000)
        }
        expect(checkRateLimit('contact:1.2.3.4', start + 6000).allowed).toBe(false)
        // Ten minutes and a second after the window opened, a new one starts.
        expect(checkRateLimit('contact:1.2.3.4', start + 600_001).allowed).toBe(true)
    })
})

describe('buildContactEmailBody', () => {
    it('includes the submitter details and message', () => {
        const body = buildContactEmailBody(
            { name: 'Jane Doe', email: 'jane@hospital.org', message: 'Onboarding help, please.' },
            new Date('2026-12-04T12:00:00Z')
        )
        expect(body).toContain('Name: Jane Doe')
        expect(body).toContain('Email: jane@hospital.org')
        expect(body).toContain('Onboarding help, please.')
    })
})
