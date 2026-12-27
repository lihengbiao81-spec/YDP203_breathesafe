// Inline wardrobe artwork. Each item uses its actual outfit palette, with
// simple cloth folds and the runner's sprout badge. No extra WebGL contexts.
const closetIcons = {
  hanger:
    '<path d="M9 6a3 3 0 1 1 4.6 2.55Q12 9.3 12 11L2.7 17q-1.6 2.6 1.4 2.6h15.8q3 0 1.4-2.6L12 11"/>',
  all: [3, 10, 17]
    .map((x) =>
      [3, 10, 17]
        .map(
          (y) =>
            '<rect x="' +
            x +
            '" y="' +
            y +
            '" width="5" height="5" rx="1.3" stroke="none" fill="currentColor"/>',
        )
        .join(''),
    )
    .join(''),
  tops: '<path d="M8 3Q12 9 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5Z" fill="currentColor" stroke-width="1.4"/>',
  pants:
    '<path d="M6 4h12l2 17h-6l-2-10-2 10H4Z" fill="currentColor" stroke-width="1.5"/><path d="M6 7h12" stroke="#fff" stroke-width="1.4"/>',
  hats: '<path d="M4 14Q4 5 13 5q8 0 8 10l-9 1-7-2Z" fill="currentColor"/><path d="M7 14q-9 3-4 5 6 1 11-3M12 3h2"/><path d="M8 13q-.2-4 4-7" stroke="#fff" stroke-width="1.4"/>',
  shoes:
    '<path d="M2 16q0-2 4-3l6-8q3 4 8 3l2 7q-4 5-18 4-2 0-2-3Z" fill="currentColor"/><path d="m10 9 2.5 2m-5 .5 2.4 2M3 16q11 1 18-3" stroke="#fff" stroke-width="1.5"/>',
  bags: '<path d="M9 6V4a3 2 0 0 1 6 0v2"/><rect x="4.5" y="5.5" width="15" height="16" rx="5" fill="currentColor"/><path d="M8 17v-3h8v3M11 9h2" stroke="#fff" stroke-width="1.6"/>',
  tick: '<path d="m5 12 4.3 4.5L19.5 6.3" stroke-width="3.3"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke-width="2.8"/><path d="M12 14v2" stroke="#fff" stroke-width="2.7"/>',
  left: '<path d="m14.5 6-6 6 6 6" stroke-width="3.2"/>',
  right: '<path d="m9.5 6 6 6-6 6" stroke-width="3.2"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  undo: '<path d="m9 5-6 6 6 6M3 11h11q7 0 7 8"/>',
  off: '<path d="M9 4q3 5 6 0l6 3-2.5 5-2-1M9 4 3 7l2.5 5 2-1v9h4M14 17h7"/>',
  full: '<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/>',
  rotate: '<path d="m18 8 3 4 1-5M21 12c0-6-19-6-19 0 0 4 12 6 17 2M10 4v16" />',
  on: '<path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q6 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="currentColor"/>',
}
function closetIcon(name) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">' +
    closetIcons[name] +
    '</svg>'
  )
}
function garmentArt({ kind, index, look }) {
  const id = 'cloth-' + kind + index
  const fill = 'url(#' + id + ')'
  const hex = (v) => '#' + v.toString(16).padStart(6, '0')
  const cloth = (d, c = fill, more = '') => '<path d="' + d + '" fill="' + c + '" ' + more + '/>'
  const seam = (d, c = '#fff', width = 1.6, opacity = 0.55) =>
    cloth(d, 'none', 'stroke="' + c + '" stroke-width="' + width + '" opacity="' + opacity + '"')
  const dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
  const leaf = (x, y, k) =>
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    k +
    ')">' +
    dot(0, 0, 10, '#fff5c9') +
    cloth('M1 4Q-6 5-7-3Q-2-4 1 1', '#1eac86') +
    cloth('M-1 4Q-1-5 7-6Q8 2-1 4', '#057a77') +
    '</g>'
  const fold = '#23344c'
  const shade = (d, opacity = 0.14) => cloth(d, fold, 'opacity="' + opacity + '"')
  const light = (d, opacity = 0.28) => cloth(d, 'white', 'opacity="' + opacity + '"')
  const pair = (half) => half + '<g transform="translate(100 0) scale(-1 1)">' + half + '</g>'
  let color = look.color,
    art = ''
  if (kind === 'shirt' || kind === 'jacket') {
    const jacket = kind === 'jacket',
      varsity = jacket && index === 2
    if (jacket) color = varsity ? 0x253f6b : 0xece4d4
    const edge = varsity ? '#efc369' : jacket ? '#6ac5b6' : '#ffdc75'
    art = pair(
      cloth(
        jacket
          ? 'M36 18Q21 19 16 37L7 68Q6 72 18 77Q24 80 28 66L38 41Z'
          : 'M37 19Q24 18 18 27L7 43Q11 50 24 54L35 42Z',
        varsity ? '#f6e8cb' : fill,
      ) +
        shade(jacket ? 'M27 32Q26 50 17 75L25 74L35 46Z' : 'M27 29Q25 41 16 51L23 54L33 44Z') +
        seam(
          jacket ? 'M10 65l12 5' : 'M11 41q4 6 14 9',
          jacket ? edge : '#fff',
          jacket ? 4 : 1.4,
          0.77,
        ),
    )
    art += cloth('M36 16L26 22Q23 29 26 43L23 79Q24 86 50 86Q76 86 77 79L74 43Q77 29 74 22L64 16Z')
    art += shade('M27 31Q33 38 30 57L32 68L25 77ZM72 25Q67 34 70 55L66 76L75 80Z', 0.09)
    art += light('M29 26L36 22Q43 33 65 31Q50 38 33 34L29 42Z', 0.12)
    art += seam('M26 77Q50 83 74 77', jacket ? edge : '#fff', jacket ? 4 : 1.5, 0.66)
    art +=
      cloth('M36 16Q50 11 64 16Q52 37 36 16', fold, 'opacity=".58"') +
      seam('M36 17Q50 36 64 17', edge, 4, 0.98)
    if (jacket) {
      art += seam('M50 26V79', '#413649', 3, 0.34) + seam('M51 26V78', '#fffef3', 1.5, 0.9)
      art += pair(seam('M30 65l10-9', fold, 3, 0.4) + seam('M30 66l10-9', '#fff', 1.8, 0.65))
      art += pair(cloth('M35 14L49 25L42 34L32 18Z', varsity ? '#e7bd52' : '#fdfbf2'))
      if (varsity) for (let y = 35; y < 75; y += 10) art += dot(49, y, 1.7, '#fff2b6')
      art += dot(63, 41, 5, edge) + light('M60 39l2 2 4-4-4 7Z', 0.85)
    } else art += leaf(62, 40, 0.64)
  } else if (kind === 'pants') {
    art = cloth(
      'M26 12Q48 15 74 12Q79 29 78 47L81 83Q70 88 57 84L50 44L43 84Q30 88 19 83L22 47Q21 28 26 12',
    )
    art += pair(
      shade('M50 41L42 83L39 84Q44 57 40 44L45 48L48 40Z', 0.21) +
        light('M26 29Q23 49 26 70L30 42L29 27Z', 0.13) +
        seam('M23 32Q36 30 36 20', fold, 2.3, 0.42) +
        seam('M23 34Q36 32 37 21') +
        seam('M22 78Q32 81 42 79', '#fff', 3, 0.23),
    )
    art +=
      shade('M26 12Q50 15 74 12L76 22Q49 24 24 22Z', 0.29) +
      seam('M26 21H74', '#fff', 1.2, 0.45) +
      dot(50, 17, 2.4, '#ffe398')
    art += pair(seam('M33 14V22', '#fff', 3.6, 0.29)) + seam('M49 22V37Q55 36 54 24', fold, 1.5, 0.32)
  } else if (kind === 'hat') {
    color = [0, avatar ? 0x9466da : 0xff573e, 0x3688c2, 0xf7996d][index]
    if (index === 1) {
      art =
        dot(55, 19, 4.9, '#ffbc46') +
        cloth('M12 58Q14 20 53 19Q90 19 92 57Q90 73 52 72L13 66Z') +
        seam('M54 20Q29 26 31 56M54 20Q74 30 74 59', '#fff', 1.4, 0.28) +
        shade('M13 55Q54 48 92 57L91 64L12 64Z') +
        cloth('M12 58Q38 53 71 61Q50 86 8 76Q-1 72 12 58', '#873b4a') +
        cloth('M13 57Q44 52 73 60Q51 82 8 74Q0 70 13 57') +
        seam('M7 70Q40 79 64 62', '#fff', 1.6, 0.55) +
        leaf(47, 40, 0.99)
    } else if (index === 2) {
      art =
        cloth('M21 35Q22 20 49 20Q76 20 78 33L86 67H15Z') +
        seam('M26 30Q53 37 75 28') +
        cloth('M18 47Q50 56 82 47L84 60Q53 72 16 60Z', '#97e7df') +
        cloth('M15 57Q52 68 85 57L95 72Q96 81 50 82Q6 81 5 72Z') +
        seam('M10 71Q50 84 90 71') +
        shade('M10 76Q52 85 90 76Q77 86 48 85Q18 84 10 76')
    } else {
      art =
        dot(50, 15, 10, '#f2d6ba') +
        dot(49, 13, 9, '#fff8e0') +
        cloth('M15 70Q15 22 50 21Q86 23 85 70Z') +
        pair(seam('M31 63Q30 30 47 23M22 58Q25 36 36 30')) +
        seam('M50 24V60') +
        cloth('M14 56Q50 51 86 56Q92 58 88 77Q49 85 12 77Q8 59 14 56', '#db5456') +
        seam('M15 60Q50 56 85 60', '#ffad8a', 4, 1) +
        light('M23 59L27 59L27 76L23 75ZM34 59H38V77H34Z')
    }
  } else if (kind === 'shoe') {
    const trim = hex(look.trim)
    const sneaker =
      shade('M13 73H89L84 80L18 81Z') +
      cloth(
        'M8 67Q7 60 17 57L34 51L48 33L56 32L64 42Q74 47 82 38L87 40L92 67Q78 78 16 76Q7 76 8 67',
      ) +
      (index === 2
        ? cloth('M48 40L50 24L60 23L67 32Q80 34 85 29L88 48Z') +
          seam('M64 35Q76 40 85 35', trim, 4, 0.95)
        : '') +
      shade('M49 34L60 46L43 59L27 54Z') +
      cloth('M8 67Q47 71 89 62L92 70Q76 79 15 77Q8 76 8 67', trim) +
      seam('M11 66Q52 72 89 62', 'white', 3, 0.92) +
      seam('M61 58l10-11m-1 10 9-11', trim, 4, 0.85) +
      seam('M46 39l9 3m-14 2 9 3m-15 2 9 3', '#27af9c', 3.7, 0.98) +
      seam('M15 61q7-3 15-3', '#fff', 2.6, 0.89)
    art =
      '<g transform="translate(23 -11) scale(.79)">' +
      sneaker +
      '</g><g transform="translate(-5 6) scale(.96)">' +
      sneaker +
      '</g>'
  } else {
    color = runnerBags[runnerBag].color
    const trim = hex(runnerBags[runnerBag].trim)
    art =
      seam('M39 25Q37 2 52 7Q64 9 62 24', '#36526a', 6, 1) +
      pair(seam('M27 35Q9 23 16 70Q18 75 28 75', '#35516b', 8, 0.96)) +
      cloth(
        index === 1
          ? 'M20 55Q21 17 50 16Q79 17 80 55Q81 88 50 88Q19 88 20 55'
          : 'M19 42Q18 15 49 15Q80 15 81 42V75Q80 87 67 87H33Q19 87 19 75Z',
      ) +
      seam('M24 48Q24 21 50 21Q76 21 76 48') +
      shade('M23 49Q26 55 77 53L74 69Q52 82 28 74Z')
    if (index === 2)
      art +=
        cloth('M19 24Q50 19 81 24L76 45Q49 53 24 45Z', trim) +
        pair(seam('M35 25V55', fold, 6, 0.82) + seam('M33 44h5', '#fff', 3, 1))
    else if (index === 0)
      art += cloth('M25 40Q25 26 49 25Q75 25 75 40V51H25Z', '#169990') + leaf(50, 39, 0.83)
    art +=
      cloth('M25 62Q25 55 33 55H67Q75 55 75 62V73Q75 79 67 79H33Q25 79 25 73Z', trim) +
      seam('M29 63H71', fold, 2.5, 0.54) +
      seam('M63 64l2 6', 'white', 3, 0.95)
  }
  const base = hex(color)
  const c = (t) =>
    '#' +
    new T.Color(color).lerp(new T.Color(t > 0 ? 0xffffff : 0x14112b), Math.abs(t)).getHexString()
  return (
    '<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs><linearGradient id="' +
    id +
    '" x1=".16" y1="0" x2=".58" y2="1"><stop stop-color="' +
    c(0.22) +
    '"/><stop offset=".45" stop-color="' +
    base +
    '"/><stop offset="1" stop-color="' +
    c(-0.33) +
    '"/></linearGradient></defs>' +
    art +
    '</svg>'
  )
}
