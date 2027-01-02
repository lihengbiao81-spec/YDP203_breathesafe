for (const field of ['bsFrom', 'bsTo'])
  el(field).addEventListener('input', () => {
    seq++
    discardPoster()
    status.textContent = 'Apply your dates to refresh all three posters.'
  })
let posterData = null,
  posterURL = ''
function discardPoster() {
  posterData = null
  if (posterURL) URL.revokeObjectURL(posterURL)
  posterURL = ''
  el('bsImage').removeAttribute('src')
  el('bsPNG').removeAttribute('href')
  el('bsPreview').hidden = true
}
el('bsHide').onclick = () => (el('bsPreview').hidden = true)
el('bsExport').onclick = () => exportEvidence(false)
el('bsImpact').onclick = () => exportEvidence(true)
el('bsDashPoster').onclick = () => exportEvidence('dash')
async function exportEvidence(impact) {
  const d = posterData
  if (!d || !key) {
    status.textContent = 'Apply the dates to load a report first.'
    return
  }
  if (d.filter !== el('bsFrom').value + '|' + el('bsTo').value) {
    status.textContent = 'Apply your new dates before exporting.'
    return
  }
  const dashPoster = impact === 'dash'
  const btn = el(dashPoster ? 'bsDashPoster' : impact ? 'bsImpact' : 'bsExport')
  btn.disabled = true
  status.textContent = 'Creating poster…'
  try {
    if (document.fonts) await document.fonts.ready
    if (d !== posterData) return
    const canvas = document.createElement('canvas')
    canvas.width = 1600
    canvas.height = 2000
    const c = canvas.getContext('2d')
    c.scale(2, 2)
    const ink = '#103c4e',
      teal = '#087977',
      bg = '#f4faf7',
      cream = '#ffcf72',
      white = '#ffffff'
    function box(x, y, w, h, r, color) {
      c.fillStyle = color
      c.beginPath()
      c.moveTo(x + r, y)
      c.arcTo(x + w, y, x + w, y + h, r)
      c.arcTo(x + w, y + h, x, y + h, r)
      c.arcTo(x, y + h, x, y, r)
      c.arcTo(x, y, x + w, y, r)
      c.fill()
    }
    function text(t, x, y, size, max, col = ink, weight = 600) {
      c.fillStyle = col
      c.font = weight + ' ' + size + 'px Poppins, Arial, sans-serif'
      while (c.measureText(String(t)).width > max && size > 11) {
        size--
        c.font = weight + ' ' + size + 'px Poppins, Arial, sans-serif'
      }
      c.fillText(String(t), x, y, max)
    }
    const dark = impact === true
    const navy = dark ? '#193b4a' : '#103b4b', mint = '#dbf4ee', gold = '#ffcf73'
    const paper = dark ? navy : mint, primary = dark ? white : navy
    const accent = dark ? '#a9d4c4' : '#087779'
    const w = 800
    const mark = document.querySelector('header .brand svg').cloneNode(true)
    mark.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    mark.setAttribute('width', '200')
    mark.setAttribute('height', '200')
    async function loadMark(src) {
      const image = new Image()
      image.src = src
      await image.decode()
      return image
    }
    const [brand, school, centre] = await Promise.all([
      loadMark('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(mark))),
      loadMark('assets/communication.webp'), loadMark('assets/sejahtera.webp'),
      ...[400, 600, 700, 800].map(weight => document.fonts?.load(weight + ' 32px Poppins').catch(() => []))
    ])
    if (d !== posterData) return
    function fit(image,x,y,width,height) {
      const scale = Math.min(width/image.width,height/image.height)
      const iw = scale*image.width, ih = scale*image.height
      c.drawImage(image,x+(width-iw)/2,y+(height-ih)/2,iw,ih)
    }
    function dot(x,y,r,color) {
      c.fillStyle=color
      c.beginPath()
      c.arc(x,y,r,0,Math.PI*2)
      c.fill()
    }
    function stroke(path,color,width) {
      c.strokeStyle=color
      c.lineWidth=width
      c.lineCap='round'
      c.lineJoin='round'
      c.stroke(new Path2D(path))
    }
    c.fillStyle=paper
    c.fillRect(0,0,w,1000)
    fit(brand,46,38,64,64)
    text('BreatheSafe',122,83,36,250,primary,700)
    box(402,28,352,84,17,white)
    // The school artwork sits inside a wide banner. Use the same crop as About Us.
    c.drawImage(school,school.width*.325,school.height*.299,school.width*.371,school.height*.349,414,37,184,66)
    box(611,45,1.5,50,0,'#d8ede8')
    fit(centre,623,40,119,60)
    text('ASTHMA & HAZE AWARENESS',48,158,18,398,accent,700)
    c.textAlign='right'
    text(d.range + '  ·  MYT',752,158,16,308,primary,500)
    c.textAlign='left'
    const title = dashPoster ? ['Campus Dash','Ready to run?'] : impact
      ? ['Haze quiz','How did we do?'] : ['Our website','Who visited?']
    text(title[0],44,239,69,510,primary,800)
    text(title[1],44,310,65,503,accent,700)
    // Three trails echo the campaign's airflow mark.
    if (!dark) dot(703,235,48,gold)
    for (let j=0;j<3;j++) {
      const color = dark ? [white,accent,white][j] : ['#9be2d4','#79cfc2',white][j]
      if (dark) {
        for(let x=0;x<820;x+=20) dot(x,357+j*15+15*Math.sin(x/87),3.8,color)
      } else {
        c.save()
        c.translate(0,j*15)
        stroke('M-12 362 C153 302 304 403 473 353 S696 377 816 331',color,6)
        c.restore()
      }
    }
    c.save()
    c.translate(663,300)
    if (dashPoster) {
      stroke('M-18 -29 L-47 -48 L-80 -22 M-16 -23 L18 4 L-9 44 L-46 72 M12 3 L51 31 L72 75',white,25)
      stroke('M-18 -29 L-47 -48 L-80 -22 M-16 -23 L18 4 L-9 44 L-46 72 M12 3 L51 31 L72 75',teal,16)
      stroke('M-28 -29 L-2 -66 L18 -43 L46 -51',white,24)
      stroke('M-28 -29 L-2 -66 L18 -43 L46 -51',teal,15)
      dot(10,-89,21,white)
      dot(10,-89,16,teal)
    } else if (dark) {
      box(-57,-98,134,129,32,accent)
      stroke('M25 21 L59 49 L59 19',accent,12)
      text('?',-14,0,93,91,navy,800)
      dot(-46,24,43,gold)
      stroke('M-66 24 L-51 39 L-25 9',navy,9)
    } else {
      for (const flip of [1,-1]) {
        c.save()
        c.scale(flip,1)
        const lung = new Path2D('M12 -10 Q13 -79 41 -62 C68 -45 103 58 82 79 Q74 90 36 76 Q12 68 12 46 Z')
        c.fillStyle=accent
        c.fill(lung)
        c.strokeStyle=white
        c.lineWidth=5
        c.stroke(lung)
        stroke('M0 -76 V-14 L46 19 L65 23 M40 14 L52 -8 L61 -10 M40 14 L39 39 L52 52 M39 39 L29 50',white,5)
        c.restore()
      }
    }
    c.restore()
    const metrics = dashPoster ? [[d.starts,'Game starts'],[d.dashPlays.completed,'Recorded finishes'],[d.dashTotal,'Feedback forms']]
      : impact ? [[d.answers,'Quiz answers'],[d.accuracy,'Quiz accuracy'],[d.votes,'Poll votes']]
      : [[d.visitors,'Page views'],[d.browsers,'Unique browsers'],[d.actions,'Core interactions']]
    metrics.forEach(([n,label],i)=>{
      c.textAlign='center'
      text(n,153+247*i,467,56,219,primary,800)
      text(label,153+247*i,500,19,222,accent,600)
      if(i<2) box(276+247*i,423,1.6,79,0,dark?'#538080':'#acdcd2')
    })
    c.textAlign='left'
    const values = dashPoster ? [
      ['Daily challenges',d.dashPlays.daily],['Endless runs',d.dashPlays.endless],
      ['Understood haze better',d.dashRates[0]],['Plan to check air quality',d.dashRates[1]]]
      : impact ? [['Quiz completions',d.full],['Completion rate',d.completion],
        ['Website feedback forms',d.responses],['Plan to check air quality',d.intent]]
      : [['Referral visits',d.referrals],['Game starts',d.starts],
        ['Likes and comments',Number(d.allLikes)+Number(d.comments)],['Share actions',d.shares]]
    values.forEach(([label,n],i)=>{
      const x=48+(i%2)*366, y=562+Math.floor(i/2)*57
      box(x,y-30,338,1.4,0,dark?'#537480':'#addbd0')
      text(label,x,y+4,17,252,primary,500)
      c.textAlign='right'
      text(n,x+337,y+4,22,79,accent,700)
      c.textAlign='left'
    })
    const notes = dashPoster ? ['Starts include retries and legacy runs. Percentages reflect player feedback.',
      'Players could report learning a little or a lot. A dash means no responses.']
      : impact ? ['Accuracy includes retries. A completed quiz covers all three rounds in one tab.',
        'The air quality question measures intention among website feedback respondents.']
      : ['Browser IDs cover ' + d.identified + ' of ' + d.visitors + ' page views. Reloads and repeat visits count.',
        'Core interactions include full quizzes, votes, room care, feedback and social actions.']
    notes.forEach((v,i)=>text(v,48,671+i*24,16,704,primary,400))
    const footer = dark ? '#aed5c6' : navy
    box(0,728,800,335,44,footer)
    text(dashPoster?'Scan to play':impact?'Try the quiz':'Scan to explore',48,803,40,477,dark?navy:gold,700)
    const copy = dashPoster ? ['Dodge smoke clouds on campus.','See how far you can run.']
      : impact ? ['How much do you know about haze?','Answer four questions per round.']
      : ['Check the air near you.','Spot asthma triggers in a dorm.']
    copy.forEach((v,i)=>text(v,49,849+i*33,22,469,dark?navy:white,400))
    text('@breathe.safe__',48,941,22,440,dark?navy:'#a8e3d7',700)
    text('Generated ' + d.stamp + ' MYT',49,971,14,468,dark?navy:white,500)
    const qr=qrcode(0,'M')
    qr.addData('https://lihengbiao81-spec.github.io/YDP203_breathesafe/?via=qr#'+(dashPoster?'dash':impact?'quiz':'hero'))
    qr.make()
    box(543,759,210,210,15,white)
    const count=qr.getModuleCount(), unit=Math.floor(420/(count+8))/2
    c.fillStyle=navy
    const start=Math.round(210-count*unit)/2
    for(let y=0;y<count;y++)for(let x=0;x<count;x++)
      if(qr.isDark(y,x)) c.fillRect(543+start+x*unit,759+start+y*unit,unit,unit)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (d !== posterData) return
    if (!blob) throw Error()
    if (posterURL) URL.revokeObjectURL(posterURL)
    posterURL = URL.createObjectURL(blob)
    const link = el('bsPNG')
    link.href = el('bsImage').src = posterURL
    link.download =
      (dashPoster ? 'BreatheSafe-campus-dash-' : impact ? 'BreatheSafe-impact-' : 'BreatheSafe-reach-') +
      (d.filter.replace('|', '_') === '_' ? 'all' : d.filter.replace('|', '_')) +
      '.png'
    el('bsPreview').hidden = false
    status.textContent = 'Poster ready. If the download did not start, tap Save PNG.'
    link.click()
  } catch {
    status.textContent = 'Poster unavailable. Refresh and try again.'
  } finally {
    btn.disabled = false
  }
}
el('bsPrint').onclick = () => {
  if (!posterData) return
  const p = window.open('', '_blank')
  if (!p) {
    window.print()
    return
  }
  p.document.open()
  p.document.write(
    '<!doctype html><title>BreatheSafe engagement evidence</title><style>body{font:15px Arial;color:#103e50;margin:0}' +
      el('staffStyles').textContent +
      ' #staffDesk{max-height:none;overflow:visible;width:100%;background:white}</style><div id="staffDesk">' +
      result.innerHTML.replaceAll('<details>', '<details open>') +
      '</div>',
  )
  p.document.close()
  p.focus()
  p.print()
}
