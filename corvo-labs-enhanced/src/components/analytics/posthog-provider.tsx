'use client'

import { useEffect, useState } from 'react'
import nextDynamic from 'next/dynamic'
import {
  CONSENT_CHANGE_EVENT,
  type ConsentState,
  isDoNotTrackEnabled,
  readStoredConsent,
  shouldTrack,
} from '@/lib/consent'

/**
 * The consent-gated tracking tree, loaded only when tracking starts.
 * The dynamic import keeps posthog-js out of the initial page bundle;
 * nothing analytics-related loads or fires before consent.
 */
const TrackingProvider = nextDynamic(
  () => import('@/components/analytics/tracking-provider'),
  { ssr: false },
)

/**
 * Mounts PostHog only after the visitor grants consent and only when the
 * browser is not sending Do Not Track. Without consent this component is a
 * plain passthrough: no script is initialized, no request leaves the page,
 * and no analytics code is downloaded. The key comes from
 * NEXT_PUBLIC_POSTHOG_KEY; when it is absent the provider is inert (build
 * must still pass).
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

  if (!tracking) {
    return <>{children}</>
  }

  return <TrackingProvider>{children}</TrackingProvider>
}
