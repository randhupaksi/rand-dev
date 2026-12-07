type FaviconMarkProps = {
  className?: string
  'data-page-hero-reveal'?: string
  'data-reveal'?: boolean
  'data-reveal-motion'?: string
}

export function FaviconMark({
  className,
  'data-page-hero-reveal': heroReveal,
  'data-reveal': reveal,
  'data-reveal-motion': revealMotion,
}: FaviconMarkProps) {
  return (
    <img
      className={className}
      src="/favicon.svg"
      alt=""
      aria-hidden="true"
      data-page-hero-reveal={heroReveal}
      data-reveal={reveal}
      data-reveal-motion={revealMotion}
    />
  )
}
