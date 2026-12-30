// Inspect a continuous trajectory on the actual game camera. The chapter
// playback suite separately renders every reel with the real WebGL renderer.
const run=require('./fixture.cjs')
run(async({p,ev,open,assert})=>{
 await open('story')
 for(const [width,height]of [[1024,640],[390,844]]){
  await p.setViewportSize({width,height})
  const result=await ev(()=>{
   let o
   const project=makeDawn(v=>o=v)
   const director=makeChronicle(o,{style:{}})
   const {star,lens,set}=o
   const old=renderer.render,camBefore=V(),bodyBefore=V(),middle=V()
   const v=V(),line=new T.Raycaster(),origin=V(),target=V()
   let x=0,y=0,wet=99,speed=0,turn=0,block=0
   renderer.render=()=>set.updateMatrixWorld(true)
   try{
    for(let n=0;n<480;n++){
     const time=n/24
     project(time,false,t=>director.draw(0,t,false))
     if(!star.pivot.visible)throw Error('Jingwei left the set')
     if(n){
      speed=max(speed,camBefore.distanceTo(lens.position))
      turn=max(turn,bodyBefore.distanceTo(star.pivot.position))
     }
     camBefore.copy(lens.position);bodyBefore.copy(star.pivot.position)
     star.body.getWorldPosition(middle)
     if(n%12===0){
      origin.copy(lens.position);target.subVectors(middle,origin)
      line.far=target.length()-.185;line.set(origin,target.normalize())
      const rocks=[]
      set.traverseVisible(m=>{if(m.isMesh&&m.geometry===fixedScene.geometry)rocks.push(m)})
      if(!rocks.length)throw Error('missing original landscape')
      if(line.intersectObjects(rocks,false).length)block++
     }
     middle.project(lens)
     x=max(abs(middle.x),x);y=max(abs(middle.y),y)
     if(star.pivot.position.y<.72)star.pivot.traverseVisible(m=>{
      if(!m.isMesh)return
      const a=m.geometry.attributes.position
      for(let i=0;i<a.count;i+=9){
       v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld)
       wet=min(wet,v.y)
      }
     })
    }
   }finally{renderer.render=old}
   return {x,y,wet,speed,turn,block,unchanged:fixedScene.parent===scene&&waterfall.parent===scene}
  })
  console.log('Flight continuity and viewpoint',width,result)
  assert(result.unchanged&&result.x<.48&&result.y<.48&&result.wet>0)
  assert(result.speed<.26&&result.turn<.085&&result.block===0)
 }
})
