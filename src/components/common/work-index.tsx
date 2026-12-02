import { useState, type CSSProperties } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import type { ProfileHighlight } from '@/types/about'
import type { ProjectSummary } from '@/types/project'

type WorkIndexProps = {
  projects: ProjectSummary[]
  highlights?: ProfileHighlight[]
}

export function WorkIndex({ projects, highlights }: WorkIndexProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <div className="work-story-explorer" data-reveal>
      <div className="work-story-rail" role="group" aria-label="Select a project to explore">
        {projects.map((project, index) => {
          const isActive = index === activeIndex
          const detailsId = `work-story-details-${project.slug}`
          const highlight = highlights?.find(item => item.projectSlug === project.slug)

          return (
            <article
              key={project.slug}
              className="work-story-card"
              data-active={isActive}
              style={{ '--story-order': index } as CSSProperties}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <div className="work-story-art">
                {project.thumbnail?.src ? (
                  <ResponsiveImage
                    src={project.thumbnail.src}
                    srcSet={project.thumbnail.srcSet}
                    sizes="(max-width: 760px) 100vw, (max-width: 1100px) 38vw, 58vw"
                    alt=""
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    decoding="async"
                    className="size-full"
                    imageClassName="size-full object-cover"
                  />
                ) : (
                  <span className="work-story-fallback" aria-hidden="true">
                    {project.name}
                  </span>
                )}
                <span className="work-story-shade" aria-hidden="true" />
                <button
                  className="work-story-toggle"
                  type="button"
                  aria-label={`${isActive ? 'Showing' : 'Show'} ${project.name} project details`}
                  aria-expanded={isActive}
                  aria-controls={detailsId}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                >
                  <span className="work-story-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="work-story-name">{project.name}</span>
                  <span className="work-story-category">{project.category}</span>
                  <span className="work-story-expand" aria-hidden="true">
                    <Plus />
                  </span>
                </button>
              </div>
              <div id={detailsId} className="work-story-details" hidden={!isActive}>
                {highlight ? <p className="work-story-fact">{highlight.fact}</p> : null}
                <p>{highlight?.description ?? project.summary}</p>
                {!highlight ? (
                  <ul aria-label={`${project.name} focus areas`}>
                    {project.focusAreas.slice(0, 2).map(area => (
                      <li key={area}>{area}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="work-story-actions">
                  <Link to={`/projects/${project.slug}`}>
                    Read case study <ArrowUpRight aria-hidden="true" />
                  </Link>
                  {project.links.demo ? (
                    <a href={project.links.demo} target="_blank" rel="noreferrer">
                      Live product <ArrowUpRight aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <div className="work-story-status" aria-live="polite" aria-atomic="true">
        <span className="folio-label">
          {String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </span>
        <span>{projects[activeIndex]?.name}</span>
        <span className="work-story-status-track" aria-hidden="true">
          <span style={{ width: `${((activeIndex + 1) / projects.length) * 100}%` }} />
        </span>
      </div>
    </div>
  )
}
