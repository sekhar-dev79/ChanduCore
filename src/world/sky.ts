/** A single distant landscape layer. The camera moves it more slowly than the platform. */
export function panorama() {
  const sky = document.createElement('canvas')
  sky.width = 2400
  sky.height = 1350
  sky.className = 'cw-sky'
  const ctx = sky.getContext('2d')!
  let seed = 739
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const air = ctx.createLinearGradient(0, 0, 0, 1350)
  ;['#070e22', '#172a50', '#556b96', '#ea9780', '#283753', '#101932', '#070d1b'].forEach(
    (color, i) => air.addColorStop([0, 0.16, 0.31, 0.426, 0.52, 0.7, 1][i], color),
  )
  ctx.fillStyle = air
  ctx.fillRect(0, 0, 2400, 1350)
  for (let i = 0; i < 770; i++) {
    ctx.globalAlpha = random() * 0.78
    ctx.fillStyle = '#cae9ff'
    const size = random() * 2.3
    ctx.fillRect(random() * 2400, random() * 433, size, size)
  }
  ctx.globalAlpha = 1
  const light = ctx.createRadialGradient(1940, 388, 24, 1940, 388, 570)
  light.addColorStop(0, '#ffd298')
  light.addColorStop(0.22, '#ff9a6377')
  light.addColorStop(1, '#f8806500')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 2400, 1350)
  ctx.fillStyle = '#fff1cf'
  ctx.beginPath()
  ctx.arc(1940, 388, 55, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < 100; i++) {
    ctx.fillStyle = 'rgba(255,196,158,' + random() * 0.19 + ')'
    ctx.fillRect(random() * 2400, 310 + random() * 235, random() * 270, random() * 3)
  }
  const colors = ['#696081', '#4c5276', '#354465', '#233353', '#162641', '#101d34', '#0b1529']
  colors.forEach((color, layer) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, 1350)
    for (let x = 0; x <= 2410; x += 5) {
      const ridge =
        Math.sin(x * 0.008 + layer * 7) * 48 +
        Math.cos(x * 0.017 - layer) * 18 +
        Math.sin(x * 0.023 + layer * 3) * 12
      ctx.lineTo(x, 490 + layer * 68 + ridge + random() * 9)
    }
    ctx.lineTo(2410, 1350)
    ctx.fill()
    if (layer === 3 || layer === 5) {
      for (let i = 0; i < 200; i++) {
        const x = random() * 2400
        const base = 555 + layer * 68
        const h = random() ** 3 * 165 + 16
        const w = 10 + random() * 40
        ctx.fillStyle = color
        ctx.fillRect(x, base - h, w, h + 100)
        if (h > 135) {
          ctx.fillRect(x + w * 0.5, base - h - 26, 2, 27)
          ctx.fillStyle = '#ff8d77'
          ctx.fillRect(x + w * 0.5, base - h - 28, 2, 3)
        }
        for (let y = base - h + 8; y < base; y += 9)
          for (let j = 4; j < w - 3; j += 7) {
            if (random() > 0.22) continue
            ctx.fillStyle = random() > 0.45 ? '#ffbe858a' : '#89deff65'
            ctx.fillRect(x + j, y, 3, 2)
          }
      }
    }
  })
  return sky
}
