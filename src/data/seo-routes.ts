import { editorial } from '@/data/editorial'
import { getPublicProjects } from '@/data/projects'
import { projectDetailPath, routePaths } from '@/data/route-paths'
import { siteBrandName, siteIdentity, siteOrigin, verifiedLinkedInUrl } from '@/data/site'

export type SeoRoute = {
  path: string
  title: string
  description: string
  image: string
  imageAlt: string
  structuredData?: Record<string, unknown>
}

const portraitImage = '/images/profile/randhu-no-bg-clean.webp'
const projectsDescription =
  'Selected case studies by Randhu Paksi Membumi, spanning production school software, interactive learning products, frontend interfaces, and product UI.'
const contactDescription =
  'Contact Randhu Paksi Membumi, a Freelance Frontend Developer building responsive product and dashboard UI and interactive websites. His Matik Creative Technology work began as an internship and continued as a freelance collaboration.'
const experienceDescription =
  'Freelance Frontend Developer Randhu Paksi Membumi builds responsive product and dashboard UI and interactive websites. Explore Matik collaboration, a solo school system, an award, and IT Club PPLG mentoring.'

const homeStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteBrandName,
  url: siteOrigin,
}

const aboutStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  name: 'About Randhu Paksi Membumi',
  url: new URL(routePaths.about, siteOrigin).href,
  mainEntity: {
    '@type': 'Person',
    '@id': new URL('/#person', siteOrigin).href,
    name: siteIdentity.name,
    url: siteOrigin,
    image: new URL(portraitImage, siteOrigin).href,
    jobTitle: siteIdentity.role,
    description: editorial.aboutIntro,
    sameAs: [verifiedLinkedInUrl],
  },
}

export const publicSeoRoutes: SeoRoute[] = [
  {
    path: routePaths.home,
    title: 'Randhu Paksi Membumi | Freelance Frontend Developer - Rand Dev',
    description: editorial.intro,
    image: portraitImage,
    imageAlt: 'Randhu Paksi Membumi, Freelance Frontend Developer',
    structuredData: homeStructuredData,
  },
  {
    path: routePaths.about,
    title: 'About Randhu Paksi Membumi | Freelance Frontend Developer - Rand Dev',
    description: editorial.aboutIntro,
    image: portraitImage,
    imageAlt: 'Randhu Paksi Membumi, Freelance Frontend Developer',
    structuredData: aboutStructuredData,
  },
  {
    path: routePaths.projects,
    title: 'Selected Projects | Rand Dev - Randhu Paksi Membumi',
    description: projectsDescription,
    image: '/images/project/absensi-cn/hero-overview.png',
    imageAlt: 'Citra Negara Attendance System project overview',
  },
  {
    path: routePaths.experience,
    title: 'Freelance Frontend Developer | Experience - Randhu Paksi Membumi',
    description: experienceDescription,
    image: portraitImage,
    imageAlt: 'Randhu Paksi Membumi, Freelance Frontend Developer',
  },
  {
    path: routePaths.contact,
    title: 'Contact Randhu Paksi Membumi | Rand Dev',
    description: contactDescription,
    image: portraitImage,
    imageAlt: 'Randhu Paksi Membumi, Freelance Frontend Developer',
  },
  ...getPublicProjects().map(project => ({
    path: projectDetailPath(project.slug),
    title: project.name + ' Case Study | Rand Dev - Randhu Paksi Membumi',
    description: project.summary,
    image: project.thumbnail?.src ?? portraitImage,
    imageAlt: project.thumbnail?.alt ?? project.name,
  })),
]

export const notFoundSeo = {
  title: 'Page not found - Rand Dev',
  description:
    "The requested page could not be found. Browse Rand Dev projects or return to Randhu Paksi Membumi's portfolio.",
  robots: 'noindex, follow',
} as const

export function normalizeSeoPath(pathname: string) {
  let normalizedPath = pathname
  while (normalizedPath.length > 1 && normalizedPath.endsWith('/')) {
    normalizedPath = normalizedPath.slice(0, -1)
  }
  return normalizedPath || '/'
}

export function getSeoRoute(pathname: string) {
  const normalizedPath = normalizeSeoPath(pathname)
  return publicSeoRoutes.find(route => route.path === normalizedPath)
}

export function getStructuredData(pathname: string) {
  return getSeoRoute(pathname)?.structuredData
}
