import type { Metadata } from 'next'
import React from 'react'

import { CtaBand } from '@/frontend/components/site/Blocks'
import { Icon } from '@/frontend/components/site/Icon'
import { ProjectsGrid } from '@/frontend/components/site/ProjectsGrid'
import { getProjects } from '@/frontend/lib/data'

export const metadata: Metadata = {
  title: 'Projects & Portfolio',
  description: 'Infrastructure, AI and integrated engagements by Veritas Imperium.',
}

export default async function ProjectsPage() {
  const projects = await getProjects()
  const hasSamples = projects.some((p) => p.isSample)

  return (
    <>
      <section className="hero hero--page hero--compact">
        <div className="hero__bg" />
        <div className="container">
          <div className="hero__grid">
            <div>
              <p className="eyebrow">Projects · Portfolio</p>
              <h1 className="display-1">
                The work, <em>in detail.</em>
              </h1>
              <p className="lede">
                Each engagement is documented from the challenge to the outcome: what we found, what we built and
                what the client was left with.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight" style={{ paddingTop: 0 }}>
        <div className="container">
          {hasSamples ? (
            <div className="notice" data-reveal>
              <Icon name="document" size={20} />
              <p>
                Projects marked <strong>Sample engagement</strong> are reference scopes that show how we would
                approach a typical project. They are not client case studies, and are replaced with delivered work
                as it is completed.
              </p>
            </div>
          ) : null}
          <ProjectsGrid projects={projects} />
        </div>
      </section>

      <CtaBand title={<>Your project <em>could be next.</em></>} />
    </>
  )
}
