// The runner faces -Z. All outfit meshes stay attached to their anatomical joints.
const player = group(scene),
  body = group(player),
  waist = group(body, 0, 0.8),
  headJoint = group(waist, 0, 0.68)
const skin = 0xf5ad78,
  hair = 0x412839,
  pack = group(waist, 0, -0.8)
const oval = new T.SphereGeometry(0.5, 20, 14)
// A soft squared profile keeps the jacket, limbs and sneakers readable at phone size.
function roundedCloth(w, h) {
  const cushion = new T.SphereGeometry(0.5, w, h)
  const cushionPoints = cushion.attributes.position
  function roundAxis(v) {
    return Math.sign(v) * Math.pow(Math.abs(v * 2), 0.54) * 0.5
  }
  for (let i = 0; i < cushionPoints.count; i++) {
    cushionPoints.setXYZ(
      i,
      roundAxis(cushionPoints.getX(i)),
      roundAxis(cushionPoints.getY(i)),
      roundAxis(cushionPoints.getZ(i)),
    )
  }
  cushion.computeVertexNormals()
  return cushion
}
const cushion = roundedCloth(24, 16)
function plush(parent, color, x, y, z, w, h, depth, geometry = oval, tilt = 0) {
  const mesh = shape(
    parent,
    color,
    x,
    y,
    z,
    w,
    h,
    depth,
    geometry === soft ? cushion : geometry,
    tilt,
  )
  mesh.material = new T.MeshStandardMaterial({
    color,
    roughness: 0.76,
    emissive: color,
    emissiveIntensity: 0.16,
  })
  return mesh
}
// Paint features onto the cheeks so they follow the surface at every viewing angle.
function expression(closed) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f5ad78'
  ctx.fillRect(0, 0, 512, 512)
  function dot(x, y, w, h, c) {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  function arc(x, y, w, h, c, size) {
    ctx.strokeStyle = c
    ctx.lineWidth = size
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x - w, y)
    ctx.quadraticCurveTo(x, y + h, x + w, y)
    ctx.stroke()
  }
  for (const sign of [-1, 1]) {
    const x = 256 + sign * 101
    const blush = ctx.createRadialGradient(256 + sign * 159, 315, 6, 256 + sign * 159, 315, 63)
    blush.addColorStop(0, '#ff806b')
    blush.addColorStop(1, '#ff806b00')
    dot(256 + sign * 159, 315, 64, 56, blush)
    arc(x, 182, 31, -19, '#542938', 12)
    if (closed) arc(x, 271, 26, -23, '#351f32', 12)
    else {
      dot(x, 258, 32, 50, '#fff6d9')
      dot(x, 254, 29, 47, '#301d31')
      dot(x, 276, 21, 18, '#955032')
      dot(x, 254, 22, 31, '#291c2a')
      dot(x - 9, 231, 11, 13, '#ffffff')
      dot(x + 11, 270, 5, 5, '#ffefc7')
    }
    dot(256 + sign * 149, 317, 4, 4, '#ffce9c')
    dot(256 + sign * 166, 310, 4, 4, '#ffce9c')
  }
  arc(256, 350, 45, 43, '#793139', 11)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
const expressionMaps = [expression(false), expression(true)]
const cheeks = new T.SphereGeometry(0.5, 40, 24),
  vertices = cheeks.attributes.position
for (let i = 0; i < vertices.count; i++) {
  const x = vertices.getX(i),
    y = vertices.getY(i),
    z = vertices.getZ(i)
  vertices.setX(i, x * (1 - 0.13 * y))
  cheeks.attributes.uv.setXY(i, z < 0 ? 0.5 - x : 0, 0.5 + y)
}
cheeks.computeVertexNormals()
const face = plush(headJoint, 0xffffff, 0, 0.37, -0.046, 0.955, 0.89, 0.85, cheeks)
face.material.map = face.material.emissiveMap = expressionMaps[0]
face.material.emissiveIntensity = 0.24
plush(headJoint, skin, 0, 0.286, -0.464, 0.082, 0.057, 0.05)
const hairBase = group(headJoint)
plush(hairBase, hair, 0, 0.413, 0.121, 1.005, 0.885, 0.755)
plush(hairBase, hair, 0, 0.63, 0.01, 1.03, 0.565, 0.962)
for (const s of [-1, 1]) {
  plush(headJoint, skin, s * 0.461, 0.313, -0.01, 0.164, 0.194, 0.133)
  plush(headJoint, 0xe18062, s * 0.486, 0.311, -0.063, 0.08, 0.101, 0.042)
  plush(hairBase, hair, s * 0.427, 0.517, -0.139, 0.144, 0.344, 0.22, oval, -s * 0.23)
}
// Swept locks, with a second pair of longer face-framing pieces for Runner B.
const fringe = group(headJoint, 0, 0.64, -0.307)
plush(fringe, hair, -0.156, 0.018, -0.022, 0.55, 0.222, 0.25, oval, 0.36)
plush(fringe, hair, 0.21, 0.023, -0.01, 0.436, 0.205, 0.25, oval, -0.46)
plush(fringe, 0x5a3341, -0.059, 0.043, -0.113, 0.324, 0.086, 0.081, oval, 0.28)
const sideLocks = group(headJoint)
for (const s of [-1, 1])
  plush(sideLocks, hair, 0.409 * s, 0.327, -0.188, 0.113, 0.437, 0.14, oval, s * 0.14)
