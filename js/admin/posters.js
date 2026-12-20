for (const field of ['bsFrom', 'bsTo'])
  el(field).addEventListener('input', () => {
    seq++
    discardPoster()
    status.textContent = 'Apply your dates to refresh all three posters.'
  })
let posterData = null,
  posterURL = ''
function discardPoster() {
  posterData = null
  if (posterURL) URL.revokeObjectURL(posterURL)
  posterURL = ''
  el('bsImage').removeAttribute('src')
  el('bsPNG').removeAttribute('href')
  el('bsPreview').hidden = true
}
el('bsHide').onclick = () => (el('bsPreview').hidden = true)
el('bsExport').onclick = () => exportEvidence(false)
el('bsImpact').onclick = () => exportEvidence(true)
el('bsDashPoster').onclick = () => exportEvidence('dash')
async function exportEvidence(impact) {
  const d = posterData
  if (!d || !key) {
    status.textContent = 'Apply the dates to load a report first.'
    return
  }
  if (d.filter !== el('bsFrom').value + '|' + el('bsTo').value) {
    status.textContent = 'Apply your new dates before exporting.'
    return
  }
  const dashPoster = impact === 'dash'
  const btn = el(dashPoster ? 'bsDashPoster' : impact ? 'bsImpact' : 'bsExport')
  btn.disabled = true
  status.textContent = 'Creating poster…'
  try {
    if (document.fonts) await document.fonts.ready
    if (d !== posterData) return
    const canvas = document.createElement('canvas')
    canvas.width = 1600
    canvas.height = 2000
    const c = canvas.getContext('2d')
    c.scale(2, 2)
    const ink = '#103c4e',
      teal = '#087977',
      bg = '#f4faf7',
      cream = '#ffcf72',
      white = '#ffffff'
    function box(x, y, w, h, r, color) {
      c.fillStyle = color
      c.beginPath()
      c.moveTo(x + r, y)
      c.arcTo(x + w, y, x + w, y + h, r)
      c.arcTo(x + w, y + h, x, y + h, r)
      c.arcTo(x, y + h, x, y, r)
      c.arcTo(x, y, x + w, y, r)
      c.fill()
    }
    function text(t, x, y, size, max, col = ink, weight = 600) {
      c.fillStyle = col
      c.font = weight + ' ' + size + 'px Poppins, Arial, sans-serif'
      while (c.measureText(String(t)).width > max && size > 11) {
        size--
        c.font = weight + ' ' + size + 'px Poppins, Arial, sans-serif'
      }
      c.fillText(String(t), x, y, max)
    }
    box(0, 0, 800, 1000, 0, bg)
    box(0, 0, 800, 416, 0, ink)
    text('BreatheSafe', 40, 54, 28, 270, white, 800)
    text('LIVE FULLY.', 232, 53, 13, 137, cream)
    text('USM PENANG   /   YDP203 GROUP 5', 465, 51, 15, 296, white)
    box(40, 84, 720, 1, 0, 0, '#42717b')
    c.save()
    c.textAlign = 'center'
    text(
      dashPoster
        ? '03   /   CAMPUS DASH'
        : impact
          ? '02   /   CAMPAIGN IMPACT'
          : '01   /   REACH & ENGAGEMENT',
      400,
      132,
      16,
      710,
      cream,
    )
    text(
      dashPoster ? 'Campus Dash' : impact ? 'Learning & participation' : 'Website reach',
      400,
      203,
      59,
      710,
      white,
      800,
    )
    text(
      dashPoster
        ? 'Game participation and post-run learning feedback.'
        : 'Helping students make safer choices on days with poor air quality.',
      400,
      248,
      19,
      710,
      white,
      500,
    )
    text(
      dashPoster
        ? 'Starts include retries and unfinished attempts.'
        : impact
          ? 'Quiz and poll published 13 Dec 2026'
          : 'Page views include reloads. Sessions use distinct tab IDs.',
      400,
      310,
      16,
      710,
      '#a8ebdc',
    )
    text(d.range + '  ·  MYT', 400, 342, 16, 710, white)
    c.restore()
    box(36, 398, 728, 109, 19, cream)
    const metric = (value, label, x, y, w = 197) => {
      text(value, x, y, 34, w, ink, 800)
      text(label, x, y + 25, 15, w, ink, 500)
    }
    const headline = dashPoster
      ? [
          [d.starts, 'Daily + endless starts'],
          [d.dashTotal, 'Game feedback forms'],
        ]
      : impact
        ? [
            [d.quiz, 'Quiz sessions'],
            [d.votes, 'Poll votes across all questions'],
          ]
        : [
            [d.visitors, 'Page views'],
            [d.browsers, 'Unique browsers'],
          ]
    headline.forEach(([value, label], i) => metric(value, label, 66 + i * 364, 453, 300))
    box(400, 419, 1, 64, 0, '#cb9b43')
    function section(y, num, title, sub, values) {
      box(36, y, 728, 146, 18, white)
      box(54, y + 17, 36, 30, 9, teal)
      text(num, 62, y + 38, 15, 24, white)
      text(title, 102, y + 40, 23, 400, ink, 700)
      text(sub, 55, y + 66, 15, 685, teal, 500)
      values.forEach(([v, label], i) => {
        let x = 55 + i * 174
        text(v, x, y + 106, 27, 159, ink, 700)
        text(label, x, y + 128, 14, 159, ink, 500)
      })
    }
    if (dashPoster) {
      const p = d.dashPlays
      section(
        521,
        '01',
        'Play activity',
        'Link clicks and starts have different tracking periods. Finishes include legacy runs.',
        [
          [d.gameClicks, 'Game link clicks'],
          [p.daily, 'Daily starts'],
          [p.endless, 'Endless starts'],
          [p.completed, 'All recorded finishes'],
        ],
      )
      box(36, 677, 728, 216, 18, white)
      box(54, 695, 36, 30, 9, teal)
      text('02', 62, 716, 15, 25, white)
      text('Post-run feedback', 102, 718, 23, 440, ink, 700)
      text(
        d.dashTotal
          ? 'Self-reported responses from ' + d.dashTotal + ' game feedback forms.'
          : 'No game feedback forms in this period.',
        55,
        745,
        15,
        685,
        teal,
        500,
      )
      ;['Understood haze better', 'Will check air quality', 'Gameplay helped most'].forEach(
        (label, i) => {
          const y = 777 + i * 35,
            n = d.dashCounts[i]
          text(label, 55, y, 14, 225, ink, 500)
          box(288, y - 13, 280, 14, 7, '#e3f1ed')
          if (d.dashTotal && n) box(288, y - 13, (280 * n) / d.dashTotal, 14, 7, teal)
          text(
            d.dashTotal ? n + ' / ' + d.dashTotal + '  ·  ' + d.dashRates[i] : '—',
            586,
            y,
            14,
            158,
            ink,
            700,
          )
        },
      )
    } else if (!impact) {
      section(
        521,
        '01',
        'Website activity',
        'Interactions include navigation and learning activities. Poll skips are excluded.',
        [
          [d.sessions, 'Tab sessions'],
          [d.actions, 'Selected interactions'],
          [d.impressions, 'Slide impressions'],
          [d.views, 'Article views'],
        ],
      )
      section(
        677,
        '02',
        'Community engagement',
        'Social actions combine article and comment likes, comments and shares.',
        [
          [d.social, 'Social actions'],
          [d.allLikes, 'Likes'],
          [d.comments, 'Comments'],
          [d.shares, 'Share actions'],
        ],
      )
      text(
        'Homepage article CTR  ·  ' +
          d.ctr +
          '     ' +
          d.clicked +
          ' clicked / ' +
          d.eligible +
          ' eligible impressions',
        40,
        854,
        17,
        720,
        ink,
      )
      text(
        'Shared link visits: ' + d.referrals + '   ·   Share actions do not confirm delivery.',
        40,
        886,
        15,
        720,
        teal,
      )
    } else {
      section(
        521,
        '01',
        'Asthma & haze quiz',
        'Accuracy includes retries. Completion covers all three rounds per answering tab.',
        [
          [d.answers, 'Answers'],
          [d.accuracy, 'Accuracy'],
          [d.rounds, 'Finished rounds'],
          [d.completion, 'Completion'],
        ],
      )
      section(
        677,
        '02',
        'Poll & website feedback',
        'Feedback reflects reported understanding and intentions among respondents.',
        [
          [d.questions, 'Questions with votes'],
          [d.responses, 'Website forms'],
          [d.awareness, 'Better understanding'],
          [d.intent, 'Plan to check air'],
        ],
      )
      text(
        'Sessions completing all rounds: ' +
          d.full +
          ' / ' +
          d.quiz +
          '   ·   Poll confirmation tabs: ' +
          d.voters,
        40,
        852,
        16,
        715,
        ink,
      )
      text(
        'Dated votes: ' +
          d.datedVotes +
          '   ·   Undated votes included: ' +
          d.undated +
          '   ·   Skips excluded',
        40,
        885,
        15,
        715,
        teal,
      )
    }
    box(0, 912, 800, 88, 0, ink)
    text(
      dashPoster
        ? 'Runs use start dates. Game surveys use submission dates.'
        : impact
          ? 'A browser may vote once per question. Website forms exclude game feedback.'
          : 'Browser counts and CTR since ' + d.since + ' · Browsers are estimates of reach.',
      38,
      938,
      14,
      726,
      white,
      500,
    )
    text('BreatheSafe website   /   @breathe.safe__', 38, 974, 14, 350, cream)
    text('Report ' + d.stamp + ' MYT', 431, 974, 14, 333, white, 500)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (d !== posterData) return
    if (!blob) throw Error()
    if (posterURL) URL.revokeObjectURL(posterURL)
    posterURL = URL.createObjectURL(blob)
    const link = el('bsPNG')
    link.href = el('bsImage').src = posterURL
    link.download =
      (dashPoster ? 'BreatheSafe-campus-dash-' : impact ? 'BreatheSafe-impact-' : 'BreatheSafe-reach-') +
      (d.filter.replace('|', '_') === '_' ? 'all' : d.filter.replace('|', '_')) +
      '.png'
    el('bsPreview').hidden = false
    status.textContent = 'Poster ready. If the download did not start, tap Save PNG.'
    link.click()
  } catch {
    status.textContent = 'Poster unavailable. Refresh and try again.'
  } finally {
    btn.disabled = false
  }
}
el('bsPrint').onclick = () => {
  if (!posterData) return
  const p = window.open('', '_blank')
  if (!p) {
    window.print()
    return
  }
  p.document.open()
  p.document.write(
    '<!doctype html><title>BreatheSafe engagement evidence</title><style>body{font:15px Arial;color:#103e50;margin:0}' +
      el('staffStyles').textContent +
      ' #staffDesk{max-height:none;overflow:visible;width:100%;background:white}</style><div id="staffDesk">' +
      result.innerHTML +
      '</div>',
  )
  p.document.close()
  p.focus()
  p.print()
}
