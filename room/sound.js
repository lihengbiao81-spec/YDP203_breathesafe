function tone(n, d = 0.85) {
  if ((musicActive() && d === 0.85) || !ac || ac.state !== 'running') return
  scheduleTone(ac, n, d, ac.currentTime)
}
function scheduleTone(ctx, n, d, t) {
  let o = ctx.createOscillator(),
    v = ctx.createGain()
  o.frequency.value = 220 * Math.pow(2, n / 12)
  v.gain.setValueAtTime(0, t)
  v.gain.linearRampToValueAtTime(0.065, t + 0.025)
  v.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(v)
  v.connect(ctx.destination)
  o.start(t)
  o.stop(t + d + 0.02)
}
let externalPlaying = false
let channels = [],
  restartFX = []
function defaultsFM() {
  return [
    s.fan ? 38 : 0,
    s.scene === 2 ? 65 : 0,
    s.pure ? 55 : 0,
    s.scene === 0 ? 35 : 0,
    s.scene === 3 ? 30 : 0,
    s.scene === 2 ? 40 : 0,
  ]
}
function musicActive() {
  return !!s.radio || externalPlaying
}
// Render two passes so note tails overlap the loop seam. Web Audio keeps
// time independently of background tab timers.
let campusSource = null, campusTrack = 0, campusRevision = 0
async function syncCampus() {
  if (!ac || campusTrack === s.radio) return
  const revision = ++campusRevision
  if (campusSource) {
    campusSource.stop()
    campusSource.disconnect()
    campusSource = null
  }
  campusTrack = s.radio
  if (!campusTrack) return
  try {
    const tune =
      s.radio === 1
        ? [0, 7, 12, 16, 14, 7, 4, 2, 0, 4, 9, 12, 7, 4, 2, 7]
        : [9, 12, 16, 19, 21, 19, 16, 12, 7, 14, 16, 12, 4, 7, 9, 4]
    const frames = Math.round(ac.sampleRate * 0.47 * tune.length)
    const render = new OfflineAudioContext(1, frames * 2, ac.sampleRate)
    for (let i = 0; i < tune.length * 2; i++) {
      const t = i * frames / tune.length / ac.sampleRate
      const n = tune[i % tune.length]
      if (i % 4 === 0) scheduleTone(render, n - 12, 2.3, t)
      scheduleTone(render, n, 1.7, t)
    }
    const buffer = await render.startRendering()
    if (revision !== campusRevision || ac.state === 'closed') return
    campusSource = ac.createBufferSource()
    campusSource.buffer = buffer
    campusSource.loop = true
    campusSource.loopStart = frames / ac.sampleRate
    campusSource.loopEnd = buffer.duration
    campusSource.connect(ac.destination)
    campusSource.start()
  } catch {
    if (revision !== campusRevision) return
    campusTrack = s.radio = 0
    mix()
    tell('Campus FM could not start. Try again.')
  }
}
delete s.layers
function mix() {
  const enabled = s.ambient !== false
  syncCampus()
  const levels = defaultsFM()
  const levelScale = !enabled ? 0 : musicActive() ? 0.2 : 1
  $('ambient').textContent = 'Ambient sounds · ' + (enabled ? 'On' : 'Off')
  $('ambient').setAttribute('aria-pressed', String(enabled))
  $('fanInfo').textContent = !enabled
    ? ''
    : explicitMute
      ? 'Sound off'
      : musicActive()
        ? 'Softer while music plays'
        : 'Follows the room'

  const gains = [
    0.17,
    s.closed ? 0.075 : 0.18,
    0.14,
    s.closed ? 0.065 : 0.14,
    s.closed ? 0.035 : 0.078,
    s.closed ? 0.15 : 0.29,
  ]
  channels.forEach((c, i) =>
    c.gain.setTargetAtTime(
      (levels[i] * gains[i] * levelScale) / 100,
      ac.currentTime,
      !enabled ? 0.04 : musicActive() ? 0.12 : 0.32,
    ),
  )
}
function natureFM() {
  channels = [motor, noise]
  for (let i = 2; i < 6; i++) {
    let gain = ac.createGain()
    gain.gain.value = 0
    gain.connect(ac.destination)
    channels.push(gain)
  }
  const rate = 22050
  function loop(i, seconds, fn) {
    let b = ac.createBuffer(1, seconds * rate, rate),
      d = b.getChannelData(0)
    fn(d)
    let src
    restartFX[i] = () => {
      if (src) {
        src.stop()
        src.disconnect()
      }
      src = ac.createBufferSource()
      src.buffer = b
      src.loop = true
      src.connect(channels[i])
      src.start()
    }
    restartFX[i]()
  }
  loop(2, 4, (d) => {
    let z = 0,
      y = 0
    for (let n = 0; n < d.length; n++) {
      z += 0.31 * (Math.random() * 2 - 1 - z)
      y += 0.055 * (z - y)
      d[n] = (z - y) * 1.3
    }
  })
  function chirp(d, at, duration, freq, delta, level) {
    let phase = 0
    for (let j = 0; j < duration * rate; j++) {
      let u = j / (duration * rate)
      phase += (6.283185 * (freq + delta * u + 48 * Math.sin(8 * u))) / rate
      d[Math.floor(at * rate) + j] += level * Math.sin(phase) * Math.sin(Math.PI * u) ** 1.4
    }
  }
  loop(3, 13, (d) => {
    for (let [t, p, v] of [
      [0.04, 1520, 0.64],
      [2.7, 2110, 0.34],
      [6.1, 1640, 0.58],
      [10, 1950, 0.38],
    ]) {
      chirp(d, t, 0.19, p, 670, v)
      chirp(d, t + 0.22, 0.12, p + 610, -370, v * 0.9)
      chirp(d, t + 0.4, 0.24, p + 240, 510, v * 0.72)
    }
    chirp(d, 7.1, 0.37, 2060, -760, 0.36)
  })
  loop(4, 6, (d) => {
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 4; j++)
        chirp(d, 0.02 + i * 0.65 + j * 0.055, 0.043, 3480 + 48 * Math.sin(i), 125, 0.68)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) chirp(d, 0.32 + i * 0.94 + j * 0.06, 0.05, 4130, -90, 0.3)
  })
  loop(5, 19, (d) => {
    let lo = 0,
      mid = 0
    for (let j = 0; j < rate * 7; j++) {
      let t = j / rate,
        r = Math.random() * 2 - 1
      lo += 0.041 * (r - lo)
      mid += 0.13 * (r - mid)
      let e =
        (1 - Math.exp(-t * 9)) * Math.exp(-t * 0.86) +
        0.52 * Math.exp(-3 * (t - 1.5) ** 2) +
        0.22 * Math.exp(-2 * (t - 3.4) ** 2)
      d[j] = e * (lo * 2.5 + mid * 0.54) * (0.8 + 0.2 * Math.sin(13 * t))
    }
  })
}
function roomFX(k) {
  if (musicActive() || !ac || !soundEnabled) return
  let keys = {
    Window: [410, 265],
    Fan: [330],
    Lamp: [740],
    Bed: [166],
    Poster: [355, 525],
    Laptop: [523, 784],
    Phone: [880, 1175],
    Radio: [440, 660],
    Plant: [820, 1040, 1340],
    Trainers: [156, 132],
    Bag: [280, 425],
    Purifier: [550, 825],
  }
  ;(keys[k] || []).forEach((hz, i) => {
    let o = ac.createOscillator(),
      v = ac.createGain(),
      t = ac.currentTime + i * 0.088
    const soft = ['Bed', 'Trainers', 'Bag', 'Window', 'Poster'].includes(k)
    o.type = soft ? 'triangle' : 'sine'
    o.frequency.value = hz
    o.frequency.exponentialRampToValueAtTime(hz * (k === 'Plant' ? 1.6 : soft ? 0.47 : 1), t + 0.09)
    v.gain.setValueAtTime(0, t)
    v.gain.linearRampToValueAtTime(0.048, t + 0.008)
    v.gain.exponentialRampToValueAtTime(0.0001, t + (soft ? 0.105 : 0.24))
    o.connect(v)
    v.connect(ac.destination)
    o.start(t)
    o.stop(t + 0.27)
  })
}
let soundEnabled = false,
  explicitMute = false,
  ytControl = null,
  ytReady = false,
  ytScript = null
