// Beyond the repeating road, the skyline remains at the horizon.
const bud = new T.SphereGeometry(0.5, 5, 3)
const cloudShape = new T.SphereGeometry(0.5, 10, 6)
const skyline = group(scene)
const skyDome = new T.SphereGeometry(83, 18, 12)
{
  const v = skyDome.attributes.position
  const gradient = []
  for (let i = 0; i < v.count; i++) {
    const t = T.MathUtils.smoothstep(v.getY(i) / 83, -0.08, 0.52)
    new T.Color(0xfff8d8)
      .lerp(new T.Color(0x50cdff), Math.min(1, t * 2.5))
      .lerp(new T.Color(0x238ae7), t)
      .toArray(gradient, i * 3)
  }
  skyDome.setAttribute('color', new T.Float32BufferAttribute(gradient, 3))
}
const dome = new T.Mesh(
  skyDome,
  new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false }),
)
scene.add(dome)
for (const [x, y, scale] of [
  [-16, 13, 1],
  [13, 10, 0.85],
  [0, 20, 1.2],
  [-4, 7, 0.54],
  [21, 24, 1],
]) {
  const puff = group(skyline, x, y, -46)
  puff.scale.setScalar(scale)
  for (const [a, b, w] of [
    [0, 0, 15],
    [-3, 1, 7],
    [0.5, 1.8, 8],
    [4, 0.6, 6],
  ]) {
    shape(puff, white, a, b, 0, w, w === 15 ? 2.8 : w * 0.78, 5, cloudShape)
  }
}
for (let i = -4; i <= 4; i++) {
  shape(
    skyline,
    i % 2 ? 0x56c9bf : 0x68bbab,
    i * 7,
    -2,
    -49 + Math.abs(i) * 2,
    15,
    20 + 6 * Math.cos(i * 2.4),
    11,
    ball,
  )
}
batch(skyline)
// One tiled surface for 30 m. Joints, soft tree shadows and inlays cost no
// separate meshes. The two maps share the same markings and lane centers.
function paving(inside) {
  const a = document.createElement('canvas')
  a.width = 512
  a.height = 2048
  const ctx = a.getContext('2d')
  const tiles = inside
    ? ['#ffe3b9', '#ffeace', '#ffe4c0']
    : ['#ffb779', '#ffbd82', '#ffbd85', '#ffb87d']
  ctx.fillStyle = inside ? '#e5be99' : '#df885d'
  ctx.fillRect(0, 0, 512, 2048)
  for (let j = 0; j < 20; j++) {
    const y = 102.4 * j
    for (let i = -1; i < 4; i++) {
      const x = (i + (j % 2) * 0.5) * 128
      ctx.fillStyle = inside ? '#fff7d9' : '#ffd795'
      ctx.beginPath()
      ctx.roundRect(x, y, 127, 101.4, 5)
      ctx.fill()
      ctx.fillStyle = tiles[(i + 1 + j * 3) % tiles.length]
      ctx.beginPath()
      ctx.roundRect(x, y + 2, 127, 99.4, 5)
      ctx.fill()
    }
  }
  for (const s of [-1, 1]) {
    ctx.save()
    ctx.translate(256, 0)
    ctx.scale(s, 1)
    ctx.fillStyle = inside ? '#479f9e' : '#ea8053'
    ctx.fillRect(226, 0, 30, 2048)
    ctx.fillStyle = '#fffacd'
    ctx.fillRect(225, 0, 5, 2048)
    for (let i = 0; i < 10; i++) {
      ctx.beginPath()
      ctx.roundRect(71.5, 204.8 * i + 43, 6.5, 103, 3)
      ctx.fill()
    }
    for (let k = 0; k < 3; k++) {
      ctx.save()
      ctx.translate(0, ((k + 0.5) * 2048) / 3)
      if (inside) {
        ctx.fillStyle = '#ffffff52'
        ctx.transform(1, 0.25, 0, 1, 0, 0)
        for (let j = 0; j < 4; j++) ctx.fillRect(75, -237 + 119 * j, 191, 102)
      } else {
        ctx.fillStyle = '#70386b26'
        ctx.beginPath()
        for (let j = 0; j < 13; j++) {
          const x = 259 + Math.cos(j * 2.4 + k) * 75,
            y = Math.sin(j * 2.4 + k) * 172
          ctx.moveTo(x + 69, y)
          ctx.ellipse(x, y, 69, 88, 0.54, 0, Math.PI * 2)
        }
        ctx.fill()
        for (let j = 0; j < 9; j++) {
          ctx.fillStyle = j % 2 ? '#ffe7a7' : '#ef875b'
          ctx.beginPath()
          ctx.ellipse(207 + Math.cos(j * 7 + k) * 34, j * 54 - 215, 4, 9, j * 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()
    }
    const shade = ctx.createLinearGradient(173, 0, 251, 0)
    shade.addColorStop(0, '#69253a00')
    shade.addColorStop(1, '#69253a42')
    ctx.fillStyle = shade
    ctx.fillRect(173, 0, 83, 2048)
    ctx.restore()
  }
  const tex = new T.CanvasTexture(a)
  tex.anisotropy = phone.matches ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy())
  tex.wrapT = T.RepeatWrapping
  tex.repeat.y = 4
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
const outdoorTiles = paving(false),
  indoorTiles = paving(true)
// Upload the second map before the first indoor transition.
const warmFloor = () => renderer.initTexture(indoorTiles)
if (window.requestIdleCallback) window.requestIdleCallback(warmFloor, { timeout: 2500 })
else setTimeout(warmFloor, 300)
const floorMaterial = new T.MeshBasicMaterial({ map: outdoorTiles })
const floorSegment = new T.PlaneGeometry(7.6, 120, 1, 96).rotateX(-Math.PI / 2)
function palm(g, x, z, k) {
  const t = group(g, x, 0, z)
  t.scale.setScalar(k)
  const lean = Math.sign(x) * 0.08
  shape(t, 0xa35234, 0, 2.35, 0, 0.389, 4.7, 0.389, tube, lean)
  for (let j = 0; j < 4; j++)
    shape(t, 0xcb7944, (1.75 - j) * lean, 0.6 + j, 0, 0.422, 0.143, 0.423, tube, lean)
  for (let j = 0; j < 10; j++) {
    const f = group(t, -2.35 * lean, 4.6, 0)
    f.rotation.y = j * 2.4
    // A ridged frond arcs out from the crown.
    const c = [0x007951, 0x28b559, 0x54cc52, 0x089657, 0x98d83b][j % 5]
    shape(f, c, 0, 0, 0, 1, j > 5 ? 0.68 : 1, j > 5 ? 0.73 : 1, frond).rotation.x = j > 5 ? -0.48 : 0
  }
  for (const s of [-1, 1])
    shape(t, 0xe78d27, -2.35 * lean + s * 0.203, 4.31, 0.18, 0.46, 0.533, 0.46, ball)
}
const frond = (() => {
  const geo = new T.PlaneGeometry(1, 1, 2, 6)
  const v = geo.attributes.position
  for (let i = 0; i < v.count; i++) {
    const t = 0.5 - v.getY(i),
      w = v.getX(i)
    v.setXYZ(
      i,
      w * (0.11 + 1.31 * Math.sin(t * Math.PI) ** 0.65),
      t * (2.43 - 3.58 * t) - w * w * 1.32,
      t * 2.74,
    )
  }
  geo.computeVertexNormals()
  return geo
})()
// Cream dorm blocks, tile roofs, shaded windows and striped sun awnings.
function block(g, s, z, i) {
  const h = 6.6 + (i % 3) * 1.43
  const x = 11.7 * s
  shape(g, i % 3 === 2 ? 0xffc657 : 0xffe4af, x, h / 2, z, 7, h, 9.54)
  shape(g, 0xb74234, x, h + 0.07, z, 7.8, 0.39, 10)
  for (const side of [-1, 1])
    shape(g, 0xf9683e, x + side * 1.96, h + 0.94, z, 4.52, 0.36, 10, box, -side * 0.41)
  for (let j = 1; j < h - 1.56; j += 2.45) {
    shape(g, 0x18405b, x - 3.5 * s, j + 0.56, z, 0.12, 1.56, 8.7)
    shape(g, 0x3a90a0, x - 3.58 * s, j + 0.45, z, 0.052, 1.21, 8.7)
    shape(g, 0x9bdbce, x - 3.62 * s, j + 0.148, z, 0.045, 0.28, 8.71)
    for (let a = -4; a <= 4; a += 2) shape(g, cream, x - 3.61 * s, j + 0.55, z + a, 0.28, 1.69, 0.175)
    shape(g, cream, x - 3.61 * s, j - 0.29, z, 0.91, 0.18, 9)
    if (j === 1)
      for (let a = -5; a <= 5; a++)
        shape(
          g,
          a % 2 ? 0xff6442 : cream,
          x - 4.06 * s,
          j + 1.412,
          z + a * 0.81,
          1.4,
          0.19,
          0.81,
          box,
          s * 0.32,
        )
  }
}
for (let i = 0; i < 10; i++) {
  const z = -i * 10
  shape(street, 0x97df58, 0, -0.25, z, 80, 0.35, 10)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      shape(
        land,
        j % 2 ? 0xfff1c9 : 0x0ca9a4,
        3.78 * s,
        0.128,
        z + ((j - 2.5) * 10) / 6,
        0.287,
        0.285,
        1.65,
        box,
      )
    shape(land, 0xffd8a1, s * 4.75, 0.04, z, 2.1, 0.18, 10)
    if (i % 3 === 1) {
      const t = group(street, s * 6.6, 0, z)
      shape(t, 0x864436, 0, 2.06, 0, 0.62, 4.36, 0.64, tube)
      for (let j = 0; j < 6; j++)
        shape(
          t,
          [0x168254, 0x119353, 0x51bb44, 0x29aa5a, 0x7acf46, 0x9bdd39][j],
          Math.sin(j * 2) * 1.34,
          4.05 + 0.51 * j,
          Math.cos(j * 2),
          4.39,
          3.44,
          4.23,
          ball,
        )
    } else palm(street, s * (s < 0 ? 6.83 : 5.87), z + 0.65, 1 + (i % 3) * 0.105)
    for (let j = 0; j < 4; j++) {
      let p = z + j * 2.5 - 3.75
      shape(street, [0x25984e, 0x5bbd3b, 0x099660][j % 3], 6.95 * s, 0.55, p, 2.05, 1.61, 3.65, ball)
      for (let l = 0; l < 3; l++)
        shape(
          street,
          [0xf24b67, cream, 0xffb51e][j % 3],
          6.11 * s,
          0.94 + 0.164 * (l % 2),
          p + l * 0.219,
          0.266,
          0.283,
          0.295,
          bud,
        )
    }
    block(street, s, z, i)
    shape(hall, 0xffe7bc, s * 5, 3, z, 0.4, 6, 10)
    shape(hall, 0x4cbecb, s * 4.76, 2.8, z, 0.2, 2.3, 8.5)
    shape(hall, 0xa2ebdb, s * 4.625, 2.19, z, 0.11, 1.16, 8.43)
    for (let a of [-3, -1, 1, 3]) shape(hall, cream, s * 4.55, 2.8, z + a, 0.18, 2.3, 0.13)
    shape(hall, cream, s * 4.55, 3.34, z, 0.15, 0.129, 8.5)
    shape(hall, 0xb45f34, s * 4.6, 1.58, z, 0.44, 0.149, 9)
    shape(hall, 0x176764, s * 4.67, 0.55, z, 0.19, 1.1, 10)
    shape(hall, 0x217885, s * 4.5, 3, z + 4, 0.6, 6, 0.6)
    for (const h of [0.364, 4.52, 5.32]) shape(hall, gold, s * 4.5, h, z + 4, 0.685, 0.153, 0.685)
    shape(hall, 0x2e8790, s * 3.98, 5.18, z + 4, 0.47, 1.99, 0.51, box, -s * 0.775)
    shape(hall, 0xffc559, s * 2.78, 5.72, z, 0.32, 0.18, 10)
  }
  shape(hall, 0x78c4bd, 0, 6, z, 10, 0.4, 10)
  shape(hall, 0x247581, 0, 5.666, z + 4, 9.2, 0.389, 0.497)
  shape(hall, 0xfffbde, 0, 5.71, z, 2.6, 0.25, 1.2, soft)
  if (i % 3 === 0) {
    for (const s of [-1, 1]) {
      shape(land, navy, s * 4.1, 2.6, z, 0.176, 5.28, 0.176, tube)
      shape(land, green, s * 4.1, 0.53, z, 0.344, 1, 0.344, tube)
      for (const h of [0.996, 4.92, 5.349]) shape(land, gold, s * 4.1, h, z, 0.36, 0.16, 0.36, tube)
      shape(land, gold, s * 4.1, 5.582, z, 0.399, 0.399, 0.399, ball)
    }
    shape(land, green, 0, 5.3, z, 8.51, 0.211, 0.379)
    for (let j = -6; j <= 6; j++) {
      shape(
        street,
        [0xff4941, 0xffb518, 0x11c7bd, cream][(j + 6) % 4],
        j * 0.596,
        4.93,
        z,
        0.695,
        0.59,
        0.137,
        cone,
        Math.PI,
      )
    }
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
    const side = Math.sign(x)
    shape(decor[0], navy, x, 2.071, z, 0.122, 4.14, 0.122, tube)
    shape(decor[0], navy, x, 0.519, z, 0.251, 0.762, 0.251, tube)
    shape(decor[0], gold, x, 3.98, z, 0.275, 0.148, 0.275, tube)
    shape(decor[0], 0xfffad8, x, 4.28, z, 0.503, 0.562, 0.503, ball)
    shape(decor[0], 0x0d6268, x, 4.574, z, 0.627, 0.31, 0.627, cone)
    shape(decor[0], navy, x + side * 0.543, 3.815, z, 1.22, 0.077, 0.082)
    shape(decor[0], n % 2 ? 0xf85446 : 0xffa70e, x + side * 0.542, 3.023, z, 0.881, 1.52, 0.08)
    shape(decor[0], cream, x + side * 0.542, 2.478, z + 0.047, 0.882, 0.089, 0.022)
    for (const k of [-1, 1])
      shape(
        decor[0],
        cream,
        x + side * 0.542 + k * 0.133,
        3.17,
        z + 0.05,
        0.223,
        0.529,
        0.09,
        ball,
        -k * 0.72,
      )
    for (const h of [0.956, 1.214]) shape(decor[1], 0xd5763c, side * 5.566, h, z, 0.163, 0.21, 3)
    for (const dz of [-1, 1]) shape(decor[1], navy, side * 5.594, 0.927, z + dz, 0.125, 0.79, 0.18)
    shape(decor[1], 0xc57b50, x * 1.26, 0.6, z, 0.72, 0.16, 3)
    for (let k of [-1, 1]) shape(decor[1], navy, x * 1.26, 0.34, z + k, 0.45, 0.56, 0.14)
    if (x > 0) {
      shape(decor[2], gold, x + 0.87, 3.45, z, 2.77, 0.21, 6)
      shape(decor[2], 0x1b807f, x + 0.87, 3.26, z, 2.78, 0.224, 6)
      shape(decor[2], 0x187488, x + 1.471, 1.707, z, 0.169, 3.1, 4.64)
      shape(decor[2], cream, x + 1.329, 1.901, z, 0.128, 1.173, 2.413)
      shape(decor[2], gold, x + 0.861, 0.673, z, 0.862, 0.21, 4.36)
      for (const dz of [-1.8, 1.8])
        shape(decor[2], navy, x + 0.861, 0.396, z + dz, 0.433, 0.557, 0.27)
      for (let k of [-2, 2]) shape(decor[2], navy, x, 1.7, z + k, 0.13, 3.4, 0.13)
    }
    for (let k of [-5, 0, 5]) shape(decor[3], mint, x, 2.9, z + k, 0.25, 5.8, 0.25)
    for (let k = 0; k < 6; k++) {
      const p = decor[4]
      shape(p, navy, x, 1.39, z + k, 0.701, 2.577, 0.99)
      shape(p, k % 2 ? 0x36bfc5 : 0x348ea8, x - side * 0.346, 1.409, z + k, 0.079, 2.483, 0.933)
      shape(p, gold, x - side * 0.419, 1.306, z + k + 0.297, 0.089, 0.253, 0.159)
      for (let l = 0; l < 3; l++)
        shape(p, navy, x - side * 0.39, 2.111 + l * 0.112, z + k, 0.024, 0.043, 0.49)
    }
    for (let k = 0; k < 4; k++) {
      const p = decor[5],
        a = z + k * 1.62
      shape(p, 0xbf4835, x, 1.019, a, 0.794, 1.266, 0.355, soft)
      shape(p, 0xff9c44, x, 0.652, a + 0.353, 0.814, 0.197, 0.763, soft)
      shape(p, navy, x, 0.349, a + 0.251, 0.447, 0.474, 0.446)
      for (const dx of [-0.347, 0.347])
        shape(p, 0x814230, x + dx, 0.867, a + 0.262, 0.092, 0.164, 0.65)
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
const floor = new T.Mesh(floorSegment, floorMaterial)
floor.position.z = -55
land.add(floor)
// Moving scenery stays beyond the three playable lanes.
const passers = []
function student(x, shirt, packColor, bike = false) {
  const root = group(scene, x, 0, 0),
    torso = group(root),
    feet = []
  const y = bike ? 0.27 : 0
  shape(torso, shirt, 0, 1.1 + y, 0, 0.54, 0.69, 0.37, soft)
  const tone = bike ? 0xc27a52 : x > 0 ? 0xffb47a : 0xa6583c
  shape(torso, tone, 0, 1.655 + y, 0.04, 0.649, 0.691, 0.647, ball)
  shape(torso, 0x362034, 0, 1.734 + y, -0.081, 0.713, 0.732, 0.63, ball)
  shape(torso, bike ? gold : 0x432239, 0, 1.913 + y, 0.029, 0.728, 0.381, 0.746, ball)
  for (const side of [-1, 1]) {
    shape(torso, 0x261831, side * 0.13, 1.644 + y, 0.326, 0.066, 0.113, 0.035, ball)
    shape(torso, tone, side * 0.311, 1.603 + y, 0.022, 0.124, 0.139, 0.131, ball)
    shape(torso, navy, side * 0.176, 1.115 + y, 0.18, 0.055, 0.453, 0.076, box, side * 0.11)
  }
  if (bike) shape(torso, 0xff9856, 0, 1.841 + y, 0.212, 0.699, 0.089, 0.596, ball)
  shape(torso, packColor, 0, 1.12 + y, -0.21, 0.42, 0.56, 0.22, soft)
  for (let side of [-1, 1]) {
    shape(torso, shirt, side * 0.29, 1.21 + y, 0, 0.15, 0.3, 0.24, soft)
    shape(torso, tone, side * 0.29, 1 + y, bike ? 0.21 : 0.04, 0.13, 0.15, bike ? 0.59 : 0.25, soft)
    const leg = group(root, side * 0.13, 0.82 + y, 0)
    shape(leg, navy, 0, -0.31, 0, 0.19, 0.65, 0.21, soft)
    shape(leg, cream, 0, -0.64, 0.06, 0.229, 0.158, 0.36, soft)
    shape(leg, shirt, 0, -0.683, 0.06, 0.244, 0.062, 0.37, soft)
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
shape(finishArch, green, 0, 4.69, 0, 7.48, 1.25, 0.229, soft)
for (const s of [-1, 1]) {
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 4; b++)
      shape(
        finishArch,
        (a + b) % 2 ? navy : cream,
        s * (2.641 + a * 0.313),
        4.214 + b * 0.312,
        0.122,
        0.313,
        0.312,
        0.018,
      )
  shape(finishArch, gold, 3.622 * s, 5.443, 0, 0.456, 0.456, 0.45, ball)
}
for (let j = 0; j < 20; j++)
  for (let i = 0; i < 2; i++)
    shape(
      finishArch,
      (i + j) % 2 ? navy : cream,
      (j - 9.5) * 0.36,
      0.014,
      i * 0.36,
      0.36,
      0.013,
      0.36,
    )
batch(finishArch)
sign(finishArch, '570 M   /   FINISH', 0, 4.69, 0.14, 4.5)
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
  skyline.visible = dome.visible = !indoors
  floorMaterial.map = indoors ? indoorTiles : outdoorTiles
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
