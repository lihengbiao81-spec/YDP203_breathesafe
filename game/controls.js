function start() {
  resetMotion()
  runKey++
  ready = false
  lastTick = -1
  stageSeen = eventSeen = -1
  activeEvent = 'normal'
  eventUntil = 0
  safetyUntil = 0
  safetyNext = 180
  safetyZone = -1
  dayKey = daily ? todayMY() : ''
  session = (
    endless
      ? fetch('https://qsppkxgfuctphowcubmc.supabase.co/rest/v1/rpc/bs_dash_endless_start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: key },
          body: '{}',
          signal: AbortSignal.timeout(12000),
        }).then((r) => {
          if (!r.ok) throw Error('Endless session unavailable')
          return r.json()
        })
      : daily
        ? rpc('daily_start', { p_name: dayKey })
        : rpc('start')
  ).catch(() => null)
  d = lane = jump = slide = items = clear = combo = hit = 0
  lastTick = -1
  indoor = !!(station && station.API > 100 && Math.abs(Date.now() - station.DATETIME) < 7200000)
  player.position.set(0, 0, 0)
  if (endless) beginEndless()
  else newCourse()
  beginRunMusic()
  soundOn(!muted)
  ui('run')
  toast(indoor ? 'High API · Indoor route' : 'Collect the gold rings', 2.5)
}
function pause() {
  if (mode !== 'run') return
  ui('paused', '<h2>Run paused</h2><p>← → Change lane · ↑ Jump · ↓ Slide · ↓ in air to land early</p>')
  btn('Resume', () => ui('run'), true)
  btn('Restart', start)
  btn('Main menu', menu)
}
$('pause').onclick = pause
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
function move(i) {
  if (mode !== 'run') return
  if (i < 2) {
    const prev = lane
    lane = Math.max(-1, Math.min(1, lane + (i ? 1 : -1)))
    if (prev !== lane) brush(1900, 0.14, 0.048)
    return
  }
  if (jump || slide) {
    if (i === 3 && jump && !fastDrop) {
      fastDrop = true
      queued = -1
      return
    }
    if ((jump || slide) < 0.14) queued = i
    return
  }
  queued = -1
  fastDrop = false
  landing = 0
  if (i === 2) {
    jump = 0.88
    note(295, 0.21, 720, 0.033)
  } else {
    slide = 0.88
    brush(1300, 0.42, 0.075)
  }
}
let finger
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || mode !== 'run') return
  finger = [e.clientX, e.clientY, e.pointerId]
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = canvas.onpointerup = (e) => {
  if (!finger || finger[2] !== e.pointerId) return
  const x = e.clientX - finger[0],
    y = e.clientY - finger[1]
  if (Math.max(Math.abs(x), Math.abs(y)) >= 16) {
    finger = null
    move(Math.abs(x) > Math.abs(y) ? +(x > 0) : 2 + (y > 0))
  } else if (e.type === 'pointerup') finger = null
}
canvas.onpointercancel = () => {
  finger = null
}
document.onkeydown = (e) => {
  if (e.target.tagName === 'INPUT') return
  if (e.key === 'Escape') return pause()
  let i = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].indexOf(
    e.key.toLowerCase(),
  )
  if (i >= 0 && mode === 'run') {
    e.preventDefault()
    if (!e.repeat) move(i % 4)
  }
}
;['← Left', '↑ Jump', '↓ Slide', '→ Right'].forEach((t, i) => {
  let b = document.createElement('button')
  b.innerHTML = t[0] + '<small>' + t.slice(2) + '</small>'
  b.onclick = () => move([0, 2, 3, 1][i])
  $('controls').append(b)
})
