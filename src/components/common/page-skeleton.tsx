import { useLocation } from 'react-router-dom'
import { ExperiencePageSkeleton } from '@/components/common/experience-page-skeleton'
import { profileHighlights, skillGroups } from '@/data/about'
import {
  getHomeFeaturedProjects,
  getPublicProjects,
  isPublicProjectSlug,
  projectExplorerSlugs,
} from '@/data/projects'
import type { ProjectSummary } from '@/types/project'

const publicProjects = getPublicProjects()
const homeProjects = getHomeFeaturedProjects()
const projectExplorerProjects = projectExplorerSlugs.flatMap(slug => {
  const project = publicProjects.find(item => item.slug === slug)
  return project ? [project] : []
})
const highlightProjects = profileHighlights.flatMap(highlight => {
  const project = publicProjects.find(({ slug }) => slug === highlight.projectSlug)
  return project ? [project] : []
})
const lineWidths = [
  'page-skeleton-line--full',
  'page-skeleton-line--wide',
  'page-skeleton-line--short',
]

function Shape({ className = '' }: { className?: string }) {
  return <span className={`page-skeleton-shape ${className}`} />
}

function Lines({ count = 3, className = '' }: { count?: number; className?: string }) {
  return (
    <div className={`page-skeleton-lines ${className}`}>
      {Array.from({ length: count }, (_, index) => (
        <Shape
          key={index}
          className={`page-skeleton-line ${lineWidths[index % lineWidths.length]}`}
        />
      ))}
    </div>
  )
}

function SectionHeading() {
  return (
    <div className="page-skeleton-section-heading">
      <Shape className="page-skeleton-eyebrow" />
      <Shape className="page-skeleton-section-title" />
    </div>
  )
}

