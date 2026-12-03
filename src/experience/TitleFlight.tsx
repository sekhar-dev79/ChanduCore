import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function TitleFlight() {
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
    const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 110)
    camera.position.z = 8
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(380 * 6)
    for (let i = 0; i < positions.length; i += 6) {
      const angle = Math.random() * Math.PI * 2
      const radius = 3.5 + Math.random() * 19
      const z = -Math.random() * 88
      positions[i] = positions[i + 3] = Math.cos(angle) * radius
      positions[i + 1] = positions[i + 4] = Math.sin(angle) * radius
      positions[i + 2] = z
      positions[i + 5] = z - 0.15 - Math.random() * 1.75
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.LineBasicMaterial({
      color: '#b4d6ff',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
    })
    const tunnel = new THREE.LineSegments(geometry, material)
    scene.add(tunnel)
    const resize = () => {
      camera.aspect = element.clientWidth / Math.max(1, element.clientHeight)
      camera.updateProjectionMatrix()
      renderer.setSize(element.clientWidth, element.clientHeight)
    }
    resize()
    window.addEventListener('resize', resize)
    const start = performance.now()
    renderer.setAnimationLoop(() => {
      const elapsed = (performance.now() - start) / 1000
      camera.position.z = 8 - elapsed * 27
      tunnel.rotation.z = elapsed * 0.2
      material.opacity = 0.38 + Math.sin(elapsed * 2.5) * 0.14
      renderer.render(scene, camera)
    })
    return () => {
      window.removeEventListener('resize', resize)
      renderer.setAnimationLoop(null)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} className="opening-flight" aria-hidden="true" />
}
