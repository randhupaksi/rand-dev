import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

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
const getRevealDuration = (element: HTMLElement, defaultDuration: number) =>
  element.hasAttribute('data-reveal-fast') ? defaultDuration * 0.8 : defaultDuration

export function useReveal<T extends HTMLElement>(dependencyKey?: string) {
  const scopeRef = useRef<T>(null)

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    configureScrollTrigger()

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

      gsap.set(standardElements, { autoAlpha: 0, y: motion.distance })
      gsap.set(maskedElements, {
        autoAlpha: 0,
        y: isCompactViewport ? motion.headingDistance : motion.distance * 0.45,
        ...(isCompactViewport ? {} : { clipPath: 'inset(0 0 100% 0)' }),
      })
      if (headingParts.length) {
        gsap.set(headingParts, { autoAlpha: 0, y: motion.headingDistance })
      }

      const reveal = (batch: HTMLElement[], delay = 0) => {
        if (!batch.length) {
          return
        }

        const standardBatch = batch.filter(element => !element.hasAttribute('data-reveal-mask'))
        const maskedBatch = batch.filter(element => element.hasAttribute('data-reveal-mask'))
        const duration = getRevealDuration(batch[0], motion.duration)

        gsap.set(batch, {
          willChange: isCompactViewport ? 'transform,opacity' : 'transform,opacity,clip-path',
        })

        if (standardBatch.length) {
          gsap.to(standardBatch, {
            autoAlpha: 1,
            y: 0,
            delay,
            duration,
            ease: 'power3.out',
            stagger: motion.stagger,
            overwrite: 'auto',
            onComplete: () => gsap.set(standardBatch, { clearProps: 'willChange,transform' }),
          })
        }

        if (maskedBatch.length) {
          gsap.to(maskedBatch, {
            autoAlpha: 1,
            y: 0,
            ...(isCompactViewport ? {} : { clipPath: 'inset(0 0 0% 0)' }),
            delay,
            duration: duration * 1.08,
            ease: 'power4.out',
            stagger: motion.stagger,
            overwrite: 'auto',
            onComplete: () =>
              gsap.set(maskedBatch, { clearProps: 'willChange,transform,clipPath' }),
          })
        }
      }

      const reset = (batch: HTMLElement[]) => {
        const resetBatch = batch.filter(element => !element.hasAttribute('data-reveal-once'))

        if (!resetBatch.length) {
          return
        }

        const maskedBatch = resetBatch.filter(element => element.hasAttribute('data-reveal-mask'))
        gsap.set(resetBatch, {
          willChange: isCompactViewport ? 'transform,opacity' : 'transform,opacity,clip-path',
        })
        gsap.to(resetBatch, {
          autoAlpha: 0,
          y: motion.resetDistance,
          duration: motion.resetDuration,
          ease: 'power2.out',
          stagger: 0.035,
          overwrite: 'auto',
          onComplete: () => gsap.set(resetBatch, { clearProps: 'willChange' }),
        })

        if (maskedBatch.length && !isCompactViewport) {
          gsap.to(maskedBatch, {
            clipPath: 'inset(0 0 100% 0)',
            duration: motion.resetDuration,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        }
      }

      const enteredElements = new WeakSet<HTMLElement>()
      const enteredHeadingGroups = new WeakSet<HTMLElement>()

      const revealHeadingGroup = (group: HTMLElement) => {
        const parts = Array.from(group.querySelectorAll<HTMLElement>(sectionRevealPartSelector))
        if (!parts.length) return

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
              y: 0,
              duration: motion.headingDuration,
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
              y: 0,
              duration: motion.headingDuration,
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
          y: motion.headingDistance,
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
        return (
          (isCompactViewport ? bounds.top < window.innerHeight : bounds.top <= revealLine) &&
          bounds.bottom > 0
        )
      })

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
          const startLine =
            lastReachableTop > window.innerHeight * revealLineFraction
              ? window.innerHeight
              : window.innerHeight * revealLineFraction

          return documentTop - startLine
        }

        headingGroups.forEach(group => {
          const bounds = initialMobileBounds.get(group) ?? group.getBoundingClientRect()
          if (bounds.top < window.innerHeight && bounds.bottom > 0) {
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

    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      window.cancelAnimationFrame(refreshFrame)
      ctx.revert()
    }
  }, [dependencyKey])

  return scopeRef
}
