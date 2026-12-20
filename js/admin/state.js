const rpc = async (name, body) => {
  const res = await fetch('https://qsppkxgfuctphowcubmc.supabase.co/rest/v1/rpc/' + name, {
    method: 'POST',
    headers: {
      apikey: 'sb_publishable_3mtX5rIK-WEVmY3OiFkNOg_vudqcu93',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    referrerPolicy: 'no-referrer',
    keepalive: name === 'bs_count',
  })
  if (!res.ok) throw Error('Service unavailable. Try again.')
  return res.json()
}
const el = (id) => document.getElementById(id),
  dlg = el('staffDesk'),
  form = el('staffForm'),
  panel = el('staffPanel'),
  status = el('staffStatus'),
  result = el('staffResult')
const safe = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const total = (a) => a.reduce((s, x) => s + Number(x.n), 0),
  pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + '%' : '—')
let key = '',
  timer,
  seq = 0,
  before = ''
