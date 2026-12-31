// Exercise actual Chromium touch delivery at a 20:9 landscape aspect.
const run=require('./fixture.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const packed=process.argv.includes('--packed')
const entry=pathToFileURL(path.resolve(__dirname,packed?'../../TapTap-H5/index.html':'../index.html')).href
run(async({p,ev,open,assert})=>{
 p.setDefaultTimeout(35000)
 const cdp=await p.context().newCDPSession(p)
 const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
 const one=async()=>{
  await touch('touchStart',[544,155])
  await touch('touchMove',[630,199])
  await touch('touchEnd')
 }
 const two=async()=>{
  await touch('touchStart',[490,143],[600,143])
  await touch('touchMove',[508,176],[672,176])
  await touch('touchEnd')
 }
 const setup=async mode=>{
  await open(mode,entry)
  if(!packed)await p.addStyleTag({path:path.resolve(__dirname,'../tap-safe.css')})
  await ev(()=>{
   if(!paused)pause()
   $('#home').click();camera(4)
   window.errorAt=v=>{
    const p=v.clone().project(cam)
    return Math.hypot(p.x*innerWidth/2,p.y*innerHeight/2)
   }
  })
 }
 const check=async()=>{
  assert(await ev(()=>!held&&!pinch&&!fingers.size&&!order&&!pen&&!drops&&orbitMark.hidden))
 }
 await setup('free')
 const baseZoom=await ev(()=>zoom)
 await one()
 assert(await ev(()=>yaw<-.3&&pitch>.7&&errorAt(V())<.01))
 await two()
 assert(await ev(z=>yaw<-.7&&zoom>1.4*z&&errorAt(V())<.01,baseZoom))
 await check()
 await ev(()=>{$('#focus').click();camera(5)})
 await one()
 assert(await ev(()=>follow&&errorAt(birdPos)<.01))
 await touch('touchStart',[470,201],[615,201])
 await touch('touchMove',[428,168],[599,168])
 const birdError=await ev(()=>{
  birdPos.x+=.35;birdPos.y+=.18
  camera(.016)
  return errorAt(birdPos)
 })
 assert(birdError<.01)
 await touch('touchEnd')
 await ev(()=>{$('#watch').click();camera(5)})
 await one()
 assert(await ev(()=>watch&&errorAt(dragon.joints[17].position)<.01))
 await ev(()=>{$('#home').click();camera(4);enterLens();changeTake('bird');focusTake.fixed=true;takeFrame(performance.now())})
 await one()
 assert(await ev(()=>errorAt(focusTake.point)<.01))
 await ev(()=>{leaveLens();$('#home').click();camera(4)})
 await check()
 await setup('endless')
 await one()
 const shifted=await ev(()=>{camera(4);return [center.toArray(),yaw]})
 assert(shifted[1]===0&&Math.abs(shifted[0][0])>.2)
 await two()
 assert(await ev(point=>yaw<-.2&&zoom>1.4&&errorAt(V(...point))<.01,shifted[0]))
 await check()
 console.log('Touch orbit passed: disk, bird, dragon, photo mode, panned endless, no accidental actions')
},880,396,{isMobile:true,hasTouch:true})
