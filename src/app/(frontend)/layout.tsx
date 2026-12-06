import type { Metadata, Viewport } from 'next'
import React from 'react'

import { Footer } from '@/frontend/components/site/Footer'
import { Header } from '@/frontend/components/site/Header'
import { Interactions } from '@/frontend/components/site/Interactions'
import { Intro } from '@/frontend/components/site/Intro'
import { RevealObserver } from '@/frontend/components/site/Reveal'
import { getServices, getSettings } from '@/frontend/lib/data'

import './styles.css'

export const dynamic = 'force-dynamic'

const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Veritas Imperium — Infrastructure Engineering & AI Automation',
    template: '%s — Veritas Imperium',
  },
  description:
    'Veritas Imperium builds secure Linux infrastructure and practical AI automation for growing businesses. Where Integrity Meets Innovation.',
  applicationName: 'Veritas Imperium',
  keywords: [
    'Linux server administration',
    'Docker deployment',
    'Nginx',
    'server maintenance',
    'AI chatbot',
    'AI automation',
    'n8n',
    'document intelligence',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Veritas Imperium',
    title: 'Veritas Imperium — Where Integrity Meets Innovation',
    description: 'Infrastructure Engineering and AI & Intelligent Automation, under one standard.',
    url: siteUrl,
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#090c11',
  colorScheme: 'dark',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()])

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: settings.companyName,
    slogan: settings.tagline,
    email: settings.email,
    url: siteUrl,
    ...(settings.phone ? { telephone: settings.phone } : {}),
    sameAs: settings.socials?.map((s) => s.url) ?? [],
    knowsAbout: services.map((s) => s.title),
  }

  return (
    <html lang="en" className="no-js" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.remove('no-js');try{if(sessionStorage.getItem('vi-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('intro-seen')}catch(e){d.classList.add('intro-seen')}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <Intro />
        <div className="scroll-progress" aria-hidden="true" />
        <div className="cursor-glow" aria-hidden="true" />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header availability={settings.availability} />
        <main id="main">{children}</main>
        <Footer settings={settings} services={services} />
        <RevealObserver />
        <Interactions />
      </body>
    </html>
  )
}
