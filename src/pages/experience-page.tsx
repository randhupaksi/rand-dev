import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import { SocialIcon } from '@/components/common/social-links'
import { SectionHeading } from '@/components/ui/section-heading'
import {
  attendanceWebsiteRecognition,
  attendanceExperience,
  matikExperience,
  mentoringExperience,
  recognitionExperience,
} from '@/data/experience'
import { usePageHeroReveal } from '@/hooks/use-page-hero-reveal'
import { usePageMeta } from '@/hooks/use-page-meta'
import { useReveal } from '@/hooks/use-reveal'
import '@/styles/experience-page.css'

export default function ExperiencePage() {
  const heroMotionRef = usePageHeroReveal<HTMLElement>()
  const pageMotionRef = useReveal<HTMLDivElement>()

  usePageMeta()

  return (
    <div ref={pageMotionRef} className="editorial-page experience-page">
      <header
        ref={heroMotionRef}
        className="folio-page-intro experience-intro"
        data-page-hero-profile="experience"
      >
        <div className="experience-intro-frame">
          <div className="experience-intro-grid">
            <div className="experience-intro-main">
              <p className="folio-label" data-page-hero-reveal="eyebrow">
                Experience
              </p>
              <h1 data-page-hero-reveal="title">
                Freelance <em>Frontend</em> Developer
              </h1>
              <div className="experience-intro-copy">
                <p className="experience-intro-lead" data-page-hero-reveal="copy">
                  I build responsive product and dashboard UI, as well as interactive websites, with
                  care for how each interface works in practice.
                </p>
                <Link
                  className="folio-text-link experience-intro-link"
                  to="/contact"
                  data-page-hero-reveal="action"
                >
                  Discuss freelance work <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <section className="experience-glance" aria-labelledby="experience-glance-title">
              <h2
                id="experience-glance-title"
                className="folio-label"
                data-page-hero-reveal="support"
              >
                Experience at a glance
              </h2>
              <ol className="experience-glance-list">
                <li className="experience-glance-row" data-page-hero-reveal="support">
                  <span className="experience-glance-index">01</span>
                  <div>
                    <h3>Enterprise UI &amp; dashboards</h3>
                    <p>Matik Creative Technology / Internship to freelance</p>
                  </div>
                </li>
                <li className="experience-glance-row" data-page-hero-reveal="support">
                  <span className="experience-glance-index">02</span>
                  <div>
                    <h3>Citra Negara Attendance System</h3>
                    <p>Solo developer / School operations</p>
                  </div>
                </li>
                <li className="experience-glance-row" data-page-hero-reveal="support">
                  <span className="experience-glance-index">03</span>
                  <div>
                    <h3>Mentorship &amp; recognition</h3>
                    <p>IT Club PPLG / Best Student of the Year, Citra Negara Awards 2026</p>
                  </div>
                </li>
              </ol>
            </section>
          </div>
        </div>
      </header>

      <section className="folio-section experience-impact-section">
        <SectionHeading
          index="01"
          label="Selected impact & recognition"
          title={
            <>
              Work, recognition, and <em>mentorship</em>
            </>
          }
        >
          A solo-built school system, a school award, and hands-on teaching through IT Club PPLG.
        </SectionHeading>

        <div className="experience-impact-grid">
          <article className="experience-secondary-card experience-recognition-card">
            <div className="experience-secondary-meta" data-reveal data-reveal-motion="badge">
              <span className="folio-label">01 / School recognition</span>
            </div>
            <div className="experience-recognition-list">
              <div className="experience-recognition-entry experience-recognition-entry--student">
                <div
                  className="experience-recognition-entry-inner experience-recognition-entry-inner--student"
                  data-reveal
                  data-reveal-motion="feature-left"
                  data-reveal-cascade
                >
                  <a
                    className="experience-recognition-link"
                    href={recognitionExperience.postHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="View the Best Student of the Year award post on LinkedIn"
                  >
                    <h3 data-reveal-step="title" data-reveal-motion="headline">
                      {recognitionExperience.title}
                    </h3>
                    <p data-reveal-step="copy" data-reveal-motion="side-left">
                      {recognitionExperience.description}
                    </p>
                    <span
                      className="experience-recognition-preview-frame"
                      data-reveal-step="media"
                      data-reveal-motion="image"
                    >
                      <img
                        className="experience-recognition-preview-image"
                        src={recognitionExperience.previewImage}
                        alt={recognitionExperience.previewAlt}
                        data-randhu-photo
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="experience-recognition-preview-overlay" aria-hidden="true">
                        <span className="experience-recognition-preview-overlay-content">
                          <span>Lihat Selengkapnya</span>
                          <ArrowUpRight
                            className="experience-recognition-preview-overlay-arrow"
                            size={14}
                            aria-hidden="true"
                          />
                        </span>
                      </span>
                    </span>
                    <span
                      className="experience-recognition-cta"
                      data-reveal-step="action"
                      data-reveal-motion="badge"
                    >
                      <SocialIcon
                        socialKey="linkedin"
                        className="experience-recognition-platform-icon"
                        width={24}
                        height={24}
                        aria-hidden="true"
                      />
                      View on LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </a>
                </div>
              </div>
              <div className="experience-recognition-entry experience-recognition-entry--innovator">
                <div
                  className="experience-recognition-entry-inner experience-recognition-entry-inner--innovator"
                  data-reveal
                  data-reveal-motion="feature-right"
                  data-reveal-cascade
                >
                  <a
                    className="experience-recognition-link"
                    href={attendanceWebsiteRecognition.announcementHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="View the School Digital Innovator announcement on Instagram"
                  >
                    <h3 data-reveal-step="title" data-reveal-motion="headline">
                      {attendanceWebsiteRecognition.title}
                    </h3>
                    <p data-reveal-step="copy" data-reveal-motion="side-right">
                      {attendanceWebsiteRecognition.description}
                    </p>
                    <span
                      className="experience-recognition-preview-frame experience-recognition-preview-frame--innovator"
                      data-reveal-step="media"
                      data-reveal-motion="image"
                    >
                      <img
                        className="experience-recognition-preview-image"
                        src={attendanceWebsiteRecognition.previewImage}
                        alt={attendanceWebsiteRecognition.previewAlt}
                        data-randhu-photo
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="experience-recognition-preview-overlay" aria-hidden="true">
                        <span className="experience-recognition-preview-overlay-content">
                          <span>Lihat Selengkapnya</span>
                          <ArrowUpRight
                            className="experience-recognition-preview-overlay-arrow"
                            size={14}
                            aria-hidden="true"
                          />
                        </span>
                      </span>
                    </span>
                    <span
                      className="experience-recognition-cta"
                      data-reveal-step="action"
                      data-reveal-motion="badge"
                    >
                      <SocialIcon
                        socialKey="instagram"
                        className="experience-recognition-platform-icon"
                        width={24}
                        height={24}
                        aria-hidden="true"
                      />
                      View on Instagram <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </article>

          <article
            className="experience-impact-featured experience-impact-featured--compact"
            data-reveal
            data-reveal-motion="panel"
            data-reveal-cascade
          >
            <div className="experience-impact-overview">
              <div className="experience-secondary-meta" data-reveal-step="frame">
                <span className="folio-label">02 / {attendanceExperience.role}</span>
                <span className="experience-impact-context">School operations</span>
              </div>
              <h3 data-reveal-step="title" data-reveal-motion="headline">
                {attendanceExperience.title}
              </h3>
              <p data-reveal-step="copy" data-reveal-motion="side-left">
                {attendanceExperience.description}
              </p>
              <div className="experience-impact-actions">
                <Link
                  className="folio-text-link experience-case-link"
                  to={attendanceExperience.caseStudyHref}
                  data-reveal-step="action"
                  data-reveal-motion="side-left"
                >
                  Project details <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <aside
                  className="experience-impact-milestone"
                  aria-label="Shared user milestone"
                  data-reveal-step="stat"
                  data-reveal-motion="badge"
                >
                  <span className="folio-label">User milestone</span>
                  <span className="experience-milestone-line">
                    <span className="experience-milestone-value">
                      {attendanceExperience.milestone}
                    </span>
                    <span className="experience-milestone-unit">
                      {attendanceExperience.milestoneUnit}
                    </span>
                  </span>
                </aside>
              </div>
            </div>
            <figure
              className="experience-impact-media"
              data-reveal-step="media"
              data-reveal-motion="image"
            >
              <ResponsiveImage
                className="experience-recognition-preview-frame experience-impact-photo-frame"
                src={attendanceExperience.previewImage}
                srcSet="/images/project/absensi-cn/hero-overview-960.webp 960w, /images/project/absensi-cn/hero-overview-1600.webp 1600w"
                sizes="(max-width: 760px) calc(100vw - 2rem), min(34rem, 44vw)"
                alt={attendanceExperience.previewAlt}
                imageClassName="experience-recognition-preview-image"
                loading="lazy"
                decoding="async"
              />
              <figcaption className="experience-impact-media-caption">
                <span>Attendance platform</span>
                <span>Project preview</span>
              </figcaption>
            </figure>
          </article>

          <article
            className="experience-secondary-card experience-mentorship-card"
            data-reveal
            data-reveal-motion="side-right"
            data-reveal-cascade
          >
            <div className="experience-secondary-meta" data-reveal-step="frame">
              <span className="folio-label">03 / Mentorship</span>
              <span className="experience-instructor-role">{mentoringExperience.role}</span>
            </div>
            <h3 data-reveal-step="title" data-reveal-motion="headline">
              {mentoringExperience.title}
            </h3>
            <p data-reveal-step="copy" data-reveal-motion="side-left">
              {mentoringExperience.description}
            </p>
            <span
              className="experience-recognition-preview-frame experience-impact-photo-frame"
              data-reveal-step="media"
              data-reveal-motion="image"
            >
              <img
                className="experience-recognition-preview-image"
                src={mentoringExperience.previewImage}
                alt={mentoringExperience.previewAlt}
                data-randhu-photo
                draggable={false}
                width={4096}
                height={3072}
                loading="lazy"
                decoding="async"
              />
              <span className="experience-recognition-preview-overlay" aria-hidden="true" />
            </span>
          </article>
        </div>
      </section>

      <section className="folio-section paper-field experience-primary-section">
        <SectionHeading
          index="02"
          label="Professional experience"
          title={
            <>
              Internship to <em>freelance</em>
            </>
          }
        >
          Frontend features and product delivery at Matik Creative Technology.
        </SectionHeading>

        <article
          className="experience-feature-card"
          data-reveal
          data-reveal-motion="panel"
          data-reveal-cascade
        >
          <div className="experience-feature-overview">
            <div className="experience-feature-meta" data-reveal-step="frame">
              <span className="folio-label">PRODUCT DEVELOPMENT</span>
              <span className="experience-stage">{matikExperience.stage}</span>
            </div>
            <h3 data-reveal-step="title" data-reveal-motion="headline">
              {matikExperience.organization}
            </h3>
            <p data-reveal-step="copy" data-reveal-motion="side-left">
              {matikExperience.introduction}
            </p>
            <a
              className="folio-text-link experience-company-link"
              href={matikExperience.websiteHref}
              target="_blank"
              rel="noreferrer"
              data-reveal-step="action"
              data-reveal-motion="side-left"
            >
              Visit company <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <ul
            className="experience-contributions"
            data-reveal-step="action"
            data-reveal-motion="panel"
          >
            {matikExperience.contributions.map(item => (
              <li key={item.label}>
                <span className="folio-label">{item.label}</span>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  )
}
