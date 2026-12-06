'use client'

import React, { useEffect, useState } from 'react'

/**
 * One-time-per-session intro: the VI monogram draws itself, then the curtain lifts.
 * An inline script in <head> adds `intro-seen` to <html> on repeat visits so
 * the overlay never flashes.
 */
export function Intro() {
  const [done, setDone] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    // Repeat visit: the overlay is already hidden by CSS (html.intro-seen).
    if (html.classList.contains('intro-seen')) return
    try {
      sessionStorage.setItem('vi-intro', '1')
    } catch {}
    const t1 = setTimeout(() => html.classList.add('intro-leaving'), 1500)
    const t2 = setTimeout(() => {
      html.classList.add('intro-seen')
      setDone(true)
    }, 2300)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  if (done) return null

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__inner">
        <svg viewBox="0 0 64 64" className="intro__mark">
          <rect x="2" y="2" width="60" height="60" rx="14" className="intro__frame" />
          <path d="M14 18 L24 46 L34 18" className="intro__stroke" />
          <path d="M42 18 V46 M37 18 H47 M37 46 H47" className="intro__stroke intro__stroke--2" />
        </svg>
        <p className="intro__word">VERITAS IMPERIUM</p>
        <p className="intro__tag">Integrity · Intelligence · Authority</p>
      </div>
    </div>
  )
}
