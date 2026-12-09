import { useState } from 'react'
import { ArrowUpRight, ChevronDown, FileText, Mail } from 'lucide-react'

import { FaviconMark } from '@/components/common/favicon-mark'
import { SocialIcon } from '@/components/common/social-links'
import { contactFaqGroups } from '@/data/about'
import { contactChannels, siteIdentity, socialLinks } from '@/data/site'
import { usePageMeta } from '@/hooks/use-page-meta'
import { usePageHeroReveal } from '@/hooks/use-page-hero-reveal'
import { SectionHeading } from '@/components/ui/section-heading'
import { useReveal } from '@/hooks/use-reveal'
import type { SocialKey } from '@/types/site'

function getSocialHandle(key: SocialKey, href: string) {
  try {
    const segments = new URL(href).pathname.split('/').filter(Boolean)
    if (key === 'linkedin' && segments[0] === 'in' && segments[1]) {
      return `in/${decodeURIComponent(segments[1])}`
    }

    const username = segments.at(-1)
    return username ? `@${decodeURIComponent(username)}` : null
  } catch {
    return null
  }
}

export default function ContactPage() {
  usePageMeta(
    'Contact Randhu Paksi Membumi',
    'Freelance Frontend Developer building responsive product and dashboard UI and interactive websites. My experience includes an internship-to-freelance collaboration with Matik Creative Technology.',
  )
  const emailChannel = contactChannels.find(channel => channel.key === 'email' && channel.href)
  const heroMotionRef = usePageHeroReveal<HTMLElement>()
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const pageMotionRef = useReveal<HTMLDivElement>()
  const faqCount = contactFaqGroups.reduce((total, group) => total + group.items.length, 0)
  let faqIndex = 0
  return (
    <div ref={pageMotionRef} className="editorial-page">
      <header
        ref={heroMotionRef}
        className="folio-page-intro contact-intro"
        data-page-hero-profile="contact"
      >
        <FaviconMark className="folio-intro-brand-mark" data-page-hero-reveal="visual" />
        <p className="folio-label" data-page-hero-reveal="eyebrow">
          Contact / Randhu Paksi Membumi
        </p>
        <h1 data-page-hero-reveal="title">
          Contact <em>Randhu</em>
        </h1>
        <p data-page-hero-reveal="copy">
          Freelance Frontend Developer for responsive product and dashboard UI and interactive
          websites. My Matik Creative Technology work began as an internship and continued as a
          freelance collaboration.
        </p>
      </header>
      <section
        className="folio-section paper-field contact-channels-section"
        data-reveal-late
        data-reveal-slow
      >
        <SectionHeading
          index="01"
          label="Contact channels"
          title={
            <>
              Professional <em>profiles</em>
            </>
          }
        />
        <div className="contact-profile-layout">
          <section
            className="contact-profile-panel"
            aria-labelledby="contact-direct-title"
            data-reveal
            data-reveal-motion="panel"
          >
            <h3 id="contact-direct-title" data-reveal data-reveal-motion="side-left">
              Get in touch
            </h3>
            <div className="contact-profile-actions">
              {emailChannel ? (
                <a
                  className="contact-email-primary"
                  href={emailChannel.href!}
                  data-reveal
                  data-reveal-motion="feature-left"
                >
                  <span className="contact-email-copy">
                    <span className="folio-label">{emailChannel.label}</span>
                    <span className="contact-profile-value">
                      <span className="contact-profile-value-text">{emailChannel.value}</span>
                      <Mail className="contact-profile-icon" aria-hidden="true" />
                    </span>
                  </span>
                  <ArrowUpRight className="contact-profile-arrow" aria-hidden="true" />
                </a>
              ) : (
                <p className="contact-note">
                  Email isn't published here yet. Use one of the social profiles to connect.
                </p>
              )}
              {siteIdentity.cvHref && (
                <a
                  className="contact-cv-link"
                  href={siteIdentity.cvHref}
                  target="_blank"
                  rel="noreferrer"
                  data-reveal
                  data-reveal-motion="badge"
                >
                  <span className="contact-profile-value contact-profile-secondary-value">
                    Read my CV
                    <FileText className="contact-profile-icon" aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="contact-profile-arrow" aria-hidden="true" />
                </a>
              )}
            </div>
          </section>
          <section
            className="contact-profile-panel"
            aria-labelledby="contact-online-title"
            data-reveal
            data-reveal-motion="panel"
          >
            <h3 id="contact-online-title" data-reveal data-reveal-motion="side-right">
              Find me online
            </h3>
            <ul className="contact-social-list">
              {socialLinks
                .filter(link => link.href)
                .map(link => {
                  const handle = getSocialHandle(link.key, link.href!)

                  return (
                    <li key={link.key}>
                      <a
                        className="contact-social-link"
                        href={link.href!}
                        target="_blank"
                        rel="noreferrer"
                        data-reveal
                        data-reveal-motion="side-right"
                      >
                        <SocialIcon
                          socialKey={link.key}
                          className="contact-profile-icon"
                          aria-hidden="true"
                        />
                        <span className="contact-social-copy">
                          <span>{link.label}</span>
                          {handle ? <span className="contact-social-handle">{handle}</span> : null}
                        </span>
                        <ArrowUpRight className="contact-profile-arrow" aria-hidden="true" />
                      </a>
                    </li>
                  )
                })}
            </ul>
          </section>
        </div>
      </section>
      <section className="folio-section contact-faq-section">
        <div className="contact-faq-topline">
          <SectionHeading
            index="02"
            label="Work & technologies"
            title={
              <>
                Availability & <em>stack</em>
              </>
            }
          >
            What I work on, how I build, and where to explore my projects.
          </SectionHeading>
          <div
            className="contact-faq-count"
            data-reveal
            data-reveal-motion="badge"
            aria-label={`${faqCount} answers across ${contactFaqGroups.length} topics`}
          >
            <strong>{String(faqCount).padStart(2, '0')}</strong>
            <span className="folio-label">
              answers
              <br />
              {String(contactFaqGroups.length).padStart(2, '0')} topics
            </span>
          </div>
        </div>
        <div className="contact-faq-groups">
          {contactFaqGroups.map((group, groupIndex) => (
            <section
              key={group.title}
              className="contact-faq-group"
              aria-labelledby={`contact-faq-group-${groupIndex + 1}`}
            >
              <header className="contact-faq-group-heading" data-reveal data-reveal-motion="panel">
                <p className="folio-label">
                  {String(groupIndex + 1).padStart(2, '0')} / {group.eyebrow}
                </p>
                <h3 id={`contact-faq-group-${groupIndex + 1}`}>{group.title}</h3>
                <p>{group.description}</p>
              </header>
              <div className="editorial-faq">
                {group.items.map(faq => {
                  const index = faqIndex++
                  const itemNumber = String(index + 1).padStart(2, '0')
                  const isOpen = openFaq === index

                  return (
                    <div
                      key={faq.question}
                      className="faq-item"
                      data-open={isOpen}
                      data-reveal
                      data-reveal-motion={index % 2 === 0 ? 'side-left' : 'side-right'}
                    >
                      <h4 className="faq-heading">
                        <button
                          id={`contact-faq-trigger-${itemNumber}`}
                          className="faq-trigger"
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`contact-faq-answer-${itemNumber}`}
                          onClick={() => setOpenFaq(current => (current === index ? null : index))}
                        >
                          <span className="folio-label">{itemNumber}</span>
                          <span className="faq-question">{faq.question}</span>
                          <span className="faq-sign" aria-hidden="true">
                            <ChevronDown />
                          </span>
                        </button>
                      </h4>
                      <div
                        id={`contact-faq-answer-${itemNumber}`}
                        className="faq-answer"
                        role="region"
                        aria-labelledby={`contact-faq-trigger-${itemNumber}`}
                        aria-hidden={!isOpen}
                        inert={!isOpen}
                      >
                        <div className="faq-answer-inner">
                          <p>{faq.answer}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
