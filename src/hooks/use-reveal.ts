import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scheduleScrollTriggerRefresh } from '@/lib/schedule-scroll-trigger-refresh'

let scrollTriggerConfigured = false
function configureScrollTrigger() {
  if (scrollTriggerConfigured) return
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ limitCallbacks: true })
  scrollTriggerConfigured = true
}

const revealSelector = '[data-reveal], [data-reveal-mask], [data-project-flow-reveal]'
const sectionRevealSelector = '[data-section-reveal]'
const sectionRevealPartSelector = '[data-section-reveal-part]'
const getRevealDuration = (
  element: HTMLElement,
  defaultDuration: number,
  isCompactViewport: boolean,
) => {
  if (element.hasAttribute('data-reveal-fast')) return defaultDuration * 0.8
  if (isCompactViewport && element.closest('[data-reveal-slow]')) {
    return defaultDuration * 1.35
  }

  return defaultDuration
}
const getRevealLineFraction = (element: HTMLElement, defaultFraction: number) =>
  element.closest('[data-reveal-late]') ? Math.min(defaultFraction, 0.56) : defaultFraction

type RevealPose = { x?: number; y: number; scale?: number; rotation?: number; scaleX?: number }

function getRevealPose(element: HTMLElement, isCompactViewport: boolean): RevealPose {
  const mobile = isCompactViewport
  switch (element.dataset.revealMotion) {
    case 'side-left':
      return { x: mobile ? -18 : -34, y: mobile ? 10 : 14 }
    case 'side-right':
      return { x: mobile ? 18 : 34, y: mobile ? 10 : 14 }
    case 'feature-left':
      return { x: mobile ? -14 : -26, y: mobile ? 24 : 34, scale: mobile ? 0.97 : 0.94 }
    case 'feature-right':
      return { x: mobile ? 14 : 26, y: mobile ? 24 : 34, scale: mobile ? 0.97 : 0.94 }
    case 'image':
      return { y: mobile ? 16 : 24, scale: mobile ? 0.97 : 0.92 }
    case 'panel':
      return { y: mobile ? 22 : 34, scale: mobile ? 0.985 : 0.96 }
    case 'badge':
      return { y: mobile ? 10 : 14, scale: 0.84, rotation: -3 }
    case 'line':
      return { x: 0, y: 0, scaleX: 0.04 }
    case 'headline':
      return { x: mobile ? 10 : 18, y: mobile ? 24 : 32, scale: 0.97 }
    default:
      return { y: mobile ? 28 : 24 }
  }
}

function groupByRevealMotion(elements: HTMLElement[]) {
  return elements.reduce((groups, element) => {
    const key = `${element.dataset.revealMotion ?? 'default'}:${element.hasAttribute('data-reveal-mask')}`
    const group = groups.get(key) ?? []
    group.push(element)
    groups.set(key, group)
    return groups
  }, new Map<string, HTMLElement[]>())
}