function showSound() {
  $('sound').textContent = soundEnabled ? 'Sound on' : 'Sound off'
  $('sound').setAttribute('aria-pressed', String(soundEnabled))
}
function updateYT() {
  if (!ytReady || !ytControl) return
  if (soundEnabled) ytControl.unMute()
  else ytControl.mute()
}
function setSound(value) {
  soundEnabled = value
  showSound()
  let audio = $('screenFM').querySelector('audio')
  if (audio) audio.muted = !value
  updateYT()
  if (!value) {
    if (ac) ac.suspend()
  } else start()
  mix()
}
function musicIntent() {
  if (!explicitMute) {
    soundEnabled = true
    showSound()
  }
}
function attachYT() {
  const frame = $('screenFM').querySelector('iframe')
  if (!frame || ytControl) return
  if (window.YT && YT.Player) {
    ytControl = new YT.Player(frame, {
      events: {
        onReady: (e) => {
          if (e.target !== ytControl) return
          ytReady = true
          updateYT()
        },
        onStateChange: (e) => {
          if (e.target !== ytControl) return
          if (e.data === 1) {
            canAdvance = true
            if (!soundEnabled) updateYT()
            if (songFM?.youtube && !requestFM)
              $('msgFM').textContent = nextSongs.length ? 'Up next · ' + nextSongs[0].title : ''
          }
          if (e.data === 0 && canAdvance) {
            canAdvance = false
            if (advanceYT()) return
          }
          if (e.data !== 3) {
            externalPlaying = e.data === 1
            mix()
          }
        },
        onAutoplayBlocked: (e) => {
          if (e.target !== ytControl) return
          externalPlaying = false
          mix()
          $('msgFM').textContent = 'Tap play to continue.'
        },
        onError: (e) => {
          if (e.target !== ytControl) return
          if ([100, 101, 150].includes(e.data) && advanceYT()) return
          canAdvance = false
          externalPlaying = false
          mix()
          $('msgFM').textContent = 'Playback unavailable. Choose another song or open on YouTube.'
        },
      },
    })
  } else if (!ytScript) {
    window.onYouTubeIframeAPIReady = attachYT
    ytScript = document.createElement('script')
    ytScript.src = 'https://www.youtube.com/iframe_api'
    ytScript.onerror = () => {
      ytScript = null
      if ($('screenFM').contains(frame)) {
        unplug()
        $('msgFM').textContent = 'YouTube controls unavailable. Try loading the link again.'
      }
    }
    document.head.appendChild(ytScript)
  }
}
function start() {
  if (explicitMute) return
  musicIntent()
  if (!window.AudioContext) {
    tell('Audio is unavailable in this browser.')
    return
  }
  if (!ac) {
    ac = new AudioContext()
    const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
      data = b.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    let a = ac.createBufferSource(),
      f = ac.createBiquadFilter()
    a.buffer = b
    a.loop = true
    f.frequency.value = 1350
    noise = ac.createGain()
    motor = ac.createGain()
    noise.gain.value = motor.gain.value = 0
    a.connect(f)
    f.connect(noise)
    noise.connect(ac.destination)
    a.start()
    // Rotor wash and a softer high band share a slow blade envelope.
    const wind = ac.createBufferSource(),
      air = ac.createBuffer(1, ac.sampleRate * 7, ac.sampleRate)
    const samples = air.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    wind.buffer = air
    wind.loop = true
    const flutter = ac.createGain(),
      blade = ac.createOscillator(),
      depth = ac.createGain()
    flutter.gain.value = 0.92
    blade.frequency.value = 1
    depth.gain.value = 0.055
    blade.connect(depth)
    depth.connect(flutter.gain)
    blade.start()
    for (const [hz, q, level] of [
      [195, 0.8, 1.38],
      [415, 0.78, 0.46],
    ]) {
      const band = ac.createBiquadFilter(),
        gain = ac.createGain()
      band.type = 'bandpass'
      band.frequency.value = hz
      band.Q.value = q
      gain.gain.value = level
      wind.connect(band)
      band.connect(gain)
      gain.connect(flutter)
    }
    const soft = ac.createBiquadFilter()
    soft.type = 'lowpass'
    soft.frequency.value = 630
    soft.Q.value = -3
    wind.start()
    flutter.connect(soft)
    soft.connect(motor)
    for (const [hz, level] of [[100, 0.017]]) {
      const hum = ac.createOscillator(),
        gain = ac.createGain()
      hum.frequency.value = hz
      gain.gain.value = level
      hum.connect(gain)
      gain.connect(motor)
      hum.start()
    }
    motor.connect(ac.destination)
    natureFM()
  }
  ac.resume()
  mix()
}
$('sound').onclick = () => {
  explicitMute = soundEnabled
  setSound(!soundEnabled)
}
$('back').onclick = () => {
  unplug()
  if (ac) ac.close().catch(() => {})
  let dialog = window.frameElement && window.frameElement.closest('dialog')
  if (dialog && dialog.open) dialog.close()
  else parent.postMessage('bs-bag-close', '*')
}
