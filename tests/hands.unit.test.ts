import { describe, expect, it } from 'vitest'
import { handGeometry } from '../src/world/hands'

describe('Portrait hand geometry', () => {
  for (const grip of [false, true]) {
    it('keeps a closed skin between the ' + (grip ? 'gripping' : 'resting') + ' fingers', () => {
      const { surface, nails } = handGeometry(grip)
      expect(nails).toHaveLength(5)
      const coords = surface.getAttribute('position')
      expect(coords.array.every(Number.isFinite)).toBe(true)
      const triangles = surface.getIndex()!.array
      const edges = new Map<number, number>()
      // Each undirected edge must belong to two triangles. One means a
      // hole, and four indicates two adjacent fingertips sharing an edge.
      for (let i = 0; i < triangles.length; i += 3) {
        for (let j = 0; j < 3; j++) {
          const a = triangles[i + j],
            b = triangles[i + ((j + 1) % 3)]
          const key = Math.min(a, b) * coords.count + Math.max(a, b)
          edges.set(key, (edges.get(key) ?? 0) + 1)
        }
      }
      expect(edges.size).toBeGreaterThan(0)
      expect([...edges.values()].every((count) => count === 2)).toBe(true)
      for (const geometry of [...nails, surface]) geometry.dispose()
    })
  }
})
