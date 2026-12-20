function paint() {
  for (const k of Object.keys(roomCare)) {
    const clean = !!s.care[k]
    if ($('before' + k)) $('before' + k).setAttribute('display', clean ? 'none' : 'inline')
    $('after' + k).setAttribute('display', clean ? 'inline' : 'none')
  }
  let i = s.scene
  surface.style.touchAction = i === 2 && innerWidth >= 980 ? 'none' : 'pan-y pinch-zoom'
  $('bird').style.opacity = i === 0 ? 1 : 0
  $('rays').style.opacity = i === 0 ? 0.26 : 0
  $('lit').style.opacity = $('stars24').style.opacity = i === 3 ? 1 : 0
  $('clouds').style.opacity = i === 3 ? 0 : 0.65
  $('chime').style.animationPlayState = !s.closed || s.fan ? 'running' : 'paused'
  $('fronds').style.animationPlayState = !s.closed || s.fan ? 'running' : 'paused'
  $('musicGlow').setAttribute('opacity', isOnline ? 1 : 0)
  $('needle').style.animationPlayState = s.radio || isOnline ? 'running' : 'paused'
  $('sun').style.opacity = [1, 0.55, 0, 1][i]
  $('sun').setAttribute('r', i === 3 ? 10 : 20)
  document.querySelectorAll('nav button').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
  $('topSky').setAttribute('stop-color', ['#75cddb', '#d6b28b', '#577e99', '#1c2c58'][i])
  $('lowSky').setAttribute('stop-color', ['#ffedbc', '#ffe3bb', '#b5cdd0', '#93748e'][i])
  $('shade').style.opacity = [0, 0.09, 0.19, 0.54][i]
  $('mist').style.opacity = i === 1 ? 0.74 : 0
  $('drops').style.opacity = i === 2 ? 0.8 : 0
  $('glass').style.opacity = s.closed ? 0.36 : 0.04
  $('fanRotor').style.animationPlayState = s.fan ? 'running' : 'paused'
  $('light').style.opacity = s.lamp ? 0.82 : 0
  $('flower').style.opacity = s.plant / 3
  const label = $('place'),
    words = ['PENANG', 'BALIK PULAU', 'BUKIT BENDERA'][s.poster].split(' ')
  label.textContent = ''
  label.setAttribute('font-size', words.length === 1 ? 12 : 10)
  words.forEach((word, index) => {
    const row = document.createElementNS('http://www.w3.org/2000/svg', 'tspan')
    row.setAttribute('x', '304.5')
    row.setAttribute('y', words.length === 1 ? 190 : 183 + index * 11)
    row.textContent = word
    label.appendChild(row)
  })
  $('print').style.fill = ['#efa675', '#88cfc1', '#b1a5d4'][s.poster]
  $('blanket').style.fill = ['url(#weave)', '#df865a', '#7398ba'][s.bed]
  $('power').style.fill = s.pure ? '#28ce9e' : '#648282'
  $('led').style.fill = isOnline ? '#80ffda' : s.radio ? '#ff8156' : '#666'
  mix()
  saveRoom()
}
function tell(msg, secret) {
  if (secret && !s.seen.includes(secret)) {
    s.seen.push(secret)
    msg += ' ✦'
  }
  $('note').textContent = msg
  $('choices').textContent = ''
}
function choice(label, fn, checked) {
  let b = document.createElement('button')
  b.textContent = label
  b.onclick = fn
  if (checked !== undefined) b.setAttribute('aria-pressed', checked)
  $('choices').appendChild(b)
}
