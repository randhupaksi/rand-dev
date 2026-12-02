import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import type { ProjectSummary } from '@/types/project'

export function FeaturedWorkExplorer({ projects }: { projects: ProjectSummary[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const panelRef = useRef<HTMLDivElement>(null)
  const previousSlug = useRef(projects[0]?.slug)
  const project = projects[activeIndex]

  useLayoutEffect(() => {
    const panel = panelRef.current

    if (!panel || previousSlug.current === project?.slug) {
      return
    }

    previousSlug.current = project?.slug

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    gsap.fromTo(
      panel,
      { autoAlpha: 0.55, y: 10 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.38,
        ease: 'power3.out',
        clearProps: 'opacity,transform,visibility',
      },
    )

    return () => gsap.killTweensOf(panel)
  }, [project?.slug])

  if (!project) {
    return null
  }

  const focusNextTab = (nextIndex: number) => {
    const normalizedIndex = (nextIndex + projects.length) % projects.length
    setActiveIndex(normalizedIndex)
    tabRefs.current[normalizedIndex]?.focus()
  }

  return (
    <div className="home-featured-work" data-reveal>
      <div
        ref={panelRef}
        id="featured-project-panel"
        className="home-featured-preview"
        role="tabpanel"
        aria-labelledby={`featured-project-tab-${project.slug}`}
      >
        <Link
          className="home-featured-visual-link"
          to={`/projects/${project.slug}`}
          aria-label={`Open ${project.name} case study`}
        >
          <div className="home-featured-visual">
            {project.thumbnail?.src ? (
              <ResponsiveImage
                src={project.thumbnail.src}
                srcSet={project.thumbnail.srcSet}
                sizes="(max-width: 760px) calc(100vw - 2.5rem), (max-width: 1100px) 90vw, 54vw"
                alt={project.thumbnail.alt}
                loading="lazy"
                decoding="async"
                className="size-full"
                imageClassName="size-full object-cover"
              />
            ) : (
              <span className="home-featured-visual-fallback" aria-hidden="true">
                {project.name}
              </span>
            )}
            <span className="home-featured-number" aria-hidden="true">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span className="home-featured-visual-arrow" aria-hidden="true">
              <ArrowUpRight />
            </span>
          </div>
        </Link>
        <div className="home-featured-copy">
          <p className="folio-label">{project.category}</p>
          <h3>{project.name}</h3>
          <p className="home-featured-summary">{project.summary}</p>
          <ul className="home-featured-focus" aria-label="Project focus">
            {project.focusAreas.slice(0, 3).map(area => (
              <li key={area}>{area}</li>
            ))}
          </ul>
          <div className="home-featured-actions">
            <Link to={`/projects/${project.slug}`}>
              Case study <ArrowUpRight aria-hidden="true" />
            </Link>
            {project.links.demo && (
              <a href={project.links.demo} target="_blank" rel="noreferrer">
                Live product <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div
        className="home-featured-selector"
        role="tablist"
        aria-label="Choose a featured project"
        aria-orientation="vertical"
      >
        {projects.map((item, index) => (
          <button
            key={item.slug}
            ref={element => {
              tabRefs.current[index] = element
            }}
            id={`featured-project-tab-${item.slug}`}
            className="home-featured-tab"
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-controls="featured-project-panel"
            tabIndex={index === activeIndex ? 0 : -1}
            onClick={() => setActiveIndex(index)}
            onKeyDown={event => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                event.preventDefault()
                focusNextTab(index + 1)
              } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                event.preventDefault()
                focusNextTab(index - 1)
              } else if (event.key === 'Home') {
                event.preventDefault()
                focusNextTab(0)
              } else if (event.key === 'End') {
                event.preventDefault()
                focusNextTab(projects.length - 1)
              }
            }}
          >
            <span className="home-featured-tab-number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="home-featured-tab-copy">
              <span className="folio-label">{item.category}</span>
              <span className="home-featured-tab-title">{item.name}</span>
              <span className="home-featured-tab-hint">
                {index === activeIndex ? 'Viewing project' : 'View project'}
              </span>
            </span>
            <ArrowRight className="home-featured-tab-arrow" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  )
}
