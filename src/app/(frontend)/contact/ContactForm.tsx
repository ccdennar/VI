'use client'

import Link from 'next/link'
import React, { useActionState, useMemo, useState } from 'react'

import { Icon } from '@/frontend/components/site/Icon'
import { formatUSD } from '@/frontend/lib/format'

import { submitInquiry, type ContactState } from './actions'

type Pkg = { slug: string; name: string; price: number; monthly: boolean; category: string }

const groups = [
  { key: 'combined', label: 'Integrated packages' },
  { key: 'infrastructure', label: 'Infrastructure' },
  { key: 'ai', label: 'AI & Automation' },
]

export function ContactForm({ packages, preselect, email }: { packages: Pkg[]; preselect?: string; email: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitInquiry, { status: 'idle' })
  const [selected, setSelected] = useState<string[]>(
    preselect && packages.some((p) => p.slug === preselect) ? [preselect] : [],
  )

  const totals = useMemo(() => {
    const chosen = packages.filter((p) => selected.includes(p.slug))
    return {
      once: chosen.filter((p) => !p.monthly).reduce((s, p) => s + p.price, 0),
      monthly: chosen.filter((p) => p.monthly).reduce((s, p) => s + p.price, 0),
    }
  }, [packages, selected])

  const toggle = (slug: string) =>
    setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]))

  if (state.status === 'success') {
    return (
      <div className="form-card">
        <div className="success" role="status">
          <div className="success__mark">
            <Icon name="check" size={30} />
          </div>
          <h2>Message received.</h2>
          <p>
            Thank you — your inquiry is with us. We’ll review it and reply within one business day with next steps.
          </p>
          <Link className="btn btn--ghost" href="/">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form action={action} className="form-card" noValidate>
      {state.status === 'error' && state.message ? (
        <div className="form-alert form-alert--error" role="alert">
          {state.message}
        </div>
      ) : null}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" autoComplete="name" required aria-invalid={Boolean(state.errors?.name)} />
          {state.errors?.name ? <p className="field__error">{state.errors.name}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="email">Work email</label>
          <input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(state.errors?.email)} />
          {state.errors?.email ? <p className="field__error">{state.errors.email}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="company">
            Company <span className="opt">(optional)</span>
          </label>
          <input id="company" name="company" autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor="phone">
            Phone <span className="opt">(optional)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" />
        </div>

        <fieldset className="field full">
          <legend>What are you interested in?</legend>
          {groups.map((g) => {
            const items = packages.filter((p) => p.category === g.key)
            if (!items.length) return null
            return (
              <div key={g.key} className="pick-group">
                <p className="pick-group__label">{g.label}</p>
                <div className="picks">
                  {items.map((p) => (
                    <label key={p.slug} className="pick">
                      <input
                        type="checkbox"
                        name="interests"
                        value={p.slug}
                        checked={selected.includes(p.slug)}
                        onChange={() => toggle(p.slug)}
                      />
                      <span>
                        {p.name}
                        <em>
                          {formatUSD(p.price)}
                          {p.monthly ? '/mo' : ''}
                        </em>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )
          })}
          <div className="estimate" aria-live="polite">
            <span className="estimate__label">
              Indicative estimate
              <br />
              <span className="mono">introductory pricing · excl. external costs</span>
            </span>
            <span className="estimate__value">
              {formatUSD(totals.once)}
              {totals.monthly ? <small>+ {formatUSD(totals.monthly)}/mo</small> : null}
            </span>
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="budget">Budget</label>
          <select id="budget" name="budget" defaultValue="">
            <option value="" disabled>
              Select a range
            </option>
            <option value="lt500">Under $500</option>
            <option value="500-2000">$500 – $2,000</option>
            <option value="2000-5000">$2,000 – $5,000</option>
            <option value="gt5000">$5,000+</option>
            <option value="unsure">Not sure yet</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="timeline">Timeline</label>
          <select id="timeline" name="timeline" defaultValue="">
            <option value="" disabled>
              Select a timeline
            </option>
            <option value="asap">As soon as possible</option>
            <option value="month">Within a month</option>
            <option value="quarter">This quarter</option>
            <option value="exploring">Just exploring</option>
          </select>
        </div>

        <div className="field full">
          <label htmlFor="message">Tell us about your project</label>
          <textarea
            id="message"
            name="message"
            required
            placeholder="What are you running today, what isn’t working, and what does success look like?"
            aria-invalid={Boolean(state.errors?.message)}
          />
          {state.errors?.message ? <p className="field__error">{state.errors.message}</p> : null}
        </div>

        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="form-foot">
        <p>
          We use your details only to respond to this inquiry. Prefer email? Write to{' '}
          <a href={`mailto:${email}`} style={{ color: 'var(--gold-2)' }}>
            {email}
          </a>
          .
        </p>
        <button type="submit" className="btn btn--gold btn--lg" disabled={pending}>
          {pending ? 'Sending…' : 'Send inquiry'} <Icon name="arrow" size={18} />
        </button>
      </div>
    </form>
  )
}
