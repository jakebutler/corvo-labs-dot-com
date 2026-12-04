import '../globals.css'
import LegacyChrome from '@/components/letterpress/legacy-chrome'
import { ScrollProgress } from '@/components/magicui/scroll-progress'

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
