// Project real surface hits back into CSS pixels through a drag and release.
// Cover both the normal map and a movable origin in the endless archipelago.
const run=require('./fixture.cjs')
const entry=process.argv.includes('--source')?require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href:undefined
run(async({p,ev,open,assert})=>{
 const set=async mode=>{
  await open(mode,entry)
  await ev(()=>{
   if(!paused)pause()
   camera(1);renderer.render(scene,cam)
   window.anchorError=()=>{
    const a=originPoint.clone().project(cam)
    return Math.hypot((a.x+1)*innerWidth/2-px,(1-a.y)*innerHeight/2-py)
   }
  })
 }
 const start=async(x,y,button='right')=>{
  await p.mouse.move(x,y)
  await p.mouse.down({button})
  const hit=await ev(([x,y])=>{
   if(!held?.pin)throw Error('Expected an orbit drag')
   window.px=x;window.py=y;window.originPoint=held.pin.p.clone()
   return [originPoint.y,anchorError(),yaw,pitch,zoom]
  },[x,y])
  assert(hit[1]<.01)
  return hit
 }
 const drag=async(x,y,dx,dy,button='right')=>{
  const before=await start(x,y,button)
  await p.mouse.move(x+dx,y+dy,{steps:4})
  const [angle,tilt,delta,hidden]=await ev(()=>[yaw,pitch,anchorError(),orbitMark.hidden])
  assert(Math.abs(angle-before[2])>.15)
  assert(Math.abs(tilt-before[3])>.03)
  assert(!hidden&&delta<.05)
  await p.mouse.up({button})
  const error=await ev(()=>{camera(1);return anchorError()})
  assert(error<.05)
  assert(await ev(()=>!held&&orbitMark.hidden&&!order))
  return [before[0],delta,error]
 }
 await set('harbor')
 const tile=await ev(()=>arch.origin.x)
 const sea=await drag(849,323,86,55)
 assert(Math.abs(sea[0])<.025)
 await ev(()=>{target.set(4.8,0,.7);center.copy(target);yaw=-.16;pitch=.663;camera(1)})
 const roof=await drag(301,417,-53,-21)
 assert(roof[0]>.48)
 assert.equal(await ev(()=>arch.origin.x),tile)
 const wheel=await ev(()=>{
  const x=749,y=378
  window.px=x;window.py=y;window.originPoint=orbitPin(x,y).p
  const initial=zoom,stats=[]
  for(const deltaY of [-216,216,146,-146]){
   const event=new WheelEvent('wheel',{clientX:x,clientY:y,deltaY,cancelable:true})
   canvas.dispatchEvent(event)
   if(!event.defaultPrevented)throw Error('Unconsumed wheel')
   camera(.5);stats.push([zoom,anchorError()])
  }
  return [initial,stats]
 })
 assert(wheel[1].every(([,d])=>d<.05))
 assert(wheel[1][0][0]>wheel[0]&&wheel[1][2][0]<wheel[0])
 const pan=await ev(()=>[target.clone().toArray(),yaw])
 await p.mouse.move(612,390);await p.mouse.down()
 await p.mouse.move(667,404,{steps:3});await p.mouse.up()
 assert(await ev(([pos,heading])=>target.distanceTo(V(...pos))>.1&&yaw===heading,pan))
 await set('free')
 const manual=await drag(802,357,-56,33,'left')
 await ev(()=>{$('#home').click();camera(1);switchPlan(true);camera(1)})
 const cdp=await p.context().newCDPSession(p)
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
 await touch('touchStart',[650,436],[814,436])
 await ev(()=>{
  // The original offline bundle pins the midpoint. The mobile update keeps the platter centered.
  window.startPinch=pinch.zoom;window.originPoint=pinch.pin?.p||V()
  window.px=pinch.pin?732:innerWidth/2;window.py=pinch.pin?436:innerHeight/2
 })
 await touch('touchMove',[640,450],[865,450])
 await touch('touchEnd')
 const duo=await ev(()=>[anchorError(),zoom/window.startPinch,yaw,orbitMark.hidden,!pinch,drops])
 assert(duo[0]<1&&duo[1]>1.2&&duo[2]<-.07&&duo[3]&&duo[4]&&duo[5]===0)
 await ev(()=>{$('#home').click();camera(1);enterLens();changeTake('bird');focusTake.fixed=true;takeFrame(performance.now())})
 const take=await drag(703,371,-68,31)
 await ev(()=>{leaveLens();camera(1)})
 assert(await ev(()=>!focusTake&&!framingActor&&framingOffset.lengthSq()===0))
 await start(615,430)
 await p.mouse.move(670,457)
 await ev(()=>window.dispatchEvent(new Event('blur')))
 await p.mouse.up({button:'right'})
 assert(await ev(()=>!held&&orbitMark.hidden&&!pinch&&!pen))
 console.log('Pinned rotation [world height, drag px, release px]',{sea,roof,manual,take,duo})
},1280,800,{hasTouch:true})
