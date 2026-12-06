import React from 'react'

const Mark = ({ size = 40 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <rect x="2" y="2" width="60" height="60" rx="14" fill="#0B0F15" stroke="#C8A35B" strokeWidth="2" />
    <path d="M14 18 L24 46 L34 18" fill="none" stroke="#E4CB92" strokeWidth="4" strokeLinejoin="round" />
    <path d="M42 18 V46 M37 18 H47 M37 46 H47" stroke="#E4CB92" strokeWidth="4" />
  </svg>
)

export const Logo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <Mark size={48} />
    <div style={{ lineHeight: 1.1 }}>
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 22, letterSpacing: '0.18em' }}>
        VERITAS IMPERIUM
      </div>
      <div style={{ fontSize: 12, opacity: 0.6, letterSpacing: '0.08em' }}>
        Integrity. Intelligence. Authority.
      </div>
    </div>
  </div>
)

export const Icon = () => <Mark size={28} />
