import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import type { ProjectSummary } from '@/types/project'

const featuredCategoryLabels: Record<string, string> = {
  'absensi-cn': 'School attendance',
  ranbience: 'Ambient SVG',
  ranmotion: 'GSAP learning',
}

export function FeaturedWorkExplorer({ projects }: { projects: ProjectSummary[] }) {
  if (projects.length === 0) {
    return null
  }

  return (
    <div className="home-featured-grid">
      {projects.map((project, index) => (
        <article
          className="home-featured-card"
          key={project.slug}
          data-reveal
          data-reveal-motion={index % 2 === 0 ? 'feature-left' : 'feature-right'}
        >
          <Link
            className="home-featured-card-preview-link"
            to={'/projects/' + project.slug}
            aria-label={'Open ' + project.name + ' project details'}
          >
            <div
              className={
                project.slug === 'absensi-cn'
                  ? 'home-featured-card-preview is-cover'
                  : 'home-featured-card-preview'
              }
            >
              {project.thumbnail?.src ? (
                <ResponsiveImage
                  src={project.thumbnail.src}
                  srcSet={project.thumbnail.srcSet}
                  sizes="(max-width: 639px) calc(100vw - 2.5rem), (max-width: 899px) calc((100vw - 3.5rem) / 2), (max-width: 1199px) calc((100vw - 4rem) / 3), (max-width: 1599px) calc((100vw - 7rem) / 4), calc((100vw - 8rem) / 4)"
                  alt={project.thumbnail.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className="size-full"
                  imageClassName={`size-full object-contain${project.slug === 'absensi-cn' ? ' media-image--trim-bottom' : ''}`}
                />
              ) : (
                <span className="home-featured-card-preview-fallback" aria-hidden="true">
                  {project.name}
                </span>
              )}
            </div>
          </Link>
          <div className="home-featured-card-copy">
            <p className="folio-label">
              {featuredCategoryLabels[project.slug] ?? project.category}
            </p>
            <h3>{project.name}</h3>
            <div className="home-featured-card-actions">
              <Link to={'/projects/' + project.slug}>
                Project details <ArrowUpRight aria-hidden="true" />
              </Link>
              {project.links.demo && (
                <a href={project.links.demo} target="_blank" rel="noreferrer">
                  Live product <ArrowUpRight aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
