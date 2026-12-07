import { useEffect, useRef, useState } from 'react'

/** Keeps editorial steps in sync with the item passing through the viewport center. */
export function useActiveScrollIndex<T extends HTMLElement>(
  itemCount: number,
  dependencyKey?: string,
) {
  const containerRef = useRef<T>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container || itemCount < 2) return

    const items = Array.from(container.querySelectorAll<HTMLElement>('[data-scroll-item]'))
    if (items.length < 2) return

    const intersectingItems = new Set<HTMLElement>()
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          const item = entry.target as HTMLElement
          if (entry.isIntersecting) {
            intersectingItems.add(item)
          } else {
            intersectingItems.delete(item)
          }
        })

        const centerCandidates = Array.from(intersectingItems).sort((first, second) => {
          const viewportCenter = window.innerHeight / 2
          const firstBounds = first.getBoundingClientRect()
          const secondBounds = second.getBoundingClientRect()
          const firstCenter = firstBounds.top + firstBounds.height / 2
          const secondCenter = secondBounds.top + secondBounds.height / 2
          const firstDistance = Math.abs(firstCenter - viewportCenter)
          const secondDistance = Math.abs(secondCenter - viewportCenter)
          return firstDistance - secondDistance
        })
        const nextItem = centerCandidates[0]
        const nextIndex = Number(nextItem?.getAttribute('data-scroll-index'))
        if (Number.isInteger(nextIndex)) setActiveIndex(nextIndex)
      },
      { rootMargin: '-38% 0px -42% 0px', threshold: 0 },
    )

    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [dependencyKey, itemCount])

  return { containerRef, activeIndex }
}
