// Local -Z is forward. Each accessory belongs to the joint that moves it.
const player = group(scene),
  body = group(player),
  waist = group(body, 0, 0.8),
  headJoint = group(waist, 0, 0.68),
  pack = group(waist, 0, -0.8)
const skin = 0xffb482,
  hair = 0x522b3e,
  cocoa = 0x713446
const oval = new T.SphereGeometry(0.5, 12, 8),
  cushion = beveled(0.32, 5)
const satin = new T.MeshStandardMaterial({ roughness: 0.61 })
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
  mesh.material = satin.clone()
  mesh.material.color.setHex(color)
  return mesh
}
// Batch the trim independently of the tintable parts and articulated joints.
const runDetail = new Map([
  [cushion, soft],
  [oval, ball],
])
const trimMaterial = satin.clone()
trimMaterial.vertexColors = true
function trim(...parts) {
  for (const p of parts) batch(p, false, trimMaterial, runDetail)
}
function turned(profile, n = 36) {
  return new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    n,
  )
}
// The expression is drawn once onto the curved face, with room for blinks.
function expression(closed) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  const tint = ctx.createLinearGradient(0, 0, 0, 512)
  for (const [stop, c] of [
    [0, '#bd5f46'],
    [0.26, '#ed9261'],
    [0.43, '#ffbc86'],
    [0.76, '#ffc18b'],
    [1, '#f69168'],
  ])
    tint.addColorStop(stop, c)
  ctx.fillStyle = tint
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
    const x = 256 + sign * 103
    const blush = ctx.createRadialGradient(256 + sign * 153, 322, 6, 256 + sign * 153, 322, 71)
    blush.addColorStop(0, '#ff7159')
    blush.addColorStop(1, '#ff785900')
    dot(256 + sign * 153, 322, 73, 58, blush)
    arc(x, 191, 31, -22, '#612c36', 13)
    if (closed) arc(x, 279, 31, -29, '#351f32', 13)
    else {
      const iris = ctx.createLinearGradient(x, 204, x, 318)
      iris.addColorStop(0, '#211532')
      iris.addColorStop(0.52, '#3a1c33')
      iris.addColorStop(1, '#bd6033')
      dot(x, 265, 42, 57, '#fffaec')
      dot(x, 257, 40, 55, '#45202d')
      dot(x, 259, 36, 50, iris)
      arc(x, 287, 21, 20, '#ef9540', 6)
      dot(x, 253, 26, 39, '#25192d')
      dot(x - 12, 231, 13, 15, 'white')
      dot(x + 14, 272, 6.5, 6.5, '#ffeac3')
      arc(x, 221, 35, -37, '#341b2c', 8)
    }
    for (const [u, v] of [
      [135, 329],
      [156, 321],
      [174, 330],
    ])
      dot(256 + sign * u, v, 4, 4, '#ffdfad')
  }
  ctx.fillStyle = '#702535'
  ctx.beginPath()
  ctx.moveTo(205, 352)
  ctx.quadraticCurveTo(256, 369, 307, 352)
  ctx.bezierCurveTo(297, 419, 216, 419, 205, 352)
  ctx.fill()
  ctx.clip()
  dot(256, 404, 44, 24, '#ff7c78')
  dot(255, 350, 49, 17, '#fff8e1')
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
const expressionMaps = [expression(false), expression(true)]
const cheeks = new T.SphereGeometry(0.5, 40, 26)
{
  const { position: v, uv } = cheeks.attributes
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i)
    v.setX(i, x * (1 - 0.2 * y))
    uv.setXY(i, z < 0 ? 0.5 - x : 0, 0.5 + y)
  }
  cheeks.computeVertexNormals()
}
const face = plush(headJoint, white, 0, 0.362, -0.064, 1.042, 0.93, 0.923, cheeks)
face.material.map = face.material.emissiveMap = expressionMaps[0]
face.material.emissiveIntensity = 0.325
face.material.roughness = 0.84
const ears = group(headJoint)
plush(ears, skin, 0, 0.252, -0.509, 0.083, 0.056, 0.059)
const hairBase = group(headJoint)
// Taper each lock towards the tip and sweep the lower half sideways.
const lock = new T.SphereGeometry(0.5, 12, 10)
{
  const v = lock.attributes.position
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i),
      k = 1 + 0.68 * y
    v.setXYZ(i, v.getX(i) * k + 0.32 * (y - 0.4) ** 2, y, v.getZ(i) * k)
  }
  lock.computeVertexNormals()
}
plush(hairBase, hair, 0, 0.451, 0.147, 1.115, 0.939, 0.872)
plush(hairBase, hair, 0, 0.64, 0.002, 1.13, 0.64, 1.077)
for (const s of [-1, 1]) {
  plush(ears, skin, s * 0.506, 0.305, -0.004, 0.201, 0.231, 0.161)
  plush(ears, 0xee705b, s * 0.534, 0.307, -0.061, 0.104, 0.122, 0.061)
  plush(hairBase, hair, s * 0.472, 0.498, -0.157, 0.171, 0.418, 0.23, lock, -s * 0.25)
  for (let j = 0; j < 3; j++) {
    const a = s * (0.34 + j * 0.42)
    const tuft = plush(
      hairBase,
      j === 1 ? 0x623144 : hair,
      0.442 * Math.sin(a),
      0.291 + j * 0.037,
      0.113 + 0.374 * Math.cos(a),
      0.36,
      0.542,
      0.195,
      lock,
      -0.24 + s * 0.15,
    )
    tuft.rotation.order = 'YXZ'
    tuft.rotation.y = a
    tuft.rotation.x = 0.29
  }
}
const fringe = group(headJoint, 0, 0.65, -0.389)
for (const [x, y, z, w, h, r, c] of [
  [-0.301, -0.016, 0.065, 0.269, 0.371, -0.7, hair],
  [-0.159, 0.012, -0.019, 0.281, 0.422, -0.97, cocoa],
  [-0.016, 0.04, -0.038, 0.245, 0.415, -1.09, hair],
  [0.267, 0.003, 0.038, 0.245, 0.386, 0.54, hair],
  [0.163, 0.026, -0.019, 0.2, 0.341, 0.36, cocoa],
])
  plush(fringe, c, x, y, z, w, h, 0.206, lock, r)
