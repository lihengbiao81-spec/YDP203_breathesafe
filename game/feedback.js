function runFeedback(reason = 'finish') {
  const messages = {
    smoke: [
      'Smoke is not a game obstacle in real life.',
      'During haze, check the official air-quality reading and reduce outdoor exposure when air quality is unhealthy. Follow your personal asthma action plan.',
    ],
    jump: [
      'A barrier is only a game obstacle.',
      'For a real campus journey, check air quality before leaving and choose a safer indoor option when conditions are poor.',
    ],
    slide: [
      'You avoided obstacles in the game, but haze needs a different response.',
      'If air quality is poor, reduce strenuous outdoor activity and follow your asthma action plan.',
    ],
    finish: [
      'You finished the run. Now take that habit into real life.',
      'Before heading to class, check the air quality, plan your route and keep your prescribed reliever accessible.',
    ],
  }
  const [heading, advice] = messages[reason] || messages.finish
  const wrap = document.createElement('div')
  wrap.className = 'runLearning'
  wrap.style.cssText =
    'margin:16px 0;padding:16px;border:1px solid #8dcfc6;border-radius:18px;background:#e9f8f4;color:#103e50;text-align:left;max-width:460px;width:100%'
  const tag = document.createElement('strong')
  tag.textContent = 'YOUR HAZE SAFETY TAKEAWAY'
  const title = document.createElement('p')
  title.style.cssText = 'font-weight:800;margin:9px 0 6px'
  title.textContent = heading
  const detail = document.createElement('p')
  detail.style.cssText = 'font-size:14px;line-height:1.55;margin:0 0 12px'
  detail.textContent = advice
  const open = document.createElement('button')
  open.textContent = 'Optional · Share your feedback ↗'
  open.style.cssText = 'width:100%;background:#08787a;color:white'
  open.onclick = () => feedbackPopup(reason)
  wrap.append(tag, title, detail, open)
  panel.append(wrap)
  // Invite feedback only once per browser session, not after every collision.
  // The optional button above remains available after later runs.
  let invited = false
  try {
    invited = sessionStorage.getItem('bsDashFeedbackInvited') === '1'
  } catch {}
  if (!invited) {
    try {
      sessionStorage.setItem('bsDashFeedbackInvited', '1')
    } catch {}
    feedbackPopup(reason)
  }
}
function feedbackPopup(reason) {
  const existing = document.getElementById('dashFeedbackPopup')
  if (existing) existing.remove()
  const modal = document.createElement('dialog')
  modal.id = 'dashFeedbackPopup'
  modal.setAttribute('aria-labelledby', 'dashFeedbackHeading')
  modal.style.cssText =
    'border:0;border-radius:26px;padding:0;width:min(92vw,520px);max-height:85dvh;overflow:auto;background:#f6fffc;color:#103e50;box-shadow:0 22px 70px #001f2f66;font-family:inherit'
  const top = document.createElement('div')
  top.style.cssText =
    'position:sticky;top:0;z-index:1;background:#f6fffc;padding:18px 20px 12px;display:flex;justify-content:space-between;align-items:center;gap:12px'
  const label = document.createElement('strong')
  label.id = 'dashFeedbackHeading'
  label.textContent = 'EXIT FEEDBACK'
  label.style.cssText = 'letter-spacing:.16em;color:#087779;font-size:14px'
  const close = document.createElement('button')
  close.type = 'button'
  close.textContent = 'Close'
  close.style.cssText = 'border-radius:30px;background:#e4f6f2;color:#103e50;padding:12px 20px'
  close.onclick = () => modal.close()
  top.append(label, close)
  const body = document.createElement('div')
  body.style.cssText = 'padding:0 20px 22px'
  const heading = document.createElement('h2')
  heading.textContent = 'Before you go'
  heading.style.cssText = 'margin:5px 0 6px;font-size:26px'
  const intro = document.createElement('p')
  intro.textContent = 'Three quick questions about Campus Dash. Your answers are anonymous.'
  intro.style.cssText = 'margin:0 0 16px;font-size:14px;line-height:1.5'
  const form = document.createElement('form')
  const questions = [
    [
      'Did Campus Dash help you understand how haze affects asthma?',
      ['Yes, a lot', 'A little', 'Not really'],
    ],
    ['Will you check air quality before going outdoors?', ['Yes', 'Maybe', 'No']],
    [
      'Which part of Campus Dash helped you most?',
      [
        'Avoiding smoke clouds',
        'Indoor route reminder',
        'Post-run safety tips',
        'Learning through gameplay',
      ],
    ],
  ]
  questions.forEach(([title, options], i) => {
    const field = document.createElement('fieldset')
    field.style.cssText =
      'border:0;background:white;border-radius:18px;padding:17px 16px;margin:0 0 13px;min-width:0'
    const legend = document.createElement('legend')
    legend.textContent = title
    legend.style.cssText = 'font-weight:800;font-size:17px;padding:0 0 9px;line-height:1.35'
    field.append(legend)
    options.forEach((option, j) => {
      const line = document.createElement('label')
      line.style.cssText =
        'display:flex;align-items:center;gap:12px;padding:12px 4px;border-bottom:1px solid #dcebe7;cursor:pointer;font-size:16px;min-height:48px'
      const input = document.createElement('input')
      input.type = 'radio'
      input.name = 'q' + i
      input.value = String(j)
      input.required = true
      input.style.cssText = 'width:21px;height:21px;accent-color:#087779;flex:none'
      line.append(input, document.createTextNode(option))
      field.append(line)
    })
    form.append(field)
  })
  const send = document.createElement('button')
  send.type = 'submit'
  send.textContent = 'Send feedback'
  send.style.cssText =
    'background:#087779;color:white;border-radius:32px;padding:14px 24px;font-weight:800;margin-top:5px;min-height:48px'
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  status.style.cssText = 'font-size:14px;margin:10px 0 0;line-height:1.4'
  form.append(send, status)
  form.onsubmit = async (e) => {
    e.preventDefault()
    send.disabled = true
    status.textContent = 'Sending feedback…'
    const answers = questions.map((_, i) => Number(new FormData(form).get('q' + i)))
    try {
      const id = await session
      if (!id) throw Error('No game session')
      const response = await fetch(
        'https://qsppkxgfuctphowcubmc.supabase.co/rest/v1/rpc/bs_dash_survey',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: key },
          body: JSON.stringify({ p_id: id, p_answers: answers }),
          signal: AbortSignal.timeout(12000),
        },
      )
      if (!response.ok) throw Error('Submission failed')
      form.replaceChildren()
      const thanks = document.createElement('p')
      thanks.textContent = 'Thanks for helping us improve Campus Dash! Your feedback has been submitted.'
      thanks.style.cssText = 'font-weight:700;line-height:1.5'
      form.append(thanks)
      modal.scrollTop = 0
    } catch {
      send.disabled = false
      status.textContent = 'Could not send feedback. Please try again.'
    }
  }
  body.append(heading, intro, form)
  modal.append(top, body)
  document.body.append(modal)
  modal.addEventListener('close', () => modal.remove(), { once: true })
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close()
  })
  modal.showModal()
}

