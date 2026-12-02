import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

type SnapGalleryProps = {
  children: ReactNode
  label: string
  className?: string
}

export function SnapGallery({ children, label, className = '' }: SnapGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canScrollBackward, setCanScrollBackward] = useState(false)
  const [canScrollForward, setCanScrollForward] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemCount, setItemCount] = useState(0)

  const updatePosition = useCallback(() => {
    const track = trackRef.current
    if (!track) return

    const items = Array.from(track.children) as HTMLElement[]
    const first = items[0]
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    const step = first ? first.getBoundingClientRect().width + gap : 1
    const index = Math.round(track.scrollLeft / step)

    setCanScrollBackward(track.scrollLeft > 2)
    setCanScrollForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 2)
    setCurrentIndex(Math.min(Math.max(index, 0), Math.max(items.length - 1, 0)))
    setItemCount(items.length)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    updatePosition()
    const observer = new ResizeObserver(updatePosition)
    observer.observe(track)
    Array.from(track.children).forEach(item => observer.observe(item))
    track.addEventListener('scroll', updatePosition, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener('scroll', updatePosition)
    }
  }, [updatePosition, children])

  const scrollByCard = (direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    const first = track.firstElementChild as HTMLElement | null
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    const step = first ? first.getBoundingClientRect().width + gap : track.clientWidth
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({ left: direction * step, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <div className={`snap-gallery ${className}`}>
      <div
        ref={trackRef}
        className="snap-gallery-track"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </div>
      <div className="snap-gallery-controls">
        <p className="folio-label" aria-live="polite" aria-atomic="true">
          {String(currentIndex + 1).padStart(2, '0')} / {String(itemCount).padStart(2, '0')}
        </p>
        <div>
          <button
            type="button"
            className="snap-gallery-button"
            aria-label={`Previous item in ${label}`}
            onClick={() => scrollByCard(-1)}
            disabled={!canScrollBackward}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className="snap-gallery-button"
            aria-label={`Next item in ${label}`}
            onClick={() => scrollByCard(1)}
            disabled={!canScrollForward}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
