const trackingButton = el('adminStats')
function renderTracking() {
  trackingButton.hidden = !key
  trackingButton.disabled = !key
  if (!key) {
    trackingButton.textContent = 'Analytics settings'
    return
  }
  try {
    const off = localStorage.getItem('bs.noStats') === '1'
    trackingButton.textContent = off
      ? 'Resume analytics on this browser'
      : 'Exclude this browser from analytics'
  } catch {
    trackingButton.disabled = true
    trackingButton.textContent = 'Browser storage unavailable'
  }
}
window.addEventListener('storage', (e) => {
  if (!trackingButton.disabled && e.key === 'bs.noStats') renderTracking()
})
trackingButton.onclick = async () => {
  const session = key
  if (!session || trackingButton.disabled || !dlg.open || panel.hidden) return
  trackingButton.disabled = true
  try {
    const exclude = localStorage.getItem('bs.noStats') !== '1'
    const verified = await rpc('bs_reach', { p_key: session, p_from: null, p_to: null })
    if (key !== session || !dlg.open || panel.hidden) return
    if (verified?.error) {
      clear()
      status.textContent = 'Sign in again to change analytics settings.'
      return
    }
    if (!Number.isInteger(verified?.identified)) throw Error()
    localStorage.setItem('bs.noStats', exclude ? '1' : '0')
    if (exclude) {
      window.dispatchEvent(new Event('bs-excluded'))
      localStorage.removeItem('bs.reach.v1')
    }
    status.textContent = exclude
      ? 'Analytics paused on this browser, including after sign-out. Votes, feedback and game records are still saved.'
      : 'Analytics resumed on this browser.'
  } catch {
    if (key === session)
      status.textContent = 'Could not verify your session or save the setting. Try again.'
  } finally {
    if (key === session) renderTracking()
  }
}
function clear() {
  seq++
  clearInterval(timer)
  mod.textContent = ''
  el('modWall').open = false
  editor.reset()
  choosePost()
  el('blogEditor').open = false
  if (reader.open) reader.close()
  if (key) rpc('bs_report', { p_action: 'logout', p_key: key }).catch(() => {})
  discardPoster()
  key = ''
  renderTracking()
  el('staffBack').hidden = true
  el('staffExit').textContent = 'Close'
  form.reset()
  panel.hidden = true
  form.hidden = false
  result.textContent = ''
  status.textContent = ''
  form.querySelector('button').disabled = false
}
function open() {
  if (dlg.open) return
  before = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  dlg.showModal()
  el(key ? 'staffBack' : 'staffName').focus()
}
dlg.onclose = () => {
  if (!key) clear()
  document.documentElement.style.overflow = before
  if (location.hash === '#admin') history.replaceState(null, '', location.pathname + location.search)
}
el('staffEntry').onclick = open
el('staffBack').onclick = () => dlg.close()
el('staffExit').onclick = () => {
  if (key) clear()
  dlg.close()
}
async function refresh() {
  const from = el('bsFrom').value,
    to = el('bsTo').value,
    run = ++seq
  if (from && to && from > to) {
    discardPoster()
    status.textContent = 'Check your date range.'
    return
  }
  discardPoster()
  status.textContent = 'Loading totals…'
  result.textContent = ''
  try {
    const data = await rpc('bs_report', { p_key: key, p_from: from || null, p_to: to || null })
    if (run !== seq) return
    if (data.error) {
      clear()
      status.textContent = data.error
      return
    }
    data.reach = await rpc('bs_reach', { p_key: key, p_from: from || null, p_to: to || null }).catch(
      () => null,
    )
    if (run !== seq) return
    data.community = await community('report', { k: key, lo: from || null, hi: to || null })
    if (run !== seq) return
    const extra = await rpc('bs_article_stats', {
      p_action: 'report',
      p_key: key,
      p_from: from || null,
      p_to: to || null,
    })
    if (run !== seq) return
    if (extra.error) {
      clear()
      status.textContent = extra.error
      return
    }
    data.articles = extra.articles
    const dash = await rpc('bs_dash_survey_report', {
      p_key: key,
      p_from: from || null,
      p_to: to || null,
    })
    if (run !== seq) return
    if (dash.error) throw Error(dash.error)
    data.dashSurvey = dash
    const plays = await rpc('bs_dash_play_report', {
      p_key: key,
      p_from: from || null,
      p_to: to || null,
    })
    if (run !== seq) return
    if (plays.error) throw Error(plays.error)
    data.dashPlays = plays
    report(data, from, to)
    status.textContent = 'All three posters use this report. Apply / refresh to update the figures.'
  } catch {
    if (run === seq) status.textContent = 'Could not load report. Refresh to try again.'
  }
}
form.onsubmit = async (e) => {
  e.preventDefault()
  let run = ++seq
  status.textContent = 'Signing in…'
  form.querySelector('button').disabled = true
  try {
    const p = rpc('bs_report', {
      p_action: 'login',
      p_user: el('staffName').value.trim(),
      p_pass: el('staffPass').value,
    })
    el('staffPass').value = ''
    const d = await p
    if (run !== seq) return
    if (!d.key) {
      status.textContent = d.error || 'Unable to sign in.'
      return
    }
    key = d.key
    el('staffBack').hidden = false
    form.hidden = true
    panel.hidden = false
    el('staffExit').textContent = 'Sign out'
    renderTracking()
    renew()
    timer = setInterval(renew, 300000)
    schedule()
    await refresh()
  } catch {
    status.textContent = 'Could not sign in. Check your connection.'
  } finally {
    form.querySelector('button').disabled = false
  }
}
el('bsRefresh').onclick = refresh
el('bsReset').onclick = () => {
  el('bsFrom').value = el('bsTo').value = ''
  refresh()
}
el('staffTab').onclick = (e) => {
  const target = el(e.target.dataset.jump)
  if (!target) return
  const detail = target.closest('details')
  if (detail) detail.open = true
  ;(detail || target).scrollIntoView({ block: 'start' })
}