function crash(o) {
  endAt = clock
  let hint = {
    jump: 'Jump over the low barrier.',
    slide: 'Duck under the high bar.',
    smoke: 'Switch lanes to avoid the cloud.',
  }[o.kind]
  brush(420, 0.32, 0.18)
  note(156, 0.38, 56, 0.065)
  navigator.vibrate?.(65)
  const reward = runnerRewardLine()
  if (endless) {
    const meters = Math.floor(d),
      won = meters > record
    record = Math.max(record, meters)
    try {
      localStorage.setItem('bsDashEndlessMeters', record)
    } catch {}
    ui(
      'lost',
      '<div class=tag>∞ ENDLESS · ' +
        (won ? 'NEW DISTANCE' : 'RUN OVER') +
        '</div><h2>' +
        score().toLocaleString() +
        ' pts</h2><p>' +
        meters +
        ' m · Best distance ' +
        record +
        ' m</p><p>Score ×' +
        scoreMultiplier() +
        ' · ' +
        items +
        ' items · ' +
        clear +
        ' hazards cleared</p><small>' +
        hint +
        '</small>',
    )
    panel.insertAdjacentHTML('beforeend', reward)
    runFeedback(o.kind)
    btn('Run again →', start, true)
    btn('Score card ↗', share)
    btn('Main menu', menu)
    return
  }
  ui(
    'lost',
    '<div class=tag>' +
      trackName +
      ' · ' +
      Math.floor(d) +
      ' / 570 M</div><h2>' +
      score().toLocaleString() +
      ' pts</h2><p>' +
      hint +
      '</p><p>Score ×' +
      scoreMultiplier() +
      ' · ' +
      items +
      ' items · ' +
      clear +
      ' hazards cleared</p><small>Finish the course to post a score.</small>',
  )
  panel.insertAdjacentHTML('beforeend', reward)
  runFeedback(o.kind)
  btn('Run again →', start, true)
  btn('Main menu', menu)
}
const pack = group(body, 0, 0, 0)
// Keep all old and new backpack variants on one animated mount.
for (const node of [classicBag, ...bagShapes]) {
  pack.add(node)
  node.position.set(0, 0, 0)
}
const waist = group(body, 0, 0.8),
  headJoint = group(waist, 0, 0.68)
