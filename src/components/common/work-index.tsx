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
import { ArrowUpRight, ChevronDown, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import type { ProfileHighlight } from '@/types/about'
import type { ProjectSummary } from '@/types/project'

type WorkIndexProps = {
  projects: ProjectSummary[]
  highlights?: ProfileHighlight[]
  interaction?: 'selected' | 'hover-accordion' | 'scroll-reveal' | 'pinned-sequence'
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
  const isPinnedSequence = interaction === 'pinned-sequence'
  const [sequenceAvailable, setSequenceAvailable] = useState(false)
  const [sequenceBypassed, setSequenceBypassed] = useState(false)
  const sequenceMode = isPinnedSequence && sequenceAvailable && !sequenceBypassed
  const isHoverAccordion = interaction === 'hover-accordion' || (isPinnedSequence && !sequenceMode)
  const isScrollReveal = interaction === 'scroll-reveal'
  const [isMobileViewport, setIsMobileViewport] = useState(false)
  const isMobileViewportRef = useRef(false)
  const [mobileOpenIndices, setMobileOpenIndices] = useState<Set<number>>(() => new Set())
  const mobileOpenIndicesRef = useRef(mobileOpenIndices)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [manualOpenIndices, setManualOpenIndices] = useState<Set<number>>(() => new Set())
  const manualOpenIndicesRef = useRef(manualOpenIndices)
  const [manualClosedIndices, setManualClosedIndices] = useState<Set<number>>(() => new Set())
  const manualClosedIndicesRef = useRef(manualClosedIndices)
  const manualIndicesRef = useRef(new Set<number>())
  const autoOpenedIndicesRef = useRef(new Set<number>())
  const autoRevealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoRevealInFlightRef = useRef<number | null>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(() =>
    isHoverAccordion || isScrollReveal ? null : 0,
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
    if (isScrollReveal) return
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
        const nextMobileOpenIndices = new Set(mobileOpenIndicesRef.current)
        if (nextMobileOpenIndices.has(index)) {
          nextMobileOpenIndices.delete(index)
          nextManualOpenIndices.delete(index)
          nextManualClosedIndices.delete(index)
          activate(Array.from(nextMobileOpenIndices).pop() ?? null)
        } else {
          nextMobileOpenIndices.add(index)
          nextManualOpenIndices.add(index)
          nextManualClosedIndices.delete(index)
          activate(index)
        }
        mobileOpenIndicesRef.current = nextMobileOpenIndices
        setMobileOpenIndices(nextMobileOpenIndices)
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

  useEffect(() => {
    if (!isScrollReveal || !isMobileViewport || typeof IntersectionObserver === 'undefined') return

    const rail = railRef.current
    if (!rail) return

    const cards = Array.from(rail.querySelectorAll<HTMLElement>('[data-work-story-card]'))
    const visibleIndices = new Set<number>()
    const eligibleIndices = new Set<number>()
    let scrollDirection: 'down' | 'up' | 'idle' = 'idle'
    let previousScrollY = window.scrollY
    let cleanedUp = false

    const isWithinRevealArea = (index: number) => {
      const card = cards[index]
      if (!card) return false
      const rect = card.getBoundingClientRect()
      return rect.bottom > 0 && rect.top < window.innerHeight * 0.88
    }

    const scheduleNextAutoReveal = () => {
      if (cleanedUp || autoRevealInFlightRef.current !== null) return

      const nextIndex = Array.from(eligibleIndices)
        .filter(index => {
          return (
            visibleIndices.has(index) &&
            !manualIndicesRef.current.has(index) &&
            !autoOpenedIndicesRef.current.has(index) &&
            !mobileOpenIndicesRef.current.has(index) &&
            isWithinRevealArea(index)
          )
        })
        .sort((first, second) => {
          const firstTop = cards[first]?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY
          const secondTop = cards[second]?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY
          return firstTop - secondTop
        })[0]

      if (nextIndex === undefined) {
        for (const index of eligibleIndices) {
          if (!visibleIndices.has(index) || !isWithinRevealArea(index))
            eligibleIndices.delete(index)
        }
        return
      }

      eligibleIndices.delete(nextIndex)
      autoOpenedIndicesRef.current.add(nextIndex)
      autoRevealInFlightRef.current = nextIndex
      const nextOpenIndices = new Set(mobileOpenIndicesRef.current)
      nextOpenIndices.add(nextIndex)
      mobileOpenIndicesRef.current = nextOpenIndices
      setMobileOpenIndices(nextOpenIndices)
      activate(nextIndex)

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      autoRevealTimerRef.current = setTimeout(
        () => {
          autoRevealTimerRef.current = null
          autoRevealInFlightRef.current = null
          scheduleNextAutoReveal()
        },
        reducedMotion ? 30 : 650,
      )
    }

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.workStoryIndex)
          if (!Number.isInteger(index)) continue

          if (entry.isIntersecting) {
            visibleIndices.add(index)
            if (scrollDirection === 'down') eligibleIndices.add(index)
          } else {
            visibleIndices.delete(index)
            eligibleIndices.delete(index)
          }
        }
        scheduleNextAutoReveal()
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0 },
    )

    cards.forEach(card => observer.observe(card))

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const delta = currentScrollY - previousScrollY
      previousScrollY = currentScrollY

      if (delta > 2) {
        scrollDirection = 'down'
        for (const index of visibleIndices) eligibleIndices.add(index)
      } else if (delta < -2) {
        scrollDirection = 'up'
        eligibleIndices.clear()
      }
      scheduleNextAutoReveal()
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      cleanedUp = true
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
      if (autoRevealTimerRef.current !== null) {
        clearTimeout(autoRevealTimerRef.current)
        autoRevealTimerRef.current = null
      }
      autoRevealInFlightRef.current = null
    }
  }, [isScrollReveal, isMobileViewport, activate])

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
      className={`work-story-explorer${isHoverAccordion ? ' work-story-explorer--accordion' : ''}${isPinnedSequence ? ' work-story-explorer--sequence' : ''}`}
      data-sequence-active={sequenceMode ? 'true' : 'false'}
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
          const isActive = isScrollReveal
            ? isMobileViewport
              ? mobileOpenIndices.has(index)
              : manualOpenIndices.has(index) ||
                (hoveredIndex === index && !manualClosedIndices.has(index))
            : index === activeIndex
          const detailsId = `work-story-details-${project.slug}`
          const highlight = highlights?.find(item => item.projectSlug === project.slug)

          return (
            <article
              key={project.slug}
              className="work-story-card"
              data-work-story-card
              data-work-story-index={index}
              data-active={isActive}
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
                  {isScrollReveal ? <ChevronDown /> : <Plus />}
                </span>
              </button>
              <div
                id={detailsId}
                className="work-story-details"
                hidden={!isHoverAccordion && !isActive}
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
