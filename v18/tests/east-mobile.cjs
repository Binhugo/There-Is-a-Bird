// Exercise the built TapTap entry instead of emulating a story HUD in another mode.
const run=require('./fixture.cjs'), path=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve(__dirname,'../../TapTap-H5/index.html')).href
run(async ({p,ev,open,shot,assert})=>{
  const cdp=await p.context().newCDPSession(p)
  p.setDefaultTimeout(45000)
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
  scenarios.push([933,420,44,0,22,0,52])
  for(const id of ['story','free']){
    await open(id,url)
    assert(await ev(t=>mode===t&&L===361,id))
    for(const sc of scenarios){
      const b=await resize(sc)
      // The book used to open a wide badge behind the objective card
      // during the five seconds after a newly earned film.
      if(id==='story'){
        const mark=await ev(()=>{
          Annals.reveal(1)
          const book=document.querySelector('#book')
          return [getComputedStyle(book,'::before').content,
            getComputedStyle(book,'::after').width,book.classList.contains('unread')]
        })
        if(mark[0]!=='none'||parseFloat(mark[1])<6||!mark[2])issues.push([b.width,'new chapter overlaps objective',mark])
      }
      await check(b,hud,id)
      const row=await ev(()=>[...document.querySelectorAll('aside button:not([hidden])')].map(el=>{
        const r=el.getBoundingClientRect()
        return [el.id,!!r.width&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
      }))
      if(!row.some(([id,ok])=>id==='eastBook'&&ok))issues.push([b.width,id,row])
      if([568,933,390,844].includes(b.width))await shot('tap-'+id+b.width,60)
    }
    for(const i of [0,2,9,19]){
      const b=await resize(scenarios[i])
      await p.locator('#eastBook').tap()
      await check(b,['#panel'],id+' chart')
      if(await ev(()=>$('#panel').scrollWidth>$('#panel').clientWidth+2))issues.push([b.width,id,'folio horizontal scroll'])
      await shot('tap-'+id+'Chart'+b.width,80)
      if(id==='story'){
        await p.locator('.workPage .actions button.on').tap()
        await p.waitForSelector('#eastTide')
        await p.waitForTimeout(150)
        await check(b,hud,id+' tide')
        await check(b,['#eastBook','#eastTide','nav','#extras'],id+' tide buttons')
        await shot('tap-tide'+b.width,60)
        await p.locator('#eastTide').tap({timeout:3500}).catch(async()=>{issues.push([b.width,'cannot dismiss tide']);await ev(()=>EastView.lowTide())})
      }else await ev(()=>panel.close())
    }
  }
  console.log('East H5 HUD and tide checks',JSON.stringify(issues))
  assert.deepEqual(issues,[])
},844,390,{isMobile:true,hasTouch:true})
