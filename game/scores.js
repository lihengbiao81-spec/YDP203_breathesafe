function scoreMultiplier() {
  return Math.min(10, 1 + Math.floor(clear / 5))
}
function score() {
  return (
    (Math.floor(d) * 10 + items * 100 + clear * 20) * scoreMultiplier() +
    (!endless && d >= 570 ? 1000 : 0)
  )
}
async function ranking(back) {
  ui(
    'ranking',
    '<div class=tag>' +
      (daily ? 'DAILY · ' + todayMY() + ' MYT' : 'CAMPUS DASH · 570 M') +
      '</div><h2>Top 10 runs</h2><ol id=list>Loading…</ol>',
  )
  btn('Back', back, true)
  let el = $('list')
  try {
    let rows = await rpc(daily ? 'daily_top' : 'top')
    el.textContent = rows.length ? '' : 'Be the first to share a score.'
    for (let r of rows) {
      let li = document.createElement('li'),
        b = document.createElement('b')
      li.textContent = r.nickname
      b.textContent = r.points
      li.append(b)
      el.append(li)
    }
  } catch {
    el.textContent = 'Leaderboard unavailable. Try again later.'
  }
}
function dashCard() {
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1920
  const p = c.getContext('2d'),
    ink = '#103e50',
    teal = '#087779',
    paper = '#fff9e9',
    gold = '#ffcf70',
    mint = '#b8ecdc'
  const perfect = !endless && items >= 15
  const [sky, hill, far, sun] = endless
    ? ['#243e65', '#246377', '#48638b', '#f7e3aa']
    : daily
      ? ['#ffc194', '#377a78', '#d88f7b', '#ffedac']
      : ['#a6e4e1', '#38978c', '#73bbb0', '#fff1b8']
  function rect(x, y, w, h, col, r = 0) {
    p.fillStyle = col
    p.beginPath()
    p.roundRect(x, y, w, h, r)
    p.fill()
  }
  function dot(x, y, r, col) {
    p.fillStyle = col
    p.beginPath()
    p.arc(x, y, r, 0, Math.PI * 2)
    p.fill()
  }
  function poly(col, ...pts) {
    p.fillStyle = col
    p.beginPath()
    for (let i = 0; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1])
    p.closePath()
    p.fill()
  }
  function label(str, x, y, size, col = ink, w = 950, align = 'left') {
    p.fillStyle = col
    p.font = 'bold ' + size + 'px Arial,sans-serif'
    p.textAlign = align
    p.fillText(str, x, y, w)
  }
  rect(0, 0, 1080, 1920, ink)
  label('BreatheSafe', 66, 116, 61, paper)
  label('LIVE FULLY.', 1008, 111, 31, gold, 300, 'right')
  p.save()
  p.beginPath()
  p.roundRect(54, 177, 972, 1520, 52)
  p.clip()
  rect(54, 177, 972, 1520, paper)
  rect(54, 177, 972, 802, sky)
  dot(805, 501, 115, sun)
  if (endless) {
    dot(849, 458, 102, sky)
    for (let i = 0; i < 38; i++) dot(87 + ((i * 79) % 906), 200 + ((i * 151) % 390), 2 + (i % 3), paper)
  } else
    for (let x of [168, 672, 891]) {
      let y = x === 672 ? 543 : 462
      rect(x - 89, y, 177, 18, '#ffffff99', 9)
      rect(x - 26, y - 16, 88, 23, '#ffffff88', 12)
    }
  const fg = endless ? paper : ink
  label('USM   /   PENANG', 110, 274, 34, fg)
  label('DASH', 98, 428, 172, fg, 555)
  label(
    daily ? 'DAILY   •   ' + dayKey : endless ? 'ENDLESS RUN' : 'CAMPUS RUN',
    965,
    270,
    31,
    fg,
    460,
    'right',
  )
  poly(far, 0, 790, 0, 595, 197, 511, 324, 590, 492, 491, 660, 614, 850, 535, 1080, 589, 1080, 852)
  poly(hill, 0, 824, 0, 550, 235, 637, 387, 590, 675, 682, 973, 523, 1080, 573, 1080, 855)
  rect(179, 658, 729, 202, '#ffefc8')
  poly('#be6247', 132, 659, 228, 593, 836, 593, 955, 659)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 13; i++) rect(200 + i * 54, 676 + 72 * j, 34, 44, '#34747a')
  rect(155, 728, 773, 12, '#e8ac72')
  for (let x of [115, 953, 255]) {
    let y = x === 255 ? 682 : 556
    poly('#855b48', x - 12, 897, x + 14, 897, x + 6, y, x - 5, y)
    for (let k = 0; k < 7; k++) {
      p.save()
      p.translate(x, y)
      p.rotate(k * 0.89)
      p.fillStyle = ['#0b605e', '#138273', '#479b73'][k % 3]
      p.beginPath()
      p.moveTo(0, 0)
      p.quadraticCurveTo(73, -56, 145, 27)
      p.quadraticCurveTo(49, 8, 0, 0)
      p.fill()
      p.restore()
    }
  }
  for (let i = 0; i < 16; i++) dot(i * 76, 849, 45 + ((i * 17) % 39), i % 2 ? teal : '#489978')
  rect(0, 865, 1080, 114, '#dfa779')
  for (let i = 0; i < 10; i++) rect(i * 123, 932, 68, 7, paper)
  rect(302, 739, 508, 149, gold, 32)
  rect(302, 820, 508, 67, teal, 17)
  for (let i = 0; i < 7; i++) rect(319 + 60 * i, 756, 50, 53, ink, 7)
  rect(741, 756, 53, 104, ink, 9)
  rect(302, 816, 437, 8, paper)
  label('USM', 556, 862, 33, paper, 110, 'center')
  for (let x of [397, 688]) {
    dot(x, 881, 36, ink)
    dot(x, 881, 17, paper)
  }
  rect(54, 974, 972, 14, gold)
  label('TOTAL SCORE', 113, 1079, 37, teal)
  label(score().toLocaleString('en-US'), 105, 1232, 135, ink, 855)
  label('POINTS  ·  x' + scoreMultiplier() + ' MULTIPLIER', 113, 1299, 37, teal, 850)
  label(
    (endless ? Math.floor(d) : 570) + ' m  /  ' + items + ' items  /  ' + clear + ' avoided',
    113,
    1345,
    32,
    teal,
    850,
  )
  rect(105, 1360, 870, 3, '#ccded4')
  label('Your turn.', 113, 1491, 69, ink, 536)
  label(daily ? 'Scan for today’s route.' : 'Scan to play on campus.', 113, 1557, 36, teal, 540)
  label('Check the air before heading out.', 113, 1624, 29, ink, 540)
  const [n, bits] = [
      [
        33,
        'fe3a463fc17b26506eab6b4bb7591ba5dba753d2ec10c77507faaaaafe0153070082cec2e72e8c8d8716f66382c8254043ddf36b9e8705b9cb8c5a46a1dd71cc76bd5a074bd8a466f89363ab47fdf3923055d8e215b1444089a2e29cde319521c51714ff9491fc0059d8457f9853ead045a271fba6852fd5d14dceeee84cfd6704a4063cfe9972970',
      ],
      [
        37,
        'fece9ca3fc1695a3506ebe451cbb74759fb5dbaa1b42aec114019507faaaaaafe004ec4a009fc6061cbfc5973d8db182e6ce5b58a9b75cfca79289b4ac00969c685b3ec2cbef10d3d2ece35b67733d2fa013ab2a8ca4652be03f34bd91e64111fc0a12e9a852986c154d37033516bcc37d5f8b066173b9c433e549944f40c12164db32fd26fa8049fe1457fb17e52a305ac38f12bae9adbf8dd47059f36e8511c933048ec745ffe8459bb48',
      ],
    ][daily ? 1 : 0],
    unit = 6,
    left = 840 - n * 3,
    top = 1528 - n * 3
  rect(left - 24, top - 24, n * 6 + 48, n * 6 + 48, 'white')
  for (let i = 0; i < n * n; i++)
    if (parseInt(bits[i >> 2], 16) & (8 >> i % 4))
      rect(left + (i % n) * unit, top + Math.floor(i / n) * unit, unit, unit, ink)
  p.restore()
  label('@breathe.safe__', 540, 1813, 44, mint, 900, 'center')
  return c
}
function share() {
  const c = dashCard(),
    box = document.createElement('dialog')
  box.className = 'cardPreview'
  const image = document.createElement('img')
  image.alt = 'BreatheSafe Dash score card'
  const row = document.createElement('div')
  row.className = 'row'
  const close = document.createElement('button')
  close.textContent = 'Back'
  close.onclick = () => box.close()
  const save = document.createElement('button')
  save.className = 'primary'
  save.textContent = 'Save PNG'
  save.disabled = true
  row.append(close, save)
  box.append(image, row)
  document.body.append(box)
  let url
  box.onclose = () => {
    if (url) URL.revokeObjectURL(url)
    box.remove()
  }
  box.onclick = (e) => {
    if (e.target === box) box.close()
  }
  box.showModal()
  c.toBlob((blob) => {
    if (!box.open) return
    if (!blob) {
      image.alt = 'Unable to create card. Please retry.'
      return
    }
    url = URL.createObjectURL(blob)
    image.src = url
    save.disabled = false
    const file = new File([blob], 'BreatheSafe-Dash.png', { type: 'image/png' })
    const native = navigator.canShare?.({ files: [file] })
    if (native) {
      const download = document.createElement('button')
      download.textContent = 'Save'
      download.onclick = () => {
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        a.click()
      }
      row.insertBefore(download, save)
      save.dataset.share = ''
      save.textContent = 'Share'
    }
    save.onclick = async () => {
      if (native)
        try {
          return await navigator.share({ files: [file] })
        } catch (e) {
          if (e.name === 'AbortError') return
        }
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.click()
    }
  })
}
let submitted = false,
  saveJob
