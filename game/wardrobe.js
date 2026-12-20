// Tap the visible 3D character, not the background, to open the wardrobe.
const runnerRay = new T.Raycaster(),
  runnerPointer = new T.Vector2()
let lockerYaw = Math.PI,
  lockerTargetYaw = Math.PI,
  lockerFocus = 'full',
  lockerFocusY = 1.3,
  lockerDistance = 6.25,
  lockerTouch = null
const lockerPointers = new Map()
let lockerPinchDistance = 0,
  lockerDistanceTarget = 6.25
const lockerZoomLimits = { min: 2.65, max: 11.5 }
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
  lockerTargetYaw = part === 'bag' ? 0 : Math.PI
  lockerFocusY =
    part === 'shoes'
      ? 0.38
      : part === 'hat'
        ? 1.92
        : part === 'bag'
          ? 1.22
          : part === 'full'
            ? 1.35
            : 1.35
  setLockerZoom(
    part === 'bag'
      ? 4.35
      : part === 'shoes'
        ? 5.2
        : part === 'hat'
          ? 4.8
          : part === 'full'
            ? 6.25
            : 5.15,
  )
}
function panLocker(deltaY) {
  lockerFocusY = Math.max(
    lockerPanLimits.min,
    Math.min(lockerPanLimits.max, lockerFocusY + deltaY * 0.0045 * (lockerDistanceTarget / 6.25)),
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
function lockerMenu() {
  lockerYaw = lockerTargetYaw = Math.PI
  lockerPointers.clear()
  lockerTouch = null
  lockerPinchDistance = 0
  lockerPinchCenterY = 0
  focusRunner('full')
  lockerDistance = lockerDistanceTarget
  ui(
    'locker',
    '<div class=tag>RUNNER LOCKER · LEVEL ' +
      runnerLevel() +
      '</div><h2 style="font-size:20px;margin:5px 0">Customize your runner</h2><div class=row id=runnerSelect><button id=a>Runner A</button><button id=b>Runner B</button></div><div id=runnerLocker><div id=runnerProgress></div><div class=row><button id=shirtChoice>Shirt</button><button id=bagChoice>Backpack</button></div><div class=row><button id=styleChoice>Jacket</button><button id=shoeChoice>Shoes</button></div><div class=row><button id=pantsChoice>Pants</button><button id=hatChoice>Hat</button></div><div class=row><button id=bagShapeChoice>Bag style</button><button id=fullView>Full view</button></div><small id=runnerUnlock></small></div><div id=runnerViewHint>↔ Rotate · ↕ Move view · Pinch to zoom</div>',
  )
  panel.classList.remove('center')
  function choose(x) {
    avatar = x
    pony.visible = !!x
    hairFringe.visible = hairSideA.visible = hairSideB.visible = !!x
    applyRunnerLook()
    ;['a', 'b'].forEach((id, i) => $(id).setAttribute('aria-pressed', x === i))
  }
  choose(avatar)
  $('a').onclick = () => choose(0)
  $('b').onclick = () => choose(1)
  function refreshLocker() {
    const lv = runnerLevel(),
      next = lv >= 20 ? runnerXP : runnerXPForLevel(lv + 1)
    const prev = runnerXPForLevel(lv)
    $('runnerProgress').textContent =
      'Lv. ' +
      lv +
      ' · ' +
      runnerXP +
      ' XP' +
      (lv < 20
        ? ' · ' + Math.round((100 * (runnerXP - prev)) / (next - prev)) + '% to next level'
        : ' · MAX LEVEL')
    $('shirtChoice').textContent = 'Shirt: ' + runnerLooks[runnerShirt].name + ' ↻'
    $('bagChoice').textContent = 'Bag: ' + runnerBags[runnerBag].name + ' ↻'
    $('styleChoice').textContent = runnerStyles[runnerStyle].name + ' ↻'
    $('shoeChoice').textContent = 'Shoes: ' + runnerShoes[runnerShoe].name + ' ↻'
    $('pantsChoice').textContent = 'Pants: ' + runnerPants[runnerPantsChoice].name + ' ↻'
    $('hatChoice').textContent = 'Hat: ' + runnerHats[runnerHat].name + ' ↻'
    $('bagShapeChoice').textContent =
      'Bag style: ' + ['Classic', 'Sport', 'Trail'][runnerBagShape] + ' ↻'
    $('runnerUnlock').textContent = 'Unlock more styles by running. Outfits do not change your score.'
  }
  $('shirtChoice').onclick = () => {
    focusRunner('shirt')
    runnerShirt = (runnerShirt + 1) % runnerLooks.length
    while (runnerLooks[runnerShirt].level > runnerLevel())
      runnerShirt = (runnerShirt + 1) % runnerLooks.length
    applyRunnerLook()
    saveRunner()
    refreshLocker()
  }
  $('bagChoice').onclick = () => {
    focusRunner('bag')
    runnerBag = (runnerBag + 1) % runnerBags.length
    while (runnerBags[runnerBag].level > runnerLevel()) runnerBag = (runnerBag + 1) % runnerBags.length
    applyRunnerLook()
    saveRunner()
    refreshLocker()
  }
  $('styleChoice').onclick = () => {
    focusRunner('jacket')
    runnerStyle = (runnerStyle + 1) % runnerStyles.length
    while (runnerStyles[runnerStyle].level > runnerLevel())
      runnerStyle = (runnerStyle + 1) % runnerStyles.length
    applyRunnerLook()
    saveRunner()
    refreshLocker()
  }
  $('shoeChoice').onclick = () => {
    focusRunner('shoes')
    runnerShoe = (runnerShoe + 1) % runnerShoes.length
    while (runnerShoes[runnerShoe].level > runnerLevel())
      runnerShoe = (runnerShoe + 1) % runnerShoes.length
    applyRunnerLook()
    saveRunner()
    refreshLocker()
  }
  refreshLocker()
  $('pantsChoice').onclick = () => {
    focusRunner('shoes')
    do {
      runnerPantsChoice = (runnerPantsChoice + 1) % runnerPants.length
    } while (runnerPants[runnerPantsChoice].level > runnerLevel())
    applyRunnerLook()
    saveRunner()
    refreshLocker()
  }
  $('hatChoice').onclick = () => {
    focusRunner('hat')
    do {
      runnerHat = (runnerHat + 1) % runnerHats.length
    } while (runnerHats[runnerHat].level > runnerLevel())
    applyRunnerLook()
    saveRunner()
    refreshLocker()
  }
  $('bagShapeChoice').onclick = () => {
    focusRunner('bag')
    do {
      runnerBagShape = (runnerBagShape + 1) % 3
    } while ((runnerBagShape === 1 && runnerLevel() < 3) || (runnerBagShape === 2 && runnerLevel() < 7))
    applyRunnerLook()
    saveRunner()
    refreshLocker()
  }
  $('fullView').onclick = () => focusRunner('full')

  btn('✓ Done', menu, true)
}