const sideLocks = group(headJoint)
for (const s of [-1, 1]) {
  plush(sideLocks, hair, 0.453 * s, 0.337, -0.221, 0.167, 0.513, 0.203, lock, s * 0.15)
  plush(sideLocks, cocoa, 0.416 * s, 0.36, -0.285, 0.167, 0.481, 0.162, lock, s * 0.22)
}
for (let j = 0; j < 2; j++)
  plush(
    sideLocks,
    gold,
    -0.413 - 0.022 * j,
    0.463 - 0.054 * j,
    -0.366 + 0.017 * j,
    0.141,
    0.039,
    0.03,
    oval,
    -0.43,
  )
const pony = group(headJoint, -0.357, 0.356, 0.363)
plush(pony, gold, -0.094, 0, 0.099, 0.283, 0.286, 0.222)
plush(pony, hair, -0.192, -0.14, 0.25, 0.426, 0.603, 0.427, lock, -0.56)
plush(pony, cocoa, -0.279, -0.272, 0.258, 0.341, 0.462, 0.29, lock, -0.54)
plush(pony, hair, -0.208, -0.277, 0.295, 0.249, 0.486, 0.287, lock, -0.48)
function sprout(parent, x, y, z, k) {
  const badge = group(parent, x, y, z),
    s = Math.sign(z)
  badge.scale.setScalar(k)
  plush(badge, 0xffb12f, 0, 0, 0, 0.281, 0.281, 0.061)
  plush(badge, 0xfff6d9, 0, 0, s * 0.016, 0.246, 0.246, 0.065)
  plush(badge, 0x008078, -0.038, 0.007, s * 0.051, 0.072, 0.144, 0.023, oval, 0.69)
  plush(badge, 0x3ac970, 0.036, -0.012, s * 0.051, 0.069, 0.116, 0.022, oval, -0.81)
  return badge
}
// A fitted six-panel cap. The seams follow the curved crown, as does the stitching.
const cap = group(headJoint, 0, 0.785, 0)
const crown = plush(
  cap,
  white,
  0,
  0,
  0,
  1,
  1,
  0.97,
  turned(
    [
      [0, -0.104],
      [0.544, -0.104],
      [0.584, -0.082],
      [0.601, -0.027],
      [0.59, 0.09],
      [0.546, 0.194],
      [0.473, 0.273],
      [0.353, 0.333],
      [0.186, 0.37],
      [0, 0.383],
    ],
    60,
  ),
)
{
  const a = document.createElement('canvas')
  a.width = 768
  a.height = 256
  const c = a.getContext('2d')
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 768, 256)
  for (let x = 64; x < 768; x += 128) {
    c.fillStyle = '#c8baca'
    c.fillRect(x - 1, 0, 2, 256)
    c.fillStyle = '#e4d1cf'
    for (let y = 0; y < 256; y += 8) for (let s of [-4, 4]) c.fillRect(x + s, y, 1.4, 4)
    c.fillStyle = '#ac8896'
    c.beginPath()
    c.ellipse(x + 32, 109, 5, 7, 0, 0, Math.PI * 2)
    c.fill()
  }
  crown.material.map = new T.CanvasTexture(a)
  crown.material.map.colorSpace = T.SRGBColorSpace
}
const hatBand = plush(
  cap,
  red,
  0,
  -0.084,
  0,
  1,
  1,
  0.97,
  turned([
    [0, -0.057],
    [0.557, -0.057],
    [0.592, -0.04],
    [0.603, 0],
    [0.6, 0.036],
    [0.575, 0.045],
    [0, 0.045],
  ]),
)
const brim = new T.SphereGeometry(0.5, 36, 10)
{
  const v = brim.attributes.position
  for (let i = 0; i < v.count; i++) v.setY(i, v.getY(i) - 3 * v.getX(i) ** 2)
  brim.computeVertexNormals()
}
const visor = plush(cap, red, 0, -0.078, -0.484, 1.036, 0.096, 0.568, brim)
visor.rotation.x = 0.122
const capTrim = group(cap)
plush(capTrim, cream, 0, -0.101, -0.483, 1.026, 0.084, 0.567, brim).rotation.x = 0.122
sprout(capTrim, 0, 0.105, -0.569, 1.04).rotation.x = 0.35
plush(capTrim, 0x432339, 0, -0.061, 0.571, 0.346, 0.23, 0.056)
plush(capTrim, cream, 0, -0.103, 0.6, 0.398, 0.076, 0.048, soft)
for (let j = -1; j <= 1; j++) plush(capTrim, 0x904533, j * 0.048, -0.104, 0.626, 0.024, 0.024, 0.014)
plush(capTrim, gold, -0.136, -0.102, 0.623, 0.074, 0.097, 0.027, soft)
plush(capTrim, 0xffb330, 0, 0.377, 0, 0.17, 0.089, 0.17)
const shoot = group(cap, 0, 0.389, 0)
plush(shoot, 0x007963, 0, 0.06, 0, 0.044, 0.159, 0.044)
plush(shoot, 0x06ae78, -0.105, 0.156, 0, 0.163, 0.315, 0.114, oval, 0.92)
plush(shoot, 0x8cda38, 0.115, 0.129, 0.012, 0.145, 0.299, 0.117, oval, -1.16)
const bucketHat = group(headJoint, 0, 0.81, 0)
plush(
  bucketHat,
  0x308ad9,
  0,
  0,
  0,
  1,
  1,
  0.97,
  turned([
    [0, -0.139],
    [0.6, -0.139],
    [0.54, 0.212],
    [0.519, 0.259],
    [0.456, 0.278],
    [0, 0.29],
  ]),
)
plush(
  bucketHat,
  0x6ae1ce,
  0,
  -0.04,
  0,
  1,
  0.126,
  0.97,
  turned([
    [0, -0.5],
    [0.613, -0.5],
    [0.599, 0.5],
    [0, 0.5],
  ]),
)
plush(
  bucketHat,
  0x246ec1,
  0,
  -0.06,
  0,
  1,
  1,
  0.97,
  turned([
    [0, -0.14],
    [0.692, -0.159],
    [0.743, -0.146],
    [0.734, -0.103],
    [0.584, 0.008],
    [0, 0.008],
  ]),
)
sprout(bucketHat, 0, 0.043, -0.578, 0.85)
const beanieHat = group(headJoint, 0, 0.809, 0)
plush(beanieHat, 0xff9270, 0, 0.069, 0, 1.21, 0.735, 1.19, new T.SphereGeometry(0.5, 32, 18))
plush(
  beanieHat,
  0xe24b51,
  0,
  -0.061,
  0,
  1,
  1,
  0.98,
  turned([
    [0, -0.11],
    [0.586, -0.11],
    [0.623, -0.08],
    [0.626, 0.065],
    [0.601, 0.11],
    [0, 0.11],
  ]),
)
plush(beanieHat, cream, 0, 0.446, 0, 0.275, 0.273, 0.275)
plush(beanieHat, gold, 0.245, -0.055, -0.567, 0.126, 0.167, 0.049, soft).rotation.y = -0.41
trim(ears, hairBase, fringe, sideLocks, pony, capTrim, shoot, bucketHat, beanieHat)
const shirtMesh = plush(waist, green, 0, 0.31, 0, 0.757, 0.729, 0.52, soft)
const teeBadge = sprout(waist, -0.113, 0.368, -0.268, 0.548)
const straps = group(waist)
for (const s of [-1, 1]) {
  plush(straps, 0x163155, s * 0.254, 0.398, -0.231, 0.097, 0.502, 0.111, soft, -0.122 * s)
  plush(straps, 0x163155, s * 0.228, 0.608, -0.029, 0.112, 0.143, 0.476, soft)
  plush(straps, 0xf4ac37, s * 0.257, 0.351, -0.29, 0.113, 0.075, 0.032, soft, -0.122 * s)
  plush(straps, navy, s * 0.257, 0.351, -0.307, 0.062, 0.026, 0.009, soft, -0.122 * s)
}
plush(straps, 0xffc656, 0, 0.558, -0.159, 0.393, 0.088, 0.204, soft)
trim(straps, teeBadge)
const jacket = group(waist, 0, 0.304, 0)
const jacketShell = plush(jacket, cream, 0, 0, 0, 0.811, 0.762, 0.56, soft)
const jacketHem = plush(jacket, cream, 0, -0.326, 0, 0.786, 0.099, 0.538, soft)
const jacketZipper = plush(jacket, 0xefa434, 0, -0.031, -0.28, 0.025, 0.541, 0.027, soft)
const jacketCollar = plush(jacket, gold, 0, 0.258, -0.173, 0.397, 0.115, 0.235, soft)
const jacketBadge = sprout(jacket, -0.125, 0.066, -0.289, 0.519)
const varsityPatch = group(jacket)
for (let j = 0; j < 4; j++)
  plush(varsityPatch, 0xffdd94, 0, 0.166 - 0.127 * j, -0.286, 0.049, 0.049, 0.02)
