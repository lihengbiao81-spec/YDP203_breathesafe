function tree(g, x, z, k) {
  let t = group(g, x, 0, z)
  t.scale.setScalar(k)
  shape(t, 0x885e44, 0, 2, 0, 0.29, 4, 0.29, tube)
  for (let i = 0; i < 8; i++) {
    let f = group(t, 0, 4, 0)
    f.rotation.y = i * 0.785
    shape(
      f,
      [0x086561, 0x249480, 0x6fba87][i % 3],
      1,
      0,
      0,
      2.9,
      0.32,
      0.94,
      ball,
      -0.33 + (i % 2) * 0.58,
    )
  }
}
for (let i = 0; i < 10; i++) {
  let z = -i * 10
  shape(land, i % 2 ? 0xd4a180 : 0xd9a986, 0, -0.14, z, 7.6, 0.28, 10)
  shape(street, 0x92cba1, 0, -0.25, z, 80, 0.35, 10)
  for (let k = 0; k < 5; k++) {
    const p = z + k * 2 - 4
    shape(land, 0xc48b6e, 0, 0.003, p, 7.5, 0.004, 0.036)
    for (let x of [-2.6, 0, 2.6])
      shape(land, 0xc99073, x + (k % 2 ? 0.55 : -0.55), 0.003, p + 1, 0.035, 0.004, 2)
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      shape(land, j % 2 ? cream : 0x12807a, 3.78 * s, 0.16, z - 3.75 + j * 2.5, 0.234, 0.244, 2.48)
    shape(land, cream, 3.51 * s, 0.012, z, 0.1, 0.025, 10)
    for (let j of [0, 5]) shape(land, 0xfff1c3, s * 1.1, 0.014, z + j - 2, 0.09, 0.02, 2)
    shape(land, 0xf4cca4, s * 4.75, 0.04, z, 2.1, 0.18, 10)

    if (i % 3 === 1) {
      let canopy = group(street, (s < 0 ? 7 : 6.4) * s, 0, z)
      shape(canopy, 0x806452, 0, 2.5, 0, 0.46, 5, 0.48, tube)
      for (let j = 0; j < 5; j++)
        shape(
          canopy,
          [0x146b62, 0x25836e, 0x5fa77b, 0x429478, 0x86bc83][j],
          Math.sin(j * 2) * 1.6,
          4.6 + j * 0.45,
          Math.cos(j * 2),
          4.8,
          2.3,
          4,
          ball,
        )
    } else tree(street, s * (s < 0 ? 7 : 5.55 + (i % 3) * 0.4), z + 1, 0.96 + (i % 3) * 0.2)
    for (let j = 0; j < 5; j++)
      shape(
        street,
        [0x207965, 0x41977a, 0x7fbb80][j % 3],
        6.8 * s,
        0.5,
        z - j * 1.85 + 4,
        1.7,
        1.35,
        2.5,
        ball,
      )
    let x = 12 * s,
      h = 7 + (i % 3) * 1.7
    shape(street, i % 3 ? cream : 0xf5ce9d, x, h / 2, z, 8, h, 9.8)
    shape(street, 0xd77555, x, h + 0.5, z, 11, 2, 12, cone).rotation.y = 0.5
    for (let j = 1; j < h - 1; j += 2.5) {
      shape(street, 0x276375, x - 4 * s, j + 0.6, z, 0.1, 1.35, 9)
      for (let l = 0; l < 3; l++)
        shape(street, 0x77aca4, x - 4.09 * s, j + 0.26 + l * 0.35, z, 0.15, 0.066, 8.95)
      shape(street, 0xf7dfb8, x - 4 * s, j - 0.2, z, 1, 0.2, 10)
      for (let a = -4; a < 5; a += 2) shape(street, cream, x - 4 * s, j + 0.6, z + a, 0.2, 1.6, 0.17)
    }
    shape(hall, 0xe7eadf, s * 5, 3, z, 0.4, 6, 10)
    shape(hall, 0x519f9a, s * 4.76, 2.8, z, 0.2, 2.3, 8.5)
    for (let a of [-3, -1, 1, 3]) shape(hall, cream, s * 4.62, 2.8, z + a, 0.14, 2.3, 0.09)
    shape(hall, 0xc4815a, s * 4.6, 1.58, z, 0.32, 0.14, 9)
    shape(hall, 0x176764, s * 4.67, 0.55, z, 0.19, 1.1, 10)
    shape(hall, navy, s * 4.5, 3, z + 4, 0.6, 6, 0.6)
    shape(hall, 0xbededb, 0, 6, z, 10, 0.4, 10)
    shape(hall, white, 0, 5.69, z, 4, 0.25, 1)
  }
  if (i % 3 === 0) {
    for (let s of [-1, 1]) shape(land, navy, s * 4.1, 2.6, z, 0.16, 5.2, 0.16)
    shape(land, green, 0, 5.3, z, 8.5, 0.2, 0.4)
  }
  if (i === 0) {
    let bus = shuttle
    shape(bus, cream, 0, 1.6, 0, 2.42, 2.65, 6, soft)
    shape(bus, 0x087779, 0, 0.88, 0, 2.47, 0.95, 6.04, soft)
    shape(bus, gold, 0, 1.38, 0, 2.46, 0.16, 6.06)
    shape(bus, navy, 0, 2.04, 2.99, 2.05, 1.02, 0.14, soft)
    for (let k = -2; k <= 2; k++) shape(bus, 0x235567, 1.208, 2.05, k * 1.07, 0.12, 1, 0.94, soft)
    for (let a of [-1, 1]) {
      shape(bus, navy, 1.18, 0.54, a * 1.94, 0.52, 1.1, 1.1, ball)
      shape(bus, cream, 1.42, 0.54, a * 1.94, 0.14, 0.58, 0.58, ball)
      shape(bus, gold, 0.8 * a, 0.89, 3.02, 0.4, 0.23, 0.13, soft)
    }
    shape(bus, 0x6bafa9, 0, 2.12, 3.061, 1.85, 0.63, 0.028, soft)
    shape(bus, cream, 0, 2.61, 3.032, 1.12, 0.15, 0.04, soft)
    shape(bus, navy, 0, 0.78, 3.03, 0.81, 0.2, 0.13, soft)
  }
}
for (let n = 0; n < 6; n++) {
  const z = 6 - 15 * n
  for (let x of [-4.2, 4.2]) {
    shape(decor[0], navy, x, 1.95, z, 0.09, 3.9, 0.09)
    shape(decor[0], n % 2 ? red : gold, x * 1.08, 3.1, z, 0.65, 1.4, 0.08)
    shape(decor[1], 0xc57b50, x * 1.26, 0.6, z, 0.72, 0.16, 3)
    for (let k of [-1, 1]) shape(decor[1], navy, x * 1.26, 0.34, z + k, 0.45, 0.56, 0.14)
    if (x > 0) {
      shape(decor[2], gold, x, 3.45, z, 2.5, 0.18, 6)
      for (let k of [-2, 2]) shape(decor[2], navy, x, 1.7, z + k, 0.13, 3.4, 0.13)
    }
    for (let k of [-5, 0, 5]) shape(decor[3], mint, x, 2.9, z + k, 0.25, 5.8, 0.25)
    for (let k = 0; k < 6; k++)
      shape(decor[4], k % 2 ? 0x438992 : 0x326278, x, 1.4, z + k, 0.68, 2.55, 0.95)
    for (let k = 0; k < 4; k++) {
      shape(decor[5], 0xac5843, x, 1, z + k * 1.6, 0.75, 1.2, 0.32)
      shape(decor[5], gold, x, 0.62, z + k * 1.6 + 0.32, 0.76, 0.17, 0.75)
    }
  }
  shape(decor[3], cream, 0, 5.68, z, 8.6, 0.23, 0.8)
}
for (const g of [land, street, hall, ...decor]) batch(g, true)
batch(shuttle)
const boards = zones.map((name, i) =>
  sign(
    scene,
    name.toUpperCase(),
    0,
    5.1,
    0,
    5.4,
    ['#08777a', '#103e50', '#995125', '#08777a', '#103e50', '#823e32'][i],
  ),
)
const skyline = group(scene)
for (let i = 0; i < 16; i++)
  shape(
    skyline,
    0xffffff,
    Math.sin(i * 13) * 34,
    9 + (i % 4) * 2,
    -45 + (i % 3) * 5,
    11,
    3.5,
    5,
    ball,
  )
