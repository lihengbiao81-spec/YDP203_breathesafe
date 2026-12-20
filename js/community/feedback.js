const exitBox = el('exitDialog'),
  quick = el('quickFeedback')
let autoTimer,
  waiting = false
function feedback() {
  clearTimeout(autoTimer)
  waiting = false
  local('feedbackSeen', '1')
  if (exitBox.open) return
  const social = exitBox,
    sb = el('exitBody')
  if (!sb.childElementCount) put(sb, 'h2', 'Before you go').id = 'exitHeading'
  social.showModal()
  social.scrollTop = 0
  if (sb.childElementCount > 1) return
  if (local('exitDone')) {
    put(sb, 'p', 'Thanks for sharing your feedback.')
    return
  }
  put(sb, 'p', 'Three quick questions. Your answers are anonymous.')
  let f = put(sb, 'form', '')
  survey.forEach(([q, ...opts], i) => {
    let set = put(f, 'fieldset', '')
    let question = put(set, 'b', q)
    question.id = 'feedbackQ' + i
    set.setAttribute('aria-labelledby', question.id)
    opts.forEach((opt, j) => {
      let line = put(set, 'label', '')
      let r = document.createElement('input')
      r.type = 'radio'
      r.name = 'q' + i
      r.required = true
      r.value = j
      line.append(r, document.createTextNode(opt))
    })
  })
  let btn = put(f, 'button', 'Send feedback'),
    out = message(f)
  f.onsubmit = async (e) => {
    e.preventDefault()
    btn.disabled = true
    try {
      let data = new FormData(f)
      await community('feedback', {
        who: ident('exitID'),
        answers: survey.map((_, i) => Number(data.get('q' + i))),
      })
      local('exitDone', '1')
      f.textContent = ''
      put(f, 'b', 'Thanks for helping us improve BreatheSafe.')
      social.scrollTop = 0
    } catch {
      btn.disabled = false
      out.textContent = 'Could not send. Please try again.'
    }
  }
}
el('exitSurvey').onclick = quick.onclick = feedback
el('exitClose').onclick = () => exitBox.close()
exitBox.onclose = () => {
  schedule()
  exposure()
}
const dialogStack = []
function inHelp() {
  const help = el('help')?.getBoundingClientRect()
  return (
    location.hash === '#help' ||
    (help && help.top < innerHeight * 0.5 && help.bottom > innerHeight * 0.5) ||
    !!document.querySelector('#fieldGuide[open] #leaf .urgentDial')
  )
}
function placeFeedback() {
  const host = dialogStack.filter((x) => x.open && x !== exitBox && x !== dlg).pop() || document.body
  if (quick.parentNode !== host) host.appendChild(quick)
  if (
    waiting &&
    !exitBox.open &&
    !document.hidden &&
    !dlg.open &&
    !key &&
    !local('feedbackSeen') &&
    !local('exitDone') &&
    !inHelp()
  )
    feedback()
}
const dialogWatcher = new MutationObserver((changes) => {
  for (let { target } of changes) {
    const at = dialogStack.indexOf(target)
    if (at !== -1) dialogStack.splice(at, 1)
    if (target.open) dialogStack.push(target)
  }
  placeFeedback()
})
document
  .querySelectorAll('dialog')
  .forEach((x) => dialogWatcher.observe(x, { attributeFilter: ['open'] }))
document.addEventListener('visibilitychange', placeFeedback)
window.addEventListener('hashchange', placeFeedback)
window.addEventListener(
  'scroll',
  () => {
    if (waiting) placeFeedback()
  },
  { passive: true },
)
if (el('leaf'))
  new MutationObserver(() => {
    if (waiting) placeFeedback()
  }).observe(el('leaf'), { childList: true })
if (
  !local('feedbackSeen') &&
  !local('exitDone') &&
  location.hash !== '#admin' &&
  !queryParams.has('preview')
) {
  autoTimer = setTimeout(
    () => {
      waiting = true
      placeFeedback()
    },
    Math.max(0, 30000 - performance.now()),
  )
}
