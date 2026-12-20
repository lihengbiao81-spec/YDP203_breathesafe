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
  const interactions =
    responses +
    rate +
    views +
    total(votes) +
    [
      'aircta',
      'station',
      'refresh',
      'dust',
      'run',
      'check',
      'room',
      'discover',
      'care',
      'postcard',
      'book',
      'myth',
      'ig',
      'answer',
      'retry',
    ].reduce((n, k) => n + Number(stat(k).n), 0)
  let html =
    '<div class="tag">BREATHE SAFE · USM PENANG</div><h2>Community engagement</h2><p>' +
    range +
    ' · Generated ' +
    stamp +
    ' MYT</p><h3>Website activity</h3>' +
    cards([
      ['Page views', stat('visit').n],
      ['Tab sessions', sn('visit')],
      ['Unique browsers', reach.identified ? reach.browsers : '—'],
      ['Selected interactions', interactions],
      ['Social actions', rate],
      ['Quiz rounds finished', complete],
      ['Poll votes', total(votes)],
      ['Site feedback forms', responses],
    ]) +
    '<p class="reportNote">Page views include reloads. Tab sessions count distinct tab IDs with page loads. Browser counts and homepage CTR start on ' +
    safe(since) +
    ' (MYT). ' +
    (reach.identified ?? '—') +
    ' page views in this range had a browser ID. Shared devices, cleared storage and multiple browsers affect these estimates. A dash means no eligible data.</p><p>Selected interactions include navigation and learning actions, article views, quiz answers, votes, site feedback and social actions. Skips are excluded. Categories overlap. Game starts and game surveys are reported separately.</p>'
  html +=
    '<div class="sBlock" id="ecommunity"><h2>Reach &amp; engagement</h2>' +
    cards([
      ['Feature impressions', impressions],
      ['Likes', allLikes],
      ['Comments', cm.comments],
      ['Share actions', shares],
      ['Shared link visits', events.referral || 0],
    ]) +
    '<p>Feature impressions count homepage slides at least 50% visible for one second. Likes include articles and comments. Share actions are not confirmed deliveries.</p><p>Social actions include likes, comments and share actions across the site.</p>' +
    table(
      ['Sharing', 'Actions'],
      [
        ['WhatsApp clicks', events.wa || 0],
        ['Links copied', events.copy || 0],
        ['System shares returned', events.native || 0],
        ['QR displays', events.qr || 0],
      ],
    ) +
    '<p>Share actions by location</p>' +
    table(
      ['Location', 'Actions'],
      Object.entries(shareNames)
        .filter(([v]) => cm.shares[v])
        .map(([v, name]) => [name, cm.shares[v]]),
    ) +
    '<p>Comments are grouped by submission date. Wall likes: ' +
    cm.hearts +
    '.</p>' +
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
    '<p>Better understanding includes “Yes, a lot” and “A little”. Intent counts “Yes”. These are self-reports.</p></div>'
  const plays = d.dashPlays || { total: 0, standard: 0, daily: 0, endless: 0, completed: 0 }
  const starts = Number(plays.daily || 0) + Number(plays.endless || 0)
  html +=
    '<div class="sBlock" id="edashplays"><h2>Campus Dash · Game plays</h2>' +
    cards([
      ['Game link clicks', stat('run').n],
      ['Total play starts', starts],
      ['Daily challenges', plays.daily || 0],
      ['Endless runs', plays.endless || 0],
      ['Recorded finishes', plays.completed || 0],
    ]) +
    '<p>Each tap to start or restart a run counts as one play, including unfinished attempts. Click and start tracking began at different times. Earlier endless plays cannot be recovered. Historical standard-run records are excluded from the current-mode total. Recorded finishes are saved completed runs.</p></div>'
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
      ['All 3 rounds · sessions', d.full],
      ['3-round completion', pct(d.full, sn('answer'))],
      ['Retry taps', stat('retry').n],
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
      ['Dated votes', total(votes) - undated],
      ['Undated votes', from || to ? '—' : undated],
      ['Confirmation tabs', sn('vote')],
      ['Skip taps', stat('skip').n],
      ['Questions with votes', new Set(votes.map((x) => x.question)).size],
    ])
  html +=
    '<p>Each question has its own browser token. One browser can vote across eight questions. Each percentage uses only votes for that question. Confirmation tabs count tab IDs reporting a confirmed vote. Undated historical votes appear only under All dates and are included in the question totals there.</p>' +
    Array.from({ length: 8 }, (_, i) => question(i, true)).join('') +
    '</div>'
  html += '<div class="sBlock" id="eother"><h2>Daily activity · MYT</h2>'
  let dates = [...new Set([...days.map((x) => x.day), ...votes.map((x) => x.day).filter(Boolean)])]
    .sort()
    .reverse()
  html += dates.length
    ? table(
        ['Day', 'Active tabs', 'Quiz tabs', 'Rounds', 'Poll tabs', 'Votes'],
        dates.map((day) => {
          let x = days.find((v) => v.day === day) || {}
          return [
            day,
            x.sessions || 0,
            x.quiz || 0,
            x.rounds || 0,
            x.poll || 0,
            total(votes.filter((v) => v.day === day)),
          ]
        }),
      )
    : '<p>No dated activity in this period.</p>'
  html += '</div>'
  html += '<div class="sBlock" id="edetail"><h2>Learning tools</h2>'
  html +=
    table(
      ['Activity', 'Total', 'Sessions'],
      [
        ['Myth reveals', 'myth'],
        ['First discoveries', 'discover'],
        ['Guide page views', 'read'],
      ].map(([label, k]) => [label, stat(k).n, sn(k)]),
    ) + '</div>'
  html +=
    '<div class="sBlock"><h2>Campus blog</h2>' +
    cards([
      ['Card impressions', events.article_impression || 0],
      ['All entry opens', events.card_open || 0],
      ['Eligible homepage impressions', reach.seen ?? '—'],
      ['Clicked impressions', reach.opened ?? '—'],
      ['Homepage CTR', ctr],
      ['Article views', views],
      ['Article likes', likes],
    ]) +
    (articles.length
      ? table(
          ['Article', 'Views', 'Likes'],
          articles.map((a) => [a.title, a.views, a.likes]),
        )
      : '') +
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
    actions: interactions,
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
}
