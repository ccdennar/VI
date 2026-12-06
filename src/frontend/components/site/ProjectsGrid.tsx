'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'

import type { Project } from '@/backend/payload-types'

import { ProjectCard } from './Blocks'

const filters = [
  { value: 'all', label: 'All work' },
  { value: 'infrastructure', label: 'Infrastructure' },
  { value: 'ai', label: 'AI & Automation' },
  { value: 'integrated', label: 'Integrated' },
] as const

export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<(typeof filters)[number]['value']>('all')
  const gridRef = useRef<HTMLDivElement>(null)
  const visible = useMemo(
    () => (active === 'all' ? projects : projects.filter((p) => p.department === active)),
    [active, projects],
  )

  // Cards re-mount on filter change; reveal them with a short stagger.
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      gridRef.current?.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible')),
    )
    return () => cancelAnimationFrame(id)
  }, [active])

  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter projects">
        {filters.map((f) => {
          const count = f.value === 'all' ? projects.length : projects.filter((p) => p.department === f.value).length
          return (
            <button key={f.value} aria-pressed={active === f.value} onClick={() => setActive(f.value)}>
              {f.label} <span className="mono">{count}</span>
            </button>
          )
        })}
      </div>
      <div className="project-grid" key={active} ref={gridRef}>
        {visible.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} />
        ))}
      </div>
      {visible.length === 0 ? <p className="lede">No projects in this category yet.</p> : null}
    </>
  )
}
