import * as THREE from 'three'

import { glowTexture, pointsMaterial, randomAttr, type SceneBuilder } from '../runtime'

const VIOLET = '#b6a2ff'
const GOLD = '#e4cb92'
const WHITE = '#f3efff'

/**
 * AI scene: a volumetric neural network. Signals pulse from input to output
 * along weighted edges, with nodes flaring as they fire.
 */
export const buildNeural: SceneBuilder = ({ scene, camera, isMobile }) => {
  camera.position.set(0, 0.4, isMobile ? 11 : 9.4)
  const root = new THREE.Group()
  scene.add(root)

  const layerSizes = [6, 10, 12, 10, 5]
  const spacing = 1.45
  const layers: THREE.Vector3[][] = layerSizes.map((n, li) => {
    const x = (li - (layerSizes.length - 1) / 2) * spacing
    const radius = 0.55 + n * 0.11
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + li * 0.4
      return new THREE.Vector3(x, Math.sin(a) * radius, Math.cos(a) * radius * 0.85)
    })
  })
  const allNodes = layers.flat()

  // Edges between adjacent layers
  type Edge = { a: THREE.Vector3; b: THREE.Vector3; layer: number; to: number }
  const edges: Edge[] = []
  const seg: number[] = []
  layers.forEach((layer, li) => {
    if (li === layers.length - 1) return
    layer.forEach((a) =>
      layers[li + 1].forEach((b, bi) => {
        edges.push({ a, b, layer: li, to: bi })
        seg.push(...a.toArray(), ...b.toArray())
      }),
    )
  })
  const edgeGeo = new THREE.BufferGeometry()
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3))
  root.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.13 })))

  // Nodes (instanced spheres) + halos
  const nodeMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.055, 20, 20),
    new THREE.MeshBasicMaterial({ color: VIOLET }),
    allNodes.length,
  )
  const m4 = new THREE.Matrix4()
  allNodes.forEach((p, i) => nodeMesh.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)))
  nodeMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(allNodes.length * 3), 3)
  root.add(nodeMesh)
  const heat = new Float32Array(allNodes.length) // firing intensity per node
  const nodeIndex = new Map(allNodes.map((p, i) => [p, i]))

  const haloGeo = new THREE.BufferGeometry().setFromPoints(allNodes)
  haloGeo.setAttribute('aRandom', randomAttr(allNodes.length))
  const haloMat = pointsMaterial({ color: VIOLET, size: 13, opacity: 0.28, twinkle: 0.5 })
  root.add(new THREE.Points(haloGeo, haloMat))

  // Output "answer" glow
  const outGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture(GOLD), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  outGlow.position.set(layers[layers.length - 1][0].x + 0.2, 0, 0)
  outGlow.scale.setScalar(3)
  root.add(outGlow)

  // Pulses travelling along edges
  const PULSES = isMobile ? 40 : 80
  type Pulse = { edge: Edge; t: number; speed: number }
  const pickEdge = (layer: number, fromNode?: THREE.Vector3) => {
    const pool = edges.filter((e) => e.layer === layer && (!fromNode || e.a === fromNode))
    return pool[Math.floor(Math.random() * pool.length)]
  }
  const pulses: Pulse[] = Array.from({ length: PULSES }, () => ({
    edge: pickEdge(Math.floor(Math.random() * (layers.length - 1))),
    t: Math.random(),
    speed: 0.5 + Math.random() * 0.8,
  }))
  const pulsePos = new Float32Array(PULSES * 3)
  const pulseGeo = new THREE.BufferGeometry()
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3))
  pulseGeo.setAttribute('aRandom', randomAttr(PULSES))
  const pulseMat = pointsMaterial({ color: WHITE, size: 8, opacity: 1, twinkle: 0.1 })
  root.add(new THREE.Points(pulseGeo, pulseMat))

  // Background particles
  const dN = isMobile ? 300 : 600
  const dust = new Float32Array(dN * 3)
  for (let i = 0; i < dN; i++) dust.set(new THREE.Vector3().randomDirection().multiplyScalar(4 + Math.random() * 6).toArray(), i * 3)
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3))
  dustGeo.setAttribute('aRandom', randomAttr(dN))
  const dustMat = pointsMaterial({ color: VIOLET, size: 1.6, opacity: 0.45 })
  scene.add(new THREE.Points(dustGeo, dustMat))

  const base = new THREE.Color(VIOLET).multiplyScalar(0.55)
  const hot = new THREE.Color(WHITE)
  const tmp = new THREE.Color()
  let outputHeat = 0

  root.scale.setScalar(0.001)

  return {
    update: ({ time, delta, pointer, scroll }) => {
      ;[haloMat, pulseMat, dustMat].forEach((m) => (m.uniforms.uTime.value = time))
      const intro = Math.min(time / 1.6, 1)
      root.scale.setScalar(Math.max(1 - Math.pow(1 - intro, 4), 0.001))

      root.rotation.y = Math.sin(time * 0.15) * 0.5 + pointer.x * 0.4
      root.rotation.x = pointer.y * -0.2 + 0.1
      root.position.y = -scroll * 0.7

      for (let i = 0; i < PULSES; i++) {
        const p = pulses[i]
        p.t += delta * p.speed
        if (p.t >= 1) {
          const idx = nodeIndex.get(p.edge.b)!
          heat[idx] = 1
          const next = p.edge.layer + 1
          if (next >= layers.length - 1) {
            outputHeat = 1
            p.edge = pickEdge(0)
          } else {
            p.edge = pickEdge(next, p.edge.b) ?? pickEdge(next)
          }
          p.t = 0
        }
        const pos = new THREE.Vector3().lerpVectors(p.edge.a, p.edge.b, p.t)
        pulsePos.set(pos.toArray(), i * 3)
      }
      pulseGeo.attributes.position.needsUpdate = true

      for (let i = 0; i < allNodes.length; i++) {
        heat[i] = Math.max(0, heat[i] - delta * 2.2)
        tmp.copy(base).lerp(hot, heat[i])
        nodeMesh.setColorAt(i, tmp)
      }
      nodeMesh.instanceColor!.needsUpdate = true

      outputHeat = Math.max(0, outputHeat - delta * 1.5)
      ;(outGlow.material as THREE.SpriteMaterial).opacity = 0.15 + outputHeat * 0.35

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.5, 0.05)
      camera.lookAt(0, 0, 0)
    },
  }
}