trim(jacketBadge, varsityPatch)
const shoes = [],
  trouserMeshes = [],
  jacketCuffs = [],
  sleeveMeshes = [],
  limbs = []
for (const s of [-1, 1]) {
  const arm = group(waist, s * 0.386, 0.518),
    elbow = group(arm, 0, -0.315),
    leg = group(body, s * 0.177, 0.8),
    knee = group(leg, 0, -0.34),
    ankle = group(knee, 0, -0.36)
  sleeveMeshes.push(plush(arm, mint, 0, -0.114, 0, 0.273, 0.385, 0.298, soft))
  jacketCuffs.push(plush(arm, cream, 0, -0.269, 0, 0.274, 0.085, 0.295, soft))
  const hand = group(elbow)
  plush(hand, skin, 0, -0.084, -0.085, 0.21, 0.226, 0.364).rotation.x = -0.61
  plush(hand, skin, 0, -0.153, -0.213, 0.251, 0.254, 0.261)
  plush(hand, skin, -s * 0.091, -0.108, -0.276, 0.113, 0.13, 0.117)
  if (s === 1) {
    plush(hand, 0x113957, 0, -0.067, -0.095, 0.238, 0.081, 0.238, tube).rotation.x = 0.96
    plush(hand, 0xffb836, 0.096, -0.069, -0.116, 0.072, 0.15, 0.147)
    plush(hand, 0x065568, 0.13, -0.069, -0.116, 0.021, 0.104, 0.103)
  }
  trouserMeshes.push(
    plush(leg, navy, 0, -0.184, 0, 0.303, 0.422, 0.304, soft),
    plush(knee, navy, 0, -0.155, 0, 0.243, 0.338, 0.266, soft),
  )
  const shoe = plush(ankle, white, 0, 0.036, -0.069, 0.298, 0.215, 0.503, soft)
  const shoeTrim = plush(ankle, red, 0, -0.069, -0.072, 0.313, 0.074, 0.522, soft)
  const heel = plush(ankle, red, 0, 0.046, 0.148, 0.295, 0.161, 0.108, soft)
  const toe = plush(ankle, white, 0, 0.005, -0.275, 0.297, 0.139, 0.187, soft)
  const stripe = plush(ankle, red, s * 0.139, 0.051, -0.063, 0.045, 0.079, 0.251, soft)
  stripe.rotation.x = -0.38

  const laces = group(ankle)
  plush(laces, cream, 0, 0.147, 0, 0.225, 0.127, 0.235, tube)
  plush(laces, 0xffbb3e, 0, 0.167, 0, 0.232, 0.034, 0.239, tube)
  plush(laces, cream, 0, -0.036, -0.073, 0.314, 0.046, 0.526, soft)
  plush(laces, cream, 0, 0.078, 0.199, 0.119, 0.054, 0.018, soft)
  const ties = group(ankle)
  for (let j = 0; j < 3; j++)
    plush(ties, 0x174c60, 0, 0.15 - 0.007 * j, -0.131 - 0.052 * j, 0.186, 0.028, 0.033, ball)
  shoes.push({ shoe, shoeTrim, heel, toe, stripe, ties })
  trim(ties)
  trim(laces, hand)
  limbs.push({ s, arm, leg, knee, elbow, ankle })
}
// Packs have independent silhouettes. The body and outer pocket use the saved palette.
const bags = []
for (let i = 0; i < 3; i++) {
  const root = group(pack)
  const detail = group(root)
  const bag = plush(
    root,
    navy,
    0,
    1.121,
    0.322,
    [0.674, 0.655, 0.692][i],
    [0.719, 0.75, 0.771][i],
    0.394,
    i === 1 ? oval : soft,
  )
  const pocket = plush(root, gold, 0, 1.006, 0.495, i === 1 ? 0.459 : 0.54, 0.266, 0.163, soft)
  plush(detail, 0x432f48, 0, 1.061, 0.578, i === 1 ? 0.362 : 0.452, 0.028, 0.019, soft)
  plush(detail, cream, -0.147, 1.023, 0.593, 0.045, 0.096, 0.026, soft, -0.21)
  if (i === 0) {
    plush(detail, 0x0d364a, 0, 1.275, 0.463, 0.651, 0.382, 0.152, soft)
    plush(detail, 0x00a49c, 0, 1.293, 0.476, 0.655, 0.354, 0.154, soft)
    sprout(detail, 0, 1.287, 0.552, 0.903)
    for (const s of [-1, 1]) {
      plush(detail, 0x144858, s * 0.248, 1.186, 0.526, 0.064, 0.133, 0.036, soft)
      plush(detail, gold, s * 0.248, 1.175, 0.548, 0.074, 0.054, 0.016, soft)
    }
  } else if (i === 1) {
    for (const s of [-1, 1])
      plush(detail, 0xa8fbe5, 0.138 * s, 1.238, 0.475, 0.049, 0.263, 0.039, soft, -s * 0.53)
    sprout(detail, 0, 1.265, 0.497, 0.74)
  } else {
    plush(detail, 0xffb75e, 0, 1.436, 0.34, 0.79, 0.177, 0.28, soft)
    for (const s of [-1, 1])
      plush(detail, 0x432f48, 0.221 * s, 1.437, 0.34, 0.086, 0.195, 0.295, soft)
    sprout(detail, 0, 1.25, 0.516, 0.734)
  }
  // Bottle and elastic side pocket
  plush(detail, 0x4bb9f2, -0.347, 1.116, 0.343, 0.152, 0.369, 0.152, tube)
  plush(detail, cream, -0.347, 1.286, 0.343, 0.161, 0.062, 0.161, tube)
  plush(detail, 0x114464, -0.347, 1.323, 0.343, 0.101, 0.052, 0.101, tube)
  plush(detail, 0x12495b, -0.328, 1.001, 0.348, 0.214, 0.214, 0.233, soft)
  plush(detail, mint, -0.328, 1.087, 0.348, 0.222, 0.038, 0.248, soft)
  trim(detail)
  bags.push({ root, bag, pocket })
}
// A little citrus charm swings from the zip, clear of the runner's right elbow.
const charm = group(pack, 0.302, 1.185, 0.48)
plush(charm, navy, 0.048, -0.067, 0.018, 0.028, 0.179, 0.032, oval, 0.65)
plush(charm, 0xffa41b, 0.099, -0.171, 0.039, 0.189, 0.185, 0.14)
plush(charm, 0x73d74e, 0.152, -0.092, 0.067, 0.106, 0.055, 0.066, oval, 0.449)
for (const x of [0.068, 0.129]) plush(charm, 0x49243c, x, -0.172, 0.104, 0.022, 0.037, 0.018)
trim(charm)
const shadow = contact(scene, 0, 0, 1.9, 1.32, 0.49)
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
// Keep the full close-up model in the locker. The chase view has one
// colored mesh per moving joint, plus the textured cap and face.
const runMaterial = new T.MeshPhongMaterial({ vertexColors: true, shininess: 12, specular: 0x171717 })
const raceJoints = new Set([waist, headJoint, pack, pony, charm, shoot])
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
function applyRunnerLook() {
  resetRig()
  const lv = runnerLevel()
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
  if (!runnerLooks[runnerShirt] || runnerLooks[runnerShirt].level > lv) runnerShirt = 0
  if (!runnerBags[runnerBag] || runnerBags[runnerBag].level > lv) runnerBag = 0
  shirtMesh.material.color.setHex(runnerLooks[runnerShirt].color)
  for (const sleeve of sleeveMeshes)
    sleeve.material.color.setHex(
      runnerStyle === 2 ? 0x253f6b : runnerStyle === 1 ? 0xece4d4 : runnerLooks[runnerShirt].color,
    )
  bags.forEach(({ root, bag, pocket }, i) => {
    root.visible = i === runnerBagShape
    bag.material.color.setHex(runnerBags[runnerBag].color)
    pocket.material.color.setHex(runnerBags[runnerBag].trim)
  })
  jacket.visible = runnerStyle !== 0
  jacketShell.material.color.setHex(runnerStyle === 2 ? 0x253f6b : 0xece4d4)
  jacketZipper.visible = runnerStyle === 1
  varsityPatch.visible = runnerStyle === 2
  for (const cuff of jacketCuffs) {
    cuff.material.color.setHex(runnerStyle === 2 ? 0xf2d17b : runnerStyle === 1 ? 0x3aa6ad : 0xffd15d)
  }
  jacketHem.material.color.setHex(runnerStyle === 2 ? 0x253f6b : 0xece4d4)
  jacketCollar.material.color.setHex(runnerStyle === 2 ? 0xf2d17b : 0xece4d4)
  for (const pair of shoes) {
    const high = runnerShoe === 2,
      trainer = runnerShoe === 1
    const { color, trim } = runnerShoes[runnerShoe]
    pair.shoe.scale.set(high ? 0.317 : 0.298, high ? 0.276 : 0.215, trainer ? 0.551 : 0.503)
    pair.shoeTrim.scale.set(high ? 0.33 : 0.313, 0.074, trainer ? 0.562 : 0.522)
    pair.heel.scale.y = high ? 0.22 : 0.161
    pair.toe.visible = trainer
    pair.ties.position.y = high ? 0.031 : 0
    pair.ties.position.z = trainer ? -0.017 : 0
    for (const m of [pair.shoe, pair.toe]) m.material.color.setHex(color)
    for (const m of [pair.shoeTrim, pair.heel, pair.stripe]) m.material.color.setHex(trim)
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
