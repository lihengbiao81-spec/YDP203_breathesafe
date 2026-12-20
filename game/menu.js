function menu() {
  daily = false
  resetMotion()
  endless = false
  d = 0
  lane = jump = slide = hit = 0
  player.position.set(0, 0, 0)
  indoor = false
  ui(
    'menu',
    '<div class=tag>RUNNER · LV. ' +
      runnerLevel() +
      '</div><div id=station></div><button id=runnerOpen type=button aria-label="Customize your 3D runner">✦ Tap your runner to customize</button>',
  )
  $('runnerOpen').onclick = () => lockerMenu()
  const dailyBtn = btn('Daily challenge · 570 m →', () => instructions(false, true), true)
  dailyBtn.className = 'dailyBtn'
  const badge = document.createElement('small')
  dailyBtn.append(badge)
  function refreshBadge() {
    const pb = personal(todayMY())
    badge.textContent = pb ? 'Best · ' + pb + ' pts' : '570 m →'
  }
  refreshBadge()
  dailyBtn.onfocus = refreshBadge
  dailyBtn.id = 'dailyRun'
  btn('∞  Endless run' + (record ? ' · Best ' + record + ' m' : ''), () =>
    instructions(true),
  ).style.cssText = 'background:#ffda80;color:#0a3746;font-weight:850'
  btn('Leaderboard', () => ranking(menu))
  showAir()
  air()
}
setInterval(() => {
  const btn = $('dailyRun')
  if (btn) btn.onfocus()
}, 30000)
function instructions(infinite = false, challenge = false) {
  daily = challenge
  endless = infinite
  ui(
    'guide',
    endless
      ? '<div class=tag>∞ ENDLESS RUN</div><h2>How far can you go?</h2><p>Swipe left or right to avoid dust, exhaust and smoke. Swipe up to jump. Swipe down to slide or land early. You can also use the arrows.</p><p>The pace builds from 1× to 2.5× as you run. One collision ends your streak.</p><small>Best on this device · ' +
          record +
          ' m</small>'
      : '<div class=tag>HOW TO PLAY · 570 M</div><h2>Make it to class</h2><p>← → Switch lanes to collect gold rings and avoid dust, exhaust and smoke. Jump ↑ over low barriers. Slide ↓ under high ones. In the air, ↓ lands early.</p><p>Swipe, tap the arrows or use WASD. Finish all 570 m for 900 bonus points. One collision ends your run. Each attempt has a new route.</p><small>Virtual run only. Follow your asthma plan in real life. Anonymous starts and scores are recorded for campaign evaluation. Only a nickname you submit will be public.</small>',
  )
  if (daily) {
    const day = todayMY(),
      pb = personal(day)
    panel.querySelector('.tag').textContent = 'DAILY CHALLENGE · ' + day + ' MYT'
    panel.querySelector('h2').textContent = 'One route for everyone'
    panel.querySelectorAll('p')[1].textContent =
      'Finish 570 m and collect all 15 safety items and 30 hazards. Build your score multiplier by avoiding obstacles. One collision ends your run. Retry until midnight in Malaysia.'
    panel
      .querySelector('h2')
      .insertAdjacentHTML(
        'afterend',
        '<div class=dailyMark>' +
          (pb ? 'Your best today · ' + pb + ' pts' : 'Same obstacles and items on every attempt.') +
          '</div>',
      )
  }
  btn('Let’s go', start, true)
  if (daily) {
    btn('Today’s top 10', () => ranking(() => instructions(false, true)))
    btn('Challenge a friend ↗', invite).dataset.invite = 'yes'
  }
  btn('Back', menu)
}
async function invite() {
  const url = location.origin + location.pathname + '?daily=1'
  try {
    if (navigator.share)
      await navigator.share({
        title: 'BreatheSafe DASH',
        text: 'Can you beat today’s 570 m campus run?',
        url,
      })
    else {
      await navigator.clipboard.writeText(url)
      const b = panel.querySelector('[data-invite]')
      if (b) b.textContent = 'Link copied ✓'
    }
  } catch (e) {
    if (e.name !== 'AbortError') prompt('Copy the daily challenge link', url)
  }
}
function toast(t, len = 1.45) {
  $('safetyHint').hidden = true
  $('tip').innerHTML = '<span>' + t + '</span>'
  toastEnd = clock + len
}
let safetyUntil = 0,
  safetyNext = 0,
  safetyZone = -1
const safetyMessages = [
  'Before heading out, check the local air-quality reading.',
  'Haze can trigger asthma symptoms. Follow your asthma action plan.',
  'Poor air quality? Reduce strenuous outdoor activity.',
  'A covered walkway is not protection from polluted outdoor air.',
  'If you have asthma, keep your prescribed reliever accessible.',
]
function safetyCue(previous, current) {
  const distance = endless ? current % 520 : current
  const prior = endless ? previous % 520 : previous
  const inside = indoor || (endless ? distance >= 280 : distance >= 300)
  const wasInside = indoor || (endless ? prior >= 280 : prior >= 300)
  const zone = endless ? Math.floor(current / 520) : 0
  if (zone !== safetyZone) {
    safetyZone = zone
    safetyNext = 180
  }
  let message = null
  if (!wasInside && inside) message = 'Poor air quality? Reduce outdoor activity when possible.'
  else if (wasInside && !inside) message = 'Back outdoors? Check the air quality before heading out.'
  else if (distance >= safetyNext && distance >= 180) {
    const index = Math.floor(distance / 115)
    message = safetyMessages[index % safetyMessages.length]
    safetyNext = distance + 230
  }
  if (message && clock >= safetyUntil && clock >= toastEnd) {
    const hint = $('safetyHint')
    hint.textContent = message
    hint.hidden = false
    safetyUntil = clock + 2.8
  }
  if (clock >= safetyUntil || clock < toastEnd) $('safetyHint').hidden = true
}
