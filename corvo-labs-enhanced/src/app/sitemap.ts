import { MetadataRoute } from 'next'
import { getBlogPosts } from '@/lib/blog'

const baseUrl = 'https://corvolabs.com'

// No lastModified on static routes: a build timestamp would claim every page
// changed on every deploy, and Google ignores lastmod it finds unreliable.
const staticRoutes: MetadataRoute.Sitemap = [
  {
    url: baseUrl,
    changeFrequency: 'monthly',
    priority: 1,
  },
  {
    url: `${baseUrl}/about`,
    changeFrequency: 'yearly',
    priority: 0.8,
  },
  {
    url: `${baseUrl}/services`,
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    url: `${baseUrl}/projects`,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    url: `${baseUrl}/projects/sample-enrollment-diagnostic`,
    changeFrequency: 'monthly',
    priority: 0.6,
  },
  {
    url: `${baseUrl}/contact`,
    changeFrequency: 'yearly',
    priority: 0.7,
  },
  {
    url: `${baseUrl}/privacy`,
    changeFrequency: 'yearly',
    priority: 0.3,
  },
  {
    url: `${baseUrl}/blog`,
    changeFrequency: 'weekly',
    priority: 0.6,
  },
  {
    url: `${baseUrl}/raven-lab`,
    changeFrequency: 'yearly',
    priority: 0.4,
  },
]

// Generated from the content directory so new articles are picked up
// without editing this file. Drafts are excluded to match the blog listing.
export default function sitemap(): MetadataRoute.Sitemap {
  const blogRoutes: MetadataRoute.Sitemap = getBlogPosts()
    .filter((post) => post.published)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      ...(post.date ? { lastModified: new Date(post.date) } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }))

  return [...staticRoutes, ...blogRoutes]
}
