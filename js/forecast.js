const $ = (id) => document.getElementById(id),
  place = $('place'),
  game = $('game')
for (let row of 'USM · Gelugor|5.36,100.30;George Town|5.414,100.329;Bayan Lepas|5.296,100.26;Balik Pulau|5.35,100.23;Butterworth|5.40,100.37;Bukit Mertajam|5.36,100.46;Nibong Tebal|5.17,100.48;Batu Ferringhi|5.47,100.25;Kangar|6.44,100.2;Alor Setar|6.12,100.37;Sungai Petani|5.65,100.49;Langkawi · Kuah|6.32,99.85;Ipoh|4.6,101.09;Taiping|4.85,100.74;Kuala Lumpur|3.14,101.69;Petaling Jaya|3.11,101.61;Shah Alam|3.07,101.52;Klang|3.04,101.45;Putrajaya|2.93,101.69;Seremban|2.73,101.94;Melaka|2.19,102.25;Johor Bahru|1.49,103.74;Muar|2.04,102.57;Kuantan|3.81,103.33;Kuala Terengganu|5.33,103.14;Kota Bharu|6.13,102.24;Kuching|1.55,110.35;Sibu|2.29,111.83;Miri|4.4,113.99;Bintulu|3.17,113.04;Kota Kinabalu|5.98,116.07;Sandakan|5.84,118.12;Tawau|4.25,117.89;Labuan|5.28,115.24'.split(
  ';',
))
  place.add(new Option(...row.split('|')))
let locationSeq = 0
// Only an explicit selection or refresh supersedes pending GPS. Background updates keep it active.
function selectPoint() {
  locationSeq++
  return syncPoint()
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
        syncPoint()
      },
      fail,
      { timeout: 9000 },
    )
  } catch {
    fail()
  }
}
