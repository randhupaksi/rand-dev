import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { MediaPlaceholder } from '@/components/common/media-placeholder'
import { ResponsiveImage } from '@/components/common/responsive-image'
import { SectionHeading } from '@/components/ui/section-heading'
import { getProjectBySlug } from '@/data/project-details'
import { projects } from '@/data/projects'
import { usePageMeta } from '@/hooks/use-page-meta'
import { useReveal } from '@/hooks/use-reveal'
import NotFoundPage from '@/pages/not-found-page'

function getRecommendedProjects(currentSlug: string, limit = 4) {
  const currentIndex = projects.findIndex(item => item.slug === currentSlug)
  if (currentIndex === -1) return []

  const otherProjects = [...projects.slice(currentIndex + 1), ...projects.slice(0, currentIndex)]
  return otherProjects.slice(0, Math.min(limit, otherProjects.length))
}

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const project = slug ? getProjectBySlug(slug) : undefined
  const recommendedProjects = project ? getRecommendedProjects(project.slug) : []
  const pageMotionRef = useReveal<HTMLDivElement>(project?.slug)
  usePageMeta(project ? `${project.name} — Case study` : 'Project not found', project?.summary)
  if (!project) return <NotFoundPage />
  return (
    <div ref={pageMotionRef} className="editorial-page case-study">
      <header className="folio-page-intro case-hero">
        <div className="case-hero-copy">
          <Link className="folio-text-link" to="/projects" data-reveal>
            <ArrowLeft size={16} aria-hidden="true" />
            All projects
          </Link>
          <p className="folio-label case-category" data-reveal>
            {project.category} /{' '}
            {project.period.isPlaceholder ? 'Timeline not published' : project.period.value}
            {project.status === 'draft' ? ' / Case study in progress' : ''}
          </p>
          <h1 data-reveal-mask>{project.name}</h1>
          <p data-reveal>{project.summary}</p>
          <div className="case-links" data-reveal>
            {project.links.demo && (
              <a
                className="folio-text-link"
                href={project.links.demo}
                target="_blank"
                rel="noreferrer"
              >
                View live product <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
            {project.links.repository && (
              <a
                className="folio-text-link"
                href={project.links.repository}
                target="_blank"
                rel="noreferrer"
              >
                Repository <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <figure className="case-hero-cover" data-reveal>
          <MediaPlaceholder
            src={project.thumbnail?.src}
            srcSet={project.thumbnail?.srcSet}
            sizes="(max-width: 760px) calc(100vw - 2.5rem), (max-width: 1440px) 46vw, 42rem"
            alt={project.thumbnail?.alt}
            label={project.thumbnail?.label ?? project.name}
            hint={project.thumbnail?.src ? undefined : 'Project screenshot coming soon'}
            aspect="wide"
            preview
            loading="eager"
            fetchPriority="high"
            className="case-cover-visual"
          />
        </figure>
      </header>
      <section className="folio-section paper-field">
        <SectionHeading
          index="01"
          label="Project details"
          title={
            <>
              Features & technical <em>scope</em>
            </>
          }
        />
        <div className="case-narrative">
          {project.caseStudy.map((block, index) => (
            <article key={block.title} data-reveal>
              <span className="folio-label">/0{index + 1}</span>
              <h2>{block.title}</h2>
              <p>
                {block.isPlaceholder && <span className="draft-note">Draft · </span>}
                {block.body}
              </p>
            </article>
          ))}
        </div>
      </section>
      {project.capabilities?.length && (
        <section className="folio-section">
          <SectionHeading
            index="02"
            label="Product features"
            title={
              <>
                Core <em>capabilities</em>
              </>
            }
          />
          <div className="skill-list">
            {project.capabilities.map(item => (
              <article key={item.title} data-reveal>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      {project.technicalStack?.length && (
        <section className="folio-section paper-field technical-stack-section">
          <SectionHeading
            index="03"
            label="Implementation"
            title={
              <>
                Stack & <em>architecture</em>
              </>
            }
          />
          <div className="skill-list technical-stack-list">
            {project.technicalStack.map(group => (
              <article key={group.title} data-reveal>
                <h3>{group.title}</h3>
                <div>
                  <p>{group.description}</p>
                  <ul className="technical-stack-items" aria-label={`${group.title} stack`}>
                    {group.items.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {project.gallery?.length && (
        <section className="folio-section">
          <SectionHeading
            index="04"
            label="Product screenshots"
            title={
              <>
                Interface <em>gallery</em>
              </>
            }
          />
          <div className="case-gallery">
            {project.gallery.map((item, index) => (
              <figure key={item.label} data-reveal>
                <MediaPlaceholder
                  src={item.src}
                  srcSet={item.srcSet}
                  sizes="(max-width: 760px) calc(100vw - 2.5rem), 38vw"
                  alt={item.alt}
                  label={item.label}
                  hint={item.hint ?? (item.src ? undefined : 'Screenshot coming soon')}
                  preview
                  className="case-gallery-visual"
                />
                <figcaption>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{item.label}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {recommendedProjects.length > 0 && (
        <section
          className="folio-section paper-field project-recommendations"
          aria-labelledby="project-recommendations-title"
        >
          <div className="project-recommendations-heading">
            <p className="folio-label">More selected work</p>
            <h2 id="project-recommendations-title" data-reveal-mask>
              See another <em>project</em>
            </h2>
          </div>
          <div className="project-recommendation-grid">
            {recommendedProjects.map((item, index) => (
              <Link
                className="project-recommendation-card"
                key={item.slug}
                to={`/projects/${item.slug}`}
                aria-label={`View ${item.name} project`}
                data-reveal
              >
                <span className="project-recommendation-image">
                  {item.thumbnail?.src && (
                    <ResponsiveImage
                      src={item.thumbnail.src}
                      srcSet={item.thumbnail.srcSet}
                      sizes="(max-width: 760px) calc(100vw - 2.5rem), 24vw"
                      alt={item.thumbnail.alt}
                      loading="lazy"
                      decoding="async"
                      className="size-full"
                      imageClassName="size-full object-cover"
                    />
                  )}
                  <span className="project-recommendation-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="project-recommendation-arrow" aria-hidden="true">
                    <ArrowUpRight size={18} />
                  </span>
                </span>
                <span className="project-recommendation-copy">
                  <span className="folio-label">{item.category}</span>
                  <span className="project-recommendation-title">{item.name}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
