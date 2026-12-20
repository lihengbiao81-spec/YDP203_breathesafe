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
function resize() {
  const w = app.clientWidth,
    h = app.clientHeight
  if (!w || !h) return
  const ratio = Math.min(
    devicePixelRatio,
    phone.matches ? Math.min(1.35, Math.sqrt(600000 / (w * h))) : 1.45,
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
scene.background = new T.Color(0x99e1f3)
scene.fog = new T.Fog(0xdaf3ef, 18, 73)
scene.add(new T.HemisphereLight(0xfff9ec, 0xe6f6ee, 2.04))
const sun = new T.DirectionalLight(0xffebca, 1.72)
sun.position.set(-6, 10, 4)
scene.add(sun)
const box = new T.BoxGeometry(),
  ball = new T.IcosahedronGeometry(0.5, 1),
  cone = new T.ConeGeometry(0.6, 1, 7),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 10),
  materials = {}
const soft = new T.BoxGeometry(1, 1, 1, 4, 4, 4)
{
  const v = soft.attributes.position
  for (let i = 0; i < v.count; i++) {
    const pt = new T.Vector3().fromBufferAttribute(v, i),
      core = pt.clone().clampScalar(-0.29, 0.29)
    pt.sub(core).normalize().multiplyScalar(0.21).add(core)
    v.setXYZ(i, pt.x, pt.y, pt.z)
  }
  soft.computeVertexNormals()
}
function group(p, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  g.position.set(x, y, z)
  p.add(g)
  return g
}
function shape(p, c, x, y, z, w, h, d, geo = box, rz = 0) {
  let mat = (materials[c] ??= new T.MeshStandardMaterial({
    color: c,
    flatShading: true,
    roughness: 0.93,
  }))
  let m = new T.Mesh(geo, mat)
  m.scale.set(w, h, d)
  m.position.set(x, y, z)
  m.rotation.z = rz
  p.add(m)
  return m
}
function batch(p) {
  p.updateWorldMatrix(true, true)
  let inv = p.matrixWorld.clone().invert(),
    sets = new Map()
  p.traverse((o) => {
    if (o.isMesh) {
      if (!sets.has(o.geometry)) sets.set(o.geometry, [])
      sets.get(o.geometry).push(o)
    }
  })
  p.clear()
  for (let [geo, arr] of sets) {
    let m = new T.InstancedMesh(
      geo,
      materials.white ?? new T.MeshStandardMaterial({ flatShading: true }),
      arr.length,
    )
    arr.forEach((a, i) => {
      m.setMatrixAt(i, inv.clone().multiply(a.matrixWorld))
      m.setColorAt(i, a.material.color)
    })
    p.add(m)
  }
}
const navy = 0x11374b,
  green = 0x098986,
  mint = 0x8edccb,
  cream = 0xfff4d9,
  gold = 0xffc049,
  red = 0xee6244,
  white = 0xffffff
function sign(p, t, x, y, z, w, c = '#105061') {
  let a = document.createElement('canvas')
  a.width = 512
  a.height = 96
  let b = a.getContext('2d')
  b.fillStyle = c
  b.fillRect(0, 0, 512, 96)
  b.fillStyle = 'white'
  b.font = 'bold 48px sans-serif'
  b.textAlign = 'center'
  b.fillText(t, 256, 66, 480)
  let tex = new T.CanvasTexture(a)
  tex.colorSpace = T.SRGBColorSpace
  let m = new T.Mesh(new T.PlaneGeometry(w, (w * 96) / 512), new T.MeshBasicMaterial({ map: tex }))
  p.add(m)
  m.position.set(x, y, z)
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
