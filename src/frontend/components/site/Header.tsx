'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { Brand } from './Brand'

export const nav = [
  { href: '/', label: 'Home' },
  { href: '/infrastructure', label: 'Infrastructure' },
  { href: '/ai-automation', label: 'AI & Automation' },
  { href: '/projects', label: 'Projects' },
  { href: '/contact', label: 'Contact' },
]

export function Header({ availability }: { availability?: string | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)

  // Close the mobile menu when the route changes.
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''} ${open ? 'header--open' : ''}`}>
      <div className="container header__inner">
        <Brand />
        <nav className="header__nav" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`header__link ${isActive(item.href) ? 'is-active' : ''}`}
              aria-current={isActive(item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header__actions">
          {availability ? (
            <span className="status-pill">
              <span className="status-pill__dot" />
              {availability}
            </span>
          ) : null}
          <Link href="/contact" className="btn btn--gold btn--sm">
            Start a project
          </Link>
          <button
            className="header__toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <div className="mobile-nav" hidden={!open}>
        <nav className="container" aria-label="Mobile">
          {nav.map((item, i) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? 'is-active' : ''}>
              <span className="mono">0{i + 1}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
