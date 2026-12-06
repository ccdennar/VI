import type { Metadata } from 'next'
import React from 'react'

import { Icon } from '@/frontend/components/site/Icon'
import { getPackages, getSettings } from '@/frontend/lib/data'

import { ContactForm } from './ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Start a project with Veritas Imperium. Tell us what you need and receive a fixed-scope proposal.',
}

type Props = { searchParams: Promise<{ package?: string }> }

export default async function ContactPage({ searchParams }: Props) {
  const [{ package: preselect }, settings, packages] = await Promise.all([
    searchParams,
    getSettings(),
    getPackages(),
  ])

  const options = packages.map((p) => ({
    slug: p.slug ?? String(p.id),
    name: p.name,
    price: p.introPrice,
    monthly: p.billing === 'monthly',
    category: p.category,
  }))

  return (
    <>
      <section className="hero hero--page hero--compact">
        <div className="hero__bg" />
        <div className="container">
          <div className="hero__grid">
            <div>
              <p className="eyebrow">Contact</p>
              <h1 className="display-1">
                Let’s build it <em>properly.</em>
              </h1>
              <p className="lede">
                Choose the packages you’re considering for an instant indicative estimate, or simply describe the
                problem. Every engagement starts with a written, fixed-scope proposal.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight" style={{ paddingTop: 0 }}>
        <div className="container contact-grid">
          <ContactForm packages={options} preselect={preselect} email={settings.email} />

          <aside className="contact-aside">
            <div className="info-card">
              <h3>Direct lines</h3>
              <ul className="info-list">
                <li>
                  <Icon name="mail" size={20} />
                  <div>
                    <small>Email</small>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </div>
                </li>
                {settings.phone ? (
                  <li>
                    <Icon name="plug" size={20} />
                    <div>
                      <small>Phone</small>
                      <a href={`tel:${settings.phone}`}>{settings.phone}</a>
                    </div>
                  </li>
                ) : null}
                {settings.responseTime ? (
                  <li>
                    <Icon name="clock" size={20} />
                    <div>
                      <small>Response</small>
                      {settings.responseTime}
                    </div>
                  </li>
                ) : null}
                {settings.location ? (
                  <li>
                    <Icon name="pin" size={20} />
                    <div>
                      <small>Location</small>
                      {settings.location}
                    </div>
                  </li>
                ) : null}
              </ul>
            </div>

            <div className="info-card">
              <h3>What happens next</h3>
              <ol className="steps">
                <li>
                  <div>
                    <strong>We review your inquiry</strong>
                    and may ask a few clarifying questions by email.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>A short discovery call</strong>
                    to understand your systems and goals — free of charge.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>A written proposal</strong>
                    with deliverables, limits, timeline and a fixed price.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Delivery and handover</strong>
                    with documentation and everything you need to own the result.
                  </div>
                </li>
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
