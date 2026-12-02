import { create } from 'zustand'
type State = {
  smooth: boolean
  cursor: boolean
  minimal: boolean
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
  smooth: pref('smooth', false),
  cursor: pref('cursor', false),
  minimal: pref('minimal', false),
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
