import { chapters } from './chapters.js'
import { createAtlas } from './atlas.js'
import { createScroll } from './scroll.js'
import { ease } from './camera.js'
import { initSound } from './sound.js'

const stage = document.querySelector('.atlas')
const sections = [...document.querySelectorAll('section')]
const menu = document.querySelector('.menu')
const links = [...document.querySelectorAll('#chapters a')]
const screenButton = document.querySelector('.fullscreen')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const selected = { overview: 0, surface: 1, phases: 2, landings: 0 }
const wrap = (n, count) => (n + count) % count
const chapterIndex = hash => sections.findIndex(s => '#' + s.id === hash)
let current = Math.max(0, chapterIndex(location.hash))
const chapter = () => sections[current].id
const views = sections.map(({ id }) => ({ ...chapters[id][selected[id]], chapter: id }))
const atlas = createAtlas(stage, reduced, views, current)
const progress = document.querySelector('.track span')
const place = createScroll({ length: sections.length, initial: current, reduced, onFrame: scrollFrame })

if (location.hash && chapterIndex(location.hash) === -1) history.replaceState(null, '', '#overview')

function phaseIcon(i) {
  const side = i < 4 ? 1 : -1
  const rx = Math.abs(10 * Math.cos(i * Math.PI / 4))
  const curve = i > 2 && i < 6 ? 1 : 0
  const shape = i === 0 ? '' : `<path d="M12 2a10 10 0 0 ${side > 0 ? 1 : 0} 0 20A${rx} 10 0 0 ${side > 0 ? curve : 1 - curve} 12 2"/>`
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" fill="none"/>${shape}</svg>`
}

for (const group of document.querySelectorAll('.choices')) {
  const id = group.closest('section').id
  chapters[id].forEach((view, i) => {
    const button = document.createElement('button')
    button.setAttribute('aria-label', view.title)
    button.title = view.title
    if (id === 'phases') button.innerHTML = phaseIcon(i)
    else button.textContent = view.choice
    button.addEventListener('click', () => {
      selected[id] = i
      updateView(840)
    })
    group.append(button)
  })
}

function updateView(duration) {
  const scene = sections[current]
  const id = scene.id
  const view = { ...chapters[id][selected[id]], chapter: id }
  views[current] = view
  if (scene.id !== 'overview') {
    scene.querySelector('.caption').textContent = view.caption
    scene.querySelector('h2').textContent = view.title
    scene.querySelector('p').textContent = view.text
    scene.querySelectorAll('.choices button').forEach((button, index) =>
      button.setAttribute('aria-pressed', String(index === selected[scene.id])))
  }
  document.querySelector('.status').textContent = view.title
  if (duration != null) {
    scrubbing = false
    place(current)
    setProgress(current)
    resetText(scene)
    atlas.change(current, duration)
  } else {
    atlas.setLabel(current)
  }
}

function setProgress(position) {
  progress.style.transform = `scaleX(${(position + 1) / sections.length})`
}

function resetText(section) {
  section.getAnimations().forEach(effect => effect.cancel())
  section.classList.remove('leaving')
  section.style.opacity = ''
  section.style.transform = ''
}

function activate(next) {
  current = next
  stage.dataset.scene = chapter()
  sections.forEach((section, i) => {
    resetText(section)
    section.classList.toggle('active', current === i)
    section.inert = current !== i
    if (current === i) links[i].setAttribute('aria-current', 'page')
    else links[i].removeAttribute('aria-current')
  })
  document.querySelector('.current').textContent = String(current + 1).padStart(2, '0')
}

