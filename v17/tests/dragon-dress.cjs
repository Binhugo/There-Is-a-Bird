// Run on the standalone release. The profile is private to the fixture.
const run=require('./fixture.cjs')
run(async({open,p,ev,assert,shot})=>{
 p.setDefaultTimeout(35000)
 await p.context().setOffline(true)
 await open('free')
 const current=()=>ev(()=>[DragonDress.wing,DragonDress.claw,dragon.wing,dragon.claw])
 const click=sel=>p.locator(sel).click()
 assert.deepEqual(await current(),[3,0,3,0])
 // Keep the same chapter actor across a change of clothes.
 await ev(()=>{
  if(!paused)pause()
  let story,model
  const render=makeDawn(o=>story=makeChronicle(o,document.createElement('div')))
  const make=makeYinglong
  try{
   makeYinglong=parent=>(model=make(parent))
   story.draw(5,0,false)
  }finally{makeYinglong=make}
  window.costumeInFilm=()=>{
   render(4.5,false,(t,calm)=>story.draw(5,t,calm))
   return [model.wing,model.claw]
  }
 })
 assert.deepEqual(await ev(()=>costumeInFilm()),[3,0])
 const openRoom=async()=>{await click('#wardrobe');await click('#dressDragon')}
 await openRoom()
 await p.waitForSelector('#modelOrbit canvas')
 assert(await ev(()=>Array.from(panel.querySelectorAll('.dragonCards img')).every(e=>e.naturalWidth>0)))
 assert.equal(await p.locator('.dragonCards button').count(),8)
 await shot('应龙衣橱')
 await click('[data-wing="1"]');await click('[data-claw="2"]')
 await click('#dressBird')
 await click('[data-fit="0,1"]')
 await click('#dressDragon')
 assert(await p.locator('[data-wing="1"].selected').isVisible())
 await p.keyboard.press('Escape')
 assert.deepEqual(await current(),[3,0,3,0])
 await openRoom()
 for(let i=0;i<4;i++){
  await click('[data-claw="'+i+'"]')
  assert.equal(await p.getAttribute('[data-flight="3"]','aria-pressed'),'true')
  await click('[data-wing="'+i+'"]')
  await click('[data-flight="2"]')
  assert(await p.locator('[data-wing="'+i+'"].selected').isVisible())
  assert(await p.locator('[data-claw="'+i+'"].selected').isVisible())
 }
 await click('#undoDragon')
 assert(await p.locator('[data-claw="0"].selected').isVisible())
 await click('[data-claw="1"]')
 await click('[data-wing="2"]')
 assert.equal(await p.textContent('[data-flight="1"]'),'随风')
 await shot('应龙飞练')
 await click('#equipDragon')
 assert.deepEqual(await current(),[2,1,2,1])
 assert.deepEqual(await ev(()=>costumeInFilm()),[2,1])
 // Hold the shoulders still and supply different stroke phases and glide states.
 // The six flowing ends should move, but never be driven by a power stroke.
 const wind=await ev(()=>{
  const a=new T.Group(),b=new T.Group(),f=makeYingWings(2,a),g=makeYingWings(2,b)
  const base=a.children.map(s=>s.quaternion.clone()),boxes=[],v=V()
  let mismatch=0,roll=0
  for(let i=0;i<=192;i++){
   const t=i/24,rain=clamp((t-5)/2)
   f(t,t*3.38,0,.12,rain);g(t,t*5.2+2,1,-.12,rain)
   a.updateMatrixWorld(true);b.updateMatrixWorld(true)
   for(let j=0;j<2;j++){
    const pivot=a.children[j],rig=pivot.children[0].skeleton
    if(!i)base[j].copy(pivot.quaternion)
    roll=max(roll,base[j].angleTo(pivot.quaternion))
    let index=j*3
    rig.bones.forEach((bone,n)=>{
     const other=b.children[j].children[0].skeleton.bones[n]
     mismatch=max(mismatch,bone.quaternion.angleTo(other.quaternion))
     if(!bone.children.length){
      const box=boxes[index]??=new T.Box3()
      box.expandByPoint(v.setFromMatrixPosition(bone.matrixWorld));index++
     }
    })
   }
  }
  f.dispose();g.dispose()
  return {roll,mismatch,travel:boxes.map(box=>box.getSize(v).length())}
 })
 console.log('Feilian, fixed shoulder, independent of stroke phase',wind)
 assert(wind.roll<1e-6&&wind.mismatch<1e-6)
 assert(wind.travel.length===6&&wind.travel.every(d=>d>.35))
 await click('#lens');await click('#takeDragon')
 await p.waitForFunction(()=>document.querySelector('#actName').textContent==='乘风巡海')
 await ev(()=>{focusTake.fixed=true;focusTake.u=.47})
 await p.waitForFunction(()=>document.querySelector('#actScrub').value==='470')
 assert.deepEqual(await current(),[2,1,2,1])
 await click('#leaveLens')
 for(const mode of ['endless','story','free']){
  await ev(dest=>goMap(dest),mode)
  await p.waitForFunction(dest=>typeof mode==='string'&&mode===dest&&typeof last==='number'&&last>0&&!document.querySelector('#boot'),mode)
  if(mode==='story')assert.deepEqual((await current()).slice(0,2),[2,1])
  else assert.deepEqual(await current(),[2,1,2,1])
 }
 for(const [width,height]of [[390,844],[320,568],[740,360]]){
  await p.setViewportSize({width,height})
  await openRoom()
  await click('[data-claw="3"]')
  await click('[data-flight="0"]')
  assert(await ev(()=>panel.scrollWidth<=panel.clientWidth+1))
  if(width===390)await shot('应龙换装竖屏')
  await click('#defaultDragon')
  if(width===740)await shot('应龙换装横屏')
  await click('#equipDragon')
  assert.deepEqual(await current(),[3,0,3,0])
 }
 console.log('Dragon wardrobe, cancellation, independent choices, chapter replay, director and cross-mode saves OK')
},1320,800)

