// Keep the original item, jump, slide and lane-change slots in both course modes.
// Cycle only the lane-change slots so their spacing cannot skip one of the models.
let hazardIndex = 0
const signs = {
  dust: ['DUST', '#9e500b', 2.81],
  exhaust: ['EXHAUST', '#145978', 2.72],
  smoke: ['SMOKE', '#633951', 3.29],
  jump: ['JUMP ↑', '#ac371b', 1.346],
  slide: ['SLIDE ↓', '#164785', 2.25],
}
function buildHazard(p, kind) {
  const moving = group(p)
  const sides = [-1, 1]
  if (kind === 'dust') {
    // A corkscrew of sand, stones and windblown scraps.
    for (let k = 0; k < 4; k++) {
      const ring = shape(
        moving,
        k % 2 ? 0xffb322 : 0xffd265,
        0,
        0.44 + k * 0.493,
        0,
        0.41 + k * 0.227,
        0.41 + k * 0.227,
        1,
        halo,
      )
      ring.rotation.x = Math.PI / 2 + 0.174
      ring.rotation.y = k * 0.091
    }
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
    shape(p, 0xffdf80, 0, 2.166, 0, 1.68, 0.153, 1.08, soft)
    shape(p, 0x183c58, 0, 0.781, 0.647, 0.373, 0.082, 0.016, soft)
    shape(p, 0xef4935, 0, 2.062, 0.572, 0.612, 0.093, 0.11, soft)
    shape(p, cream, 0, 1.067, 0.603, 1.716, 0.095, 0.07, soft)
    shape(p, 0x103754, 0.237, 1.389, 0.711, 0.646, 0.053, 0.037, box, 0.306)
    shape(p, 0x92e3f4, -0.112, 1.55, 0.671, 0.056, 0.666, 0.027, box, -0.49)
    for (const s of sides) {
      shape(p, navy, s * 0.929, 1.578, 0.092, 0.218, 0.326, 0.164, soft)
      shape(p, 0xffe37c, s * 0.694, 0.824, 0.661, 0.163, 0.081, 0.035, soft)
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
    shape(p, 0xffca32, 0, 0.505, 0.575, 0.438, 0.438, 0.075, box, Math.PI / 4)
    shape(p, navy, 0, 0.571, 0.618, 0.066, 0.19, 0.022, soft)
    shape(p, navy, 0, 0.401, 0.618, 0.078, 0.079, 0.027, ball)
    shape(p, 0xb74331, 0, 0.51, 0, 1.14, 0.97, 1.14, tube)
    for (const h of [0.105, 0.51, 0.94]) shape(p, 0x373249, 0, h, 0, 1.19, 0.088, 1.19, tube)
    shape(p, 0xff962e, 0, 0.997, 0, 1.04, 0.05, 1.04, tube)
    for (let i = 0; i < 7; i++) {
      shape(
        p,
        i % 2 ? gold : red,
        0.4 * Math.sin(i),
        1.12,
        0.4 * Math.cos(i),
        0.279,
        0.548,
        0.271,
        cone,
        0.23 * Math.sin(i),
      )
      shape(
        moving,
        gold,
        0.603 * Math.sin(i),
        0.38 + (i % 3) * 0.26,
        0.607 * Math.cos(i),
        0.067,
        0.121,
        0.069,
        ball,
      )
    }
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
  } else {
    // Use the same illuminated studs on the red hurdle and the blue gate.
    const hurdle = kind === 'jump'
    const y = hurdle ? 0.583 : 1.568
    const color = hurdle ? 0xff4521 : 0x1475ef
    const trim = hurdle ? 0xbc2711 : 0x1c397b
    const arrow = hurdle ? 0xfff6c1 : 0x90ffef
    const x = hurdle ? 0.797 : 0.881
    for (const s of sides) {
      shape(p, navy, s * x, 0.103, 0, 0.379, 0.204, 0.631, soft)
      shape(p, trim, s * x, y * 0.5, 0, 0.211, y, 0.253, soft)
      shape(p, color, s * x, 0.256, 0, 0.311, 0.153, 0.496, soft)
      shape(p, trim, s * x, y + 0.206, 0, 0.316, 0.198, 0.37, soft)
      shape(p, arrow, s * x, y + 0.32, 0, 0.202, 0.196, 0.213, ball)
      if (!hurdle) for (const h of [0.641, 1.06]) shape(p, mint, s * x, h, 0, 0.231, 0.137, 0.267)
    }
    shape(p, trim, 0, y, 0, 2.006, 0.548, 0.357, soft)
    shape(p, color, 0, y + 0.021, 0.09, 1.972, 0.443, 0.219, soft)
    for (const a of [-0.534, 0, 0.534])
      for (const s of sides)
        shape(
          p,
          arrow,
          a + s * 0.109,
          y + 0.005,
          0.213,
          0.344,
          0.12,
          0.042,
          box,
          s * (hurdle ? -0.657 : 0.657),
        )
    for (const s of sides) shape(p, cream, s * 0.877, y, 0.211, 0.089, 0.087, 0.031, ball)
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
// A double lip catches the light as each ring turns. The small glints are
// part of the same model, so they do not need a sprite layer or a bloom pass.
const halo = new T.TorusGeometry(0.705, 0.084, 5, 22)
function pickup(p, j) {
  shape(p, 0xffa315, 0, 0, 0, 1, 1, 1, halo)
  shape(p, 0xffdf3e, 0, 0, 0.055, 0.995, 0.995, 0.59, halo)
  for (const s of [-1, 1]) {
    for (const flip of [true, false])
      shape(
        p,
        0xfffce1,
        s * 0.512,
        s * 0.488,
        0.122,
        flip ? 0.076 : 0.306,
        flip ? 0.341 : 0.081,
        0.049,
        ball,
      )
  }
  if (j === 0) {
    // Reliever canister and mouthpiece
    shape(p, 0x0085d8, -0.043, -0.043, 0, 0.382, 0.719, 0.391, soft)
    shape(p, 0x104774, -0.043, 0.247, 0, 0.386, 0.086, 0.395, soft)
    shape(p, 0xc2efff, -0.043, 0.365, 0, 0.304, 0.176, 0.313, tube)
    shape(p, white, 0.12, -0.263, 0, 0.632, 0.256, 0.417, soft)
    shape(p, 0x1ec5c5, 0.389, -0.258, 0, 0.119, 0.266, 0.429, soft)
    shape(p, white, -0.043, 0.056, 0.199, 0.211, 0.21, 0.036, ball)
    shape(p, 0x0bb4ae, -0.043, 0.056, 0.215, 0.107, 0.111, 0.021, ball)
  } else if (j === 1) {
    // Phone with the air-quality reading
    shape(p, 0x163957, 0, 0, 0, 0.594, 0.974, 0.143, soft)
    shape(p, 0x6ff4d4, 0, 0, 0.072, 0.494, 0.816, 0.055, soft)
    shape(p, navy, 0, 0.389, 0.104, 0.19, 0.069, 0.021, soft)
    shape(p, white, 0, 0.124, 0.091, 0.31, 0.303, 0.077, ball)
    shape(p, 0xf7ba34, 0, 0.122, 0.128, 0.193, 0.195, 0.022, ball)
    for (let i = 0; i < 3; i++)
      shape(
        p,
        0x096d7b,
        (i - 1) * 0.119,
        -0.238 + i * 0.032,
        0.11,
        0.086,
        0.116 + i * 0.065,
        0.024,
        soft,
      )
  } else if (j === 2) {
    // Action plan on a clipboard
    shape(p, 0xe96e24, 0, 0, 0, 0.677, 0.904, 0.133, soft)
    shape(p, cream, 0, 0, 0.066, 0.571, 0.791, 0.038, soft)
    shape(p, 0x184a64, 0, 0.382, 0.097, 0.33, 0.153, 0.071, soft)
    for (let i = 0; i < 3; i++) {
      const y = 0.166 - i * 0.18
      shape(p, [0x02aa6d, 0xffb005, red][i], -0.172, y, 0.093, 0.114, 0.113, 0.028, soft)
      shape(p, navy, 0.079, y, 0.096, 0.237, 0.054, 0.026, soft)
    }
  } else if (j === 3) {
    shape(p, 0x1ca3ed, 0, -0.099, 0, 0.491, 0.683, 0.491, tube)
    shape(p, 0x69e1fe, 0, 0.226, 0, 0.478, 0.299, 0.478, ball)
    shape(p, white, 0, 0.323, 0, 0.27, 0.087, 0.27, tube)
    shape(p, green, 0, 0.419, 0, 0.319, 0.142, 0.319, tube)
    shape(p, 0xdffffe, 0, -0.097, 0, 0.51, 0.322, 0.51, tube)
    shape(p, 0x1f9ade, 0, -0.099, 0.257, 0.146, 0.195, 0.055, ball)
  } else {
    shape(p, navy, 0, 0.308, 0, 0.422, 0.263, 0.159, soft)
    shape(p, red, 0, -0.05, 0, 0.918, 0.674, 0.391, soft)
    shape(p, 0xb83235, 0, -0.05, 0.196, 0.554, 0.553, 0.053, ball)
    for (const k of [0, 1])
      shape(p, white, 0, -0.05, 0.233, k ? 0.144 : 0.451, k ? 0.451 : 0.144, 0.054, soft)
    for (const s of [-1, 1]) shape(p, gold, s * 0.276, 0.264, 0.163, 0.115, 0.141, 0.088, soft)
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
      sign(p, label, 0, height, 0.36, 1.91, color)
      contact(p, 0, 0, 2.48, 1.47)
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
