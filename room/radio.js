let isOnline = false
const fmKey = 'bs.fm.saved.1'
let savedFM = []
function parseFM(raw) {
  try {
    let u = new URL(raw.trim()),
      h = u.hostname.toLowerCase()
    if (
      !['https:', 'http:'].includes(u.protocol) ||
      !['www.youtube.com', 'youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(h)
    )
      return null
    const parts = u.pathname.split('/'),
      id =
        h === 'youtu.be'
          ? parts[1]
          : parts[1] === 'watch'
            ? u.searchParams.get('v')
            : ['shorts', 'embed', 'live'].includes(parts[1])
              ? parts[2]
              : null
    const list = u.searchParams.get('list')
    if (id && /^[\w-]{11}$/.test(id))
      return {
        kind: 'Song',
        id,
        url: 'https://www.youtube.com/watch?v=' + id,
        src: 'https://www.youtube-nocookie.com/embed/' + id,
      }
    if (list && /^[\w-]{10,120}$/.test(list) && ['/playlist', '/watch'].includes(u.pathname))
      return {
        kind: 'Playlist',
        id: list,
        url: 'https://www.youtube.com/playlist?list=' + list,
        src: 'https://www.youtube-nocookie.com/embed/videoseries?list=' + list,
      }
  } catch {}
  return null
}
try {
  savedFM = JSON.parse(localStorage.getItem(fmKey) || '[]')
    .map(parseFM)
    .filter(Boolean)
} catch {}
function shelf() {
  $('libraryFM').hidden = !savedFM.length
  $('shelf').textContent = ''
  savedFM.forEach((item, i) => $('shelf').add(new Option(item.kind + ' · ' + item.id.slice(-11), i)))
}
function persistFM() {
  shelf()
  try {
    localStorage.setItem(fmKey, JSON.stringify(savedFM.map((x) => x.url)))
    return true
  } catch {
    $('msgFM').textContent = 'Only available for this session.'
    return false
  }
}
let nextSongs = [],
  canAdvance = false
function showYTTrack(track) {
  songFM = track
  markFM()
  $('nowFM').textContent = track.title + ' · ' + track.artist
  $('directFM').href = 'https://www.youtube.com/watch?v=' + track.id
}
function advanceYT() {
  if (!nextSongs.length || !ytReady || !ytControl) return false
  const next = nextSongs.shift()
  canAdvance = false
  showYTTrack(next)
  $('msgFM').textContent = 'Loading next song…'
  ytControl.loadVideoById(next.id)
  return true
}
function unplug() {
  nextSongs = []
  canAdvance = false
  externalPlaying = false
  mix()
  ytReady = false
  if (ytControl) {
    const old = ytControl
    ytControl = null
    old.destroy()
  }
  if (requestFM) {
    requestFM.abort()
    requestFM = null
  }
  const audio = $('screenFM').querySelector('audio')
  if (audio) {
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
  songFM = null
  $('nowFM').textContent = ''
  $('starFM').hidden = true
  $('screenFM').textContent = ''
  $('directFM').hidden = true
  $('msgFM').textContent = ''
}
const roomView = $('roomView'),
  content = roomView.querySelector('main')
const taskNav = roomView.querySelector('article nav')
function taskPosition() {
  const delta = taskNav.getBoundingClientRect().top - roomView.getBoundingClientRect().top
  return Math.max(
    0,
    Math.min(roomView.scrollHeight - roomView.clientHeight, roomView.scrollTop + delta - 8),
  )
}
function atTasks() {
  return (
    roomView.scrollTop > 0 &&
    (roomView.scrollTop >= taskPosition() - 4 ||
      taskNav.getBoundingClientRect().top - roomView.getBoundingClientRect().top <
        roomView.clientHeight * 0.33)
  )
}
function updateJump() {
  if (!document.body.classList.contains('playDock') || innerWidth >= 980) return
  const back = atTasks()
  $('jumpFM').textContent = back ? 'Room ↑' : 'Tasks ↓'
  $('jumpFM').setAttribute('aria-label', back ? 'Return to the room' : 'Show weather and answer choices')
}
$('jumpFM').onclick = () => {
  let y = taskPosition()
  roomView.scrollTop = atTasks() ? 0 : y
  updateJump()
}
roomView.addEventListener('scroll', updateJump, { passive: true })
window.addEventListener('resize', () => {
  surface.style.touchAction = s.scene === 2 && innerWidth >= 980 ? 'none' : 'pan-y pinch-zoom'
  updateJump()
})
function syncDock() {
  requestAnimationFrame(updateJump)
  const mini = $('laptopShell').classList.contains('mini')
  const audio = $('screenFM').querySelector('audio'),
    video = $('screenFM').querySelector('iframe')
  document.body.classList.toggle('playDock', mini)
  document.body.classList.toggle('videoDock', mini && !!video)
  document.body.classList.toggle('soundDock', mini && !!audio)
  const modal = parent.document.getElementById('packModal')
  if (modal) modal.classList.toggle('fmDock', mini)
  $('closeFM').setAttribute('aria-label', mini ? 'Open Desasiswa FM' : 'Minimize Desasiswa FM')
  if (audio) {
    const draw = () => {
      $('miniAudio').textContent = audio.paused ? '▶' : 'Ⅱ'
      $('miniAudio').setAttribute('aria-label', audio.paused ? 'Play music' : 'Pause music')
    }
    if (!audio.dataset.wired) {
      audio.dataset.wired = '1'
      audio.addEventListener('play', draw)
      audio.addEventListener('pause', draw)
    }
    draw()
  }
}
$('miniAudio').onclick = () => {
  let a = $('screenFM').querySelector('audio')
  if (a) {
    if (a.paused) a.play().catch(() => openFM(true))
    else a.pause()
  }
}
new MutationObserver(syncDock).observe($('screenFM'), { childList: true })
function reservePosition() {
  if (!roomView.scrollTop) return
  content.style.minHeight = Math.ceil(roomView.scrollTop + roomView.clientHeight) + 'px'
}
for (let event of ['pointerdown', 'keydown', 'click'])
  roomView.addEventListener(
    event,
    (e) => {
      if (!e.target.closest('#laptopShell')) reservePosition()
    },
    true,
  )
roomView.addEventListener('scroll', () => {
  if (roomView.scrollTop <= 0) content.style.minHeight = ''
})
function openFM(online) {
  if (roomView.scrollTop)
    content.style.minHeight = Math.ceil(roomView.scrollTop + window.innerHeight) + 'px'
  $('laptopShell').classList.remove('mini')
  $('studio').setAttribute('role', 'dialog')
  $('closeFM').textContent = 'Minimize'
  selected = 'Radio'
  $('laptopShell').hidden = false
  $('studio').hidden = false
  isOnline = online
  if (online) {
    s.radio = 0
    if (!songFM && parseFM($('linkFM').value)) markFM()
  } else unplug()
  $('localFM').hidden = online
  $('onlineFM').hidden = !online
  $('campus').setAttribute('aria-pressed', !online)
  $('myFM').setAttribute('aria-pressed', online)
  document.body.classList.add('tuned')
  $('studio').scrollTop = 0
  syncDock()
  paint()
}
function closeStudio() {
  const keep = !!$('screenFM').firstElementChild || !!s.radio
  document.body.classList.remove('tuned')
  $('laptopShell').classList.toggle('mini', keep)
  $('laptopShell').hidden = $('studio').hidden = !keep
  $('studio').setAttribute('role', 'region')
  $('closeFM').textContent = keep ? 'Open' : 'Minimize'
  if (!keep) isOnline = false
  syncDock()
  paint()
}
function outsideTap(layer, panel, dismiss) {
  let start = null,
    ready = false
  function outside(e) {
    const r = panel.getBoundingClientRect()
    return (
      e.target === layer &&
      (e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom)
    )
  }
  layer.addEventListener(
    'pointerdown',
    (e) => {
      ready = false
      start = e.isPrimary && e.button === 0 && outside(e) ? e : null
    },
    true,
  )
  layer.addEventListener(
    'pointercancel',
    () => {
      start = null
      ready = false
    },
    true,
  )
  layer.addEventListener(
    'pointerup',
    (e) => {
      ready =
        !!start &&
        start.pointerId === e.pointerId &&
        outside(e) &&
        Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 12
      start = null
    },
    true,
  )
  layer.addEventListener('click', (e) => {
    const ok = ready
    ready = false
    if (ok && outside(e)) dismiss()
  })
}
outsideTap($('laptopShell'), $('bezel'), () => {
  if (!$('laptopShell').classList.contains('mini')) closeStudio()
})
$('closeFM').onclick = () =>
  $('laptopShell').classList.contains('mini') ? openFM(isOnline) : closeStudio()
$('campus').onclick = () => openFM(false)
$('myFM').onclick = () => openFM(true)
$('quiet').onclick = $('stopFM').onclick = () => {
  unplug()
  s.radio = 0
  closeStudio()
  tell('Radio off.')
}
for (let i of [1, 2])
  $('song' + i).onclick = () => {
    s.radio = i
    step = 0
    start()
    tell(
      i === 1 ? 'Campus FM · Aman Damai Loop' : 'Campus FM · After the Rain',
      i === 2 && s.scene === 2 ? 'duet' : null,
    )
    paint()
  }
$('ambient').onclick = () => {
  s.ambient = s.ambient === false
  if (s.ambient) start()
  mix()
  saveRoom()
}

function readFM() {
  let item = parseFM($('linkFM').value)
  if (!item) $('msgFM').textContent = 'Paste a YouTube song or playlist link, not a search or channel.'
  return item
}
function loadFM(item) {
  if (!item) return
  unplug()
  $('linkFM').value = item.url
  $('starFM').hidden = false
  let player = document.createElement('iframe')
  player.title = 'YouTube ' + item.kind
  player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'
  player.referrerPolicy = 'strict-origin-when-cross-origin'
  start()
  let url = new URL(item.src)
  url.searchParams.set('enablejsapi', '1')
  url.searchParams.set('playsinline', '1')
  if (parent.location.protocol === 'https:') url.searchParams.set('origin', parent.location.origin)
  if (!soundEnabled) url.searchParams.set('mute', '1')
  player.src = url.href
  $('screenFM').appendChild(player)
  attachYT()
  $('msgFM').textContent = 'Press play in the player. If playback is restricted, open on YouTube.'
  $('directFM').href = item.url
  $('directFM').hidden = false
  $('studio').scrollTop = 0
}
const apiFM = 'https://api.audius.co/v1/',
  favKey = 'bs.fm.tracks.1'
let requestFM = null,
  songFM = null,
  favoritesFM = [],
  viewSaved = false
try {
  favoritesFM = JSON.parse(localStorage.getItem(favKey) || '[]').filter((t) =>
    /^[a-zA-Z0-9_-]+$/.test(t.id),
  )
} catch {}
const sameTrack = (a, b) => a && b && !!a.youtube === !!b.youtube && a.id === b.id
const kept = (t) => favoritesFM.some((x) => sameTrack(x, t))
function refreshSaved() {
  $('libraryBtn').textContent = 'Saved songs · ' + favoritesFM.length
  $('libraryBtn').setAttribute('aria-pressed', String(viewSaved))
  if (songFM) markFM()
  document.querySelectorAll('#songsFM .heart').forEach((b) => b.sync())
}
function toggleTrack(t) {
  const remove = kept(t)
  const { query, ...track } = t
  favoritesFM = remove ? favoritesFM.filter((x) => !sameTrack(x, t)) : [track, ...favoritesFM]
  if (viewSaved) drawSongs(favoritesFM)
  refreshSaved()
  try {
    localStorage.setItem(favKey, JSON.stringify(favoritesFM))
    $('msgFM').textContent = remove ? 'Removed from saved songs.' : 'Saved on this device.'
  } catch {
    $('msgFM').textContent = 'Changes only available for this session.'
  }
}
function drawSongs(list) {
  $('songsFM').textContent = ''
  list.forEach((track) => {
    let row = document.createElement('button'),
      name = document.createElement('span'),
      artist = document.createElement('em')
    name.textContent = track.title
    artist.textContent = track.artist
    name.appendChild(artist)
    if (track.art && /^https:\/\//.test(track.art)) {
      let img = document.createElement('img')
      img.alt = ''
      img.referrerPolicy = 'no-referrer'
      img.src = track.art
      img.onerror = () => img.remove()
      row.appendChild(img)
    }
    row.appendChild(name)
    row.appendChild(document.createTextNode('▶'))
    row.onclick = () => {
      if (!track.youtube) return playTrack(track)
      loadFM(parseFM('https://youtu.be/' + track.id))
      nextSongs = list.slice(list.indexOf(track) + 1).filter((x) => x.youtube)
      showYTTrack(track)
      $('linkFM').value = track.query || track.title
    }
    const line = document.createElement('div'),
      heart = document.createElement('button')
    line.className = 'trackLine'
    heart.className = 'heart'
    heart.sync = () => {
      const on = kept(track)
      heart.textContent = on ? '♥' : '♡'
      heart.setAttribute('aria-pressed', String(on))
      heart.setAttribute('aria-label', (on ? 'Remove from saved songs: ' : 'Save song: ') + track.title)
    }
    heart.onclick = () => toggleTrack(track)
    line.append(row, heart)
    $('songsFM').appendChild(line)
  })
  refreshSaved()
}
function markFM() {
  $('starFM').hidden = false
  $('starFM').textContent = songFM && kept(songFM) ? 'Remove from saved' : 'Save'
}
function playTrack(track) {
  unplug()
  songFM = track
  markFM()
  let a = document.createElement('audio')
  a.controls = true
  a.preload = 'none'
  a.src = apiFM + 'tracks/' + track.id + '/stream?app_name=BreatheSafe'
  $('nowFM').textContent = track.title + ' · ' + track.artist
  $('screenFM').appendChild(a)
  $('studio').scrollTop = 0
  const failed = () => {
    if (songFM === track)
      $('msgFM').textContent = 'Playback unavailable. Try the play button or choose another recording.'
  }
  const playing = (value) => {
    if (a.parentNode === $('screenFM')) {
      externalPlaying = value
      mix()
    }
  }
  a.onerror = () => {
    playing(false)
    failed()
  }
  a.onplaying = () => {
    playing(true)
    $('msgFM').textContent = ''
  }
  a.onpause = a.onended = () => playing(false)
  start()
  a.muted = !soundEnabled
  a.onvolumechange = () => {
    if (!soundEnabled && !a.muted) a.muted = true
  }
  a.play().catch(failed)
}
let youtubeSearch = true
for (const id of ['ytSource', 'auSource'])
  $(id).onclick = () => {
    if (requestFM) {
      requestFM.abort()
      requestFM = null
    }
    viewSaved = false
    youtubeSearch = id === 'ytSource'
    $('ytSource').setAttribute('aria-pressed', String(youtubeSearch))
    $('auSource').setAttribute('aria-pressed', String(!youtubeSearch))
    drawSongs([])
    $('msgFM').textContent = ''
    $('linkFM').focus()
  }
async function findSongs(q) {
  let item = parseFM(q)
  if (item) {
    loadFM(item)
    markFM()
    return
  }
  if (!q || q.length > 140 || /^https?:/i.test(q)) {
    $('msgFM').textContent = 'Enter a song or artist name.'
    return
  }
  if (requestFM) requestFM.abort()
  viewSaved = false
  const ctrl = (requestFM = new AbortController()),
    timeout = setTimeout(() => ctrl.abort(), 12000)
  $('msgFM').textContent = youtubeSearch ? 'Searching YouTube…' : 'Searching Audius…'
  drawSongs([])
  try {
    if (youtubeSearch) {
      const response = await fetch('https://qsppkxgfuctphowcubmc.supabase.co/functions/v1/room-search', {
        method: 'POST',
        headers: {
          apikey: 'sb_publishable_3mtX5rIK-WEVmY3OiFkNOg_vudqcu93',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ q }),
        signal: ctrl.signal,
        referrerPolicy: 'no-referrer',
      })
      if (!response.ok) throw Error()
      const { data } = await response.json()
      if (requestFM !== ctrl) return
      const hits = data
        .filter((x) => /^[\w-]{11}$/.test(x.id))
        .map((x) => ({
          ...x,
          youtube: true,
          query: q,
          art: 'https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg',
        }))
      drawSongs(hits)
      $('msgFM').textContent = hits.length
        ? 'YouTube · Choose a video'
        : 'No matches. Try another song or switch to Audius.'
      return
    }
    let res = await fetch(
      apiFM + 'tracks/search?app_name=BreatheSafe&limit=15&query=' + encodeURIComponent(q),
      { signal: ctrl.signal, referrerPolicy: 'no-referrer' },
    )
    if (!res.ok) throw Error()
    let data = (await res.json()).data
    if (requestFM !== ctrl) return
    let list = data
      .filter((x) => x.is_streamable !== false && !x.is_stream_gated && /^[a-zA-Z0-9_-]+$/.test(x.id))
      .map((x) => ({
        id: x.id,
        title: x.title,
        artist: x.user.name,
        art: x.artwork && x.artwork['150x150'],
      }))
    drawSongs(list)
    $('msgFM').textContent = list.length
      ? 'Audius · Choose a track'
      : 'No matches on Audius. Try another artist.'
  } catch {
    if (requestFM === ctrl)
      $('msgFM').textContent = youtubeSearch
        ? 'YouTube search unavailable. Try Audius or paste a YouTube link.'
        : 'Audius is unavailable. Try again or listen to Campus FM.'
  } finally {
    clearTimeout(timeout)
    if (requestFM === ctrl) requestFM = null
  }
}
$('linkFM').oninput = () => {
  if (parseFM($('linkFM').value)) {
    unplug()
    markFM()
  } else if (!songFM) $('starFM').hidden = true
}
$('loadFM').onsubmit = (e) => {
  e.preventDefault()
  findSongs($('linkFM').value.trim())
}
$('againFM').onclick = () => {
  $('linkFM').value = 'lofi'
  findSongs('lofi')
}
$('libraryBtn').onclick = () => {
  if (requestFM) {
    requestFM.abort()
    requestFM = null
  }
  viewSaved = true
  drawSongs(favoritesFM)
  $('msgFM').textContent = favoritesFM.length
    ? 'Your saved tracks'
    : 'Tap ♡ beside a song to save it here.'
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('tuned')) {
    e.preventDefault()
    closeStudio()
  }
})
$('starFM').onclick = () => {
  if (songFM) return toggleTrack(songFM)
  let item = readFM()
  if (!item) return
  savedFM = [item, ...savedFM.filter((x) => x.url !== item.url)]
  if (persistFM()) $('msgFM').textContent = 'Saved on this device.'
}
$('listenFM').onclick = () => loadFM(savedFM[$('shelf').selectedIndex])
$('removeFM').onclick = () => {
  savedFM.splice($('shelf').selectedIndex, 1)
  if (persistFM()) $('msgFM').textContent = 'Link removed.'
}
shelf()
refreshSaved()
paint()
lesson(s.scene)
