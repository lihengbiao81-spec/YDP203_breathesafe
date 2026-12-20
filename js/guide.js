;(() => {
  const get = (id) => document.getElementById(id),
    book = get('fieldGuide'),
    leaf = get('leaf'),
    data = [
      [
        'Emergency help',
        'My friend can barely speak',
        'A pp. xiii–xiv, 36   /   B p. 5   /   C, G',
        [
          [
            'Call 999 now in Malaysia',
            'Call if your friend struggles to breathe, can only say a few words, has blue or grey lips, seems confused or sleepy, or is getting worse. You do not need to see every sign.',
          ],
          [
            'What if the inhaler does not help?',
            'Call 999 if the attack does not improve after the emergency steps in their plan, or if they have an attack and no reliever. For severe signs, call immediately.',
          ],
          [
            'While help is coming',
            'Help them sit upright. Stay with them. Help them use their own reliever as their asthma plan says. Follow the emergency operator’s instructions.',
          ],
          [
            'What to say on the phone',
            '“My friend is having an asthma attack. We are at [campus, hostel, block and room]. Please send an ambulance.” Ask someone to meet it outside.',
          ],
        ],
      ],
      [
        'First steps',
        'What happens in my lungs?',
        'A pp. 3–5   /   B pp. 2–4',
        [
          [
            'Airways are small tubes',
            'Air moves through these tubes when you breathe. With asthma, the tubes can be sensitive even on days when you feel well.',
          ],
          [
            'Three things can narrow a tube',
            'The inside wall swells. Muscles around the tube squeeze it. Sticky fluid called mucus can take up more space. This makes it harder for air to move, especially when you breathe out.',
          ],
          [
            'What is an asthma attack?',
            'Your breathing symptoms get worse. This may happen suddenly or build up over several days. Another word for an attack is a flare-up.',
          ],
          [
            'Can I still have asthma on a good day?',
            'Yes. Symptoms can come and go. Keep taking your medicine as prescribed, even when you feel well.',
          ],
        ],
      ],
      [
        'First steps',
        'How do I recognise symptoms?',
        'A pp. 4–7, 36   /   B pp. 4–6',
        [
          [
            'What does a wheeze sound like?',
            'A wheeze is a whistling sound, often when you breathe out. You can have asthma symptoms without hearing a whistle.',
          ],
          [
            'What might I feel?',
            'Your chest may feel tight, as if something is squeezing it. You may feel short of breath or cough at night. Daily tasks may take more effort.',
          ],
          [
            'How do I know it is asthma?',
            'Other conditions can cause similar symptoms. A clinician will ask when they happen and may test how much air you can blow out and how fast.',
          ],
          [
            'A change worth noticing',
            'You usually walk to class without stopping. Now you stop twice to catch your breath. If this is new, get medical advice. For severe trouble breathing, see page 2.',
          ],
        ],
      ],
      [
        'Haze',
        'Why am I coughing later?',
        'A pp. 5, 34, 36   /   B pp. 8–9   /   C',
        [
          [
            'What is haze?',
            'Haze can contain tiny particles from smoke and other pollution. You can breathe them deep into your lungs. They can irritate sensitive airways.',
          ],
          [
            'What is a trigger?',
            'A trigger is something that starts symptoms or makes them worse. Haze is one example. A cold, smoke or a strong smell can also be a trigger.',
          ],
          [
            'Can symptoms start hours later?',
            'Yes. You might feel fine on the way to a morning lecture and start coughing in the afternoon. The timing is a clue. It cannot prove that haze caused the cough.',
          ],
          [
            'Try this simple note',
            '“8 am, walked outside in haze. 2 pm, cough started. I followed my plan.” Add what happened next. Share this pattern at your asthma review.',
          ],
        ],
      ],
      [
        'Haze',
        'What does the API mean?',
        'C, D, F   /   Malaysia’s API scale',
        [
          [
            'Check your nearest station',
            'API means Air Pollutant Index. In Malay, look for IPU. Open Malaysia’s APIMS website. Check the station name, date and time before you leave.',
          ],
          [
            '0–50 good  /  51–100 moderate',
            'A lower number usually means cleaner air. Your symptoms still matter. If you feel unwell, follow your plan even when the reading is low.',
          ],
          [
            '101–200 unhealthy',
            'Move outdoor plans inside. Malaysia’s Ministry of Health advises people with asthma to avoid going out during haze until the API falls below 100.',
          ],
          [
            '201–300 very unhealthy  /  Over 300 hazardous',
            'Stay in cleaner indoor air and follow local health advice. Get medical help if you need it, whatever the API says.',
          ],
          [
            'Check the label on your app',
            'Some apps show the US AQI. Use the scale that goes with that reading. The numbers on this page are for Malaysia’s API.',
          ],
        ],
      ],
      [
        'Campus life',
        'I have class during haze',
        'A pp. 13–17, 34   /   C, D',
        [
          [
            'Before you leave',
            'Check the air. Keep your prescribed reliever where you can reach it quickly. Take your regular medicine as prescribed. Keep a copy of your asthma plan on your phone.',
          ],
          [
            'If the air is unhealthy',
            'Ask your lecturer about joining online or getting notes. If a trip is essential, reduce time outdoors. Wait inside for the campus bus when possible.',
          ],
          [
            'If symptoms start on the way',
            'Stop walking. Move away from smoke if you can do so safely. Follow your asthma plan. Tell a friend where you are. For danger signs, call 999.',
          ],
          [
            'A message you can send',
            '“The haze is affecting my asthma today. Can I join online or get the lecture notes? I need to limit my time outside.”',
          ],
        ],
      ],
      [
        'Haze',
        'Will a mask protect me?',
        'C, D, E',
        [
          [
            'What can an N95 do?',
            'An N95 is a mask that filters small particles. It needs to fit closely around your nose and mouth. Air can enter through gaps.',
          ],
          [
            'What can it miss?',
            'An N95 does not remove all gases in polluted air. A loose cloth or surgical mask does not give the same reliable protection against fine particles.',
          ],
          [
            'What if it feels hard to breathe?',
            'An N95 can make breathing harder. Ask your clinician if it suits you. If it causes discomfort, move to cleaner air, take it off and seek medical advice. Severe breathing trouble needs emergency help.',
          ],
          [
            'Can I wear one to play football in haze?',
            'Postpone the match or choose a cleaner indoor space. A mask does not make hard exercise safe in unhealthy air.',
          ],
        ],
      ],
      [
        'Campus life',
        'What can I change in my room?',
        'A pp. 5, 31–35   /   B pp. 8–9   /   C',
        [
          [
            'At the window',
            'When smoke is coming in, close the windows if you can stay cool. If the room gets too hot or smoky, move to a cleaner, cooler place. Let fresh air in when outdoor air improves.',
          ],
          [
            'At the bed',
            'Dust mites are tiny creatures that live in bedding. They affect some people with asthma. Wash bedding regularly. Report leaks or damp patches where mould can grow.',
          ],
          [
            'At the desk',
            'Smoke, perfume and cleaning sprays can cause symptoms. If you notice a pattern, ask your roommate to avoid that spray or use a product without added scent.',
          ],
          [
            'Does the fan clean the air?',
            'A ceiling fan moves air around. It cannot filter smoke. A room may feel cooler while the air still contains particles.',
          ],
        ],
      ],
      [
        'Campus life',
        'Can I still play sports?',
        'A pp. 32–35, 53–54   /   B p. 8',
        [
          [
            'On a clear day',
            'Regular activity can be good for you. If you feel well and your asthma is under control, warm up before you begin. Keep your prescribed reliever close.',
          ],
          [
            'Before exercise',
            'Ask your clinician if you need medicine before sport. The answer depends on your treatment plan. Tell a teammate how to help if you have symptoms.',
          ],
          [
            'During a game',
            'Stop if you develop chest tightness, wheezing or unusual breathlessness. Follow your plan. If this keeps happening, book a review.',
          ],
          [
            'Your friends invite you to play. API 156.',
            'This is in Malaysia’s unhealthy range. Choose an indoor activity in cleaner air or move the game to another day, even if you feel fine.',
          ],
        ],
      ],
      [
        'Treatment',
        'Which inhaler does what?',
        'A pp. 15–18, 23–30   /   B pp. 10–11',
        [
          [
            'Reliever',
            'This medicine helps when symptoms start. Ask which inhaler to reach for, how to use it and when to get help if it does not work.',
          ],
          [
            'Preventer or controller',
            'This medicine helps reduce swelling inside the airways. Many contain an inhaled corticosteroid, or ICS. Follow the schedule in your plan.',
          ],
          [
            'Can one inhaler do both jobs?',
            'Yes, for some people. A doctor may prescribe a specific ICS-formoterol inhaler for both regular use and symptom relief. Other combination inhalers cannot be used this way.',
          ],
          [
            'Which one is mine?',
            'Check the medicine name. Colour alone is unreliable. Bring every inhaler to a pharmacist and ask, “Which one do I use if I suddenly feel breathless?”',
          ],
        ],
      ],
      [
        'Treatment',
        'Am I using it correctly?',
        'A pp. 15–18   /   B p. 10',
        [
          [
            'Ask for a demonstration',
            'Inhalers work in different ways. Ask a nurse or pharmacist to show you how to use your own device. Then show them how you do it so they can check.',
          ],
          [
            'Why does breathing speed matter?',
            'A press-and-breathe inhaler usually needs a slow, steady breath. A dry powder inhaler often needs a quicker, deeper breath. Follow the instructions for your model.',
          ],
          [
            'What is a spacer?',
            'It is a chamber that attaches to certain spray inhalers. It holds the medicine briefly so you can breathe it in more easily. Ask if your device can use one.',
          ],
          [
            'Before a busy week',
            'Check the expiry date and dose counter, if there is one. Arrange a refill before you run out. If you often forget doses, link them to a daily routine that fits your prescription.',
          ],
        ],
      ],
      [
        'Self-check',
        'How were the last four weeks?',
        'A p. 21, Table 5   /   Symptom check for adults',
        [
          ['1   Daytime', 'Did you have asthma symptoms more than twice a week during the day?'],
          ['2   Sleep', 'Did asthma wake you at night, even once?'],
          [
            '3   Quick relief',
            'Only if your reliever is a SABA, such as salbutamol: did you use it for symptoms more than twice a week? Leave out doses taken before exercise to prevent symptoms.',
          ],
          [
            '4   Daily life',
            'Did asthma limit anything you usually do, such as walking to class, doing chores or playing sport?',
          ],
          [
            'What if my reliever is different?',
            'If you use ICS-formoterol for relief, do not apply question 3. If you use another type or are unsure, ask a pharmacist. You can still discuss your other answers.',
          ],
        ],
      ],
      [
        'Self-check',
        'What do my answers mean?',
        'A pp. 20–22   /   G',
        [
          [
            'Only if all four questions apply',
            'Count your Yes answers. Zero suggests well-controlled symptoms. One or two suggest partly controlled symptoms. Three or four suggest uncontrolled symptoms.',
          ],
          [
            'If you skipped question 3',
            'Do not count a skipped question as No. If asthma woke you, limited activity or caused frequent daytime symptoms, book a review. Bring your inhalers and a note of when you use them.',
          ],
          [
            'What should I do next?',
            'If any answer is Yes, arrange an asthma review. If several are Yes, arrange it soon. If all are No, continue your plan. Good symptom control does not rule out a future attack.',
          ],
          [
            'If you are getting worse today',
            'Do not wait four weeks or use a score to decide if you need help. Follow your action plan now. For emergency signs, go to page 2.',
          ],
        ],
      ],
      [
        'Your plan',
        'What is an asthma action plan?',
        'A pp. 13–15, 71–72   /   B pp. 4, 12   /   G',
        [
          [
            'Make it with your clinician',
            'This is a written plan for your own medicines and symptoms. Ask for the names, doses and exact steps to follow. Keep a photo on your phone and share it with someone you trust.',
          ],
          [
            'Green means doing well',
            'You can sleep and do usual activities comfortably. Keep following your treatment plan. These colours describe symptoms, not the outdoor API.',
          ],
          [
            'Yellow means symptoms are worse',
            'You may be coughing more, waking at night or needing more relief. Follow the steps in your plan. Seek urgent help if you are getting worse or the steps do not help.',
          ],
          [
            'Red means danger',
            'For severe trouble breathing or speaking, call 999 now. See page 2. Even if you recover from an attack, arrange a medical review within two days.',
          ],
        ],
      ],
      [
        'Quick answers',
        'Four common mix-ups',
        'A pp. 5, 21, 34   /   B pp. 3–5, 8   /   C',
        [
          [
            '“Water will stop an attack.”',
            'Water can help you stay hydrated. It cannot open narrowed airways. Follow your asthma plan if symptoms start.',
          ],
          [
            '“I can’t hear a wheeze, so I’m safe.”',
            'Some people mainly cough or feel chest tightness. Severe breathing trouble can be quiet. Call 999 if someone is struggling to breathe.',
          ],
          [
            '“My roommate uses the same colour inhaler.”',
            'The medicines and instructions may still be different. Use your own prescribed inhaler and check its name with a pharmacist.',
          ],
          [
            '“The air looks clear from my window.”',
            'Tiny particles can be hard to see. Check the local API before outdoor plans. If you feel unwell, act on your symptoms too.',
          ],
        ],
      ],
      [
        'At the clinic',
        'What should I tell the doctor?',
        'A pp. 12–17, 20–22   /   B pp. 8, 12',
        [
          [
            'Describe what changed',
            '“I used to walk from the hostel to class without stopping. This week I had to rest twice.” A real example helps your clinician understand how asthma affects you.',
          ],
          [
            'Keep a short record',
            'Write the date, time, place and symptom. Add what you were doing, any medicine you used and whether it helped. Include night waking and activities you missed.',
          ],
          [
            'Bring your inhalers and ask',
            '“Can you watch me use this? Which medicine is for sudden symptoms? What should I do if I need it more often? When should I call 999?”',
          ],
          [
            'Before you leave the clinic',
            'Check that you can explain your plan in your own words. Ask for a written copy and the date of your next review.',
          ],
        ],
      ],
      [
        'Word finder',
        'What does that word mean?',
        'A pp. 5, 15–17, 21, 24–30   /   B pp. 3–5, 10–12',
        [
          [
            'Airway, trigger and flare-up',
            'An airway is a tube that carries air in your lungs. A trigger can start symptoms. A flare-up is a time when symptoms get worse.',
          ],
          [
            'Inhaler and dose',
            'An inhaler is a device that delivers medicine as you breathe in. A dose is the amount of medicine to take at one time. Check your plan for the right amount.',
          ],
          [
            'ICS and SABA',
            'ICS means inhaled corticosteroid. It reduces swelling in the airways. SABA means short-acting beta agonist. It relaxes tight muscles around the airways quickly. Salbutamol is one example.',
          ],
          [
            'Peak flow and asthma review',
            'Peak flow is how fast you can blow air out. A small meter measures it. An asthma review is a visit to check your symptoms, medicines and plan.',
          ],
        ],
      ],
    ],
    sources = [
      [
        'https://drive.google.com/file/d/134nCRL_wLacOtktAIR-NIROR2Qudwi0p/view?usp=drive_link',
        'A',
        'KKM · Management of Asthma in Adults',
        [
          ['https://sites.google.com/moh.gov.my/respiratory/guidelines', 'KKM respiratory guidelines'],
          [
            'https://www.moh.gov.my/images/04-penerbitan/penerbitan-klinikal/panduan-amalan-klinikal/Full_Guidelines_-Management_of_Asthma_in_Adults_Second_Edition_2024_-_Updated_Oct_2025.pdf',
            'Oct 2025 PDF · cited edition',
          ],
        ],
      ],
      [
        'https://aafa.org/wp-content/uploads/2022/10/your-guide-to-managing-asthma.pdf',
        'B',
        'AAFA · Managing Your Asthma',
      ],
      ['https://klinikcentral.com/haze-and-asthma-selangor/', 'C', 'Klinik Central · Haze and Asthma'],
      [
        'https://www.moh.gov.my/en/core/health-information/jerebu/artikel-dan-panduan-pengguna-berkaitan-jerebu/penjagaan-penghidap-penyakit-kronik-ketika-keadaan-berjerebu',
        'D',
        'KKM · Chronic illness during haze',
        [
          [
            'https://www.cdc.gov/wildfires/risk-factors/wildfire-smoke-and-people-with-chronic-conditions.html',
            'CDC · Smoke and chronic conditions',
          ],
        ],
      ],
      [
        'https://www.moh.gov.my/en/core/health-information/jerebu/artikel-dan-panduan-pengguna-berkaitan-jerebu/usage-of-personal-protection-during-haze',
        'E',
        'KKM · Protection during haze',
        [['https://www.moh.gov.sg/others/haze/', 'Singapore MOH · Haze advice']],
      ],
      ['https://eqms.doe.gov.my/apims/main/', 'F', 'APIMS · Local air quality'],
      ['https://www.nhs.uk/conditions/asthma/', 'G', 'NHS · Asthma'],
    ]
  let pos = 0,
    start = null,
    oldOverflow
  function show(n, animate = true) {
    if (n < 0 || n > 18) return
    const prev = pos,
      holder = get('paper')
    holder.querySelectorAll('.turning').forEach((el) => el.remove())
    if (
      animate &&
      n !== prev &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      leaf.animate
    ) {
      const ghost = leaf.cloneNode(true)
      ghost.removeAttribute('id')
      ghost.className = 'turning'
      ghost.setAttribute('aria-hidden', 'true')
      ghost.removeAttribute('tabindex')
      holder.appendChild(ghost)
      ghost.scrollTop = leaf.scrollTop
      const forward = n > prev
      ghost.style.transformOrigin = forward ? 'left center' : 'right center'
      const anim = ghost.animate(
        [
          { transform: 'rotateY(0deg)', filter: 'brightness(1)', opacity: 1, offset: 0 },
          {
            transform: 'rotateY(' + (forward ? -55 : 55) + 'deg)',
            filter: 'brightness(.86)',
            opacity: 1,
            offset: 0.63,
          },
          {
            transform: 'rotateY(' + (forward ? -97 : 97) + 'deg)',
            filter: 'brightness(.8)',
            opacity: 0,
            offset: 1,
          },
        ],
        { duration: 470, easing: 'ease-in-out', fill: 'forwards' },
      )
      anim.onfinish = () => ghost.remove()
      setTimeout(() => ghost.remove(), 520)
    }
    pos = n
    window.bsCount('read', n + 1)
    if (!n)
      leaf.innerHTML =
        '<div class="bookCover"><svg aria-hidden="true" viewBox="0 0 55 72"><rect x="2" y="3" width="49" height="63" rx="5" fill="#123e50"/><rect x="5" y="57" width="45" height="7" rx="3" fill="#ffeac2"/><path d="M35 60v10l4-3 4 3V60" fill="#f38456"/><rect x="2" y="1" width="50" height="58" rx="4" fill="#087977"/><path d="M8 1v58" stroke="#124958" stroke-width="4"/><path d="M12 45q10-10 20-3t20-4v18q0 3-4 3H12" fill="#103f50"/><circle cx="32" cy="22" r="13" fill="#ffcf70"/><path d="M22 20q5-4 10 0t10 0M22 25q5-4 10 0t10 0" fill="none" stroke="#103f50" stroke-width="2"/><path d="M17 51h28" stroke="#ffcf70" stroke-width="2"/></svg><div><small>BREATHE SAFE · STUDENT GUIDE</small><h2>Asthma &amp; haze</h2></div></div><p>A guide for university students in Malaysia. Choose a topic or turn the page.</p>' +
        data
          .map(
            ([tag, title], i) =>
              '<button data-page="' +
              (i + 1) +
              '"><b>' +
              String(i + 2).padStart(2, '0') +
              '</b>' +
              title +
              '</button>',
          )
          .join('') +
        '<button data-page="18"><b>19</b>Sources &amp; useful links</button>'
    else if (n === 18)
      leaf.innerHTML =
        '<h2>Sources &amp; useful links</h2><p>Page numbers for A follow the October 2025 update. The KKM preview is an earlier copy of the same edition.</p>' +
        sources
          .map(([url, k, t, more = []]) =>
            [[url, k + ' · ' + t], ...more]
              .map(
                ([href, label], i) =>
                  '<a style="display:block;padding:10px 0;overflow-wrap:anywhere;' +
                  (i ? 'font-size:0.9em;padding-left:16px;font-weight:500' : '') +
                  '" href="' +
                  href +
                  '" target="_blank" rel="noopener noreferrer">' +
                  label +
                  ' ↗</a>',
              )
              .join(''),
          )
          .join('') +
        '<p>Campus examples are illustrations. This guide cannot diagnose asthma or replace medical care.</p>'
    else {
      const [tag, title, refs, items] = data[n - 1]
      leaf.innerHTML =
        '<small>' +
        tag.toUpperCase() +
        '</small><h2>' +
        title +
        '</h2>' +
        items.map(([q, a]) => '<h3>' + q + '</h3><p>' + a + '</p>').join('') +
        (n === 5
          ? '<a href="' + sources[5][0] + '" target="_blank" rel="noopener">Check APIMS ↗</a>'
          : '') +
        '<button data-page="18">Sources · ' +
        refs +
        '</button>'
    }
    if (n === 1) {
      const first = leaf.querySelector('p')
      first.insertAdjacentHTML(
        'afterend',
        '<a class="urgentDial" href="tel:999">Call 999 in Malaysia</a>',
      )
      leaf.querySelector('.urgentDial').after(document.querySelector('#help .usmCall').cloneNode(true))
    }
    leaf.scrollTop = 0
    book.dataset.page = n
    get('folio').textContent = n + 1 + ' / 19'
    get('prevLeaf').disabled = !n
    get('nextLeaf').textContent = n === 18 ? 'Contents' : 'Next →'
  }
  function openBook() {
    if (book.open) return
    oldOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    book.showModal()
    window.bsCount('book')
    show(pos, false)
  }
  get('guideLaunch').onclick = openBook
  get('shareGuide').onclick = () => window.bsShare('guide')
  window.addEventListener('bs-share-guide', () => {
    pos = Math.max(0, Math.min(18, parseInt(new URLSearchParams(location.search).get('page'), 10) || 0))
    openBook()
  })
  window.addEventListener('bs-open-guide', openBook)
  window.addEventListener('bs-campus-help', () => {
    pos = 1
    openBook()
  })
  get('bookClose').onclick = () => book.close()
  book.onclose = () => {
    document.documentElement.style.overflow = oldOverflow
    get('paper')
      .querySelectorAll('.turning')
      .forEach((el) => el.remove())
  }
  book.onclick = (e) => {
    const b = e.target.closest('[data-page]')
    if (b) show(+b.dataset.page)
  }
  get('prevLeaf').onclick = () => show(pos - 1)
  get('nextLeaf').onclick = () => show((pos + 1) % 19)
  book.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      show(pos + (e.key === 'ArrowRight' ? 1 : -1))
    }
    e.stopPropagation()
  }
  leaf.ontouchstart = (e) => {
    start = e.touches.length === 1 ? e.touches[0] : null
  }
  leaf.ontouchend = (e) => {
    if (!start) return
    const t = e.changedTouches[0],
      dx = t.clientX - start.clientX,
      dy = t.clientY - start.clientY
    start = null
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 2) {
      if (e.cancelable) e.preventDefault()
      show(pos + (dx < 0 ? 1 : -1))
    }
  }
})()
