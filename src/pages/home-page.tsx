import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { FaviconMark } from '@/components/common/favicon-mark'
import { SocialLinks } from '@/components/common/social-links'
import { WorkIndex } from '@/components/common/work-index'
import { ToolsSection } from '@/components/sections/tools-section'
import { editorial } from '@/data/editorial'
import { expertiseItems, processSteps } from '@/data/home'
import { getHomeFeaturedProjects } from '@/data/projects'
import { routePaths } from '@/data/route-paths'
import { siteIdentity } from '@/data/site'
import { usePageMeta } from '@/hooks/use-page-meta'
import { usePageHeroReveal } from '@/hooks/use-page-hero-reveal'
import { useReveal } from '@/hooks/use-reveal'
import { useActiveScrollIndex } from '@/hooks/use-active-scroll-index'

const homeFeaturedProjects = getHomeFeaturedProjects()

export default function HomePage() {
  usePageMeta('Randhu Paksi Membumi | Freelance Frontend Developer - Rand Dev', editorial.intro)
  const heroMotionRef = usePageHeroReveal<HTMLElement>()
  const pageMotionRef = useReveal<HTMLDivElement>()
  const { containerRef: processRef, activeIndex: activeProcessIndex } =
    useActiveScrollIndex<HTMLOListElement>(processSteps.length)
  const { containerRef: capabilitiesRef, activeIndex: activeCapabilityIndex } =
    useActiveScrollIndex<HTMLDivElement>(expertiseItems.length)
  return (
    <div ref={pageMotionRef} className="creative-home">
      <section
        ref={heroMotionRef}
        id="home"
        className="home-cover"
        data-scroll-chapter
        data-page-hero-profile="home"
      >
        <FaviconMark className="home-cover-brand-mark" data-page-hero-reveal="support" />
        <div className="home-cover-copy">
          <p className="folio-label" data-page-hero-reveal="eyebrow">
            <span>OPEN TO COLLABORATION</span>
          </p>
          <p className="home-cover-greeting" data-page-hero-reveal="greeting">
            Hi, I’m Randhu Paksi Membumi
          </p>
          <h1>
            <span className="home-cover-heading" data-page-hero-reveal="title">
              Freelance <em>Frontend Developer</em>
            </span>
          </h1>
          <div className="home-cover-bottom">
            <p data-page-hero-reveal="copy">
              I build enterprise dashboards and business apps that help teams make sense of data and
              manage their day-to-day work. I also build creative websites where motion guides
              people through the content.
            </p>
            <a
              href="#portfolio"
              className="cover-scroll"
              aria-label="Explore selected work"
              data-page-hero-reveal="action"
            >
              <span className="cover-scroll-icon" aria-hidden="true">
                <ArrowDownRight />
              </span>
            </a>
          </div>
        </div>
        <div className="home-cover-profile" data-scroll-drift>
          <figure className="home-cover-portrait" data-page-hero-reveal="visual">
            <div className="cover-portrait-image">
              <span className="cover-portrait-marker" aria-hidden="true">
                R
              </span>
              <picture className="cover-portrait-picture">
                <source srcSet="/images/profile/randhu-no-bg-clean.avif" type="image/avif" />
                <img
                  src="/images/profile/randhu-no-bg-clean.png"
                  alt="Randhu Paksi Membumi"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <span className="cover-portrait-side">
                ENTERPRISE UI · CREATIVE UI · INTERACTIVE UX
              </span>
            </div>
            <figcaption>
              <span>Business apps</span>
              <span>Interactive sites</span>
            </figcaption>
          </figure>
          <div data-page-hero-reveal="support">
            <SocialLinks
              className="cover-profile-links"
              include={['github', 'instagram', 'linkedin']}
            />
          </div>
        </div>
        <div className="cover-baseline" data-page-hero-reveal="support">
          <span>React / Next.js / Vite / TypeScript</span>
          <span>Interfaces / Product flows / Web motion</span>
        </div>
      </section>

      <section id="portfolio" className="home-work-section">
        <div className="home-work-heading" data-section-reveal>
          <p className="folio-label" data-reveal data-section-reveal-part="eyebrow">
            <span>01</span> SELECTED WORK
          </p>
          <div>
            <h2 data-reveal-mask data-section-reveal-part="title">
              Selected <em>projects</em>
            </h2>
            <p data-reveal data-section-reveal-part="copy">
              Work across school workflows, an independent studio, ambient SVG motion, learning
              tools, personal finance, and reusable project starters.
            </p>
          </div>
        </div>
        <WorkIndex
          projects={homeFeaturedProjects}
          variant="project-highlights"
          interaction="scroll-reveal"
          columnsPerRow={3}
        />
        <Link className="home-index-link" to="/projects" data-reveal>
          <span>See the full project index</span>
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </section>

      <section id="about" className="home-manifesto" data-section-reveal>
        <div className="manifesto-index">
          <span data-reveal data-section-reveal-part="eyebrow">
            02 / CURRENT ROLE
          </span>
          <FaviconMark className="manifesto-brand-mark" data-reveal data-reveal-motion="badge" />
        </div>
        <div className="manifesto-content">
          <h2 data-reveal-mask data-section-reveal-part="title">
            Freelance Frontend <em>Developer</em>
          </h2>
          <div className="manifesto-details" data-reveal>
            <div className="manifesto-position">
              <p>Matik Creative Technology</p>
              <span>Internship to freelance / Jan 2026-Present</span>
            </div>
            <p>
              My work with Matik began as an internship and continued as a freelance collaboration.
            </p>
            <Link className="manifesto-link" to={routePaths.experience}>
              Experience & education <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="skills" className="home-capabilities">
        <header className="capability-heading" data-section-reveal>
          <p className="folio-label" data-reveal data-section-reveal-part="eyebrow">
            <span>03</span> CURRENT FOCUS
          </p>
          <h2 data-reveal-mask data-section-reveal-part="title">
            What I work on
          </h2>
          <p data-reveal data-section-reveal-part="copy">
            Frontend development, enterprise UI, and interactive learning products.
          </p>
          <div className="capability-current" data-reveal data-reveal-motion="badge">
            <span className="folio-label">
              {String(activeCapabilityIndex + 1).padStart(2, '0')} /{' '}
              {String(expertiseItems.length).padStart(2, '0')}
            </span>
            <strong>{expertiseItems[activeCapabilityIndex]?.title}</strong>
            <span className="capability-current-track" aria-hidden="true">
              <span
                style={{ width: `${((activeCapabilityIndex + 1) / expertiseItems.length) * 100}%` }}
              />
            </span>
          </div>
        </header>
        <div className="capability-list" ref={capabilitiesRef}>
          {expertiseItems.map((item, index) => (
            <article
              key={item.title}
              data-reveal
              data-reveal-motion={index % 2 === 0 ? 'side-left' : 'side-right'}
              data-scroll-item
              data-scroll-index={index}
              data-active={index === activeCapabilityIndex}
            >
              <span className="capability-number">0{index + 1}</span>
              <h3>{item.title}</h3>
              <div>
                <p>{item.description}</p>
                <span>{item.bullets.join(' / ')}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ToolsSection />

      <section className="home-process">
        <div className="process-story-layout">
          <header className="process-heading" data-section-reveal>
            <p className="folio-label" data-reveal data-section-reveal-part="eyebrow">
              <span>05</span> PROJECT WORKFLOW
            </p>
            <h2 data-reveal-mask data-section-reveal-part="title">
              How I <em>work</em>
            </h2>
            <p className="process-story-intro" data-reveal data-section-reveal-part="copy">
              I work frontend-first: clarify the workflow, make states visible, then build a clean
              interface and refine every interaction for real use.
            </p>
            <div className="process-story-current" data-reveal data-reveal-motion="badge">
              <span className="folio-label">
                {String(activeProcessIndex + 1).padStart(2, '0')} /{' '}
                {String(processSteps.length).padStart(2, '0')}
              </span>
              <strong>{processSteps[activeProcessIndex]?.title}</strong>
              <span className="process-story-progress" aria-hidden="true">
                <span
                  style={{ width: `${((activeProcessIndex + 1) / processSteps.length) * 100}%` }}
                />
              </span>
            </div>
          </header>
          <ol className="process-list" ref={processRef}>
            {processSteps.map((step, index) => (
              <li
                key={step.step}
                data-reveal
                data-reveal-motion={index % 2 === 0 ? 'side-right' : 'side-left'}
                data-scroll-item
                data-scroll-index={index}
                data-active={index === activeProcessIndex}
              >
                <span className="process-marker" aria-hidden="true">
                  {step.step}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                <span className="process-step-line" aria-hidden="true" />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-contact" data-section-reveal>
        <div className="contact-orbit" aria-hidden="true">
          <FaviconMark className="contact-orbit-mark" data-reveal data-reveal-motion="badge" />
        </div>
        <p className="folio-label" data-reveal data-section-reveal-part="eyebrow">
          06 / AVAILABILITY
        </p>
        <h2 data-reveal-mask data-section-reveal-part="title">
          Contact <em>Randhu</em>
        </h2>
        <div className="home-contact-bottom" data-reveal data-section-reveal-part="action">
          <p>Freelance frontend projects in product UI, dashboards, and interactive websites.</p>
          <div>
            <Link className="contact-primary" to="/contact">
              Let’s talk <ArrowUpRight aria-hidden="true" />
            </Link>
            {siteIdentity.cvHref && (
              <a
                className="contact-secondary"
                href={siteIdentity.cvHref}
                target="_blank"
                rel="noreferrer"
              >
                Read my CV <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
