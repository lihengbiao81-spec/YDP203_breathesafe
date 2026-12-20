;(function () {
  const root = document.getElementById('clearAir'),
    board = root.querySelector('.board'),
    hint = root.querySelector('#airHint'),
    status = root.querySelector('#airScore')
  const rounds = [
    ['Dust', '#77604d', 'When dust is in the air, choose a route away from construction sites.'],
    ['Exhaust', '#51596c', 'At the bus stop, wait away from idling vehicles.'],
    ['Smoke', '#4c5361', 'On hazy days, check the local API before you head out.'],
  ]
  const spots = [
    [
      [19, 32],
      [37, 64],
      [54, 39],
      [72, 66],
      [84, 24],
    ],
    [
      [17, 64],
      [32, 28],
      [51, 57],
      [68, 25],
      [84, 59],
    ],
    [
      [16, 26],
      [29, 64],
      [49, 33],
      [68, 63],
      [85, 31],
    ],
  ]
  let level = 0,
    hits = 0,
    finger = null,
    prev

  function update() {
    let total = level * 5 + hits
    status.textContent = total + ' / 15'

    board.querySelector('.mist').style.opacity = 1 - hits / 5
  }
  function start(n, focus = false) {
    level = n
    hits = 0
    root.classList.remove('clean')
    root.style.setProperty('--ink', rounds[level][1])
    board.querySelectorAll('button').forEach((b) => b.remove())
    hint.innerHTML =
      '<b>' +
      rounds[level][0] +
      ' · ' +
      (level + 1) +
      '/3</b><br>Tap or swipe across the dark particles.'
    spots[level].forEach(([x, y], i) => {
      let b = document.createElement('button')
      b.className = 'speck'
      b.style.left = x + '%'
      b.style.top = y + '%'
      b.setAttribute('aria-label', 'Clear ' + rounds[level][0].toLowerCase() + ' particle ' + (i + 1))
      b.innerHTML =
        '<svg viewBox="0 0 60 60" aria-hidden="true" style="animation-delay:-' +
        i * 0.7 +
        's"><g fill="currentColor" stroke="#fff" stroke-width="1.8"><path d="M15 41C3 38 6 21 17 21C17 5 42 5 43 22C57 22 59 43 43 44C36 53 21 51 15 41Z"/><circle cx="10" cy="12" r="4"/><circle cx="51" cy="9" r="3"/><circle cx="48" cy="51" r="4"/></g><g fill="#fff" opacity=".58"><circle cx="22" cy="29" r="3"/><circle cx="31" cy="20" r="2"/><circle cx="37" cy="35" r="4"/></g></svg>'
      b.onclick = () => clearOne(b)
      board.append(b)
    })
    update()
    if (focus) board.querySelector('button').focus({ preventScroll: true })
  }
  function clearOne(b) {
    if (b.disabled || !b.isConnected) return
    let focused = document.activeElement === b
    b.disabled = true
    b.classList.add('gone')
    hits++
    if (level === 0 && hits === 1) window.bsCount('dust')
    if (level === 2 && hits === 5) window.bsCount('clean')
    update()
    window.bsCue(...(hits === 5 ? [523, 659, 784] : [392 + hits * 55]))
    if (hits === 5) {
      root.classList.add('clean')
      hint.innerHTML =
        '<b>' +
        (level === 2 ? 'All clear · 15/15' : rounds[level][0] + ' cleared!') +
        '</b><br>' +
        rounds[level][2]
      let next = document.createElement('button')
      next.textContent = level === 2 ? 'Play again ↻' : 'Next · ' + rounds[level + 1][0] + ' →'
      next.onclick = (e) => start((level + 1) % 3, e.detail === 0)
      hint.append(next)
      if (focused) next.focus({ preventScroll: true })
    } else if (focused) board.querySelector('button:not(:disabled)').focus({ preventScroll: true })
  }
  function sweep(x, y) {
    let [a, b] = prev,
      u = x - a,
      v = y - b
    for (let el of board.querySelectorAll('button:not(:disabled)')) {
      let r = el.getBoundingClientRect(),
        cx = r.left + r.width / 2 - a,
        cy = r.top + r.height / 2 - b
      let p = Math.min(1, Math.max(0, (cx * u + cy * v) / (u * u + v * v || 1)))
      if (Math.hypot(cx - p * u, cy - p * v) < r.width * 0.59) clearOne(el)
    }
    prev = [x, y]
  }
  board.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    let target = e.target.closest('.speck')
    if (!target && e.pointerType !== 'mouse') return
    finger = e.pointerId
    board.setPointerCapture(finger)
    prev = [e.clientX, e.clientY]
    if (target) clearOne(target)
  }
  board.onpointermove = (e) => {
    if (e.pointerId === finger) sweep(e.clientX, e.clientY)
  }
  board.onpointerup = (e) => {
    if (e.pointerId === finger) {
      sweep(e.clientX, e.clientY)
      finger = null
    }
  }
  board.onpointercancel = board.onlostpointercapture = () => (finger = null)
  start(0)
})()
