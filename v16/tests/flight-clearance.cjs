const run=require('./fixture.cjs')
run(async({open,ev,assert})=>{
 await open('free')
 const stats=await ev(()=>{
  if(!paused)pause()
  const dt=.016,q=V(),lastPos=V()
  // Independent high-resolution height samples from the actual scenery mesh.
  const p=fixedScene.geometry.attributes.position,heights=new Float32Array(301*301)
  const indexAt=(x,z)=>(150+Math.round(z*24))*301+150+Math.round(x*24)
  for(let i=0;i<p.count;i++){
   const k=indexAt(p.getX(i),p.getZ(i))
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const j=k+a+301*b
    heights[j]=max(heights[j],p.getY(i))
   }
  }
  let tower,nearest=Infinity,ground=Infinity,roof=Infinity,step=0,releases=0
  function trip(x,z,twig=false){
   flight(dt);lastPos.copy(birdPos)
   enqueue({x,z,twig,type:twig?'pine':'rock'})
   for(let j=0;j<400;j++){
    time+=dt;flight(dt);evolve(dt)
    step=max(step,lastPos.distanceTo(birdPos));lastPos.copy(birdPos)
    if(phase==='drop'&&!fall){
     if(start.distanceTo(bird.grip.getWorldPosition(q))>.001||cargo.visible)throw Error('Detached load at release')
     releases++
    }
    bird.pivot.updateMatrixWorld(true)
    bird.pivot.traverseVisible(o=>{
     if(!o.isMesh)return
     const pos=o.geometry.attributes.position
     for(let i=0;i<pos.count;i+=65){
      q.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
      ground=min(ground,q.y-max(0,H(q.x,q.z)))
      nearest=min(nearest,q.y-heights[indexAt(q.x,q.z)])
      if(tower&&q.x>=tower.min.x&&q.x<=tower.max.x&&q.z>=tower.min.z&&q.z<=tower.max.z)
       roof=min(roof,q.y-tower.max.y)
     }
    })
    if(j>0&&phase==='idle'&&!mound)return
   }
   throw Error('Did not return to the roost')
  }
  for(const [x,z] of [[.85,1],[-5,0],[-3.82,-3.6],[-2.41,-4.31],[3.1,3.72]])trip(x,z)
  trip(.85,1,true)
  // Keep endpoints fixed while changing the obstacles under the middle of the route.
  const goal={x:4.85,z:.1,twig:false,type:'rock'}
  function midpoint(){job=goal;planFlight();return flightHeight(.5)}
  const sea=midpoint()
  for(let i=0;i<len;i++)if(pos.getX(i)>.5&&pos.getX(i)<3.8&&abs(pos.getZ(i))<1)fill[i]=1-base[i]
  terrain()
  const land=midpoint()
  plant(1.23,.27,.77,'pine');plant(.68,.3,.77,'maple')
  const wood=midpoint()
  displayLots([[2.46,0,5,.37]])
  const built=midpoint()
  tower=new T.Box3().setFromObject(models[0],true)
  trip(goal.x,goal.z)
  return {sea,land,wood,built,nearest,ground,roof,step,releases,drops}
 })
 console.log('Flight clearance',stats)
 const {sea,land,wood,built,nearest,ground,roof,step,releases,drops}=stats
 assert(land>sea+.1&&wood>land+.1&&built>wood+.2)
 assert(nearest>-.018&&ground>0&&roof>.1&&Number.isFinite(roof))
 assert(step<.3);assert.equal(releases,7);assert.equal(drops,6)
})
