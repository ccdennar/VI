'use client'

import React, { useEffect, useRef, useState } from 'react'

import { useReducedMotion, useWebGLSupport } from '@/frontend/lib/client-flags'

type Variant = 'core' | 'rack' | 'neural'

/**
 * Lazy-loads Three.js and mounts one of the brand scenes.
 * Shows `fallback` when WebGL is unavailable or the visitor prefers reduced motion.
 */
export function SceneCanvas({
  variant,
  className,
  fallback = null,
}: {
  variant: Variant
  className?: string
  fallback?: React.ReactNode
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  const webgl = useWebGLSupport()
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const mode: 'pending' | 'webgl' | 'fallback' =
    webgl === null ? 'pending' : failed || reduced || !webgl ? 'fallback' : 'webgl'

  useEffect(() => {
    if (mode !== 'webgl' || !canvasRef.current || !wrapRef.current) return
    let cleanup: (() => void) | undefined
    let cancelled = false
    ;(async () => {
      const [{ mountScene }, scenes] = await Promise.all([
        import('./runtime'),
        variant === 'core'
          ? import('./scenes/core').then((m) => m.buildCore)
          : variant === 'rack'
            ? import('./scenes/rack').then((m) => m.buildRack)
            : import('./scenes/neural').then((m) => m.buildNeural),
      ])
      if (cancelled || !canvasRef.current || !wrapRef.current) return
      try {
        cleanup = mountScene(canvasRef.current, wrapRef.current, scenes)
        requestAnimationFrame(() => setReady(true))
      } catch {
        setFailed(true)
      }
    })()
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [mode, variant])

  return (
    <div ref={wrapRef} className={`scene ${ready ? 'scene--ready' : ''} ${className ?? ''}`} aria-hidden="true">
      {mode === 'fallback' ? <div className="scene__fallback">{fallback}</div> : <canvas ref={canvasRef} />}
    </div>
  )
}
