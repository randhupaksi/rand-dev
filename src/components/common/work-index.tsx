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
  type TransitionEvent as ReactTransitionEvent,
} from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ResponsiveImage } from '@/components/common/responsive-image'
import type { ProfileHighlight } from '@/types/about'
import type { ProjectSummary } from '@/types/project'

type WorkIndexProps = {
  projects: ProjectSummary[]
  highlights?: ProfileHighlight[]
  interaction?:
    | 'selected'
    | 'hover-accordion'
    | 'scroll-reveal'
    | 'scroll-list'
    | 'pinned-list'
    | 'pinned-sequence'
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
  const isPinnedList = interaction === 'pinned-list'
  const [sequenceAvailable, setSequenceAvailable] = useState(false)
  const [sequenceBypassed, setSequenceBypassed] = useState(false)
  const sequenceMode = isPinnedSequence && sequenceAvailable && !sequenceBypassed
  const [pinnedListAvailable, setPinnedListAvailable] = useState(false)
  const [pinnedListAvailabilityChecked, setPinnedListAvailabilityChecked] = useState(false)
  const pinnedListMode = isPinnedList && pinnedListAvailabilityChecked && pinnedListAvailable
  const isHoverAccordion = interaction === 'hover-accordion' || (isPinnedSequence && !sequenceMode)
  const isScrollReveal = interaction === 'scroll-reveal'
  const isPinnedListFallback = isPinnedList && pinnedListAvailabilityChecked && !pinnedListAvailable
  const isScrollList = interaction === 'scroll-list' || isPinnedListFallback
  const isProjectList = isScrollList || isPinnedList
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
    isHoverAccordion || isScrollReveal || isScrollList || isPinnedList ? null : 0,
  )
  const activeIndexRef = useRef<number | null>(activeIndex)
  const [manuallyClosedPinnedIndex, setManuallyClosedPinnedIndex] = useState<number | null>(null)
  const manuallyClosedPinnedIndexRef = useRef<number | null>(null)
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
  const pinRefreshFrameRef = useRef<number | null>(null)
  const pinnedListTriggerRef = useRef<ReturnType<typeof ScrollTrigger.create> | null>(null)
  const pinnedListProgressRef = useRef(0)
  const pinnedListTargetIndexRef = useRef(0)
  const pinnedListTargetPendingRef = useRef(false)
  const previousPinnedListProgressRef = useRef<number | null>(null)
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
    if (!isPinnedList) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)')
    let lastWidth = window.innerWidth
    const syncPinAvailability = () => {
      const isMobile = window.matchMedia('(max-width: 760px)').matches
      const minimumHeight = isMobile ? 820 : 760
      setPinnedListAvailable(motionQuery.matches && window.innerHeight >= minimumHeight)
      setPinnedListAvailabilityChecked(true)
    }
    const handleResize = () => {
      const isMobile = window.matchMedia('(max-width: 760px)').matches
      if (!isMobile || window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth
        syncPinAvailability()
      }
    }

    syncPinAvailability()
    motionQuery.addEventListener('change', syncPinAvailability)
    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      motionQuery.removeEventListener('change', syncPinAvailability)
      window.removeEventListener('resize', handleResize)
    }
  }, [isPinnedList])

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
    if (!pinnedListMode || projects.length < 2) return

    const root = railRef.current?.closest<HTMLElement>('.work-story-explorer')
    if (!root) return

    gsap.registerPlugin(ScrollTrigger)
    const lastIndex = projects.length - 1
    pinnedListProgressRef.current = 0
    pinnedListTargetIndexRef.current = 0
    pinnedListTargetPendingRef.current = false
    previousPinnedListProgressRef.current = null
    manualSequenceOverrideRef.current = false

    const anchor = root.closest<HTMLElement>('.project-work') ?? root
    const rootTranslateY = Number.parseFloat(String(gsap.getProperty(root, 'y'))) || 0
    const anchorTranslateY = Number.parseFloat(String(gsap.getProperty(anchor, 'y'))) || 0
    const rootOffsetFromAnchor =
      root.getBoundingClientRect().top -
      rootTranslateY -
      (anchor.getBoundingClientRect().top - anchorTranslateY)
    const isMobile = window.matchMedia('(max-width: 760px)').matches
    const dockHeight = isMobile
      ? (document.querySelector<HTMLElement>('.mobile-bottom-navigation')?.offsetHeight ?? 0)
      : 0
    const largestDetailsHeight = Math.max(
      0,
      ...Array.from(
        root.querySelectorAll<HTMLElement>('.work-story-details'),
        details => details.scrollHeight,
      ),
    )
    const maximumContentHeight = root.offsetHeight + largestDetailsHeight + 28
    const availableHeight = window.innerHeight - dockHeight - (isMobile ? 16 : 56)
    if (maximumContentHeight > availableHeight) {
      setPinnedListAvailable(false)
      return
    }
    const pinnedTop = Math.max(
      isMobile ? 8 : 24,
      (window.innerHeight - dockHeight - maximumContentHeight) / 2,
    )

    const indexForProgress = (progress: number) =>
      Math.max(0, Math.min(lastIndex, Math.round(progress * lastIndex)))
    const selectProgressIndex = (progress: number) => {
      const index = indexForProgress(progress)
      if (manuallyClosedPinnedIndexRef.current !== null) {
        manuallyClosedPinnedIndexRef.current = null
        setManuallyClosedPinnedIndex(null)
      }
      activate(index)
    }

    const trigger = ScrollTrigger.create({
      trigger: root,
      pin: root,
      pinSpacing: true,
      anticipatePin: 1,
      start: () => {
        const anchorTop =
          anchor.getBoundingClientRect().top +
          window.scrollY -
          (Number.parseFloat(String(gsap.getProperty(anchor, 'y'))) || 0)
        return anchorTop + rootOffsetFromAnchor - pinnedTop
      },
      end: () => {
        const stepDistance = Math.min(176, Math.max(128, window.innerHeight * 0.18))
        return `+=${Math.round(stepDistance * lastIndex)}`
      },
      invalidateOnRefresh: true,
      snap: {
        snapTo: 1 / lastIndex,
        directional: true,
        delay: 0.12,
        duration: { min: 0.18, max: 0.32 },
        ease: 'power1.out',
        inertia: false,
      },
      onRefresh: self => {
        pinnedListProgressRef.current = self.progress
        previousPinnedListProgressRef.current = self.progress
        if (!pinnedListTargetPendingRef.current) {
          pinnedListTargetIndexRef.current = indexForProgress(self.progress)
        }
        if (!manualSequenceOverrideRef.current && self.isActive) {
          selectProgressIndex(self.progress)
        }
      },
      onEnter: self => {
        manualSequenceOverrideRef.current = false
        if (!pinnedListTargetPendingRef.current) {
          pinnedListTargetIndexRef.current = indexForProgress(self.progress)
        }
        selectProgressIndex(self.progress)
      },
      onEnterBack: self => {
        manualSequenceOverrideRef.current = false
        if (!pinnedListTargetPendingRef.current) {
          pinnedListTargetIndexRef.current = indexForProgress(self.progress)
        }
        selectProgressIndex(self.progress)
      },
      onUpdate: self => {
        const progress = self.progress
        const previousProgress = previousPinnedListProgressRef.current
        pinnedListProgressRef.current = progress
        previousPinnedListProgressRef.current = progress
        if (previousProgress === null || Math.abs(progress - previousProgress) <= 0.001) return

        if (
          manualSequenceOverrideRef.current &&
          Math.abs(progress - manualSequenceProgressRef.current) > 0.001
        ) {
          manualSequenceOverrideRef.current = false
        }
        if (manualSequenceOverrideRef.current) return
        if (!pinnedListTargetPendingRef.current) {
          pinnedListTargetIndexRef.current = indexForProgress(progress)
        }
        selectProgressIndex(progress)
      },
      onSnapComplete: self => {
        const snappedIndex = indexForProgress(self.progress)
        if (
          !pinnedListTargetPendingRef.current ||
          pinnedListTargetIndexRef.current === snappedIndex
        ) {
          pinnedListTargetIndexRef.current = snappedIndex
          pinnedListTargetPendingRef.current = false
        }
        if (!manualSequenceOverrideRef.current) selectProgressIndex(self.progress)
      },
      onLeave: self => {
        pinnedListProgressRef.current = self.progress
        previousPinnedListProgressRef.current = self.progress
        manualSequenceOverrideRef.current = false
        pinnedListTargetIndexRef.current = indexForProgress(self.progress)
        pinnedListTargetPendingRef.current = false
        selectProgressIndex(self.progress)
      },
      onLeaveBack: () => {
        pinnedListProgressRef.current = 0
        previousPinnedListProgressRef.current = 0
        manualSequenceOverrideRef.current = false
        pinnedListTargetIndexRef.current = 0
        pinnedListTargetPendingRef.current = false
        if (manuallyClosedPinnedIndexRef.current !== null) {
          manuallyClosedPinnedIndexRef.current = null
          setManuallyClosedPinnedIndex(null)
        }
        activate(null)
      },
    })

    let wheelBurstTimer: number | null = null
    let wheelBurstActive = false
    let wheelBurstExitDirection: number | null = null
    let touchGesture: {
      startX: number
      startY: number
      startScrollY: number
      lastY: number
      direction: number | null
      exitDirection: number | null
      claimed: boolean
      completed: boolean
      ignored: boolean
    } | null = null

    const armWheelBurstRelease = () => {
      if (wheelBurstTimer !== null) window.clearTimeout(wheelBurstTimer)
      wheelBurstTimer = window.setTimeout(() => {
        wheelBurstTimer = null
        wheelBurstActive = false
        wheelBurstExitDirection = null
      }, 250)
    }

    const scrollToPinnedPosition = (position: number, behavior: ScrollBehavior) => {
      trigger.getTween(true)?.kill()
      window.scrollTo({ top: position, behavior })
    }

    const movePinnedStep = (direction: number) => {
      if (!trigger.isActive || trigger.end <= trigger.start) return false

      const nextIndex = pinnedListTargetIndexRef.current + direction
      if (nextIndex < 0 || nextIndex > lastIndex) return false

      const targetIndex = Math.max(0, Math.min(lastIndex, nextIndex))
      pinnedListTargetIndexRef.current = targetIndex
      pinnedListTargetPendingRef.current = true
      manualSequenceOverrideRef.current = false
      const progress = targetIndex / lastIndex
      const position = trigger.start + (trigger.end - trigger.start) * progress
      scrollToPinnedPosition(
        position,
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      )
      return true
    }

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || event.deltaY === 0) return

      const delta =
        event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1)
      const direction = Math.sign(delta)

      if (wheelBurstActive) {
        armWheelBurstRelease()
        if (wheelBurstExitDirection === null || direction !== wheelBurstExitDirection) {
          event.preventDefault()
        }
        return
      }

      if (!trigger.isActive) {
        const scrollY = window.scrollY
        const entersFromTop =
          direction > 0 && scrollY <= trigger.start && scrollY + delta >= trigger.start
        const entersFromBottom =
          direction < 0 && scrollY >= trigger.end && scrollY + delta <= trigger.end

        if (entersFromTop || entersFromBottom) {
          event.preventDefault()
          wheelBurstActive = true
          wheelBurstExitDirection = null
          armWheelBurstRelease()
          const boundary = entersFromTop ? trigger.start : trigger.end
          scrollToPinnedPosition(boundary, 'auto')
        }
        return
      }

      if (movePinnedStep(direction)) {
        event.preventDefault()
        wheelBurstActive = true
        wheelBurstExitDirection = null
        armWheelBurstRelease()
        return
      }

      // At step 01 / 07, let this burst leave the pin in its outward direction.
      wheelBurstActive = true
      wheelBurstExitDirection = direction
      armWheelBurstRelease()
    }

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchGesture = null
        return
      }

      const touch = event.touches[0]
      touchGesture = {
        startX: touch.clientX,
        startY: touch.clientY,
        startScrollY: window.scrollY,
        lastY: touch.clientY,
        direction: null,
        exitDirection: null,
        claimed: false,
        completed: false,
        ignored: false,
      }
    }

    const handleTouchMove = (event: TouchEvent) => {
      const gesture = touchGesture
      if (!gesture || event.touches.length !== 1) return

      const touch = event.touches[0]
      const deltaX = touch.clientX - gesture.startX
      const deltaY = touch.clientY - gesture.startY
      const verticalMotionDirection = deltaY < 0 ? 1 : -1

      if (gesture.ignored) {
        const segmentY = touch.clientY - gesture.lastY
        const segmentScrollDirection = segmentY < 0 ? 1 : -1
        if (
          gesture.exitDirection !== null &&
          segmentY !== 0 &&
          segmentScrollDirection !== gesture.exitDirection &&
          event.cancelable
        ) {
          event.preventDefault()
        }
        gesture.lastY = touch.clientY
        return
      }

      if (Math.abs(deltaX) > Math.abs(deltaY) * 1.15 && Math.abs(deltaX) > 10) {
        gesture.ignored = true
        gesture.lastY = touch.clientY
        return
      }

      if (gesture.claimed) {
        if (event.cancelable) event.preventDefault()
        if (!gesture.completed && Math.abs(deltaY) >= 24 && gesture.direction !== null) {
          gesture.completed = movePinnedStep(gesture.direction)
        }
        gesture.lastY = touch.clientY
        return
      }

      if (Math.abs(deltaY) < 8) return

      if (!trigger.isActive) {
        const predictedScrollY = gesture.startScrollY - deltaY
        const entersFromTop =
          verticalMotionDirection > 0 &&
          gesture.startScrollY <= trigger.start &&
          predictedScrollY >= trigger.start
        const entersFromBottom =
          verticalMotionDirection < 0 &&
          gesture.startScrollY >= trigger.end &&
          predictedScrollY <= trigger.end

        if (entersFromTop || entersFromBottom) {
          if (event.cancelable) event.preventDefault()
          gesture.claimed = true
          gesture.completed = true
          pinnedListTargetIndexRef.current = entersFromTop ? 0 : lastIndex
          pinnedListTargetPendingRef.current = false
          manualSequenceOverrideRef.current = false
          scrollToPinnedPosition(entersFromTop ? trigger.start : trigger.end, 'auto')
        }
        gesture.lastY = touch.clientY
        return
      }

      const nextIndex = pinnedListTargetIndexRef.current + verticalMotionDirection
      if (nextIndex < 0 || nextIndex > lastIndex) {
        gesture.ignored = true
        gesture.exitDirection = verticalMotionDirection
        gesture.lastY = touch.clientY
        return
      }

      gesture.direction = verticalMotionDirection
      gesture.claimed = true
      if (event.cancelable) event.preventDefault()
      if (Math.abs(deltaY) >= 24) {
        gesture.completed = movePinnedStep(verticalMotionDirection)
      }
      gesture.lastY = touch.clientY
    }

    const clearTouchGesture = () => {
      touchGesture = null
    }

    window.addEventListener('wheel', handleWheel, { capture: true, passive: false })
    window.addEventListener('touchstart', handleTouchStart, { capture: true, passive: true })
    window.addEventListener('touchmove', handleTouchMove, { capture: true, passive: false })
    window.addEventListener('touchend', clearTouchGesture, true)
    window.addEventListener('touchcancel', clearTouchGesture, true)

    pinnedListTriggerRef.current = trigger
    ScrollTrigger.refresh()
    return () => {
      if (pinRefreshFrameRef.current !== null) {
        window.cancelAnimationFrame(pinRefreshFrameRef.current)
        pinRefreshFrameRef.current = null
      }
      if (wheelBurstTimer !== null) window.clearTimeout(wheelBurstTimer)
      window.removeEventListener('wheel', handleWheel, true)
      window.removeEventListener('touchstart', handleTouchStart, true)
      window.removeEventListener('touchmove', handleTouchMove, true)
      window.removeEventListener('touchend', clearTouchGesture, true)
      window.removeEventListener('touchcancel', clearTouchGesture, true)
      trigger.kill()
      pinnedListTriggerRef.current = null
      ScrollTrigger.refresh()
    }
  }, [activate, pinnedListMode, projects.length])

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
    if (pinnedListMode) return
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

    if (pinnedListMode) {
      manualIndicesRef.current.add(index)
      manualSequenceOverrideRef.current = true
      manualSequenceProgressRef.current = pinnedListProgressRef.current
      pinnedListTargetPendingRef.current = false
      pinnedListTargetIndexRef.current = Math.round(
        pinnedListProgressRef.current * Math.max(0, projects.length - 1),
      )

      if (activeIndexRef.current === index && manuallyClosedPinnedIndexRef.current !== index) {
        manuallyClosedPinnedIndexRef.current = index
        setManuallyClosedPinnedIndex(index)
      } else {
        manuallyClosedPinnedIndexRef.current = null
        setManuallyClosedPinnedIndex(null)
        activate(index)
      }
      return
    }

    if (isScrollList) {
      manualIndicesRef.current.add(index)
      const nextOpenIndices = new Set(autoOpenIndicesRef.current)

      if (isPinnedListFallback) {
        if (nextOpenIndices.has(index)) {
          nextOpenIndices.delete(index)
          activate(null)
        } else {
          nextOpenIndices.clear()
          nextOpenIndices.add(index)
          activate(index)
        }
        autoOpenIndicesRef.current = nextOpenIndices
        setAutoOpenIndices(nextOpenIndices)
        return
      }

      if (nextOpenIndices.has(index)) {
        nextOpenIndices.delete(index)
        activate(Array.from(nextOpenIndices).pop() ?? null)
      } else {
        nextOpenIndices.add(index)
        activate(index)
      }

      autoOpenIndicesRef.current = nextOpenIndices
      setAutoOpenIndices(nextOpenIndices)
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

  function scrollToProject(index: number) {
    const card = railRef.current?.querySelector<HTMLElement>(`[data-work-story-index="${index}"]`)
    if (!card) return

    card.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'center',
    })
  }

  function navigateProject(index: number) {
    const trigger = pinnedListTriggerRef.current
    if (!pinnedListMode || !trigger || projects.length < 2) {
      scrollToProject(index)
      return
    }

    const lastIndex = projects.length - 1
    const boundedIndex = Math.max(0, Math.min(lastIndex, index))
    pinnedListTargetIndexRef.current = boundedIndex
    pinnedListTargetPendingRef.current = true
    const target = trigger.start + ((trigger.end - trigger.start) * boundedIndex) / lastIndex
    window.scrollTo({
      top: target,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  function handlePinnedDetailsTransitionEnd(event: ReactTransitionEvent<HTMLDivElement>) {
    if (
      !pinnedListMode ||
      event.target !== event.currentTarget ||
      event.propertyName !== 'max-height'
    ) {
      return
    }

    if (pinRefreshFrameRef.current !== null) {
      window.cancelAnimationFrame(pinRefreshFrameRef.current)
    }
    pinRefreshFrameRef.current = window.requestAnimationFrame(() => {
      pinRefreshFrameRef.current = null
      if (pinnedListTriggerRef.current) ScrollTrigger.refresh()
    })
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
    const autoRevealEnabled = isScrollList || (isScrollReveal && isMobileViewport)
    if (!autoRevealEnabled || projects.length === 0) return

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
          if (isPinnedListFallback) {
            const nextOpenIndices = new Set<number>()
            if (!manualIndicesRef.current.has(index)) nextOpenIndices.add(index)
            autoOpenIndicesRef.current = nextOpenIndices
            setAutoOpenIndices(nextOpenIndices)
            return
          }
          if (manualIndicesRef.current.has(index) || autoOpenedIndicesRef.current.has(index)) {
            return
          }

          autoOpenedIndicesRef.current.add(index)
          const nextOpenIndices = new Set(autoOpenIndicesRef.current)
          nextOpenIndices.add(index)
          autoOpenIndicesRef.current = nextOpenIndices
          setAutoOpenIndices(nextOpenIndices)
        },
        onEnterBack: () => {
          if (!Number.isInteger(index)) return
          if (isPinnedListFallback) {
            activate(index)
            const nextOpenIndices = new Set<number>()
            if (!manualIndicesRef.current.has(index)) nextOpenIndices.add(index)
            autoOpenIndicesRef.current = nextOpenIndices
            setAutoOpenIndices(nextOpenIndices)
            return
          }
          activate(index)
        },
      })
    })
    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      window.cancelAnimationFrame(refreshFrame)
      triggers.forEach(trigger => trigger.kill())
    }
  }, [
    activate,
    isMobileViewport,
    isPinnedListFallback,
    isScrollList,
    isScrollReveal,
    projects.length,
  ])

  useLayoutEffect(() => {
    if (!(isScrollList || (isScrollReveal && isMobileViewport))) return

    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => window.cancelAnimationFrame(refreshFrame)
  }, [autoOpenIndices, isMobileViewport, isScrollList, isScrollReveal, manualOpenIndices])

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

  const listControlIndex =
    activeIndex ??
    (pinnedListMode
      ? Math.round(pinnedListProgressRef.current * Math.max(0, projects.length - 1))
      : null)

  return (
    <div
      className={`work-story-explorer${isHoverAccordion ? ' work-story-explorer--accordion' : ''}${isPinnedSequence ? ' work-story-explorer--sequence' : ''}${isProjectList ? ' work-story-explorer--scroll-list' : ''}${pinnedListMode ? ' work-story-explorer--pinned-list' : ''}`}
      data-sequence-active={sequenceMode ? 'true' : 'false'}
      data-reveal
    >
      <div
        ref={railRef}
        className="work-story-rail"
        role="group"
        aria-label={isProjectList ? 'Project list' : 'Select a project to explore'}
        onPointerLeave={event => {
          if (isFineHoverPointer(event)) schedulePointerClose()
        }}
      >
        {projects.map((project, index) => {
          const isActive = pinnedListMode
            ? index === activeIndex && manuallyClosedPinnedIndex !== index
            : isScrollList
              ? autoOpenIndices.has(index)
              : isScrollReveal
                ? isMobileViewport
                  ? autoOpenIndices.has(index)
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
                  {isScrollReveal || isProjectList ? <ChevronDown /> : <Plus />}
                </span>
              </button>
              <div
                id={detailsId}
                className="work-story-details"
                hidden={!isHoverAccordion && !isActive && !pinnedListMode}
                aria-hidden={!isActive}
                inert={isHoverAccordion || isScrollReveal || isProjectList ? !isActive : undefined}
                onTransitionEnd={handlePinnedDetailsTransitionEnd}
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
          {activeIndex === null
            ? isProjectList
              ? 'Scroll the list to explore'
              : 'Select a project to explore'
            : projects[activeIndex]?.name}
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
      {isProjectList ? (
        <div className="work-story-sequence-controls" aria-label="Project list navigation">
          <button
            type="button"
            aria-label="Scroll to previous project"
            disabled={listControlIndex === null || listControlIndex <= 0}
            onClick={() => navigateProject(Math.max(0, (listControlIndex ?? 1) - 1))}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Scroll to next project"
            disabled={listControlIndex !== null && listControlIndex >= projects.length - 1}
            onClick={() => navigateProject(listControlIndex === null ? 0 : listControlIndex + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      ) : sequenceMode ? (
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