batch(skyline)
// Moving scenery stays beyond the three playable lanes.
const passers = []
function student(x, shirt, packColor, bike = false) {
  const root = group(scene, x, 0, 0),
    torso = group(root),
    feet = []
  const y = bike ? 0.27 : 0
  shape(torso, shirt, 0, 1.1 + y, 0, 0.54, 0.69, 0.37, soft)
  shape(torso, 0xab6646, 0, 1.62 + y, 0, 0.42, 0.48, 0.43, ball)
  shape(torso, bike ? gold : 0x392f37, 0, 1.76 + y, 0, 0.49, 0.34, 0.49, ball)
  shape(torso, packColor, 0, 1.12 + y, -0.21, 0.42, 0.56, 0.22, soft)
  for (let side of [-1, 1]) {
    shape(torso, shirt, side * 0.29, 1.21 + y, 0, 0.15, 0.3, 0.24, soft)
    shape(
      torso,
      0xab6646,
      side * 0.29,
      1 + y,
      bike ? 0.21 : 0.04,
      0.13,
      0.15,
      bike ? 0.59 : 0.25,
      soft,
    )
    const leg = group(root, side * 0.13, 0.82 + y, 0)
    shape(leg, navy, 0, -0.31, 0, 0.19, 0.65, 0.21, soft)
    shape(leg, cream, 0, -0.64, 0.06, 0.2, 0.14, 0.34, soft)
    batch(leg)
    feet.push(leg)
  }
  if (bike) {
    const rim = new T.TorusGeometry(0.34, 0.043, 5, 18)
    for (let side of [-1, 1]) {
      shape(torso, navy, 0, 0.51, side * 0.56, 1, 1, 1, rim).rotation.y = Math.PI / 2
      shape(torso, red, 0, 0.69, side * 0.31, 0.07, 0.07, 0.71).rotation.x = side * 0.58
    }
    shape(torso, navy, 0, 0.92, 0.55, 0.07, 0.87, 0.07)
    shape(torso, navy, 0, 1.35, 0.53, 0.69, 0.065, 0.065)
    shape(torso, red, 0, 0.89, 0, 0.08, 0.08, 1.1)
  }
  batch(torso)
  passers.push({ root, torso, feet, bike })
}
student(4.42, 0x007879, gold)
student(-4.45, red, navy)
student(-4.35, 0x5c5183, mint, true)
const finishArch = group(scene)
for (let side of [-1, 1]) {
  shape(finishArch, navy, side * 3.64, 2.35, 0, 0.17, 4.7, 0.2)
  for (let i = 0; i < 5; i++)
    shape(finishArch, i % 2 ? mint : gold, side * 3.64, 1.05 + i * 0.59, 0, 0.23, 0.35, 0.25)
}
shape(finishArch, green, 0, 4.65, 0, 7.48, 0.97, 0.22)
batch(finishArch)
sign(finishArch, '570 M   /   FINISH', 0, 4.65, 0.13, 4.5)
const entry = group(scene),
  doors = []
