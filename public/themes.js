;(() => {
  const names = ['obsidian', 'editorial', 'titanium', 'nebula', 'royal', 'matrix']
  try {
    if (sessionStorage.getItem('cc2-visit')) document.documentElement.classList.add('repeat')
    sessionStorage.setItem('cc2-visit', '1')
  } catch {}
  let selected = 'obsidian'
  try {
    selected = localStorage.getItem('cc2-theme') || selected
  } catch {}
  document.documentElement.dataset.theme =
    selected === 'system'
      ? matchMedia('(prefers-color-scheme: light)').matches
        ? 'editorial'
        : 'obsidian'
      : names.includes(selected)
        ? selected
        : 'obsidian'
})()