// Soft, playful console-game expression: small oval eyes and a gentle smile.
// All features are shallow and follow the curved head, never floating spheres.
const face = group(headJoint, 0, 0.28, 0)
const faceSkin = 0xb97957
const eyeDetails = []
for (const side of [-1, 1]) {
  const x = side * 0.125,
    z = -0.315 * Math.sqrt(1 - (x / 0.315) ** 2)
  const eye = shape(face, 0x28252a, x, 0.025, z - 0.005, 0.052, 0.087, 0.012, ball)
  const glint = shape(face, 0xffffff, x - 0.012, 0.057, z - 0.013, 0.014, 0.018, 0.006, ball)
  const brow = shape(face, 0x302839, x, 0.135, z + 0.015, 0.105, 0.024, 0.014, soft, side * -0.06)
  const blush = shape(face, 0xc98a77, side * 0.22, -0.11, -0.221, 0.072, 0.029, 0.008, ball)
  eyeDetails.push(eye, glint, brow, blush)
}
// A small nose and a shallow curved smile instead of detached facial beads.
shape(face, 0xa66a53, 0, -0.075, -0.315, 0.036, 0.031, 0.012, ball)
const smileCurve = new T.CatmullRomCurve3([
  new T.Vector3(-0.082, -0.168, -0.271),
  new T.Vector3(-0.04, -0.184, -0.292),
  new T.Vector3(0, -0.19, -0.298),
  new T.Vector3(0.04, -0.184, -0.292),
  new T.Vector3(0.082, -0.168, -0.271),
])
const smile = new T.Mesh(
  new T.TubeGeometry(smileCurve, 16, 0.009, 5, false),
  new T.MeshStandardMaterial({ color: 0x704441, roughness: 1 }),
)
face.add(smile)
const hairFringe = shape(headJoint, hair, 0, 0.52, -0.28, 0.46, 0.16, 0.18, ball)
const hairSideA = shape(headJoint, hair, -0.31, 0.34, -0.12, 0.13, 0.42, 0.18, ball)
const hairSideB = shape(headJoint, hair, 0.31, 0.34, -0.12, 0.13, 0.42, 0.18, ball)
hairFringe.visible = hairSideA.visible = hairSideB.visible = !!avatar

// Backpack mount follows the torso during ducking, jumping and leaning.
waist.add(pack)
pack.position.set(0, -0.8, 0)
for (let node of [...body.children]) {
  if (node === waist || node === pack || limbs.some((l) => l.leg === node)) continue
  const head = node.position.y > 1.5
  node.position.y -= head ? 1.48 : 0.8
  ;(head ? headJoint : waist).add(node)
}
for (let l of limbs) {
  l.elbow = group(l.arm, 0, -0.32)
  const fore = l.arm.children.find((o) => o.position.y < -0.36 && o.position.z < 0)
  l.elbow.add(fore)
  fore.position.y = 0.0
  fore.position.z = -0.145
  l.ankle = group(l.knee, 0, -0.36)
  for (let foot of l.knee.children.filter((o) => o !== l.ankle)) {
    l.ankle.add(foot)
    foot.position.y += 0.36
  }
}
const smooth = (x) => {
  x = Math.max(0, Math.min(1, x))
  return x * x * (3 - 2 * x)
}
