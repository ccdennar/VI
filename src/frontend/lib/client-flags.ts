'use client'

import { useSyncExternalStore } from 'react'

const noopSubscribe = () => () => {}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/** True when the visitor prefers reduced motion. Always false during server rendering. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  )
}

let webglCache: boolean | undefined
function detectWebGL(): boolean {
  if (webglCache === undefined) {
    try {
      const c = document.createElement('canvas')
      webglCache = Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
    } catch {
      webglCache = false
    }
  }
  return webglCache
}

/** true / false once known in the browser; null during server rendering. */
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore<boolean | null>(noopSubscribe, detectWebGL, () => null)
}
