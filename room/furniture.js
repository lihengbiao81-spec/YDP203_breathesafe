const roomEl = $('room'),
  items = {},
  history24 = []
let editing = false,
  drag = null
const bounds = {
  Desk: [125, 295, 120, 132, 287, 304],
  Bed: [309, 398, 296, 313, 382, 413],
  Plant: [46, 273, 36, 205, 270, 282],
  Laptop: [100, 278, 44, 196, 270, 281],
  Phone: [156, 279, 37, 203, 273, 284],
  Lamp: [206, 278, 45, 201, 269, 282],
  Cup: [184, 280, 35, 216, 270, 282],
  Radio: [87, 386, 48, 352, 384, 474],
  Purifier: [172, 395, 30, 370, 376, 478],
  Rug: [124, 451, 120, 275, 421, 453],
  Bag: [91, 460, 57, 343, 410, 468],
  Trainers: [303, 457, 37, 363, 399, 457],
  Bin: [182, 453, 27, 373, 411, 475],
  Poster: [305, 144, 282, 344, 119, 163],
}
const tabletop = ['Plant', 'Laptop', 'Phone', 'Lamp', 'Cup']
s.layout = s.layout || {}
if (s.layout.Slippers) {
  s.layout.Trainers = s.layout.Trainers || s.layout.Slippers
  delete s.layout.Slippers
}
if (s.layout.Assignments) {
  s.layout.Laptop = s.layout.Laptop || s.layout.Assignments
  delete s.layout.Assignments
}
for (let k in bounds) {
  let node =
    { Desk: $('desk'), Cup: $('cup'), Rug: $('mat') }[k] || roomEl.querySelector('[data-k="' + k + '"]')
  let wrap = document.createElementNS(roomEl.namespaceURI, 'g')
  node.parentNode.insertBefore(wrap, node)
  wrap.appendChild(node)
  wrap.dataset.move = k
  items[k] = wrap
  $('pick').add(new Option(k, k))
}
function xy(k) {
  return s.layout[k] || bounds[k].slice(0, 2)
}
function location24(k) {
  let [x, y] = xy(k),
    [a, b] = xy('Desk')
  if (tabletop.includes(k)) {
    x += a - 125
    y += b - 295
  }
  if (s.layout.flip && k !== 'Poster') x = k === 'Desk' || tabletop.includes(k) ? x + 151 : 400 - x
  return [x, y]
}
function render24() {
  for (let k in items) {
    let [x, y] = location24(k),
      [a, b] = bounds[k]
    let mirror = s.layout.flip && ['Bed', 'Rug'].includes(k)
    items[k].setAttribute(
      'transform',
      'translate(' +
        x +
        ' ' +
        y +
        ') scale(' +
        (mirror ? -1 : 1) +
        ' 1) translate(' +
        -a +
        ' ' +
        -b +
        ')',
    )
    items[k].classList.toggle('chosen', editing && $('pick').value === k)
    if (k === 'Lamp') $('light').setAttribute('transform', 'translate(' + (x - a) + ' ' + (y - b) + ')')
  }
  $('undoMove').disabled = !history24.length
}
function move24(k, x, y) {
  let [a, b, l, r, u, v] = bounds[k]
  if (k === 'Desk' || k === 'Bed') {
    if (k === 'Desk' ? x > 230 : x < 170) s.layout.flip = true
    if (k === 'Desk' ? x < 170 : x > 230) s.layout.flip = false
  }
  if (s.layout.flip && k !== 'Poster') x = k === 'Desk' || tabletop.includes(k) ? x - 151 : 400 - x
  if (tabletop.includes(k)) {
    let [dx, dy] = xy('Desk')
    x -= dx - 125
    y -= dy - 295
  }
  s.layout[k] = [Math.max(l, Math.min(r, x)), Math.max(u, Math.min(v, y))]
  render24()
}
function spaceDesk(k) {
  if (!tabletop.includes(k)) return
  const widths = { Plant: 51, Laptop: 54, Phone: 34, Lamp: 40, Cup: 25 }
  let order = tabletop.slice().sort((a, b) => xy(a)[0] - xy(b)[0])
  let edge = 20
  for (let name of order) {
    let [x, y] = xy(name),
      half = widths[name] / 2
    x = Math.max(x, edge + half)
    s.layout[name] = [x, y]
    edge = x + half
  }
  edge = 230
  for (let name of order.reverse()) {
    let [x, y] = xy(name),
      half = widths[name] / 2
    x = Math.min(x, edge - half)
    s.layout[name] = [x, y]
    edge = x - half
  }
}
Array.from($('nudge').children).forEach(
  (b, i) =>
    (b.onclick = () => {
      let k = $('pick').value,
        [x, y] = location24(k)
      remember24()
      move24(k, x + [-8, 8, 0, 0][i], y + [0, 0, -5, 5][i])
      spaceDesk(k)
      render24()
      saveRoom()
    }),
)
function remember24() {
  history24.push(JSON.stringify(s.layout))
  if (history24.length > 40) history24.shift()
}
function mode24(on) {
  if (on) closeStudio()
  editing = on
  document.body.classList.toggle('editing', on)
  $('room').style.touchAction = on ? 'none' : ''
  $('arrange').textContent = on ? 'Done' : 'Arrange'
  $('arrange').setAttribute('aria-pressed', on)
  $('edit').hidden = !on
  for (let el of document.querySelectorAll('nav,#choices,#note,#card,details')) el.hidden = on
  $('tools24').hidden = on
  render24()
  saveRoom()
}
$('arrange').onclick = () => mode24(!editing)
$('finish').onclick = () => mode24(false)
$('pick').onchange = render24
$('flip').onclick = () => {
  remember24()
  s.layout.flip = !s.layout.flip
  render24()
  saveRoom()
}
$('reset').onclick = () => {
  remember24()
  s.layout = {}
  render24()
  saveRoom()
}
$('undoMove').onclick = () => {
  if (history24.length) s.layout = JSON.parse(history24.pop())
  render24()
  saveRoom()
}
function coords(e) {
  let p = roomEl.createSVGPoint()
  p.x = e.clientX
  p.y = e.clientY
  return p.matrixTransform(roomEl.getScreenCTM().inverse())
}
roomEl.addEventListener(
  'click',
  (e) => {
    if (editing) e.stopPropagation()
  },
  true,
)
roomEl.addEventListener(
  'pointerdown',
  (e) => {
    if (!editing || !e.isPrimary) return
    e.preventDefault()
    e.stopPropagation()
    let el = e.target.closest('[data-move]'),
      k = el ? el.dataset.move : $('pick').value,
      p = coords(e)
    $('pick').value = k
    let [x, y] = location24(k)
    drag = { k, id: e.pointerId, x: el ? p.x - x : 0, y: el ? p.y - y : 0 }
    roomEl.setPointerCapture(e.pointerId)
    remember24()
    if (!el) move24(k, p.x, p.y)
    render24()
  },
  true,
)
let pendingDrag24 = null,
  frame24 = 0
function applyDrag24() {
  frame24 = 0
  const e = pendingDrag24
  pendingDrag24 = null
  if (!drag || !e || drag.id !== e.pointerId) return
  let p = coords(e)
  move24(drag.k, p.x - drag.x, p.y - drag.y)
}
roomEl.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return
  pendingDrag24 = e
  if (!frame24) frame24 = requestAnimationFrame(applyDrag24)
})
function end24(e) {
  if (!drag || drag.id !== e.pointerId) return
  if (frame24) cancelAnimationFrame(frame24)
  if (e.type === 'pointercancel') pendingDrag24 = null
  applyDrag24()
  let moved = drag.k
  drag = null
  if (e.type === 'pointercancel' || history24[history24.length - 1] === JSON.stringify(s.layout))
    s.layout = JSON.parse(history24.pop())
  else spaceDesk(moved)
  render24()
  saveRoom()
}
for (let type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  roomEl.addEventListener(type, end24)
$('pick').onkeydown = (e) => {
  let a = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]
  if (!a || !e.shiftKey) return
  e.preventDefault()
  let k = $('pick').value,
    [x, y] = location24(k)
  remember24()
  move24(k, x + a[0], y + a[1])
  spaceDesk(k)
  render24()
  saveRoom()
}
render24()
