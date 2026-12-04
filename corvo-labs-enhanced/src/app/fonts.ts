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
})

const career = localFont({
  src: './fonts/Career-400-normal.woff2',
  weight: '400',
  style: 'normal',
  variable: '--font-career',
  display: 'swap',
})

const alegreyaSans = localFont({
  src: [
    { path: './fonts/AlegreyaSans-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/AlegreyaSans-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-alegreya',
  display: 'swap',
})

// Space Grotesk stands in for Cabinet Grotesk (the original wordmark face,
// whose woff2 files were never added to the repo). Still used by the blog
// chrome; the commercial pages use the Letterpress faces above.
const cabinetGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cabinet-grotesk',
  display: 'swap',
})

export { youngSerif, career, alegreyaSans, cabinetGrotesk }