plush(sideLocks, hair, 0.364, 0.362, -0.241, 0.178, 0.49, 0.199, oval, 0.32)
plush(sideLocks, hair, -0.36, 0.368, -0.22, 0.161, 0.453, 0.164, oval, -0.32)
plush(sideLocks, 0xffce4c, -0.375, 0.465, -0.338, 0.126, 0.041, 0.03, oval, -0.5)
plush(sideLocks, 0xffce4c, -0.398, 0.418, -0.318, 0.101, 0.033, 0.03, oval, -0.5)
const pony = group(headJoint, -0.324, 0.391, 0.308)
plush(pony, 0xffb634, -0.079, 0, 0.088, 0.259, 0.26, 0.18)
plush(pony, hair, -0.154, -0.119, 0.213, 0.386, 0.503, 0.379, oval, -0.49)
plush(pony, hair, -0.24, -0.305, 0.221, 0.287, 0.378, 0.268, oval, -0.42)
const cap = group(headJoint, 0, 0.765, 0)
const crown = plush(cap, 0xff573e, 0, 0, 0, 1.105, 0.55, 1.038)
const hatBand = plush(cap, 0xd93b37, 0, -0.111, 0, 1.083, 0.17, 1.027)
const visor = plush(cap, 0xff6440, 0, -0.11, -0.423, 0.928, 0.093, 0.511)
visor.rotation.x = 0.08
plush(cap, 0xffc449, 0, 0.271, 0, 0.138, 0.067, 0.138)
function sprout(parent, x, y, z, k) {
  const badge = group(parent, x, y, z)
  const sign = Math.sign(z)
  badge.scale.setScalar(k)
  plush(badge, 0xfff4ce, 0, 0, 0, 0.264, 0.264, 0.054)
  plush(badge, 0x07867f, -0.039, 0.012, sign * 0.029, 0.068, 0.134, 0.02, oval, 0.69)
  plush(badge, 0x24b88f, 0.035, -0.008, sign * 0.029, 0.062, 0.108, 0.02, oval, -0.74)
  return badge
}
sprout(cap, 0, 0.028, -0.508, 0.89).rotation.x = 0.17
plush(cap, cream, 0, -0.078, 0.512, 0.295, 0.075, 0.045, soft)
const bucketHat = group(headJoint, 0, 0.764, 0)
plush(bucketHat, 0x3688c2, 0, 0.009, 0, 1.15, 0.585, 1.076)
plush(bucketHat, 0x97e7df, 0, -0.058, 0, 1.17, 0.16, 1.093)
plush(bucketHat, 0x378ec9, 0, -0.136, 0, 1.285, 0.13, 1.205)
const beanieHat = group(headJoint, 0, 0.786, 0)
plush(beanieHat, 0xf7996d, 0, 0.07, 0, 1.1, 0.67, 1.09)
plush(beanieHat, 0xe55d5b, 0, -0.088, 0, 1.16, 0.239, 1.156)
plush(beanieHat, cream, 0, 0.401, 0, 0.23, 0.21, 0.23)
const shirtMesh = plush(waist, green, 0, 0.306, 0, 0.75, 0.746, 0.51, soft)
plush(waist, 0xffcf5d, 0, 0.632, -0.073, 0.402, 0.09, 0.356)
// Batch fixed details per moving joint without baking wardrobe colors or animations.
const fixedDetail = new T.MeshStandardMaterial({ roughness: 0.74, vertexColors: true })
const runDetail = new Map([
  [oval, new T.SphereGeometry(0.5, 14, 10)],
  [cushion, roundedCloth(12, 8)],
])
for (const cluster of [hairBase, fringe, sideLocks, pony, bucketHat, beanieHat])
  batch(cluster, false, fixedDetail, runDetail)
