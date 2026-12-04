import '../../styles/letterpress.css'
import { LetterpressNav } from '@/components/letterpress/nav'
import { LetterpressFooter } from '@/components/letterpress/footer'
import { CrowSprite } from '@/components/letterpress/crow'
import { RevealIsland } from '@/components/letterpress/reveal'

/**
 * Chrome for the five commercial pages and the sample diagnostic. A server
 * layout: the nav, footer and sprite ship zero route-classification JS, and
 * only the interactive islands (mobile nav disclosure, contact form) are
 * client components. Route groups don't affect URLs, so every commercial
 * route keeps its address.
 */
export default function LetterpressLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="lp">
      <CrowSprite />
      <a href="#main" className="skip">
        Skip to content
      </a>
      <LetterpressNav />
      <main id="main">{children}</main>
      <LetterpressFooter />
      <RevealIsland />
    </div>
  )
}
