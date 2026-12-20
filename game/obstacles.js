function obstacle(i) {
  let p = group(scene),
    kind =
      i % 3 === 0 ? 'item' : ['jump', 'slide', 'smoke', 'jump', 'smoke', 'slide'][Math.floor(i / 3) % 6],
    j = Math.floor(i / 3) % 5
  if (i % 3 === 2) kind = ['smoke', 'jump', 'slide', 'smoke', 'slide', 'jump'][Math.floor(i / 3) % 6]
  if (kind === 'item') {
    let ring = shape(p, gold, 0, 0, 0, 1, 1, 1, new T.TorusGeometry(0.67, 0.06, 7, 24))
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
  } else if (kind === 'smoke') {
    for (let u = 0; u < 9; u++)
      shape(
        p,
        [0x998b7a, 0x6a7176, 0xb8aba1][u % 3],
        Math.cos(u * 4) * 0.47,
        0.5 + u * 0.23,
        Math.sin(u) * 0.45,
        1.23,
        1.3,
        1.4,
        ball,
      )
  } else {
    let y = kind === 'jump' ? 0.6 : 1.52
    for (let s of [-1, 1]) shape(p, navy, s * 0.89, y / 2, 0, 0.14, y, 0.24)
    shape(p, red, 0, y, 0, 1.97, 0.45, 0.22)
    for (let x of [-0.7, -0.23, 0.23, 0.7]) shape(p, white, x, y, 0.12, 0.2, 0.43, 0.03, box, -0.38)
  }
  batch(p)
  if (kind !== 'item')
    sign(
      p,
      kind === 'jump'
        ? 'JUMP ↑'
        : kind === 'slide'
          ? 'SLIDE ↓'
          : ['DUST', 'EXHAUST', 'SMOKE'][Math.floor(i / 3) % 3],
      0,
      kind === 'jump' ? 1.13 : kind === 'slide' ? 2.03 : 2.8,
      1,
      1.95,
      '#9f392a',
    )
  objects.push({ p, kind, j, d: 24 + i * 12, lan: 0 })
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
