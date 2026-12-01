import { create } from 'zustand'
export type Chapter = 'hero' | 'skills' | 'projects' | 'products' | 'contact'
type State = {
  chapter: Chapter
  smooth: boolean
  cursor: boolean
  minimal: boolean
  setChapter: (c: Chapter) => void
  toggle: (key: 'smooth' | 'cursor' | 'minimal') => void
}
function pref(key: string, fallback: boolean) {
  try {
    const value = localStorage.getItem('cc2-' + key)
    return value === null ? fallback : value === 'true'
  } catch {
    return fallback
  }
}
export const useExperience = create<State>((set, get) => ({
  chapter: 'hero',
  smooth: pref('smooth', false),
  cursor: pref('cursor', false),
  minimal: pref('minimal', false),
  setChapter: (chapter) => {
    if (get().chapter !== chapter) set({ chapter })
  },
  toggle: (key) => {
    const value = !get()[key]
    try {
      localStorage.setItem('cc2-' + key, String(value))
    } catch {
      /* Optional storage. */
    }
    set({ [key]: value })
  },
}))
