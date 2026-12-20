function routePhase(m) {
  const local = endless ? m % 520 : m
  if (local >= 300) return 'indoor'
  if (local >= 140) return 'haze'
  return 'campus'
}
function routeSpeed(m) {
  const phase = routePhase(m)
  return (phase === 'indoor' ? 0.77 : phase === 'haze' ? 0.94 : 1) * (activeEvent === 'calm' ? 0.79 : 1)
}
function newCourse() {
  let seed = Number(dayKey.split('-').join(''))
  const rand = daily
    ? () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
      }
    : Math.random
  const shuffle = (a) => mixUp(a, rand)
  let supplies = shuffle(original.filter((o) => o.kind === 'item')),
    traps = shuffle(original.filter((o) => o.kind !== 'item'))
  gates = [75 + rand() * 21, 232 + rand() * 36, 393 + rand() * 40]
  let ends = [0, ...gates, 570],
    name
  if (daily) trackName = 'Daily · ' + dayKey
  else {
    do {
      name = Math.floor(rand() * 9000) + 1000
    } while (name === lastRoute)
    lastRoute = name
    trackName = 'Route ' + name
  }
  bends = Array.from({ length: 13 }, () => rand() * 2 - 1)
  let lastLane = 0
  for (let stage = 0; stage < 4; stage++) {
    let sequence = [],
      pairs = [0, 1, 2, 3][stage],
      count = [3, 8, 8, 11][stage],
      gifts = [5, 4, 3, 3][stage]
    for (let i = 0; i < count - pairs; i++) sequence.push(i < pairs ? 2 : 1)
    for (let i = 0; i < gifts - (stage === 0 ? 1 : 0); i++) sequence.push(0)
    shuffle(sequence)
    if (!stage) sequence.unshift(0)
    let lo = ends[stage] + (stage ? 6 : 21),
      hi = ends[stage + 1] - 6,
      spacing = (hi - lo) / (sequence.length - 1)
    sequence.forEach((n, i) => {
      const dist =
        lo + i * spacing + (i && i < sequence.length - 1 ? (rand() - 0.5) * Math.min(3, spacing - 8) : 0)
      const lanes = shuffle([-1, 0, 1])
      let open = lanes.find((l) => Math.abs(l - lastLane) <= 1)
      if (!n) {
        let item = supplies.pop()
        if (!stage && !i) open = 0
        Object.assign(item, { lan: open, d: dist, done: false })
      } else {
        for (let l of lanes.filter((v) => v !== open).slice(0, n))
          Object.assign(traps.pop(), { lan: l, d: dist, done: false })
      }
      lastLane = open
    })
  }
  objects.sort((a, b) => a.d - b.d)
}
let bends = Array(13).fill(0)
const roads = new Set()
for (let p of [
  land,
  hall,
  street,
  shuttle,
  entry,
  finishArch,
  ...passers.map((a) => a.root),
  ...decor,
  ...boards,
  ...objects.map((o) => o.p),
])
  p.traverse((m) => {
    if (!m.isMesh) return
    m.frustumCulled = false
    if (roads.has(m.material)) return
    roads.add(m.material)
    m.material.onBeforeCompile = (shader) => {
      shader.uniforms.campusBend = bend
      shader.uniforms.campusSway = sway
      shader.vertexShader =
        'uniform float campusBend; uniform float campusSway;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
  float zRoad=clamp(-mvPosition.z-8.5,0.0,60.0);
  mvPosition.x+=smoothstep(0.0,12.0,zRoad)*(campusBend*zRoad*zRoad*.00038);
  gl_Position=projectionMatrix*mvPosition;`,
        )
    }
  })
function curve() {
  const a = d / 50,
    n = Math.floor(a),
    i = n % 12,
    f = (1 - Math.cos((a - n) * Math.PI)) / 2
  const bendAt = (k) =>
    [0, 0.55, 0.2, -0.48, -0.26, 0.44, 0.16, -0.42, -0.18, 0.38, 0.12, 0, 0][k] + bends[k] * 0.07
  const k = endless ? (i + 1) % 12 : i + 1
  bend.value = (bendAt(i) * (1 - f) + bendAt(k) * f) * smooth(d / 45) * (gentle.matches ? 0.4 : 1)
  sway.value = 0
}

// Post-run learning feedback. Shown only after a run ends, never during gameplay.
