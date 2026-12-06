import Link from 'next/link'
import React from 'react'

import type { Package, Service } from '@/backend/payload-types'

import { CtaBand, Faq, PackageCard, SectionHeading, ServiceCard } from './Blocks'
import { Icon } from './Icon'
import { SceneCanvas } from '../three/SceneCanvas'

type Props = {
  dept: 'infrastructure' | 'ai'
  number: string
  name: string
  headline: React.ReactNode
  intro: string
  visual: React.ReactNode
  demoTitle: React.ReactNode
  demoText: string
  demoPoints: string[]
  services: Service[]
  packages: Package[]
  pricingNote?: string | null
  standardsTitle: React.ReactNode
  standardsLede: string
  standards: { icon: string; title: string; text: string }[]
  faq: { q: string; a: string }[]
}

export function DepartmentPage(props: Props) {
  const oneTime = props.packages.filter((p) => p.billing === 'one-time')
  const recurring = props.packages.filter((p) => p.billing === 'monthly')

  return (
    <div data-dept={props.dept}>
      <section className="hero hero--page hero--dept">
        <div className="hero__bg" />
        <SceneCanvas variant={props.dept === 'infrastructure' ? 'rack' : 'neural'} className="hero__scene" />
        <div className="container">
          <div className="hero__grid">
            <div>
              <p className="eyebrow hero-fade">
                Department {props.number} · {props.name}
              </p>
              <h1 className="display-1 hero-title hero-fade">{props.headline}</h1>
              <p className="lede hero-fade hero-fade--2">{props.intro}</p>
              <div className="hero__actions hero-fade hero-fade--3">
                <Link href="/contact" className="btn btn--gold btn--lg">
                  Request a proposal <Icon name="arrow" size={18} />
                </Link>
                <Link href="#pricing" className="btn btn--ghost btn--lg">
                  View pricing
                </Link>
              </div>
            </div>
            <div className="hero__visual" />
          </div>
        </div>
      </section>

      <section className="section section--tight demo" id="demo">
        <div className="container demo__grid">
          <div data-reveal>
            <p className="eyebrow">In action</p>
            <h2 className="display-2">{props.demoTitle}</h2>
            <p className="lede">{props.demoText}</p>
            <ul className="demo__points">
              {props.demoPoints.map((pt) => (
                <li key={pt}>
                  <Icon name="check" size={16} />
                  {pt}
                </li>
              ))}
            </ul>
          </div>
          <div className="demo__stage" data-reveal style={{ '--i': 1 } as React.CSSProperties}>
            <div className="float-card" data-tilt="5">{props.visual}</div>
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <SectionHeading
            numeral="I."
            eyebrow="Service catalogue"
            title={
              <>
                {props.services.length} services. <em>One accountable team.</em>
              </>
            }
            lede="Each service is delivered to a written scope with defined deliverables, so you always know exactly what you are getting."
          />
          <div className="service-grid">
            {props.services.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt" id="pricing">
        <div className="container">
          <SectionHeading
            numeral="II."
            eyebrow="Packages & pricing"
            title={
              <>
                Transparent pricing, <em>published up front.</em>
              </>
            }
            lede="Introductory prices apply to early engagements while we build our client portfolio. Standard prices are shown for reference."
          />
          <div className="package-grid">
            {oneTime.map((p, i) => (
              <PackageCard key={p.id} pkg={p} index={i} />
            ))}
          </div>
          {recurring.length ? (
            <>
              <h3 className="display-2" style={{ fontSize: '2rem', margin: '64px 0 24px' }} data-reveal>
                Ongoing care
              </h3>
              <div className="package-grid">
                {recurring.map((p, i) => (
                  <PackageCard key={p.id} pkg={p} index={i} />
                ))}
              </div>
            </>
          ) : null}
          {props.pricingNote ? <p className="fine-print">{props.pricingNote}</p> : null}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading numeral="III." eyebrow="Standards" title={props.standardsTitle} lede={props.standardsLede} />
          <div className="standards">
            {props.standards.map((s, i) => (
              <div key={s.title} className="standard" data-reveal data-spotlight style={{ '--i': i } as React.CSSProperties}>
                <Icon name={s.icon} size={28} />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container faq-layout">
          <SectionHeading
            numeral="IV."
            eyebrow="Questions"
            title={
              <>
                Asked <em>and answered.</em>
              </>
            }
            lede="Something else on your mind? Ask us directly — we reply within one business day."
          />
          <Faq items={props.faq} />
        </div>
      </section>

      <CtaBand />
    </div>
  )
}
