import { Inter, JetBrains_Mono, Playfair_Display } from 'next/font/google'

/**
 * Field Guide faces, scoped to the /blog route only (OD-3 assumption 3).
 * The commercial Letterpress pages keep their own approved type system, so
 * these load as CSS variables applied by the Field Guide wrapper — the root
 * layout and every other page are untouched.
 */
export const fgSerif = Playfair_Display({
    subsets: ['latin'],
    weight: ['500', '600'],
    style: ['normal', 'italic'],
    variable: '--fg-font-serif',
})

export const fgSans = Inter({
    subsets: ['latin'],
    variable: '--fg-font-sans',
})

export const fgMono = JetBrains_Mono({
    subsets: ['latin'],
    variable: '--fg-font-mono',
})

export const fgFontVariables = `${fgSerif.variable} ${fgSans.variable} ${fgMono.variable}`
