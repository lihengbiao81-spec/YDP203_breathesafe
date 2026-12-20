function choosePost() {
  let p = posts.find((x) => x.id === picker.value)
  titleField.value = p ? p.title : ''
  bodyField.value = p ? p.body : ''
  el('blogRemove').hidden = !p
  el('blogSave').textContent = p ? 'Update article' : 'Publish article'
  note.textContent = ''
}
picker.onchange = choosePost
function syncPosts(data) {
  posts = data.posts
  el('openArchive').hidden = !posts.length
  picker.options.length = 1
  for (let p of posts) picker.add(new Option(p.title, p.id))
  picker.value = ''
  choosePost()
  showSlide(0)
}
async function loadBlog() {
  let v = ++version
  try {
    let data = await rpc('bs_blog', { p_action: 'list' })
    if (v === version && data.posts) {
      let draft = [titleField.value, bodyField.value]
      syncPosts(data)
      ;[titleField.value, bodyField.value] = draft
      let target = posts.find((p) => p.id === queryParams.get('article'))
      if (target && !dlg.open && !reader.open && !social.open) readPost(target)
    }
  } catch {
    note.textContent = 'Could not load articles. Reload the page to try again.'
  }
}
showSlide(0)
loadBlog()
el('blogPreview').onclick = () => {
  if (editor.reportValidity()) readPost({ title: titleField.value, body: bodyField.value })
}
async function saveBlog(action) {
  if (!key) return
  let v = ++version
  el('blogFields').disabled = true
  note.textContent = 'Saving…'
  try {
    let data = await rpc('bs_blog', {
      p_action: action,
      p_key: key,
      p_id: picker.value || null,
      p_title: titleField.value.trim(),
      p_body: bodyField.value.trim(),
    })
    if (v !== version) return
    if (data.error) {
      note.textContent = data.error
      return
    }
    syncPosts(data)
    note.textContent = action === 'publish' ? 'Published on the homepage.' : 'Article deleted.'
  } catch {
    note.textContent = 'Could not confirm the change. Check the website before retrying.'
  } finally {
    el('blogFields').disabled = false
  }
}
editor.onsubmit = (e) => {
  e.preventDefault()
  if (titleField.value.trim() && bodyField.value.trim()) saveBlog('publish')
  else note.textContent = 'Enter a title and article.'
}
el('blogRemove').onclick = () => {
  if (picker.value && confirm('Delete this article and its comments permanently?')) saveBlog('withdraw')
}
