// Fly through the patrol ring, including fast forward and sustained delivery.
const run=require('./fixture.cjs')
run(async({open,ev,assert})=>{
 await open('free')
 const result=await ev(()=>{
  if(!paused)pause()
  let gap=Infinity,frames=0,departures=0
  const point=V(),breast=V()
  for(let i=0;i<36;i++){
   const angle=i*PI/6
   rate=i<12?1:i<24?2:4
   dragon.setLook([3,2,1,0][floor(i/3)%4],i%4)
   enqueue({x:5.56*cos(angle),z:5.56*sin(angle),twig:false,type:'rock'})
   for(let k=0;k<96;k++){
    time+=.05
    for(let f=0;f<rate;f++){flight(.05);evolve(.05);if(phase==='idle')break}
    if(k>0&&phase==='idle'&&!mound)break
    if(!k&&phase!=='idle')departures++
    dragon.update();dragon.root.updateMatrixWorld(true)
    breast.copy(birdPos);breast.y+=.433
    // The breast is a conservative proxy for the solid centre of the bird.
    dragon.root.traverseVisible(o=>{
     if(!o.isMesh)return
     if(o.isSkinnedMesh)o.skeleton.update()
     for(let j=frames%85;j<o.geometry.attributes.position.count;j+=85){
      o.getVertexPosition(j,point).applyMatrix4(o.matrixWorld)
      gap=min(gap,point.distanceTo(breast))
     }
    })
    frames++
   }
  }
  return {departures,frames,gap}
 })
 console.log('Bird and dragon crossing clearance',result)
 assert(result.departures>=20&&result.frames>700)
 assert(Number.isFinite(result.gap)&&result.gap>.39)
},800,520)
