import { ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '@/components/ui/section-heading'
import { FeaturedWorkExplorer } from '@/components/sections/featured-work-explorer'
import { aboutFacts, journeyItems, profileHighlights, skillGroups } from '@/data/about'
import { editorial } from '@/data/editorial'
import { getPublicProjects } from '@/data/projects'
import { usePageMeta } from '@/hooks/use-page-meta'
import { usePageHeroReveal } from '@/hooks/use-page-hero-reveal'
import { useReveal } from '@/hooks/use-reveal'
import { useActiveScrollIndex } from '@/hooks/use-active-scroll-index'
export default function AboutPage() {
  const heroMotionRef = usePageHeroReveal<HTMLElement>()
  const pageMotionRef = useReveal<HTMLDivElement>()
  const { containerRef: journeyRef, activeIndex: activeJourneyIndex } =
    useActiveScrollIndex<HTMLOListElement>(journeyItems.length)
  const publicProjects = getPublicProjects()
  const highlightProjects = profileHighlights.flatMap(highlight => {
    const project = publicProjects.find(({ slug }) => slug === highlight.projectSlug)
    return project ? [project] : []
  })

  usePageMeta(
    'About Randhu Paksi Membumi | Freelance Frontend Developer - Rand Dev',
    editorial.aboutIntro,
  )
  return (
    <div ref={pageMotionRef} className="about-page editorial-page">
      <header ref={heroMotionRef} className="folio-page-intro" data-page-hero-profile="about">
        <p className="folio-label" data-page-hero-reveal="eyebrow">
          Profile / Randhu Paksi Membumi
        </p>
        <h1 data-page-hero-reveal="title">
          Freelance Frontend <em>Developer</em>
        </h1>
        <div className="about-profile">
          <div className="about-profile-portrait" data-page-hero-reveal="visual">
            <picture>
              <source srcSet="/images/profile/randhu-no-bg-clean.avif" type="image/avif" />
              <img
                src="/images/profile/randhu-no-bg-clean.png"
                alt="Randhu Paksi Membumi"
                fetchPriority="high"
                loading="eager"
                decoding="async"
              />
            </picture>
          </div>
          <div>
            <span className="folio-label about-profile-badge" data-page-hero-reveal="prelude">
              WHO I AM
            </span>
            <p className="type-body about-profile-copy" data-page-hero-reveal="copy">
              {editorial.aboutIntro}
            </p>
            <dl data-reveal data-reveal-motion="panel">
              {aboutFacts.map(fact => (
                <div key={fact.label}>
                  <dt className="folio-label">{fact.label}</dt>
                  <dd>{fact.value}</dd>
                  <dd className="fact-detail">{fact.detail}</dd>
                  {fact.href && (
                    <dd>
                      <a
                        className="folio-text-link"
                        href={fact.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Explore product <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>
      <section className="folio-section paper-field">
        <SectionHeading
          index="01"
          label="Experience & education"
          title={
            <>
              Roles & <em>recognition</em>
            </>
          }
        />
        <div className="journey-story-layout">
          <aside
            className="journey-story-aside"
            data-reveal
            data-reveal-motion="panel"
            style={
              {
                '--journey-progress': `${((activeJourneyIndex + 1) / journeyItems.length) * 100}%`,
              } as CSSProperties
            }
          >
            <p className="folio-label">Career timeline</p>
            <strong>{String(activeJourneyIndex + 1).padStart(2, '0')}</strong>
            <span>{journeyItems[activeJourneyIndex]?.period}</span>
            <p className="journey-story-current-title">{journeyItems[activeJourneyIndex]?.title}</p>
            <div className="journey-story-progress" aria-hidden="true">
              <span />
            </div>
          </aside>
          <ol className="journey-list" ref={journeyRef}>
            {journeyItems.map((item, index) => {
              const project = item.projectSlug
                ? publicProjects.find(({ slug }) => slug === item.projectSlug)
                : undefined

              return (
                <li
                  key={item.title}
                  data-reveal
                  data-reveal-motion={index % 2 === 0 ? 'side-left' : 'side-right'}
                  data-scroll-item
                  data-scroll-index={index}
                  data-active={index === activeJourneyIndex}
                >
                  <span className="journey-story-marker" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="folio-label">{item.period}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.organization}</p>
                  </div>
                  <div>
                    <p>{item.description}</p>
                    {item.metric && (
                      <div
                        className="journey-milestone"
                        aria-label={`${item.metric.value} ${item.metric.label}`}
                      >
                        <strong>{item.metric.value}</strong>
                        <span>{item.metric.label}</span>
                      </div>
                    )}
                    {item.organizationHref && (
                      <a
                        className="folio-text-link"
                        href={item.organizationHref}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Visit organization <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    )}
                    {item.evidence && (
                      <a
                        className="folio-text-link"
                        href={item.evidence.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {item.evidence.label} <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    )}
                    {project?.links.demo && (
                      <a
                        className="folio-text-link"
                        href={project.links.demo}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Visit ${project.name} live website`}
                      >
                        Visit attendance website <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </section>
      <section className="folio-section">
        <SectionHeading
          index="02"
          label="Skills & additional experience"
          title={
            <>
              Frontend, API & <em>UI/UX</em>
            </>
          }
        />
        <div className="skill-list">
          {skillGroups.map((group, index) => (
            <article
              key={group.title}
              data-reveal
              data-reveal-motion={index % 2 === 0 ? 'side-left' : 'side-right'}
              data-reveal-cascade
            >
              <div className="skill-card-heading" data-reveal-step="frame">
                {group.isAdditional ? (
                  <p className="folio-label skill-card-eyebrow">Additional skill</p>
                ) : null}
                <h3 data-reveal-step="title" data-reveal-motion="headline">
                  {group.title}
                </h3>
              </div>
              <div data-reveal-step="copy" data-reveal-motion="side-left">
                <p>{group.description}</p>
                <p className="skill-items" data-reveal-step="action" data-reveal-motion="badge">
                  {group.items.join(' / ')}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="folio-section paper-field about-featured-projects">
        <SectionHeading
          index="03"
          label="Six featured personal projects"
          title={
            <>
              Projects in <em>context</em>
            </>
          }
        />
        <FeaturedWorkExplorer projects={highlightProjects} />
      </section>
      <section
        className="about-project-cta"
        aria-labelledby="about-project-cta-title"
        data-section-reveal
      >
        <div className="about-project-cta-copy" data-reveal>
          <p className="folio-label" data-section-reveal-part="eyebrow">
            <span>04</span>
            Project index
          </p>
          <h2 id="about-project-cta-title" data-section-reveal-part="title">
            The work beyond the <em>highlights</em>
          </h2>
          <p data-section-reveal-part="copy">
            Read the{' '}
            <Link className="about-project-inline-link" to="/projects/absensi-cn">
              Citra Negara Attendance System
            </Link>{' '}
            and{' '}
            <Link className="about-project-inline-link" to="/projects/ranmotion">
              RanMotion
            </Link>{' '}
            case studies, then browse the project index for implementation details and product
            context.
          </p>
        </div>
        <Link
          to="/projects"
          className="about-project-cta-link"
          data-reveal
          data-section-reveal-part="action"
        >
          View all projects <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}
