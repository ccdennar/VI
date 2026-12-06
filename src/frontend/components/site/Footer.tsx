import Link from 'next/link'
import React from 'react'

import type { Service, SiteSetting } from '@/backend/payload-types'

import { Brand } from './Brand'

export function Footer({ settings, services }: { settings: SiteSetting; services: Service[] }) {
  const infra = services.filter((s) => s.department === 'infrastructure')
  const ai = services.filter((s) => s.department === 'ai')
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Brand />
            <p className="footer__tagline">{settings.tagline}</p>
            <p className="mono footer__pillars">{settings.pillars}</p>
          </div>
          <div className="footer__cols">
            <div>
              <h4>Infrastructure</h4>
              <ul>
                {infra.map((s) => (
                  <li key={s.id}>
                    <Link href={`/infrastructure#${s.slug}`}>{s.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>AI & Automation</h4>
              <ul>
                {ai.map((s) => (
                  <li key={s.id}>
                    <Link href={`/ai-automation#${s.slug}`}>{s.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Company</h4>
              <ul>
                <li><Link href="/projects">Projects</Link></li>
                <li><Link href="/contact">Contact</Link></li>
                <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
                {settings.phone ? <li><a href={`tel:${settings.phone}`}>{settings.phone}</a></li> : null}
                {settings.socials?.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.platform.charAt(0).toUpperCase() + s.platform.slice(1)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {year} {settings.companyName}. All rights reserved.</span>
          <span className="mono">{settings.location}</span>
        </div>
      </div>
    </footer>
  )
}
