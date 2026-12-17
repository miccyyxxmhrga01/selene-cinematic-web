import { createMoon } from './moon.js'
import { drawSky } from './sky.js'
import { cameraFor, ease, interpolate, sampleCamera } from './camera.js'

export function createAtlas(stage, reduced, views, initial) {
  const world = stage.querySelector('.world')
  const globe = stage.querySelector('.globe')
  const canvas = globe.querySelector('canvas')
  const pin = globe.querySelector('.pin')
  const hint = stage.querySelector('.hint')
  const shade = stage.querySelector('.vignette')
  const rings = [...world.querySelectorAll('.orbit, .glint, .aura')]
  const portrait = matchMedia('(max-aspect-ratio: 11/10)')
  let position = initial
  let pose = sampleCamera(views, position, portrait.matches)
  let draw, frame, drag, offset
  let diameter = globe.clientWidth
  let pinAlpha = 0

  function render() {
    const { x, y, zoom, orbit } = pose
    world.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${zoom})`
    for (const layer of rings) layer.style.opacity = layer.classList.contains('behind') ? .46 * orbit : orbit
    shade.style.setProperty('--shade', Math.min(1, pose.shade * 2.4))
    if (pinAlpha) projectSite()
    draw?.(pose)
  }

  function resize() {
    drawSky(stage.querySelector('#sky'))
    diameter = globe.clientWidth
    canvas.width = canvas.height = Math.min(1830, Math.ceil(diameter * Math.max(1.65, devicePixelRatio)))
    render()
  }

  function setLabel(index) {
    const item = views[index]
    hint.hidden = !!item.place
    globe.setAttribute('aria-label', item.place ? 'Landing site at ' + item.place : item.title + ' view of the Moon')
    if (item.place) pin.querySelector('span').textContent = item.place
  }

  // Invert the shader's rotation so the marker stays on the same crater
  // throughout the approach, including when the user pauses or reverses.
  function projectSite() {
    const site = cameraFor(views.at(-1), portrait.matches)
    const longitude = site.lon - pose.lon
    const x = Math.sin(longitude) * Math.cos(site.lat)
    const z = Math.cos(longitude) * Math.cos(site.lat)
    const y = Math.cos(pose.lat) * Math.sin(site.lat) - Math.sin(pose.lat) * z
    pin.style.transform = `translate(-50%, -50%) translate3d(${x * diameter / 2}px, ${-y * diameter / 2}px, 0) scale(${1 / pose.zoom})`
  }

  function markSite(alpha) {
    pinAlpha = alpha
    pin.hidden = !alpha
    pin.style.opacity = alpha
  }

  // Retain the visible orientation when a scroll interrupts a drag or a
  // navigation animation. Blend it back into the path over the next 1/3 chapter.
  function preservePose() {
    offset = { pose: { ...pose }, position }
  }

  function scrub(next) {
    if (frame != null || drag) {
      cancelAnimationFrame(frame)
      drag = frame = null
      preservePose()
    }
    position = next
    pose = sampleCamera(views, position, portrait.matches)
    if (offset) {
      const t = Math.min(1, Math.abs(position - offset.position) / .34)
      if (t === 1) offset = null
      else pose = interpolate(offset.pose, pose, ease(t))
    }
    const approach = position - (views.length - 2)
    markSite(ease(Math.min(1, Math.max(0, (approach - .50) / .12))))
    render()
  }

  function change(index, duration) {
    cancelAnimationFrame(frame)
    drag = offset = null
    position = index
    const target = cameraFor(views[index], portrait.matches)
    const start = pose
    const startTime = performance.now()
    markSite(0)
    setLabel(index)

    function animate(now) {
      const t = reduced.matches || !duration ? 1 : Math.max(0, Math.min(1, (now - startTime) / duration))
      pose = interpolate(start, target, ease(t))
      if (views[index].place) markSite(ease(Math.max(0, (t - .62) / .38)))
      render()
      frame = t < 1 ? requestAnimationFrame(animate) : null
    }
    animate(startTime)
  }

  globe.addEventListener('pointerdown', e => {
    if (!draw || !e.isPrimary || e.button !== 0) return
    globe.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, speed: 2.5 / globe.getBoundingClientRect().width, ...pose }
  })
  globe.addEventListener('pointermove', e => {
    if (!drag || !globe.hasPointerCapture(e.pointerId)) return
    const x = e.clientX - drag.x
    const y = e.clientY - drag.y
    if (e.pointerType === 'touch' && Math.abs(y) > Math.abs(x)) return
    pose.lon = drag.lon - x * drag.speed
    pose.lat = Math.max(-1.44, Math.min(1.44, drag.lat + y * drag.speed))
    preservePose()
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => { frame = null; render() })
  })
  globe.addEventListener('lostpointercapture', () => { drag = null })

  async function init() {
    try {
      draw = await createMoon(canvas)
      stage.classList.add('ready')
      render()
    } catch (error) {
      console.warn('Lunar maps could not load.', error)
    }
  }

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault()
    draw = null
    stage.classList.remove('ready')
  })
  canvas.addEventListener('webglcontextrestored', init)
  portrait.addEventListener('change', () => scrub(position))
  new ResizeObserver(resize).observe(stage)
  resize()
  init()
  return { change, scrub, setLabel }
}
