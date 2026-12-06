import Link from 'next/link'
import React from 'react'

export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="brand__mark">
      <rect x="2" y="2" width="60" height="60" rx="14" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="2" />
      <path d="M14 18 L24 46 L34 18" fill="none" stroke="var(--gold-2)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M42 18 V46 M37 18 H47 M37 46 H47" stroke="var(--gold-2)" strokeWidth="4" />
    </svg>
  )
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Veritas Imperium — home">
      <BrandMark />
      <span className="brand__word">
        VERITAS <span>IMPERIUM</span>
      </span>
    </Link>
  )
}
