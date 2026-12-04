import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/site'
import { HomeHero } from '@/components/home/hero'
import { HomeExpertise } from '@/components/home/expertise'
import { HomeClosingCta } from '@/components/home/closing-cta'

export const metadata: Metadata = buildPageMetadata({
  title: 'Corvo Labs — Healthcare Technology, Delivered Hands-On',
  description:
    'We architect intelligent solutions that blend cutting-edge AI with deep healthcare expertise, creating measurable improvements in efficiency and patient outcomes.',
  path: '/',
})

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900 overflow-hidden">
      <HomeHero />
      <HomeExpertise />
      <HomeClosingCta />
    </main>
  )
}
