import { FaviconMark } from '@/components/common/favicon-mark'
import { WorkIndex } from '@/components/common/work-index'
import { getPublicProjects } from '@/data/projects'
import { usePageMeta } from '@/hooks/use-page-meta'
import { usePageHeroReveal } from '@/hooks/use-page-hero-reveal'
import { useReveal } from '@/hooks/use-reveal'

const publicProjects = getPublicProjects()
const projectExplorerOrder = [
  'ranbience',
  'ranmotion',
  'rancode-lab',
  'ranledger',
  'rand-studio',
  'ranfession',
  'absensi-cn',
] as const
const explorerProjects = projectExplorerOrder.flatMap(slug => {
  const project = publicProjects.find(item => item.slug === slug)
  return project ? [project] : []
})

export default function ProjectsPage() {
  const heroMotionRef = usePageHeroReveal<HTMLElement>()
  const pageMotionRef = useReveal<HTMLDivElement>()
  usePageMeta(
    'Selected projects - Randhu Paksi Membumi',
    'Production school software, an independent digital studio, ambient SVG scenes, learning products, personal finance tools, and digital storytelling.',
  )
  return (
    <div ref={pageMotionRef} className="project-index">
      <header ref={heroMotionRef} className="folio-page-intro" data-page-hero-profile="projects">
        <FaviconMark className="folio-intro-brand-mark" data-page-hero-reveal="support" />
        <p className="folio-label" data-page-hero-reveal="eyebrow">
          The work / {String(publicProjects.length).padStart(2, '0')} projects
        </p>
        <h1 data-page-hero-reveal="title">
          Selected <em>projects</em>
        </h1>
        <p data-page-hero-reveal="copy">
          Work spans a production attendance platform, an independent studio site, an ambient SVG
          collection, browser-based learning tools, local-first finance software, and a digital
          letter. Each project page documents its scope, interface, and implementation details.
        </p>
      </header>
      <section className="folio-section project-work">
        <WorkIndex projects={explorerProjects} interaction="pinned-list" />
      </section>
    </div>
  )
}
