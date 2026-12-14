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
        <Link href="/services" prefetch={false}>Services</Link>
        <Link href="/projects" prefetch={false}>Work</Link>
        <Link href="/blog" prefetch={false}>Field notes</Link>
        <Link href="/about" prefetch={false}>About</Link>
        <Link href="/contact" prefetch={false}>Contact</Link>
        <Link href="/privacy" prefetch={false}>Privacy</Link>
      </nav>
      <p className="footer-note">
        Corvo Labs works with digital health product and growth teams on
        enrollment and onboarding, product leadership, and AI that is checked
        before it ships. Led by founder Jake Butler.
      </p>
      <p className="footer-note">© {new Date().getFullYear()} Corvo Labs</p>
    </footer>
  )
}
