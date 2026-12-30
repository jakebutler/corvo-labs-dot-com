import '../globals.css'
import type { Metadata } from 'next'
import LegacyChrome from '@/components/letterpress/legacy-chrome'
import { ScrollProgress } from '@/components/magicui/scroll-progress'

// Presentation viewers and debug pages are reached by direct link, not search.
// Without this they inherit the homepage title and get indexed as near-duplicates.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/**
 * Chrome for the routes the Letterpress rebuild does not cover (frozen
 * blog, presentation viewers, debug pages): the legacy framer-motion nav
 * and footer, unchanged. A server layout — no route-classification JS.
 */
export default function LegacyLayout({ children }: { children: React.ReactNode }) {
  return (
    <LegacyChrome>
      <ScrollProgress />
      {children}
    </LegacyChrome>
  )
}
