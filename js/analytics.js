;(() => {
  const rpc = async (name, body) => {
    const res = await fetch('https://qsppkxgfuctphowcubmc.supabase.co/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: {
        apikey: 'sb_publishable_3mtX5rIK-WEVmY3OiFkNOg_vudqcu93',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      referrerPolicy: 'no-referrer',
      keepalive: true,
      signal: AbortSignal.timeout?.(12000),
    })
    if (!res.ok) throw Error('Service unavailable. Try again.')
    return res.json()
  }
  const queueKey = 'bs.pending.v2'
  let queue = [],
    tab,
    browser,
    retryTimer,
    failures = 0
  const sending = new Set()
  function excluded() {
    try {
      return localStorage.getItem('bs.noStats') === '1'
    } catch {
      return false
    }
  }
  function saveQueue() {
    try {
      sessionStorage.setItem(queueKey, JSON.stringify(queue))
    } catch {}
  }
  function resetQueue() {
    queue = []
    clearTimeout(retryTimer)
    retryTimer = null
    saveQueue()
  }
  function myDay() {
    return new Date(Date.now() + 28800000).toISOString().slice(0, 10)
  }
  const preview =
    navigator.webdriver ||
    location.hostname !== 'lihengbiao81-spec.github.io' ||
    new URLSearchParams(location.search).has('preview')
  const paused = () =>
    preview || excluded() || location.hash === '#admin' || !!document.querySelector('#staffDesk[open]')
  function flush() {
    if (paused() || navigator.onLine === false) return
    queue = queue.filter((x) => x.day === myDay())
    saveQueue()
    for (const x of queue) {
      if (sending.size >= 4) break
      if (sending.has(x)) continue
      sending.add(x)
      rpc('bs_count_once', x.body)
        .then((ok) => {
          if (ok !== true) throw Error()
          queue = queue.filter((y) => y !== x)
          saveQueue()
          failures = 0
        })
        .catch(() => {
          if (queue.includes(x) && !retryTimer)
            retryTimer = setTimeout(
              () => {
                retryTimer = null
                flush()
              },
              Math.min(60000, 2000 * 2 ** Math.min(failures++, 5)),
            )
        })
        .finally(() => {
          sending.delete(x)
          if (!retryTimer && queue.length) flush()
        })
    }
  }
  window.bsCount = (event, item = 0, val = 0, exposure = null) => {
    if (paused() || !crypto.randomUUID) return
    if (!tab) {
      tab = crypto.randomUUID()
      try {
        tab = sessionStorage.getItem('bs.statsID') || tab
        sessionStorage.setItem('bs.statsID', tab)
        const pending = JSON.parse(sessionStorage.getItem(queueKey) || '[]')
        if (Array.isArray(pending)) queue = pending.filter((x) => x?.body?.p_eid).slice(-200)
      } catch {}
    }
    if (event === 'visit') {
      try {
        browser = localStorage.getItem('bs.reach.v1') || crypto.randomUUID()
        localStorage.setItem('bs.reach.v1', browser)
      } catch {
        browser = null
      }
    }
    const eid = crypto.randomUUID()
    queue.push({
      day: myDay(),
      body: {
        p_eid: eid,
        p_sid: tab,
        p_event: event,
        p_item: item,
        p_val: val,
        p_browser: event === 'visit' ? browser || null : exposure,
      },
    })
    if (queue.length > 200) queue.shift()
    saveQueue()
    if (!retryTimer) flush()
    return eid
  }
  const count = window.bsCount
  window.addEventListener('online', flush)
  window.addEventListener('storage', (e) => {
    if (excluded()) resetQueue()
  })
  window.addEventListener('pageshow', flush)
  window.addEventListener('bs-excluded', resetQueue)
  if (excluded()) resetQueue()
  count('visit')
  let seen = new Set()
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(
      (list) =>
        list.forEach((entry) => {
          const el = entry.target
          if (entry.isIntersecting && !seen.has(el.id) && !document.hidden) {
            seen.add(el.id)
            count(el.id)
          }
        }),
      { rootMargin: '-28% 0px -28% 0px' },
    )
    document.querySelectorAll('main .sheet>section').forEach((el) => observer.observe(el))
  }
  document.addEventListener(
    'click',
    (e) => {
      let a = e.target.closest('a,button')
      if (!a || a.closest('#staffDesk')) return
      let ev = { openBag: 'room', runNow: 'run', refresh: 'refresh' }[a.id]
      if (ev) count(ev)
      if (a.matches('#hero .cta')) count('aircta')
      if (a.hostname === 'www.instagram.com') count('ig')
    },
    true,
  )
})()
