'use client'

import { useEffect } from 'react'
import { PostHogProvider as PHProvider } from 'posthog-js/react'
import posthog from 'posthog-js'
import { PostHogPageView } from '@/components/analytics/posthog-pageview'

/**
 * The consent-gated tracking tree. Split into its own module so posthog-js
 * stays out of the initial page bundle: it is loaded only when the outer
 * PostHogProvider renders this component, which happens only after the
 * visitor grants consent (and never under Do Not Track).
 */
export default function TrackingProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!posthogKey) return

    posthog.init(posthogKey, {
      api_host: 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false, // pageviews are captured manually on route change
      autocapture: false,
    })
  }, [])

  return (
    <PHProvider client={posthog}>
      <PostHogPageView />
      {children}
    </PHProvider>
  )
}
