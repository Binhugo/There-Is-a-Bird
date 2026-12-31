const run=require('./fixture.cjs')
run(async({p,ev,shot,open,assert})=>{
 await open('story')
 await p.click('#plan')
 const point=async(x,z)=>await p.mouse.click(...await ev(([x,z])=>{
  const a=V(x,0,z).project(cam)
  return [(1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2]
 },[x,z]))
 await point(1,.6)
 await p.waitForFunction(()=>phase!=='idle')
 // Keep the bird aloft while exercising the actual pointer controls.
 await ev(()=>{duration=1000;timer=0})
 await point(2,.25)
 await p.click('#rock');await p.click('#pick-sand')
 await point(3,1.6)
 await p.click('#rock');await p.click('#pick-basalt')
 await point(4,-.73)
 await point(3,-.29)
 await p.mouse.move(450,630)
 assert.deepEqual(await ev(()=>[order.type,...waiting.map(o=>o.type)]),['rock','sand','basalt','basalt'])
 await p.click('#meter button')
 assert.equal(await ev(()=>waiting.length),2)
 await shot('排队投放')
 assert.equal(await p.locator('#pins span:visible').count(),3)
 const res=await ev(()=>{
  duration=.58
  for(let n=0;n<1800;n++){time+=.04;flight(.04);evolve(.04);if(!mound&&!order&&phase==='idle')break}
  return journal.steps.map(e=>e[3])
 })
 assert.deepEqual(res,[3.65,3.65,1.62,8.6])
 if(await ev(()=>Prologue.active||Prologue.pending))await p.click('#skipPrologue')
 let bytes=await ev(()=>[localStorage.getItem(key).length,snapshot().length])
 console.log('ordered materials',res,'packed size / export',bytes)
 assert(bytes[0]<bytes[1]/3)
 await ev(()=>{for(let k=0;k<6;k++)enqueue({x:.9,z:1,twig:false,type:'rock'})})
 await p.keyboard.press('Escape')
 assert(await ev(()=>!order&&!waiting.length))
 const wind=await ev(()=>{
  for(let n=0;n<250;n++){time+=.04;flight(.04);evolve(.04);if(!mound&&!order&&phase==='idle')break}
  for(let i=0;i<3;i++)plant(1+i*.31,.6)
  ui();for(let i=0;i<6;i++){build(.85,1);evolve(.5)}
  const pw=liftPower()
  awaken()
  const factor=liftPower()/pw
  for(let i=0;i<3;i++){build(.85,1);evolve(.5)}
  return [factor,blessState,liftPower()===pw]
 })
 assert(Math.abs(wind[0]-1.9)<.001&&wind[1]===0&&wind[2])
 console.log('queue pop and Esc, wind boost and cooldown OK')
})
