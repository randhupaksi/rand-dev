import { useEffect } from 'react'
import { siteOrigin } from '@/data/site'

export function usePageMeta(title: string, description?: string, canonicalPath?: string | null) {
  useEffect(() => {
    document.title = title

    if (description) {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')

      if (meta) {
        meta.content = description
      }
    }

    const canonicalUrl =
      canonicalPath === null
        ? null
        : new URL(canonicalPath ?? window.location.pathname, siteOrigin).href
    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    let openGraphUrl = document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]')

    if (canonicalUrl) {
      canonicalLink ??= document.createElement('link')
      canonicalLink.rel = 'canonical'
      canonicalLink.href = canonicalUrl
      if (!canonicalLink.isConnected) document.head.append(canonicalLink)

      openGraphUrl ??= document.createElement('meta')
      openGraphUrl.setAttribute('property', 'og:url')
      openGraphUrl.content = canonicalUrl
      if (!openGraphUrl.isConnected) document.head.append(openGraphUrl)
    } else {
      canonicalLink?.remove()
      openGraphUrl?.remove()
    }
  }, [title, description, canonicalPath])
}
