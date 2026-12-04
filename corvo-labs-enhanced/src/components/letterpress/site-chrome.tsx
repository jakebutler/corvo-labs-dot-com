'use client'

import { usePathname } from 'next/navigation'
import { EnhancedNav } from '@/components/enhanced-nav'
import { EnhancedFooter } from '@/components/enhanced-footer'
import { LetterpressNav } from './nav'
import { LetterpressFooter } from './footer'

/**
 * Route-keyed chrome. The five commercial pages (plus the sample diagnostic)
 * render the Letterpress masthead and footer inside the .lp paper wrapper;
 * the frozen blog and presentation viewers keep their current chrome
 * untouched. Static routes know their pathname at build time, so this stays
 * server-rendered.
 */

const LETTERPRESS_PREFIXES = ['/services', '/about', '/projects', '/contact']

function isLetterpress(pathname: string): boolean {
  if (pathname === '/') return true
  return LETTERPRESS_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  )
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  if (isLetterpress(pathname)) {
    return (
      <div className="lp">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <LetterpressNav />
        <main id="main">{children}</main>
        <LetterpressFooter />
      </div>
    )
  }

  return (
    <>
      <EnhancedNav />
      {children}
      <EnhancedFooter />
    </>
  )
}
