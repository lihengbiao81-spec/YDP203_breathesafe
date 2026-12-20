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
for (let g of [land, street, hall, shuttle, ...decor]) batch(g)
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
for (let i = 0; i < 16; i++)
  shape(scene, 0xffffff, Math.sin(i * 13) * 34, 9 + (i % 4) * 2, -45 + (i % 3) * 5, 11, 3.5, 5, ball)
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
    shape(torso, 0xab6646, side * 0.29, 1 + y, bike ? 0.21 : 0.04, 0.13, 0.15, bike ? 0.59 : 0.25, soft)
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
const player = group(scene),
  body = group(player),
  skin = 0xb97957,
  hair = 0x302839
const shirtMesh = shape(body, green, 0, 1.1, 0, 0.72, 0.82, 0.48, ball)
shape(body, skin, 0, 1.76, 0, 0.63, 0.69, 0.63, ball)
shape(body, hair, 0, 1.93, 0, 0.72, 0.54, 0.72, ball)
shape(body, hair, 0, 1.78, 0.13, 0.7, 0.55, 0.49, ball)
const pony = shape(body, hair, 0, 1.78, 0.48, 0.36, 0.68, 0.36, ball, 0.18)
const cap = group(body, 0, 2.03, 0)
shape(cap, red, 0, 0, 0, 0.77, 0.35, 0.77, ball)
shape(cap, red, 0, -0.05, -0.33, 0.7, 0.08, 0.5, ball)
const shoes = []
const trouserMeshes = []
const shoeDetails = []
const jacket = group(body, 0, 1.15, 0)
// Jacket is a torso-fitting shell, not two floating front panels.
const jacketShell = shape(jacket, 0xece4d4, 0, 0, 0, 0.755, 0.865, 0.505, ball)
jacketShell.material = jacketShell.material.clone()
const jacketLeft = shape(jacket, 0xece4d4, -0.2, 0, -0.254, 0.15, 0.56, 0.035, soft),
  jacketRight = shape(jacket, 0xece4d4, 0.2, 0, -0.254, 0.15, 0.56, 0.035, soft)
