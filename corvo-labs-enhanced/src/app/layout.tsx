import './globals.css'
import '../styles/letterpress.css'
import { cn } from '@/lib/utils'
import type { Metadata, Viewport } from 'next'
import { SiteChrome } from '@/components/letterpress/site-chrome'
import {
  youngSerif,
  career,
  alegreyaSans,
  cabinetGrotesk,
} from './fonts'
import { ScrollProgress } from '@/components/magicui/scroll-progress'
import { PostHogProvider } from '@/components/analytics/posthog-provider'
import { ConsentNotice } from '@/components/analytics/consent-notice'

export const metadata: Metadata = {
  metadataBase: new URL('https://corvolabs.com'),
  title: 'Corvo Labs - AI Consulting & Healthcare Technology Solutions',
  description: 'Transform your workflows with responsible AI. Corvo Labs delivers sophisticated AI solutions for healthcare and SMB teams with measurable results.',
  keywords: ['AI consulting', 'workflow automation', 'healthcare AI', 'SMB AI solutions'],
  openGraph: {
    title: 'Corvo Labs - AI Consulting & Healthcare Technology',
    description: 'Transform your workflows with responsible AI. Corvo Labs delivers sophisticated AI solutions for healthcare and SMB teams.',
    type: 'website',
    locale: 'en_US',
    url: 'https://corvolabs.com',
    siteName: 'Corvo Labs',
    images: ['/images/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Corvo Labs - AI Consulting & Healthcare Technology Solutions',
    description: 'Transform your workflows with responsible AI. Corvo Labs delivers sophisticated AI solutions for healthcare and SMB teams.',
    creator: '@corvolabs',
    images: ['/images/og-image.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script
          data-harbor-site="nd7b9hfs46qqxvvvq7g4t17jv183aq40"
          src="https://outgoing-oyster-428.convex.site/api/harbor-seo.js?siteId=nd7b9hfs46qqxvvvq7g4t17jv183aq40"
          async
        />
      </head>
      <body className={cn(
        "min-h-screen bg-white text-gray-900 antialiased",
        cabinetGrotesk.variable,
        youngSerif.variable,
        career.variable,
        alegreyaSans.variable,
      )}>
        <PostHogProvider>
        <ConsentNotice />
        <SiteChrome>
          {children}
        </SiteChrome>
        <ScrollProgress />
        </PostHogProvider>
      </body>
    </html>
  )
}
