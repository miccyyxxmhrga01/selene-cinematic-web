// Fallback for browsers with WebGL disabled. Project the same equirectangular
// maps with a lower sampling resolution while the camera is moving.
export function createCanvasMoon(canvas, maps) {
  const ctx = canvas.getContext('2d')
  const size = 2048
  const scratch = document.createElement('canvas')
  scratch.width = size
  scratch.height = size / 2
  const source = scratch.getContext('2d', { willReadFrequently: true })
  const [color, relief] = maps.map(img => {
    source.drawImage(img, 0, 0, size, size / 2)
    return source.getImageData(0, 0, size, size / 2).data
  })

  // Precompute the response for each possible brightness in the surface map.
  const reflectance = Array.from({ length: 256 }, (_, i) => 380 * (i / 255) ** 1.52)
  const clamp = value => Math.min(1, Math.max(0, value))
  let settle

  function project({ lon, lat, phase, tilt }, n) {
    if (canvas.width !== n) canvas.width = canvas.height = n
    const image = ctx.createImageData(n, n)
    const output = image.data
    const c = Math.cos(lat), s = Math.sin(lat)
    const sx = Math.sin(phase) * Math.cos(tilt)
    const sy = Math.sin(phase) * Math.sin(tilt)
    const sz = Math.cos(phase)
    const scale = size / (2 * Math.PI)

    for (let row = 0; row < n; row++) {
      const y = 1 - (2 * row + 1) / n
      for (let col = 0; col < n; col++) {
        const x = (2 * col + 1) / n - 1
        const depth = 1 - x * x - y * y
        if (depth <= 0) continue
        const z = Math.sqrt(depth)
        const localY = c * y + s * z, localZ = c * z - s * y
        const u = Math.floor(size / 2 + (Math.atan2(x, localZ) + lon) * scale) & (size - 1)
        const v = Math.min(size / 2 - 1, Math.floor(size / 4 - Math.asin(localY) * scale))
        const p = (v * size + u) * 4
        const east = (relief[p] - 128) * .0129
        const north = (relief[p + 1] - 128) * .0129
        const width = Math.sqrt(1 - localY * localY) || 1
        const nx = x + (east * localZ - north * x * localY) / width
        const ny = localY + north * width
        const nz = localZ - (east * x + north * localY * localZ) / width
        const normalZ = ny * s + nz * c
        const incident = x * sx + y * sy + z * sz
        const direct = Math.max(0, nx * sx + (ny * c - nz * s) * sy + normalZ * sz)
        const terminator = clamp((incident + .065) / .205)
        const lit = terminator * (.81 * direct / (direct + Math.max(.04, normalZ)) + .69 * direct)
        const value = reflectance[color[p + 1]] * (lit + .063 + .067 * clamp((incident + 1) / 1.2))
        const level = value < 163 ? value : 163 + 96 * (1 - Math.exp((163 - value) / 96))
        const index = 4 * (row * n + col)
        output[index] = level
        output[index + 1] = level * .96
        output[index + 2] = level * .89
        output[index + 3] = 255 * clamp(depth * n / 4)
      }
    }
    ctx.putImageData(image, 0, 0)
  }

  return pose => {
    clearTimeout(settle)
    project(pose, 340)
    settle = setTimeout(() => project(pose, Math.min(920, Math.ceil(canvas.clientWidth * 1.6))), 110)
  }
}
