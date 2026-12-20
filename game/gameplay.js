function updateGameplayVariety(previous) {
  const m = endless ? d % 520 : d
  const stage = endless ? Math.min(5, Math.floor(m / 95)) : zoneAt(d)
  const stageCycle = endless ? Math.floor(d / 520) : 0
  const stageId = stageCycle * 6 + stage
  if (stageId !== stageSeen) {
    stageSeen = stageId
    // Stage changes remain visible in the compact HUD; no large toast.
  }
  // Temporary actions, rather than duplicating the three route environments.
  const eventCycle = Math.floor(d / 175)
  if (eventCycle !== eventSeen) {
    eventSeen = eventCycle
    const types = ['supplies', 'calm', 'crosswind']
    // Daily challenge stays reproducible for everyone on the same date.
    const offset = daily ? Number(dayKey.replace(/-/g, '')) % 3 : runKey % 3
    activeEvent = types[(eventCycle + offset) % 3]
    eventUntil = d + 95
    if (d > 55)
      toast(
        activeEvent === 'supplies'
          ? 'SUPPLY PICKUP'
          : activeEvent === 'calm'
            ? 'SLOW & STEADY'
            : 'CROSSWIND',
        1.3,
      )
  }
  if (d > eventUntil) activeEvent = 'normal'
}
let hudParts
function updateHud(stage) {
  const hud = $('hud')
  if (!hudParts || hudParts.endless !== endless) {
    hud.innerHTML =
      '<div class=row><span></span><strong></strong><span style="text-align:right;color:#ffda80"></span></div><progress></progress><div></div>'
    const [label, points, mult] = hud.firstElementChild.children
    if (!endless) {
      label.style.flex = '2'
      mult.remove()
    }
    const progress = hud.children[1]
    progress.max = endless ? 500 : 570
    hudParts = { endless, label, points, mult, progress, details: hud.lastElementChild }
  }
  const { label, points, mult, progress, details } = hudParts
  const name = endless
    ? '∞ Endless'
    : '0' + (stage + 1) + ' · ' + (indoor && stage === 2 ? 'Indoor Link' : zones[stage])
  if (label.textContent !== name) label.textContent = name
  points.textContent = score().toLocaleString() + ' pts' + (endless ? '' : ' · ×' + scoreMultiplier())
  if (endless) mult.textContent = 'Score ×' + scoreMultiplier()
  progress.value = endless ? d % 500 : d
  details.textContent = [
    lastTick + ' m',
    items + ' items',
    endless ? clear + ' avoided' : combo + ' combo',
  ].join(endless ? '   ·   ' : '   /   ')
}
function step(dt) {
  const previous = d
  if (endless) {
    const speed = pace(d) * routeSpeed(d)
    d += dt * 8.6 * speed
    stridePhase += dt * 14.36 * Math.sqrt(speed)
    extendRoad()
  } else d = Math.min(570, d + dt * 8.6 * routeSpeed(d))
  soundscape(previous, d)
  safetyCue(previous, d)
  landing = Math.max(0, landing - dt)
  const airborne = jump > 0
  if (fastDrop && jump > 0.44) jump = 0.88 - jump
  jump = Math.max(0, jump - dt * (fastDrop ? 3.8 : 1))
  slide = Math.max(0, slide - dt)
  hit = Math.max(0, hit - dt)
  if (airborne && !jump) {
    landing = 0.2
    brush(620, 0.17, 0.095)
    fastDrop = false
  }

  if (!jump && !slide && queued >= 0) move(queued)
  let x = player.position.x
  player.position.x = x + (1 - Math.exp(-(activeEvent === 'crosswind' ? 7 : 15) * dt)) * (lane * 2.2 - x)
  player.position.y = 1.75 * Math.sin((jump / 0.88) * Math.PI)
  if (clock > toastEnd && $('tip').firstChild) $('tip').replaceChildren()
  for (let o of objects) {
    if (o.done || o.d > d) continue
    o.done = true
    let close = Math.abs(player.position.x - o.lan * 2.2) <= 1.12
    if (o.kind === 'item') {
      if (close || (activeEvent === 'supplies' && Math.abs(player.position.x - o.lan * 2.2) <= 2.55)) {
        items++
        note([587, 740, 880, 988, 1175][(items - 1) % 5], 0.32)
        toast(icons[o.j] + ' +100', 0.85)
      }
    } else if (
      !close ||
      (o.kind === 'jump' && player.position.y > 0.78) ||
      (o.kind === 'slide' && duckAmount() > 0.78)
    ) {
      clear++
      combo++
      if (clear % 5 === 0) toast('SCORE ×' + scoreMultiplier() + '!', 1.1)
      note(440, 0.08, 550, 0.012)
    } else {
      return crash(o)
    }
  }
  updateGameplayVariety(previous)
  if (endless) {
    if (Math.floor(d) !== lastTick) {
      lastTick = Math.floor(d)
      updateHud()
      if (lastTick >= 500 && Math.floor(lastTick / 500) > Math.floor(previous / 500))
        toast(Math.floor(d / 500) * 500 + ' m!', 1)
    }
    return
  }
  if (d >= 570) return finish()
  let stage = zoneAt(d)
  if (Math.floor(d) !== lastTick) {
    lastTick = Math.floor(d)
    updateHud(stage)
  }
}
let last = 0,
  smog = new T.Color(0xdcc6a0),
  sky = new T.Color(0xa8e6e4)
