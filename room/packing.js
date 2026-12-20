const scenes = [
  '7:30 am · The bus is here. Your first class starts in half an hour.',
  'Haze can trigger asthma symptoms. Tap the phone for the selected station’s air reading.',
  '3:30 pm · Hujan lagi! Draw on the glass or tap to close the louvres.',
  '2:00 am · One lamp is still on across campus. Still studying?',
]
document.querySelectorAll('nav button').forEach(
  (b, i) =>
    (b.onclick = () => {
      selected = ''
      s.scene = i
      if (ac && [0, 2, 3].includes(i)) restartFX[[3, 0, 5, 4][i]]()
      $('writing').textContent = ''
      lesson(i)
      tone([12, 7, 4, 0][i])
      paint()
    }),
)
function lesson(i) {
  selected = ''
  if (i === 0) {
    tell(
      '7:30 am · You have asthma and a long walk to class. Clear skies alone can’t tell you the air quality. Check the phone before leaving.',
    )
    choice('Check station API', () => play('Phone'))
    choice('Pack for class', () => play('Bag'))
  } else if (i === 1) roomAir()
  else if (i === 2) {
    tell(
      '3:30 pm · Hujan lagi! Draw on the glass. Rain alone doesn’t confirm the haze has cleared. Check the latest reading before outdoor sport.',
    )
    choice('Read futsal invite', invite)
    choice('Check API', () => play('Phone'))
  } else {
    tell(
      'Night · A cough or wheeze after a hazy day can be an asthma warning sign. What did your clinician advise for worsening symptoms?',
    )
    choice('Open action plan', plan)
  }
}
function plan() {
  selected = ''
  tell(
    'Follow your own written asthma plan for symptoms and medicines. If breathing is severely difficult or you can’t speak normally, get emergency help immediately.',
  )
  choice('Where is my plan?', () => play('Bag'))
  choice('Review my bag', review)
}
function roomAir() {
  selected = ''
  tell(
    !s.closed
      ? 'Haze · Smoke particles can irritate airways and trigger asthma symptoms. The window is open. How could you reduce smoke coming in?'
      : !s.pure
        ? 'Closed louvres limit smoke entry, but particles can remain indoors. A fan moves air without filtering it. Try the purifier.'
        : 'A suitably sized HEPA purifier can reduce indoor particles. If the room gets too hot, move to a cooler space with cleaner air.',
  )
  if (!s.closed) choice('Close louvres', () => play('Window'))
  else if (!s.pure) choice('Start purifier', () => play('Purifier'))
  choice('Futsal invite', invite)
  choice('Check API', () => play('Phone'))
}
function invite() {
  selected = ''
  tell(
    'Practice scenario · API 145 (Unhealthy). “Futsal petang ni?” A friend wants to play outdoors. What would you suggest?',
    'chat',
  )
  choice('Postpone', () => reply(true))
  choice('Play as planned', () => reply(false))
}
function reply(later) {
  tell(
    later
      ? 'Postponing reduces exposure. Check the latest API again before rescheduling, or meet in a cleaner indoor space.'
      : 'Hard exercise makes you breathe more air and inhale more smoke. With asthma, avoid strenuous outdoor activity in this haze. Suggest another time.',
  )
  choice('Check actual station', () => play('Phone'))
  choice('View action plan', plan)
}
function phone() {
  selected = 'Phone'
  let n = station && station.API != null && String(station.API).trim() !== '' ? Number(station.API) : NaN
  let valid = Number.isFinite(n) && n >= 0
  tell(
    valid
      ? 'API ' +
          n +
          ' · ' +
          (n <= 50
            ? 'Good'
            : n <= 100
              ? 'Moderate'
              : n <= 200
                ? 'Unhealthy'
                : n <= 300
                  ? 'Very unhealthy'
                  : 'Hazardous') +
          ' · ' +
          station.STATION_LOCATION +
          ' · ' +
          (Number(station.DATETIME) > 0
            ? new Date(Number(station.DATETIME)).toLocaleString('en-GB', {
                timeZone: 'Asia/Kuala_Lumpur',
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              }) + ' MYT'
            : 'Time unavailable') +
          '. ' +
          (n > 100
            ? 'Avoid strenuous outdoor activity and follow local advisories.'
            : 'Watch for symptoms even at lower readings. Check the timestamp before leaving.')
      : 'No station reading available. Check APIMS before leaving. The illustrated weather is a simulation.',
  )
  choice('Pack for class', () => play('Bag'))
  choice('Futsal invite', invite)
  choice('Emergency contacts', () => parent.dispatchEvent(new parent.Event('bs-campus-help')))
  if (!valid)
    choice('APIMS', () => window.open('https://eqms.doe.gov.my/apims/main/', '_blank', 'noopener'))
}
function review() {
  selected = ''
  let missing = ['Prescribed inhaler', 'Asthma action plan'].filter((x) => !s.bag.includes(x))
  tell(
    missing.length
      ? 'Before leaving · Missing from this practice bag: ' +
          missing.join(' + ') +
          '. Keep your prescribed reliever accessible and know where to find your plan.'
      : 'Your practice bag includes the inhaler and plan. Keep your reliever within reach. Packing it doesn’t make outdoor exercise in haze safe.',
  )
  choice('Edit bag', () => play('Bag'))
  choice('Check API', () => play('Phone'))
  choice('Symptoms at night', plan)
}
function receiveStation(current) {
  station = current
  if (selected === 'Phone') phone()
}
function bag(info) {
  selected = 'Bag'
  tell(
    info ||
      'Pack for class · ' +
        s.bag.length +
        (s.bag.length === 1 ? ' item' : ' items') +
        '. Tap again to put something back.',
  )
  ;['Student ID', 'Water', 'Prescribed inhaler', 'Asthma action plan', 'Umbrella', 'Mask'].forEach((x) =>
    choice(
      x,
      () => {
        s.bag = s.bag.includes(x) ? s.bag.filter((y) => y !== x) : s.bag.concat(x)
        tone(7 + s.bag.length)
        bag(
          !s.bag.includes(x)
            ? 'Removed: ' + x + '. Review your bag before leaving.'
            : {
                'Student ID':
                  'Your ID gets you into the library. Consider a cooler indoor study spot with cleaner air on hazy days.',
                Water: 'Water helps with hydration. It cannot replace asthma medicine.',
                'Prescribed inhaler':
                  'Keep your prescribed reliever easy to reach. Use it according to your asthma action plan.',
                'Asthma action plan':
                  'Your written plan explains how to respond to symptoms, use medicines and get help.',
                Umbrella:
                  'Ready for a Penang downpour. An umbrella offers no protection from airborne smoke.',
                Mask: 'A well-fitting N95 can filter smoke particles. It can make breathing harder. Ask your clinician about use with asthma. Reduce exposure first.',
              }[x],
        )
        saveRoom()
      },
      s.bag.includes(x),
    ),
  )
  choice('Review before leaving', review)
}
