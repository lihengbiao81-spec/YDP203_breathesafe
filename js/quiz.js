function explain(item) {
  return (
    '<p>' +
    item[3] +
    '</p><small>' +
    [item[4]]
      .flat()
      .map(
        (i) => '<a target="_blank" rel="noopener" href="' + refs[i][0] + '">' + refs[i][1] + ' ↗</a>',
      )
      .join('<br>') +
    '</small>'
  )
}
function action(box, label, fn, cls = '') {
  let el = document.createElement('button')
  el.className = cls
  el.textContent = label
  el.onclick = fn
  box.append(el)
  return el
}
let round = 0,
  q = 0,
  score = 0,
  cardNo = 0
function play() {
  game.innerHTML =
    '<p>Round ' +
    (round + 1) +
    ' of 3 · ' +
    (q < 4 ? 'Question ' + (q + 1) + ' of 4' : 'Complete') +
    '</p>'
  if (q === 4) {
    game.innerHTML += '<h2>' + score + ' / 4 correct</h2>'
    action(game, round === 2 ? 'Start again' : 'Next round →', () => {
      round = (round + 1) % 3
      q = score = 0
      play()
    })

    action(game, 'Retry this round', () => {
      window.bsCount('retry')
      q = score = 0
      play()
    })
    return
  }
  let item = bank[round * 4 + q]
  game.innerHTML += '<h2>' + item[0] + '</h2>'
  for (let choice of item[1])
    action(game, choice, () => {
      let ok = choice === item[2]
      window.bsCount('answer', round * 4 + q + 1, item[1].indexOf(choice) + 1)
      if (q === 3) window.bsCount('finish', round + 1, score + Number(ok))
      score += +ok
      window.bsCue(...(ok ? [523, 659, 784] : [440, 392]))
      game.querySelectorAll('button').forEach((b) => b.remove())
      game.innerHTML += '<h3>' + (ok ? 'Correct! ' : 'Answer: ') + item[2] + '</h3>' + explain(item)
      action(game, q === 3 ? 'See score' : 'Next question →', () => {
        q++
        play()
      })
    })
}
play()
function myth(open = false) {
  if (open) window.bsCount('myth', cardNo + 1)
  let item = bank[12 + cardNo],
    box = $('card')
  box.innerHTML = '<p>Card ' + (cardNo + 1) + ' of 8</p><h2>' + item[0] + '</h2>'
  if (open) box.innerHTML += '<h3>' + item[2] + '</h3>' + explain(item) + '<br><br>'
  else action(box, 'Reveal answer', () => myth(true))
  action(
    box,
    '← Previous',
    () => {
      cardNo = (cardNo + 7) % 8
      myth()
    },
    'alt',
  )
  action(
    box,
    'Next →',
    () => {
      cardNo = (cardNo + 1) % 8
      myth()
    },
    'alt',
  )
}
myth()
