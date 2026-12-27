// Tap the visible 3D character, not the background, to open the wardrobe.
const runnerRay = new T.Raycaster(),
  runnerPointer = new T.Vector2()
let lockerYaw = Math.PI,
  lockerTargetYaw = Math.PI,
  lockerFocus = 'full',
  lockerFocusY = 1.3,
  lockerDistance = 4.85,
  lockerTouch = null
const lockerPointers = new Map()
let lockerPinchDistance = 0,
  lockerDistanceTarget = 4.85
const lockerZoomLimits = { min: 2.1, max: 6.4 }
const lockerPanLimits = { min: 0.15, max: 2.15 }
let lockerPinchCenterY = 0
function clampLockerZoom(value) {
  return Math.max(lockerZoomLimits.min, Math.min(lockerZoomLimits.max, value))
}
function setLockerZoom(value) {
  lockerDistanceTarget = clampLockerZoom(value)
}
function focusRunner(part) {
  lockerFocus = part
  const angle = part === 'bag' ? 0.16 : Math.PI + 0.17
  lockerTargetYaw = angle + 2 * Math.PI * Math.round((lockerYaw - angle) / (2 * Math.PI))
  lockerFocusY = 1.3
  setLockerZoom(4.85)
}
function panLocker(deltaY) {
  lockerFocusY = Math.max(
    lockerPanLimits.min,
    Math.min(lockerPanLimits.max, lockerFocusY + deltaY * 0.0045 * (lockerDistanceTarget / 4.85)),
  )
}
function pinchCenterY() {
  const p = [...lockerPointers.values()]
  return p.length < 2 ? 0 : (p[0].y + p[1].y) / 2
}
function pinchSpan() {
  const points = [...lockerPointers.values()]
  return points.length < 2 ? 0 : Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)
}
canvas.style.touchAction = 'none'
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'locker') return
  lockerPointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (lockerPointers.size === 1) lockerTouch = { id: e.pointerId, x: e.clientX, y: e.clientY }
  else {
    lockerTouch = null
    lockerPinchDistance = pinchSpan()
    lockerPinchCenterY = pinchCenterY()
  }
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointermove', (e) => {
  if (mode !== 'locker' || !lockerPointers.has(e.pointerId)) return
  const previous = lockerPointers.get(e.pointerId)
  lockerPointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (lockerPointers.size >= 2) {
    const span = pinchSpan()
    if (lockerPinchDistance > 0 && span > 0)
      setLockerZoom((lockerDistanceTarget * lockerPinchDistance) / span)
    lockerPinchDistance = span
    const centerY = pinchCenterY()
    panLocker(lockerPinchCenterY - centerY)
    lockerPinchCenterY = centerY
  } else if (lockerTouch?.id === e.pointerId) {
    lockerTargetYaw += (e.clientX - previous.x) * 0.012
    panLocker(previous.y - e.clientY)
    lockerTouch.x = e.clientX
    lockerTouch.y = e.clientY
  }
})
function endLockerPointer(e) {
  lockerPointers.delete(e.pointerId)
  lockerPinchDistance = 0
  lockerPinchCenterY = 0
  const remaining = [...lockerPointers.entries()]
  lockerTouch = remaining.length === 1 ? { id: remaining[0][0], ...remaining[0][1] } : null
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  canvas.addEventListener(type, endLockerPointer)
canvas.addEventListener(
  'wheel',
  (e) => {
    if (mode !== 'locker') return
    e.preventDefault()
    setLockerZoom(lockerDistanceTarget * Math.exp(e.deltaY * 0.001))
  },
  { passive: false },
)
canvas.addEventListener('click', (e) => {
  if (mode !== 'menu') return
  const rect = canvas.getBoundingClientRect()
  runnerPointer.set(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    (-(e.clientY - rect.top) / rect.height) * 2 + 1,
  )
  runnerRay.setFromCamera(runnerPointer, cam)
  if (runnerRay.intersectObject(player, true).length) lockerMenu()
})

// Use the game's WebGL context on a small dressing-room stage. The campus
// and route objects never need to be drawn while choosing clothes.
const fitting = new T.Scene()
const fittingCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30)
fitting.add(skyLight.clone(), sun.clone())
let stageRatio = 1
function sizeFitting() {
  if (mode !== 'locker') return
  const { clientWidth: w, clientHeight: h } = $('fitting')
  if (!w || !h) return
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(550000 / (w * h)))
  if (
    stageRatio === w / h &&
    canvas.width === Math.floor(w * ratio) &&
    canvas.height === Math.floor(h * ratio)
  )
    return
  stageRatio = w / h
  renderer.setDrawingBufferSize(w, h, ratio)
  // Resizing clears the WebGL buffer. Redraw before the browser paints the new layout.
  renderLocker(0)
}
const fittingObserver = new ResizeObserver(sizeFitting)
function dressingPaper() {
  const paper = document.createElement('canvas')
  paper.width = 512
  paper.height = 768
  const pen = paper.getContext('2d')
  const wash = pen.createLinearGradient(0, 0, 128, 768)
  wash.addColorStop(0, '#ffef9b')
  wash.addColorStop(0.65, '#fff6bc')
  wash.addColorStop(1, '#ffe887')
  pen.fillStyle = wash
  pen.fillRect(0, 0, 512, 768)
  pen.fillStyle = '#fffde7a6'
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 9; col++) {
      pen.beginPath()
      pen.arc(col * 62 + (row % 2 ? 31 : 0), row * 62 + 14, 7, 0, Math.PI * 2)
      pen.fill()
    }
  }
  for (const [x, y, k] of [
    [48, 218, 24],
    [78, 185, 10],
    [439, 347, 21],
    [473, 306, 9],
    [72, 529, 12],
    [374, 71, 15],
  ]) {
    pen.fillStyle = 'white'
    pen.beginPath()
    pen.moveTo(x, y - k * 1.25)
    for (const [a, b] of [
      [1, 0],
      [0, 1.25],
      [-1, 0],
      [0, -1.25],
    ])
      pen.quadraticCurveTo(x, y, x + a * k, y + b * k)
    pen.fill()
  }
  const tex = new T.CanvasTexture(paper)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
