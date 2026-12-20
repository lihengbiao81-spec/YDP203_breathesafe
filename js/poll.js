const pick = $('pick'),
  links = [
    'Air quality',
    'Asthma triggers',
    'Reliever inhaler',
    'Outdoor plans',
    'Warning signs',
    'Action plan',
    'Daily challenges',
    'Learning needs',
  ]
const pollDone = new Set(),
  pollOrder = links.map((_, i) => i)
for (let n = 7; n > 0; n--) {
  let j = Math.floor(Math.random() * (n + 1))
  ;[pollOrder[n], pollOrder[j]] = [pollOrder[j], pollOrder[n]]
}
function markPoll(i, done) {
  if (done) pollDone.add(i)
  else pollDone.delete(i)
  pick.options[i].textContent = (done ? '✓ ' : '') + links[i]
  try {
    if (done) localStorage.setItem('bs-answered-v2-' + i, '1')
    else localStorage.removeItem('bs-answered-v2-' + i)
  } catch {}
}
links.forEach((t, i) => {
  pick.add(new Option(t, i))
  try {
    if (localStorage.getItem('bs-answered-v2-' + i)) markPoll(i, true)
  } catch {}
})
pick.selectedIndex = pollOrder.find((i) => !pollDone.has(i)) ?? pollOrder[0]
let version = 0,
  voting = false,
  view = null,
  visible = false
function ballotKey(i) {
  let k = 'bs-poll-v2-' + i,
    t = localStorage.getItem(k)
  if (!t) {
    t =
      crypto.randomUUID?.() ||
      '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16),
      )
    localStorage.setItem(k, t)
    if (localStorage.getItem(k) !== t) throw Error('Storage unavailable')
  }
  return t
}
function paint() {
  let item = bank[20 + pick.selectedIndex],
    box = $('choices'),
    done = !!view?.mine
  $('pProgress').textContent =
    pollDone.size === 8 ? 'All 8 answered · Review the results' : pollDone.size + ' of 8 answered'
  $('pQuestion').textContent = item[0]
  box.textContent = ''
  let sum = view?.counts.reduce((a, b) => a + b, 0) || 0
  $('total').textContent = done
    ? (pollStale ? 'Last known results' : 'Live results') + ' · Total votes: ' + sum
    : ''
  item[1].forEach((name, j) => {
    let count = view?.counts[j] || 0,
      pct = sum ? (count * 100) / sum : 0,
      mine = view?.mine === j + 1
    let b = action(box, '', () => syncPoll(j + 1), mine ? 'mine' : '')
    b.innerHTML =
      '<b>' +
      name +
      (mine ? ' ✓' : '') +
      '</b>' +
      (done ? '<span>' + count + ' · ' + Number(pct.toFixed(1)) + '%</span>' : '')
    b.style.setProperty('--bar', pct + '%')
    b.disabled = done || voting || !view
  })
  $('pExplain').innerHTML = done ? '<b>Did you know?</b>' + explain(item) : ''
  $('nextPoll').textContent =
    pollDone.size === 8 ? 'Next result →' : done ? 'Next poll →' : 'Skip · Not applicable →'
}
let pollBusy = false,
  pollStale = false,
  pollRetry = 0,
  pollFailures = 0,
  viewToken = null
