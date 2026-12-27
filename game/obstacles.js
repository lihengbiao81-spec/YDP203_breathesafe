// Keep the original item, jump, slide and lane-change slots in both course modes.
// Cycle only the lane-change slots so their spacing cannot skip one of the models.
let hazardIndex = 0
const signs = {
  dust: ['DUST', '#9e500b', 2.81],
  exhaust: ['EXHAUST', '#145978', 2.62],
  smoke: ['SMOKE', '#633951', 3.15],
  jump: ['JUMP ↑', '#ac371b', 1.22],
  slide: ['SLIDE ↓', '#164785', 2.16],
}
function buildHazard(p, kind) {
  const moving = group(p)
  const sides = [-1, 1]
  if (kind === 'dust') {
    // A corkscrew of sand, stones and windblown scraps.
    for (let i = 0; i < 32; i++) {
      const t = i / 31,
        a = t * 16,
        r = 0.11 + 0.59 * t
      const puff = shape(
        moving,
        [0xffc453, 0xe18c29, 0xffdf88][Math.floor(i / 4) % 3],
        Math.cos(a) * r,
        0.22 + 2 * t,
        Math.sin(a) * r,
        0.46,
        0.37,
        0.55 + 0.26 * t,
        ball,
      )
      puff.rotation.y = -a
      if (i % 3 === 0) {
        shape(
          moving,
          i % 2 ? 0x95532b : cream,
          0.91 * Math.sin(a),
          0.31 + 2 * t,
          0.89 * Math.cos(a),
          0.135,
          0.126,
          0.105,
          box,
          a,
        )
      }
    }
    for (let i = 0; i < 7; i++)
      shape(p, 0xda8b37, 0.52 * Math.cos(i), 0.13, 0.43 * Math.sin(i), 0.55, 0.26, 0.46, ball)
  } else if (kind === 'exhaust') {
    // Rear of the campus shuttle, with a pair of tailpipes.
    shape(p, 0xffbe34, 0, 1.24, 0, 1.81, 1.86, 1.19, soft)
    shape(p, 0x143659, 0, 1.54, 0.584, 1.59, 0.87, 0.11, soft)
    shape(p, 0x387c98, 0, 1.55, 0.644, 1.41, 0.69, 0.035, soft)
    shape(p, 0xa0eaf1, -0.32, 1.55, 0.67, 0.13, 0.67, 0.035, box, -0.49)
    shape(p, navy, 0, 0.47, 0.6, 1.86, 0.18, 0.18, soft)
    shape(p, cream, 0, 0.79, 0.609, 0.56, 0.206, 0.055, soft)
    shape(p, 0xffdf80, 0, 2.17, 0, 1.36, 0.13, 0.85, soft)
    for (const s of sides) {
      shape(p, 0x22314a, s * 0.63, 0.29, 0, 0.36, 0.55, 0.77, soft)
      shape(p, 0xe74138, s * 0.69, 0.824, 0.612, 0.256, 0.375, 0.085, soft)
      shape(p, 0xffedbd, s * 0.69, 0.758, 0.662, 0.18, 0.093, 0.035)
      shape(p, 0x415166, s * 0.49, 0.32, 0.64, 0.22, 0.22, 0.3, tube).rotation.x = Math.PI / 2
      shape(p, 0x101a32, s * 0.49, 0.32, 0.796, 0.16, 0.16, 0.035, tube).rotation.x = Math.PI / 2
      for (let i = 0; i < 4; i++) {
        const size = 0.21 + i * 0.095
        shape(
          moving,
          [0x415779, 0x627caa, 0x8baacf, 0xbacfe3][i],
          s * (0.49 + i * 0.061),
          i * i * 0.056,
          i * 0.194,
          size,
          size,
          size,
          ball,
        )
      }
    }
    moving.position.set(0, 0.32, 0.855)
  } else if (kind === 'smoke') {
    shape(p, 0xb74331, 0, 0.51, 0, 1.14, 0.97, 1.14, tube)
    for (const h of [0.105, 0.51, 0.94]) shape(p, 0x373249, 0, h, 0, 1.19, 0.088, 1.19, tube)
    shape(p, 0xff962e, 0, 0.997, 0, 1.04, 0.05, 1.04, tube)
    for (let i = 0; i < 7; i++)
      shape(p, i % 2 ? gold : red, 0.4 * Math.sin(i), 1.06, 0.4 * Math.cos(i), 0.19, 0.49, 0.19, cone)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.39,
        w = 0.57 + i * 0.049
      shape(
        moving,
        [0x292537, 0x44384a, 0x625766, 0x806f78][Math.floor(i / 3)],
        0.405 * Math.cos(a),
        0.26 + i * 0.095,
        0.32 * Math.sin(a),
        w,
        w * 0.89,
        w,
        ball,
      )
    }
    moving.position.y = 1.04
  } else if (kind === 'jump') {
    for (const s of sides) {
      shape(p, navy, s * 0.735, 0.09, 0, 0.38, 0.17, 0.63, soft)
      shape(p, red, s * 0.735, 0.404, 0, 0.18, 0.684, 0.19, soft)
      shape(p, gold, s * 0.735, 0.886, 0, 0.162, 0.152, 0.162, ball)
    }
    shape(p, 0xf95728, 0, 0.6, 0, 1.97, 0.45, 0.22, soft)
    for (const x of [-0.71, -0.24, 0.24, 0.71])
      shape(p, cream, x, 0.6, 0.116, 0.21, 0.413, 0.029, box, -0.38)
  } else {
    for (const s of sides) {
      shape(p, 0x143877, s * 0.89, 0.79, 0, 0.185, 1.58, 0.29, soft)
      shape(p, 0x2384dc, s * 0.89, 0.19, 0, 0.305, 0.37, 0.48, soft)
      for (const h of [0.55, 0.95]) shape(p, mint, s * 0.89, h, 0, 0.19, 0.115, 0.3)
    }
    shape(p, 0x145db3, 0, 1.52, 0, 1.97, 0.45, 0.33, soft)
    for (const x of [-0.57, 0, 0.57])
      for (const s of sides)
        shape(p, 0x87ffed, x + s * 0.105, 1.52, 0.177, 0.325, 0.089, 0.03, box, s * 0.66)
  }
  // Batch separately to keep only the moving elements animated.
  p.remove(moving)
  batch(p)
  if (!moving.children.length) return null
  batch(moving)
  p.add(moving)
  return moving
}
function animateHazard(o, t) {
  const part = o.moving
  if (o.kind === 'dust') part.rotation.y = -2.9 * t
  if (o.kind === 'exhaust') {
    const pulse = 0.5 + 0.5 * Math.sin(6 * t)
    part.scale.set(1, 0.82 + 0.26 * pulse, 0.8 + 0.32 * pulse)
    part.position.z = 0.855 + 0.083 * pulse
  }
  if (o.kind === 'smoke') {
    part.rotation.y = t * 0.62
    part.rotation.z = 0.105 * Math.sin(t * 2)
    part.scale.y = 0.95 + 0.073 * Math.sin(t * 3)
  }
}
function pickup(p, j) {
  shape(p, gold, 0, 0, 0, 1, 1, 1, new T.TorusGeometry(0.67, 0.06, 7, 24))
  if (j === 0) {
    shape(p, 0x39b6ea, 0, 0, 0, 0.31, 0.72, 0.33)
    shape(p, white, 0.12, -0.26, 0, 0.52, 0.22, 0.35)
    shape(p, navy, 0, 0.38, 0, 0.27, 0.13, 0.3)
  }
  if (j === 1 || j === 2) {
    shape(p, navy, 0, 0, 0, 0.56, 0.86, 0.12)
    shape(p, j === 1 ? mint : white, 0, 0, 0.07, 0.46, 0.71, 0.05)
    for (let v of [-0.16, 0, 0.16]) shape(p, green, 0, v, 0.11, 0.33, 0.053, 0.03)
  }
  if (j === 3) {
    shape(p, 0x56ddfa, 0, 0, 0, 0.41, 0.74, 0.4, tube)
    shape(p, white, 0, 0, 0, 0.43, 0.32, 0.43, tube)
    shape(p, green, 0, 0.4, 0, 0.24, 0.14, 0.24)
  }
  if (j === 4) {
    shape(p, red, 0, 0, 0, 0.85, 0.65, 0.35)
    for (let k of [0, 1]) shape(p, white, 0, 0, 0.19, k ? 0.13 : 0.45, k ? 0.45 : 0.13, 0.04)
  }
  batch(p)
}
// Reuse the geometry and textures of the ten unique models. Each slot
// still has its own transforms for animation and its own collision state.
const models = new Map()
function obstacle(i) {
  let p = group(scene),
    kind =
      i % 3 === 0
        ? 'item'
        : ['jump', 'slide', 'hazard', 'jump', 'hazard', 'slide'][Math.floor(i / 3) % 6],
    j = Math.floor(i / 3) % 5
  if (i % 3 === 2)
    kind = ['hazard', 'jump', 'slide', 'hazard', 'slide', 'jump'][Math.floor(i / 3) % 6]
  if (kind === 'hazard') kind = ['dust', 'exhaust', 'smoke'][hazardIndex++ % 3]
  const id = kind === 'item' ? j : kind
  if (!models.has(id)) {
    if (kind === 'item') pickup(p, j)
    else {
      const animated = buildHazard(p, kind)
      if (animated) animated.name = 'motion'
      const [label, color, height] = signs[kind]
      sign(p, label, 0, height, 0.36, 1.95, color)
    }
    models.set(id, p)
  } else p.copy(models.get(id))
  const moving = p.getObjectByName('motion')
  objects.push({ p, kind, moving, j, d: 24 + i * 12, lan: 0 })
}
for (let i = 0; i < 45; i++) obstacle(i)
let mode = 'menu',
  avatar = new URLSearchParams(location.search).get('runner') === 'b' ? 1 : 0,
  d = 0,
  lane = 0,
  jump = 0,
  slide = 0,
  items = 0,
  clear = 0,
  combo = 0,
  clock = 0,
  session,
  station,
  indoor = false,
  sfx = false,
  audio,
  toastEnd = 0,
  hit = 0,
  lastTick = -1,
  best = 0,
  runKey = 0,
  ready = false
applyRunnerLook()
const api = 'https://qsppkxgfuctphowcubmc.supabase.co/rest/v1/rpc/bs_dash',
  key = 'sb_publishable_3mtX5rIK-WEVmY3OiFkNOg_vudqcu93'
