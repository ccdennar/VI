import * as THREE from 'three'

export type FrameState = {
  time: number
  delta: number
  /** Smoothed pointer position, -1..1 on both axes (relative to the viewport). */
  pointer: THREE.Vector2
  /** 0 at top of page → 1 after scrolling one viewport height. */
  scroll: number
}

export type SceneBuilder = (ctx: {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  isMobile: boolean
}) => {
  update: (s: FrameState) => void
  dispose?: () => void
}

/**
 * Shared WebGL runtime: renderer, resize handling, pointer smoothing,
 * scroll tracking, and pausing while off-screen or in a hidden tab.
 */
export function mountScene(canvas: HTMLCanvasElement, container: HTMLElement, build: SceneBuilder) {
  const isMobile = window.matchMedia('(max-width: 900px)').matches
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  camera.position.set(0, 0, 7)

  const built = build({ scene, camera, renderer, isMobile })

  const target = new THREE.Vector2()
  const pointer = new THREE.Vector2()
  const onPointer = (e: PointerEvent) => {
    target.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  const resize = () => {
    const { width, height } = container.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  let visible = true
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) start()
  })
  io.observe(container)

  const clock = new THREE.Clock()
  let raf = 0
  let running = false
  const state: FrameState = { time: 0, delta: 0, pointer, scroll: 0 }

  const loop = () => {
    if (!visible || document.hidden) {
      running = false
      return
    }
    raf = requestAnimationFrame(loop)
    const delta = Math.min(clock.getDelta(), 0.05)
    state.delta = delta
    state.time += delta
    pointer.lerp(target, 1 - Math.pow(0.001, delta))
    state.scroll = Math.min(window.scrollY / window.innerHeight, 1.5)
    built.update(state)
    renderer.render(scene, camera)
  }
  function start() {
    if (running) return
    running = true
    clock.getDelta()
    loop()
  }
  const onVisibility = () => !document.hidden && start()
  document.addEventListener('visibilitychange', onVisibility)
  start()

  return () => {
    cancelAnimationFrame(raf)
    running = false
    io.disconnect()
    ro.disconnect()
    window.removeEventListener('pointermove', onPointer)
    document.removeEventListener('visibilitychange', onVisibility)
    built.dispose?.()
    scene.traverse((obj) => {
      const o = obj as THREE.Mesh
      o.geometry?.dispose?.()
      const m = o.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(m)) m.forEach((x) => x.dispose())
      else m?.dispose?.()
    })
    renderer.dispose()
  }
}

/** Soft round sprite texture used for glows. */
export function glowTexture(color = '#e4cb92') {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, color)
  grd.addColorStop(0.25, color + '88')
  grd.addColorStop(1, color + '00')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Point-sprite shader with per-point size, twinkle and soft edges. */
export function pointsMaterial(opts: { color: string; size: number; opacity?: number; twinkle?: number }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(opts.color) },
      uSize: { value: opts.size * Math.min(window.devicePixelRatio, 2) },
      uOpacity: { value: opts.opacity ?? 1 },
      uTwinkle: { value: opts.twinkle ?? 0.6 },
    },
    vertexShader: /* glsl */ `
      attribute float aRandom;
      uniform float uTime;
      uniform float uSize;
      uniform float uTwinkle;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 1.0 - uTwinkle + uTwinkle * (0.5 + 0.5 * sin(uTime * (1.0 + aRandom * 2.0) + aRandom * 6.2831));
        vAlpha = tw;
        gl_PointSize = uSize * (0.55 + aRandom * 0.9) * tw * (6.0 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
      }
    `,
  })
}

export function randomAttr(count: number) {
  const a = new Float32Array(count)
  for (let i = 0; i < count; i++) a[i] = Math.random()
  return new THREE.BufferAttribute(a, 1)
}
