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
    <header className="folio-heading">
      <p className="folio-label" data-reveal>
        <span>{index}</span>
        {label}
      </p>
      <div>
        <h2 data-reveal-mask>{title}</h2>
        {children && (
          <p className="folio-intro" data-reveal>
            {children}
          </p>
        )}
      </div>
    </header>
  )
}
