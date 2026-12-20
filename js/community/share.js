function share(src = 'home', p = null) {
  panelTitle(src === 'quiz' ? 'Challenge a friend' : 'Share BreatheSafe')
  const base = 'https://lihengbiao81-spec.github.io/YDP203_breathesafe/'
  const hash =
    { home: 'hero', room: 'routine', wall: 'about', blog: 'hero', article: 'hero', guide: 'hero' }[
      src
    ] || src
  const extra = p
    ? '&article=' + encodeURIComponent(p.id)
    : ['room', 'wall', 'blog', 'about', 'guide'].includes(src)
      ? '&open=' + src + (src === 'guide' ? '&page=' + (el('fieldGuide').dataset.page || 0) : '')
      : ''
  const link = (m) => base + '?via=' + m + extra + '#' + hash
  const title = p
    ? p.title
    : src === 'home'
      ? 'BreatheSafe · Asthma & haze on campus'
      : shareNames[src] + ' · BreatheSafe'
  put(sb, 'p', title)
  const row = block(sb),
    out = message(sb)
  if (navigator.share)
    addBtn(
      row,
      'Share…',
      async () => {
        try {
          await navigator.share({ title, text: title, url: link('native') })
          measure('native', src)
        } catch (e) {
          if (e.name !== 'AbortError') out.textContent = 'Try copying the link.'
        }
      },
      false,
    )
  addBtn(row, 'WhatsApp', () => {
    measure('wa', src)
    window.open(
      'https://wa.me/?text=' + encodeURIComponent(title + ' ' + link('wa')),
      '_blank',
      'noopener,noreferrer',
    )
  })
  addBtn(row, 'Copy link', async () => {
    try {
      await navigator.clipboard.writeText(link('copy'))
      measure('copy', src)
      out.textContent = 'Link copied.'
    } catch {
      out.textContent = link('copy')
      out.style.overflowWrap = 'anywhere'
    }
  })
  addBtn(row, 'QR code', () => {
    if (sb.querySelector('canvas')) return
    const qr = qrcode(0, 'M')
    qr.addData(link('qr'))
    qr.make()
    const grid = Array.from({ length: qr.getModuleCount() }, (_, i) =>
        Array.from({ length: qr.getModuleCount() }, (_, j) => (qr.isDark(i, j) ? '1' : '0')),
      ),
      cv = put(sb, 'canvas', '')
    cv.width = cv.height = (grid.length + 8) * 10
    const c = cv.getContext('2d')
    c.fillStyle = 'white'
    c.fillRect(0, 0, cv.width, cv.height)
    c.fillStyle = '#103e50'
    grid.forEach((r, y) =>
      [...r].forEach((v, x) => {
        if (v === '1') c.fillRect(40 + x * 10, 40 + y * 10, 10, 10)
      }),
    )
    put(sb, 'small', 'Scan to open ' + (p ? p.title : shareNames[src]) + '.')
    measure('qr', src)
  })
}
