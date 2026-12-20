;(() => {
  let modal = document.getElementById('packModal'),
    button = document.getElementById('openBag')
  function sendStation() {
    let s = active()
    let frame = modal.querySelector('iframe')
    if (frame && frame.contentWindow.receiveStation)
      frame.contentWindow.receiveStation(
        s ? { API: s.api, DATETIME: s.time, STATION_LOCATION: s.name } : null,
      )
  }
  let returnY = 0
  button.onclick = () => {
    returnY = window.scrollY
    let frame = document.createElement('iframe')
    frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'
    frame.title = 'My Little Desasiswa'

    frame.onload = sendStation
    frame.src = './room/'
    modal.textContent = ''
    modal.appendChild(frame)
    modal.showModal()
  }
  modal.onclose = () => {
    modal.classList.remove('fmDock')
    modal.textContent = ''
    button.focus({ preventScroll: true })
    requestAnimationFrame(() => {
      if (modal.open) return
      window.scrollTo({ top: returnY, behavior: 'instant' })
      let pos = button.getBoundingClientRect()
      if (pos.top < 60 || pos.bottom > innerHeight) reveal('#routine', false)
    })
  }
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !modal.open || e.source !== modal.firstChild.contentWindow)
      return
    if (e.data === 'bs-bag-close') modal.close()
    if (e.data?.type === 'bs-run') {
      let url = new URL(document.getElementById('runNow').href)
      url.searchParams.set('runner', e.data.avatar === 1 ? 'b' : 'a')
      location.assign(url)
    }
  })
  new MutationObserver(() => {
    if (modal.open) sendStation()
  }).observe(document.getElementById('station'), { childList: true })
})()