// The Moon, light, orbit, text and chapter meter share a scroll position.
// Restore full text contrast when the user rests between chapters.
let scrubbing = false
let textOrigin = 0
function scrollFrame(position, done) {
  const nearest = Math.round(position)
  if (!scrubbing) {
    textOrigin = position - current
    sections.forEach(resetText)
  }
  if (nearest !== current) {
    textOrigin = 0
    activate(nearest)
    history.replaceState(null, '', '#' + chapter())
    updateView()
  }
  scrubbing = !done
  atlas.scrub(position)
  setProgress(position)
  const scene = sections[current]
  const distance = position - current
  const origin = Math.min(.48, Math.max(.13, Math.sign(distance) * textOrigin))
  const fade = ease(Math.max(0, Math.abs(distance) - origin) / (.5 - origin))
  scene.style.opacity = 1 - fade
  scene.style.transform = fade ? `translateY(${-distance * fade * 29}%)` : ''
  if (done && fade > 0) {
    const start = { opacity: scene.style.opacity, transform: scene.style.transform }
    resetText(scene)
    scene.animate([start, { opacity: 1, transform: 'none' }], { duration: 330, easing: 'ease-out' })
  }
}

function showChapter(next, save = true, first = false) {
  setMenu(false)
  if (next < 0 || next >= sections.length) return
  const direction = Math.sign(next - current)
  const previous = sections[current]
  activate(next)
  if (save && location.hash !== '#' + chapter()) history.pushState(null, '', '#' + chapter())
  updateView(first ? 0 : 1260)
  if (first || !direction || reduced.matches) return

  previous.classList.add('leaving')
  const exit = previous.animate([
    { opacity: 1, transform: 'translateY(0)' },
    { opacity: 0, transform: `translateY(${direction * -10}%)` }
  ], { duration: 340, easing: 'ease-in', fill: 'forwards' })
  exit.onfinish = () => previous.classList.remove('leaving')
  sections[current].animate([
    { opacity: 0, transform: `translateY(${direction * 11}%)` },
    { opacity: 1, transform: 'translateY(0)' }
  ], { delay: 450, duration: 780, easing: 'cubic-bezier(.18,.66,.22,1)', fill: 'backwards' })
}

function setMenu(open) {
  stage.classList.toggle('menu-open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close chapters' : 'Open chapters')
  for (const el of document.querySelectorAll('.pages, footer, .world')) el.inert = open
}
menu.addEventListener('click', () => setMenu(!stage.classList.contains('menu-open')))
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false))
stage.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  showChapter(chapterIndex(link.hash))
})
document.querySelectorAll('[data-step]').forEach(button =>
  button.addEventListener('click', () => showChapter(wrap(current + Number(button.dataset.step), sections.length))))
window.addEventListener('hashchange', () => showChapter(Math.max(0, chapterIndex(location.hash)), false))

function horizontalMove(step) {
  const id = chapter()
  if (id === 'overview') return showChapter(wrap(current + step, sections.length))
  selected[id] = wrap(selected[id] + step, chapters[id].length)
  updateView(820)
}

window.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
  if (event.key === 'Escape') setMenu(false)
  if (stage.classList.contains('menu-open')) return
  if (event.key === ' ' && event.target.closest('button,a')) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    horizontalMove(event.key === 'ArrowLeft' ? -1 : 1)
    return
  }
  const keys = {
    ArrowUp: current - 1, PageUp: current - 1, ArrowDown: current + 1, PageDown: current + 1,
    ' ': current + (event.shiftKey ? -1 : 1), Home: 0, End: sections.length - 1,
  }
  if (Object.hasOwn(keys, event.key)) {
    event.preventDefault()
    showChapter(keys[event.key])
  }
})

// Vertical swipes use native scrolling. Only horizontal gestures select a view.
let touch
stage.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null
}, { passive: true })
stage.addEventListener('touchend', event => {
  if (!touch || stage.classList.contains('menu-open')) return
  const end = event.changedTouches[0]
  const x = touch.clientX - end.clientX
  const y = touch.clientY - end.clientY
  touch = null
  if (Math.max(Math.abs(x), Math.abs(y)) < 42) return
  if (Math.abs(x) > Math.abs(y)) {
    if (!event.target.closest('.globe')) horizontalMove(Math.sign(x))
  }
}, { passive: true })
stage.addEventListener('touchcancel', () => { touch = null })

initSound(document.querySelector('.sound'))
screenButton.hidden = !document.fullscreenEnabled
screenButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    screenButton.hidden = true
  }
})
document.addEventListener('fullscreenchange', () => {
  screenButton.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
  screenButton.setAttribute('aria-label', screenButton.title)
})
showChapter(current, false, true)
