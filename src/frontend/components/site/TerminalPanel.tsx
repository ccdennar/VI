'use client'

import React, { useEffect, useState } from 'react'

import { useReducedMotion } from '@/frontend/lib/client-flags'

type Line = { kind: 'cmd' | 'out' | 'ok'; text: string }

const script: Line[] = [
  { kind: 'cmd', text: 'ssh deploy@prod-01 -i ~/.ssh/veritas_ed25519' },
  { kind: 'out', text: 'Welcome to Ubuntu 24.04 LTS · key auth only' },
  { kind: 'cmd', text: 'sudo ufw status' },
  { kind: 'out', text: 'Status: active · 22, 80, 443 ALLOW' },
  { kind: 'cmd', text: 'docker compose up -d' },
  { kind: 'ok', text: '✔ app  ✔ worker  ✔ db  ✔ nginx   Started' },
  { kind: 'cmd', text: 'curl -sI https://example.com | head -1' },
  { kind: 'ok', text: 'HTTP/2 200  · TLS 1.3 · HSTS on' },
  { kind: 'cmd', text: 'restic snapshots --latest 1' },
  { kind: 'ok', text: 'snapshot 4f2a9c  verified  · off-site' },
]

export function TerminalPanel() {
  const reduced = useReducedMotion()
  const [step, setCount] = useState(0)
  const [typed, setTyped] = useState('')
  // Reduced motion: show every line at once, no typing animation.
  const count = reduced ? script.length : step

  useEffect(() => {
    if (reduced) return
    if (count >= script.length) {
      const t = setTimeout(() => {
        setCount(0)
        setTyped('')
      }, 4200)
      return () => clearTimeout(t)
    }
    const line = script[count]
    if (line.kind !== 'cmd') {
      const t = setTimeout(() => setCount((c) => c + 1), 380)
      return () => clearTimeout(t)
    }
    if (typed.length < line.text.length) {
      const t = setTimeout(() => setTyped(line.text.slice(0, typed.length + 1)), 22 + Math.random() * 30)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setCount((c) => c + 1)
      setTyped('')
    }, 260)
    return () => clearTimeout(t)
  }, [count, typed, reduced])

  const current = script[count]

  return (
    <div className="terminal" role="img" aria-label="Animated terminal showing a server being secured and deployed">
      <div className="terminal__bar">
        <span /><span /><span />
        <p className="mono">deploy@prod-01 — bash</p>
      </div>
      <div className="terminal__body mono">
        {script.slice(0, count).map((l, i) => (
          <div key={i} className={`terminal__line terminal__line--${l.kind}`}>
            {l.kind === 'cmd' ? <span className="terminal__prompt">$</span> : null}
            {l.text}
          </div>
        ))}
        {current?.kind === 'cmd' ? (
          <div className="terminal__line terminal__line--cmd">
            <span className="terminal__prompt">$</span>
            {typed}
            <span className="terminal__caret" />
          </div>
        ) : count >= script.length ? (
          <div className="terminal__line terminal__line--cmd">
            <span className="terminal__prompt">$</span>
            <span className="terminal__caret" />
          </div>
        ) : null}
      </div>
    </div>
  )
}
