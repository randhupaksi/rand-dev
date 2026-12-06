import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { getPublicProjects } from '@/data/projects'
import { toolGroups } from '@/data/home'

const buildItemDetails = ['UI library', 'Typed JavaScript'] as const
const buildSupportDetails: Record<string, string> = {
  'Next.js': 'Application framework',
  Vite: 'Build tool',
  'Tailwind CSS': 'CSS framework',
}

const publicProjects = getPublicProjects()

export function ToolsSection() {
  return (
    <section id="tools" className="home-toolkit" aria-labelledby="home-toolkit-title">
      <header className="home-toolkit-heading" data-section-reveal>
        <p className="folio-label" data-reveal data-section-reveal-part="eyebrow">
          <span>04</span> TOOLS & TECHNOLOGIES
        </p>
        <h2 id="home-toolkit-title" data-reveal-mask data-section-reveal-part="title">
          My <em>Working Stack</em>
        </h2>
        <p className="home-toolkit-intro" data-reveal data-section-reveal-part="copy">
          A selection of technologies and practices used across my role and selected projects.
        </p>
      </header>

      <div className="toolkit-grid">
        {toolGroups.map((group, index) => {
          const usedInProjects = publicProjects.filter(project =>
            group.usedInProjectSlugs.includes(project.slug),
          )

          return (
            <article
              key={group.kind}
              className={'toolkit-panel toolkit-panel--' + group.kind}
              data-reveal
            >
              <div className="toolkit-panel-heading">
                <p className="folio-label">
                  0{index + 1} / {group.title.toUpperCase()}
                </p>
                <h3>
                  {group.kind === 'design' ? (
                    <>
                      Design &amp; <em>Motion</em>
                    </>
                  ) : (
                    group.title
                  )}
                </h3>
                <p className="toolkit-panel-intro">{group.description}</p>
              </div>

              {group.kind === 'build' && (
                <div className="toolkit-build-content">
                  <div className="toolkit-build-core">
                    {group.items.slice(0, 2).map((item, itemIndex) => (
                      <div className="toolkit-build-feature" key={item}>
                        <span className="toolkit-item-index">
                          0{itemIndex + 1} / {itemIndex === 0 ? 'UI' : 'TYPES'}
                        </span>
                        <strong>{item}</strong>
                        <span className="toolkit-item-detail">{buildItemDetails[itemIndex]}</span>
                      </div>
                    ))}
                  </div>
                  <ul className="toolkit-build-support">
                    {group.items.slice(2).map(item => (
                      <li key={item}>
                        <strong>{item}</strong>
                        <span>{buildSupportDetails[item]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {group.kind === 'data' && (
                <ul className="toolkit-layer-list">
                  {group.items.map((item, itemIndex) => (
                    <li key={item}>
                      <span className="toolkit-layer-type">{group.layers?.[itemIndex]}</span>
                      <strong>{item}</strong>
                    </li>
                  ))}
                </ul>
              )}

              {group.kind === 'design' && (
                <div className="toolkit-design-content">
                  <ul className="toolkit-design-list">
                    {group.items.map((item, itemIndex) => (
                      <li key={item}>
                        <span className="toolkit-layer-type">{group.layers?.[itemIndex]}</span>
                        <strong>{item}</strong>
                      </li>
                    ))}
                  </ul>
                  <span className="toolkit-motion-rule" aria-hidden="true" />
                </div>
              )}
              <nav
                className="toolkit-used-in"
                aria-label={'Case studies for ' + group.title}
                data-reveal
              >
                <span className="folio-label">USED IN</span>
                <ul className="toolkit-project-links">
                  {usedInProjects.map(project => (
                    <li key={project.slug}>
                      <Link className="toolkit-project-link" to={'/projects/' + project.slug}>
                        <span>{project.name}</span>
                        <ArrowUpRight aria-hidden="true" size={13} strokeWidth={2} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </article>
          )
        })}
      </div>
    </section>
  )
}
