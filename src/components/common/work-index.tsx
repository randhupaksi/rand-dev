import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import type { ProjectSummary } from '@/types/project'

export function WorkIndex({ projects }: { projects: ProjectSummary[] }) {
  return (
    <ol className="work-index-list">
      {projects.map((project, index) => (
        <li
          key={project.slug}
          className={project.thumbnail?.src ? 'has-image' : undefined}
          data-reveal
        >
          <span className="work-index-number">{String(index + 1).padStart(2, '0')}</span>
          <div className="work-index-title">
            <span className="folio-label">{project.category}</span>
            <h3>
              <Link to={`/projects/${project.slug}`}>{project.name}</Link>
            </h3>
          </div>
          <p>{project.summary}</p>
          <span className="work-index-stack">{project.stack.slice(0, 3).join(' / ')}</span>
          {project.thumbnail?.src && (
            <figure className="work-index-image">
              <ResponsiveImage
                src={project.thumbnail.src}
                srcSet={project.thumbnail.srcSet}
                sizes="(max-width: 900px) calc(100vw - 3rem), 18vw"
                alt={project.thumbnail.alt}
                loading="lazy"
                decoding="async"
                className="size-full"
                imageClassName="size-full object-cover"
              />
            </figure>
          )}
          <Link
            className="work-index-open"
            to={`/projects/${project.slug}`}
            aria-label={`Open ${project.name}`}
          >
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ol>
  )
}
