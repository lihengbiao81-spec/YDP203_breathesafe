function report(d, from, to) {
  const stamp = new Date(d.time).toLocaleString('en-GB', { timeZone: 'Asia/Kuala_Lumpur' }),
    range = (from || 'Start') + ' to ' + (to || 'latest')
  const stats = d.stats || [],
    items = d.items || [],
    votes = d.votes || [],
    days = d.days || []
  const stat = (k) => stats.find((x) => x.event === k) || { n: 0, sessions: 0 },
    sn = (k) => stat(k).sessions
  const group = (ev, i) => items.filter((x) => x.event === ev && (!i || x.item === i))
  const quiz = group('answer'),
    fin = group('finish'),
    complete = total(fin)
  const correct = (x) => bank[x.item - 1][1][x.val - 1] === bank[x.item - 1][2]
  const ticks = total(quiz.filter(correct)),
    attempts = total(quiz),
    undated = total(votes.filter((x) => !x.day))
  const base = 'https://lihengbiao81-spec.github.io/YDP203_breathesafe/'
  const purpose = [
    'Help university students choose safer actions during haze and recognise when asthma needs urgent care.',
    'Find out how students prepare for haze and what makes it difficult to protect themselves. Use their answers to choose future campus messages.',
  ]

  function cards(list) {
    return (
      '<div class="gridStats">' +
      list.map(([k, v]) => '<div class="stat"><b>' + safe(v) + '</b>' + safe(k) + '</div>').join('') +
      '</div>'
    )
  }
  function table(head, list) {
    return (
      '<table><thead><tr>' +
      head.map((v) => '<th>' + safe(v) + '</th>').join('') +
      '</tr></thead><tbody>' +
      list.map((a) => '<tr>' + a.map((v) => '<td>' + safe(v) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table>'
    )
  }
  function section(i, name, hash, run) {
    const live = base + '#' + hash,
      proof = 'https://github.com/lihengbiao81-spec/YDP203_breathesafe/actions/runs/' + run

    return (
      '<div class="sBlock" id="e' +
      hash +
      '"><div class="tag">ACTIVITY 0' +
      (i + 1) +
      ' · PUBLISHED 13 DEC 2026</div><h2>' +
      name +
      '</h2><p>' +
      purpose[i] +
      '</p><p><a href="' +
      live +
      '" target="_blank" rel="noopener">View published activity ↗</a> · <a href="' +
      proof +
      '" target="_blank" rel="noopener">Pages deployment log ↗</a></p><small>' +
      live +
      '</small>'
    )
  }
  function question(i, poll) {
    let item = bank[poll ? 20 + i : i],
      a = poll ? votes.filter((x) => x.question === i + 1) : group('answer', i + 1),
      sum = total(a)

    return (
      '<div class="questions"><b>' +
      (i + 1) +
      '. ' +
      safe(item[0]) +
      '</b><p>' +
      sum +
      (poll ? ' votes' : ' answers · ' + pct(total(a.filter(correct)), sum) + ' correct') +
      '</p>' +
      item[1]
        .map((v, k) => {
          let n = total(a.filter((x) => (poll ? x.choice : x.val) === k + 1)),
            right = !poll && item[2] === v

          return (
            '<div class="response"><span>' +
            (right ? '✓ ' : '') +
            safe(v) +
            '</span><b>' +
            n +
            ' · ' +
            pct(n, sum) +
            '</b></div><div class="countbar"><i style="width:' +
            (sum ? (100 * n) / sum : 0) +
            '%"></i></div>'
          )
        })
        .join('') +
      '</div>'
    )
  }
  const articles = d.articles || [],
    views = articles.reduce((n, a) => n + a.views, 0),
    likes = articles.reduce((n, a) => n + a.likes, 0)
  const cm = d.community,
    events = cm.events,
    f = cm.feedback,
    responses = total(f),
    countChoice = (i, j) => total(f.filter((x) => x['abc'[i]] === j))
  const feedbackRows = survey.map(([q, ...opts], i) =>
    opts.map((label, j) => [label, countChoice(i, j), pct(countChoice(i, j), responses)]),
  )
  const impressions = (events.impression || 0) + (events.article_impression || 0),
    shares = (events.wa || 0) + (events.copy || 0) + (events.native || 0),
    allLikes = likes + cm.hearts
  const reach = d.reach || {},
    since = reach.since || 'pending',
    ctr = pct(reach.opened || 0, reach.seen || 0),
    awareness = pct(countChoice(0, 0) + countChoice(0, 1), responses),
    intent = pct(countChoice(1, 0), responses)
  const rate = allLikes + cm.comments + shares
  const topPoll = Array.from({ length: 8 }, (_, i) => ({
    i,
    rows: votes.filter((v) => v.question === i + 1),
  })).sort((a, b) => total(b.rows) - total(a.rows))[0]
  const pollN = total(topPoll.rows),
    pollQuestion = bank[20 + topPoll.i],
    responsesByChoice = pollQuestion[1]
      .map((label, j) => [label, total(topPoll.rows.filter((x) => x.choice === j + 1))])
      .sort((a, b) => b[1] - a[1])
  const pollFinding = pollN
    ? responsesByChoice
        .filter((x) => x[1] === responsesByChoice[0][1])
        .map((x) => x[0])
        .join(' / ') +
      ' · ' +
      responsesByChoice[0][1] +
      ' of ' +
      pollN +
      ' each'
    : 'No votes in this period'
  const outreach = {
    pollTitle: pollN ? pollQuestion[0] : 'Community poll',
    pollFinding: pollFinding.replace(
      / each$/,
      responsesByChoice[0][1] === responsesByChoice[1][1] ? ' each' : '',
    ),
    feedbackRows,
    responses,
    awareness,
    intent,
    ctr,
    impressions,
    shares,
    allLikes,
    rate,
    comments: cm.comments,
    referrals: events.referral || 0,
    articleImpressions: events.article_impression || 0,
    completion: pct(d.full, sn('answer')),
    full: d.full || 0,
  }
  const plays = d.dashPlays || {}
  const starts = Number(plays.total ?? (Number(plays.daily || 0) + Number(plays.endless || 0) + Number(plays.standard || 0)))
  const care = Number(stat('care').n)
  const interactions = responses + rate + total(votes) + Number(d.full || 0) + care
  const perView = stat('visit').n ? (interactions / stat('visit').n).toFixed(2) : '—'
  let html =
    '<div class="tag">BREATHE SAFE · USM PENANG</div><h2>Campaign dashboard</h2><p>' +
    range +
    ' · Generated ' +
    stamp +
    ' MYT</p><h3>Traffic</h3>' +
    cards([
      ['Page views', stat('visit').n],
      ['Unique browsers', reach.identified ? reach.browsers : '—'],
      ['Referral visits', events.referral || 0],
    ]) +
    '<p class="reportNote">Page views include reloads. Browser IDs cover ' + (reach.identified ?? '—') +
    ' of ' + stat('visit').n + ' views. Tagged links include QR scans and repeat visits.</p>' +
    '<h3>Engagement</h3>' +
    cards([
      ['Core interactions', interactions],
      ['Quiz completions', d.full || 0],
      ['Poll votes', total(votes)],
      ['Game starts', starts],
      ['Article views', views],
    ]) +
    '<p>Core interactions count full quizzes, votes, room care tasks, website feedback, likes, approved comments and share actions. Game starts and article views are tracked separately.</p>' +
    '<h3>Performance</h3>' +
    cards([['Quiz accuracy', pct(ticks, attempts)], ['Quiz completion rate', pct(d.full, sn('answer'))], ['Interactions per view', perView]]) +
    '<div class="sBlock" id="ecommunity"><h3>Social engagement</h3>' +
    cards([['Likes', allLikes], ['Comments', cm.comments], ['Share actions', shares]]) +
    '<p>Likes include posts and comments. Shares count actions, not confirmed deliveries.</p>' +
    '<details><summary>Data quality and counting rules</summary><p>Browser IDs are estimates. Repeated visits can include testing. Full quizzes require all three rounds in one tab within the date range. Accuracy includes retries. A dash means the denominator or coverage is missing.</p>' +
    table(['Metric','Count'], [['Room care tasks',care],['Undated votes included',undated],['Website feedback forms',responses],['Page views without browser ID',reach.identified == null ? '—' : stat('visit').n - reach.identified]]) +
    '</details>' +
    '<details><summary>Website feedback</summary>' +
    '<h3>Exit feedback · ' +
    responses +
    ' responses</h3>' +
    cards([
      ['Reported better understanding', awareness],
      ['Plan to check air quality', intent],
    ]) +
    feedbackRows
      .map((rows, i) => '<h4>' + survey[i][0] + '</h4>' + table(['Response', 'Count', 'Share'], rows))
      .join('') +
    '<p>Results are self-reported. Game feedback is separate.</p></details></div>'
  html +=
    '<div class="sBlock" id="edashplays"><h2>Campus Dash · Game plays</h2>' +
    cards([
      ['All game starts', starts],
      ['Daily challenges', plays.daily || 0],
      ['Endless runs', plays.endless || 0],
      ['Recorded finishes', plays.completed || 0],
    ]) +
    '<p>Starts include retries, unfinished runs and legacy modes. Finishes use the run start date.</p></div>'
  const dash = d.dashSurvey || { responses: 0, choices: [] },
    dashTotal = Number(dash.responses) || 0

  const dashCounts = [
    (x) => x.question === 1 && x.choice <= 1,
    (x) => x.question === 2 && x.choice === 0,
    (x) => x.question === 3 && x.choice === 3,
  ].map((test) => total((dash.choices || []).filter(test)))
  const dashRates = dashCounts.map((n) => pct(n, dashTotal))
  const dashQuestions = [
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
  html +=
    '<div class="sBlock" id="edashfeedback"><h2>Campus Dash · Exit feedback</h2>' +
    cards([
      ['Completed feedback forms', dashTotal],
      ['Reported better understanding', dashRates[0]],
      ['Plan to check air quality', dashRates[1]],
      ['Gameplay most helpful', dashRates[2]],
    ]) +
    '<p>Anonymous game feedback, filtered by submission date (Malaysia time). Percentages are self-reported responses, not measured learning outcomes.</p>' +
    dashQuestions
      .map(
        ([q, opts], i) =>
          '<h4>' +
          safe(q) +
          '</h4>' +
          table(
            ['Response', 'Count', 'Share'],
            opts.map((label, j) => {
              const n = Number(
                (dash.choices || []).find((x) => x.question === i + 1 && x.choice === j)?.n || 0,
              )
              return [label, n, pct(n, dashTotal)]
            }),
          ),
      )
      .join('') +
    '</div>'
  html +=
    section(0, 'Asthma & haze quiz', 'quiz', 49116467412) +
    cards([
      ['Sessions answering', sn('answer')],
      ['Answers incl. retries', attempts],
      ['Correct answers', ticks],
      ['Accuracy', pct(ticks, attempts)],
      ['Finished rounds', complete],
      [
        'Mean score / 4',
        complete ? (fin.reduce((a, x) => a + x.n * x.val, 0) / complete).toFixed(2) : '—',
      ],
      ['Quiz completions', d.full],
      ['Quiz completion rate', pct(d.full, sn('answer'))],

    ])
  html +=
    '<p>Completion is the share of answering sessions finishing all three rounds within the selected period. Each round has four questions. A round counts when the fourth answer is submitted. ✓ marks the correct option.</p>'
  html += table(
    ['Round', 'Finished', 'Sessions', 'Mean / 4'],
    [1, 2, 3].map((i) => {
      let a = group('finish', i),
        n = total(a)
      return [
        i,
        n,
        ((d.rounds || []).find((x) => x.item === i) || {}).sessions || 0,
        n ? (a.reduce((z, x) => z + x.n * x.val, 0) / n).toFixed(2) : '—',
      ]
    }),
  )
  html += table(
    ['Score / 4', 'Rounds'],
    [0, 1, 2, 3, 4].map((i) => [i, total(fin.filter((x) => x.val === i))]),
  )
  let missed = bank
    .slice(0, 12)
    .map((q, i) => [i + 1, total(group('answer', i + 1).filter((x) => !correct(x)))])
    .filter((a) => a[1])
    .sort((a, b) => b[1] - a[1])
  if (missed.length)
    html += '<h3>Most missed by count</h3>' + table(['Question', 'Wrong answers'], missed.slice(0, 3))
  html += Array.from({ length: 12 }, (_, i) => question(i, false)).join('') + '</div>'
  html +=
    section(1, 'Community poll', 'poll', 49120665715) +
    cards([
      ['Poll votes', total(votes)],
      ['Questions with votes', new Set(votes.map((x) => x.question)).size],
    ])
  html +=
    '<p>Each question has its own vote total. Undated votes only appear in All dates.</p>' +
    Array.from({ length: 8 }, (_, i) => question(i, true)).join('') +
    '</div>'
  html += '<div class="sBlock" id="eother"><h2>Daily activity · MYT</h2>'
  let dates = [...new Set([...days.map((x) => x.day), ...votes.map((x) => x.day).filter(Boolean)])]
    .sort()
    .reverse()
  html += dates.length
    ? table(
        ['Day', 'Finished rounds', 'Votes'],
        dates.map((day) => {
          let x = days.find((v) => v.day === day) || {}
          return [
            day,
            x.rounds || 0,
            total(votes.filter((v) => v.day === day)),
          ]
        }),
      )
    : '<p>No dated activity in this period.</p>'
  html += '</div>'
  html += '<div class="sBlock" id="edetail"><h2>Learning tools</h2>'
  html +=
    table(
      ['Activity', 'Total'],
      [
        ['Myth reveals', 'myth'],
        ['First discoveries', 'discover'],
        ['Room care tasks', 'care'],
        ['Guide page views', 'read'],
      ].map(([label, k]) => [label, stat(k).n]),
    ) + '</div>'
  html +=
    '<div class="sBlock"><h2>Campus blog</h2>' +

    (articles.length
      ? table(
          ['Article', 'Views', 'Likes'],
          articles.map((a) => [a.title, a.views, a.likes]),
        )
      : '<p>No articles in this period.</p>') +
    '</div>'
  posterData = {
    ...outreach,
    starts,
    dashCounts,
    dashRates,
    dashTotal,
    gameClicks: stat('run').n,
    eligible: reach.seen ?? '—',
    clicked: reach.opened ?? '—',
    social: rate,
    datedVotes: total(votes) - undated,
    dashPlays: d.dashPlays || { total: 0, standard: 0, daily: 0, endless: 0, completed: 0 },
    dashSurvey: d.dashSurvey || { responses: 0, choices: [] },
    since,
    sessions: sn('visit'),
    browsers: reach.identified ? reach.browsers : '—',
    views,
    likes,
    range: from || to ? range : 'All dates',
    stamp,
    filter: from + '|' + to,
    visitors: stat('visit').n,
    actions: interactions, perView, care, identified: reach.identified ?? '—',
    quiz: sn('answer'),
    answers: attempts,
    accuracy: pct(ticks, attempts),
    rounds: complete,
    voters: sn('vote'),
    votes: total(votes),
    questions: new Set(votes.map((x) => x.question)).size,
    undated,
    myth: stat('myth').n,
    room: stat('discover').n,
    read: stat('read').n,
  }
  result.innerHTML = html
  for (const block of result.querySelectorAll('.sBlock:not(#ecommunity)')) {
    const heading = block.querySelector('h2')
    if (!heading) continue
    const detail = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = heading.textContent
    heading.remove()
    block.before(detail)
    detail.append(summary, block)
  }
  for (const label of result.querySelectorAll('summary'))
    label.style.cssText = 'cursor:pointer;padding:12px 0;font-weight:700;border-top:1px solid #b9dacf'
}
