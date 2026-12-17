// Draw the fixed star field once per viewport size.
export function drawSky(canvas) {
  const scale = Math.min(devicePixelRatio, 2)
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  let seed = 946
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < w * h / 1150; i++) {
    const x = random() * w
    const y = random() * h
    const size = .28 + Math.pow(random(), 7) * .96
    ctx.globalAlpha = (.25 + random() * .66) * (x < .43 * w && y > .22 * h && y < .8 * h ? .35 : 1)
    ctx.fillStyle = i % 4 === 0 ? '#ecd2a5' : '#fffefa'
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
    if (size > 1.13) {
      const shine = ctx.createRadialGradient(x, y, 0, x, y, 5)
      shine.addColorStop(0, '#ffedbb72')
      shine.addColorStop(1, '#ffedbb00')
      ctx.fillStyle = shine
      ctx.fillRect(x - 5, y - 5, 10, 10)
    }
  }
}
