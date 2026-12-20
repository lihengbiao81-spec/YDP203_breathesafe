const triggerTips = {
  Bed: [
    'Dust mites',
    'Dust mites can live in bedding. If they trigger your asthma, wash your sheets regularly.',
  ],
  Perfume: ['Strong scents', 'Perfume can irritate sensitive airways. Try a fragrance-free product.'],
  Spray: [
    'Cleaning sprays',
    'Some cleaning sprays can trigger asthma symptoms. Try a fragrance-free cleaner applied with a cloth.',
  ],
  Window: [
    'Outdoor air pollution',
    'Haze can enter through open windows. Close the louvres when outdoor air is poor.',
  ],
  Mould: [
    'Mould',
    'Damp walls help mould grow. Mould can trigger asthma. Report leaks to your hostel office.',
  ],
  Bin: [
    'Cockroaches',
    'Food scraps attract cockroaches. Their droppings can trigger asthma in sensitive people. Keep the lid closed and empty the bin often.',
  ],
  Smoke: [
    'Second-hand smoke',
    'Breathing someone else’s cigarette smoke can trigger asthma. Ask roommates and visitors to keep the room smoke-free.',
  ],
  Bus: ['Exhaust fumes', 'Vehicle exhaust can trigger asthma symptoms. Wait away from running engines.'],
  Trainers: [
    'Exercise',
    'Exercise can trigger symptoms, especially if asthma is poorly controlled. Stay active, warm up and move indoors during haze.',
  ],
}
s.care = s.care || {}
const roomCare = {
  Smoke: [
    'Clear the ashtray',
    'The cold cigarette ends are gone. Removing an ashtray alone cannot stop second-hand smoke. Keep the room smoke-free.',
  ],
  Bed: ['Wash bedding', 'Fresh sheets! Regular washing helps reduce dust mite allergens.'],
  Bin: [
    'Empty & close bin',
    'Food scraps are gone. Keep food sealed and the lid closed to discourage pests.',
  ],
  Mould: [
    'Report the leak',
    'Repair request marked in the game. Tell your hostel office about damp walls in real life. The leak still needs fixing.',
  ],
  Spray: [
    'Swap for a cloth',
    'Spray put away. A damp cloth can pick up dust without spraying cleaner into the air.',
  ],
  Perfume: [
    'Choose unscented soap',
    'The perfume is put away. Choose fragrance-free products if scents trigger symptoms.',
  ],
}
function careAction(k) {
  const [label, result] = roomCare[k],
    was = !!s.care[k]
  if (was) $('note').textContent = result
  choice(was ? 'Undo change' : label, () => {
    s.care[k] = !was
    if (!was) parent.bsCount('care')
    tell(was ? triggerTips[k][1] : result)
    careAction(k)
    tip(k)
    paint()
    const target = $('after' + k)
    if (!was && target.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 430 })
  })
}
function tip(k) {
  const [title, body] = triggerTips[k]
  if (!Array.isArray(s.foundTriggers)) s.foundTriggers = []
  if (!s.foundTriggers.includes(k)) {
    s.foundTriggers.push(k)
    parent.bsCount('discover', Object.keys(triggerTips).indexOf(k) + 1)
  }
  const h = document.createElement('strong')
  h.style.cssText = 'display:block;color:#086663;font-size:13px;margin-bottom:3px'
  h.textContent =
    (k === 'Bed' ? ['Batik', 'Terracotta', 'Cool blue'][s.bed] + ' · ' : '') +
    title +
    ' · ' +
    s.foundTriggers.length +
    '/9 found'
  $('note').prepend(h)
}
function play(k) {
  if (k === 'Book') {
    parent.dispatchEvent(new parent.Event('bs-open-guide'))
    return
  }
  selected = k
  roomFX(k)
  if (triggerTips[k] && !['Window', 'Bed', 'Trainers'].includes(k)) {
    tell(triggerTips[k][1])
    if (k === 'Bus') choice('Check API', () => play('Phone'))
  } else
    switch (k) {
      case 'Window':
        s.closed = !s.closed
        if (s.scene === 1) {
          roomAir()
          break
        }
        tell(
          s.closed
            ? 'Louvres closed. This helps keep haze particles out.'
            : 'Louvres open. ' + triggerTips.Window[1],
        )
        break
      case 'Fan':
        s.fan = !s.fan
        if (s.fan) {
          start()
        }
        tell(
          s.fan && explicitMute
            ? 'Fan on · Sound is muted. Tap Sound off to enable audio.'
            : s.fan && s.ambient === false
              ? 'Fan on · Ambient sounds off.'
              : s.fan
                ? 'The fan moves air around the room. It doesn’t filter haze.'
                : 'The fan winds down.',
        )
        break
      case 'Phone':
        phone()
        break
      case 'Bag':
        bag()
        break
      case 'Lamp':
        s.lamp = !s.lamp
        tell(
          s.lamp
            ? 'A warm pool of light on your desk.'
            : s.scene === 3
              ? 'The campus is asleep. Even the group chat has gone quiet.'
              : 'The lamp clicks off.',
          !s.lamp && s.scene === 3 ? 'hill' : null,
        )
        break
      case 'Bed':
        s.bed = (s.bed + 1) % 3
        tell(triggerTips.Bed[1])
        break
      case 'Poster':
        s.poster = (s.poster + 1) % 3
        tell('A postcard from ' + ['Penang', 'Balik Pulau', 'Bukit Bendera'][s.poster] + '.')
        break
      case 'Plant':
        s.plant = Math.min(3, s.plant + 1)
        tell(
          s.plant === 3 ? 'A little yellow bloom by the window.' : 'A drop of water for the windowsill.',
          s.plant === 3 ? 'flower' : null,
        )
        break
      case 'Laptop':
        openFM(true)
        break
      case 'Radio':
        openFM(isOnline)
        break
      case 'Purifier':
        s.pure = !s.pure
        if (s.pure) {
          start()
        }
        if (s.scene === 1) {
          roomAir()
          break
        }
        tell(
          s.pure
            ? 'Filter on. The outdoor reading on your phone stays the same.'
            : 'The purifier goes quiet.',
        )
        break
      case 'Trainers':
        tell(triggerTips.Trainers[1])
        choice('Futsal invite', invite)
        break
    }
  if (roomCare[k]) careAction(k)
  if (triggerTips[k]) tip(k)
  paint()
}
document.querySelectorAll('[data-k]').forEach((el) => {
  const b = document.createElement('button')
  b.textContent =
    { Smoke: 'Ashtray', Mould: 'Damp wall', Spray: 'Cleaning spray', Trainers: 'Running shoes' }[
      el.dataset.k
    ] || el.dataset.k
  b.onclick = () => play(el.dataset.k)
  $('tools24').appendChild(b)
})
