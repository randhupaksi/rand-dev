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

    const observer = new IntersectionObserver(
      entries => {
        const visibleItems = entries
          .filter(entry => entry.isIntersecting)
          .sort((first, second) => {
            const viewportCenter = window.innerHeight / 2
            const firstDistance = Math.abs(first.boundingClientRect.top - viewportCenter)
            const secondDistance = Math.abs(second.boundingClientRect.top - viewportCenter)
            return firstDistance - secondDistance
          })

        const nextIndex = Number(visibleItems[0]?.target.getAttribute('data-scroll-index'))
        if (Number.isInteger(nextIndex)) setActiveIndex(nextIndex)
      },
      { rootMargin: '-38% 0px -42% 0px', threshold: 0 },
    )

    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [dependencyKey, itemCount])

  return { containerRef, activeIndex }
}
