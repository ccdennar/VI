import Link from 'next/link'
import React from 'react'

import type { Package, Project, Service } from '@/backend/payload-types'
import { deptLabel, formatUSD } from '@/frontend/lib/format'

import { Icon } from './Icon'

export function SectionHeading({
  numeral,
  eyebrow,
  title,
  lede,
  align = 'left',
}: {
  numeral?: string
  eyebrow: string
  title: React.ReactNode
  lede?: React.ReactNode
  align?: 'left' | 'center'
}) {
  return (
    <div className={`section-heading section-heading--${align}`} data-reveal>
      <p className="eyebrow">
        {numeral ? <span className="eyebrow__numeral">{numeral}</span> : null}
        {eyebrow}
      </p>
      <h2 className="display-2">{title}</h2>
      {lede ? <p className="lede">{lede}</p> : null}
    </div>
  )
}

export function ServiceCard({ service, index }: { service: Service; index: number }) {
  return (
    <article className="service-card" id={service.slug ?? undefined} data-reveal data-spotlight style={{ '--i': index } as React.CSSProperties}>
      <div className="service-card__top">
        <span className="service-card__icon">
          <Icon name={service.icon ?? 'cog'} />
        </span>
        <span className="mono service-card__index">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <h3>{service.title}</h3>
      <p>{service.summary}</p>
      {service.deliverables?.length ? (
        <ul className="tag-list">
          {service.deliverables.map((d) => (
            <li key={d.id}>{d.item}</li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}

export function PackageCard({ pkg, index = 0 }: { pkg: Package; index?: number }) {
  const monthly = pkg.billing === 'monthly'
  return (
    <article
      className={`package-card ${pkg.highlighted ? 'package-card--featured' : ''}`}
      data-reveal
      data-spotlight
      style={{ '--i': index } as React.CSSProperties}
    >
      {pkg.highlighted ? <span className="package-card__flag">Recommended</span> : null}
      <p className="mono package-card__kind">
        {pkg.category === 'combined' ? `Package ${String(index + 1).padStart(2, '0')}` : deptLabel[pkg.category]}
        {' · '}
        {monthly ? 'Recurring' : 'One-time'}
      </p>
      <h3>{pkg.name}</h3>
      {pkg.summary ? <p className="package-card__summary">{pkg.summary}</p> : null}
      <div className="price">
        <span className="price__amount">{formatUSD(pkg.introPrice)}</span>
        {monthly ? <span className="price__unit">/mo</span> : null}
        {pkg.standardPrice ? (
          <span className="price__standard">
            <s>{formatUSD(pkg.standardPrice)}{monthly ? '/mo' : ''}</s> standard
          </span>
        ) : null}
      </div>
      <p className="price__note">Introductory price</p>
      {pkg.features?.length ? (
        <ul className="check-list">
          {pkg.features.map((f) => (
            <li key={f.id}>
              <Icon name="check" size={16} />
              {f.item}
            </li>
          ))}
        </ul>
      ) : null}
      <Link href={`/contact?package=${encodeURIComponent(pkg.slug ?? '')}`} className={`btn ${pkg.highlighted ? 'btn--gold' : 'btn--ghost'} btn--block`}>
        Request this package
      </Link>
    </article>
  )
}

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="project-card"
      data-dept={project.department}
      data-reveal
      data-spotlight
      data-tilt="5"
      style={{ '--i': index } as React.CSSProperties}
    >
      <div className="project-card__visual" aria-hidden="true">
        <ProjectGlyph seed={project.id} dept={project.department} />
      </div>
      <div className="project-card__body">
        <div className="project-card__meta">
          <span className="chip chip--accent">{deptLabel[project.department]}</span>
          {project.isSample ? <span className="chip">Sample engagement</span> : null}
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <span className="link-arrow">
          Read case study <Icon name="arrow" size={16} />
        </span>
      </div>
    </Link>
  )
}

/** Deterministic abstract "blueprint" artwork for a project card. */
export function ProjectGlyph({ seed, dept }: { seed: number; dept: string }) {
  const rnd = (n: number) => {
    // Integer hash (deterministic across JS engines).
    let h = (seed * 2654435761 + n * 40503) >>> 0
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0
    h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  }
  const nodes = Array.from({ length: 7 }).map((_, i) => ({
    // Rounded so server and client render identical markup.
    x: Math.round(40 + rnd(i) * 320),
    y: Math.round(30 + rnd(i + 20) * 160),
  }))
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="glyph">
      <defs>
        <pattern id={`grid-${seed}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" className="glyph__grid" />
        </pattern>
      </defs>
      <rect width="400" height="220" fill={`url(#grid-${seed})`} />
      {nodes.slice(1).map((n, i) => (
        <path
          key={i}
          d={`M${nodes[i].x} ${nodes[i].y} L${n.x} ${nodes[i].y} L${n.x} ${n.y}`}
          className="glyph__path"
        />
      ))}
      {nodes.map((n, i) =>
        dept === 'ai' ? (
          <circle key={i} cx={n.x} cy={n.y} r={i === 0 ? 9 : 5} className={i === 0 ? 'glyph__node glyph__node--main' : 'glyph__node'} />
        ) : (
          <rect key={i} x={n.x - 6} y={n.y - 6} width={i === 0 ? 16 : 12} height={i === 0 ? 16 : 12} rx="2" className={i === 0 ? 'glyph__node glyph__node--main' : 'glyph__node'} />
        ),
      )}
    </svg>
  )
}

export function CtaBand({ title, text }: { title?: React.ReactNode; text?: string }) {
  return (
    <section className="section section--tight">
      <div className="container">
        <div className="cta-band" data-reveal data-spotlight>
          <div>
            <p className="eyebrow">Begin</p>
            <h2 className="display-2">{title ?? <>Bring us the problem. <em>We’ll bring the plan.</em></>}</h2>
            <p className="lede">
              {text ??
                'Tell us what you are running, what is slowing you down and where you want to be. You will receive a clear, fixed-scope proposal — no obligation.'}
            </p>
          </div>
          <div className="cta-band__actions">
            <Link href="/contact" className="btn btn--gold btn--lg">
              Start a project <Icon name="arrow" size={18} />
            </Link>
            <Link href="/projects" className="btn btn--ghost btn--lg">
              See sample work
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((item, i) => (
        <details key={i} className="faq__item" data-reveal>
          <summary>
            <span>{item.q}</span>
            <span className="faq__plus" aria-hidden="true" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  )
}
