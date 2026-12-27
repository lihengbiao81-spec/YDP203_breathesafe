const $ = (id) => document.getElementById(id),
  panel = $('panel'),
  T = window.THREE
if (!T) {
  panel.textContent = 'Could not load 3D graphics. Refresh to try again.'
  throw Error()
}
let renderer
try {
  renderer = new T.WebGLRenderer({ antialias: true })
} catch (e) {
  panel.textContent =
    'WebGL is unavailable here. Open this game in Chrome or Safari with graphics enabled.'
  throw e
}
const canvas = renderer.domElement,
  app = document.querySelector('main'),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(54, 1, 0.1, 110)
app.prepend(canvas)
const phone = matchMedia('(pointer:coarse), (max-width:760px)')
let prevWidth = 0,
  prevHeight = 0,
  prevRatio = 0
// Keep the close-up model sharp in the menu/locker. The running camera needs
// fewer pixels, and the canvas can adapt independently of the crisp HTML HUD.
let mobileRun = false,
  qualityLevel = 0,
  qualitySamples = 0,
  qualityElapsed = 0,
  qualitySlow = 0,
  qualityGood = 0
const runScales = [1, 0.88, 0.76, 0.67]
function updateRunQuality(running, elapsed) {
  const active = phone.matches && running
  if (active !== mobileRun) {
    mobileRun = active
    qualitySamples = qualityElapsed = qualitySlow = qualityGood = 0
    resize()
    return
  }
  if (!active || elapsed <= 0 || elapsed > 250) return
  qualitySamples++
  qualityElapsed += elapsed
  if (elapsed > 22) qualitySlow++
  // Measure sustained missed frames, not isolated GC/loading spikes.
  if (qualityElapsed < 1800) return
  const slow = qualitySlow / qualitySamples
  const average = qualityElapsed / qualitySamples
  let next = qualityLevel
  if (slow > 0.25 && average > 21) {
    next = Math.min(runScales.length - 1, qualityLevel + 1)
    qualityGood = 0
  } else if (slow < 0.06 && average < 18.5) {
    if (++qualityGood >= 3) {
      next = Math.max(0, qualityLevel - 1)
      qualityGood = 0
    }
  } else qualityGood = 0
  qualitySamples = qualityElapsed = qualitySlow = 0
  if (next !== qualityLevel) {
    qualityLevel = next
    resize()
  }
}
function resize() {
  const w = app.clientWidth,
    h = app.clientHeight
  if (!w || !h) return
  const ratio = Math.min(
    devicePixelRatio,
    phone.matches
      ? mobileRun
        ? Math.min(1.2, Math.sqrt(450000 / (w * h))) * runScales[qualityLevel]
        : Math.min(1.35, Math.sqrt(600000 / (w * h)))
      : 1.45,
  )
  if (w === prevWidth && h === prevHeight && ratio === prevRatio) return
  prevWidth = w
  prevHeight = h
  prevRatio = ratio
  cam.aspect = w / h
  cam.fov = Math.max(52, (2 * Math.atan(0.32 / cam.aspect) * 180) / Math.PI)
  app.dataset.fov = cam.fov
  cam.updateProjectionMatrix()
  renderer.setDrawingBufferSize(w, h, ratio)
}
new ResizeObserver(resize).observe(app)
resize()
// Three normally updates even invisible subtrees each frame (including the
// pooled obstacles and unused outfits). In gameplay, only visible nodes are
// rendered; update those in parent-first order. Menu/locker keeps Three's
// usual full update for raycasting and close-up interactions.
function updateVisibleWorld(node) {
  if (!node.visible) return
  node.updateWorldMatrix(false, false)
  for (const child of node.children) updateVisibleWorld(child)
}
scene.background = new T.Color(0x99e1f3)
scene.fog = new T.Fog(0xdaf3ef, 18, 73)
// A peach key, sky fill and a cool edge light keep small silhouettes legible.
const skyLight = new T.HemisphereLight(0xfff9ff, 0xf4daff, 1.72)
scene.add(skyLight)
const sun = new T.DirectionalLight(0xffead0, 2.12),
  rim = new T.DirectionalLight(0xbdeeff, 2.1)
