'use client'

import { useEffect, useState } from 'react'
import { PostHogProvider as PHProvider } from 'posthog-js/react'
import posthog from 'posthog-js'
import {
  CONSENT_CHANGE_EVENT,
  type ConsentState,
  isDoNotTrackEnabled,
  readStoredConsent,
  shouldTrack,
} from '@/lib/consent'
import { PostHogPageView } from '@/components/analytics/posthog-pageview'

/**
 * Mounts PostHog only after the visitor grants consent and only when the
 * browser is not sending Do Not Track. Without consent this component is a
 * plain passthrough: no script is initialized and no request leaves the page.
 * The key comes from NEXT_PUBLIC_POSTHOG_KEY; when it is absent the provider
 * is inert (build must still pass).
 */
export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>('undecided')
  const [doNotTrack, setDoNotTrack] = useState(false)

  useEffect(() => {
    setConsent(readStoredConsent())
    setDoNotTrack(isDoNotTrackEnabled(navigator.doNotTrack))

    const onConsentChange = () => {
      setConsent(readStoredConsent())
      setDoNotTrack(isDoNotTrackEnabled(navigator.doNotTrack))
    }
    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
  }, [])

  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const tracking = shouldTrack(consent, doNotTrack) && Boolean(posthogKey)

  useEffect(() => {
    if (!tracking || !posthogKey) return

    posthog.init(posthogKey, {
      api_host: 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false, // pageviews are captured manually on route change
      autocapture: false,
    })
  }, [tracking, posthogKey])

  if (!tracking) {
    return <>{children}</>
  }

  return (
    <PHProvider client={posthog}>
      <PostHogPageView />
      {children}
    </PHProvider>
  )
}
