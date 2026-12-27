async function rpc(action, args = {}) {
  let r = await fetch(api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: key },
    body: JSON.stringify({ p_action: action, ...args }),
    signal: AbortSignal.timeout(12000),
  })
  if (!r.ok) throw Error()
  return r.json()
}
function btn(label, fn, main = false) {
  let b = document.createElement('button')
  b.textContent = label
  b.onclick = fn
  if (main) b.className = 'primary'
  panel.append(b)
  return b
}
function ui(next, html = '') {
  if (mode === 'locker' && next !== 'locker') leaveLocker()
  if (mode === 'run' && panel.animate && (next === 'lost' || next === 'result') && !gentle.matches)
    panel.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], {
      duration: next === 'lost' ? 420 : 780,
    })
  mode = next
  syncMusic()
  panel.innerHTML = html
  panel.hidden = next === 'run'
  panel.classList.toggle('center', !['menu', 'run'].includes(next))
  $('title').hidden = next !== 'menu'
  $('pause').hidden = $('controls').hidden = $('hud').hidden = next !== 'run'
  $('tip').innerHTML = ''
  $('safetyHint').hidden = true
}
let fx, noiseClip
function note(freq = 560, len = 0.14, end = freq, vol = 0.026, delay = 0) {
  if (!sfx || !fx || document.hidden) return
  const t = audio.currentTime + delay,
    g = audio.createGain(),
    o = audio.createOscillator()
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(end, t + len * 0.72)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g)
  g.connect(fx)
  o.start(t)
  o.stop(t + len + 0.01)
}
function brush(hz, len, vol) {
  if (!sfx || !fx || document.hidden) return
  if (!noiseClip) {
    noiseClip = audio.createBuffer(1, 22050, 22050)
    const data = noiseClip.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const n = audio.createBufferSource(),
    f = audio.createBiquadFilter(),
    g = audio.createGain(),
    t = audio.currentTime
  n.buffer = noiseClip
  f.type = 'bandpass'
  f.frequency.setValueAtTime(hz, t)
  f.frequency.exponentialRampToValueAtTime(hz * 0.38, t + len)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + len * 0.18)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  n.connect(f)
  f.connect(g)
  g.connect(fx)
  n.start(t)
  n.stop(t + len)
}
function soundscape(from, to) {
  if (!sfx || document.hidden) return
  const m = endless ? to % 520 : to,
    inside = indoor || m >= (endless ? 280 : 300)
  if (!jump && !slide && Math.floor(from / 2) !== Math.floor(to / 2))
    brush(inside ? 1150 : 740, 0.085, 0.028)
  const crossed = (x) => m >= x && m - (to - from) < x
  if (!inside && (crossed(9) || crossed(97))) {
    note(1950, 0.15, 2950, 0.011)
    note(2700, 0.18, 1880, 0.009, 0.17)
  }
  if (!inside && crossed(141)) {
    note(1318, 0.48, 1318, 0.023)
    note(1976, 0.36, 1976, 0.012, 0.09)
  }
  if (!inside && crossed(216)) {
    brush(390, 0.95, 0.115)
    note(112, 0.84, 75, 0.038)
  }
  if (crossed(464)) brush(1750, 0.61, 0.041)
}
let gates = [78, 258, 426],
  trackName = '',
  lastRoute = '',
  bend = { value: 0 },
  sway = { value: 0 }
const mixUp = (a, rng = Math.random) => {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const original = objects.slice()
let daily = false,
  dayKey = ''
// Clear legacy score records once per browser; preserve runner XP and cosmetics.
try {
  if (localStorage.getItem('bsDashScoreSeason') !== '2') {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k && k.startsWith('dash.daily.')) localStorage.removeItem(k)
    }
    localStorage.removeItem('bsDashBest')
    localStorage.removeItem('bsDashEndlessMeters')
    localStorage.setItem('bsDashScoreSeason', '2')
    best = 0
    record = 0
  }
} catch {}
const todayMY = () => new Date(Date.now() + 28800000).toISOString().slice(0, 10)
function personal(day) {
  try {
    return Number(localStorage.getItem('dash.daily.' + day)) || 0
  } catch {
    return 0
  }
}
// Three gameplay phases, shared by Daily Challenge and Endless Run.
// Distances follow the existing visual outdoor/indoor transitions.
