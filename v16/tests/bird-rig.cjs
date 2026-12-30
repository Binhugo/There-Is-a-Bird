// Inspect the live source with the renderer used by the game. Probes run in
// local rig space so dynamic sea level and terrain cannot mask a bad pose.
const run=require('./fixture.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url')
run(async({open,ev,assert})=>{
 await open('story',pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const stats=await ev(()=>{
  const m=makeBird(),wings=m.body.children.filter(g=>g.name==='JingweiWing')
  // Compare the flexing wrists with the eye center on the curved face.
  if(m.upper.geometry!==bird.upper.geometry||m.head===bird.head)throw Error('Unexpected geometry or rig sharing')
  const eye=m.eyes[1].iris
  const eyeCenter=xuanling.eyes[1].center.clone()
  eye.localToWorld(eyeCenter);m.head.worldToLocal(eyeCenter)
  const grip=mesh(m.grip,stoneGeo,new T.MeshBasicMaterial({side:T.DoubleSide}),0,0,0,.129,.106,.117)
  const ray=new T.Raycaster(),v=V(),headInverse=new T.Matrix4()
  let high=-10,low=10,nearEye=10,width=0,lowestToe=10,touch=0,clearance=10
  for(let j=0;j<156;j++){
   const t=.139*j,f=j<28?0:j<57?easeWing((j-28)/29):1
   const bow=j<28?sin(PI*j/28):0,roll=f*.42*sin(t*3.1)
   m.pivot.rotation.set(roll,0,.17*sin(t*1.81)*f,'YZX')
   m.pose(t,f,11.78*t,bow,1,false,j>122?.83:0,roll)
   m.pivot.updateMatrixWorld()
   headInverse.copy(m.head.matrixWorld).invert()
   for(const wing of wings)wing.traverse(part=>{
    if(!part.isMesh)return
    const p=part.geometry.attributes.position
    for(let i=0;i<p.count;i+=13){
     part.getVertexPosition(i,v).applyMatrix4(part.matrixWorld)
     high=max(high,v.y);low=min(low,v.y);width=max(width,abs(v.z))
     v.applyMatrix4(headInverse)
     nearEye=min(nearEye,hypot(v.x-eyeCenter.x,v.y-eyeCenter.y,abs(v.z)-eyeCenter.z))
    }
   })
   const center=m.grip.getWorldPosition(V())
   for(const tip of [xuanling.upperTip.clone().applyMatrix4(m.upper.matrixWorld),xuanling.lowerTip.clone().applyMatrix4(m.lower.matrixWorld)]){
    ray.set(center,tip.clone().sub(center).normalize())
    const hit=ray.intersectObject(grip)[0]
    touch=max(touch,abs(hit.distance-center.distanceTo(tip)))
   }
   if(!f)lowestToe=min(lowestToe,new T.Box3().setFromObject(m.pivot,true).min.y)
  }
  const coverAt=[]
  m.pivot.position.set(.074,.438,-.136)
  m.pivot.rotation.set(0,PI+.19,0)
  for(const t of [12.6,13,14,15,16]){
   m.pose(t,0,10.12*t,0,0)
   m.shelter(1,t);m.pivot.updateMatrixWorld()
   ray.set(V(-.19,.93,.55),V(0,1,0))
   const hit=ray.intersectObject(wings[0],true)[0]
   coverAt.push(hit?.distance||0)
   wings[0].traverse(part=>{
    if(!part.isMesh)return
    const p=part.geometry.attributes.position
    for(let i=0;i<p.count;i++){
     part.getVertexPosition(i,v).applyMatrix4(part.matrixWorld)
     clearance=min(clearance,hypot(v.x+.167,v.y-.75,v.z-.57)-.167)
    }
   })
  }
  m.pose(0,0,0,0,0)
  const restored=wings[0].rotation.y===0
  m.pivot.removeFromParent()
  return {width,low,high,nearEye,lowestToe,touch,coverAt,clearance,restored}
 })
 assert(stats.width>1.32&&stats.high-stats.low>2)
 assert(stats.nearEye>.091&&stats.low>-.48)
 assert(stats.lowestToe>-.003&&stats.lowestToe<.01)
 assert(stats.touch<.005)
 assert(stats.restored&&stats.clearance>0&&stats.coverAt.every(v=>v>0))
 console.log('Wing travel, eye clearance, claw contact, grasp and shelter',stats)
},960,640)
