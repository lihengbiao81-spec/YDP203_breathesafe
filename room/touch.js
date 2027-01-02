let pane = document.querySelector('[data-k="Window"]'),
  stroke = null,
  moved = false
pane.style.touchAction = 'pan-y pinch-zoom'
function point(e) {
  let p = $('room').createSVGPoint()
  p.x = e.clientX
  p.y = e.clientY
  let q = p.matrixTransform($('room').getScreenCTM().inverse())
  return Math.round(q.x) + ' ' + Math.round(q.y)
}
const surface = $('surface')
let pressed = null
// Finish the opening tap on the room before displaying controls under it.
let pendingBagTap = false
surface.onclick = () => {
  if (!pendingBagTap) return
  pendingBagTap = false
  play('Bag')
}
function hitRoom(e) {
  return document
    .elementsFromPoint(e.clientX, e.clientY)
    .map((n) => n.closest('[data-k]'))
    .find(Boolean)
}
surface.onpointerdown = (e) => {
  pendingBagTap = false
  if (!e.isPrimary || e.button !== 0 || editing) return
  let node = hitRoom(e)
  if (!node) return
  if (e.pointerType !== 'touch' || innerWidth >= 980) e.preventDefault()
  surface.setPointerCapture(e.pointerId)
  pressed = { node, x: e.clientX, y: e.clientY, id: e.pointerId }
  moved = false
  if (node !== pane || s.scene !== 2) return
  stroke = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  stroke.setAttribute('d', 'M' + point(e))
  $('writing').appendChild(stroke)
  if ($('writing').children.length > 16) $('writing').firstChild.remove()
}
surface.onpointermove = (e) => {
  if (!pressed || pressed.id !== e.pointerId) return
  if (Math.hypot(pressed.x - e.clientX, pressed.y - e.clientY) > (stroke ? 5 : 10)) moved = true
  if (moved && stroke) {
    let d = stroke.getAttribute('d')
    if (d.length < 4500) stroke.setAttribute('d', d + ' L' + point(e))
  }
}
surface.onpointercancel = surface.onlostpointercapture = () => {
  if (stroke) stroke.remove()
  pressed = null
  stroke = null
  moved = false
}
surface.onpointerup = (e) => {
  if (!pressed || pressed.id !== e.pointerId) return
  surface.onpointermove(e)
  let k = pressed.node.dataset.k
  pressed = null
  if (stroke && moved) {
    tell('A note on the glass. Save a postcard before the weather changes.', 'rain')
    saveRoom()
  } else if (!moved) {
    if (stroke) stroke.remove()
    if (k === 'Bag' && e.pointerType === 'touch') pendingBagTap = true
    else play(k)
  }
  stroke = null
  moved = false
}
$('card').onclick = () => {
  parent.bsCount('postcard')
  let copy = $('room').cloneNode(true)
  copy.setAttribute('width', 1200)
  copy.setAttribute('height', 1470)
  copy.querySelector('#bus').setAttribute('transform', 'translate(49 0)')
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml;charset=utf-8' }),
  )
  let img = new Image()
  img.onload = () => {
    let cv = document.createElement('canvas')
    cv.width = 1200
    cv.height = 1600
    let ctx = cv.getContext('2d')
    ctx.fillStyle = '#fff5da'
    ctx.fillRect(0, 0, 1200, 1600)
    ctx.drawImage(img, 0, 0)
    ctx.fillStyle = '#133e4b'
    ctx.font = 'bold 46px sans-serif'
    ctx.fillText('My Little Desasiswa', 50, 1552)
    ctx.font = '32px sans-serif'
    ctx.fillText('USM  /  PENANG', 885, 1552)
    URL.revokeObjectURL(url)
    let a = document.createElement('a')
    a.href = cv.toDataURL()
    a.download = 'Desasiswa.png'
    a.click()
  }
  img.onerror = () => {
    URL.revokeObjectURL(url)
    tell('Could not save this postcard. Try a screenshot.')
  }
  img.src = url
}
