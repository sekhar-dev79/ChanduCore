import { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import CoreStage from '../scenes/CoreStage'
import { useExperience } from './controller'
// Moving one host retains the WebGL context, geometry and environment map between chapters.
export default function SharedSculpture() {
  const chapter = useExperience((s) => s.chapter),
    minimal = useExperience((s) => s.minimal)
  const [mount] = useState(() => {
    const el = document.createElement('div')
    el.className = 'assembly-mount'
    return el
  })
  useLayoutEffect(() => {
    const target = document.querySelector('[data-dock="' + chapter + '"]')
    target?.append(mount)
    return () => mount.remove()
  }, [chapter, mount])
  return createPortal(<CoreStage chapter={chapter} staticOnly={minimal} />, mount)
}
