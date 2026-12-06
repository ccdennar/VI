import * as THREE from 'three'

import { glowTexture, pointsMaterial, randomAttr, type SceneBuilder } from '../runtime'

const GOLD = '#e4cb92'
const GOLD_DEEP = '#c8a35b'
const STEEL = '#7fb0cf'
const VIOLET = '#b6a2ff'

/**
 * "Imperial Core" — the brand scene for the home page.
 * A faceted gold core inside a particle sphere and a constellation network,
 * orbited by two rings representing the two departments.
 */
export const buildCore: SceneBuilder = ({ scene, camera, isMobile }) => {
  camera.position.set(0, 0, isMobile ? 9.5 : 8.6)
  const root = new THREE.Group()
  scene.add(root)

  // ── Core: fresnel-lit faceted solid + gold wireframe ─────────────────────
  const coreMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uRim: { value: new THREE.Color(GOLD) } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uRim; uniform float uTime;
      varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.4);
        float pulse = 0.85 + 0.15 * sin(uTime * 1.6);
        vec3 base = vec3(0.035, 0.045, 0.06);
        vec3 col = base + uRim * f * 1.35 * pulse;
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
  // Non-indexed geometry + recomputed normals = crisp faceted (flat) shading.
  const coreGeo = new THREE.IcosahedronGeometry(0.95, 1).toNonIndexed()
  coreGeo.computeVertexNormals()
  const core = new THREE.Mesh(coreGeo, coreMat)
  root.add(core)

  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.25, 1)),
    new THREE.LineBasicMaterial({ color: GOLD_DEEP, transparent: true, opacity: 0.55 }),
  )
  root.add(wire)

  const outerWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(1.62, 0)),
    new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.16 }),
  )
  root.add(outerWire)

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(GOLD_DEEP),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  halo.scale.setScalar(5.2)
  root.add(halo)

  // ── Particle sphere (fibonacci distribution) ─────────────────────────────
  const N = isMobile ? 1100 : 2200
  const sphere = new Float32Array(N * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = golden * i
    const R = 2.45 + (Math.random() - 0.5) * 0.18
    sphere.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3)
  }
  const sphereGeo = new THREE.BufferGeometry()
  sphereGeo.setAttribute('position', new THREE.BufferAttribute(sphere, 3))
  sphereGeo.setAttribute('aRandom', randomAttr(N))
  const sphereMat = pointsMaterial({ color: GOLD, size: 2.4, opacity: 0.75 })
  const sphereDots = new THREE.Points(sphereGeo, sphereMat)
  root.add(sphereDots)

  // ── Constellation network ───────────────────────────────────────────────
  const nodes: THREE.Vector3[] = []
  for (let i = 0; i < (isMobile ? 70 : 120); i++) {
    nodes.push(new THREE.Vector3().randomDirection().multiplyScalar(3 + Math.random() * 0.5))
  }
  const seg: number[] = []
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++)
      if (nodes[i].distanceTo(nodes[j]) < 1.05) seg.push(...nodes[i].toArray(), ...nodes[j].toArray())
  const netGeo = new THREE.BufferGeometry()
  netGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3))
  const net = new THREE.LineSegments(
    netGeo,
    new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.1 }),
  )
  root.add(net)
  const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes)
  nodeGeo.setAttribute('aRandom', randomAttr(nodes.length))
  const nodeMat = pointsMaterial({ color: GOLD, size: 6, opacity: 0.9, twinkle: 0.9 })
  root.add(new THREE.Points(nodeGeo, nodeMat))

  // ── Department rings ─────────────────────────────────────────────────────
  const makeRing = (radius: number, color: string, tiltX: number, tiltZ: number) => {
    const group = new THREE.Group()
    group.rotation.set(tiltX, 0, tiltZ)
    const count = isMobile ? 220 : 420
    const pts = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      const jitter = (Math.random() - 0.5) * 0.06
      pts.set([Math.cos(a) * (radius + jitter), (Math.random() - 0.5) * 0.04, Math.sin(a) * (radius + jitter)], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3))
    g.setAttribute('aRandom', randomAttr(count))
    const mat = pointsMaterial({ color, size: 2.2, opacity: 0.85, twinkle: 0.4 })
    group.add(new THREE.Points(g, mat))

    const line = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.004, 6, 200),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35 }),
    )
    line.rotation.x = Math.PI / 2
    group.add(line)

    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), new THREE.MeshBasicMaterial({ color }))
    const satGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTexture(color), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    )
    satGlow.scale.setScalar(0.7)
    sat.add(satGlow)
    group.add(sat)
    root.add(group)
    return { group, sat, mat, radius }
  }
  const ringA = makeRing(1.95, STEEL, 1.15, 0.35)
  const ringB = makeRing(2.15, VIOLET, 1.9, -0.55)

  // Distant dust
  const dustN = isMobile ? 300 : 700
  const dust = new Float32Array(dustN * 3)
  for (let i = 0; i < dustN; i++) dust.set(new THREE.Vector3().randomDirection().multiplyScalar(5 + Math.random() * 7).toArray(), i * 3)
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3))
  dustGeo.setAttribute('aRandom', randomAttr(dustN))
  const dustMat = pointsMaterial({ color: '#ece7dc', size: 1.4, opacity: 0.4, twinkle: 0.8 })
  scene.add(new THREE.Points(dustGeo, dustMat))

  const shaders = [coreMat, sphereMat, nodeMat, ringA.mat, ringB.mat, dustMat]

  // Intro: scale up from nothing
  root.scale.setScalar(0.001)

  return {
    update: ({ time, delta, pointer, scroll }) => {
      shaders.forEach((m) => (m.uniforms.uTime.value = time))
      const intro = Math.min(time / 1.8, 1)
      const ease = 1 - Math.pow(1 - intro, 4)
      root.scale.setScalar(Math.max(ease, 0.001) * (1 - scroll * 0.15))

      root.rotation.y += delta * 0.07
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, pointer.y * 0.25 + scroll * 0.4, 0.06)
      root.position.y = scroll * 0.9
      core.rotation.x += delta * 0.25
      core.rotation.y -= delta * 0.35
      wire.rotation.y += delta * 0.18
      wire.rotation.z -= delta * 0.08
      outerWire.rotation.x -= delta * 0.05
      outerWire.rotation.y += delta * 0.04

      const a = time * 0.45
      ringA.sat.position.set(Math.cos(a) * ringA.radius, 0, Math.sin(a) * ringA.radius)
      ringB.sat.position.set(Math.cos(-a * 0.8) * ringB.radius, 0, Math.sin(-a * 0.8) * ringB.radius)
      ringA.group.rotation.y += delta * 0.12
      ringB.group.rotation.y -= delta * 0.09

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.6, 0.05)
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.35, 0.05)
      camera.lookAt(0, 0, 0)
    },
  }
}
