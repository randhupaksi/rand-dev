import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { FaviconMark } from '@/components/common/favicon-mark'
import { SocialLinks } from '@/components/common/social-links'
import { FeaturedWorkExplorer } from '@/components/sections/featured-work-explorer'
import { editorial } from '@/data/editorial'
import { expertiseItems, processSteps, toolGroups } from '@/data/home'
import { projects } from '@/data/projects'
import { siteIdentity } from '@/data/site'
import { usePageMeta } from '@/hooks/use-page-meta'
import { useReveal } from '@/hooks/use-reveal'
import { useActiveScrollIndex } from '@/hooks/use-active-scroll-index'

const homeFeaturedSlugs = ['absensi-cn', 'ranbience', 'ranmotion'] as const
const homeFeaturedProjects = homeFeaturedSlugs.flatMap(slug => {
  const project = projects.find(item => item.slug === slug)
  return project ? [project] : []
})

export default function HomePage() {
  usePageMeta('Randhu Paksi Membumi — Frontend Developer', editorial.intro)
  const pageMotionRef = useReveal<HTMLDivElement>()
  const { containerRef: processRef, activeIndex: activeProcessIndex } =
    useActiveScrollIndex<HTMLOListElement>(processSteps.length)
  const { containerRef: capabilitiesRef, activeIndex: activeCapabilityIndex } =
    useActiveScrollIndex<HTMLDivElement>(expertiseItems.length)
  return (
    <div ref={pageMotionRef} className="creative-home">
      <section id="home" className="home-cover" data-scroll-chapter>
        <FaviconMark className="home-cover-brand-mark" />
        <div className="home-cover-copy">
          <p className="folio-label" data-reveal>
            <span>PRODUCT-MINDED FRONTEND</span>
          </p>
          <p className="home-cover-greeting" data-reveal>
            Hi, I’m Randhu Paksi Membumi
          </p>
          <h1>
            <span className="home-cover-heading" data-reveal-mask>
              Creative <em>Frontend Developer</em>
            </span>
          </h1>
          <div className="home-cover-bottom">
            <p data-reveal>{editorial.intro}</p>
            <a
              href="#portfolio"
              className="cover-scroll"
              aria-label="Explore selected work"
              data-reveal
            >
              <span className="cover-scroll-icon" aria-hidden="true">
                <ArrowDownRight />
              </span>
            </a>
          </div>
        </div>
        <div className="home-cover-profile" data-scroll-drift>
          <figure className="home-cover-portrait" data-reveal>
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
              <span className="cover-portrait-side">FRONTEND · PRODUCT UI · SYSTEMS</span>
            </div>
            <figcaption>
              <span>School software</span>
              <span>Learning tools</span>
            </figcaption>
          </figure>
          <div data-reveal>
            <SocialLinks
              className="cover-profile-links"
              include={['github', 'instagram', 'linkedin']}
            />
          </div>
        </div>
        <div className="cover-baseline" data-reveal>
          <span>React / Next.js / Vite / TypeScript</span>
          <span>Interfaces / Product flows / Web motion</span>
        </div>
      </section>

      <section id="portfolio" className="home-work-section">
        <div className="home-work-heading">
          <p className="folio-label" data-reveal>
            <span>01</span> SELECTED WORK
          </p>
          <div>
            <h2 data-reveal-mask>
              Selected <em>projects</em>
            </h2>
            <p data-reveal>
              Work across school workflows, an independent studio, ambient SVG motion, learning
              tools, personal finance, and digital storytelling.
            </p>
          </div>
        </div>
        <FeaturedWorkExplorer projects={homeFeaturedProjects} />
        <Link className="home-index-link" to="/projects" data-reveal>
          <span>See the full project index</span>
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </section>

      <section id="about" className="home-manifesto">
        <div className="manifesto-index">
          <span data-reveal>02 / CURRENT ROLE</span>
          <FaviconMark className="manifesto-brand-mark" />
        </div>
        <div className="manifesto-content">
          <h2 data-reveal-mask>
            Frontend <em>Developer</em>
          </h2>
          <div className="manifesto-details" data-reveal>
            <div className="manifesto-position">
              <p>Matik Creative Technology</p>
              <span>Since January 2026</span>
            </div>
            <p>
              I build web and application interfaces with React, Next.js, TypeScript, and
              JavaScript.
            </p>
            <Link className="manifesto-link" to="/about">
              Experience & education <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="skills" className="home-capabilities">
        <header className="capability-heading">
          <p className="folio-label" data-reveal>
            <span>03</span> CURRENT FOCUS
          </p>
          <h2 data-reveal-mask>What I work on</h2>
          <p data-reveal>
            Frontend development, production school software, and interactive learning products.
          </p>
          <div className="capability-current">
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

      <section className="home-toolkit">
        <header>
          <p className="folio-label" data-reveal>
            <span>04</span> TOOLS & TECHNOLOGIES
          </p>
          <h2 data-reveal-mask>
            Tools I use in <em>projects</em>
          </h2>
        </header>
        <div className="toolkit-grid">
          {toolGroups.map((group, index) => (
            <article key={group.title} data-reveal>
              <span className="folio-label">
                0{index + 1} / {group.title}
              </span>
              <p>
                {group.items.map(item => (
                  <span key={item} className="toolkit-item">
                    {item}
                  </span>
                ))}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-process">
        <div className="process-story-layout">
          <header className="process-heading">
            <p className="folio-label" data-reveal>
              <span>05</span> PROJECT WORKFLOW
            </p>
            <h2 data-reveal-mask>
              How I <em>work</em>
            </h2>
            <p className="process-story-intro">
              I work frontend-first: clarify the workflow, make states visible, then build a clean
              interface and refine every interaction for real use.
            </p>
            <div className="process-story-current">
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

      <section className="home-contact">
        <div className="contact-orbit" aria-hidden="true">
          <FaviconMark className="contact-orbit-mark" />
        </div>
        <p className="folio-label" data-reveal>
          06 / AVAILABILITY
        </p>
        <h2 data-reveal-mask>
          Contact <em>Randhu</em>
        </h2>
        <div className="home-contact-bottom" data-reveal>
          <p>Frontend roles, product UI work, and web application collaboration.</p>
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