sun.position.set(-7, 10, 5)
rim.position.set(4, 3, -8)
scene.add(sun, rim)
const box = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 8, 5),
  cone = new T.ConeGeometry(0.55, 1, 8),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 10),
  materials = {}
// Construct the normal from the rounded corner itself, including across UV seams.
function beveled(radius, segments) {
  const geo = new T.BoxGeometry(1, 1, 1, segments, segments, segments)
  const { position, normal } = geo.attributes
  const v = new T.Vector3(),
    center = new T.Vector3()
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    center.copy(v).clampScalar(radius - 0.5, 0.5 - radius)
    v.sub(center).normalize()
    normal.setXYZ(i, v.x, v.y, v.z)
    v.multiplyScalar(radius).add(center)
    position.setXYZ(i, v.x, v.y, v.z)
  }
  return geo
}
const soft = beveled(0.22, 3)

function group(p, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  g.position.set(x, y, z)
  p.add(g)
  return g
}
function shape(p, c, x, y, z, w, h, d, geo = box, rz = 0) {
  let mat = (materials[c] ??= new T.MeshLambertMaterial({ color: c }))
  let m = new T.Mesh(geo, mat)
  m.scale.set(w, h, d)
  m.position.set(x, y, z)
  m.rotation.z = rz
  p.add(m)
  return m
}
// Combine rigid parts in local coordinates. Positions, colors and normals are
// built once. Only joint transforms and the visible road range change per frame.
const roadside = []
const painted = new T.MeshLambertMaterial({ vertexColors: true })
const scenery = new T.MeshBasicMaterial({ vertexColors: true })
const channels = ['r', 'g', 'b']
const keyDir = sun.position.clone().normalize(),
  rimDir = rim.position.clone().normalize()
function weld(root, parts, road = false, lod = null) {
  const geo = new T.BufferGeometry()
  const inverse = root.matrixWorld.clone().invert()
  let vertices = 0,
    indices = 0
  if (road) parts.sort((a, b) => b.matrixWorld.elements[14] - a.matrixWorld.elements[14])
  const inputs = parts.map((part) => {
    const source = lod?.get(part.geometry) ?? part.geometry
    vertices += source.attributes.position.count
    indices += source.index?.count ?? source.attributes.position.count
    return source
  })
  const position = new Float32Array(vertices * 3),
    color = new Float32Array(vertices * 3)
  const normal = road ? null : new Float32Array(vertices * 3)
  const index = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices)
  const matrix = new T.Matrix4(),
    dir = new T.Matrix3()
  const v = new T.Vector3(),
    n = new T.Vector3(),
    c = new T.Color()
  const offsets = []
  let base = 0,
    cursor = 0
  parts.forEach((part, i) => {
    const source = inputs[i],
      a = source.attributes
    matrix.multiplyMatrices(inverse, part.matrixWorld)
    dir.getNormalMatrix(matrix)
    // Index boundaries every five meters let the renderer skip scenery
    // behind the camera and beyond the fog in a single draw.
    if (road) {
      while (offsets.length * 5 <= -matrix.elements[14]) offsets.push(cursor)
    }
    for (let j = 0; j < a.position.count; j++) {
      const offset = (base + j) * 3
      v.fromBufferAttribute(a.position, j).applyMatrix4(matrix).toArray(position, offset)
      n.fromBufferAttribute(a.normal, j).applyNormalMatrix(dir)
      if (a.color) c.fromBufferAttribute(a.color, j)
      else c.copy(part.material.color)
      if (road) {
        // Fixed campus pieces only translate. Bake their three light contributions.
        const up = (n.y + 1) * 0.5,
          key = Math.max(0, n.dot(keyDir)) * sun.intensity,
          edge = Math.max(0, n.dot(rimDir)) * rim.intensity
        for (const channel of channels) {
          const fill = T.MathUtils.lerp(skyLight.groundColor[channel], skyLight.color[channel], up)
          c[channel] *=
            (fill * skyLight.intensity + key * sun.color[channel] + edge * rim.color[channel]) /
            Math.PI
        }
      } else n.toArray(normal, offset)
      c.toArray(color, offset)
    }
    const count = source.index?.count ?? a.position.count
    for (let j = 0; j < count; j++) index[cursor++] = base + (source.index ? source.index.getX(j) : j)
    base += a.position.count
  })
  geo.setAttribute('position', new T.BufferAttribute(position, 3))
  geo.setAttribute('color', new T.BufferAttribute(color, 3))
  if (normal) geo.setAttribute('normal', new T.BufferAttribute(normal, 3))
  geo.setIndex(new T.BufferAttribute(index, 1))
  if (road) roadside.push({ geo, offsets, indices })
  return geo
}
function batch(p, scrolls = false, material = scrolls ? scenery : painted, detail = null) {
  p.updateWorldMatrix(true, true)
  const parts = []
  p.traverse((m) => {
    if (m.isMesh) parts.push(m)
  })
  const geo = weld(p, parts, scrolls)
  if (detail && parts.some((part) => detail.has(part.geometry)))
    detail.set(geo, weld(p, parts, false, detail))
  p.clear()
  p.add(new T.Mesh(geo, material))
}
const navy = 0x11374b,
  green = 0x098986,
  mint = 0x8edccb,
  cream = 0xfff4d9,
  gold = 0xffc049,
  red = 0xee6244,
  white = 0xffffff
