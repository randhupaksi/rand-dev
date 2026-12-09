import '@/styles/experience-page.css'

function Shape({ className = '' }: { className?: string }) {
  return <span className={'experience-skeleton-shape ' + className} />
}

function Lines() {
  return (
    <div className="experience-skeleton-copy" aria-hidden="true">
      <Shape className="experience-skeleton-line" />
      <Shape className="experience-skeleton-line experience-skeleton-line--medium" />
      <Shape className="experience-skeleton-line experience-skeleton-line--short" />
    </div>
  )
}

function SecondaryCardSkeleton() {
  return (
    <article className="experience-secondary-card">
      <div className="experience-secondary-meta">
        <Shape className="experience-skeleton-eyebrow" />
        <Shape className="experience-secondary-index experience-skeleton-row" />
      </div>
      <Shape className="experience-skeleton-detail-title" />
      <Lines />
      <div className="experience-impact-media experience-skeleton-impact-media">
        <Shape className="experience-skeleton-mentorship-photo" />
        <div className="experience-impact-media-caption">
          <Shape className="experience-skeleton-media-caption-line" />
          <Shape className="experience-skeleton-media-caption-line experience-skeleton-media-caption-line--short" />
        </div>
      </div>
    </article>
  )
}

function RecognitionCardSkeleton() {
  return (
    <article className="experience-secondary-card experience-recognition-card">
      <div className="experience-secondary-meta">
        <Shape className="experience-skeleton-eyebrow" />
      </div>
      <div className="experience-recognition-list">
        <div className="experience-recognition-entry experience-recognition-entry--student">
          <div className="experience-recognition-entry-inner experience-recognition-entry-inner--student">
            <Shape className="experience-skeleton-detail-title" />
            <Lines />
            <Shape className="experience-skeleton-recognition-preview-image experience-skeleton-recognition-preview-image--student" />
            <Shape className="experience-skeleton-recognition-preview-action" />
          </div>
        </div>
        <div className="experience-recognition-entry experience-recognition-entry--innovator">
          <div className="experience-recognition-entry-inner experience-recognition-entry-inner--innovator">
            <Shape className="experience-skeleton-detail-title" />
            <Lines />
            <Shape className="experience-skeleton-recognition-preview-image experience-skeleton-recognition-preview-image--innovator" />
            <Shape className="experience-skeleton-recognition-preview-action" />
          </div>
        </div>
      </div>
    </article>
  )
}

function ImpactCardSkeleton() {
  return (
    <article className="experience-impact-featured experience-impact-featured--compact">
      <div className="experience-impact-overview">
        <div className="experience-secondary-meta">
          <Shape className="experience-skeleton-eyebrow" />
          <Shape className="experience-skeleton-row" />
        </div>
        <Shape className="experience-skeleton-feature-title" />
        <Lines />
        <div className="experience-impact-actions">
          <Shape className="experience-skeleton-impact-action" />
          <div className="experience-impact-milestone">
            <Shape className="experience-skeleton-eyebrow" />
            <span className="experience-milestone-line">
              <Shape className="experience-skeleton-milestone" />
              <Shape className="experience-skeleton-milestone-unit" />
            </span>
          </div>
        </div>
      </div>
      <Shape className="experience-skeleton-mentorship-photo" />
    </article>
  )
}

export function ExperiencePageSkeleton() {
  return (
    <div className="editorial-page experience-page experience-page--skeleton" aria-hidden="true">
      <header className="folio-page-intro experience-intro">
        <div className="experience-intro-frame">
          <div className="experience-intro-grid">
            <div className="experience-intro-main">
              <Shape className="experience-skeleton-eyebrow" />
              <div className="experience-skeleton-hero-title">
                <Shape className="experience-skeleton-hero-line" />
                <Shape className="experience-skeleton-hero-line" />
                <Shape className="experience-skeleton-hero-line experience-skeleton-hero-line--mobile" />
              </div>
              <div className="experience-skeleton-intro-copy">
                <div className="experience-skeleton-copy">
                  <Shape className="experience-skeleton-line" />
                  <Shape className="experience-skeleton-line experience-skeleton-line--medium" />
                  <Shape className="experience-skeleton-line experience-skeleton-line--short" />
                </div>
                <Shape className="experience-skeleton-action" />
              </div>
            </div>
            <section className="experience-glance experience-glance--skeleton">
              <Shape className="experience-glance-title experience-skeleton-shape" />
              <ol className="experience-glance-list">
                {Array.from({ length: 3 }, (_, index) => (
                  <li className="experience-glance-row" key={index}>
                    <Shape className="experience-glance-index experience-skeleton-shape" />
                    <div className="experience-skeleton-glance-copy">
                      <Shape className="experience-skeleton-glance-heading" />
                      <Shape className="experience-skeleton-glance-detail" />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </header>

      <section className="folio-section experience-impact-section">
        <header className="folio-heading">
          <Shape className="experience-skeleton-eyebrow" />
          <div>
            <Shape className="experience-skeleton-title experience-skeleton-title--impact" />
            <Lines />
          </div>
        </header>
        <div className="experience-impact-grid">
          <RecognitionCardSkeleton />
          <ImpactCardSkeleton />
          <SecondaryCardSkeleton />
        </div>
      </section>

      <section className="folio-section paper-field experience-primary-section">
        <header className="folio-heading">
          <Shape className="experience-skeleton-eyebrow" />
          <div>
            <Shape className="experience-skeleton-title" />
            <Lines />
          </div>
        </header>
        <article className="experience-feature-card">
          <div className="experience-feature-overview">
            <div className="experience-feature-meta">
              <Shape className="experience-skeleton-eyebrow" />
              <Shape className="experience-skeleton-row" />
            </div>
            <Shape className="experience-skeleton-feature-title" />
            <Lines />
          </div>
          <ul className="experience-contributions">
            {Array.from({ length: 3 }, (_, index) => (
              <li key={index}>
                <Shape className="experience-skeleton-row" />
                <Lines />
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  )
}
