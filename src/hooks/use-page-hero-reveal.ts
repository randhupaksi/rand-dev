import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const heroRevealSelector = '[data-page-hero-reveal]'
type HeroRole =
  'eyebrow' | 'greeting' | 'title' | 'copy' | 'action' | 'visual' | 'support' | 'prelude'
type HeroMotion = {
  x?: number
  y: number
  duration: number
  position: number
  scale?: number
  rotation?: number
  ease?: string
  mask?: boolean
}

type HeroProfile = {
  stagger?: number
  roles: Partial<Record<HeroRole, Partial<HeroMotion>>>
}

const heroProfiles: Record<string, HeroProfile> = {
  home: {
    stagger: 0.07,
    roles: {
      eyebrow: { y: 24, duration: 0.72, position: 0.04, ease: 'power2.out' },
      greeting: { y: 28, duration: 0.76, position: 0.22, ease: 'power2.out' },
      title: {
        y: 48,
        duration: 1.16,
        position: 0.62,
        ease: 'sine.inOut',
      },
      copy: { y: 16, duration: 0.5, position: 1.48, ease: 'sine.inOut' },
      action: { y: 18, rotation: 2, duration: 0.4, position: 1.64, ease: 'power2.out' },
      visual: {
        x: 36,
        y: 56,
        scale: 0.9,
        duration: 1.42,
        position: 0.18,
        ease: 'power2.out',
      },
      support: { x: -12, y: 14, duration: 0.36, position: 1.38, ease: 'power3.out' },
    },
  },
  about: {
    stagger: 0.06,
    roles: {
      eyebrow: { x: -12 },
      title: { x: -24, y: 18, scale: 0.97, duration: 0.6 },
      copy: { x: 22, y: 16, position: 0.4 },
      visual: { x: -42, y: 8, scale: 0.9, duration: 0.72, position: 0.18 },
    },
  },
  projects: {
    stagger: 0.07,
    roles: {
      eyebrow: { x: 12, y: 8 },
      title: { x: 34, y: 24, scale: 0.96, duration: 0.66 },
      copy: { x: -18, y: 18, position: 0.4 },
    },
  },
  'case-study': {
    stagger: 0.055,
    roles: {
      prelude: { x: -22, y: 4 },
      eyebrow: { x: 14, y: 10 },
      title: { x: -30, y: 16, scale: 0.97, duration: 0.64 },
      copy: { x: -12, y: 16, position: 0.38 },
      visual: { x: 40, y: 4, scale: 0.91, duration: 0.78, position: 0.16 },
    },
  },
  contact: {
    stagger: 0.06,
    roles: {
      eyebrow: { x: -14, y: 8 },
      title: { x: 22, y: 36, scale: 0.96, duration: 0.68 },
      copy: { x: 12, y: 22, position: 0.4 },
      visual: { y: 18, scale: 0.82, rotation: -8, duration: 0.66, position: 0.18 },
    },
  },
  'not-found': {
    stagger: 0.055,
    roles: {
      eyebrow: { x: 14, y: 8 },
      title: { x: 22, y: 38, scale: 0.93, duration: 0.68 },
      copy: { y: 18, position: 0.4 },
      action: { y: 22, scale: 0.96 },
      visual: { y: 18, scale: 0.76, rotation: -6, duration: 0.7, position: 0.02 },
    },
  },
}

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
      const profile = heroProfiles[scopeRef.current?.dataset.pageHeroProfile ?? '']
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
            greeting: { y: 12, duration: 0.34, position: 0.1 },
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
            greeting: { y: 12, duration: 0.36, position: 0.1 },
            title: { y: 30, duration: 0.56, position: 0.08 },
            copy: { y: 20, duration: 0.44, position: 0.36 },
            action: { y: 18, duration: 0.42, position: 0.54 },
            visual: { y: 26, duration: 0.62, position: 0.32, scale: 0.985 },
            support: { y: 12, duration: 0.36, position: 0.68 },
            prelude: { y: 12, duration: 0.34, position: 0 },
            stagger: 0.055,
          }
      if (profile) {
        ;(Object.keys(profile.roles) as HeroRole[]).forEach(role => {
          const profileMotion = profile.roles[role]
          if (!profileMotion) return
          const compactMotion = isCompactViewport
            ? {
                ...profileMotion,
                ...(profileMotion.x === undefined ? {} : { x: profileMotion.x * 0.6 }),
                ...(profileMotion.y === undefined ? {} : { y: profileMotion.y * 0.72 }),
              }
            : profileMotion
          motion[role] = { ...motion[role], ...compactMotion }
        })
        if (profile.stagger !== undefined) motion.stagger = profile.stagger
      }
      const roles: HeroRole[] = [
        'prelude',
        'eyebrow',
        'greeting',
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
          x: settings.x ?? 0,
          y: settings.y,
          rotation: settings.rotation ?? 0,
          transformOrigin: role === 'visual' ? 'center center' : 'left bottom',
          ...(settings.scale === undefined ? {} : { scale: settings.scale }),
          ...(settings.mask
            ? {
                clipPath: 'inset(0% 0% 100% 0%)',
                willChange: 'transform, opacity, clip-path',
              }
            : {}),
        })
      })

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          gsap.set(animatedTargets, {
            clearProps: 'willChange,transform,transformOrigin,visibility,opacity',
          })
          if (motion.title.mask) {
            gsap.set(groupedTargets.get('title') ?? [], { clearProps: 'clipPath' })
          }
        },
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
            x: 0,
            y: 0,
            rotation: 0,
            ...(settings.scale === undefined ? {} : { scale: 1 }),
            ...(settings.mask ? { clipPath: 'inset(0% 0% 0% 0%)' } : {}),
            duration: settings.duration,
            stagger: motion.stagger,
            ...(settings.ease ? { ease: settings.ease } : {}),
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