// Shared placards and contact shadows avoid per-object texture uploads.
const signsCache = new Map()
function sign(p, t, x, y, z, w, c = '#105061') {
  const id = t + c
  if (!signsCache.has(id)) {
    const a = document.createElement('canvas')
    a.width = 512
    a.height = 128
    const b = a.getContext('2d')
    for (const [pad, fill] of [
      [0, '#1b344b'],
      [6, '#fff9dc'],
      [12, c],
    ]) {
      b.fillStyle = fill
      b.beginPath()
      b.roundRect(pad, pad, 512 - 2 * pad, 128 - 2 * pad, 42 - pad)
      b.fill()
    }
    b.fillStyle = 'white'
    b.font = '900 68px sans-serif'
    b.textAlign = 'center'
    b.textBaseline = 'middle'
    b.fillText(t, 256, 68, 389)
    for (const x of [28, 484]) {
      b.beginPath()
      b.arc(x, 64, 7, 0, Math.PI * 2)
      b.fill()
    }
    const tex = new T.CanvasTexture(a)
    tex.colorSpace = T.SRGBColorSpace
    signsCache.set(id, new T.MeshBasicMaterial({ map: tex, alphaTest: 0.4 }))
  }
  const m = new T.Mesh(placard, signsCache.get(id))
  m.scale.set(w, w * 0.25, 1)
  m.position.set(x, y, z)
  p.add(m)
  return m
}
const placard = new T.PlaneGeometry()
const shadeMap = (() => {
  const a = document.createElement('canvas')
  a.width = a.height = 128
  const ctx = a.getContext('2d')
  const shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  shade.addColorStop(0, '#fff')
  shade.addColorStop(0.52, '#ffffffb0')
  shade.addColorStop(0.85, '#ffffff2c')
  shade.addColorStop(1, '#ffffff00')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(a)
})()
function contact(p, x, z, w, depth, opacity = 0.35) {
  const m = new T.Mesh(
    placard,
    new T.MeshBasicMaterial({
      map: shadeMap,
      color: 0x502740,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  )
  m.rotation.x = -Math.PI / 2
  m.scale.set(w, depth, 1)
  m.position.set(x, 0.033, z)
  p.add(m)
  return m
}
const street = group(scene),
  hall = group(scene),
  land = group(scene)
const zones = [
  'Desasiswa',
  'Campus Walkway',
  'Bus Stop',
  'Covered Walkway',
  'Academic Block',
  'Lecture Hall',
]
const zoneAt = (m) => Math.min(5, Math.floor(m / 100))
const decor = zones.map(() => group(scene))
const shuttle = group(scene, -5.28, 0, 0)
