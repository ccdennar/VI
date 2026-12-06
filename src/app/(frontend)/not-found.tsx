import Link from 'next/link'
import React from 'react'

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container">
        <p className="display-1">CDIV</p>
        <h1 className="display-2" style={{ marginBottom: 16 }}>
          This page <em>does not exist.</em>
        </h1>
        <p className="lede" style={{ margin: '0 auto 32px' }}>
          The address may be mistyped, or the page has moved.
        </p>
        <Link href="/" className="btn btn--gold">
          Return home
        </Link>
      </div>
    </section>
  )
}
