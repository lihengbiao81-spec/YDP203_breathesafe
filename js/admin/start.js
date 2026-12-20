async function renew() {
  let k = key
  if (!k) return
  try {
    let r = await rpc('bs_blog', { p_action: 'renew', p_key: k })
    if (k === key && r.error) {
      clear()
      status.textContent = r.error
    }
  } catch {}
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) renew()
})

if (location.hash === '#admin') open()
else if (['wa', 'copy', 'native', 'qr'].includes(refSrc)) {
  const dest = queryParams.get('open')
  if (dest === 'room') el('openBag').click()
  else if (dest === 'blog') el('navBlog').click()
  else if (dest === 'guide') window.dispatchEvent(new Event('bs-share-guide'))
  else if (dest === 'wall' || (!dest && location.hash === '#about')) wall()
}
window.addEventListener('hashchange', () => {
  if (location.hash === '#admin') open()
})
window.addEventListener('pagehide', () => {
  if (key || dlg.open) clear()
  if (dlg.open) dlg.close()
})
