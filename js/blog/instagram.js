function schedule() {
  clearTimeout(cycle)
  if (
    !featureVisible ||
    paused ||
    document.hidden ||
    exitBox.open ||
    social.open ||
    reader.open ||
    dlg.open
  )
    return
  cycle = setTimeout(() => {
    if (
      card.matches(':focus-within') ||
      air.querySelector('.board:focus-within,#airHint:focus-within') ||
      !air.getClientRects().length ||
      air.getBoundingClientRect().bottom < 0
    )
      return schedule()
    showSlide(slide + 1)
  }, 8500)
}
let igPost = {
  code: 'Dgm9aVuPW1e',
  caption:
    'HELLO EVERYONE! WE ARE BREATHE SAFE! 🤍 \n\nEvery breath matters, but for people living with asthma, even a simple breath can be a challenge, especially during haze season.\n\nIntroducing BREATHE SAFE, an awareness campaign that aims to educate and raise awareness about the effects of haze on asthma patients.\n\nThrough this campaign, we hope to spread awareness, share useful information and encourage everyone to take steps towards protecting their respiratory health.\n\nLet’s learn, care and breathe safer together!\n🤍BREATHE SAFE – EVERY BREATHE MATTERS.\n\n#BreatheSafe #EveryBreathMatters #HazeAwareness #AsthmaAwareness',
  timestamp: 1796563628,
  image:
    'assets/instagram.jpg',
}
async function syncInstagram() {
  if (document.hidden) return
  try {
    const res = await fetch(
      'https://raw.githubusercontent.com/lihengbiao81-spec/YDP203_breathesafe/main/instagram-latest.json',
      { cache: 'no-cache', referrerPolicy: 'no-referrer' },
    )
    if (!res.ok) return
    const p = await res.json()
    if (
      !/^[a-zA-Z0-9_-]{5,32}$/.test(p.code) ||
      !Number.isFinite(p.timestamp) ||
      typeof p.caption !== 'string' ||
      !p.image.startsWith('data:image/jpeg;base64,')
    )
      return
    const photo = new Image()
    photo.src = p.image
    await photo.decode()
    igPost = p
  } catch {}
}
syncInstagram()
setInterval(syncInstagram, 15 * 60 * 1000)
function swipeIG(node, go) {
  let x, y
  node.addEventListener(
    'touchstart',
    (e) => {
      x = e.touches[0].clientX
      y = e.touches[0].clientY
    },
    { passive: true },
  )
  node.addEventListener(
    'touchend',
    (e) => {
      if (x == null) return
      let dx = e.changedTouches[0].clientX - x,
        dy = e.changedTouches[0].clientY - y
      x = null
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (e.cancelable) e.preventDefault()
        go(dx < 0 ? 1 : -1)
      }
    },
    { passive: false },
  )
}
function drawInstagram(p) {
  const stamp = dateLabel({ published: p.timestamp * 1000 }),
    url = 'https://www.instagram.com/p/' + p.code + '/'
  const box = put(card, 'div', '')
  box.className = 'igPost'
  const label = put(box, 'small', '@breathe.safe__ · ' + stamp)
  label.insertAdjacentHTML(
    'afterbegin',
    '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
  )
  label.className = 'igLabel'
  const photo = put(box, 'img', '')
  photo.src = p.image
  photo.alt = 'BreatheSafe on Instagram · ' + stamp
  const copy = put(box, 'div', '')
  copy.className = 'igCopy'
  put(copy, 'p', p.caption.replace(/\s+/g, ' ') || 'BreatheSafe on Instagram')
  const bar = put(copy, 'div', '')
  bar.className = 'igActions'
  const video = p.kind === 'video',
    album = p.kind === 'album'
  const images =
    album &&
    Array.isArray(p.photos) &&
    p.photos.length > 1 &&
    p.photos.every((x) => typeof x === 'string' && x.startsWith('data:image/jpeg;base64,'))
      ? p.photos
      : null
  let index = 0
  const more = put(bar, 'button', video ? '▶ Watch' : album ? 'View album' : 'Full post')
  if (video || album) {
    const badge = put(box, 'button', video ? '▶ Video' : images ? '1 / ' + images.length : 'Gallery')
    badge.className = 'igBadge'
    badge.onclick = () => more.click()
    if (images)
      swipeIG(photo, (step) => {
        index = (index + step + images.length) % images.length
        photo.src = images[index]
        badge.textContent = index + 1 + ' / ' + images.length
        schedule()
      })
  }
  function original(host) {
    const a = put(host, 'a', 'Instagram →')
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  original(bar)
  more.onclick = () => {
    clearTimeout(cycle)
    const page = el('storyPage')
    page.textContent = ''
    page.append(label.cloneNode(true))
    const full = photo.cloneNode()
    full.className = 'igFull'
    if (video || (album && !images)) {
      const stage = put(page, 'div', '')
      stage.className = 'igStage'
      const frame = document.createElement('iframe')
      frame.title = video ? 'BreatheSafe Instagram video' : 'BreatheSafe Instagram carousel'
      frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'
      frame.allowFullscreen = true
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      frame.src = url + 'embed/'
      stage.append(frame)
      const help = put(page, 'div', '')
      help.className = 'igHelp'
      put(help, 'span', 'Trouble loading? ')
      original(help)
      const cover = put(page, 'details', '')
      put(cover, 'summary', 'Show cover')
      cover.append(full)
      reader.addEventListener(
        'close',
        () => {
          frame.remove()
        },
        { once: true },
      )
    } else {
      page.append(full)
      if (images) {
        const controls = put(page, 'div', '')
        controls.className = 'igControls'
        const prev = put(controls, 'button', '←'),
          indicator = put(controls, 'b', ''),
          next = put(controls, 'button', '→')
        prev.setAttribute('aria-label', 'Previous photo')
        next.setAttribute('aria-label', 'Next photo')
        indicator.setAttribute('aria-live', 'polite')
        const go = (step) => {
          index = (index + step + images.length) % images.length
          full.src = images[index]
          full.alt = 'BreatheSafe photo ' + (index + 1)
          indicator.textContent = index + 1 + ' / ' + images.length
        }
        go(0)
        prev.onclick = () => go(-1)
        next.onclick = () => go(1)
        swipeIG(full, go)
        const arrow = (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault()
            go(e.key === 'ArrowRight' ? 1 : -1)
          }
        }
        reader.addEventListener('keydown', arrow)
        reader.addEventListener('close', () => reader.removeEventListener('keydown', arrow), {
          once: true,
        })
      }
    }
    put(page, 'p', p.caption).style.whiteSpace = 'pre-wrap'
    if (!page.querySelector('.igHelp')) original(page)
    reader.showModal()
    reader.scrollTop = 0
  }
  photo.onclick = () => more.click()
}
