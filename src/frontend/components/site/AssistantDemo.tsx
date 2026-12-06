'use client'

import React, { useEffect, useState } from 'react'

import { useReducedMotion } from '@/frontend/lib/client-flags'

type Msg = { from: 'user' | 'bot'; text: string; source?: string }

const convo: Msg[] = [
  { from: 'user', text: 'What is your returns window for online orders?' },
  {
    from: 'bot',
    text: 'You can return unused items within 30 days of delivery. Start a return from your order page and we’ll email a prepaid label.',
    source: 'Returns Policy · §2',
  },
  { from: 'user', text: 'My parcel arrived damaged.' },
  {
    from: 'bot',
    text: 'I’m sorry about that. I’ve opened a ticket and a member of our team will contact you today with a replacement.',
    source: 'Handed off → Support team',
  },
]

export function AssistantDemo() {
  const reduced = useReducedMotion()
  const [step, setShown] = useState(0)
  const [thinkingState, setThinking] = useState(false)
  // Reduced motion: show the whole conversation, no animation.
  const shown = reduced ? convo.length : step
  const thinking = reduced ? false : thinkingState

  useEffect(() => {
    if (reduced) return
    if (shown >= convo.length) {
      const t = setTimeout(() => setShown(0), 5000)
      return () => clearTimeout(t)
    }
    const next = convo[shown]
    if (next.from === 'bot') {
      const t0 = setTimeout(() => setThinking(true), 0)
      const t = setTimeout(() => {
        setThinking(false)
        setShown((s) => s + 1)
      }, 1400)
      return () => {
        clearTimeout(t0)
        clearTimeout(t)
      }
    }
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 700 : 1600)
    return () => clearTimeout(t)
  }, [shown, reduced])

  return (
    <div className="assistant" role="img" aria-label="Animated example of a website AI assistant answering from approved content">
      <div className="assistant__head">
        <span className="assistant__avatar">VI</span>
        <div>
          <p className="assistant__name">Support Assistant</p>
          <p className="assistant__status mono">
            <span className="status-pill__dot" /> answers from approved content
          </p>
        </div>
      </div>
      <div className="assistant__body">
        {convo.slice(0, shown).map((m, i) => (
          <div key={i} className={`bubble bubble--${m.from}`}>
            <p>{m.text}</p>
            {m.source ? <span className="bubble__source mono">↳ {m.source}</span> : null}
          </div>
        ))}
        {thinking ? (
          <div className="bubble bubble--bot bubble--typing" aria-hidden="true">
            <span /><span /><span />
          </div>
        ) : null}
      </div>
      <div className="assistant__input">
        <span>Ask a question…</span>
        <span className="assistant__send">↑</span>
      </div>
    </div>
  )
}
