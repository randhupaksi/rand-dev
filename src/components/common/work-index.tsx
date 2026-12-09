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
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, ChevronDown, Plus, School } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import { scheduleScrollTriggerRefresh } from '@/lib/schedule-scroll-trigger-refresh'
import type { ProfileHighlight } from '@/types/about'
import type { ProjectSummary } from '@/types/project'

type WorkIndexProps = {
  projects: ProjectSummary[]
  highlights?: ProfileHighlight[]
  columnsPerRow?: number
  variant?: 'default' | 'project-highlights'
  interaction?:
    'selected' | 'hover-accordion' | 'scroll-reveal' | 'expanded-list' | 'pinned-sequence'
}

type WorkStoryBounds = {
  left: number
  top: number
  surfaceWidth: number
  surfaceHeight: number
  nameOffsetLeft: number
  nameOffsetTop: number
}

const projectMarkAssets: Record<string, string> = {
  ranbience: '/project-icons/ranbience.svg',
  ranmotion: '/project-icons/ranmotion.svg',
  'rancode-lab': '/project-icons/rancode-lab.svg',
  ranledger: '/project-icons/ranledger.svg',
  'rand-studio': '/project-icons/rand-studio.svg',
  ranfession: '/project-icons/ranfession.svg',
}

export function WorkIndex({
  projects,
  highlights,
  columnsPerRow,
  variant = 'default',
  interaction = 'selected',
}: WorkIndexProps) {
  const isPinnedSequence = interaction === 'pinned-sequence'
  const [sequenceAvailable, setSequenceAvailable] = useState(false)
  const [sequenceBypassed, setSequenceBypassed] = useState(false)
  const sequenceMode = isPinnedSequence && sequenceAvailable && !sequenceBypassed
  const isHoverAccordion = interaction === 'hover-accordion' || (isPinnedSequence && !sequenceMode)
  const isScrollReveal = interaction === 'scroll-reveal'
  const isExpandedList = interaction === 'expanded-list'
  const [isMobileViewport, setIsMobileViewport] = useState(false)
  const isMobileViewportRef = useRef(false)
  const [autoOpenIndices, setAutoOpenIndices] = useState<Set<number>>(() => new Set())
  const autoOpenIndicesRef = useRef(autoOpenIndices)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [manualOpenIndices, setManualOpenIndices] = useState<Set<number>>(() => new Set())
  const manualOpenIndicesRef = useRef(manualOpenIndices)
  const [manualClosedIndices, setManualClosedIndices] = useState<Set<number>>(() => new Set())
  const manualClosedIndicesRef = useRef(manualClosedIndices)
  const manualIndicesRef = useRef(new Set<number>())
  const autoOpenedIndicesRef = useRef(new Set<number>())
  const [activeIndex, setActiveIndex] = useState<number | null>(() =>
    isHoverAccordion || isScrollReveal || isExpandedList ? null : 0,
  )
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
  const sequenceProgressRef = useRef(0)
  const previousSequenceProgressRef = useRef<number | null>(null)
  const manualSequenceProgressRef = useRef(0)
  const manualSequenceOverrideRef = useRef(false)
  const stopFlipAnimations = useCallback(() => {
    for (const animation of flipAnimationsRef.current) animation.cancel()
    flipAnimationsRef.current = []
  }, [])

  useLayoutEffect(() => {
    if (!isPinnedSequence) return

    const heightQuery = window.matchMedia('(min-height: 760px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const syncSequenceAvailability = () => {
      setSequenceAvailable(heightQuery.matches && motionQuery.matches)
    }

    syncSequenceAvailability()
    heightQuery.addEventListener('change', syncSequenceAvailability)
    motionQuery.addEventListener('change', syncSequenceAvailability)
    return () => {
      heightQuery.removeEventListener('change', syncSequenceAvailability)
      motionQuery.removeEventListener('change', syncSequenceAvailability)
    }
  }, [isPinnedSequence])

  useLayoutEffect(() => {
    if (!isScrollReveal) return

    const mobileQuery = window.matchMedia('(max-width: 680px)')
    const syncViewportMode = () => {
      const nextIsMobile = mobileQuery.matches
      setIsMobileViewport(nextIsMobile)
      if (isMobileViewportRef.current === nextIsMobile) return

      isMobileViewportRef.current = nextIsMobile
      const nextActiveIndex = nextIsMobile
        ? null
        : (Array.from(manualOpenIndicesRef.current).pop() ?? null)
      activeIndexRef.current = nextActiveIndex
      setActiveIndex(nextActiveIndex)
    }

    syncViewportMode()
    mobileQuery.addEventListener('change', syncViewportMode)
    return () => mobileQuery.removeEventListener('change', syncViewportMode)
  }, [isScrollReveal])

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

  const activate = useCallback(
    (index: number | null) => {
      if (activeIndexRef.current === index) return
      if (isHoverAccordion) firstBoundsRef.current = captureWorkStoryBounds()
      activeIndexRef.current = index
      setActiveIndex(index)
    },
    [captureWorkStoryBounds, isHoverAccordion],
  )

  const selectSequenceIndex = useCallback(
    (index: number, manual = false) => {
      if (!isPinnedSequence || projects.length === 0) return

      const nextIndex = Math.max(0, Math.min(projects.length - 1, index))
      if (manual) {
        manualSequenceOverrideRef.current = true
        manualSequenceProgressRef.current = sequenceProgressRef.current
      }

      const focusedElement = document.activeElement
      const focusedCard =
        focusedElement instanceof HTMLElement
          ? focusedElement.closest<HTMLElement>('[data-work-story-index]')
          : null
      const focusedIndex = Number(focusedCard?.dataset.workStoryIndex)
      if (focusedCard && Number.isInteger(focusedIndex) && focusedIndex !== nextIndex) {
        const sequenceRoot = railRef.current?.closest<HTMLElement>('.work-story-explorer')
        sequenceRoot
          ?.querySelector<HTMLButtonElement>('.work-story-sequence-browse')
          ?.focus({ preventScroll: true })
      }

      activate(nextIndex)
    },
    [activate, isPinnedSequence, projects.length],
  )

  useLayoutEffect(() => {
    if (!sequenceMode || projects.length < 2) return

    const root = railRef.current?.closest<HTMLElement>('.work-story-explorer')
    if (!root) return

    gsap.registerPlugin(ScrollTrigger)
    const lastIndex = projects.length - 1
    sequenceProgressRef.current = 0
    previousSequenceProgressRef.current = null
    manualSequenceOverrideRef.current = false
    selectSequenceIndex(0)

    const clampIndex = (index: number) => Math.max(0, Math.min(lastIndex, index))
    const setIndexFromProgress = (progress: number) => {
      const index = clampIndex(Math.round(progress * lastIndex))
      selectSequenceIndex(index)
    }

    const trigger = ScrollTrigger.create({
      trigger: root,
      pin: root,
      pinSpacing: true,
      anticipatePin: 1,
      start: 'center center',
      end: () => {
        const stepDistance = Math.min(198, Math.max(185, window.innerHeight * 0.21))
        return `+=${Math.round(stepDistance * lastIndex)}`
      },
      invalidateOnRefresh: true,
      snap: {
        snapTo: 1 / lastIndex,
        directional: true,
        delay: 0.2,
        duration: { min: 0.18, max: 0.34 },
        ease: 'power1.inOut',
        inertia: false,
      },
      onRefresh: self => {
        sequenceProgressRef.current = self.progress
        previousSequenceProgressRef.current = self.progress
        if (!manualSequenceOverrideRef.current) setIndexFromProgress(self.progress)
      },
      onUpdate: self => {
        const progress = self.progress
        const previousProgress = previousSequenceProgressRef.current
        sequenceProgressRef.current = progress
        previousSequenceProgressRef.current = progress

        if (previousProgress === null) {
          setIndexFromProgress(progress)
          return
        }

        const moved = Math.abs(progress - previousProgress) > 0.001
        if (!moved) return

        const wasManualOverride = manualSequenceOverrideRef.current
        if (wasManualOverride && Math.abs(progress - manualSequenceProgressRef.current) > 0.001) {
          manualSequenceOverrideRef.current = false
        }
        if (manualSequenceOverrideRef.current) return
        setIndexFromProgress(progress)
      },
      onSnapComplete: self => {
        if (manualSequenceOverrideRef.current) return
        setIndexFromProgress(self.progress)
      },
    })

    ScrollTrigger.refresh()
    return () => {
      trigger.kill()
      ScrollTrigger.refresh()
    }
  }, [projects.length, selectSequenceIndex, sequenceMode])

  useLayoutEffect(() => {
    if (!isPinnedSequence || !sequenceBypassed || sequenceMode) return
    toggleRefs.current[0]?.focus({ preventScroll: true })
  }, [isPinnedSequence, sequenceBypassed, sequenceMode])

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

  function supportsFineHoverPointer(event: PointerEvent<HTMLElement>) {
    return (
      event.pointerType !== 'touch' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    )
  }

  function isFineHoverPointer(event: PointerEvent<HTMLElement>) {
    return isHoverAccordion && supportsFineHoverPointer(event)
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

  function handleScrollRevealPointerEnter(index: number, event: PointerEvent<HTMLElement>) {
    if (!isScrollReveal || isMobileViewport || !supportsFineHoverPointer(event)) return
    setHoveredIndex(index)
    if (!manualClosedIndicesRef.current.has(index)) activate(index)
  }

  function handleScrollRevealPointerLeave(index: number, event: PointerEvent<HTMLElement>) {
    if (!isScrollReveal || isMobileViewport || !supportsFineHoverPointer(event)) return

    setHoveredIndex(current => (current === index ? null : current))
    if (!manualOpenIndicesRef.current.has(index)) {
      const nextManualClosedIndices = new Set(manualClosedIndicesRef.current)
      nextManualClosedIndices.delete(index)
      manualClosedIndicesRef.current = nextManualClosedIndices
      setManualClosedIndices(nextManualClosedIndices)
    }
    if (activeIndexRef.current === index) {
      activate(Array.from(manualOpenIndicesRef.current).pop() ?? null)
    }
  }

  function handleCardFocus(index: number) {
    if (isPinnedSequence && sequenceMode) {
      selectSequenceIndex(index, true)
      return
    }
    if (isScrollReveal || isExpandedList) return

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
    if (isPinnedSequence && sequenceMode) {
      selectSequenceIndex(index, true)
      return
    }

    if (isScrollReveal) {
      const nextManualOpenIndices = new Set(manualOpenIndicesRef.current)
      const nextManualClosedIndices = new Set(manualClosedIndicesRef.current)

      if (isMobileViewport) {
        manualIndicesRef.current.add(index)
        const nextAutoOpenIndices = new Set(autoOpenIndicesRef.current)
        if (nextAutoOpenIndices.has(index)) {
          nextAutoOpenIndices.delete(index)
          nextManualOpenIndices.delete(index)
          nextManualClosedIndices.delete(index)
          activate(Array.from(nextAutoOpenIndices).pop() ?? null)
        } else {
          nextAutoOpenIndices.add(index)
          nextManualOpenIndices.add(index)
          nextManualClosedIndices.delete(index)
          activate(index)
        }
        autoOpenIndicesRef.current = nextAutoOpenIndices
        setAutoOpenIndices(nextAutoOpenIndices)
      } else {
        const isHoveredOpen = hoveredIndex === index && !manualClosedIndicesRef.current.has(index)
        const isCurrentlyOpen = nextManualOpenIndices.has(index) || isHoveredOpen
        if (isCurrentlyOpen) {
          nextManualOpenIndices.delete(index)
          if (hoveredIndex === index) nextManualClosedIndices.add(index)
          else nextManualClosedIndices.delete(index)
          activate(Array.from(nextManualOpenIndices).pop() ?? null)
        } else {
          nextManualOpenIndices.add(index)
          nextManualClosedIndices.delete(index)
          activate(index)
        }
      }

      manualOpenIndicesRef.current = nextManualOpenIndices
      manualClosedIndicesRef.current = nextManualClosedIndices
      setManualOpenIndices(nextManualOpenIndices)
      setManualClosedIndices(nextManualClosedIndices)
      return
    }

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
    if (!(isScrollReveal && isMobileViewport) || projects.length === 0) return

    const rail = railRef.current
    if (!rail) return

    gsap.registerPlugin(ScrollTrigger)
    const cards = Array.from(rail.querySelectorAll<HTMLElement>('[data-work-story-card]'))
    const triggers = cards.map(card => {
      const index = Number(card.dataset.workStoryIndex)

      return ScrollTrigger.create({
        trigger: card,
        start: 'top 50%',
        onEnter: () => {
          if (!Number.isInteger(index)) return
          activate(index)
          if (manualIndicesRef.current.has(index) || autoOpenedIndicesRef.current.has(index)) return

          autoOpenedIndicesRef.current.add(index)
          const nextOpenIndices = new Set(autoOpenIndicesRef.current)
          nextOpenIndices.add(index)
          autoOpenIndicesRef.current = nextOpenIndices
          setAutoOpenIndices(nextOpenIndices)
        },
        onEnterBack: () => {
          if (Number.isInteger(index)) activate(index)
        },
      })
    })
    const cancelScheduledRefresh = scheduleScrollTriggerRefresh()

    return () => {
      cancelScheduledRefresh()
      triggers.forEach(trigger => trigger.kill())
    }
  }, [activate, isMobileViewport, isScrollReveal, projects.length])

  useLayoutEffect(() => {
    if (!(isScrollReveal && isMobileViewport)) return

    const cancelScheduledRefresh = scheduleScrollTriggerRefresh()
    return cancelScheduledRefresh
  }, [autoOpenIndices, isMobileViewport, isScrollReveal, manualOpenIndices])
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

  const isProjectActive = (index: number) =>
    isExpandedList
      ? true
      : isScrollReveal
        ? isMobileViewport
          ? autoOpenIndices.has(index)
          : manualOpenIndices.has(index) ||
            (hoveredIndex === index && !manualClosedIndices.has(index))
        : index === activeIndex

  const renderWorkStoryCard = (project: ProjectSummary, index: number) => {
    const isActive = isProjectActive(index)
    const detailsId = 'work-story-details-' + project.slug
    const highlight = highlights?.find(item => item.projectSlug === project.slug)
    const isProjectHighlight = variant === 'project-highlights'

    return (
      <article
        key={project.slug}
        className={
          'work-story-card' + (isProjectHighlight ? ' work-story-card--project-highlight' : '')
        }
        data-project-slug={project.slug}
        data-work-story-card
        data-work-story-index={index}
        data-active={isActive}
        data-reveal={isExpandedList ? true : undefined}
        data-reveal-motion={
          isExpandedList ? (index % 2 === 0 ? 'feature-left' : 'feature-right') : undefined
        }
        data-reveal-cascade={isExpandedList ? true : undefined}
        aria-hidden={sequenceMode ? !isActive : undefined}
        inert={sequenceMode && !isActive ? true : undefined}
        style={{ '--story-order': index } as CSSProperties}
        onFocusCapture={() => handleCardFocus(index)}
        onBlurCapture={event => handleCardBlur(index, event)}
        onKeyDownCapture={event => handleCardKeyDown(index, event)}
        onPointerEnter={event => {
          handleCardPointerEnter(index, event)
          handleScrollRevealPointerEnter(index, event)
        }}
        onPointerLeave={event => {
          handleCardPointerLeave(event)
          handleScrollRevealPointerLeave(index, event)
        }}
      >
        <div
          className="work-story-surface"
          aria-hidden="true"
          data-reveal-step="media"
          data-reveal-motion="image"
        >
          <div className="work-story-art">
            {project.thumbnail?.src ? (
              <ResponsiveImage
                src={project.thumbnail.src}
                srcSet={project.thumbnail.srcSet}
                highDensityJpegSrcSet={
                  isProjectHighlight && project.thumbnail.src.endsWith('.jpg')
                    ? `${project.thumbnail.src} 1440w`
                    : undefined
                }
                sizes={
                  isProjectHighlight
                    ? '(max-width: 760px) 100vw, 64vw'
                    : '(max-width: 760px) 100vw, (max-width: 1100px) 38vw, 58vw'
                }
                alt=""
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                decoding="async"
                className="size-full"
                imageClassName={`size-full object-cover${project.slug === 'absensi-cn' ? ' media-image--trim-bottom' : ''}`}
              />
            ) : (
              <span className="work-story-fallback" aria-hidden="true">
                {project.name}
              </span>
            )}
            <span className="work-story-shade" aria-hidden="true" />
          </div>
        </div>
        {isExpandedList ? (
          <div
            className="work-story-heading"
            data-reveal-step="title"
            data-reveal-motion="headline"
          >
            <span className="work-story-index">{String(index + 1).padStart(2, '0')}</span>
            <h2 className="work-story-name">{project.name}</h2>
            <span className="work-story-category">{project.category}</span>
            <span className="work-story-project-mark" aria-hidden="true">
              {projectMarkAssets[project.slug] ? (
                <img src={projectMarkAssets[project.slug]} alt="" decoding="async" />
              ) : project.slug === 'absensi-cn' ? (
                <School size={20} strokeWidth={1.7} />
              ) : (
                <span>
                  {project.name
                    .split(/\s+/)
                    .map(word => word.charAt(0))
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              )}
            </span>
          </div>
        ) : (
          <button
            className={
              'work-story-toggle' +
              (isProjectHighlight ? ' work-story-toggle--project-highlight' : '')
            }
            type="button"
            aria-label={(isActive ? 'Showing ' : 'Show ') + project.name + ' project details'}
            aria-expanded={isActive}
            aria-controls={detailsId}
            ref={element => {
              toggleRefs.current[index] = element
            }}
            onClick={event => handleToggleClick(index, event)}
          >
            <span className="work-story-index">{String(index + 1).padStart(2, '0')}</span>
            {isProjectHighlight ? (
              <span className="project-highlight-copy">
                <span className="work-story-name">{project.name}</span>
                <span className="work-story-teaser">{highlight?.teaser ?? project.summary}</span>
                <span className="work-story-category">{project.category}</span>
              </span>
            ) : (
              <>
                <span className="work-story-name">{project.name}</span>
                <span className="work-story-category">{project.category}</span>
              </>
            )}
            {isProjectHighlight ? (
              <span className="work-story-project-mark" aria-hidden="true">
                {projectMarkAssets[project.slug] ? (
                  <img src={projectMarkAssets[project.slug]} alt="" decoding="async" />
                ) : project.slug === 'absensi-cn' ? (
                  <School size={20} strokeWidth={1.7} />
                ) : (
                  <span>
                    {project.name
                      .split(/\s+/)
                      .map(word => word.charAt(0))
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                )}
              </span>
            ) : null}
            <span className="work-story-expand" aria-hidden="true">
              {isScrollReveal ? <ChevronDown /> : <Plus />}
            </span>
          </button>
        )}
        <div
          id={detailsId}
          className="work-story-details"
          data-reveal-step={isExpandedList ? 'copy' : undefined}
          data-reveal-motion={isExpandedList ? 'side-left' : undefined}
          hidden={!isExpandedList && !isHoverAccordion && !isActive}
          aria-hidden={!isActive}
          inert={isHoverAccordion || isScrollReveal ? !isActive : undefined}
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
          <div
            className="work-story-actions"
            data-reveal-step={isExpandedList ? 'action' : undefined}
            data-reveal-motion={isExpandedList ? 'badge' : undefined}
          >
            <Link to={`/projects/${project.slug}`}>
              Project details <ArrowUpRight aria-hidden="true" />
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
  }

  const projectRowSize = Math.max(0, Math.floor(columnsPerRow ?? 0))
  const projectRows =
    projectRowSize > 0
      ? Array.from({ length: Math.ceil(projects.length / projectRowSize) }, (_, rowIndex) => {
          const startIndex = rowIndex * projectRowSize
          return projects.slice(startIndex, startIndex + projectRowSize).map((project, index) => ({
            project,
            index: startIndex + index,
          }))
        })
      : null

  return (
    <div
      className={
        'work-story-explorer' +
        (variant === 'project-highlights' ? ' work-story-explorer--project-highlights' : '') +
        (isHoverAccordion ? ' work-story-explorer--accordion' : '') +
        (isPinnedSequence ? ' work-story-explorer--sequence' : '') +
        (isExpandedList ? ' work-story-explorer--expanded-list' : '')
      }
      data-sequence-active={sequenceMode ? 'true' : 'false'}
      data-reveal={isExpandedList ? undefined : true}
    >
      <div
        ref={railRef}
        className={'work-story-rail' + (projectRows ? ' work-story-rail--rows' : '')}
        role="group"
        aria-label={
          isExpandedList
            ? 'Project list'
            : projectRows
              ? 'Featured personal projects'
              : 'Select a project to explore'
        }
        onPointerLeave={event => {
          if (isFineHoverPointer(event)) schedulePointerClose()
        }}
      >
        {projectRows
          ? projectRows.map((row, rowIndex) => {
              const firstIndex = row[0]?.index ?? 0
              const lastIndex = row[row.length - 1]?.index ?? firstIndex
              return (
                <div
                  key={`project-row-${rowIndex}`}
                  className={
                    'work-story-row' +
                    (variant === 'project-highlights' ? ' work-story-row--project-highlights' : '')
                  }
                  data-active={
                    variant === 'project-highlights'
                      ? row.some(({ index }) => isProjectActive(index))
                      : undefined
                  }
                  role="group"
                  aria-label={`Featured projects ${firstIndex + 1} to ${lastIndex + 1}`}
                >
                  {row.map(({ project, index }) => renderWorkStoryCard(project, index))}
                </div>
              )
            })
          : projects.map(renderWorkStoryCard)}
      </div>
      {!isExpandedList ? (
        <div className="work-story-status" aria-live="polite" aria-atomic="true">
          <span className="folio-label">
            {activeIndex === null
              ? '-- / ' + String(projects.length).padStart(2, '0')
              : String(activeIndex + 1).padStart(2, '0') +
                ' / ' +
                String(projects.length).padStart(2, '0')}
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
                      transform:
                        'scaleX(' +
                        (activeIndex === null ? 0 : (activeIndex + 1) / projects.length) +
                        ')',
                    }
                  : {
                      width:
                        (activeIndex === null ? 0 : ((activeIndex + 1) / projects.length) * 100) +
                        '%',
                    }
              }
            />
          </span>
        </div>
      ) : null}{' '}
      {sequenceMode ? (
        <div className="work-story-sequence-controls" aria-label="Project sequence controls">
          <button
            type="button"
            disabled={activeIndex === null || activeIndex <= 0}
            onClick={() => selectSequenceIndex((activeIndex ?? 0) - 1, true)}
          >
            Previous
          </button>
          <button
            type="button"
            disabled={activeIndex === null || activeIndex >= projects.length - 1}
            onClick={() => selectSequenceIndex((activeIndex ?? 0) + 1, true)}
          >
            Next
          </button>
          <button
            className="work-story-sequence-browse"
            type="button"
            onClick={() => {
              manualSequenceOverrideRef.current = false
              activate(null)
              setSequenceBypassed(true)
            }}
          >
            Browse all projects
          </button>
        </div>
      ) : null}
    </div>
  )
}
