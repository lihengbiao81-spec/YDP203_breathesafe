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
const postcardLink = 'https://lihengbiao81-spec.github.io/YDP203_breathesafe/?via=qr&open=room#routine'
function drawPostcardQR(ctx) {
  const qr = qrcode(0, 'M')
  qr.addData(postcardLink)
  qr.make()
  const count = qr.getModuleCount(), unit = Math.floor(288 / (count + 8))
  const offset = Math.floor((288 - count * unit) / 2)
  ctx.fillStyle = '#fff'
  ctx.fillRect(876, 1496, 288, 288)
  ctx.fillStyle = '#103e50'
  for (let y = 0; y < count; y++)
    for (let x = 0; x < count; x++)
      if (qr.isDark(y,x)) ctx.fillRect(876 + offset + x*unit, 1496 + offset + y*unit, unit, unit)
}
$('card').onclick = async () => {
  const dialog = document.createElement('dialog')
  dialog.id = 'postcardDialog'
  dialog.setAttribute('aria-labelledby','postcardTitle')
  dialog.innerHTML = `<button id="postcardClose" aria-label="Close postcard" autofocus>×</button>
    <h2 id="postcardTitle">Share your postcard</h2>
    <canvas width="1200" height="1810" hidden aria-label="Your Desasiswa postcard with a BreatheSafe QR code"></canvas>
    <p role="status">Preparing your postcard…</p>
    <footer><button data-share hidden>Share</button><a id="postcardSave" download="BreatheSafe-Desasiswa.png" hidden>Save PNG</a>
    <button id="postcardLink">Share link</button></footer>`
  document.body.append(dialog)
  const cv = dialog.querySelector('canvas'), status = dialog.querySelector('p')
  const share = dialog.querySelector('[data-share]'), save = $('postcardSave')
  $('postcardClose').onclick = () => dialog.close()
  dialog.onclose = () => dialog.remove()
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect()
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right ||
        e.clientY < r.top || e.clientY > r.bottom)) dialog.close()
  }
  $('postcardLink').onclick = () => {
    if (parent.bsShare) parent.bsShare('room')
    else status.textContent = postcardLink
  }
  dialog.showModal()
  const copy = $('room').cloneNode(true)
  copy.setAttribute('width', 1200)
  copy.setAttribute('height', 1470)
  copy.querySelector('#bus').setAttribute('transform', 'translate(49 0)')
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],
    { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    if (!dialog.open) return
    const ctx = cv.getContext('2d')
    ctx.fillStyle = '#fff5da'
    ctx.fillRect(0, 0, cv.width, cv.height)
    ctx.drawImage(img, 0, 0)
    ctx.fillStyle = '#10756b'
    ctx.font = 'bold 31px sans-serif'
    ctx.fillText('BreatheSafe   /   USM PENANG', 52, 1560)
    ctx.fillStyle = '#133e4b'
    ctx.font = 'bold 66px sans-serif'
    ctx.fillText('My Little Desasiswa', 50, 1650, 790)
    ctx.font = '35px sans-serif'
    ctx.fillText('Scan to explore the room  →', 52, 1732)
    drawPostcardQR(ctx)
    const blob = await new Promise(resolve => cv.toBlob(resolve, 'image/png'))
    if (!blob) throw Error()
    if (!dialog.open) return
    cv.hidden = save.hidden = false
    save.href = cv.toDataURL('image/png')
    save.onclick = () => parent.bsCount?.('postcard')
    const file = new File([blob], 'BreatheSafe-Desasiswa.png', {type:'image/png'})
    if (navigator.share && navigator.canShare?.({files:[file]})) {
      share.hidden = false
      status.textContent = 'The QR code opens My Desasiswa on BreatheSafe.'
      share.onclick = async () => {
        try {
          await navigator.share({files:[file]})
          parent.bsCount?.('postcard')
        } catch (e) {
          if (e.name !== 'AbortError') status.textContent = 'Try Save PNG to share the image manually.'
        }
      }
    } else status.textContent = 'Save the image to share it, or share the room link.'
  } catch {
    status.textContent = 'Could not prepare the postcard. Try again or share the room link.'
  } finally {
    URL.revokeObjectURL(url)
  }
}
