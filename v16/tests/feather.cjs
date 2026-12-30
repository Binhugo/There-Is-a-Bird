const run=require('./fixture.cjs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

run(async({open,ev,assert})=>{
 const source=pathToFileURL(path.resolve(__dirname,'../index.html')).href
 await open('free',process.env.DAWN_SOURCE?source:undefined)
 const metrics=await ev(()=>{
  let o
  const draw=makeDawn(state=>o=state)
  const {star,stone,ledge,plumeRoot,u,feather,stageStone,splashAt}=o
  const box=new T.Box3()
  const bottom=m=>box.setFromObject(m,true).min.y
  const result={drift:0,floatError:0,lowestFoot:1,lowestPebble:1,contact:0,penetration:0}
  feather(6.3,0,0)
  result.inAir=bottom(plumeRoot)
  for(let i=0;i<=96;i++){
   feather(8.1+i/16,0,0)
   result.floatError=max(result.floatError,abs(bottom(plumeRoot)-.0015))
  }
  result.drift=plumeRoot.position.x
  draw(9,false)
  result.wake=u.wake.value.z
  draw(13,false,()=>{plumeRoot.visible=false})
  result.reset=u.plume.value.w===0&&u.wake.value.z<0
  // Probe the actual low-poly stone surface, not its bounding sphere.
  const ray=new T.Raycaster(),direction=V(),point=V(),start=V()
  function gap(part){
   let gap=Infinity
   for(const mesh of part.children){
    if(!mesh.isMesh)continue
    const verts=mesh.geometry.attributes.position
    for(let i=0;i<verts.count;i++){
     point.fromBufferAttribute(verts,i).applyMatrix4(mesh.matrixWorld).sub(stone.position)
     if(point.length()>.2)continue
     direction.copy(point).normalize()
     start.copy(stone.position).addScaledVector(direction,.3)
     ray.set(start,direction.negate())
     const hit=ray.intersectObject(stone,false)[0]
     if(hit)gap=min(gap,point.length()-(.3-hit.distance))
    }
   }
   return gap
  }
  for(const t of [18,20.8,21,21.08,21.13,21.17,21.22,21.25,21.31,21.48,21.67,22.1,22.44,23.2,24.4,
   25.87,o.drop,o.drop+.01,o.drop+.025,o.drop+.04,o.drop+.055,o.drop+.08,o.drop+.14]){
   stageStone(t)
   star.pivot.updateMatrixWorld(true)
   stone.updateMatrixWorld(true)
   if(t<22.6)result.lowestFoot=min(result.lowestFoot,bottom(star.pivot)-ledge)
   result.lowestPebble=min(result.lowestPebble,bottom(stone)-ledge)
   for(const part of [star.head,star.grip.parent]){
    const d=gap(part)
    result.penetration=max(result.penetration,-d)
    if(t>=21.25&&t<=o.drop)result.contact=max(result.contact,abs(d))
   }
  }
  stageStone(splashAt+.05)
  result.splash=!stone.visible&&u.ringAt.value.z>0&&o.spray.some(p=>p.visible)
  return result
 })
 console.log(metrics)
 assert(metrics.inAir>.35&&metrics.floatError<.00001&&metrics.drift>.08)
 assert(metrics.wake>0&&metrics.reset)
 assert(metrics.lowestFoot>=0&&metrics.lowestFoot<.01&&metrics.lowestPebble>=0)
 assert(metrics.penetration<.002&&metrics.contact<.003)
 assert(metrics.splash)
},640,400)