const teeBadge = sprout(waist, -0.126, 0.42, -0.252, 0.57)
const shoes = [],
  trouserMeshes = [],
  jacketCuffs = [],
  sleeveMeshes = [],
  limbs = []
const jacket = group(waist, 0, 0.304, 0)
// Jacket is a torso-fitting shell, not two floating front panels.
const jacketShell = plush(jacket, 0xece4d4, 0, 0, 0, 0.8, 0.77, 0.537, soft)
jacketShell.material = jacketShell.material.clone()
const jacketLeft = plush(jacket, 0xece4d4, -0.2, 0, -0.254, 0.15, 0.56, 0.035, soft),
  jacketRight = plush(jacket, 0xece4d4, 0.2, 0, -0.254, 0.15, 0.56, 0.035, soft)
const jacketBadge = plush(jacket, 0xffc049, -0.13, 0.12, -0.279, 0.09, 0.09, 0.025, ball)
const jacketHem = plush(jacket, 0xece4d4, 0, -0.32, -0.24, 0.65, 0.075, 0.055, soft)
const jacketZipper = plush(jacket, 0xf3d49b, 0, 0, -0.267, 0.018, 0.48, 0.018, soft)
const varsityPatch = plush(jacket, 0xffd47b, -0.13, 0.13, -0.279, 0.085, 0.085, 0.02, ball)
const jacketCollar = plush(jacket, 0xece4d4, 0, 0.32, -0.22, 0.43, 0.095, 0.085, soft)
for (let s of [-1, 1]) {
  let arm = group(waist, s * 0.38, 0.52),
    leg = group(body, s * 0.175, 0.8),
    knee = group(leg, 0, -0.34)
  const sleeve = plush(arm, mint, 0, -0.16, 0, 0.247, 0.39, 0.26, soft)
  sleeve.material = sleeve.material.clone()
  sleeveMeshes.push(sleeve)
  const cuff = plush(arm, 0xf5e6c7, 0, -0.31, 0, 0.251, 0.09, 0.27, soft)
  cuff.material = cuff.material.clone()
  jacketCuffs.push(cuff)

  const elbow = group(arm, 0, -0.315),
    ankle = group(knee, 0, -0.36)
  plush(elbow, skin, 0, -0.092, -0.08, 0.186, 0.21, 0.32).rotation.x = -0.56
  plush(elbow, skin, 0, -0.157, -0.195, 0.224, 0.232, 0.228)
  plush(elbow, skin, -s * 0.079, -0.118, -0.253, 0.094, 0.108, 0.11)
  const trouser = plush(leg, navy, 0, -0.19, 0, 0.26, 0.42, 0.28, soft),
    lowerTrouser = plush(knee, navy, 0, -0.18, 0, 0.22, 0.39, 0.24, soft)
  trouserMeshes.push(trouser, lowerTrouser)
  const shoe = plush(ankle, white, 0, 0, -0.07, 0.27, 0.18, 0.45, soft)
  const shoeTrim = plush(ankle, red, 0, -0.064, -0.07, 0.28, 0.06, 0.46, soft)
  const heel = plush(ankle, white, 0, -0.02, 0.13, 0.27, 0.17, 0.16, soft)
  const toe = plush(ankle, white, 0, -0.03, -0.29, 0.29, 0.12, 0.22, ball)
  const stripe = plush(ankle, red, 0, 0.03, -0.31, 0.19, 0.04, 0.08, soft)
  shoes.push({ shoe, shoeTrim, heel, toe, stripe })

  for (const z of [-0.18, -0.112]) plush(ankle, 0x39b7ab, 0, 0.09, z, 0.164, 0.032, 0.042, soft)
  limbs.push({ s, arm, leg, knee, ankle, elbow })
}
const classicBag = group(pack)
const backpackMesh = plush(classicBag, 0x075562, 0, 1.135, 0.3, 0.612, 0.69, 0.343, soft)
const backpackTrim = plush(classicBag, gold, 0, 1.005, 0.482, 0.498, 0.249, 0.099, soft)
plush(classicBag, 0x15978e, 0, 1.315, 0.453, 0.574, 0.311, 0.114, soft)
sprout(classicBag, 0, 1.308, 0.51, 0.84)
plush(classicBag, 0xd98239, 0, 1.057, 0.536, 0.42, 0.019, 0.018, soft)
plush(classicBag, cream, 0.138, 1.023, 0.552, 0.041, 0.089, 0.028, soft, 0.21)
for (const s of [-1, 1]) {
  plush(waist, 0x18435a, s * 0.25, 0.429, -0.232, 0.074, 0.461, 0.091, soft, -0.12 * s)
  plush(waist, gold, s * 0.249, 0.398, -0.282, 0.081, 0.049, 0.023, soft, -0.12 * s)
}
beanieHat.visible = false
const bagShapes = [group(pack, 0, 0, 0), group(pack, 0, 0, 0)]
plush(bagShapes[0], 0x3a8ca0, 0, 1.17, 0.28, 0.54, 0.63, 0.26, oval)
plush(bagShapes[0], 0xe3c26f, 0, 1.01, 0.42, 0.36, 0.18, 0.09, soft)
plush(bagShapes[1], 0x668f63, 0, 1.17, 0.28, 0.6, 0.72, 0.28, soft)
plush(bagShapes[1], 0x3e6545, 0, 1.45, 0.28, 0.49, 0.11, 0.3, soft)
plush(bagShapes[1], 0xf3d994, 0, 0.95, 0.435, 0.44, 0.23, 0.09, soft)
for (const bag of bagShapes) {
  for (const side of [-1, 1])
    plush(bag, 0x325b6a, side * 0.255, 1.21, 0.09, 0.075, 0.68, 0.12, soft, side * 0.12)
  for (const mesh of bag.children) if (mesh.isMesh) mesh.material = mesh.material.clone()
  bag.visible = false
}
let shadow = shape(scene, 0x764b42, 0, 0.047, 0, 1.4, 0.04, 1, oval)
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
// Keep the full close-up model in the locker. The chase view has one
// colored mesh per moving joint, plus the textured face.
const runMaterial = new T.MeshLambertMaterial({ vertexColors: true })
const raceJoints = new Set([waist, headJoint, pack, pony])
for (const { arm, elbow, leg, knee, ankle } of limbs)
  for (const joint of [arm, elbow, leg, knee, ankle]) raceJoints.add(joint)
