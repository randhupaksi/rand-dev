import { FaviconMark } from '@/components/common/favicon-mark'
import { WorkIndex } from '@/components/common/work-index'
import { projects } from '@/data/projects'
import { usePageMeta } from '@/hooks/use-page-meta'
import { useReveal } from '@/hooks/use-reveal'

const projectIndexOrder = [
  'absensi-cn',
  'ranbience',
  'ranmotion',
  'ranledger',
  'rand-studio',
  'ranfession',
] as const

const featuredProjects = projectIndexOrder.flatMap(slug => {
  const project = projects.find(item => item.slug === slug)
  return project ? [project] : []
})

export default function ProjectsPage() {
  const pageMotionRef = useReveal<HTMLDivElement>()
  usePageMeta(
    'Selected projects — Randhu Paksi Membumi',
    'Production school software, an independent digital studio, ambient SVG scenes, learning products, personal finance tools, and digital storytelling.',
  )
  return (
    <div ref={pageMotionRef} className="project-index">
      <header className="folio-page-intro">
        <FaviconMark className="folio-intro-brand-mark" />
        <p className="folio-label" data-reveal>
          The work / {String(featuredProjects.length).padStart(2, '0')} projects
        </p>
        <h1 data-reveal-mask>
          Selected <em>projects</em>
        </h1>
        <p data-reveal>
          Work spans a production attendance platform, an independent studio site, an ambient SVG
          collection, browser-based learning tools, local-first finance software, and a digital
          letter. Each project page documents its scope, interface, and implementation details.
        </p>
      </header>
      <section className="folio-section project-work">
        <WorkIndex projects={featuredProjects} />
      </section>
    </div>
  )
}
