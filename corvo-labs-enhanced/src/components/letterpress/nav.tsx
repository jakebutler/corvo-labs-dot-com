'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Crow } from './crow'

/**
 * Letterpress masthead: wordmark crow, page links, and the "Start with a
 * Diagnostic" call to action. Client island only for the mobile disclosure
 * and current-path marking; every link is a real route.
 */

const LINKS = [
  { href: '/services', label: 'Services' },
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Field notes' },
  { href: '/about', label: 'About' },
] as const

export function LetterpressNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="lp-nav">
      <Link href="/" className="wordmark" aria-label="Corvo Labs — home">
        <span className="wm-crow" aria-hidden="true">
          <Crow width={40} ariaHidden />
        </span>
        Corvo Labs
      </Link>

      <nav className="nav-links" aria-label="Site">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={isCurrent(href) ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
        <Link href="/contact" prefetch={false} className="cta-mini">
          Start with a Diagnostic
        </Link>
      </nav>

      <button
        type="button"
        className="nav-burger"
        aria-expanded={open}
        aria-controls="lp-mobile-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
      >
        <i />
        <i />
        <i />
      </button>

      {open && (
        <nav id="lp-mobile-nav" className="nav-mobile" aria-label="Site menu">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)}>
            Start with a Diagnostic
          </Link>
        </nav>
      )}
    </header>
  )
}
