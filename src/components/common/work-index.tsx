import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
} from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import type { ProfileHighlight } from '@/types/about'
import type { ProjectSummary } from '@/types/project'

type WorkIndexProps = {
  projects: ProjectSummary[]
  highlights?: ProfileHighlight[]
  interaction?: 'selected' | 'hover-accordion'
}

type WorkStoryBounds = {
  left: number
  top: number
  surfaceWidth: number
  surfaceHeight: number
  nameOffsetLeft: number
  nameOffsetTop: number
}

export function WorkIndex({ projects, highlights, interaction = 'selected' }: WorkIndexProps) {
  const isHoverAccordion = interaction === 'hover-accordion'
  const [activeIndex, setActiveIndex] = useState<number | null>(() => (isHoverAccordion ? null : 0))
  const activeIndexRef = useRef<number | null>(activeIndex)
  const pointerIndexRef = useRef<number | null>(null)
  const focusIndexRef = useRef<number | null>(null)
  const lastInputRef = useRef<'keyboard' | 'pointer'>('keyboard')
  const lastPointerTypeRef = useRef('')
  const ignoreNextFocusRef = useRef(false)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toggleRefs = useRef<Array<HTMLButtonElement | null>>([])
  const railRef = useRef<HTMLDivElement>(null)
  const firstBoundsRef = useRef<Map<string, WorkStoryBounds> | null>(null)
  const flipAnimationsRef = useRef<Animation[]>([])

  const stopFlipAnimations = useCallback(() => {
    for (const animation of flipAnimationsRef.current) animation.cancel()
    flipAnimationsRef.current = []
  }, [])

  const captureWorkStoryBounds = useCallback(() => {
    const cards = railRef.current?.querySelectorAll<HTMLElement>('[data-work-story-card]')
    if (!cards) return null

    const bounds = new Map<string, WorkStoryBounds>()
    for (const card of cards) {
      const index = card.dataset.workStoryIndex
      const surface = card.querySelector<HTMLElement>('.work-story-surface')
      const name = card.querySelector<HTMLElement>('.work-story-name')
      if (index === undefined || !surface || !name) continue

      const cardRect = card.getBoundingClientRect()
      const surfaceRect = surface.getBoundingClientRect()
      const nameRect = name.getBoundingClientRect()
      bounds.set(index, {
        left: cardRect.left,
        top: cardRect.top,
        surfaceWidth: surfaceRect.width,
        surfaceHeight: surfaceRect.height,
        nameOffsetLeft: nameRect.left - cardRect.left,
        nameOffsetTop: nameRect.top - cardRect.top,
      })
    }
    return bounds
  }, [])

  function activate(index: number | null) {
    if (activeIndexRef.current === index) return
    if (isHoverAccordion) firstBoundsRef.current = captureWorkStoryBounds()
    activeIndexRef.current = index
    setActiveIndex(index)
  }

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  function schedulePointerClose() {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null
      pointerIndexRef.current = null
      if (focusIndexRef.current === null) activate(null)
    }, 110)
  }

  function isFineHoverPointer(event: PointerEvent<HTMLElement>) {
    return (
      isHoverAccordion &&
      event.pointerType !== 'touch' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    )
  }

  function handleCardPointerEnter(index: number, event: PointerEvent<HTMLElement>) {
    if (!isFineHoverPointer(event)) return

    clearCloseTimer()
    pointerIndexRef.current = index
    if (focusIndexRef.current === null && activeIndexRef.current !== index) {
      activate(index)
    }
  }

  function handleCardPointerLeave(event: PointerEvent<HTMLElement>) {
    if (isFineHoverPointer(event)) schedulePointerClose()
  }

  function handleCardFocus(index: number) {
    if (!isHoverAccordion) {
      activate(index)
      return
    }
    if (ignoreNextFocusRef.current) {
      ignoreNextFocusRef.current = false
      return
    }
    focusIndexRef.current = lastInputRef.current === 'keyboard' ? index : null
  }

  function handleCardBlur(index: number, event: FocusEvent<HTMLElement>) {
    if (!isHoverAccordion) return
    const nextTarget = event.relatedTarget
    if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) return

    if (focusIndexRef.current === index) focusIndexRef.current = null
    if (activeIndexRef.current === index) activate(pointerIndexRef.current)
  }

  function handleToggleClick(index: number, event: ReactMouseEvent<HTMLButtonElement>) {
    if (!isHoverAccordion) {
      activate(index)
      return
    }

    const isPointerClick = event.detail > 0
    const isHoverPointer =
      isPointerClick &&
      lastPointerTypeRef.current !== 'touch' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (isHoverPointer) return

    const nextIndex = activeIndexRef.current === index ? null : index
    if (event.detail === 0) {
      lastInputRef.current = 'keyboard'
      focusIndexRef.current = nextIndex === null ? null : index
    } else if (lastPointerTypeRef.current === 'touch') {
      focusIndexRef.current = nextIndex === null ? null : index
    }
    if (nextIndex === null && pointerIndexRef.current === index) {
      pointerIndexRef.current = null
    }
    activate(nextIndex)
  }

  function handleCardKeyDown(index: number, event: ReactKeyboardEvent<HTMLElement>) {
    if (!isHoverAccordion || event.key !== 'Escape' || activeIndexRef.current !== index) return

    event.preventDefault()
    clearCloseTimer()
    pointerIndexRef.current = null
    focusIndexRef.current = null
    activate(null)
    if (document.activeElement !== toggleRefs.current[index]) {
      ignoreNextFocusRef.current = true
      toggleRefs.current[index]?.focus()
    }
  }

  useEffect(() => {
    if (!isHoverAccordion) return
    const markKeyboardInput = (event: KeyboardEvent) => {
      if (event.key === 'Tab' || event.key.startsWith('Arrow')) {
        lastInputRef.current = 'keyboard'
      }
    }
    const markPointerInput = (event: globalThis.PointerEvent) => {
      lastInputRef.current = 'pointer'
      lastPointerTypeRef.current = event.pointerType
      focusIndexRef.current = null
    }
    const handleResize = () => {
      firstBoundsRef.current = null
      stopFlipAnimations()
    }
    window.addEventListener('keydown', markKeyboardInput, true)
    window.addEventListener('pointerdown', markPointerInput, true)
    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      window.removeEventListener('keydown', markKeyboardInput, true)
      window.removeEventListener('pointerdown', markPointerInput, true)
      window.removeEventListener('resize', handleResize)
      clearCloseTimer()
      firstBoundsRef.current = null
      stopFlipAnimations()
    }
  }, [isHoverAccordion, stopFlipAnimations])

  useLayoutEffect(() => {
    if (!isHoverAccordion) return

    const firstBounds = firstBoundsRef.current
    firstBoundsRef.current = null
    const rail = railRef.current
    if (!firstBounds || !rail) return

    stopFlipAnimations()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cards = rail.querySelectorAll<HTMLElement>('[data-work-story-card]')
    const options: KeyframeAnimationOptions = {
      duration: 560,
      easing: 'cubic-bezier(0.2, 0.78, 0.22, 1)',
      fill: 'both',
    }

    const trackAnimation = (animation: Animation) => {
      flipAnimationsRef.current.push(animation)
      animation.addEventListener(
        'finish',
        () => {
          animation.cancel()
          flipAnimationsRef.current = flipAnimationsRef.current.filter(item => item !== animation)
        },
        { once: true },
      )
      animation.addEventListener(
        'cancel',
        () => {
          flipAnimationsRef.current = flipAnimationsRef.current.filter(item => item !== animation)
        },
        { once: true },
      )
    }

    for (const card of cards) {
      const index = card.dataset.workStoryIndex
      const first = index === undefined ? undefined : firstBounds.get(index)
      const surface = card.querySelector<HTMLElement>('.work-story-surface')
      if (!first || !surface) continue

      const cardRect = card.getBoundingClientRect()
      const surfaceRect = surface.getBoundingClientRect()
      const name = card.querySelector<HTMLElement>('.work-story-name')
      const translateX = first.left - cardRect.left
      const translateY = first.top - cardRect.top
      const scaleX = first.surfaceWidth / surfaceRect.width
      const scaleY = first.surfaceHeight / surfaceRect.height

      if (Math.abs(scaleX - 1) > 0.005 || Math.abs(scaleY - 1) > 0.005) {
        trackAnimation(
          surface.animate(
            [
              {
                transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scaleX}, ${scaleY})`,
              },
              { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
            ],
            options,
          ),
        )
      } else if (Math.abs(translateX) > 0.5 || Math.abs(translateY) > 0.5) {
        trackAnimation(
          surface.animate(
            [
              { transform: `translate3d(${translateX}px, ${translateY}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            options,
          ),
        )
      }

      if (name) {
        const nameRect = name.getBoundingClientRect()
        const translateNameX = first.nameOffsetLeft - (nameRect.left - cardRect.left)
        const translateNameY = first.nameOffsetTop - (nameRect.top - cardRect.top)
        if (Math.abs(translateNameX) > 0.5 || Math.abs(translateNameY) > 0.5) {
          trackAnimation(
            name.animate(
              [
                { transform: `translate3d(${translateNameX}px, ${translateNameY}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              options,
            ),
          )
        }
      }
    }
  }, [activeIndex, isHoverAccordion, stopFlipAnimations])

  return (
    <div
      className={`work-story-explorer${isHoverAccordion ? ' work-story-explorer--accordion' : ''}`}
      data-reveal
    >
      <div
        ref={railRef}
        className="work-story-rail"
        role="group"
        aria-label="Select a project to explore"
        onPointerLeave={event => {
          if (isFineHoverPointer(event)) schedulePointerClose()
        }}
      >
        {projects.map((project, index) => {
          const isActive = index === activeIndex
          const detailsId = `work-story-details-${project.slug}`
          const highlight = highlights?.find(item => item.projectSlug === project.slug)

          return (
            <article
              key={project.slug}
              className="work-story-card"
              data-work-story-card
              data-work-story-index={index}
              data-active={isActive}
              style={{ '--story-order': index } as CSSProperties}
              onFocusCapture={() => handleCardFocus(index)}
              onBlurCapture={event => handleCardBlur(index, event)}
              onKeyDownCapture={event => handleCardKeyDown(index, event)}
              onPointerEnter={event => handleCardPointerEnter(index, event)}
              onPointerLeave={handleCardPointerLeave}
            >
              <div className="work-story-surface" aria-hidden="true">
                <div className="work-story-art">
                  {project.thumbnail?.src ? (
                    <ResponsiveImage
                      src={project.thumbnail.src}
                      srcSet={project.thumbnail.srcSet}
                      sizes="(max-width: 760px) 100vw, (max-width: 1100px) 38vw, 58vw"
                      alt=""
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      decoding="async"
                      className="size-full"
                      imageClassName="size-full object-cover"
                    />
                  ) : (
                    <span className="work-story-fallback" aria-hidden="true">
                      {project.name}
                    </span>
                  )}
                  <span className="work-story-shade" aria-hidden="true" />
                </div>
              </div>
              <button
                className="work-story-toggle"
                type="button"
                aria-label={`${isActive ? 'Showing' : 'Show'} ${project.name} project details`}
                aria-expanded={isActive}
                aria-controls={detailsId}
                ref={element => {
                  toggleRefs.current[index] = element
                }}
                onClick={event => handleToggleClick(index, event)}
              >
                <span className="work-story-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="work-story-name">{project.name}</span>
                <span className="work-story-category">{project.category}</span>
                <span className="work-story-expand" aria-hidden="true">
                  <Plus />
                </span>
              </button>
              <div
                id={detailsId}
                className="work-story-details"
                hidden={!isHoverAccordion && !isActive}
                aria-hidden={!isActive}
                inert={isHoverAccordion ? !isActive : undefined}
              >
                {highlight ? <p className="work-story-fact">{highlight.fact}</p> : null}
                <p>{highlight?.description ?? project.summary}</p>
                {!highlight ? (
                  <ul aria-label={`${project.name} focus areas`}>
                    {project.focusAreas.slice(0, 2).map(area => (
                      <li key={area}>{area}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="work-story-actions">
                  <Link to={`/projects/${project.slug}`}>
                    Read case study <ArrowUpRight aria-hidden="true" />
                  </Link>
                  {project.links.demo ? (
                    <a href={project.links.demo} target="_blank" rel="noreferrer">
                      Live product <ArrowUpRight aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <div className="work-story-status" aria-live="polite" aria-atomic="true">
        <span className="folio-label">
          {activeIndex === null
            ? `-- / ${String(projects.length).padStart(2, '0')}`
            : `${String(activeIndex + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`}
        </span>
        <span>
          {activeIndex === null ? 'Select a project to explore' : projects[activeIndex]?.name}
        </span>
        <span className="work-story-status-track" aria-hidden="true">
          <span
            style={
              isHoverAccordion
                ? {
                    width: '100%',
                    transform: `scaleX(${activeIndex === null ? 0 : (activeIndex + 1) / projects.length})`,
                  }
                : {
                    width: `${activeIndex === null ? 0 : ((activeIndex + 1) / projects.length) * 100}%`,
                  }
            }
          />
        </span>
      </div>
    </div>
  )
}
