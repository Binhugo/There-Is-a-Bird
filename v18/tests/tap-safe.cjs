// Run from v18 with node tests/tap-safe.cjs. No SDK login or real user data.
const run = require('./fixture.cjs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const source = name => path.resolve(__dirname, '..', name)
run(async ({p, ev, open, assert}) => {
  const cdp = await p.context().newCDPSession(p)
  p.setDefaultTimeout(40000)
  await open('endless', pathToFileURL(source('index.html')).href)
  await p.addStyleTag({path: source('tap-safe.css')})
  await p.addScriptTag({path: source('tap-safe.js')})
  const scenarios = [
    [844,390,48,47,21,0,48], [844,390,0,0,21,47,46], [568,320,42,30,16,20,0],
    [640,360,44,36,18,36,44], [736,414,45,0,20,44,42], [915,412,44,50,22,50,42],
    [970,480,39,0,15,30,33], [960,640,43,0,16,40,41], [768,1024,48,0,20,0,0],
    [390,844,92,0,34,0,87], [320,568,54,0,16,0,0], [360,640,48,0,32,0,0],
    [800,360,52,0,0,0,52], [780,351,47,32,12,33,47], [1024,768,38,0,16,0,31],
    [430,932,80,0,34,0,0], [667,375,44,44,20,44,44], [896,414,42,44,21,44,42], [1366,768,0,0,0,0,0]
  ]
  async function resize([width,height,top,left,bottom,right,menu]) {
    await p.setViewportSize({width,height})
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {insets:{top,bottom,left,right}})
    await ev(menu => {
      window.tap = {getMenuButtonBoundingClientRect: () => ({bottom:menu})}
      window.dispatchEvent(new Event('resize'))
    }, menu)
    await ev(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    return {width,height,top:Math.max(top,menu),left,bottom,right}
  }
  const hud = ['header','nav','aside','#clock','#voyageHUD','#extras','#view','footer','#tip']
  const issues = []
  async function check(bounds, selectors, scene) {
    const bad = await ev(({bounds:b, selectors}) => {
      const errors = []
      const box = s => document.querySelector(s).getBoundingClientRect()
      const dims = r => [r.left,r.top,r.right,r.bottom].map(Math.round).join(',')
      const canvas = box('#seaCanvas')
      if (dims(canvas) !== [0,0,b.width,b.height].join(',')) errors.push('canvas '+dims(canvas))
      if(selectors.includes('nav')){
        const nav=box('nav'), extras=box('#extras'), view=box('#view'), dock=box('footer')
        if(Math.abs(nav.left-extras.left)>.6||Math.abs(nav.left-box('aside').left)>.6)
          errors.push('left rail alignment')
        if(Math.abs(view.bottom-extras.bottom)>.6||Math.abs(view.top-extras.top)>.6)
          errors.push('side dock alignment')
        if(Math.abs(dock.left+dock.right-(b.left+b.width-b.right))>1)
          errors.push('main tools not centered in safe area')
        if(b.width===800 && (Math.abs(view.top-dock.top)>.6||Math.abs(nav.top-box('#clock').top)>.6))
          errors.push('20:9 landscape bars out of line')
        if(b.height>b.width && box('.topline').width && box('.topline').top < box('header').bottom)
          errors.push('chapter label touches title')
      }
      const visible = []
      for (const s of selectors) {
        const r = box(s)
        if (!r.width) continue
        if (r.left < b.left-.5 || r.right > b.width-b.right+.5 ||
            r.top < b.top-.5 || r.bottom > b.height-b.bottom+.5) errors.push(s+' outside '+dims(r))
        for (const [n,other] of visible) {
          if (r.left < other.right-.5 && r.right > other.left+.5 &&
              r.top < other.bottom-.5 && r.bottom > other.top+.5)
            errors.push(s+' '+dims(r)+' overlaps '+n+' '+dims(other))
        }
        visible.push([s,r])
      }
      return errors
    }, {bounds,selectors})
    if (bad.length) issues.push([bounds.width,scene,bad])
  }
  for (const sc of scenarios) {
    const b = await resize(sc)
    await check(b, hud, 'HUD')
    const y = await ev(() => $('nav').getBoundingClientRect().top)
    if (Math.abs(y-b.top)>24) issues.push([b.width,'top',y,b.top])
  }
  const tap = selector => p.locator(selector).tap()
  const landscape = await resize(scenarios[0])
  // A touch gesture stays in canvas coordinates with an asymmetric left cutout.
  const move = (type, ...points) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(([x,y],id) => ({x,y,id,radiusX:2,radiusY:2}))
  })
  const startZoom = await ev(() => zoom)
  await move('touchStart', [372,212])
  await move('touchStart', [372,212], [472,212])
  await move('touchMove', [334,212], [510,212])
  await move('touchEnd')
  assert(await ev(z => zoom > z && !held && !pinch && drops === 0, startZoom))
  await tap('#home')
  await tap('#help')
  assert(await p.locator('#manual').isVisible())
  await check(landscape, ['#manual'], 'settings')
  await tap('#dismiss')
  await tap('#sound')
  await check(landscape, ['#musicBox'], 'music')
  await tap('#closeMusic')
  await tap('#rock')
  assert(await p.locator('#tray').isVisible())
  for (const sc of scenarios.slice(0,12)) {
    const b = await resize(sc)
    await check(b, [...hud, '#tray'], 'materials')
  }
  await resize(scenarios[2])
  await tap('#pick-sand')
  assert(await ev(() => stoneType === 'sand' && $('#tray').hidden))
  await tap('#lens')
  await tap('#takeBird')
  assert(await p.locator('#actScrub').isVisible())
  for (const sc of [scenarios[2],scenarios[9],scenarios[10],scenarios[0]]) {
    const b = await resize(sc)
    await check(b, ['#flightDirector','#lensbar'], 'lens')
    await check(b, ['#takeSea','#takeDragon','#actScrub','#leaveLens'], 'lens controls')
  }
  await tap('#leaveLens')
  await tap('#wardrobe')
  assert(await p.locator('#panel').isVisible())
  await tap('#dressDragon')
  for (const sc of [scenarios[2],scenarios[9],scenarios[0]]) {
    const b = await resize(sc)
    await check(b, ['#panel'], 'wardrobe')
  }
  await ev(() => Prologue.replay())
  assert(await p.locator('#prologue').isVisible())
  for (const sc of [scenarios[0], scenarios[2],scenarios[10],scenarios[9]]) {
    const b = await resize(sc)
    await check(b, ['#skipPrologue','#dawnMark','#filmPause','#dawnCaption'], 'prologue')
  }
  await tap('#skipPrologue')
  assert(await ev(() => !Prologue.active && !$('#prologue').open))
  await ev(() => {
    $('#panel').close()
    document.body.classList.remove('endless')
    $('#voyageHUD').hidden = true
    $('#blessing').hidden = false
    $('#watch').hidden = $('#undo').hidden = false
    $('#blessing span').textContent = '风 4/6'
    $('#auto span').textContent = '停止连投'
  })
  for (const sc of scenarios) {
    const b = await resize(sc)
    await check(b, hud, 'story controls')
  }
  console.log('TapTap layout', JSON.stringify(issues))
  assert.deepEqual(issues,[])
}, 844,390, {isMobile:true,hasTouch:true})
