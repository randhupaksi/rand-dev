export const routePaths = {
  home: '/',
  about: '/about',
  projects: '/projects',
  projectDetail: '/projects/:slug',
  contact: '/contact',
} as const

export function projectDetailPath(slug: string) {
  return routePaths.projectDetail.replace(':slug', encodeURIComponent(slug))
}
