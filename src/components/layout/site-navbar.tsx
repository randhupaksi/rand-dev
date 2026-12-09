import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'

import { navigationItems } from '@/data/navigation'
export function SiteNavbar() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const location = useLocation()
  const hiddenRef = useRef(false)
  const idleTimerRef = useRef<number | undefined>(undefined)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setOpen(false)
    hiddenRef.current = false
    setHidden(false)
    if (idleTimerRef.current !== undefined) {
      window.clearTimeout(idleTimerRef.current)
      idleTimerRef.current = undefined
    }
  }, [location.pathname])
  useEffect(() => {
    const desktopMedia = window.matchMedia('(min-width: 761px)')
    let previousY = window.scrollY
    let framePending = false
    let frameId: number | undefined
    let scrollDirection: 'down' | 'up' | null = null

    const setNavbarHidden = (next: boolean) => {
      hiddenRef.current = next
      setHidden(next)
    }

    const clearIdleTimer = () => {
      if (idleTimerRef.current === undefined) return
      window.clearTimeout(idleTimerRef.current)
      idleTimerRef.current = undefined
    }

    const cancelPendingFrame = () => {
      if (frameId === undefined) return
      window.cancelAnimationFrame(frameId)
      frameId = undefined
      framePending = false
    }

    const focusVisibleInsideNavbar = () => {
      const activeElement = document.activeElement
      return (
        (headerRef.current?.contains(activeElement) ?? false) &&
        (activeElement?.matches(':focus-visible') ?? false)
      )
    }

    const onBreakpointChange = () => {
      clearIdleTimer()
      cancelPendingFrame()
      previousY = Math.max(0, window.scrollY)
      scrollDirection = null
      if (!desktopMedia.matches && (headerRef.current?.contains(document.activeElement) ?? false)) {
        document.getElementById('main-content')?.focus({ preventScroll: true })
      }
      setNavbarHidden(false)
    }

    desktopMedia.addEventListener('change', onBreakpointChange)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => desktopMedia.removeEventListener('change', onBreakpointChange)
    }

    const updateVisibility = () => {
      const currentY = Math.max(0, window.scrollY)
      const delta = currentY - previousY
      const focusInsideNavbar = focusVisibleInsideNavbar()

      if (!desktopMedia.matches || open || focusInsideNavbar || currentY < 120) {
        clearIdleTimer()
        scrollDirection = null
        setNavbarHidden(false)
      } else if (delta > 8 && currentY > 200) {
        scrollDirection = 'down'
        setNavbarHidden(true)
        scheduleIdleReveal(1500, 'down')
      } else if (delta < -5) {
        scrollDirection = 'up'
        clearIdleTimer()
        setNavbarHidden(false)
      } else if (delta > 0) {
        scrollDirection = 'down'
        if (hiddenRef.current) scheduleIdleReveal(1500, 'down')
      } else if (delta < 0) {
        scrollDirection = 'up'
        if (hiddenRef.current) scheduleIdleReveal(220, 'up')
      } else if (hiddenRef.current && scrollDirection) {
        scheduleIdleReveal(scrollDirection === 'down' ? 1500 : 220, scrollDirection)
      }

      previousY = currentY
      framePending = false
      frameId = undefined
    }

    const scheduleIdleReveal = (delay: number, direction: 'down' | 'up') => {
      clearIdleTimer()
      if (!desktopMedia.matches || open || !hiddenRef.current || focusVisibleInsideNavbar()) return

      idleTimerRef.current = window.setTimeout(() => {
        idleTimerRef.current = undefined
        if (
          !desktopMedia.matches ||
          open ||
          !hiddenRef.current ||
          scrollDirection !== direction ||
          focusVisibleInsideNavbar()
        ) {
          return
        }
        setNavbarHidden(false)
      }, delay)
    }

    const onScroll = () => {
      clearIdleTimer()
      if (framePending) {
        return
      }

      framePending = true
      frameId = window.requestAnimationFrame(updateVisibility)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      desktopMedia.removeEventListener('change', onBreakpointChange)
      window.removeEventListener('scroll', onScroll)
      clearIdleTimer()
      cancelPendingFrame()
    }
  }, [location.pathname, open])
  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [open])
  return (
    <header
      ref={headerRef}
      className="folio-navbar"
      data-hidden={hidden}
      data-menu-open={open}
      onFocusCapture={() => {
        hiddenRef.current = false
        setHidden(false)
        if (idleTimerRef.current !== undefined) {
          window.clearTimeout(idleTimerRef.current)
          idleTimerRef.current = undefined
        }
      }}
    >
      <Link to="/" className="folio-brand" aria-label="RandhuPaksi home">
        RandhuPaksi
      </Link>
      <button
        ref={toggleRef}
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="main-navigation"
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        id="main-navigation"
        className={open ? 'folio-nav is-open' : 'folio-nav'}
        aria-label="Main navigation"
      >
        <div className="folio-nav-links">
          {navigationItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
        <Link to="/contact" className="nav-conversation" onClick={() => setOpen(false)}>
          Let’s talk <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </nav>
    </header>
  )
}
