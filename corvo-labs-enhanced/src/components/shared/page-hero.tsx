import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ShimmerButton } from '@/components/magicui/shimmer-button'
import { cn } from '@/lib/utils'

/**
 * Shared centered hero for the interior commercial pages. Server-rendered:
 * copy is visible in the HTML response with JavaScript disabled.
 */
export function PageHero({
  title,
  description,
  ctaLabel,
  ctaHref,
  className,
}: {
  title: React.ReactNode
  description: React.ReactNode
  ctaLabel: string
  ctaHref: string
  className?: string
}) {
  return (
    <section className={cn('min-h-[70vh] flex items-center justify-center bg-white', className)}>
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1
            className="text-display text-5xl md:text-6xl xl:text-7xl text-gray-900 mb-6"
            style={{
              fontFamily: 'var(--font-cabinet-grotesk)',
              fontWeight: 900,
              lineHeight: 0.85,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </h1>
          <p className="text-body text-xl md:text-2xl text-gray-600 leading-relaxed mb-8">
            {description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={ctaHref}>
              <ShimmerButton className="px-8 py-3 text-lg inline-flex items-center justify-center">
                <span className="text-white font-semibold">{ctaLabel}</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </ShimmerButton>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
