import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function TitleFlight({ startedAt, beats }: { startedAt: number; beats: number[] }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = host.current
    if (!element) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, powerPreference: 'low-power' })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35))
    element.append(renderer.domElement)
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2('#171012', 0.019)
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 140)
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(540 * 6)
    for (let i = 0; i < positions.length; i += 6) {
      const side = i % 12 === 0 ? -1 : 1
      const z = -Math.random() * 100
      const sweep = Math.sin(z * 0.11) * 1.8
      positions[i] = positions[i + 3] = side * (3.2 + Math.random() * 17 + sweep)
      positions[i + 1] = positions[i + 4] = (Math.random() - 0.5) * 18
      positions[i + 2] = z
      positions[i + 5] = z - 0.15 - Math.random() * 1.75
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.LineBasicMaterial({
      color: '#ffb787',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
    })
    const tunnel = new THREE.LineSegments(geometry, material)
    scene.add(tunnel)

    const apertureShape = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-7.5, 2.7, 0),
      new THREE.Vector3(5.7, 2.7, 0),
      new THREE.Vector3(7.5, 0.9, 0),
      new THREE.Vector3(7.5, -2.7, 0),
      new THREE.Vector3(-5.7, -2.7, 0),
      new THREE.Vector3(-7.5, -0.9, 0),
    ])
    const apertureMaterial = new THREE.LineBasicMaterial({
      color: '#ffccae',
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
    })
    const aperture = new THREE.Group()
    for (let index = 0; index < 12; index++) {
      const plane = new THREE.LineLoop(apertureShape, apertureMaterial)
      plane.position.z = -index * 8
      plane.rotation.z = index * 0.105
      aperture.add(plane)
    }
    scene.add(aperture)
    const resize = () => {
      camera.aspect = element.clientWidth / Math.max(1, element.clientHeight)
      camera.updateProjectionMatrix()
      renderer.setSize(element.clientWidth, element.clientHeight)
    }
    resize()
    window.addEventListener('resize', resize)
    renderer.setAnimationLoop(() => {
      const elapsed = Math.max(0, (performance.now() - startedAt) / 1000)
      const pulse = Math.max(...beats.map((beat) => Math.exp(-((elapsed - beat) ** 2) * 38)))
      camera.position.set(
        Math.sin(elapsed * 1.6) * 0.45,
        Math.sin(elapsed * 2.1) * 0.21,
        12 - elapsed * 19,
      )
      camera.rotation.z = Math.sin(elapsed * 2.3) * 0.1
      tunnel.rotation.z = elapsed * 0.22
      aperture.rotation.z = -elapsed * 0.24
      material.opacity = 0.27 + pulse * 0.25
      apertureMaterial.opacity = 0.1 + pulse * 0.23
      renderer.render(scene, camera)
    })
    return () => {
      window.removeEventListener('resize', resize)
      renderer.setAnimationLoop(null)
      geometry.dispose()
      material.dispose()
      apertureShape.dispose()
      apertureMaterial.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [startedAt, beats])

  return <div ref={host} className="opening-flight" aria-hidden="true" />
}
