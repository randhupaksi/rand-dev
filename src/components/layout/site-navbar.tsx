import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'

import { navigationItems } from '@/data/navigation'
export function SiteNavbar() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const location = useLocation()
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setOpen(false)
    setHidden(false)
  }, [location.pathname])
  useEffect(() => {
    const desktopMedia = window.matchMedia('(min-width: 761px)')
    let previousY = window.scrollY
    let framePending = false
    let frameId: number | undefined
    let idleTimer: number | undefined

    const clearIdleTimer = () => {
      if (idleTimer === undefined) return
      window.clearTimeout(idleTimer)
      idleTimer = undefined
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
      if (!desktopMedia.matches && (headerRef.current?.contains(document.activeElement) ?? false)) {
        document.getElementById('main-content')?.focus({ preventScroll: true })
      }
      setHidden(false)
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
        setHidden(false)
      } else if (delta > 8 && currentY > 200) {
        setHidden(true)
      } else if (delta < -5) {
        setHidden(false)
      }

      previousY = currentY
      framePending = false
      frameId = undefined
    }

    const showAfterScrollIdle = () => {
      idleTimer = undefined
      if (!desktopMedia.matches || open || focusVisibleInsideNavbar()) return
      setHidden(false)
    }

    const onScroll = () => {
      clearIdleTimer()
      if (desktopMedia.matches && !open) {
        idleTimer = window.setTimeout(showAfterScrollIdle, 220)
      }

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
  }, [open])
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
      className={location.pathname === '/contact' ? 'folio-navbar is-contact' : 'folio-navbar'}
      data-hidden={hidden}
      data-menu-open={open}
      onFocusCapture={() => setHidden(false)}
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
