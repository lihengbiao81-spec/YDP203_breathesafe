;(() => {
  let ctx
  function cue(...notes) {
    if (document.hidden) return
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)()
      } catch {
        return
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator(),
        v = ctx.createGain(),
        t = ctx.currentTime + 0.078 * i
      o.frequency.value = freq
      v.gain.setValueAtTime(0, t)
      v.gain.linearRampToValueAtTime(0.038, t + 0.009)
      v.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
      o.connect(v)
      v.connect(ctx.destination)
      o.start(t)
      o.stop(t + 0.26)
    })
  }
  window.bsCue = cue
  document.addEventListener(
    'click',
    (e) => {
      let el = e.target.closest('button,a')
      if (!el || el.closest('#staffDesk,#help,#clearAir,#quiz,#about') || el.hash === '#help') return
      if (el.closest('#bars')) cue(330 + Array.from(el.parentNode.children).indexOf(el) * 15)
      else if (el.closest('#air')) cue(440, 554)
      else if (el.closest('#myths')) cue(392, 494)
      else if (el.closest('#poll')) cue(494, 440)
      else if (el.id === 'openBag') cue(330, 392, 494)
      else cue(370)
    },
    true,
  )
  document.addEventListener('change', (e) => {
    if (e.target.matches('#routine input[type=checkbox]')) {
      if (document.querySelectorAll('#routine input:checked').length === 4) cue(392, 494, 587, 784)
      else cue(e.target.checked ? 587 : 330)
    } else if (e.target.matches('#air select,#forecast select')) cue(392, 523)
  })
})()
