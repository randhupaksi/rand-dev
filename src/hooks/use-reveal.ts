import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ limitCallbacks: true })

const revealSelector = '[data-reveal], [data-reveal-mask], [data-project-flow-reveal]'
const getRevealDuration = (element: HTMLElement, defaultDuration: number) =>
  element.hasAttribute('data-reveal-fast') ? defaultDuration * 0.8 : defaultDuration

export function useReveal<T extends HTMLElement>(dependencyKey?: string) {
  const scopeRef = useRef<T>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(self => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }

      const isCompactViewport = window.matchMedia('(max-width: 767px)').matches
      const motion = isCompactViewport
        ? {
            distance: 22,
            resetDistance: 16,
            duration: 0.68,
            stagger: 0.085,
            resetDuration: 0.32,
            batchInterval: 0.1,
            batchMax: 4,
            start: 'top 86%',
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
          }

      const elements = ((self.selector?.(revealSelector) ?? []) as HTMLElement[]).filter(
        element => isCompactViewport || !element.hasAttribute('data-project-flow-reveal'),
      )
      const driftTargets = (self.selector?.('[data-scroll-drift]') ?? []) as HTMLElement[]

      if (!elements.length) {
        return
      }

      const maskedElements = elements.filter(element => element.hasAttribute('data-reveal-mask'))
      const standardElements = elements.filter(element => !element.hasAttribute('data-reveal-mask'))

      gsap.set(standardElements, { autoAlpha: 0, y: motion.distance })
      gsap.set(maskedElements, {
        autoAlpha: 0,
        y: motion.distance * 0.45,
        clipPath: 'inset(0 0 100% 0)',
      })

      const reveal = (batch: HTMLElement[], delay = 0) => {
        if (!batch.length) {
          return
        }

        const standardBatch = batch.filter(element => !element.hasAttribute('data-reveal-mask'))
        const maskedBatch = batch.filter(element => element.hasAttribute('data-reveal-mask'))
        const duration = getRevealDuration(batch[0], motion.duration)

        gsap.set(batch, { willChange: 'transform,opacity,clip-path' })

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
            clipPath: 'inset(0 0 0% 0)',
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
        gsap.set(resetBatch, { willChange: 'transform,opacity,clip-path' })
        gsap.to(resetBatch, {
          autoAlpha: 0,
          y: motion.resetDistance,
          duration: motion.resetDuration,
          ease: 'power2.out',
          stagger: 0.035,
          overwrite: 'auto',
          onComplete: () => gsap.set(resetBatch, { clearProps: 'willChange' }),
        })

        if (maskedBatch.length) {
          gsap.to(maskedBatch, {
            clipPath: 'inset(0 0 100% 0)',
            duration: motion.resetDuration,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        }
      }

      const enteredElements = new WeakSet<HTMLElement>()
      const revealLine = window.innerHeight * 0.86
      const initiallyVisible = elements.filter(element => {
        const bounds = element.getBoundingClientRect()
        return bounds.top <= revealLine && bounds.bottom > 0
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
        initiallyVisible.forEach(element => {
          enteredElements.add(element)
          reveal([element])
        })

        elements.forEach(element => {
          ScrollTrigger.create({
            trigger: element,
            start: motion.start,
            onEnter: () => {
              if (enteredElements.has(element)) {
                return
              }

              enteredElements.add(element)
              reveal([element])
            },
            onLeaveBack: () => {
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