function HomeSkeleton() {
  return (
    <div className="page-skeleton-home">
      <section className="home-cover page-skeleton-home-cover">
        <Shape className="page-skeleton-home-brand-mark" />
        <div className="home-cover-copy page-skeleton-home-copy">
          <Shape className="page-skeleton-eyebrow" />
          <Shape className="page-skeleton-greeting" />
          <div className="page-skeleton-home-title">
            <Shape className="page-skeleton-title" />
            <Shape className="page-skeleton-title page-skeleton-title--wide" />
          </div>
          <div className="home-cover-bottom page-skeleton-home-bottom">
            <Lines count={3} />
            <Shape className="page-skeleton-arrow" />
          </div>
        </div>

        <div className="home-cover-profile page-skeleton-home-profile">
          <figure className="home-cover-portrait">
            <div className="cover-portrait-image page-skeleton-portrait">
              <span className="page-skeleton-monogram">R</span>
              <Shape className="page-skeleton-home-portrait-image" />
              <Shape className="page-skeleton-portrait-side" />
            </div>
            <figcaption>
              <Shape className="page-skeleton-caption" />
              <Shape className="page-skeleton-caption page-skeleton-caption--short" />
            </figcaption>
          </figure>
          <div className="cover-profile-links page-skeleton-socials">
            {Array.from({ length: 3 }, (_, index) => (
              <Shape key={index} className="page-skeleton-social" />
            ))}
          </div>
        </div>

        <div className="cover-baseline page-skeleton-baseline">
          <Shape className="page-skeleton-baseline-copy" />
          <Shape className="page-skeleton-baseline-copy page-skeleton-baseline-copy--short" />
        </div>
      </section>

      <section className="home-work-section page-skeleton-home-work">
        <div className="home-work-heading">
          <Shape className="page-skeleton-eyebrow" />
          <div>
            <div className="page-skeleton-title-lines">
              <Shape className="page-skeleton-title" />
              <Shape className="page-skeleton-title page-skeleton-title--short" />
            </div>
            <Lines count={3} />
          </div>
        </div>
        <ProjectHighlightsSkeleton projects={homeProjects} />
        <div className="page-skeleton-index-link">
          <Shape className="page-skeleton-link-copy" />
          <Shape className="page-skeleton-arrow page-skeleton-arrow--small" />
        </div>
      </section>

      <section className="home-manifesto page-skeleton-manifesto">
        <div className="manifesto-index">
          <Shape className="page-skeleton-eyebrow" />
          <Shape className="page-skeleton-manifesto-mark" />
        </div>
        <div className="manifesto-content">
          <div className="page-skeleton-title-lines">
            <Shape className="page-skeleton-title page-skeleton-title--manifesto" />
            <Shape className="page-skeleton-title page-skeleton-title--manifesto-short" />
          </div>
          <div className="manifesto-details">
            <div className="manifesto-position">
              <Shape className="page-skeleton-subheading" />
              <Shape className="page-skeleton-eyebrow" />
            </div>
            <Lines count={3} />
            <Shape className="page-skeleton-action" />
          </div>
        </div>
      </section>

      <section className="home-capabilities page-skeleton-capabilities">
        <header className="capability-heading">
          <Shape className="page-skeleton-eyebrow" />
          <Shape className="page-skeleton-title page-skeleton-section-title" />
          <Lines count={2} />
        </header>
        <div className="capability-list">
          {Array.from({ length: 3 }, (_, index) => (
            <article key={index}>
              <Shape className="page-skeleton-number" />
              <Shape className="page-skeleton-subheading" />
              <div>
                <Lines count={2} />
                <Shape className="page-skeleton-tagline" />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-toolkit page-skeleton-toolkit">
        <header className="home-toolkit-heading">
          <Shape className="page-skeleton-eyebrow" />
          <div className="page-skeleton-title-lines">
            <Shape className="page-skeleton-title" />
            <Shape className="page-skeleton-title page-skeleton-title--short" />
          </div>
        </header>
        <div className="toolkit-grid">
          <article className="toolkit-panel toolkit-panel--build">
            <div className="toolkit-panel-heading">
              <Shape className="page-skeleton-eyebrow" />
              <Shape className="page-skeleton-tool-heading page-skeleton-tool-heading--build" />
              <Shape className="page-skeleton-tool-intro" />
            </div>
            <div className="toolkit-build-content">
              <div className="toolkit-build-core">
                {Array.from({ length: 2 }, (_, index) => (
                  <div className="toolkit-build-feature" key={index}>
                    <Shape className="page-skeleton-tool-index" />
                    <Shape className="page-skeleton-tool-name page-skeleton-tool-name--core" />
                    <Shape className="page-skeleton-tool-detail" />
                  </div>
                ))}
              </div>
              <ul className="toolkit-build-support">
                {Array.from({ length: 3 }, (_, index) => (
                  <li key={index}>
                    <Shape className="page-skeleton-tool-name" />
                    <Shape className="page-skeleton-tool-detail" />
                  </li>
                ))}
              </ul>
            </div>
            <UsedInSkeleton count={2} />
          </article>
          <article className="toolkit-panel toolkit-panel--data">
            <div className="toolkit-panel-heading">
              <Shape className="page-skeleton-eyebrow" />
              <Shape className="page-skeleton-tool-heading" />
              <Shape className="page-skeleton-tool-intro" />
            </div>
            <ul className="toolkit-layer-list">
              {Array.from({ length: 5 }, (_, index) => (
                <li key={index}>
                  <Shape className="page-skeleton-tool-index" />
                  <Shape className="page-skeleton-tool-name" />
                </li>
              ))}
            </ul>
            <UsedInSkeleton count={2} />
          </article>
          <article className="toolkit-panel toolkit-panel--design">
            <div className="toolkit-panel-heading">
              <Shape className="page-skeleton-eyebrow" />
              <Shape className="page-skeleton-tool-heading page-skeleton-tool-heading--design" />
              <Shape className="page-skeleton-tool-intro" />
            </div>
            <div className="toolkit-design-content">
              <ul className="toolkit-design-list">
                {Array.from({ length: 3 }, (_, index) => (
                  <li key={index}>
                    <Shape className="page-skeleton-tool-index" />
                    <Shape className="page-skeleton-tool-name" />
                  </li>
                ))}
              </ul>
            </div>
            <UsedInSkeleton count={3} />
          </article>
        </div>
      </section>

      <section className="home-process page-skeleton-process">
        <header className="process-heading">
          <Shape className="page-skeleton-eyebrow" />
          <div className="page-skeleton-title-lines">
            <Shape className="page-skeleton-title" />
            <Shape className="page-skeleton-title page-skeleton-title--short" />
          </div>
        </header>
        <ol className="process-list">
          {Array.from({ length: 4 }, (_, index) => (
            <li key={index}>
              <Shape className="page-skeleton-process-marker" />
              <div>
                <Shape className="page-skeleton-subheading" />
                <Lines count={2} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-contact page-skeleton-home-contact">
        <div className="contact-orbit" aria-hidden="true">
          <Shape className="page-skeleton-contact-mark" />
        </div>
        <Shape className="page-skeleton-eyebrow" />
        <div className="page-skeleton-title-lines">
          <Shape className="page-skeleton-title page-skeleton-title--contact" />
          <Shape className="page-skeleton-title page-skeleton-title--contact-short" />
        </div>
        <div className="home-contact-bottom">
          <Lines count={2} />
          <div className="page-skeleton-contact-actions">
            <Shape className="page-skeleton-button" />
            <Shape className="page-skeleton-button page-skeleton-button--secondary" />
          </div>
        </div>
      </section>
    </div>
  )
}

function UsedInSkeleton({ count }: { count: number }) {
  return (
    <div className="toolkit-used-in page-skeleton-used-in">
      <Shape className="page-skeleton-used-label" />
      <ul className="toolkit-project-links">
        {Array.from({ length: count }, (_, index) => (
          <li key={index}>
            <Shape className="page-skeleton-used-link" />
          </li>
        ))}
      </ul>
    </div>
  )
}

function StoryCardSkeleton({
  index,
  active = false,
  showProjectMark = false,
  projectHighlight = false,
}: {
  index: number
  active?: boolean
  showProjectMark?: boolean
  projectHighlight?: boolean
}) {
  return (
    <article
      className={
        'work-story-card page-skeleton-story-card' +
        (projectHighlight ? ' work-story-card--project-highlight' : '')
      }
      data-work-story-card
      data-work-story-index={index}
      data-active={active}
      aria-hidden="true"
    >
      <div className="work-story-surface">
        <div className="work-story-art">
          <Shape className="page-skeleton-story-media" />
        </div>
        <span className="work-story-shade" />
      </div>
      <div
        className={
          showProjectMark
            ? 'work-story-heading'
            : 'work-story-toggle' +
              (projectHighlight ? ' work-story-toggle--project-highlight' : '')
        }
      >
        <Shape className="work-story-index page-skeleton-story-index" />
        {projectHighlight ? (
          <span className="project-highlight-copy">
            <Shape className="work-story-name page-skeleton-story-name" />
            <span className="work-story-teaser page-skeleton-story-teaser" aria-hidden="true">
              <Shape />
              <Shape />
            </span>
            <Shape className="work-story-category page-skeleton-story-category" />
          </span>
        ) : (
          <>
            <Shape className="work-story-name page-skeleton-story-name" />
            <Shape className="work-story-category page-skeleton-story-category" />
          </>
        )}
        {projectHighlight ? (
          <Shape className="work-story-project-mark page-skeleton-work-story-project-mark" />
        ) : null}
        {showProjectMark ? (
          <Shape className="work-story-project-mark page-skeleton-story-mark" />
        ) : (
          <Shape className="work-story-expand page-skeleton-story-expand" />
        )}
      </div>
      {active && (
        <div className="work-story-details page-skeleton-story-details">
          <Lines count={2} />
          <ul className="work-story-details-focus-areas">
            <li>
              <Shape className="page-skeleton-story-focus" />
            </li>
            <li>
              <Shape className="page-skeleton-story-focus" />
            </li>
          </ul>
          <div className="work-story-actions">
            <Shape className="page-skeleton-action" />
            <Shape className="page-skeleton-action page-skeleton-action--short" />
          </div>
        </div>
      )}
    </article>
  )
}

function StoryStatusSkeleton() {
  return (
    <div className="work-story-status">
      <Shape className="page-skeleton-story-status-count" />
      <Shape className="page-skeleton-story-status-name" />
      <span className="work-story-status-track" aria-hidden="true">
        <span />
      </span>
    </div>
  )
}

function ProjectHighlightsSkeleton({ projects }: { projects: ProjectSummary[] }) {
  const projectRows = Array.from({ length: Math.ceil(projects.length / 3) }, (_, rowIndex) =>
    projects.slice(rowIndex * 3, rowIndex * 3 + 3).map((project, index) => ({
      project,
      index: rowIndex * 3 + index,
    })),
  )

  return (
    <div className="work-story-explorer work-story-explorer--project-highlights page-skeleton-project-highlights">
      <div className="work-story-rail work-story-rail--rows" role="group">
        {projectRows.map((row, rowIndex) => (
          <div
            key={`project-row-${rowIndex}`}
            className="work-story-row work-story-row--project-highlights"
            role="group"
            aria-label={`Featured projects ${rowIndex * 3 + 1} to ${rowIndex * 3 + row.length}`}
            data-active="false"
          >
            {row.map(({ project, index }) => (
              <StoryCardSkeleton key={project.slug} index={index} projectHighlight />
            ))}
          </div>
        ))}
      </div>
      <StoryStatusSkeleton />
    </div>
  )
}

function FeaturedProjectGridSkeleton({ projects }: { projects: ProjectSummary[] }) {
  return (
    <div className="featured-project-grid page-skeleton-featured-grid">
      {projects.map(project => (
        <article className="featured-project-card" key={project.slug}>
          <Shape className="featured-project-card-preview page-skeleton-featured-preview" />
          <div className="featured-project-card-copy">
            <Shape className="page-skeleton-featured-label" />
            <Shape className="page-skeleton-featured-name" />
            <div className="featured-project-card-actions">
              <Shape className="page-skeleton-featured-action" />
              {project.links.demo ? (
                <Shape className="page-skeleton-featured-action page-skeleton-featured-action--secondary" />
              ) : null}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

function ProjectsSkeleton() {
  return (
    <div className="project-index page-skeleton-projects">
      <header className="folio-page-intro">
        <Shape className="page-skeleton-intro-brand-mark" />
        <Shape className="page-skeleton-eyebrow" />
        <h1 className="page-skeleton-page-title page-skeleton-route-title">
          <Shape />
        </h1>
        <Lines count={3} className="page-skeleton-intro-copy" />
      </header>
      <section className="folio-section project-work">
        <div className="work-story-explorer work-story-explorer--expanded-list page-skeleton-project-list">
          <div className="work-story-rail" role="group">
            {projectExplorerProjects.map((project, index) => (
              <StoryCardSkeleton key={project.slug} index={index} active showProjectMark />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
function AboutSkeleton() {
  return (
    <div className="editorial-page about-page page-skeleton-about">
      <header className="folio-page-intro">
        <Shape className="page-skeleton-eyebrow" />
        <h1 className="page-skeleton-page-title page-skeleton-route-title">
          <Shape />
        </h1>
        <div className="about-profile">
          <div className="about-profile-portrait page-skeleton-about-portrait">
            <Shape className="page-skeleton-about-image" />
          </div>
          <div>
            <Shape className="page-skeleton-about-badge" />
            <Lines count={4} />
            <dl>
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index}>
                  <Shape className="page-skeleton-eyebrow" />
                  <Shape className="page-skeleton-subheading" />
                  <Lines count={1} />
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      <section className="folio-section paper-field">
        <SectionHeading />
        <ol className="journey-list">
          {Array.from({ length: 4 }, (_, index) => (
            <li key={index}>
              <Shape className="page-skeleton-eyebrow" />
              <div>
                <Shape className="page-skeleton-subheading" />
                <Lines count={1} />
              </div>
              <div>
                <Lines count={2} />
                {index === 2 && <Shape className="page-skeleton-about-milestone" />}
                <Shape className="page-skeleton-action" />
                {index === 2 && <Shape className="page-skeleton-action" />}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="folio-section">
        <SectionHeading />
        <div className="skill-list">
          {skillGroups.map(group => (
            <article key={group.title}>
              <div className="skill-card-heading">
                {group.isAdditional ? (
                  <Shape className="page-skeleton-eyebrow page-skeleton-skill-eyebrow" />
                ) : null}
                <Shape className="page-skeleton-subheading" />
              </div>
              <div>
                <Lines count={2} />
                <Shape className="page-skeleton-tagline" />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="folio-section paper-field">
        <SectionHeading />
        <FeaturedProjectGridSkeleton projects={highlightProjects} />
      </section>

      <section className="about-project-cta page-skeleton-about-cta">
        <div className="about-project-cta-copy">
          <Shape className="page-skeleton-eyebrow" />
          <div className="page-skeleton-title-lines">
            <Shape className="page-skeleton-title" />
            <Shape className="page-skeleton-title page-skeleton-title--short" />
          </div>
          <Lines count={2} />
        </div>
        <Shape className="page-skeleton-button" />
      </section>
    </div>
  )
}

function ProjectDetailSkeleton() {
  return (
    <div className="editorial-page case-study page-skeleton-detail">
      <header className="folio-page-intro case-hero">
        <div className="case-hero-copy">
          <Shape className="page-skeleton-back-link" />
          <Shape className="page-skeleton-eyebrow page-skeleton-case-category" />
          <div className="page-skeleton-title-lines page-skeleton-case-title">
            <Shape className="page-skeleton-title" />
            <Shape className="page-skeleton-title page-skeleton-title--short" />
          </div>
          <Lines count={3} />
          <div className="page-skeleton-case-links">
            <Shape className="page-skeleton-action" />
            <Shape className="page-skeleton-action page-skeleton-action--short" />
          </div>
        </div>
        <figure className="case-hero-cover">
          <Shape className="case-cover-visual page-skeleton-media" />
        </figure>
      </header>

      <nav className="case-chapter-nav page-skeleton-case-nav" aria-hidden="true">
        <Shape className="page-skeleton-case-nav-label" />
        <ol>
          {Array.from({ length: 4 }, (_, index) => (
            <li key={index}>
              <Shape className="page-skeleton-case-nav-link" />
            </li>
          ))}
        </ol>
      </nav>

      <section className="folio-section paper-field">
        <SectionHeading />
        <div className="case-narrative">
          {Array.from({ length: 4 }, (_, index) => (
            <article key={index} className="page-skeleton-case-row">
              <Shape className="page-skeleton-number" />
              <Shape className="page-skeleton-subheading" />
              <Lines count={2} />
            </article>
          ))}
        </div>
      </section>

      <section className="folio-section">
        <SectionHeading />
        <div className="skill-list">
          {Array.from({ length: 4 }, (_, index) => (
            <article key={index}>
              <Shape className="page-skeleton-subheading" />
              <Lines count={2} />
            </article>
          ))}
        </div>
      </section>

      <section className="folio-section paper-field technical-stack-section">
        <SectionHeading />
        <div className="skill-list technical-stack-list">
          {Array.from({ length: 3 }, (_, index) => (
            <article key={index}>
              <Shape className="page-skeleton-subheading" />
              <div>
                <Lines count={2} />
                <div className="page-skeleton-chips">
                  {Array.from({ length: 4 }, (_, chipIndex) => (
                    <Shape key={chipIndex} className="page-skeleton-chip" />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="folio-section">
        <SectionHeading />
        <div className="snap-gallery case-gallery-snap page-skeleton-snap-gallery">
          <div className="snap-gallery-track" role="region" aria-hidden="true">
            {Array.from({ length: 2 }, (_, index) => (
              <figure key={index}>
                <Shape className="case-gallery-visual page-skeleton-media" />
                <figcaption>
                  <Shape className="page-skeleton-gallery-index" />
                  <Shape className="page-skeleton-gallery-caption" />
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="snap-gallery-controls">
            <Shape className="page-skeleton-gallery-index" />
            <div>
              <Shape className="page-skeleton-gallery-control" />
              <Shape className="page-skeleton-gallery-control" />
            </div>
          </div>
        </div>
      </section>

      <section className="folio-section paper-field project-recommendations">
        <div className="project-recommendations-heading">
          <Shape className="page-skeleton-eyebrow" />
          <Shape className="page-skeleton-recommendations-title" />
        </div>
        <div className="project-recommendation-grid">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="project-recommendation-card">
              <Shape className="project-recommendation-image page-skeleton-media" />
              <div className="project-recommendation-copy">
                <Shape className="page-skeleton-eyebrow" />
                <Shape className="page-skeleton-project-title" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function ContactSkeleton() {
  return (
    <div className="editorial-page page-skeleton-contact">
      <header className="folio-page-intro contact-intro">
        <Shape className="page-skeleton-intro-brand-mark" />
        <Shape className="page-skeleton-eyebrow" />
        <h1 className="page-skeleton-contact-title">
          <Shape />
        </h1>
        <Lines count={2} className="page-skeleton-intro-copy" />
      </header>
      <section className="folio-section contact-channels-section">
        <header className="folio-heading page-skeleton-contact-heading">
          <Shape className="page-skeleton-eyebrow" />
          <div>
            <Shape className="page-skeleton-contact-section-title" />
          </div>
        </header>
        <div className="contact-profile-layout">
          <section className="contact-profile-panel">
            <Shape className="page-skeleton-contact-panel-title" />
            <div className="contact-profile-actions">
              <div className="contact-email-primary page-skeleton-contact-email">
                <div className="contact-email-copy">
                  <Shape className="page-skeleton-eyebrow" />
                  <span className="contact-profile-value">
                    <Shape className="page-skeleton-contact-address" />
                    <Shape className="contact-profile-icon page-skeleton-contact-icon" />
                  </span>
                </div>
                <Shape className="contact-profile-arrow page-skeleton-contact-arrow" />
              </div>
              <div className="contact-cv-link page-skeleton-contact-cv">
                <Shape className="page-skeleton-contact-cv-label" />
                <Shape className="contact-profile-arrow page-skeleton-contact-arrow" />
              </div>
            </div>
          </section>
          <section className="contact-profile-panel">
            <Shape className="page-skeleton-contact-panel-title" />
            <ul className="contact-social-list">
              {Array.from({ length: 3 }, (_, index) => (
                <li key={index}>
                  <div className="contact-social-link">
                    <Shape className="contact-profile-icon page-skeleton-contact-icon" />
                    <span className="contact-social-copy">
                      <Shape className="page-skeleton-contact-social" />
                      <Shape className="page-skeleton-contact-social-handle" />
                    </span>
                    <Shape className="contact-profile-arrow page-skeleton-contact-arrow" />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
      <section className="folio-section contact-faq-section">
        <div className="contact-faq-topline page-skeleton-contact-faq-topline">
          <header className="folio-heading page-skeleton-contact-heading">
            <Shape className="page-skeleton-eyebrow" />
            <div>
              <Shape className="page-skeleton-contact-faq-title" />
              <Lines count={2} className="page-skeleton-heading-copy" />
            </div>
          </header>
          <div className="contact-faq-count page-skeleton-contact-faq-count">
            <Shape className="page-skeleton-contact-faq-number" />
            <span className="folio-label">
              <Shape className="page-skeleton-contact-faq-count-label" />
              <Shape className="page-skeleton-contact-faq-count-label page-skeleton-contact-faq-count-label--short" />
            </span>
          </div>
        </div>
        <div className="contact-faq-groups page-skeleton-contact-faq-groups">
          {[3, 4, 3].map((itemCount, groupIndex) => (
            <div key={groupIndex} className="contact-faq-group page-skeleton-contact-faq-group">
              <div className="contact-faq-group-heading">
                <Shape className="page-skeleton-eyebrow" />
                <Shape className="page-skeleton-subheading" />
                <Lines count={2} />
              </div>
              <div className="editorial-faq page-skeleton-faq">
                {Array.from({ length: itemCount }, (_, index) => (
                  <div key={index} className="faq-item page-skeleton-faq-row">
                    <Shape className="page-skeleton-number" />
                    <Shape className="page-skeleton-subheading" />
                    <Shape className="page-skeleton-faq-sign" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function NotFoundSkeleton() {
  return (
    <section className="folio-section not-found page-skeleton-not-found">
      <article className="not-found-panel page-skeleton-not-found-panel">
        <div className="not-found-mark page-skeleton-not-found-mark">
          <Shape className="page-skeleton-not-found-mark-label" />
          <Shape className="page-skeleton-not-found-code" />
          <Shape className="page-skeleton-not-found-brand-mark" />
          <Shape className="page-skeleton-not-found-caption" />
        </div>
        <div className="not-found-copy page-skeleton-not-found-copy">
          <Shape className="page-skeleton-eyebrow" />
          <div className="page-skeleton-title-lines page-skeleton-not-found-title">
            <Shape className="page-skeleton-title" />
            <Shape className="page-skeleton-title page-skeleton-title--short" />
          </div>
          <Lines count={2} />
          <div className="page-skeleton-not-found-actions">
            <Shape className="page-skeleton-action" />
          </div>
        </div>
      </article>
    </section>
  )
}

export function PageSkeleton() {
  const { pathname } = useLocation()
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  const isProjectDetail = /^\/projects\/[^/]+$/.test(normalizedPath)
  const projectSlug = isProjectDetail ? normalizedPath.slice('/projects/'.length) : ''
  const isPublicProjectDetail = isProjectDetail && isPublicProjectSlug(projectSlug)
  const page =
    normalizedPath === '/'
      ? 'home'
      : normalizedPath === '/about'
        ? 'about'
        : normalizedPath === '/projects'
          ? 'projects'
          : isPublicProjectDetail
            ? 'project-detail'
            : normalizedPath === '/experience'
              ? 'experience'
              : normalizedPath === '/contact'
                ? 'contact'
                : 'not-found'
  const label = page === 'project-detail' ? 'project details' : page.replace('-', ' ')

  return (
    <div
      className={`page-skeleton page-skeleton--${page}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={`Loading ${label}`}
    >
      <div className="page-skeleton-art" aria-hidden="true">
        {page === 'home' ? (
          <HomeSkeleton />
        ) : page === 'about' ? (
          <AboutSkeleton />
        ) : page === 'projects' ? (
          <ProjectsSkeleton />
        ) : page === 'project-detail' ? (
          <ProjectDetailSkeleton />
        ) : page === 'experience' ? (
          <ExperiencePageSkeleton />
        ) : page === 'contact' ? (
          <ContactSkeleton />
        ) : (
          <NotFoundSkeleton />
        )}
      </div>
    </div>
  )
}
