import Link from 'next/link'

/**
 * Letterpress footer: wordmark, route links, and the studio line. Server
 * component; the nav owns primary navigation.
 */

export function LetterpressFooter() {
  return (
    <footer className="footer">
      <div className="fwm">Corvo Labs</div>
      <nav className="footer-links" aria-label="Footer">
        <Link href="/services">Services</Link>
        <Link href="/projects">Projects</Link>
        <Link href="/blog">Field notes</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/privacy">Privacy</Link>
      </nav>
      <p className="footer-note">
        Corvo Labs: digital health product and growth consulting. The
        Enrollment Diagnostic, delivery sprints, and AI feature readiness,
        led by founder Jake Butler.
      </p>
      <p className="footer-note">© {new Date().getFullYear()} Corvo Labs</p>
    </footer>
  )
}