function finish() {
  const reward = runnerRewardLine()
  endAt = clock
  ;[587, 740, 880, 1175].forEach((hz, i) => note(hz, 0.55, hz, 0.048, i * 0.11))
  submitted = false
  if (daily) {
    try {
      localStorage.setItem('dash.daily.' + dayKey, String(Math.max(score(), personal(dayKey))))
    } catch {}
  } else {
    best = Math.max(best, score())
    try {
      localStorage.setItem('bsDashBest', best)
    } catch {}
  }
  let payload = { p_items: items, p_clear: clear, p_distance: Math.floor(d) }
  saveJob = session.then((k) => (k ? rpc('finish', { p_id: k, ...payload }) : null)).catch(() => null)
  result()
  panel.insertAdjacentHTML('beforeend', reward)
}
function result() {
  ui(
    'result',
    '<div class=tag>MISSION COMPLETE · 570 M</div><h2>' +
      score().toLocaleString() +
      ' pts</h2><p>Score ×' +
      scoreMultiplier() +
      ' · Best ' +
      Math.max(best, score()).toLocaleString() +
      ' pts<br>' +
      items +
      '/15 items · ' +
      clear +
      '/30 hazards avoided · Finish +1,000</p><p>You can’t outrun haze. But you can make smarter choices.</p><div id=report></div>',
  )
  if (daily) {
    panel.querySelector('.tag').textContent = 'DAILY COMPLETE · ' + dayKey
    panel.querySelector('h2').textContent = score().toLocaleString() + ' pts'
    panel.querySelectorAll('p')[0].innerHTML =
      'Score ×' +
      scoreMultiplier() +
      ' · Today’s best ' +
      Math.max(score(), personal(dayKey)).toLocaleString() +
      ' pts<br>' +
      items +
      '/15 items · ' +
      clear +
      '/30 hazards avoided · Finish +1,000'
    panel.querySelectorAll('p')[1].textContent =
      items === 15 ? 'Perfect run · All 15 items!' : 15 - items + ' more to collect for a perfect run.'
  }
  let report = $('report')
  if (!submitted) {
    report.textContent = 'Saving score…'
    saveJob.then((v) => {
      if (v == null) {
        report.textContent = 'Offline score · Personal best stays on this device.'
        return
      }
      report.innerHTML =
        '<input maxlength=14 placeholder="Public nickname (optional)" aria-label="Public nickname"><small>2–14 letters, numbers, _ or -</small>'
      let b = document.createElement('button')
      b.textContent = 'Post to leaderboard'
      report.append(b)
      b.onclick = async () => {
        let name = report.querySelector('input').value.trim()
        if (!/^[a-zA-Z0-9_-]{2,14}$/.test(name)) {
          report.querySelector('small').textContent = 'Use 2–14 characters: A–Z, 0–9, _ or -'
          return
        }
        b.disabled = true
        let current = runKey
        try {
          await rpc('publish', { p_id: await session, p_name: name })
          if (current === runKey) {
            submitted = true
            report.textContent = 'Score posted ✓'
          }
        } catch {
          b.disabled = false
          b.textContent = 'Could not post · Retry'
        }
      }
    })
  }
  runFeedback('finish')
  btn(daily ? 'Retry daily challenge' : 'Play again', start, true)
  btn(daily ? 'Today’s top 10' : 'Leaderboard', () => ranking(result))
  if (daily) btn('Challenge a friend ↗', invite).dataset.invite = 'yes'
  const shareCardButton = btn('Share', share)
  shareCardButton.dataset.share = ''
  shareCardButton.setAttribute('aria-label', 'Share or save card')
  btn('Main menu', menu)
}
try {
  best = Number(localStorage.getItem('bsDashBest')) || 0
} catch {}
// Gameplay variety: stage identity and timed events.
let stageSeen = -1,
  eventSeen = -1,
  activeEvent = 'normal',
  eventUntil = 0
const stageLabels = [
  'CAMPUS START · Collect supplies',
  'WALKWAY · Watch for barriers',
  'BUS STOP · Rush hour',
  'COVERED WALKWAY · Stay alert',
  'ACADEMIC BLOCK · Indoor route',
  'LECTURE HALL · Final stretch',
]
