import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { FaviconMark } from '@/components/common/favicon-mark'
import { usePageMeta } from '@/hooks/use-page-meta'
import { usePageHeroReveal } from '@/hooks/use-page-hero-reveal'
import { useReveal } from '@/hooks/use-reveal'

export default function NotFoundPage() {
  usePageMeta()
  const heroMotionRef = usePageHeroReveal<HTMLElement>()
  const pageMotionRef = useReveal<HTMLElement>()

  return (
    <section
      ref={pageMotionRef}
      className="folio-section not-found"
      aria-labelledby="not-found-title"
    >
      <article ref={heroMotionRef} className="not-found-panel" data-page-hero-profile="not-found">
        <div className="not-found-mark" aria-hidden="true" data-page-hero-reveal="visual">
          <span className="not-found-mark-label">ROUTE / 404</span>
          <strong className="not-found-mark-code">404</strong>
          <FaviconMark className="not-found-brand-mark" />
          <span className="not-found-mark-caption">PAGE NOT IN INDEX</span>
        </div>

        <div className="not-found-copy">
          <p className="folio-label" data-page-hero-reveal="eyebrow">
            404 / A small detour
          </p>
          <h1 id="not-found-title" data-page-hero-reveal="title">
            This page took a different <em>turn</em>
          </h1>
          <p data-page-hero-reveal="copy">
            The link may have moved. There’s still plenty to explore.
          </p>
          <div className="not-found-actions" data-page-hero-reveal="action">
            <Link className="not-found-primary" to="/">
              Back home <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    </section>
  )
}
