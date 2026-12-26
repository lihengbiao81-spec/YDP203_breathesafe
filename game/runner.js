function duckAmount() {
  return smooth((0.88 - slide) / 0.125) * smooth(slide / 0.16)
}
const gentle = matchMedia('(prefers-reduced-motion: reduce)')
let landing = 0,
  fastDrop = false,
  queued = -1,
  camX = 0,
  endAt = -10
function resetMotion() {
  landing = camX = 0
  fastDrop = false
  queued = -1
  endAt = -10
  player.position.y = 0
  finger = null
}
let dtForLocker = 0.12
function pose(intro) {
  const cycle = endless ? stridePhase : d * 1.67,
    stride = intro ? 0 : Math.sin(cycle),
    air = Math.sin((Math.PI * jump) / 0.88),
    low = duckAmount()
  const settle =
    (Math.sin((Math.PI * landing) / 0.2) + 0.65 * smooth((jump - 0.77) / 0.11)) * (1 - low)
  const turn = Math.max(-1, Math.min(1, (lane * 2.2 - player.position.x) / 2.2))
  const age = clock - endAt,
    win = mode === 'result' ? smooth(age / 0.38) : 0
  const stumble = mode === 'lost' ? Math.sin(Math.PI * Math.min(1, age / 0.5)) : 0
  const tuck = Math.pow(Math.max(0, air), 0.7),
    run = (1 - low) * (1 - tuck) * (1 - win)
  let ground = 0
  for (let { leg, arm, knee, s, elbow, ankle } of limbs) {
    let beat = s * stride,
      back = Math.max(0, -s * Math.cos(cycle))
    let hip =
      (beat * 0.73 + 0.18) * run +
      (0.98 + s * 0.55) * tuck +
      (1.26 + s * 0.29) * low +
      0.36 * settle +
      0.25 * stumble
    let shin =
      -(0.19 + back * 0.96) * run -
      (1.38 - s * 0.27) * tuck -
      (s > 0 ? 0.23 : 2.14) * low -
      0.72 * settle -
      0.56 * stumble
    if (intro) hip = shin = 0
    leg.rotation.x = hip
    knee.rotation.x = shin
    ankle.rotation.x = -(hip + shin) * (1 - tuck * 0.62)
    leg.rotation.z = s * (low * 0.15 + tuck * 0.14) + turn * 0.095 * run
    arm.rotation.x =
      -beat * 0.87 * run +
      (s * 0.99 + 0.15) * tuck +
      (-0.28 + s * 0.32) * low +
      0.18 * settle +
      0.48 * stumble
    arm.rotation.z = s * (0.17 + low * 0.36 + tuck * 0.22 + 2.45 * win + 0.8 * stumble)
    elbow.rotation.z = 0
    elbow.rotation.x = 0.25 * beat * run + 0.34 * tuck - 0.52 * low
    ground = Math.max(ground, 0.34 * Math.cos(hip) + 0.36 * Math.cos(hip + shin) + 0.1)
  }
  body.position.y = intro
    ? 0.007 + 0.007 * Math.sin(clock * 3)
    : (ground - 0.8 + 0.06 * low) * (1 - tuck) +
      0.045 * run * stride * stride -
      0.045 * settle +
      0.08 * win * Math.sin(age * 9) ** 2
  waist.rotation.x = intro
    ? 0
    : -0.12 * run - 0.32 * tuck + 1.52 * low - 0.24 * settle - 0.68 * stumble
  waist.position.y = 0.8 + 0.098 * low
  headJoint.position.z = 0.03 * low
  headJoint.rotation.x = 0.042 * low + 0.12 * tuck + 0.075 * settle
  headJoint.rotation.z = 0.045 * stride * run - 0.055 * turn
  waist.rotation.y = stride * 0.11 * run + 0.16 * low
  body.rotation.z = -turn * 0.21 + stumble * 0.26
  if (mode === 'locker') lockerYaw += (lockerTargetYaw - lockerYaw) * Math.min(1, dtForLocker || 0.12)
  body.rotation.y =
    mode === 'locker' ? lockerYaw : intro ? Math.PI + 0.26 + Math.sin(clock) * 0.12 : -turn * 0.19
  const blink = intro && !gentle.matches && clock % 3.75 < 0.145
  face.material.map = face.material.emissiveMap = expressionMaps[blink ? 1 : 0]
  if (intro) {
    headJoint.rotation.x = mode === 'locker' ? 0 : 0.102 + 0.028 * Math.sin(clock * 2)
    headJoint.rotation.z = 0.042 * Math.sin(clock * 1.6)
    const wave =
      mode === 'menu' && !gentle.matches ? Math.max(0, Math.cos(clock * 1.31 - 1.4)) ** 2 : 0
    for (const l of limbs) {
      l.elbow.rotation.x = -0.24
      if (l.s === -1) {
        l.arm.rotation.z -= wave * (2.31 + 0.21 * Math.sin(clock * 10))
        l.arm.rotation.x = wave * 0.32
        l.elbow.rotation.z = -0.37 * wave
      }
    }
  }
  const flutter = gentle.matches ? 0 : intro ? Math.sin(clock * 2) * 0.09 : stride * run * 0.18
  shoot.rotation.z = flutter - turn * 0.31
  shoot.rotation.x = 0.12 + (intro ? 0 : run * 0.23) + tuck * 0.44 - 0.38 * settle
  charm.rotation.z = flutter * 1.32 + 0.21 * turn
  charm.rotation.x = -0.3 * tuck - 0.25 * settle
  pony.rotation.x = 0.28 * Math.sin(cycle - 0.6) * run + 1.45 * low - 0.42 * settle + 0.35 * tuck
  pony.rotation.z = -turn * 0.38 + 0.13 * stride
  pack.position.y = -0.8 + 0.018 * Math.sin(2 * cycle - 1) * run - 0.012 * settle
  pack.position.z = -0.045 * low
  pack.rotation.z = 0.042 * stride * run
}
let song,
  source,
  bus,
  offset = 0,
  began = 0,
  muted = false,
  musicTrack = '',
  menuSong,
  lockerSong
