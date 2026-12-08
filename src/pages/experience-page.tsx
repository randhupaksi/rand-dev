import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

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
                <Link className="folio-text-link experience-intro-link" to="/contact">
                  Discuss freelance work <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <section className="experience-glance" aria-labelledby="experience-glance-title">
              <h2 id="experience-glance-title" className="folio-label">
                Experience at a glance
              </h2>
              <ol className="experience-glance-list">
                <li className="experience-glance-row">
                  <span className="experience-glance-index">01</span>
                  <div>
                    <h3>Product &amp; dashboard UI</h3>
                    <p>Matik Creative Technology / Internship to freelance</p>
                  </div>
                </li>
                <li className="experience-glance-row">
                  <span className="experience-glance-index">02</span>
                  <div>
                    <h3>Citra Negara Attendance System</h3>
                    <p>Solo developer / School operations</p>
                  </div>
                </li>
                <li className="experience-glance-row">
                  <span className="experience-glance-index">03</span>
                  <div>
                    <h3>Mentorship &amp; recognition</h3>
                    <p>IT Club PPLG / Student of the Year, Citra Negara Awards 2026</p>
                  </div>
                </li>
              </ol>
            </section>
          </div>
        </div>
      </header>

      <section className="folio-section experience-primary-section">
        <SectionHeading
          index="01"
          label="Professional experience"
          title={
            <>
              Internship to <em>freelance</em>
            </>
          }
        >
          Frontend features and product delivery at Matik Creative Technology.
        </SectionHeading>

        <article className="experience-feature-card" data-reveal data-reveal-motion="panel">
          <div className="experience-feature-overview">
            <div className="experience-feature-meta">
              <span className="folio-label">01 / Work</span>
              <span className="experience-stage">{matikExperience.stage}</span>
            </div>
            <h3>{matikExperience.organization}</h3>
            <p>{matikExperience.introduction}</p>
          </div>
          <ul className="experience-contributions">
            {matikExperience.contributions.map(item => (
              <li key={item.label}>
                <span className="folio-label">{item.label}</span>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="folio-section paper-field experience-secondary-section">
        <SectionHeading
          index="02"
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
          <article
            className="experience-secondary-card experience-recognition-card"
            data-reveal
            data-reveal-motion="side-left"
          >
            <div className="experience-secondary-meta">
              <span className="folio-label">01 / School recognition</span>
            </div>
            <div className="experience-recognition-list">
              <div className="experience-recognition-entry experience-recognition-entry--student">
                <div className="experience-recognition-entry-inner experience-recognition-entry-inner--student">
                  <a
                    className="experience-recognition-link"
                    href={recognitionExperience.postHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="View the Student of the Year award post on LinkedIn"
                  >
                    <h3>{recognitionExperience.title}</h3>
                    <p>{recognitionExperience.description}</p>
                    <span className="experience-recognition-preview-frame">
                      <img
                        className="experience-recognition-preview-image"
                        src={recognitionExperience.previewImage}
                        alt={recognitionExperience.previewAlt}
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
                    <span className="experience-recognition-cta">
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
                <div className="experience-recognition-entry-inner experience-recognition-entry-inner--innovator">
                  <a
                    className="experience-recognition-link"
                    href={attendanceWebsiteRecognition.announcementHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="View the School Digital Innovator announcement on Instagram"
                  >
                    <h3>{attendanceWebsiteRecognition.title}</h3>
                    <p>{attendanceWebsiteRecognition.description}</p>
                    <span className="experience-recognition-preview-frame experience-recognition-preview-frame--innovator">
                      <img
                        className="experience-recognition-preview-image"
                        src={attendanceWebsiteRecognition.previewImage}
                        alt={attendanceWebsiteRecognition.previewAlt}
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
                    <span className="experience-recognition-cta">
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
          >
            <div className="experience-impact-overview">
              <div className="experience-secondary-meta">
                <span className="folio-label">02 / {attendanceExperience.role}</span>
                <span className="experience-impact-context">School operations</span>
              </div>
              <h3>{attendanceExperience.title}</h3>
              <p>{attendanceExperience.description}</p>
              <div className="experience-impact-actions">
                <Link
                  className="folio-text-link experience-case-link"
                  to={attendanceExperience.caseStudyHref}
                >
                  Project details <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <aside className="experience-impact-milestone" aria-label="Current user count">
                  <span className="folio-label">Current user count</span>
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
          </article>

          <article
            className="experience-secondary-card experience-mentorship-card"
            data-reveal
            data-reveal-motion="side-right"
          >
            <div className="experience-secondary-meta">
              <span className="folio-label">03 / Mentorship</span>
              <span className="experience-instructor-role">{mentoringExperience.role}</span>
            </div>
            <h3>{mentoringExperience.title}</h3>
            <p>{mentoringExperience.description}</p>
            <span className="experience-recognition-preview-frame experience-mentorship-photo-frame">
              <img
                className="experience-recognition-preview-image"
                src={mentoringExperience.previewImage}
                alt={mentoringExperience.previewAlt}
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
    </div>
  )
}
