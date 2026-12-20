function compose() {
  const rate = 22050,
    N = rate * 32,
    buf = audio.createBuffer(1, N, rate),
    out = buf.getChannelData(0),
    tau = 2 * Math.PI
  function play(t, m, d, v, type = 'keys') {
    const hz = 440 * 2 ** ((m - 69) / 12),
      start = Math.round(t * rate)
    let prev = 0
    for (let i = 0; i < rate * d; i++) {
      const a = i / rate,
        u = a / d,
        x = tau * hz * a,
        noise = Math.random() * 2 - 1
      let wave =
        type === 'kick'
          ? Math.sin(tau * (53 * a + 2 * (1 - Math.exp(-60 * a))))
          : type === 'hat'
            ? (noise - prev) * 0.6
            : type === 'snare'
              ? noise * 0.72 + 0.28 * Math.sin(x)
              : Math.sin(x + 0.35 * Math.sin(2 * x) * (1 - u)) + 0.19 * Math.sin(2 * x)
      prev = noise
      const val = v * wave * Math.min(1, a / 0.006) * (1 - u) ** 2
      out[(start + i) % N] += val
      if (type === 'lead') out[(start + i + Math.round(0.375 * rate)) % N] += val * 0.23
    }
  }
  const chords = [
    [50, 66, 69, 73],
    [45, 64, 69, 71],
    [47, 62, 66, 69],
    [43, 62, 66, 71],
  ]
  const hooks = [
    [78, 81, 85, 83, 81],
    [76, 81, 83, 85, 81],
    [78, 74, 78, 81, 83],
    [86, 83, 81, 78, 76],
    [81, 85, 90, 88, 85],
    [83, 81, 76, 81, 85],
    [86, 85, 81, 78, 74],
    [71, 74, 78, 76, 73],
  ]
  hooks.concat(hooks.map((a, i) => [a[2], a[1], a[0], a[4], a[3]])).forEach((notes, i) => {
    const t = i * 2,
      [root, ...ch] = chords[i % 4]
    for (let j = 0; j < 8; j++) play(t + j * 0.25, 0, 0.075, j % 2 ? 0.045 : 0.022, 'hat')
    for (let j of [0, 1, i % 2 ? 1.75 : 0.75]) play(t + j, 0, 0.24, 0.28, 'kick')
    for (let j of [0.5, 1.5]) play(t + j, 52, 0.16, 0.13, 'snare')
    ;[0, 0.375, 1, 1.375].forEach((a, k) => play(t + a, root - 12 + [0, 7, 0, 12][k], 0.35, 0.15))
    for (let a of [0.25, 0.875, 1.5]) for (let m of ch) play(t + a, m, 0.31, 0.043)
    notes.forEach((m, k) =>
      play(
        t + (i % 2 ? [0, 0.375, 0.75, 1.25, 1.625] : [0, 0.25, 0.625, 1, 1.5])[k],
        i >= 8 ? m - 12 : m,
        k === 4 ? 0.58 : 0.39,
        i >= 8 ? 0.069 : 0.08,
        'lead',
      ),
    )
  })
  return buf
}
// Two original, distinct, seamless instrumental loops generated locally with Web Audio.
function composeAmbient(kind) {
  const rate = 22050,
    duration = kind === 'menu' ? 24 : 32,
    N = rate * duration,
    buffer = audio.createBuffer(1, N, rate),
    out = buffer.getChannelData(0),
    tau = Math.PI * 2
  const isLocker = kind === 'locker',
    beat = isLocker ? 0.5 : 0.75
  function tone(at, midi, len, vol, wave = 'sine') {
    const hz = 440 * Math.pow(2, (midi - 69) / 12),
      start = Math.round(at * rate),
      count = Math.floor(len * rate)
    for (let i = 0; i < count; i++) {
      const a = i / rate,
        u = a / len,
        attack = Math.min(1, a / 0.035),
        release = Math.pow(1 - u, 1.8)
      const x = tau * hz * a,
        signal =
          wave === 'pluck'
            ? Math.sin(x) + 0.32 * Math.sin(2 * x) + 0.13 * Math.sin(3 * x)
            : wave === 'bell'
              ? Math.sin(x) + 0.38 * Math.sin(2.01 * x) + 0.14 * Math.sin(4.02 * x)
              : Math.sin(x) + 0.12 * Math.sin(2 * x)
      out[(start + i) % N] += signal * vol * attack * release
    }
  }
  function tick(at, vol) {
    const start = Math.round(at * rate),
      len = Math.floor(rate * 0.065)
    for (let i = 0; i < len; i++) {
      const u = i / len
      out[(start + i) % N] += (Math.random() * 2 - 1) * vol * Math.pow(1 - u, 3)
    }
  }
  if (isLocker) {
    // Airy, slow music-box / boutique feel: sparse bells, warm sustained pads, no drums.
    const chords = [
      [60, 64, 67, 71],
      [57, 60, 64, 69],
      [53, 57, 60, 64],
      [55, 59, 62, 67],
    ]
    for (let bar = 0; bar < 8; bar++) {
      const at = bar * 4,
        ch = chords[bar % 4]
      for (const m of ch) tone(at, m - 12, 3.85, 0.018, 'sine')
      ;[0, 1, 2.5, 3.25].forEach((t, i) => tone(at + t, ch[[0, 2, 1, 3][i]] + 12, 0.8, 0.046, 'bell'))
      tone(at + 1.75, ch[0] + 24, 1.4, 0.025, 'bell')
    }
  } else {
    // Bright laid-back campus welcome: syncopated marimba-like plucks and soft shaker.
    const chords = [
      [60, 64, 67, 72],
      [62, 65, 69, 74],
      [57, 60, 64, 69],
      [55, 59, 62, 67],
    ]
    for (let bar = 0; bar < 8; bar++) {
      const at = bar * 3,
        ch = chords[bar % 4]
      tone(at, ch[0] - 24, 2.5, 0.065, 'sine')
      ;[0, 0.75, 1.5, 2.25].forEach((t, i) => tone(at + t, ch[[0, 2, 1, 3][i]], 0.42, 0.064, 'pluck'))
      ;[0, 0.375, 0.75, 1.125, 1.5, 1.875, 2.25, 2.625].forEach((t, i) =>
        tick(at + t, i % 2 ? 0.006 : 0.011),
      )
      tone(at + 1.875, ch[2] + 12, 0.55, 0.036, 'pluck')
    }
  }
  return buffer
}
function syncMusic() {
  if (!audio) return
  if (fx)
    fx.gain.setTargetAtTime(
      sfx && !document.hidden && mode !== 'paused' ? 1 : 0,
      audio.currentTime,
      0.01,
    )
  const wanted =
    sfx && !document.hidden
      ? mode === 'run'
        ? 'run'
        : mode === 'menu'
          ? 'menu'
          : mode === 'locker'
            ? 'locker'
            : ''
      : ''
  if (source && musicTrack !== wanted) {
    const now = audio.currentTime
    if (musicTrack === 'run') offset = (offset + now - began) % song.duration
    bus.gain.cancelScheduledValues(now)
    bus.gain.setTargetAtTime(0, now, 0.035)
    source.stop(now + 0.22)
    source = null
    musicTrack = ''
  }
  if (wanted && !source) {
    const track =
      wanted === 'run'
        ? (song ??= compose())
        : wanted === 'menu'
          ? (menuSong ??= composeAmbient('menu'))
          : (lockerSong ??= composeAmbient('locker'))
    source = audio.createBufferSource()
    source.buffer = track
    source.loop = true
    bus = audio.createGain()
    bus.gain.value = 0
    source.connect(bus)
    bus.connect(audio.destination)
    began = audio.currentTime
    source.start(began, wanted === 'run' ? offset : 0)
    bus.gain.linearRampToValueAtTime(
      wanted === 'run' ? 0.34 : wanted === 'menu' ? 0.19 : 0.16,
      began + 0.24,
    )
    musicTrack = wanted
  }
}
function soundOn(enable) {
  try {
    if (enable) {
      audio ??= new AudioContext()
      if (!fx) {
        fx = audio.createGain()
        fx.connect(audio.destination)
      }
      audio.resume().catch(() => soundOn(false))
    }
    sfx = enable
    syncMusic()
  } catch {
    sfx = false
  }
  $('sound').textContent = sfx ? '♫ Sound on' : 'Sound off'
}
$('sound').onclick = () => {
  muted = sfx
  soundOn(!muted)
}
// Browsers require a user gesture before audio playback. Start music on the first interaction.
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.target.closest?.('#sound')) return
    if (!sfx && !muted && mode !== 'run') soundOn(true)
  },
  { once: true },
)
document.addEventListener('visibilitychange', syncMusic)
