function render(t) {
  requestAnimationFrame(render)
  if (document.hidden) return
  if (phone.matches && mode === 'run' && t - last < 15) return
  if (mode !== 'run' && clock - endAt > 0.65 && t - last < (mode === 'locker' ? 30 : 65)) return
  let dt = Math.min(0.09, (t - last) / 1000)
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
  scene.fog.color.copy(scene.background)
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
      i === district &&
      !(indoors && i === 2)
    boards[i].position.z = land.position.z - 29.75
  }
  for (let o of objects) {
    let z = d - o.d
    o.p.visible = !intro && !o.done && z > -58 && z < 1
    if (!o.p.visible) continue
    o.p.position.set(o.lan * 2.2, o.kind === 'item' ? 1.18 + Math.sin(clock * 4 + o.d) * 0.12 : 0, z)
    if (o.moving && !gentle.matches) animateHazard(o, clock + o.d)
    if (o.kind === 'item') o.p.rotation.y = Math.sin(clock * 3) * 0.7
  }
  pose(intro)
  curve()
  shadow.material.opacity = 0.35 - player.position.y * 0.11
  shadow.position.x = player.position.x
  shadow.scale.x = 1.35 - player.position.y * 0.27
  camX += (player.position.x - camX) * (1 - Math.exp(-12 * dt))
  const kick = gentle.matches ? 0 : mode === 'lost' ? 0.24 * Math.max(0, 1 - (clock - endAt) / 0.32) : 0
  const fov = Number(app.dataset.fov) + (endless && !intro && !gentle.matches ? (pace(d) - 1) * 4 : 0)
  if (Math.abs(cam.fov - fov) > 0.04) {
    cam.fov = fov
    cam.updateProjectionMatrix()
  }
  if (mode === 'locker') lockerDistance += (lockerDistanceTarget - lockerDistance) * Math.min(1, dt * 9)
  cam.position.set(
    intro ? 0 : camX * 0.35,
    mode === 'locker'
      ? lockerFocusY + 0.18
      : intro
        ? 2.7
        : 3.75 - (gentle.matches ? 0 : 0.065 * Math.sin((Math.PI * landing) / 0.2)),
    mode === 'locker' ? lockerDistance : intro ? 5.4 : 7.7 - kick,
  )
  cam.lookAt(
    intro ? 0 : camX * 0.26,
    mode === 'locker' ? lockerFocusY : intro ? 0.94 : 0.78,
    intro ? 0 : -4.4,
  )
  // Keep the horizon level: the distant road curves subtly without camera roll.
  renderer.render(scene, cam)
}
menu()
if (new URLSearchParams(location.search).get('daily') === '1') instructions(false, true)
requestAnimationFrame(render)