for (const side of [-1, 1]) {
  const wing = group(entry)
  shape(wing, 0x5ba9a6, 0, 2.1, 0, 1.5, 4.2, 0.14)
  shape(wing, cream, -0.7 * side, 2.1, 0.09, 0.1, 4.2, 0.12)
  shape(wing, gold, 0, 1.7, 0.1, 1.5, 0.18, 0.06)
  batch(wing)
  doors.push(wing)
}
shape(entry, navy, 0, 4.34, 0, 8.9, 0.48, 0.35)
sign(entry, 'DEWAN KULIAH', 0, 4.34, 0.21, 2.4)
function campusLife(zone, indoors, intro) {
  const m = endless ? d % 520 : d
  const first = Math.max(0, Math.floor((land.position.z - 9) / 5))
  const end = Math.ceil((land.position.z + scene.fog.far + 6) / 5)
  for (const { geo, offsets, indices } of roadside) {
    const start = offsets[first] ?? indices
    geo.setDrawRange(start, (offsets[end] ?? indices) - start)
  }
  skyline.visible = !indoors
  const busAt = zone === 1 || zone === 2
  shuttle.position.z = (m - 221) * 1.46
  shuttle.visible = !indoors && busAt && shuttle.position.z > -64 && shuttle.position.z < 11
  for (let i = 0; i < passers.length; i++) {
    const { root, torso, feet, bike } = passers[i]
    const z = bike ? (m - 165) * 1.46 : ((d * 1.14 + 36 * i + 44) % 76) - 64
    root.visible =
      !intro &&
      z < 8 &&
      z > -59 &&
      (bike ? zone === 1 && !indoors : (zone === 0 || (zone === 1 && i === 0)) && !indoors)
    if (!root.visible) continue
    root.position.z = z
    const phase = d * (bike ? 1.1 : 0.96) + i
    torso.position.y = bike ? 0 : 0.035 * Math.abs(Math.sin(phase))
    feet.forEach((leg, j) => {
      leg.rotation.x = Math.sin(phase + j * Math.PI) * (bike ? 0.32 : 0.46)
      leg.position.y = bike ? 1.09 + 0.11 * Math.cos(phase + j * Math.PI) : 0.82
    })
  }
  finishArch.visible = !endless && !intro && d > 502
  finishArch.position.z = d - 570
  entry.visible = m > 445 && m < 497
  entry.position.z = m - 490
  const open = smooth((m - 462) / 17)
  doors.forEach((wing, i) => (wing.position.x = (i ? 1 : -1) * (2.55 + 1.86 * open)))
}
