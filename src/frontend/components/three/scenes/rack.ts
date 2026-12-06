import * as THREE from 'three'

import { glowTexture, pointsMaterial, randomAttr, type SceneBuilder } from '../runtime'

const STEEL = '#7fb0cf'
const OK = '#7fd1a1'
const GOLD = '#e4cb92'

/**
 * Infrastructure scene: a floating server rack with blinking status LEDs,
 * data packets streaming through cables, and a blueprint floor grid.
 */
export const buildRack: SceneBuilder = ({ scene, camera, isMobile }) => {
  camera.position.set(5.2, 2.6, 6.4)
  camera.lookAt(0, 0.2, 0)

  scene.add(new THREE.AmbientLight('#8fa3b8', 0.35))
  const key = new THREE.DirectionalLight('#ffffff', 1.4)
  key.position.set(4, 6, 5)
  scene.add(key)
  const rim = new THREE.PointLight(STEEL, 18, 12)
  rim.position.set(-3, 1.5, -2)
  scene.add(rim)
  const warm = new THREE.PointLight(GOLD, 6, 10)
  warm.position.set(3, -1, 3)
  scene.add(warm)

  const root = new THREE.Group()
  scene.add(root)

  const UNITS = 7
  const W = 2.2
  const H = 0.3
  const D = 1.5
  const GAP = 0.07
  const total = UNITS * (H + GAP)

  // Frame
  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 0.24, total + 0.3, D + 0.2)),
    new THREE.LineBasicMaterial({ color: STEEL, transparent: true, opacity: 0.45 }),
  )
  frame.position.y = total / 2 - H / 2 - GAP / 2
  root.add(frame)

  const metal = new THREE.MeshStandardMaterial({ color: '#141b25', metalness: 0.85, roughness: 0.32 })
  const face = new THREE.MeshStandardMaterial({ color: '#0c1118', metalness: 0.6, roughness: 0.5 })
  const leds: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; phase: number; speed: number }[] = []
  const units: THREE.Group[] = []

  for (let u = 0; u < UNITS; u++) {
    const unit = new THREE.Group()
    unit.position.y = u * (H + GAP)
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), metal)
    unit.add(body)
    const panel = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, H * 0.78, 0.02), face)
    panel.position.z = D / 2 + 0.011
    unit.add(panel)
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)),
      new THREE.LineBasicMaterial({ color: STEEL, transparent: true, opacity: 0.25 }),
    )
    unit.add(edges)

    // Vent slots
    for (let v = 0; v < 10; v++) {
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, H * 0.42, 0.01),
        new THREE.MeshBasicMaterial({ color: '#1e2734' }),
      )
      slot.position.set(-W / 2 + 0.25 + v * 0.11, 0, D / 2 + 0.024)
      unit.add(slot)
    }
    // Status LEDs
    for (let l = 0; l < 4; l++) {
      const color = l === 0 ? OK : l === 3 ? GOLD : STEEL
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2 })
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), mat)
      led.position.set(W / 2 - 0.22 - l * 0.11, 0, D / 2 + 0.026)
      unit.add(led)
      leds.push({ mesh: led, mat, phase: Math.random() * 10, speed: 2 + Math.random() * 7 })
    }
    // Drive bay strip
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.025, 0.01),
      new THREE.MeshStandardMaterial({ color: STEEL, emissive: STEEL, emissiveIntensity: 0.9 }),
    )
    strip.position.set(0.25, -H * 0.22, D / 2 + 0.024)
    unit.add(strip)

    root.add(unit)
    units.push(unit)
  }
  root.position.y = -total / 2 + 0.2

  // Cables with travelling packets
  const cableXs = [-W / 2 - 0.45, W / 2 + 0.45]
  const cableTop = total + 1.6
  cableXs.forEach((x) => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, -1.2, -0.3), new THREE.Vector3(x, cableTop, -0.3)])
    root.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: STEEL, transparent: true, opacity: 0.25 })))
  })
  const P = isMobile ? 24 : 40
  const packetPos = new Float32Array(P * 3)
  const packetMeta = Array.from({ length: P }, (_, i) => ({
    x: cableXs[i % 2],
    y: Math.random() * (cableTop + 1.2) - 1.2,
    speed: 0.6 + Math.random() * 1.4,
    dir: i % 2 === 0 ? 1 : -1,
  }))
  const packetGeo = new THREE.BufferGeometry()
  packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPos, 3))
  packetGeo.setAttribute('aRandom', randomAttr(P))
  const packetMat = pointsMaterial({ color: STEEL, size: 9, opacity: 1, twinkle: 0.2 })
  root.add(new THREE.Points(packetGeo, packetMat))

  // Floor grid + glow
  const grid = new THREE.GridHelper(14, 28, STEEL, '#1a2430')
  ;(grid.material as THREE.Material).transparent = true
  ;(grid.material as THREE.Material).opacity = 0.35
  grid.position.y = -total / 2 - 0.45
  scene.add(grid)
  const floorGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture(STEEL), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  floorGlow.scale.set(6, 6, 1)
  floorGlow.position.set(0, -total / 2 - 0.4, 0)
  scene.add(floorGlow)

  // Ambient dust
  const dN = 260
  const dust = new Float32Array(dN * 3)
  for (let i = 0; i < dN; i++) dust.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 10], i * 3)
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3))
  dustGeo.setAttribute('aRandom', randomAttr(dN))
  const dustMat = pointsMaterial({ color: '#cfe3f0', size: 1.6, opacity: 0.35 })
  scene.add(new THREE.Points(dustGeo, dustMat))

  return {
    update: ({ time, delta, pointer, scroll }) => {
      packetMat.uniforms.uTime.value = time
      dustMat.uniforms.uTime.value = time
      const intro = Math.min(time / 1.6, 1)

      root.rotation.y = Math.sin(time * 0.18) * 0.45 - 0.35 + pointer.x * 0.35
      root.rotation.x = pointer.y * -0.08
      root.position.y = -total / 2 + 0.2 + Math.sin(time * 0.8) * 0.06 - scroll * 0.6

      // Units slide into place on load
      units.forEach((unit, i) => {
        const t = THREE.MathUtils.clamp(intro * 1.6 - i * 0.08, 0, 1)
        const e = 1 - Math.pow(1 - t, 3)
        unit.position.x = (1 - e) * (i % 2 ? 4 : -4)
        unit.scale.setScalar(Math.max(e, 0.001))
      })

      leds.forEach((l) => {
        const on = Math.sin(time * l.speed + l.phase) > 0.2
        l.mat.emissiveIntensity = on ? 2.4 : 0.15
      })

      for (let i = 0; i < P; i++) {
        const m = packetMeta[i]
        m.y += m.dir * m.speed * delta
        if (m.y > cableTop) m.y = -1.2
        if (m.y < -1.2) m.y = cableTop
        packetPos.set([m.x, m.y, -0.3], i * 3)
      }
      packetGeo.attributes.position.needsUpdate = true
      rim.intensity = 16 + Math.sin(time * 1.3) * 4
    },
  }
}
