/**
 * Analytics consent state. Tracking starts only after an explicit grant,
 * and never when the browser sends Do Not Track.
 *
 * The decision helpers are pure so the consent gate can be unit-tested
 * without a browser environment.
 */

export type ConsentState = 'granted' | 'denied' | 'undecided'

export const CONSENT_STORAGE_KEY = 'corvo-labs-consent'

/** Event dispatched on window whenever consent is set, so mounted providers can react. */
export const CONSENT_CHANGE_EVENT = 'corvo-consent-change'

export function isDoNotTrackEnabled(doNotTrack: string | null | undefined): boolean {
  if (!doNotTrack) return false
  const value = doNotTrack.trim().toLowerCase()
  return value === '1' || value === 'yes'
}

export function shouldTrack(consent: ConsentState, doNotTrack: boolean): boolean {
  return consent === 'granted' && !doNotTrack
}

/** Reads consent from localStorage; undecided when nothing is stored. */
export function readStoredConsent(): ConsentState {
  if (typeof window === 'undefined') return 'undecided'
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    if (value === 'granted' || value === 'denied') return value
    return 'undecided'
  } catch {
    // Storage can be unavailable (private mode, blocked cookies): treat as undecided.
    return 'undecided'
  }
}

/** Persists consent and notifies listeners on the same page. */
export function storeConsent(state: Exclude<ConsentState, 'undecided'>): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state)
  } catch {
    // If persistence fails the in-memory event still applies to this page view.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: state }))
}
