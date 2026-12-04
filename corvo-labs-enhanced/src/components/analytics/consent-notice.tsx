'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  CONSENT_STORAGE_KEY,
  isDoNotTrackEnabled,
  readStoredConsent,
  storeConsent,
} from '@/lib/consent'

/**
 * Minimal consent notice. Shows only while consent is undecided and the
 * browser is not sending Do Not Track. Choosing either option persists the
 * decision and hides the banner for good.
 */
export function ConsentNotice() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const evaluate = () => {
      const dnt = isDoNotTrackEnabled(navigator.doNotTrack)
      setVisible(readStoredConsent() === 'undecided' && !dnt)
    }
    evaluate()

    const onStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_STORAGE_KEY) evaluate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  if (!visible) return null

  const decide = (state: 'granted' | 'denied') => {
    storeConsent(state)
    setVisible(false)
  }

  return (
    <div
      role="region"
      aria-label="Cookie and analytics consent"
      className="fixed bottom-0 inset-x-0 z-50 bg-gray-900 text-white p-4 shadow-lg"
    >
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-100 text-center sm:text-left">
          We use privacy-friendly analytics to understand how the site is used, only with your
          consent. See our{' '}
          <Link href="/privacy" prefetch={false} className="underline hover:text-accent">
            privacy policy
          </Link>
          .
        </p>
        <div className="flex gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={() => decide('denied')}
            className="px-4 py-2 text-sm rounded-lg border border-gray-500 text-gray-200 hover:bg-gray-800 transition-colors"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => decide('granted')}
            className="px-4 py-2 text-sm rounded-lg bg-accent text-gray-900 font-semibold hover:bg-accent-600 transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
