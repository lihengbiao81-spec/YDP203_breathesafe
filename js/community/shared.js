const air = el('clearAir'),
  nav = el('featureNav'),
  card = el('storyCard'),
  reader = el('storyReader'),
  editor = el('blogForm'),
  titleField = el('blogTitle'),
  bodyField = el('blogText'),
  picker = el('blogPick'),
  note = el('blogNote')
let posts = [],
  slide = 0,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
  cycle,
  version = 0
function put(parent, tag, str) {
  const node = document.createElement(tag)
  node.textContent = str
  parent.append(node)
  return node
}
const community = (act, args = {}) =>
  rpc('bs_community', { act, ...args }).then((r) => {
    if (r.error) throw Error(r.error)
    return r
  })
const social = el('bsSocial'),
  sb = el('socialBody'),
  queryParams = new URLSearchParams(location.search)
const survey = [
  [
    'Did BreatheSafe help you understand how haze affects asthma?',
    'Yes, a lot',
    'A little',
    'Not really',
  ],
  ['Will you check air quality before going outdoors?', 'Yes', 'Maybe', 'No'],
  [
    'Which part helped you most?',
    'Air quality checker',
    'Asthma & haze guide',
    'Interactive dorm room',
    'Quiz',
    'Blog articles',
  ],
]
const memo = new Map()
function uid() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16),
      )
}
function local(k, v) {
  try {
    if (v) localStorage.setItem('bs.' + k, v)
    else return localStorage.getItem('bs.' + k) || memo.get(k)
  } catch {}
  if (v) memo.set(k, v)
  return memo.get(k)
}
function ident(k) {
  return local(k) || local(k, uid())
}
function measure(act, src) {
  if (
    key ||
    dlg.open ||
    local('noStats') === '1' ||
    navigator.webdriver ||
    location.hostname !== 'lihengbiao81-spec.github.io' ||
    queryParams.has('preview') ||
    location.hash === '#admin'
  )
    return
  community(act, { src }).catch(() => {})
}
const refSrc = queryParams.get('via')
if (['wa', 'copy', 'native', 'qr'].includes(refSrc)) measure('referral', refSrc)
function addBtn(node, label, run, alt = true) {
  let b = put(node, 'button', label)
  b.type = 'button'
  if (alt) b.className = 'alt'
  if (/^Share(?: |…|$)/.test(label)) {
    b.dataset.share = ''
    b.setAttribute('aria-label', label.replace(/ ↗$|…$/, ''))
    b.textContent = 'Share'
  }
  b.onclick = run
  return b
}
function block(node, cls = 'bar') {
  let b = put(node, 'div', '')
  b.className = cls
  return b
}
function message(node) {
  let b = put(node, 'p', '')
  b.setAttribute('role', 'status')
  return b
}
function panelTitle(t) {
  sb.textContent = ''
  put(sb, 'h2', t).id = 'socialTitle'
  if (!social.open) social.showModal()
  social.scrollTop = 0
  placeFeedback()
}
el('socialClose').onclick = () => social.close()
let wallRun = 0
social.onclose = () => {
  wallRun++
  sb.textContent = ''
  schedule()
  exposure()
}
const shareNames = {
  home: 'Homepage',
  air: 'Air quality',
  forecast: 'Forecast',
  dash: 'Campus Dash',
  routine: 'Checklist',
  quiz: 'Quiz',
  myths: 'Myth vs Fact',
  poll: 'Community poll',
  help: 'Emergency help',
  about: 'About Us',
  blog: 'Campus blog',
  article: 'Article',
  room: 'My Little Desasiswa',
  wall: 'Community wall',
  guide: 'Asthma & haze guide',
}
