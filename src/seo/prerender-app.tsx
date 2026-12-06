import { Route, Routes } from 'react-router-dom'

import { RootLayout } from '@/components/layout/root-layout'
import { routePaths } from '@/data/route-paths'
import AboutPage from '@/pages/about-page'
import ContactPage from '@/pages/contact-page'
import HomePage from '@/pages/home-page'
import NotFoundPage from '@/pages/not-found-page'
import ProjectDetailPage from '@/pages/project-detail-page'
import ProjectsPage from '@/pages/projects-page'

export default function PrerenderApp() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path={routePaths.about.slice(1)} element={<AboutPage />} />
        <Route path={routePaths.projects.slice(1)} element={<ProjectsPage />} />
        <Route path={routePaths.projectDetail.slice(1)} element={<ProjectDetailPage />} />
        <Route path={routePaths.contact.slice(1)} element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