const jacketBadge = shape(jacket, 0xffc049, -0.21, 0.12, -0.279, 0.09, 0.09, 0.025, ball)
const jacketHem = shape(jacket, 0xece4d4, 0, -0.35, -0.24, 0.65, 0.075, 0.055, soft)
const jacketZipper = shape(jacket, 0xf3d49b, 0, 0, -0.267, 0.018, 0.48, 0.018, soft)
const varsityPatch = shape(jacket, 0xffd47b, -0.22, 0.13, -0.279, 0.085, 0.085, 0.02, ball)
const jacketCollar = shape(jacket, 0xece4d4, 0, 0.32, -0.22, 0.43, 0.095, 0.085, soft)
const sleeveMeshes = []
const jacketCuffs = []
const limbs = []
for (let s of [-1, 1]) {
  let arm = group(body, s * 0.355, 1.36),
    leg = group(body, s * 0.175, 0.8),
    knee = group(leg, 0, -0.34)
  const sleeve = shape(arm, mint, 0, -0.16, 0, 0.205, 0.39, 0.225)
  sleeve.material = sleeve.material.clone()
  sleeveMeshes.push(sleeve)
  const cuff = shape(arm, 0xf5e6c7, 0, -0.31, 0, 0.235, 0.09, 0.255)
  cuff.material = cuff.material.clone()
  jacketCuffs.push(cuff)
  shape(arm, skin, 0, -0.39, -0.13, 0.18, 0.19, 0.43, ball)
  const trouser = shape(leg, navy, 0, -0.19, 0, 0.26, 0.42, 0.28),
    lowerTrouser = shape(knee, navy, 0, -0.18, 0, 0.22, 0.39, 0.24)
  trouserMeshes.push(trouser, lowerTrouser)
  const shoe = shape(knee, white, 0, -0.36, -0.07, 0.27, 0.18, 0.45, soft)
  const shoeTrim = shape(knee, red, 0, -0.42, -0.07, 0.28, 0.06, 0.46, soft)
  const heel = shape(knee, white, 0, -0.38, 0.13, 0.27, 0.17, 0.16, soft)
  const toe = shape(knee, white, 0, -0.39, -0.29, 0.29, 0.12, 0.22, ball)
  const stripe = shape(knee, red, 0, -0.33, -0.31, 0.19, 0.04, 0.08, soft)
  shoes.push({ shoe, shoeTrim, heel, toe, stripe })
  shoeDetails.push({ heel, toe, stripe })
  limbs.push({ s, arm, leg, knee })
}
const classicBag = group(body, 0, 0, 0)
const backpackMesh = shape(classicBag, 0x075562, 0, 1.16, 0.26, 0.57, 0.67, 0.27, soft)
const backpackTrim = shape(classicBag, gold, 0, 1.025, 0.405, 0.46, 0.23, 0.09, soft)
shape(classicBag, white, 0, 1.34, 0.49, 0.22, 0.07, 0.04)
shape(classicBag, white, 0, 1.34, 0.49, 0.07, 0.22, 0.04)
shape(classicBag, 0x11918a, 0, 1.32, 0.46, 0.54, 0.29, 0.09, soft)
shape(classicBag, 0xcb7738, 0, 1.08, 0.54, 0.43, 0.025, 0.02)
shape(classicBag, cream, -0.14, 1.04, 0.55, 0.042, 0.095, 0.02)
for (let side of [-1, 1]) {
  shape(body, skin, side * 0.316, 1.75, 0, 0.13, 0.16, 0.12, ball)
  shape(body, navy, side * 0.119, 1.76, -0.289, 0.044, 0.068, 0.032, ball)
  shape(classicBag, navy, 0.245 * side, 1.27, 0.14, 0.098, 0.47, 0.22, soft, 0.12 * side)
  shape(cap, cream, side * 0.23, 0.02, 0.26, 0.055, 0.055, 0.055, ball)
}
shape(cap, gold, 0, 0.17, 0, 0.125, 0.08, 0.125, ball)
shape(cap, cream, 0, -0.02, 0.362, 0.2, 0.07, 0.035, soft)
const bucketHat = group(body, 0, 2.04, 0)
shape(bucketHat, 0x5a91c3, 0, 0.03, 0, 0.83, 0.34, 0.83, ball)
shape(bucketHat, 0x5a91c3, 0, -0.12, 0, 1.04, 0.11, 1.04, ball)
bucketHat.visible = false
const beanieHat = group(body, 0, 2.04, 0)
shape(beanieHat, 0xe38a75, 0, 0.07, 0, 0.76, 0.48, 0.76, ball)
shape(beanieHat, 0xc96764, 0, -0.12, 0, 0.8, 0.16, 0.8, ball)
beanieHat.visible = false
const bagShapes = [group(body, 0, 0, 0), group(body, 0, 0, 0)]
shape(bagShapes[0], 0x3a8ca0, 0, 1.17, 0.28, 0.54, 0.63, 0.26, ball)
shape(bagShapes[0], 0xe3c26f, 0, 1.01, 0.42, 0.36, 0.18, 0.09, soft)
shape(bagShapes[1], 0x668f63, 0, 1.17, 0.28, 0.6, 0.72, 0.28, soft)
shape(bagShapes[1], 0x3e6545, 0, 1.45, 0.28, 0.49, 0.11, 0.3, soft)
shape(bagShapes[1], 0xf3d994, 0, 0.95, 0.435, 0.44, 0.23, 0.09, soft)
for (const bag of bagShapes) {
  for (const side of [-1, 1])
    shape(bag, 0x325b6a, side * 0.255, 1.21, 0.09, 0.075, 0.68, 0.12, soft, side * 0.12)
  for (const mesh of bag.children) if (mesh.isMesh) mesh.material = mesh.material.clone()
  bag.visible = false
}
let shadow = shape(scene, 0x764b42, 0, 0.047, 0, 1.4, 0.04, 1, ball)
shadow.material = shadow.material.clone()
shadow.material.transparent = true
shadow.material.opacity = 0.33
shadow.material.depthWrite = false
// Persistent cosmetic progression. No gameplay advantage or leaderboard multiplier.
const runnerLooks = [
  { name: 'Campus Teal', color: 0x1b9b8f, level: 1 },
  { name: 'Sunrise Coral', color: 0xe98574, level: 1 },
  { name: 'Sky Blue', color: 0x529cda, level: 2 },
  { name: 'Forest Green', color: 0x568b64, level: 4 },
  { name: 'Golden Hour', color: 0xe6a84b, level: 6 },
]
const runnerBags = [
  { name: 'Classic', color: 0x075562, trim: 0xe9b854, level: 1 },
  { name: 'Ocean', color: 0x346ba1, trim: 0xa5e6ee, level: 3 },
  { name: 'Sunset', color: 0xa4526a, trim: 0xffd08a, level: 5 },
  { name: 'Trail', color: 0x497f55, trim: 0xe5d5a2, level: 8 },
]
const runnerStyles = [
  { name: 'Classic Tee', level: 1 },
  { name: 'Campus Windbreaker', level: 4 },
  { name: 'Varsity Jacket', level: 9 },
]
const runnerHats = [
  { name: 'No hat', level: 1 },
  { name: 'Baseball Cap', level: 1 },
  { name: 'Bucket Hat', level: 3 },
  { name: 'Beanie', level: 6 },
]
const runnerPants = [
  { name: 'Campus Navy', color: 0x263f60, level: 1 },
  { name: 'Stone Gray', color: 0x767f8b, level: 2 },
  { name: 'Forest', color: 0x426b5b, level: 4 },
  { name: 'Sunset', color: 0x986273, level: 7 },
]
const runnerShoes = [
  { name: 'Classic Runner', color: 0xffffff, trim: 0xee6244, level: 1 },
  { name: 'Ocean Trainer', color: 0x80c8e8, trim: 0x2b5e9b, level: 3 },
  { name: 'Golden High-top', color: 0xffe3a2, trim: 0xd58b37, level: 7 },
]
let runnerStyle = 0,
  runnerShoe = 0,
  runnerHat = 1,
  runnerPantsChoice = 0,
  runnerBagShape = 0
