import Link from 'next/link'
import React from 'react'

import { CtaBand, PackageCard, ProjectCard, SectionHeading } from '@/frontend/components/site/Blocks'
import { Icon } from '@/frontend/components/site/Icon'
import { Seal } from '@/frontend/components/site/Seal'
import { SceneCanvas } from '@/frontend/components/three/SceneCanvas'
import { formatUSD, getPackages, getProjects, getServices, getSettings } from '@/frontend/lib/data'

export default async function HomePage() {
  const [settings, services, combined, allPackages, featured] = await Promise.all([
    getSettings(),
    getServices(),
    getPackages('combined'),
    getPackages(),
    getProjects({ featured: true }),
  ])

  const infra = services.filter((s) => s.department === 'infrastructure')
  const ai = services.filter((s) => s.department === 'ai')
  const lowest = allPackages.length ? Math.min(...allPackages.map((p) => p.introPrice)) : null

  const marqueeItems = services.map((s) => s.title.toUpperCase())

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="hero hero--home">
        <div className="hero__bg" />
        <SceneCanvas variant="core" className="hero__scene" fallback={<Seal size={420} />} />
        <div className="hero__hud" aria-hidden="true">
          <span className="hud hud--a" data-dept="infrastructure">
            <span className="hud__dot" /> Dept 01 · Infrastructure
          </span>
          <span className="hud hud--b" data-dept="ai">
            <span className="hud__dot" /> Dept 02 · Intelligence
          </span>
          <span className="hud hud--c">
            <span className="hud__dot" /> Core · Integrity
          </span>
        </div>
        <div className="container">
          <div className="hero__copy">
            <p className="eyebrow hero-fade">Infrastructure Engineering · AI &amp; Intelligent Automation</p>
            <h1 className="display-1 hero-title">
              <span className="hero-line"><span>Where Integrity</span></span>
              <span className="hero-line"><span>Meets <em>Innovation.</em></span></span>
            </h1>
            <p className="lede hero-fade hero-fade--2">
              {settings.companyName} designs, secures and runs the servers your business depends on — then
              makes them intelligent. Two disciplines, one standard: done properly, documented, and handed
              over with nothing hidden.
            </p>
            <div className="hero__actions hero-fade hero-fade--3">
              <Link href="/contact" className="btn btn--gold btn--lg">
                Start a project <Icon name="arrow" size={18} />
              </Link>
              <Link href="#departments" className="btn btn--ghost btn--lg">
                Explore services
              </Link>
            </div>
          </div>

          <div className="stat-row glass" data-reveal>
            <div className="stat">
              <div className="stat__value" data-count="2" data-pad="2">02</div>
              <div className="stat__label">Specialist departments</div>
            </div>
            <div className="stat">
              <div className="stat__value" data-count={services.length} data-pad="2">
                {String(services.length).padStart(2, '0')}
              </div>
              <div className="stat__label">Core services</div>
            </div>
            <div className="stat">
              <div className="stat__value" {...(lowest !== null ? { 'data-count': lowest, 'data-prefix': '$' } : {})}>
                {lowest !== null ? formatUSD(lowest) : '—'}
              </div>
              <div className="stat__label">Entry point — server health assessment</div>
            </div>
            <div className="stat">
              <div className="stat__value">
                <span data-count="100">100</span>
                <small>%</small>
              </div>
              <div className="stat__label">Fixed-scope, written proposals</div>
            </div>
          </div>
          <div className="scroll-cue" aria-hidden="true">
            <span />
            Scroll
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[...marqueeItems, ...marqueeItems].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      {/* ── Pillars ────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <SectionHeading
            numeral="I."
            eyebrow="Our standard"
            title={
              <>
                Three principles. <em>No exceptions.</em>
              </>
            }
            lede={settings.pillars ?? undefined}
          />
          <div className="pillars" data-reveal>
            <div className="pillar" data-spotlight>
              <div className="pillar__numeral">I</div>
              <h3>Integrity</h3>
              <p>
                Honest scopes, transparent pricing and full handover. You own every credential, config and line
                of documentation we produce.
              </p>
            </div>
            <div className="pillar" data-spotlight>
              <div className="pillar__numeral">II</div>
              <h3>Intelligence</h3>
              <p>
                AI applied where it measurably saves time — grounded in your approved content, with people kept
                in the loop where judgement matters.
              </p>
            </div>
            <div className="pillar" data-spotlight>
              <div className="pillar__numeral">III</div>
              <h3>Authority</h3>
              <p>
                Engineering discipline you can rely on: security baselines, tested backups and clear runbooks
                rather than guesswork.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Departments ────────────────────────────────────── */}
      <section className="section section--alt" id="departments">
        <div className="container">
          <SectionHeading
            numeral="II."
            eyebrow="Two departments"
            title={
              <>
                The foundation, <em>and the intelligence on top.</em>
              </>
            }
            lede="Engage either department on its own, or both together for infrastructure that is built from the start to run AI workloads."
          />
          <div className="dept-grid">
            <article className="dept-panel" data-dept="infrastructure" data-reveal data-spotlight data-tilt="4">
              <span className="dept-panel__num">Department 01</span>
              <h3>Infrastructure Engineering</h3>
              <p>Linux servers, web servers and containers — deployed securely, maintained reliably and documented clearly.</p>
              <ul className="dept-panel__list">
                {infra.map((s, i) => (
                  <li key={s.id}>
                    <Link href={`/infrastructure#${s.slug}`}>
                      <Icon name={s.icon ?? 'cog'} size={20} />
                      {s.title}
                      <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/infrastructure" className="btn btn--ghost">
                Infrastructure services <Icon name="arrow" size={16} />
              </Link>
            </article>
            <article className="dept-panel" data-dept="ai" data-reveal data-spotlight data-tilt="4" style={{ '--i': 1 } as React.CSSProperties}>
              <span className="dept-panel__num">Department 02</span>
              <h3>AI &amp; Intelligent Automation</h3>
              <p>Assistants, integrations and automated workflows that take repetitive work off your team’s plate.</p>
              <ul className="dept-panel__list">
                {ai.map((s, i) => (
                  <li key={s.id}>
                    <Link href={`/ai-automation#${s.slug}`}>
                      <Icon name={s.icon ?? 'cog'} size={20} />
                      {s.title}
                      <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/ai-automation" className="btn btn--ghost">
                AI &amp; automation services <Icon name="arrow" size={16} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* ── Combined packages ──────────────────────────────── */}
      {combined.length ? (
        <section className="section">
          <div className="container">
            <SectionHeading
              numeral="III."
              eyebrow="Integrated engagements"
              align="center"
              title={
                <>
                  Start small. <em>Start right.</em>
                </>
              }
              lede="Launch packages that combine both departments into one clear, fixed-price scope."
            />
            <div className="package-grid package-grid--3">
              {combined.map((p, i) => (
                <PackageCard key={p.id} pkg={p} index={i} />
              ))}
            </div>
            {settings.combinedNote ? <p className="fine-print">{settings.combinedNote}</p> : null}
          </div>
        </section>
      ) : null}

      {/* ── Method ─────────────────────────────────────────── */}
      <section className="section section--alt">
        <div className="container">
          <SectionHeading
            numeral="IV."
            eyebrow="Method"
            title={
              <>
                A disciplined path <em>from problem to production.</em>
              </>
            }
          />
          <div className="process" data-progress>
            <div className="process__track" aria-hidden="true"><span /></div>
            {[
              ['I', 'Assess', 'We review what you run today, what is at risk and what you want to achieve.'],
              ['II', 'Architect', 'You receive a written, fixed-scope proposal with deliverables, limits and price.'],
              ['III', 'Deploy', 'We build, test and harden — then walk you through everything we changed.'],
              ['IV', 'Sustain', 'Optional monthly care keeps systems patched, monitored and improving.'],
            ].map(([n, t, d], i) => (
              <div key={t} className="process__step" data-reveal style={{ '--i': i } as React.CSSProperties}>
                <div className="process__dot">{n}</div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured projects ──────────────────────────────── */}
      {featured.length ? (
        <section className="section">
          <div className="container">
            <div className="section-heading__row">
              <SectionHeading
                numeral="V."
                eyebrow="Selected work"
                title={
                  <>
                    Engagements, <em>end to end.</em>
                  </>
                }
              />
              <Link href="/projects" className="btn btn--ghost" style={{ marginBottom: 'clamp(40px, 6vw, 72px)' }}>
                All projects <Icon name="arrow" size={16} />
              </Link>
            </div>
            <div className="project-grid">
              {featured.slice(0, 3).map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  )
}