const pendingVotes = new Map()
async function pollRequest(i, token, choice) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    let res = await fetch('https://qsppkxgfuctphowcubmc.supabase.co/rest/v1/rpc/breathesafe_poll_v2', {
      method: 'POST',
      headers: {
        apikey: 'sb_publishable_3mtX5rIK-WEVmY3OiFkNOg_vudqcu93',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_question: i + 1, p_token: token, p_choice: choice }),
      signal: controller.signal,
    })
    if (!res.ok) throw Error()
    const result = await res.json()
    if (
      !Array.isArray(result?.counts) ||
      result.counts.length !== 4 ||
      !result.counts.every((n) => Number.isSafeInteger(n) && n >= 0) ||
      ![null, 0, 1, 2, 3, 4].includes(result.mine) ||
      (choice && !result.mine)
    )
      throw Error()
    return result
  } finally {
    clearTimeout(timer)
  }
}
function resumePoll() {
  if (visible && !document.hidden && !pollBusy) syncPoll()
}
async function syncPoll(choice = null) {
  if (voting || (choice && (!view || view.mine))) return
  clearTimeout(pollRetry)
  const id = ++version,
    i = pick.selectedIndex,
    msg = $('message')
  pollBusy = true
  try {
    let token
    try {
      token = ballotKey(i)
    } catch {
      view = null
      msg.textContent = 'Enable browser storage to keep your voting ID, then try again. '
      action(msg, 'Retry', () => syncPoll(), 'alt')
      return
    }
    if (token !== viewToken) {
      view = null
      viewToken = token
      choice = null
    }
    if (choice) {
      voting = true
      pendingVotes.set(i, { token, choice })
      pick.disabled = $('nextPoll').disabled = true
      msg.textContent = 'Saving your vote…'
      paint()
    }
    let result
    try {
      result = await pollRequest(i, token, choice)
    } catch (error) {
      if (!choice) throw error
      // The server may have committed the vote before the response was lost.
      // Reconcile using the same ballot ID. Never replay the write automatically.
      msg.textContent = 'Checking whether your vote was saved…'
      result = await pollRequest(i, token, null)
    }
    if (id !== version) return
    const pending = pendingVotes.get(i)
    if (pending?.token === token && pending.choice === result.mine && !pollDone.has(i))
      window.bsCount('vote')
    pendingVotes.delete(i)
    view = result
    pollFailures = 0
    pollStale = false
    markPoll(i, !!view.mine)
    msg.textContent = view.mine
      ? '✓ Your choice'
      : pending
        ? 'No vote confirmed. Select an answer to try again.'
        : 'Choose one answer to see results, or skip this question.'
  } catch {
    if (id !== version) return
    pollStale = true
    if (pendingVotes.has(i)) view = null
    msg.textContent = pendingVotes.has(i)
      ? 'Vote not confirmed. We’ll check again. '
      : view?.mine
        ? 'Showing previous results. Reconnecting… '
        : 'Unable to load. Reconnecting… '
    action(msg, 'Retry', () => syncPoll(), 'alt')
    pollRetry = setTimeout(resumePoll, Math.min(60000, 2000 * 2 ** Math.min(pollFailures++, 5)))
  } finally {
    if (id === version) {
      voting = pollBusy = false
      pick.disabled = $('nextPoll').disabled = false
      paint()
    }
  }
}
window.addEventListener('online', resumePoll)
document.addEventListener('visibilitychange', resumePoll)
window.addEventListener('storage', (e) => {
  if (e.key === null || e.key === 'bs-poll-v2-' + pick.selectedIndex) resumePoll()
})
function choosePoll() {
  pollFailures = 0
  view = null
  $('message').textContent = 'Loading poll…'
  paint()
  syncPoll()
}
pick.onchange = choosePoll
$('nextPoll').onclick = () => {
  if (view && !view.mine) window.bsCount('skip')
  let n = pollOrder.indexOf(pick.selectedIndex),
    seq = pollOrder.slice(n + 1).concat(pollOrder.slice(0, n))
  pick.selectedIndex = seq.find((i) => !pollDone.has(i)) ?? seq[0]
  choosePoll()
  $('pProgress').scrollIntoView({ block: 'nearest' })
}
new IntersectionObserver(
  ([entry]) => {
    visible = entry.isIntersecting
    resumePoll()
  },
  { rootMargin: '150px' },
).observe($('poll'))
setInterval(() => {
  if (view?.mine && !pollStale) resumePoll()
}, 20000)
paint()
