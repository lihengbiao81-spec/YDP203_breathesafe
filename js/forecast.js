const $ = (id) => document.getElementById(id),
  place = $('place'),
  out = $('out'),
  game = $('game')
for (let row of 'USM · Gelugor|5.36,100.30;George Town|5.414,100.329;Bayan Lepas|5.296,100.26;Balik Pulau|5.35,100.23;Butterworth|5.40,100.37;Bukit Mertajam|5.36,100.46;Nibong Tebal|5.17,100.48;Batu Ferringhi|5.47,100.25;Kangar|6.44,100.2;Alor Setar|6.12,100.37;Sungai Petani|5.65,100.49;Langkawi · Kuah|6.32,99.85;Ipoh|4.6,101.09;Taiping|4.85,100.74;Kuala Lumpur|3.14,101.69;Petaling Jaya|3.11,101.61;Shah Alam|3.07,101.52;Klang|3.04,101.45;Putrajaya|2.93,101.69;Seremban|2.73,101.94;Melaka|2.19,102.25;Johor Bahru|1.49,103.74;Muar|2.04,102.57;Kuantan|3.81,103.33;Kuala Terengganu|5.33,103.14;Kota Bharu|6.13,102.24;Kuching|1.55,110.35;Sibu|2.29,111.83;Miri|4.4,113.99;Bintulu|3.17,113.04;Kota Kinabalu|5.98,116.07;Sandakan|5.84,118.12;Tawau|4.25,117.89;Labuan|5.28,115.24'.split(
  ';',
))
  place.add(new Option(...row.split('|')))
let seq = 0,
  locationSeq = 0
const keys = [
    'us_aqi',
    'pm2_5',
    'pm10',
    'ozone',
    'nitrogen_dioxide',
    'sulphur_dioxide',
    'carbon_monoxide',
  ],
  names = ['US AQI', 'PM₂.₅', 'PM₁₀', 'O₃', 'NO₂', 'SO₂', 'CO']
function grade(x) {
  return [
    'Good',
    'Moderate',
    'Unhealthy for sensitive groups',
    'Unhealthy',
    'Very unhealthy',
    'Hazardous',
  ][[50, 100, 150, 200, 300].filter((t) => x > t).length]
}
async function load() {
  syncPoint()
  $('whereForecast').textContent = place.selectedOptions[0].textContent
  let n = ++seq,
    [lat, lon] = place.value.split(',')
  out.textContent = 'Checking air quality…'
  try {
    let r = await fetch(
      'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' +
        lat +
        '&longitude=' +
        lon +
        '&hourly=' +
        keys.join(',') +
        '&timezone=Asia%2FKuala_Lumpur&past_days=1&forecast_days=4',
      { signal: AbortSignal.timeout?.(12000) },
    )
    if (!r.ok) throw Error()
    let h = (await r.json()).hourly,
      now = new Date(Date.now() + 28800000).toISOString().slice(0, 13) + ':00',
      start = h.time.indexOf(now)
    if (n !== seq) return
    if (start < 0 || !Number.isFinite(h.us_aqi[start])) throw Error()
    let x = Math.round(h.us_aqi[start])
    out.innerHTML =
      '<small>US AQI · ' +
      now.replace('T', ' ') +
      ' MYT · Estimated</small><div><strong>' +
      x +
      '</strong> &nbsp; <b>' +
      grade(x) +
      '</b></div><p>' +
      (x > 100
        ? 'Consider moving outdoor exercise indoors. Follow local alerts and your asthma action plan.'
        : 'Check how you feel and follow your asthma action plan before exercise.') +
      '</p><small>Pollutant concentrations · µg/m³</small><div class=metrics>' +
      keys
        .map((k, i) =>
          i ? '<div><small>' + names[i] + '</small><br><b>' + (h[k]?.[start] ?? '—') + '</b></div>' : '',
        )
        .join('') +
      '</div><div class=row><h3>Hourly trend</h3><select id=period aria-label="Time period"><option value="0">Next 24 hours</option><option value="-24">Previous 24 hours</option><option value="24">24–48 hours ahead</option><option value="48">48–72 hours ahead</option></select></div><select id=chartPollutant aria-label="Chart pollutant">' +
      names.map((t) => '<option>' + t + '</option>').join('') +
      '</select><div id=bars class=chart></div><div id=ticks style="display:flex;justify-content:space-between;font-size:12px"></div><p id=reading></p><small>Select a bar to see the hourly estimate. Gaps indicate missing data.</small>'
    function chart() {
      let a = start + Number($('period').value),
        j = $('chartPollutant').selectedIndex,
        values = h[keys[j]]?.slice(a, a + 24) || [],
        max = Math.max(1, ...values.filter(Number.isFinite))
      $('bars').textContent = ''
      values.forEach((v, i) => {
        let b = document.createElement('button'),
          t = h.time[a + i].replace('T', ' '),
          s =
            t +
            ' · ' +
            names[j] +
            ' ' +
            (Number.isFinite(v)
              ? j
                ? v + ' µg/m³'
                : Math.round(v) + ' · ' + grade(Math.round(v))
              : 'unavailable')
        b.title = s
        b.setAttribute('aria-label', s)
        b.style.height = Number.isFinite(v) ? Math.max(3, (v / max) * 100) + '%' : '0'
        b.onclick = () => {
          for (let el of $('bars').children) el.setAttribute('aria-pressed', el === b)
          $('reading').textContent = s
        }
        $('bars').append(b)
      })
      $('ticks').innerHTML = [0, 6, 12, 18, 23]
        .map((i) => '<span>' + h.time[a + i].slice(11) + '</span>')
        .join('')
      $('reading').textContent = 'No data'
      $('bars').firstChild?.click()
    }
    $('period').onchange = $('chartPollutant').onchange = chart
    chart()
  } catch {
    if (n === seq)
      out.innerHTML =
        '<b>Air estimates unavailable</b><br>Try refreshing or <a href="https://eqms.doe.gov.my/apims/main/">check official readings on APIMS ↗</a>.'
  }
}
// Only an explicit selection or refresh supersedes pending GPS. Background updates keep it active.
function selectPoint() {
  locationSeq++
  return load()
}
place.onchange = selectPoint
$('loc').onclick = () => {
  let n = ++locationSeq
  statusBox.textContent = 'Locating…'
  function fail() {
    if (n === locationSeq) statusBox.textContent = 'Location unavailable. Choose a town or tap Refresh.'
  }
  if (!navigator.geolocation) return fail()
  try {
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        if (n !== locationSeq) return
        if (c.latitude < 0 || c.latitude > 9 || c.longitude < 98 || c.longitude > 121) return fail()
        $('gps')?.remove()
        let o = new Option('My location', c.latitude.toFixed(2) + ',' + c.longitude.toFixed(2))
        o.id = 'gps'
        place.add(o)
        o.selected = true
        load()
      },
      fail,
      { timeout: 9000 },
    )
  } catch {
    fail()
  }
}
