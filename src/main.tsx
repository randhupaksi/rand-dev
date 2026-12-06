import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import './globals.css'

import App from './App.tsx'
import { ErrorBoundary } from '@/components/common/error-boundary'
import { ScrollToTop } from '@/components/common/scroll-to-top'

const application = (
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
)
const root = document.getElementById('root')!

if (root.hasChildNodes()) {
  hydrateRoot(root, application)
} else {
  createRoot(root).render(application)
}