let runnerXP = 0,
  runnerShirt = 0,
  runnerBag = 0
try {
  runnerXP = Math.max(0, Number(localStorage.getItem('bsDashRunnerXP')) || 0)
  runnerShirt = Number(localStorage.getItem('bsDashRunnerShirt')) || 0
  runnerBag = Number(localStorage.getItem('bsDashRunnerBag')) || 0
  runnerStyle = Number(localStorage.getItem('bsDashRunnerStyle')) || 0
  runnerShoe = Number(localStorage.getItem('bsDashRunnerShoe')) || 0
  runnerHat = Number(localStorage.getItem('bsDashRunnerHat') ?? 1)
  runnerPantsChoice = Number(localStorage.getItem('bsDashRunnerPants')) || 0
  runnerBagShape = Number(localStorage.getItem('bsDashRunnerBagShape')) || 0
} catch {}
const runnerXPForLevel = (lv) =>
  lv <= 10 ? 65 * (lv - 1) * (lv - 1) : 5265 + 110 * (lv - 10) * (lv - 10)
const runnerLevel = () => {
  let lv = 1
  while (lv < 20 && runnerXP >= runnerXPForLevel(lv + 1)) lv++
  return lv
}
function saveRunner() {
  try {
    localStorage.setItem('bsDashRunnerXP', runnerXP)
    localStorage.setItem('bsDashRunnerShirt', runnerShirt)
    localStorage.setItem('bsDashRunnerBag', runnerBag)
    localStorage.setItem('bsDashRunnerStyle', runnerStyle)
    localStorage.setItem('bsDashRunnerShoe', runnerShoe)
    localStorage.setItem('bsDashRunnerHat', runnerHat)
    localStorage.setItem('bsDashRunnerPants', runnerPantsChoice)
    localStorage.setItem('bsDashRunnerBagShape', runnerBagShape)
  } catch {}
}
shirtMesh.material = shirtMesh.material.clone()
backpackMesh.material = backpackMesh.material.clone()
backpackTrim.material = backpackTrim.material.clone()
for (const m of [
  jacketLeft,
  jacketRight,
  jacketBadge,
  jacketHem,
  jacketCollar,
  ...trouserMeshes,
  ...shoes.flatMap((x) => [x.shoe, x.shoeTrim, x.heel, x.toe, x.stripe]),
])
  m.material = m.material.clone()
