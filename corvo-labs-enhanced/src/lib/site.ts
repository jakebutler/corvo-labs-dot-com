import type { Metadata } from 'next'

/**
 * Single source of truth for the site's identity and canonical host.
 * The canonical host is corvolabs.com (non-www); www redirects to it.
 */
export const siteConfig = {
  name: 'Corvo Labs',
  url: 'https://corvolabs.com',
  ogImage: '/images/og-image.png',
} as const

export type SitePagePath = '/' | `/${string}`

/**
 * Builds consistent per-page metadata: title, description, canonical URL,
 * and Open Graph / Twitter card fields pointing at the shared OG image.
 */
export function buildPageMetadata({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: SitePagePath
}): Metadata {
  const url = path === '/' ? siteConfig.url : `${siteConfig.url}${path}`

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      type: 'website',
      locale: 'en_US',
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: siteConfig.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [siteConfig.ogImage],
    },
  }
}
