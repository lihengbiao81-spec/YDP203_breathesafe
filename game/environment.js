function showAir() {
  let el = $('station')
  if (!el) return
  let a = station
  if (!a || !a.DATETIME || Math.abs(Date.now() - a.DATETIME) > 7200000 || a.API == null) {
    el.textContent = 'No fresh reading · Simulated campus conditions'
    return
  }
  el.textContent =
    a.STATION_LOCATION +
    ' · API ' +
    a.API +
    ' · ' +
    new Date(a.DATETIME).toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur',
      hour: '2-digit',
      minute: '2-digit',
    }) +
    ' MYT'
}
async function air() {
  try {
    let data = await (await fetch('../apims.json', { cache: 'no-store' })).json(),
      id = new URLSearchParams(location.search).get('station'),
      all = data.features.map((f) => f.attributes)
    station =
      all.find((a) => a.STATION_ID === id) ||
      all.find((a) => /minden|universiti sains malaysia/i.test(a.STATION_LOCATION))
    showAir()
  } catch {}
}
let endless = false,
  record = 0,
  tail = 0,
  safeLane = 0,
  sequence = [],
  stridePhase = 0
try {
  record = Number(localStorage.getItem('bsDashEndlessMeters')) || 0
} catch {}
const pace = (m) => 1 + 1.5 * (1 - Math.exp(-m / 950))
function extendRoad() {
  while (tail < d + 95) {
    if (!sequence.length) {
      const phase = routePhase(tail)
      const base =
        phase === 'campus'
          ? [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
          : phase === 'haze'
            ? [0, 0, 1, 1, 1, 1, 1, 2, 2, 2]
            : [0, 1, 1, 1, 1, 1, 2, 2, 2, 2]
      const events = base
      sequence = mixUp(events)
    }
    const count = tail === 0 ? 0 : sequence.pop(),
      lanes = mixUp([-1, 0, 1])
    const open = tail === 0 ? 0 : lanes.find((l) => Math.abs(l - safeLane) <= 1)
    const free = mixUp(objects.filter((o) => o.done && (count ? o.kind !== 'item' : o.kind === 'item')))
    tail +=
      tail === 0
        ? 21
        : (routePhase(tail) === 'indoor' ? 8.8 : routePhase(tail) === 'haze' ? 11.5 : 13.4) +
          Math.random() * 2.6
    const targets = count ? lanes.filter((l) => l !== open).slice(0, count) : [open]
    for (const lan of targets) Object.assign(free.pop(), { d: tail, lan, done: false })
    safeLane = open
  }
}
function beginEndless() {
  tail = safeLane = stridePhase = 0
  sequence = []
  for (const o of objects) o.done = true
  bends = Array.from({ length: 13 }, () => Math.random() * 2 - 1)
  extendRoad()
}