function renderLocker(dt) {
  pose(true)
  lockerDistance += (lockerDistanceTarget - lockerDistance) * Math.min(1, dt * 12)
  const h = Math.max(1.51, 0.805 / stageRatio) * (lockerDistance / 4.85)
  const w = h * stageRatio
  fittingCam.left = -w
  fittingCam.right = w
  fittingCam.top = h
  fittingCam.bottom = -h
  fittingCam.position.set(0, lockerFocusY + (lockerFocus === 'shoes' ? 1.5 : 0.68), 7)
  fittingCam.lookAt(0, lockerFocusY, 0)
  fittingCam.updateProjectionMatrix()
  shadow.material.opacity = 0.19
  shadow.scale.x = 1.33
  renderer.render(fitting, fittingCam)
}

const categories = {
  all: 'Everything',
  tops: 'Tops',
  pants: 'Pants',
  hats: 'Hats',
  shoes: 'Shoes',
  bags: 'Bags',
}
const clothing = (kind, section, items, start = 0) =>
  items.slice(start).map((look, i) => ({ kind, section, look, index: i + start }))
const collection = [
  ...clothing('shirt', 'tops', runnerLooks),
  ...clothing('jacket', 'tops', runnerStyles, 1),
  ...clothing('pants', 'pants', runnerPants),
  ...clothing('hat', 'hats', runnerHats, 1),
  ...clothing('bag', 'bags', [
    { name: 'Classic Pack', level: 1 },
    { name: 'Sport Pack', level: 3 },
    { name: 'Trail Pack', level: 7 },
  ]),
  ...clothing('shoe', 'shoes', runnerShoes),
]
const dyes = clothing('dye', 'bags', runnerBags)
const itemKey = (item) => item.kind + '-' + item.index
function worn(item) {
  switch (item.kind) {
    case 'shirt':
      return !runnerStyle && runnerShirt === item.index
    case 'jacket':
      return runnerStyle === item.index
    case 'hat':
      return runnerHat === item.index
    case 'pants':
      return runnerPantsChoice === item.index
    case 'bag':
      return runnerBagShape === item.index
    case 'dye':
      return runnerBag === item.index
    case 'shoe':
      return runnerShoe === item.index
  }
}
function wear(item) {
  switch (item.kind) {
    case 'shirt':
      runnerStyle = 0
      runnerShirt = item.index
      break
    case 'jacket':
      runnerStyle = item.index
      break
    case 'hat':
      runnerHat = item.index
      break
    case 'pants':
      runnerPantsChoice = item.index
      break
    case 'bag':
      runnerBagShape = item.index
      break
    case 'dye':
      runnerBag = item.index
      break
    case 'shoe':
      runnerShoe = item.index
      break
  }
}
function outfit() {
  return [
    avatar,
    runnerShirt,
    runnerStyle,
    runnerPantsChoice,
    runnerHat,
    runnerShoe,
    runnerBagShape,
    runnerBag,
  ]
}
function restoreOutfit(values) {
  ;[
    avatar,
    runnerShirt,
    runnerStyle,
    runnerPantsChoice,
    runnerHat,
    runnerShoe,
    runnerBagShape,
    runnerBag,
  ] = values
}
try {
  if (
    !new URLSearchParams(location.search).has('runner') &&
    localStorage.getItem('bsDashAvatar') === '1'
  ) {
    avatar = 1
    applyRunnerLook()
  }
} catch {}
let closet
function leaveLocker() {
  fittingObserver.disconnect()
  lockerPointers.clear()
  if (!closet.saved) restoreOutfit(closet.initial)
  applyRunnerLook()
  scene.add(player, shadow)
  app.classList.remove('dressing')
  canvas.removeAttribute('aria-label')
  app.prepend(canvas)
  prevWidth = 0
  resize()
  closet = null
}
function showRack() {
  const filter = closet.filter
  const all = filter === 'all'
  const items = collection.filter((item) => all || item.section === filter)
  $('catalog').classList.toggle('filtered', !all)
  for (const button of $('closetTabs').children)
    button.setAttribute('aria-pressed', button.dataset.section === filter)
  const split = Math.ceil(items.length / 2)
  function piece(item) {
    const locked = item.look.level > runnerLevel()
    const name =
      item.look.name + (item.kind === 'shirt' ? ' Tee' : item.kind === 'pants' ? ' Pants' : '')
    return (
      '<button class="piece" data-item="' +
      itemKey(item) +
      '" aria-label="' +
      name +
      (locked ? ', preview only, unlocks at Level ' + item.look.level : '') +
      '" title="' +
      name +
      '"><span class="garment">' +
      garmentArt(item) +
      (locked
        ? '<span class="lock">' + closetIcon('lock') + '</span>'
        : '<span class="check">' + closetIcon('tick') + '</span>') +
      '</span></button>'
    )
  }
  $('leftRack').innerHTML = items.slice(0, split).map(piece).join('')
  $('rightRack').innerHTML = items.slice(split).map(piece).join('')
  for (const el of $('catalog').querySelectorAll('.piece')) {
    const item = closet.lookup.get(el.dataset.item)
    el.onclick = () => tryPiece(item)
  }
}
function showChoice(repaint = false) {
  const item = closet.focus
  const isBag = item?.section === 'bags' || closet.filter === 'bags'
  const trial = !!closet.trial
  applyRunnerLook(trial)
  if (repaint) showRack()
  for (const el of panel.querySelectorAll('[data-item]')) {
    const choice = closet.lookup.get(el.dataset.item)
    el.setAttribute('aria-pressed', worn(choice) && choice.look.level <= runnerLevel())
    el.classList.toggle('current', choice === item)
  }
  $('runnerName').textContent = avatar ? 'Runner B' : 'Runner A'
  $('pieceName').textContent = item
    ? item.look.name + (item.kind === 'dye' ? ' color' : '')
    : 'No hat'
  $('pieceName').classList.toggle('trying', trial)
  $('fitHint').hidden = isBag || trial
  $('dyes').hidden = !isBag
  $('lockNote').hidden = !trial
  $('lockNote').textContent = trial ? 'Preview only · Unlocks at Lv. ' + item.look.level : ''
  $('undoLook').disabled = !(trial || closet.history.length)
  $('undoLook').lastElementChild.textContent = trial ? 'Back' : 'Undo'
  $('doneLook').disabled = trial
  $('removePiece').disabled = trial || (!runnerHat && !runnerStyle)
  $('removePiece').title =
    runnerStyle && (item?.kind === 'jacket' || !runnerHat) ? 'Take off jacket' : 'Take off hat'
  $('removePiece').setAttribute('aria-label', $('removePiece').title)
  if (!gentle.matches && $('pieceName').animate)
    $('pieceName').animate([{ transform: 'translateY(3px) scale(.94)' }, { transform: 'none' }], {
      duration: 165,
    })
}
function exitTrial() {
  if (!closet.trial) return false
  restoreOutfit(closet.trial.values)
  closet.focus = closet.trial.focus
  closet.trial = null
  return true
}
function rememberLook() {
  closet.history.push({ values: outfit(), focus: closet.focus, filter: closet.filter })
  if (closet.history.length > 50) closet.history.shift()
}
function tryPiece(item) {
  const wasDye = closet.focus?.kind === 'dye'
  const trial = exitTrial()
  if (item.look.level > runnerLevel()) closet.trial = { values: outfit(), focus: closet.focus }
  else if (!worn(item)) rememberLook()
  wear(item)
  closet.focus = item
  focusRunner(item.section === 'bags' ? 'bag' : item.section)
  showChoice(item.kind === 'dye' || (trial && wasDye))
  if (trial && wasDye && item.kind !== 'dye')
    $('catalog')
      .querySelector('[data-item="' + itemKey(item) + '"]')
      ?.focus({ preventScroll: true })
}
function equipped(section) {
  return collection.find((item) => (section === 'all' || item.section === section) && worn(item))
}
function filterCloset(section) {
  exitTrial()
  closet.filter = section
  closet.focus = equipped(section)
  focusRunner(section === 'bags' ? 'bag' : 'full')
  showChoice(true)
}
function toggleRunner() {
  exitTrial()
  rememberLook()
  avatar = 1 - avatar
  focusRunner(closet.focus?.section === 'bags' ? 'bag' : 'full')
  showChoice(true)
}
function updateLockerSound() {
  $('closetSound').setAttribute('aria-pressed', sfx)
  $('closetSound').innerHTML = closetIcon(sfx ? 'on' : 'mute')
}
function lockerMenu() {
  if (mode === 'locker') return
  closet = {
    initial: outfit(),
    saved: false,
    filter: 'all',
    focus: equipped('all'),
    lookup: new Map([...collection, ...dyes].map((item) => [itemKey(item), item])),
    history: [],
    trial: null,
  }
  lockerYaw = lockerTargetYaw = Math.PI + 0.17
  lockerPointers.clear()
  lockerTouch = null
  lockerPinchDistance = lockerPinchCenterY = 0
  focusRunner('full')
  lockerDistance = lockerDistanceTarget
  const lv = runnerLevel()
  const xp = lv === 20 ? 'MAX' : runnerXP + ' / ' + runnerXPForLevel(lv + 1) + ' XP'
  const button = (id, icon, text) =>
    '<button id="' + id + '">' + closetIcon(icon) + '<span>' + text + '</span></button>'
  ui(
    'locker',
    `
    <section id="runnerLocker" aria-label="Runner wardrobe">
      <header class="closetHeader">
        <h2>${closetIcon('hanger')}Outfits</h2>
        <div id="runnerProgress">${closetIcon('star')}<b>Lv. ${lv}</b><span>${xp}</span></div>
        <button id="closetSound" aria-label="Toggle sound"></button>
        <div id="closetTabs" role="group" aria-label="Clothing categories">
          ${Object.entries(categories)
            .map(
              ([key, label]) =>
                '<button data-section="' +
                key +
                '" aria-label="' +
                label +
                '">' +
                closetIcon(key) +
                '<span>' +
                label +
                '</span></button>',
            )
            .join('')}
        </div>
      </header>
      <div id="catalog">
        <div id="leftRack" class="rack"></div>
        <section id="studio" aria-label="Outfit preview">
          <div id="runnerSelect">
            <button id="prevRunner" aria-label="Previous runner">${closetIcon('left')}</button>
            <strong id="runnerName"></strong>
            <button id="nextRunner" aria-label="Next runner">${closetIcon('right')}</button>
          </div>
          <div id="paper">
            <div id="fitting"></div>
            <button id="fullView" title="Full view" aria-label="Reset zoom and rotation">${closetIcon('full')}</button>
          </div>
          <div id="pieceName" aria-live="polite"></div>
        </section>
        <div id="rightRack" class="rack"></div>
      </div>
      <div id="lockerInfo">
        <span id="fitHint">${closetIcon('rotate')}Drag to turn · <span id="zoomHint">Pinch</span> to zoom</span>
        <div id="dyes" role="group" aria-label="Backpack color">
        ${dyes.map((item) => '<button data-item="' + itemKey(item) + '" aria-label="' + item.look.name + ' bag color" title="' + item.look.name + '" style="--dye:#' + item.look.color.toString(16).padStart(6, '0') + '">' + closetIcon(item.look.level > lv ? 'lock' : 'tick') + '</button>').join('')}
        </div>
        <span id="lockNote" role="status"></span>
      </div>
      <footer id="closetActions">
        ${button('removePiece', 'off', 'Take off')}
        ${button('undoLook', 'undo', 'Undo')}
        ${button('cancelLook', 'close', 'Cancel')}
        ${button('doneLook', 'tick', 'Done')}
      </footer>
    </section>`,
  )
  app.classList.add('dressing')
  panel.classList.remove('center')
  $('fitting').append(canvas)
  fitting.background ??= dressingPaper()
  raceView(false)
  fitting.add(player, shadow)
  fittingObserver.observe($('fitting'))
  canvas.setAttribute(
    'aria-label',
    'Drag to turn your runner. Use two fingers or the scroll wheel to zoom.',
  )
  if (!matchMedia('(pointer:coarse)').matches) $('zoomHint').textContent = 'Scroll'
  for (const button of $('closetTabs').children)
    button.onclick = () => filterCloset(button.dataset.section)
  for (const button of $('dyes').children)
    button.onclick = () => tryPiece(closet.lookup.get(button.dataset.item))
  updateLockerSound()
  $('closetSound').onclick = () => $('sound').click()
  $('prevRunner').onclick = $('nextRunner').onclick = toggleRunner
  $('fullView').onclick = () => focusRunner('full')
  $('removePiece').onclick = () => {
    rememberLook()
    if (runnerStyle && (closet.focus?.kind === 'jacket' || !runnerHat)) {
      runnerStyle = 0
      closet.focus = equipped('tops')
    } else {
      runnerHat = 0
      closet.focus = null
    }
    focusRunner('full')
    const otherCategory =
      closet.filter !== 'all' && closet.filter !== (closet.focus?.section || 'hats')
    if (otherCategory) closet.filter = 'all'
    showChoice(otherCategory)
  }
  $('undoLook').onclick = () => {
    if (!exitTrial()) {
      const entry = closet.history.pop()
      if (!entry) return
      restoreOutfit(entry.values)
      closet.focus = entry.focus
      closet.filter = entry.filter
    }
    focusRunner(closet.focus?.section === 'bags' ? 'bag' : 'full')
    showChoice(true)
  }
  $('cancelLook').onclick = menu
  $('doneLook').onclick = () => {
    if (closet.trial) return
    closet.saved = true
    saveRunner()
    try {
      localStorage.setItem('bsDashAvatar', String(avatar))
    } catch {}
    menu()
  }
  showChoice(true)
  sizeFitting()
}
document.addEventListener('keydown', (e) => {
  if (mode !== 'locker') return
  if (e.key === 'Escape') {
    menu()
    return
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    const tabs = Object.keys(categories)
    const next =
      (tabs.indexOf(closet.filter) + (e.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length
    filterCloset(tabs[next])
    $('closetTabs').children[next].focus()
  }
})
