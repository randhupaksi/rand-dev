import { Suspense, useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'

import { PageSkeleton } from '@/components/common/page-skeleton'
import { MobileBottomNavigation } from '@/components/layout/mobile-bottom-navigation'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteNavbar } from '@/components/layout/site-navbar'
import { siteBrandName } from '@/data/site'

function InitialRouteContent({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const timeoutId = window.setTimeout(onReady, 320)
    return () => window.clearTimeout(timeoutId)
  }, [onReady])

  return <Outlet />
}

function InitialLoadScreen({ isVisible }: { isVisible: boolean }) {
  return (
    <div
      className={`site-entry-loader${isVisible ? '' : ' site-entry-loader--dismissed'}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Rand Dev"
      aria-hidden={!isVisible}
    >
      <div className="site-entry-loader__content">
        <img className="site-entry-loader__mark" src="/favicon.svg" alt="" width="56" height="56" />
        <p className="site-entry-loader__title">{siteBrandName}</p>
        <p className="site-entry-loader__description">Loading selected work and project stories.</p>
        <span className="site-entry-loader__track" aria-hidden="true">
          <span />
        </span>
      </div>
    </div>
  )
}

export function RootLayout() {
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const dismissInitialLoader = useCallback(() => setIsInitialLoading(false), [])

  return (
    <>
      <div className="folio-app flex min-h-screen flex-col" inert={isInitialLoading}>
        <a className="folio-skip" href="#main-content">
          Skip to content
        </a>
        <SiteNavbar />
        <div className="folio-navbar-spacer" aria-hidden="true" />
        <main id="main-content" className="flex-1" tabIndex={-1} aria-busy={isInitialLoading}>
          <Suspense fallback={<PageSkeleton />}>
            <InitialRouteContent onReady={dismissInitialLoader} />
          </Suspense>
        </main>
        <SiteFooter />
      </div>
      <div inert={isInitialLoading}>
        <MobileBottomNavigation />
      </div>
      <InitialLoadScreen isVisible={isInitialLoading} />
    </>
  )
}
