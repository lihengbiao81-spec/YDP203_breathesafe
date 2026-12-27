// Use the space between the title and bottom tray for the 3D preview.
// A view offset keeps the runner upright even on short phone screens.
let trayHeight = 0,
  titleHeight = 0
const measurePreview = new ResizeObserver(() => {
  trayHeight = panel.offsetHeight + (parseFloat(getComputedStyle(panel).bottom) || 0)
  titleHeight = $('title').offsetHeight + document.querySelector('nav').offsetHeight
})
for (const el of [panel, $('title'), document.querySelector('nav')]) measurePreview.observe(el)
function render(t) {
  requestAnimationFrame(render)
  if (document.hidden) return
  // Don't halve 60/90 Hz displays because of small rAF timestamp variations.
  // Only skip sub-10 ms callbacks on very high-refresh mobile displays.
  if (phone.matches && mode === 'run' && t - last < 10) return
  if (
    mode !== 'run' &&
    clock - endAt > 0.65 &&
    t - last < (mode === 'locker' || mode === 'menu' ? 30 : 65)
  )
    return
  const elapsed = t - last
  updateRunQuality(mode === 'run', elapsed)
  let dt = Math.min(0.09, elapsed / 1000)
  last = t
  clock += dt
  if (mode === 'run') step(dt)
  dtForLocker = Math.min(1, dt * 11)
  let intro = mode === 'menu' || mode === 'guide' || mode === 'locker',
    indoors = indoor || (endless ? d % 520 >= 280 : d >= 300)
  let haze = indoors
    ? 0
    : Math.max(
        station?.API > 50 && !intro && !indoor ? 0.22 : 0,
        Math.min(1, ((endless ? d % 520 : d) - 140) / 110),
      )
  if (!intro && !indoors && routePhase(d) === 'haze') haze = Math.min(0.56, Math.max(haze, 0.33))
  scene.background.copy(sky).lerp(smog, haze)
  if (indoors) {
    scene.fog.color.setHex(0xffefd1)
    scene.background.copy(scene.fog.color)
  } else {
    scene.fog.color.setHex(0xc9f4fa).lerp(smog, haze)
    dome.material.color.setRGB(1, 1, 1).lerp(smog, haze)
  }
  scene.fog.far = indoors ? 46 : 70 - haze * 39
  land.position.z = street.position.z = hall.position.z = (d % 30) + 10
  street.visible = !indoors
  hall.visible = indoors
  const district = intro
    ? 0
    : endless
      ? d % 520 >= 280
        ? Math.max(3, zoneAt(d % 520))
        : zoneAt(d % 520)
      : zoneAt(d)
  campusLife(district, indoors, intro)
  for (let i = 0; i < 6; i++) {
    decor[i].visible = i === district && !(indoors && i === 2)
    decor[i].position.z = land.position.z
    boards[i].visible =
      !intro &&
      !entry.visible &&
      !(finishArch.visible && d > 531) &&
      land.position.z < 33.6 &&
      i === district &&
      !(indoors && i === 2)
    const board = boards[i]
    if (board.visible) {
      board.position.z = land.position.z - 29.75
      const close = smooth((board.position.z + 9) / 12)
      board.position.y = 5.19 + close * 0.32
      board.scale.set(5.2 - close * 2, 1.06 - close * 0.392, 1)
    }
  }
  const visibleDepth = Math.min(58, scene.fog.far - 3)
  for (let o of objects) {
    let z = d - o.d
    o.p.visible = !intro && !o.done && z > -visibleDepth && z < 1
    if (!o.p.visible) continue
    o.p.position.set(o.lan * 2.2, o.kind === 'item' ? 1.18 + Math.sin(clock * 4 + o.d) * 0.12 : 0, z)
    if (o.moving && !gentle.matches) animateHazard(o, clock + o.d)
    if (o.kind === 'item') o.p.rotation.y = gentle.matches ? 0 : Math.sin(clock * 3) * 0.53
  }
  if (mode === 'guide') prepareRig()
  raceView(!intro)
  pose(intro)
  curve()
  shadow.material.opacity = 0.52 - player.position.y * 0.17
  shadow.position.x = player.position.x
  shadow.scale.x = 1.88 - player.position.y * 0.32
  camX += (player.position.x - camX) * (1 - Math.exp(-12 * dt))
  const kick = gentle.matches
    ? 0
    : mode === 'lost'
      ? 0.24 * Math.max(0, 1 - (clock - endAt) / 0.32)
      : 0
  const fov = Number(app.dataset.fov) + (endless && !intro && !gentle.matches ? (pace(d) - 1) * 4 : 0)
  if (Math.abs(cam.fov - fov) > 0.04) {
    cam.fov = fov
    cam.updateProjectionMatrix()
  }
  if (mode === 'locker')
    lockerDistance += (lockerDistanceTarget - lockerDistance) * Math.min(1, dt * 9)
  if (intro) {
    const locker = mode === 'locker'
    const top = titleHeight || (locker ? 52 : 165)
    const bottom = mode === 'guide' ? prevHeight : prevHeight - (trayHeight || 298)
    const room = Math.max(0.14 * prevHeight, bottom - top - 14)
    const distance = Math.max(4.1, (1.57 * prevHeight) / (room * Math.tan((cam.fov * Math.PI) / 360)))
    const lift = Math.round((prevHeight - top - bottom) * 0.5)
    if (
      !cam.view?.enabled ||
      cam.view.offsetY !== lift ||
      cam.view.fullHeight !== prevHeight ||
      cam.view.fullWidth !== prevWidth
    )
      cam.setViewOffset(prevWidth, prevHeight, 0, lift, prevWidth, prevHeight)
    const z = locker ? lockerDistance * Math.max(1, distance / 4.85) : distance
    cam.position.set(0, locker ? lockerFocusY + (lockerFocus === 'shoes' ? 0.734 : 0.19) : 2.52, z)
    cam.lookAt(0, locker ? lockerFocusY : 1.49, 0)
  } else {
    if (cam.view?.enabled) cam.clearViewOffset()
    const bob = gentle.matches ? 0 : 0.065 * Math.sin((Math.PI * landing) / 0.2)
    cam.position.set(camX * 0.35, 4.32 - bob, 7.7 - kick)
    cam.lookAt(camX * 0.26, 1.84, -4.4)
  }
  // Keep the horizon level: the distant road curves subtly without camera roll.
  scene.matrixWorldAutoUpdate = mode !== 'run'
  if (!scene.matrixWorldAutoUpdate) updateVisibleWorld(scene)
  renderer.render(scene, cam)
}
menu()
if (new URLSearchParams(location.search).get('daily') === '1') instructions(false, true)
requestAnimationFrame(render)
