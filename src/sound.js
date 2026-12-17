// A quiet, slowly shifting chord, created only after pressing the audio control.
export function initSound(button) {
  let context, master
  if (!window.AudioContext) {
    button.hidden = true
    return
  }
  button.addEventListener('click', async () => {
    if (!context) {
      context = new AudioContext()
      master = context.createGain()
      master.gain.value = 0
      master.connect(context.destination)
      for (const [tone, rate, level] of [[110,.075,.30], [164.81,.049,.19], [220.2,.04,.12], [329.63,.064,.08], [493.88,.093,.045]]) {
        const source = context.createOscillator()
        const envelope = context.createGain()
        const pulse = context.createOscillator()
        const depth = context.createGain()
        source.frequency.value = tone
        envelope.gain.value = level
        pulse.frequency.value = rate
        depth.gain.value = .75 * level
        pulse.connect(depth).connect(envelope.gain)
        source.connect(envelope).connect(master)
        pulse.start()
        source.start()
      }
    }
    const play = button.getAttribute('aria-pressed') !== 'true'
    await context.resume()
    master.gain.setTargetAtTime(play ? .14 : 0, context.currentTime, play ? .43 : .07)
    button.setAttribute('aria-pressed', String(play))
    button.querySelector('.sound-label').textContent = play ? 'Sound on' : 'Sound off'
  })
}
