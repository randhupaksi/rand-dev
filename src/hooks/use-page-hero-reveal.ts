import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const heroRevealSelector = '[data-page-hero-reveal]'
type HeroRole = 'eyebrow' | 'title' | 'copy' | 'action' | 'visual' | 'support' | 'prelude'
type HeroMotion = { y: number; duration: number; position: number; scale?: number }

export function usePageHeroReveal<T extends HTMLElement>(
  includeDesktopFlow = false,
  dependencyKey?: string,
) {
  const scopeRef = useRef<T>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(self => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }

      const isCompactViewport = window.matchMedia('(max-width: 767px)').matches
      const selector =
        includeDesktopFlow && !isCompactViewport
          ? `${heroRevealSelector}, [data-project-flow-reveal]`
          : heroRevealSelector
      const targets = (self.selector?.(selector) ?? []) as HTMLElement[]

      if (!targets.length) {
        return
      }

      const motion: Record<HeroRole, HeroMotion> & { stagger: number } = isCompactViewport
        ? {
            eyebrow: { y: 14, duration: 0.36, position: 0.02 },
            title: { y: 34, duration: 0.52, position: 0.08 },
            copy: { y: 20, duration: 0.42, position: 0.36 },
            action: { y: 18, duration: 0.4, position: 0.54 },
            visual: { y: 26, duration: 0.58, position: 0.32, scale: 0.985 },
            support: { y: 12, duration: 0.34, position: 0.68 },
            prelude: { y: 12, duration: 0.32, position: 0 },
            stagger: 0.045,
          }
        : {
            eyebrow: { y: 14, duration: 0.38, position: 0.02 },
            title: { y: 30, duration: 0.56, position: 0.08 },
            copy: { y: 20, duration: 0.44, position: 0.36 },
            action: { y: 18, duration: 0.42, position: 0.54 },
            visual: { y: 26, duration: 0.62, position: 0.32, scale: 0.985 },
            support: { y: 12, duration: 0.36, position: 0.68 },
            prelude: { y: 12, duration: 0.34, position: 0 },
            stagger: 0.055,
          }
      const roles: HeroRole[] = [
        'prelude',
        'eyebrow',
        'title',
        'copy',
        'action',
        'visual',
        'support',
      ]
      const groupedTargets = new Map<(typeof roles)[number], HTMLElement[]>(
        roles.map(role => [role, targets.filter(target => target.dataset.pageHeroReveal === role)]),
      )
      const ungroupedTargets = targets.filter(target => !target.dataset.pageHeroReveal)
      groupedTargets.set('support', [...(groupedTargets.get('support') ?? []), ...ungroupedTargets])
      const animatedTargets = [...groupedTargets.values()].flat()

      gsap.set(animatedTargets, { willChange: 'transform,opacity' })
      roles.forEach(role => {
        const group = groupedTargets.get(role) ?? []

        if (!group.length) {
          return
        }

        const settings = motion[role]
        gsap.set(group, {
          autoAlpha: 0,
          y: settings.y,
          ...(role === 'visual' ? { scale: settings.scale } : {}),
        })
      })

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () =>
          gsap.set(animatedTargets, { clearProps: 'willChange,transform,visibility,opacity' }),
      })

      roles.forEach(role => {
        const group = groupedTargets.get(role) ?? []

        if (!group.length) {
          return
        }

        const settings = motion[role]
        timeline.to(
          group,
          {
            autoAlpha: 1,
            y: 0,
            ...(role === 'visual' ? { scale: 1 } : {}),
            duration: settings.duration,
            stagger: motion.stagger,
            overwrite: 'auto',
          },
          settings.position,
        )
      })
    }, scopeRef)

    return () => ctx.revert()
  }, [includeDesktopFlow, dependencyKey])

  return scopeRef
}
