'use client'

import { EnhancedNav } from '@/components/enhanced-nav'
import { EnhancedFooter } from '@/components/enhanced-footer'

/**
 * The legacy chrome for routes the Letterpress rebuild does not cover
 * (frozen blog, presentation viewers). Kept in its own module so
 * site-chrome can load it dynamically and framer-motion stays out of the
 * commercial pages' initial bundle.
 */
export default function LegacyChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <EnhancedNav />
      {children}
      <EnhancedFooter />
    </>
  )
}
