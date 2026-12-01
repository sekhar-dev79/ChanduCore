export const themes = [
  { id: 'obsidian', name: 'Obsidian', colors: ['#101010', '#B7F769', '#C6CBC3'] },
  { id: 'editorial', name: 'Editorial', colors: ['#EEECE5', '#D83B22', '#191919'] },
  { id: 'titanium', name: 'Titanium', colors: ['#0B111C', '#38BDF8', '#A7C5D8'] },
  { id: 'nebula', name: 'Nebula', colors: ['#130B22', '#C084FC', '#D588B9'] },
  { id: 'royal', name: 'Royal', colors: ['#151310', '#D4AF37', '#F7F0DF'] },
  { id: 'matrix', name: 'Matrix', colors: ['#07100B', '#4ADE80', '#A3E635'] },
] as const
export type Theme = (typeof themes)[number]['id'] | 'system'
export function storedTheme(): Theme {
  try {
    const value = localStorage.getItem('cc2-theme')
    if (value === 'system' || themes.some((t) => t.id === value)) return value as Theme
  } catch {
    /* Storage can be disabled. */
  }
  return 'obsidian'
}
export function resolveTheme(theme: Theme, light: boolean) {
  return theme === 'system' ? (light ? 'editorial' : 'obsidian') : theme
}