const originals = [],
  rig = []
let inRace = false
function prepareRig() {
  if (rig.length) return
  const parts = new Map()
  player.updateWorldMatrix(true, true)
  player.traverseVisible((m) => {
    if (!m.isMesh || m.material.map) return
    let joint = m.parent
    while (joint && !raceJoints.has(joint)) joint = joint.parent
    if (!joint) return
    if (!parts.has(joint)) parts.set(joint, [])
    parts.get(joint).push(m)
    originals.push(m)
  })
  for (const [joint, meshes] of parts) {
    const mesh = new T.Mesh(weld(joint, meshes, false, runDetail), runMaterial)
    mesh.visible = false
    joint.add(mesh)
    rig.push(mesh)
  }
}
function raceView(active) {
  if (active === inRace) return
  if (active) prepareRig()
  for (const m of originals) m.visible = !active
  for (const m of rig) m.visible = active
  inRace = active
}
function resetRig() {
  raceView(false)
  for (const m of rig) {
    m.removeFromParent()
    m.geometry.dispose()
  }
  originals.length = rig.length = 0
}
function applyRunnerLook(tryOn = false) {
  resetRig()
  // A locked item may be viewed in the wardrobe, never saved or used in a run.
  const lv = tryOn === true && mode === 'locker' ? 20 : runnerLevel()
  if (!runnerStyles[runnerStyle] || runnerStyles[runnerStyle].level > lv) runnerStyle = 0
  if (!runnerShoes[runnerShoe] || runnerShoes[runnerShoe].level > lv) runnerShoe = 0
  if (!runnerHats[runnerHat] || runnerHats[runnerHat].level > lv) runnerHat = 1
  if (!runnerPants[runnerPantsChoice] || runnerPants[runnerPantsChoice].level > lv)
    runnerPantsChoice = 0
  if (
    ![0, 1, 2].includes(runnerBagShape) ||
    (runnerBagShape === 1 && lv < 3) ||
    (runnerBagShape === 2 && lv < 7)
  )
    runnerBagShape = 0
  pony.visible = sideLocks.visible = !!avatar
  crown.material.color.setHex(avatar ? 0x9466da : 0xff573e)
  hatBand.material.color.setHex(avatar ? 0x613f9b : 0xd93b37)
  visor.material.color.setHex(avatar ? 0xad83ed : 0xff6440)
  teeBadge.visible = runnerStyle === 0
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
  player.traverse((m) => {
    if (m.isMesh && !m.material.vertexColors && m !== face && m.material.emissive)
      m.material.emissive.copy(m.material.color)
  })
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
