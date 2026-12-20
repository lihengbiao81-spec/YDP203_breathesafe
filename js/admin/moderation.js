const mod = el('modNotes')
async function moderate(act = 'queue', item = null) {
  const current = key
  if (!current) return
  mod.textContent = 'Loading…'
  try {
    let data = await community(act, { k: current, item })
    if (current !== key) return
    mod.textContent = ''
    if (!data.notes.length) put(mod, 'p', 'No notes yet.')
    for (let n of data.notes) {
      const a = put(mod, 'article', '')
      put(a, 'b', (n.article || 'Community wall') + ' · ' + (n.nickname || 'Anonymous') + ' · ' + n.day)
      put(a, 'p', n.body)

      addBtn(a, 'Delete', () => {
        if (confirm('Delete this note and its likes?')) moderate('delete', n.id)
      })
    }
    if (act !== 'queue') refresh()
  } catch {
    mod.textContent = 'Could not load notes. Reopen to retry.'
  }
}
el('modWall').ontoggle = () => {
  if (el('modWall').open) moderate()
}
