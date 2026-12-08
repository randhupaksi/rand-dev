import { useCallback } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { MediaPlaceholder } from '@/components/common/media-placeholder'
import { ResponsiveImage } from '@/components/common/responsive-image'
import { SectionHeading } from '@/components/ui/section-heading'
import { SnapGallery } from '@/components/common/snap-gallery'
import { getProjectBySlug } from '@/data/project-details'
import { getPublicProjects } from '@/data/projects'
import { usePageMeta } from '@/hooks/use-page-meta'
import { usePageHeroReveal } from '@/hooks/use-page-hero-reveal'
import { useReveal } from '@/hooks/use-reveal'
import { useActiveScrollIndex } from '@/hooks/use-active-scroll-index'
import NotFoundPage from '@/pages/not-found-page'

const publicProjects = getPublicProjects()

function getRecommendedProjects(currentSlug: string, limit = 4) {
  const currentIndex = publicProjects.findIndex(item => item.slug === currentSlug)
  if (currentIndex === -1) return []

  const otherProjects = [
    ...publicProjects.slice(currentIndex + 1),
    ...publicProjects.slice(0, currentIndex),
  ]
  return otherProjects.slice(0, Math.min(limit, otherProjects.length))
}

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const project = slug ? getProjectBySlug(slug) : undefined
  const recommendedProjects = project ? getRecommendedProjects(project.slug) : []
  const heroMotionRef = usePageHeroReveal<HTMLElement>(false, project?.slug)
  const pageMotionRef = useReveal<HTMLDivElement>(project?.slug)
  const chapters = project
    ? [
        { id: 'project-scope', label: 'Scope' },
        ...(project.capabilities?.length
          ? [{ id: 'project-capabilities', label: 'Features' }]
          : []),
        ...(project.technicalStack?.length
          ? [{ id: 'project-implementation', label: 'Implementation' }]
          : []),
        ...(project.gallery?.length ? [{ id: 'project-gallery', label: 'Interface' }] : []),
      ]
    : []
  const { containerRef: chapterRef, activeIndex: activeChapterIndex } =
    useActiveScrollIndex<HTMLDivElement>(chapters.length, project?.slug)
  const setCaseStudyRef = useCallback(
    (node: HTMLDivElement | null) => {
      pageMotionRef.current = node
      chapterRef.current = node
    },
    [chapterRef, pageMotionRef],
  )
  usePageMeta(project ? `${project.name} - Case study` : 'Project not found', project?.summary)
  if (!project) return <NotFoundPage />
  return (
    <div ref={setCaseStudyRef} className="editorial-page case-study">
      <header
        ref={heroMotionRef}
        className="folio-page-intro case-hero"
        data-page-hero-profile="case-study"
      >
        <div className="case-hero-copy">
          <Link className="folio-text-link" to="/projects" data-page-hero-reveal="prelude">
            <ArrowLeft size={16} aria-hidden="true" />
            All projects
          </Link>
          <p className="folio-label case-category" data-page-hero-reveal="eyebrow">
            {project.category}
            {!project.period.isPlaceholder && ` / ${project.period.value}`}
          </p>
          <h1 data-page-hero-reveal="title">{project.name}</h1>
          <p data-page-hero-reveal="copy">{project.summary}</p>
          <div className="case-links" data-page-hero-reveal="action">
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
        <figure className="case-hero-cover" data-page-hero-reveal="visual">
          <MediaPlaceholder
            src={project.thumbnail?.src}
            srcSet={project.thumbnail?.srcSet}
            sizes="(max-width: 760px) calc(100vw - 2.5rem), (max-width: 1440px) 46vw, 42rem"
            alt={project.thumbnail?.alt}
            label={project.thumbnail?.label ?? project.name}
            hint={project.thumbnail?.src ? undefined : 'Project screenshot coming soon'}
            aspect="wide"
            cropBottom={project.slug === 'absensi-cn'}
            preview
            loading="eager"
            fetchPriority="high"
            className="case-cover-visual"
          />
        </figure>
      </header>
      <nav className="case-chapter-nav" aria-label="Project case study sections">
        <span className="folio-label">Case study</span>
        <ol>
          {chapters.map((chapter, index) => (
            <li key={chapter.id} data-active={index === activeChapterIndex}>
              <a
                href={`#${chapter.id}`}
                aria-current={index === activeChapterIndex ? 'location' : undefined}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                {chapter.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <section
        id="project-scope"
        className="folio-section paper-field"
        data-scroll-item
        data-scroll-index="0"
      >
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
            <article
              key={block.title}
              data-reveal
              data-reveal-motion={index % 2 === 0 ? 'side-left' : 'side-right'}
            >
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
        <section
          id="project-capabilities"
          className="folio-section"
          data-scroll-item
          data-scroll-index={chapters.findIndex(chapter => chapter.id === 'project-capabilities')}
        >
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
            {project.capabilities.map((item, index) => (
              <article
                key={item.title}
                data-reveal
                data-reveal-motion={index % 2 === 0 ? 'side-right' : 'side-left'}
              >
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      {project.technicalStack?.length && (
        <section
          id="project-implementation"
          className="folio-section paper-field technical-stack-section"
          data-scroll-item
          data-scroll-index={chapters.findIndex(chapter => chapter.id === 'project-implementation')}
        >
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
            {project.technicalStack.map((group, index) => (
              <article
                key={group.title}
                data-reveal
                data-reveal-motion={index === 0 ? 'panel' : 'side-left'}
              >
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
        <section
          id="project-gallery"
          className="folio-section"
          data-scroll-item
          data-scroll-index={chapters.findIndex(chapter => chapter.id === 'project-gallery')}
        >
          <SectionHeading
            index="04"
            label="Product screenshots"
            title={
              <>
                Interface <em>gallery</em>
              </>
            }
          />
          <SnapGallery className="case-gallery-snap" label={`${project.name} interface gallery`}>
            {project.gallery.map((item, index) => (
              <figure key={item.label} data-reveal data-reveal-motion="image">
                <MediaPlaceholder
                  src={item.src}
                  srcSet={item.srcSet}
                  sizes="(max-width: 760px) calc(100vw - 2.5rem), 38vw"
                  alt={item.alt}
                  label={item.label}
                  hint={item.hint ?? (item.src ? undefined : 'Screenshot coming soon')}
                  cropBottom={project.slug === 'absensi-cn' && index === 0}
                  preview
                  className="case-gallery-visual"
                />
                <figcaption>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{item.label}</span>
                </figcaption>
              </figure>
            ))}
          </SnapGallery>
        </section>
      )}
      {recommendedProjects.length > 0 && (
        <section
          className="folio-section paper-field project-recommendations"
          aria-labelledby="project-recommendations-title"
        >
          <div className="project-recommendations-heading" data-section-reveal>
            <p className="folio-label" data-section-reveal-part="eyebrow">
              More selected work
            </p>
            <h2
              id="project-recommendations-title"
              data-reveal-mask
              data-section-reveal-part="title"
            >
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
                data-reveal-motion={index % 2 === 0 ? 'feature-left' : 'feature-right'}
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
                      imageClassName={`size-full object-cover${item.slug === 'absensi-cn' ? ' media-image--trim-bottom' : ''}`}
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
