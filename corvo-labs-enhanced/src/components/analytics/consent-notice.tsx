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
    <div role="region" aria-label="Cookie and analytics consent" className="cn-bar">
      <div className="cn-inner">
        <p className="cn-text">
          We use privacy-friendly analytics to understand how the site is used, only with your
          consent. See our{' '}
          <Link href="/privacy" prefetch={false}>
            privacy policy
          </Link>
          .
        </p>
        <div className="cn-actions">
          <button type="button" onClick={() => decide('denied')} className="cn-btn">
            Decline
          </button>
          <button type="button" onClick={() => decide('granted')} className="cn-btn-primary">
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
