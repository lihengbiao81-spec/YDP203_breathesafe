function dateLabel(p) {
  return p.published
    ? new Date(p.published).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kuala_Lumpur',
      })
    : 'Preview'
}
async function showPhoto(parent, id, caption) {
  const fig = put(parent, 'figure', '')
  fig.style.margin = '24px 0'
  const img = put(fig, 'img', '')
  img.alt = caption || 'Campus blog photo'
  img.style.cssText = 'width:100%;height:auto;border-radius:18px;display:block'
  if (caption) put(fig, 'figcaption', caption)
  try {
    let data = await rpc('bs_blog', { p_action: 'image', p_id: id, p_key: key || null })
    if (!data.url.startsWith('data:image/jpeg;base64,')) throw Error()
    img.src = data.url
  } catch {
    img.replaceWith('Photo unavailable')
  }
}
el('blogPhoto').onchange = async (e) => {
  const input = e.target,
    file = input.files[0]
  if (!file || !key) return
  const start = bodyField.selectionStart,
    session = key
  el('blogFields').disabled = true
  note.textContent = 'Preparing photo…'
  const url = URL.createObjectURL(file)
  try {
    if (bodyField.value.length + 50 > 18000) throw Error('space')
    const im = new Image()
    im.src = url
    await im.decode()
    let canvas = document.createElement('canvas'),
      scale = Math.min(1, 1440 / Math.max(im.naturalWidth, im.naturalHeight))
    let jpeg
    for (let i = 0; i < 4; i++) {
      canvas.width = Math.max(1, Math.round(im.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(im.naturalHeight * scale))
      let ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(im, 0, 0, canvas.width, canvas.height)
      jpeg = canvas.toDataURL('image/jpeg', 0.84)
      if (jpeg.length < 1400000) break
      scale *= 0.72
    }
    if (session !== key) return
    const res = await rpc('bs_blog', { p_action: 'upload', p_key: key, p_body: jpeg })
    if (session !== key) return
    if (!res.id) throw Error()
    bodyField.setRangeText('\n![photo:' + res.id + '] \n', start, start, 'end')
    note.textContent = 'Photo inserted. Preview before publishing.'
  } catch (err) {
    note.textContent =
      err.message === 'space'
        ? 'Make space in your article first.'
        : 'Upload failed. Try a smaller JPEG or PNG.'
  } finally {
    URL.revokeObjectURL(url)
    input.value = ''
    el('blogFields').disabled = false
  }
}
function archive() {
  clearTimeout(cycle)
  const page = el('storyPage')
  page.textContent = ''
  put(page, 'small', 'BREATHE SAFE   /   ALL ARTICLES')
  put(page, 'h2', 'Campus blog')
  addBtn(page, 'Share blog ↗', () => share('blog')).className = 'blogReturn'
  for (const p of posts) {
    const entry = put(page, 'button', '')
    entry.className = 'blogEntry'
    put(entry, 'small', dateLabel(p))
    put(entry, 'strong', p.title + ' →')
    const excerpt = p.body
      .replace(/^!\[photo:[^\]]+\].*$/gm, '')
      .replace(/^#+ /gm, '')
      .trim()
    if (excerpt) put(entry, 'span', excerpt.slice(0, 110) + (excerpt.length > 110 ? '…' : ''))
    entry.onclick = () => {
      measure('card_open', 'article')
      readPost(p)
    }
  }
  if (!reader.open) reader.showModal()
  el('storyClose').focus({ preventScroll: true })
  reader.scrollTop = 0
}
el('openArchive').onclick = archive
el('navBlog').onclick = async () => {
  if (el('deckNav').classList.contains('open')) {
    el('menuBtn').click()
    el('menuBtn').focus()
  }
  archive()
  if (posts.length) return
  const msg = put(el('storyPage'), 'p', 'Loading articles…')
  try {
    const data = await rpc('bs_blog', { p_action: 'list' })
    if (!msg.isConnected || !reader.open) return
    if (data.posts.length) {
      posts = data.posts
      archive()
    } else msg.textContent = 'No articles yet.'
  } catch {
    msg.textContent = 'Could not load articles. Please try again.'
  }
}
function readPost(p) {
  const page = el('storyPage')
  page.textContent = ''
  if (p.id) addBtn(page, '← All articles', archive).className = 'blogReturn'
  put(page, 'small', 'BREATHE SAFE   /   ' + dateLabel(p))
  put(page, 'h2', p.title)
  let list
  for (let raw of p.body.split(/\r?\n/)) {
    let t = raw.trim()
    if (!t) continue
    if (/^[-*] /.test(t)) {
      if (!list) list = put(page, 'ul', '')
      put(list, 'li', t.slice(2))
      continue
    }
    list = null
    const pic = t.match(/^!\[photo:([0-9a-f-]{36})\](.*)$/i)
    if (pic) {
      showPhoto(page, pic[1], pic[2].trim())
      continue
    }
    if (/^#{1,3} /.test(t)) put(page, 'h3', t.replace(/^#+ /, ''))
    else if (/^https?:\/\/\S+$/i.test(t)) {
      let a = put(page, 'a', t)
      a.href = t
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    } else put(page, 'p', t)
  }
  if (!reader.open) reader.showModal()
  el('storyClose').focus({ preventScroll: true })
  reader.scrollTop = 0
  if (p.id) {
    articleFeedback(p.id, page)
    addBtn(block(page, 'bsInline'), 'Share article ↗', () => share('article', p))
    comments(page, p.id)
  }
}
const tokenCache = new Map()
function articleFeedback(id, page) {
  const slot = put(page, 'div', '')
  slot.style.marginTop = '28px'
  const btn = put(slot, 'button', '♡ Like'),
    msg = put(slot, 'small', '')
  msg.setAttribute('role', 'status')
  msg.style.display = 'block'
  let token = tokenCache.get(id),
    enabled = !key && !new URLSearchParams(location.search).has('preview')
  try {
    enabled = enabled && localStorage.getItem('bs.noStats') !== '1'
    token = localStorage.getItem('bs.like.' + id) || token
  } catch {}
  let liked = false
  async function send(action) {
    btn.disabled = true
    msg.textContent = ''
    try {
      if (action === 'like' && !token) {
        token = crypto.randomUUID
          ? crypto.randomUUID()
          : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
              (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16),
            )
        tokenCache.set(id, token)
        try {
          localStorage.setItem('bs.like.' + id, token)
        } catch {}
      }
      const res = await rpc('bs_article_stats', { p_action: action, p_id: id, p_token: token || null })
      if (res.error || typeof res.likes !== 'number') throw Error()
      liked = res.liked
      btn.setAttribute('aria-pressed', String(liked))
      btn.textContent = (liked ? '♥ Liked' : '♡ Like') + ' · ' + res.likes
      btn.style.background = liked ? '#103e50' : '#087879'
    } catch {
      msg.textContent = 'Could not sync. Try again.'
    } finally {
      btn.disabled = false
    }
  }
  btn.onclick = () => send(liked ? 'unlike' : 'like')
  send(enabled ? 'view' : 'get')
}
el('storyClose').onclick = () => reader.close()
