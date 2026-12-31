// Check pinned orthographic catalogue drags against real rendered geometry.
const run=require('./fixture.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url')
run(async({open,ev,p,assert})=>{
 await open('harbor',pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await ev(()=>{
  if(!paused)pause()
  prefs.calm=true
  const Renderer=T.WebGLRenderer
  T.WebGLRenderer=class extends Renderer{
   constructor(...args){
    super(...args)
    const render=this.render.bind(this)
    this.render=(scene,camera)=>{
     render(scene,camera)
     window.catalogue={scene,camera}
    }
   }
  }
 })
 const orbit=async(name,x,y)=>{
  await p.waitForSelector('#modelOrbit canvas')
  await p.waitForTimeout(180)
  const start=await ev(([x,y])=>{
   const {scene,camera}=catalogue,ray=new T.Raycaster(),list=[]
   scene.traverseVisible(m=>{if(m.isMesh)list.push(m)})
   const box=document.querySelector('#modelOrbit canvas').getBoundingClientRect()
   for(const scale of [1,.8,.6,.4,.2,0]){
    const pt={x:x*scale,y:y*scale}
    ray.setFromCamera(pt,camera)
    const hit=ray.intersectObjects(list,false)[0]
    if(!hit)continue
    const m=hit.object,local=m.worldToLocal(hit.point)
    window.probe=()=>{
     const v=m.localToWorld(local.clone()).project(camera)
     return [Math.hypot((pt.x-v.x)*box.width,(pt.y-v.y)*box.height)/2,camera.position.x,camera.position.y]
    }
    return [box.left+(1+pt.x)*box.width/2,box.top+(1-pt.y)*box.height/2,scale]
   }
  },[x,y])
  assert(start&&start[2]>0,'missing off-center hit in '+name)
  await p.mouse.move(start[0],start[1]);await p.mouse.down()
  await p.mouse.move(start[0]+34,start[1]-15,{steps:4})
  await p.mouse.up()
  await p.waitForTimeout(160)
  const [error,cx,cy]=await ev(()=>probe())
  console.log(name,'drag error (px)',error,'camera offset',cx,cy)
  assert(error<1.6&&Math.hypot(cx,cy)>.005,name)
  await p.locator('#modelOrbit canvas').press('Home')
  await p.waitForTimeout(160)
  const restored=await ev(()=>probe())
  assert(restored.every(x=>Math.abs(x)<.01),'Home in '+name)
 }
 await p.click('#wardrobe')
 await orbit('Jingwei',.37,.21)
 await p.click('#glidePose')
 await orbit('flight',.36,.17)
 await p.click('[data-pet="1"]')
 await p.click('#petPose')
 await orbit('spirit',.16,.1)
 await p.click('#panel .dialogHead button')
 await p.click('#tradeDesk');await p.click('#townList')
 await orbit('building',-.61,-.18)
 await p.click('#backMarket');await p.click('[data-port-tab="4"]');await p.click('#visitYard')
 await orbit('flagship',.19,-.14)
},1366,864)
