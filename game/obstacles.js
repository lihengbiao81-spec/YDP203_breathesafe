// Keep the original item, jump, slide and lane-change slots in both course modes.
// Cycle only the lane-change slots so their spacing cannot skip one of the models.
let hazardIndex = 0
const signs = {
  dust: ['DUST', '#9e500b', 2.81],
  exhaust: ['EXHAUST', '#145978', 2.62],
  smoke: ['SMOKE', '#633951', 3.15],
  jump: ['JUMP ↑', '#ac371b', 1.22],
  slide: ['SLIDE ↓', '#164785', 2.16],
}
function buildHazard(p, kind) {
  const moving = group(p)
  const sides = [-1, 1]
  if (kind === 'dust') {
    // A corkscrew of sand, stones and windblown scraps.
    for (let i = 0; i < 32; i++) {
      const t = i / 31, a = t * 16, r = .11 + .59 * t
      const puff = shape(moving, [0xffc453, 0xe18c29, 0xffdf88][Math.floor(i/4)%3],
        Math.cos(a)*r, .22 + 2*t, Math.sin(a)*r, .46, .37, .55 + .26*t, ball)
      puff.rotation.y = -a
      if (i % 3 === 0) {
        shape(moving, i%2 ? 0x95532b : cream, .91*Math.sin(a), .31+2*t, .89*Math.cos(a),
          .135,.126,.105,box,a)
      }
    }
    for (let i=0;i<7;i++) shape(p,0xda8b37,.52*Math.cos(i),.13,.43*Math.sin(i),.55,.26,.46,ball)
  } else if (kind === 'exhaust') {
    // Rear of the campus shuttle, with a pair of tailpipes.
    shape(p,0xffbe34,0,1.24,0,1.81,1.86,1.19,soft)
    shape(p,0x143659,0,1.54,.584,1.59,.87,.11,soft)
    shape(p,0x387c98,0,1.55,.644,1.41,.69,.035,soft)
    shape(p,0xa0eaf1,-.32,1.55,.67,.13,.67,.035,box,-.49)
    shape(p,navy,0,.47,.6,1.86,.18,.18,soft)
    shape(p,cream,0,.79,.609,.56,.206,.055,soft)
    shape(p,0xffdf80,0,2.17,0,1.36,.13,.85,soft)
    for(const s of sides){
      shape(p,0x22314a,s*.63,.29,0,.36,.55,.77,soft)
      shape(p,0xe74138,s*.69,.824,.612,.256,.375,.085,soft)
      shape(p,0xffedbd,s*.69,.758,.662,.18,.093,.035)
      shape(p,0x415166,s*.49,.32,.64,.22,.22,.3,tube).rotation.x=Math.PI/2
      shape(p,0x101a32,s*.49,.32,.796,.16,.16,.035,tube).rotation.x=Math.PI/2
      for(let i=0;i<4;i++) {
        const size=.21+i*.095
        shape(moving,[0x415779,0x627caa,0x8baacf,0xbacfe3][i],s*(.49+i*.061),
          i*i*.056,i*.194,size,size,size,ball)
      }
    }
    moving.position.set(0,.32,.855)
  } else if(kind==='smoke'){
    shape(p,0xb74331,0,.51,0,1.14,.97,1.14,tube)
    for(const h of [.105,.51,.94])shape(p,0x373249,0,h,0,1.19,.088,1.19,tube)
    shape(p,0xff962e,0,.997,0,1.04,.05,1.04,tube)
    for(let i=0;i<7;i++)shape(p,i%2?gold:red,.4*Math.sin(i),1.06,.4*Math.cos(i),.19,.49,.19,cone)
    for(let i=0;i<12;i++){
      const a=i*2.39,w=.57+i*.049
      shape(moving,[0x292537,0x44384a,0x625766,0x806f78][Math.floor(i/3)],
        .405*Math.cos(a),.26+i*.095,.32*Math.sin(a),w,w*.89,w,ball)
    }
    moving.position.y=1.04
  } else if(kind==='jump'){
    for(const s of sides){
      shape(p,navy,s*.735,.09,0,.38,.17,.63,soft)
      shape(p,red,s*.735,.404,0,.18,.684,.19,soft)
      shape(p,gold,s*.735,.886,0,.162,.152,.162,ball)
    }
    shape(p,0xf95728,0,.6,0,1.97,.45,.22,soft)
    for(const x of [-.71,-.24,.24,.71])shape(p,cream,x,.6,.116,.21,.413,.029,box,-.38)
  } else {
    for(const s of sides){
      shape(p,0x143877,s*.89,.79,0,.185,1.58,.29,soft)
      shape(p,0x2384dc,s*.89,.19,0,.305,.37,.48,soft)
      for(const h of [.55,.95])shape(p,mint,s*.89,h,0,.19,.115,.3)
    }
    shape(p,0x145db3,0,1.52,0,1.97,.45,.33,soft)
    for(const x of [-.57,0,.57])for(const s of sides)
      shape(p,0x87ffed,x+s*.105,1.52,.177,.325,.089,.03,box,s*.66)
  }
  // Batch separately to keep only the moving elements animated.
  p.remove(moving)
  batch(p)
  if(!moving.children.length)return null
  batch(moving)
  p.add(moving)
  return moving
}
function animateHazard(o,t){
  const part=o.moving
  if(o.kind==='dust')part.rotation.y=-2.9*t
  if(o.kind==='exhaust'){
    const pulse=.5+.5*Math.sin(6*t)
    part.scale.set(1,.82+.26*pulse,.8+.32*pulse)
    part.position.z=.855+.083*pulse
  }
  if(o.kind==='smoke'){
    part.rotation.y=t*.62
    part.rotation.z=.105*Math.sin(t*2)
    part.scale.y=.95+.073*Math.sin(t*3)
  }
}
function obstacle(i) {
  let p = group(scene),
    kind =
      i % 3 === 0 ? 'item' : ['jump', 'slide', 'hazard', 'jump', 'hazard', 'slide'][Math.floor(i / 3) % 6],
    j = Math.floor(i / 3) % 5
  if (i % 3 === 2) kind = ['hazard', 'jump', 'slide', 'hazard', 'slide', 'jump'][Math.floor(i / 3) % 6]
  let moving = null
  if (kind === 'item') {
    let ring = shape(p, gold, 0, 0, 0, 1, 1, 1, new T.TorusGeometry(0.67, 0.06, 7, 24))
    if (j === 0) {
      shape(p, 0x39b6ea, 0, 0, 0, 0.31, 0.72, 0.33)
      shape(p, white, 0.12, -0.26, 0, 0.52, 0.22, 0.35)
      shape(p, navy, 0, 0.38, 0, 0.27, 0.13, 0.3)
    }
    if (j === 1 || j === 2) {
      shape(p, navy, 0, 0, 0, 0.56, 0.86, 0.12)
      shape(p, j === 1 ? mint : white, 0, 0, 0.07, 0.46, 0.71, 0.05)
      for (let v of [-0.16, 0, 0.16]) shape(p, green, 0, v, 0.11, 0.33, 0.053, 0.03)
    }
    if (j === 3) {
      shape(p, 0x56ddfa, 0, 0, 0, 0.41, 0.74, 0.4, tube)
      shape(p, white, 0, 0, 0, 0.43, 0.32, 0.43, tube)
      shape(p, green, 0, 0.4, 0, 0.24, 0.14, 0.24)
    }
    if (j === 4) {
      shape(p, red, 0, 0, 0, 0.85, 0.65, 0.35)
      for (let k of [0, 1]) shape(p, white, 0, 0, 0.19, k ? 0.13 : 0.45, k ? 0.45 : 0.13, 0.04)
    }
    batch(p)
  } else {
    if (kind === 'hazard') kind = ['dust', 'exhaust', 'smoke'][hazardIndex++ % 3]
    moving = buildHazard(p, kind)
    const [label,color,height] = signs[kind]
    sign(p,label,0,height,.36,1.95,color)
  }
  objects.push({ p, kind, moving, j, d: 24 + i * 12, lan: 0 })
}
for (let i = 0; i < 45; i++) obstacle(i)
let mode = 'menu',
  avatar = new URLSearchParams(location.search).get('runner') === 'b' ? 1 : 0,
  d = 0,
  lane = 0,
  jump = 0,
  slide = 0,
  items = 0,
  clear = 0,
  combo = 0,
  clock = 0,
  session,
  station,
  indoor = false,
  sfx = false,
  audio,
  toastEnd = 0,
  hit = 0,
  lastTick = -1,
  best = 0,
  runKey = 0,
  ready = false
applyRunnerLook()
const api = 'https://qsppkxgfuctphowcubmc.supabase.co/rest/v1/rpc/bs_dash',
  key = 'sb_publishable_3mtX5rIK-WEVmY3OiFkNOg_vudqcu93'
