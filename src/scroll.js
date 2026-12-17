// Leave wheel, trackpad and touch momentum to the browser. One viewport of
// scroll advances the camera one chapter, regardless of screen resolution.
export function createScroll({ length, initial, reduced, onFrame }) {
  const last = length - 1
  let step, frame, previousTime
  let target = initial
  let position = initial
  let lead = initial

  history.scrollRestoration = 'manual'
  document.body.style.height = `calc(100dvh + ${last * 100}svh)`

  function place(next) {
    cancelAnimationFrame(frame)
    frame = null
    position = lead = target = next
    window.scrollTo(0, Math.round(next * step))
  }

  function measure() {
    const span = document.documentElement.scrollHeight - window.innerHeight
    const newStep = Math.max(1, span / last)
    if (newStep === step) return
    step = newStep
    window.scrollTo(0, Math.round(target * step))
  }

  function animate(now) {
    const dt = Math.min(64, Math.max(0, now - previousTime))
    previousTime = now
    // Two low-pass stages soften a mouse-wheel tick without locking the
    // direction or imposing a minimum travel distance on a touchpad.
    const gain = 1 - Math.exp(-dt / 83)
    lead += (target - lead) * gain
    position += (lead - position) * gain
    const done = Math.max(Math.abs(position - target), Math.abs(lead - target)) < .00025
    if (done) position = lead = target
    onFrame(position, done)
    frame = done ? null : requestAnimationFrame(animate)
  }

  function read() {
    const next = Math.min(last, Math.max(0, window.scrollY / step))
    if (Math.abs(next - target) < .55 / step) return
    target = next
    if (reduced.matches) {
      position = lead = target
      onFrame(Math.round(position), true)
    } else if (frame == null) {
      previousTime = performance.now()
      frame = requestAnimationFrame(animate)
    }
  }

  measure()
  window.addEventListener('scroll', read, { passive: true })
  window.addEventListener('resize', measure)
  reduced.addEventListener('change', () => {
    place(Math.round(target))
    onFrame(target, true)
  })
  return place
}
