// Camera offsets are percentages of the unscaled Moon's diameter.
// Each chapter has a landscape and a portrait composition.
const framing = {
  overview: [[-50, -50, 1], [-50, -50, 1]],
  surface: [[-26, -45, 1.75], [-40, -57, 1.52]],
  phases: [[-40, -50, .87], [-58, -50, .89]],
  landings: [[-31, -49, 1.48], [-57, -50, 1.13]],
}

const rad = Math.PI / 180
const turn = 2 * Math.PI
const shortest = a => a - turn * Math.floor(a / turn + .5)
const mix = (a, b, t) => a + (b - a) * t
const angled = (a, b, t) => a + shortest(b - a) * t

export function ease(t) {
  return t * t * (3 - 2 * t)
}

export function cameraFor(view, portrait) {
  const [x, y, zoom] = framing[view.chapter][Number(portrait)]
  const [lon, lat, phase, tilt] = view.pose
  return {
    x, y, zoom, lon: lon * rad, lat: lat * rad,
    phase: phase * rad, tilt: tilt * rad,
    orbit: Number(view.chapter === 'overview'),
    shade: Number(view.chapter === 'surface' || view.chapter === 'landings'),
  }
}

export function interpolate(a, b, t) {
  return {
    x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), zoom: mix(a.zoom, b.zoom, t),
    lon: angled(a.lon, b.lon, t), lat: mix(a.lat, b.lat, t),
    phase: angled(a.phase, b.phase, t), tilt: mix(a.tilt, b.tilt, t),
    orbit: mix(a.orbit, b.orbit, t), shade: mix(a.shade, b.shade, t),
  }
}

// Always sample the same path in both directions. The intermediate latitude
// lets the light sweep across the craters instead of just sliding sideways.
export function sampleCamera(views, position, portrait) {
  const index = Math.min(Math.floor(position), views.length - 2)
  const a = cameraFor(views[index], portrait)
  const b = cameraFor(views[index + 1], portrait)
  const t = position - index
  // Keep the spin continuous through the first close-up and ease into
  // the full-disk view before reversing the direction of the zoom.
  const u = index === 0 ? mix(t, ease(t), .68)
    : index === 1 ? ease(t) + .32 * t * (1 - t) ** 2
    : ease(t)
  const pose = interpolate(a, b, u)
  const arc = Math.sin(Math.PI * u)
  pose.lat += rad * [12, -16, 10][index] * arc
  if (index === 0) {
    pose.orbit = 1 - ease(Math.min(1, t / .62))
    pose.zoom += .09 * arc
  }
  if (index === 1) {
    // Pass close to the surface before pulling back to reveal the lit disk.
    pose.zoom += .33 * arc
  }
  if (index === 2) {
    pose.lon -= 18 * rad * arc
  }
  return pose
}