function applyRunnerLook() {
  const lv = runnerLevel()
  if (!runnerStyles[runnerStyle] || runnerStyles[runnerStyle].level > lv) runnerStyle = 0
  if (!runnerShoes[runnerShoe] || runnerShoes[runnerShoe].level > lv) runnerShoe = 0
  if (!runnerHats[runnerHat] || runnerHats[runnerHat].level > lv) runnerHat = 1
  if (!runnerPants[runnerPantsChoice] || runnerPants[runnerPantsChoice].level > lv) runnerPantsChoice = 0
  if (
    ![0, 1, 2].includes(runnerBagShape) ||
    (runnerBagShape === 1 && lv < 3) ||
    (runnerBagShape === 2 && lv < 7)
  )
    runnerBagShape = 0
  cap.visible = runnerHat === 1
  bucketHat.visible = runnerHat === 2
  beanieHat.visible = runnerHat === 3
  for (const m of trouserMeshes) m.material.color.setHex(runnerPants[runnerPantsChoice].color)
  bagShapes.forEach((g, i) => (g.visible = runnerBagShape === i + 1))
  if (!runnerLooks[runnerShirt] || runnerLooks[runnerShirt].level > lv) runnerShirt = 0
  if (!runnerBags[runnerBag] || runnerBags[runnerBag].level > lv) runnerBag = 0
  shirtMesh.material.color.setHex(runnerLooks[runnerShirt].color)
  for (const sleeve of sleeveMeshes)
    sleeve.material.color.setHex(
      runnerStyle === 2 ? 0x253f6b : runnerStyle === 1 ? 0xece4d4 : runnerLooks[runnerShirt].color,
    )
  classicBag.visible = runnerBagShape === 0
  backpackMesh.material.color.setHex(runnerBags[runnerBag].color)
  backpackTrim.material.color.setHex(runnerBags[runnerBag].trim)
  bagShapes.forEach((g, i) =>
    g.children.forEach((m, j) => {
      if (m.isMesh)
        m.material.color.setHex(
          j === 0
            ? runnerBags[runnerBag].color
            : j <= (i === 0 ? 1 : 2)
              ? runnerBags[runnerBag].trim
              : 0x325b6a,
        )
    }),
  )
  jacket.visible = runnerStyle !== 0
  jacketShell.material.color.setHex(runnerStyle === 2 ? 0x253f6b : 0xece4d4)
  jacketZipper.visible = runnerStyle === 1
  varsityPatch.visible = runnerStyle === 2
  jacketCollar.visible = runnerStyle !== 0
  for (const cuff of jacketCuffs) {
    cuff.visible = runnerStyle !== 0
    cuff.material.color.setHex(runnerStyle === 2 ? 0xf2d17b : 0xece4d4)
  }
  jacketLeft.material.color.setHex(runnerStyle === 2 ? 0x253f6b : 0xece4d4)
  jacketRight.material.color.setHex(runnerStyle === 2 ? 0x253f6b : 0xece4d4)
  jacketBadge.material.color.setHex(runnerStyle === 2 ? 0xf2d17b : 0x59b2a3)
  jacketHem.material.color.setHex(runnerStyle === 2 ? 0x253f6b : 0xece4d4)
  jacketCollar.material.color.setHex(runnerStyle === 2 ? 0xf2d17b : 0xece4d4)
  for (const pair of shoes) {
    const high = runnerShoe === 2,
      trainer = runnerShoe === 1
    pair.shoe.scale.set(
      high ? 0.3 : trainer ? 0.31 : 0.27,
      high ? 0.27 : trainer ? 0.19 : 0.18,
      trainer ? 0.51 : 0.45,
    )
    pair.shoeTrim.scale.set(high ? 0.31 : 0.28, high ? 0.085 : 0.06, trainer ? 0.53 : 0.46)
    pair.heel.visible = high
    pair.toe.visible = trainer
    pair.stripe.visible = trainer
    pair.shoe.material.color.setHex(runnerShoes[runnerShoe].color)
    pair.shoeTrim.material.color.setHex(runnerShoes[runnerShoe].trim)
    pair.heel.material.color.setHex(runnerShoes[runnerShoe].color)
    pair.toe.material.color.setHex(runnerShoes[runnerShoe].color)
    pair.stripe.material.color.setHex(runnerShoes[runnerShoe].trim)
  }
}
function earnRunnerXP() {
  const gained = Math.min(450, Math.floor(d / 12) + items * 9 + clear * 3 + (d >= 570 ? 75 : 0))
  const before = runnerLevel()
  runnerXP += gained
  saveRunner()
  return { gained, level: runnerLevel(), previous: before, leveled: runnerLevel() > before }
}
function runnerRewardLine() {
  const r = earnRunnerXP()
  const unlocked = [
    ...runnerLooks,
    ...runnerBags,
    ...runnerStyles,
    ...runnerShoes,
    ...runnerHats,
    ...runnerPants,
    { name: 'Sport Backpack', level: 3 },
    { name: 'Trail Backpack', level: 7 },
  ]
    .filter((x) => r.leveled && x.level <= r.level && x.level > r.previous)
    .map((x) => x.name)
  return (
    '<div class="runnerReward" style="padding:10px;border-radius:14px;background:#e9f8f4;color:#087478;font-weight:800">+' +
    r.gained +
    ' Runner XP · Lv. ' +
    r.level +
    (r.leveled ? ' · ✨ LEVEL UP!' : '') +
    (unlocked.length ? '<small>Unlocked: ' + unlocked.join(', ') + '</small>' : '') +
    '</div>'
  )
}
const icons = ['Reliever', 'Phone', 'Action plan', 'Water', 'Kit'],
  objects = []
