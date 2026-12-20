const $ = (id) => document.getElementById(id),
  key = 'bs.desasiswa.1'
let s = {
    scene: 0,
    fan: true,
    lamp: false,
    closed: false,
    plant: 0,
    poster: 0,
    bed: 0,
    radio: 0,
    pure: false,
    bag: [],
    seen: [],
  },
  station = null,
  ac,
  noise,
  motor,
  step = 0,
  selected = ''
try {
  Object.assign(s, JSON.parse(localStorage.getItem(key) || '{}'))
} catch {}
function saveRoom() {
  let msg = 'Saved on this device'
  try {
    localStorage.setItem(key, JSON.stringify(s))
  } catch {
    msg = 'Session only'
  }
  $('status').textContent =
    msg +
    ' · ' +
    (s.foundTriggers || []).length +
    '/9 triggers · ' +
    s.seen.length +
    ' other discoveries · Illustrated weather'
}
