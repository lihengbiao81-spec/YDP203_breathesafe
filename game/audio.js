// Each score has 180 ms of matching audio on either side of its musical loop.
// The extra audio keeps MP3 delay and decoder padding outside the repeat.
const loopMargin = 0.18
const courtyard = {
  url: 'courtyard-39d26525.mp3',
  length: 90.636,
  // Flute, guitar break, full ensemble, then the quieter second theme.
  cues: [0, 14.56, 65.24, 39.59],
  nextCue: 0,
}
const nightline = {
  url: 'nightline-7f262174.mp3',
  length: 93.652,
  // Riff, synth response, drum return, then the ascending bridge.
  cues: [0, 23.42, 59.63, 35.13],
  nextCue: 0,
}
function beginRunMusic() {
  const score = endless ? nightline : courtyard
  offset = score.cues[score.nextCue]
  score.nextCue = (score.nextCue + 1) % score.cues.length
}

// Load only the selected mode on the instructions screen. Never block start()
// on a network request or run a score-generation loop on the render thread.
function prepareRunMusic() {
  const score = endless ? nightline : courtyard
  if (song?.score === score) return song.buffer
  song?.controller.abort()
  const job = { score, controller: new AbortController() }
  song = job
  loadRunMusic(job)
}
async function loadRunMusic(job) {
  const { score, controller } = job
  for (let attempt = 0; attempt < 2; attempt++) {
    if (job !== song) return
    try {
      const response = await fetch(score.url, { signal: controller.signal })
      if (!response.ok) throw Error('Unavailable score')
      const bytes = await response.arrayBuffer()
      if (job !== song) return
      // Decode at the master sample rate. Retain one stereo buffer (~23 MB)
      // even on phones with high-rate output devices.
      const decoder = window.OfflineAudioContext ? new OfflineAudioContext(2, 1, 32000) : audio
      const buffer = await decoder.decodeAudioData(bytes)
      if (job !== song) return
      if (buffer.duration < score.length + loopMargin) throw Error('Incomplete score')
      job.buffer = buffer
      break
    } catch {
      if (job !== song) return
      if (attempt || !sfx || document.hidden || !['guide', 'run'].includes(mode)) {
        // A later unmute, resume or new attempt may retry. Effects work independently.
        song = null
        return
      }
      await new Promise((resolve) => setTimeout(resolve, 900))
    }
  }
  // The player may have paused, muted, switched modes or left during decoding.
  if (job === song && mode === 'run') syncMusic()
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
  if (mode === 'guide' && !muted && !document.hidden) prepareRunMusic()
  if (song && !song.buffer && (muted || !['guide', 'run', 'paused'].includes(mode))) {
    song.controller.abort()
    song = null
  }
  if (!audio) return
  const audible = sfx && !document.hidden
  if (fx) fx.gain.setTargetAtTime(audible && mode !== 'paused' ? 1 : 0, audio.currentTime, 0.01)
  const wanted = audible && ['run', 'menu', 'locker'].includes(mode) ? mode : ''
  if (source && musicTrack !== wanted) {
    const now = audio.currentTime
    if (musicTrack === 'run') offset = (offset + now - began) % (source.loopEnd - source.loopStart)
    const level = bus.gain.value
    bus.gain.cancelScheduledValues(now)
    bus.gain.setValueAtTime(level, now)
    bus.gain.linearRampToValueAtTime(0, now + 0.045)
    source.stop(now + 0.05)
    source = bus = null
    musicTrack = ''
  }
  if (!wanted || source) return
  const running = wanted === 'run'
  const track = running
    ? prepareRunMusic()
    : wanted === 'menu'
      ? (menuSong ??= composeAmbient('menu'))
      : (lockerSong ??= composeAmbient('locker'))
  if (!track) return
  const node = audio.createBufferSource()
  const gain = audio.createGain()
  node.buffer = track
  node.loop = true
  if (running) {
    node.loopStart = loopMargin
    node.loopEnd = loopMargin + song.score.length
  }
  node.onended = () => {
    node.disconnect()
    gain.disconnect()
  }
  node.connect(gain)
  gain.connect(audio.destination)
  began = audio.currentTime
  gain.gain.setValueAtTime(0, began)
  gain.gain.linearRampToValueAtTime(
    running ? 0.25 : wanted === 'menu' ? 0.19 : 0.16,
    began + (running ? 0.04 : 0.24),
  )
  node.start(began, running ? loopMargin + offset : 0)
  source = node
  bus = gain
  musicTrack = wanted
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
  if (mode === 'locker') updateLockerSound()
}
$('sound').onclick = () => {
  muted = sfx
  soundOn(!muted)
}
// Browsers require a user gesture before audio playback. Start music on the first interaction.
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.target.closest?.('#sound, #closetSound')) return
    if (!sfx && !muted && mode !== 'run') soundOn(true)
  },
  { once: true },
)
document.addEventListener('visibilitychange', syncMusic)
