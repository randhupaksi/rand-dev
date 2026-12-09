import { ScrollTrigger } from 'gsap/ScrollTrigger'

const pendingRefreshRequests = new Set<symbol>()
let refreshFrame: number | null = null

export function scheduleScrollTriggerRefresh() {
  const request = Symbol('scroll-trigger-refresh')
  pendingRefreshRequests.add(request)

  if (refreshFrame === null) {
    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = null
      if (pendingRefreshRequests.size === 0) return

      pendingRefreshRequests.clear()
      ScrollTrigger.refresh()
    })
  }

  return () => {
    pendingRefreshRequests.delete(request)
    if (pendingRefreshRequests.size === 0 && refreshFrame !== null) {
      window.cancelAnimationFrame(refreshFrame)
      refreshFrame = null
    }
  }
}
