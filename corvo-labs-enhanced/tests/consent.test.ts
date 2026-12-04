import { describe, expect, it } from 'bun:test'
import {
  isDoNotTrackEnabled,
  shouldTrack,
} from '@/lib/consent'

/**
 * The analytics wrapper must be a no-op without consent: PostHog initializes
 * only when consent is granted, the Do Not Track signal is absent, and a key
 * exists. The decision logic is exercised here as pure functions.
 */
describe('isDoNotTrackEnabled', () => {
  it('recognizes the standard DNT values', () => {
    expect(isDoNotTrackEnabled('1')).toBe(true)
    expect(isDoNotTrackEnabled('yes')).toBe(true)
  })

  it('treats absent, empty, and permissive values as not enabled', () => {
    expect(isDoNotTrackEnabled(null)).toBe(false)
    expect(isDoNotTrackEnabled(undefined)).toBe(false)
    expect(isDoNotTrackEnabled('')).toBe(false)
    expect(isDoNotTrackEnabled('0')).toBe(false)
    expect(isDoNotTrackEnabled('unspecified')).toBe(false)
  })

  it('is case and whitespace tolerant', () => {
    expect(isDoNotTrackEnabled(' YES ')).toBe(true)
  })
})

describe('shouldTrack (analytics no-op gate)', () => {
  it('never tracks without granted consent', () => {
    expect(shouldTrack('undecided', false)).toBe(false)
    expect(shouldTrack('denied', false)).toBe(false)
  })

  it('tracks only when consent is granted and DNT is off', () => {
    expect(shouldTrack('granted', false)).toBe(true)
  })

  it('never tracks when Do Not Track is on, even with granted consent', () => {
    expect(shouldTrack('granted', true)).toBe(false)
  })
})
