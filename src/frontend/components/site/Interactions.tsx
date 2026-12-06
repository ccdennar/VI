'use client'

import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

/**
 * Site-wide motion layer:
 *  - Lenis smooth scrolling (with anchor-link support)
 *  - scroll progress bar + scroll-linked [data-progress] elements
 *  - cursor glow (fine pointers only)
 *  - [data-spotlight] mouse-following light, [data-tilt] 3D tilt
 *  - magnetic gold buttons
 *  - [data-count] animated counters
 * Everything is skipped for visitors who prefer reduced motion.
 */
export function Interactions() {
  const pathname = usePathname()
  const lenisRef = useRef<Lenis | null>(null)

  // Global: smooth scroll, progress, cursor
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(pointer: fine)').matches
    const bar = document.querySelector<HTMLElement>('.scroll-progress')
    const glow = document.querySelector<HTMLElement>('.cursor-glow')

    let lenis: Lenis | null = null
    let raf = 0
    if (!reduced) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -90 } })
      lenisRef.current = lenis
      const tick = (t: number) => {
        lenis!.raf(t)
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      bar?.style.setProperty('--p', String(max > 0 ? window.scrollY / max : 0))
      const vh = window.innerHeight
      document.querySelectorAll<HTMLElement>('[data-progress]').forEach((el) => {
        const r = el.getBoundingClientRect()
        const p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0), 1)
        el.style.setProperty('--progress', p.toFixed(3))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    let gx = window.innerWidth / 2
    let gy = window.innerHeight / 2
    let cx = gx
    let cy = gy
    let graf = 0
    const onMove = (e: PointerEvent) => {
      gx = e.clientX
      gy = e.clientY
      glow?.classList.add('is-active')
    }
    const glowLoop = () => {
      cx += (gx - cx) * 0.12
      cy += (gy - cy) * 0.12
      if (glow) glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      graf = requestAnimationFrame(glowLoop)
    }
    if (fine && !reduced && glow) {
      window.addEventListener('pointermove', onMove, { passive: true })
      graf = requestAnimationFrame(glowLoop)
    }

    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(graf)
      lenis?.destroy()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // Per-page: reset scroll, bind element effects
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(pointer: fine)').matches
    const cleanups: (() => void)[] = []
    const bind = <K extends keyof HTMLElementEventMap>(el: HTMLElement, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(ev, fn as EventListener)
      cleanups.push(() => el.removeEventListener(ev, fn as EventListener))
    }

    if (fine && !reduced) {
      document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((el) => {
        bind(el, 'pointermove', (e) => {
          const r = el.getBoundingClientRect()
          el.style.setProperty('--mx', `${e.clientX - r.left}px`)
          el.style.setProperty('--my', `${e.clientY - r.top}px`)
        })
      })

      document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
        const max = Number(el.dataset.tilt) || 6
        bind(el, 'pointermove', (e) => {
          const r = el.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width - 0.5
          const y = (e.clientY - r.top) / r.height - 0.5
          el.style.transform = `perspective(1000px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(0)`
        })
        bind(el, 'pointerleave', () => {
          el.style.transform = ''
        })
      })

      document.querySelectorAll<HTMLElement>('.btn--gold, [data-magnetic]').forEach((el) => {
        bind(el, 'pointermove', (e) => {
          const r = el.getBoundingClientRect()
          const x = e.clientX - r.left - r.width / 2
          const y = e.clientY - r.top - r.height / 2
          el.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`
        })
        bind(el, 'pointerleave', () => {
          el.style.transform = ''
        })
      })
    }

    // Counters
    const counters = document.querySelectorAll<HTMLElement>('[data-count]')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target as HTMLElement
          io.unobserve(el)
          const target = Number(el.dataset.count)
          const pad = Number(el.dataset.pad || 0)
          const prefix = el.dataset.prefix || ''
          const fmt = (n: number) => prefix + String(Math.round(n)).padStart(pad, '0')
          if (reduced) {
            el.textContent = fmt(target)
            return
          }
          const start = performance.now()
          const dur = 1600
          const step = (now: number) => {
            const t = Math.min((now - start) / dur, 1)
            el.textContent = fmt(target * (1 - Math.pow(1 - t, 4)))
            if (t < 1) requestAnimationFrame(step)
          }
          requestAnimationFrame(step)
        })
      },
      { threshold: 0.4 },
    )
    counters.forEach((c) => io.observe(c))
    cleanups.push(() => io.disconnect())

    return () => cleanups.forEach((c) => c())
  }, [pathname])

  return null
}
