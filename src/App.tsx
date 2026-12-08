import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'

import { RootLayout } from '@/components/layout/root-layout'
import { routePaths } from '@/data/route-paths'
import HomePage from '@/pages/home-page'

const AboutPage = lazy(() => import('@/pages/about-page'))
const ProjectsPage = lazy(() => import('@/pages/projects-page'))
const ProjectDetailPage = lazy(() => import('@/pages/project-detail-page'))
const ExperiencePage = lazy(() => import('@/pages/experience-page'))
const ContactPage = lazy(() => import('@/pages/contact-page'))
const NotFoundPage = lazy(() => import('@/pages/not-found-page'))

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path={routePaths.about.slice(1)} element={<AboutPage />} />
        <Route path={routePaths.projects.slice(1)} element={<ProjectsPage />} />
        <Route path={routePaths.experience.slice(1)} element={<ExperiencePage />} />
        <Route path={routePaths.projectDetail.slice(1)} element={<ProjectDetailPage />} />
        <Route path={routePaths.contact.slice(1)} element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
