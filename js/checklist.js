;(() => {
  const card = document.getElementById('controlCard'),
    modes = document.querySelectorAll('#checkModes button')
  const questions = [
    'Did you have daytime asthma symptoms more than twice a week?',
    'Did asthma wake you up at night, even once?',
    'Did you use your SABA reliever for symptoms more than twice a week?',
    'Did asthma limit any activity, such as walking to class or playing sports?',
  ]
  let step = 0,
    answers = [],
    device = ''
  modes.forEach(
    (b, i) =>
      (b.onclick = () => {
        modes.forEach((x, k) => {
          x.setAttribute('aria-pressed', String(i === k))
          document.getElementById(x.getAttribute('aria-controls')).hidden = i !== k
        })
        if (i && !card.children.length) render(false)
      }),
  )
  function render(focus = true) {
    const n = step === 3 ? 2 : Math.min(step, 3),
      type = step === 2,
      done = step === 5
    let title = questions[n],
      note = '',
      options = ['Yes', 'No']
    if (type) {
      title = 'Which inhaler do you use for quick relief?'
      note =
        'Check the medicine name on the label. If you use both or are unsure, choose the last option.'
      options = [
        'SABA (e.g. salbutamol)',
        'ICS-formoterol (e.g. budesonide-formoterol)',
        'Other, none or not sure',
      ]
    } else if (step === 3) note = 'Do not count doses taken before exercise to prevent symptoms.'
    if (done) {
      const count = answers.filter(Boolean).length,
        scored = device === 'saba'
      const tips = [
        'Track daytime symptoms. Note when they start and what you were doing, such as walking to class during haze.',
        'Even one night waking matters. Record how many nights asthma woke you and what helped you breathe more easily.',
        'Using a SABA for symptoms more than twice a week can signal poor control. Bring your inhalers and ask for a technique check.',
        'If asthma limits your activities, note what made you slow down or stop. Ask how to return to those activities safely.',
      ]
      title = scored
        ? count === 0
          ? 'Well controlled'
          : count < 3
            ? 'Partly controlled'
            : 'Uncontrolled'
        : !count
          ? 'No concerns on the three symptom questions'
          : count > 1
            ? 'Several signs need attention'
            : answers[1]
              ? 'Asthma is interrupting your sleep'
              : answers[3]
                ? 'Asthma is limiting daily life'
                : 'Daytime symptoms are frequent'
      note = count
        ? count >= 3
          ? 'Arrange a prompt asthma review at your campus clinic or with your doctor.'
          : 'Book an asthma review at your campus clinic or with your doctor.'
        : 'You reported no night waking or activity limits, and daytime symptoms at most twice a week. Keep following your prescribed asthma plan.'
      const detail = tips
        .filter((_, i) => answers[i])
        .map((t) => '<li>' + t + '</li>')
        .join('')
      if (detail) note += '<ul class="reviewTips">' + detail + '</ul>'
      if (device === 'other')
        note +=
          ' <b>Check your reliever.</b> Show a pharmacist your inhaler or a photo of its label. Ask which medicine to use if symptoms start. If you have no reliever, contact your clinic to make a plan.'
      if (device === 'ics')
        note +=
          ' <b>ICS-formoterol:</b> Track extra doses for symptoms separately from scheduled doses. If you need more than usual, contact your clinician.'
      if (!scored)
        note +=
          '<small>This review covers three symptom questions only. The reliever frequency question applies only to SABA.</small>'
      if (count)
        note +=
          '<small>If symptoms are getting worse now, follow your action plan and seek urgent medical help.</small>'
      options = ['Start again']
    }
    card.innerHTML =
      '<article><div class=tag>' +
      (done ? 'PAST FOUR WEEKS' : '0' + (n + 1) + ' / 04' + (type ? ' · RELIEVER TYPE' : '')) +
      '</div><div class=steps aria-hidden=true>' +
      [0, 1, 2, 3].map((i) => '<i class="' + (i <= n ? 'done' : '') + '"></i>').join('') +
      '</div><h3 tabindex="-1">' +
      title +
      '</h3>' +
      (note ? '<div class=reviewText>' + note + '</div>' : '') +
      '<div class="answers' +
      (type || done ? ' devices' : '') +
      '">' +
      options.map((t) => '<button>' + t + '</button>').join('') +
      '</div>' +
      (step ? '<button class=back>← Back</button>' : '') +
      '</article>'
    card.querySelectorAll('.answers button').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (done) {
            answers = []
            device = ''
            step = 0
          } else if (type) {
            device = ['saba', 'ics', 'other'][i]
            answers[2] = null
            step = i === 0 ? 3 : 4
          } else {
            answers[n] = i === 0
            step++
          }
          render()
        }),
    )
    if (step)
      card.querySelector('.back').onclick = () => {
        step = step === 4 && device !== 'saba' ? 2 : step - 1
        render()
      }
    if (focus) card.querySelector('h3').focus({ preventScroll: true })
  }
})()
