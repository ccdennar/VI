import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { CtaBand, ProjectCard, ProjectGlyph } from '@/frontend/components/site/Blocks'
import { Icon } from '@/frontend/components/site/Icon'
import { deptLabel, getProjectBySlug, getProjects } from '@/frontend/lib/data'
import type { Media } from '@/backend/payload-types'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return { title: 'Project not found' }
  return { title: project.title, description: project.summary }
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  const others = (await getProjects()).filter((p) => p.id !== project.id).slice(0, 3)
  const cover = typeof project.cover === 'object' && project.cover ? (project.cover as Media) : null

  const sections = [
    { n: 'I', title: 'Challenge', body: project.challenge },
    { n: 'II', title: 'Approach', body: project.approach },
    { n: 'III', title: 'Outcome', body: project.outcome },
  ].filter((s) => s.body)

  return (
    <div data-dept={project.department}>
      <section className="hero hero--page hero--compact">
        <div className="hero__bg" />
        <div className="container">
          <Link href="/projects" className="link-arrow" style={{ marginBottom: 28, display: 'inline-flex' }}>
            <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>
              <Icon name="arrow" size={16} />
            </span>
            All projects
          </Link>
          <div className="project-card__meta">
            <span className="chip chip--accent">{deptLabel[project.department]}</span>
            {project.isSample ? <span className="chip">Sample engagement</span> : null}
          </div>
          <h1 className="display-1" style={{ maxWidth: '18ch', marginTop: 12 }}>
            {project.title}
          </h1>
          <p className="lede">{project.summary}</p>

          <dl className="case-meta">
            <div>
              <dt>Client</dt>
              <dd>{project.client || '—'}</dd>
            </div>
            <div>
              <dt>Industry</dt>
              <dd>{project.industry || '—'}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{deptLabel[project.department]}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{project.duration || '—'}</dd>
            </div>
          </dl>

          <div className="case-hero__visual">
            {cover?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover.sizes?.wide?.url || cover.url} alt={cover.alt} />
            ) : (
              <ProjectGlyph seed={project.id} dept={project.department} />
            )}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container case-body">
          <aside>
            {project.stack?.length ? (
              <>
                <h4>Technology</h4>
                <ul className="tag-list" style={{ marginTop: 0 }}>
                  {project.stack.map((s) => (
                    <li key={s.id}>{s.name}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </aside>
          <div>
            {sections.map((s) => (
              <article key={s.title} className="case-section" data-reveal>
                <h2>
                  <span>{s.n}.</span>
                  {s.title}
                </h2>
                <p>{s.body}</p>
                {s.title === 'Outcome' && project.highlights?.length ? (
                  <dl className="highlight-grid">
                    {project.highlights.map((h) => (
                      <div key={h.id} className="highlight">
                        <dt>{h.label}</dt>
                        <dd>{h.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      {others.length ? (
        <section className="section section--alt section--tight">
          <div className="container">
            <h2 className="display-2" style={{ marginBottom: 36 }} data-reveal>
              More <em>work</em>
            </h2>
            <div className="project-grid">
              {others.map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </div>
  )
}
