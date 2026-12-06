import React from 'react'

/** Rotating brand seal: VI monogram ringed by the three pillars. */
export function Seal({ size = 340 }: { size?: number }) {
  return (
    <div className="seal" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="seal__ring">
        <defs>
          <path id="seal-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="seal__text">
          <textPath href="#seal-circle" startOffset="0">
            INTEGRITY · INTELLIGENCE · AUTHORITY · VERITAS · IMPERIUM ·
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 200 200" className="seal__core">
        <circle cx="100" cy="100" r="92" className="seal__line" />
        <circle cx="100" cy="100" r="64" className="seal__line seal__line--strong" />
        {Array.from({ length: 48 }).map((_, i) => (
          <line
            key={i}
            x1="100"
            y1="8"
            x2="100"
            y2={i % 4 === 0 ? 16 : 12}
            transform={`rotate(${i * 7.5} 100 100)`}
            className="seal__tick"
          />
        ))}
        <path d="M68 76 L84 126 L100 76" className="seal__mono" />
        <path d="M118 76 V126 M110 76 H126 M110 126 H126" className="seal__mono" />
        <text x="100" y="146" textAnchor="middle" className="seal__year">
          MMXXVI
        </text>
      </svg>
    </div>
  )
}
