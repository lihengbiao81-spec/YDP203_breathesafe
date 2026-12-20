const sheets = [...document.querySelectorAll('.sheet')],
  topbar = document.querySelector('header'),
  deckNav = topbar.querySelector('nav'),
  motionOff = matchMedia('(prefers-reduced-motion: reduce)')
function toggleNav(on) {
  deckNav.classList.toggle('open', on)
  $('menuBtn').setAttribute('aria-expanded', on)
  $('menuBtn').textContent = on ? 'Close ×' : 'Menu ☰'
}
$('menuBtn').onclick = () => toggleNav(!deckNav.classList.contains('open'))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleNav(false)
})
function reveal(hash, smooth) {
  const target = sheets.find((w) => '#' + w.firstElementChild.id === hash)
  if (!target) return
  window.scrollTo({
    top: target.getBoundingClientRect().top + scrollY - topbar.offsetHeight,
    behavior: smooth && !motionOff.matches ? 'smooth' : 'instant',
  })
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('#menuBtn')) toggleNav(false)
  const a = e.target.closest('a[href^="#"]')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  if (location.hash !== a.hash) history.pushState(null, '', a.hash)
  reveal(a.hash, true)
})
window.addEventListener('popstate', () => reveal(location.hash, false))
let queued = false,
  activeIndex = -1
function frame() {
  queued = false
  const H = topbar.offsetHeight,
    V = innerHeight - H
  let active = 0
  const positions = sheets.map((w) => w.getBoundingClientRect().top - H)
  sheets.forEach((w, i) => {
    let card = w.firstElementChild,
      dist = positions[i + 1] ?? Infinity
    if (positions[i] <= V * 0.42) active = i
    let depth = motionOff.matches ? 0 : Math.min(1, Math.max(0, 1 - dist / (V - 16)))
    if (w.dataset.depth !== depth.toFixed(3)) {
      w.dataset.depth = depth.toFixed(3)
      card.style.transform = depth ? 'scale(' + (1 - 0.048 * depth) + ')' : ''
      card.style.setProperty('--shade', String(0.28 * depth))
    }
  })
  if (active !== activeIndex) {
    activeIndex = active
    for (let a of deckNav.querySelectorAll('a')) {
      if (a.hash === '#' + sheets[active].firstElementChild.id)
        a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
    $('meter').style.transform = 'scaleX(' + (active + 1) / sheets.length + ')'
  }
}
function queueFrame() {
  if (!queued) {
    queued = true
    requestAnimationFrame(frame)
  }
}
function measureDeck() {
  const top = topbar.offsetHeight
  const heights = sheets.map((w) => w.firstElementChild.offsetHeight)
  sheets.forEach((w, i) => {
    const style = w.firstElementChild.style,
      lock = Math.min(top, innerHeight - 16 - heights[i]) + 'px'
    if (style.getPropertyValue('--lock') !== lock) style.setProperty('--lock', lock)
  })
  queueFrame()
}
let deckPending = false
function scheduleDeck() {
  if (!deckPending) {
    deckPending = true
    requestAnimationFrame(() => {
      deckPending = false
      measureDeck()
    })
  }
}
const sizeWatch = new ResizeObserver(scheduleDeck)
sheets.forEach((w) => sizeWatch.observe(w.firstElementChild))
window.addEventListener('resize', scheduleDeck)
window.addEventListener('scroll', queueFrame, { passive: true })
motionOff.addEventListener('change', measureDeck)
$('mapMove').onclick = () => {
  let on = mapBox.classList.toggle('moving')
  $('mapMove').textContent = on ? 'Done ✓' : 'Move map'
  $('mapMove').setAttribute('aria-pressed', on)
}
measureDeck()
if (location.hash) requestAnimationFrame(() => reveal(location.hash, false))