export function useReveal<T extends HTMLElement>(dependencyKey?: string) {
  const scopeRef = useRef<T>(null)

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    configureScrollTrigger()

    let cleanupRevealSafety = () => {}
    let cascadeTargets: HTMLElement[] = []
    const ctx = gsap.context(self => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }

      const isCompactViewport = window.matchMedia('(max-width: 767px)').matches
      const motion = isCompactViewport
        ? {
            distance: 28,
            resetDistance: 16,
            duration: 0.54,
            stagger: 0.085,
            resetDuration: 0.32,
            batchInterval: 0.1,
            batchMax: 4,
            start: 'top 70%',
            revealLine: 0.7,
            headingDistance: 30,
            headingDuration: 0.4,
            headingStagger: 0.045,
            headingOverlap: 0.16,
            headingResetDuration: 0.24,
            headingStart: 'top 70%',
            headingRevealLine: 0.7,
          }
        : {
            distance: 24,
            resetDistance: 16,
            duration: 0.72,
            stagger: 0.09,
            resetDuration: 0.34,
            batchInterval: 0.12,
            batchMax: 6,
            start: 'top 86%',
            revealLine: 0.86,
            headingDistance: 24,
            headingDuration: 0.52,
            headingStagger: 0.06,
            headingOverlap: 0.14,
            headingResetDuration: 0.26,
            headingStart: 'top 86%',
            headingRevealLine: 0.86,
          }

      const elements = ((self.selector?.(revealSelector) ?? []) as HTMLElement[]).filter(
        element =>
          (isCompactViewport || !element.hasAttribute('data-project-flow-reveal')) &&
          (!isCompactViewport ||
            (!element.hasAttribute('data-section-reveal-part') &&
              !element.querySelector(sectionRevealPartSelector))),
      )
      const headingGroups = isCompactViewport
        ? ((self.selector?.(sectionRevealSelector) ?? []) as HTMLElement[])
        : []
      const headingParts = headingGroups.flatMap(group =>
        Array.from(group.querySelectorAll<HTMLElement>(sectionRevealPartSelector)),
      )
      const driftTargets = (self.selector?.('[data-scroll-drift]') ?? []) as HTMLElement[]
      const initialMobileBounds = new Map<HTMLElement, DOMRect>()
      if (isCompactViewport) {
        ;[...elements, ...headingGroups].forEach(element => {
          initialMobileBounds.set(element, element.getBoundingClientRect())
        })
      }

      if (!elements.length && !headingGroups.length) {
        return
      }

      const maskedElements = elements.filter(element => element.hasAttribute('data-reveal-mask'))
      const standardElements = elements.filter(element => !element.hasAttribute('data-reveal-mask'))
      cascadeTargets = standardElements.filter(element =>
        element.hasAttribute('data-reveal-cascade'),
      )

      standardElements.forEach(element => {
        gsap.set(element, { autoAlpha: 0, ...getRevealPose(element, isCompactViewport) })
        if (element.hasAttribute('data-reveal-cascade')) {
          element.dataset.revealState = 'hidden'
        }
      })
      maskedElements.forEach(element => {
        gsap.set(element, {
          autoAlpha: 0,
          ...getRevealPose(element, isCompactViewport),
          transformOrigin: 'left bottom',
          ...(isCompactViewport ? {} : { clipPath: 'inset(0 0 100% 0)' }),
        })
      })
      if (headingParts.length) {
        headingParts.forEach(part => {
          const role = part.dataset.sectionRevealPart
          gsap.set(part, {
            autoAlpha: 0,
            x: role === 'eyebrow' ? -9 : role === 'copy' ? 9 : 0,
            y: role === 'title' ? motion.headingDistance : 14,
            scale: role === 'title' ? 0.97 : 1,
            transformOrigin: 'left bottom',
          })
        })
      }

      const reveal = (batch: HTMLElement[], delay = 0) => {
        if (!batch.length) {
          return
        }

        batch.forEach(element => {
          if (element.hasAttribute('data-reveal-cascade')) {
            element.dataset.revealState = 'visible'
          }
        })
        gsap.set(batch, {
          willChange: isCompactViewport ? 'transform,opacity' : 'transform,opacity,clip-path',
        })
        groupByRevealMotion(batch).forEach(group => {
          const first = group[0]
          if (!first) return
          const isMasked = first.hasAttribute('data-reveal-mask')
          const isImage = first.dataset.revealMotion === 'image'
          const isLine = first.dataset.revealMotion === 'line'
          const duration =
            getRevealDuration(first, motion.duration, isCompactViewport) * (isImage ? 1.12 : 1)
          gsap.to(group, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            scaleX: 1,
            rotation: 0,
            ...(isMasked && !isCompactViewport ? { clipPath: 'inset(0 0 0% 0)' } : {}),
            delay,
            duration: isMasked ? duration * 1.08 : isLine ? duration * 0.78 : duration,
            ease: isMasked || isImage ? 'power4.out' : 'power3.out',
            stagger: motion.stagger,
            overwrite: 'auto',
            onComplete: () =>
              gsap.set(group, {
                clearProps: 'willChange,transform,transformOrigin,clipPath',
              }),
          })
        })
      }

      const reset = (batch: HTMLElement[]) => {
        const resetBatch = batch.filter(element => !element.hasAttribute('data-reveal-once'))

        if (!resetBatch.length) {
          return
        }

        resetBatch.forEach(element => {
          if (element.hasAttribute('data-reveal-cascade')) {
            element.dataset.revealState = 'hidden'
          }
        })
        gsap.set(resetBatch, {
          willChange: isCompactViewport ? 'transform,opacity' : 'transform,opacity,clip-path',
        })
        groupByRevealMotion(resetBatch).forEach(group => {
          const first = group[0]
          if (!first) return
          const pose = getRevealPose(first, isCompactViewport)
          const reducedPose = {
            x: (pose.x ?? 0) * 0.5,
            y: pose.y === 0 ? 0 : motion.resetDistance,
            scale: pose.scale === undefined ? 1 : 1 + (pose.scale - 1) * 0.5,
            scaleX: pose.scaleX === undefined ? 1 : Math.max(0.12, pose.scaleX),
            rotation: (pose.rotation ?? 0) * 0.5,
          }
          gsap.to(group, {
            autoAlpha: 0,
            ...reducedPose,
            ...(first.hasAttribute('data-reveal-mask') && !isCompactViewport
              ? { clipPath: 'inset(0 0 100% 0)' }
              : {}),
            duration: motion.resetDuration,
            ease: 'power2.out',
            stagger: 0.035,
            overwrite: 'auto',
            onComplete: () => gsap.set(group, { clearProps: 'willChange' }),
          })
        })
      }

      const enteredElements = new WeakSet<HTMLElement>()
      const enteredHeadingGroups = new WeakSet<HTMLElement>()

      const revealHeadingGroup = (group: HTMLElement) => {
        const parts = Array.from(group.querySelectorAll<HTMLElement>(sectionRevealPartSelector))
        if (!parts.length) return
        const headingDuration = getRevealDuration(group, motion.headingDuration, isCompactViewport)

        gsap.set(parts, { willChange: 'transform,opacity' })
        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: () =>
            gsap.set(parts, { clearProps: 'willChange,transform,visibility,opacity' }),
        })
        const roles = ['eyebrow', 'title', 'copy', 'action'] as const

        roles.forEach(role => {
          const roleParts = parts.filter(part => part.dataset.sectionRevealPart === role)
          if (!roleParts.length) return

          timeline.to(
            roleParts,
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: headingDuration,
              stagger: motion.headingStagger,
              overwrite: 'auto',
            },
            timeline.duration() ? `-=${motion.headingOverlap}` : 0,
          )
        })

        const roleSet = new Set<string>(roles)
        const otherParts = parts.filter(part => !roleSet.has(part.dataset.sectionRevealPart ?? ''))
        if (otherParts.length) {
          timeline.to(
            otherParts,
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: headingDuration,
              stagger: motion.headingStagger,
              overwrite: 'auto',
            },
            timeline.duration() ? `-=${motion.headingOverlap}` : 0,
          )
        }
      }

      const revealHeading = (group: HTMLElement) => {
        if (enteredHeadingGroups.has(group)) return
        enteredHeadingGroups.add(group)
        revealHeadingGroup(group)
      }

      const resetHeading = (group: HTMLElement) => {
        const parts = Array.from(group.querySelectorAll<HTMLElement>(sectionRevealPartSelector))
        if (
          group.hasAttribute('data-reveal-once') ||
          parts.some(part => part.hasAttribute('data-reveal-once'))
        ) {
          return
        }

        enteredHeadingGroups.delete(group)
        gsap.set(parts, { willChange: 'transform,opacity' })
        gsap.to(parts, {
          autoAlpha: 0,
          x: -5,
          y: motion.headingDistance,
          scale: 0.985,
          duration: motion.headingResetDuration,
          ease: 'power2.out',
          stagger: 0.025,
          overwrite: 'auto',
          onComplete: () => gsap.set(parts, { clearProps: 'willChange' }),
        })
      }

      const revealLine = window.innerHeight * motion.revealLine
      const initiallyVisible = elements.filter(element => {
        const bounds = isCompactViewport
          ? (initialMobileBounds.get(element) ?? element.getBoundingClientRect())
          : element.getBoundingClientRect()
        const elementRevealLine = isCompactViewport
          ? element.closest('[data-reveal-late]')
            ? window.innerHeight * getRevealLineFraction(element, motion.revealLine)
            : window.innerHeight
          : revealLine

        return bounds.top <= elementRevealLine && bounds.bottom > 0
      })

      let recoveryFrame = 0
      const revealMissedEntries = () => {
        if (recoveryFrame) return

        recoveryFrame = window.requestAnimationFrame(() => {
          recoveryFrame = 0
          const recover = (
            target: HTMLElement,
            entered: WeakSet<HTMLElement>,
            revealTarget: () => void,
            revealLineFraction: number,
          ) => {
            if (entered.has(target)) return

            const bounds = target.getBoundingClientRect()
            const currentY = Number.parseFloat(String(gsap.getProperty(target, 'y'))) || 0
            const documentTop = bounds.top + window.scrollY - currentY
            let revealLine =
              window.innerHeight *
              (isCompactViewport
                ? getRevealLineFraction(target, revealLineFraction)
                : revealLineFraction)

            if (isCompactViewport) {
              const lastReachableTop = documentTop - ScrollTrigger.maxScroll(window)
              if (lastReachableTop > revealLine) revealLine = window.innerHeight
            }

            if (bounds.bottom <= 0 || bounds.top - currentY > revealLine) return

            revealTarget()
          }

          if (isCompactViewport) {
            headingGroups.forEach(group =>
              recover(
                group,
                enteredHeadingGroups,
                () => revealHeading(group),
                motion.headingRevealLine,
              ),
            )
          }

          elements.forEach(element =>
            recover(
              element,
              enteredElements,
              () => {
                enteredElements.add(element)
                reveal([element])
              },
              motion.revealLine,
            ),
          )
        })
      }

      window.addEventListener('scroll', revealMissedEntries, { passive: true })
      window.addEventListener('resize', revealMissedEntries, { passive: true })
      window.addEventListener('load', revealMissedEntries, { once: true })
      window.visualViewport?.addEventListener('resize', revealMissedEntries, { passive: true })
      revealMissedEntries()
      cleanupRevealSafety = () => {
        window.removeEventListener('scroll', revealMissedEntries)
        window.removeEventListener('resize', revealMissedEntries)
        window.removeEventListener('load', revealMissedEntries)
        window.visualViewport?.removeEventListener('resize', revealMissedEntries)
        if (recoveryFrame) window.cancelAnimationFrame(recoveryFrame)
      }

      const revealNewElements = (batch: HTMLElement[]) => {
        const newBatch = batch.filter(element => !enteredElements.has(element))
        newBatch.forEach(element => enteredElements.add(element))

        const regularBatch = newBatch.filter(element => !element.hasAttribute('data-reveal-fast'))
        const fastBatch = newBatch.filter(element => element.hasAttribute('data-reveal-fast'))
        reveal(regularBatch)
        reveal(fastBatch)
      }

      const resetLeavingElements = (batch: HTMLElement[]) => {
        const resetBatch = batch.filter(element => !element.hasAttribute('data-reveal-once'))
        resetBatch.forEach(element => enteredElements.delete(element))
        reset(resetBatch)
      }

      if (!isCompactViewport) {
        driftTargets.forEach(element => {
          const chapter = element.closest<HTMLElement>('[data-scroll-chapter]')

          if (!chapter) {
            return
          }

          gsap.to(element, {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: chapter,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          })
        })
      }

      if (isCompactViewport) {
        const getMobileStart = (trigger: HTMLElement, revealLineFraction: number) => () => {
          const currentY = Number.parseFloat(String(gsap.getProperty(trigger, 'y'))) || 0
          const documentTop = trigger.getBoundingClientRect().top + window.scrollY - currentY
          const lastReachableTop = documentTop - ScrollTrigger.maxScroll(window)
          const revealLine = window.innerHeight * getRevealLineFraction(trigger, revealLineFraction)
          const startLine = lastReachableTop > revealLine ? window.innerHeight : revealLine

          return documentTop - startLine
        }

        headingGroups.forEach(group => {
          const bounds = initialMobileBounds.get(group) ?? group.getBoundingClientRect()
          const headingRevealLine = group.closest('[data-reveal-late]')
            ? window.innerHeight * getRevealLineFraction(group, motion.headingRevealLine)
            : window.innerHeight
          if (bounds.top <= headingRevealLine && bounds.bottom > 0) {
            revealHeading(group)
          }

          ScrollTrigger.create({
            trigger: group,
            start: getMobileStart(group, motion.headingRevealLine),
            onEnter: () => revealHeading(group),
            onLeaveBack: () => {
              if (enteredHeadingGroups.has(group)) {
                resetHeading(group)
                return
              }

              revealHeading(group)
            },
          })
        })

        initiallyVisible.forEach(element => {
          enteredElements.add(element)
          reveal([element])
        })

        elements.forEach(element => {
          ScrollTrigger.create({
            trigger: element,
            start: getMobileStart(element, motion.revealLine),
            onEnter: () => {
              if (enteredElements.has(element)) {
                return
              }

              enteredElements.add(element)
              reveal([element])
            },
            onLeaveBack: () => {
              if (!enteredElements.has(element)) {
                enteredElements.add(element)
                reveal([element])
                return
              }

              if (element.hasAttribute('data-reveal-once')) {
                return
              }

              enteredElements.delete(element)
              reset([element])
            },
          })
        })

        return
      }

      revealNewElements(initiallyVisible)

      ScrollTrigger.batch(elements, {
        start: motion.start,
        interval: motion.batchInterval,
        batchMax: motion.batchMax,
        onEnter: batch => revealNewElements(batch as HTMLElement[]),
        onLeaveBack: batch => {
          resetLeavingElements(batch as HTMLElement[])
        },
      })
    }, scopeRef)

    let disposed = false
    let cancelScheduledRefresh = scheduleScrollTriggerRefresh()
    const scheduleRefresh = () => {
      cancelScheduledRefresh()
      cancelScheduledRefresh = scheduleScrollTriggerRefresh()
    }
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && scopeRef.current
        ? new ResizeObserver(scheduleRefresh)
        : null

    if (scopeRef.current) resizeObserver?.observe(scopeRef.current)
    window.addEventListener('resize', scheduleRefresh, { passive: true })
    window.addEventListener('load', scheduleRefresh, { once: true })
    window.visualViewport?.addEventListener('resize', scheduleRefresh, { passive: true })
    void document.fonts?.ready.then(() => {
      if (!disposed) scheduleRefresh()
    })

    return () => {
      disposed = true
      cancelScheduledRefresh()
      window.removeEventListener('resize', scheduleRefresh)
      window.removeEventListener('load', scheduleRefresh)
      window.visualViewport?.removeEventListener('resize', scheduleRefresh)
      resizeObserver?.disconnect()
      cleanupRevealSafety()
      cascadeTargets.forEach(element => {
        delete element.dataset.revealState
      })
      ctx.revert()
    }
  }, [dependencyKey])

  return scopeRef
}
