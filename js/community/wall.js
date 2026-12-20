window.bsShare = share
for (const turn of document.querySelectorAll('.sheet section:not(#hero) > .turn')) {
  const id = turn.parentElement.id
  if (id === 'quiz') {
    el('quizShare').onclick = () => share('quiz')
    continue
  }
  if (!shareNames[id]) continue
  const b = addBtn(turn, 'Share ↗', () => share(id))
  b.className = 'sectionShare'
  b.setAttribute('aria-label', 'Share ' + shareNames[id])
  turn.insertBefore(b, turn.querySelector('a'))
}
el('bsShareHome').onclick = () => share()
function wall() {
  panelTitle('Community wall')
  put(sb, 'p', 'What would you like other students to know about haze and asthma?')
  comments(sb, null)
}
function comments(parent, id) {
  const sb = block(parent, 'commentBox')
  if (id) put(sb, 'h3', 'Comments')
  put(sb, 'small', 'Comments appear publicly right away. Keep contact and health details private.')
  const name = put(sb, 'input', '')
  name.placeholder = 'Nickname (optional) · Anonymous if blank'
  name.maxLength = 32
  name.setAttribute('aria-label', 'Optional nickname')
  let field = put(sb, 'textarea', '')
  field.placeholder = 'Write a comment…'
  field.maxLength = 280
  field.setAttribute('aria-label', 'Your comment')
  let row = block(sb),
    out = message(sb),
    notes = block(sb, 'notes'),
    request = uid(),
    run = 0
  const submit = addBtn(
    row,
    'Post comment',
    async () => {
      if (field.value.trim().length < 2) {
        out.textContent = 'Write at least two characters.'
        return
      }
      submit.disabled = true
      field.readOnly = true
      try {
        await community('submit', {
          who: request,
          item: id,
          src: name.value.trim(),
          body_text: field.value.trim(),
        })
        request = uid()
        field.value = ''
        out.textContent = 'Comment posted.'
        refresh()
      } catch {
        submit.disabled = false
        field.readOnly = false
        out.textContent = 'Could not confirm your note. Try again.'
      } finally {
        submit.disabled = false
        field.readOnly = false
      }
    },
    false,
  )
  if (!id) addBtn(row, 'Share', () => share('wall'))
  const who = ident('wallID')
  function draw(data) {
    if (!sb.isConnected) return
    notes.textContent = ''
    if (!data.notes.length) put(notes, 'p', 'Be the first to comment.')
    for (const n of data.notes) {
      let a = put(notes, 'article', '')
      put(a, 'small', (n.nickname || 'Anonymous') + ' · ' + n.day)
      put(a, 'p', n.body)
      const b = addBtn(a, (n.liked ? '♥ Liked' : '♡ Like') + ' · ' + n.likes, async () => {
        b.disabled = true
        try {
          let result = await community(n.liked ? 'undo' : 'heart', { item: n.id, who })
          if (!sb.isConnected) return
          let x = result.notes.find((t) => t.id === n.id)
          if (x) {
            Object.assign(n, x)
            b.textContent = (n.liked ? '♥ Liked' : '♡ Like') + ' · ' + n.likes
            b.setAttribute('aria-pressed', String(n.liked))
          } else a.remove()
        } catch {
          b.textContent = 'Try again'
        } finally {
          b.disabled = false
        }
      })
      b.setAttribute('aria-pressed', String(n.liked))
    }
  }
  function refresh() {
    let seq = ++run
    community('list', { who, item: id })
      .then((data) => {
        if (seq === run) draw(data)
      })
      .catch(() => {
        if (seq === run) put(notes, 'p', 'Unable to load comments. Reopen to retry.')
      })
  }
  refresh()
}
el('visitWall').onclick = wall
