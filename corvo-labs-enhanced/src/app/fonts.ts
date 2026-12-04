import localFont from 'next/font/local'
import { Space_Grotesk } from 'next/font/google'

// Letterpress type system (design pass 3, approved 2026-12-04):
// Young Serif for headlines, Career for labels/buttons, Alegreya Sans for body.
// All three are SIL OFL 1.1 faces from Jake's approved shortlist.
const youngSerif = localFont({
  src: './fonts/YoungSerif-400-normal.woff2',
  weight: '400',
  style: 'normal',
  variable: '--font-young-serif',
  display: 'swap',
  // Not preloaded: the headline repaints from the fallback a beat later, and
  // the preload budget belongs to the body font the LCP element paints in.
  preload: false,
})

const career = localFont({
  src: './fonts/Career-400-normal.woff2',
  weight: '400',
  style: 'normal',
  variable: '--font-career',
  display: 'swap',
  preload: false,
})

const alegreyaSans = localFont({
  src: [
    { path: './fonts/AlegreyaSans-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/AlegreyaSans-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-alegreya',
  display: 'swap',
  // Preloaded: this face paints the hero lede, the page's LCP element.
  preload: true,
})

// Space Grotesk stands in for Cabinet Grotesk (the original wordmark face,
// whose woff2 files were never added to the repo). Still used by the blog
// chrome; the commercial pages use the Letterpress faces above.
const cabinetGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cabinet-grotesk',
  display: 'swap',
  // Blog-chrome face only; never paints above the fold on a commercial
  // page, so its four weights must not compete with the Letterpress
  // preloads in the critical window.
  preload: false,
})

export { youngSerif, career, alegreyaSans, cabinetGrotesk }
