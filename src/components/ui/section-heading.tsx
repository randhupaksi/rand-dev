import type { ReactNode } from 'react'
export function SectionHeading({
  index,
  label,
  title,
  children,
}: {
  index: string
  label: string
  title: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="folio-heading" data-section-reveal>
      <p className="folio-label" data-reveal data-section-reveal-part="eyebrow">
        <span>{index}</span>
        {label}
      </p>
      <div>
        <h2 data-reveal-mask data-section-reveal-part="title">
          {title}
        </h2>
        {children && (
          <p className="folio-intro" data-reveal data-section-reveal-part="copy">
            {children}
          </p>
        )}
      </div>
    </header>
  )
}
