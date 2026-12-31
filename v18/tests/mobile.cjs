const run=require('./fixture.cjs')
run(async({p,ev,shot,open,assert})=>{
 await open('free')
 const cdp=await p.context().newCDPSession(p)
 const move=(type,...xy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xy.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))})
 const tap=s=>p.locator(s).tap()
 await tap('#plan')
 const initialZoom=await ev(()=>zoom)
 await move('touchStart',[144,443])
 await move('touchStart',[144,443],[248,443])
 await move('touchMove',[104,443],[288,443])
 await move('touchEnd')
 assert(await ev(start=>zoom>1.45*start&&drops===0&&!held&&!pinch,initialZoom))
 await tap('#home');await tap('#plan')
 await tap('#rock');await tap('#pick-sand')
 await tap('#auto')
 await move('touchStart',[207,419])
 for(let xy of [[230,413],[250,419],[255,452],[204,451],[207,419]])await move('touchMove',xy)
 await move('touchEnd')
 assert(await ev(()=>!!zone&&zone.cells.length>40))
 await shot('触控圈选',80)
 const count=await ev(()=>{
  const cells=zone.cells
  for(let i=0;i<1600&&zone;i++){time+=.056;flight(.056);evolve(.056)}
  if(zone||auto||cells.some(i=>height[i]<=.025))throw Error('area incomplete')
  return [drops,cells.length]
 })
 console.log('touch area',count)
 await tap('#auto')
 await p.touchscreen.tap(255,373)
 await ev(()=>{for(let i=0;i<200&&zone;i++){time+=.06;flight(.06);evolve(.06)}})
 assert(await ev(()=>!zone&&!auto))
 await tap('#lens')
 await tap('#lightChange');await tap('#seasonChange')
 let download=p.waitForEvent('download')
 await tap('#savePhoto')
 const data=require('fs').readFileSync(await (await download).path())
 console.log('export PNG',data.readUInt32BE(16),data.readUInt32BE(20))
 assert(data[0]===137&&data.readUInt32BE(16)>=390&&data.readUInt32BE(20)>=844)
 await tap('#leaveLens')
 await tap('#chart')
 await tap('#to2')
 await p.waitForFunction(()=>typeof mode!=='undefined'&&mode==='isle-3'&&typeof last==='number'&&last>0)
 await tap('#trace');await tap('#plan')
 assert(await ev(()=>traceEnabled&&trailDots.visible&&traceGeometry.drawRange.count>15))
 await ev(()=>{timeLock=1;$('#note').style.opacity=0})
 await shot('触控俯视')
 const collisions=await ev(()=>{
  let selectors=['nav','#extras','#view','#clock','header','aside','footer','#tip']
  let overlap=[]
  for(let i=0;i<selectors.length;i++){
   const a=$(selectors[i]).getBoundingClientRect()
   if(a.left<-.5||a.right>innerWidth+.5||a.bottom>innerHeight+.5)overlap.push(selectors[i]+' viewport')
   for(let j=0;j<i;j++){
    const b=$(selectors[j]).getBoundingClientRect()
    if(a.bottom>b.top&&b.bottom>a.top&&a.right>b.left&&b.right>a.left)overlap.push(selectors[i]+' and '+selectors[j])
   }
  }
  return overlap
 })
 assert.deepEqual(collisions,[])
 await tap('#chart');await p.getByText('自由造境',{exact:true}).first().tap()
 await p.waitForFunction(()=>typeof mode!=='undefined'&&mode==='free'&&typeof last==='number'&&last>0)
 assert(await ev(()=>drops>0&&stoneType==='sand'))
 console.log('touch pinch, plan, free auto area, single spot, chart, screenshot and autosave OK')
},390,844,{hasTouch:true,isMobile:true,deviceScaleFactor:1})
