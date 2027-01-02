const mapBox = $('map'),
  statusBox = $('status'),
  panel = $('station')
let point = place.value.split(',').map(Number),
  focusPt = point,
  z = 10,
  stations = [],
  picked = '',
  last = 0,
  busy = false,
  failed = false
const rad = Math.PI / 180,
  scale = () => 256 * 2 ** z
function xy([a, b]) {
  return [((b + 180) / 360) * scale(), ((1 - Math.asinh(Math.tan(a * rad)) / Math.PI) / 2) * scale()]
}
function geo([x, y]) {
  return [Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / scale()))) / rad, (x / scale()) * 360 - 180]
}
function distance(s) {
  let [a, b] = point
  return (
    12742 *
    Math.asin(
      Math.sqrt(
        Math.sin(((s.a - a) * rad) / 2) ** 2 +
          Math.cos(a * rad) * Math.cos(s.a * rad) * Math.sin(((s.b - b) * rad) / 2) ** 2,
      ),
    )
  )
}
const clock = (t) =>
  new Date(t).toLocaleString('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }) + ' MYT'
let mapFrame = 0,
  renderedStations = null
function renderMap() {
  if (!mapFrame) mapFrame = requestAnimationFrame(drawMap)
}
function drawMap() {
  mapFrame = 0
  let [x, y] = xy(focusPt),
    w = mapBox.clientWidth,
    h = mapBox.clientHeight,
    X = Math.round(x - w / 2),
    Y = Math.round(y - h / 2),
    keep = new Set()
  for (let i = Math.floor(X / 256); i <= (X + w) / 256; i++)
    for (let j = Math.floor(Y / 256); j <= (Y + h) / 256; j++) {
      let id = 'tile-' + z + '-' + i + '-' + j
      keep.add(id)
      let t = $(id)
      if (!t) {
        t = new Image()
        t.draggable = false
        t.decoding = 'async'
        t.id = id
        t.alt = ''
        t.onerror = () => {
          if (t.isConnected) $('mapError').textContent = 'Map tiles unavailable. Use the location list.'
        }
        t.onload = () => {
          if (t.isConnected) $('mapError').textContent = ''
        }
        t.src = 'https://tile.openstreetmap.org/' + z + '/' + i + '/' + j + '.png'
        $('tiles').append(t)
      }
      t.style.left = 256 * i - X + 'px'
      t.style.top = 256 * j - Y + 'px'
    }
  for (let img of [...$('tiles').children]) if (!keep.has(img.id)) img.remove()
  function position(el, p) {
    let [u, v] = xy(p)
    el.style.left = u - X + 'px'
    el.style.top = v - Y + 'px'
    el.hidden = u < X || v < Y || u > X + w || v > Y + h
  }
  position($('pin'), point)
  const dots = $('dots'),
    selected = active()
  if (renderedStations !== stations) {
    dots.replaceChildren()
    renderedStations = stations
  }
  for (const s of stations) {
    const [u, v] = xy([s.a, s.b])
    if (u < X || v < Y || u > X + w || v > Y + h) {
      if (s.marker) s.marker.hidden = true
      continue
    }
    let b = s.marker
    if (!b) {
      b = s.marker = document.createElement('button')
      b.textContent = s.api ?? '–'
      b.title = s.name + ' · API ' + b.textContent
      b.setAttribute('aria-label', b.title)
      b.onclick = () => {
        picked = s.id
        window.bsCount('station')
        showStations()
      }
      dots.append(b)
    }
    b.hidden = false
    b.style.left = u - X + 'px'
    b.style.top = v - Y + 'px'
    b.style.background =
      s.api == null || stale(s)
        ? '#526672'
        : s.api <= 50
          ? '#16679f'
          : s.api <= 100
            ? '#087653'
            : s.api <= 200
              ? '#af510b'
              : s.api <= 300
                ? '#bc233e'
                : '#6a3677'
    b.style.outline = s === selected ? '3px solid #11394c' : ''
    b.style.zIndex = s === selected ? '1' : ''
  }
}
function stale(s) {
  return !s.time || Date.now() - s.time > 7200000 || s.time > Date.now() + 900000
}
function active() {
  return stations.find((s) => s.id === picked) || stations[0]
}
function showStations() {
  $('runNow').href = './game/'

  stations.sort((a, b) => distance(a) - distance(b))
  let s = active()
  if (s) $('runNow').href = './game/?station=' + encodeURIComponent(s.id)
  panel.textContent = ''
  function line(tag, t) {
    let el = document.createElement(tag)
    el.textContent = t
    panel.append(el)
  }
  line('small', 'MALAYSIA API · ' + point.map((v) => v.toFixed(3)).join(', '))
  if (s) {
    line('h3', (s === stations[0] ? 'Nearest station · ' : 'Selected station · ') + s.name)
    line('p', distance(s).toFixed(1) + ' km from pin')
    line('b', s.api == null ? 'No reading' : 'API ' + s.api + ' · ' + s.cls)
    line('p', s.time ? 'Reported ' + clock(s.time) : 'Report time unknown')
    if (stale(s))
      line('p', 'Time unverified or over 2 hours old. Check APIMS before relying on this reading.')
    let list = document.createElement('select')
    list.setAttribute('aria-label', 'Select monitoring station')
    for (let item of stations)
      list.add(
        new Option(
          item.name + ' · ' + distance(item).toFixed(1) + ' km · API ' + (item.api ?? '—'),
          item.id,
          false,
          item === s,
        ),
      )
    list.onchange = () => {
      picked = list.value
      window.bsCount('station')
      let q = active()
      focusPt = [q.a, q.b]
      showStations()
    }
    panel.append(list)
  } else line('p', failed ? 'Official readings unavailable. Open APIMS below.' : 'Checking stations…')
  statusBox.textContent =
    (failed ? 'Update failed. ' + (last ? 'Showing previous results. ' : '') : '') +
    (last
      ? stations.length + ' stations · Data retrieved ' + clock(last)
      : busy
        ? 'Connecting to DOE…'
        : '')
  renderMap()
}
async function checkDOE() {
  if (busy) return
  busy = true
  statusBox.textContent = 'Checking DOE stations…'
  try {
    for (let url of [
      ...(location.protocol.startsWith('http') ? ['./apims.json'] : []),
      'https://eqms.doe.gov.my/api3/publicportalapims/mapcaqm',
    ]) {
      try {
        let r = await fetch(url, { signal: AbortSignal.timeout(12000), cache: 'no-store' })
        if (!r.ok) continue
        let data = await r.json()
        if (Array.isArray(data.data))
          data.features = data.data.map((t) => ({
            attributes: { ...t, DATETIME: Date.parse(t.RECORD_DT + '+08:00') },
          }))
        let rows = (data.features || [])
          .map((f) => f.attributes)
          .filter(
            (t) => t && +t.LATITUDE > 0 && +t.LATITUDE < 9 && +t.LONGITUDE > 98 && +t.LONGITUDE < 121,
          )
          .map((t) => ({
            a: +t.LATITUDE,
            b: +t.LONGITUDE,
            id: String(t.STATION_ID || t.STATION_LOCATION),
            name: t.STATION_LOCATION || t.PLACE || t.STATION_ID,
            api: t.API != null && String(t.API).trim() && +t.API >= 0 ? Number(t.API) : null,
            cls: t.CLASS || '',
            time: Number(t.DATETIME) || 0,
          }))
        if (!rows.length || (data.checkedAt && Date.now() - data.checkedAt > 7200000)) continue
        stations = rows
        last = data.checkedAt || Date.now()
        failed = false
        return
      } catch {}
    }
    failed = true
  } finally {
    busy = false
    showStations()
  }
}
function syncPoint() {
  point = place.value.split(',').map(Number)
  focusPt = point
  picked = ''
  showStations()
}
function zoomBy(d) {
  z = Math.max(5, Math.min(17, z + d))
  renderMap()
}
$('plus').onclick = () => zoomBy(1)
$('minus').onclick = () => zoomBy(-1)
$('center').onclick = () => {
  focusPt = point
  renderMap()
}
let drag = null
mapBox.onpointerdown = (e) => {
  if (e.target.closest('button,a') || !e.isPrimary) return
  if (e.button !== 0) return
  if (e.pointerType === 'mouse') e.preventDefault()
  drag = [e.clientX, e.clientY, ...xy(focusPt)]
  mapBox.setPointerCapture(e.pointerId)
}
mapBox.onpointercancel = () => (drag = null)
mapBox.onpointermove = (e) => {
  if (!drag || !e.isPrimary || (e.pointerType === 'touch' && !mapBox.classList.contains('moving')))
    return
  let [u, v, x, y] = drag,
    [a, b] = geo([x + u - e.clientX, y + v - e.clientY])
  focusPt = [Math.max(0, Math.min(9, a)), Math.max(98, Math.min(121, b))]
  renderMap()
}
mapBox.onpointerup = (e) => {
  if (!drag || !e.isPrimary) return
  let [u, v] = drag
  drag = null
  if (Math.hypot(u - e.clientX, v - e.clientY) > 6) return
  let rect = mapBox.getBoundingClientRect(),
    [x, y] = xy(focusPt),
    [a, b] = geo([
      x + e.clientX - rect.left - rect.width / 2,
      y + e.clientY - rect.top - rect.height / 2,
    ])
  if (a < 0 || a > 9 || b < 98 || b > 121) {
    statusBox.textContent = 'Please select a point in Malaysia.'
    return
  }
  $('custom')?.remove()
  let opt = new Option('Map pin', a.toFixed(4) + ',' + b.toFixed(4))
  opt.id = 'custom'
  place.add(opt)
  opt.selected = true
  selectPoint()
}
new ResizeObserver(renderMap).observe(mapBox)
$('refresh').onclick = () => {
  selectPoint()
  checkDOE()
}
setInterval(() => {
  if (!document.hidden) {
    checkDOE()
    syncPoint()
  }
}, 600000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Date.now() - last > 600000) {
    checkDOE()
    syncPoint()
  }
})
syncPoint()
checkDOE()
